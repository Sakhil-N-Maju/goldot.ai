import * as THREE from "three";
import Matter from "matter-js";
import gsap from "gsap";
import type { Glyph } from "./wordmark";

/**
 * The ball pit in the footer. Glossy 3D balls (Three.js) that obey flat 2D physics (Matter.js).
 *
 * The <svg data-pit> wordmark is the arena: its letters are solid walls. Physics runs in page
 * pixels, the canvas is fixed to the screen, and the camera simply follows the scroll.
 */

const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter;
const FOV = 20;
const GOLD = "#FEBD14";
type Kind = "gold" | "ink" | "mark";
type Ball = { body: Matter.Body; r: number; kind: Kind; slot: number };

export type PitOptions = { onKnock?: (force: number) => void };

function studio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x141414);
  const panel = (w: number, h: number, power: number, at: [number, number, number], color = 0xffffff) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    );
    m.position.set(...at);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  panel(7, 3, 11, [0, 8, 3]);
  panel(1.6, 7, 6, [-8, 2, 4]);
  panel(1, 6, 4, [8, 1, 5]);
  panel(8, 3, 1.6, [0, -8, 2], 0xffd980);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(room, 0.025).texture;
  pmrem.dispose();
  room.traverse((o) => {
    if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); }
  });
  return env;
}

/** White ball with the GOLDOT mark printed round it, so you can see it roll. */
function printed(path: string) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const x = c.getContext("2d")!;
  x.fillStyle = "#fff";
  x.fillRect(0, 0, 1024, 512);
  const mark = new Path2D(path);
  for (const at of [128, 384, 640, 896]) {
    x.save();
    x.translate(at - 78, 152);
    x.scale(0.171, 0.171);
    x.translate(-511, -357);
    x.fillStyle = "#000";
    x.fill(mark, "evenodd");
    x.fillStyle = GOLD;
    x.beginPath();
    x.arc(1319.7, 855, 118, 0, 7);
    x.fill();
    x.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function softShadow() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,.42)");
  g.addColorStop(0.55, "rgba(0,0,0,.2)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/** Turns a glyph outline into a stack of thin solid rectangles. */
function slabs(g: Glyph, cap: number) {
  const N = 34, cell = cap / N;
  const cols = Math.ceil(g.w / cell) + 1, rows = Math.ceil(g.h / cell) + 1;
  const c = document.createElement("canvas");
  c.width = cols;
  c.height = rows;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.scale(1 / cell, 1 / cell);
  x.translate(-g.x, -g.y);
  x.fill(new Path2D(g.d));
  const a = x.getImageData(0, 0, cols, rows).data;
  type Slab = { x0: number; x1: number; y0: number; y1: number };
  const done: Slab[] = [];
  let open: Slab[] = [];
  for (let y = 0; y <= rows; y++) {
    const runs: Slab[] = [];
    for (let i = 0; i < cols && y < rows; i++) {
      if (a[(y * cols + i) * 4 + 3] < 120) continue;
      const x0 = i;
      while (i < cols && a[(y * cols + i) * 4 + 3] >= 120) i++;
      runs.push({ x0, x1: i, y0: y, y1: y + 1 });
    }
    const next: Slab[] = [];
    for (const r of runs) {
      const same = open.find((o) => o.x0 === r.x0 && o.x1 === r.x1);
      if (same) { same.y1 = y + 1; next.push(same); } else next.push(r);
    }
    done.push(...open.filter((o) => !next.includes(o)));
    open = next;
  }
  return done.map((s) => ({ x: g.x + s.x0 * cell, y: g.y + s.y0 * cell, w: (s.x1 - s.x0) * cell, h: (s.y1 - s.y0) * cell }));
}

export class Pit {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 10, 20000);
  private env: THREE.Texture;
  private mesh: Record<Kind, THREE.InstancedMesh>;
  private shade: THREE.InstancedMesh;
  private engine = Engine.create({ enableSleeping: true, positionIterations: 8, velocityIterations: 6 });
  private balls: Ball[] = [];
  private walls: Matter.Body[] = [];
  private star: Ball | null = null;
  private starHome: Matter.Constraint | null = null;
  private grab: Matter.Constraint | null = null;
  private arena: SVGSVGElement | null = null;
  private box = { left: 0, top: 0, s: 1, bottom: 0 };
  private w = 0;
  private h = 0;
  private max: number;
  private small: boolean;
  private lastScroll = 0;
  private pointer = { x: -1e4, y: -1e4, px: -1e4, py: -1e4, live: false };
  private dirty = true;
  private clean: (() => void)[] = [];
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private v = new THREE.Vector3();
  private sc = new THREE.Vector3();
  private e = new THREE.Euler();
  private acc = 0;
  private tilt: THREE.Quaternion[] = [];

  constructor(private canvas: HTMLCanvasElement, markPath: string, private opt: PitOptions = {}) {
    this.small = innerWidth < 768;
    this.max = this.small ? 64 : 130;
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    this.renderer.toneMapping = THREE.NoToneMapping; // amber stays exactly #FEBD14-ish under light
    this.env = studio(this.renderer);
    this.scene.environment = this.env;

    const ball = new THREE.SphereGeometry(1, this.small ? 32 : 48, this.small ? 24 : 32);
    const mat = (p: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial({ roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.12, ...p });
    const make = (m: THREE.Material) => {
      const i = new THREE.InstancedMesh(ball, m, this.max + 2);
      i.frustumCulled = false;
      i.count = 0;
      this.scene.add(i);
      return i;
    };
    const print = printed(markPath);
    this.mesh = {
      gold: make(mat({ color: GOLD, emissive: GOLD, emissiveIntensity: 0.4, envMapIntensity: 0.66 })),
      ink: make(mat({ color: 0x0c0c0c, metalness: 0.4, envMapIntensity: 1.25 })),
      mark: make(mat({ map: print, emissive: 0xffffff, emissiveMap: print, emissiveIntensity: 0.36, envMapIntensity: 0.6 })),
    };
    this.shade = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: softShadow(), transparent: true, depthWrite: false }), this.max + 2);
    this.shade.frustumCulled = false;
    this.shade.renderOrder = -1;
    this.scene.add(this.shade);

    this.engine.gravity.y = 1.15;
    Matter.Events.on(this.engine, "collisionStart", (ev) => {
      if (!this.opt.onKnock) return;
      let hit = 0;
      for (const p of ev.pairs) hit = Math.max(hit, Math.hypot(p.bodyA.velocity.x - p.bodyB.velocity.x, p.bodyA.velocity.y - p.bodyB.velocity.y));
      if (hit > 5) this.opt.onKnock(Math.min(1, hit / 26));
    });

    const on = <K extends keyof WindowEventMap>(k: K, f: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => {
      window.addEventListener(k, f, o);
      this.clean.push(() => window.removeEventListener(k, f, o));
    };
    on("resize", this.resize);
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      on("pointermove", this.move, { passive: true });
      on("pointerdown", this.down);
      on("pointerup", this.up);
      on("pointercancel", this.up);
    } else {
      on("click", (e) => this.tap(e));
    }
    this.lastScroll = scrollY;
    this.resize();
  }

  /* ── Layout ─────────────────────────────────────────────── */

  resize = () => {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    const wide = w !== this.w;
    this.w = w;
    this.h = h;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.small ? 2 : 1.75));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.position.z = h / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    this.camera.far = this.camera.position.z * 2;
    this.camera.updateProjectionMatrix();
    if (wide && this.arena) this.enter(this.arena);
    this.dirty = true;
  };

  /** Content above can change height, so keep the walls under the drawn letters. */
  remeasure() {
    if (!this.arena) return;
    const r = this.arena.getBoundingClientRect();
    const dy = r.top + scrollY - this.box.top;
    if (Math.abs(dy) < 0.5) return;
    this.box.top += dy;
    this.box.bottom += dy;
    for (const w of this.walls) Body.setPosition(w, { x: w.position.x, y: w.position.y + dy });
    for (const b of this.balls) { Sleeping.set(b.body, false); Body.setPosition(b.body, { x: b.body.position.x, y: b.body.position.y + dy }); }
    if (this.starHome) this.starHome.pointA.y += dy;
    this.dirty = true;
  }

  /** Fills an arena: its letters turn solid and a fresh load of balls drops in. */
  enter(svg: SVGSVGElement) {
    this.leave();
    this.arena = svg;
    const r = svg.getBoundingClientRect();
    const s = r.width / svg.viewBox.baseVal.width;
    this.box = { left: r.left, top: r.top + scrollY, s, bottom: r.bottom + scrollY };
    const cap = Number(svg.dataset.cap);
    const at = (x: number, y: number, w: number, h: number) => Bodies.rectangle(x + w / 2, y + h / 2, w, h, { isStatic: true, friction: 0.05, restitution: 0.3, collisionFilter: { category: 2, mask: 1, group: 0 } });

    svg.querySelectorAll<SVGPathElement>("[data-glyph]").forEach((p) => {
      const [x, y, w, h] = p.dataset.glyph!.split(" ").map(Number);
      for (const b of slabs({ ch: "", d: p.getAttribute("d")!, x, y, w, h }, cap)) {
        this.walls.push(at(r.left + b.x * s, this.box.top + b.y * s, b.w * s, b.h * s));
      }
    });
    const T = 400;
    this.walls.push(
      at(-T, this.box.bottom + 2, this.w + 2 * T, T),
      at(-T, this.box.top - 4000, T, 9000),
      at(this.w, this.box.top - 4000, T, 9000),
    );
    Composite.add(this.engine.world, this.walls);

    const slot = svg.querySelector<SVGCircleElement>("[data-slot]");
    if (slot) {
      const R = Number(slot.getAttribute("r")) * s;
      const x = r.left + Number(slot.getAttribute("cx")) * s, y = this.box.top + Number(slot.getAttribute("cy")) * s;
      this.star = this.add("gold", R * 0.985, x, scrollY - R * 2.5);
      // it passes through letters (it may live in a lower row) but shoves every other ball
      this.star.body.collisionFilter.mask = 1;
      this.starHome = Constraint.create({ pointA: { x, y }, bodyB: this.star.body, length: 0, stiffness: 0.012, damping: 0.08 });
      Composite.add(this.engine.world, this.starHome);
    }
    this.pour();
  }

  private pour() {
    const unit = Math.min(this.w, 1700) / 100;
    const base = this.small ? 11 : unit * 0.95;
    // only as many as fit between the letters and whatever is written above them
    const roof = this.arena!.closest("section, footer")?.querySelector("[data-roof]")?.getBoundingClientRect().bottom ?? 0;
    const room = Math.min(this.box.top - scrollY - roof, this.h * 0.36);
    let left = this.w * Math.max(room, 60) * 0.5;
    for (let i = 0; i < this.max * 0.72 && left > 0; i++) {
      const roll = Math.random();
      const r = base * (roll < 0.55 ? 1 + Math.random() * 0.7 : roll < 0.9 ? 1.8 + Math.random() * 0.8 : 3 + Math.random() * 0.7);
      left -= Math.PI * r * r;
      const kind: Kind = r > base * 1.7 && Math.random() < 0.45 ? "mark" : Math.random() < 0.72 ? "gold" : "ink";
      this.add(kind, r, this.w * (0.06 + Math.random() * 0.88), scrollY - 80 - Math.random() * this.h * 1.5);
    }
  }

  private add(kind: Kind, r: number, x: number, y: number) {
    const loose = this.balls.filter((b) => b !== this.star);
    if (loose.length >= this.max) this.remove(loose[0]);
    const body = Bodies.circle(x, y, r, { restitution: 0.52, friction: 0.04, frictionAir: 0.004, density: 0.001, sleepThreshold: 50, slop: 0.02 });
    Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.2);
    Composite.add(this.engine.world, body);
    const b: Ball = { body, r, kind, slot: this.tilt.push(new THREE.Quaternion().setFromEuler(new THREE.Euler((Math.random() - 0.5) * 1.2, Math.random() * 6, 0))) - 1 };
    this.balls.push(b);
    return b;
  }

  private remove(b: Ball) {
    Composite.remove(this.engine.world, b.body);
    this.balls.splice(this.balls.indexOf(b), 1);
  }

  private leave() {
    this.up();
    if (this.starHome) Composite.remove(this.engine.world, this.starHome);
    this.starHome = null;
    this.star = null;
    Composite.clear(this.engine.world, false);
    this.balls = [];
    this.walls = [];
    this.tilt = [];
    this.arena = null;
    this.dirty = true;
  }

  /* ── Play ───────────────────────────────────────────────── */

  /** A letter hops: throw whatever is lying on it. `el` is one glyph path. */
  hop(el: Element, power = 1) {
    const r = el.getBoundingClientRect(), top = r.top + scrollY;
    for (const { body: b, r: br } of this.balls) {
      if (b.position.x < r.left - br || b.position.x > r.right + br || b.position.y > top + r.height || b.position.y < top - this.h * 0.4) continue;
      Sleeping.set(b, false);
      const near = 1 - Math.min(1, Math.max(0, (top - b.position.y) / (this.h * 0.4)));
      Body.setVelocity(b, { x: b.velocity.x + (Math.random() - 0.5) * 7, y: -(6 + 10 * near) * power });
    }
  }

  private inArena(y: number) {
    return this.arena && y > this.box.top - this.h && y < this.box.bottom + 40;
  }

  private under(x: number, y: number) {
    return this.balls.find((b) => Math.hypot(b.body.position.x - x, b.body.position.y - y) < b.r + 4);
  }

  private drop(x: number, y: number) {
    const base = this.small ? 16 : Math.min(this.w, 1700) / 100 * 1.6;
    const r = base * (0.8 + Math.random() * 0.9);
    const b = this.add(Math.random() < 0.7 ? "gold" : Math.random() < 0.5 ? "mark" : "ink", r, x, y);
    Body.setVelocity(b.body, { x: (Math.random() - 0.5) * 6, y: -6 });
  }

  private free = (t: EventTarget | null) => !(t as Element | null)?.closest?.("a, button, input, textarea, select, label, [role=button]");

  private tap(e: MouseEvent) {
    const y = e.clientY + scrollY;
    if (this.free(e.target) && this.inArena(y)) this.drop(e.clientX, y);
  }

  private down = (e: PointerEvent) => {
    const x = e.clientX, y = e.clientY + scrollY;
    if (e.button || !this.free(e.target) || !this.inArena(y)) return;
    const hit = this.under(x, y);
    if (!hit) return this.drop(x, y);
    e.preventDefault();
    Sleeping.set(hit.body, false);
    this.grab = Constraint.create({ pointA: { x, y }, bodyB: hit.body, length: 0, stiffness: 0.14, damping: 0.12 });
    Composite.add(this.engine.world, this.grab);
    document.documentElement.classList.add("grabbing");
  };

  private up = () => {
    if (!this.grab) return;
    Composite.remove(this.engine.world, this.grab);
    this.grab = null;
    document.documentElement.classList.remove("grabbing");
  };

  private move = (e: PointerEvent) => {
    this.pointer.x = e.clientX;
    this.pointer.y = e.clientY;
    this.pointer.live = true;
    if (this.grab) this.grab.pointA = { x: e.clientX, y: e.clientY + scrollY };
    document.documentElement.classList.toggle("over-ball", !!this.arena && !!this.under(e.clientX, e.clientY + scrollY));
  };

  private push() {
    const p = this.pointer;
    if (!p.live || this.grab) { p.px = p.x; p.py = p.y; return; }
    const vx = p.x - p.px, vy = p.y - p.py, speed = Math.hypot(vx, vy);
    p.px = p.x;
    p.py = p.y;
    if (speed < 1.5) return;
    const y = p.y + scrollY, reach = 34;
    for (const { body: b, r } of this.balls) {
      const dx = b.position.x - p.x, dy = b.position.y - y, d = Math.hypot(dx, dy) || 1;
      if (d > r + reach) continue;
      Sleeping.set(b, false);
      const k = Math.min(speed, 34) * 0.3 * Math.min(1.4, 30 / r);
      Body.setVelocity(b, { x: b.velocity.x * 0.7 + (dx / d) * k + vx * 0.1, y: b.velocity.y * 0.7 + (dy / d) * k + vy * 0.1 });
    }
  }

  /* ── Frame ──────────────────────────────────────────────── */

  frame = (_t: number, dt: number) => {
    const sy = scrollY, ds = sy - this.lastScroll;
    this.lastScroll = sy;

    const vh = innerHeight;
    const foot = document.querySelector<SVGSVGElement>("svg[data-pit]");
    const at = foot?.getBoundingClientRect();
    if (foot && at!.width && at!.top < vh * 0.94 && foot !== this.arena) this.enter(foot);
    if (!this.arena) {
      if (this.dirty) { this.dirty = false; this.draw(sy); }
      return;
    }
    if (this.box.top - sy > vh * 1.4) { this.leave(); return; }

    this.push();
    // a quick flick of the page shakes the pile
    if (Math.abs(ds) > 14) {
      for (const { body: b } of this.balls) if (Math.random() < 0.25) { Sleeping.set(b, false); Body.applyForce(b, b.position, { x: (Math.random() - 0.5) * 0.004 * b.mass, y: -Math.min(60, Math.abs(ds)) * 0.00028 * b.mass }); }
    }

    this.acc = Math.min(this.acc + dt, 50);
    while (this.acc >= 16.6) { Engine.update(this.engine, 16.6); this.acc -= 16.6; }

    for (const b of this.balls) if (b.body.position.y > this.box.bottom + 300) Body.setPosition(b.body, { x: this.w * Math.random(), y: sy - 60 });

    const awake = this.balls.some((b) => !b.body.isSleeping);
    if (!awake && !ds && !this.dirty) return;
    this.dirty = false;
    this.draw(sy);
  };

  private draw(sy: number) {
    const n: Record<Kind, number> = { gold: 0, ink: 0, mark: 0 };
    let s = 0;
    for (const b of this.balls) {
      const p = b.body.position;
      const x = p.x - this.w / 2, y = this.h / 2 - (p.y - sy);
      if (y > this.h || y < -this.h) continue;
      this.q.setFromEuler(this.e.set(0, 0, -b.body.angle)).multiply(this.tilt[b.slot]);
      this.mesh[b.kind].setMatrixAt(n[b.kind]++, this.m.compose(this.v.set(x, y, 0), this.q, this.sc.setScalar(b.r)));
      this.shade.setMatrixAt(s++, this.m.compose(this.v.set(x + b.r * 0.1, y - b.r * 0.32, -b.r - 2), this.q.identity(), this.sc.setScalar(b.r * 1.32)));
    }
    for (const k of ["gold", "ink", "mark"] as const) {
      this.mesh[k].count = n[k];
      this.mesh[k].instanceMatrix.needsUpdate = true;
    }
    this.shade.count = s;
    this.shade.instanceMatrix.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.leave();
    this.clean.forEach((f) => f());
    gsap.ticker.remove(this.frame);
    Engine.clear(this.engine);
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        const m = o.material as THREE.MeshPhysicalMaterial;
        m.map?.dispose();
        m.dispose();
      }
    });
    this.env.dispose();
    this.renderer.dispose();
  }
}

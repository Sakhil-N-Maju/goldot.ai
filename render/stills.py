from studio import *
from vases import vases
import vases as V
O='/root/r3/out/'; prev='prev' in sys.argv
def screen(n,img,e):
    m=mat(n,(0,0,0),.25,img=img,emit=e); b=m.node_tree.nodes['Principled BSDF']
    for l in list(b.inputs['Base Color'].links): m.node_tree.links.remove(l)
    b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Specular IOR Level'].default_value=.12; return m
def go(w,h,spp=72):
    s=reset(w,h,12 if prev else spp); s.render.resolution_percentage=40 if prev else 100; return s
def leaves(base,n=18,sx=1.2,seed=4):
    gm=mat('g',(0,0,0)); random.seed(seed)
    for i in range(n):
        l=plate(.16,random.uniform(1.1,1.9),.004,.08,(base[0]+random.uniform(-sx,sx),base[1]+random.uniform(-.4,.4),base[2]+random.uniform(-1.2,1.3)),gm,rot=(0,random.uniform(-.9,.9),0)); l.visible_camera=False
def canobj(loc,rot,g=None,k=1):
    c=empty(loc,g); c.scale=(k,)*3; lab=bpy.data.materials.get('lab') or mat('lab',img=T+'label.png',rough=.38,coat=.25); st=bpy.data.materials.get('stl') or mat('stl',(.7,.7,.7),.25,1); r=.27;hh=.78
    lathe([(r,.03),(r,hh-.03)],m=lab,seg=128,parent=c); lathe([(0,0),(r-.02,0),(r+.008,.006),(r+.012,.016),(r+.008,.028),(r,.034)],m=st,seg=128,parent=c); lathe([(r,hh-.034),(r+.008,hh-.028),(r+.012,hh-.016),(r+.006,hh-.004),(r-.012,hh),(r-.022,hh-.02),(0,hh-.02)],m=st,seg=128,parent=c)
    c.rotation_euler=(0,0,rot); return c
def laptop():
    go(1400,1260); world((.8,.9,1.1),.5); cyc(mat('wall',srgb('#dcd8ce'),.9,bump=.3),y1=3.4,r=1.2)
    al=mat('al',(.78,.78,.79),.32,.9); k=mat('k',(.012,.012,.012),.55); bez=mat('bez',(.004,.004,.004),.2)
    g=empty((-.25,0,0)); g.rotation_euler=(0,0,math.radians(-16)); W,Dp=3.3,2.25
    box((W,Dp,.1),(0,0,.06),al,.035,5,g); box((W-.5,1.05,.012),(0,.38,.108),k,.03,parent=g)
    for r in range(5):
        for c in range(14): box((.178,.17,.02),(-1.27+c*.195,.80-r*.2,.117),mat('kc',(.03,.03,.03),.5) if (r,c)==(0,0) else bpy.data.materials['kc'],.012,2,g)
    box((1.25,.72,.006),(0,-.64,.111),mat('tp',(.7,.7,.71),.28,.85),.003,parent=g)
    h=empty((0,Dp/2-.03,.1),g); h.rotation_euler=(math.radians(-14),0,0); sh=2.2
    plate(W,sh,.07,.09,(0,.0,sh/2),bez,al,h); sm=screen('scr',T+'nila.png',.97)
    plate(W-.14,sh-.14,.004,.05,(0,-.037,sh/2+.01),sm,bez,h,edge=.001,uv=(0,.0,1,1.0))
    vc=mat('ambg',A,.3,coat=.4)
    o=spline([(.22,0),(.3,.15),(.42,.5),(.44,.72)]); lathe([(0,0)]+o+[(.42,.735)]+[(r-.045,z+(.05 if i==0 else 0)) for i,(r,z) in reversed(list(enumerate(o)))]+[(0,.06)],(2.15,-.75,0),vc,128)
    sun((math.radians(50),0,math.radians(-46)),2.7,.7,(1,.95,.86)); leaves((-5.4,-4.2,5.6),16,1.3)
    camera((.75,-8.9,3.5),(.3,0,1.42),56,8,8.6); shoot(O+'w-nila.png')
def phone():
    go(1040,1300); world((.6,.8,1.2),.03); cyc(mat('bk',(.012,.012,.012),.55),y1=3.5,r=1.5)
    bl=mat('bl',(.006,.006,.006),.18,coat=1); sl=mat('sl',(.05,.05,.055),.25,.9); wh=mat('wh',(.9,.9,.9),.4,coat=.2); am=mat('am',A,.45)
    cyl(1.55,.34,(0,.2,.17),am,bev=.03,seg=160)
    g=empty((0,-.15,.34)); g.rotation_euler=(math.radians(-6),0,math.radians(14)); w,h=1.28,2.66
    plate(w,h,.13,.2,(0,0,h/2),bl,sl,g,edge=.02); sm=screen('ch',T+'chat.png',.97); plate(w-.08,h-.08,.004,.165,(0,-.067,h/2),sm,bl,g,edge=.001)
    at=mat('atlas',img=T+'atlas.png',rough=.45)
    for c,x,y,z,r in ((0,-.98,.55,1.75,8),(3,1.05,.75,2.3,-14),(1,1.0,-.45,.82,-18)):
        e=empty((x,y,z)); e.rotation_euler=(0,0,math.radians(r)); e.scale=(1.45,)*3
        plate(.56,.364,.05,.1,(0,0,0),at,wh,e,(c*.25+.004,.004,c*.25+.246,260/900-.004))
    area((-5,-4,6),(0,0,1.4),1.6,420,(1,.96,.9)); area((5,2.5,4),(0,0,1.5),1.2,210,(1,.97,.93)); area((0,-7,3),(0,0,1.4),4,70)
    camera((0,-9.2,2.15),(.12,0,1.98),66); shoot(O+'w-meen.png')
def cans():
    go(2000,1000); world((.8,1,.95),.5); gr=srgb('#2c6a4f'); cyc(mat('gr',gr,.9,bump=.2),y1=3,r=1.6)
    st=mat('st',srgb('#2c6a4f'),.85)
    random.seed(3)
    for r,n in enumerate((6,5,4)):
        for i in range(n): canobj(((i-(n-1)/2)*.6+1.02,.35,r*.782),math.radians(-118+random.uniform(-9,9)+(r*0)))
    canobj((-1.45,-.75,0),math.radians(-122)); c=canobj((-2.6,-.35,.283),math.radians(40)); c.rotation_euler=(math.radians(-90),math.radians(38),math.radians(-28))
    sun((math.radians(54),0,math.radians(-52)),3.4,.8,(1,.95,.86)); leaves((-6,-4.6,5.2),20,1.8,9)
    camera((.1,-9.6,2.0),(.1,0,.98),58); shoot(O+'w-pallam.png')
def chairs():
    go(2000,1125); world((.86,.93,1.1),.40); cyc(mat('room',(.99,.66,.012),.9,spec=.1),w=60,y1=4.5,r=2.6)
    bk=mat('bk',(.01,.01,.01),.5); fab=mat('fab',(.018,.018,.018),.9,bump=.8); wd=mat('wd',srgb('#f1ece2'),.45,coat=.2); ste=mat('ste',(.7,.7,.7),.22,1); wh=mat('wh',(.94,.94,.94),.4,coat=.2)
    # lounge chair
    g=empty((-1.55,.1,0)); g.rotation_euler=(0,0,math.radians(26))
    box((1.15,1.1,.34),(0,0,.36),fab,.11,8,g); box((1.15,.3,.95),(0,.5,.72),fab,.11,8,g,(math.radians(-9),0,0)); 
    for x in (-.64,.64): box((.24,1.2,.62),(x,.02,.44),fab,.1,8,g)
    for x in (-.55,.55):
        for y in (-.45,.5): cyl(.035,.16,(x,y,.08),ste,parent=g)
    # shell chair
    h=empty((1.6,.15,0)); h.rotation_euler=(0,0,math.radians(-34))
    import numpy as np
    me=bpy.data.meshes.new('shell'); bm=bmesh.new(); nu,nv=28,36; G=[]
    prof=[(-.46,.50),(-.40,.475),(-.1,.45),(.18,.455),(.33,.52),(.42,.72),(.50,1.0),(.55,1.2)]; pr=spline([(p[0]+2,p[1]) for p in prof],8); pr=[(a-2,b) for a,b in pr]
    for j,(y,z) in enumerate(pr):
        v=j/(len(pr)-1); wdt=.47*(1-.10*v)*(1-max(0,(v-.86)/.14)**2*.5)*(1-max(0,(.08-v)/.08)**2*.35); row=[]
        for i in range(nu+1):
            u=i/nu*2-1; cu=.09*abs(u)**2.4; row.append(bm.verts.new((u*wdt,y-(cu*1.4 if v>.55 else cu*max(0,(v-.3)/.25)*1.4),z+(cu*(1 if v<.45 else max(0,1-(v-.45)/.2))))))
        G.append(row)
    for a,b in zip(G,G[1:]):
        for i in range(nu): f=bm.faces.new((a[i],a[i+1],b[i+1],b[i])); f.smooth=True
    bm.to_mesh(me); bm.free(); sh=link(bpy.data.objects.new('shell',me),wd,h); so=sh.modifiers.new('s','SOLIDIFY'); so.thickness=.03; so.offset=0; bv=sh.modifiers.new('b','BEVEL'); bv.width=.012; bv.segments=3; su=sh.modifiers.new('u','SUBSURF'); su.levels=su.render_levels=1
    for x in (-1,1):
        for y in (-1,1): rod((x*.22,y*.2-.03,.45),(x*.42,y*.42-.02,0),.022,bk,h)
    # table with the coffee and a laptop
    cyl(.5,.035,(.02,-.15,.56),wh,bev=.012,seg=128); cyl(.03,.55,(.02,-.15,.28),bk); cyl(.27,.025,(.02,-.15,.0125),bk,bev=.008)
    cel=mat('cela',srgb('#7f9a86'),.22,coat=.5); oo=spline([(.34,0),(.62,.35),(.74,.9),(.55,1.5),(.2,1.95),(.17,2.3),(.27,2.55)]); lathe([(0,0)]+[(r*.17,z*.17) for r,z in oo]+[(.03,2.5*.17),(.02,2.2*.17),(0,2.1*.17)],(.2,-.1,.578),cel,96)
    o=spline([(.05,0),(.065,.03),(.085,.1),(.088,.14)]); lathe([(0,0)]+o+[(.078,.14),(.072,.1),(.05,.02),(0,.015)],(-.17,-.3,.578),wh,64)
    sun((math.radians(56),0,math.radians(-40)),2.0,1.4,(1,.985,.965)); area((9,-14,7),(1,0,1),9,230,(.93,.97,1.05))
    camera((0,-8.6,1.65),(.0,0,1.12),50); ('p-only' in sys.argv) or shoot(O+'studio.png')
    sc=bpy.context.scene; sc.render.resolution_x=900; sc.render.resolution_y=1360; camera((0,-10.3,1.8),(.02,0,1.42),46); shoot(O+'studio-p.png')
def process():
    for n in ('p1','p2','p3','p4'):
        s=go(1400,1120,96); cam=lambda: camera((0,-9.5,1.9),(.25,0,1.0),56)
        if n=='p1':
            s.render.film_transparent=False; world((1,1,1),1); s.cycles.max_bounces=0
            w=mat('w',(0,0,0),1); b=w.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(.95,.95,.95,1); b.inputs['Emission Strength'].default_value=1; b.inputs['Specular IOR Level'].default_value=0
            ln=mat('ln',(0,0,0),1,spec=0)
            vases()
            for o in [o for o in bpy.data.objects if o.type=='MESH']:
                o.data.materials.clear(); o.data.materials.append(w); 
                for m in list(o.modifiers): o.modifiers.remove(m)
            # profile rings and meridians as thin lines
            src=[o for o in bpy.data.objects if o.type=='MESH']
            for o in src:
                nseg=128; vs=[v.co.copy() for v in o.data.vertices][1:-1]; rings=len(vs)//nseg; outer=rings//2
                cu=bpy.data.curves.new('l','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0045; cu.materials.append(ln)
                def sp(P,c): q=cu.splines.new('POLY'); q.points.add(len(P)-1); q.use_cyclic_u=c; [setattr(x,'co',(*p,1)) for x,p in zip(q.points,P)]
                for r in range(0,outer,5): sp(vs[r*nseg:(r+1)*nseg],True)
                sp(vs[(outer-1)*nseg:outer*nseg],True)
                for a in range(0,nseg,8): sp([vs[r*nseg+a] for r in range(outer)],False)
                l=bpy.data.objects.new('l',cu); link(l); l.parent=o.parent; l.location=o.location
            cu=bpy.data.curves.new('h','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0045; cu.materials.append(ln)
            for P in ([(-9,3.1,0),(9,3.1,0)],[(-9,-.9,0),(9,-.9,0)]): q=cu.splines.new('POLY'); q.points.add(1); [setattr(x,'co',(*p,1)) for x,p in zip(q.points,P)]
            link(bpy.data.objects.new('h',cu))
            fl=box((30,.01,20),(0,5,0),w,0)
        else:
            world((.75,.85,1),.55); wall=mat('wall',srgb('#e6e2da'),.9,bump=.3); stn=mat('st',srgb('#efece5'),.9,bump=.3)
            cyc(wall,y1=3.2,r=.02).location.z=-.5; box((9,4,.5),(0,1.1,-.25),stn,.03); vases()
            if n=='p2':
                cl=mat('cl',(.52,.52,.52),.8)
                for o in bpy.data.objects:
                    if o.type=='MESH': o.data.materials.clear(); o.data.materials.append(cl)
                world((1,1,1),.9); area((-4,-6,8),(0,0,0),6,420)
            if n=='p3': world((1,1,1),.8); area((0,-8,8),(0,0,0),10,500)
            if n=='p4': sun((math.radians(52),0,math.radians(-48)),3.1,.6,(1,.93,.82)); leaves((-5.2,-4.4,5.4),26,.95)
        cam(); shoot(O+n+'.png')
for f in sys.argv[1].split(','): globals()[f]()

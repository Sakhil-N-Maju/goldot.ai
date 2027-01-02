"use client";

import { useEffect, useRef, useState } from "react";
import { CALL, NEEDS, SITE } from "@/lib/site";
import { Rise } from "./rise";

const FIELDS = ["name", "email", "message"] as const;
type Bad = Partial<Record<(typeof FIELDS)[number], string>>;

export function Contact() {
  const form = useRef<HTMLFormElement>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [bad, setBad] = useState<Bad>({});
  const [mailto, setMailto] = useState("");
  const [need, setNeed] = useState<string>(NEEDS[0]);
  const call = need === CALL;
  // the "book a call" buttons lead to /contact#call
  useEffect(() => { if (location.hash.endsWith("call")) setNeed(CALL); }, []);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const get = (k: string) => String(d.get(k) || "").trim();
    const body = { name: get("name"), email: get("email"), need: get("need"), message: get("message"), company_site: get("company_site") };
    const b: Bad = {};
    if (!body.name) b.name = "Add your name so we know who we’re writing to.";
    if (!/^\S+@\S+\.\S+$/.test(body.email)) b.email = "Enter an email address like name@company.com.";
    if (!body.message) b.message = "Tell us a little about it. One line is enough.";
    setBad(b);
    const first = FIELDS.find((k) => b[k]);
    if (first) return form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();

    setState("sending");
    setMailto(`mailto:${SITE.email}?subject=${encodeURIComponent(`Project enquiry from ${body.name}`)}&body=${encodeURIComponent(`${body.message}\n\nI need: ${body.need}\n${body.name}\n${body.email}`)}`);
    try {
      const r = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      setState(r.ok ? "sent" : "failed");
    } catch {
      setState("failed");
    }
  }

  const aria = (k: keyof Bad) => ({ id: `f-${k}`, name: k, required: true, "aria-invalid": bad[k] ? true : undefined, "aria-describedby": bad[k] ? `e-${k}` : undefined });
  const oops = (k: keyof Bad) => bad[k] && <p id={`e-${k}`} className="err">{bad[k]}</p>;

  return (
    <section id="contact" className="wrap page-top mid contact" aria-labelledby="contact-title">
      <div className="mid">
        <Rise as="h1" id="contact-title" className="d1">Tell us what you need</Rise>
        <address className="reach flex flex-wrap justify-center gap-x-8 gap-y-2 font-medium not-italic tracking-[-0.02em]">
          <a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a>
          <a className="link" href={SITE.phoneHref}>{SITE.phone}</a>
        </address>
      </div>
      {state === "sent" ? (
        <p role="status" className="d3">Thanks, that&rsquo;s with us. We&rsquo;ll reply to the address you gave{call && " to fix a time"}.</p>
      ) : (
        <form ref={form} onSubmit={send} noValidate className="form">
          <fieldset>
            <legend>What do you need?</legend>
            <div className="picks">{NEEDS.map((n) => <label key={n}><input type="radio" name="need" value={n} checked={need === n} onChange={() => setNeed(n)} /><span>{n}</span></label>)}</div>
          </fieldset>
          <div><label htmlFor="f-name">Your name</label><input {...aria("name")} type="text" autoComplete="name" maxLength={100} />{oops("name")}</div>
          <div><label htmlFor="f-email">Email</label><input {...aria("email")} type="email" autoComplete="email" maxLength={200} spellCheck={false} />{oops("email")}</div>
          <div><label htmlFor="f-message">{call ? <>What should we talk about, and when suits&nbsp;you?</> : <>What&rsquo;s it for?</>}</label><textarea {...aria("message")} rows={4} maxLength={4000} />{oops("message")}</div>
          <div className="sr" aria-hidden="true"><label>Company site<input name="company_site" tabIndex={-1} autoComplete="off" /></label></div>
          <div className="grid justify-items-center gap-4">
            <button className="btn btn-gold" disabled={state === "sending"}>{state === "sending" ? "Sending…" : call ? "Request a call" : "Send enquiry"}</button>
            <p role="status" className="min-w-0">{state === "failed" && <>That didn&rsquo;t send. <a className="link" href={mailto}>Open it in your email app</a> and it will reach us.</>}</p>
          </div>
        </form>
      )}
    </section>
  );
}

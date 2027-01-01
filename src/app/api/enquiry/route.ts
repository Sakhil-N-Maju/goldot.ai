import nodemailer from "nodemailer";
import { NEEDS, SITE } from "@/lib/site";

export const runtime = "nodejs";

// Slows down repeat senders. It lives in memory, so it resets with each server instance.
const seen = new Map<string, number[]>();
const WINDOW = 10 * 60_000, LIMIT = 5;

function tooMany(ip: string) {
  const now = Date.now();
  const hits = (seen.get(ip) ?? []).filter((t) => now - t < WINDOW);
  hits.push(now);
  if (seen.size > 5000) seen.clear();
  seen.set(ip, hits);
  return hits.length > LIMIT;
}

const oneLine = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\r\n\t]+/g, " ").trim().slice(0, max) : "");

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "invalid" }, { status: 400 });
  if (body.company_site) return Response.json({ ok: true }); // a bot filled the hidden field

  const name = oneLine(body.name, 100);
  const email = oneLine(body.email, 200);
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 4000) : "";
  const need = NEEDS.find((n) => n === body.need) ?? "Not sure yet";
  if (!name || !message || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) return Response.json({ error: "invalid" }, { status: 422 });

  const { SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_USER || !SMTP_PASS) return Response.json({ error: "email_not_set_up" }, { status: 503 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return Response.json({ error: "slow_down" }, { status: 429 });

  try {
    await nodemailer
      .createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: SMTP_USER, pass: SMTP_PASS.replace(/\s+/g, "") } })
      .sendMail({
        from: { name: `${SITE.name} website`, address: SMTP_USER },
        to: SITE.email,
        replyTo: { name, address: email },
        subject: `Project enquiry from ${name}`,
        text: `${message}\n\nNeeds: ${need}\nName: ${name}\nReply to: ${email}`,
      });
    return Response.json({ ok: true });
  } catch (e) {
    console.error("Enquiry email failed:", e instanceof Error ? e.message : e);
    return Response.json({ error: "send_failed" }, { status: 502 });
  }
}

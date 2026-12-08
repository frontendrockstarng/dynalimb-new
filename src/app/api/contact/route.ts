import nodemailer from "nodemailer";
import { DONATION_CURRENCIES } from "@/lib/campaign";
import { PARTNER_INTERESTS, PATIENT_SERVICES } from "@/lib/contactOptions";

/**
 * POST /api/contact — receives the patient / partner forms from the contact
 * drawer and emails them to Dynalimb.
 *
 * Configure in .env.local (see .env.example):
 *   SMTP_USER, SMTP_PASS     — the Gmail address that sends + its App Password
 *   SMTP_HOST, SMTP_PORT     — optional, default smtp.gmail.com:465
 *   CONTACT_TO               — optional, default dynalimb@gmail.com
 */

const TO = process.env.CONTACT_TO || "dynalimb@gmail.com";


type Field = { key: string; label: string; required?: boolean; max: number; kind?: "email" | "phone"; options?: string[] };

type FormType = "patient" | "partner" | "donate";

const FORMS: Record<FormType, { title: string; fields: Field[] }> = {
  patient: {
    title: "Patient enquiry",
    fields: [
      { key: "firstName", label: "First name", required: true, max: 80 },
      { key: "lastName", label: "Last name", required: true, max: 80 },
      { key: "email", label: "Email", required: true, max: 160, kind: "email" },
      { key: "phone", label: "Phone number", required: true, max: 40, kind: "phone" },
      { key: "service", label: "Service needed", required: true, max: 80, options: PATIENT_SERVICES },
      { key: "message", label: "Message", max: 3000 },
    ],
  },
  partner: {
    title: "Partnership enquiry",
    fields: [
      { key: "business", label: "Business / organisation", required: true, max: 160 },
      { key: "contactName", label: "Contact person", required: true, max: 120 },
      { key: "email", label: "Email", required: true, max: 160, kind: "email" },
      { key: "phone", label: "Phone number", required: true, max: 40, kind: "phone" },
      { key: "interest", label: "Partnership interest", max: 80, options: PARTNER_INTERESTS },
      { key: "message", label: "Message", max: 3000 },
    ],
  },
  donate: {
    title: "Christmas campaign donation",
    fields: [
      { key: "fullName", label: "Full name", required: true, max: 120 },
      { key: "email", label: "Email", required: true, max: 160, kind: "email" },
      { key: "phone", label: "Phone number", required: true, max: 40, kind: "phone" },
      { key: "currency", label: "Currency", required: true, max: 8, options: DONATION_CURRENCIES.map((c) => c.value) },
      { key: "amount", label: "Amount given", required: true, max: 60 },
    ],
  },
};

const isFormType = (t: unknown): t is FormType => t === "patient" || t === "partner" || t === "donate";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s().-]{7,20}$/;

// Light in-memory rate limit per IP (resets on server restart)
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot — real people never fill this hidden field
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return Response.json({ ok: true });
  }

  const type = isFormType(body.type) ? body.type : null;
  if (!type) return Response.json({ error: "Invalid form." }, { status: 400 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) {
    return Response.json({ error: "Too many messages. Please try again in a few minutes." }, { status: 429 });
  }

  const form = FORMS[type];
  const values: Record<string, string> = {};
  const errors: Record<string, string> = {};
  for (const f of form.fields) {
    const raw = typeof body[f.key] === "string" ? (body[f.key] as string).trim() : "";
    if (!raw) {
      if (f.required) errors[f.key] = `${f.label} is required.`;
      continue;
    }
    if (raw.length > f.max) errors[f.key] = `${f.label} is too long.`;
    else if (f.kind === "email" && !EMAIL_RE.test(raw)) errors[f.key] = "Enter a valid email address.";
    else if (f.kind === "phone" && !PHONE_RE.test(raw)) errors[f.key] = "Enter a valid phone number.";
    else if (f.options && !f.options.includes(raw)) errors[f.key] = `Choose a ${f.label.toLowerCase()}.`;
    values[f.key] = f.kind || f.options ? oneLine(raw) : raw;
  }
  if (Object.keys(errors).length) return Response.json({ error: "Please check the form.", errors }, { status: 422 });

  const { SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_USER || !SMTP_PASS) {
    console.error("[contact] SMTP_USER / SMTP_PASS are not set — cannot send email.");
    return Response.json(
      { error: "We couldn't send your message right now. Please email us at dynalimb@gmail.com." },
      { status: 503 },
    );
  }

  const who =
    type === "patient"
      ? `${values.firstName} ${values.lastName}`
      : type === "donate"
        ? values.fullName
        : values.business;
  // Show the gift as one line, e.g. "Amount given: USD 50,000"
  if (type === "donate") {
    values.amount = `${values.currency} ${values.amount}`;
    delete values.currency;
  }
  const subject = oneLine(`${form.title} — ${who}${type === "donate" ? ` (${values.amount})` : ""}`);
  const rows = form.fields.filter((f) => values[f.key]);

  const text = [
    `${form.title} from the Dynalimb website`,
    "",
    ...rows.map((f) => `${f.label}: ${values[f.key]}`),
  ].join("\n");

  const html = `
<div style="font-family:Arial,Helvetica,sans-serif;color:#17212b;max-width:560px">
  <h2 style="margin:0 0 4px;color:#0b0b3d">${escapeHtml(form.title)}</h2>
  <p style="margin:0 0 20px;color:#5b6170;font-size:14px">Sent from the Dynalimb website contact form</p>
  <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:15px">
    ${rows
      .map(
        (f) => `<tr>
      <td style="padding:10px 12px;border-bottom:1px solid #e6e8ef;color:#5b6170;width:38%;vertical-align:top">${escapeHtml(f.label)}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #e6e8ef;white-space:pre-wrap">${escapeHtml(values[f.key])}</td>
    </tr>`,
      )
      .join("")}
  </table>
  <p style="margin:20px 0 0;color:#5b6170;font-size:13px">Reply to this email to respond directly to ${escapeHtml(who)}.</p>
</div>`;

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT) || 465,
      secure: (Number(process.env.SMTP_PORT) || 465) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    await transporter.sendMail({
      from: { name: "Dynalimb Website", address: SMTP_USER },
      to: TO,
      replyTo: { name: oneLine(who), address: values.email },
      subject,
      text,
      html,
    });
  } catch (err) {
    console.error("[contact] send failed:", err);
    return Response.json(
      { error: "We couldn't send your message right now. Please try again or email us at dynalimb@gmail.com." },
      { status: 502 },
    );
  }

  return Response.json({ ok: true });
}

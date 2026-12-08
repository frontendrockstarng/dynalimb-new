"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type FormEvent } from "react";
import {
  CONTACT_EVENT,
  PARTNER_INTERESTS,
  PATIENT_SERVICES,
  type ContactRequest,
  type ContactTab,
} from "@/lib/contactOptions";
import { DONATION_CURRENCIES } from "@/lib/campaign";

type FieldDef = {
  key: string;
  label: string;
  type?: "text" | "email" | "tel" | "select" | "textarea";
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
  options?: string[];
  /** Sits beside the next field on wider drawers */
  half?: boolean;
  /** A small select attached to the front of a text input (e.g. currency); defaults to its first option */
  addon?: { key: string; label: string; options: { value: string; label: string }[] };
};

const FORMS: Record<ContactTab, { intro: string; submit: string; fields: FieldDef[] }> = {
  patient: {
    intro: "Tell us what you need and our team will guide you on the next steps.",
    submit: "Send request",
    fields: [
      { key: "firstName", label: "First name", required: true, autoComplete: "given-name", half: true },
      { key: "lastName", label: "Last name", required: true, autoComplete: "family-name", half: true },
      { key: "email", label: "Email address", type: "email", required: true, autoComplete: "email", placeholder: "you@example.com", half: true },
      { key: "phone", label: "Phone number", type: "tel", required: true, autoComplete: "tel", placeholder: "+234 800 000 0000", half: true },
      { key: "service", label: "Service needed", type: "select", required: true, options: PATIENT_SERVICES },
      { key: "message", label: "Message", type: "textarea", placeholder: "Tell us a little about your situation (optional)" },
    ],
  },
  partner: {
    intro: "Let's explore how we can work together to expand access to care.",
    submit: "Send enquiry",
    fields: [
      { key: "business", label: "Name of business / organisation", required: true, autoComplete: "organization" },
      { key: "contactName", label: "Contact person's full name", required: true, autoComplete: "name" },
      { key: "email", label: "Email address", type: "email", required: true, autoComplete: "email", placeholder: "name@organisation.com", half: true },
      { key: "phone", label: "Phone number", type: "tel", required: true, autoComplete: "tel", placeholder: "+234 800 000 0000", half: true },
      { key: "interest", label: "How would you like to partner?", type: "select", options: PARTNER_INTERESTS },
      { key: "message", label: "Message", type: "textarea", placeholder: "Anything you'd like us to know (optional)" },
    ],
  },
  // Christmas campaign: "I've made a transfer" in the bank details modal (no tab of its own)
  donate: {
    intro:
      "Tell us about your gift so our campaign team can thank you and keep you updated on the children you help.",
    submit: "Send",
    fields: [
      { key: "fullName", label: "Full name", required: true, autoComplete: "name" },
      { key: "email", label: "Email address", type: "email", required: true, autoComplete: "email", placeholder: "you@example.com" },
      { key: "phone", label: "Phone number", type: "tel", required: true, autoComplete: "tel", placeholder: "+234 800 000 0000" },
      {
        key: "amount",
        label: "Amount given",
        required: true,
        placeholder: "e.g. 50,000",
        addon: { key: "currency", label: "Currency", options: DONATION_CURRENCIES },
      },
    ],
  },
};

/** Tabs shown in the switcher; the donate form opens on its own. */
const TABS: { id: ContactTab; label: string }[] = [
  { id: "patient", label: "For patients" },
  { id: "partner", label: "For hospitals & NGOs" },
];
const PANES: ContactTab[] = ["patient", "partner", "donate"];

const HEADINGS: Record<ContactTab, { eyebrow: string; title: string }> = {
  patient: { eyebrow: "Contact us", title: "Let’s take the next step" },
  partner: { eyebrow: "Contact us", title: "Let’s take the next step" },
  donate: { eyebrow: "The Christmas campaign", title: "Tell us about your gift" },
};

const THANKS: Record<ContactTab, (v: Values) => string> = {
  patient: () =>
    "We've received your request. Someone from our team will contact you soon to guide you on the next steps.",
  partner: (v) =>
    `We've received ${v.business ? `${v.business}'s` : "your"} enquiry and will be in touch soon to explore how we can work together.`,
  donate: () =>
    "We've received your details. Our campaign team will confirm your gift and keep you updated on the children it supports.",
};

const firstName = (tab: ContactTab, v: Values) =>
  tab === "patient" ? v.firstName : tab === "donate" ? v.fullName?.trim().split(/\s+/)[0] : "";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s().-]{7,20}$/;

type Values = Record<string, string>;
type Status = "idle" | "sending" | "sent" | "error";

const empty = (tab: ContactTab): Values =>
  Object.fromEntries(
    FORMS[tab].fields.flatMap((f) => [[f.key, ""], ...(f.addon ? [[f.addon.key, f.addon.options[0].value]] : [])]),
  );

function validate(tab: ContactTab, values: Values) {
  const errors: Record<string, string> = {};
  for (const f of FORMS[tab].fields) {
    const v = values[f.key]?.trim() ?? "";
    if (!v) {
      if (f.required) errors[f.key] = f.type === "select" ? "Please choose an option." : "This field is required.";
    } else if (f.type === "email" && !EMAIL_RE.test(v)) errors[f.key] = "Enter a valid email address.";
    else if (f.type === "tel" && !PHONE_RE.test(v)) errors[f.key] = "Enter a valid phone number.";
  }
  return errors;
}

const CLOSE_MS = 450;

export function ContactDrawer() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  const [tab, setTab] = useState<ContactTab>("patient");
  const [values, setValues] = useState<Record<ContactTab, Values>>({
    patient: empty("patient"),
    partner: empty("partner"),
    donate: empty("donate"),
  });
  const [errors, setErrors] = useState<Record<ContactTab, Record<string, string>>>({ patient: {}, partner: {}, donate: {} });
  const [status, setStatus] = useState<Record<ContactTab, Status>>({ patient: "idle", partner: "idle", donate: "idle" });
  const [serverError, setServerError] = useState<Record<ContactTab, string>>({ patient: "", partner: "", donate: "" });
  const closeTimer = useRef(0);
  const uid = useId();

  const open = useCallback((which: ContactTab, preset?: Values) => {
    window.clearTimeout(closeTimer.current);
    setTab(which);
    // Preselect options (e.g. "Refer a child") without wiping what's typed
    if (preset) {
      const known = Object.fromEntries(
        Object.entries(preset).filter(([k]) => FORMS[which].fields.some((f) => f.key === k || f.addon?.key === k)),
      );
      setValues((v) => ({ ...v, [which]: { ...v[which], ...known } }));
    }
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    // next frame so the slide-in transition runs
    requestAnimationFrame(() => setPhase("open"));
  }, []);

  const close = useCallback(() => {
    setPhase((p) => (p === "closed" ? p : "closing"));
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      dialogRef.current?.close();
      setPhase("closed");
    }, CLOSE_MS);
  }, []);

  // Open from anywhere via openContact()
  useEffect(() => {
    const onOpen = (e: Event) => {
      const req = (e as CustomEvent<ContactRequest | undefined>).detail;
      open(req?.tab ?? "patient", req?.preset);
    };
    window.addEventListener(CONTACT_EVENT, onOpen);
    return () => {
      window.removeEventListener(CONTACT_EVENT, onOpen);
      window.clearTimeout(closeTimer.current);
    };
  }, [open]);

  // Lock page scroll while the drawer is up
  useEffect(() => {
    if (phase === "closed") return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [phase === "closed"]); // eslint-disable-line react-hooks/exhaustive-deps

  // Esc: animate out instead of closing instantly
  const onCancel = (e: React.SyntheticEvent) => {
    e.preventDefault();
    close();
  };

  const setField = (key: string, value: string) => {
    setValues((v) => ({ ...v, [tab]: { ...v[tab], [key]: value } }));
    if (errors[tab][key]) setErrors((er) => ({ ...er, [tab]: { ...er[tab], [key]: "" } }));
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const current = tab;
    const found = validate(current, values[current]);
    setErrors((er) => ({ ...er, [current]: found }));
    if (Object.keys(found).length) {
      // focus the first invalid field
      const first = FORMS[current].fields.find((f) => found[f.key]);
      if (first) form.querySelector<HTMLElement>(`[name="${first.key}"]`)?.focus();
      return;
    }
    setStatus((s) => ({ ...s, [current]: "sending" }));
    setServerError((s) => ({ ...s, [current]: "" }));
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: current,
          ...values[current],
          website: (form.elements.namedItem("website") as HTMLInputElement | null)?.value ?? "",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors((er) => ({ ...er, [current]: data.errors }));
        throw new Error(data.error || "Something went wrong. Please try again.");
      }
      setStatus((s) => ({ ...s, [current]: "sent" }));
    } catch (err) {
      setStatus((s) => ({ ...s, [current]: "error" }));
      setServerError((s) => ({
        ...s,
        [current]: err instanceof Error ? err.message : "Something went wrong. Please try again.",
      }));
    }
  };

  const reset = (which: ContactTab) => {
    setValues((v) => ({ ...v, [which]: empty(which) }));
    setErrors((er) => ({ ...er, [which]: {} }));
    setStatus((s) => ({ ...s, [which]: "idle" }));
  };

  // Arrow keys move between tabs
  const onTabKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const next = tab === "patient" ? "partner" : "patient";
    setTab(next);
    document.getElementById(`${uid}-tab-${next}`)?.focus();
  };

  const tabIndex = TABS.findIndex((t) => t.id === tab);
  const heading = HEADINGS[tab];

  return (
    <dialog
      ref={dialogRef}
      className="contact-drawer"
      data-phase={phase}
      aria-labelledby={`${uid}-title`}
      onCancel={onCancel}
    >
      <div className="contact-drawer__scrim" onClick={close} aria-hidden="true" />

      <div className="contact-drawer__panel" data-tab={tab}>
        <header className="contact-drawer__head">
          <div>
            <p className="contact-drawer__eyebrow">{heading.eyebrow}</p>
            <h2 id={`${uid}-title`} className="contact-drawer__title">
              {heading.title}
            </h2>
          </div>
          <button type="button" className="contact-drawer__close" onClick={close} aria-label="Close contact form">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <div
          className="contact-drawer__tabs"
          role="tablist"
          aria-label="Who is getting in touch?"
          onKeyDown={onTabKey}
          hidden={tab === "donate"}
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              id={`${uid}-tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              aria-controls={`${uid}-panel-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              className="contact-drawer__tab"
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
          <span className="contact-drawer__tab-indicator" style={{ "--i": tabIndex } as CSSProperties} />
        </div>

        <div className="contact-drawer__body">
          {PANES.map((id) => {
            const def = FORMS[id];
            const name = firstName(id, values[id]);
            const st = status[id];
            const v = values[id];
            const er = errors[id];
            return (
              <div
                key={id}
                id={`${uid}-panel-${id}`}
                role={id === "donate" ? undefined : "tabpanel"}
                aria-labelledby={id === "donate" ? `${uid}-title` : `${uid}-tab-${id}`}
                className="contact-drawer__pane"
                hidden={tab !== id}
              >
                {st === "sent" ? (
                  <div className="contact-drawer__done" role="status">
                    <span className="contact-drawer__done-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <h3>Thank you{name ? `, ${name}` : ""}!</h3>
                    <p>{THANKS[id](v)}</p>
                    <div className="contact-drawer__done-actions">
                      <button type="button" className="btn btn--primary" onClick={close}>
                        Close
                      </button>
                      <button type="button" className="btn btn--outline-dark" onClick={() => reset(id)}>
                        Send another
                      </button>
                    </div>
                  </div>
                ) : (
                  <form className="contact-form" noValidate onSubmit={onSubmit}>
                    <p className="contact-form__intro">{def.intro}</p>

                    {/* Honeypot (hidden from people and assistive tech) */}
                    <div className="contact-form__hp" aria-hidden="true">
                      <label>
                        Website
                        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                      </label>
                    </div>

                    <div className="contact-form__grid">
                      {def.fields.map((f) => {
                        const fid = `${uid}-${id}-${f.key}`;
                        const err = er[f.key];
                        const common = {
                          id: fid,
                          name: f.key,
                          value: v[f.key],
                          required: f.required,
                          "aria-invalid": err ? true : undefined,
                          "aria-describedby": err ? `${fid}-err` : undefined,
                          className: "contact-form__control",
                        };
                        return (
                          <div key={f.key} className={`contact-form__field${f.half ? " contact-form__field--half" : ""}`}>
                            <label htmlFor={fid} className="contact-form__label">
                              {f.label}
                              {!f.required && <span className="contact-form__optional"> (optional)</span>}
                            </label>
                            {f.type === "select" ? (
                              <div className="contact-form__select">
                                <select {...common} onChange={(e) => setField(f.key, e.target.value)}>
                                  <option value="" disabled>
                                    Select an option
                                  </option>
                                  {f.options!.map((o) => (
                                    <option key={o} value={o}>
                                      {o}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            ) : f.type === "textarea" ? (
                              <textarea
                                {...common}
                                rows={4}
                                maxLength={3000}
                                placeholder={f.placeholder}
                                onChange={(e) => setField(f.key, e.target.value)}
                              />
                            ) : f.addon ? (
                              <div className="contact-form__addon">
                                <div className="contact-form__select">
                                  <select
                                    name={f.addon.key}
                                    value={v[f.addon.key]}
                                    aria-label={f.addon.label}
                                    className="contact-form__control"
                                    onChange={(e) => setField(f.addon!.key, e.target.value)}
                                  >
                                    {f.addon.options.map((o) => (
                                      <option key={o.value} value={o.value}>
                                        {o.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <input
                                  {...common}
                                  type="text"
                                  inputMode="decimal"
                                  autoComplete={f.autoComplete}
                                  placeholder={f.placeholder}
                                  maxLength={40}
                                  onChange={(e) => setField(f.key, e.target.value)}
                                />
                              </div>
                            ) : (
                              <input
                                {...common}
                                type={f.type ?? "text"}
                                inputMode={f.type === "tel" ? "tel" : f.type === "email" ? "email" : undefined}
                                autoComplete={f.autoComplete}
                                placeholder={f.placeholder}
                                maxLength={f.type === "email" ? 160 : 120}
                                onChange={(e) => setField(f.key, e.target.value)}
                              />
                            )}
                            {err && (
                              <p id={`${fid}-err`} className="contact-form__error">
                                {err}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {st === "error" && serverError[id] && (
                      <p className="contact-form__alert" role="alert">
                        {serverError[id]}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="btn btn--primary btn--lg contact-form__submit"
                      disabled={st === "sending"}
                      aria-busy={st === "sending"}
                    >
                      {st === "sending" ? (
                        <>
                          <span className="contact-form__spinner" aria-hidden="true" /> Sending…
                        </>
                      ) : (
                        def.submit
                      )}
                    </button>
                    <p className="contact-form__note">
                      Your details go straight to the Dynalimb team and are only used to respond to you.
                    </p>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </dialog>
  );
}

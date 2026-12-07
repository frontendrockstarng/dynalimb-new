"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { BANK, CAMPAIGN, GIVE_EVENT } from "@/lib/campaign";
import { openContact } from "@/lib/contactOptions";

const CLOSE_MS = 300;

/** Copies text, with a fallback for browsers/contexts without the Clipboard API. */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2.5" />
      <path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/**
 * "Donate now": bank transfer details for the Christmas campaign, with a
 * copy button for the account number. Opened from anywhere via openGive().
 */
export function GiveModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  const [copied, setCopied] = useState(false);
  const closeTimer = useRef(0);
  const copyTimer = useRef(0);
  const uid = useId();

  const open = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    setCopied(false);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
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

  useEffect(() => {
    window.addEventListener(GIVE_EVENT, open);
    return () => {
      window.removeEventListener(GIVE_EVENT, open);
      window.clearTimeout(closeTimer.current);
      window.clearTimeout(copyTimer.current);
    };
  }, [open]);

  // Lock page scroll while open
  useEffect(() => {
    if (phase === "closed") return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [phase === "closed"]); // eslint-disable-line react-hooks/exhaustive-deps

  const onCopy = async () => {
    const ok = await copyText(BANK.accountNumber);
    if (!ok) return;
    setCopied(true);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
  };

  // Hand over to the pledge form so the team can thank and update the donor
  const tellUs = () => {
    close();
    window.setTimeout(() => openContact("donate"), CLOSE_MS);
  };

  return (
    <dialog
      ref={dialogRef}
      className="give-modal"
      data-phase={phase}
      aria-labelledby={`${uid}-title`}
      aria-describedby={`${uid}-desc`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      // Clicking the backdrop (the dialog itself, outside the card) closes it
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="give-modal__card">
        <div className="give-modal__media">
          <Image
            src="/assets/christmas/childrenGive3.webp"
            alt=""
            fill
            sizes="(width < 640px) 100vw, 460px"
            style={{ objectPosition: "center 40%" }}
          />
          <button type="button" className="give-modal__close" onClick={close} aria-label="Close bank details">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="give-modal__body">
          <p className="give-modal__eyebrow">The Christmas campaign</p>
          <h2 id={`${uid}-title`} className="give-modal__title">
            Donate by bank transfer
          </h2>
          <p id={`${uid}-desc`} className="give-modal__intro">
            Every gift brings a child closer to a prosthetic limb this Christmas. Transfer any amount to the account
            below.
          </p>

          {BANK.isPlaceholder && (
            <p className="give-modal__notice" role="note">
              Sample details for preview. Real account details are coming soon, so please don’t transfer yet.
            </p>
          )}

          <dl className="give-modal__details">
            <div className="give-modal__row">
              <dt>Bank name</dt>
              <dd>{BANK.bankName}</dd>
            </div>
            <div className="give-modal__row">
              <dt>Account name</dt>
              <dd>{BANK.accountName}</dd>
            </div>
            <div className="give-modal__row give-modal__row--number">
              <dt>Account number</dt>
              <dd>
                <span className="give-modal__number">{BANK.accountNumber}</span>
                <button
                  type="button"
                  className="give-modal__copy"
                  data-copied={copied || undefined}
                  onClick={onCopy}
                  aria-label={copied ? "Account number copied" : `Copy account number ${BANK.accountNumber}`}
                >
                  {copied ? <CheckIcon /> : <CopyIcon />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </dd>
            </div>
            <div className="give-modal__row">
              <dt>Narration</dt>
              <dd>{BANK.reference}</dd>
            </div>
          </dl>
          <p className="sr-only" aria-live="polite">
            {copied ? "Account number copied to clipboard" : ""}
          </p>

          <div className="give-modal__actions">
            <button type="button" className="btn btn--primary btn--lg" onClick={tellUs}>
              I’ve made a transfer
            </button>
            {CAMPAIGN.donateUrl && (
              <a href={CAMPAIGN.donateUrl} target="_blank" rel="noopener" className="btn btn--outline-dark btn--lg">
                Pay online
              </a>
            )}
          </div>
          <p className="give-modal__note">
            Let us know once you’ve given so we can thank you and share updates on the children you support. Questions?{" "}
            <a href={`mailto:${CAMPAIGN.email}?subject=Christmas%20campaign`}>{CAMPAIGN.email}</a>
          </p>
        </div>
      </div>
    </dialog>
  );
}

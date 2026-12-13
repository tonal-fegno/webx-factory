"use client";

import { useRef, useState, type FormEvent } from "react";
import { SITE } from "@/content/site";

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "w-full rounded-[calc(var(--radius-card)/2)] border border-line bg-bg px-4 py-3.5 text-fg placeholder:text-muted/70 transition-colors focus:border-accent-ink focus:outline-none";
const label = "mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-muted";

/**
 * Enquiry form for static sites. Posts to Web3Forms when NEXT_PUBLIC_WEB3FORMS_KEY is set,
 * otherwise opens the visitor's email app with the enquiry filled in (never a dead form).
 * Without JavaScript the form still posts (Web3Forms) or opens the email app (mailto).
 * Has a honeypot and a double-submit guard. If you switch provider, update the CSP in vercel.json.
 */
export function ContactForm({
  topics,
  topicLabel = "What is it about?",
  subject = "Website enquiry",
  messageHint = "Anything we should know?",
}: {
  topics: readonly string[];
  topicLabel?: string;
  subject?: string;
  messageHint?: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const inFlight = useRef(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlight.current) return;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    delete data.access_key; // sent explicitly below
    delete data.subject;
    if (data.botcheck) return;

    const summary = [`Name: ${data.name}`, `Email: ${data.email}`, `Phone: ${data.phone}`, `${topicLabel} ${data.topic}`, "", data.message].join("\n");

    if (!SITE.formKey) {
      window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(`${subject}: ${data.name}`)}&body=${encodeURIComponent(summary)}`;
      setStatus("sent");
      return;
    }

    setStatus("sending");
    inFlight.current = true;
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: SITE.formKey, subject: `${subject}: ${data.name}`, from_name: `${SITE.shortName} website`, ...data }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as { success?: boolean };
      if (!json.success) throw new Error("failed");
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    } finally {
      inFlight.current = false;
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="rounded-[var(--radius-card)] border border-accent/50 bg-surface p-10">
        <h3 className="display text-4xl">Thank you.</h3>
        <p className="mt-4 max-w-md leading-relaxed text-muted">
          {SITE.formKey
            ? "We've received your message and will reply within one business day."
            : `Your email app should have opened with your message ready to send. If it didn't, email us at ${SITE.email}.`}
        </p>
      </div>
    );
  }

  return (
    // method/action make the form work even if JavaScript fails to load (Modern Web Guidance: forms).
    // With JS, onSubmit takes over and posts via fetch instead.
    <form
      onSubmit={onSubmit}
      method="post"
      action={SITE.formKey ? "https://api.web3forms.com/submit" : `mailto:${SITE.email}`}
      encType={SITE.formKey ? undefined : "text/plain"}
      className="grid gap-5 sm:grid-cols-2"
    >
      {SITE.formKey && (
        <>
          <input type="hidden" name="access_key" value={SITE.formKey} />
          <input type="hidden" name="subject" value={subject} />
        </>
      )}
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      <div className="sm:col-span-2">
        <label htmlFor="name" className={label}>Full name</label>
        <input id="name" name="name" required autoComplete="name" className={field} />
      </div>
      <div>
        <label htmlFor="email" className={label}>Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} className={field} />
      </div>
      <div>
        <label htmlFor="phone" className={label}>Phone</label>
        <input id="phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" className={field} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="topic" className={label}>{topicLabel}</label>
        <select id="topic" name="topic" className={field} defaultValue={topics[0]}>
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
          <option>Something else</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="message" className={label}>
          {messageHint} <span className="normal-case tracking-normal">(optional)</span>
        </label>
        <textarea id="message" name="message" rows={4} className={field} />
      </div>
      <div className="flex flex-col gap-5 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-xs leading-relaxed text-muted">We only use your details to reply to this message. We never share them.</p>
        <button
          type="submit"
          disabled={status === "sending"}
          className="group inline-flex items-center justify-center gap-3 rounded-[var(--radius-btn)] bg-accent px-8 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-on-accent transition-colors hover:bg-fg hover:text-bg disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Send"}
          <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
        </button>
      </div>
      {status === "error" && (
        <p role="alert" className="text-sm text-accent-ink sm:col-span-2">
          Something went wrong. Please {SITE.phone ? `call ${SITE.phone} or ` : ""}email {SITE.email}.
        </p>
      )}
    </form>
  );
}

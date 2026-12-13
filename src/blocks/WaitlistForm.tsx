"use client";

import { useRef, useState, type FormEvent } from "react";
import { SITE } from "@/content/site";

type Status = "idle" | "sending" | "sent" | "error";

/**
 * One-field email signup (waitlist, newsletter, launch alert) for static sites.
 * Same delivery as ContactForm: Web3Forms when NEXT_PUBLIC_WEB3FORMS_KEY is set, otherwise the visitor's email app (mailto).
 * Works without JavaScript (method + action). `id` keeps input ids unique when the form appears twice on a page.
 */
export function WaitlistForm({
  id,
  subject = "Waitlist",
  button = "Join the waitlist",
  note,
  className = "",
}: {
  id: string;
  subject?: string;
  button?: string;
  note?: string;
  className?: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const inFlight = useRef(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlight.current) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("botcheck")) return;
    const email = String(data.get("email") ?? "");

    if (!SITE.formKey) {
      window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Please add ${email} to the ${subject.toLowerCase()}.`)}`;
      setStatus("sent");
      return;
    }

    setStatus("sending");
    inFlight.current = true;
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: SITE.formKey, subject: `${subject}: ${email}`, from_name: `${SITE.shortName} website`, email }),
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
      <p role="status" className={`text-lg ${className}`}>
        {SITE.formKey ? "You're on the list. We'll email you on launch day." : `Your email app should have opened. If it didn't, write to ${SITE.email}.`}
      </p>
    );
  }

  return (
    <div className={className}>
      <form
        onSubmit={onSubmit}
        method="post"
        action={SITE.formKey ? "https://api.web3forms.com/submit" : `mailto:${SITE.email}`}
        encType={SITE.formKey ? undefined : "text/plain"}
        className="flex flex-col gap-3 sm:flex-row"
      >
        {SITE.formKey && (
          <>
            <input type="hidden" name="access_key" value={SITE.formKey} />
            <input type="hidden" name="subject" value={subject} />
          </>
        )}
        <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
        <label htmlFor={`${id}-email`} className="sr-only">
          Email address
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="you@example.com"
          className="min-h-14 w-full rounded-[var(--radius-btn)] border border-fg/30 bg-bg/60 px-6 text-base text-fg backdrop-blur placeholder:text-fg/60 transition-colors focus:border-accent focus:outline-none sm:w-80"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="min-h-14 shrink-0 rounded-[var(--radius-btn)] bg-accent px-7 font-semibold text-on-accent transition-[background,color,transform] duration-300 ease-[var(--ease-brand)] hover:bg-fg active:scale-[0.98] disabled:opacity-60"
        >
          {status === "sending" ? "Adding you…" : button}
        </button>
      </form>
      {note && <p className="mt-3 text-sm text-fg/75">{note}</p>}
      {status === "error" && (
        <p role="alert" className="mt-3 text-sm text-accent-ink">
          That didn&apos;t go through. Please email {SITE.email}.
        </p>
      )}
    </div>
  );
}

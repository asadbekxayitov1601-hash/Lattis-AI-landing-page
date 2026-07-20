"use client";

import { useId, useState, type FormEvent } from "react";
import { WAITLIST_ENDPOINT } from "@/lib/metrics";

type Status = "idle" | "submitting" | "success" | "error";

/** Mirrors the server-side check in app/api/waitlist/route.ts. */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface WaitlistFormProps {
  /** Compact single-row variant for the hero; omit for the large CTA variant. */
  compact?: boolean;
}

export default function WaitlistForm({ compact = false }: WaitlistFormProps) {
  const inputId = useId();
  const statusId = useId();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();

    // Inline validation before we touch the network.
    if (!EMAIL_RE.test(value) || value.length > 254) {
      setStatus("error");
      setMessage("Enter a valid email address.");
      return;
    }

    setStatus("submitting");
    setMessage("");
    try {
      const res = await fetch(WAITLIST_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value }),
      });
      if (res.status === 422) {
        setStatus("error");
        setMessage("Enter a valid email address.");
        return;
      }
      if (!res.ok) throw new Error(`waitlist responded ${res.status}`);
      setStatus("success");
      setMessage("You're on the list. We'll email you when early access opens.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    }
  }

  return (
    <div className={compact ? "w-full max-w-md" : "mx-auto w-full max-w-xl"}>
      {/* The form unmounts on success; the aria-live region below persists in
          the same DOM slot, so the confirmation is announced to screen readers. */}
      {status !== "success" && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-3 sm:flex-row"
        >
          <label htmlFor={inputId} className="sr-only">
            Work email
          </label>
          <input
            id={inputId}
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            required
            placeholder="you@company.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status === "error") {
                setStatus("idle");
                setMessage("");
              }
            }}
            aria-invalid={status === "error" ? true : undefined}
            aria-describedby={statusId}
            disabled={status === "submitting"}
            className={
              compact
                ? "input-dark flex-1"
                : "input-dark flex-1 px-5 py-4 text-base"
            }
          />
          <button
            type="submit"
            disabled={status === "submitting"}
            className={
              compact
                ? "btn-accent whitespace-nowrap"
                : "btn-accent whitespace-nowrap px-7 py-4 text-base"
            }
          >
            {status === "submitting"
              ? "Joining…"
              : compact
                ? "Join waitlist"
                : "Join the waitlist"}
          </button>
        </form>
      )}

      <p
        id={statusId}
        aria-live="polite"
        className={`mt-3 min-h-[1.25rem] text-sm ${
          status === "error"
            ? "text-red-400"
            : status === "success"
              ? "text-accent-teal"
              : "text-slate-dim"
        } ${compact ? "" : "text-center"}`}
      >
        {message}
      </p>
    </div>
  );
}

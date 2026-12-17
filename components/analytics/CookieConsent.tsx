"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import {
  applyConsentChoice,
  readConsentChoice,
  type ConsentChoice,
} from "@/lib/analytics";

export function CookieBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sync = () => setOpen(readConsentChoice() === null);
    sync();
    window.addEventListener("toybloom-consent", sync);
    return () => window.removeEventListener("toybloom-consent", sync);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.paddingBottom;
    document.body.style.paddingBottom = "12rem";
    return () => {
      document.body.style.paddingBottom = previous;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:justify-end sm:p-5">
      <div
        role="region"
        aria-label="Cookie choices"
        className="pointer-events-auto w-full max-w-md rounded-3xl border border-cream-200 bg-white p-4 shadow-card"
      >
        <p className="font-display text-base font-extrabold text-ink-900">Cookies</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-600">
          Analytics stays off unless you accept. We use Google Analytics to see which
          pages help families shop. Reject leaves analytics cookies off.{" "}
          <Link
            href="/privacy"
            className="font-semibold text-teal-700 underline decoration-teal-200 underline-offset-2 hover:text-teal-800"
          >
            Privacy policy
          </Link>
        </p>
        <div className="mt-3 flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => applyConsentChoice("denied")}
          >
            Reject
          </Button>
          <Button
            type="button"
            size="sm"
            className="flex-1"
            onClick={() => applyConsentChoice("granted")}
          >
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
}

export function CookieChoices() {
  const [choice, setChoice] = useState<ConsentChoice | null | undefined>(undefined);

  useEffect(() => {
    const sync = () => setChoice(readConsentChoice());
    sync();
    window.addEventListener("toybloom-consent", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("toybloom-consent", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const status =
    choice === undefined
      ? "Checking this browser…"
      : choice === "granted"
        ? "Analytics is on for this browser."
        : choice === "denied"
          ? "Analytics is off for this browser."
          : "You have not chosen yet. The banner stays until you Accept or Reject.";

  return (
    <div className="rounded-3xl border border-cream-200 bg-white p-5 shadow-soft">
      <p className="font-display text-lg font-extrabold text-ink-900">Your cookie choice</p>
      <p className="mt-2 text-sm leading-relaxed" aria-live="polite">
        {status}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => applyConsentChoice("denied")}>
          Reject
        </Button>
        <Button type="button" size="sm" onClick={() => applyConsentChoice("granted")}>
          Accept
        </Button>
      </div>
    </div>
  );
}

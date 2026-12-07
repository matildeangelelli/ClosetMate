"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Camera, ShoppingBag, Sparkles, X } from "lucide-react";

const DISMISSED_KEY = "closetmate.welcome-dismissed";
const CHANGE_EVENT = "closetmate-welcome-change";

const STEPS = [
  { icon: Camera, label: "Add your clothes" },
  { icon: Sparkles, label: "Get outfit ideas" },
  { icon: ShoppingBag, label: "Shop only what's missing" },
] as const;

let dismissedForVisit = false;

function subscribeDismissed(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function isWelcomeDismissed() {
  if (dismissedForVisit) return true;
  try {
    return localStorage.getItem(DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

function dismissWelcome() {
  dismissedForVisit = true;
  try {
    localStorage.setItem(DISMISSED_KEY, "1");
  } catch {
    // The banner still stays closed for this visit.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useWelcomeDismissed() {
  return useSyncExternalStore(subscribeDismissed, isWelcomeDismissed, () => false);
}

export function ClosetWelcome({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <section className="relative mt-6 rounded-3xl border border-line bg-sand px-4 py-4 pr-12">
        <button
          type="button"
          onClick={dismissWelcome}
          aria-label="Dismiss welcome"
          className="absolute top-1 right-1 flex h-11 w-11 items-center justify-center rounded-full text-ink"
        >
          <X size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <h2 className="font-display text-xl font-semibold leading-tight tracking-[-0.02em] text-ink">
          Your closet, styled by AI
        </h2>
        <p className="mt-1.5 text-sm leading-5 text-muted">
          Snap your clothes, get outfits from what you already own, and find the one piece
          that completes the look.
        </p>
        <Link
          href="/outfits"
          className="mt-4 inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-card"
        >
          Style me
        </Link>
      </section>
    );
  }

  return (
    <section className="mt-6 rounded-3xl border border-line bg-sand px-4 py-5">
      <h2 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink">
        Your closet, styled by AI
      </h2>
      <p className="mt-3 text-[15px] leading-6 text-ink">
        Snap your clothes, get outfits from what you already own, and find the one piece
        that completes the look.
      </p>
      <ol className="mt-5 grid grid-cols-3 gap-2">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
          <li key={step.label} className="min-w-0 text-center">
            <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-card text-ink">
              <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="mt-2 block text-[11px] leading-4 font-medium text-ink">
              {step.label}
            </span>
          </li>
          );
        })}
      </ol>
      <Link
        href="/outfits"
        className="mt-5 flex min-h-12 items-center justify-center rounded-full bg-ink px-5 text-sm font-medium text-card"
      >
        Style me
      </Link>
    </section>
  );
}

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Camera, ShoppingBag, Sparkles } from "lucide-react";

const STEPS: {
  icon: typeof Camera;
  title: string;
  detail: string;
  href?: string;
}[] = [
  {
    icon: Camera,
    title: "Add your clothes",
    detail: "Snap one piece you own",
  },
  {
    icon: Sparkles,
    title: "Get outfit ideas",
    detail: "See how to wear it",
    href: "/outfits",
  },
  {
    icon: ShoppingBag,
    title: "Shop what's missing",
    detail: "Buy only the piece that completes it",
    href: "/shop",
  },
];

export function ClosetWelcome({ onAdd }: { onAdd: () => void }) {
  return (
    <section className="mt-6 rounded-3xl border border-line bg-sand px-4 py-5">
      <h2 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink">
        Your closet, styled by AI
      </h2>
      <p className="mt-3 text-[15px] leading-6 text-ink">
        Photograph your clothes. ClosetMate builds outfits from what you already own, then
        points you to the one piece that completes the look.
      </p>
      <ul className="mt-4 grid gap-2">
        {STEPS.map((step) => (
          <li key={step.title}>
            <StepRow step={step} onAdd={onAdd} />
          </li>
        ))}
      </ul>
      <div className="mt-4 flex gap-2">
        <Link
          href="/outfits"
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-ink px-3 text-sm font-medium text-card active:scale-[0.98]"
        >
          Style me
        </Link>
        <Link
          href="/rate"
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-line bg-card px-3 text-center text-sm font-medium leading-tight text-ink active:scale-[0.98]"
        >
          Rate my outfit
        </Link>
      </div>
    </section>
  );
}

function StepRow({
  step,
  onAdd,
}: {
  step: (typeof STEPS)[number];
  onAdd: () => void;
}) {
  const Icon = step.icon;
  const className =
    "flex min-h-11 w-full items-center gap-3 rounded-2xl bg-card px-3 py-3 text-left";
  const inner = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand text-ink">
        <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-ink">{step.title}</span>
        <span className="mt-0.5 block text-xs leading-4 text-muted">{step.detail}</span>
      </span>
    </>
  );

  if (step.href) {
    return (
      <motion.div whileTap={{ scale: 0.98 }}>
        <Link href={step.href} className={className}>
          {inner}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      onClick={onAdd}
      className={className}
    >
      {inner}
    </motion.button>
  );
}

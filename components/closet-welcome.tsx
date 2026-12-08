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
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="wash mt-6 rounded-3xl border border-line px-4 py-5 shadow-[0_18px_40px_-28px_rgb(23_23_23/0.45)]"
    >
      <h2 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink">
        Your closet, styled by AI
      </h2>
      <p className="mt-3 text-[15px] leading-6 text-ink">
        Photograph your clothes. ClosetMate builds outfits from what you already own, then
        points you to the one piece that completes the look.
      </p>
      <ul className="mt-4 grid gap-2">
        {STEPS.map((step, index) => (
          <motion.li
            key={step.title}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.12 + index * 0.07, ease: [0.22, 1, 0.36, 1] }}
          >
            <StepRow step={step} onAdd={onAdd} />
          </motion.li>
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
    </motion.section>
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

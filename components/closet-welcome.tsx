"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const STEPS: { title: string; detail: string; href?: string }[] = [
  { title: "Add your clothes", detail: "Snap one piece" },
  { title: "Get outfit ideas", detail: "See how to wear it", href: "/outfits" },
  { title: "Shop what's missing", detail: "Buy the one piece", href: "/shop" },
];

export function ClosetWelcome({ onAdd }: { onAdd: () => void }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="mt-8"
    >
      <h2 className="display-title text-ink">
        Your closet, styled by <em className="italic">AI</em>
      </h2>
      <p className="body-copy mt-4 max-w-[20rem] text-ink">
        Photograph your clothes. ClosetMate builds outfits from what you already own, then
        points you to the one piece that completes the look.
      </p>
      <ol className="mt-8 grid grid-cols-3 gap-2">
        {STEPS.map((step, index) => (
          <li key={step.title}>
            <Step step={step} index={index} onAdd={onAdd} />
          </li>
        ))}
      </ol>
      <div className="mt-8 flex gap-2">
        <Link href="/outfits" className="btn-primary flex-1">
          Style me
        </Link>
        <Link href="/rate" className="btn-secondary flex-1 px-3 text-center">
          Rate my outfit
        </Link>
      </div>
    </motion.section>
  );
}

function Step({
  step,
  index,
  onAdd,
}: {
  step: (typeof STEPS)[number];
  index: number;
  onAdd: () => void;
}) {
  const inner = (
    <>
      <span className="font-display text-[28px] leading-none tracking-[-0.03em] text-ink">
        {String(index + 1).padStart(2, "0")}
      </span>
      <span className="item-name mt-3 block">{step.title}</span>
      <span className="mt-1 block text-[11px] leading-4 text-muted">{step.detail}</span>
    </>
  );
  const className = "flex min-h-11 w-full flex-col items-start text-left";

  if (step.href) {
    return (
      <Link href={step.href} className={className}>
        {inner}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onAdd} className={className}>
      {inner}
    </button>
  );
}

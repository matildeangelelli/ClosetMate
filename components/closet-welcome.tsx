"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

type Step = { text: string; detail: string; action: "add" | "/outfits" | "/shop" };

const STEPS: Step[] = [
  { text: "Snap your clothes", detail: "AI tags each piece for you.", action: "add" },
  {
    text: "Pick an occasion and the weather",
    detail: "get outfits from your own closet.",
    action: "/outfits",
  },
  { text: "See the one missing piece", detail: "and where to buy it.", action: "/shop" },
];

/** The home intro: brand, what the app does, three tappable steps, and the main buttons. */
export function ClosetWelcome({
  onAdd,
  onDemo,
  closetEmpty,
}: {
  onAdd: () => void;
  onDemo: () => void;
  closetEmpty: boolean;
}) {
  const reduceMotion = useReducedMotion();
  // Fade and rise in. With reduced motion, everything simply appears.
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: reduceMotion
      ? { duration: 0 }
      : { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section aria-labelledby="home-title" className="mb-8">
      <motion.div {...rise(0)}>
        <h1
          id="home-title"
          className="font-display text-[48px] font-medium leading-none tracking-[-0.03em] text-ink"
        >
          Closet<em className="italic">Mate</em>
        </h1>
        <p className="kicker mt-3">Your AI stylist</p>
      </motion.div>

      <motion.p {...rise(0.06)} className="mt-6 text-[17px] leading-[1.5] text-ink">
        ClosetMate turns the clothes you already own into outfits, and tells you the one piece
        worth buying to complete the look.
      </motion.p>

      <motion.ol {...rise(0.12)} className="mt-6 divide-y divide-line">
        {STEPS.map((step, index) => (
          <li key={step.text}>
            <StepRow step={step} index={index} onAdd={onAdd} />
          </li>
        ))}
      </motion.ol>

      <motion.div {...rise(0.18)} className="mt-6">
        <div className="flex gap-2">
          <Link href="/outfits" className="btn-primary flex-1">
            Style me
          </Link>
          <button type="button" onClick={onAdd} className="btn-secondary flex-1 px-3">
            Add your clothes
          </button>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4">
          {closetEmpty ? (
            <button
              type="button"
              onClick={onDemo}
              className="chip-hit text-[14px] font-medium text-ink underline underline-offset-4"
            >
              or try the demo closet
            </button>
          ) : null}
          <Link href="/rate" className="chip-hit text-[14px] text-muted underline underline-offset-4">
            Rate my outfit
          </Link>
        </div>
      </motion.div>
    </section>
  );
}

function StepRow({ step, index, onAdd }: { step: Step; index: number; onAdd: () => void }) {
  const inner = (
    <>
      <span className="w-8 shrink-0 font-display text-[20px] italic leading-none text-ink">
        {String(index + 1).padStart(2, "0")}
      </span>
      <span className="text-[15px] leading-[1.4] text-ink">
        <span className="font-medium">{step.text}</span>
        <span className="text-muted"> — {step.detail}</span>
      </span>
    </>
  );
  const className = "flex min-h-12 w-full items-center gap-3 py-3 text-left";
  if (step.action === "add") {
    return (
      <button type="button" onClick={onAdd} className={className}>
        {inner}
      </button>
    );
  }
  return (
    <Link href={step.action} className={className}>
      {inner}
    </Link>
  );
}

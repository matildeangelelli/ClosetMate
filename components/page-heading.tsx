"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

type PageHeadingProps = {
  title: string;
  detail: string;
};

export function PageHeading({ title, detail }: PageHeadingProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, -16]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0.45]);
  const words = title.trim().split(/\s+/);
  const accent = words.pop() ?? title;
  const lead = words.join(" ");

  return (
    <motion.header ref={ref} style={{ y, opacity }}>
      <h1 suppressHydrationWarning className="display-title text-ink">
        {lead ? `${lead} ` : null}
        <em className="italic">{accent}</em>
      </h1>
      <p suppressHydrationWarning className="body-copy mt-3 max-w-[18rem] text-muted">
        {detail}
      </p>
    </motion.header>
  );
}

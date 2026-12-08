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
  const y = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]);

  return (
    <motion.header ref={ref} style={{ y, opacity }}>
      <h1
        suppressHydrationWarning
        className="font-display text-[46px] font-medium leading-[0.92] tracking-[-0.03em] text-ink"
      >
        {title}
      </h1>
      <p suppressHydrationWarning className="mt-3 max-w-[18rem] text-[15px] leading-6 text-muted">
        {detail}
      </p>
    </motion.header>
  );
}

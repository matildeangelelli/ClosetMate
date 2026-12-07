"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

export function RetryNotice({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  const notice = useRef<HTMLDivElement>(null);

  useEffect(() => {
    notice.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [message]);

  return (
    <div
      ref={notice}
      role="alert"
      className="mt-4 scroll-mb-[calc(9rem+env(safe-area-inset-bottom,0px))] rounded-3xl bg-blush px-5 py-4"
    >
      <p className="text-sm leading-6 text-ink">{message}</p>
      <motion.button
        type="button"
        whileTap={{ scale: 0.98 }}
        onClick={onRetry}
        className="mt-3 inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-card"
      >
        Try again
      </motion.button>
    </div>
  );
}

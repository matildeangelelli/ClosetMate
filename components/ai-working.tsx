"use client";

import { motion } from "framer-motion";

const TILES = ["bg-sand", "bg-sky"] as const;

export function AiWorking({
  label,
  compact = false,
}: {
  label: string;
  compact?: boolean;
}) {
  return (
    <div className={compact ? "mt-5" : "mt-8"} aria-live="polite" aria-busy="true">
      <div className="flex items-center gap-3">
        <span className="flex gap-1" aria-hidden="true">
          {[0, 1, 2].map((dot) => (
            <motion.span
              key={dot}
              className="h-1.5 w-1.5 rounded-full bg-ink"
              animate={{ opacity: [0.25, 1, 0.25] }}
              transition={{
                duration: 1.1,
                repeat: Infinity,
                delay: dot * 0.16,
                ease: "easeInOut",
              }}
            />
          ))}
        </span>
        <p className="text-sm text-muted">{label}</p>
      </div>
      {compact ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {[104, 84, 120, 72].map((width, index) => (
            <motion.span
              key={width}
              className="h-11 rounded-full bg-line"
              style={{ width }}
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: index * 0.12 }}
            />
          ))}
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {TILES.map((tile, index) => (
            <motion.div
              key={tile}
              className={`relative h-56 overflow-hidden rounded-3xl ${tile}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: index * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <motion.div
                className="absolute inset-y-0 w-1/2 bg-card/60"
                animate={{ x: ["-120%", "220%"] }}
                transition={{
                  duration: 1.6,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: index * 0.25,
                }}
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

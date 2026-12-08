"use client";

import { Shirt } from "lucide-react";
import { useState } from "react";

export function ClothingPhoto({ src, alt }: { src: string; alt: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;

  if (failed || !src) {
    return (
      <span className="flex h-full w-full items-center justify-center text-muted">
        <Shirt size={22} strokeWidth={1.5} aria-hidden="true" />
        <span className="sr-only">{alt}</span>
      </span>
    );
  }

  return (
    // Closet photos are local data URLs or remote demo images.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className="h-full w-full object-contain"
      onError={() => setFailedSrc(src)}
    />
  );
}

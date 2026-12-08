"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ClothingPhoto } from "@/components/clothing-photo";
import { CATEGORIES, PASTEL_TILES, type ClosetItem, type ClothingCategory } from "@/lib/types";

const LABELS: Record<ClothingCategory, string> = {
  Tops: "Tops",
  Bottoms: "Trousers & skirts",
  Dresses: "Dresses",
  Outerwear: "Jackets & coats",
  Shoes: "Shoes",
  Accessories: "Accessories",
};

/** Lets you switch the piece being styled: pick a kind of clothing, then a piece. */
export function PiecePicker({ items, focus }: { items: ClosetItem[]; focus: ClosetItem }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const available = CATEGORIES.filter((category) =>
    items.some((item) => item.category === category),
  );
  const [picked, setPicked] = useState<ClothingCategory | null>(null);
  const category = picked && available.includes(picked) ? picked : focus.category;
  const pieces = items.filter((item) => item.category === category);

  function choose(id: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("item", id);
    router.replace(`/outfits?${params.toString()}`, { scroll: false });
  }

  if (items.length < 2) return null;

  return (
    <div className="mt-8">
      <p className="kicker">Style something else</p>
      <div className="phone-scroll -mx-5 mt-2 flex gap-2 overflow-x-auto px-5">
        {available.map((option) => {
          const selected = option === category;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => setPicked(option)}
              className="chip-hit shrink-0"
            >
              <span className={`chip whitespace-nowrap ${selected ? "bg-ink text-card" : "bg-chip text-ink"}`}>
                {LABELS[option]}
              </span>
            </button>
          );
        })}
      </div>
      <ul className="phone-scroll -mx-5 mt-3 flex gap-3 overflow-x-auto px-5 pb-1">
        {pieces.map((item) => {
          const current = item.id === focus.id;
          const tile = PASTEL_TILES[items.findIndex((entry) => entry.id === item.id) % PASTEL_TILES.length];
          return (
            <li key={item.id} className="w-[76px] shrink-0">
              <button
                type="button"
                onClick={() => choose(item.id)}
                aria-current={current ? "true" : undefined}
                aria-label={`Style the ${item.name}`}
                className="block w-full text-left"
              >
                <span
                  className={`product-shot block ${tile} ${current ? "ring-2 ring-ink ring-offset-2 ring-offset-paper" : ""}`}
                >
                  <ClothingPhoto src={item.imageDataUrl} alt={item.name} />
                </span>
                <span className="mt-2 block text-[12px] leading-4 text-ink">{item.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

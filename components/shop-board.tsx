"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { StoreLinks } from "@/components/store-links";
import { shopItem } from "@/lib/shop-items";
import {
  getClosetServerSnapshot,
  getClosetSnapshot,
  subscribeCloset,
  useHydrated,
} from "@/lib/closet-storage";
import { planOutfits } from "@/lib/styling";
import type { ClosetItem } from "@/lib/types";

export function ShopBoard() {
  const hydrated = useHydrated();
  const items = useSyncExternalStore(
    subscribeCloset,
    getClosetSnapshot,
    getClosetServerSnapshot,
  );

  const rows = useMemo(() => {
    const closet = items.map(toPiece);
    const seen = new Set<string>();
    const next: {
      id: string;
      owned: string;
      itemName: string;
      why: string;
      query: string;
      image: string;
    }[] = [];

    for (const item of items) {
      const plan = planOutfits({
        closet,
        focusId: item.id,
        occasion: "Weekend",
        weather: "Mild",
        exclude: [],
      });
      if (!plan.ok) continue;
      for (const outfit of plan.outfits) {
        const piece = outfit.missing_piece;
        if (!piece || seen.has(piece.search_query)) continue;
        seen.add(piece.search_query);
        next.push({
          id: `${item.id}-${piece.search_query}`,
          owned: item.name,
          itemName: piece.item_name,
          why: piece.why_it_matches,
          query: piece.search_query,
          image: item.imageDataUrl,
        });
      }
    }
    return next;
  }, [items]);

  return (
    <main>
      <PageHeading
        title="Shop"
        detail="Where to buy the one piece each look is missing."
      />
      {!hydrated ? (
        <ScreenSkeleton />
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-line bg-card px-5 py-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage text-ink">
            <ShoppingBag size={22} strokeWidth={1.75} />
          </div>
          <p className="mt-4 text-sm leading-6 text-muted">Add a piece first.</p>
          <Link
            href="/"
            className="mt-6 inline-flex min-h-12 items-center rounded-full bg-ink px-6 text-sm font-medium text-card"
          >
            Back to closet
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {rows.map((row) => {
            const buy = shopItem(row.query);
            return (
            <li key={row.id} className="rounded-3xl border border-line bg-card p-4">
              <div className="flex gap-4">
                <a
                  href={buy.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-28 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-sand"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={buy.image} alt={row.itemName} className="h-full w-full object-contain p-1" />
                </a>
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-[0.14em] text-muted">
                    With your {row.owned}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-semibold leading-none tracking-[-0.02em]">
                    {row.itemName}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-muted">{row.why}</p>
                </div>
              </div>
              <StoreLinks query={row.query} />
            </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}

function toPiece(item: ClosetItem) {
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    colors: item.colors,
    style: item.style,
    formality: item.formality,
  };
}

"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { MissingPieceCard } from "@/components/missing-piece-card";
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
import { PASTEL_TILES, type ClosetItem } from "@/lib/types";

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
        <ScreenSkeleton variant="list" />
      ) : items.length === 0 ? (
        <div className="mt-8 text-center">
          <p className="outfit-title">Add a piece first.</p>
          <Link href="/" className="btn-primary mt-8">
            Back to closet
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-8">
          {rows.map((row, index) => {
            const buy = shopItem(row.query);
            return (
            <li key={row.id}>
              <p className="kicker">With your {row.owned}</p>
              <MissingPieceCard
                itemName={row.itemName}
                why={row.why}
                searchQuery={row.query}
                href={buy.href}
                tile={PASTEL_TILES[index % PASTEL_TILES.length]}
              />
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

"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { Reveal } from "@/components/reveal";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import {
  getClosetServerSnapshot,
  getClosetSnapshot,
  subscribeCloset,
  useHydrated,
} from "@/lib/closet-storage";
import {
  getSavedServerSnapshot,
  getSavedSnapshot,
  subscribeSaved,
} from "@/lib/saved-outfits";
import { shopItem } from "@/lib/shop-items";

export function SavedOutfits() {
  const hydrated = useHydrated();
  const saved = useSyncExternalStore(
    subscribeSaved,
    getSavedSnapshot,
    getSavedServerSnapshot,
  );
  const closet = useSyncExternalStore(
    subscribeCloset,
    getClosetSnapshot,
    getClosetServerSnapshot,
  );

  return (
    <main>
      <PageHeading title="Saved" detail="Outfits you want to wear again." />
      {!hydrated ? (
        <ScreenSkeleton variant="look" />
      ) : saved.length === 0 ? (
        <Reveal index={1} className="mt-8 text-center">
          <p className="outfit-title">Style a piece, then tap the heart.</p>
          <Link href="/outfits" className="btn-primary mt-8">
            See outfits
          </Link>
        </Reveal>
      ) : (
        <ul className="mt-8 space-y-8">
          {saved.map((outfit, index) => {
            const focus = closet.find((item) => item.id === outfit.focusId);
            const missingPiece = outfit.item_ids.some(
              (id) => !closet.some((item) => item.id === id),
            );
            return (
              <li key={outfit.id}>
                <Reveal index={index + 1}>
                  <article>
                    <h2 className="outfit-title">{outfit.name}</h2>
                    <p className="body-copy mt-3 font-display italic">{outfit.styling_note}</p>
                    {missingPiece || !focus ? (
                      <p className="body-copy mt-3 text-muted">
                        A piece from this look is no longer in your closet.
                      </p>
                    ) : null}
                    {outfit.missing_piece ? (
                      <a
                        href={shopItem(outfit.missing_piece.search_query).href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="chip-hit mt-4"
                      >
                        <span className="chip border border-ink bg-transparent">
                          {outfit.missing_piece.item_name}
                        </span>
                      </a>
                    ) : null}
                    {focus ? (
                      <Link
                        href={`/outfits?item=${focus.id}`}
                        className="mt-2 flex min-h-11 items-center text-[14px] font-medium"
                      >
                        Style {focus.name} again
                      </Link>
                    ) : null}
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}

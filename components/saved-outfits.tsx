"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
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
        <ScreenSkeleton />
      ) : saved.length === 0 ? (
        <Reveal index={1} className="mt-8">
          <div className="rounded-3xl border border-line bg-card px-5 py-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blush text-ink">
              <Heart size={22} strokeWidth={1.75} />
            </div>
            <p className="mt-4 text-sm leading-6 text-muted">
              Style a piece, then tap the heart.
            </p>
          </div>
        </Reveal>
      ) : (
        <ul className="mt-8 space-y-5">
          {saved.map((outfit, index) => {
            const focus = closet.find((item) => item.id === outfit.focusId);
            const missingPiece = outfit.item_ids.some(
              (id) => !closet.some((item) => item.id === id),
            );
            return (
              <li key={outfit.id}>
                <Reveal index={index + 1}>
                  <article className="surface rounded-3xl border border-line bg-card px-5 py-5">
                    <h2 className="font-display text-2xl font-semibold leading-none tracking-[-0.02em]">
                      {outfit.name}
                    </h2>
                    <p className="mt-4 text-[15px] leading-6 text-ink">
                      {outfit.styling_note}
                    </p>
                    {missingPiece || !focus ? (
                      <p className="mt-3 text-sm leading-6 text-muted">
                        A piece from this look is no longer in your closet.
                      </p>
                    ) : null}
                    {outfit.missing_piece ? (
                      <a
                        href={shopItem(outfit.missing_piece.search_query).href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-ink"
                      >
                        Shop the {outfit.missing_piece.item_name.toLowerCase()} at Zara
                      </a>
                    ) : null}
                    {focus ? (
                      <Link
                        href={`/outfits?item=${focus.id}`}
                        className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-ink"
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

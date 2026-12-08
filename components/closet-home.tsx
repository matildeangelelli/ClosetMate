"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, Shirt } from "lucide-react";
import { useAddItem } from "@/components/add-item-provider";
import { ClosetWelcome } from "@/components/closet-welcome";
import { ClothingPhoto } from "@/components/clothing-photo";
import { PageHeading } from "@/components/page-heading";
import { RetryNotice } from "@/components/retry-notice";
import { Reveal } from "@/components/reveal";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { saveCloset, getClosetServerSnapshot, getClosetSnapshot, subscribeCloset, useHydrated } from "@/lib/closet-storage";
import { getSavedSnapshot, saveOutfits } from "@/lib/saved-outfits";
import { demoCloset } from "@/lib/demo-closet";
import { friendlyAiError } from "@/lib/friendly-error";
import { CATEGORIES, PASTEL_TILES, type ClothingCategory } from "@/lib/types";

export function ClosetHome() {
  const items = useSyncExternalStore(
    subscribeCloset,
    getClosetSnapshot,
    getClosetServerSnapshot,
  );
  const hydrated = useHydrated();
  const openAddItem = useAddItem();
  const [demoError, setDemoError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | ClothingCategory>("All");
  const needle = query.trim().toLowerCase();
  const visible = items.filter((item) => {
    const inCategory = category === "All" || item.category === category;
    const inName = needle.length === 0 || item.name.toLowerCase().includes(needle);
    return inCategory && inName;
  });

  function removeItem(id: string) {
    setDemoError(null);
    try {
      const nextSaved = getSavedSnapshot().map((outfit) => ({
        ...outfit,
        item_ids: outfit.item_ids.filter((itemId) => itemId !== id),
      }));
      saveCloset(items.filter((item) => item.id !== id));
      saveOutfits(nextSaved);
      setPendingDelete(null);
    } catch (error) {
      setDemoError(friendlyAiError(error, "Couldn't remove that piece. Try again."));
    }
  }

  function loadDemo() {
    setDemoError(null);
    try {
      saveCloset(demoCloset());
    } catch (error) {
      setDemoError(
        friendlyAiError(error, "The demo closet didn't open. Try again."),
      );
    }
  }

  return (
    <main>
      <PageHeading title="My Closet" detail="Pieces you own, ready to wear." />
      {hydrated ? <ClosetWelcome onAdd={openAddItem} /> : null}
      {hydrated && items.length > 0 ? (
        <ClosetFilters
          query={query}
          onQuery={setQuery}
          category={category}
          onCategory={setCategory}
          counts={{
            All: items.length,
            Tops: items.filter((item) => item.category === "Tops").length,
            Bottoms: items.filter((item) => item.category === "Bottoms").length,
            Dresses: items.filter((item) => item.category === "Dresses").length,
            Outerwear: items.filter((item) => item.category === "Outerwear").length,
            Shoes: items.filter((item) => item.category === "Shoes").length,
            Accessories: items.filter((item) => item.category === "Accessories").length,
          }}
        />
      ) : null}
      {hydrated && items.length > 0 && demoError ? (
        <RetryNotice
          message={demoError}
          onRetry={() => {
            if (pendingDelete) removeItem(pendingDelete);
          }}
        />
      ) : null}
      {!hydrated ? (
        <ScreenSkeleton />
      ) : items.length === 0 ? (
        <Reveal index={1} className="mt-8">
          <div className="rounded-3xl border border-line bg-card px-5 py-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sand text-ink">
              <Shirt size={22} strokeWidth={1.75} />
            </div>
            <p className="mx-auto mt-4 max-w-[16rem] text-sm leading-6 text-muted">
              Photograph one piece to start, or{" "}
              <Link href="/rate" className="font-medium text-ink underline decoration-line underline-offset-4">
                rate my outfit
              </Link>
              .
            </p>
            <div className="mt-6 flex flex-col items-center gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={openAddItem}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-ink px-6 text-sm font-medium text-card"
              >
                Add your first item
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={loadDemo}
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-card px-6 text-sm font-medium text-ink"
              >
                Load demo closet
              </motion.button>
            </div>
            {demoError ? <RetryNotice message={demoError} onRetry={loadDemo} /> : null}
          </div>
        </Reveal>
      ) : (
        visible.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-line bg-card px-5 py-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sand text-ink">
              <Shirt size={22} strokeWidth={1.75} />
            </div>
            <p className="mx-auto mt-4 max-w-[16rem] text-sm leading-6 text-muted">
              {needle
                ? "Nothing matches that search."
                : `No ${category.toLowerCase()} in your closet yet.`}
            </p>
          </div>
        ) : (
        <ul className="mt-6 grid grid-cols-2 gap-4">
          {visible.map((item, index) => (
            <li key={item.id}>
              <Reveal index={index + 2}>
                <article className="group surface overflow-hidden rounded-3xl border border-line bg-card">
                  <div
                    className={`photo-tile aspect-square p-4 ${PASTEL_TILES[items.findIndex((entry) => entry.id === item.id) % PASTEL_TILES.length]}`}
                  >
                    <ClothingPhoto src={item.imageDataUrl} alt={item.name} />
                  </div>
                  <div className="px-4 py-4">
                    <h2 className="font-display text-base font-semibold leading-tight tracking-[-0.02em]">
                      {item.name}
                    </h2>
                    <p className="mt-1.5 text-xs text-muted">
                      {item.category} · {item.season}
                    </p>
                    {pendingDelete === item.id ? (
                      <div className="mt-4 grid gap-2">
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="flex min-h-11 items-center justify-center rounded-full bg-ink text-sm font-medium text-card"
                        >
                          Remove
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(null)}
                          className="flex min-h-11 items-center justify-center rounded-full border border-line text-sm font-medium text-ink"
                        >
                          Keep
                        </button>
                      </div>
                    ) : (
                      <>
                        <Link
                          href={`/outfits?item=${item.id}`}
                          className="mt-4 flex min-h-11 items-center justify-center rounded-full bg-ink text-sm font-medium text-card"
                        >
                          {item.category === "Tops" ? "Style this top" : "Style this"}
                        </Link>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(item.id)}
                          className="mt-2 flex min-h-11 w-full items-center justify-center text-sm text-muted"
                        >
                          Remove
                        </button>
                      </>
                    )}
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
        )
      )}
    </main>
  );
}

function ClosetFilters({
  query,
  onQuery,
  category,
  onCategory,
  counts,
}: {
  query: string;
  onQuery: (value: string) => void;
  category: "All" | ClothingCategory;
  onCategory: (value: "All" | ClothingCategory) => void;
  counts: Record<"All" | ClothingCategory, number>;
}) {
  const chips = ["All", ...CATEGORIES] as const;

  return (
    <div className="mt-6">
      <label className="flex min-h-11 items-center gap-2 rounded-full border border-line bg-card px-4">
        <Search size={16} strokeWidth={1.75} className="shrink-0 text-muted" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search my closet"
          aria-label="Search my closet"
          className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted"
        />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        {chips.map((chip) => {
          const selected = chip === category;
          return (
            <button
              key={chip}
              type="button"
              aria-pressed={selected}
              onClick={() => onCategory(chip)}
              className={`inline-flex min-h-11 shrink-0 items-center rounded-full px-3 text-sm font-medium transition-colors duration-200 ${
                selected ? "bg-ink text-card" : "border border-chip bg-transparent text-ink"
              }`}
            >
              {chip} {counts[chip]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { useAddItem } from "@/components/add-item-provider";
import { ClosetWelcome } from "@/components/closet-welcome";
import { ClothingPhoto } from "@/components/clothing-photo";
import { PageHeading } from "@/components/page-heading";
import { RetryNotice } from "@/components/retry-notice";
import { Reveal } from "@/components/reveal";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { saveCloset, getClosetServerSnapshot, getClosetSnapshot, subscribeCloset, useHydrated } from "@/lib/closet-storage";
import { getSavedSnapshot, saveOutfits } from "@/lib/saved-outfits";
import { cutoutToDataUrl } from "@/lib/cutout";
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
      const items = demoCloset();
      saveCloset(items);
      void Promise.all(
        items.map(async (item) => ({
          ...item,
          imageDataUrl: await cutoutToDataUrl(item.imageDataUrl),
        })),
      ).then((cut) => {
        try {
          saveCloset(cut);
        } catch {
          // Keep the original photos if the cutouts are too large to store.
        }
      });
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
        <Reveal index={1} className="mt-8 text-center">
          <p className="outfit-title">Photograph one piece to start.</p>
          <div className="mt-8 flex flex-col items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={openAddItem}
              className="btn-primary w-full"
            >
              Add your first item
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={loadDemo}
              className="btn-secondary w-full"
            >
              Load demo closet
            </motion.button>
            <Link href="/rate" className="chip-hit text-[14px] font-medium text-ink">
              Rate my outfit
            </Link>
          </div>
          {demoError ? <RetryNotice message={demoError} onRetry={loadDemo} /> : null}
        </Reveal>
      ) : (
        visible.length === 0 ? (
          <p className="outfit-title mt-8 text-center">
            {needle
              ? "Nothing matches that search."
              : `No ${category.toLowerCase()} yet.`}
          </p>
        ) : (
        <ul className="mt-8 grid grid-cols-2 gap-3">
          {visible.map((item, index) => (
            <li key={item.id}>
              <Reveal index={index + 2}>
                <article>
                  <div
                    className={`product-shot ${PASTEL_TILES[items.findIndex((entry) => entry.id === item.id) % PASTEL_TILES.length]}`}
                  >
                    <ClothingPhoto src={item.imageDataUrl} alt={item.name} />
                  </div>
                  <h2 className="item-name mt-3">{item.name}</h2>
                  <p className="kicker mt-1">{item.category}</p>
                  {pendingDelete === item.id ? (
                    <div className="mt-2 grid gap-1">
                      <button type="button" onClick={() => removeItem(item.id)} className="btn-primary">
                        Remove
                      </button>
                      <button type="button" onClick={() => setPendingDelete(null)} className="btn-secondary">
                        Keep
                      </button>
                    </div>
                  ) : (
                    <>
                      <Link
                        href={`/outfits?item=${item.id}`}
                        className="mt-2 flex min-h-11 items-center text-[14px] font-medium"
                      >
                        {item.category === "Tops" ? "Style this top" : "Style this"}
                      </Link>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(item.id)}
                        className="flex min-h-11 w-full items-center text-[14px] text-muted"
                      >
                        Remove
                      </button>
                    </>
                  )}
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
    <div className="mt-8">
      <label className="flex min-h-11 items-center gap-2 rounded-full bg-chip px-4">
        <Search size={22} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search my closet"
          aria-label="Search my closet"
          className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted"
        />
      </label>
      <div className="mt-2 flex flex-wrap gap-x-2">
        {chips.map((chip) => {
          const selected = chip === category;
          return (
            <button
              key={chip}
              type="button"
              aria-pressed={selected}
              onClick={() => onCategory(chip)}
              className="chip-hit"
            >
              <span className={`chip ${selected ? "bg-ink text-card" : "bg-chip text-ink"}`}>
                {chip} {counts[chip]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

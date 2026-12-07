"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Shirt } from "lucide-react";
import { useAddItem } from "@/components/add-item-provider";
import { ClosetWelcome, useWelcomeDismissed } from "@/components/closet-welcome";
import { PageHeading } from "@/components/page-heading";
import { RetryNotice } from "@/components/retry-notice";
import { Reveal } from "@/components/reveal";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { saveCloset, getClosetServerSnapshot, getClosetSnapshot, subscribeCloset, useHydrated } from "@/lib/closet-storage";
import { getSavedSnapshot, saveOutfits } from "@/lib/saved-outfits";
import { demoCloset } from "@/lib/demo-closet";
import { friendlyAiError } from "@/lib/friendly-error";
import { PASTEL_TILES } from "@/lib/types";

export function ClosetHome() {
  const items = useSyncExternalStore(
    subscribeCloset,
    getClosetSnapshot,
    getClosetServerSnapshot,
  );
  const hydrated = useHydrated();
  const welcomeDismissed = useWelcomeDismissed();
  const openAddItem = useAddItem();
  const [demoError, setDemoError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const focus = items.find((item) => item.category === "Tops") ?? items[0];
  const demoClosetOpen = items.length > 0 && items.every((item) => item.id.startsWith("demo-"));
  const ownClothes = items.some((item) => !item.id.startsWith("demo-"));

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
      {hydrated && (items.length === 0 || demoClosetOpen) ? <ClosetWelcome /> : null}
      {hydrated && ownClothes && !welcomeDismissed ? <ClosetWelcome compact /> : null}
      {hydrated && items.length > 0 ? (
        <div className="mt-5 flex gap-2">
          <Link
            href={focus ? `/outfits?item=${focus.id}` : "/outfits"}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-ink px-4 text-sm font-medium text-card"
          >
            Style my clothes
          </Link>
          <Link
            href="/rate"
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-line bg-card px-3 text-center text-sm font-medium leading-tight text-ink"
          >
            Rate my outfit
          </Link>
        </div>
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
        <ul className="mt-6 grid grid-cols-2 gap-4">
          {items.map((item, index) => (
            <li key={item.id}>
              <Reveal index={index + 2}>
                <article className="overflow-hidden rounded-3xl border border-line bg-card">
                  <div
                    className={`flex aspect-[3/4] items-center justify-center ${PASTEL_TILES[index % PASTEL_TILES.length]}`}
                  >
                    {/* User photos are local data URLs. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageDataUrl}
                      alt=""
                      className="h-full w-full object-contain p-4"
                    />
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
      )}
    </main>
  );
}

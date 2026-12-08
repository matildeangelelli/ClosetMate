"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { Heart, Shuffle, Shirt } from "lucide-react";
import { ClothingPhoto } from "@/components/clothing-photo";
import { AiWorking } from "@/components/ai-working";
import { PageHeading } from "@/components/page-heading";
import { RetryNotice } from "@/components/retry-notice";
import { Reveal } from "@/components/reveal";
import { ScreenSkeleton } from "@/components/screen-skeleton";
import { StoreLinks } from "@/components/store-links";
import { shopItem } from "@/lib/shop-items";
import {
  getClosetServerSnapshot,
  getClosetSnapshot,
  subscribeCloset,
  useHydrated,
} from "@/lib/closet-storage";
import {
  OCCASIONS,
  WEATHERS,
  parseOutfits,
  type Occasion,
  type StyledOutfit,
  type Weather,
} from "@/lib/outfits";
import { lookSignature, outfitKey } from "@/lib/styling";
import {
  getSavedServerSnapshot,
  getSavedSnapshot,
  saveOutfits,
  subscribeSaved,
} from "@/lib/saved-outfits";
import { friendlyAiError } from "@/lib/friendly-error";
import { PASTEL_TILES, type ClosetItem } from "@/lib/types";

export function OutfitsStudio() {
  const items = useSyncExternalStore(
    subscribeCloset,
    getClosetSnapshot,
    getClosetServerSnapshot,
  );
  const saved = useSyncExternalStore(
    subscribeSaved,
    getSavedSnapshot,
    getSavedServerSnapshot,
  );
  const hydrated = useHydrated();
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("item");
  const focus =
    items.find((item) => item.id === requestedId) ??
    items.find((item) => item.category === "Tops") ??
    items[0];

  const [occasion, setOccasion] = useState<Occasion>("Weekend");
  const [weather, setWeather] = useState<Weather>("Mild");
  const [outfits, setOutfits] = useState<StyledOutfit[] | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [sample, setSample] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const scopeKey = `${focus?.id ?? ""}|${occasion}|${weather}`;
  const [activeScope, setActiveScope] = useState(scopeKey);
  const scopeRef = useRef(scopeKey);
  const seenRef = useRef<string[]>([]);
  const saveTarget = useRef<StyledOutfit | null>(null);
  useEffect(() => {
    scopeRef.current = scopeKey;
  }, [scopeKey]);
  if (activeScope !== scopeKey) {
    setActiveScope(scopeKey);
    setOutfits(null);
    setNote(null);
    setError(null);
    setSample(false);
    setSaveError(null);
    setStatus("idle");
  }

  const title = focus
    ? focus.category === "Tops"
      ? "Style this top"
      : `Style this ${focus.category.toLowerCase().replace(/s$/, "")}`
    : "Outfits";

  async function generate(signal?: AbortSignal) {
    if (!focus || signal?.aborted) return;
    const requestScope = scopeKey;
    setStatus("loading");
    setError(null);
    setNote(null);
    setSample(false);
    setSaveError(null);
    const savedKeys = saved
      .filter((entry) => entry.focusId === focus.id)
      .map((entry) =>
        lookSignature(entry.item_ids, entry.missing_piece?.search_query ?? ""),
      );
    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal,
        body: JSON.stringify({
          action: "outfits",
          focusId: focus.id,
          occasion,
          weather,
          exclude: [...seenRef.current, ...savedKeys],
          items: items.map(({ id, name, category, colors, style, season, formality }) => ({
            id,
            name,
            category,
            colors,
            style,
            season,
            formality,
          })),
        }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (signal?.aborted || scopeRef.current !== requestScope) return;
      if (!response.ok) {
        const message =
          payload &&
          typeof payload === "object" &&
          "error" in payload &&
          typeof payload.error === "string"
            ? payload.error
            : "Couldn't style that piece.";
        throw new Error(friendlyAiError(new Error(message), "Couldn't style that piece. Try again."));
      }
      const exhausted =
        payload !== null &&
        typeof payload === "object" &&
        "exhausted" in payload &&
        payload.exhausted === true;
      const mocked =
        payload !== null &&
        typeof payload === "object" &&
        "mocked" in payload &&
        payload.mocked === true;
      const fresh =
        parseOutfits(
          payload,
          new Set(items.map((item) => item.id)),
          focus.id,
        ) ?? [];
      if (fresh.length === 0) {
        if (exhausted) {
          setNote("That's every different outfit your closet can make for this occasion.");
        } else {
          setError("Those looks didn't quite work. Try again and ClosetMate will restyle them.");
        }
        setStatus(exhausted ? "done" : "idle");
        return;
      }
      const nextSeen = [
        ...seenRef.current,
        ...fresh.map((outfit) =>
          lookSignature(outfit.item_ids, outfit.missing_piece?.search_query ?? ""),
        ),
      ];
      seenRef.current = nextSeen;
      setSample(mocked);
      setOutfits(fresh);
      setStatus("done");
    } catch (generateError) {
      if (
        signal?.aborted ||
        scopeRef.current !== requestScope ||
        (generateError instanceof DOMException && generateError.name === "AbortError")
      ) {
        return;
      }
      setStatus("idle");
      setError(
        friendlyAiError(generateError, "Couldn't style that piece. Try again."),
      );
    }
  }

  useEffect(() => {
    if (!focus) return;
    seenRef.current = [];
    const controller = new AbortController();
    // Load looks as soon as the piece or the filters change.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void generate(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeKey]);

  function toggleSave(outfit: StyledOutfit) {
    setSaveError(null);
    const existing = saved.find(
      (entry) =>
        entry.focusId === focus?.id &&
        entry.name === outfit.name &&
        entry.styling_note === outfit.styling_note,
    );
    try {
      if (existing) {
        saveOutfits(saved.filter((entry) => entry.id !== existing.id));
        return;
      }
      saveOutfits([
        {
          ...outfit,
          id: crypto.randomUUID(),
          focusId: focus?.id ?? "",
          createdAt: new Date().toISOString(),
        },
        ...saved,
      ]);
    } catch (saveProblem) {
      saveTarget.current = outfit;
      setSaveError(friendlyAiError(saveProblem, "Couldn't save that look. Try again."));
    }
  }

  if (!hydrated) {
    return (
      <main>
        <PageHeading title="Outfits" detail="Ways to wear what you already own." />
        <ScreenSkeleton />
      </main>
    );
  }

  if (!focus) {
    return (
      <main>
        <PageHeading
          title="Outfits"
          detail="Add a piece first, then ClosetMate can show you how to wear it."
        />
        <div className="mt-8 rounded-3xl border border-line bg-card px-5 py-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sand text-ink">
            <Shirt size={22} strokeWidth={1.75} />
          </div>
          <p className="mt-4 text-sm leading-6 text-muted">Add a piece first.</p>
          <Link
            href="/"
            className="mt-6 inline-flex min-h-12 items-center rounded-full bg-ink px-6 text-sm font-medium text-card"
          >
            Back to closet
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main>
      <PageHeading
        title={title}
        detail={`${focus.name}. Three ways to wear it, for ${occasion.toLowerCase()} in ${weather.toLowerCase()} weather.`}
      />

      <div className="mt-8 flex items-center gap-4">
        <div className={`aspect-square h-16 w-16 overflow-hidden rounded-2xl p-2 ${PASTEL_TILES[0]}`}>
          <ClothingPhoto src={focus.imageDataUrl} alt={focus.name} />
        </div>
        <div>
          <p className="font-display text-xl font-semibold tracking-[-0.02em]">
            {focus.name}
          </p>
          <p className="text-sm text-muted">
            {focus.colors.join(", ")} · {focus.style}
          </p>
        </div>
      </div>

      <ChipRow
        label="Occasion"
        options={OCCASIONS}
        value={occasion}
        onChange={(next) => {
          scopeRef.current = `${focus?.id ?? ""}|${next}|${weather}`;
          setOccasion(next);
        }}
      />
      <ChipRow
        label="Weather"
        options={WEATHERS}
        value={weather}
        onChange={(next) => {
          scopeRef.current = `${focus?.id ?? ""}|${occasion}|${next}`;
          setWeather(next);
        }}
      />

      <motion.button
        type="button"
        whileTap={{ scale: 0.98 }}
        disabled={status === "loading"}
        onClick={() => void generate()}
        className="mt-7 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-card disabled:opacity-60"
      >
        {status === "loading" ? (
          "Styling…"
        ) : (
          <>
            <Shuffle size={16} strokeWidth={1.75} aria-hidden="true" />
            Show me another look
          </>
        )}
      </motion.button>

      {error ? <RetryNotice message={error} onRetry={() => void generate()} /> : null}
      {saveError ? (
        <RetryNotice
          message={saveError}
          onRetry={() => {
            const outfit = saveTarget.current;
            if (outfit) toggleSave(outfit);
          }}
        />
      ) : null}
      {sample ? (
        <RetryNotice
          message="Our AI stylist is taking a break — here are looks we put together from your closet."
          onRetry={() => void generate()}
        />
      ) : null}
      {note ? <p className="mt-4 text-sm leading-6 text-muted">{note}</p> : null}

      {status === "loading" ? <AiWorking label="Putting a look together…" /> : null}

      {status !== "loading" && outfits ? (
        <div className="mt-8 space-y-5">
          {outfits.map((outfit, index) => (
            <OutfitCard
              key={`${outfitKey(outfit.item_ids)}-${outfit.missing_piece?.search_query ?? index}`}
              index={index}
              outfit={outfit}
              focusId={focus.id}
              items={items}
              tile={PASTEL_TILES[index % PASTEL_TILES.length]}
              saved={saved.some(
                (entry) =>
                  entry.focusId === focus.id &&
                  entry.name === outfit.name &&
                  entry.styling_note === outfit.styling_note,
              )}
              onSave={() => toggleSave(outfit)}
            />
          ))}
        </div>
      ) : null}
    </main>
  );
}

function ChipRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="mt-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
        {label}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = option === value;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option)}
              className={`inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors duration-200 ${
                selected
                  ? "bg-ink text-card"
                  : "border border-chip bg-transparent text-ink"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function OutfitCard({
  index,
  outfit,
  focusId,
  items,
  tile,
  saved,
  onSave,
}: {
  index: number;
  outfit: StyledOutfit;
  focusId: string;
  items: ClosetItem[];
  tile: string;
  saved: boolean;
  onSave: () => void;
}) {
  const orderedIds = [
    ...outfit.item_ids.filter((id) => id === focusId),
    ...outfit.item_ids.filter((id) => id !== focusId),
  ];
  const photos: { key: string; src: string; alt: string; label: string; href?: string }[] =
    orderedIds.flatMap((id) => {
      const item = items.find((entry) => entry.id === id);
      if (!item) return [];
      return [{ key: item.id, src: item.imageDataUrl, alt: item.name, label: item.name }];
    });
  if (outfit.missing_piece) {
    const buy = shopItem(outfit.missing_piece.search_query);
    photos.push({
      key: `buy-${outfit.missing_piece.search_query}`,
      src: buy.image,
      alt: outfit.missing_piece.item_name,
      label: outfit.missing_piece.item_name,
      href: buy.href,
    });
  }

  return (
    <Reveal index={index}>
    <article className="group surface overflow-hidden rounded-3xl border border-line bg-card">
      <div className="grid grid-cols-2 gap-2 p-3">
        {photos.map((photo) => {
          const frame = (
            <>
              <div className={`photo-tile aspect-square p-4 ${tile}`}>
                <ClothingPhoto src={photo.src} alt={photo.alt} />
              </div>
              <p className="px-1 pt-2 text-center text-[11px] font-medium uppercase leading-4 tracking-[0.14em] text-ink">
                {photo.label}
              </p>
            </>
          );
          return photo.href ? (
            <a
              key={photo.key}
              href={photo.href}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0"
            >
              {frame}
            </a>
          ) : (
            <div key={photo.key} className="min-w-0">
              {frame}
            </div>
          );
        })}
      </div>
      <div className="px-5 py-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold leading-none tracking-[-0.02em]">
            {outfit.name}
          </h2>
          <button
            type="button"
            aria-label={saved ? "Remove saved outfit" : "Save outfit"}
            aria-pressed={saved}
            onClick={onSave}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line"
          >
            <Heart
              size={18}
              className={saved ? "fill-ink text-ink" : "text-ink"}
            />
          </button>
        </div>
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
          How to wear it
        </p>
        <p className="mt-2 text-[15px] leading-6 text-ink">{outfit.styling_note}</p>

        {outfit.missing_piece ? (
          <div className="mt-5 border-t border-line pt-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
              Where to buy
            </p>
            <p className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em]">
              {outfit.missing_piece.item_name}
            </p>
            <p className="mt-1 text-sm leading-6 text-muted">
              {outfit.missing_piece.why_it_matches}
            </p>
            <StoreLinks query={outfit.missing_piece.search_query} />
          </div>
        ) : null}
      </div>
    </article>
    </Reveal>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { Heart, Shuffle } from "lucide-react";
import { ClothingPhoto } from "@/components/clothing-photo";
import { FlatLay } from "@/components/flat-lay";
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
import { lookSignature, outfitKey, wearsToGym } from "@/lib/styling";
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
        <ScreenSkeleton variant="look" />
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
        <div className="mt-8 text-center">
          <p className="outfit-title">Add a piece first.</p>
          <Link href="/" className="btn-primary mt-8">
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
        <div className={`product-shot w-24 shrink-0 ${PASTEL_TILES[0]}`}>
          <ClothingPhoto src={focus.imageDataUrl} alt={focus.name} />
        </div>
        <div>
          <p className="item-name">{focus.name}</p>
          <p className="body-copy text-muted">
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
        className="btn-primary mt-8 w-full gap-2 disabled:opacity-60"
      >
        {status === "loading" ? (
          "Styling…"
        ) : (
          <>
            <Shuffle size={22} strokeWidth={1.5} aria-hidden="true" />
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
      {note ? <p className="body-copy mt-8 text-muted">{note}</p> : null}

      {status === "loading" ? <ScreenSkeleton variant="look" /> : null}

      {status !== "loading" && outfits ? (
        <div className="mt-8 space-y-8">
          {outfits.map((outfit, index) => (
            <OutfitCard
              key={`${outfitKey(outfit.item_ids)}-${outfit.missing_piece?.search_query ?? index}`}
              index={index}
              outfit={outfit}
              focusId={focus.id}
              items={items}
              tile={PASTEL_TILES[index % PASTEL_TILES.length]}
              occasion={occasion}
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

function pieceCategory(name: string): ClosetItem["category"] {
  const text = name.toLowerCase();
  if (/legging|jean|trouser|short|skirt/.test(text)) return "Bottoms";
  if (/sneaker|loafer|heel|shoe|boot/.test(text)) return "Shoes";
  if (/hoodie|coat|blazer|jacket|overshirt|raincoat/.test(text)) return "Outerwear";
  if (/bag|hoop|belt|sock|tote/.test(text)) return "Accessories";
  return "Tops";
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
    <div className="mt-8">
      <p className="kicker">{label}</p>
      <div className="mt-2 flex flex-wrap gap-x-2">
        {options.map((option) => {
          const selected = option === value;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option)}
              className="chip-hit"
            >
              <span className={`chip ${selected ? "bg-ink text-card" : "bg-chip text-ink"}`}>
                {option}
              </span>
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
  occasion,
  saved,
  onSave,
}: {
  index: number;
  outfit: StyledOutfit;
  focusId: string;
  items: ClosetItem[];
  tile: string;
  occasion: string;
  saved: boolean;
  onSave: () => void;
}) {
  const orderedIds = [
    ...outfit.item_ids.filter((id) => id === focusId),
    ...outfit.item_ids.filter((id) => id !== focusId),
  ];
  const owned = orderedIds.flatMap((id) => {
    const item = items.find((entry) => entry.id === id);
    return item ? [item] : [];
  });
  const worn = occasion === "Gym" ? owned.filter((item) => wearsToGym(item)) : owned;
  const buy = outfit.missing_piece ? shopItem(outfit.missing_piece.search_query) : null;
  const suggested: ClosetItem | null =
    outfit.missing_piece && buy
      ? {
          id: `buy-${outfit.missing_piece.search_query}`,
          name: outfit.missing_piece.item_name,
          category: pieceCategory(outfit.missing_piece.item_name),
          colors: [],
          style: "",
          season: "All season",
          formality: "",
          imageDataUrl: buy.image,
          createdAt: "",
        }
      : null;
  const laidOut = suggested ? [...worn, suggested] : worn;

  return (
    <Reveal index={index}>
      <article>
        <FlatLay items={laidOut} tile={tile} />
        <div className="mt-8 flex items-start justify-between gap-3">
          <h2 className="outfit-title">{outfit.name}</h2>
          <button
            type="button"
            aria-label={saved ? "Remove saved outfit" : "Save outfit"}
            aria-pressed={saved}
            onClick={onSave}
            className="flex h-11 w-11 shrink-0 items-center justify-center"
          >
            <Heart
              size={22}
              strokeWidth={1.5}
              className={saved ? "fill-ink text-ink" : "text-ink"}
            />
          </button>
        </div>
        <p className="body-copy mt-3 font-display italic text-ink">{outfit.reason}</p>
        <p className="kicker mt-8">How to wear it</p>
        <p className="body-copy mt-2">{outfit.styling_note}</p>

        {outfit.missing_piece && buy ? (
          <div className="mt-8">
            <p className="kicker">Complete the look</p>
            <a
              href={buy.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex items-center gap-4"
            >
              <span className="product-shot w-28 shrink-0 bg-sand">
                <ClothingPhoto src={buy.image} alt={outfit.missing_piece.item_name} />
              </span>
              <span>
                <span className="item-name block">{outfit.missing_piece.item_name}</span>
                <span className="body-copy mt-1 block text-muted">
                  {outfit.missing_piece.why_it_matches}
                </span>
              </span>
            </a>
            <StoreLinks query={outfit.missing_piece.search_query} />
          </div>
        ) : null}
      </article>
    </Reveal>
  );
}

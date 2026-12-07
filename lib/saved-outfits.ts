import type { StyledOutfit } from "@/lib/outfits";

export const SAVED_OUTFITS_KEY = "closetmate.outfits";

export type SavedOutfit = StyledOutfit & {
  id: string;
  focusId: string;
  createdAt: string;
};

const CHANGE_EVENT = "closetmate-outfits-change";
const EMPTY: SavedOutfit[] = [];

let cachedRaw: string | null = null;
let cachedOutfits: SavedOutfit[] = EMPTY;

function isSavedOutfit(value: unknown): value is SavedOutfit {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.focusId === "string" &&
    typeof record.name === "string" &&
    typeof record.reason === "string" &&
    typeof record.styling_note === "string" &&
    typeof record.createdAt === "string" &&
    Array.isArray(record.item_ids)
  );
}

function readOutfits(raw: string): SavedOutfit[] {
  if (!raw) return EMPTY;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    return parsed.filter(isSavedOutfit);
  } catch {
    return EMPTY;
  }
}

export function subscribeSaved(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function getSavedSnapshot(): SavedOutfit[] {
  const raw = localStorage.getItem(SAVED_OUTFITS_KEY) ?? "";
  if (raw === cachedRaw) return cachedOutfits;
  cachedRaw = raw;
  cachedOutfits = readOutfits(raw);
  return cachedOutfits;
}

export function getSavedServerSnapshot(): SavedOutfit[] {
  return EMPTY;
}

export function saveOutfits(outfits: SavedOutfit[]) {
  const raw = JSON.stringify(outfits);
  try {
    localStorage.setItem(SAVED_OUTFITS_KEY, raw);
  } catch {
    throw new Error(
      "This browser is out of room for saved looks. Remove a few and try again.",
    );
  }
  cachedRaw = raw;
  cachedOutfits = outfits;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

import { useSyncExternalStore } from "react";
import { isClosetItem } from "@/lib/clothing";
import type { ClosetItem } from "@/lib/types";

export const CLOSET_STORAGE_KEY = "closetmate.closet";

const CHANGE_EVENT = "closetmate-closet-change";
const EMPTY: ClosetItem[] = [];

let cachedRaw: string | null = null;
let cachedItems: ClosetItem[] = EMPTY;

function readItems(raw: string): ClosetItem[] {
  if (!raw) return EMPTY;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    return parsed
      .filter(isClosetItem)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  } catch {
    return EMPTY;
  }
}

export function subscribeCloset(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function getClosetSnapshot(): ClosetItem[] {
  const raw = localStorage.getItem(CLOSET_STORAGE_KEY) ?? "";
  if (raw === cachedRaw) return cachedItems;
  cachedRaw = raw;
  cachedItems = readItems(raw);
  return cachedItems;
}

export function getClosetServerSnapshot(): ClosetItem[] {
  return EMPTY;
}

export function saveCloset(items: ClosetItem[]) {
  const raw = JSON.stringify(items);
  try {
    localStorage.setItem(CLOSET_STORAGE_KEY, raw);
  } catch {
    throw new Error(
      "This browser is out of room for closet photos. Remove a few pieces and try again.",
    );
  }
  cachedRaw = raw;
  cachedItems = items;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const subscribeHydration = () => () => {};

export function useHydrated() {
  return useSyncExternalStore(subscribeHydration, () => true, () => false);
}

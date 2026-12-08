export type MissingPiece = {
  item_name: string;
  why_it_matches: string;
  search_query: string;
};

export type StyledOutfit = {
  name: string;
  reason: string;
  styling_note: string;
  item_ids: string[];
  missing_piece: MissingPiece | null;
  /** Who wrote the name, reason and how-to-wear text. */
  source?: "openai" | "template";
};

export const OCCASIONS = [
  "Class",
  "Work",
  "Date night",
  "Party",
  "Gym",
  "Weekend",
] as const;

export const WEATHERS = ["Hot", "Mild", "Cold", "Rainy"] as const;

export type Occasion = (typeof OCCASIONS)[number];
export type Weather = (typeof WEATHERS)[number];

function asText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (!trimmed) return null;
  if (trimmed.length <= max) return trimmed;
  // Cut long text at a word, never mid-word, and without an ellipsis.
  const cut = trimmed.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\s]+$/, "");
}

function parseMissingPiece(value: unknown): MissingPiece | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const item_name = asText(record.item_name, 60);
  const why_it_matches = asText(record.why_it_matches, 600);
  const search_query = asText(record.search_query, 80);
  if (!item_name || !why_it_matches || !search_query) return null;
  return { item_name, why_it_matches, search_query };
}

export function parseOutfits(
  value: unknown,
  allowedIds: Set<string>,
  focusId: string,
): StyledOutfit[] | null {
  if (!value || typeof value !== "object") return null;
  const outfits = (value as { outfits?: unknown }).outfits;
  if (!Array.isArray(outfits)) return null;

  const parsed = outfits.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const record = entry as Record<string, unknown>;
    const name = asText(record.name, 40);
    const reason = asText(record.reason, 600);
    const styling_note = asText(record.styling_note, 600);
    if (!name || !reason || !styling_note) return [];

    if (!Array.isArray(record.item_ids)) return [];
    const rawIds = record.item_ids.filter((id): id is string => typeof id === "string");
    const item_ids = [...new Set(rawIds.filter((id) => allowedIds.has(id)))];
    if (item_ids.length === 0 || !item_ids.includes(focusId)) return [];

    const outfit: StyledOutfit = {
        name,
        reason,
        styling_note,
        item_ids,
        missing_piece: parseMissingPiece(record.missing_piece),
        source:
          record.source === "openai" || record.source === "template"
            ? record.source
            : undefined,
    };
    return [outfit];
  });

  const seen = new Set<string>();
  const unique = parsed.filter((outfit) => {
    const key = `${[...outfit.item_ids].sort().join("|")}|${outfit.missing_piece?.search_query ?? ""}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  if (unique.length === 0) return null;
  return unique.slice(0, 3);
}

export function shopLinks(searchQuery: string) {
  const query = encodeURIComponent(searchQuery);
  return [
    {
      name: "Zara",
      href: `https://www.zara.com/us/en/search?searchTerm=${query}`,
    },
    {
      name: "H&M",
      href: `https://www2.hm.com/en_us/search-results.html?q=${query}`,
    },
    {
      name: "ASOS",
      href: `https://www.asos.com/us/search/?q=${query}`,
    },
    {
      name: "Uniqlo",
      href: `https://www.uniqlo.com/us/en/search?q=${query}`,
    },
    {
      name: "Google Shopping",
      href: `https://www.google.com/search?tbm=shop&q=${query}`,
    },
  ];
}

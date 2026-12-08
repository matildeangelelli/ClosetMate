import type { StyledOutfit } from "@/lib/outfits";
import {
  capitalize,
  templateHowToWear,
  templateReason,
  type StylePiece,
} from "@/lib/styling";

// Words for garments. If the text names one of these, it has to be a piece
// in the outfit (or, in the reason only, the piece to buy).
const GARMENTS = [
  "tee", "t-shirt", "tshirt", "shirt", "blouse", "top", "tank", "camisole", "cami",
  "sweater", "jumper", "cardigan", "hoodie", "sweatshirt", "poncho", "vest",
  "jacket", "coat", "blazer", "overshirt", "raincoat", "trench", "parka", "puffer", "bomber",
  "jeans", "jean", "trousers", "trouser", "pants", "slacks", "shorts", "short", "skirt",
  "leggings", "legging", "joggers", "dress", "gown", "jumpsuit", "romper",
  "sneakers", "sneaker", "trainers", "shoes", "shoe", "heels", "heel", "loafers", "loafer",
  "boots", "boot", "sandals", "sandal", "flats", "mules", "pumps",
  "bag", "tote", "purse", "handbag", "clutch", "backpack", "belt", "earrings", "earring",
  "hoops", "hoop", "necklace", "bracelet", "jewelry", "scarf", "hat", "cap", "socks",
  "sock", "bra", "sunglasses", "watch",
].map(stem);

const CATEGORY_WORDS: Record<string, string[]> = {
  Tops: ["top"],
  Bottoms: [],
  Dresses: ["dress"],
  Outerwear: ["layer"],
  Shoes: ["shoe"],
  Accessories: [],
};

function stem(word: string) {
  const lower = word.toLowerCase().replace(/[^a-z]/g, "");
  if (lower.endsWith("ss")) return lower;
  return lower.replace(/s$/, "");
}

function words(text: string) {
  return text
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean)
    .map(stem);
}

const GARMENT_SET = new Set(GARMENTS);

/** Garment words in the text that are not in the allowed pieces. */
export function strayGarments(text: string, allowed: string[]) {
  const ok = new Set(allowed.flatMap(words));
  return [...new Set(words(text).filter((word) => GARMENT_SET.has(word) && !ok.has(word)))];
}

function allowedWords(items: StylePiece[]) {
  return items.flatMap((piece) => [
    piece.name,
    piece.style,
    ...(CATEGORY_WORDS[piece.category] ?? []),
  ]);
}

export function copyPrompt(
  outfits: StyledOutfit[],
  closet: StylePiece[],
  occasion: string,
  weather: string,
  problems: string[] = [],
) {
  const byId = new Map(closet.map((piece) => [piece.id, piece]));
  const lines = outfits.map((outfit, index) => {
    const owned = outfit.item_ids
      .map((id) => byId.get(id))
      .filter((piece): piece is StylePiece => Boolean(piece))
      .map((piece) => `${piece.name} (${piece.category}, ${piece.colors.join("/") || "no color"})`)
      .join("; ");
    const buy = outfit.missing_piece
      ? `\n   Missing piece to buy: ${outfit.missing_piece.item_name}`
      : "\n   Missing piece to buy: none";
    return `${index + 1}. Items in this outfit: ${owned}${buy}`;
  });
  const fix = problems.length
    ? `\nYour last answer broke the rules:\n${problems.map((line) => `- ${line}`).join("\n")}\nFix them.\n`
    : "";
  return `Write the text for these outfits. Reply with JSON only:
{"outfits":[{"name":string,"reason":string,"how_to_wear":string}]}
Return one object per outfit, in the same order. Do not add or remove outfits.
Only mention items from each outfit's list. Never mention items the user doesn't own, except the missing piece.
name: a short title of two or three words.
reason: one or two sentences on why these exact items work for ${occasion.toLowerCase()} in ${weather.toLowerCase()} weather. Use the items' real names and colors. If you mention the missing piece, say it is the piece to buy.
how_to_wear: one sentence with one styling tip (tuck, layer, sleeves, neckline, or proportion) that mentions only items from the list, never the missing piece.
Start every sentence with a capital letter.${fix}
Outfits:
${lines.join("\n")}`;
}

type Copy = { name: string; reason: string; how_to_wear: string };

function readCopy(value: unknown): Partial<Copy>[] {
  if (!value || typeof value !== "object") return [];
  const outfits = (value as { outfits?: unknown }).outfits;
  if (!Array.isArray(outfits)) return [];
  return outfits.map((entry) => {
    if (!entry || typeof entry !== "object") return {};
    const record = entry as Record<string, unknown>;
    const text = (key: string) =>
      typeof record[key] === "string" ? (record[key] as string).trim().replace(/\s+/g, " ") : "";
    return {
      name: text("name"),
      reason: text("reason"),
      how_to_wear: text("how_to_wear") || text("styling_note") || text("howToWear"),
    };
  });
}

/**
 * Checks the model's text against each outfit's own pieces.
 * Returns the outfits with the model's text where it passed, and a list of
 * problems (empty when every outfit passed).
 */
export function checkStylistCopy(
  planned: StyledOutfit[],
  value: unknown,
  closet: StylePiece[],
) {
  const copies = readCopy(value);
  const byId = new Map(closet.map((piece) => [piece.id, piece]));
  const problems: string[] = [];
  const passed: (Copy | null)[] = planned.map((outfit, index) => {
    const copy = copies[index];
    const label = `Outfit ${index + 1}`;
    if (!copy?.name || !copy.reason || !copy.how_to_wear) {
      problems.push(`${label} is missing a name, reason, or how_to_wear.`);
      return null;
    }
    const items = outfit.item_ids
      .map((id) => byId.get(id))
      .filter((piece): piece is StylePiece => Boolean(piece));
    const owned = allowedWords(items);
    const buy = outfit.missing_piece ? [outfit.missing_piece.item_name] : [];
    const badReason = strayGarments(copy.reason, [...owned, ...buy]);
    const badTip = strayGarments(copy.how_to_wear, owned);
    const badName = strayGarments(copy.name, [...owned, ...buy]);
    if (badReason.length || badTip.length || badName.length) {
      const stray = [...new Set([...badName, ...badReason, ...badTip])].join(", ");
      problems.push(`${label} mentions ${stray}, which is not one of its items.`);
      return null;
    }
    return { name: copy.name, reason: copy.reason, how_to_wear: copy.how_to_wear };
  });
  return { passed, problems };
}

/** Uses the model's text where it passed the check, and the safe template elsewhere. */
export function mergeStylistCopy(
  planned: StyledOutfit[],
  passed: (Copy | null)[],
  closet: StylePiece[],
  occasion: string,
  weather: string,
): StyledOutfit[] {
  const byId = new Map(closet.map((piece) => [piece.id, piece]));
  const used = new Set<string>();
  return planned.map((outfit, index) => {
    const copy = passed[index];
    if (copy) {
      return {
        ...outfit,
        name: claimName(copy.name, used),
        reason: capitalize(copy.reason),
        styling_note: capitalize(copy.how_to_wear),
        source: "openai" as const,
      };
    }
    const items = outfit.item_ids
      .map((id) => byId.get(id))
      .filter((piece): piece is StylePiece => Boolean(piece));
    return {
      ...outfit,
      name: claimName(outfit.name, used),
      reason: items.length
        ? templateReason(items, occasion, weather, outfit.missing_piece)
        : outfit.reason,
      styling_note: items.length ? templateHowToWear(items) : outfit.styling_note,
      source: "template" as const,
    };
  });
}

function claimName(name: string, used: Set<string>) {
  const cleaned = capitalize(name.trim().replace(/\s+/g, " ").slice(0, 40));
  const base = cleaned || "New look";
  if (!used.has(base.toLowerCase())) {
    used.add(base.toLowerCase());
    return base;
  }
  const spare = `${base} two`.slice(0, 40);
  used.add(spare.toLowerCase());
  return spare;
}

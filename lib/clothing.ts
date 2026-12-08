import {
  CATEGORIES,
  type ClothingCategory,
  type ClothingTags,
  type ClosetItem,
} from "@/lib/types";

const CATEGORY_ALIASES: Record<string, ClothingCategory> = {
  top: "Tops",
  tops: "Tops",
  shirt: "Tops",
  blouse: "Tops",
  bottom: "Bottoms",
  bottoms: "Bottoms",
  pants: "Bottoms",
  jeans: "Bottoms",
  skirt: "Bottoms",
  dress: "Dresses",
  dresses: "Dresses",
  outerwear: "Outerwear",
  jacket: "Outerwear",
  coat: "Outerwear",
  shoe: "Shoes",
  shoes: "Shoes",
  accessory: "Accessories",
  accessories: "Accessories",
  bag: "Accessories",
  bags: "Accessories",
};

function asText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

export function asCategory(value: unknown): ClothingCategory | null {
  if (typeof value !== "string") return null;
  const key = value.trim().toLowerCase();
  if (CATEGORY_ALIASES[key]) return CATEGORY_ALIASES[key];
  const match = CATEGORIES.find((category) => category.toLowerCase() === key);
  return match ?? null;
}

export function parseTags(value: unknown): ClothingTags | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const name = asText(record.name, 60);
  const category = asCategory(record.category);
  const style = asText(record.style, 40);
  const season = asText(record.season, 24);
  const formality = asText(record.formality, 32);
  if (!name || !category || !style || !season || !formality) return null;

  const colors = Array.isArray(record.colors)
    ? record.colors
        .map((color) => asText(color, 24))
        .filter((color): color is string => Boolean(color))
        .slice(0, 3)
    : [];
  if (colors.length === 0) return null;

  return { name, category, colors, style, season, formality };
}

export function isClosetItem(value: unknown): value is ClosetItem {
  if (!parseTags(value) || !value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    record.id.length > 0 &&
    typeof record.imageDataUrl === "string" &&
    (record.imageDataUrl.startsWith("data:image/") ||
      record.imageDataUrl.startsWith("https://images.unsplash.com/") ||
      // The demo jeans photo is from Pexels. Without this, they vanish from the closet.
      record.imageDataUrl.startsWith("https://images.pexels.com/")) &&
    typeof record.createdAt === "string"
  );
}

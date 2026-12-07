export const CATEGORIES = [
  "Tops",
  "Bottoms",
  "Dresses",
  "Outerwear",
  "Shoes",
  "Accessories",
] as const;

export type ClothingCategory = (typeof CATEGORIES)[number];

export type ClothingTags = {
  name: string;
  category: ClothingCategory;
  colors: string[];
  style: string;
  season: string;
  formality: string;
};

export type ClosetItem = ClothingTags & {
  id: string;
  imageDataUrl: string;
  createdAt: string;
};

export const PASTEL_TILES = [
  "bg-sand",
  "bg-sky",
  "bg-sage",
  "bg-blush",
  "bg-lilac",
] as const;

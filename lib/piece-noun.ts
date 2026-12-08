import type { ClosetItem } from "@/lib/types";

// Plural garments read "these", single ones "this".
const PLURAL_NOUNS = ["jeans", "shorts", "trousers", "pants", "leggings", "joggers", "sneakers", "shoes", "heels", "boots", "sandals", "loafers", "flats", "earrings", "hoops", "sunglasses", "socks"];
const SINGLE_NOUNS = ["tee", "t-shirt", "shirt", "blouse", "top", "tank", "sweater", "cardigan", "hoodie", "poncho", "jumper", "vest", "jacket", "coat", "blazer", "overshirt", "raincoat", "trench", "parka", "skirt", "short", "jean", "trouser", "legging", "dress", "gown", "jumpsuit", "sneaker", "shoe", "heel", "boot", "sandal", "loafer", "bag", "tote", "purse", "belt", "scarf", "hat", "cap", "necklace", "bracelet", "watch"];
const CATEGORY_NOUN: Record<string, string> = {
  Tops: "this top",
  Bottoms: "this bottom",
  Dresses: "this dress",
  Outerwear: "this layer",
  Shoes: "these shoes",
  Accessories: "this accessory",
};

/** "this top", "these jeans", "this coat": named from the piece, else its category. */
export function pieceNoun(item: Pick<ClosetItem, "name" | "category">) {
  const words = item.name.toLowerCase().split(/[^a-z-]+/).filter(Boolean);
  for (const word of [...words].reverse()) {
    if (PLURAL_NOUNS.includes(word)) return `these ${word}`;
    if (SINGLE_NOUNS.includes(word)) return `this ${word}`;
  }
  return CATEGORY_NOUN[item.category] ?? "this piece";
}

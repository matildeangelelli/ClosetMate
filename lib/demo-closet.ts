import type { ClosetItem } from "@/lib/types";

function photo(id: string) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=70`;
}

function piece(
  id: string,
  name: string,
  category: ClosetItem["category"],
  colors: string[],
  style: string,
  formality: string,
  photoId: string,
  day: number,
): ClosetItem {
  return {
    id,
    name,
    category,
    colors,
    style,
    season: "All season",
    formality,
    imageDataUrl: photo(photoId),
    createdAt: `2026-03-${String(day).padStart(2, "0")}T12:00:00.000Z`,
  };
}

export function demoCloset(): ClosetItem[] {
  return [
    piece("demo-tee", "White cotton tee", "Tops", ["white"], "minimal", "casual", "1521572163474-6864f9cf17ab", 12),
    piece("demo-shirt", "Blue patterned shirt", "Tops", ["blue"], "patterned", "smart casual", "1596755094514-f87e34085b2c", 11),
    piece("demo-sweater", "Cream knit poncho", "Tops", ["cream"], "fringe", "casual", "1434389677669-e08b4cac3105", 10),
    piece("demo-jeans", "Blue jeans", "Bottoms", ["blue"], "straight", "casual", "1584370848010-d7fe6bc767ec", 9),
    piece("demo-shorts", "Denim short", "Bottoms", ["blue"], "relaxed", "casual", "1591195853828-11db59a44f6b", 8),
    piece("demo-slip", "Red evening gown", "Dresses", ["red"], "evening", "evening", "1595777457583-95e059d581b8", 7),
    piece("demo-floral", "Floral midi dress", "Dresses", ["red"], "floral", "smart casual", "1572804013309-59a88b7e92f1", 6),
    piece("demo-coat", "Camel wool coat", "Outerwear", ["camel"], "wool", "smart casual", "1539533018447-63fcce2678e3", 5),
    piece("demo-blazer", "Blue plaid blazer", "Outerwear", ["blue"], "plaid", "work", "1594938298603-c8148c4dae35", 4),
    piece("demo-sneaker", "White sneaker", "Shoes", ["white"], "casual", "weekend", "1603808033192-082d6919d3e1", 3),
    piece("demo-heel", "Floral heel", "Shoes", ["blue"], "floral", "evening", "1543163521-1bf539c55dd2", 2),
    piece("demo-bag", "White shoulder bag", "Accessories", ["white"], "leather", "casual", "1604176424472-17cd740f74e9", 1),
  ];
}

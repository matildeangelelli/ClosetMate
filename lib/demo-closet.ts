import type { ClosetItem } from "@/lib/types";

function photo(id: string) {
  if (id.startsWith("http")) return id;
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=max&w=800&q=70`;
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
    piece("demo-tee", "White cotton tee", "Tops", ["white"], "minimal", "casual", "1581655353564-df123a1eb820", 12),
    piece("demo-shirt", "Blue button shirt", "Tops", ["blue"], "classic", "smart casual", "1602810318383-e386cc2a3ccf", 11),
    piece("demo-sweater", "Cream knit poncho", "Tops", ["cream"], "fringe", "casual", "1434389677669-e08b4cac3105", 10),
    piece("demo-jeans", "Blue jeans", "Bottoms", ["blue"], "straight", "casual", "https://images.pexels.com/photos/4210866/pexels-photo-4210866.jpeg?auto=compress&cs=tinysrgb&w=800", 9),
    piece("demo-shorts", "Denim short", "Bottoms", ["blue"], "relaxed", "casual", "1591195853828-11db59a44f6b", 8),
    piece("demo-slip", "Red evening gown", "Dresses", ["red"], "evening", "evening", "1595777457583-95e059d581b8", 7),
    piece("demo-floral", "Floral midi dress", "Dresses", ["red"], "floral", "smart casual", "1572804013309-59a88b7e92f1", 6),
    piece("demo-coat", "Camel wool coat", "Outerwear", ["camel"], "wool", "smart casual", "1539533018447-63fcce2678e3", 5),
    piece("demo-blazer", "Navy blazer", "Outerwear", ["navy"], "tailored", "work", "1617137968427-85924c800a22", 4),
    piece("demo-sneaker", "White sneaker", "Shoes", ["white"], "casual", "weekend", "1603808033192-082d6919d3e1", 3),
    piece("demo-heel", "Floral heel", "Shoes", ["blue"], "floral", "evening", "1543163521-1bf539c55dd2", 2),
    piece("demo-bag", "White shoulder bag", "Accessories", ["white"], "leather", "casual", "1604176424472-17cd740f74e9", 1),
  ];
}

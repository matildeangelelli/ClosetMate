import { shopLinks } from "@/lib/outfits";

// There are no real product photos for the piece to buy, so this only
// returns where the card links. The card shows an icon instead of a photo.
export function shopItem(query: string) {
  const store = shopLinks(query)[0];
  return {
    storeName: store?.name ?? "Zara",
    href: store?.href ?? "https://www.zara.com/us/en/",
  };
}

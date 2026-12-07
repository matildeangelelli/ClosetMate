import { shopLinks } from "@/lib/outfits";

function unsplash(id: string) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=70`;
}

function pexels(id: string) {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=800`;
}

// Plain product photos only. No Nike, Levi's, Gucci, or other logos,
// so the picture matches the store the button opens.
const PHOTOS: Record<string, string> = {
  "straight leg jeans women": unsplash("1584370848010-d7fe6bc767ec"),
  "white cotton t-shirt women": unsplash("1521572163474-6864f9cf17ab"),
  "white leather sneakers women": pexels("7193626"),
  "black blazer women": pexels("7202800"),
  "tailored trousers women": pexels("5878882"),
  "black loafers women": pexels("35070982"),
  "light overshirt women": pexels("5418894"),
  "light raincoat women": pexels("19192235"),
  "wool coat women": unsplash("1539533018447-63fcce2678e3"),
  "black leggings women": pexels("7894597"),
  "silk blouse women": pexels("18504977"),
  "small leather shoulder bag women": pexels("15795858"),
  "black leather belt women": pexels("6371786"),
  "gold hoop earrings women": pexels("26592836"),
  "running sneakers women": pexels("1456733"),
};

export function shopItem(query: string) {
  const store = shopLinks(query)[0];
  return {
    image: PHOTOS[query] ?? unsplash("1521572163474-6864f9cf17ab"),
    storeName: store?.name ?? "Zara",
    href: store?.href ?? "https://www.zara.com/us/en/",
  };
}

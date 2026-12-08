import { shopLinks } from "@/lib/outfits";

function unsplash(id: string) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=max&w=800&q=70`;
}

function pexels(id: string) {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=800`;
}

// Plain product photos only. No Nike, Levi's, Gucci, or other logos,
// so the picture matches the store the button opens.
const PHOTOS: Record<string, string> = {
  "straight leg jeans women": pexels("4210866"),
  "white cotton t-shirt women": unsplash("1581655353564-df123a1eb820"),
  "white leather sneakers women": unsplash("1603808033192-082d6919d3e1"),
  "black blazer women": pexels("7202800"),
  "tailored trousers women": pexels("5878882"),
  "black loafers women": pexels("35070982"),
  "light overshirt women": pexels("5418894"),
  "light raincoat women": pexels("19192235"),
  "wool coat women": unsplash("1539533018447-63fcce2678e3"),
  "black leggings women": pexels("8436714"),
  "silk blouse women": pexels("18504977"),
  "small leather shoulder bag women": pexels("15795858"),
  "black leather belt women": pexels("6371786"),
  "gold hoop earrings women": pexels("26592836"),
  "running sneakers women": pexels("1456733"),
  "black sports bra women": unsplash("1618354691373-d851c5c3a990"),
  "zip hoodie women": unsplash("1620799140188-3b2a02fd9a77"),
  "bike shorts women": pexels("4662438"),
  "white ankle socks women": unsplash("1586350977771-b3b0abd50c82"),
  "strappy heels women": unsplash("1543163521-1bf539c55dd2"),
  "structured tote bag women": pexels("15795858"),
  "canvas tote bag women": unsplash("1604176424472-17cd740f74e9"),
};

export function shopItem(query: string) {
  const store = shopLinks(query)[0];
  return {
    image: PHOTOS[query] ?? unsplash("1581655353564-df123a1eb820"),
    storeName: store?.name ?? "Zara",
    href: store?.href ?? "https://www.zara.com/us/en/",
  };
}

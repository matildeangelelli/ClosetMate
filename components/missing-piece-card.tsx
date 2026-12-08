import { Shirt, ShoppingBag, SportShoe } from "lucide-react";

const SHOES = /\b(sneakers?|shoes?|loafers?|heels?|boots?|sandals?|flats?|trainers?|mules?|pumps?)\b/;
const ACCESSORIES =
  /\b(bags?|tote|totes|belts?|earrings?|hoops?|jewelry|necklaces?|bracelets?|socks?|hats?|caps?|scarf|scarves|sunglasses|watch)\b/;

/** Picks an icon from the missing piece's name and search words. */
function PieceIcon({ itemName, searchQuery }: { itemName: string; searchQuery: string }) {
  const text = `${itemName} ${searchQuery}`.toLowerCase();
  const props = { size: 28, strokeWidth: 1.5, "aria-hidden": true } as const;
  if (SHOES.test(text)) return <SportShoe {...props} />;
  if (ACCESSORIES.test(text)) return <ShoppingBag {...props} />;
  return <Shirt {...props} />;
}

// We have no real product photos, so the piece to buy is shown as a
// pastel tile with an icon for its kind, then its name and the full reason.
export function MissingPieceCard({
  itemName,
  why,
  searchQuery,
  href,
  tile = "bg-sand",
}: {
  itemName: string;
  why: string;
  searchQuery: string;
  href: string;
  tile?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-4 flex items-start gap-4"
    >
      <span
        className={`flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-2xl text-ink ${tile}`}
      >
        <PieceIcon itemName={itemName} searchQuery={searchQuery} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="item-name block">{itemName}</span>
        <span className="body-copy mt-1 block whitespace-normal break-words text-muted">
          {why}
        </span>
      </span>
    </a>
  );
}

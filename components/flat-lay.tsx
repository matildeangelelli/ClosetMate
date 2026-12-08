import { ArrowUpRight } from "lucide-react";
import { ClothingPhoto } from "@/components/clothing-photo";
import { shopItem } from "@/lib/shop-items";
import type { ClosetItem } from "@/lib/types";

/** Store search words for a piece, such as "white cotton tee women". */
function shopQuery(item: ClosetItem) {
  const name = item.name.trim().toLowerCase();
  const color = item.colors[0]?.trim().toLowerCase();
  const named = color && !name.includes(color) ? `${color} ${name}` : name;
  return `${named} women`;
}

export function FlatLay({
  items,
  tile,
}: {
  items: ClosetItem[];
  tile: string;
}) {
  if (items.length === 0) return null;

  return (
    <ul className="grid grid-cols-[repeat(2,minmax(0,160px))] gap-3">
      {items.map((item) => {
        const store = shopItem(shopQuery(item));
        return (
          <li key={item.id} className="min-w-0">
            {/* Each piece opens a store search for something like it. */}
            <a
              href={store.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Shop pieces like the ${item.name} at ${store.storeName}`}
              className="block"
            >
              <span className={`product-shot ${tile}`}>
                <ClothingPhoto src={item.imageDataUrl} alt={item.name} />
              </span>
              <p className="item-name mt-3">{item.name}</p>
              <span className="mt-1 inline-flex min-h-11 items-center gap-1 text-[13px] text-muted underline underline-offset-2">
                Shop similar at {store.storeName}
                <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

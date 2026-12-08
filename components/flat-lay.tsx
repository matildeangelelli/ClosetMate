import { ClothingPhoto } from "@/components/clothing-photo";
import { StoreLinks } from "@/components/store-links";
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
    <ul className="grid grid-cols-[repeat(2,minmax(0,160px))] gap-x-3 gap-y-5">
      {items.map((item) => (
        <li key={item.id} className="min-w-0">
          <div className={`product-shot ${tile}`}>
            <ClothingPhoto src={item.imageDataUrl} alt={item.name} />
          </div>
          <p className="item-name mt-3">{item.name}</p>
          {/* Every store, searching for pieces like this one. */}
          <StoreLinks query={shopQuery(item)} compact />
        </li>
      ))}
    </ul>
  );
}

import { ClothingPhoto } from "@/components/clothing-photo";
import type { ClosetItem } from "@/lib/types";

export function FlatLay({
  items,
  tile,
}: {
  items: ClosetItem[];
  tile: string;
}) {
  if (items.length === 0) return null;

  return (
    <ul className={`grid gap-3 ${items.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}>
      {items.map((item) => (
        <li key={item.id} className="min-w-0">
          <div className={`product-shot ${tile}`}>
            <ClothingPhoto src={item.imageDataUrl} alt={item.name} />
          </div>
          <p className="item-name mt-3">{item.name}</p>
        </li>
      ))}
    </ul>
  );
}

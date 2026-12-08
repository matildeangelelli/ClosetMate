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
    <ul className="grid grid-cols-[repeat(2,minmax(0,160px))] gap-3">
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

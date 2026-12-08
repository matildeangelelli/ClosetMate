import { ClothingPhoto } from "@/components/clothing-photo";
import type { ClosetItem } from "@/lib/types";

const PLACE: Record<ClosetItem["category"], string> = {
  Tops: "left-[2%] top-[2%] z-20 w-[70%]",
  Dresses: "left-[10%] top-[4%] z-20 w-[76%]",
  Outerwear: "left-[14%] top-[0%] z-10 w-[72%]",
  Bottoms: "right-[0%] bottom-[2%] z-30 w-[68%]",
  Shoes: "left-[4%] bottom-[2%] z-40 w-[46%]",
  Accessories: "right-[0%] top-[4%] z-50 w-[40%]",
};

export function FlatLay({
  items,
  tile,
}: {
  items: ClosetItem[];
  tile: string;
}) {
  if (items.length <= 1) {
    const only = items[0];
    return (
      <div className={`flat-lay relative aspect-[4/5] overflow-hidden rounded-[28px] ${tile}`}>
        {only ? (
          <div className="absolute inset-[8%]">
            <ClothingPhoto src={only.imageDataUrl} alt={only.name} />
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className={`flat-lay relative aspect-[4/5] overflow-hidden rounded-[28px] ${tile}`}>
      {items.map((item) => (
        <div key={item.id} className={`absolute aspect-square ${PLACE[item.category]}`}>
          <ClothingPhoto src={item.imageDataUrl} alt={item.name} />
        </div>
      ))}
    </div>
  );
}

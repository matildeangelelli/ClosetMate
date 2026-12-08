import { ClothingPhoto } from "@/components/clothing-photo";
import type { ClosetItem } from "@/lib/types";

const PLACE: Record<ClosetItem["category"], string> = {
  Tops: "left-[6%] top-[5%] z-20 w-[48%]",
  Dresses: "left-[16%] top-[6%] z-20 w-[62%]",
  Outerwear: "left-[24%] top-[2%] z-10 w-[52%]",
  Bottoms: "right-[5%] bottom-[9%] z-30 w-[50%]",
  Shoes: "left-[7%] bottom-[5%] z-40 w-[34%]",
  Accessories: "right-[3%] top-[8%] z-50 w-[30%]",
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
          <div className="absolute inset-[14%]">
            <ClothingPhoto src={only.imageDataUrl} alt={only.name} />
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className={`flat-lay relative aspect-[4/5] overflow-hidden rounded-[28px] ${tile}`}>
      {items.map((item) => (
        <div key={item.id} className={`absolute aspect-square p-[8%] ${PLACE[item.category]}`}>
          <ClothingPhoto src={item.imageDataUrl} alt={item.name} />
        </div>
      ))}
    </div>
  );
}

import { Suspense } from "react";
import { OutfitsStudio } from "@/components/outfits-studio";

export default function OutfitsPage() {
  return (
    <Suspense>
      <OutfitsStudio />
    </Suspense>
  );
}

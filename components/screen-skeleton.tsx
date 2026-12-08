export function ScreenSkeleton({ variant = "closet" }: { variant?: "closet" | "look" | "list" }) {
  if (variant === "look") {
    return (
      <div className="mt-8" aria-hidden="true">
        <div className="shimmer aspect-[4/5] rounded-[28px]" />
        <div className="shimmer mt-8 h-7 w-40 rounded-full" />
        <div className="shimmer mt-3 h-4 w-full rounded-full" />
      </div>
    );
  }

  if (variant === "list") {
    return (
      <div className="mt-8 space-y-8" aria-hidden="true">
        <div className="shimmer aspect-square rounded-[28px]" />
        <div className="shimmer aspect-square rounded-[28px]" />
      </div>
    );
  }

  return (
    <div className="mt-8 grid grid-cols-2 gap-3" aria-hidden="true">
      <div className="shimmer aspect-square rounded-[20px]" />
      <div className="shimmer aspect-square rounded-[20px] bg-sky" />
    </div>
  );
}

export function ScreenSkeleton() {
  return (
    <div className="mt-6 space-y-3" aria-hidden="true">
      <div className="h-24 animate-pulse rounded-3xl bg-sand" />
      <div className="grid grid-cols-2 gap-4">
        <div className="h-44 animate-pulse rounded-3xl bg-blush" />
        <div className="h-44 animate-pulse rounded-3xl bg-sky" />
      </div>
    </div>
  );
}

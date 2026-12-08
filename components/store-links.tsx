import { shopLinks } from "@/lib/outfits";

export function StoreLinks({ query, compact = false }: { query: string; compact?: boolean }) {
  return (
    <ul className={compact ? "mt-2 flex flex-wrap gap-1.5" : "mt-4 flex flex-wrap gap-2"}>
      {shopLinks(query).map((store) => (
        <li key={store.name}>
          <a
            href={store.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Search ${store.name}`}
            className={compact ? "inline-flex min-h-8 items-center" : "chip-hit"}
          >
            {compact ? (
              <span className="inline-flex h-7 items-center rounded-full border border-ink px-2.5 text-[12px] font-medium text-ink">
                {store.name === "Google Shopping" ? "Google" : store.name}
              </span>
            ) : (
              <span className="chip border border-ink bg-transparent text-ink">{store.name}</span>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}

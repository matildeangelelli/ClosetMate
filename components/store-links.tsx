import { ArrowUpRight } from "lucide-react";
import { shopLinks } from "@/lib/outfits";
import { shopItem } from "@/lib/shop-items";

export function StoreLinks({ query }: { query: string }) {
  const featured = shopItem(query);
  const others = shopLinks(query).filter((store) => store.name !== featured.storeName);

  return (
    <div className="mt-4">
      <a
        href={featured.href}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-card"
      >
        Shop this at {featured.storeName}
        <ArrowUpRight aria-hidden="true" size={16} />
      </a>
      <ul className="mt-3 flex flex-wrap gap-2">
        {others.map((store) => (
          <li key={store.name}>
            <a
              href={store.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1 rounded-full border border-line bg-card px-3 text-sm font-medium text-ink"
            >
              {store.name}
              <ArrowUpRight aria-hidden="true" size={14} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

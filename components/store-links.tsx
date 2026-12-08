import { shopLinks } from "@/lib/outfits";

export function StoreLinks({ query }: { query: string }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {shopLinks(query).map((store) => (
        <li key={store.name}>
          <a
            href={store.href}
            target="_blank"
            rel="noopener noreferrer"
            className="chip-hit"
          >
            <span className="chip border border-ink bg-transparent text-ink">{store.name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

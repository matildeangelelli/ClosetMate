# ClosetMate handoff

`PRD.md` was not in the project. This pass followed `DESIGN.md` and the quality checklist.

## Bugs fixed

- `npm run lint` and `npm run build` both pass. Vercel can build this app.
- A bad or unusable AI reply is checked, and the request is tried once more. Outfit ideas still fall back to looks built only from the closet, so the screen does not go blank.
- Pieces the model invents are removed. A look made only of invented pieces is dropped.
- A missing API key still shows looks, tags, or a sample score, plus a short message and a Try again button.
- Network and request failures use the same blush notice and Try again button.
- Refreshing while outfits are generating starts the request again. Cancelling the old request does not show an error.
- Blank name, colors, style, season, or formality are rejected before save. A non-photo, an empty file, a photo over 20 MB, and a photo that is still too large after compression get a clear message.
- Removing a closet piece asks you to confirm. Saved looks that used it stay, and say when a piece is no longer in the closet.
- If the browser cannot store more photos or saved looks, the message says it is out of room.
- Closet items and saved outfits stay in `localStorage` (`closetmate.closet` and `closetmate.outfits`) after the browser closes.
- Where to buy opens Zara, H&M, ASOS, Uniqlo, and Google Shopping in a new tab. Each link is a search for that missing piece.

## Design changes

- Paper background `#FAF8F5`, ink `#171717`, secondary text `#6B6760`.
- Photo tiles rotate `#EDE4D3`, `#D9E3EE`, `#DCE5D3`, `#F2DDD6`, and `#E4DEF0`.
- Page titles are 34px Bricolage Grotesque. Body text is Inter.
- Cards use a 24px radius and a `#F0ECE6` border. Buttons and chips are pills.
- The column is 430px wide with 20px side padding.
- The bottom nav is a floating white pill with a soft shadow and a round black add button.
- Colors and the nav shadow live in `app/globals.css`. `DESIGN.md` matches them.
- The browser chrome color in `app/layout.tsx` is `#FAF8F5`, the same as `--paper`.

## Remaining issues

- The red Next.js “Issues” badge in the Cursor browser is a hydration warning from `data-cursor-ref`, which that browser adds while it reads the page. It does not appear in a normal refresh in Safari or Chrome.
- Store sites sometimes block scripted checks. In a real browser, the Zara, H&M, ASOS, Uniqlo, and Google Shopping searches open.
- One saved look, “Casual Stripes,” was saved during the check. Tap the heart on that outfit to remove it before the demo if you want Saved to start empty.

## December 2026 fixes

- **Complete the look has no photo now.** We have no real product photos, so the wrong picture (a white bag for a denim jacket) is gone. The piece to buy is a compact card: a 72px pastel tile with a Lucide icon for its kind (Shirt for tops, jackets and other clothes, ShoppingBag for bags and accessories, SportShoe for shoes), then the name and the full reason. The outfit cards and the Shop page both use `components/missing-piece-card.tsx`. `lib/shop-items.ts` only returns the store link now.
- **Phone photos stand upright.** Uploads are decoded with `createImageBitmap(file, { imageOrientation: "from-image" })`, so EXIF rotation is applied before the photo is compressed (`lib/compress-image.ts`). An `<img>` fallback covers browsers without it. The add-item sheet has a **Rotate** button that turns the photo a quarter turn clockwise before saving.
- **Full reasons.** Reasons and styling notes are no longer cut at 180 characters. Very long text (over 600 characters) is cut at a word, never mid-word.
- **Heart.** The save heart sits in the outfit header, next to the outfit name, above the photos.
- **Smaller images.** On Style this, the chosen piece is a 120px photo with its name, category and tags beside it. Outfit pieces are equal square tiles, two per row, at most 160px each.
- **Bottom padding.** Every page has 140px (plus the safe area) at the bottom, so nothing hides behind the nav.
- **No suggestions you already own.** Missing pieces come from the styling rules in `lib/styling.ts`, not from OpenAI (the model only names the looks). Each suggestion is checked against the closet's names and categories (`closetHas`). If you already own it, the next suggestion is used, and if the closet covers everything, the look shows with nothing to buy. A test covers this. Because the model never picks the missing piece, there is nothing to ask it again.
- `npm run lint` and `npm run build` pass. `.env*` is in `.gitignore` and no env file is committed.

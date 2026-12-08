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

## Outfit text matches the items (December 2026)

- **Where the bad text came from.** Before this fix, the reason and How to wear it were *always* written by the built-in template, even when OpenAI worked. OpenAI only named the looks. The template described the piece to buy as if you owned it ("Wear the blue button shirt with the structured tote"), and it wrote generic colour lines ("blue and beige stay inside three colors").
- **Logging.** The server logs `[outfits] source=openai` or `[outfits] source=fallback reason="…"`. A failed OpenAI call logs the HTTP status, the error code and the message (for example `401 [invalid_api_key] …` or `429 [insufficient_quota] …`), or the network cause (`fetch failed (ENOTFOUND)`). The browser console logs `[ClosetMate] Outfit text source: …`. A small label shows the source above the looks and "Text by OpenAI / template" on each look. It shows in `npm run dev`, and on the live site only when the link ends in `?debug=1`.
- **One outfit object.** Each look holds `item_ids`, `name`, `reason`, `styling_note` (How to wear it), `missing_piece` and `source`. The field names stay as they were, so looks already saved in the browser keep working. The cards show the photos from `item_ids` only. The Gym filter that hid some of those pieces is gone.
- **OpenAI path** (`lib/outfit-copy.ts`). The prompt lists each outfit's exact items, with category and colours, plus the piece to buy. It says: "Only mention items from each outfit's list. Never mention items the user doesn't own, except the missing piece." The reply is checked for garment words (tote, bag, jacket, heels and others). A reason may name the outfit's items and the piece to buy. How to wear it may name only the outfit's items. If any look fails, OpenAI is asked once more with the problems listed. A look that still fails gets the safe template text.
- **Template path** (`lib/styling.ts`). Reason: "The white cotton tee, blue jeans and white sneaker work together for weekend in mild weather." It uses the real names, and adds the colour from the tags when the name has none ("blue floral heel"). When the look still needs a bottom or a top, the reason adds "Add the tailored trousers to buy below to complete it." How to wear it is one tip that names only pieces in the look. Every sentence starts with a capital letter.
- **Sensible outfits.** At most one pair of shoes and one outer layer. Every look has a top and a bottom, or a dress. If the closet has no bottom (or top) that fits the occasion, the piece to buy must be that bottom (or top). Otherwise the look is not shown. A closet with only a top and nothing else now gets fewer looks, for this reason.
- **Demo jeans were missing.** The demo Blue jeans photo is hosted on Pexels, and the closet loader only accepted Unsplash photos. So the jeans were dropped every time the closet loaded. They load now.
- **Tests.** `lib/outfit-copy.test.ts` checks every demo piece × every occasion × every weather. It confirms that every garment the text names is in the look, that sentences start with a capital, that there is one pair of shoes and one outer layer at most, that each look has a top and a bottom or a dress, and that the piece to buy isn't already owned. It also feeds in fake OpenAI replies, one naming a tote and one correct, to check the retry and the template fallback. No test runner is installed in `package.json`, so the tests were run through `jiti`, which is already in `node_modules`.
- Bottom padding is 140px plus the safe area on every page (`app/template.tsx`). On a 375×667 phone, Show me another look sits at about y=302–354 and the nav starts at y=587.
- **Every look has a piece to buy again.** After the closet check, looks the closet already covered had no Complete the look card, and so no store links. Now each look ends with a finishing piece you don't own yet: a black leather belt (when there is a bottom), gold hoops or a leather bag, and white ankle socks for the gym. Across the demo closet, all 614 planned looks have a piece to buy and its store links.
- **No more repeated missing piece.** When a look has no bottom (or no top), the app now offers three different ones instead of the same one. For work, date night and party it offers tailored trousers, a black pencil skirt and wide-leg trousers. For class and weekend it offers straight jeans, chinos and a denim midi skirt. Gym offers leggings and joggers, and tops follow the same idea. The looks for one piece never repeat a missing piece. A test checks this for every demo piece, occasion and weather.
- **Every piece in a look links to every store.** Each piece in a suggested outfit has small Zara, H&M, ASOS, Uniqlo and Google buttons under its name. Each button searches that store for something like the piece, such as "white cotton tee women". The Complete the look piece keeps its full-size store buttons.
- **Style this … title.** The title now names the piece from its name, like "Style these jeans", "Style this coat" or "Style this dress". When the name has no garment word, it falls back to the category (top, bottom, dress, layer, these shoes, accessory). Before, it built the word from the category, which gave "dresse", "outerwear" and "accessorie". Opening Outfits from the bottom nav (with no piece in the link) used to always pick the first top. Now it reopens the last piece you styled (`closetmate.lastFocus` in localStorage).

## Home intro (December 2026)

- The home page (My Closet) now opens with one intro section, `components/closet-welcome.tsx`. It has:
  - the brand title "Closet*Mate*" (Fraunces 48px, weight 500, -0.03em) and the "YOUR AI STYLIST" kicker;
  - one 17px sentence about what the app does;
  - three numbered steps, with the numbers in Fraunces italic;
  - **Style me** (to /outfits) and **Add your clothes** (opens the add-item sheet);
  - "or try the demo closet" when the closet is empty;
  - a small "Rate my outfit" link, so nothing was lost.
- The old welcome card said the same things, so it was merged into this section. The steps are still tappable: 01 opens the add sheet, 02 opens Outfits and 03 opens Shop. The empty-closet block no longer repeats the add and demo buttons. It keeps its line and any demo error.
- The section fades and rises in. With reduced motion turned on, it appears without moving. There is 32px between the intro and the My Closet heading. Checked at 390px and on a 1280px laptop, where the column stays centered at 430px.
- The page title and metadata are "ClosetMate — Your AI stylist".
- **Style something else.** The Style this page has a picker under the chosen piece (`components/piece-picker.tsx`). Chips for each kind of clothing you own (Tops, Trousers & skirts, Dresses, Jackets & coats, Shoes, Accessories) show those pieces as small tiles. Tapping a tile switches the page to that piece, and the title and outfits change with it (for example "Style these jeans"). The current piece has a ring around it.
- **Closet card links.** The link under each closet piece now names it, like "Style this poncho" or "Style these jeans". Before, it said "Style this top" for tops and only "Style this" for everything else. The links and the Style this page title share `lib/piece-noun.ts`.

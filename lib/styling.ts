import type { MissingPiece, StyledOutfit } from "@/lib/outfits";
import { CATEGORIES, type ClothingCategory } from "@/lib/types";

export type StylePiece = {
  id: string;
  name: string;
  category: ClothingCategory;
  colors: string[];
  style: string;
  formality: string;
};

type Formality = "athletic" | "casual" | "smart" | "dressy";

const OCCASION_LEVELS: Record<string, Formality[]> = {
  Class: ["casual", "smart"],
  Work: ["smart", "dressy"],
  "Date night": ["smart", "dressy"],
  Party: ["smart", "dressy"],
  Gym: ["athletic", "casual"],
  Weekend: ["casual", "smart"],
};

const NEUTRALS: Record<string, string> = {
  grey: "gray",
  charcoal: "gray",
  ivory: "cream",
  ecru: "cream",
  offwhite: "cream",
  "off white": "cream",
  tan: "beige",
  camel: "beige",
  khaki: "beige",
  taupe: "beige",
  stone: "beige",
  sand: "beige",
  nude: "beige",
};

const LOUD_COLORS = new Set([
  "red",
  "orange",
  "yellow",
  "pink",
  "purple",
  "fuchsia",
  "magenta",
  "gold",
  "silver",
  "emerald",
  "cobalt",
  "burgundy",
  "maroon",
  "turquoise",
  "lime",
  "coral",
  "rust",
]);

const STATEMENT_PATTERN =
  /statement|bold|print|floral|stripe|striped|sequin|metallic|graphic|embroider|polka|leopard|animal|fringe|pleated|satin|leather|velvet|color-?block|patterned|paisley|plaid|checkered|gingham/;

const LAYER_PATTERN =
  /cardigan|overcoat|\bcoat\b|jacket|blazer|hoodie|overshirt|shacket|trench|parka|puffer|bomber|sweater/;

const FALLBACK_NAMES: Record<string, string[]> = {
  Class: ["Campus day", "Lecture ease", "After class"],
  Work: ["Office hours", "Desk day", "Meeting line"],
  "Date night": ["Dinner plan", "Evening ease", "Low light"],
  Party: ["Night out", "Late line", "Door to dance"],
  Gym: ["Warm up", "The session", "Cool down"],
  Weekend: ["Weekend ease", "Slow morning", "Errand run"],
};

export type StylePlan =
  | { ok: true; outfits: StyledOutfit[]; exhausted: boolean }
  | { ok: false; error: string };

export function outfitKey(ids: string[]) {
  return [...new Set(ids)].sort().join("|");
}

export function lookSignature(ids: string[], searchQuery: string) {
  return `${outfitKey(ids)}|${searchQuery}`;
}

export function outfitCoreKey(
  ids: string[],
  closet: { id: string; category: string }[],
) {
  const categories = new Map(closet.map((piece) => [piece.id, piece.category]));
  return [...new Set(ids)]
    .filter((id) => {
      const category = categories.get(id);
      return (
        category === "Tops" ||
        category === "Bottoms" ||
        category === "Dresses" ||
        category === "Outerwear"
      );
    })
    .sort()
    .join("|");
}

export function readCloset(value: unknown): StylePiece[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const record = item as Record<string, unknown>;
    if (typeof record.id !== "string" || typeof record.name !== "string") return [];
    if (!isCategory(record.category)) return [];
    const colors = Array.isArray(record.colors)
      ? record.colors.filter((color): color is string => typeof color === "string")
      : [];
    return [
      {
        id: record.id,
        name: record.name,
        category: record.category,
        colors,
        style: typeof record.style === "string" ? record.style : "",
        formality: typeof record.formality === "string" ? record.formality : "",
      },
    ];
  });
}

export function planOutfits({
  closet,
  focusId,
  occasion,
  weather,
  exclude,
}: {
  closet: StylePiece[];
  focusId: string;
  occasion: string;
  weather: string;
  exclude: string[];
}): StylePlan {
  const focus = closet.find((piece) => piece.id === focusId);
  if (!focus) {
    return { ok: false, error: "Choose a piece from your closet to style." };
  }

  const formality = formalityLevel(focus.formality);
  const stretch =
    formality !== "unknown" && !levelsFor(occasion).includes(formality);

  if (weather === "Hot" && isLayer(focus)) {
    return {
      ok: false,
      error: `${focus.name} is a layer, and hot weather doesn't call for one.`,
    };
  }

  if (uniqueColors([focus]).length > 3) {
    return {
      ok: false,
      error: `${focus.name} already uses more than three colors, so it can't anchor a look.`,
    };
  }

  const others = closet.filter(
    (piece) =>
      piece.id !== focus.id &&
      formalityAllows(piece, occasion) &&
      (occasion !== "Gym" || wearsToGym(piece)),
  );
  const blocked = new Set(exclude);
  let valid = rankOutfits(fillLooks(focus, others, weather, true), weather);
  if (valid.length === 0) {
    valid = rankOutfits(fillLooks(focus, others, weather, false), weather);
  }
  const fresh = valid.filter((combo) => {
    const ids = combo.map((piece) => piece.id);
    return !blocked.has(outfitKey(ids)) && !blocked.has(coreKey(combo));
  });

  if (valid.length === 0) {
    return {
      ok: false,
      error: "Your closet can't build that look without breaking a styling rule.",
    };
  }
  if (fresh.length === 0) {
    return { ok: true, outfits: [], exhausted: true };
  }

  const outfits = styleLooks(
    pickDiverse(fresh, 3),
    focus,
    occasion,
    weather,
    stretch,
    blocked,
    closet,
  );
  if (outfits.length === 0) {
    return { ok: true, outfits: [], exhausted: true };
  }
  return { ok: true, exhausted: false, outfits };
}

export function outfitFollowsRules(
  outfit: StylePiece[],
  closet: StylePiece[],
  focusId: string,
  occasion: string,
  weather: string,
): boolean {
  if (!outfit.some((piece) => piece.id === focusId)) return false;
  const known = new Set(closet.map((piece) => piece.id));
  if (outfit.some((piece) => !known.has(piece.id))) return false;
  if (new Set(outfit.map((piece) => piece.id)).size !== outfit.length) return false;
  if (outfit.some((piece) => !formalityAllows(piece, occasion))) return false;
  if (uniqueColors(outfit).length > 3) return false;
  if (outfit.filter(isStatement).length > 1) return false;
  if (patternClashes(outfit)) return false;
  if (weather === "Hot" && outfit.some(isLayer)) return false;

  const allowed = closet.filter((piece) => formalityAllows(piece, occasion));
  if (
    weather === "Cold" &&
    allowed.some(isLayer) &&
    !outfit.some(isLayer)
  ) {
    return false;
  }
  if (
    weather === "Rainy" &&
    allowed.some((piece) => piece.category === "Outerwear") &&
    !outfit.some((piece) => piece.category === "Outerwear")
  ) {
    return false;
  }
  return true;
}


function fillLooks(
  focus: StylePiece,
  others: StylePiece[],
  weather: string,
  complete: boolean,
) {
  const tops = others.filter((piece) => piece.category === "Tops" && !isLayer(piece));
  const bottoms = others.filter((piece) => piece.category === "Bottoms");
  const dresses = others.filter((piece) => piece.category === "Dresses");
  const shoes = others.filter((piece) => piece.category === "Shoes");
  const accessories = others.filter((piece) => piece.category === "Accessories");
  const seed = seedChoice(focus);

  let bases: Choice[];
  if (seed.dress) bases = [seed];
  else if (seed.top) bases = pair(seed, "bottom", bottoms, complete);
  else if (seed.bottom) bases = pair(seed, "top", tops, complete);
  else bases = underTheLayer(seed, tops, bottoms, dresses, complete);

  const layered = addLayer(bases, focus, others, weather);
  const withShoes = seed.shoes ? layered : addOptional(layered, "shoes", shoes);
  const withAccessories = seed.accessory
    ? withShoes
    : addOptional(withShoes, "accessory", accessories);

  const byKey = new Map<string, StylePiece[]>();
  for (const choice of withAccessories) {
    const items = choiceItems(choice, focus);
    if (!followsPalette(items, focus, others, weather)) continue;
    const key = outfitKey(items.map((piece) => piece.id));
    if (!byKey.has(key)) byKey.set(key, items);
  }
  return [...byKey.values()];
}

function followsPalette(
  items: StylePiece[],
  focus: StylePiece,
  others: StylePiece[],
  weather: string,
) {
  if (!items.some((piece) => piece.id === focus.id)) return false;
  if (uniqueColors(items).length > 3) return false;
  if (items.filter(isStatement).length > 1) return false;
  if (patternClashes(items)) return false;
  if (weather === "Hot" && items.some(isLayer)) return false;
  const closet = [focus, ...others];
  if (weather === "Cold" && closet.some(isLayer) && !items.some(isLayer)) return false;
  if (
    weather === "Rainy" &&
    closet.some((piece) => piece.category === "Outerwear") &&
    !items.some((piece) => piece.category === "Outerwear")
  ) {
    return false;
  }
  return true;
}

function rankOutfits(combos: StylePiece[][], weather: string) {
  return [...combos].sort((a, b) => {
    const score = scoreOutfit(b, weather) - scoreOutfit(a, weather);
    if (score !== 0) return score;
    if (a.length !== b.length) return a.length - b.length;
    return outfitKey(a.map((piece) => piece.id)).localeCompare(
      outfitKey(b.map((piece) => piece.id)),
    );
  });
}

function pickDiverse(combos: StylePiece[][], limit: number) {
  const picked: StylePiece[][] = [];
  const usedCores = new Set<string>();
  for (const combo of combos) {
    const core = coreKey(combo);
    if (usedCores.has(core)) continue;
    usedCores.add(core);
    picked.push(combo);
    if (picked.length === limit) break;
  }
  return picked;
}

function styleLooks(
  combos: StylePiece[][],
  focus: StylePiece,
  occasion: string,
  weather: string,
  stretch: boolean,
  blocked: Set<string>,
  closet: StylePiece[],
) {
  const seeds = combos.length > 0 ? combos : [[focus]];
  const outfits: StyledOutfit[] = [];
  const usedQueries = new Set<string>();

  function take(combo: StylePiece[], limit: number) {
    const needs = missingCore(combo);
    if (needs === "both") return false;
    const gaps = shoppingGaps(combo, focus, occasion, weather, stretch).filter(
      (gap) => !closetHas(closet, gap) && (!needs || gapCategory(gap) === needs),
    );
    // An outfit with no bottom (or no top) is only shown when the piece to buy fills it.
    if (needs && gaps.length === 0) return false;
    if (gaps.length === 0) {
      // The closet already covers everything this look would need,
      // so it is shown with nothing to buy.
      const signature = lookSignature(combo.map((piece) => piece.id), "");
      if (blocked.has(signature) || usedQueries.has(signature)) return false;
      usedQueries.add(signature);
      outfits.push(
        describeOutfit(combo, focus, occasion, weather, outfits.length, null),
      );
      return outfits.length === 3;
    }
    let added = 0;
    for (const gap of gaps) {
      if (added === limit || outfits.length === 3) return outfits.length === 3;
      const signature = lookSignature(
        combo.map((piece) => piece.id),
        gap.search_query,
      );
      if (blocked.has(signature) || usedQueries.has(gap.search_query)) continue;
      usedQueries.add(gap.search_query);
      outfits.push(
        describeOutfit(combo, focus, occasion, weather, outfits.length, gap),
      );
      added += 1;
    }
    return outfits.length === 3;
  }

  if (seeds.length >= 3) {
    for (const combo of seeds) {
      if (take(combo, 1)) return outfits;
    }
  }
  for (const combo of seeds) {
    if (take(combo, 3)) return outfits;
  }

  return outfits;
}

function describeOutfit(
  items: StylePiece[],
  focus: StylePiece,
  occasion: string,
  weather: string,
  index: number,
  missing: MissingPiece | null,
): StyledOutfit {
  const names = FALLBACK_NAMES[occasion] ?? FALLBACK_NAMES.Weekend;
  const ordered = [focus, ...items.filter((piece) => piece.id !== focus.id)];
  return {
    name: names[index] ?? names[0],
    reason: templateReason(ordered, occasion, weather, missing),
    styling_note: templateHowToWear(ordered),
    item_ids: ordered.map((piece) => piece.id),
    missing_piece: missing,
    source: "template",
  };
}

/** "white cotton tee", or "blue floral heel" when the name has no color in it. */
export function pieceLabel(piece: StylePiece) {
  const name = piece.name.trim().replace(/\s+/g, " ").toLowerCase();
  const color = piece.colors.find((entry) => entry.trim());
  const named = piece.colors.some((entry) => entry && name.includes(entry.trim().toLowerCase()));
  return !color || named ? name : `${color.trim().toLowerCase()} ${name}`;
}

function listPieces(labels: string[]) {
  if (labels.length <= 1) return labels[0] ?? "";
  if (labels.length === 2) return `${labels[0]} and ${labels[1]}`;
  return `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`;
}

export function capitalize(text: string) {
  return text.replace(/^\s*([a-z])/, (_, letter: string) => letter.toUpperCase());
}

/** Built only from the pieces in the outfit. The piece to buy is named as one to buy. */
export function templateReason(
  items: StylePiece[],
  occasion: string,
  weather: string,
  missing: MissingPiece | null,
) {
  const labels = items.map(pieceLabel);
  const verb = labels.length === 1 ? "works" : "work together";
  let text = `The ${listPieces(labels)} ${verb} for ${occasion.toLowerCase()} in ${weather.toLowerCase()} weather.`;
  const covered = new Set(items.map((piece) => piece.category));
  const incomplete =
    !covered.has("Dresses") && (!covered.has("Tops") || !covered.has("Bottoms"));
  if (missing && incomplete) {
    text += ` Add the ${missing.item_name.toLowerCase()} to buy below to complete it.`;
  }
  return capitalize(text);
}

/** One tip that mentions only pieces in the outfit, never the piece to buy. */
export function templateHowToWear(items: StylePiece[]) {
  const find = (category: ClothingCategory) => items.find((piece) => piece.category === category);
  const dress = find("Dresses");
  const layer = find("Outerwear") ?? items.find((piece) => piece.category === "Tops" && isLayer(piece));
  const top = items.find((piece) => piece.category === "Tops" && piece !== layer);
  const bottom = find("Bottoms");
  const shoes = find("Shoes");
  const label = (piece: StylePiece) => pieceLabel(piece);

  let tip: string;
  if (dress && layer) {
    tip = `Wear the ${label(layer)} open over the ${label(dress)} so it still shows.`;
  } else if (dress) {
    tip = shoes
      ? `Let the ${label(dress)} lead and keep the ${label(shoes)} simple.`
      : `Let the ${label(dress)} lead and keep everything else quiet.`;
  } else if (layer && top) {
    tip = `Wear the ${label(layer)} open over the ${label(top)} so the neckline still shows.`;
  } else if (top && bottom) {
    tip = /legging|short|poncho|knit|sweater|tunic/.test(`${bottom.name} ${top.name}`.toLowerCase())
      ? `Wear the ${label(top)} loose over the ${label(bottom)}.`
      : `Half-tuck the ${label(top)} into the ${label(bottom)} to show the waist.`;
  } else if (top && shoes) {
    tip = `Leave the ${label(top)} untucked and finish with the ${label(shoes)}.`;
  } else if (layer && bottom) {
    tip = `Close the ${label(layer)} and let the ${label(bottom)} show below it.`;
  } else {
    tip = `Let the ${label(items[0])} lead and keep the rest of the look simple.`;
  }
  return capitalize(tip);
}

function patternClashes(items: StylePiece[]) {
  const text = (piece: StylePiece) => `${piece.name} ${piece.style}`.toLowerCase();
  const patternedTop = items.some(
    (piece) => piece.category === "Tops" && STATEMENT_PATTERN.test(text(piece)),
  );
  const skirt = items.some(
    (piece) => piece.category === "Bottoms" && /\bskirt\b/.test(text(piece)),
  );
  return patternedTop && skirt;
}

function shoppingGaps(
  items: StylePiece[],
  focus: StylePiece,
  occasion: string,
  weather: string,
  stretch: boolean,
): MissingPiece[] {
  const categories = new Set(items.map((piece) => piece.category));
  const dressed = occasion === "Work" || occasion === "Date night" || occasion === "Party";
  const gaps: MissingPiece[] = [];

  const add = (piece: MissingPiece) => {
    if (gaps.some((gap) => gap.search_query === piece.search_query)) return;
    gaps.push(piece);
  };

  if (occasion === "Gym") {
    const gymBottom = items.some(
      (piece) => piece.category === "Bottoms" && wearsToGym(piece),
    );
    const gymShoe = items.some(
      (piece) => piece.category === "Shoes" && wearsToGym(piece),
    );
    if (!gymBottom) {
      add(buy(
        "Black leggings",
        `They replace everyday bottoms so the ${focus.name.toLowerCase()} can go to the gym.`,
        "black leggings women",
      ));
      add(buy("Jogger pants", "They are soft and easy to move in for a workout.", "jogger pants women"));
    }
    if (!gymShoe) {
      add(buy("Running sneakers", "They are the shoes this workout needs.", "running sneakers women"));
    }
    if (!items.some((piece) => piece.category === "Tops" || piece.category === "Dresses")) {
      add(buy("Sports bra", "It is the top that belongs with this at the gym.", "black sports bra women"));
      add(buy("Workout tank", "It is a light top that breathes while you train.", "workout tank top women"));
    }
    if (weather === "Hot" && !gymBottom) {
      add(buy("Bike shorts", "They keep a hot workout light.", "bike shorts women"));
    } else     if (weather !== "Hot" && !items.some((piece) => /hoodie|track jacket/.test(`${piece.name} ${piece.style}`.toLowerCase()))) {
      add(buy("Zip hoodie", "Wear it to the gym and take it off to train.", "zip hoodie women"));
    }
    add(buy("White ankle socks", "They keep the sneakers comfortable through the workout.", "white ankle socks women"));
    return gaps;
  }

  if (stretch && (occasion === "Party" || occasion === "Date night")) {
    add(buy("Black blazer", `${focus.name} needs a sharper layer for ${occasion.toLowerCase()}.`, "black blazer women"));
  } else if (stretch) {
    add(buy("Tailored trousers", `${focus.name} reads too relaxed for ${occasion.toLowerCase()} until these are added.`, "tailored trousers women"));
    // If the closet already has trousers, a blazer is the next way to dress it up.
    add(buy("Black blazer", `${focus.name} reads too relaxed for ${occasion.toLowerCase()} until a sharp layer goes over it.`, "black blazer women"));
  }

  if (weather === "Rainy" && !items.some((piece) => piece.category === "Outerwear")) {
    add(buy("Light raincoat", "Nothing you own covers this in the rain.", "light raincoat women"));
  } else if (weather === "Cold" && !items.some(isLayer)) {
    add(buy("Wool coat", "Nothing you own layers over this in the cold.", "wool coat women"));
  }

  // When the look has no bottom (or no top), offer a few different ones,
  // so each look suggests its own piece instead of the same one every time.
  const piece = focus.name.toLowerCase();
  if (!categories.has("Bottoms") && !categories.has("Dresses")) {
    const bottoms = dressed
      ? [
          buy("Tailored trousers", `They dress up the ${piece}.`, "tailored trousers women"),
          buy("Black pencil skirt", `It turns the ${piece} into a polished look.`, "black pencil skirt women"),
          buy("Wide-leg trousers", `Their clean line makes the ${piece} look dressed.`, "wide leg trousers women"),
        ]
      : [
          buy("Straight jeans", `They are the bottom that belongs with the ${piece}.`, "straight leg jeans women"),
          buy("Chino trousers", `They keep the ${piece} easy but neat.`, "chino trousers women"),
          buy("Denim midi skirt", `It gives the ${piece} a relaxed, longer line.`, "denim midi skirt women"),
        ];
    bottoms.forEach(add);
  }

  if (!categories.has("Tops") && !categories.has("Dresses")) {
    const tops = dressed
      ? [
          buy("Silk blouse", `It gives the ${piece} a soft, dressed top.`, "silk blouse women"),
          buy("White button-down shirt", `It gives the ${piece} a crisp top.`, "white button down shirt women"),
          buy("Fitted knit top", `It gives the ${piece} a sleek top.`, "fitted knit top women"),
        ]
      : [
          buy("White tee", `It gives the ${piece} a simple top.`, "white cotton t-shirt women"),
          buy("Striped long-sleeve tee", `It gives the ${piece} an easy top with a little pattern.`, "striped long sleeve tee women"),
          buy("Linen shirt", `It gives the ${piece} a light, relaxed top.`, "linen shirt women"),
        ];
    tops.forEach(add);
  }

  if (!categories.has("Shoes")) {
    if (occasion === "Party" || occasion === "Date night") {
      add(buy("Strappy heels", "They take this out of the daytime.", "strappy heels women"));
    } else if (dressed || occasion === "Class") {
      add(buy("Black loafers", "They finish a dressed look.", "black loafers women"));
    } else {
      add(buy("White sneakers", "They keep the outfit easy.", "white leather sneakers women"));
    }
  }

  if (weather !== "Hot" && !items.some(isLayer)) {
    add(
      dressed
        ? buy("Black blazer", "It sharpens the outfit without hiding it.", "black blazer women")
        : buy("Light overshirt", "Wear it open when the air is cool.", "light overshirt women"),
    );
  }

  if (occasion === "Work") {
    add(buy("Structured tote", "It carries the day without a backpack.", "structured tote bag women"));
  } else if (occasion === "Class") {
    add(buy("Canvas tote", "It holds a laptop and still looks easy.", "canvas tote bag women"));
  } else if (occasion === "Party" || occasion === "Date night") {
    add(buy("Gold hoops", "They are the only jewelry this look needs.", "gold hoop earrings women"));
  } else if (!categories.has("Accessories")) {
    add(buy("Leather bag", "One bag finishes the outfit.", "small leather shoulder bag women"));
  }

  // Finishing touches, so every look still has one piece to shop for
  // when the closet already covers everything above.
  if (categories.has("Bottoms")) {
    add(buy("Black leather belt", "It defines the waist and ties the pieces together.", "black leather belt women"));
  }
  add(buy("Gold hoops", "They are the only jewelry this look needs.", "gold hoop earrings women"));
  if (!categories.has("Accessories")) {
    add(buy("Leather bag", "One bag finishes the outfit.", "small leather shoulder bag women"));
  }

  return gaps;
}

type Owned = { categories: ClothingCategory[]; match: RegExp; color?: RegExp };

// How to tell that the closet already holds a suggested piece. A piece counts
// when its category fits and its name (or style) names the same garment.
const ALREADY_OWNED: Record<string, Owned> = {
  "straight leg jeans women": { categories: ["Bottoms"], match: /\bjeans?\b/ },
  "white cotton t-shirt women": { categories: ["Tops"], match: /\btees?\b|t-?shirts?/, color: /white/ },
  "white leather sneakers women": { categories: ["Shoes"], match: /sneakers?|trainers?/, color: /white/ },
  "black blazer women": { categories: ["Outerwear", "Tops"], match: /blazers?/ },
  "tailored trousers women": { categories: ["Bottoms"], match: /trousers?|slacks|tailored/ },
  "black loafers women": { categories: ["Shoes"], match: /loafers?/ },
  "light overshirt women": { categories: ["Outerwear", "Tops"], match: /overshirt|shacket/ },
  "light raincoat women": { categories: ["Outerwear"], match: /rain|trench/ },
  "wool coat women": { categories: ["Outerwear"], match: /\bcoats?\b/ },
  "black leggings women": { categories: ["Bottoms"], match: /leggings?/ },
  "silk blouse women": { categories: ["Tops"], match: /blouse/ },
  "small leather shoulder bag women": { categories: ["Accessories"], match: /\bbags?\b|purse/ },
  "black leather belt women": { categories: ["Accessories"], match: /\bbelts?\b/ },
  "gold hoop earrings women": { categories: ["Accessories"], match: /hoops?|earrings?/ },
  "running sneakers women": { categories: ["Shoes"], match: /running|trainers?|athletic/ },
  "black sports bra women": { categories: ["Tops"], match: /sports? bra|\bbra\b/ },
  "zip hoodie women": { categories: ["Outerwear", "Tops"], match: /hoodie/ },
  "bike shorts women": { categories: ["Bottoms"], match: /bike shorts?|cycling/ },
  "strappy heels women": { categories: ["Shoes"], match: /heels?|stiletto|strappy/ },
  "structured tote bag women": { categories: ["Accessories"], match: /\btotes?\b/ },
  "canvas tote bag women": { categories: ["Accessories"], match: /\btotes?\b/ },
  "white ankle socks women": { categories: ["Accessories"], match: /\bsocks?\b/ },
  "black pencil skirt women": { categories: ["Bottoms"], match: /pencil/ },
  "wide leg trousers women": { categories: ["Bottoms"], match: /wide.?leg/ },
  "chino trousers women": { categories: ["Bottoms"], match: /chinos?/ },
  "denim midi skirt women": { categories: ["Bottoms"], match: /skirt/ },
  "white button down shirt women": { categories: ["Tops"], match: /button.?(down|up)|oxford/, color: /white/ },
  "fitted knit top women": { categories: ["Tops"], match: /knit top|fitted knit/ },
  "striped long sleeve tee women": { categories: ["Tops"], match: /stripe/ },
  "linen shirt women": { categories: ["Tops"], match: /linen/ },
  "jogger pants women": { categories: ["Bottoms"], match: /jogger|sweatpant|track pant/ },
  "workout tank top women": { categories: ["Tops"], match: /tank/ },
};

/** Which core piece an outfit lacks: a top, a bottom, both, or none (a dress covers both). */
export function missingCore(items: StylePiece[]): "Tops" | "Bottoms" | "both" | null {
  if (items.some((piece) => piece.category === "Dresses")) return null;
  const top = items.some((piece) => piece.category === "Tops");
  const bottom = items.some((piece) => piece.category === "Bottoms");
  if (top && bottom) return null;
  if (!top && !bottom) return "both";
  return top ? "Bottoms" : "Tops";
}

/** The closet category a suggested piece belongs to. */
export function gapCategory(gap: MissingPiece): ClothingCategory | null {
  return ALREADY_OWNED[gap.search_query]?.categories[0] ?? null;
}

/** True when the closet already has the piece a look would tell you to buy. */
export function closetHas(closet: StylePiece[], gap: MissingPiece) {
  const rule = ALREADY_OWNED[gap.search_query];
  const wanted = gap.item_name.trim().toLowerCase();
  return closet.some((piece) => {
    const name = piece.name.trim().toLowerCase();
    if (name === wanted || name.replace(/s$/, "") === wanted.replace(/s$/, "")) return true;
    if (!rule || !rule.categories.includes(piece.category)) return false;
    if (!rule.match.test(`${name} ${piece.style.toLowerCase()}`)) return false;
    return !rule.color || rule.color.test(`${name} ${piece.colors.join(" ").toLowerCase()}`);
  });
}

function buy(item_name: string, why_it_matches: string, search_query: string): MissingPiece {
  return { item_name, why_it_matches, search_query };
}


function scoreOutfit(items: StylePiece[], weather: string) {
  const categories = new Set(items.map((piece) => piece.category));
  let score = 0;
  if (categories.has("Tops") || categories.has("Dresses")) score += 4;
  if (categories.has("Bottoms") || categories.has("Dresses")) score += 4;
  if (categories.has("Shoes")) score += 2;
  if (items.some(isStatement)) score += 2;
  const colors = uniqueColors(items).length;
  if (colors >= 2 && colors <= 3) score += 2;
  if ((weather === "Cold" || weather === "Rainy") && items.some(isLayer)) score += 4;
  if (weather === "Hot" && !items.some(isLayer)) score += 2;
  if (weather === "Mild" && !categories.has("Outerwear")) score += 1;
  if (items.filter(isLayer).length > 1) score -= 3;
  return score;
}

function coreKey(items: StylePiece[]) {
  return items
    .filter((piece) =>
      piece.category === "Tops" ||
      piece.category === "Bottoms" ||
      piece.category === "Dresses" ||
      piece.category === "Outerwear",
    )
    .map((piece) => piece.id)
    .sort()
    .join("|");
}

type Choice = {
  top?: StylePiece;
  bottom?: StylePiece;
  dress?: StylePiece;
  layer?: StylePiece;
  shoes?: StylePiece;
  accessory?: StylePiece;
};

function seedChoice(focus: StylePiece): Choice {
  if (focus.category === "Dresses") return { dress: focus };
  if (focus.category === "Bottoms") return { bottom: focus };
  if (focus.category === "Outerwear") return { layer: focus };
  if (focus.category === "Shoes") return { shoes: focus };
  if (focus.category === "Accessories") return { accessory: focus };
  if (isLayer(focus)) return { layer: focus };
  return { top: focus };
}

function pair(
  seed: Choice,
  slot: "top" | "bottom",
  pieces: StylePiece[],
  complete: boolean,
): Choice[] {
  if (pieces.length === 0) return [seed];
  const paired = pieces.map((piece) => ({ ...seed, [slot]: piece }));
  return complete ? paired : [seed, ...paired];
}

function underTheLayer(
  seed: Choice,
  tops: StylePiece[],
  bottoms: StylePiece[],
  dresses: StylePiece[],
  complete: boolean,
) {
  const bottomOptions = bottoms.length ? bottoms : [undefined];
  const separates =
    tops.length === 0
      ? pair(seed, "bottom", bottoms, complete)
      : tops.flatMap((top) =>
          bottomOptions.map((bottom) => ({
            ...seed,
            top,
            bottom,
          })),
        );
  const dressLooks = dresses.map((dress) => ({ ...seed, dress }));
  const looks = [...separates, ...dressLooks];
  if (!complete) looks.unshift(seed);
  return looks.length > 0 ? looks : [seed];
}

function addLayer(
  bases: Choice[],
  focus: StylePiece,
  others: StylePiece[],
  weather: string,
) {
  if (weather === "Hot" || isLayer(focus)) return bases;
  const outers = others.filter((piece) => piece.category === "Outerwear");
  const layerTops = others.filter((piece) => piece.category === "Tops" && isLayer(piece));
  if (weather === "Mild") {
    return addOptional(bases, "layer", [...outers, ...layerTops]);
  }
  const required = weather === "Rainy" && outers.length > 0 ? outers : [...outers, ...layerTops];
  if (required.length === 0) return bases;
  return bases.flatMap((base) => required.map((layer) => ({ ...base, layer })));
}

function addOptional(bases: Choice[], slot: "shoes" | "accessory" | "layer", pieces: StylePiece[]) {
  if (pieces.length === 0) return bases;
  return [
    ...bases,
    ...bases.flatMap((base) => pieces.map((piece) => ({ ...base, [slot]: piece }))),
  ];
}

function choiceItems(choice: Choice, focus: StylePiece) {
  const map = new Map<string, StylePiece>();
  for (const piece of [
    focus,
    choice.top,
    choice.bottom,
    choice.dress,
    choice.layer,
    choice.shoes,
    choice.accessory,
  ]) {
    if (piece) map.set(piece.id, piece);
  }
  return [...map.values()];
}

export function wearsToGym(piece: StylePiece) {
  const text = `${piece.name} ${piece.style} ${piece.formality}`.toLowerCase();
  if (piece.category === "Dresses" || piece.category === "Accessories") return false;
  if (piece.category === "Bottoms") {
    return /\b(leggings|legging|joggers|jogger|sweatpants|sweatpant|track pants|track pant|bike shorts|bike short)\b/.test(text);
  }
  if (piece.category === "Shoes") return /\b(running|trainer|trainers|athletic|gym)\b/.test(text);
  if (piece.category === "Outerwear") return /\b(hoodie|track jacket|windbreaker)\b/.test(text);
  if (/\b(blouse|silk|button|oxford|poncho|knit|sweater|cardigan|flannel)\b/.test(text)) return false;
  return /\b(tank|tee|t-shirt|tshirt|crop|jersey|athletic|gym|sport|workout)\b/.test(text);
}

function formalityAllows(piece: StylePiece, occasion: string) {
  const level = formalityLevel(piece.formality);
  if (level === "unknown") return true;
  return levelsFor(occasion).includes(level);
}

function levelsFor(occasion: string): Formality[] {
  return OCCASION_LEVELS[occasion] ?? ["casual", "smart"];
}

function formalityLevel(text: string): Formality | "unknown" {
  const value = text.toLowerCase();
  if (/\b(gym|athletic|sport|workout|running)\b/.test(value)) return "athletic";
  if (/\binformal\b/.test(value)) return "casual";
  if (/\b(black tie|cocktail|evening|dressy|formal|party|going out|night out)\b/.test(value)) {
    return "dressy";
  }
  if (/\b(work|office|business|tailored|smart)\b/.test(value)) return "smart";
  if (/\b(casual|weekend|relaxed|everyday|off-duty|off duty)\b/.test(value)) return "casual";
  return "unknown";
}

export function isLayer(piece: StylePiece) {
  if (piece.category === "Outerwear") return true;
  return piece.category === "Tops" && LAYER_PATTERN.test(`${piece.name} ${piece.style}`.toLowerCase());
}

export function isStatement(piece: StylePiece) {
  const text = `${piece.name} ${piece.style}`.toLowerCase();
  if (STATEMENT_PATTERN.test(text)) return true;
  return piece.colors.some((color) => {
    const normalized = normalizeColor(color);
    return normalized ? LOUD_COLORS.has(normalized) : false;
  });
}

export function uniqueColors(pieces: StylePiece[]) {
  const colors = new Set<string>();
  for (const piece of pieces) {
    for (const color of piece.colors) {
      const normalized = normalizeColor(color);
      if (normalized) colors.add(normalized);
    }
  }
  return [...colors];
}

function normalizeColor(raw: string) {
  let phrase = raw
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!phrase) return null;
  phrase = phrase.replace(/^(light|dark|pale|deep|soft|bright|dusty|washed|heather)\s+/, "");
  if (NEUTRALS[phrase]) return NEUTRALS[phrase];
  if (phrase.startsWith("navy")) return "navy";
  const last = phrase.split(" ").at(-1) ?? phrase;
  return NEUTRALS[last] ?? last;
}



function isCategory(value: unknown): value is ClothingCategory {
  return typeof value === "string" && (CATEGORIES as readonly string[]).includes(value);
}

import assert from "node:assert/strict";
import test from "node:test";
import {
  lookSignature,
  outfitCoreKey,
  outfitFollowsRules,
  planOutfits,
  type StylePiece,
} from "./styling";

function piece(
  id: string,
  category: StylePiece["category"],
  colors: string[],
  formality: string,
  name: string,
  style = "classic",
): StylePiece {
  return { id, name, category, colors, style, formality };
}

const tank = piece("tank", "Tops", ["white", "navy"], "casual", "Striped tank", "striped");
const jeans = piece("jeans", "Bottoms", ["blue"], "casual", "Straight jean");
const trousers = piece("trousers", "Bottoms", ["white"], "smart casual", "White trouser");
const sneakers = piece("sneakers", "Shoes", ["white"], "weekend", "White sneaker");
const coat = piece("coat", "Outerwear", ["camel"], "smart casual", "Camel coat");
const floral = piece("skirt", "Bottoms", ["red"], "casual", "Floral skirt", "floral");
const shorts = piece("shorts", "Bottoms", ["black"], "athletic", "Running short");
const blouse = piece("blouse", "Tops", ["ivory"], "smart casual", "Ivory blouse");
const scarf = piece("scarf", "Accessories", ["red", "yellow", "green", "purple"], "casual", "Rainbow scarf");

const closet = [tank, jeans, trousers, sneakers, coat, floral, shorts, blouse, scarf];

test("weekend looks stay in the closet and follow the rules", () => {
  const plan = planOutfits({
    closet,
    focusId: tank.id,
    occasion: "Weekend",
    weather: "Mild",
    exclude: [],
  });
  assert.equal(plan.ok, true);
  if (!plan.ok) return;
  assert.ok(plan.outfits.length > 0);
  assert.ok(plan.outfits.length <= 3);
  const keys = new Set<string>();
  for (const outfit of plan.outfits) {
    const pieces = outfit.item_ids.map((id) => closet.find((item) => item.id === id)!);
    assert.ok(outfit.item_ids.includes(tank.id));
    assert.ok(outfit.item_ids.every((id) => closet.some((item) => item.id === id)));
    assert.equal(outfitFollowsRules(pieces, closet, tank.id, "Weekend", "Mild"), true);
    assert.ok(!outfit.item_ids.includes(floral.id));
    assert.ok(!outfit.item_ids.includes(shorts.id));
    assert.ok(!outfit.item_ids.includes(scarf.id));
    assert.match(outfit.reason, /weekend/i);
    assert.ok(outfit.missing_piece?.search_query);
    assert.match(outfit.styling_note, /wear|tuck|finish/i);
    const key = outfitCoreKey(outfit.item_ids, closet);
    assert.equal(keys.has(key), false);
    keys.add(key);
  }
});

test("a second request does not repeat an outfit", () => {
  const seen: string[] = [];
  const first = planOutfits({
    closet,
    focusId: tank.id,
    occasion: "Weekend",
    weather: "Mild",
    exclude: [],
  });
  assert.equal(first.ok, true);
  if (!first.ok) return;
  seen.push(...first.outfits.map((outfit) => outfitCoreKey(outfit.item_ids, closet)));
  const second = planOutfits({
    closet,
    focusId: tank.id,
    occasion: "Weekend",
    weather: "Mild",
    exclude: seen,
  });
  assert.equal(second.ok, true);
  if (!second.ok) return;
  for (const outfit of second.outfits) {
    assert.equal(seen.includes(outfitCoreKey(outfit.item_ids, closet)), false);
  }
});

test("cold outfits include a layer from the closet", () => {
  const plan = planOutfits({
    closet,
    focusId: tank.id,
    occasion: "Weekend",
    weather: "Cold",
    exclude: [],
  });
  assert.equal(plan.ok, true);
  if (!plan.ok) return;
  assert.ok(plan.outfits.length > 0);
  for (const outfit of plan.outfits) {
    assert.ok(outfit.item_ids.includes(coat.id));
    assert.ok(outfit.missing_piece?.search_query);
    assert.match(outfit.reason, /cold/i);
    const pieces = outfit.item_ids.map((id) => closet.find((item) => item.id === id)!);
    assert.ok(new Set(pieces.flatMap((piece) => piece.colors)).size <= 4);
    assert.equal(outfitFollowsRules(pieces, closet, tank.id, "Weekend", "Cold"), true);
  }
});

test("hot outfits leave the coat in the closet", () => {
  const plan = planOutfits({
    closet,
    focusId: tank.id,
    occasion: "Weekend",
    weather: "Hot",
    exclude: [],
  });
  assert.equal(plan.ok, true);
  if (!plan.ok) return;
  for (const outfit of plan.outfits) {
    assert.ok(!outfit.item_ids.includes(coat.id));
    assert.match(outfit.reason, /hot/i);
  }
});

test("work still styles a casual piece by naming what to buy", () => {
  const plan = planOutfits({
    closet,
    focusId: tank.id,
    occasion: "Work",
    weather: "Mild",
    exclude: [],
  });
  assert.equal(plan.ok, true);
  if (!plan.ok) return;
  assert.ok(plan.outfits.length > 0);
  assert.match(plan.outfits[0].missing_piece?.why_it_matches ?? "", /casual|relaxed/i);
  assert.match(plan.outfits[0].missing_piece?.search_query ?? "", /trouser|blazer/i);
});

test("informal means casual, so a weekend look does not apologize", () => {
  const plan = planOutfits({
    closet: [{ ...tank, formality: "informal" }],
    focusId: tank.id,
    occasion: "Weekend",
    weather: "Mild",
    exclude: [],
  });
  assert.equal(plan.ok, true);
  if (!plan.ok) return;
  assert.doesNotMatch(plan.outfits[0].reason, /too relaxed/i);
  assert.match(plan.outfits[0].missing_piece?.item_name ?? "", /jeans/i);
});

test("a striped top is not worn with a denim skirt", () => {
  const skirt = piece("skirt", "Bottoms", ["blue"], "casual", "Denim skirt");
  const plan = planOutfits({
    closet: [tank, skirt],
    focusId: skirt.id,
    occasion: "Class",
    weather: "Cold",
    exclude: [],
  });
  assert.equal(plan.ok, true);
  if (!plan.ok) return;
  assert.ok(plan.outfits.length > 0);
  for (const outfit of plan.outfits) {
    assert.ok(outfit.item_ids.includes(skirt.id));
    assert.ok(!outfit.item_ids.includes(tank.id));
    assert.equal(outfitFollowsRules([skirt], [tank, skirt], skirt.id, "Class", "Cold"), true);
  }
});

test("saving one tank look still leaves party ideas", () => {
  const informal = piece(
    "tank",
    "Tops",
    ["white", "navy"],
    "informal",
    "Striped tank top",
    "striped",
  );
  const skirt = piece("skirt", "Bottoms", ["blue"], "informal", "Denim skirt");
  const plan = planOutfits({
    closet: [informal, skirt],
    focusId: informal.id,
    occasion: "Party",
    weather: "Mild",
    exclude: [lookSignature([informal.id], "straight leg jeans women")],
  });
  assert.equal(plan.ok, true);
  if (!plan.ok) return;
  // The tank has no bottom it can wear to a party, so every look buys one.
  assert.ok(plan.outfits.length >= 1);
  for (const outfit of plan.outfits) {
    assert.ok(outfit.item_ids.includes(informal.id));
    assert.ok(!outfit.item_ids.includes(skirt.id));
    assert.notEqual(outfit.missing_piece?.search_query, "straight leg jeans women");
    assert.match(outfit.missing_piece?.search_query ?? "", /trousers|jeans|leggings|skirt/);
  }
});

test("one piece still explains how to wear it and what to buy", () => {
  const plan = planOutfits({
    closet: [tank],
    focusId: tank.id,
    occasion: "Weekend",
    weather: "Mild",
    exclude: [],
  });
  assert.equal(plan.ok, true);
  if (!plan.ok) return;
  // A top alone is not an outfit, so each look buys a different bottom.
  assert.equal(plan.outfits.length, 3);
  const queries = plan.outfits.map((outfit) => outfit.missing_piece?.search_query);
  assert.equal(new Set(queries).size, 3);
  for (const outfit of plan.outfits) {
    assert.match(outfit.styling_note, /tank/i);
    assert.match(outfit.missing_piece?.search_query ?? "", /jeans|chino|skirt/);
  }
});

test("work looks use only work-appropriate closet pieces", () => {
  const plan = planOutfits({
    closet,
    focusId: blouse.id,
    occasion: "Work",
    weather: "Mild",
    exclude: [],
  });
  assert.equal(plan.ok, true);
  if (!plan.ok) return;
  for (const outfit of plan.outfits) {
    assert.ok(outfit.item_ids.includes(blouse.id));
    assert.ok(!outfit.item_ids.includes(sneakers.id));
    assert.ok(!outfit.item_ids.includes(shorts.id));
    assert.ok(!outfit.item_ids.includes(tank.id));
    assert.ok(!outfit.item_ids.includes(floral.id));
    assert.match(outfit.reason, /work/i);
  }
});

test("gym suggests workout clothes instead of a skirt or a bag", () => {
  const skirt = piece("skirt", "Bottoms", ["blue"], "casual", "Denim skirt");
  const plan = planOutfits({
    closet: [tank, skirt, jeans, sneakers],
    focusId: tank.id,
    occasion: "Gym",
    weather: "Mild",
    exclude: [],
  });
  assert.equal(plan.ok, true);
  if (!plan.ok) return;
  const names = plan.outfits.map((outfit) => outfit.missing_piece?.item_name);
  assert.deepEqual(names, ["Black leggings", "Jogger pants"]);
  for (const outfit of plan.outfits) {
    assert.ok(outfit.item_ids.includes(tank.id));
    assert.ok(!outfit.item_ids.includes(skirt.id));
    assert.ok(!outfit.item_ids.includes(jeans.id));
  }
});

test("a cold closet with no layer names the coat as missing", () => {
  const plan = planOutfits({
    closet: [tank, jeans, sneakers],
    focusId: tank.id,
    occasion: "Weekend",
    weather: "Cold",
    exclude: [],
  });
  assert.equal(plan.ok, true);
  if (!plan.ok) return;
  assert.equal(plan.outfits[0]?.missing_piece?.item_name, "Wool coat");
  assert.deepEqual(plan.outfits[0]?.item_ids.includes("coat"), false);
});

test("never suggests buying a piece the closet already has", () => {
  const closet: StylePiece[] = [
    { id: "tee", name: "White cotton tee", category: "Tops", colors: ["white"], style: "minimal", formality: "casual" },
    { id: "jeans", name: "Blue jeans", category: "Bottoms", colors: ["blue"], style: "straight", formality: "casual" },
    { id: "coat", name: "Camel wool coat", category: "Outerwear", colors: ["camel"], style: "wool", formality: "smart casual" },
    { id: "bag", name: "White shoulder bag", category: "Accessories", colors: ["white"], style: "leather", formality: "casual" },
    { id: "sneaker", name: "White sneaker", category: "Shoes", colors: ["white"], style: "casual", formality: "weekend" },
    { id: "overshirt", name: "Light overshirt", category: "Outerwear", colors: ["sage"], style: "relaxed", formality: "casual" },
  ];
  for (const occasion of ["Class", "Work", "Date night", "Party", "Gym", "Weekend"]) {
    for (const weather of ["Hot", "Mild", "Cold", "Rainy"]) {
      const plan = planOutfits({ closet, focusId: "tee", occasion, weather, exclude: [] });
      if (!plan.ok) continue;
      for (const outfit of plan.outfits) {
        const piece = outfit.missing_piece;
        if (!piece) continue;
        assert.ok(
          !["white leather sneakers women", "straight leg jeans women", "wool coat women", "small leather shoulder bag women", "light overshirt women", "white cotton t-shirt women"].includes(piece.search_query),
          `${occasion}/${weather} suggested ${piece.item_name}`,
        );
      }
    }
  }
});

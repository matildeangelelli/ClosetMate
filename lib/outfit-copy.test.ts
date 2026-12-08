import assert from "node:assert/strict";
import test from "node:test";
import { demoCloset } from "./demo-closet";
import { checkStylistCopy, mergeStylistCopy, strayGarments } from "./outfit-copy";
import { OCCASIONS, WEATHERS } from "./outfits";
import { closetHas, planOutfits, type StylePiece } from "./styling";

const closet: StylePiece[] = demoCloset().map(
  ({ id, name, category, colors, style, formality }) => ({ id, name, category, colors, style, formality }),
);
const byId = new Map(closet.map((piece) => [piece.id, piece]));

function ownedWords(pieces: StylePiece[]) {
  return pieces.flatMap((piece) => [piece.name, piece.style, piece.category === "Tops" ? "top" : ""]);
}

test("template text only names pieces in the outfit, for every piece, occasion and weather", () => {
  let checked = 0;
  for (const focus of closet) {
    for (const occasion of OCCASIONS) {
      for (const weather of WEATHERS) {
        const plan = planOutfits({ closet, focusId: focus.id, occasion, weather, exclude: [] });
        if (!plan.ok) continue;
        for (const outfit of plan.outfits) {
          checked += 1;
          const where = `${focus.id}/${occasion}/${weather}: ${outfit.reason} | ${outfit.styling_note}`;
          const pieces = outfit.item_ids.map((id) => byId.get(id));
          assert.ok(pieces.every(Boolean), `unknown id in ${where}`);
          const owned = pieces as StylePiece[];
          const buy = outfit.missing_piece ? [outfit.missing_piece.item_name] : [];

          assert.deepEqual(strayGarments(outfit.reason, [...ownedWords(owned), ...buy]), [], where);
          assert.deepEqual(strayGarments(outfit.styling_note, ownedWords(owned)), [], where);
          assert.match(outfit.reason, /^[A-Z]/, where);
          assert.match(outfit.styling_note, /^[A-Z]/, where);
          assert.doesNotMatch(outfit.reason, /stay inside three colors/i, where);

          const count = (category: string) => owned.filter((piece) => piece.category === category).length;
          assert.ok(count("Shoes") <= 1, `two pairs of shoes in ${where}`);
          assert.ok(count("Outerwear") <= 1, `two outer layers in ${where}`);
          const dress = count("Dresses") > 0;
          const missingCategory = outfit.missing_piece?.search_query ?? "";
          const hasTop = count("Tops") > 0 || /t-shirt|blouse|sports bra|shirt|tee|knit top|tank/.test(missingCategory);
          const hasBottom =
            count("Bottoms") > 0 || /jeans|trousers|leggings|bike shorts|skirt|jogger/.test(missingCategory);
          assert.ok(dress || (hasTop && hasBottom), `no top and bottom or dress in ${where}`);
          if (outfit.missing_piece) {
            assert.equal(closetHas(closet, outfit.missing_piece), false, `already owned: ${where}`);
          }
        }
      }
    }
  }
  assert.ok(checked > 50, `only ${checked} outfits checked`);
});

test("looks for the same piece never all suggest the same thing to buy", () => {
  for (const focus of closet) {
    for (const occasion of OCCASIONS) {
      for (const weather of WEATHERS) {
        const plan = planOutfits({ closet, focusId: focus.id, occasion, weather, exclude: [] });
        if (!plan.ok || plan.outfits.length < 2) continue;
        const queries = plan.outfits.map((outfit) => outfit.missing_piece?.search_query ?? "");
        assert.equal(new Set(queries).size, queries.length, `${focus.id}/${occasion}/${weather}: ${queries.join(", ")}`);
      }
    }
  }
});

test("model text that names a piece outside the outfit is rejected, then replaced by the template", () => {
  const plan = planOutfits({ closet, focusId: "demo-shirt", occasion: "Work", weather: "Mild", exclude: [] });
  assert.equal(plan.ok, true);
  if (!plan.ok) return;
  const bad = {
    outfits: plan.outfits.map(() => ({
      name: "Desk day",
      reason: "blue and beige stay inside three colors.",
      how_to_wear: "Wear the blue button shirt with the structured tote.",
    })),
  };
  const first = checkStylistCopy(plan.outfits, bad, closet);
  assert.ok(first.problems.length > 0);
  assert.ok(first.problems.some((line) => /tote/.test(line)));

  const merged = mergeStylistCopy(plan.outfits, first.passed, closet, "Work", "Mild");
  for (const outfit of merged) {
    assert.equal(outfit.source, "template");
    const owned = outfit.item_ids.map((id) => byId.get(id)) as StylePiece[];
    assert.deepEqual(strayGarments(outfit.styling_note, ownedWords(owned)), []);
  }

  const good = {
    outfits: plan.outfits.map((outfit) => {
      const owned = outfit.item_ids.map((id) => byId.get(id)) as StylePiece[];
      return {
        name: "office blue",
        reason: `the ${owned.map((piece) => piece.name.toLowerCase()).join(" and ")} keep it sharp for work.`,
        how_to_wear: `Roll the sleeves of the ${owned[0].name.toLowerCase()} once.`,
      };
    }),
  };
  const second = checkStylistCopy(plan.outfits, good, closet);
  assert.deepEqual(second.problems, []);
  const fromModel = mergeStylistCopy(plan.outfits, second.passed, closet, "Work", "Mild");
  assert.ok(fromModel.every((outfit) => outfit.source === "openai"));
  assert.ok(fromModel.every((outfit) => /^[A-Z]/.test(outfit.reason) && /^[A-Z]/.test(outfit.name)));
});

import assert from "node:assert/strict";
import test from "node:test";
import { parseOutfits } from "./outfits";

const look = {
  name: "Easy day",
  reason: "Blue stays easy to match. It fits the weekend.",
  styling_note: "Wear the denim skirt with the white tee.",
  missing_piece: {
    item_name: "White tee",
    why_it_matches: "It gives the denim skirt a simple top.",
    search_query: "white cotton t-shirt women",
  },
};

test("an invented piece is removed and the owned piece stays", () => {
  const parsed = parseOutfits(
    { outfits: [{ ...look, item_ids: ["skirt", "invented-shorts"] }] },
    new Set(["skirt"]),
    "skirt",
  );
  assert.ok(parsed);
  assert.deepEqual(parsed[0]?.item_ids, ["skirt"]);
});

test("a look made only of invented pieces is dropped", () => {
  const parsed = parseOutfits(
    {
      outfits: [
        {
          ...look,
          item_ids: ["invented-shorts"],
        },
      ],
    },
    new Set(["skirt"]),
    "skirt",
  );
  assert.equal(parsed, null);
});

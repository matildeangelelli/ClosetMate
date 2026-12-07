import assert from "node:assert/strict";
import test from "node:test";
import { parseOutfitRating } from "./rating";

test("keeps a score from 1 to 10 and the first two tips", () => {
  const rating = parseOutfitRating({
    score: 8.4,
    tips: [
      "Tuck the front of the shirt so the waist shows.",
      "Trade the bright sneakers for a shoe closer to the trouser color.",
      "Ignore this third tip.",
    ],
  });
  assert.deepEqual(rating, {
    score: 8,
    tips: [
      "Tuck the front of the shirt so the waist shows.",
      "Trade the bright sneakers for a shoe closer to the trouser color.",
    ],
  });
});

test("treats a missing outfit as empty", () => {
  assert.equal(parseOutfitRating({ score: 0, tips: [] }), "empty");
});

test("rejects a score outside 1 to 10 and a single tip", () => {
  assert.equal(parseOutfitRating({ score: 11, tips: ["Roll the sleeves once.", "Swap the belt."] }), null);
  assert.equal(
    parseOutfitRating({ score: "7", tips: ["Roll the sleeves once."] }),
    null,
  );
});

test("rejects an unkind comment about the person", () => {
  assert.equal(
    parseOutfitRating({
      score: 6,
      tips: ["The coat color works with the jeans.", "Your body looks better in a longer hem."],
    }),
    null,
  );
});

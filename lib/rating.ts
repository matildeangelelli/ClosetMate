export type OutfitRating = {
  score: number;
  tips: [string, string];
};

const UNKIND =
  /\b(weight|overweight|obese|ugly|your body|your face|your skin|your age)\b/i;

function asTip(value: unknown) {
  if (typeof value !== "string") return null;
  const tip = value.trim().replace(/\s+/g, " ");
  if (tip.length < 12 || tip.length > 160) return null;
  if (UNKIND.test(tip)) return null;
  return tip;
}

export function parseOutfitRating(value: unknown): OutfitRating | "empty" | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const rawScore = record.score;
  const score =
    typeof rawScore === "number"
      ? rawScore
      : typeof rawScore === "string" && rawScore.trim()
        ? Number(rawScore)
        : NaN;

  if (!Number.isFinite(score)) return null;
  const rounded = Math.round(score);
  if (rounded === 0) return "empty";
  if (rounded < 1 || rounded > 10) return null;

  if (!Array.isArray(record.tips)) return null;
  const tips = record.tips.map(asTip).filter((tip): tip is string => Boolean(tip));
  if (record.tips.length === 0) return "empty";
  if (tips.length < 2) return null;
  if (tips[0].toLowerCase() === tips[1].toLowerCase()) return null;

  return { score: rounded, tips: [tips[0], tips[1]] };
}

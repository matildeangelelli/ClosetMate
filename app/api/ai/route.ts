import { parseTags } from "@/lib/clothing";
import { parseOutfitRating } from "@/lib/rating";
import { checkStylistCopy, copyPrompt, mergeStylistCopy } from "@/lib/outfit-copy";
import {
  planOutfits,
  readCloset,
} from "@/lib/styling";
import type { ClothingTags } from "@/lib/types";
import { NextResponse } from "next/server";

export const maxDuration = 30;

const MAX_IMAGE_CHARS = 5_500_000;
const MODEL_TIMEOUT_MS = 25_000;

const MOCK_TAGS: ClothingTags[] = [
  {
    name: "Ivory silk blouse",
    category: "Tops",
    colors: ["ivory"],
    style: "minimal",
    season: "Spring",
    formality: "Smart casual",
  },
  {
    name: "Black tailored trouser",
    category: "Bottoms",
    colors: ["black"],
    style: "classic",
    season: "All season",
    formality: "Work",
  },
  {
    name: "Camel wool coat",
    category: "Outerwear",
    colors: ["camel"],
    style: "tailored",
    season: "Fall",
    formality: "Smart casual",
  },
  {
    name: "White leather sneaker",
    category: "Shoes",
    colors: ["white"],
    style: "casual",
    season: "All season",
    formality: "Weekend",
  },
];

const TAG_PROMPT = `Look at this clothing photo and catalog the main garment.
Reply with JSON only, no markdown, using exactly these keys:
{"name": string, "category": "Tops"|"Bottoms"|"Dresses"|"Outerwear"|"Shoes"|"Accessories", "colors": string[], "style": string, "season": string, "formality": string}
name is a short specific title such as "Ivory silk blouse".
colors is one to three simple color names.
style, season, and formality are short phrases.
Describe only what is visible.`;

const RATE_PROMPT = `You are a stylist rating the outfit in this photo.
Reply with JSON only, no markdown:
{"score": number, "tips": [string, string]}
score is an integer from 1 to 10 for how well the clothes work together.
tips are exactly two specific changes about the clothes: fit, proportion, color, shoes, layers, tuck, hem, or accessories.
Each tip is one sentence, names a garment you can see, and stays under 140 characters.
Do not mention the person's body, face, weight, age, skin, or attractiveness.
If the photo does not show a worn outfit, reply {"score": 0, "tips": []}.`;

type ChatPayload = {
  choices?: Array<{ message?: { content?: string | null } }>;
  error?: { message?: string; code?: string | null; type?: string | null };
};

function mockTags() {
  const tags = MOCK_TAGS[Math.floor(Math.random() * MOCK_TAGS.length)];
  return { ...tags, colors: [...tags.colors], mocked: true };
}

function mockRating() {
  return {
    mocked: true,
    score: 7,
    tips: [
      "Tuck the front of the top so the waistline shows.",
      "Swap the shoes for a cleaner pair closer to the top's color.",
    ],
  };
}

function photoFrom(body: object) {
  const image = "image" in body ? body.image : undefined;
  if (
    typeof image !== "string" ||
    !/^data:image\/(jpeg|png|webp);base64,/.test(image)
  ) {
    return {
      ok: false as const,
      status: 400,
      error: "Send a JPEG, PNG, or WebP photo.",
    };
  }
  if (image.length > MAX_IMAGE_CHARS) {
    return {
      ok: false as const,
      status: 413,
      error: "That photo is too large. Try another one.",
    };
  }
  return { ok: true as const, image };
}

async function askModel(
  apiKey: string,
  content: unknown,
  accept?: (json: unknown) => boolean,
) {
  let unusable = {
    ok: false as const,
    status: 502,
    error: "The description was not usable. Try again.",
  };

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(MODEL_TIMEOUT_MS),
      body: JSON.stringify({
        model: "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [{ role: "user", content }],
      }),
    });

    const payload = (await response.json().catch(() => ({}))) as ChatPayload;
    if (!response.ok) {
      const code = payload.error?.code || payload.error?.type;
      const message = redactSecret(
        `${code ? `[${code}] ` : ""}${payload.error?.message || "The request could not be completed."}`,
      );
      console.error("OpenAI request failed:", response.status, message);
      return {
        ok: false as const,
        status: response.status,
        error: message.slice(0, 220),
      };
    }

    const text = payload.choices?.[0]?.message?.content?.trim() ?? "";
    let json: unknown;
    try {
      json = JSON.parse(text) as unknown;
    } catch {
      unusable = {
        ok: false as const,
        status: 502,
        error: "The description was not usable. Try again.",
      };
      continue;
    }
    if (accept && !accept(json)) {
      unusable = {
        ok: false as const,
        status: 502,
        error: "The description was not usable. Try again.",
      };
      continue;
    }
    return { ok: true as const, json };
  }

  console.error("OpenAI request failed:", unusable.status, unusable.error);
  return unusable;
}

/** The error and its cause, such as "fetch failed (ENOTFOUND)" or a timeout. */
function errorText(error: unknown) {
  if (!(error instanceof Error)) return "OpenAI request failed";
  const cause = error.cause as { code?: string; message?: string } | undefined;
  const detail = cause?.code || cause?.message;
  return redactSecret(detail ? `${error.message} (${detail})` : error.message);
}

function logAiFailure(error: unknown) {
  console.error("OpenAI request failed:", errorText(error));
}

function redactSecret(text: string) {
  return text.replace(/sk-[A-Za-z0-9_-]+/g, "[redacted]");
}

function closetOnly<T extends { item_ids: string[] }>(
  outfits: T[],
  allowed: Set<string>,
  focusId: string,
) {
  return outfits
    .map((outfit) => ({
      ...outfit,
      item_ids: [...new Set(outfit.item_ids.filter((id) => allowed.has(id)))],
    }))
    .filter((outfit) => outfit.item_ids.includes(focusId));
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Send JSON." }, { status: 400 });
  }

  const action = "action" in body ? body.action : undefined;
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (action === "outfits") {
    const items = readCloset("items" in body ? body.items : []);
    const focusId =
      "focusId" in body && typeof body.focusId === "string" ? body.focusId : "";
    const occasion =
      "occasion" in body && typeof body.occasion === "string"
        ? body.occasion
        : "Weekend";
    const weather =
      "weather" in body && typeof body.weather === "string" ? body.weather : "Mild";
    const exclude =
      "exclude" in body && Array.isArray(body.exclude)
        ? body.exclude
            .filter((key): key is string => typeof key === "string")
            .slice(0, 40)
        : [];

    const plan = planOutfits({ closet: items, focusId, occasion, weather, exclude });
    if (!plan.ok) {
      return NextResponse.json({ error: plan.error }, { status: 422 });
    }
    if (plan.exhausted || plan.outfits.length === 0) {
      return NextResponse.json({ outfits: [], exhausted: true });
    }
    const allowed = new Set(items.map((item) => item.id));
    const fallback = (reason: string) => {
      console.warn(`[outfits] source=fallback reason="${redactSecret(reason)}"`);
      const outfits = closetOnly(
        mergeStylistCopy(plan.outfits, plan.outfits.map(() => null), items, occasion, weather),
        allowed,
        focusId,
      );
      return NextResponse.json({
        mocked: true,
        source: "fallback",
        fallback_reason: redactSecret(reason).slice(0, 220),
        outfits,
        exhausted: outfits.length === 0,
      });
    };

    if (!apiKey) {
      return fallback("OPENAI_API_KEY is not set");
    }

    try {
      const started = Date.now();
      const isObject = (json: unknown) => json !== null && typeof json === "object";
      const first = await askModel(
        apiKey,
        copyPrompt(plan.outfits, items, occasion, weather),
        isObject,
      );
      if (!first.ok) {
        return fallback(`OpenAI ${first.status}: ${first.error}`);
      }
      let checked = checkStylistCopy(plan.outfits, first.json, items);
      if (checked.problems.length > 0) {
        console.warn("[outfits] OpenAI text named pieces outside the outfit:", checked.problems);
        // Ask once more, if there is time left before the function limit.
        if (Date.now() - started < 12_000) {
          const second = await askModel(
            apiKey,
            copyPrompt(plan.outfits, items, occasion, weather, checked.problems),
            isObject,
          );
          if (second.ok) {
            const retry = checkStylistCopy(plan.outfits, second.json, items);
            checked = {
              passed: checked.passed.map((copy, index) => copy ?? retry.passed[index]),
              problems: retry.problems,
            };
          }
        }
      }
      const merged = mergeStylistCopy(plan.outfits, checked.passed, items, occasion, weather);
      const outfits = closetOnly(merged, allowed, focusId);
      const fromModel = merged.filter((outfit) => outfit.source === "openai").length;
      console.info(
        `[outfits] source=openai text_from_openai=${fromModel}/${merged.length}` +
          (fromModel < merged.length ? " (the rest use the safe template)" : ""),
      );
      return NextResponse.json({ source: "openai", outfits, exhausted: outfits.length === 0 });
    } catch (error) {
      logAiFailure(error);
      return fallback(errorText(error));
    }
  }

  if (action === "rate") {
    const photo = photoFrom(body);
    if (!photo.ok) {
      return NextResponse.json({ error: photo.error }, { status: photo.status });
    }
    if (!apiKey) {
      console.error("OpenAI request failed: OPENAI_API_KEY is not set");
      return NextResponse.json(mockRating());
    }
    try {
      const result = await askModel(
        apiKey,
        [
          { type: "text", text: RATE_PROMPT },
          { type: "image_url", image_url: { url: photo.image } },
        ],
        (json) => parseOutfitRating(json) !== null,
      );
      if (!result.ok) {
        return NextResponse.json({ error: result.error }, { status: result.status });
      }
      const rating = parseOutfitRating(result.json);
      if (rating === "empty") {
        return NextResponse.json(
          {
            error:
              "That photo doesn't show a full outfit. Try a mirror shot from head to toe.",
          },
          { status: 422 },
        );
      }
      if (!rating) {
        return NextResponse.json(
          { error: "The rating was not usable. Try the photo again." },
          { status: 502 },
        );
      }
      return NextResponse.json(rating);
    } catch (error) {
      logAiFailure(error);
      return NextResponse.json(
        { error: "Couldn't reach OpenAI. Check your connection and try again." },
        { status: 502 },
      );
    }
  }

  if (action !== "tag") {
    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  }

  const photo = photoFrom(body);
  if (!photo.ok) {
    return NextResponse.json({ error: photo.error }, { status: photo.status });
  }
  const image = photo.image;

  if (!apiKey) {
    console.error("OpenAI request failed: OPENAI_API_KEY is not set");
    return NextResponse.json(mockTags());
  }

  try {
    const result = await askModel(
      apiKey,
      [
        { type: "text", text: TAG_PROMPT },
        { type: "image_url", image_url: { url: image } },
      ],
      (json) => parseTags(json) !== null,
    );
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    const tags = parseTags(result.json);
    if (!tags) {
      return NextResponse.json(
        { error: "The description was not usable. Try the photo again." },
        { status: 502 },
      );
    }
    return NextResponse.json(tags);
  } catch (error) {
    logAiFailure(error);
    return NextResponse.json(
      { error: "Couldn't reach OpenAI. Check your connection and try again." },
      { status: 502 },
    );
  }
}

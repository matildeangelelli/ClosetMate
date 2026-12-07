import { connection } from "next/server";

export const maxDuration = 30;

// Temporary check for the Vercel deploy. Reports whether the key exists
// and whether a one-token call to OpenAI succeeds. Never returns the key.
export async function GET() {
  await connection();

  const keyPresent = Boolean(process.env.OPENAI_API_KEY?.trim());
  if (!keyPresent) {
    const error = "OPENAI_API_KEY is not set";
    console.error("OpenAI request failed:", error);
    return Response.json(
      { keyPresent: false, openai: { ok: false, error } },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY?.trim()}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(20_000),
      body: JSON.stringify({
        model: "gpt-4o-mini",
        max_tokens: 1,
        messages: [{ role: "user", content: "Reply with ok" }],
      }),
    });
    const payload = (await response.json().catch(() => ({}))) as {
      error?: { message?: string };
    };
    if (!response.ok) {
      const error = redactSecret(
        payload.error?.message || `OpenAI returned ${response.status}`,
      );
      console.error("OpenAI request failed:", response.status, error);
      return Response.json(
        { keyPresent: true, openai: { ok: false, error } },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    return Response.json(
      { keyPresent: true, openai: { ok: true } },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const message = redactSecret(
      error instanceof Error ? error.message : "OpenAI request failed",
    );
    console.error("OpenAI request failed:", message);
    return Response.json(
      { keyPresent: true, openai: { ok: false, error: message } },
      { headers: { "Cache-Control": "no-store" } },
    );
  }
}

function redactSecret(text: string) {
  return text.replace(/sk-[A-Za-z0-9_-]+/g, "[redacted]");
}

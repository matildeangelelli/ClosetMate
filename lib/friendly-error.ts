export function friendlyAiError(error: unknown, fallback: string) {
  const raw = error instanceof Error ? error.message.trim() : "";
  if (!raw) return fallback;
  if (/failed to fetch|network|connection|couldn't reach|could not reach/i.test(raw)) {
    return "ClosetMate couldn't reach the stylist. Check your connection and try again.";
  }
  if (/api key|unauthorized|incorrect api key/i.test(raw)) {
    return "The stylist isn't available right now. Try again in a moment.";
  }
  if (raw.length > 160) return fallback;
  return raw;
}

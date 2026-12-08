"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { AiWorking } from "@/components/ai-working";
import { PageHeading } from "@/components/page-heading";
import { RetryNotice } from "@/components/retry-notice";
import { Reveal } from "@/components/reveal";
import { compressImage } from "@/lib/compress-image";
import { friendlyAiError } from "@/lib/friendly-error";
import { parseOutfitRating, type OutfitRating } from "@/lib/rating";

type Phase = "pick" | "reading" | "result";

function scoreLabel(score: number) {
  if (score >= 9) return "Polished";
  if (score >= 7) return "Works well";
  if (score >= 5) return "Almost there";
  return "Needs a change";
}

export function RateOutfit() {
  const cameraRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLInputElement>(null);
  const lastFile = useRef<File | null>(null);
  const [phase, setPhase] = useState<Phase>("pick");
  const [image, setImage] = useState<string | null>(null);
  const [rating, setRating] = useState<OutfitRating | null>(null);
  const [mocked, setMocked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [canRetry, setCanRetry] = useState(false);

  function reset() {
    setPhase("pick");
    setImage(null);
    setRating(null);
    setMocked(false);
    setError(null);
    setCanRetry(false);
    lastFile.current = null;
  }

  async function handleFile(file: File) {
    lastFile.current = file;
    setError(null);
    setCanRetry(false);
    setRating(null);
    setPhase("reading");
    try {
      const dataUrl = await compressImage(file);
      setImage(dataUrl);
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "rate", image: dataUrl }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          payload &&
          typeof payload === "object" &&
          "error" in payload &&
          typeof payload.error === "string"
            ? payload.error
            : "Couldn't rate that photo.";
        throw new Error(
          friendlyAiError(new Error(message), "Couldn't rate that photo. Try again."),
        );
      }
      const parsed = parseOutfitRating(payload);
      if (parsed === "empty" || !parsed) {
        throw new Error(
          "That photo doesn't show a full outfit. Try a mirror shot from head to toe.",
        );
      }
      setRating(parsed);
      setMocked(
        Boolean(
          payload &&
            typeof payload === "object" &&
            "mocked" in payload &&
            (payload as { mocked?: boolean }).mocked,
        ),
      );
      setPhase("result");
    } catch (fileError) {
      setPhase("pick");
      setCanRetry(Boolean(lastFile.current));
      setError(friendlyAiError(fileError, "Couldn't rate that photo. Try again."));
    }
  }

  return (
    <main>
      <PageHeading
        title="Rate my outfit"
        detail="A mirror photo. A score from 1 to 10, and two ways to sharpen the look."
      />

      <div className="relative mt-8 overflow-hidden rounded-[28px] bg-sand">
        {image ? (
          // Mirror photos stay on this phone. They are not saved.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt="Outfit to rate"
            className="mx-auto h-64 w-full object-contain p-4 min-[380px]:h-80 min-[380px]:p-6"
          />
        ) : (
          <p className="body-copy px-6 py-16 text-center text-muted">
            Stand back so the whole outfit is in frame. A mirror, a doorway, or a friend holding the phone all work.
          </p>
        )}
        {phase === "reading" ? (
          <motion.div
            aria-hidden="true"
            className="absolute inset-y-0 w-1/2 bg-card/60"
            animate={{ x: ["-120%", "220%"] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          />
        ) : null}
      </div>

      {phase === "reading" ? <AiWorking compact label="Looking at the outfit…" /> : null}

      {phase === "result" && rating ? (
        <Reveal index={1} className="mt-6">
          <p className="kicker">{scoreLabel(rating.score)}</p>
          <p className="display-title mt-3" aria-label={`Score ${rating.score} out of 10`}>
            {rating.score}
            <span className="ml-2 font-sans text-[15px] not-italic tracking-normal text-muted">/10</span>
          </p>
          <ol className="mt-8 space-y-3">
            {rating.tips.map((tip, index) => (
              <li
                key={tip}
                className={`rounded-[20px] px-5 py-4 ${index === 0 ? "bg-blush" : "bg-sky"}`}
              >
                <p className="kicker">Tip {index + 1}</p>
                <p className="body-copy mt-2">{tip}</p>
              </li>
            ))}
          </ol>
          {mocked ? (
            <RetryNotice
              message="Sample score, because the stylist isn't connected."
              onRetry={() => {
                const file = lastFile.current;
                if (file) void handleFile(file);
              }}
            />
          ) : null}
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={reset}
            className="btn-primary mt-8 w-full"
          >
            Rate another photo
          </motion.button>
        </Reveal>
      ) : null}

      {error ? (
        canRetry ? (
          <RetryNotice
            message={error}
            onRetry={() => {
              const file = lastFile.current;
              if (file) void handleFile(file);
            }}
          />
        ) : (
          <p role="alert" className="mt-4 text-sm leading-5 text-warn">{error}</p>
        )
      ) : null}

      {phase === "pick" ? (
        <div className="mt-8 grid grid-cols-2 gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => cameraRef.current?.click()}
            className="btn-primary w-full"
          >
            Take photo
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => libraryRef.current?.click()}
            className="btn-secondary w-full"
          >
            Choose photo
          </motion.button>
        </div>
      ) : null}

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        aria-label="Take a mirror photo"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void handleFile(file);
        }}
      />
      <input
        ref={libraryRef}
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label="Choose a mirror photo"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void handleFile(file);
        }}
      />
    </main>
  );
}

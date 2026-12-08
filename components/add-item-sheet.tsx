"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCw, X } from "lucide-react";
import { AiWorking } from "@/components/ai-working";
import { RetryNotice } from "@/components/retry-notice";
import { compressImage, rotateDataUrl } from "@/lib/compress-image";
import { parseTags } from "@/lib/clothing";
import { getClosetSnapshot, saveCloset } from "@/lib/closet-storage";
import { friendlyAiError } from "@/lib/friendly-error";
import { CATEGORIES, type ClothingTags } from "@/lib/types";

type AddItemSheetProps = {
  open: boolean;
  onClose: () => void;
};

type Phase = "pick" | "reading" | "review";

export function AddItemSheet({ open, onClose }: AddItemSheetProps) {
  const router = useRouter();
  const cameraRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<Phase>("pick");
  const [image, setImage] = useState<string | null>(null);
  const [tags, setTags] = useState<ClothingTags | null>(null);
  const [colorsText, setColorsText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [mocked, setMocked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [canRetry, setCanRetry] = useState(false);
  const [rotating, setRotating] = useState(false);
  const lastFile = useRef<File | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  function reset() {
    setPhase("pick");
    setImage(null);
    setTags(null);
    setColorsText("");
    setError(null);
    setMocked(false);
    setSaving(false);
    setCanRetry(false);
    lastFile.current = null;
  }

  function close() {
    reset();
    onClose();
  }

  async function handleFile(file: File) {
    lastFile.current = file;
    setError(null);
    setCanRetry(false);
    setPhase("reading");
    try {
      const dataUrl = await compressImage(file);
      setImage(dataUrl);
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "tag", image: dataUrl }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          payload &&
          typeof payload === "object" &&
          "error" in payload &&
          typeof payload.error === "string"
            ? payload.error
            : "Couldn't read that photo.";
        throw new Error(
          friendlyAiError(new Error(message), "Couldn't read that photo. Try again."),
        );
      }
      const parsed = parseTags(payload);
      if (!parsed) {
        throw new Error("That photo was hard to read. Try again with the garment filling the frame.");
      }
      setTags(parsed);
      setColorsText(parsed.colors.join(", "));
      setMocked(
        Boolean(
          payload &&
            typeof payload === "object" &&
            "mocked" in payload &&
            (payload as { mocked?: boolean }).mocked,
        ),
      );
      setPhase("review");
    } catch (fileError) {
      setPhase("pick");
      setCanRetry(Boolean(lastFile.current));
      setError(friendlyAiError(fileError, "Couldn't read that photo. Try again."));
    }
  }

  async function rotate() {
    if (!image || rotating) return;
    setRotating(true);
    try {
      setImage(await rotateDataUrl(image));
    } catch (rotateError) {
      setCanRetry(false);
      setError(friendlyAiError(rotateError, "Couldn't turn that photo. Try again."));
    } finally {
      setRotating(false);
    }
  }

  function updateTag<Key extends keyof ClothingTags>(key: Key, value: ClothingTags[Key]) {
    setTags((current) => (current ? { ...current, [key]: value } : current));
  }

  function handleSave() {
    if (!image || !tags || saving) return;
    const colors = colorsText
      .split(",")
      .map((color) => color.trim())
      .filter(Boolean)
      .slice(0, 3);
    if (!tags.name.trim()) {
      setCanRetry(false);
      setError("Give the piece a name.");
      return;
    }
    if (colors.length === 0) {
      setCanRetry(false);
      setError("Add at least one color.");
      return;
    }
    if (!tags.style.trim() || !tags.season.trim() || !tags.formality.trim()) {
      setCanRetry(false);
      setError("Fill in style, season, and formality.");
      return;
    }
    if (!CATEGORIES.includes(tags.category)) {
      setCanRetry(false);
      setError("Choose a category.");
      return;
    }
    setSaving(true);
    try {
      saveCloset([
        {
          ...tags,
          name: tags.name.trim(),
          colors,
          id: crypto.randomUUID(),
          imageDataUrl: image,
          createdAt: new Date().toISOString(),
        },
        ...getClosetSnapshot(),
      ]);
      reset();
      onClose();
      router.push("/");
    } catch (saveError) {
      setSaving(false);
      setCanRetry(false);
      setError(
        friendlyAiError(saveError, "Couldn't save that piece. Try again."),
      );
    }
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed z-50"
          style={{
            top: 0,
            bottom: 0,
            left: "max(0px, calc(50% - 215px))",
            right: "max(0px, calc(50% - 215px))",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <button
            type="button"
            aria-label="Close add item"
            className="absolute inset-0 bg-ink/40"
            onClick={close}
          />
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-item-title"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="phone-scroll absolute inset-x-0 bottom-0 max-h-[92%] overflow-y-auto rounded-t-3xl bg-card px-5 pb-[max(2rem,env(safe-area-inset-bottom,0px))] pt-3 shadow-float"
          >
            <div className="mx-auto mb-5 h-1.5 w-10 rounded-full bg-chip" />
            <div className="flex items-center justify-between">
              <h2
                id="add-item-title"
                className="font-display text-[34px] font-semibold leading-none tracking-[-0.02em]"
              >
                Add item
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={close}
                className="flex h-11 w-11 items-center justify-center rounded-full text-ink"
              >
                <X size={22} strokeWidth={1.5} />
              </button>
            </div>

            <div className={`relative mt-8 overflow-hidden bg-sand ${image ? "product-shot" : "rounded-[28px]"}`}>
              {image ? (
                // User photos are local data URLs, or demo photos from Unsplash.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt="Clothing to add" />
              ) : (
                <p className="body-copy px-6 py-14 text-center text-muted">
                  One garment, in daylight. A hanger, the floor, or a chair all work.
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

            {image && phase !== "reading" ? (
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => void rotate()}
                  disabled={rotating}
                  className="chip-hit disabled:opacity-60"
                >
                  <span className="chip gap-1.5 border border-ink bg-transparent text-ink">
                    <RotateCw size={16} strokeWidth={1.5} aria-hidden="true" />
                    Rotate
                  </span>
                </button>
              </div>
            ) : null}

            {phase === "reading" ? <AiWorking compact label="Reading the photo…" /> : null}

            {phase === "review" && tags ? (
              <div className="mt-5">
                <div className="flex flex-wrap gap-2">
                  <TagInput
                    label="Name"
                    value={tags.name}
                    onChange={(name) => updateTag("name", name)}
                    wide
                  />
                  <label className="inline-flex min-h-11 items-center gap-2 rounded-full bg-chip px-3">
                    <span className="kicker">
                      Category
                    </span>
                    <select
                      value={tags.category}
                      onChange={(event) =>
                        updateTag("category", event.target.value as ClothingTags["category"])
                      }
                      className="bg-transparent text-[15px] font-medium text-ink outline-none"
                    >
                      {CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </label>
                  <TagInput
                    label="Colors"
                    value={colorsText}
                    onChange={setColorsText}
                    wide
                  />
                  <TagInput
                    label="Style"
                    value={tags.style}
                    onChange={(style) => updateTag("style", style)}
                  />
                  <TagInput
                    label="Season"
                    value={tags.season}
                    onChange={(season) => updateTag("season", season)}
                  />
                  <TagInput
                    label="Formality"
                    value={tags.formality}
                    onChange={(formality) => updateTag("formality", formality)}
                  />
                </div>
                {mocked ? (
                  <RetryNotice
                    message="Sample tags, because the stylist isn't connected. Edit them, or try the photo again."
                    onRetry={() => {
                      const file = lastFile.current;
                      if (file) void handleFile(file);
                    }}
                  />
                ) : null}
              </div>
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
                <p role="alert" className="mt-4 text-sm leading-5 text-warn">
                  {error}
                </p>
              )
            ) : null}

            {phase === "review" ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                disabled={saving}
                onClick={handleSave}
                className="btn-primary mt-8 w-full disabled:opacity-60"
              >
                Save to closet
              </motion.button>
            ) : phase === "pick" ? (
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
              aria-label="Take a photo of a clothing item"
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
              aria-label="Choose a clothing photo"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) void handleFile(file);
              }}
            />
          </motion.section>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function TagInput({
  label,
  value,
  onChange,
  wide = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  wide?: boolean;
}) {
  return (
    <label
      className={`inline-flex min-h-11 items-center gap-2 rounded-full bg-chip px-3 ${
        wide ? "min-w-[12rem] flex-1" : ""
      }`}
    >
      <span className="kicker">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 bg-transparent text-[15px] font-medium text-ink outline-none"
      />
    </label>
  );
}

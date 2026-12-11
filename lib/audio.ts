"use client";

// Audio helper. In production, every word has a recorded human `voice` file
// (see blueprint Part A4). Phase-0 assets don't exist yet, so we gracefully
// fall back to the browser's speech synthesis ONLY as a dev placeholder.
const ASSET_BASE = process.env.NEXT_PUBLIC_ASSET_BASE || "/assets/";

/** Play a raw sound-effect file (animal sound, chime). Silent if missing. */
export function playSound(src?: string): void {
  if (!src) return;
  try {
    const audio = new Audio(ASSET_BASE + src);
    audio.play().catch(() => {});
  } catch {
    /* ignore */
  }
}

/** Speak a word: prefer the recorded voice file, else TTS fallback (dev only). */
export function speakWord(voiceSrc: string | undefined, text: string, lang: string): void {
  if (voiceSrc) {
    try {
      const audio = new Audio(ASSET_BASE + voiceSrc);
      audio.play().catch(() => speak(text, lang));
      return;
    } catch {
      /* fall through to TTS */
    }
  }
  speak(text, lang);
}

function speak(text: string, lang: string): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || !text) return;
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === "id" ? "id-ID" : "en-US";
    u.rate = 0.85; // slow and warm for toddlers
    u.pitch = 1.1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch {
    /* ignore */
  }
}

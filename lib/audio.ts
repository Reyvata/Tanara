"use client";

// Audio helper.
// IMPORTANT (mobile): speech must be started synchronously inside the tap
// handler, or iOS/Safari blocks it. We have no recorded voice files yet, so we
// speak via the browser's text-to-speech directly. When real human voice files
// exist, flip HAS_RECORDED_AUDIO to true and they'll be used instead.
const ASSET_BASE = process.env.NEXT_PUBLIC_ASSET_BASE || "/assets/";
const HAS_RECORDED_AUDIO = false;

export type SpeakCallbacks = { onStart?: () => void; onEnd?: () => void };

/** Play a raw sound-effect file (animal sound, chime). No-op until assets exist. */
export function playSound(src?: string): void {
  if (!HAS_RECORDED_AUDIO || !src) return;
  try {
    const audio = new Audio(ASSET_BASE + src);
    audio.play().catch(() => {});
  } catch {
    /* ignore */
  }
}

/** Speak a word. Prefers the recorded voice file (when enabled), else TTS. */
export function speakWord(
  voiceSrc: string | undefined,
  text: string,
  lang: string,
  cb: SpeakCallbacks = {}
): void {
  if (HAS_RECORDED_AUDIO && voiceSrc) {
    try {
      const audio = new Audio(ASSET_BASE + voiceSrc);
      audio.onplay = () => cb.onStart?.();
      audio.onended = () => cb.onEnd?.();
      audio.onerror = () => speak(text, lang, cb);
      audio.play().catch(() => speak(text, lang, cb));
      return;
    } catch {
      /* fall through to TTS */
    }
  }
  speak(text, lang, cb);
}

function speak(text: string, lang: string, cb: SpeakCallbacks): void {
  // Start the visual immediately so the character reacts on tap even if speech
  // is unavailable or delayed.
  cb.onStart?.();

  const endSafety = () => window.setTimeout(() => cb.onEnd?.(), Math.max(900, text.length * 130));

  if (typeof window === "undefined" || !("speechSynthesis" in window) || !text) {
    endSafety();
    return;
  }
  try {
    const synth = window.speechSynthesis;
    synth.cancel(); // stop anything still playing
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === "id" ? "id-ID" : "en-US";
    u.rate = 0.85; // slow and warm for toddlers
    u.pitch = 1.15;
    u.onend = () => cb.onEnd?.();
    u.onerror = () => cb.onEnd?.();
    synth.speak(u);
    // Safety: ensure the talking animation always stops, even if onend misfires.
    endSafety();
  } catch {
    endSafety();
  }
}

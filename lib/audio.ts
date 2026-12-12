"use client";

// Audio helper.
// IMPORTANT (mobile): speech must be started synchronously inside the tap
// handler, or iOS/Safari blocks it. We have no recorded voice files yet, so we
// speak via the browser's text-to-speech directly. When real human voice files
// exist, flip HAS_RECORDED_AUDIO to true and they'll be used instead.
const ASSET_BASE = process.env.NEXT_PUBLIC_ASSET_BASE || "/assets/";
const HAS_RECORDED_AUDIO = false;

export type SpeakCallbacks = { onStart?: () => void; onEnd?: () => void };

// iOS Safari and Android Chrome need opposite handling around speak():
//  - iOS: calling cancel() right before speak() swallows the new utterance.
//  - Android: a previous utterance can get stuck, and you MUST cancel() first
//    or the next speak() stays silent.
function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const iOSDevice = /iP(hone|od|ad)/.test(ua);
  // iPadOS 13+ reports as Mac; detect by touch support.
  const iPadOS = /Macintosh/.test(ua) && typeof document !== "undefined" && "ontouchend" in document;
  return iOSDevice || iPadOS;
}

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

// Pick a concrete voice for the language, falling back so iOS never goes
// silent just because the exact locale voice is missing.
function pickVoice(lang: string): SpeechSynthesisVoice | null {
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    const want = lang === "id" ? "id" : "en";
    return (
      voices.find((v) => v.lang?.toLowerCase().startsWith(want)) ||
      voices.find((v) => v.lang?.toLowerCase().startsWith("en")) ||
      voices.find((v) => v.default) ||
      voices[0] ||
      null
    );
  } catch {
    return null;
  }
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
    // iOS Safari can leave the engine stuck in a paused state; nudge it awake.
    if (synth.paused) synth.resume();
    // Android/desktop: clear any stuck utterance so this one actually plays.
    // iOS: skip cancel() — it would swallow this utterance in the same gesture.
    if (!isIOS()) synth.cancel();

    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(lang);
    if (v) u.voice = v;
    u.lang = v?.lang || (lang === "id" ? "id-ID" : "en-US");
    u.rate = 0.9; // slow and warm for toddlers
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

// Warm up the speech engine: browsers load voices asynchronously, and the
// first getVoices() can be empty. Trigger loading as early as possible.
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  try {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  } catch {
    /* ignore */
  }
}

"use client";

// Derive a readable text color from an item's artwork, so the word shown when
// a child taps (e.g. "Lion") is tinted with that animal's own color.

const ASSET_BASE = process.env.NEXT_PUBLIC_ASSET_BASE || "/assets/";
const cache = new Map<string, string>();

/** Default label color (brand blue) used while the image color is loading. */
export const DEFAULT_TEXT_COLOR = "#1D71B8";

/**
 * Average the opaque pixels of an image into one color, then darken it enough
 * to stay legible on the white name pill. Same-origin assets, so the canvas is
 * never tainted. Result is cached per URL.
 */
export function getImageColor(imagePath: string): Promise<string> {
  const url = ASSET_BASE + imagePath;
  const cached = cache.get(url);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve) => {
    if (typeof document === "undefined") return resolve(DEFAULT_TEXT_COLOR);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const size = 24;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return resolve(DEFAULT_TEXT_COLOR);
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        let r = 0, g = 0, b = 0, weight = 0;
        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 40) continue; // skip transparent background
          // Skip near-white/near-black so the tint reflects the real hue.
          const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
          if (lum > 245 || lum < 12) continue;
          r += data[i] * a;
          g += data[i + 1] * a;
          b += data[i + 2] * a;
          weight += a;
        }
        if (!weight) return resolve(DEFAULT_TEXT_COLOR);
        const color = readable(r / weight, g / weight, b / weight);
        cache.set(url, color);
        resolve(color);
      } catch {
        resolve(DEFAULT_TEXT_COLOR);
      }
    };
    img.onerror = () => resolve(DEFAULT_TEXT_COLOR);
    img.src = url;
  });
}

/** Darken a hex color (for the colors domain, which already carries a color). */
export function readableHex(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  if (Number.isNaN(n)) return DEFAULT_TEXT_COLOR;
  return readable((n >> 16) & 255, (n >> 8) & 255, n & 255);
}

// Pull the color toward a richer, darker version so white-pill text stays crisp.
function readable(r: number, g: number, b: number): string {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  // If it's too light (pale yellow dino, etc.), scale it down until readable.
  const maxLum = 150;
  if (lum > maxLum) {
    const k = maxLum / lum;
    r *= k;
    g *= k;
    b *= k;
  }
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
}

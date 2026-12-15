"use client";

import { useState } from "react";
import type { Item } from "@/packages/schema/lesson";
import { emojiFor } from "@/lib/placeholder";
import { t } from "@/lib/i18n";

const ASSET_BASE = process.env.NEXT_PUBLIC_ASSET_BASE || "/assets/";

// Renders a single lesson item, in priority order:
//  - colors domain      -> glossy gradient blob (crisper than any image)
//  - artwork (item.image) -> the real sticker; if it 404s, fall back to emoji
//  - emoji (item.emoji)  -> friendly interim visual, no network needed
//  - otherwise           -> emoji guessed from the id/label
export function ItemVisual({
  item,
  lang,
  size = "lg",
  talking = false,
}: {
  item: Item;
  lang: string;
  size?: "lg" | "md";
  talking?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const label = t(item.label, lang);
  const motion = talking ? "animate-talk origin-bottom" : "";

  if (item.color) {
    return (
      <div
        className={`blob h-full w-full rounded-full shadow-inner ${motion}`}
        style={{
          background: `radial-gradient(circle at 35% 30%, ${lighten(item.color)} 0%, ${item.color} 70%)`,
        }}
        aria-label={label}
      />
    );
  }

  if (item.image && !imgFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={ASSET_BASE + item.image}
        alt={label}
        draggable={false}
        onError={() => setImgFailed(true)}
        className={`h-full w-full select-none object-contain ${motion}`}
      />
    );
  }

  const dim = size === "lg" ? "text-6xl sm:text-7xl" : "text-5xl";
  return (
    <div
      className={`flex h-full w-full items-center justify-center ${dim} ${motion}`}
      aria-label={label}
    >
      <span>{item.emoji ?? emojiFor(item.id, label)}</span>
    </div>
  );
}

function lighten(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) + 70);
  const g = Math.min(255, ((n >> 8) & 255) + 70);
  const b = Math.min(255, (n & 255) + 70);
  return `rgb(${r},${g},${b})`;
}

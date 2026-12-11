"use client";

import type { Item } from "@/packages/schema/lesson";
import { emojiFor } from "@/lib/placeholder";
import { t } from "@/lib/i18n";

// Renders a single lesson item. Phase-0: a color blob (colors domain) or a big
// emoji/letter (everything else). Swap to <img src={ASSET_BASE + item.image} />
// once real art exists.
export function ItemVisual({
  item,
  lang,
  size = "lg",
}: {
  item: Item;
  lang: string;
  size?: "lg" | "md";
}) {
  const dim = size === "lg" ? "text-7xl sm:text-8xl" : "text-5xl";
  if (item.color) {
    return (
      <div
        className="h-full w-full rounded-full shadow-inner"
        style={{ backgroundColor: item.color }}
        aria-label={t(item.label, lang)}
      />
    );
  }
  return (
    <div className={`flex h-full w-full items-center justify-center ${dim}`} aria-label={t(item.label, lang)}>
      <span>{emojiFor(item.id, t(item.label, lang))}</span>
    </div>
  );
}

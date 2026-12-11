// Phase-0 visual placeholders. Real commissioned art replaces these: once the
// image assets exist, ItemVisual switches from emoji/color to <img>.
export const ITEM_EMOJI: Record<string, string> = {
  cow: "🐄",
  sheep: "🐑",
  duck: "🦆",
  cat: "🐱",
  dog: "🐶",
  horse: "🐴",
};

export function emojiFor(itemId: string, fallbackLabel: string): string {
  return ITEM_EMOJI[itemId] ?? fallbackLabel.charAt(0).toUpperCase();
}

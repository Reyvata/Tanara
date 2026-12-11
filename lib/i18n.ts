export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "id", label: "Bahasa Indonesia" },
] as const;

export type LangCode = (typeof LANGUAGES)[number]["code"];
export const DEFAULT_LANG: LangCode = "en";

/** Pick a localized string, falling back to English. */
export function t(dict: Record<string, string> | undefined, lang: string): string {
  if (!dict) return "";
  return dict[lang] ?? dict.en ?? Object.values(dict)[0] ?? "";
}

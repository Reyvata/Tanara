/**
 * Tanara lesson schema — Zod mirror of content/schema/lesson.schema.json.
 *
 * This is the single contract between the content team (who edit lesson JSON)
 * and the app (which renders it). Validate every lesson file against this at
 * build time so a bad lesson can never reach a child.
 *
 *   import { LessonSchema } from "@tanara/schema";
 *   const lesson = LessonSchema.parse(json); // throws on invalid content
 */
import { z } from "zod";

const langKey = /^[a-z]{2}(-[A-Z]{2})?$/;
const kebab = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const audioExt = /\.(mp3|ogg|m4a)$/;
const imageExt = /\.(webp|png|svg)$/;
const hex = /^#([0-9a-fA-F]{6})$/;

/** Localized string. `en` is the required fallback; any language code may be added. */
export const I18nText = z
  .record(z.string(), z.string().min(1))
  .refine((o) => typeof o.en === "string", { message: "i18n text must include `en`" })
  .refine((o) => Object.keys(o).every((k) => langKey.test(k)), {
    message: "i18n keys must be language codes like `en`, `id`, `jv`",
  });

/** Localized audio-file path. */
export const I18nAudio = z
  .record(z.string(), z.string().regex(audioExt))
  .refine((o) => typeof o.en === "string", { message: "i18n audio must include `en`" })
  .refine((o) => Object.keys(o).every((k) => langKey.test(k)), {
    message: "i18n keys must be language codes",
  });

export const Item = z
  .object({
    id: z.string().regex(kebab),
    // A visual is required, but it can be artwork, an emoji, or a color blob.
    image: z.string().regex(imageExt).optional(),
    emoji: z.string().min(1).max(8).optional(),
    sound: z.string().regex(audioExt).optional(),
    label: I18nText,
    voice: I18nAudio.optional(),
    color: z.string().regex(hex).optional(),
    binId: z.string().optional(),
  })
  .refine((i) => !!(i.image || i.emoji || i.color), {
    message: "item needs one of image, emoji, or color",
  });

export const Bin = z.object({
  id: z.string().regex(kebab),
  label: I18nText,
  color: z.string().regex(hex).optional(),
});

export const Domain = z.enum([
  "animals",
  "body",
  "fruits",
  "home",
  "sports",
  "colors",
  "shapes",
  "numbers",
  "alphabet",
  "words",
]);
export const Engine = z.enum(["explore", "match", "sort", "count", "trace", "story"]);

export const EngineConfig = z.object({
  correctItemIds: z.array(z.string()).optional(),
  bins: z.array(Bin).optional(),
  countUpTo: z.number().int().min(1).max(10).optional(),
});

export const LessonSchema = z
  .object({
    id: z.string().regex(kebab),
    domain: Domain,
    engine: Engine,
    minAgeMonths: z.number().int().min(12).max(36),
    order: z.number().int().min(0).default(0),
    status: z.enum(["draft", "published"]),
    title: I18nText,
    prompt: I18nText.optional(),
    promptAudio: I18nAudio.optional(),
    items: z.array(Item).min(1).max(8),
    engineConfig: EngineConfig.optional(),
  })
  // match/sort/count must speak an instruction to the child
  .refine((l) => !["match", "sort", "count"].includes(l.engine) || !!l.prompt, {
    message: "match/sort/count lessons require a `prompt`",
    path: ["prompt"],
  })
  // match needs at least one correct answer
  .refine((l) => l.engine !== "match" || !!l.engineConfig?.correctItemIds?.length, {
    message: "match lessons require engineConfig.correctItemIds",
    path: ["engineConfig", "correctItemIds"],
  })
  // sort needs bins, and every item must point to a real bin
  .refine((l) => l.engine !== "sort" || !!l.engineConfig?.bins?.length, {
    message: "sort lessons require engineConfig.bins",
    path: ["engineConfig", "bins"],
  })
  .refine(
    (l) => {
      if (l.engine !== "sort") return true;
      const binIds = new Set((l.engineConfig?.bins ?? []).map((b) => b.id));
      return l.items.every((i) => i.binId && binIds.has(i.binId));
    },
    { message: "every sort item needs a `binId` matching a bin", path: ["items"] }
  )
  // referential integrity: correctItemIds must point to real items
  .refine(
    (l) => {
      const ids = new Set(l.items.map((i) => i.id));
      return (l.engineConfig?.correctItemIds ?? []).every((id) => ids.has(id));
    },
    { message: "correctItemIds must reference existing item ids", path: ["engineConfig", "correctItemIds"] }
  );

export type Lesson = z.infer<typeof LessonSchema>;
export type Item = z.infer<typeof Item>;
export type Bin = z.infer<typeof Bin>;
export type EngineConfig = z.infer<typeof EngineConfig>;

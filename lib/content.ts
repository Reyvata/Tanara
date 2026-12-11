// SERVER ONLY. Loads + validates lesson content from the /content folder.
// Never import this from a client component.
import fs from "node:fs";
import path from "node:path";
import { LessonSchema, type Lesson } from "@/packages/schema/lesson";

const CONTENT_DIR = path.join(process.cwd(), "content", "lessons");

export type DomainMeta = {
  id: string;
  order: number;
  icon: string;
  name: Record<string, string>;
};

export function getDomains(): DomainMeta[] {
  const file = path.join(CONTENT_DIR, "domains.json");
  const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as { domains: DomainMeta[] };
  return [...parsed.domains].sort((a, b) => a.order - b.order);
}

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return full.endsWith(".json") ? [full] : [];
  });
}

/** Read every lesson, validate it, and fail loudly (at build) on bad content. */
export function getAllLessons(): Lesson[] {
  const files = walk(CONTENT_DIR).filter((f) => !f.endsWith("domains.json"));
  const lessons = files.map((f) => {
    const raw = JSON.parse(fs.readFileSync(f, "utf8"));
    const result = LessonSchema.safeParse(raw);
    if (!result.success) {
      throw new Error(`Invalid lesson ${f}:\n${result.error.toString()}`);
    }
    return result.data;
  });
  return lessons
    .filter((l) => l.status === "published")
    .sort((a, b) => a.order - b.order);
}

export function getLessonsByDomain(domainId: string): Lesson[] {
  return getAllLessons().filter((l) => l.domain === domainId);
}

export function getLesson(id: string): Lesson | undefined {
  return getAllLessons().find((l) => l.id === id);
}

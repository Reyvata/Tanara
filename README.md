# Tanara

A safe, joyful edutainment PWA for toddlers (ages 1–3): animals & sounds, colors,
shapes, numbers, letters. Built to grow into a national early-childhood platform.

See **[`tanara_BluePrint.md`](./tanara_BluePrint.md)** for the full product,
pedagogy, and architecture plan.

## Stack (Phase 0)

- **Next.js (App Router) + TypeScript + Tailwind** → deploys on Vercel
- **PWA** (installable, offline app shell)
- **Supabase** (Postgres + Auth + RLS) — parent accounts only
- **Content as data**: lessons are JSON in `content/`, validated by a shared schema

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in Supabase keys (optional for Phase 0)
npm run dev                  # http://localhost:3000
```

```bash
npm run build                # production build
npm run validate:content     # check every lesson against the schema
```

## What's in this scaffold

| Area | Path |
|------|------|
| Child zone (home → play) | `app/page.tsx`, `app/play/[lessonId]/` |
| Grown-up zone (behind parent gate) | `app/grownup/`, `components/ParentGate.tsx` |
| Lesson engines | `components/engines/` (Explore, Match, Sort) |
| Lesson content + schema | `content/` |
| Shared lesson types (Zod) | `packages/schema/lesson.ts` |
| Supabase schema + RLS | `supabase/migrations/0001_init.sql` |
| PWA | `public/manifest.webmanifest`, `public/sw.js` |

## Phase-0 placeholders (intentional)

- **No real media yet.** Art shows as emoji/color blobs; words are spoken via the
  browser's text-to-speech as a *dev-only* stand-in. Production uses commissioned
  art + recorded human narration (blueprint Part A/B).
- **No parent auth yet.** The parent gate guards the UI path; the `/grownup` URL
  itself is not server-protected. Add Supabase auth in Phase 1.
- `count` / `trace` / `story` engines show "coming soon" (Phase 2).

## Next steps

1. Apply the Supabase migration and wire parent auth (`@supabase/ssr`).
2. Record the first narration + commission art for Animals & Colors.
3. Private beta with 10–20 families (blueprint Part F, Phase 1).

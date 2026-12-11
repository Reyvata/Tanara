# 🧸 Tanara — Toddler Edutainment App · Blueprint

**One-line vision:** A safe, joyful, research-based app that helps children aged 1–3 learn their first concepts (animals & sounds, shapes, colors, numbers, letters) through play — built to grow into a national early-childhood education platform.

> This document is the shared source of truth for the whole team: the child-development expert, the software engineer, and the UI engineer. Pedagogy (Part A) comes before design (Part C) and code (Part D).

---

## PART A — The Child-Development Foundation (the expert's rules)

For toddlers, **pedagogy comes before pixels and code.** If the learning science is wrong, a beautiful app still fails.

### A1. What a 1–3 year old can actually do

| Age | Attention span | Motor skill | What they learn best |
|-----|---------------|-------------|----------------------|
| **12–18 mo** | ~1–2 min | Whole-hand tap, poke | Cause→effect ("I tap, something happens"), object names |
| **18–24 mo** | ~2–3 min | Single-finger tap | Naming, animal sounds, matching, pointing |
| **24–36 mo** | ~3–5 min | Tap + simple drag | Sorting by color/shape, counting 1–3, first letters |

**Design implication:** sessions must be **very short**, interactions must be **one-tap** (no pinch, double-tap, precise drag, or multi-touch), and every tap must produce an immediate, delightful reaction.

### A2. Non-negotiable principles

1. **One concept per screen.** Never mix "learn colors" and "count" on the same screen.
2. **No fail states, no losing, no timers, no scores shown to the child.** Everything is "yes, and…".
3. **Immediate multisensory feedback** — tap a cow → it moves + "Moo!" + the word *COW* appears + a gentle chime. Sight + sound + word, every time.
4. **Real human voice, warm and slow**, not robotic TTS. Record a real narrator (and later, a mother-tongue narrator per region).
5. **Repetition is the curriculum.** Toddlers learn by seeing the same thing many times. Reuse content; don't chase novelty.
6. **Adult-gated navigation.** Children should never reach settings, purchases, or external links.
7. **Follow screen-time science.** WHO/AAP: avoid screens under 18 months (except video calls); 18–24 mo only high-quality content *with* a caregiver; max ~1 hour/day for 2–5. Tanara should *encourage less screen time*, with gentle session limits and "all done, go play!" endings.
8. **Co-play design.** Optional "grown-up" prompts ("Can you find the red one together?") strengthen the parent-child bond.

### A3. Learning objectives (the curriculum spine)

- **Animals & Sounds** — recognize + name 20–30 common animals, imitate their sounds.
- **Colors** — identify 6 core colors, then sort/match them.
- **Shapes** — recognize circle, square, triangle, star, heart; match shapes to holes.
- **Numbers** — count 1–5 (then 1–10), recognize numerals, one-to-one correspondence.
- **Alphabet** — letter recognition + phonics (letter *sound*, not just name).
- **Everyday words** — fruits, body parts, vehicles, family (great for localization).

Each domain ships as a **module** of 3–6 tiny activities.

---

## PART B — Content & Activity Design

### B1. Core reusable activity "engines"

Build a small set of interaction engines and pour content into them:

1. **Explore / Tap-to-reveal** — tap each item → animation + sound + word. (Naming.)
2. **Match** — "Find the ___" or drag item to matching slot. (Recognition.)
3. **Sort** — drop items into 2 bins (e.g., red vs blue). (Categorization.)
4. **Count** — tap objects one by one, they count aloud. (Numbers.)
5. **Trace (24mo+)** — big finger-trace of a shape or letter. (Motor + letters.)
6. **Story/Song** — a 30–60s animated song reinforcing a concept.

6 engines × 6 domains = a large amount of content from very little new code.

### B2. Content as data, not code

Each activity is a **JSON "lesson" record**, so the expert can author lessons without an engineer. The schema lives in `content/schema/lesson.schema.json` (JSON Schema) and `packages/schema/lesson.ts` (Zod/TypeScript). Separating content from code is what lets Tanara scale to new content and new languages as **data entry**, not new releases.

---

## PART C — UX / UI Design (the UI engineer's rules)

### C1. Toddler interface laws

- **Huge touch targets** (≥44pt, ideally much larger); whole objects are tappable.
- **No tiny buttons, no text menus.** Navigation is pictures only.
- **No clutter** — 1–5 large objects per screen on a calm background.
- **Forgiving input** — ignore multi-touch; debounce rapid taps; nothing can "break" the screen.
- **Autoplay narration** on entering a screen ("Tap the animals!").
- **Soft, rounded, high-contrast art.** Consistent mascot **"Tara"** as a guide.
- **Calm palette**, gentle animations (no flashing >3 Hz — epilepsy safety).
- **Orientation lock** — pick portrait or landscape and lock it.

### C2. The Parent Gate (critical)

Anything leaving child-space — settings, progress, purchases, links — sits behind a **parent gate** (e.g., "Hold two dots for 3 seconds" or "Enter the year you were born"). Required by both app stores' kids policies.

### C3. Two zones

- **Child Zone** — fullscreen play, no exits, no ads, no links.
- **Grown-up Zone** (behind gate) — progress, screen-time settings, language, content packs, subscription.

### C4. Accessibility

High contrast, colorblind-safe pairs (don't rely on color alone), labeled narration, option to slow narration, reduced-motion mode.

---

## PART D — Technical Architecture (the software engineer's plan)

Target stack (matches the Vercel + Supabase environment):

### D1. Stack

- **Frontend:** **Next.js (React) + TypeScript** on **Vercel**.
- **Activity rendering:** React + Framer Motion for animation, **Howler.js** for reliable audio. For richer games later: PixiJS or Phaser in a React wrapper.
- **PWA** — installable, offline-capable, fullscreen, no app store required for v1. Works on cheap Android devices and poor connectivity, with no 30% store cut — essential for national reach.
- **Backend / data:** **Supabase** (Postgres + Auth + Storage + Row-Level Security). Auth is for *parents* only — never child logins.
- **Assets:** CDN-cached images (WebP) + short audio (mono, low-bitrate MP3/OGG); precache per content pack.

### D2. Data model (Supabase / Postgres)

```
domains        (id, name_i18n, order, icon)
lessons        (id, domain_id, engine, min_age_months, title_i18n, order, status)
lesson_items   (id, lesson_id, image_path, audio_path, label_i18n, order)
languages      (code, name)                         -- en, id, jv, su, ...
assets         (id, path, type, license)            -- track licensing!
profiles       (id, auth_user_id, display_name)     -- parent
children       (id, profile_id, nickname, birth_month)
progress       (id, child_id, lesson_id, plays, last_played_at)
settings       (child_id, daily_limit_min, language, reduce_motion)
```

**RLS:** a parent can read/write only their own `children` and `progress`.

### D3. Offline-first

Precache the active content pack (JSON + images + audio) via a Service Worker; sync `progress` when back online.

### D4. Performance budget

First screen interactive in **< 3s on a mid-range Android**. Small bundle, compressed WebP, short audio, lazy-load packs per domain.

---

## PART E — Safety, Privacy & Legal (from day one)

- **Collect almost no child data.** Nickname + birth *month* is enough. No photos, location, or behavioral ads — ever.
- **COPPA** (US / Google Play "Designed for Families"), **GDPR-K** (EU), and **UU PDP** (Indonesia) — verifiable parental consent + data minimization + a simple privacy policy.
- **No third-party ads, no trackers, no in-child-zone purchases.**
- **App-store kids policies** — parent gate, no external links in child zone, correct age rating.
- **Content licensing:** track every asset's license in the `assets` table; prefer commissioned or clearly-licensed assets.
- **Photosensitivity safety:** no flashing >3 Hz.

---

## PART F — MVP Scope & Roadmap

### Phase 0 — Foundation (2–3 weeks)
- Repo setup (Next.js + TS + Tailwind), Supabase project, CI/CD on Vercel.
- Data model + lesson JSON schema + one hard-coded lesson rendering end-to-end.
- Parent gate + child/grown-up zone split.

### Phase 1 — MVP (4–8 weeks) ⭐
- **2 engines** (Explore + Match) × **2 domains** (Animals & Sounds, Colors).
- ~6 lessons, real recorded narration (1 language first), mascot Tara.
- PWA installable + offline for the included pack.
- Parent progress screen + gentle daily screen-time limit.
- Private beta with 10–20 real families; observe real toddlers using it.

### Phase 2 — Expand content
- Add Shapes, Numbers, Alphabet; add Sort, Count, Trace engines.
- Content-authoring admin tool (expert enters lessons without engineers).
- Songs/stories.

### Phase 3 — Scale toward national
- Localization: Bahasa Indonesia + regional languages (Javanese, Sundanese, …).
- Regional content packs (local animals, fruits, cultural items).
- Accounts, multiple children per family, cloud sync, accessibility pass.

### Phase 4 — Platform & partnerships
- Native wrappers (Capacitor) for the app stores.
- Teacher/PAUD mode + classroom dashboards.
- Partnerships: Ministry of Education, PAUD networks, pediatric/parenting orgs.
- Research validation of learning outcomes.

---

## PART G — Becoming a National Education App

1. **Pedagogical credibility** — map every lesson to the national early-childhood curriculum (e.g. PAUD / *Kurikulum Merdeka* early-years outcomes).
2. **Works on cheap phones, offline, in local languages** — the key differentiator for national reach.
3. **Trust & safety as a feature** — "no ads, no data selling, limits screen time."
4. **Evidence** — measure and publish learning outcomes.
5. **Distribution** — PAUD/kindergarten networks, parenting communities, health-clinic (posyandu) channels, government endorsement.
6. **Sustainable model** — free core (reach/equity) + optional family subscription for extra packs, or institutional/government licensing. Never ads in a kids' app.

---

## Suggested repo structure

```
tanara/
├─ apps/web/                 # Next.js PWA
│  ├─ app/                   # routes: /(child), /(grownup behind gate)
│  ├─ components/engines/    # Explore, Match, Sort, Count, Trace, Story
│  ├─ components/ui/         # big buttons, mascot, parent-gate
│  ├─ lib/audio/             # Howler wrapper, preloader
│  ├─ lib/offline/           # service worker, pack cache
│  └─ lib/supabase/          # client + typed queries
├─ content/lessons/          # lesson JSON (edited by expert)
├─ content/assets/           # images + audio (or in Supabase Storage)
├─ packages/schema/          # zod types for lessons + DB types
├─ supabase/migrations/      # SQL schema + RLS policies
└─ tanara_BluePrint.md       # this document
```

---

## Immediate next steps

1. **Lock the pedagogy** — expert writes the lesson-outcome map for Animals & Colors.
2. **Approve the lesson JSON schema** — the contract between content and code.
3. **Build the Phase-1 MVP** on Next.js + Supabase + Vercel as a PWA.
4. **Test with real toddlers early.**

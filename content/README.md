# Tanara Content

Lessons are **data, not code**. The child-development expert can author a lesson by
editing a JSON file here — no engineer required.

## Layout
```
content/
├─ schema/lesson.schema.json   # the rules every lesson must follow (JSON Schema)
├─ lessons/
│  ├─ domains.json             # the learning-domain catalog + order
│  ├─ animals/*.json           # Animals & Sounds lessons
│  └─ colors/*.json            # Colors lessons
└─ assets/                     # images + audio referenced by the lessons (to be added)
```
The Zod/TypeScript mirror of the schema lives in `packages/schema/lesson.ts` and is
what the app uses to validate lessons at build time.

## Rules of thumb (see tanara_BluePrint.md Part A/B)
- **One concept, one engine per lesson.** No scores, no fail states.
- `id` is permanent — never rename or reuse a published id.
- Every teachable word needs a **real recorded human `voice`** per language (not TTS).
- `en` is the required fallback language; add `id` (Bahasa Indonesia) and regional
  codes (`jv`, `su`, …) as they are recorded.

## Asset paths
Paths in the JSON (e.g. `animals/cow.webp`) are **relative to the content pack / asset
root**. The files themselves don't exist yet — they must be commissioned or recorded:
- **Images:** WebP, soft/rounded, high-contrast, on transparent or calm backgrounds.
- **Tap sounds (`sound`):** short real effect/animal sounds, mono, low bitrate.
- **Narration (`voice`, `promptAudio`):** warm, slow human voice.
- Record every asset's **license** in the `assets` DB table.

## Validate locally
```bash
pip install jsonschema
python3 -c "import json,glob;from jsonschema import Draft202012Validator as V; s=json.load(open('content/schema/lesson.schema.json')); [V(s).validate(json.load(open(f))) for f in glob.glob('content/lessons/**/*.json',recursive=True) if 'domains' not in f]; print('OK')"
```

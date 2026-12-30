"use client";

import { useEffect, useRef, useState } from "react";
import type { Lesson } from "@/packages/schema/lesson";
import { useLanguage } from "@/components/LanguageProvider";
import { t } from "@/lib/i18n";
import { playSound, speakWord } from "@/lib/audio";
import { ItemVisual } from "@/components/ui/ItemVisual";
import { useToddlerTap } from "@/lib/touch";

// "Find the ___". A wrong tap just wiggles and re-asks — never a penalty.
export function MatchEngine({ lesson }: { lesson: Lesson }) {
  const { lang } = useLanguage();
  const tapProps = useToddlerTap();
  const correct = new Set(lesson.engineConfig?.correctItemIds ?? []);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [talkingId, setTalkingId] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const didPrompt = useRef(false);

  const askPrompt = () => speakWord(lesson.promptAudio?.[lang], t(lesson.prompt, lang), lang);

  useEffect(() => {
    if (didPrompt.current) return;
    didPrompt.current = true;
    askPrompt();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, lesson]);

  const tap = (id: string) => {
    const item = lesson.items.find((i) => i.id === id);
    if (!item || done) return;
    if (correct.has(id)) {
      setDone(true);
      playSound(item.sound);
      speakWord(item.voice?.[lang], t(item.label, lang), lang, {
        onStart: () => setTalkingId(id),
        onEnd: () => setTalkingId(null),
      });
    } else {
      setWrongId(id);
      setTimeout(() => setWrongId(null), 450);
      askPrompt();
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 text-center">
        <p className="inline-block rounded-full bg-white/80 px-6 py-2 text-3xl font-bold text-tanara-blue shadow">
          {t(lesson.prompt, lang)}
        </p>
        {done && <p className="mt-2 animate-pop text-5xl">🎉</p>}
      </div>
      <div className="flex flex-1 flex-wrap items-center justify-center gap-5">
        {lesson.items.map((item) => (
          <button
            key={item.id}
            {...tapProps(item.id, () => tap(item.id))}
            className={`card card-press h-32 w-32 p-3 sm:h-40 sm:w-40 ${
              wrongId === item.id ? "animate-wiggle" : ""
            } ${done && correct.has(item.id) ? "animate-pop ring-4 ring-tanara-grass" : ""} ${
              done && !correct.has(item.id) ? "opacity-40" : ""
            }`}
          >
            <ItemVisual item={item} lang={lang} talking={talkingId === item.id} />
          </button>
        ))}
      </div>
      {done && (
        <button
          onClick={() => {
            setDone(false);
            setTimeout(askPrompt, 150);
          }}
          className="mx-auto mt-4 shrink-0 rounded-full bg-tanara-sun px-8 py-3 text-lg font-bold text-slate-800 shadow"
        >
          ↻
        </button>
      )}
    </div>
  );
}

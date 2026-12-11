"use client";

import { useEffect, useRef, useState } from "react";
import type { Lesson } from "@/packages/schema/lesson";
import { useLanguage } from "@/components/LanguageProvider";
import { t } from "@/lib/i18n";
import { playSound, speakWord } from "@/lib/audio";
import { ItemVisual } from "@/components/ui/ItemVisual";

// Tap-to-reveal. No scores, no fail state — every tap is a happy "yes".
export function ExploreEngine({ lesson }: { lesson: Lesson }) {
  const { lang } = useLanguage();
  const [activeId, setActiveId] = useState<string | null>(null);
  const didPrompt = useRef(false);

  useEffect(() => {
    if (didPrompt.current) return;
    didPrompt.current = true;
    speakWord(lesson.promptAudio?.[lang], t(lesson.prompt, lang), lang);
  }, [lang, lesson]);

  const tap = (id: string) => {
    const item = lesson.items.find((i) => i.id === id);
    if (!item) return;
    setActiveId(id);
    playSound(item.sound);
    speakWord(item.voice?.[lang], t(item.label, lang), lang);
  };

  const active = lesson.items.find((i) => i.id === activeId);

  return (
    <div className="flex h-full flex-col">
      <div className="h-20 shrink-0 text-center">
        {active && (
          <span key={active.id} className="inline-block animate-pop text-4xl font-extrabold text-tanara-blue">
            {t(active.label, lang)}
          </span>
        )}
      </div>
      <div className="grid flex-1 grid-cols-2 gap-4 sm:grid-cols-3">
        {lesson.items.map((item) => (
          <button
            key={item.id}
            onClick={() => tap(item.id)}
            className={`flex items-center justify-center rounded-toddler bg-white p-3 shadow-md active:scale-95 ${
              activeId === item.id ? "animate-pop ring-4 ring-tanara-sun" : ""
            }`}
          >
            <div className="aspect-square w-full">
              <ItemVisual item={item} lang={lang} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

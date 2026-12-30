"use client";

import { useEffect, useRef, useState } from "react";
import type { Lesson } from "@/packages/schema/lesson";
import { useLanguage } from "@/components/LanguageProvider";
import { t } from "@/lib/i18n";
import { playSound, speakWord } from "@/lib/audio";
import { getImageColor, readableHex, DEFAULT_TEXT_COLOR } from "@/lib/color";
import { ItemVisual } from "@/components/ui/ItemVisual";
import { useToddlerTap } from "@/lib/touch";

// Tap-to-reveal. No scores, no fail state — every tap is a happy "yes".
export function ExploreEngine({ lesson }: { lesson: Lesson }) {
  const { lang } = useLanguage();
  const tapProps = useToddlerTap();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [talkingId, setTalkingId] = useState<string | null>(null);
  const [labelColor, setLabelColor] = useState<string>(DEFAULT_TEXT_COLOR);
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
    // Tint the revealed name with the item's own color.
    if (item.color) {
      setLabelColor(readableHex(item.color));
    } else if (item.image) {
      setLabelColor(DEFAULT_TEXT_COLOR);
      getImageColor(item.image).then(setLabelColor);
    } else {
      setLabelColor(DEFAULT_TEXT_COLOR);
    }
    playSound(item.sound);
    speakWord(item.voice?.[lang], t(item.label, lang), lang, {
      onStart: () => setTalkingId(id),
      onEnd: () => setTalkingId((cur) => (cur === id ? null : cur)),
    });
  };

  const active = lesson.items.find((i) => i.id === activeId);

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-20 shrink-0 items-center justify-center text-center">
        {active ? (
          <span
            key={active.id}
            className="inline-block animate-pop rounded-full bg-white/80 px-6 py-2 text-4xl font-bold shadow"
            style={{ color: labelColor }}
          >
            {t(active.label, lang)}
          </span>
        ) : (
          <span className="text-xl font-semibold text-slate-400">{t(lesson.prompt, lang)}</span>
        )}
      </div>
      <div className="grid flex-1 grid-cols-2 gap-4 sm:grid-cols-3">
        {lesson.items.map((item) => (
          <button
            key={item.id}
            {...tapProps(item.id, () => tap(item.id))}
            className={`card card-press flex items-center justify-center p-3 ${
              activeId === item.id ? "animate-pop ring-4 ring-tanara-sun" : ""
            }`}
          >
            <div className="aspect-square w-full">
              <ItemVisual item={item} lang={lang} talking={talkingId === item.id} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

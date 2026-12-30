"use client";

import { useEffect, useRef, useState } from "react";
import type { Lesson } from "@/packages/schema/lesson";
import { useLanguage } from "@/components/LanguageProvider";
import { t } from "@/lib/i18n";
import { speakWord } from "@/lib/audio";
import { ItemVisual } from "@/components/ui/ItemVisual";
import { useToddlerTap } from "@/lib/touch";

// Tap-to-pick, tap-a-basket-to-drop. More forgiving for toddlers than drag.
export function SortEngine({ lesson }: { lesson: Lesson }) {
  const { lang } = useLanguage();
  const tapProps = useToddlerTap();
  const bins = lesson.engineConfig?.bins ?? [];
  const [remaining, setRemaining] = useState(lesson.items);
  const [picked, setPicked] = useState<string | null>(null);
  const [wrongBin, setWrongBin] = useState<string | null>(null);
  const didPrompt = useRef(false);

  useEffect(() => {
    if (didPrompt.current) return;
    didPrompt.current = true;
    speakWord(lesson.promptAudio?.[lang], t(lesson.prompt, lang), lang);
  }, [lang, lesson]);

  const done = remaining.length === 0;

  const dropInto = (binId: string) => {
    if (!picked) return;
    const item = remaining.find((i) => i.id === picked);
    if (!item) return;
    if (item.binId === binId) {
      setRemaining((r) => r.filter((i) => i.id !== picked));
      setPicked(null);
      const bin = bins.find((b) => b.id === binId);
      if (bin) speakWord(undefined, t(bin.label, lang), lang);
    } else {
      setWrongBin(binId);
      setTimeout(() => setWrongBin(null), 450);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 text-center">
        <p className="inline-block rounded-full bg-white/80 px-6 py-2 text-2xl font-bold text-tanara-blue shadow">
          {done ? "🎉" : t(lesson.prompt, lang)}
        </p>
      </div>

      {/* tray of items to sort */}
      <div className="flex flex-1 flex-wrap items-center justify-center gap-4 py-3">
        {remaining.map((item) => (
          <button
            key={item.id}
            {...tapProps(`item:${item.id}`, () => setPicked(item.id))}
            className={`card card-press h-24 w-24 p-2 ${
              picked === item.id ? "animate-float ring-4 ring-tanara-sun" : ""
            }`}
          >
            <ItemVisual item={item} lang={lang} size="md" />
          </button>
        ))}
      </div>

      {/* baskets */}
      <div className="flex shrink-0 justify-center gap-6 pb-2">
        {bins.map((bin) => (
          <button
            key={bin.id}
            {...tapProps(`bin:${bin.id}`, () => dropInto(bin.id))}
            className={`flex h-28 w-28 flex-col items-center justify-center rounded-toddler border-4 text-white shadow-inner ${
              wrongBin === bin.id ? "animate-wiggle" : ""
            }`}
            style={{ backgroundColor: bin.color ?? "#cbd5e1", borderColor: "rgba(255,255,255,0.6)" }}
          >
            <span className="text-lg font-bold drop-shadow">{t(bin.label, lang)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

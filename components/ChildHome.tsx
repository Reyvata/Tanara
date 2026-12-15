"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Lesson } from "@/packages/schema/lesson";
import { useLanguage } from "@/components/LanguageProvider";
import { t } from "@/lib/i18n";
import { Mascot } from "@/components/ui/Mascot";
import { ItemVisual } from "@/components/ui/ItemVisual";
import { ParentGate } from "@/components/ParentGate";

type DomainMeta = { id: string; order: number; icon: string; name: Record<string, string> };

const DOMAIN_STYLE: Record<string, { emoji: string; from: string; to: string }> = {
  animals: { emoji: "🐾", from: "#fde68a", to: "#fca5a5" },
  body: { emoji: "🧒", from: "#fed7aa", to: "#fbcfe8" },
  colors: { emoji: "🎨", from: "#a5f3fc", to: "#c4b5fd" },
  shapes: { emoji: "🔷", from: "#bbf7d0", to: "#93c5fd" },
  numbers: { emoji: "🔢", from: "#fecaca", to: "#fdba74" },
  alphabet: { emoji: "🔤", from: "#ddd6fe", to: "#f5d0fe" },
  fruits: { emoji: "🍎", from: "#fecdd3", to: "#fde68a" },
  home: { emoji: "🏠", from: "#bae6fd", to: "#bbf7d0" },
  sports: { emoji: "⚽", from: "#bfdbfe", to: "#fca5a5" },
};

export function ChildHome({
  domains,
  lessons,
}: {
  domains: DomainMeta[];
  lessons: Lesson[];
}) {
  const { lang } = useLanguage();
  const router = useRouter();
  const [gate, setGate] = useState(false);

  return (
    <main className="mx-auto min-h-dvh max-w-3xl px-5 pb-12 pt-5">
      <header className="mb-7 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Mascot className="h-14 w-14 animate-float drop-shadow" />
          <div>
            <h1 className="text-3xl font-bold leading-none text-tanara-blue">Tanara</h1>
            <p className="text-sm font-medium text-slate-400">Let&apos;s play &amp; learn!</p>
          </div>
        </div>
        <button
          onClick={() => setGate(true)}
          aria-label="Grown-ups"
          className="card card-press flex h-12 w-12 items-center justify-center text-xl"
        >
          🔒
        </button>
      </header>

      {domains.map((d) => {
        const items = lessons.filter((l) => l.domain === d.id);
        if (items.length === 0) return null;
        const s = DOMAIN_STYLE[d.id] ?? { emoji: "⭐", from: "#e2e8f0", to: "#cbd5e1" };
        return (
          <section key={d.id} className="mb-8">
            <div
              className="mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-base font-semibold text-slate-700 shadow-sm"
              style={{ background: `linear-gradient(90deg, ${s.from}, ${s.to})` }}
            >
              <span className="text-lg">{s.emoji}</span>
              {t(d.name, lang)}
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {items.map((l) => (
                <Link
                  key={l.id}
                  href={`/play/${l.id}`}
                  className="card card-press group flex flex-col items-center gap-3 p-4"
                >
                  <div className="aspect-square w-20 sm:w-24">
                    {l.items[0] && <ItemVisual item={l.items[0]} lang={lang} size="md" />}
                  </div>
                  <span className="text-center text-sm font-semibold text-slate-700">
                    {t(l.title, lang)}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        );
      })}

      {gate && (
        <ParentGate onCancel={() => setGate(false)} onPass={() => router.push("/grownup")} />
      )}
    </main>
  );
}

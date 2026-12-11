"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Lesson } from "@/packages/schema/lesson";
import { useLanguage } from "@/components/LanguageProvider";
import { t } from "@/lib/i18n";
import { emojiFor } from "@/lib/placeholder";
import { Mascot } from "@/components/ui/Mascot";
import { ParentGate } from "@/components/ParentGate";

type DomainMeta = { id: string; order: number; icon: string; name: Record<string, string> };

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

  const domainEmoji: Record<string, string> = {
    animals: "🐾",
    colors: "🎨",
    shapes: "🔺",
    numbers: "🔢",
    alphabet: "🔤",
  };

  return (
    <main className="mx-auto min-h-dvh max-w-3xl px-5 pb-10 pt-6">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Mascot className="h-12 w-12 animate-float" />
          <h1 className="text-3xl font-extrabold text-tanara-blue">Tanara</h1>
        </div>
        <button
          onClick={() => setGate(true)}
          aria-label="Grown-ups"
          className="rounded-full bg-white/70 p-3 text-xl shadow"
        >
          🔒
        </button>
      </header>

      {domains.map((d) => {
        const items = lessons.filter((l) => l.domain === d.id);
        if (items.length === 0) return null;
        return (
          <section key={d.id} className="mb-7">
            <h2 className="mb-3 text-lg font-bold text-slate-500">
              <span className="mr-2">{domainEmoji[d.id] ?? "⭐"}</span>
              {t(d.name, lang)}
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {items.map((l) => (
                <Link
                  key={l.id}
                  href={`/play/${l.id}`}
                  className="flex flex-col items-center gap-2 rounded-toddler bg-white p-4 shadow-md active:scale-95"
                >
                  <span className="text-5xl">
                    {l.items[0]?.color ? (
                      <span
                        className="inline-block h-14 w-14 rounded-full"
                        style={{ backgroundColor: l.items[0].color }}
                      />
                    ) : (
                      emojiFor(l.items[0]?.id ?? "", t(l.title, lang))
                    )}
                  </span>
                  <span className="text-center text-sm font-bold text-slate-700">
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

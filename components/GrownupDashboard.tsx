"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { LANGUAGES } from "@/lib/i18n";

export function GrownupDashboard() {
  const { lang, setLang } = useLanguage();

  return (
    <main className="mx-auto min-h-dvh max-w-xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Grown-up zone</h1>
        <Link href="/" className="rounded-full bg-white px-4 py-2 text-sm font-semibold shadow">
          ← Back to play
        </Link>
      </div>

      <section className="mb-6 rounded-2xl bg-white p-5 shadow">
        <h2 className="mb-3 font-semibold text-slate-700">Language</h2>
        <div className="flex gap-3">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              onClick={() => setLang(l.code)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold ${
                lang === l.code ? "bg-tanara-blue text-white" : "bg-slate-100 text-slate-600"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </section>

      <section className="mb-6 rounded-2xl bg-white p-5 shadow">
        <h2 className="mb-2 font-semibold text-slate-700">Screen time</h2>
        <p className="text-sm text-slate-500">
          Tanara is designed for short, shared play. We recommend about 15 minutes a day, together
          with your child. Daily limits and gentle session endings arrive in the next release.
        </p>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow">
        <h2 className="mb-2 font-semibold text-slate-700">About</h2>
        <p className="text-sm text-slate-500">
          No ads. No tracking. We collect no personal data about your child. See the project
          blueprint for our full safety and privacy commitments.
        </p>
      </section>
    </main>
  );
}

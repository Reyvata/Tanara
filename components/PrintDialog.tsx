"use client";

import { useEffect, useRef, useState } from "react";
import type { Lesson, Item } from "@/packages/schema/lesson";
import { useLanguage } from "@/components/LanguageProvider";
import { t } from "@/lib/i18n";
import { ItemVisual } from "@/components/ui/ItemVisual";

const ASSET_BASE = process.env.NEXT_PUBLIC_ASSET_BASE || "/assets/";
const OUTLINE = "#3f3a36";

type Mode = "one" | "two";
type Single = "color" | "line";

const STR: Record<string, Record<string, string>> = {
  en: {
    title: "Print", one: "One picture", two: "Two pictures",
    color: "Color", outline: "To color in",
    hintTwo: "Color + outline, side by side — look and draw",
    hintColor: "Full-color picture", hintOutline: "Outline to color in",
    choose: "Choose what to print", all: "All", none: "None",
    cancel: "Cancel", print: "Print", prep: "Preparing…",
  },
  id: {
    title: "Cetak", one: "Satu gambar", two: "Dua gambar",
    color: "Warna", outline: "Untuk diwarnai",
    hintTwo: "Warna + garis, bersisian — lihat lalu gambar",
    hintColor: "Gambar berwarna", hintOutline: "Garis untuk diwarnai",
    choose: "Pilih yang dicetak", all: "Semua", none: "Kosong",
    cancel: "Batal", print: "Cetak", prep: "Menyiapkan…",
  },
};

/** Turn a colored sticker SVG into line-art: keep outlines (stroke + dark
 *  detail fills like eyes), blank out every colored fill so kids can color it. */
function toLineArt(svg: string): string {
  // Blank out colored fills AND colored strokes (keeping the dark outline and
  // "none"), so colored shapes become white and stroke-drawn limbs/frames turn
  // into hollow outlines ready to color in.
  return svg.replace(/(fill|stroke)="([^"]*)"/g, (m, attr, v) => {
    const c = String(v).toLowerCase();
    return c === OUTLINE || c === "none" ? m : `${attr}="#ffffff"`;
  });
}

export function PrintDialog({ lesson, onClose }: { lesson: Lesson; onClose: () => void }) {
  const { lang } = useLanguage();
  const s = STR[lang] ?? STR.en;
  const items = lesson.items;

  const [mode, setMode] = useState<Mode>("two");
  const [single, setSingle] = useState<Single>("line");
  const [selected, setSelected] = useState<Set<string>>(() => new Set(items.map((i) => i.id)));
  const [sheet, setSheet] = useState<{ label: string; cells: string[] }[] | null>(null);
  const [preparing, setPreparing] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  async function fetchSvg(image: string): Promise<string | null> {
    try {
      const r = await fetch(ASSET_BASE + image);
      if (!r.ok) return null;
      const txt = await r.text();
      return txt.includes("<svg") ? txt : null;
    } catch {
      return null;
    }
  }

  function colorCell(it: Item, svg?: string | null): string {
    if (it.color) return `<div class="pblob" style="background:${it.color}"></div>`;
    if (svg) return svg;
    if (it.image) return `<img class="pimg" src="${ASSET_BASE + it.image}" alt=""/>`;
    return `<span class="pemoji">${it.emoji ?? ""}</span>`;
  }
  function lineCell(it: Item, svg?: string | null): string {
    // Pure line art, no color fill: SVG stickers are stripped to their outline;
    // raster stickers use a pre-generated black-line PNG; color blobs become an
    // empty outlined circle.
    if (it.color) return `<div class="pblob pline"></div>`;
    if (svg) return toLineArt(svg);
    if (it.image)
      return `<img class="pimg" src="${ASSET_BASE + it.image.replace(/\.(webp|png)$/, ".line.png")}" alt=""/>`;
    return `<span class="pemoji">${it.emoji ?? ""}</span>`;
  }

  async function doPrint() {
    setPreparing(true);
    const chosen = items.filter((i) => selected.has(i.id));
    const svgs: Record<string, string | null> = {};
    await Promise.all(
      chosen.map(async (it) => {
        if (it.image && it.image.endsWith(".svg")) svgs[it.id] = await fetchSvg(it.image);
      }),
    );
    const data = chosen.map((it) => {
      const svg = svgs[it.id];
      const label = t(it.label, lang);
      const cells =
        mode === "two"
          ? [colorCell(it, svg), lineCell(it, svg)]
          : [single === "color" ? colorCell(it, svg) : lineCell(it, svg)];
      return { label, cells };
    });
    setPreparing(false);
    setSheet(data);
  }

  // Once the print sheet is in the DOM and its images are loaded, open print.
  useEffect(() => {
    if (!sheet) return;
    let done = false;
    const reset = () => {
      if (done) return;
      done = true;
      setSheet(null);
    };
    window.addEventListener("afterprint", reset, { once: true });
    const imgs = Array.from(sheetRef.current?.querySelectorAll("img") ?? []);
    Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((res) => {
              img.onload = img.onerror = () => res();
            }),
      ),
    ).then(() => {
      setTimeout(() => {
        try {
          window.print();
        } catch {
          /* ignore */
        }
      }, 80);
    });
    // Safety: if afterprint never fires, drop the hidden sheet anyway.
    const safety = setTimeout(reset, 60000);
    return () => {
      window.removeEventListener("afterprint", reset);
      clearTimeout(safety);
    };
  }, [sheet]);

  const seg = "flex-1 rounded-xl py-2 text-sm font-bold transition-colors";
  const segOn = "bg-tanara-blue text-white";
  const segOff = "bg-slate-100 text-slate-500";

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center"
        onClick={onClose}
      >
        <div
          className="card max-h-[88dvh] w-full max-w-md overflow-y-auto p-5"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-tanara-blue">🖨️ {s.title}</h2>
            <button
              onClick={onClose}
              aria-label={s.cancel}
              className="card card-press flex h-9 w-9 items-center justify-center text-lg"
            >
              ✕
            </button>
          </div>

          {/* layout switch */}
          <div className="flex gap-2 rounded-2xl bg-slate-50 p-1">
            <button className={`${seg} ${mode === "two" ? segOn : segOff}`} onClick={() => setMode("two")}>
              🎨✏️ {s.two}
            </button>
            <button className={`${seg} ${mode === "one" ? segOn : segOff}`} onClick={() => setMode("one")}>
              🖼️ {s.one}
            </button>
          </div>

          {mode === "one" && (
            <div className="mt-2 flex gap-2 rounded-2xl bg-slate-50 p-1">
              <button
                className={`${seg} ${single === "color" ? segOn : segOff}`}
                onClick={() => setSingle("color")}
              >
                🎨 {s.color}
              </button>
              <button
                className={`${seg} ${single === "line" ? segOn : segOff}`}
                onClick={() => setSingle("line")}
              >
                ✏️ {s.outline}
              </button>
            </div>
          )}

          <p className="mt-2 text-center text-xs font-medium text-slate-400">
            {mode === "two" ? s.hintTwo : single === "color" ? s.hintColor : s.hintOutline}
          </p>

          {/* choose items */}
          <div className="mb-2 mt-4 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">{s.choose}</span>
            <div className="flex gap-3 text-xs font-bold text-tanara-blue">
              <button onClick={() => setSelected(new Set(items.map((i) => i.id)))}>{s.all}</button>
              <button onClick={() => setSelected(new Set())}>{s.none}</button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {items.map((it) => {
              const on = selected.has(it.id);
              return (
                <button
                  key={it.id}
                  onClick={() => toggle(it.id)}
                  className={`relative rounded-2xl p-1.5 transition ${
                    on ? "bg-white ring-2 ring-tanara-blue" : "bg-white/50 opacity-40"
                  }`}
                >
                  <div className="aspect-square">
                    <ItemVisual item={it} lang={lang} size="md" />
                  </div>
                  {on && (
                    <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-tanara-blue text-[10px] text-white">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            disabled={selected.size === 0 || preparing}
            onClick={doPrint}
            className="card-press mt-5 w-full rounded-2xl bg-tanara-blue py-3 text-base font-bold text-white disabled:opacity-40"
          >
            {preparing ? s.prep : `🖨️ ${s.print}`}
          </button>
        </div>
      </div>

      {sheet && (
        <div className="print-sheet" ref={sheetRef} aria-hidden>
          <h1 className="print-title">{t(lesson.title, lang)}</h1>
          <div className={`pgrid ${mode === "two" ? "pgrid-two" : "pgrid-one"}`}>
            {sheet.map((c, i) => (
              <div className="pcard" key={i}>
                <div className="prow">
                  {c.cells.map((h, ci) => (
                    <div className="pcell" key={ci} dangerouslySetInnerHTML={{ __html: h }} />
                  ))}
                </div>
                <div className="plabel">{c.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

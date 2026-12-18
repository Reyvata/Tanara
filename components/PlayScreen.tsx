"use client";

import Link from "next/link";
import { useState } from "react";
import type { Lesson } from "@/packages/schema/lesson";
import { EngineRenderer } from "@/components/engines/EngineRenderer";
import { PrintDialog } from "@/components/PrintDialog";

export function PlayScreen({ lesson }: { lesson: Lesson }) {
  const [showPrint, setShowPrint] = useState(false);
  return (
    <main className="mx-auto flex h-dvh max-w-3xl flex-col p-4">
      <div className="mb-3 flex shrink-0 items-center gap-2">
        <Link
          href="/"
          aria-label="Home"
          className="card card-press inline-flex h-12 w-12 items-center justify-center text-2xl"
        >
          🏠
        </Link>
        <button
          onClick={() => setShowPrint(true)}
          aria-label="Print"
          className="card card-press inline-flex h-12 w-12 items-center justify-center text-2xl"
        >
          🖨️
        </button>
      </div>
      <div className="min-h-0 flex-1">
        <EngineRenderer lesson={lesson} />
      </div>
      {showPrint && <PrintDialog lesson={lesson} onClose={() => setShowPrint(false)} />}
    </main>
  );
}

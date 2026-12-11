"use client";

import Link from "next/link";
import type { Lesson } from "@/packages/schema/lesson";
import { EngineRenderer } from "@/components/engines/EngineRenderer";

export function PlayScreen({ lesson }: { lesson: Lesson }) {
  return (
    <main className="mx-auto flex h-dvh max-w-3xl flex-col p-4">
      <div className="mb-3 shrink-0">
        <Link
          href="/"
          aria-label="Home"
          className="card card-press inline-flex h-12 w-12 items-center justify-center text-2xl"
        >
          🏠
        </Link>
      </div>
      <div className="min-h-0 flex-1">
        <EngineRenderer lesson={lesson} />
      </div>
    </main>
  );
}

"use client";

import type { Lesson } from "@/packages/schema/lesson";
import { ExploreEngine } from "./ExploreEngine";
import { MatchEngine } from "./MatchEngine";
import { SortEngine } from "./SortEngine";

export function EngineRenderer({ lesson }: { lesson: Lesson }) {
  switch (lesson.engine) {
    case "explore":
      return <ExploreEngine lesson={lesson} />;
    case "match":
      return <MatchEngine lesson={lesson} />;
    case "sort":
      return <SortEngine lesson={lesson} />;
    default:
      // count / trace / story arrive in Phase 2.
      return (
        <div className="flex h-full items-center justify-center text-center text-2xl font-bold text-slate-400">
          Coming soon 🚧
        </div>
      );
  }
}

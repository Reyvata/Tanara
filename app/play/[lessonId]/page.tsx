import { notFound } from "next/navigation";
import { getAllLessons, getLesson } from "@/lib/content";
import { PlayScreen } from "@/components/PlayScreen";

export function generateStaticParams() {
  return getAllLessons().map((l) => ({ lessonId: l.id }));
}

export default async function PlayPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const lesson = getLesson(lessonId);
  if (!lesson) notFound();
  return <PlayScreen lesson={lesson} />;
}

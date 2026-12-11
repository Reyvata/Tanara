import { getDomains, getAllLessons } from "@/lib/content";
import { ChildHome } from "@/components/ChildHome";

export default function HomePage() {
  const domains = getDomains();
  const lessons = getAllLessons();
  return <ChildHome domains={domains} lessons={lessons} />;
}

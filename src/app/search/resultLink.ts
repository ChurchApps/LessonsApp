import type { SearchResult } from "@/helpers/SearchHelper";
import { slugPath } from "@/helpers/slugPath";

export function resultLink(item: SearchResult) {
  if (item.type === "program") return slugPath(item.programSlug);
  if (item.type === "study") return slugPath(item.programSlug, item.studySlug);
  return slugPath(item.programSlug, item.studySlug, item.lessonSlug);
}

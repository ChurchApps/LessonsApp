import type { SearchResult } from "@/helpers/SearchHelper";

export function resultLink(item: SearchResult) {
  const program = "/" + item.programSlug;
  const study = program + "/" + item.studySlug;
  return item.type === "program" ? program : item.type === "study" ? study : study + "/" + item.lessonSlug;
}

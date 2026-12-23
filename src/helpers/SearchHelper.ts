import { ApiHelper } from "@churchapps/apphelper";
import { EnvironmentHelper } from "./EnvironmentHelper";
import { rankDocuments, type SearchDocument, tokenize } from "./searchRanking";

export interface SearchResult {
  id: string;
  type: "program" | "study" | "lesson";
  name: string;
  description: string;
  slug: string;
  image: string;
  age: string;
  programName: string;
  programSlug: string;
  studyName: string;
  studySlug: string;
  lessonSlug: string;
  categories: string;
  lessonCount?: number;
  verse?: string;
  bottomLine?: string;
  score: number;
}

export interface SearchResponse {
  results: SearchResult[];
  elapsed: number;
  count: number;
  ages: string[];
}

const CACHE_TTL = 60 * 60 * 1000;
let cachedDocs: SearchDocument[] | null = null;
let cachedAt = 0;
let pending: Promise<SearchDocument[]> | null = null;

async function loadDocuments(): Promise<SearchDocument[]> {
  if (cachedDocs && Date.now() - cachedAt < CACHE_TTL) return cachedDocs;
  if (!pending) {
    EnvironmentHelper.init();
    pending = ApiHelper.getAnonymous("/search/export", "LessonsApi")
      .then((docs: SearchDocument[]) => {
        // Content whose program is not public has no page to link to.
        cachedDocs = Array.isArray(docs) ? docs.filter(doc => doc.programSlug) : [];
        cachedAt = Date.now();
        return cachedDocs;
      })
      .finally(() => { pending = null; });
  }
  return pending;
}

export async function textSearch(query: string, limit = 20, filters: { age?: string; type?: string; offset?: number } = {}): Promise<SearchResponse> {
  const startTime = Date.now();
  const docs = await loadDocuments();
  const ages = [...new Set(docs.map(doc => doc.age).filter(Boolean))].sort();
  const terms = tokenize(query);
  const namedAge = ages.find(value => { const words = tokenize(value); return words.length === 1 && terms.includes(words[0]); });
  const age = filters.age || namedAge;
  const candidates = docs.filter(doc => (!age || doc.age === age) && (!filters.type || doc.type === filters.type));

  let matches: SearchResult[];
  if (terms.some(term => !tokenize(age || "").includes(term))) matches = rankDocuments(candidates, query, age);
  else matches = age || filters.type ? candidates.map(doc => ({ ...doc, score: 1 })) : [];

  const offset = filters.offset ?? 0;
  return {
    ages,
    results: matches.slice(offset, offset + limit),
    elapsed: Date.now() - startTime,
    count: matches.length
  };
}

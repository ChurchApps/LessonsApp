import type { SearchResult } from "./SearchHelper";

export type SearchDocument = Omit<SearchResult, "score">;

const TYPE_BOOST: Record<string, number> = {
  program: 1.5,
  study: 1.2,
  lesson: 1.0
};

const FIELD_WEIGHTS: Partial<Record<keyof SearchDocument, number>> = {
  name: 3,
  categories: 2,
  programName: 1.5,
  studyName: 1.5,
  verse: 1.5,
  bottomLine: 1,
  age: 1,
  description: 1
};

// A partial word keeps suggestions useful while typing, but must never outrank a whole word ("advent" vs "adventure").
const PREFIX_FACTOR = 0.05;
const PHRASE_FACTOR = 2;
const VERSE_MATCH = 10;
const CHAPTER_MATCH = 5;
const NAME_REF_FACTOR = 1.5;
// Each word and reference is compared with every document, so a pasted page of text would tie up the server.
const MAX_QUERY_LENGTH = 200;

const STOP_WORDS = new Set([
  "a", "an", "and", "at", "by", "for", "from", "in", "is", "of", "on", "or", "the", "to", "with"
]);

interface ScriptureRef { book: string; chapter: number; from?: number; to?: number; }

// Plurals and possessives match their singular: "miracles" and "miracle", "God's" and "God".
const singular = (word: string) => {
  if (word.length < 4 || !word.endsWith("s") || /(ss|us|is)$/.test(word)) return word;
  return word.endsWith("ies") ? word.slice(0, -3) + "y" : word.slice(0, -1);
};

export function tokenize(text: string): string[] {
  return (text || "").toLowerCase().replace(/['’]s\b/g, "").split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(singular);
}

const REFERENCE = /(?:(?<![\p{L}\p{N}:])([123])\s+)?(?<![\p{L}\p{N}])(\p{L}+)\s+(\d{1,3})(?!\d)(?:\s*:\s*(\d{1,3})(?:\s*[-–—]\s*(\d{1,3})(?![\d:]))?)?/gu;

export function scriptureRefs(text: string): ScriptureRef[] {
  return [...(text || "").toLowerCase().matchAll(REFERENCE)].map(([, number, book, chapter, from, to]) => ({
    book: (number ?? "") + singular(book),
    chapter: parseInt(chapter, 10),
    from: from ? parseInt(from, 10) : undefined,
    to: to || from ? parseInt(to || from, 10) : undefined
  }));
}

function refScore(wanted: ScriptureRef, found: ScriptureRef): number {
  const [short, long] = wanted.book.length < found.book.length ? [wanted.book, found.book] : [found.book, wanted.book];
  const sameBook = short === long || (short.length >= 3 && long.startsWith(short));
  if (!sameBook || wanted.chapter !== found.chapter) return 0;
  if (wanted.from === undefined) return VERSE_MATCH;
  if (found.from === undefined) return CHAPTER_MATCH;
  return wanted.from <= found.to! && wanted.to! >= found.from ? VERSE_MATCH : 0;
}

function scoreRefs(doc: SearchDocument, wanted: ScriptureRef[]): number {
  let total = 0;
  for (const ref of wanted) {
    let best = 0;
    for (const field of ["name", "verse", "description", "bottomLine"] as const) {
      for (const found of scriptureRefs(doc[field] ?? "")) best = Math.max(best, refScore(ref, found) * (field === "name" ? NAME_REF_FACTOR : 1));
    }
    if (!best) return 0;
    total += best;
  }
  return total;
}

const includesPhrase = (words: string[], terms: string[]) => words.some((_, i) => terms.every((term, j) => words[i + j] === term));

function scoreWords(doc: SearchDocument, terms: string[]): { score: number; matched: number } {
  const matched = new Set<string>();
  let score = 0;
  for (const [field, weight] of Object.entries(FIELD_WEIGHTS)) {
    const words = tokenize(String(doc[field as keyof SearchDocument] ?? "")).filter(w => !STOP_WORDS.has(w));
    for (const term of terms) {
      const factor = words.includes(term) ? 1 : words.some(w => w.startsWith(term)) ? PREFIX_FACTOR : 0;
      if (factor) matched.add(term);
      score += weight! * factor;
    }
    if (terms.length > 1 && includesPhrase(words, terms)) score += weight! * terms.length * PHRASE_FACTOR;
  }
  return { score, matched: matched.size };
}

// Documents matching the query, best first. `ignore` is a word already applied as a filter, such as an age.
export function rankDocuments<T extends SearchDocument>(docs: T[], query: string, ignore = ""): (T & { score: number })[] {
  query = query.slice(0, MAX_QUERY_LENGTH);
  const rank = (score: (doc: SearchDocument) => number) => docs
    .map(doc => ({ ...doc, score: score(doc) * (TYPE_BOOST[doc.type] || 1) }))
    .filter(doc => doc.score > 0)
    .sort((a, b) => b.score - a.score);

  const refs = scriptureRefs(query);
  const all = tokenize(query).filter(term => !tokenize(ignore).includes(term));
  if (refs.length) {
    const cited = rank(doc => scoreRefs(doc, refs));
    if (cited.length) return cited;
  }

  const meaningful = all.filter(term => !STOP_WORDS.has(term) && !(refs.length && /^\d+$/.test(term)));
  const terms = [...new Set(meaningful.length ? meaningful : all)];
  if (!terms.length) return [];
  // Keep the documents that match every word, or the most words when none has them all.
  const scored = new Map(docs.map(doc => [doc.id, scoreWords(doc, terms)]));
  const most = Math.max(0, ...[...scored.values()].map(s => s.matched));
  return rank(doc => { const s = scored.get(doc.id)!; return s.matched === most ? s.score : 0; });
}

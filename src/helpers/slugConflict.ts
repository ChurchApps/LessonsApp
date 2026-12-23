interface Slugged { id?: string; slug?: string; name?: string; }

// Two records under one parent sharing a slug share one URL, so only the first can ever be opened.
export function findSlugConflict<T extends Slugged>(record: Slugged, siblings: T[]): T | undefined {
  const slug = (record.slug || "").trim().toLowerCase();
  return slug ? siblings.find(s => s.id !== record.id && (s.slug || "").trim().toLowerCase() === slug) : undefined;
}

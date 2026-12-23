// Route params arrive percent-encoded, so a slug with a dash or quote mark never equals the stored one until decoded.
export function decodeSlug(param: string): string {
  try {
    return decodeURIComponent(param);
  } catch {
    return param;
  }
}

// Builds a site path from stored slugs. Plain slugs come out unchanged.
export function slugPath(...slugs: (string | undefined)[]): string {
  return "/" + slugs.map(slug => encodeURIComponent(slug || "")).join("/");
}

// The canonical path to redirect to, or null when the requested params already name it.
export function canonicalRedirect(params: string[], slugs: string[]): string | null {
  return slugs.every((slug, i) => slug === decodeSlug(params[i])) ? null : slugPath(...slugs);
}

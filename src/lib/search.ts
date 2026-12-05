/**
 * Builds the PostgREST `.or()` filter for the course search boxes.
 *
 * The search text is user input. Interpolated raw into a filter string, a
 * visitor could inject extra filter syntax (commas, parentheses, operators).
 * We keep only letters, numbers, spaces and a few harmless punctuation marks,
 * cap the length, and quote the value.
 */
export function courseSearchFilter(raw: string | null | undefined): string | null {
  const cleaned = (raw ?? "")
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\s\-'&.]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);

  if (!cleaned) return null;

  const pattern = `"%${cleaned}%"`;
  return ["title", "short_description", "category"]
    .map((column) => `${column}.ilike.${pattern}`)
    .join(",");
}

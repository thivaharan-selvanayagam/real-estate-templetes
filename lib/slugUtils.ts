// lib/slugUtils.ts

/**
 * Normalizes any neighbourhood name into an SEO-friendly URL slug.
 * e.g. "Vellore Village" -> "vellore-village"
 * e.g. "Crestwood-Springfarm-Yorkhill" -> "crestwood-springfarm-yorkhill"
 * e.g. "St. Andrew-Windfields" -> "st-andrew-windfields"
 */
export function slugifyNeighborhood(name: string): string {
  if (!name) return '';
  return name
    .toLowerCase()
    .trim()
    .replace(/['"’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

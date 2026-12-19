/** Ubah judul bagian jadi id anchor yang stabil, mis. "Tiba di California (LAX/ONT)" → "tiba-di-california-lax-ont". */
export function headingSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

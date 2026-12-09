export const ADSENSE_CLIENT = "ca-pub-1076383063911959";

export const AD_SLOTS = {
  inArticle: "4201720330",
  multiplex: "8819622193",
} as const;

// In-content ad density: first ad after ~250 words of body, then one every ~400 words.
const FIRST_AD_WORDS = 250;
const AD_GAP_WORDS = 400;

export const wordCount = (html: string) =>
  html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;

/** Section indexes to place an in-content ad after. Never after the last section or after an index in `avoid` (e.g. where a tool widget sits). */
export function adBreaks(sectionBodies: string[], avoid: number[] = []): Set<number> {
  const breaks = new Set<number>();
  let words = 0;
  sectionBodies.forEach((body, i) => {
    words += wordCount(body);
    if (i === sectionBodies.length - 1 || avoid.includes(i)) return;
    if (words >= (breaks.size ? AD_GAP_WORDS : FIRST_AD_WORDS)) {
      breaks.add(i);
      words = 0;
    }
  });
  return breaks;
}

/**
 * How each cover is shown. Most are small drawings on white, which would blur or lose their point as a
 * full-bleed photo, so a cover is printed whole on a coloured plate unless it is listed here.
 */
const KINDS: Record<string, 'photo' | 'pixels' | 'negative' | 'fine'> = {
  '/images/news/flipper-zero-cover.webp': 'photo',
  '/images/news/momentum-firmware-cover.webp': 'photo',
  // Drawn in light on black: printed as a negative, so its black doesn't make a box on the plate.
  '/images/news/scada-cover.webp': 'negative',
  // Hairlines, which need more ink to show on a small card.
  '/images/news/ai-cover.webp': 'fine',
  // 105 px wide pixel art: the only cover that can be enlarged.
  '/images/news/flip-cover.webp': 'pixels',
};
export const coverKind = (src: string) => KINDS[src] ?? 'drawing';

/** A headline's coloured ending: what follows its last colon or comma, else its last word or two. */
export function ending(title: string): string {
  const tail = title.slice(title.search(/[^:,]*$/)).trimStart();
  if (tail.length < title.length && tail.length <= 50) return tail;
  const words = title.split(' ');
  const two = words.slice(-2);
  return words.length > 2 && two[0]!.length > 2 ? two.join(' ') : words.at(-1)!;
}

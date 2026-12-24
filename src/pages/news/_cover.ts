import type { Colour } from '../../lib/colours';

type Kind = 'art' | 'ink' | 'photo' | 'pixels' | 'fine';
/**
 * How each cover is shown, and the colour of its plate. `art` keeps its own colours; `ink` is a
 * one-colour drawing, printed in black. Neighbours on /news have different colours.
 */
const COVERS: Record<string, [Kind, Colour]> = {
  // Hairlines, which need more ink to show on a small card.
  '/images/news/ai-cover.webp': ['fine', 'lime'],
  // 105 px wide pixel art: the only cover that can be enlarged.
  '/images/news/flip-cover.webp': ['pixels', 'green'],
  '/images/badges/ics-village.webp': ['art', 'pink'],
  '/images/news/secwifi-cover.webp': ['ink', 'cyan'],
  '/images/news/social-cover.webp': ['art', 'lime'],
  '/images/badges/ham-village.webp': ['art', 'green'],
  '/images/news/psy-cover.webp': ['ink', 'pink'],
  '/images/news/wifi-cover.webp': ['ink', 'cyan'],
  '/images/badges/flipper-zero-village.webp': ['art', 'lime'],
  '/images/news/momentum-firmware-cover.webp': ['photo', 'cyan'],
  '/images/news/advanced-lockpicking-cover.webp': ['art', 'green'],
  '/images/news/thickclient-cover.webp': ['art', 'pink'],
};
const cover = (src: string): [Kind, Colour] => COVERS[src] ?? [src.startsWith('/images/villages/') ? 'photo' : 'art', 'pink'];
export const coverKind = (src: string) => cover(src)[0];
export const coverColour = (src: string) => cover(src)[1];

/** A headline's coloured ending: what follows its last colon or comma, else its last word or two. */
export function ending(title: string): string {
  const tail = title.slice(title.search(/[^:,]*$/)).trimStart();
  if (tail.length < title.length && tail.length <= 50) return tail;
  const words = title.split(' ');
  const two = words.slice(-2);
  return words.length > 2 && two[0]!.length > 2 ? two.join(' ') : words.at(-1)!;
}

/** The four pop colours, for `data-colour`. A page has one; a grid of cards takes turns through all of them. */
export const COLOURS = ['lime', 'cyan', 'pink', 'green'] as const;
export type Colour = (typeof COLOURS)[number];

/** Card `i`'s colour. Each row of four starts one colour later, so no column is all one colour. */
export const turn = (i: number): Colour => COLOURS[(i + Math.floor(i / 4)) % 4]!;

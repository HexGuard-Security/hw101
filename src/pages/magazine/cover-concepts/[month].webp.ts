import { readFile } from 'node:fs/promises';
import { coverConcepts, januaryEnabled } from '../../../data/magazine';

export function getStaticPaths() {
  return januaryEnabled ? coverConcepts.map(({ id }) => ({ params: { month: id } })) : [];
}

export async function GET({ params }: { params: { month: string } }) {
  const image = await readFile(`src/assets/cover-concepts/${params.month}.webp`);
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/webp' } });
}

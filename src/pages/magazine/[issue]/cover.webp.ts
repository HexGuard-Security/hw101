import { readFile } from 'node:fs/promises';
import { issuePaths } from '../../../data/magazine';

export const getStaticPaths = issuePaths;

export async function GET() {
  const cover = await readFile('src/assets/silicon-breach-2027-01.webp');
  return new Response(new Uint8Array(cover), { headers: { 'Content-Type': 'image/webp' } });
}

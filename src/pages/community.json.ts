import { getCollection } from 'astro:content';
import { COC_VERSION } from '../data/site';

/**
 * For the hwdojo server (ADR 0010 there): the Code of Conduct that joining accepts, and the villages
 * badges can be for, newest first. Never served to the public.
 */
export const GET = async () => {
  const villages = (await getCollection('villages')).sort((a, b) => b.data.year - a.data.year || a.id.localeCompare(b.id)).map((v) => ({ slug: v.id, name: `${v.data.conference} ${v.data.year}` }));
  return new Response(JSON.stringify({ cocVersion: COC_VERSION, villages }), { headers: { 'content-type': 'application/json' } });
};

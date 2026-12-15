import { COC_VERSION } from '../data/site';

/** For the hwdojo server (ADR 0010 there): the Code of Conduct that joining accepts. Never served to the public. */
export const GET = () => new Response(JSON.stringify({ cocVersion: COC_VERSION }), { headers: { 'content-type': 'application/json' } });

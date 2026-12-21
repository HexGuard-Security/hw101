import { whoIsHere } from './api.ts';

// Share the first lookup on a page. Sign-in and join still fetch a fresh session after changes.
export const initialVisitor = whoIsHere();

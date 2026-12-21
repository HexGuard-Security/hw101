import type { whoIsHere } from '../scripts/api';

type Visitor = Awaited<ReturnType<typeof whoIsHere>>;

export function issueActions(here: Visitor, path: string, landing: boolean) {
  const next = encodeURIComponent(path);
  const preview = { text: 'Inside the issue →', href: path };
  if (here?.kind !== 'signed-in') {
    const signIn = `/sign-in?next=${next}`;
    return {
      primary: { text: 'Register free to read', href: signIn },
      secondary: landing ? { text: 'Already a member? Sign in', href: signIn } : preview,
    };
  }
  if (!here.member) {
    return {
      primary: { text: 'Finish joining HW101', href: `/join?next=${next}` },
      secondary: landing ? null : preview,
    };
  }
  if (!landing) return { primary: { text: 'Read the full issue →', href: path }, secondary: null };
  const api = `/api/community${path}`;
  return {
    primary: { text: 'Download issue (PDF)', href: `${api}/issue.pdf` },
    secondary: { text: 'Reader kit (ZIP)', href: `${api}/reader-kit.zip` },
  };
}

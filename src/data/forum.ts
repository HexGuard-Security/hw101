/** The forum's categories, as the server has them (hwdojo: packages/shared/src/forum-categories.ts). */
export const FORUM_CATEGORIES = [
  { slug: 'start-here', name: 'Start here' },
  { slug: 'badges-and-villages', name: 'Badges & villages' },
  { slug: 'teardowns-and-projects', name: 'Teardowns & projects' },
  { slug: 'help', name: 'Help' },
  { slug: 'talks-and-write-ups', name: 'Talks & write-ups' },
  { slug: 'off-topic', name: 'Off topic' },
] as const;

/** What the forum API's refusals mean, in words. */
export const FORUM_MESSAGES: Record<string, string> = {
  INVALID: 'Check the title (8 to 140 characters, one line) and the post (up to 20,000 characters).',
  NO_CATEGORY: 'Choose a category.',
  TOO_FAST: 'Wait a few seconds before posting again.',
  TOO_MANY: 'New members can start 3 threads and post 10 replies a day. That lifts after your first day and 3 posts.',
  TOO_MANY_LINKS: 'New members can put at most 2 links in a post. That lifts after your first day and 3 posts.',
  LOCKED: 'This thread is locked: no new replies.',
  NOT_FOUND: 'That post or thread is gone.',
  NOT_YOURS: 'You can only change your own posts.',
  EDIT_WINDOW_CLOSED: 'Posts can be edited for 24 hours after posting.',
  HIDDEN: 'A moderator hid this, so it can’t be edited or answered.',
  ALREADY_REPORTED: 'You’ve already reported this post. The moderators will look at it.',
  OWN_POST: 'You can’t report your own post.',
  TOO_MANY_IMAGES: 'A post can hold at most 4 images.',
  NEW_MEMBER: 'New members can’t add images yet. That lifts after your first day and 3 posts.',
  BAD_IMAGE: 'That file can’t be used. Choose a PNG, JPEG or WebP image.',
  TOO_LARGE: 'That image is over 5 MB. Choose a smaller one.',
  TOO_MANY_UPLOADS: 'You’ve added 20 images today. Please try again tomorrow.',
  NOT_MEMBER: 'Join HW101 to post.',
  SIGN_IN_REQUIRED: 'Sign in to post.',
  DISABLED: 'This account is disabled. Write to hello@hw101.me if you think this is a mistake.',
  GENERIC: 'Something went wrong. Please try again.',
};

/** The words for a refusal, a suspension included. */
export function forumMessage(body: { code?: string; until?: string | null }): string {
  if (body.code === 'SUSPENDED') {
    return body.until
      ? `You’re suspended from the forum until ${new Date(body.until).toLocaleString()}. Write to hello@hw101.me if you think this is a mistake.`
      : 'You’re suspended from the forum until a moderator lifts it. Write to hello@hw101.me if you think this is a mistake.';
  }
  return FORUM_MESSAGES[body.code ?? ''] ?? FORUM_MESSAGES.GENERIC!;
}

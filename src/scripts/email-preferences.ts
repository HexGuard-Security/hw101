/** /email-preferences: from a link in an email, turns that kind of email off without signing in. */
import { getJson, postJson } from './api.ts';

const KINDS = {
  replies: { on: 'You get an email when someone replies in a thread you posted in.', button: 'Turn off emails about replies', off: 'Emails about replies are off.' },
  digest: { on: 'You get the weekly digest every Monday.', button: 'Turn off the weekly digest', off: 'The weekly digest is off.' },
} as const;
const BAD_LINK = 'This link doesn’t work. Sign in and use your settings instead.';

const status = document.querySelector<HTMLElement>('[data-status]');
const button = document.querySelector<HTMLButtonElement>('[data-turn-off]');
const say = (text: string) => {
  if (status) status.textContent = text;
};

async function start() {
  const res = await getJson<{ kind: keyof typeof KINDS; on: boolean }>(`/api/community/email/status${location.search}`);
  const words = res.ok ? KINDS[res.body.kind] : undefined;
  if (!words) return say(res.status === 400 ? BAD_LINK : 'Something went wrong. Please try again.');
  if (!res.body.on) return say(words.off);
  say(words.on);
  if (!button) return;
  button.textContent = words.button;
  button.hidden = false;
  button.addEventListener('click', async () => {
    button.disabled = true;
    const done = await postJson(`/api/community/email/unsubscribe${location.search}`);
    button.disabled = false;
    if (!done.ok) return say('Something went wrong. Please try again.');
    button.hidden = true;
    say(words.off);
  });
}

void start();

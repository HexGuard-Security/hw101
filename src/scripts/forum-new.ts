/** /forum/new: a Member starts a thread, then lands on it. Others are sent to sign in or join first. */
import { forumMessage } from '../data/forum';
import { addImage } from './add-image.ts';
import { postJson, whoIsHere } from './api.ts';
import { showStatus } from './status.ts';

const form = document.querySelector<HTMLFormElement>('form[data-new-thread]');
const status = document.querySelector<HTMLElement>('[data-status]');
const button = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
const field = <T extends HTMLElement>(name: string) => form?.querySelector<T>(`[name="${name}"]`) ?? null;
const say = (text: string) => showStatus(status, text, text !== 'Posting…');

const wanted = new URLSearchParams(location.search).get('category');
const select = field<HTMLSelectElement>('category');
if (select && wanted && [...select.options].some((o) => o.value === wanted)) select.value = wanted;

const postBox = field<HTMLTextAreaElement>('body');
if (postBox) postBox.after(addImage(postBox));

async function start() {
  const who = await whoIsHere();
  const back = encodeURIComponent(location.pathname + location.search);
  if (who?.kind === 'signed-out') return location.replace(`/sign-in?next=${back}`);
  if (who?.kind === 'signed-in' && !who.member) return location.replace(`/join?next=${back}`);
  if (button) button.disabled = false;
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const title = field<HTMLInputElement>('title');
  const body = field<HTMLTextAreaElement>('body');
  for (const f of [title, body]) f?.removeAttribute('aria-invalid');
  if (!title?.value.trim() || title.value.trim().length < 8) {
    title?.setAttribute('aria-invalid', 'true');
    title?.focus();
    return say('A title needs at least 8 characters.');
  }
  if (!body?.value.trim()) {
    body?.setAttribute('aria-invalid', 'true');
    body?.focus();
    return say('Write something in the post.');
  }
  if (button) button.disabled = true;
  say('Posting…');
  const res = await postJson<{ url: string }>('/api/community/forum/threads', { category: select?.value, title: title.value.trim(), body: body.value });
  if (button) button.disabled = false;
  if (res.status === 201) return location.assign(res.body.url);
  say(forumMessage(res.body));
});

void start();

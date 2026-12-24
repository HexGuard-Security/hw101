/**
 * The forum's thread pages, rendered by the server the same for everyone (ADR 0010 in hwdojo). Here,
 * for this person: the reply box (or Sign in / Join), Edit and Delete on their own posts, and Report
 * on everyone else's. Nothing is built from HTML strings.
 */
import { FORUM_MESSAGES, forumMessage } from '../data/forum';
import { addImage } from './add-image.ts';
import { fresh, getJson, patchJson, postJson, whoIsHere, withoutFresh } from './api.ts';
import { showStatus } from './status.ts';

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  Object.assign(node, props);
  node.append(...children);
  return node;
};
// Back from posting or editing (see goTo): the plain address again.
const plain = withoutFresh(location.pathname + location.search + location.hash);
if (plain) history.replaceState(history.state, '', plain);
const here = encodeURIComponent(location.pathname + location.search);

interface Mine {
  id: number;
  editable: boolean;
  isOpener: boolean;
  body: string;
  title?: string;
}

/** A box to write Markdown in, with its status line; resolves the submitted text. */
function composer(opts: { label: string; submit: string; body?: string; title?: string; id: string }) {
  const status = el('p', { className: 'forum-status', role: 'status' });
  status.setAttribute('aria-live', 'polite');
  const titleInput = opts.title !== undefined ? el('input', { id: `${opts.id}-title`, value: opts.title, minLength: 8, maxLength: 140, required: true }) : null;
  const textarea = el('textarea', { id: `${opts.id}-body`, value: opts.body ?? '', maxLength: 20000, required: true });
  const button = el('button', { className: 'button primary', type: 'submit', textContent: opts.submit });
  const form = el(
    'form',
    { className: 'forum-compose', noValidate: true },
    ...(titleInput ? [el('label', { htmlFor: titleInput.id, textContent: 'Title' }), titleInput] : []),
    el('label', { htmlFor: textarea.id, textContent: opts.label }),
    textarea,
    addImage(textarea),
    el('p', { className: 'hint', textContent: 'Markdown works: **bold**, `code`, ``` for code blocks, [links](https://…).' }),
    status,
    button,
  );
  return { form, textarea, titleInput, status, button };
}

/** Loads a page of the forum as it is now: pages are cached for half a minute, and this one just changed. */
const goTo = (path: string) => location.replace(fresh(path));
/** This page again, at a post. */
const reloadAt = (postId: number) => goTo(`${location.pathname}${location.search}#post-${postId}`);

function replyBox(slot: HTMLElement, threadId: string) {
  const box = composer({ label: 'Your reply', submit: 'Post reply', id: 'reply' });
  box.form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!box.textarea.value.trim()) return void box.textarea.focus();
    box.button.disabled = true;
    showStatus(box.status, 'Posting…', false);
    const res = await postJson<{ url: string }>(`/api/community/forum/threads/${threadId}/posts`, { body: box.textarea.value });
    box.button.disabled = false;
    if (res.status === 201) return goTo(res.body.url);
    showStatus(box.status, forumMessage(res.body), true);
  });
  slot.replaceChildren(el('h2', { className: 'section-title', textContent: 'Reply' }), box.form);
}

function ownTools(post: HTMLElement, mine: Mine) {
  const tools = el('div', { className: 'post-tools' });
  if (mine.editable) {
    const edit = el('button', { type: 'button', textContent: 'Edit' });
    edit.addEventListener('click', () => {
      const body = post.querySelector<HTMLElement>('.post-body');
      if (!body) return;
      const box = composer({ label: 'Edit your post', submit: 'Save', body: mine.body, id: `edit-${mine.id}`, ...(mine.isOpener && mine.title !== undefined ? { title: mine.title } : {}) });
      const cancel = el('button', { type: 'button', className: 'forum-link-button', textContent: 'Cancel' });
      cancel.addEventListener('click', () => location.reload());
      box.form.append(cancel);
      box.form.addEventListener('submit', async (event) => {
        event.preventDefault();
        box.button.disabled = true;
        const res = await patchJson(`/api/community/forum/posts/${mine.id}`, { body: box.textarea.value, ...(box.titleInput ? { title: box.titleInput.value } : {}) });
        box.button.disabled = false;
        if (res.ok) {
          // A new title gives the thread a new address: the server redirects there.
          reloadAt(mine.id);
          return;
        }
        showStatus(box.status, forumMessage(res.body), true);
      });
      body.replaceWith(box.form);
      tools.remove();
      box.textarea.focus();
    });
    tools.append(edit);
  }
  const remove = el('button', { type: 'button', textContent: 'Delete' });
  remove.addEventListener('click', async () => {
    if (remove.dataset.confirm !== 'yes') {
      remove.dataset.confirm = 'yes';
      remove.textContent = 'Delete: click again to confirm';
      return;
    }
    const res = await fetch(`/api/community/forum/posts/${mine.id}`, { method: 'DELETE', credentials: 'same-origin' }).catch(() => null);
    if (res?.ok) reloadAt(mine.id);
    else remove.textContent = FORUM_MESSAGES.GENERIC!;
  });
  tools.append(remove);
  post.append(tools);
}

/** One dialog for every Report button. */
function reportDialog() {
  const reason = el(
    'select',
    { id: 'report-reason', name: 'reason', required: true },
    ...[
      ['spam', 'Spam or advertising'],
      ['abuse', 'Harassment or abuse'],
      ['off-topic', 'Off topic'],
      ['unsafe', 'Unsafe, or someone else’s private data'],
      ['other', 'Something else'],
    ].map(([value, label]) => el('option', { value, textContent: label })),
  );
  const note = el('textarea', { id: 'report-note', name: 'note', maxLength: 500, rows: 3 });
  const status = el('p', { className: 'forum-status', role: 'status' });
  const send = el('button', { className: 'button primary', type: 'submit', textContent: 'Send report' });
  const cancel = el('button', { className: 'button', type: 'button', textContent: 'Cancel' });
  const form = el(
    'form',
    {},
    el('h2', { id: 'report-h', textContent: 'Report this post' }),
    el('p', { textContent: 'The moderators will look at it. Your name isn’t shown to the author.' }),
    el('label', { htmlFor: reason.id, textContent: 'Why' }),
    reason,
    el('label', { htmlFor: note.id, textContent: 'Anything to add (optional)' }),
    note,
    status,
    el('div', { className: 'row' }, send, cancel),
  );
  const dialog = el('dialog', { className: 'forum-dialog' }, form);
  dialog.setAttribute('aria-labelledby', 'report-h');
  document.body.append(dialog);
  let postId = 0;
  cancel.addEventListener('click', () => dialog.close());
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    send.disabled = true;
    const res = await postJson(`/api/community/forum/posts/${postId}/report`, { reason: reason.value, ...(note.value.trim() ? { note: note.value.trim() } : {}) });
    send.disabled = false;
    showStatus(status, res.status === 201 ? 'Thanks. The moderators will look at it.' : forumMessage(res.body), res.status !== 201);
    if (res.status === 201) setTimeout(() => dialog.close(), 1500);
  });
  return (id: number) => {
    postId = id;
    form.reset();
    showStatus(status, null, false);
    dialog.showModal();
  };
}

async function start() {
  const article = document.querySelector<HTMLElement>('[data-thread]');
  if (!article) return;
  const threadId = article.dataset.thread ?? '';
  const slot = article.querySelector<HTMLElement>('[data-reply-slot]');
  const who = await whoIsHere();
  if (!who) return;
  if (who.kind === 'signed-out') {
    slot?.replaceChildren(el('p', {}, el('a', { className: 'button primary', href: `/sign-in?next=${here}`, textContent: 'Sign in to reply' }), ' Anyone can read; members can post.'));
    return;
  }
  if (!who.member) {
    slot?.replaceChildren(el('p', {}, el('a', { className: 'button primary', href: `/join?next=${here}`, textContent: 'Join HW101 to reply' })));
    return;
  }
  // A hidden thread has no slot: nobody can reply to it, but its Members can still delete their posts.
  if (slot && !article.hasAttribute('data-locked')) replyBox(slot, threadId);
  const mine = await getJson<{ posts: Mine[] }>(`/api/community/forum/mine?thread=${threadId}`);
  const own = new Map((mine.ok ? mine.body.posts : []).map((p) => [String(p.id), p]));
  const report = reportDialog();
  for (const post of article.querySelectorAll<HTMLElement>('[data-post]')) {
    const id = post.dataset.post ?? '';
    const ownPost = own.get(id);
    if (ownPost) ownTools(post, ownPost);
    else if (!post.querySelector('.post-gone')) {
      const button = el('button', { type: 'button', textContent: 'Report' });
      button.addEventListener('click', () => report(Number(id)));
      post.append(el('div', { className: 'post-tools' }, button));
    }
  }
}

void start();

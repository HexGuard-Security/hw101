/**
 * "Add image" for the forum's writing boxes: choose a file, say what it shows, and its Markdown goes
 * in where the cursor is. The server re-encodes it and removes what the camera recorded.
 */
import { forumMessage } from '../data/forum.ts';
import { showStatus } from './status.ts';

/** The Markdown for an uploaded image. The description can't break out of it. */
export function imageMarkdown(description: string, url: string): string {
  return `![${description.replace(/[[\]\\`]/g, '').replace(/\s+/g, ' ').trim()}](${url})`;
}

/** Puts a block of Markdown in the text at the cursor, on lines of its own; and where the cursor goes next. */
export function insertBlock(text: string, at: number, block: string): { text: string; cursor: number } {
  const before = text.slice(0, at);
  const after = text.slice(at);
  const head = before === '' || before.endsWith('\n\n') ? before : `${before}\n\n`;
  const put = `${head}${block}\n\n`;
  return { text: put + after.replace(/^\n+/, ''), cursor: put.length };
}

const MAX_BYTES = 5 * 1024 * 1024;

/** The button and its small form, for one textarea. Goes after it, inside the same form. */
export function addImage(textarea: HTMLTextAreaElement): HTMLElement {
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}) => Object.assign(document.createElement(tag), props);
  const id = `${textarea.id}-image`;
  const box = make('div', { className: 'add-image' });
  const open = make('button', { type: 'button', className: 'button', textContent: 'Add image' });
  const file = make('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', hidden: true });
  const details = make('div', { className: 'add-image-details', hidden: true });
  const label = make('label', { htmlFor: id, textContent: 'What does the image show?' });
  const description = make('input', { id, type: 'text', maxLength: 200, autocomplete: 'off' });
  const hint = make('p', { className: 'hint', textContent: 'For people who can’t see it. PNG, JPEG or WebP, up to 5 MB, 4 to a post. The place and camera details in a photo are removed.' });
  const add = make('button', { type: 'button', className: 'button primary', textContent: 'Add to post' });
  const cancel = make('button', { type: 'button', className: 'forum-link-button', textContent: 'Cancel' });
  const status = make('p', { className: 'forum-status', role: 'status' });
  status.setAttribute('aria-live', 'polite');
  details.append(label, description, hint, add, cancel);
  box.append(open, file, details, status);

  const close = () => {
    details.hidden = true;
    open.hidden = false;
    file.value = '';
    description.value = '';
  };
  open.addEventListener('click', () => file.click());
  file.addEventListener('change', () => {
    const chosen = file.files?.[0];
    if (!chosen) return;
    if (chosen.size > MAX_BYTES) {
      close();
      showStatus(status, forumMessage({ code: 'TOO_LARGE' }), true);
      return;
    }
    showStatus(status, null, false);
    open.hidden = true;
    details.hidden = false;
    description.focus();
  });
  cancel.addEventListener('click', () => {
    close();
    showStatus(status, null, false);
    open.focus();
  });
  // Enter in the description adds the image; it never sends the post around it.
  description.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    add.click();
  });
  add.addEventListener('click', async () => {
    const chosen = file.files?.[0];
    if (!chosen) return;
    if (!description.value.trim()) {
      showStatus(status, 'Say in a few words what the image shows.', true);
      description.focus();
      return;
    }
    add.disabled = true;
    showStatus(status, 'Uploading…', false);
    const res = await fetch('/api/community/forum/images', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/octet-stream' }, body: chosen }).catch(() => null);
    const body = ((await res?.json().catch(() => null)) ?? {}) as { url?: string; code?: string };
    add.disabled = false;
    if (res?.status !== 201 || !body.url) {
      showStatus(status, forumMessage(body), true);
      return;
    }
    const next = insertBlock(textarea.value, textarea.selectionEnd ?? textarea.value.length, imageMarkdown(description.value, body.url));
    textarea.value = next.text;
    close();
    showStatus(status, 'Image added to your post.', false);
    textarea.focus();
    textarea.setSelectionRange(next.cursor, next.cursor);
  });
  return box;
}

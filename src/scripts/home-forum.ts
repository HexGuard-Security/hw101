/** The home page's "Latest on the forum": a plain link to /forum until the server's latest threads arrive. */
import { getJson } from './api.ts';

const slot = document.querySelector<HTMLElement>('[data-forum-recent]');
if (slot) {
  const res = await getJson<{ threads: { title: string; url: string; replies: number }[] }>('/api/community/forum/recent');
  if (res.ok && res.body.threads.length) {
    const list = document.createElement('ol');
    list.className = 'recent-threads';
    for (const t of res.body.threads) {
      const li = document.createElement('li');
      const a = Object.assign(document.createElement('a'), { href: t.url, textContent: t.title });
      const meta = Object.assign(document.createElement('span'), { className: 'muted', textContent: ` · ${t.replies} ${t.replies === 1 ? 'reply' : 'replies'}` });
      li.append(a, meta);
      list.append(li);
    }
    slot.querySelector('[data-forum-list]')?.replaceChildren(list);
  }
}

// Each thumbnail is also a local image link for readers without JavaScript.
for (const gallery of document.querySelectorAll<HTMLElement>('[data-gallery]')) {
  const dialog = gallery.querySelector('dialog')!;
  if (typeof dialog.showModal !== 'function') continue;
  const links = Array.from(gallery.querySelectorAll<HTMLAnchorElement>('[data-image]'));
  const frame = dialog.querySelector<HTMLElement>('[data-full]')!;
  const caption = dialog.querySelector<HTMLElement>('[data-caption]')!;
  let index = 0;
  function show(target: number) {
    index = (target + links.length) % links.length;
    const link = links[index]!;
    const alt = link.querySelector('img')!.alt;
    const image = new Image();
    image.alt = alt;
    image.src = link.href;
    frame.replaceChildren(image);
    caption.textContent = (index + 1) + ' / ' + links.length + ' · ' + alt;
  }
  links.forEach((link, i) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(i);
      dialog.showModal();
    });
  });
  dialog.querySelector('[data-close]')!.addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-prev]')!.addEventListener('click', () => show(index - 1));
  dialog.querySelector('[data-next]')!.addEventListener('click', () => show(index + 1));
  dialog.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight') show(index + 1);
    if (event.key === 'ArrowLeft') show(index - 1);
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  let start: Touch | undefined;
  frame.addEventListener('touchstart', (event) => {
    start = event.touches.length === 1 ? event.touches[0] : undefined;
  }, { passive: true });
  frame.addEventListener('touchend', (event) => {
    const end = event.changedTouches[0];
    if (!start || !end) return;
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50, 1.5 * Math.abs(dy))) show(index + (dx < 0 ? 1 : -1));
    start = undefined;
  }, { passive: true });
}

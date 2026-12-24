/** Shows a message in a page's status box (or clears it), marking errors so they don't look like news. */
export function showStatus(box: HTMLElement | null | undefined, text: string | null, error: boolean): void {
  if (!box) return;
  if (text && error) box.dataset.state = 'error';
  else delete box.dataset.state;
  box.textContent = text ?? '';
}

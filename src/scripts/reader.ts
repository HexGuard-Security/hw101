import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from 'pdfjs-dist';

const dialog = document.querySelector<HTMLDialogElement>('#reader')!;
const get = <T extends HTMLElement = HTMLButtonElement>(selector:string) => dialog.querySelector<T>(selector)!;
const stage = get<HTMLElement>('#stage');
const book = get<HTMLElement>('#book');
const status = get<HTMLElement>('output');
const chapters = get<HTMLElement>('#chapters');
const layout = get<HTMLSelectElement>('select');
const input = get<HTMLInputElement>('input');
const narrow = matchMedia('(max-width:800px)');
let pdf: PDFDocumentProxy | undefined;
let task: PDFDocumentLoadingTask | undefined;
let page = 1;
let zoom = false;
let busy = false;
let generation = 0;
let ratio = 794 / 1122;

function sidebar(show:boolean) {
  chapters.hidden = !show;
  get('#contents').setAttribute('aria-expanded', String(show));
}

function fit() {
  const aspect = ratio * (book.classList.contains('spread') ? 2 : 1);
  const height = Math.min(stage.clientHeight - 20, (stage.clientWidth - 16) / aspect) * (zoom ? 2 : 1);
  book.style.height = height + 'px';
  book.style.width = height * aspect + 'px';
}
new ResizeObserver(fit).observe(stage);

async function renderPage(doc:PDFDocumentProxy, number:number) {
  const sheet = await doc.getPage(number);
  const base = sheet.getViewport({scale:1});
  const viewport = sheet.getViewport({scale:2200 / base.height});
  const canvas = document.createElement('canvas');
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  canvas.setAttribute('aria-label', 'Page ' + number);
  await sheet.render({canvas, viewport}).promise;
  sheet.cleanup();
  return canvas;
}

// Turn the outgoing sheet around its binding, revealing the new spread beneath it.
async function turn(previous: Element[], forward:boolean) {
  const angle = forward ? -1 : 1;
  const spread = previous.length === 2;
  const leaf = previous[forward ? previous.length-1 : 0];
  const back = book.children[forward ? 0 : previous.length-1] as HTMLElement;
  previous.forEach((sheet,i) => {
    Object.assign((sheet as HTMLElement).style, {
      position:'absolute', top:'0', width:spread?'50%':'100%', left:i?'50%':'0',
      transformOrigin: forward?'left':'right', pointerEvents:'none',
    });
    book.append(sheet);
  });
  const shadow = {transform:`rotateY(${angle*89}deg) skewY(${angle*2}deg)`,filter:'brightness(.58)'};
  const flat = {transform:'rotateY(0deg)',filter:'brightness(1)'};
  await leaf.animate([flat,shadow],{duration:210,easing:'ease-in',fill:'forwards'}).finished;
  leaf.remove();
  if (spread) {
    back.style.transformOrigin = forward?'right':'left';
    back.style.zIndex = '1';
    await back.animate([{...shadow,transform:`rotateY(${-angle*89}deg) skewY(${-angle*2}deg)`},flat],
      {duration:240,easing:'ease-out'}).finished;
    back.style.zIndex = '';
    previous.forEach(sheet => sheet.remove());
  }
}

async function show(target:number, animate=false) {
  if (!pdf || busy || target < 1 || target > pdf.numPages) return;
  const id = generation;
  const spread = layout.value === '2';
  const start = spread && target > 1 ? target - target%2 : target;
  const pair = spread && start > 1 && start < pdf.numPages;
  busy = true;
  layout.disabled = true;
  status.textContent = 'Loading…';
  try {
    const sheets = await Promise.all((pair ? [start,start+1] : [start]).map(n => renderPage(pdf!,n)));
    if (id !== generation) return;
    const forward = start > page;
    const previous = Array.from(book.children);
    const sameSize = book.childElementCount === sheets.length;
    page = start;
    ratio = sheets[0].width / sheets[0].height;
    book.replaceChildren(...sheets);
    book.classList.toggle('spread', pair);
    fit();
    stage.scrollTo(0,0);
    input.value = String(page);
    get('#prev').disabled = page === 1;
    get('#next').disabled = page + sheets.length > pdf.numPages;
    for (const link of chapters.querySelectorAll('button')) {
      if (+link.value >= page && +link.value < page+sheets.length) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    status.textContent = '';
    if (animate && previous.length && !zoom && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (sameSize) await turn(previous,forward);
      else book.animate([{opacity:.3,transform:'rotateY(20deg)'},{opacity:1,transform:'none'}],320);
    }
  } catch {
    if (id === generation) status.textContent = 'Couldn’t display this page. Try again or download the PDF.';
  } finally {
    if (id === generation) busy = layout.disabled = false;
  }
}

async function openReader() {
  dialog.showModal();
  get('#prev').disabled = get('#next').disabled = true;
  sidebar(!narrow.matches);
  layout.value = narrow.matches ? '1' : '2';
  status.textContent = 'Opening issue…';
  const id = ++generation;
  try {
    const library = await import('pdfjs-dist');
    if (id !== generation) return;
    library.GlobalWorkerOptions.workerSrc = worker;
    task = library.getDocument({url:'/api/community' + dialog.dataset.path + '/issue.pdf'});
    const doc = await task.promise;
    if (id !== generation) return;
    pdf = doc;
    input.max = String(doc.numPages);
    await show(1);
  } catch {
    if (id === generation) status.textContent = 'Couldn’t open the issue. Check your connection and sign in again.';
  }
}

document.querySelector('[data-issue] .primary')?.addEventListener('click', event => {
  if ((event.currentTarget as HTMLAnchorElement).hash !== '#reader') return;
  event.preventDefault();
  void openReader();
});
dialog.onclose = () => {
  generation++;
  void task?.destroy();
  task = pdf = undefined;
  book.replaceChildren();
  zoom = busy = layout.disabled = false;
  get('#zoom').setAttribute('aria-pressed','false');
};
get('#close-reader').onclick = () => dialog.close();
get('#contents').onclick = () => sidebar(!!chapters.hidden);
chapters.querySelectorAll('button').forEach(link => link.onclick = () => {
  if (narrow.matches) sidebar(false);
  void show(+link.value);
});
layout.onchange = () => void show(page);
get('form').onsubmit = event => { event.preventDefault(); void show(+input.value); input.blur(); };
get('#zoom').onclick = () => {
  zoom = !zoom;
  get('#zoom').setAttribute('aria-pressed',String(zoom));
  fit();
};
get('#prev').onclick = () => void show(page-1,true);
get('#next').onclick = () => void show(page+book.childElementCount,true);
dialog.onkeydown = event => {
  if ((event.target as Element).matches('input,select') || zoom) return;
  if (event.key === 'ArrowLeft') get('#prev').click();
  if (event.key === 'ArrowRight') get('#next').click();
};
let x = 0;
stage.ontouchstart = e => { x = e.touches[0].clientX; };
stage.ontouchend = e => {
  const dx = e.changedTouches[0].clientX - x;
  if (!zoom && Math.abs(dx)>55) get(dx>0 ? '#prev' : '#next').click();
};

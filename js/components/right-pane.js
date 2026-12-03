/* ============================================================
   right-pane.js — ZA Right pane markup
   css/za-design-system/right-pane.css
   ============================================================ */

import { button } from './button.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const PANE_CLOSE = `
  <svg viewBox="0 0 8 8" fill="none" aria-hidden="true">
    <path d="M0.5 0.5L7.5 7.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.5 0.5L0.5 7.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

const PANE_BACK = `
  <svg viewBox="0 0 6 11" fill="none" aria-hidden="true">
    <path d="M5.08579 0.5L0.792894 4.79289C0.402369 5.18342 0.402369 5.81658 0.792893 6.20711L5.08579 10.5" stroke="currentColor" stroke-linecap="round"/>
  </svg>`;

let uid = 0;

/** Matches --za-right-pane-motion duration in right-pane.css */
const RIGHT_PANE_MOTION_MS = 280;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Slide a right pane / overlay open or closed (right → left on open).
 * `root` is the element that receives `.is-open` and `[hidden]` (backdrop, host, or pane).
 *
 * @param {HTMLElement} root
 * @param {boolean} open
 * @param {object} [opts]
 * @param {HTMLElement|null} [opts.paneEl] — pane that transitions transform (defaults to root or child)
 * @param {(open: boolean) => void} [opts.onOpenChange]
 * @param {() => void} [opts.onOpened] — after enter starts (focus, etc.)
 * @param {() => void} [opts.onClosed] — after exit finishes (reset state, etc.)
 */
export function setRightPaneOpen(root, open, {
  paneEl = null,
  onOpenChange,
  onOpened,
  onClosed,
} = {}) {
  if (!root) return;

  const pane =
    paneEl ||
    (root.classList.contains('za-right-pane') ? root : root.querySelector('.za-right-pane'));
  const motionEl = pane || root;

  if (open) {
    root.hidden = false;
    root.setAttribute('aria-hidden', 'false');
    /* Force layout so the closed transform is painted before opening. */
    void motionEl?.offsetWidth;
    requestAnimationFrame(() => {
      root.classList.add('is-open');
      if (pane && pane !== root) pane.classList.add('is-open');
      onOpenChange?.(true);
      onOpened?.();
    });
    return;
  }

  const wasOpen = root.classList.contains('is-open') || !root.hidden;
  root.classList.remove('is-open');
  if (pane && pane !== root) pane.classList.remove('is-open');
  root.setAttribute('aria-hidden', 'true');

  const finish = () => {
    if (root.classList.contains('is-open')) return;
    root.hidden = true;
    onOpenChange?.(false);
    onClosed?.();
  };

  if (!wasOpen) {
    finish();
    return;
  }

  if (prefersReducedMotion() || !motionEl) {
    finish();
    return;
  }

  let done = false;
  const complete = () => {
    if (done) return;
    done = true;
    motionEl.removeEventListener('transitionend', onEnd);
    finish();
  };
  const onEnd = (event) => {
    if (event.target !== motionEl) return;
    if (event.propertyName && event.propertyName !== 'transform') return;
    complete();
  };
  motionEl.addEventListener('transitionend', onEnd);
  window.setTimeout(complete, RIGHT_PANE_MOTION_MS + 80);
}

/**
 * @param {object} opts
 * @param {'s'|'m'|'l'} [opts.size]
 * @param {string} [opts.title]
 * @param {string} [opts.description]
 * @param {boolean} [opts.showDescription]
 * @param {boolean} [opts.showBack]
 * @param {string} [opts.body]
 * @param {Array<{label:string, primary?:boolean}>} [opts.actions]
 * @param {string} [opts.cls]
 */
export function rightPane({
  size = 'm',
  title = 'Heading Text',
  description = 'Description Text',
  showDescription = true,
  showBack = false,
  body = '',
  actions = [
    { label: 'Cancel', primary: false },
    { label: 'OK', primary: true },
  ],
  cls = '',
} = {}) {
  const titleId = `za-right-pane-title-${++uid}`;
  const descId = showDescription ? `${titleId}-desc` : '';
  const extra = cls ? ` ${cls}` : '';
  const actionBtns = actions.map((a) =>
    button({ label: a.label, primary: !!a.primary, icon: false })
  ).join('');

  return `
    <aside class="za-right-pane za-right-pane--${esc(size)}${extra}" role="complementary" aria-labelledby="${esc(titleId)}"${descId ? ` aria-describedby="${esc(descId)}"` : ''}>
      <header class="za-right-pane__header">
        <div class="za-right-pane__heading">
          <div class="za-right-pane__title-row">
            ${showBack ? `<button type="button" class="za-right-pane__back" aria-label="Back">${PANE_BACK}</button>` : ''}
            <h2 class="za-right-pane__title" id="${esc(titleId)}">${esc(title)}</h2>
          </div>
          ${showDescription ? `<p class="za-right-pane__desc" id="${esc(descId)}">${esc(description)}</p>` : ''}
        </div>
        <button type="button" class="za-right-pane__close" aria-label="Close" data-pane-close>${PANE_CLOSE}</button>
      </header>
      <div class="za-right-pane__body">${body}</div>
      <footer class="za-right-pane__footer">${actionBtns}</footer>
    </aside>`;
}

/**
 * Right pane overlay docked to the viewport edge.
 * @returns {{ open: Function, close: Function, el: HTMLElement, paneEl: Element|null, isOpen: boolean }}
 */
export function createRightPane(opts = {}) {
  const {
    closeOnBackdrop = true,
    exitMs = 200,
    onOpenChange = () => {},
    actions = [
      { label: 'Cancel', primary: false },
      { label: 'OK', primary: true },
    ],
    ...markupOpts
  } = opts;

  const backdrop = document.createElement('div');
  backdrop.className = 'za-right-pane-backdrop';
  backdrop.hidden = true;
  backdrop.setAttribute('aria-hidden', 'true');
  backdrop.innerHTML = rightPane({ ...markupOpts, actions });
  document.body.appendChild(backdrop);

  const paneEl = backdrop.querySelector('.za-right-pane');
  let open = false;
  void exitMs; /* reserved for callers; motion uses setRightPaneOpen */
  function setOpen(next) {
    if (next === open) return;
    open = next;
    setRightPaneOpen(backdrop, next, {
      paneEl,
      onOpenChange: (value) => onOpenChange(value),
      onOpened: () => {
        requestAnimationFrame(() => {
          paneEl?.querySelector('button, input, textarea, [tabindex]')?.focus?.();
        });
      },
    });
  }

  function close() {
    if (!open) return;
    setOpen(false);
  }

  function openPane() {
    setOpen(true);
  }

  backdrop.querySelector('[data-pane-close]')?.addEventListener('click', close);

  const footerBtns = backdrop.querySelectorAll('.za-right-pane__footer .za-btn');
  footerBtns.forEach((btn, i) => {
    const action = actions[i];
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof action?.onClick === 'function') action.onClick({ close, el: backdrop, paneEl, action });
      else close();
    });
  });

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop && closeOnBackdrop) close();
  });

  document.addEventListener('keydown', (e) => {
    if (open && e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  });

  return {
    open: openPane,
    close,
    el: backdrop,
    paneEl,
    get isOpen() { return open; },
  };
}

/* ============================================================
   dialog.js — ZA Dialog markup + createDialog()
   Figma: 2610:3634 · css/za-design-system/dialog.css
   ============================================================ */

import { button } from './button.js';
import { bindFocusTrap, focusFirst, restoreFocus } from './a11y.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const CLOSE_ICON = `
  <svg viewBox="0 0 8 8" fill="none" aria-hidden="true">
    <path d="M0.5 0.5L7.5 7.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.5 0.5L0.5 7.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

let uid = 0;

/**
 * Static dialog markup (showcase + createDialog).
 * @param {object} opts
 * @param {string} [opts.title]
 * @param {string} [opts.description]
 * @param {boolean} [opts.showDescription]
 * @param {string} [opts.body]
 * @param {string|null} [opts.width]
 * @param {string|null} [opts.height]
 * @param {Array<{label:string, primary?:boolean}>} [opts.actions]
 * @param {string} [opts.titleId]
 * @param {string} [opts.cls]
 */
export function dialog({
  title = 'Popup heading',
  description = 'Descrption Text',
  showDescription = true,
  body = '',
  width = null,
  height = null,
  actions = [
    { label: 'Cancel', primary: false },
    { label: 'OK', primary: true },
  ],
  titleId = `za-dialog-title-${++uid}`,
  descId = '',
  cls = '',
} = {}) {
  const styleVars = [
    width ? `--za-dialog-width: ${width}` : null,
    height ? `--za-dialog-height: ${height}` : null,
  ].filter(Boolean).join('; ');
  const styleAttr = styleVars ? ` style="${esc(styleVars)}"` : '';
  const extra = cls ? ` ${cls}` : '';
  const describedId = showDescription ? (descId || `${titleId}-desc`) : '';
  const actionBtns = actions.map((a) =>
    button({ label: a.label, primary: !!a.primary, icon: false })
  ).join('');
  const footer = actions.length
    ? `<footer class="za-dialog__footer">${actionBtns}</footer>`
    : '';

  return `
    <div class="za-dialog${extra}" role="dialog" aria-modal="true" aria-labelledby="${esc(titleId)}"${describedId ? ` aria-describedby="${esc(describedId)}"` : ''}${styleAttr}>
      <header class="za-dialog__header">
        <div class="za-dialog__heading">
          <h2 class="za-dialog__title" id="${esc(titleId)}">${esc(title)}</h2>
          ${showDescription ? `<p class="za-dialog__desc" id="${esc(describedId)}">${esc(description)}</p>` : ''}
        </div>
        <button type="button" class="za-dialog__close" aria-label="Close" data-dialog-close>${CLOSE_ICON}</button>
      </header>
      <div class="za-dialog__body">${body}</div>
      ${footer}
    </div>`;
}

/**
 * Position an anchored dialog near a trigger control.
 * @param {HTMLElement} dialogEl
 * @param {Element} anchor
 * @param {object} [opts]
 * @param {'below-end'|'below-start'|'below-after'|'start'} [opts.placement]
 *   below-end — below trigger, dialog end-aligned with trigger end
 *   below-start — below trigger, dialog start-aligned with trigger start
 *   below-after — below trigger, dialog starts at trigger's right edge (2px gap)
 *   start — to the start/left of the trigger (right-pane inline popups)
 */
export function positionAnchoredDialog(dialogEl, anchor, { placement = 'below-end' } = {}) {
  if (!dialogEl || !anchor) return;
  const gap = placement === 'below-after' || placement === 'below-start' ? 2 : 8;
  const pad = 8;
  const r = anchor.getBoundingClientRect();
  const dw = dialogEl.getBoundingClientRect().width || dialogEl.offsetWidth || 360;
  const dh = dialogEl.getBoundingClientRect().height || dialogEl.offsetHeight || 240;

  let left;
  let top;

  if (placement === 'start') {
    left = r.left - dw - gap;
    top = r.top;
    if (left < pad) {
      left = Math.min(r.right + gap, window.innerWidth - dw - pad);
      if (left < pad) left = pad;
    }
  } else if (placement === 'below-after') {
    left = r.right + gap;
    top = r.bottom + gap;
  } else if (placement === 'below-start') {
    left = r.left;
    top = r.bottom + gap;
  } else {
    left = r.right - dw;
    top = r.bottom + gap;
  }

  if (placement === 'below-end') {
    if (left + dw > window.innerWidth - pad) {
      left = window.innerWidth - dw - pad;
    }
  } else {
    if (left < pad) left = pad;
    if (left + dw > window.innerWidth - pad) {
      left = Math.max(pad, window.innerWidth - dw - pad);
    }
  }

  if (top + dh > window.innerHeight - pad) {
    top = Math.max(pad, window.innerHeight - dh - pad);
  }
  if (top < pad) top = pad;

  dialogEl.style.left = `${Math.round(left)}px`;
  dialogEl.style.top = `${Math.round(top)}px`;
}

/**
 * Modal dialog with backdrop.
 * @param {object} opts
 * @param {boolean} [opts.anchored]  position near the element passed to open(anchor)
 * @param {'below-end'|'below-start'|'below-after'|'start'} [opts.placement]
 * @returns {{ open: Function, close: Function, el: HTMLElement, dialogEl: Element|null }}
 */
export function createDialog(opts = {}) {
  const {
    closeOnBackdrop = true,
    anchored = false,
    placement = 'below-end',
    onOpenChange = () => {},
    actions = [
      { label: 'Cancel', primary: false },
      { label: 'OK', primary: true },
    ],
    ...markupOpts
  } = opts;

  const backdrop = document.createElement('div');
  backdrop.className = `za-dialog-backdrop${anchored ? ' za-dialog-backdrop--anchored' : ''}`;
  backdrop.hidden = true;
  backdrop.inert = true;

  const cls = [markupOpts.cls, anchored ? 'za-dialog--anchored' : ''].filter(Boolean).join(' ');
  backdrop.innerHTML = dialog({ ...markupOpts, actions, cls });
  document.body.appendChild(backdrop);

  const dialogEl = backdrop.querySelector('.za-dialog');
  let open = false;
  let anchorEl = null;
  let lastFocus = null;

  bindFocusTrap(backdrop, () => open);

  function setOpen(next) {
    open = next;
    backdrop.hidden = !next;
    backdrop.inert = !next;
    if (!next) anchorEl = null;
    onOpenChange(next);
  }

  function close() {
    if (!open) return;
    setOpen(false);
    restoreFocus(lastFocus);
    lastFocus = null;
  }

  function reposition() {
    if (!open || !anchored || !anchorEl || !dialogEl) return;
    positionAnchoredDialog(dialogEl, anchorEl, { placement });
  }

  /**
   * @param {Element} [anchor]  required when anchored — trigger control
   */
  function openDialog(anchor) {
    if (anchored) {
      anchorEl = anchor || null;
      if (!anchorEl) return;
    }
    lastFocus = document.activeElement;
    setOpen(true);
    requestAnimationFrame(() => {
      reposition();
      requestAnimationFrame(() => {
        reposition();
        focusFirst(dialogEl);
      });
    });
  }

  backdrop.querySelector('[data-dialog-close]')?.addEventListener('click', close);

  const footerBtns = backdrop.querySelectorAll('.za-dialog__footer .za-btn');
  footerBtns.forEach((btn, i) => {
    const action = actions[i];
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof action?.onClick === 'function') action.onClick({ close, el: backdrop, dialogEl, action });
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

  if (anchored) {
    window.addEventListener('resize', reposition);
  }

  return {
    open: openDialog,
    close,
    reposition,
    el: backdrop,
    dialogEl,
    get isOpen() { return open; },
  };
}

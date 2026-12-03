/* ============================================================
   alert.js — Alert dialog (Figma 2603:5058)
   Usage:
     import { createAlertDialog } from './components/alert.js';
     const alert = createAlertDialog({ title, description, bodyHtml, actions });
     alert.open();
   ============================================================ */

import { bindFocusTrap, focusFirst, restoreFocus } from './a11y.js';

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const ALERT_ICON = `
  <svg class="za-alert__icon" viewBox="0 0 41 37" fill="none" aria-hidden="true">
    <path d="M17.0361 3C18.5758 0.333475 22.4243 0.333475 23.9639 3L39.1191 29.25C40.6587 31.9167 38.7345 35.25 35.6553 35.25H5.34473C2.26552 35.25 0.341261 31.9167 1.88086 29.25L17.0361 3Z" stroke="currentColor" stroke-width="2"/>
    <path d="M20 13V24" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <circle cx="20" cy="27" r="1" fill="currentColor"/>
  </svg>`;

let uid = 0;

function actionButton({ label, primary = false, danger = false, dataAction }) {
  const variant = danger
    ? 'za-btn--danger'
    : primary
      ? 'za-btn--primary'
      : 'za-btn--secondary';
  return `
    <button type="button" class="za-btn ${variant}" data-alert-action="${esc(dataAction)}">
      <span class="za-btn__label">${esc(label)}</span>
    </button>`;
}

/**
 * Static alert markup (also usable in #/components showcase).
 * @param {object} opts
 * @param {string} [opts.title]
 * @param {string} [opts.description]
 * @param {string} [opts.bodyHtml]  — extra content inside .za-alert__copy
 * @param {Array<{label:string, primary?:boolean}>} [opts.actions]
 * @param {string} [opts.titleId]
 */
export function alertMarkup({
  title = 'Alert Message',
  description = '',
  bodyHtml = '',
  actions = [
    { label: 'No', primary: false },
    { label: 'Yes', primary: true },
  ],
  titleId = `za-alert-title-${++uid}`,
  descId = '',
} = {}) {
  const actionBtns = actions
    .map((a, i) => actionButton({
      label: a.label,
      primary: !!a.primary,
      danger: !!a.danger,
      dataAction: a.id || String(i),
    }))
    .join('');
  const describedId = description ? (descId || `${titleId}-desc`) : '';

  return `
    <div class="za-alert" role="alertdialog" aria-modal="true" aria-labelledby="${esc(titleId)}"${describedId ? ` aria-describedby="${esc(describedId)}"` : ''}>
      <div class="za-alert__inner">
        <div class="za-alert__main">
          ${ALERT_ICON}
          <div class="za-alert__copy">
            <h2 class="za-alert__title" id="${esc(titleId)}">${esc(title)}</h2>
            ${description ? `<p class="za-alert__desc" id="${esc(describedId)}">${esc(description)}</p>` : ''}
            ${bodyHtml || ''}
          </div>
        </div>
        <div class="za-alert__actions">${actionBtns}</div>
      </div>
    </div>`;
}

/**
 * Modal alert with backdrop. Returns { open, close, el, alertEl }.
 * Action onClick receives { close, el, action }.
 */
export function createAlertDialog({
  title = 'Alert Message',
  description = '',
  bodyHtml = '',
  actions = [
    { label: 'No', primary: false },
    { label: 'Yes', primary: true },
  ],
  closeOnBackdrop = true,
  onOpenChange = () => {},
} = {}) {
  const backdrop = document.createElement('div');
  backdrop.className = 'za-dialog-backdrop';
  backdrop.hidden = true;
  backdrop.inert = true;
  backdrop.innerHTML = alertMarkup({ title, description, bodyHtml, actions });
  document.body.appendChild(backdrop);

  const alertEl = backdrop.querySelector('.za-alert');
  let open = false;
  let lastFocus = null;

  bindFocusTrap(backdrop, () => open);

  function setOpen(next) {
    open = next;
    backdrop.hidden = !next;
    backdrop.inert = !next;
    onOpenChange(next);
  }

  function close() {
    if (!open) return;
    setOpen(false);
    restoreFocus(lastFocus);
    lastFocus = null;
  }

  function openDialog() {
    lastFocus = document.activeElement;
    setOpen(true);
    requestAnimationFrame(() => focusFirst(alertEl));
  }

  actions.forEach((a, i) => {
    const key = a.id || String(i);
    const btn = backdrop.querySelector(`[data-alert-action="${key}"]`);
    btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const api = { close, el: backdrop, alertEl, action: a };
      if (typeof a.onClick === 'function') a.onClick(api);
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
    open: openDialog,
    close,
    el: backdrop,
    alertEl,
    get isOpen() { return open; },
  };
}

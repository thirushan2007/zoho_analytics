/* ============================================================
   a11y.js — Shared accessibility helpers for DS components
   Keyboard focus trap, ids, and visible-focus utilities.
   ============================================================ */

export const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

let uid = 0;

/** Unique id for aria-labelledby / describedby wiring. */
export function nextId(prefix = 'za') {
  return `${prefix}-${++uid}`;
}

export function isVisible(el) {
  if (!(el instanceof Element)) return false;
  if (el.hidden || el.closest('[hidden]')) return false;
  const style = getComputedStyle(el);
  return style.display !== 'none' && style.visibility !== 'hidden';
}

/** Focusable, visible descendants of `root`. */
export function getFocusable(root) {
  if (!root) return [];
  return [...root.querySelectorAll(FOCUSABLE_SELECTOR)].filter(isVisible);
}

/**
 * Trap Tab inside `container`. Call from a keydown listener.
 * @param {Element} container
 * @param {KeyboardEvent} event
 */
export function trapFocus(container, event) {
  if (!container || event.key !== 'Tab') return;
  const nodes = getFocusable(container);
  if (!nodes.length) {
    event.preventDefault();
    return;
  }
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  const active = document.activeElement;
  if (event.shiftKey && (active === first || !container.contains(active))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (active === last || !container.contains(active))) {
    event.preventDefault();
    first.focus();
  }
}

/**
 * Bind a keydown trap while `isActive()` is true.
 * @returns {() => void} unbind
 */
export function bindFocusTrap(container, isActive = () => true) {
  const onKey = (event) => {
    if (isActive()) trapFocus(container, event);
  };
  container.addEventListener('keydown', onKey);
  return () => container.removeEventListener('keydown', onKey);
}

export function focusFirst(container) {
  const nodes = getFocusable(container);
  nodes[0]?.focus?.();
  return nodes[0] || null;
}

/** Restore focus to `el` if it is still in the document. */
export function restoreFocus(el) {
  if (el instanceof Element && el.isConnected) el.focus();
}

/**
 * App-wide a11y wiring (toggle aria-checked, skip-link target).
 * Idempotent.
 */
export function initA11y(root = document) {
  if (root.documentElement?.dataset.zaA11y === '1' || root.dataset?.zaA11y === '1') return;
  if (root.documentElement) root.documentElement.dataset.zaA11y = '1';
  else if (root.dataset) root.dataset.zaA11y = '1';

  const doc = root.documentElement ? root : document;

  doc.addEventListener('change', (event) => {
    const input = event.target;
    if (input?.matches?.('.za-toggle__input')) {
      input.setAttribute('aria-checked', String(input.checked));
    }
    if (input?.matches?.('[role="menuitemcheckbox"] .za-checkbox__input, .popup-menu__option--data .za-checkbox__input')) {
      const row = input.closest('[role="menuitemcheckbox"]');
      row?.setAttribute('aria-checked', String(input.checked));
    }
  });
}

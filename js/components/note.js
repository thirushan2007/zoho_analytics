/* ============================================================
   note.js — ZA Note markup
   Figma: 6718:52737 · css/za-design-system/note.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const INFO_GLYPH = `
  <svg class="za-note__icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M8 16c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zM8 1c-3.86 0-7 3.14-7 7s3.14 7 7 7 7-3.14 7-7-3.14-7-7-7z"/>
    <path d="M7.99 12.72c-0.28 0-0.5-0.22-0.5-0.5v-4.91c0-0.28 0.22-0.5 0.5-0.5s0.5 0.22 0.5 0.5v4.91c0 0.28-0.22 0.5-0.5 0.5z"/>
    <path d="M7.99 5.52c-1.060 0-1.060-1.65 0-1.65s1.060 1.65 0 1.65z"/>
  </svg>`;

/** Figma Close (1515:3388) — 8×8 */
const NOTE_CLOSE = `
  <svg viewBox="0 0 8 8" fill="none" aria-hidden="true">
    <path d="M0 0L8 8M8 0L0 8" stroke="currentColor" stroke-linecap="round"/>
  </svg>`;

function noteDismissBtn() {
  return `<button type="button" class="za-note__close" data-za-note-dismiss aria-label="Dismiss">${NOTE_CLOSE}</button>`;
}

function noteShell(stateClass, extra, role, dismissible, inner) {
  const dismissMod = dismissible ? ' za-note--dismissible' : '';
  const close = dismissible ? noteDismissBtn() : '';
  return `
    <div class="za-note ${stateClass}${dismissMod}${extra}" role="${role}">
      <div class="za-note__content">${inner}</div>
      ${close}
    </div>`;
}

/**
 * @param {object}  [opts]
 * @param {'default'|'success'|'error'} [opts.state]
 * @param {boolean} [opts.heading]
 * @param {string}  [opts.title]
 * @param {string}  [opts.text]
 * @param {boolean} [opts.icon]
 * @param {boolean} [opts.dismissible]
 * @param {boolean} [opts.hug]     shrink-wrap to content (default fills parent width)
 * @param {string}  [opts.cls]
 */
export function note({
  state = 'default',
  heading = true,
  title = 'Note',
  text = 'Add you desired note here',
  icon = true,
  dismissible = false,
  hug = false,
  cls = '',
} = {}) {
  const stateClass = state === 'success' ? 'za-note--success'
    : state === 'error' ? 'za-note--error'
    : 'za-note--default';
  const hugClass = hug ? ' za-note--hug' : '';
  const extra = `${cls ? ` ${cls}` : ''}${hugClass}`;
  const iconEl = icon ? INFO_GLYPH : '';

  const role = state === 'error' ? 'alert' : 'note';
  if (heading) {
    const inner = `
        <div class="za-note__header">
          ${iconEl}
          <span class="za-note__title">${esc(title)}</span>
        </div>
        <p class="za-note__text">${esc(text)}</p>`;
    return noteShell(stateClass, extra, role, dismissible, inner);
  }

  const inner = `
      <div class="za-note__header">
        ${iconEl}
        <p class="za-note__text">${esc(text)}</p>
      </div>`;
  return noteShell(stateClass, `${extra} za-note--plain`, role, dismissible, inner);
}

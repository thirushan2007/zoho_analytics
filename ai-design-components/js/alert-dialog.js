/* ============================================================
   alert-dialog.js — Modal Alert Message confirm (za-alert)
   Live ref: Org Settings → Delete Organization (errorAlertDlg)
   Figma: Alert 2603:5058 · styles in Uses DS alert.css; staged helper in ai-design-components
   Staging: ai-design-components
   ============================================================ */

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/** Warning triangle — matches #/components Alert showcase / live #ZR-alertpopup */
const ALERT_ICON = `
  <svg class="za-alert__icon" viewBox="0 0 41 37" fill="none" aria-hidden="true">
    <path d="M17.0361 3C18.5758 0.333475 22.4243 0.333475 23.9639 3L39.1191 29.25C40.6587 31.9167 38.7345 35.25 35.6553 35.25H5.34473C2.26552 35.25 0.341261 31.9167 1.88086 29.25L17.0361 3Z" stroke="currentColor" stroke-width="2"/>
    <path d="M20 13V24" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <circle cx="20" cy="27" r="1" fill="currentColor"/>
  </svg>`;

/**
 * Backdrop + za-alert shell. Defaults to DS `za-dialog-backdrop`.
 * Pass `backdropClass` only when a host needs a layout override.
 *
 * @param {{ backdropClass?: string, backdropAttr?: string }} [opts]
 */
export function alertDialogMarkup({
  backdropClass = 'za-dialog-backdrop',
  backdropAttr = 'data-za-alert-backdrop',
} = {}) {
  return `
    <div class="${esc(backdropClass)}" ${backdropAttr} hidden>
      <div class="za-alert" role="alertdialog" aria-modal="true"
           aria-labelledby="zaAlertTitle" aria-describedby="zaAlertDesc">
        <div class="za-alert__inner">
          <div class="za-alert__main">
            ${ALERT_ICON}
            <div class="za-alert__copy">
              <h2 class="za-alert__title" id="zaAlertTitle">Alert Message</h2>
              <p class="za-alert__desc" id="zaAlertDesc" data-za-alert-desc></p>
            </div>
          </div>
          <div class="za-alert__actions">
            <button type="button" class="za-btn za-btn--secondary" data-za-alert-cancel>
              <span class="za-btn__label">No</span>
            </button>
            <button type="button" class="za-btn za-btn--primary" data-za-alert-confirm>
              <span class="za-btn__label">Yes</span>
            </button>
          </div>
        </div>
      </div>
    </div>`;
}

/**
 * @param {ParentNode} root
 * @param {{ signal?: AbortSignal, backdropSelector?: string }} [opts]
 * @returns {{ open: Function, close: Function }}
 */
export function initAlertDialog(root, {
  signal,
  backdropSelector = '[data-za-alert-backdrop]',
} = {}) {
  const backdrop = root.querySelector(backdropSelector);
  const alertEl = backdrop?.querySelector('.za-alert');
  const titleEl = backdrop?.querySelector('#zaAlertTitle');
  const descEl = backdrop?.querySelector('[data-za-alert-desc]');
  const cancelBtn = backdrop?.querySelector('[data-za-alert-cancel]');
  const confirmBtn = backdrop?.querySelector('[data-za-alert-confirm]');

  /** @type {(() => void) | null} */
  let onConfirm = null;
  let returnFocus = null;

  const isOpen = () => Boolean(backdrop && !backdrop.hidden);

  const close = () => {
    if (!isOpen()) return;
    backdrop.hidden = true;
    backdrop.classList.remove('is-open');
    alertEl?.classList.remove('is-open');
    document.body.style.overflow = '';
    onConfirm = null;
    returnFocus?.focus?.();
    returnFocus = null;
  };

  /**
   * @param {object} opts
   * @param {string} [opts.title]
   * @param {string} opts.description
   * @param {string} [opts.note]  Appended after a blank line (live ZDBalertfont pattern)
   * @param {string} [opts.cancelLabel]
   * @param {string} [opts.confirmLabel]
   * @param {() => void} [opts.onConfirm]
   * @param {HTMLElement | null} [opts.anchor]
   */
  const open = ({
    title = 'Alert Message',
    description = '',
    note = '',
    cancelLabel = 'No',
    confirmLabel = 'Yes',
    onConfirm: confirmCb = null,
    anchor = null,
  } = {}) => {
    if (!backdrop) return;

    onConfirm = typeof confirmCb === 'function' ? confirmCb : null;
    returnFocus = anchor instanceof HTMLElement ? anchor : document.activeElement;

    if (titleEl) titleEl.textContent = title;
    if (descEl) {
      /* Live packs question + Note into one message block with a blank line. */
      descEl.textContent = note ? `${description}\n\n${note}` : description;
      descEl.style.whiteSpace = note ? 'pre-line' : '';
    }

    const cancelLabelEl = cancelBtn?.querySelector('.za-btn__label');
    const confirmLabelEl = confirmBtn?.querySelector('.za-btn__label');
    if (cancelLabelEl) cancelLabelEl.textContent = cancelLabel;
    if (confirmLabelEl) confirmLabelEl.textContent = confirmLabel;

    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
      alertEl?.classList.add('is-open');
      /* Live focuses Yes by default */
      confirmBtn?.focus();
    });
  };

  cancelBtn?.addEventListener('click', close, { signal });

  confirmBtn?.addEventListener(
    'click',
    () => {
      const cb = onConfirm;
      close();
      cb?.();
    },
    { signal },
  );

  backdrop?.addEventListener(
    'click',
    (event) => {
      if (event.target === backdrop) close();
    },
    { signal },
  );

  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && isOpen()) {
        event.preventDefault();
        close();
      }
    },
    { signal },
  );

  return { open, close };
}

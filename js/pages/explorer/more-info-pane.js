/* ============================================================
   more-info-pane.js — More information right pane
   Shell: za-right-pane · Body: info cards + shared empty state
   ============================================================ */

import { icon } from '../../icons.js';
import { link } from '../../components/link.js';
import { setRightPaneOpen } from '../../components/right-pane.js';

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

const DEFAULT_DETAILS = {
  title: 'Q4 2025 - Q1 2026 - Tasks Status Completed by Modules',
  description: '',
  tags: '',
  createdOn: '19 Dec 2025',
  createdBy: 'Jude Martin Antony Doss',
  modifiedOn: '18 days ago',
  modifiedBy: 'Jude Martin Antony Doss',
  url: 'https://analytics.zoho.in/open-view/1234567890123456789',
};

function rowHtml(label, valueHtml, { cls = '' } = {}) {
  return `
    <div class="explorer-more-info-pane__row${cls ? ` ${cls}` : ''}">
      <dt class="explorer-more-info-pane__label">${esc(label)}</dt>
      <dd class="explorer-more-info-pane__value">${valueHtml}</dd>
    </div>`;
}

function textValue(text, { truncate = false } = {}) {
  const t = text == null ? '' : String(text);
  if (!t) return `<span class="explorer-more-info-pane__blank">&nbsp;</span>`;
  if (truncate) {
    return `<span class="explorer-more-info-pane__text za-truncate" data-tooltip="${esc(t)}">${esc(t)}</span>`;
  }
  return `<span class="explorer-more-info-pane__text">${esc(t)}</span>`;
}

/**
 * @param {object} [opts]
 * @param {string} [opts.id]
 * @param {boolean} [opts.visible]
 * @param {object} [opts.details]
 */
export function moreInfoPaneMarkup({
  id = 'zaMoreInfoPane',
  visible = false,
  details = DEFAULT_DETAILS,
} = {}) {
  const titleId = `${id}-title`;
  const d = { ...DEFAULT_DETAILS, ...details };

  return `
    <aside class="za-right-pane za-right-pane--s explorer-more-info-pane" id="${esc(id)}"
           role="complementary" aria-labelledby="${esc(titleId)}"${visible ? '' : ' hidden'}>
      <header class="za-right-pane__header">
        <div class="za-right-pane__heading">
          <div class="za-right-pane__title-row">
            <h2 class="za-right-pane__title" id="${esc(titleId)}">More information</h2>
          </div>
        </div>
        <button type="button" class="za-right-pane__close" data-more-info-close aria-label="Close">
          ${PANE_CLOSE}
        </button>
      </header>

      <div class="za-right-pane__body">
        <section class="explorer-more-info-pane__card">
          <dl class="explorer-more-info-pane__list">
            ${rowHtml('Title:', textValue(d.title, { truncate: true }), { cls: 'explorer-more-info-pane__row--title' })}
            ${rowHtml('Description:', textValue(d.description))}
            ${rowHtml('Tags:', textValue(d.tags))}
          </dl>
        </section>

        <section class="explorer-more-info-pane__card">
          <dl class="explorer-more-info-pane__list">
            ${rowHtml('Created On:', textValue(d.createdOn))}
            ${rowHtml('Created By:', textValue(d.createdBy))}
            ${rowHtml('Last Modified On:', textValue(d.modifiedOn))}
            ${rowHtml('Last Modified By:', textValue(d.modifiedBy))}
            ${rowHtml('URL/Permalink:', `
              <div class="explorer-more-info-pane__url">
                <a class="za-link explorer-more-info-pane__url-link za-truncate" href="${esc(d.url)}"
                   data-more-info-url data-tooltip="${esc(d.url)}">${esc(d.url)}</a>
                <button type="button" class="explorer-more-info-pane__copy" data-more-info-copy
                        data-tooltip="Copy URL" aria-label="Copy URL">
                  <img class="za-icon-img" src="images/za-ds/table-copy.svg" alt="" width="14" height="14" />
                </button>
              </div>`)}
            ${rowHtml('Publish:', `
              <span class="explorer-more-info-pane__publish">
                <span class="explorer-more-info-pane__publish-text">Yet to publish this view?</span>
                ${link({ label: 'Publish Now', cls: 'explorer-more-info-pane__publish-link' })}
              </span>`)}
          </dl>
          <div class="explorer-more-info-pane__dependency">
            ${link({ label: 'Dependency Details', cls: 'explorer-more-info-pane__dependency-link' })}
          </div>
        </section>

        <section class="explorer-more-info-pane__card explorer-more-info-pane__card--shared">
          <h3 class="explorer-more-info-pane__shared-title">Shared Details</h3>
          <div class="explorer-more-info-pane__empty">
            <div class="explorer-more-info-pane__empty-art" aria-hidden="true">
              ${icon('emptySharedView', { size: 140, cls: 'za-icon--multicolor' })}
            </div>
            <p class="explorer-more-info-pane__empty-text">Yet to associate users to this view?</p>
            ${link({ label: 'Share', cls: 'explorer-more-info-pane__share-link' })}
          </div>
        </section>
      </div>
    </aside>`;
}

/**
 * @param {object} [opts]
 * @param {HTMLElement|string} [opts.host]
 * @param {string} [opts.id]
 * @param {object} [opts.details]
 * @param {() => void} [opts.onCancel]
 * @param {() => void} [opts.onShare]
 * @param {() => void} [opts.onPublish]
 * @param {() => void} [opts.onDependencyDetails]
 * @param {(open: boolean) => void} [opts.onOpenChange]
 */
export function createMoreInfoPane({
  host,
  id = 'zaMoreInfoPane',
  details = DEFAULT_DETAILS,
  onCancel,
  onShare,
  onPublish,
  onDependencyDetails,
  onOpenChange,
} = {}) {
  const mount = typeof host === 'string' ? document.querySelector(host) : host;
  const empty = {
    el: null,
    open() {},
    close() {},
    toggle() {},
    isOpen: () => false,
    setDetails() {},
    destroy() {},
  };
  if (!mount) return empty;

  mount.insertAdjacentHTML('beforeend', moreInfoPaneMarkup({ id, details }));
  const el = document.getElementById(id);
  if (!el) return empty;

  const setOpen = (open) => {
    setRightPaneOpen(el, open, {
      paneEl: el,
      onOpenChange,
    });
  };

  const open = () => setOpen(true);
  const close = () => setOpen(false);
  const toggle = () => setOpen(!el.classList.contains('is-open'));

  const setDetails = (next = {}) => {
    const d = { ...DEFAULT_DETAILS, ...next };
    const titleEl = el.querySelector('.explorer-more-info-pane__row--title .explorer-more-info-pane__text');
    if (titleEl) {
      titleEl.textContent = d.title || '';
      titleEl.setAttribute('data-tooltip', d.title || '');
    }

    const rows = el.querySelectorAll('.explorer-more-info-pane__card:first-child .explorer-more-info-pane__row');
    const descVal = rows[1]?.querySelector('.explorer-more-info-pane__value');
    const tagsVal = rows[2]?.querySelector('.explorer-more-info-pane__value');
    if (descVal) {
      descVal.innerHTML = d.description
        ? `<span class="explorer-more-info-pane__text">${esc(d.description)}</span>`
        : '<span class="explorer-more-info-pane__blank">&nbsp;</span>';
    }
    if (tagsVal) {
      tagsVal.innerHTML = d.tags
        ? `<span class="explorer-more-info-pane__text">${esc(d.tags)}</span>`
        : '<span class="explorer-more-info-pane__blank">&nbsp;</span>';
    }

    const metaRows = el.querySelectorAll('.explorer-more-info-pane__card:nth-child(2) .explorer-more-info-pane__row');
    const setText = (row, text) => {
      const span = row?.querySelector('.explorer-more-info-pane__text');
      if (span) span.textContent = text || '';
    };
    setText(metaRows[0], d.createdOn);
    setText(metaRows[1], d.createdBy);
    setText(metaRows[2], d.modifiedOn);
    setText(metaRows[3], d.modifiedBy);

    const urlLink = el.querySelector('[data-more-info-url]');
    if (urlLink) {
      urlLink.href = d.url || '#';
      urlLink.textContent = d.url || '';
      urlLink.setAttribute('data-tooltip', d.url || '');
    }
  };

  const cancel = () => {
    close();
    onCancel?.();
  };

  el.querySelector('[data-more-info-close]')?.addEventListener('click', cancel);
  el.querySelector('.explorer-more-info-pane__share-link')?.addEventListener('click', () => {
    onShare?.();
  });
  el.querySelector('.explorer-more-info-pane__publish-link')?.addEventListener('click', () => {
    onPublish?.();
  });
  el.querySelector('.explorer-more-info-pane__dependency-link')?.addEventListener('click', () => {
    onDependencyDetails?.();
  });
  el.querySelector('[data-more-info-copy]')?.addEventListener('click', async () => {
    const url = el.querySelector('[data-more-info-url]')?.getAttribute('href') || '';
    if (!url || url === '#') return;
    try {
      await navigator.clipboard?.writeText(url);
    } catch {
      /* prototype — ignore clipboard failures */
    }
  });
  el.querySelector('[data-more-info-url]')?.addEventListener('click', (e) => {
    e.preventDefault();
  });

  return {
    el,
    open,
    close,
    toggle,
    isOpen: () => el.classList.contains('is-open'),
    setDetails,
    destroy() {
      el.remove();
    },
  };
}


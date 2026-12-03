/* ============================================================
   public-views-pane.js — Public Views right pane
   Shell: za-right-pane · Public Visitor accordion + nested views
   Trigger: Explorer toolbar Share → Public Views
   ============================================================ */

import { icon } from '../../icons.js';
import { tableAvatar } from '../../components/table.js';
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

const ROW_CHEVRON = `
  <svg width="6" height="11" viewBox="0 0 6 11" fill="none" aria-hidden="true">
    <path d="M0.914214 0.5L5.20711 4.79289C5.59763 5.18342 5.59763 5.81658 5.20711 6.20711L0.914214 10.5"
          stroke="currentColor" stroke-linecap="round"/>
  </svg>`;

const DEFAULT_PERMS =
  'Read Access, Export Data, View Underlying Data, Drill Down, Access Admin/Owner Presets';

const DEFAULT_GROUPS = [
  {
    id: 'public-visitor',
    name: 'Public Visitor',
    open: true,
    views: [
      {
        id: 'viz-task',
        title: 'Viz Task Dashboard',
        thumb: 'ZR-dashboard24',
        sharedBy: 'mathanlal.tr@zohocorp.com',
        permissions: DEFAULT_PERMS,
      },
    ],
  },
];

function publicAvatar() {
  return `
    <span class="explorer-public-views__avatar" aria-hidden="true">
      ${tableAvatar({ icon: true })}
    </span>`;
}

function viewRowHtml(view) {
  const thumb = view.thumb || 'ZR-dashboard24';
  return `
    <div class="explorer-public-views__view" data-public-view="${esc(view.id)}">
      <span class="explorer-public-views__view-icon" aria-hidden="true">
        ${icon(thumb, { size: 20, cls: 'za-icon--multicolor' })}
      </span>
      <div class="explorer-public-views__identity">
        <p class="explorer-public-views__name">${esc(view.title)}</p>
        <p class="explorer-public-views__meta">Shared by: ${esc(view.sharedBy)}</p>
      </div>
      <p class="explorer-public-views__perms">${esc(view.permissions)}</p>
    </div>`;
}

function groupHtml(group) {
  const open = Boolean(group.open);
  return `
    <section class="explorer-public-views__group${open ? ' is-open' : ''}"
             data-public-group="${esc(group.id)}">
      <button type="button" class="explorer-public-views__row" data-public-toggle
              aria-expanded="${open ? 'true' : 'false'}">
        ${publicAvatar()}
        <span class="explorer-public-views__row-label">${esc(group.name)}</span>
        <span class="explorer-public-views__chevron" aria-hidden="true">
          ${ROW_CHEVRON}
        </span>
      </button>
      <div class="explorer-public-views__group-body">
        ${(group.views || []).map(viewRowHtml).join('')}
      </div>
    </section>`;
}

/**
 * @param {object} [opts]
 * @param {string} [opts.id]
 * @param {boolean} [opts.visible]
 * @param {Array} [opts.groups]
 */
export function publicViewsPaneMarkup({
  id = 'explorerPublicViewsPane',
  visible = false,
  groups = DEFAULT_GROUPS,
} = {}) {
  const titleId = `${id}-title`;

  return `
    <aside class="za-right-pane za-right-pane--m explorer-public-views"
           id="${esc(id)}"
           role="complementary" aria-labelledby="${esc(titleId)}"${visible ? '' : ' hidden'}>
      <header class="za-right-pane__header">
        <div class="za-right-pane__heading">
          <div class="za-right-pane__title-row">
            <h2 class="za-right-pane__title" id="${esc(titleId)}">Public Views</h2>
          </div>
        </div>
        <button type="button" class="za-right-pane__close" data-public-views-close aria-label="Close">
          ${PANE_CLOSE}
        </button>
      </header>

      <div class="za-right-pane__body explorer-public-views__body">
        <div class="explorer-public-views__section">
          <h3 class="explorer-public-views__section-title">Public</h3>
          <div class="explorer-public-views__list">
            ${groups.map(groupHtml).join('')}
          </div>
        </div>
      </div>
    </aside>`;
}

/**
 * @param {object} [opts]
 * @param {HTMLElement|string} [opts.host]
 * @param {string} [opts.id]
 * @param {Array} [opts.groups]
 * @param {() => void} [opts.onCancel]
 * @param {(open: boolean) => void} [opts.onOpenChange]
 */
export function createPublicViewsPane({
  host,
  id = 'explorerPublicViewsPane',
  groups = DEFAULT_GROUPS,
  onCancel,
  onOpenChange,
} = {}) {
  const mount = typeof host === 'string' ? document.querySelector(host) : host;
  const empty = {
    el: null,
    open() {},
    close() {},
    toggle() {},
    isOpen: () => false,
    reset() {},
    destroy() {},
  };
  if (!mount) return empty;

  const catalog = groups.map((g) => ({
    ...g,
    views: (g.views || []).map((v) => ({ ...v })),
  }));

  mount.insertAdjacentHTML('beforeend', publicViewsPaneMarkup({
    id,
    groups: catalog,
  }));
  const el = document.getElementById(id);
  if (!el) return empty;

  el.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-public-toggle]');
    if (!toggle || !el.contains(toggle)) return;
    const group = toggle.closest('[data-public-group]');
    if (!group) return;
    const open = !group.classList.contains('is-open');
    group.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });

  const setOpen = (open) => {
    setRightPaneOpen(el, open, {
      paneEl: el,
      onOpenChange,
    });
  };

  const open = () => setOpen(true);
  const close = () => setOpen(false);
  const toggle = () => setOpen(!el.classList.contains('is-open'));

  const reset = () => {
    el.querySelectorAll('[data-public-group]').forEach((group) => {
      const shouldOpen = Boolean(catalog.find((g) => g.id === group.dataset.publicGroup)?.open);
      group.classList.toggle('is-open', shouldOpen);
      group.querySelector('[data-public-toggle]')
        ?.setAttribute('aria-expanded', String(shouldOpen));
    });
  };

  el.querySelector('[data-public-views-close]')?.addEventListener('click', () => {
    close();
    onCancel?.();
  });

  return {
    el,
    open,
    close,
    toggle,
    isOpen: () => el.classList.contains('is-open'),
    reset,
    destroy() {
      el.remove();
    },
  };
}

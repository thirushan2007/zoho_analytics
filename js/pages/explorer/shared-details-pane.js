/* ============================================================
   shared-details-pane.js — Existing Shared Details right pane
   Shell: za-right-pane · Body: search + sharee list by view
   ============================================================ */

import { icon } from '../../icons.js';
import { searchField, CHEVRON } from '../../components/input.js';
import { checkbox } from '../../components/checkbox.js';
import { TABLE_DASH_ICON, tableAvatar } from '../../components/table.js';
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

const PRIVATE_LINK_AVATAR = `
  <span class="explorer-shared-details-pane__avatar" aria-hidden="true">
    ${tableAvatar({ icon: true })}
    <img class="za-icon-img explorer-shared-details-pane__lock" src="images/za-ds/status-lock.svg" alt="" width="10" height="10" />
  </span>`;

const DEFAULT_VIEWS = [
  {
    id: 'milestones',
    title: 'Milestones Dashboard',
    shares: [
      {
        id: 'private-link',
        name: 'Private Link',
        sharedBy: 'alexreventh.p@zohocorp.com',
        permissions: 'Read Access, Zia Insights, Access Admin/Owner Presets, Allow Presets',
        type: 'private-link',
      },
      {
        id: 'jude',
        name: 'Jude Martin Antony Doss',
        sharedBy: 'alexreventh.p@zohocorp.com',
        permissions: 'Read-Write Access, Zia Insights, Allow Commenting',
        initials: 'JM',
      },
      {
        id: 'prasanna',
        name: 'Prasanna K',
        sharedBy: 'jude.martin@zohocorp.com',
        permissions: 'Read Access, Allow Commenting',
        initials: 'PK',
      },
      {
        id: 'arun',
        name: 'Arun Kumar',
        sharedBy: 'jude.martin@zohocorp.com',
        permissions: 'Read Access, Zia Insights, Access Admin/Owner Presets',
        initials: 'AK',
      },
      {
        id: 'meera',
        name: 'Meera N',
        sharedBy: 'prasanna.k@zohocorp.com',
        permissions: 'Read-Write Access, Allow VUD, Allow Commenting',
        initials: 'MN',
      },
      {
        id: 'sanjay',
        name: 'Sanjay R',
        sharedBy: 'alexreventh.p@zohocorp.com',
        permissions: 'Read Access, Zia Insights',
        initials: 'SR',
      },
      {
        id: 'sales-group',
        name: 'Sales Analytics Group',
        sharedBy: 'jude.martin@zohocorp.com',
        permissions: 'Read Access, Zia Insights, Allow Commenting, Allow Presets',
        initials: 'SA',
      },
      {
        id: 'support-group',
        name: 'Support Ops Team',
        sharedBy: 'meera.n@zohocorp.com',
        permissions: 'Read-Write Access, Access Admin/Owner Presets',
        initials: 'SO',
      },
      {
        id: 'zreports',
        name: 'zreports_qa',
        sharedBy: 'arun.kumar@zohocorp.com',
        permissions: 'Read Access, Allow Commenting, Allow Presets',
        initials: 'ZQ',
      },
      {
        id: 'priya',
        name: 'Priya S',
        sharedBy: 'sanjay.r@zohocorp.com',
        permissions: 'Read Access, Zia Insights, Allow Commenting',
        initials: 'PS',
      },
    ],
  },
];

function shareAvatar(share) {
  if (share.type === 'private-link') return PRIVATE_LINK_AVATAR;
  const inner = share.initials
    ? tableAvatar({ initials: share.initials })
    : share.avatar
      ? tableAvatar({ src: share.avatar })
      : tableAvatar({ icon: true });
  return `<span class="explorer-shared-details-pane__avatar" aria-hidden="true">${inner}</span>`;
}

function shareRowHtml(share, { groupId }) {
  return `
    <div class="explorer-shared-details-pane__row" data-share-id="${esc(share.id)}" data-share-group="${esc(groupId)}">
      ${checkbox({
        name: `share-${groupId}`,
        cls: 'explorer-shared-details-pane__check',
      })}
      ${shareAvatar(share)}
      <div class="explorer-shared-details-pane__identity">
        <p class="explorer-shared-details-pane__name">${esc(share.name)}</p>
        <p class="explorer-shared-details-pane__meta">Shared by: ${esc(share.sharedBy)}</p>
      </div>
      <p class="explorer-shared-details-pane__perms za-truncate"
         data-tooltip="${esc(share.permissions)}">${esc(share.permissions)}</p>
    </div>`;
}

function viewGroupHtml(view) {
  const groupId = view.id;
  return `
    <section class="explorer-shared-details-pane__group is-open" data-share-group="${esc(groupId)}">
      <button type="button" class="explorer-shared-details-pane__group-head" data-share-group-toggle
              aria-expanded="true">
        <span class="explorer-shared-details-pane__group-title">
          <span class="explorer-shared-details-pane__group-icon" aria-hidden="true">${TABLE_DASH_ICON}</span>
          <span class="explorer-shared-details-pane__group-label" data-share-view-title>${esc(view.title)}</span>
        </span>
        <span class="explorer-shared-details-pane__chevron" aria-hidden="true">${CHEVRON}</span>
      </button>
      <div class="explorer-shared-details-pane__group-body">
        <div class="explorer-shared-details-pane__select-all">
          ${checkbox({
            label: 'Select All',
            name: `selectAll-${groupId}`,
            cls: 'explorer-shared-details-pane__select-all-check',
          })}
        </div>
        <div class="explorer-shared-details-pane__rows" data-share-rows>
          ${(view.shares || []).map((s) => shareRowHtml(s, { groupId })).join('')}
        </div>
      </div>
    </section>`;
}

/**
 * @param {object} [opts]
 * @param {string} [opts.id]
 * @param {boolean} [opts.visible]
 * @param {Array} [opts.views]
 */
export function sharedDetailsPaneMarkup({
  id = 'zaSharedDetailsPane',
  visible = false,
  views = DEFAULT_VIEWS,
} = {}) {
  const titleId = `${id}-title`;
  const searchId = `${id}-search`;

  return `
    <aside class="za-right-pane za-right-pane--m explorer-shared-details-pane" id="${esc(id)}"
           role="complementary" aria-labelledby="${esc(titleId)}"${visible ? '' : ' hidden'}>
      <header class="za-right-pane__header">
        <div class="za-right-pane__heading">
          <div class="za-right-pane__title-row">
            <h2 class="za-right-pane__title" id="${esc(titleId)}">Existing Shared Details</h2>
          </div>
        </div>
        <div class="explorer-shared-details-pane__header-tools">
          <button type="button" class="explorer-shared-details-pane__help"
                  data-shared-help
                  data-tooltip="Review and manage existing share permissions for this view."
                  aria-label="Help">
            ${icon('ZR-questionmark', { size: 16 })}
          </button>
          <button type="button" class="za-right-pane__close" data-shared-close aria-label="Close">
            ${PANE_CLOSE}
          </button>
        </div>
      </header>

      <div class="za-right-pane__body">
        <div class="explorer-shared-details-pane__toolbar">
          ${searchField({
            id: searchId,
            name: 'sharedSearch',
            placeholder: 'Search Users/Views',
            label: 'Search Users/Views',
            cls: 'explorer-shared-details-pane__search',
          })}
        </div>

        <div class="explorer-shared-details-pane__cols" aria-hidden="true">
          <span class="explorer-shared-details-pane__col-users">Users / Groups</span>
          <span class="explorer-shared-details-pane__col-perms">Permissions</span>
        </div>

        <div class="explorer-shared-details-pane__groups" data-shared-groups>
          ${views.map((v) => viewGroupHtml(v)).join('')}
        </div>
      </div>
    </aside>`;
}

function bindGroupToggle(pane) {
  pane.querySelectorAll('[data-share-group-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.closest('.explorer-shared-details-pane__group');
      if (!group) return;
      const open = !group.classList.contains('is-open');
      group.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });
}

function bindSelectAll(pane) {
  pane.querySelectorAll('.explorer-shared-details-pane__group').forEach((group) => {
    const selectAll = group.querySelector('.explorer-shared-details-pane__select-all-check .za-checkbox__input');
    const rowInputs = () => group.querySelectorAll('.explorer-shared-details-pane__row .za-checkbox__input');
    if (!selectAll) return;

    selectAll.addEventListener('change', () => {
      rowInputs().forEach((input) => {
        if (!input.closest('.explorer-shared-details-pane__row')?.hidden) {
          input.checked = selectAll.checked;
        }
      });
    });

    rowInputs().forEach((input) => {
      input.addEventListener('change', () => {
        const visible = [...rowInputs()].filter((el) => !el.closest('.explorer-shared-details-pane__row')?.hidden);
        selectAll.checked = visible.length > 0 && visible.every((el) => el.checked);
        selectAll.indeterminate = visible.some((el) => el.checked) && !selectAll.checked;
      });
    });
  });
}

function bindSearch(pane) {
  const input = pane.querySelector('.explorer-shared-details-pane__search .ZATextInput');
  if (!input) return;
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    pane.querySelectorAll('.explorer-shared-details-pane__group').forEach((group) => {
      const title = group.querySelector('[data-share-view-title]')?.textContent?.toLowerCase() || '';
      let anyVisible = !q || title.includes(q);
      group.querySelectorAll('.explorer-shared-details-pane__row').forEach((row) => {
        const name = row.querySelector('.explorer-shared-details-pane__name')?.textContent?.toLowerCase() || '';
        const meta = row.querySelector('.explorer-shared-details-pane__meta')?.textContent?.toLowerCase() || '';
        const match = !q || name.includes(q) || meta.includes(q) || title.includes(q);
        row.hidden = Boolean(q) && !match;
        if (match) anyVisible = true;
      });
      group.hidden = Boolean(q) && !anyVisible;
    });
  });
}

/**
 * @param {object} [opts]
 * @param {HTMLElement|string} [opts.host]
 * @param {string} [opts.id]
 * @param {Array} [opts.views]
 * @param {() => void} [opts.onCancel]
 * @param {(open: boolean) => void} [opts.onOpenChange]
 */
export function createSharedDetailsPane({
  host,
  id = 'zaSharedDetailsPane',
  views = DEFAULT_VIEWS,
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
    setViewTitle() {},
    reset() {},
    destroy() {},
  };
  if (!mount) return empty;

  mount.insertAdjacentHTML('beforeend', sharedDetailsPaneMarkup({ id, views }));
  const el = document.getElementById(id);
  if (!el) return empty;

  bindGroupToggle(el);
  bindSelectAll(el);
  bindSearch(el);

  const setOpen = (open) => {
    setRightPaneOpen(el, open, {
      paneEl: el,
      onOpenChange,
      onOpened: () => {
        requestAnimationFrame(() => {
          el.querySelector('.explorer-shared-details-pane__search .ZATextInput')?.focus?.();
        });
      },
    });
  };

  const open = () => setOpen(true);
  const close = () => setOpen(false);
  const toggle = () => setOpen(!el.classList.contains('is-open'));

  const setViewTitle = (title) => {
    const label = el.querySelector('[data-share-view-title]');
    if (label && title) label.textContent = title;
  };

  const reset = () => {
    const search = el.querySelector('.explorer-shared-details-pane__search .ZATextInput');
    if (search) {
      search.value = '';
      search.dispatchEvent(new Event('input', { bubbles: true }));
    }
    el.querySelectorAll('.za-checkbox__input').forEach((input) => {
      input.checked = false;
      input.indeterminate = false;
    });
    el.querySelectorAll('.explorer-shared-details-pane__group').forEach((group) => {
      group.classList.add('is-open');
      group.hidden = false;
      group.querySelector('[data-share-group-toggle]')?.setAttribute('aria-expanded', 'true');
    });
    el.querySelectorAll('.explorer-shared-details-pane__row').forEach((row) => {
      row.hidden = false;
    });
  };

  const cancel = () => {
    close();
    onCancel?.();
  };

  el.querySelector('[data-shared-close]')?.addEventListener('click', cancel);

  return {
    el,
    open,
    close,
    toggle,
    isOpen: () => el.classList.contains('is-open'),
    setViewTitle,
    reset,
    destroy() {
      el.remove();
    },
  };
}


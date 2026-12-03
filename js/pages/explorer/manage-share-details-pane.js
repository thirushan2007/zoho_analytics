/* ============================================================
   manage-share-details-pane.js — Manage Share Details right pane
   Shell: za-right-pane · Tabs · By Users list · By Views accordion
   Trigger: Explorer toolbar Share → Shared Details by Users
   ============================================================ */

import { icon } from '../../icons.js';
import { searchField } from '../../components/input.js';
import { checkbox } from '../../components/checkbox.js';
import { tabs, initTabs } from '../../components/tabs.js';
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

const VIEW_TASKS = {
  id: 'tasks',
  title: 'Tasks',
  thumb: 'ZR-table24',
  sharedBy: 'prasanna.k@zohocorp.com',
  permissions: 'Read Access, Export Data, Allow Commenting',
};

const VIEW_PROJECT = {
  id: 'project-completion',
  title: 'Project Completion Rate',
  thumb: 'icon-dial',
  sharedBy: 'Me',
  permissions: 'Read Access, Zia Insights, Drill Down, Allow Commenting',
};

const VIEW_DAYWISE = {
  id: 'daywise-task',
  title: 'DayWise_Task',
  thumb: 'ZR-chart24',
  sharedBy: 'prasanna.k@zohocorp.com',
  permissions: 'Read Access, Allow Commenting',
};

const VIEW_MILESTONES = {
  id: 'milestones',
  title: 'Milestones Dashboard',
  thumb: 'ZR-dashboard24',
  sharedBy: 'mathanlal.tr@zohocorp.com',
  permissions: 'Read Access, Export Data, Allow Commenting',
};

const VIEW_CURRENT = {
  id: 'current-workitem',
  title: 'Current Workitem',
  thumb: 'ZR-chart24',
  sharedBy: 'prasanna.k@zohocorp.com',
  permissions: 'Read Access, Drill Down, Allow Commenting',
};

const DEFAULT_USERS = [
  {
    id: 'public',
    name: 'Public Visitor',
    type: 'public',
    views: [VIEW_TASKS, VIEW_MILESTONES],
  },
  {
    id: 'hema',
    name: 'Hema Mageswari B',
    email: 'hema.bs@zohocorp.com',
    avatar: 'images/za-ds/table-avatar.png',
    open: true,
    views: [VIEW_TASKS],
  },
  {
    id: 'jude',
    name: 'jude.martin@gmail.com',
    email: '',
    initials: 'J',
    tone: 'yellow',
    open: true,
    views: [VIEW_PROJECT],
  },
  {
    id: 'naveen',
    name: 'NaveenKumar M',
    email: 'naveenkumar.mt@zohocorp.com',
    avatar: 'images/za-ds/profile-avatar.png',
    open: true,
    views: [VIEW_DAYWISE],
  },
  {
    id: 'vinoo',
    name: 'Vinoothini Shree S',
    email: 'vinoothinishree.s@zohocorp.com',
    avatar: 'images/za-ds/table-avatar.png',
    views: [VIEW_CURRENT, VIEW_TASKS],
  },
  {
    id: 'private-link',
    name: 'Private Link',
    type: 'private-link',
    views: [VIEW_PROJECT, VIEW_DAYWISE],
  },
  {
    id: 'mathan',
    name: 'Mathanlal Ramesh Babu',
    email: 'mathanlal.tr@zohocorp.com',
    avatar: 'images/za-ds/profile-avatar.png',
    views: [VIEW_MILESTONES, VIEW_CURRENT],
  },
];

const SAMPLE_SHAREES = [
  {
    id: 'public',
    name: 'Public Visitor',
    type: 'public',
    sharedBy: 'mathanlal.tr@zohocorp.com',
    permissions: DEFAULT_PERMS,
  },
  {
    id: 'private-link',
    name: 'Private Link',
    type: 'private-link',
    sharedBy: 'mathanlal.tr@zohocorp.com',
    permissions: DEFAULT_PERMS,
  },
];

const DEFAULT_VIEWS = [
  {
    id: 'viz-task',
    title: 'Viz Task Dashboard',
    thumb: 'ZR-dashboard24',
    open: true,
    shares: SAMPLE_SHAREES,
  },
  { id: 'tasks', title: 'Tasks', thumb: 'ZR-table24', shares: SAMPLE_SHAREES },
  {
    id: 'project-completion',
    title: 'Project Completion Rate',
    thumb: 'icon-dial',
    shares: SAMPLE_SHAREES,
  },
  { id: 'daywise-task', title: 'DayWise_Task', thumb: 'ZR-chart24', shares: SAMPLE_SHAREES },
  {
    id: 'milestones',
    title: 'Milestones Dashboard',
    thumb: 'ZR-dashboard24',
    shares: SAMPLE_SHAREES,
  },
  { id: 'current-workitem', title: 'Current Workitem', thumb: 'ZR-chart24', shares: SAMPLE_SHAREES },
  {
    id: 'closed-workitem',
    title: 'This Month Closed - Workitem',
    thumb: 'ZR-chart24',
    shares: SAMPLE_SHAREES,
  },
  { id: 'davinc-team', title: 'Davinc Team', thumb: 'ZR-chart24', shares: SAMPLE_SHAREES },
];

const GLOBE_BADGE = `
  <svg class="explorer-manage-share__badge-svg" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <circle cx="6" cy="6" r="5.25" stroke="currentColor" stroke-width="1.1"/>
    <path d="M6 0.75v10.5M1.2 6h9.6M2.4 3.2c1.2.9 2.4 1.2 3.6 1.2s2.4-.3 3.6-1.2M2.4 8.8c1.2-.9 2.4-1.2 3.6-1.2s2.4.3 3.6 1.2"
          stroke="currentColor" stroke-width="1" stroke-linecap="round"/>
  </svg>`;

function userAvatar(item) {
  if (item.type === 'public') {
    return `
      <span class="explorer-manage-share__avatar explorer-manage-share__avatar--badge" aria-hidden="true">
        ${tableAvatar({ icon: true })}
        <span class="explorer-manage-share__badge">${GLOBE_BADGE}</span>
      </span>`;
  }
  if (item.type === 'private-link') {
    return `
      <span class="explorer-manage-share__avatar explorer-manage-share__avatar--badge" aria-hidden="true">
        ${tableAvatar({ icon: true })}
        <img class="za-icon-img explorer-manage-share__badge" src="images/za-ds/status-lock.svg" alt="" width="10" height="10" />
      </span>`;
  }
  if (item.avatar) {
    return `
      <span class="explorer-manage-share__avatar" aria-hidden="true">
        <img src="${esc(item.avatar)}" alt="" width="32" height="32" />
      </span>`;
  }
  if (item.thumb) {
    return `
      <span class="explorer-manage-share__avatar explorer-manage-share__avatar--thumb" aria-hidden="true">
        ${icon(item.thumb, { size: 20, cls: 'za-icon--multicolor' })}
      </span>`;
  }
  const tone = item.tone ? ` explorer-manage-share__avatar--${esc(item.tone)}` : '';
  return `
    <span class="explorer-manage-share__avatar explorer-manage-share__avatar--initials${tone}" aria-hidden="true">
      ${esc(item.initials || '?')}
    </span>`;
}

function userViewRowHtml(view) {
  const thumb = view.thumb || 'ZR-chart24';
  return `
    <div class="explorer-manage-share__user-view" data-user-view="${esc(view.id)}">
      <span class="explorer-manage-share__view-icon" aria-hidden="true">
        ${icon(thumb, { size: 20, cls: 'za-icon--multicolor' })}
      </span>
      <div class="explorer-manage-share__identity">
        <p class="explorer-manage-share__name">${esc(view.title)}</p>
        <p class="explorer-manage-share__email">Shared by: ${esc(view.sharedBy)}</p>
      </div>
      <p class="explorer-manage-share__perms">${esc(view.permissions)}</p>
    </div>`;
}

function userGroupHtml(item) {
  const open = Boolean(item.open);
  const email = item.email
    ? `<p class="explorer-manage-share__email">${esc(item.email)}</p>`
    : '';
  const views = item.views || [];
  return `
    <section class="explorer-manage-share__user${open ? ' is-open' : ''}"
             data-user-group="${esc(item.id)}">
      <button type="button" class="explorer-manage-share__row" data-user-toggle
              aria-expanded="${open ? 'true' : 'false'}">
        ${userAvatar(item)}
        <span class="explorer-manage-share__identity">
          <span class="explorer-manage-share__name">${esc(item.name)}</span>
          ${email}
        </span>
        <span class="explorer-manage-share__row-chevron" aria-hidden="true">
          ${ROW_CHEVRON}
        </span>
      </button>
      <div class="explorer-manage-share__user-body">
        ${views.map(userViewRowHtml).join('')}
      </div>
    </section>`;
}

function usersPanelHtml(users) {
  if (!users.length) {
    return `
      <div class="explorer-manage-share__empty">
        <p class="explorer-manage-share__empty-text">No shared users found.</p>
      </div>`;
  }
  return `
    <div class="explorer-manage-share__section">
      <h3 class="explorer-manage-share__section-title">All</h3>
      <div class="explorer-manage-share__list">
        ${users.map(userGroupHtml).join('')}
      </div>
    </div>`;
}

function shareeRowHtml(share, groupId) {
  return `
    <div class="explorer-manage-share__sharee" data-share-id="${esc(share.id)}" data-share-group="${esc(groupId)}">
      ${checkbox({
        name: `manageShare-${groupId}`,
        cls: 'explorer-manage-share__check',
      })}
      ${userAvatar(share)}
      <div class="explorer-manage-share__identity">
        <p class="explorer-manage-share__name">${esc(share.name)}</p>
        <p class="explorer-manage-share__email">Shared by: ${esc(share.sharedBy)}</p>
      </div>
      <p class="explorer-manage-share__perms">${esc(share.permissions)}</p>
    </div>`;
}

function viewGroupHtml(view) {
  const open = Boolean(view.open);
  const groupId = view.id;
  const thumb = view.thumb || 'ZR-dashboard24';
  return `
    <section class="explorer-manage-share__view${open ? ' is-open' : ''}" data-view-group="${esc(groupId)}">
      <button type="button" class="explorer-manage-share__view-head" data-view-toggle
              aria-expanded="${open ? 'true' : 'false'}">
        <span class="explorer-manage-share__view-icon" aria-hidden="true">
          ${icon(thumb, { size: 20, cls: 'za-icon--multicolor' })}
        </span>
        <span class="explorer-manage-share__view-title">${esc(view.title)}</span>
        <span class="explorer-manage-share__view-chevron" aria-hidden="true">
          ${ROW_CHEVRON}
        </span>
      </button>
      <div class="explorer-manage-share__view-body">
        <div class="explorer-manage-share__select-all">
          ${checkbox({
            label: 'Select All',
            name: `manageShareSelectAll-${groupId}`,
            cls: 'explorer-manage-share__select-all-check',
          })}
        </div>
        <div class="explorer-manage-share__sharees" data-view-sharees>
          ${(view.shares || []).map((s) => shareeRowHtml(s, groupId)).join('')}
        </div>
      </div>
    </section>`;
}

function viewsPanelHtml(views) {
  if (!views.length) {
    return `
      <div class="explorer-manage-share__empty">
        <p class="explorer-manage-share__empty-text">No shared views found.</p>
      </div>`;
  }
  return `
    <div class="explorer-manage-share__section explorer-manage-share__section--views">
      <h3 class="explorer-manage-share__section-title explorer-manage-share__section-title--center">Permissions</h3>
      <div class="explorer-manage-share__views" data-manage-share-views>
        ${views.map(viewGroupHtml).join('')}
      </div>
    </div>`;
}

/**
 * @param {object} [opts]
 * @param {string} [opts.id]
 * @param {boolean} [opts.visible]
 * @param {Array} [opts.users]
 * @param {Array} [opts.views]
 */
export function manageShareDetailsPaneMarkup({
  id = 'explorerManageShareDetailsPane',
  visible = false,
  users = DEFAULT_USERS,
  views = DEFAULT_VIEWS,
} = {}) {
  const titleId = `${id}-title`;
  const searchId = `${id}-search`;
  const tabsName = `${id}-tabs`;

  return `
    <aside class="za-right-pane za-right-pane--l explorer-manage-share"
           id="${esc(id)}"
           role="complementary" aria-labelledby="${esc(titleId)}"${visible ? '' : ' hidden'}>
      <header class="za-right-pane__header">
        <div class="za-right-pane__heading">
          <div class="za-right-pane__title-row">
            <h2 class="za-right-pane__title" id="${esc(titleId)}">Manage Share Details</h2>
          </div>
        </div>
        <button type="button" class="za-right-pane__close" data-manage-share-close aria-label="Close">
          ${PANE_CLOSE}
        </button>
      </header>

      <div class="za-right-pane__body explorer-manage-share__body">
        <div class="explorer-manage-share__toolbar">
          ${tabs({
            tier: 'primary',
            labels: ['By Users', 'By Views'],
            selected: 0,
            bottomLine: false,
            name: tabsName,
            cls: 'explorer-manage-share__tabs',
          })}
          <div class="explorer-manage-share__tools">
            ${searchField({
              id: searchId,
              name: 'manageShareSearch',
              placeholder: 'Search Users/Views',
              label: 'Search Users/Views',
              cls: 'explorer-manage-share__search',
            })}
            <button type="button" class="explorer-manage-share__filter"
                    data-manage-share-filter
                    aria-label="Filter">
              ${icon('ZA-filter', { size: 16 })}
            </button>
          </div>
        </div>

        <div class="explorer-manage-share__panels">
          <div class="explorer-manage-share__panel" data-manage-share-panel="0"
               data-manage-share-source="users">
            ${usersPanelHtml(users)}
          </div>
          <div class="explorer-manage-share__panel" data-manage-share-panel="1" hidden
               data-manage-share-source="views">
            ${viewsPanelHtml(views)}
          </div>
        </div>
      </div>
    </aside>`;
}

/**
 * @param {object} [opts]
 * @param {HTMLElement|string} [opts.host]
 * @param {string} [opts.id]
 * @param {Array} [opts.users]
 * @param {Array} [opts.views]
 * @param {(item: object) => void} [opts.onSelect]
 * @param {() => void} [opts.onCancel]
 * @param {(open: boolean) => void} [opts.onOpenChange]
 */
export function createManageShareDetailsPane({
  host,
  id = 'explorerManageShareDetailsPane',
  users = DEFAULT_USERS,
  views = DEFAULT_VIEWS,
  onSelect,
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

  const catalog = {
    users: users.map((u) => ({
      ...u,
      views: (u.views || []).map((v) => ({ ...v })),
    })),
    views: views.map((v) => ({
      ...v,
      shares: (v.shares || []).map((s) => ({ ...s })),
    })),
  };

  mount.insertAdjacentHTML('beforeend', manageShareDetailsPaneMarkup({
    id,
    users: catalog.users,
    views: catalog.views,
  }));
  const el = document.getElementById(id);
  if (!el) return empty;

  initTabs(el);

  const searchInput = () => el.querySelector(`#${CSS.escape(id)}-search`);

  const showPanel = (index) => {
    el.querySelectorAll('[data-manage-share-panel]').forEach((panel) => {
      panel.hidden = Number(panel.dataset.manageSharePanel) !== index;
    });
    el.classList.toggle('is-views-tab', index === 1);
    applySearch(searchInput()?.value || '');
  };

  const applySearch = (query) => {
    const q = (query || '').trim().toLowerCase();
    const panel = el.querySelector('.explorer-manage-share__panel:not([hidden])');
    if (!panel) return;

    if (panel.dataset.manageShareSource === 'users') {
      panel.querySelectorAll('[data-user-group]').forEach((group) => {
        if (!q) {
          group.hidden = false;
          return;
        }
        const text = group.textContent || '';
        group.hidden = !text.toLowerCase().includes(q);
      });
      return;
    }

    panel.querySelectorAll('[data-view-group]').forEach((group) => {
      if (!q) {
        group.hidden = false;
        return;
      }
      const title = group.querySelector('.explorer-manage-share__view-title')?.textContent || '';
      const shareText = [...group.querySelectorAll('.explorer-manage-share__sharee')]
        .map((row) => row.textContent || '')
        .join(' ');
      group.hidden = !(title.toLowerCase().includes(q) || shareText.toLowerCase().includes(q));
    });
  };

  const syncSelectAll = (groupEl) => {
    const selectAll = groupEl.querySelector('.explorer-manage-share__select-all-check .za-checkbox__input');
    const checks = [...groupEl.querySelectorAll('.explorer-manage-share__sharee .za-checkbox__input')];
    if (!selectAll || !checks.length) return;
    selectAll.checked = checks.every((input) => input.checked);
  };

  const toggleGroup = (group, toggleEl) => {
    if (!group) return;
    const open = !group.classList.contains('is-open');
    group.classList.toggle('is-open', open);
    toggleEl?.setAttribute('aria-expanded', String(open));
  };

  el.querySelector('.explorer-manage-share__tabs')?.addEventListener('click', (event) => {
    const tab = event.target.closest('.za-tabs__tab');
    if (!tab) return;
    showPanel(Number(tab.dataset.tabsIndex ?? 0));
  });

  searchInput()?.addEventListener('input', (event) => {
    applySearch(event.currentTarget.value || '');
  });

  el.addEventListener('click', (event) => {
    const viewToggle = event.target.closest('[data-view-toggle]');
    if (viewToggle && el.contains(viewToggle)) {
      toggleGroup(viewToggle.closest('[data-view-group]'), viewToggle);
      return;
    }

    const userToggle = event.target.closest('[data-user-toggle]');
    if (userToggle && el.contains(userToggle)) {
      const group = userToggle.closest('[data-user-group]');
      toggleGroup(group, userToggle);
      const item = catalog.users.find((entry) => entry.id === group?.dataset.userGroup);
      if (item) onSelect?.(item);
    }
  });

  el.addEventListener('change', (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.type !== 'checkbox') return;

    const selectAllWrap = input.closest('.explorer-manage-share__select-all-check');
    if (selectAllWrap) {
      const group = input.closest('[data-view-group]');
      group?.querySelectorAll('.explorer-manage-share__sharee .za-checkbox__input')
        .forEach((cb) => { cb.checked = input.checked; });
      return;
    }

    const sharee = input.closest('.explorer-manage-share__sharee');
    if (sharee) {
      const group = sharee.closest('[data-view-group]');
      if (group) syncSelectAll(group);
    }
  });

  const setOpen = (open) => {
    setRightPaneOpen(el, open, {
      paneEl: el,
      onOpenChange,
      onOpened: () => {
        requestAnimationFrame(() => searchInput()?.focus?.());
      },
    });
  };

  const open = () => setOpen(true);
  const close = () => setOpen(false);
  const toggle = () => setOpen(!el.classList.contains('is-open'));

  const reset = () => {
    const input = searchInput();
    if (input) {
      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    el.querySelectorAll('.za-tabs__tab').forEach((tab, i) => {
      const on = i === 0;
      tab.classList.toggle('is-selected', on);
      tab.setAttribute('aria-selected', String(on));
    });
    el.querySelectorAll('[data-user-group]').forEach((group) => {
      const shouldOpen = Boolean(catalog.users.find((u) => u.id === group.dataset.userGroup)?.open);
      group.classList.toggle('is-open', shouldOpen);
      group.querySelector('[data-user-toggle]')?.setAttribute('aria-expanded', String(shouldOpen));
    });
    el.querySelectorAll('[data-view-group]').forEach((group) => {
      const shouldOpen = group.dataset.viewGroup === (catalog.views.find((v) => v.open)?.id || catalog.views[0]?.id);
      group.classList.toggle('is-open', shouldOpen);
      group.querySelector('[data-view-toggle]')?.setAttribute('aria-expanded', String(shouldOpen));
      group.querySelectorAll('.za-checkbox__input').forEach((cb) => { cb.checked = false; });
    });
    showPanel(0);
  };

  el.querySelector('[data-manage-share-close]')?.addEventListener('click', () => {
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

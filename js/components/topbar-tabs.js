/* ============================================================
   topbar-tabs.js — Dynamic topbar view tabs + overflow menu
   ============================================================ */

import { icon } from '../icons.js';
import { CHEVRON } from './input.js';
import { createDropdownMenu } from './popup-menu.js';
import { showNotification } from './notification.js';
import {
  iconForRoute,
  isDashboardRoute,
  keepsFullPath,
  matchViewRoute,
  normalizeViewRoute,
  tabIdForRoute,
  tabLabelForRoute,
} from '../view-routes.js';


/** @type {{ id: string, route: string, label: string, iconId: string }[]} */
let tabs = [];
let activeTabId = null;
let containerEl = null;
let listEl = null;
let overflowBtnEl = null;
let overflowMenu = null;
let resizeObserver = null;

const LABEL_MAX_PX = 140;
const CHAR_WIDTH_PX = 7;
const TAB_CHROME_PX = 48;
const OVERFLOW_BTN_PX = 32;
/** Overflow chevron appears only when this many tabs (or more) are open. */
const OVERFLOW_TAB_THRESHOLD = 5;
const SAVED_OPEN_VIEWS_KEY = 'za-saved-open-views';

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');
}

function makeTabId(route, label, id) {
  if (id) return id;
  return `${normalizeViewRoute(route)}::${label}`;
}

function estimateTabWidth(label) {
  const labelWidth = Math.min(label.length * CHAR_WIDTH_PX, LABEL_MAX_PX) + 12;
  return TAB_CHROME_PX + labelWidth;
}

function splitTabs(allTabs, containerWidth, activeId) {
  if (!allTabs.length) return { visible: [], overflow: [] };

  if (allTabs.length < OVERFLOW_TAB_THRESHOLD) {
    return { visible: allTabs, overflow: [] };
  }

  let available = containerWidth - OVERFLOW_BTN_PX;
  if (available <= 0) available = Number.MAX_SAFE_INTEGER;

  const visibleIds = new Set();
  let used = 0;

  /* Keep open order left-to-right; older tabs overflow first. */
  for (let i = 0; i < allTabs.length; i += 1) {
    const tab = allTabs[i];
    const width = estimateTabWidth(tab.label);
    if (!visibleIds.size || used + width <= available) {
      visibleIds.add(tab.id);
      used += width;
    }
  }

  const activeTab = allTabs.find((tab) => tab.id === activeId);
  if (activeTab && !visibleIds.has(activeId)) {
    visibleIds.add(activeId);
    used += estimateTabWidth(activeTab.label);
    while (used > available) {
      const removable = [...allTabs]
        .reverse()
        .find((tab) => visibleIds.has(tab.id) && tab.id !== activeId);
      if (!removable) break;
      visibleIds.delete(removable.id);
      used -= estimateTabWidth(removable.label);
    }
  }

  let overflow = allTabs.filter((tab) => !visibleIds.has(tab.id));

  /* At 5+ tabs the chevron is always shown — keep at least one tab in the menu. */
  if (!overflow.length) {
    const removable = [...allTabs]
      .reverse()
      .find((tab) => visibleIds.has(tab.id) && tab.id !== activeId);
    if (removable) visibleIds.delete(removable.id);
    overflow = allTabs.filter((tab) => !visibleIds.has(tab.id));
  }

  return {
    visible: allTabs.filter((tab) => visibleIds.has(tab.id)),
    overflow,
  };
}

function tabMarkup({ id, route, label, iconId, active }) {
  return `
    <div class="topbar-tab${active ? ' topbar-tab--active' : ''}" role="tab"
         id="topbar-tab-${esc(id)}"
         data-tab-id="${esc(id)}"
         data-route="${esc(route)}"
         aria-selected="${active}"
         tabindex="${active ? '0' : '-1'}">
      ${icon(iconId, { size: 16, cls: 'topbar-tab__icon' })}
      <span class="topbar-tab__label">${esc(label)}</span>
      <button type="button" class="topbar-tab__close"
              aria-label="Close ${esc(label)} tab">
        ${icon('ZR-close', { size: 12 })}
      </button>
    </div>`;
}

function destroyOverflowMenu() {
  if (!overflowMenu) return;
  overflowMenu.close();
  overflowMenu.el.remove();
  overflowMenu = null;
}

function buildOverflowMenu(overflow) {
  destroyOverflowMenu();
  if (!overflow.length) return null;

  const items = overflow.map((tab) => ({
    label: tab.label,
    iconId: tab.iconId,
    multicolor: true,
    selected: tab.id === activeTabId,
    onClick: () => {
      activeTabId = tab.id;
      renderTabs();
      navigateToRoute(tab.route);
    },
  }));

  items.push('divider');
  items.push({
    label: 'Save Open Views',
    link: true,
    onClick: () => saveOpenViews(),
  });
  items.push({
    label: 'Close All',
    link: true,
    onClick: () => closeAllTabs(),
  });

  overflowMenu = createDropdownMenu(items, { width: 300, align: 'end' });
  return overflowMenu;
}

function ensureStructure() {
  if (listEl && overflowBtnEl) return;

  containerEl.innerHTML = `
    <div class="topbar-tabs__list" role="tablist" aria-label="Open views"></div>
    <button type="button" class="topbar-tabs__overflow" id="topbarTabsOverflow"
            aria-haspopup="menu" aria-expanded="false" hidden
            aria-label="More open views">
      ${CHEVRON}
    </button>`;

  listEl = containerEl.querySelector('.topbar-tabs__list');
  overflowBtnEl = containerEl.querySelector('.topbar-tabs__overflow');

  overflowBtnEl.addEventListener('click', (event) => {
    event.stopPropagation();
    if (tabs.length < OVERFLOW_TAB_THRESHOLD) return;
    const { overflow } = splitTabs(tabs, containerEl.clientWidth, activeTabId);
    if (!overflow.length) return;

    const menu = buildOverflowMenu(overflow);
    if (!menu) return;

    menu.toggle(overflowBtnEl);
    overflowBtnEl.setAttribute(
      'aria-expanded',
      String(menu.el.classList.contains('is-open')),
    );
  });

  document.addEventListener('click', () => {
    overflowBtnEl?.setAttribute(
      'aria-expanded',
      String(overflowMenu?.el?.classList.contains('is-open') ?? false),
    );
  });
}

function renderTabs() {
  if (!containerEl) return;

  if (!tabs.length) {
    containerEl.innerHTML = '';
    containerEl.hidden = true;
    listEl = null;
    overflowBtnEl = null;
    destroyOverflowMenu();
    return;
  }

  ensureStructure();
  containerEl.hidden = false;

  const width = containerEl.clientWidth;
  let { visible, overflow } = splitTabs(tabs, width, activeTabId);

  if (width === 0 && tabs.length >= OVERFLOW_TAB_THRESHOLD) {
    visible = tabs.slice(0, OVERFLOW_TAB_THRESHOLD - 1);
    overflow = tabs.slice(visible.length);
  }

  listEl.innerHTML = visible
    .map((tab) => tabMarkup({
      ...tab,
      active: tab.id === activeTabId,
    }))
    .join('');

  if (document.body.classList.contains('home-route')) {
    listEl.querySelectorAll('.topbar-tab').forEach((tab) => {
      tab.setAttribute('tabindex', '0');
      if (!tab.classList.contains('topbar-tab--active')) {
        tab.setAttribute('aria-selected', 'false');
      }
    });
  }

  const showOverflowControl = tabs.length >= OVERFLOW_TAB_THRESHOLD;
  overflowBtnEl.hidden = !showOverflowControl;
  overflowBtnEl.toggleAttribute('aria-hidden', !showOverflowControl);
  if (!showOverflowControl || overflow.length === 0) {
    destroyOverflowMenu();
  } else if (overflowMenu?.el?.classList.contains('is-open')) {
    buildOverflowMenu(overflow);
  }

  if (width === 0) {
    requestAnimationFrame(() => renderTabs());
  }
}

function navigateToRoute(route) {
  const hash = `#${route}`;
  if (location.hash !== hash) location.hash = hash;
  else window.dispatchEvent(new HashChangeEvent('hashchange'));
}

/** Persist the current open-tab set (proto — sessionStorage). */
export function saveOpenViews() {
  if (!tabs.length) return;

  sessionStorage.setItem(SAVED_OPEN_VIEWS_KEY, JSON.stringify({
    tabs: tabs.map(({ id, route, label, iconId }) => ({ id, route, label, iconId })),
    activeTabId,
    savedAt: Date.now(),
  }));

  showNotification({
    variant: 'success',
    text: 'Open views saved.',
  });
}

export function closeAllTabs() {
  tabs = [];
  activeTabId = null;
  destroyOverflowMenu();
  renderTabs();
  navigateToRoute('/explorer');
}

/**
 * Open or focus a tab for a view route.
 * @param {{ route: string, label?: string, iconId?: string, id?: string, navigate?: boolean }} opts
 */
export function openTab({
  route,
  label,
  iconId,
  id,
  navigate = false,
}) {
  const normalizedRoute = normalizeViewRoute(route);
  const resolvedLabel = label || tabLabelForRoute(route);
  const resolvedIcon = iconId || iconForRoute(route);
  const tabId = id || tabIdForRoute(route) || makeTabId(normalizedRoute, resolvedLabel, id);
  const existing = tabs.find((tab) => tab.id === tabId);

  if (existing) {
    existing.route = normalizedRoute;
    existing.label = resolvedLabel;
    existing.iconId = resolvedIcon;
  } else {
    tabs.push({
      id: tabId,
      route: normalizedRoute,
      label: resolvedLabel,
      iconId: resolvedIcon,
    });
  }

  activeTabId = tabId;
  renderTabs();

  if (navigate) navigateToRoute(normalizedRoute);
  return tabs.find((tab) => tab.id === tabId);
}

export function closeTab(tabId) {
  const index = tabs.findIndex((tab) => tab.id === tabId);
  if (index === -1) return;

  const wasActive = activeTabId === tabId;
  tabs.splice(index, 1);

  if (!tabs.length) {
    activeTabId = null;
    destroyOverflowMenu();
    renderTabs();
    if (wasActive) navigateToRoute('/explorer');
    return;
  }

  if (wasActive) {
    const next = tabs[Math.min(index, tabs.length - 1)];
    activeTabId = next.id;
    renderTabs();
    navigateToRoute(next.route);
    return;
  }

  renderTabs();
}

function resolveTabId(path, route, label) {
  return tabIdForRoute(path) || makeTabId(route, label);
}

function tabStateForPath(path) {
  if (path === '/import') {
    return {
      route: '/import',
      label: 'New Table',
      iconId: 'ZR-table24',
    };
  }

  if (isDashboardRoute(path)) {
    return {
      route: path,
      label: tabLabelForRoute(path),
      iconId: iconForRoute(path),
    };
  }

  const view = matchViewRoute(path);
  if (!view) return null;

  /* Entity routes keep their full path (/data/ontology/<id>,
     /data/table/<id>, /reports/…) so switching back to the tab
     restores the entity view, not the module landing view. */
  let route = normalizeViewRoute(keepsFullPath(path) ? path : view.route);
  if (path === '/data/edit-design') route = '/data/edit-design';
  if (path === '/data/model-diagram') route = '/data/model-diagram';

  return {
    route,
    label: tabLabelForRoute(path),
    iconId: iconForRoute(path),
  };
}

/** Sync active tab highlight from the current route (does not create tabs). */
export function syncActiveTab(path) {
  const state = tabStateForPath(path);
  if (!state) {
    activeTabId = null;
    renderTabs();
    return;
  }

  const { route, label, iconId } = state;
  const tabId = resolveTabId(path, route, label);
  const existing = tabs.find((tab) => tab.id === tabId);

  if (existing) {
    existing.route = route;
    existing.label = label;
    existing.iconId = iconId;
    activeTabId = tabId;
    renderTabs();
  }
}

/** On Home — tabs stay muted with none selected until clicked (then navigate away). */
export function syncHomeTabState(onHome) {
  if (onHome) {
    activeTabId = null;
    renderTabs();
    return;
  }
  renderTabs();
}

/** Rename the tab bound to an exact route (e.g. once async data
    resolves the real table label after a refresh). */
export function renameTabForRoute(route, label) {
  const tab = tabs.find((t) => t.route === route);
  if (!tab || tab.label === label) return;
  const wasActive = activeTabId === tab.id;
  tab.label = label;
  tab.id = makeTabId(route, label);
  if (wasActive) activeTabId = tab.id;
  renderTabs();
}


/** Ensure a tab exists when landing on a view route from other entry points. */
export function ensureTabForRoute(path) {
  const state = tabStateForPath(path);
  if (!state) return;

  const { route, label, iconId } = state;
  const tabId = resolveTabId(path, route, label);
  if (tabs.some((tab) => tab.id === tabId)) {
    syncActiveTab(path);
    return;
  }
  openTab({
    route,
    label,
    iconId,
    id: tabId,
    navigate: false,
  });
}

export function init(host = document.getElementById('topbarTabs')) {
  containerEl = host;
  if (!containerEl) {
    console.warn('[topbar-tabs] mount host #topbarTabs not found');
    return;
  }

  containerEl.addEventListener('click', (event) => {
    const closeBtn = event.target.closest('.topbar-tab__close');
    if (closeBtn) {
      event.stopPropagation();
      const tabEl = closeBtn.closest('.topbar-tab');
      const tabId = tabEl?.dataset.tabId;
      if (tabId) closeTab(tabId);
      return;
    }

    const tabEl = event.target.closest('.topbar-tab');
    if (!tabEl || tabEl.getAttribute('aria-disabled') === 'true') return;

    const tabId = tabEl.dataset.tabId;
    const route = tabEl.dataset.route;
    if (!tabId || !route) return;

    activeTabId = tabId;
    renderTabs();
    navigateToRoute(route);
  });

  if (!resizeObserver) {
    resizeObserver = new ResizeObserver(() => renderTabs());
    resizeObserver.observe(containerEl);
  }

  renderTabs();
}

/* ── Compatibility for Home + Model Registry (SEP30 API) ─── */

let workspaceName = 'Zoho SalesIQ Advanced Analytics';

/** Set the active workspace name shown in the top bar picker. */
export function enterWorkspace(name) {
  if (name) workspaceName = name;
  const label = document.querySelector('.topbar-workspace__label');
  if (!label) return;
  label.textContent = workspaceName;
  label.setAttribute('data-tooltip', workspaceName);
}

/** Alias used by Home / Model Registry — opens or focuses a topbar tab. */
export function openTopbarTab({
  id,
  label,
  route,
  iconId = 'ZA-AutoML_nav',
  navigate = false,
} = {}) {
  return openTab({ id, label, route, iconId, navigate });
}

/** Mark the open tab matching `route` as active (prefix match for compare routes). */
export function syncTopbarTabForRoute(route) {
  const normalized = String(route || '')
    .replace(/^#/, '')
    .replace(/^\/*/, '/');
  if (!normalized) return false;

  const exact = tabs.find((t) => {
    const tabRoute = String(t.route || '').replace(/^\/*/, '/');
    return tabRoute === normalized;
  });
  if (exact) {
    activeTabId = exact.id;
    renderTabs();
    return true;
  }

  let best = null;
  let bestLen = -1;
  tabs.forEach((t) => {
    const tabRoute = String(t.route || '').replace(/^\/*/, '/');
    if (normalized === tabRoute || normalized.startsWith(`${tabRoute}/`)) {
      if (tabRoute.length > bestLen) {
        best = t;
        bestLen = tabRoute.length;
      }
    }
  });
  if (!best) return false;
  activeTabId = best.id;
  renderTabs();
  return true;
}

/** Alias — topbar mount calls initTopbarTabs(). */
export function initTopbarTabs(host) {
  init(host);
}

/* ============================================================
   dependency-details-pane.js — Dependency Details right pane
   Shell: za-right-pane · Tabs · explorer-dependency-card grid
   Trigger: Card More / More Info → Dependency Details
   ============================================================ */

import { icon } from '../../icons.js';
import { card } from '../../components/card.js';
import { tabs, initTabs } from '../../components/tabs.js';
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

const DEFAULT_DESCRIPTION = 'List of objects which are dependent on this Query Table.';

/** Sample dependency catalog used by Explorer + showcase. */
export const DEFAULT_DEPENDENCY_DATA = {
  parents: [
    {
      id: 'tasks',
      title: 'Tasks',
      description: 'This table contains the Zoho Projects Tasks module data synced into Analytics.',
      level: 'Level 1',
      thumb: 'ZR-table24',
    },
    {
      id: 'task-work-hours',
      title: 'Task Work Hours Planned',
      description: 'This table contains the mapping of Tasks and planned work hours from Projects.',
      level: 'Level 1',
      thumb: 'ZR-table24',
    },
  ],
  childViews: [
    {
      id: 'task-status-chart',
      title: 'Task Status Breakdown',
      description: 'Chart summarizing open vs completed tasks by owner and priority.',
      level: 'Level 1',
      thumb: 'ZR-chart24',
    },
    {
      id: 'overdue-tasks',
      title: 'Overdue Tasks Summary',
      description: 'Summary view highlighting overdue tasks across active projects.',
      level: 'Level 2',
      thumb: 'ZR-chart24',
    },
  ],
  childTables: [
    {
      id: 'sub-tasks',
      title: 'Sub-Tasks',
      description: 'Derived table of first-level sub-tasks linked to parent task records.',
      level: 'Level 1',
      thumb: 'ZR-table24',
    },
    {
      id: 'task-logs',
      title: 'Task Logs',
      description: 'Activity log entries generated from task updates and status changes.',
      level: 'Level 1',
      thumb: 'ZR-table24',
    },
  ],
  dashboards: [
    {
      id: 'project-health',
      title: 'Project Health Dashboard',
      description: 'Executive dashboard combining task progress, workload, and milestone risk.',
      level: 'Level 1',
      thumb: 'ZR-dashboard24',
    },
    {
      id: 'resource-util',
      title: 'Resource Utilization',
      description: 'Dashboard tracking planned vs actual hours across teams and projects.',
      level: 'Level 2',
      thumb: 'ZR-dashboard24',
    },
  ],
};

function dependencyCard(item) {
  const thumb = item.thumb || 'ZR-table24';
  return card({
    id: item.id,
    title: item.title,
    description: item.description,
    additional: item.level || 'Level 1',
    media: icon(thumb, { size: 56, cls: 'za-icon--multicolor' }),
    showCheck: false,
    showFav: false,
    showMore: false,
    showOpen: true,
    cls: 'explorer-dependency-card',
  });
}

function panelMarkup(items, emptyText) {
  if (!items?.length) {
    return `
      <div class="explorer-dependency-details-pane__empty">
        <p class="explorer-dependency-details-pane__empty-text">${esc(emptyText)}</p>
      </div>`;
  }
  return `
    <div class="explorer-dependency-details-pane__grid">
      ${items.map(dependencyCard).join('')}
    </div>`;
}

function bodyMarkup({ data = DEFAULT_DEPENDENCY_DATA, tabsName = 'dependency-details-tabs' } = {}) {
  const catalog = { ...DEFAULT_DEPENDENCY_DATA, ...data };
  const counts = {
    parents: catalog.parents?.length || 0,
    childViews: catalog.childViews?.length || 0,
    childTables: catalog.childTables?.length || 0,
    dashboards: catalog.dashboards?.length || 0,
  };

  return `
    <div class="explorer-dependency-details-pane__content">
      ${tabs({
        tier: 'primary',
        labels: [
          `Parent Tables (${counts.parents})`,
          `Child Views (${counts.childViews})`,
          `Child Tables (${counts.childTables})`,
          `Dashboards (${counts.dashboards})`,
        ],
        selected: 0,
        bottomLine: true,
        name: tabsName,
        cls: 'explorer-dependency-details-pane__tabs',
      })}
      <div class="explorer-dependency-details-pane__panels">
        <div class="explorer-dependency-details-pane__panel" data-dependency-panel="0">
          ${panelMarkup(catalog.parents, 'No parent tables found.')}
        </div>
        <div class="explorer-dependency-details-pane__panel" data-dependency-panel="1" hidden>
          ${panelMarkup(catalog.childViews, 'No dependent views found.')}
        </div>
        <div class="explorer-dependency-details-pane__panel" data-dependency-panel="2" hidden>
          ${panelMarkup(catalog.childTables, 'No child tables found.')}
        </div>
        <div class="explorer-dependency-details-pane__panel" data-dependency-panel="3" hidden>
          ${panelMarkup(catalog.dashboards, 'No dependent dashboards found.')}
        </div>
      </div>
    </div>`;
}

/**
 * @param {object} [opts]
 * @param {string} [opts.id]
 * @param {boolean} [opts.visible]
 * @param {string} [opts.viewTitle]
 * @param {string} [opts.description]
 * @param {object} [opts.data]
 */
export function dependencyDetailsPaneMarkup({
  id = 'zaDependencyDetailsPane',
  visible = false,
  viewTitle = 'Derived Task Details',
  description = DEFAULT_DESCRIPTION,
  data = DEFAULT_DEPENDENCY_DATA,
} = {}) {
  const titleId = `${id}-title`;

  return `
    <aside class="za-right-pane za-right-pane--m explorer-dependency-details-pane"
           id="${esc(id)}"
           role="complementary" aria-labelledby="${esc(titleId)}"${visible ? '' : ' hidden'}>
      <header class="za-right-pane__header">
        <div class="za-right-pane__heading">
          <div class="za-right-pane__title-row">
            <h2 class="za-right-pane__title" id="${esc(titleId)}" data-dependency-title>
              Dependency Details of ${esc(viewTitle)}
            </h2>
          </div>
          <p class="za-right-pane__desc" data-dependency-desc>${esc(description)}</p>
        </div>
        <button type="button" class="za-right-pane__close" data-dependency-close aria-label="Close">
          ${PANE_CLOSE}
        </button>
      </header>
      <div class="za-right-pane__body">
        ${bodyMarkup({ data, tabsName: `${id}-tabs` })}
      </div>
    </aside>`;
}

/**
 * @param {object} [opts]
 * @param {HTMLElement|string} [opts.host]
 * @param {string} [opts.id]
 * @param {string} [opts.viewTitle]
 * @param {string} [opts.description]
 * @param {object} [opts.data]
 * @param {() => void} [opts.onCancel]
 * @param {(open: boolean) => void} [opts.onOpenChange]
 */
export function createDependencyDetailsPane({
  host,
  id = 'zaDependencyDetailsPane',
  viewTitle = 'Derived Task Details',
  description = DEFAULT_DESCRIPTION,
  data = DEFAULT_DEPENDENCY_DATA,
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
    setContext() {},
    reset() {},
    destroy() {},
  };
  if (!mount) return empty;

  let currentTitle = viewTitle;
  let currentDescription = description;
  let currentData = { ...DEFAULT_DEPENDENCY_DATA, ...data };

  mount.insertAdjacentHTML('beforeend', dependencyDetailsPaneMarkup({
    id,
    viewTitle: currentTitle,
    description: currentDescription,
    data: currentData,
  }));
  const el = document.getElementById(id);
  if (!el) return empty;

  const wireTabs = () => {
    initTabs(el);
    const tablist = el.querySelector('.explorer-dependency-details-pane__tabs');
    if (!tablist || tablist.dataset.dependencyTabsBound === '1') return;
    tablist.dataset.dependencyTabsBound = '1';
    tablist.addEventListener('click', (event) => {
      const tab = event.target.closest('.za-tabs__tab');
      if (!tab || !tablist.contains(tab)) return;
      const index = Number(tab.dataset.tabsIndex ?? 0);
      el.querySelectorAll('[data-dependency-panel]').forEach((panel) => {
        panel.hidden = Number(panel.dataset.dependencyPanel) !== index;
      });
    });
  };

  const resetTabs = () => {
    el.querySelectorAll('.za-tabs__tab').forEach((tab, i) => {
      const on = i === 0;
      tab.classList.toggle('is-selected', on);
      tab.setAttribute('aria-selected', String(on));
    });
    el.querySelectorAll('[data-dependency-panel]').forEach((panel) => {
      panel.hidden = Number(panel.dataset.dependencyPanel) !== 0;
    });
  };

  const refreshBody = () => {
    const body = el.querySelector('.za-right-pane__body');
    const titleEl = el.querySelector('[data-dependency-title]');
    const descEl = el.querySelector('[data-dependency-desc]');
    if (titleEl) titleEl.textContent = `Dependency Details of ${currentTitle}`;
    if (descEl) descEl.textContent = currentDescription;
    if (body) {
      body.innerHTML = bodyMarkup({
        data: currentData,
        tabsName: `${id}-tabs-${Date.now()}`,
      });
      const tablist = body.querySelector('.explorer-dependency-details-pane__tabs');
      if (tablist) delete tablist.dataset.dependencyTabsBound;
      wireTabs();
    }
  };

  wireTabs();

  const setContext = ({
    viewTitle: nextTitle,
    description: nextDescription,
    data: nextData,
  } = {}) => {
    if (nextTitle) currentTitle = nextTitle;
    if (nextDescription) currentDescription = nextDescription;
    if (nextData) currentData = { ...DEFAULT_DEPENDENCY_DATA, ...nextData };
    refreshBody();
  };

  const setOpen = (open) => {
    setRightPaneOpen(el, open, {
      paneEl: el,
      onOpenChange,
      onOpened: () => resetTabs(),
    });
  };

  const open = () => setOpen(true);
  const close = () => setOpen(false);
  const toggle = () => setOpen(!el.classList.contains('is-open'));

  const reset = () => {
    resetTabs();
  };

  el.querySelector('[data-dependency-close]')?.addEventListener('click', () => {
    close();
    onCancel?.();
  });

  return {
    el,
    open,
    close,
    toggle,
    isOpen: () => el.classList.contains('is-open'),
    setContext,
    reset,
    destroy() {
      el.remove();
    },
  };
}


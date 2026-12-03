/* ============================================================
   ontology-list.js — Ontology list view
   ------------------------------------------------------------
   Landing view once ontologies exist (store.status === 'list'):
   zdf-style list built on the DS List View component —
   search, name sort, "Filter by" panel (Mode / Source System /
   Created), hover row menu (Open / Delete). Row click opens the
   ontology graph in a product tab (/data/ontology/<id>).
   ============================================================ */

import { icon } from '../../icons.js';
import { status } from '../../components/status.js';
import { createDropdownMenu } from '../../components/popup-menu.js';
import {
  listView,
  listTable,
  listRow,
  listEmptyRow,
  listRowMenuBtn,
  initListView,
  createListFilter,
} from '../../components/list-view.js';
import { store, liveVersion } from './ontology-store.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&' + 'amp;')
    .replace(/</g, '&' + 'lt;')
    .replace(/"/g, '"' + 'quot;');

/* Column cls hooks size the fixed-layout columns in
   css/ontology/ontology.css; the description column carries no
   width so it absorbs the space the other columns don't use. */
const COLUMNS = [
  { key: 'name', label: 'Name', sortable: true, cls: 'ont-list__th--name' },
  { key: 'description', label: 'Description' },
  { key: 'tables', label: 'Source Tables', cls: 'ont-list__th--tables' },
  { key: 'entities', label: 'Entities', cls: 'ont-list__th--entities' },
  { key: 'created', label: 'Created', cls: 'ont-list__th--created' },
  { key: 'actions', label: '', cls: 'za-list-table__th--actions' },
];

const FILTER_COLUMNS = [
  { key: 'created', label: 'Created', kind: 'date' },
];

const dateFmt = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', year: 'numeric',
  hour: 'numeric', minute: '2-digit',
});

/* List state — module-level so it survives in-place re-renders. */
let query = '';
let sortAsc = true;
let filter = null;
let rowMenu = null;

function matchesQuery(ontology, q) {
  return [
    ontology.name,
    ontology.description,
    ontology.modeLabel,
    ontology.status,
    'live',
    ...(ontology.draft ? ['draft'] : []),
    ...ontology.sources,
    ...ontology.tables,
  ].some((v) => String(v).toLowerCase().includes(q));
}

function visibleOntologies() {
  const q = query.trim().toLowerCase();
  let rows = [...store.ontologies];
  if (q) rows = rows.filter((o) => matchesQuery(o, q));
  if (filter) rows = rows.filter((o) => filter.test(o));
  rows.sort((a, b) => (sortAsc
    ? a.name.localeCompare(b.name)
    : b.name.localeCompare(a.name)));
  return rows;
}

/* zdf-style version badge, shown in the Name column right after the
   name text: while a draft waits to be published it replaces the
   live badge — the live version stays visible in the history pane. */
function versionBadgesHtml(ontology) {
  const live = liveVersion(ontology);
  const badge = ontology.draft
    ? status({ status: 'info', label: `v${ontology.draft.version} draft`, showIcon: false })
    : live
      ? status({ status: 'success', label: `v${live.version} live`, showIcon: false })
      : status({ status: 'success', label: ontology.status, showIcon: false });
  return `<span class="ont-list-badges">${badge}</span>`;
}

function rowHtml(ontology) {
  return listRow({
    id: ontology.id,
    cells: [
      `<span class="ont-list-name">
        <span class="za-list-table__name">${esc(ontology.name)}</span>
        ${versionBadgesHtml(ontology)}
      </span>`,
      `<span class="za-list-table__desc">${esc(ontology.description)}</span>`,
      `<span class="za-list-table__muted">${ontology.tables.length} tables</span>`,
      `<span class="za-list-table__muted">${ontology.entities}</span>`,
      `<span class="za-list-table__muted">${esc(dateFmt.format(new Date(ontology.created)))}</span>`,
      listRowMenuBtn({ id: ontology.id, label: `More actions for ${ontology.name}` }),
    ],
  });
}

function rowsHtml() {
  const rows = visibleOntologies();
  if (!rows.length) {
    return listEmptyRow(COLUMNS.length, {
      title: 'No ontologies found',
      text: 'Try adjusting your search or filter.',
    });
  }
  return rows.map(rowHtml).join('');
}

export function renderOntologyList() {
  return listView({
    title: 'Ontology',
    cls: 'ont-list',
    searchPlaceholder: 'Search ontologies',
    searchLabel: 'Search ontologies',
    searchValue: query,
    filter: true,
    action: {
      id: 'ontListCreateBtn',
      label: 'Create new ontology',
      icon: icon('ZA-addColumn', { size: 16, cls: 'za-btn__icon' }),
    },
    body: listTable({
      columns: COLUMNS,
      rows: rowsHtml(),
      ariaLabel: 'Ontologies',
    }),
  });
}

/**
 * @param {object}   handlers
 * @param {() => void} handlers.onCreate          open the create pane
 * @param {(id: string) => void} handlers.onOpen  open the ontology graph
 * @param {(id: string) => void} handlers.onDelete delete the ontology
 */
export function initOntologyList({ onCreate, onOpen, onDelete } = {}) {
  const root = document.querySelector('.za-list-view');
  if (!root) return;
  const tbody = root.querySelector('[data-list-rows]');

  const rerenderRows = () => {
    if (tbody) tbody.innerHTML = rowsHtml();
  };

  filter = createListFilter({
    columns: FILTER_COLUMNS,
    onApply: rerenderRows,
  });
  filter.mount(root);

  initListView(root, {
    onSearch: (value) => {
      query = value;
      rerenderRows();
    },
    onSort: () => {
      sortAsc = !sortAsc;
      rerenderRows();
    },
  });

  root.querySelector('#ontListCreateBtn')?.addEventListener('click', () => {
    onCreate?.();
  });

  rowMenu = createDropdownMenu([
    { label: 'Open', onClick: () => onOpen?.(rowMenu.el.dataset.id) },
    'divider',
    { label: 'Delete', danger: true, onClick: () => onDelete?.(rowMenu.el.dataset.id) },
  ]);

  root.addEventListener('click', (e) => {
    const menuBtn = e.target.closest('[data-list-row-menu]');
    if (menuBtn) {
      e.stopPropagation();
      rowMenu.el.dataset.id = menuBtn.dataset.listRowMenu;
      rowMenu.toggle(menuBtn);
      return;
    }
    const row = e.target.closest('.za-list-table__row[data-id]');
    if (row) onOpen?.(row.dataset.id);
  });

  /* Keyboard: Enter / Space opens the focused row. */
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const row = e.target.closest('.za-list-table__row[data-id]');
    if (!row) return;
    e.preventDefault();
    onOpen?.(row.dataset.id);
  });
}

export function destroyOntologyList() {
  if (rowMenu) {
    rowMenu.close();
    rowMenu.el.remove();
    rowMenu = null;
  }
  if (filter) {
    filter.destroy();
    filter = null;
  }
}

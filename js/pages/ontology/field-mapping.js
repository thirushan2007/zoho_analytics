/* ============================================================
   field-mapping.js — Field mapping
   (Data → Ontology → "Map model", or Data table → "Map model")

   Opens in a wide right pane over the current screen — same as
   zdf's activation flow, where field mapping is a side panel.
   The #/data/field-mapping route still renders it full-page.

   Normalizes one denormalized source table into 2+ canonical
   ontology models — the inverse of zdf's activation flow
   (canonical models → flat destination). The zdf field-mapper
   lib (libs/field-mapper) is reused as-is; the flip is done
   host-side:
     · sources = [the raw table]  (left, frozen — first source
       is auto-primary, so no path/merge/remove header actions)
     · targets = canonical models (right, stacked)
     · the lib's "+" add-model button is DOM-moved from the
       source search header to the target search header, and
       the search titles are retitled, in onRenderComplete.

   Entry context ({ nodeId?, tableId? }) is passed straight to
   openFieldMappingPanel(); the full-page route falls back to
   sessionStorage 'ont-fm-context'. Mapper edits sync back to
   the ontology store for the node's primary table so the node
   panel reflects them.

   Wizard mode (From scratch) — openFieldMappingWizard():
   the same panel walks the selected source tables one step at a
   time (Back / Next / Finish). There is no AI draft, so each
   table starts with no target models: the user creates their own
   from "+ Add model" and maps fields by hand. Finishing promotes
   the drawn mappings into real models (manual-models.js) and
   hands them back to the host, which saves the ontology and
   populates the canvas.
   ============================================================ */

import { icon } from '../../icons.js';
import { link } from '../../components/link.js';
import { button } from '../../components/button.js';
import { searchField } from '../../components/input.js';
import { checkbox } from '../../components/checkbox.js';
import { createDropdownMenu } from '../../components/popup-menu.js';
import { createRightPane } from '../../components/right-pane.js';
import { showNotification } from '../../components/notification.js';
import { openTab } from '../../components/topbar-tabs.js';
import {
  NODES,
  SOURCES,
  sourceTableById,
  defaultFieldMapping,
} from './ontology-model.js';
import { loadSourceTables } from './source-tables.js';
import { store, setMapping, activeOntologyTables } from './ontology-store.js';
import {
  buildMapperData,
  modelsFedBy,
  selectableTables,
} from './field-mapping-data.js';
import {
  finalizeManualNodes,
  manualNodes,
} from './manual-models.js';

export const FIELD_MAPPING_PATH = '/data/field-mapping';
const CONTEXT_KEY = 'ont-fm-context';
/* Same definer tab as Edit Design / canvas → Add model. */
const MODEL_EDITOR_ROUTE = '/data/model-editor';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/"/g, '"');

/* ── Session state (module-cached, survives hash navigation) ── */
const state = {
  nodeId: null,   /* ontology model the user came from, if any */
  tableId: null,  /* current source table */
  targetNodeIds: [],
};

/* Wizard run (From scratch): one step per selected source table.
   `null` when the panel is opened for a single model / table. */
let wizard = null;
const mappingsByPair = {};    /* `${tableId}::${nodeId}` → columnMappings[] */
const newColumnsByNode = {};  /* nodeId → columns created inside the mapper */
const addedModelsByTable = {};/* tableId → nodeIds added via "Add models" */

let canvasEl = null;
let mapper = null;
let sourceMenu = null;
let addPane = null;
let hostPane = null;

/* ── Panel footer (Save / Cancel) ───────────────────────────
   Panel-mode edits sync to the ontology store live, so a snapshot
   is taken on open: Cancel (or X / backdrop / Escape — any close
   without Save) rolls the whole session back; Save keeps the
   synced edits. The snapshot rides the suspend/resume hand-off
   to the model editor, so Cancel still reverts to the original
   open state after a round-trip. Wizard mode has its own footer
   (Back / Next / Finish) and never snapshots. */
let panelSnapshot = null;
let panelSaved = false;

function snapshotPanelState() {
  panelSnapshot = {
    mappingsByPair: structuredClone(mappingsByPair),
    newColumnsByNode: structuredClone(newColumnsByNode),
    addedModelsByTable: structuredClone(addedModelsByTable),
    targetNodeIds: [...state.targetNodeIds],
    storeMappings: new Map([...store.mappings].map(([k, v]) => [k, { ...v }])),
  };
  panelSaved = false;
}

function restorePanelState() {
  if (!panelSnapshot) return;
  Object.keys(mappingsByPair).forEach((key) => delete mappingsByPair[key]);
  Object.assign(mappingsByPair, panelSnapshot.mappingsByPair);
  Object.keys(newColumnsByNode).forEach((key) => delete newColumnsByNode[key]);
  Object.assign(newColumnsByNode, panelSnapshot.newColumnsByNode);
  Object.keys(addedModelsByTable).forEach((key) => delete addedModelsByTable[key]);
  Object.assign(addedModelsByTable, panelSnapshot.addedModelsByTable);
  state.targetNodeIds = [...panelSnapshot.targetNodeIds];
  store.mappings = panelSnapshot.storeMappings;
}

const pairKey = (tableId, nodeId) => `${tableId}::${nodeId}`;
const nodeById = (id) => NODES.find((n) => n.id === id);

/* ── Context + data ───────────────────────────────────────── */
function applyContext(ctx = {}) {
  state.nodeId = ctx.nodeId && nodeById(ctx.nodeId) ? ctx.nodeId : null;
  state.tableId = ctx.tableId && sourceTableById[ctx.tableId] ? ctx.tableId : null;
  if (!state.tableId) {
    /* Node's primary table may not exist in the source-tables JSON
       (e.g. a model whose raw table isn't imported) — fall back to a
       table that does so the mapper always opens with real columns. */
    const nodeTable = nodeById(state.nodeId)?.table;
    state.tableId = (nodeTable && sourceTableById[nodeTable]) ? nodeTable : 'crm_accounts';
  }
  state.targetNodeIds = defaultTargets(state.tableId, state.nodeId);
}

function readContext() {
  try {
    const raw = sessionStorage.getItem(CONTEXT_KEY);
    applyContext(raw ? JSON.parse(raw) : {});
  } catch {
    applyContext({});
  }
}

function defaultTargets(tableId, nodeId) {
  /* From scratch: no AI draft — only models the user added here. */
  if (wizard) return [...(addedModelsByTable[tableId] || [])];
  const fed = modelsFedBy(tableId, activeOntologyTables()).map((n) => n.id);
  const base = [...new Set([...fed, ...(addedModelsByTable[tableId] || [])])];
  return nodeId && base.includes(nodeId)
    ? [nodeId, ...base.filter((id) => id !== nodeId)]
    : base;
}

function buildData() {
  const data = buildMapperData({
    tableId: state.tableId,
    targetNodeIds: state.targetNodeIds,
    newColumnsByNode,
  });
  /* Per-pair user edits win over the AI-proposed seed; in wizard
     mode there is no seed at all — every mapping is hand-drawn. */
  data.mappings = state.targetNodeIds
    .map((nodeId) => {
      const seeded = wizard ? null : data.mappings.find((m) => m.targetTableId === nodeId);
      const columnMappings = mappingsByPair[pairKey(state.tableId, nodeId)]
        || (seeded ? seeded.columnMappings : []);
      return { sourceTableId: state.tableId, targetTableId: nodeId, columnMappings };
    })
    .filter((m) => m.columnMappings.length);
  return data;
}

/* Persist the mapper's current state for a target model. */
function persistPair(nodeId) {
  if (!mapper || !nodeId) return;
  const data = mapper.getData();
  const pair = data.mappings.find(
    (m) => m.targetTableId === nodeId && m.sourceTableId === state.tableId
  );
  mappingsByPair[pairKey(state.tableId, nodeId)] = pair ? pair.columnMappings : [];

  const table = data.tables.find((t) => t.id === nodeId);
  const node = nodeById(nodeId);
  if (table && node) {
    const schemaIds = new Set(node.schema.map((f) => f.name));
    newColumnsByNode[nodeId] = table.fields
      .filter((f) => !schemaIds.has(f.id))
      .map((f) => ({ id: f.id, name: f.name, datatype: f.datatype }));
  }
}

/* Reflect primary-table edits in the ontology store (node panel). */
function syncStoreCreate(info) {
  const node = nodeById(info?.targetTableId);
  if (!node || node.table !== state.tableId || !info.targetColumnId || !info.sourceColumnId) return;
  setMapping(node.id, info.targetColumnId, info.sourceColumnId);
}

function syncStoreDelete(info) {
  const node = nodeById(info?.targetTableId);
  if (!node || node.table !== state.tableId || !info.targetColumnId) return;
  setMapping(node.id, info.targetColumnId, defaultFieldMapping(node)[info.targetColumnId]);
}

/* ── Mapper mount (destroy + re-create on structural change) ─ */
function mountMapper() {
  if (!canvasEl || !window.DataModelMapping) return;
  if (mapper) {
    try { mapper.destroy(); } catch { /* already torn down */ }
    mapper = null;
  }
  canvasEl.innerHTML = '';
  mapper = new window.DataModelMapping({
    container: canvasEl,
    data: buildData(),
    placeholderContent: `
      <div class="ont-fm__placeholder">
        <p class="ont-fm__placeholder-title">No models yet</p>
        <p class="ont-fm__placeholder-text">${wizard
          ? 'Create a model with “+ Add model”, then drag columns from this table onto its fields.'
          : 'Add a canonical model to start mapping columns.'}</p>
      </div>`,
    onConnectionCreate: (info) => {
      persistPair(info?.targetTableId);
      syncStoreCreate(info);
      syncWizardFooter();
    },
    onConnectionDelete: (info) => {
      persistPair(info?.targetTableId);
      syncStoreDelete(info);
      syncWizardFooter();
    },
    onNewColumnCreate: (info) => { persistPair(info?.targetTableId); syncWizardFooter(); },
    onRenderComplete: flipUi,
    onAddModel: () => openAddModels(),
    onActionClick: handleActionClick,
    onSubPanelOpen: (info) => showNotification({
      variant: 'default',
      text: `${info?.title || 'This option'} isn't part of the field-mapping prototype yet.`,
    }),
  });
  /* The constructor only builds state — the host drives the render
     (same as zdf activation, which calls render() after mounting). */
  mapper.render();
}

/* Target-node action icons (trash) → remove the model from the canvas. */
function handleActionClick({ action, tableId } = {}) {
  if (action?.type !== 'remove' || !tableId) return;
  state.targetNodeIds = state.targetNodeIds.filter((id) => id !== tableId);
  addedModelsByTable[state.tableId] = (addedModelsByTable[state.tableId] || []).filter((id) => id !== tableId);
  delete mappingsByPair[pairKey(state.tableId, tableId)];
  mountMapper();
  syncWizardFooter();
}

/* ── Host-side flip (runs after every lib render) ─────────── */
function flipUi() {
  if (!canvasEl) return;
  const sourceSearch = canvasEl.querySelector('.zdp_dm_source_search');
  const targetSearch = canvasEl.querySelector('.zdp_dm_target_search');

  const sourceTitle = sourceSearch?.querySelector('.zdp_dm_search_title');
  if (sourceTitle) sourceTitle.textContent = 'Source table';
  const targetTitle = targetSearch?.querySelector('.zdp_dm_search_title');
  if (targetTitle) targetTitle.textContent = 'Canonical models';

  /* Replace the lib's "+" icon button with a za-link text action on
     the models side — activation adds source tables; we add canonical
     models. (Re-injected after every lib render, which rebuilds DOM.) */
  const addBtn = canvasEl.querySelector('.zdp_dm_add_model_btn');
  if (addBtn) addBtn.style.display = 'none';
  const targetHeader = targetSearch?.querySelector('.zdp_dm_search_header');
  if (targetHeader && !targetHeader.querySelector('.ont-fm__add-link')) {
    targetHeader.insertAdjacentHTML('beforeend', link({ label: '+ Add model', cls: 'ont-fm__add-link' }));
    targetHeader.querySelector('.ont-fm__add-link')?.addEventListener('click', () => openAddModels());
  }

  injectSourceSelector(sourceSearch);
  restyleCanvasControls();
  collapseUnmappedSections();
  compactLayout();
}

/* Canvas controls → reference toolbar order: undo, redo, AI Map, Filter,
   Reset — two icon buttons flanking the AI Map button on each side.
   "Remove mapping" becomes an icon-only Reset (same look as the Filter
   funnel); "Auto map" becomes "AI Map" (the lib already ships the
   sparkles icon segment). Re-applied after every lib render, which
   rebuilds the bar — each flip is guarded / idempotent. */
function restyleCanvasControls() {
  const bar = canvasEl.querySelector('.zdp_dm_canvas_controls');
  if (!bar) return;

  const undoBtn = bar.querySelector('#zdp_dm_undo_btn');
  const redoBtn = bar.querySelector('#zdp_dm_redo_btn');
  const aiBtn = bar.querySelector('#zdp_dm_ai_map_btn');
  const filterDrop = bar.querySelector('#zdp_dm_col_filter_drop');
  const resetBtn = bar.querySelector('#zdp_dm_reset_btn');

  /* Reset: text button → icon-only (X, same look as the Filter funnel). */
  if (resetBtn && !resetBtn.classList.contains('zdp_dm_ctrl_icon')) {
    resetBtn.classList.remove('zdp_dm_ctrl_text');
    resetBtn.classList.add('zdp_dm_ctrl_icon');
    resetBtn.innerHTML = icon('ZR-close', { size: 14 });
  }

  /* Accessible names + DS tooltips (the lib ships native title=). */
  [
    [undoBtn, 'Undo (Ctrl+Z)'],
    [redoBtn, 'Redo (Ctrl+Shift+Z)'],
    [filterDrop?.querySelector('.zdp_dm_filter_drop_btn'), 'Filter columns'],
    [resetBtn, 'Reset all mappings'],
    [aiBtn, 'AI auto-map'],
  ].forEach(([btn, label]) => {
    if (!btn) return;
    btn.removeAttribute('title');
    btn.setAttribute('aria-label', label);
    btn.setAttribute('data-tooltip', label);
  });

  /* Order: undo, redo, AI Map, Filter, Reset — append() moves the
     existing nodes, so this is a no-op once the order holds. */
  if (undoBtn && redoBtn && aiBtn && filterDrop && resetBtn) {
    bar.append(undoBtn, redoBtn, aiBtn, filterDrop, resetBtn);
  }

  const aiLabel = aiBtn?.querySelector('span:last-child');
  if (aiLabel) aiLabel.textContent = 'AI Map';
}


/* Unmapped sections start collapsed on both sides — only mapped rows
   are visible until the user expands. Uses the lib's own toggle path
   (title-wrapper click) so sibling nodes reflow and any connections
   become section-anchor proxies. */
function collapseUnmappedSections() {
  canvasEl.querySelectorAll('.zdp_dm_unmapped_section').forEach((section) => {
    const list = section.querySelector('.zdp_dm_columns_list');
    const header = section.querySelector('.zdp_dm_section_header');
    const collapseText = section.querySelector('.zdp_dm_collapse_text');
    const listHidden = !list || list.style.display === 'none';
    const isExpanded = header?.classList.contains('zdp_dm_section_header_expanded');
    if (!listHidden && isExpanded) {
      section.querySelector('.zdp_dm_section_title_wrapper')?.click();
    } else if (listHidden && isExpanded) {
      /* Empty section: the lib hid the list but left the header expanded. */
      header.classList.remove('zdp_dm_section_header_expanded');
      if (collapseText) collapseText.textContent = 'Expand';
    }
  });
}

/* The canvas controls float at the very top edge, freeing the strip
   below — pull the search bars up to 45px and shift both node columns
   up by the same delta so the search→node spacing rhythm holds.
   (Lib defaults: search bars 96px, first node 188px.)
   Also normalize the target stack to the lib's own 30px gap using live
   heights — the lib stacks from height estimates (estimateTableHeight),
   which over-estimates once unmapped sections collapse. Positioned
   elements are the lyte wrappers: #dm_lib_node_<tableId>. */
const SEARCH_BAR_TOP = 45;
const NODE_TOP_SHIFT = 96 - SEARCH_BAR_TOP;

function compactLayout() {
  requestAnimationFrame(() => {
    if (!canvasEl) return;
    canvasEl.querySelectorAll('#search_bar_source, #search_bar_target').forEach((el) => {
      el.style.top = `${SEARCH_BAR_TOP}px`;
      mapper?.lyteHelper?.updateItem?.(el);
    });
    ['source', 'target'].forEach((side) => {
      const nodes = [...canvasEl.querySelectorAll('[id^="dm_lib_node_"]')]
        .filter((el) => el.style.top && el.querySelector(`.zdp_dm_${side}_node`))
        .sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top));
      let prev = null;
      for (const el of nodes) {
        el.style.top = prev
          ? `${parseFloat(prev.style.top) + prev.offsetHeight + 30}px`
          : `${188 - NODE_TOP_SHIFT}px`;
        mapper?.lyteHelper?.updateItem?.(el);
        prev = el;
      }
    });
    mapper?._repositionAllIntermediateIcons?.();
    mapper?.lyteHelper?._redrawAll?.();
  });
}

/* Source-table selector — switches between the raw tables feeding
   the ontology model (or any source table when there's no node
   context). Injected into the lib's source search header.
   In wizard mode the table is fixed by the current step, so the
   control renders as a static chip instead of a menu trigger. */
function injectSourceSelector(sourceSearch) {
  const header = sourceSearch?.querySelector('.zdp_dm_search_header');
  if (!header || header.querySelector('.ont-fm__source-select')) return;

  const table = sourceTableById[state.tableId];
  const label = table?.label ?? state.tableId;

  if (wizard) {
    header.insertAdjacentHTML('beforeend', `
      <span class="ont-fm__source-select ont-fm__source-select--static">
        ${icon('ZR-table', { size: 14, cls: 'ont-fm__source-select-icon' })}
        <span class="ont-fm__source-select-label">${esc(label)}</span>
      </span>`);
    return;
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ont-fm__source-select';
  btn.setAttribute('aria-haspopup', 'menu');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', `Source table: ${label}. Change source table`);
  btn.innerHTML = `
    ${icon('ZR-table', { size: 14, cls: 'ont-fm__source-select-icon' })}
    <span class="ont-fm__source-select-label">${esc(label)}</span>
    ${icon('ZR-dropDown', { size: 10, cls: 'ont-fm__source-select-caret' })}`;
  header.appendChild(btn);

  if (sourceMenu) {
    sourceMenu.close({ restore: false });
    sourceMenu.el.remove();
    sourceMenu = null;
  }
  sourceMenu = createDropdownMenu(
    selectableTables(state.nodeId, activeOntologyTables()).map((t) => ({
      label: t.label,
      selected: t.id === state.tableId,
      onClick: () => switchTable(t.id),
    })),
    { align: 'start', width: 280 }
  );
  /* Menus default to --za-z-popup (1000); lift above the right pane (--za-z-modal). */
  sourceMenu.el.style.zIndex = 'calc(var(--za-z-modal) + 1)';
  btn.addEventListener('click', () => sourceMenu.toggle(btn));
}

function switchTable(tableId) {
  if (tableId === state.tableId || !sourceTableById[tableId]) return;
  state.tableId = tableId;
  state.targetNodeIds = defaultTargets(tableId, state.nodeId);
  mountMapper();
}

function subtitleText() {
  const table = sourceTableById[state.tableId];
  if (!table) return '';
  if (wizard) {
    return `Step ${wizard.index + 1} of ${wizard.tables.length} — map ${table.label} into your models.`;
  }
  /* table.label already carries the source suffix on name collisions. */
  return `Normalize ${table.label} into canonical models.`;
}

/* ── Add models pane ──────────────────────────────────────────
   Default: pick canonical models to normalize this table into.
   Wizard (From scratch): no canonical draft exists, so the pane
   leads with "Create a model" (name field) and lists the models
   already built in this run for reuse across tables. */
function openAddModels() {
  if (!addPane) {
    addPane = createRightPane({
      size: 's',
      title: wizard ? 'Add model' : 'Add models',
      description: wizard
        ? 'Create a model for this table, or reuse one you already created.'
        : 'Choose canonical models to normalize this table into.',
      body: '',
      cls: 'ont-fm-add',
      actions: [
        { label: 'Cancel', primary: false },
        {
          label: wizard ? 'Add' : 'Add models',
          primary: true,
          onClick: ({ close }) => {
            applyAddModels();
            close();
          },
        },
      ],
    });
  }
  renderAddModelsBody();
  addPane.open();
}

/* Wizard body: reuse a model built earlier in this run; brand-new
   models are defined in the model editor (openModelEditor below). */
function renderCreateModelBody(body) {
  const reusable = manualNodes().filter((n) => !state.targetNodeIds.includes(n.id));
  body.innerHTML = `
    <div class="ont-fm-add__create">
      <p class="ont-fm-add__note">
        Define a new model in the model editor — name it and add its columns, then
        map ${esc(sourceTableById[state.tableId]?.label ?? 'this table')} onto it.
      </p>
      ${button({ label: 'Create new model', primary: false, cls: 'ont-fm-add__create-btn', id: 'ontFmCreateModel' })}
    </div>
    <div class="ont-fm-add__reuse">
      <span class="za-input-label" id="ontFmReuseLabel">Models you created</span>
      ${reusable.length ? `
        <ul class="ont-fm-add__list" role="list" aria-labelledby="ontFmReuseLabel">
          ${reusable.map((n) => `
            <li class="ont-fm-add__item" data-model-name="${esc(n.label.toLowerCase())}">
              ${checkbox({ label: n.label, value: n.id, cls: 'ont-fm-add__check' })}
            </li>`).join('')}
        </ul>`
      : '<p class="ont-fm-add__note">No models yet — create your first one above.</p>'}
    </div>`;

  body.querySelector('#ontFmCreateModel')?.addEventListener('click', () => {
    addPane?.close();
    openModelEditorForNewModel();
  });
}

function renderAddModelsBody() {
  const body = addPane?.paneEl.querySelector('.za-right-pane__body');
  if (!body) return;
  if (wizard) {
    renderCreateModelBody(body);
    return;
  }
  body.innerHTML = `
    <div class="ont-fm-add__create">
      ${button({ label: 'Create new model', primary: false, cls: 'ont-fm-add__create-btn', id: 'ontFmCreateModel' })}
    </div>
    ${searchField({
      placeholder: 'Search models',
      label: 'Search models',
      cls: 'ont-fm-add__search',
    })}
    <ul class="ont-fm-add__list" role="list">
      ${NODES.map((n) => {
        const added = state.targetNodeIds.includes(n.id);
        return `
          <li class="ont-fm-add__item" data-model-name="${esc(n.label.toLowerCase())}">
            ${checkbox({
              label: n.label,
              value: n.id,
              checked: added,
              disabled: added,
              cls: 'ont-fm-add__check',
            })}
            <span class="ont-fm-add__src">${esc(SOURCES[n.source]?.label ?? '')}</span>
          </li>`;
      }).join('')}
    </ul>`;

  body.querySelector('#ontFmCreateModel')?.addEventListener('click', () => {
    addPane?.close();
    openModelEditorForNewModel();
  });

  body.querySelector('.ont-fm-add__search input')?.addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    body.querySelectorAll('.ont-fm-add__item').forEach((item) => {
      item.style.display = !q || item.dataset.modelName.includes(q) ? '' : 'none';
    });
  });
}

/* Attach models to the current table and re-render the canvas. */
function addTargets(nodeIds = []) {
  const next = nodeIds.filter((id) => id && !state.targetNodeIds.includes(id));
  if (!next.length) return;
  state.targetNodeIds = [...state.targetNodeIds, ...next];
  addedModelsByTable[state.tableId] = [
    ...new Set([...(addedModelsByTable[state.tableId] || []), ...next]),
  ];
  mountMapper();
  syncWizardFooter();
}

function applyAddModels() {
  const body = addPane?.paneEl.querySelector('.za-right-pane__body');
  if (!body) return;
  addTargets([...body.querySelectorAll('.ont-fm-add__check .za-checkbox__input:checked')]
    .map((input) => input.value));
}

/* ── Hover lineage ──────────────────────────────────────────
   The lib lights a lineage only on click (toggleLineageHighlight,
   a single path segment). Here the whole chain — both endpoint
   rows, both path segments, the mid icon, and the anchor dots —
   lights up while hovering a column row, a connection line, or
   the mid icon. A host class keeps it independent of the lib's
   click selection / lineage state. */
let lineageEls = null;

function clearHoverLineage() {
  if (!lineageEls) return;
  lineageEls.forEach((el) => el.classList.remove('ont-fm-lineage'));
  lineageEls = null;
}

/* Full lineage set for a hovered column row / mid icon / path. */
function lineageFor(hit) {
  const helper = mapper?.lyteHelper;
  if (!helper) return null;
  const set = new Set();

  /* One hub icon → both path segments + both endpoint rows. */
  const addViaIcon = (icon) => {
    if (!icon?.classList?.contains('zdp_dm_intermediate_icon')) return;
    set.add(icon);
    const conns = helper.getConnections(icon);
    (conns?.target || []).forEach((c) => {   /* source anchor → icon */
      if (c.connection_elem) set.add(c.connection_elem);
      const row = c.src?.closest?.('.zdp_dm_column_row');
      if (row) set.add(row);
    });
    (conns?.src || []).forEach((c) => {      /* icon → target anchor */
      if (c.connection_elem) set.add(c.connection_elem);
      const row = c.target?.closest?.('.zdp_dm_column_row');
      if (row) set.add(row);
    });
  };

  if (hit.classList.contains('zdp_dm_column_row')) {
    const anchor = hit.querySelector('.zdp_dm_drag_indicator');
    if (!anchor) return null;
    const isSource = !!hit.closest('.zdp_dm_source_node');
    const conns = helper.getConnections(anchor);
    const hubs = (isSource ? conns?.src : conns?.target) || [];
    if (!hubs.length) return null;           /* unmapped column */
    hubs.forEach((c) => addViaIcon(isSource ? c.target : c.src));
    set.add(hit);
  } else if (hit.classList.contains('zdp_dm_intermediate_icon')) {
    addViaIcon(hit);
  } else if (hit.classList.contains('zdp_dm_connection_path')) {
    const rec = (helper._connections || []).find((c) => c.pathEl === hit);
    if (!rec) return null;
    addViaIcon(rec.srcEl);
    addViaIcon(rec.tgtEl);
  } else {
    return null;
  }
  return set.size ? set : null;
}

function setupLineageHover() {
  if (!canvasEl || canvasEl.dataset.lineageHover) return;
  canvasEl.dataset.lineageHover = '1';

  canvasEl.addEventListener('mouseover', (e) => {
    /* No hover lineage while a click-to-connect pick is pending. */
    if (mapper?.selectedSourceColumn || mapper?.selectedTargetColumn) return;
    const t = e.target;
    const hit = t.closest?.('.zdp_dm_column_row, .zdp_dm_intermediate_icon')
      || (t.classList?.contains('zdp_dm_connection_path') ? t : null);
    if (!hit || lineageEls?.has(hit)) return;
    const set = lineageFor(hit);
    if (!set) return;
    clearHoverLineage();
    set.forEach((el) => el.classList.add('ont-fm-lineage'));
    lineageEls = set;
  });

  canvasEl.addEventListener('mouseout', (e) => {
    if (!lineageEls) return;
    const to = e.relatedTarget;
    if (to && [...lineageEls].some((el) => el === to || el.contains?.(to))) return;
    clearHoverLineage();
  });
}

/* ── Shared markup (page route + side panel) ────────────────
   No host chrome — the pane header (panel) / page context carry
   the title; "+ Add model" lives in the mapper's models header. */
function fieldMappingMarkup() {
  return `
    <section class="ont-fm" aria-label="Field mapping">
      <div class="ont-fm__canvas" id="ontFmCanvas"></div>
    </section>`;
}

function initMapperIn(root) {
  canvasEl = root.querySelector('#ontFmCanvas');
  setupLineageHover();
  mountMapper();
}

function teardownMapper() {
  clearHoverLineage();
  if (mapper) {
    try { mapper.destroy(); } catch { /* already torn down */ }
    mapper = null;
  }
  if (sourceMenu) {
    sourceMenu.close({ restore: false });
    sourceMenu.el.remove();
    sourceMenu = null;
  }
  if (addPane) {
    addPane.close();
    addPane.el.remove();
    addPane = null;
  }
  canvasEl = null;
}

/* ── Side panel (activation-style) ──────────────────────────
   Wide right pane docked to the viewport edge; the mapper lives
   in its body. The nested "Add models" pane stacks above it. */
export function openFieldMappingPanel(context = {}) {
  closeFieldMappingPanel();
  return loadSourceTables().then(() => openWhenLoaded(context));
}

function openWhenLoaded(context) {
  applyContext(context);
  snapshotPanelState();
  return mountPanelPane();
}

function mountPanelPane() {
  hostPane = createRightPane({
    size: 'l',
    title: 'Field mapping',
    description: subtitleText(),
    body: fieldMappingMarkup(),
    actions: [
      { label: 'Cancel', primary: false },
      {
        label: 'Save',
        primary: true,
        onClick: ({ close }) => {
          panelSaved = true;
          close();
        },
      },
    ],
    cls: 'ont-fm-pane',
    onOpenChange: (open) => { if (!open) closeFieldMappingPanel(); },
  });
  initMapperIn(hostPane.paneEl);
  hostPane.open();
  return hostPane;
}

export function closeFieldMappingPanel() {
  teardownMapper();
  /* Re-entrant: pane.close() fires onOpenChange, which calls back in
     here — detach the refs first so the second pass is a no-op. */
  const pane = hostPane;
  hostPane = null;
  if (pane) {
    pane.close();
    pane.el.remove();
  }
  /* Panel mode: a close without Save discards the session's edits. */
  if (panelSnapshot) {
    if (panelSaved) {
      showNotification({ variant: 'success', text: 'Field mappings saved.' });
    } else {
      restorePanelState();
    }
    panelSnapshot = null;
    panelSaved = false;
  }
  const run = wizard;
  wizard = null;
  if (run && !run.finished) run.onCancel?.();
}

/* ── From-scratch wizard ──────────────────────────────────────
   One step per selected source table. Each step starts with no
   target models: the user creates their own from "+ Add model"
   and draws the mappings. Finish promotes those mappings into
   real models and hands them to the host to save the ontology. */

/**
 * @param {object} opts
 * @param {string} opts.name — ontology being built (pane title)
 * @param {string[]} opts.tables — selected source table ids
 * @param {(result:{nodeIds:string[]})=>void} [opts.onFinish]
 * @param {Function} [opts.onCancel] — pane dismissed before Finish
 */
export function openFieldMappingWizard({ name, tables = [], onFinish, onCancel } = {}) {
  closeFieldMappingPanel();
  return loadSourceTables().then(() => {
    const steps = tables.filter((id) => sourceTableById[id]);
    if (!steps.length) {
      onCancel?.();
      return null;
    }
    resetWizardRun();
    wizard = { name, tables: steps, index: 0, onFinish, onCancel, finished: false };
    applyContext({ tableId: steps[0] });
    return mountWizardPane();
  });
}

function mountWizardPane() {
  hostPane = createRightPane({
    size: 'l',
    title: `Map tables — ${wizard.name}`,
    description: subtitleText(),
    body: fieldMappingMarkup(),
    cls: 'ont-fm-pane ont-fm-pane--wizard',
    closeOnBackdrop: false,
    actions: [
      { label: 'Back', primary: false, onClick: () => stepBack() },
      { label: 'Next', primary: true, onClick: () => stepNext() },
    ],
    onOpenChange: (open) => { if (!open) closeFieldMappingPanel(); },
  });
  initMapperIn(hostPane.paneEl);
  syncWizardFooter();
  hostPane.open();
  return hostPane;
}

/* ── Hand-off to the model editor ─────────────────────────────
   "Create new model" always goes to the model definer (same place
   as Edit Design / Add model on the canvas) so a model is named
   and given columns there. The panel is suspended — not cancelled
   — and resumed when the editor returns to this route. */
let suspended = null;

function openModelEditorForNewModel() {
  sessionStorage.setItem('ont-selected-model', 'New Model');
  sessionStorage.removeItem('ont-selected-model-id');
  sessionStorage.setItem('ont-me-source-table', state.tableId || '');
  sessionStorage.setItem('ont-me-return', location.hash.replace('#', '') || '/data/ontology');
  suspendFieldMappingPanel();
  openTab({ route: MODEL_EDITOR_ROUTE, navigate: true });
}

/**
 * Keep the run (mappings live in module state) and drop the DOM.
 * Used for the model-editor hand-off and by the host page when the
 * route changes, so a wizard in progress survives navigation
 * instead of being cancelled. Resume with resumeFieldMappingPanel().
 */
export function suspendFieldMappingPanel() {
  if (!hostPane) return;
  suspended = {
    wizard,
    nodeId: state.nodeId,
    tableId: state.tableId,
    targetNodeIds: [...state.targetNodeIds],
    panelSnapshot, /* rides the hand-off — Cancel after resume still reverts */
  };
  wizard = null; /* so the close below doesn't cancel the run */
  panelSnapshot = null; /* and doesn't roll the session back */
  teardownMapper();
  const pane = hostPane;
  hostPane = null;
  pane.close();
  pane.el.remove();
}

/** Re-open a panel suspended by the model-editor hand-off, adding
    the model the editor saved. No-op when nothing is suspended. */
export function resumeFieldMappingPanel() {
  if (!suspended) return null;
  const snap = suspended;
  suspended = null;
  return loadSourceTables().then(() => {
    wizard = snap.wizard;
    state.nodeId = snap.nodeId;
    state.tableId = snap.tableId;
    state.targetNodeIds = [...snap.targetNodeIds];
    panelSnapshot = snap.panelSnapshot ?? null; /* no fresh snapshot on resume */

    if (wizard) mountWizardPane();
    else mountPanelPane();

    const pending = sessionStorage.getItem('ont-fm-pending-model');
    sessionStorage.removeItem('ont-fm-pending-model');
    if (pending) addTargets([pending]);
    return hostPane;
  });
}

/* A new run starts clean — no mappings or models carried over. */
function resetWizardRun() {
  Object.keys(mappingsByPair).forEach((key) => delete mappingsByPair[key]);
  Object.keys(newColumnsByNode).forEach((key) => delete newColumnsByNode[key]);
  Object.keys(addedModelsByTable).forEach((key) => delete addedModelsByTable[key]);
}

/* Every target model mapped so far in this run, in creation order. */
function wizardNodeIds() {
  const ids = [];
  Object.entries(mappingsByPair).forEach(([key, columnMappings]) => {
    if (!columnMappings?.length) return;
    const nodeId = key.split('::')[1];
    if (!ids.includes(nodeId)) ids.push(nodeId);
  });
  return ids;
}

/* The current table counts as mapped once one column is connected. */
function currentStepMapped() {
  return state.targetNodeIds.some(
    (nodeId) => (mappingsByPair[pairKey(state.tableId, nodeId)] || []).length,
  );
}

function goToStep(index) {
  if (!wizard) return;
  state.targetNodeIds.forEach(persistPair);
  wizard.index = Math.max(0, Math.min(index, wizard.tables.length - 1));
  state.tableId = wizard.tables[wizard.index];
  state.targetNodeIds = defaultTargets(state.tableId, null);
  const descEl = hostPane?.paneEl.querySelector('.za-right-pane__desc');
  if (descEl) descEl.textContent = subtitleText();
  mountMapper();
  syncWizardFooter();
}

function stepBack() {
  if (!wizard) return;
  if (wizard.index === 0) {
    closeFieldMappingPanel();
    return;
  }
  goToStep(wizard.index - 1);
}

function stepNext() {
  if (!wizard) return;
  state.targetNodeIds.forEach(persistPair);
  if (!currentStepMapped()) {
    showNotification({
      variant: 'warning',
      text: 'Map at least one column from this table before continuing.',
    });
    return;
  }
  if (wizard.index < wizard.tables.length - 1) {
    goToStep(wizard.index + 1);
    return;
  }
  finishWizard();
}

function finishWizard() {
  const nodeIds = wizardNodeIds();
  if (!nodeIds.length) {
    showNotification({ variant: 'warning', text: 'Create at least one model before finishing.' });
    return;
  }
  finalizeManualNodes(nodeIds, mappingsByPair);
  const { onFinish } = wizard;
  wizard.finished = true;
  closeFieldMappingPanel();
  onFinish?.({ nodeIds });
}

/* Footer labels follow the step: Back → Cancel on the first step,
   Next → Finish on the last. Primary stays disabled until the
   current table has at least one mapped column. */
function syncWizardFooter() {
  if (!wizard || !hostPane) return;
  const [backBtn, nextBtn] = hostPane.paneEl.querySelectorAll('.za-right-pane__footer .za-btn');
  const last = wizard.index === wizard.tables.length - 1;
  const backLabel = backBtn?.querySelector('.za-btn__label');
  const nextLabel = nextBtn?.querySelector('.za-btn__label');
  if (backLabel) backLabel.textContent = wizard.index === 0 ? 'Cancel' : 'Back';
  if (nextLabel) nextLabel.textContent = last ? 'Finish' : 'Next';
  if (nextBtn) nextBtn.disabled = !currentStepMapped();
}

/* ── Page contract (full-page route) ──────────────────────── */
export function renderFieldMapping() {
  return fieldMappingMarkup();
}

export function initFieldMapping() {
  loadSourceTables().then(() => {
    readContext();
    initMapperIn(document);
  });
}

export function destroyFieldMapping() {
  teardownMapper();
}

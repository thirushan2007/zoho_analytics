/* ============================================================
   model-editor.js — Data model definer (Edit Design)
   Opens in a product tab from the table view (Edit Design) and
   from the ontology canvas (Add model / Modify model). The
   Columns tab edits name, data type, mandatory/personal flags,
   default value, drill-down path, description, synonyms, default
   function, column priority, and custom sort order per column.
   The Relationships tab defines
   how this model joins to other tables — from-column,
   predicate, cardinality, and the lookup column. Formulas and
   Buckets is an empty-state stub for now.

   Columns and relationships are read from the mock endpoints,
   never hardcoded:
     • raw table   → data/source-tables.json (columns + lookups)
     • ontology model → data/ontology-models.json (schema + edges)
   The opener stores the entity id in `ont-selected-model-id`
   (label in `ont-selected-model`); with no id the definer opens
   blank for a brand-new model.

   The model name is renamable in place (header pencil), and
   Save / Cancel close the editor: Save writes the columns back
   to the model (creating it when the definer was opened blank)
   and Cancel discards. When the editor was opened from field
   mapping, Save returns to that panel with the new model added
   (see `ont-me-return` / `ont-fm-pending-model`).
   ============================================================ */


import { icon } from '../../icons.js';
import { button } from '../../components/button.js';
import { link } from '../../components/link.js';
import { CHEVRON, searchField, selectField, textField } from '../../components/input.js';
import { tabs, initTabs } from '../../components/tabs.js';
import { toggle } from '../../components/toggle.js';
import { tableTh } from '../../components/table.js';
import { createDropdownMenu } from '../../components/popup-menu.js';
import { showNotification } from '../../components/notification.js';
import { closeTab } from '../../components/topbar-tabs.js';
import { renameTabForRoute } from '../../components/topbar-tabs.js';
import { loadSourceTables, SOURCE_TABLES, sourceTableById } from './source-tables.js';
import { loadOntologyModels, NODES, EDGES } from './ontology-models.js';
import { createManualNode } from './manual-models.js';
import { DATA_MODEL_DIAGRAM_PATH, MODEL_DIAGRAM_RETURN_KEY } from '../data/model-diagram.js';

const EDITOR_ROUTE = '/data/model-editor';
const DEFAULT_MODEL_NAME = 'Sales Data';

/* Opener hand-off (sessionStorage, same pattern as dl-selected-table):
     ont-selected-model      → label (tab + header title)
     ont-selected-model-id   → entity id, resolves the definition
     ont-me-source-table     → source table a brand-new model is fed by
     ont-me-return           → route to go back to after Save / Cancel
     ont-fm-pending-model    → model id handed back to field mapping */
const RETURN_KEY = 'ont-me-return';
const SOURCE_TABLE_KEY = 'ont-me-source-table';
const PENDING_MODEL_KEY = 'ont-fm-pending-model';

/* Entity carried from the opener (table view → Edit Design, ontology
   node panel → Modify Model) via sessionStorage — same pattern as
   dl-selected-table for the Data tab. The id resolves the definition
   in the JSON endpoints; the label is the tab / header title. */
function modelName() {
  return sessionStorage.getItem('ont-selected-model') || DEFAULT_MODEL_NAME;
}

function modelEntityId() {
  return sessionStorage.getItem('ont-selected-model-id') || '';
}


const DATA_TYPES = [
  'Plain Text',
  'Auto Number',
  'Number',
  'Positive Number',
  'Decimal Number',
  'Currency',
  'Percent',
  'Date',
  'Duration',
  'Boolean',
  'URL',
  'Email',
];

const HEADERS = [
  '#',
  'Column Name',
  'Data Type',
  'Is Mandatory?',
  'Default Value',
  'Drill Down Path',
  'Is Personal Data?',
  'Description',
  'Synonyms',
  'Default Function',
  'Column Priority',
  'Custom Sort Order',
  '',
];

const FIELD_LABELS = {
  name: 'column name',
  defaultValue: 'default value',
  description: 'description',
  synonyms: 'synonyms',
  defaultFunction: 'default function',
  priority: 'column priority',
  sortOrder: 'custom sort order',
};

/* ── Relationships tab ────────────────────────────────────── */
const CARDINALITIES = ['One to One', 'One to Many', 'Many to One', 'Many to Many'];

/* JSON column types (source-tables.json / node schema) → DS data types */
const TYPE_MAP = {
  Text: 'Plain Text',
  String: 'Plain Text',
  Number: 'Number',
  Integer: 'Number',
  Decimal: 'Decimal Number',
  Currency: 'Currency',
  Percent: 'Percent',
  Date: 'Date',
  DateTime: 'Date',
  Boolean: 'Boolean',
  URL: 'URL',
  Email: 'Email',
};

/* Edge cardinality in ontology-models.json → DS label */
const CARD_MAP = { '1:1': 'One to One', '1:N': 'One to Many', 'N:1': 'Many to One', 'N:N': 'Many to Many' };
const CARD_INVERSE = {
  'One to One': 'One to One',
  'One to Many': 'Many to One',
  'Many to One': 'One to Many',
  'Many to Many': 'Many to Many',
};

/* How many same-source tables to offer when an entity has no
   declared lookups (keeps the Column-to-Lookup menu usable). */
const FALLBACK_LOOKUP_LIMIT = 6;

function dataType(type) {
  if (DATA_TYPES.includes(type)) return type;
  return TYPE_MAP[type] || 'Plain Text';
}


const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/"/g, '"');

let columns = [];
let colSeq = 0;
let relationships = [];
let relSeq = 0;
let bodyEl = null;
let relRowsEl = null;
let activeMenu = null;
/* Resolved definition for the open entity (endpoint-backed) */
let entity = null;
let lookupTables = [];
let loadState = 'loading';   /* loading | ready | error */



function makeColumn(partial = {}) {
  colSeq += 1;
  return {
    id: `col-${colSeq}`,
    name: '',
    type: 'Plain Text',
    mandatory: false,
    defaultValue: '',
    drillPath: '',
    personal: false,
    description: '',
    synonyms: '',
    defaultFunction: '',
    priority: '',
    sortOrder: '',
    key: '',
    ...partial,
  };
}

function makeRelationship(partial = {}) {
  relSeq += 1;
  return {
    id: `rel-${relSeq}`,
    fromColumn: '',
    predicate: '',
    cardinality: 'One to Many',
    toTable: '',
    toLabel: '',
    toColumn: '',
    ...partial,
  };
}

/* ── Endpoint-backed definition ───────────────────────────────
   The definer never invents a schema: a raw table resolves from
   data/source-tables.json and an ontology model from
   data/ontology-models.json. Unknown / new models open blank. */

/** Label wins over the stored id so a stale id from a previously
    opened entity can never load the wrong definition.
    @returns {{kind:'source'|'model', id, label, table?, node?}|null} */
function resolveEntity() {
  const id = modelEntityId();
  const label = sessionStorage.getItem('ont-selected-model') || '';

  const table = SOURCE_TABLES.find((t) => t.label === label || t.id === label)
    || (id && sourceTableById[id]);
  if (table) return { kind: 'source', id: table.id, label: table.label, table };

  const node = NODES.find((n) => n.label === label)
    || (id && NODES.find((n) => n.id === id));
  if (node) return { kind: 'model', id: node.id, label: node.label, node };

  return null;
}


/** Display label for a table id (source table label, else the id). */
function tableLabel(tableId) {
  return sourceTableById[tableId]?.label || tableId || '';
}

function columnsFromEntity(current) {
  colSeq = 0;
  if (!current) return [];
  const schema = current.kind === 'source'
    ? current.table.columns
    : (current.node.schema ?? []);
  return schema.map((col) => {
    const type = dataType(col.type);
    return makeColumn({
      name: col.name,
      type,
      /* Date columns drill down on themselves by default (product
         behaviour); PKs are mandatory. */
      drillPath: type === 'Date' ? col.name : '',
      mandatory: col.key === 'PK',
      priority: col.priority || '',
      sortOrder: col.sortOrder || '',
      key: col.key || '',
      description: col.description || '',
    });
  });
}

function relationshipsFromEntity(current) {
  relSeq = 0;
  if (!current) return [];

  /* Raw table — lookups declared on its columns. */
  if (current.kind === 'source') {
    return current.table.columns
      .filter((col) => col.lookup?.table)
      .map((col) => makeRelationship({
        fromColumn: col.name,
        cardinality: 'Many to One',
        toTable: col.lookup.table,
        toLabel: tableLabel(col.lookup.table),
        toColumn: col.lookup.column,
      }));
  }

  /* Ontology model — edges touching this node, outgoing as declared
     and incoming with the inverse cardinality. */
  const nodeLabel = (nodeId) => NODES.find((n) => n.id === nodeId)?.label || nodeId;
  const nodeTable = (nodeId) => NODES.find((n) => n.id === nodeId)?.table || '';
  return EDGES
    .filter((edge) => edge.from === current.id || edge.to === current.id)
    .map((edge) => {
      const outgoing = edge.from === current.id;
      const otherId = outgoing ? edge.to : edge.from;
      const card = CARD_MAP[edge.cardinality] || 'One to Many';
      return makeRelationship({
        fromColumn: outgoing ? edge.join?.fromField : edge.join?.toField,
        predicate: edge.predicate || '',
        cardinality: outgoing ? card : (CARD_INVERSE[card] || card),
        toTable: nodeTable(otherId),
        toLabel: nodeLabel(otherId),
        toColumn: outgoing ? edge.join?.toField : edge.join?.fromField,
      });
    });
}

/** Tables offered in the Column-to-Lookup picker — the ones this
    entity already references, topped up with same-source tables. */
function lookupTablesFor(current) {
  const used = relationships.map((rel) => rel.toTable).filter(Boolean);
  const sourceId = current?.kind === 'source'
    ? current.table.source
    : sourceTableById[current?.node?.table]?.source;
  const sameSource = SOURCE_TABLES
    .filter((t) => t.source === sourceId && t.id !== current?.id)
    .slice(0, FALLBACK_LOOKUP_LIMIT)
    .map((t) => t.id);
  return [...new Set([...used, ...sameSource])].filter((id) => sourceTableById[id]);
}


/* ── Relationship rows ────────────────────────────────────── */
function relRowHtml(rel) {
  const toTableLabel = rel.toLabel || tableLabel(rel.toTable) || 'Choose Column';
  const fromLabel = entity?.label || modelName();
  return `
    <div class="ont-me-rel__row" data-rel-id="${esc(rel.id)}">
      <div class="ont-me-rel__cell">
        <span class="ont-me-rel__table">${esc(fromLabel)}</span>
        ${selectField({
          value: rel.fromColumn,
          placeholder: 'Select',
          label: `Column from ${fromLabel}`,

          cls: 'ont-me-rel__field ont-me-rel__field--from',
        })}
      </div>
      <div class="ont-me-rel__cell">
        <span class="ont-me-rel__table" aria-hidden="true"></span>
        ${textField({
          value: rel.predicate,
          placeholder: 'hasSale',
          label: `Predicate for relationship from ${rel.fromColumn || 'new column'}`,
          cls: 'ont-me-rel__field ont-me-rel__field--pred',
        })}
      </div>
      <div class="ont-me-rel__cell">
        <span class="ont-me-rel__table" aria-hidden="true"></span>
        ${selectField({
          value: rel.cardinality,
          placeholder: 'Select',
          label: `Cardinality for relationship from ${rel.fromColumn || 'new column'}`,
          cls: 'ont-me-rel__field ont-me-rel__field--card',
        })}
      </div>
      <div class="ont-me-rel__cell">
        <span class="ont-me-rel__table" data-rel-to-table>${esc(toTableLabel)}</span>
        ${selectField({
          value: rel.toColumn,
          placeholder: 'Select',
          label: `Column to lookup for relationship from ${rel.fromColumn || 'new column'}`,
          cls: 'ont-me-rel__field ont-me-rel__field--to',
        })}
      </div>
      <button type="button" class="za-table__action ont-me__delete ont-me-rel__delete"
              aria-label="Delete relationship from ${esc(rel.fromColumn || 'new column')}">
        <img class="za-icon-img" src="images/za-ds/table-delete.svg" alt="" width="16" height="16" />
      </button>
    </div>`;
}

/* Rows + empty / loading state — the container keeps its delegated
   listeners, so only its innerHTML is swapped on reload. */
function relRowsHtml() {
  if (relationships.length) return relationships.map(relRowHtml).join('');
  const text = loadState === 'loading'
    ? 'Loading relationships…'
    : 'No relationships defined yet. Add one to link this table to another.';
  return `<p class="ont-me-rel__empty">${esc(text)}</p>`;
}

function relationshipsPanelHtml() {
  return `
    <div class="ont-me-rel">
      <div class="ont-me-rel__head">
        <span class="ont-me-rel__label">Column from current table</span>
        <span class="ont-me-rel__label">Predicate</span>
        <span class="ont-me-rel__label">Cardinality</span>
        <span class="ont-me-rel__label">Column to Lookup</span>
        <span class="ont-me-rel__head-actions">
          ${link({ label: 'Get Suggestions', cls: 'ont-me-rel__suggest' })}
        </span>
      </div>
      <div class="ont-me-rel__rows" id="ontMeRelRows">
        ${relRowsHtml()}
      </div>
      ${link({ label: '+ Add new relationship', cls: 'ont-me-rel__add' })}
    </div>`;
}


/* ── Cell builders ────────────────────────────────────────── */
function editCellHtml(col, field) {
  const value = col[field] || '';
  const forName = col.name && field !== 'name' ? ` for ${col.name}` : '';
  const aria = `${value ? 'Edit' : 'Add'} ${FIELD_LABELS[field]}${forName}`;
  const nameMod = field === 'name' ? ' ont-me__edit--name' : '';
  return `
    <button type="button"
            class="ont-me__edit${nameMod}${value ? '' : ' ont-me__edit--empty'}"
            data-field="${esc(field)}"
            aria-label="${esc(aria)}">${esc(value || '—')}</button>`;
}

function typeCellHtml(col) {
  return `
    <button type="button" class="ont-me__type"
            aria-haspopup="menu" aria-expanded="false"
            aria-label="Data type for ${esc(col.name || 'new column')}, current: ${esc(col.type)}">
      <span class="ont-me__type-label">${esc(col.type)}</span>
      <span class="ont-me__type-chevron" aria-hidden="true">${CHEVRON}</span>
    </button>`;
}

function drillCellHtml(col) {
  const name = col.name || 'new column';
  if (col.drillPath) {
    return `
      <button type="button" class="za-link ont-me__drill"
              aria-haspopup="menu" aria-expanded="false"
              aria-label="Drill down path for ${esc(name)}: ${esc(col.drillPath)}">${esc(col.drillPath)}</button>`;
  }
  return `
    <button type="button" class="ont-me__edit ont-me__edit--empty ont-me__drill"
            aria-haspopup="menu" aria-expanded="false"
            aria-label="Set drill down path for ${esc(name)}">—</button>`;
}

function rowHtml(col, idx) {
  const label = col.name || 'New column';
  return `
    <div class="za-table__row ont-me__row" role="row" data-col-id="${esc(col.id)}">
      <div class="za-table__td ont-me__sno" role="cell">${idx + 1}</div>
      <div class="za-table__td" role="cell">
        ${editCellHtml(col, 'name')}${col.key === 'PK' ? '<span class="ont-me__pk" aria-label="Primary key">PK</span>' : ''}
      </div>
      <div class="za-table__td" role="cell">${typeCellHtml(col)}</div>
      <div class="za-table__td ont-me__td--center" role="cell" data-field="mandatory">
        ${toggle({ checked: col.mandatory, ariaLabel: `${label} is mandatory` })}
      </div>
      <div class="za-table__td" role="cell">${editCellHtml(col, 'defaultValue')}</div>
      <div class="za-table__td" role="cell">${drillCellHtml(col)}</div>
      <div class="za-table__td ont-me__td--center" role="cell" data-field="personal">
        ${toggle({ checked: col.personal, ariaLabel: `${label} is personal data` })}
      </div>
      <div class="za-table__td" role="cell">${editCellHtml(col, 'description')}</div>
      <div class="za-table__td" role="cell">${editCellHtml(col, 'synonyms')}</div>
      <div class="za-table__td" role="cell">${editCellHtml(col, 'defaultFunction')}</div>
      <div class="za-table__td" role="cell">${editCellHtml(col, 'priority')}</div>
      <div class="za-table__td" role="cell">${editCellHtml(col, 'sortOrder')}</div>
      <div class="za-table__td ont-me__td--actions" role="cell">
        <button type="button" class="za-table__action ont-me__delete"
                aria-label="Delete column ${esc(label)}">
          <img class="za-icon-img" src="images/za-ds/table-delete.svg" alt="" width="16" height="16" />
        </button>
      </div>
    </div>`;
}

function addRowHtml() {
  return `
    <div class="za-table__row ont-me__row ont-me__row--add" role="row" id="ontMeAddRow">
      <div class="za-table__td ont-me__sno" role="cell">
        <button type="button" class="ont-me__add" id="ontMeAddBtn"
                aria-label="Add new column">*</button>
      </div>
      <div class="za-table__td" role="cell"></div>
      <div class="za-table__td" role="cell"><span class="ont-me__add-hint">Plain Text</span></div>
      ${'<div class="za-table__td" role="cell"></div>'.repeat(10)}
    </div>`;
}

/* Message row shown while the endpoints load, when the entity has
   no columns yet, or when a search filters everything out. */
function messageRowHtml(text) {
  return `
    <div class="za-table__row ont-me__row" role="row">
      <div class="za-table__td ont-me__noresult" role="cell">${esc(text)}</div>
    </div>`;
}

function bodyRowsHtml(filter = '') {
  if (loadState === 'loading') return messageRowHtml('Loading columns…');
  if (loadState === 'error') return messageRowHtml("Couldn't load this table's design.");

  const q = filter.trim().toLowerCase();
  const visible = columns.filter((col) => !q || (col.name || '').toLowerCase().includes(q));
  if (!visible.length) {
    return q
      ? messageRowHtml(`No columns match “${filter.trim()}”.`)
      : messageRowHtml('No columns yet — use the * row below to add one.') + addRowHtml();
  }
  return visible.map((col, i) => rowHtml(col, i)).join('') + addRowHtml();
}

/* ── Render ───────────────────────────────────────────────── */
/* Shell renders synchronously with loading rows; initModelEditor()
   fetches the JSON endpoints and fills in columns + relationships. */
export function renderModelEditor() {
  loadState = 'loading';
  entity = null;
  columns = [];
  relationships = [];
  lookupTables = [];
  return `

    <section class="ont-me" aria-labelledby="ontMeName">
      <header class="ont-me__bar">
        <div class="ont-me__title">
          <h1 class="ont-me__name" id="ontMeName" data-me-name>${esc(modelName())}</h1>
          <button type="button" class="ont-me__rename" id="ontMeRenameBtn"
                  aria-label="Rename model" data-tooltip="Rename">
            ${icon('ZR-edit', { size: 14 })}
          </button>
        </div>
        ${button({
          primary: false,
          label: '',
          icon: icon('ZR-close', { size: 12, cls: 'za-btn__icon' }),
          ariaLabel: 'Close model editor',
          id: 'ontMeCloseBtn',
          cls: 'ont-me__close',
        })}
      </header>

      <div class="ont-me__tabrow">
        ${tabs({
          labels: ['Columns', 'Relationships', 'Formulas and Buckets'],
          name: 'ont-me-tabs',
          bottomLine: false,
          cls: 'ont-me__tabs',
        })}
        ${button({
          primary: false,
          label: 'Model Diagram',
          icon: icon('ZR-modelDiagram', { size: 16, cls: 'za-btn__icon' }),
          id: 'ontMeDiagramBtn',
        })}
      </div>

      <div class="ont-me__panel" role="tabpanel" aria-label="Columns">
        <div class="ont-me__toolbar">
          ${searchField({
            placeholder: 'Search columns',
            label: 'Search columns',
            id: 'ontMeSearch',
            cls: 'ont-me__search',
          })}
          ${button({ primary: false, label: 'Export', icon: true, id: 'ontMeExportBtn' })}
        </div>
        <div class="ont-me__table-wrap">
          <div class="za-table ont-me__table" role="table" aria-label="Columns in ${esc(modelName())}">
            <div class="za-table__head" role="rowgroup">
              <div class="za-table__row ont-me__row" role="row">
                ${HEADERS.map((h, i) => tableTh(h, {
                  help: false,
                  showText: Boolean(h),
                  className: i === 0
                    ? 'ont-me__th--sno'
                    : (i === HEADERS.length - 1 ? 'ont-me__th--actions' : ''),
                })).join('')}
              </div>
            </div>
            <div class="za-table__body" role="rowgroup" id="ontMeBody">
              ${bodyRowsHtml()}
            </div>
          </div>
        </div>
      </div>

      <div class="ont-me__panel" role="tabpanel" aria-label="Relationships" hidden>
        ${relationshipsPanelHtml()}
      </div>

      <div class="ont-me__panel" role="tabpanel" aria-label="Formulas and Buckets" hidden>
        <div class="ont-me__empty">
          <p class="ont-me__empty-text">No formulas or buckets defined for this model yet.</p>
          ${link({ label: 'Add new formula', cls: 'ont-me__empty-cta' })}
        </div>
      </div>

      <footer class="ont-me__footer">
        ${button({ primary: false, label: 'Cancel', id: 'ontMeCancelBtn' })}
        ${button({ primary: false, label: 'Save & Close', id: 'ontMeSaveCloseBtn' })}
        ${button({ primary: true, label: 'Save', id: 'ontMeSaveBtn' })}
      </footer>
    </section>`;
}

/* ── Inline text editing (click cell → input → commit) ────── */
function startInlineEdit(btn) {
  const row = btn.closest('[data-col-id]');
  const col = columns.find((c) => c.id === row?.dataset.colId);
  const field = btn.dataset.field;
  if (!col || !field) return;

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'ont-me__input';
  input.value = col[field] || '';
  input.setAttribute('aria-label', btn.getAttribute('aria-label') || 'Edit value');
  btn.replaceWith(input);
  input.focus();
  input.select();

  const commit = (save) => {
    if (!input.isConnected) return;
    if (save) col[field] = input.value.trim();
    const td = input.closest('.za-table__td');
    if (td) td.innerHTML = editCellHtml(col, field);
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commit(true);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      commit(false);
    }
  });
  input.addEventListener('blur', () => commit(true));
}

/* ── Anchored menus (data type / drill path) ──────────────── */
function closeActiveMenu() {
  if (!activeMenu) return;
  activeMenu.close({ restore: false });
  activeMenu.el.remove();
  activeMenu = null;
}

function openCellMenu(btn, items, { width = 200 } = {}) {
  closeActiveMenu();
  const menu = createDropdownMenu(items, {
    width,
    align: 'start',
    onOpenChange: (isOpen) => {
      if (!isOpen) {
        menu.el.remove();
        if (activeMenu === menu) activeMenu = null;
      }
    },
  });
  activeMenu = menu;
  menu.toggle(btn);
}

function openTypeMenu(btn) {
  const col = columns.find((c) => c.id === btn.closest('[data-col-id]')?.dataset.colId);
  if (!col) return;
  openCellMenu(btn, DATA_TYPES.map((type) => ({
    label: type,
    selected: type === col.type,
    onClick: () => {
      col.type = type;
      const labelEl = btn.querySelector('.ont-me__type-label');
      if (labelEl) labelEl.textContent = type;
      btn.setAttribute(
        'aria-label',
        `Data type for ${col.name || 'new column'}, current: ${type}`,
      );
    },
  })));
}

/* ── Relationship pickers (from column / cardinality / lookup) ── */
function setRelFieldValue(field, value) {
  const input = field.querySelector('input');
  if (input) input.value = value;
}

function openRelFromMenu(field, rel) {
  openCellMenu(field, columns.filter((c) => c.name).map((c) => ({
    label: c.name,
    selected: c.name === rel.fromColumn,
    onClick: () => {
      rel.fromColumn = c.name;
      setRelFieldValue(field, c.name);
    },
  })));
}

function openRelCardMenu(field, rel) {
  openCellMenu(field, CARDINALITIES.map((card) => ({
    label: card,
    selected: card === rel.cardinality,
    onClick: () => {
      rel.cardinality = card;
      setRelFieldValue(field, card);
    },
  })), { width: 180 });
}

function openRelToMenu(field, rel, row) {
  const items = lookupTables.flatMap((tid) => {
    const table = sourceTableById[tid];
    if (!table) return [];
    return table.columns.map((c) => ({
      label: c.name,
      secondary: table.label,
      selected: rel.toTable === tid && rel.toColumn === c.name,
      onClick: () => {
        rel.toTable = tid;
        rel.toLabel = table.label;
        rel.toColumn = c.name;
        setRelFieldValue(field, c.name);
        const labelEl = row.querySelector('[data-rel-to-table]');
        if (labelEl) labelEl.textContent = table.label;
      },
    }));
  });
  if (!items.length) {
    items.push({ label: 'No lookup tables available', disabled: true, onClick: () => {} });
  }
  openCellMenu(field, items, { width: 240 });
}


function addRelationship() {
  const rel = makeRelationship();
  const wasEmpty = relationships.length === 0;
  relationships.push(rel);
  /* First row replaces the empty-state message; later rows append. */
  if (wasEmpty) refreshRelRows();
  else relRowsEl?.insertAdjacentHTML('beforeend', relRowHtml(rel));
  relRowsEl
    ?.querySelector(`[data-rel-id="${rel.id}"] .ont-me-rel__field--from input`)
    ?.focus();
}


function openDrillMenu(btn) {
  const col = columns.find((c) => c.id === btn.closest('[data-col-id]')?.dataset.colId);
  if (!col) return;
  const rerender = () => {
    const td = btn.closest('.za-table__td');
    if (td) td.innerHTML = drillCellHtml(col);
  };
  const items = columns
    .filter((c) => c.name)
    .map((c) => ({
      label: c.name,
      selected: c.name === col.drillPath,
      onClick: () => {
        col.drillPath = c.name;
        rerender();
      },
    }));
  if (col.drillPath) {
    items.push('divider');
    items.push({
      label: 'Clear drill path',
      link: true,
      onClick: () => {
        col.drillPath = '';
        rerender();
      },
    });
  }
  openCellMenu(btn, items);
}

/* ── Row add / delete / refresh ───────────────────────────── */
function refreshBody(filter = '') {
  if (!bodyEl) return;
  bodyEl.innerHTML = bodyRowsHtml(filter);
}

function refreshRelRows() {
  if (!relRowsEl) return;
  relRowsEl.innerHTML = relRowsHtml();
}

/* Fetch the mock endpoints, resolve the open entity, and fill the
   Columns + Relationships tabs. Unknown entity → blank new model. */
async function loadDefinition(root) {
  try {
    await Promise.all([loadSourceTables(), loadOntologyModels()]);
  } catch {
    loadState = 'error';
    refreshBody();
    refreshRelRows();
    return;
  }
  if (!root.isConnected) return;

  entity = resolveEntity();
  columns = columnsFromEntity(entity);
  relationships = relationshipsFromEntity(entity);
  lookupTables = lookupTablesFor(entity);
  loadState = 'ready';

  /* Tab label can differ from the resolved entity label (prettified
     id on a refreshed tab) — keep the header authoritative. */
  if (entity) {
    const nameEl = root.querySelector('.ont-me__name');
    if (nameEl) nameEl.textContent = entity.label;
  }

  refreshBody(document.getElementById('ontMeSearch')?.value || '');
  refreshRelRows();
}


function addColumn() {
  const col = makeColumn();
  columns.push(col);
  refreshBody(document.getElementById('ontMeSearch')?.value || '');
  const nameBtn = bodyEl?.querySelector(
    `[data-col-id="${col.id}"] .ont-me__edit[data-field="name"]`,
  );
  if (nameBtn) startInlineEdit(nameBtn);
}

function removeColumn(colId) {
  columns = columns.filter((c) => c.id !== colId);
  refreshBody(document.getElementById('ontMeSearch')?.value || '');
}

/* ── Rename (inline, same commit/cancel as the canvas header) ── */
function startRename(root) {
  const nameEl = root.querySelector('[data-me-name]');
  if (!nameEl || root.querySelector('.ont-me__name-input')) return;
  const original = nameEl.textContent.trim();

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'ZATextInput ont-me__name-input';
  input.value = original;
  input.setAttribute('aria-label', 'Model name');
  nameEl.replaceWith(input);
  input.focus();
  input.select();

  let done = false;
  const finish = (commit) => {
    if (done) return;
    done = true;
    const next = input.value.trim();
    const label = commit && next ? next : original;
    setModelLabel(root, input, label);
    root.querySelector('#ontMeRenameBtn')?.focus();
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); finish(true); }
    else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
  });
  input.addEventListener('blur', () => finish(true));
}

/* Swap the edit input back to the heading and keep the session
   label + product tab in sync with the new name. */
function setModelLabel(root, input, label) {
  const heading = document.createElement('h1');
  heading.className = 'ont-me__name';
  heading.id = 'ontMeName';
  heading.dataset.meName = '';
  heading.textContent = label;
  input.replaceWith(heading);

  sessionStorage.setItem('ont-selected-model', label);
  renameTabForRoute(EDITOR_ROUTE, label);
  if (entity) entity.label = label;
  root.querySelector('.ont-me__table')
    ?.setAttribute('aria-label', `Columns in ${label}`);
}

/* ── Save / Cancel ────────────────────────────────────────────
   Save writes the edited columns onto the model. A definer opened
   blank (Add model) registers a new node first, so the canvas and
   field mapping can resolve it. Raw source tables are read-only
   definitions here — saving them is a proto no-op notification.
   `close` = leave the editor after saving (Save & Close); plain
   Save stays open so the user can keep editing. */
function saveModel(root, { close = false } = {}) {
  const label = root.querySelector('[data-me-name]')?.textContent.trim() || modelName();
  const named = columns.filter((col) => col.name.trim());
  if (!named.length) {
    showNotification({ variant: 'warning', text: 'Add at least one named column before saving.' });
    return;
  }

  if (entity?.kind === 'source') {
    showNotification({ variant: 'success', text: `${label} design saved.` });
    if (close) leaveEditor(label);
    return;
  }

  let node = entity?.node;
  if (!node) {
    node = createManualNode({
      label,
      tableId: sessionStorage.getItem(SOURCE_TABLE_KEY) || '',
    });
    entity = { kind: 'model', id: node.id, label: node.label, node };
    sessionStorage.setItem('ont-selected-model-id', node.id);
  }

  node.label = label;
  node.schema = named.map((col) => ({
    name: col.name.trim(),
    type: col.type,
    ...(col.key === 'PK' || col.mandatory ? { key: col.key || 'PK' } : {}),
  }));

  /* Hand the model back to the opener (field mapping adds it as a
     target on return; other openers ignore the key). */
  sessionStorage.setItem(PENDING_MODEL_KEY, node.id);
  showNotification({ variant: 'success', text: `${label} saved with ${node.schema.length} columns.` });
  if (close) leaveEditor(label);
}

function cancelModel(root) {
  const label = root.querySelector('[data-me-name]')?.textContent.trim() || modelName();
  sessionStorage.removeItem(PENDING_MODEL_KEY);
  leaveEditor(label);
}

/* Close the editor tab and go back where the user came from. */
function leaveEditor(label) {
  const back = sessionStorage.getItem(RETURN_KEY);
  sessionStorage.removeItem(RETURN_KEY);
  sessionStorage.removeItem(SOURCE_TABLE_KEY);
  closeTab(`${EDITOR_ROUTE}::${label}`);
  if (back) {
    location.hash = `#${back}`;
    return;
  }
  if (location.hash === `#${EDITOR_ROUTE}`) location.hash = '#/data/ontology';
}

/* ── Init / destroy ───────────────────────────────────────── */
export function initModelEditor() {
  const root = document.querySelector('.ont-me');
  if (!root) return;
  bodyEl = root.querySelector('#ontMeBody');
  relRowsEl = root.querySelector('#ontMeRelRows');

  /* Columns + relationships come from the JSON endpoints. */
  loadDefinition(root);

  initTabs(root);

  /* Edge shadow on the frozen columns only once the wrap scrolls */
  const tableWrap = root.querySelector('.ont-me__table-wrap');
  tableWrap?.addEventListener('scroll', () => {
    tableWrap.classList.toggle('is-scrolled', tableWrap.scrollLeft > 0);
  }, { passive: true });


  /* Tab → panel sync (initTabs owns selection + arrow keys) */
  const tablist = root.querySelector('.za-tabs[role="tablist"]');
  const panels = [...root.querySelectorAll('.ont-me__panel')];
  const syncPanels = () => {
    const selected = tablist?.querySelector('.za-tabs__tab.is-selected');
    const idx = Number(selected?.dataset.tabsIndex || 0);
    panels.forEach((panel, i) => {
      panel.hidden = i !== idx;
    });
  };
  tablist?.addEventListener('click', syncPanels);
  tablist?.addEventListener('keydown', (e) => {
    if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
      syncPanels();
    }
  });

  /* Rename in place (pencil, or clicking the heading). */
  root.querySelector('#ontMeRenameBtn')?.addEventListener('click', () => startRename(root));
  root.querySelector('.ont-me__title')?.addEventListener('dblclick', () => startRename(root));

  root.querySelector('#ontMeSaveBtn')?.addEventListener('click', () => saveModel(root));
  root.querySelector('#ontMeSaveCloseBtn')?.addEventListener('click', () => saveModel(root, { close: true }));
  root.querySelector('#ontMeCancelBtn')?.addEventListener('click', () => cancelModel(root));

  /* Header close discards, same as Cancel. */
  root.querySelector('#ontMeCloseBtn')?.addEventListener('click', () => cancelModel(root));

  root.querySelector('#ontMeExportBtn')?.addEventListener('click', () => {
    showNotification({
      variant: 'success',
      text: `${columns.length} columns exported from ${modelName()}.`,
    });
  });

  /* Model Diagram (Master's page) — its close returns here via the
     return key, same pattern as Master's edit-design screen. */
  root.querySelector('#ontMeDiagramBtn')?.addEventListener('click', () => {
    sessionStorage.setItem(MODEL_DIAGRAM_RETURN_KEY, EDITOR_ROUTE);
    location.hash = `#${DATA_MODEL_DIAGRAM_PATH}`;
  });

  root.querySelectorAll('.ont-me__empty-cta').forEach((cta) => {
    cta.addEventListener('click', () => {
      const kind = cta.closest('.ont-me__panel')?.getAttribute('aria-label') || 'This';
      showNotification({
        variant: 'default',
        text: `${kind} — coming soon in this prototype.`,
      });
    });
  });

  /* Search filters rows by column name */
  root.querySelector('#ontMeSearch')?.addEventListener('input', (e) => {
    refreshBody(e.target.value);
  });

  /* Cell actions (delegated — rows re-render on add/delete/search) */
  bodyEl?.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.ont-me__edit[data-field]');
    if (editBtn && bodyEl.contains(editBtn)) {
      startInlineEdit(editBtn);
      return;
    }
    const typeBtn = e.target.closest('.ont-me__type');
    if (typeBtn) {
      openTypeMenu(typeBtn);
      return;
    }
    const drillBtn = e.target.closest('.ont-me__drill');
    if (drillBtn) {
      openDrillMenu(drillBtn);
      return;
    }
    const deleteBtn = e.target.closest('.ont-me__delete');
    if (deleteBtn) {
      removeColumn(deleteBtn.closest('[data-col-id]')?.dataset.colId);
      return;
    }
    /* `*` row — the button is the keyboard path; row click is a shortcut */
    if (e.target.closest('#ontMeAddRow')) addColumn();
  });

  /* Mandatory / personal toggles */
  bodyEl?.addEventListener('change', (e) => {
    const input = e.target.closest('.za-toggle__input');
    if (!input) return;
    const td = input.closest('[data-field]');
    const col = columns.find((c) => c.id === input.closest('[data-col-id]')?.dataset.colId);
    if (!col || !td) return;
    col[td.dataset.field] = input.checked;
    input.setAttribute('aria-checked', String(input.checked));
  });

  /* ── Relationships tab ── */
  root.querySelector('.ont-me-rel__add')?.addEventListener('click', addRelationship);

  root.querySelector('.ont-me-rel__suggest')?.addEventListener('click', () => {
    showNotification({
      variant: 'default',
      text: 'AI relationship suggestions — coming soon in this prototype.',
    });
  });

  relRowsEl?.addEventListener('click', (e) => {
    const row = e.target.closest('[data-rel-id]');
    const rel = relationships.find((r) => r.id === row?.dataset.relId);
    if (!rel) return;

    const fromField = e.target.closest('.ont-me-rel__field--from');
    if (fromField) {
      openRelFromMenu(fromField, rel);
      return;
    }
    const cardField = e.target.closest('.ont-me-rel__field--card');
    if (cardField) {
      openRelCardMenu(cardField, rel);
      return;
    }
    const toField = e.target.closest('.ont-me-rel__field--to');
    if (toField) {
      openRelToMenu(toField, rel, row);
      return;
    }
    if (e.target.closest('.ont-me-rel__delete')) {
      relationships = relationships.filter((r) => r.id !== rel.id);
      /* Last row removed → show the empty state instead of a gap. */
      if (relationships.length) row.remove();
      else refreshRelRows();
    }
  });


  /* Predicate is free text — commit straight to state, no re-render */
  relRowsEl?.addEventListener('input', (e) => {
    if (!e.target.closest('.ont-me-rel__field--pred')) return;
    const rel = relationships.find(
      (r) => r.id === e.target.closest('[data-rel-id]')?.dataset.relId,
    );
    if (rel) rel.predicate = e.target.value.trim();
  });
}

export function destroyModelEditor() {
  closeActiveMenu();
  bodyEl = null;
  relRowsEl = null;
  entity = null;
  columns = [];
  relationships = [];
  lookupTables = [];
  loadState = 'loading';
}


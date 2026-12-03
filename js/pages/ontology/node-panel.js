/* ============================================================
   node-panel.js — Node details right pane for the ontology graph
   Review surface after AI generation: overview metadata (model,
   description, source tables, records), relationships rendered as
   From ── predicate [card] ──▶ To (edit opens the relationship
   panel), field mappings (type icon + key + source-field tags),
   data preview with a full-screen table view. One pane instance
   is reused across node selections.
   ============================================================ */

import { createRightPane } from '../../components/right-pane.js';
import { tag } from '../../components/tag.js';
import { tableTh, tableCellText } from '../../components/table.js';
import { icon } from '../../icons.js';
import { openTab } from '../../components/topbar-tabs.js';
import {
  NODES,
  EDGES,
  sourceTableById,
  nodeTables,
  FIELD_MULTI_SOURCE,
} from './ontology-model.js';
import { getMapping, getPredicate, getCardinality, activeOntologyTables } from './ontology-store.js';
import { openFieldMappingPanel } from './field-mapping.js';
import { rememberTableLabel, resolveTableContext, loadTableRows, formatTableValue } from '../data/table-data.js';

/* Entities built by concatenation so the literal sequences stay intact. */
const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&' + 'amp;')
    .replace(/</g, '&' + 'lt;')
    .replace(/"/g, '&' + 'quot;');

/* Lazy lookup — NODES is a live binding populated when
   data/ontology-models.json resolves, so it cannot be snapshotted
   at module-eval time. */
const byId = (id) => NODES.find((n) => n.id === id);

/* Same definer as Ontology → Add model (opened in a product tab). */
const MODEL_EDITOR_PATH = '/data/model-editor';

const TYPE_ICON = {
  Text: 'DT-dataTypeText',
  Number: 'DT-dataTypeNumber',
  Currency: 'DT-dataTypeCurrency',
  Date: 'DT-dataTypeDate',
  DateTime: 'DT-dataTypeDate',
  Boolean: 'DT-dataTypeDecisioBox',
};

function metaRow(term, valueHtml) {
  return `
    <div class="ont-meta__row">
      <dt class="ont-meta__term">${esc(term)}</dt>
      <dd class="ont-meta__value">${valueHtml}</dd>
    </div>`;
}

/* ── Overview ─────────────────────────────────────────────── */
/* Stitched tables show only once their data flows into the active
   ontology (include-tables run); base tables always show. */
function sourceTableTagsHtml(node) {
  return nodeTables(node, activeOntologyTables())
    .map((id) => tag({ text: sourceTableById[id]?.label ?? id }))
    .join('');
}

/* ── Relationships: From ── predicate [card] ──▶ To ──────── */
function relationshipsHtml(node) {
  const triples = EDGES
    .map((edge, idx) => ({ ...edge, idx }))
    .filter((e) => e.from === node.id || e.to === node.id);
  if (!triples.length) {
    return '<p class="ont-panel__empty">No relationships defined.</p>';
  }
  return `
    <ul class="ont-rels">
      ${triples.map((e) => {
        const from = byId(e.from);
        const to = byId(e.to);
        const fromHtml = e.from === node.id ? `<strong>${esc(from.label)}</strong>` : esc(from.label);
        const toHtml = e.to === node.id ? `<strong>${esc(to.label)}</strong>` : esc(to.label);
        return `
          <li class="ont-rels__item" data-edge-idx="${e.idx}">
            <span class="ont-rels__node">${fromHtml}</span>
            <span class="ont-rels__conn">
              <span class="ont-rels__dash" aria-hidden="true"></span>
              <span class="ont-rels__pred" data-pred>${esc(getPredicate(e.idx))}</span>
              <span class="ont-rels__card" data-card>${esc(getCardinality(e.idx))}</span>
              <span class="ont-rels__tail" aria-hidden="true"><span class="ont-rels__dash"></span><span class="ont-rels__arrow">→</span></span>
            </span>
            <button type="button" class="ont-rels__edit" data-edit-rel
                    aria-label="Edit relationship ${esc(getPredicate(e.idx))}">
              ${icon('ZR-edit', { size: 13 })}
            </button>
            <span class="ont-rels__node">${toHtml}</span>
          </li>`;
      }).join('')}
    </ul>`;
}

/* ── Field mapping ────────────────────────────────────────── */
function fieldCellHtml(col) {
  return `
    <div class="za-table__td" role="cell">
      <span class="ont-field">
        ${icon(TYPE_ICON[col.type] || 'DT-dataTypeText', { size: 14, cls: 'za-icon--multicolor' })}
        <span class="ont-field__name">${esc(col.name)}</span>
        ${col.key ? `<span class="ont-field__key">${esc(col.key)}</span>` : ''}
      </span>
    </div>`;
}

/* Primary mapping tag + any extra AI-stitched source columns
   (stitched columns gated to the ontology's included tables). */
function sourceTagsHtml(node, field) {
  const included = activeOntologyTables();
  const extras = (FIELD_MULTI_SOURCE[node.id]?.[field.name] || [])
    .slice(1)
    .filter((m) => !included || included.has(m.table));
  const primary = { table: node.table, column: getMapping(node.id, field.name) };
  return [primary, ...extras]
    .map((m) => tag({ text: `${sourceTableById[m.table]?.label ?? m.table}.${m.column}`, cls: 'ont-src-tag' }))
    .join('');
}

function schemaTableHtml(node) {
  return `
    <div class="za-table ont-table ont-table--schema" role="table" aria-label="${esc(`${node.label} field mapping`)}">
      <div class="za-table__head">
        <div class="za-table__row" role="row">
          ${tableTh('Field', { help: false })}
          ${tableTh('Source fields', { help: false })}
        </div>
      </div>
      <div class="za-table__body">
        ${node.schema.map((col) => `
          <div class="za-table__row" role="row">
            ${fieldCellHtml(col)}
            <div class="za-table__td" role="cell">
              <span class="ont-src__tags">${sourceTagsHtml(node, col)}</span>
            </div>
          </div>`).join('')}
      </div>
    </div>`;
}

/* ── Data preview ─────────────────────────────────────────── */
const PREVIEW_ROWS = 4;

/* All schema columns (horizontal scroll when they exceed the pane
   width — see .ont-table--preview), first rows of actual module data. */
function previewTableHtml(node, rows) {
  return `
    <div class="za-table ont-table ont-table--preview" role="table"
         style="--ont-preview-cols: ${node.schema.length}"
         aria-label="${esc(`${node.label} data preview`)}">
      <div class="za-table__head">
        <div class="za-table__row" role="row">
          ${node.schema.map((c) => tableTh(c.name, { help: false })).join('')}
        </div>
      </div>
      <div class="za-table__body">
        ${rows.map((row) => `
          <div class="za-table__row" role="row">
            ${row.map((value, i) => tableCellText({ title: formatTableValue(node.schema[i]?.type, value) })).join('')}
          </div>`).join('')}
      </div>
    </div>`;
}

function previewSectionHtml(node) {
  const table = sourceTableById[node.table];
  return `
    <section class="ont-panel__section">
      <div class="ont-panel__head">
        <h3 class="ont-panel__heading">Data preview</h3>
        <button type="button" class="ont-panel__expand" data-expand-preview
                aria-label="Open ${esc(table?.label ?? node.label)} in full screen">
          ${icon('ZR-pageExpand', { size: 14 })}
        </button>
      </div>
      <div data-preview-slot>
        <p class="ont-panel__note">Loading preview…</p>
      </div>
    </section>`;
}

function bodyHtml(node) {
  return `
    <div class="ont-panel">
      <section class="ont-panel__section" aria-label="Overview">
        <dl class="ont-meta">
          ${metaRow('Model', esc(node.entityType))}
          ${metaRow('Description', esc(node.description))}
          ${metaRow('Source tables', `
            <span class="ont-panel__tags">${sourceTableTagsHtml(node)}</span>`)}
          ${metaRow('Records', esc(node.records))}
        </dl>
      </section>

      <section class="ont-panel__section">
        <h3 class="ont-panel__heading">Relationships</h3>
        ${relationshipsHtml(node)}
      </section>

      <section class="ont-panel__section">
        <div class="ont-panel__head">
          <h3 class="ont-panel__heading">Field mapping</h3>
          <button type="button" class="ont-panel__expand" data-edit-mapping
                  aria-label="Edit field mapping for ${esc(node.label)}">
            ${icon('ZR-edit', { size: 14 })}
          </button>
        </div>
        ${schemaTableHtml(node)}
      </section>

      ${previewSectionHtml(node)}
    </div>`;
}

export function createNodePanel({ onEditEdge } = {}) {
  const pane = createRightPane({
    size: 'm',
    title: 'Node details',
    description: '',
    body: '',
    closeOnBackdrop: false,
    actions: [
      { label: 'Close', primary: false },
      {
        label: 'Modify Model',
        primary: false,
        onClick: ({ close }) => {
          close();
          /* Carry the entity into the editor — same session pattern
             as Open Model (dl-selected-table) below. The id lets the
             definer load this node's schema + edges from the JSON. */
          sessionStorage.setItem('ont-selected-model', currentNode?.label || 'New Model');
          sessionStorage.setItem('ont-selected-model-id', currentNode?.id || '');
          /* Save / Cancel return to the canvas this node lives on. */
          sessionStorage.setItem('ont-me-return', location.hash.replace('#', ''));
          sessionStorage.setItem('ont-me-source-table', currentNode?.table || '');
          openTab({ route: MODEL_EDITOR_PATH, navigate: true });

        },
      },
      {
        label: 'Open Model',
        primary: true,
        onClick: ({ close }) => {
          close();
          openDataTab();
        },
      },
    ],
    cls: 'ont-node-pane',
  });

  pane.el.classList.add('za-right-pane-backdrop--nonmodal');

  const titleEl = pane.paneEl?.querySelector('.za-right-pane__title');
  const descEl = pane.paneEl?.querySelector('.za-right-pane__desc');
  const bodyEl = pane.paneEl?.querySelector('.za-right-pane__body');

  let currentNode = null;

  /* Full-screen datasheet of the node's mapped module data — same
     viewer as raw source tables, keyed by the node id. */
  function openDataTab() {
    const nodeId = currentNode?.id;
    if (!nodeId) return;
    const label = currentNode.label;
    /* Same flow as opening a table from the Data tab. */
    sessionStorage.setItem('dl-selected-table', label);
    sessionStorage.setItem('dl-selected-table-id', nodeId);
    rememberTableLabel(nodeId, label);
    openTab({
      route: `/data/table/${nodeId}`,
      label,
      iconId: 'ZR-table24',
      navigate: true,
    });
  }


  /* Actual rows from the generated module CSV (data/rows/modules/
     <nodeId>.csv — the same endpoint behind the full-screen viewer),
     first PREVIEW_ROWS rows across all schema columns. */
  async function loadPreview(node) {
    const ctx = resolveTableContext(node.id);
    const result = ctx ? await loadTableRows(ctx) : null;
    if (currentNode !== node) return; /* stale — node switched mid-fetch */
    const slot = bodyEl?.querySelector('[data-preview-slot]');
    if (!slot) return;
    slot.innerHTML = result?.rows?.length
      ? previewTableHtml(node, result.rows.slice(0, PREVIEW_ROWS))
      : '<p class="ont-panel__note">Preview unavailable.</p>';
  }

  bodyEl?.addEventListener('click', (e) => {
    const mappingBtn = e.target.closest('[data-edit-mapping]');
    if (mappingBtn) {
      /* Open field mapping in a side panel (activation-style) with
         this model as context — its primary table is the source, and
         the source selector switches between the model's raw tables. */
      openFieldMappingPanel({ nodeId: currentNode?.id, tableId: currentNode?.table });
      return;
    }
    const expandBtn = e.target.closest('[data-expand-preview]');
    if (expandBtn) {
      openDataTab();
      return;
    }
    const editBtn = e.target.closest('[data-edit-rel]');
    if (editBtn) {
      const item = editBtn.closest('.ont-rels__item');
      onEditEdge?.(Number(item?.dataset.edgeIdx));
    }
  });

  function openFor(nodeId) {
    const node = byId(nodeId);
    if (!node) return;
    currentNode = node;
    if (titleEl) titleEl.textContent = node.label;
    if (descEl) descEl.textContent = node.description;
    if (bodyEl) bodyEl.innerHTML = bodyHtml(node);
    pane.open();
    loadPreview(node);
  }

  function close() {
    pane.close();
  }

  return { openFor, close, el: pane.el };
}

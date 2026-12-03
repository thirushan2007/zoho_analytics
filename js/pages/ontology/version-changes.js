/* ============================================================
   version-changes.js — "Changes in this version" list
   Shared by the publish dialog and the version history pane.
   zdf-proto pattern: one row per change with a colored dot —
   Added (green) / Updated (amber) / Removed (red).
   ============================================================ */

import { NODES, sourceTableById } from './ontology-model.js';

/* Entities built by concatenation so the literal sequences stay intact. */
const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&' + 'amp;')
    .replace(/</g, '&' + 'lt;')
    .replace(/"/g, '&' + 'quot;');

const nodeLabel = (id) => NODES.find((n) => n.id === id)?.label ?? id;
const tableLabel = (id) => sourceTableById[id]?.label ?? id;

/** Normalize a draft / published-changes object into display rows. */
export function changeRows({ tables = [], addedNodes = [], updatedNodes = [] } = {}) {
  return [
    ...tables.map((id) => ({ kind: 'added', text: `${tableLabel(id)} table included` })),
    ...addedNodes.map((id) => ({ kind: 'added', text: `${nodeLabel(id)} model added` })),
    ...updatedNodes.map((id) => ({
      kind: 'updated',
      text: `${nodeLabel(id)} model updated — new fields mapped`,
    })),
  ];
}

/** @param {Array|object} changes rows from changeRows(), or a raw draft/changes object */
export function changesHtml(changes) {
  const rows = Array.isArray(changes) ? changes : changeRows(changes);
  if (!rows.length) return '';
  return `
    <ul class="ont-changes">
      ${rows.map((c) => `
        <li class="ont-changes__row">
          <span class="ont-changes__dot ont-changes__dot--${esc(c.kind)}" aria-hidden="true"></span>
          <span class="ont-changes__text">${esc(c.text)}</span>
        </li>`).join('')}
    </ul>`;
}

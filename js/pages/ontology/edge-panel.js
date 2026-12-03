/* ============================================================
   edge-panel.js — Relationship details right pane
   Edges are first-class: predicate (rename inline), cardinality,
   and join keys are editable model metadata. Join type and path
   selection stay with the reporting engine at query time.
   ============================================================ */

import { createRightPane } from '../../components/right-pane.js';
import { createDropdownMenu } from '../../components/popup-menu.js';
import { note } from '../../components/note.js';
import { icon } from '../../icons.js';
import { CHEVRON } from '../../components/input.js';
import { NODES, EDGES } from './ontology-model.js';
import { getPredicate, setPredicate, getCardinality, setCardinality, getJoin, setJoin } from './ontology-store.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/"/g, '"');

const CARDINALITIES = ['1:1', '1:N', 'N:1', 'M:N'];

/* Lazy lookup — NODES is a live binding populated when
   data/ontology-models.json resolves, so it cannot be snapshotted
   at module-eval time. */
const byId = (id) => NODES.find((n) => n.id === id);

function metaRow(term, valueHtml) {
  return `
    <div class="ont-meta__row">
      <dt class="ont-meta__term">${esc(term)}</dt>
      <dd class="ont-meta__value">${valueHtml}</dd>
    </div>`;
}

function pickerBtn(cls, dataAttr, value, ariaLabel) {
  return `
    <button type="button" class="ont-map ${cls}" ${dataAttr}
            aria-haspopup="menu" aria-expanded="false" aria-label="${esc(ariaLabel)}">
      <span class="ont-map__col" data-value>${esc(value)}</span>
      <span class="ont-map__chevron" aria-hidden="true">${CHEVRON}</span>
    </button>`;
}

function bodyHtml(edge, edgeIdx) {
  const from = byId(edge.from);
  const to = byId(edge.to);
  const join = getJoin(edgeIdx);
  return `
    <div class="ont-panel">
      ${edge.warning ? note({ state: 'default', icon: true, text: edge.warning, cls: 'ont-edge-panel__warn' }) : ''}

      <section class="ont-panel__section" aria-label="Overview">
        <dl class="ont-meta">
          ${metaRow('Predicate', `
            <span class="ont-rels__pred" data-pred>${esc(getPredicate(edgeIdx))}</span>
            <button type="button" class="ont-rels__edit ont-rels__edit--inline" data-edit-pred
                    aria-label="Rename relationship ${esc(getPredicate(edgeIdx))}">
              ${icon('ZR-edit', { size: 13 })}
            </button>`)}
          ${metaRow('From', esc(from.label))}
          ${metaRow('To', esc(to.label))}
          ${metaRow('Cardinality', pickerBtn('ont-card', 'data-card', getCardinality(edgeIdx), `Cardinality: ${getCardinality(edgeIdx)}. Activate to change.`))}
        </dl>
      </section>

      <section class="ont-panel__section">
        <h3 class="ont-panel__heading">Join keys</h3>
        ${join ? `
          <div class="ont-join">
            <div class="ont-join__side">
              <span class="ont-join__entity">${esc(from.label)}</span>
              ${pickerBtn('ont-join-field', 'data-join-side="from"', join.fromField, `Join field on ${from.label}: ${join.fromField}. Activate to change.`)}
            </div>
            <span class="ont-join__eq" aria-hidden="true">=</span>
            <div class="ont-join__side">
              <span class="ont-join__entity">${esc(to.label)}</span>
              ${pickerBtn('ont-join-field', 'data-join-side="to"', join.toField, `Join field on ${to.label}: ${join.toField}. Activate to change.`)}
            </div>
          </div>` : `
          <p class="ont-panel__note">${esc(edge.joinNote ?? 'No direct join keys.')}</p>`}
      </section>

      <p class="ont-panel__note ont-edge-panel__query-note">
        Join type and path selection are resolved by the reporting engine
        at query time from this definition.
      </p>
    </div>`;
}

export function createEdgePanel({ onPredicateRename } = {}) {
  const pane = createRightPane({
    size: 'm',
    closeOnBackdrop: false,
    title: 'Relationship',
    description: '',
    body: '',
    actions: [],
    cls: 'ont-edge-pane',
  });

  pane.el.classList.add('za-right-pane-backdrop--nonmodal');

  const titleEl = pane.paneEl?.querySelector('.za-right-pane__title');
  const descEl = pane.paneEl?.querySelector('.za-right-pane__desc');
  const bodyEl = pane.paneEl?.querySelector('.za-right-pane__body');

  let currentIdx = -1;
  let activeMenu = null;

  function destroyMenu() {
    activeMenu?.el.remove();
    activeMenu = null;
  }

  function openMenu(btn, items, heading) {
    destroyMenu();
    activeMenu = createDropdownMenu(items, { heading, width: 240 });
    /* Menus default to --za-z-popup (1000); lift above the right pane (--za-z-modal). */
    activeMenu.el.style.zIndex = 'calc(var(--za-z-modal) + 1)';
    activeMenu.toggle(btn);
  }

  function refresh() {
    if (currentIdx < 0) return;
    const edge = EDGES[currentIdx];
    if (titleEl) titleEl.textContent = getPredicate(currentIdx);
    if (bodyEl) bodyEl.innerHTML = bodyHtml(edge, currentIdx);
  }

  bodyEl?.addEventListener('click', (e) => {
    const edge = EDGES[currentIdx];
    const from = byId(edge.from);
    const to = byId(edge.to);

    const cardBtn = e.target.closest('[data-card]');
    if (cardBtn) {
      const current = getCardinality(currentIdx);
      openMenu(cardBtn, CARDINALITIES.map((c) => ({
        label: c,
        selected: c === current,
        onClick: () => { setCardinality(currentIdx, c); destroyMenu(); refresh(); },
      })), 'Cardinality');
      return;
    }

    const joinBtn = e.target.closest('[data-join-side]');
    if (joinBtn) {
      const side = joinBtn.dataset.joinSide; /* 'from' | 'to' */
      const node = side === 'from' ? from : to;
      const join = getJoin(currentIdx);
      const current = side === 'from' ? join?.fromField : join?.toField;
      openMenu(joinBtn, node.schema.map((f) => ({
        label: f.name,
        secondary: f.type,
        selected: f.name === current,
        onClick: () => {
          setJoin(currentIdx, {
            fromField: side === 'from' ? f.name : join.fromField,
            toField: side === 'to' ? f.name : join.toField,
          });
          destroyMenu();
          refresh();
        },
      })), `${node.label} fields`);
      return;
    }

    const editBtn = e.target.closest('[data-edit-pred]');
    if (editBtn) startPredRename(editBtn);
  });

  /* Inline predicate rename (same pattern as the node panel). */
  function startPredRename(editBtn) {
    const predEl = bodyEl.querySelector('[data-pred]');
    if (!predEl || bodyEl.querySelector('.ont-rels__input')) return;
    const original = getPredicate(currentIdx);

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'ont-rels__input ZATextInput';
    input.value = original;
    input.setAttribute('aria-label', 'Relationship name');
    predEl.replaceWith(input);
    editBtn.hidden = true;
    input.focus();
    input.select();

    let done = false;
    const finish = (commit) => {
      if (done) return;
      done = true;
      const next = input.value.trim();
      const label = commit && next ? next : original;
      if (commit && next && next !== original) {
        setPredicate(currentIdx, next);
        onPredicateRename?.(currentIdx, next);
      }
      const span = document.createElement('span');
      span.className = 'ont-rels__pred';
      span.dataset.pred = '';
      span.textContent = label;
      input.replaceWith(span);
      editBtn.hidden = false;
      editBtn.setAttribute('aria-label', `Rename relationship ${label}`);
      if (titleEl) titleEl.textContent = label;
      editBtn.focus();
    };

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); finish(true); }
      else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
    });
    input.addEventListener('blur', () => finish(true));
  }

  function openFor(edgeIdx) {
    const edge = EDGES[edgeIdx];
    if (!edge) return;
    destroyMenu();
    currentIdx = edgeIdx;
    const from = byId(edge.from);
    const to = byId(edge.to);
    if (titleEl) titleEl.textContent = getPredicate(edgeIdx);
    if (descEl) descEl.textContent = `${from.label} → ${to.label} relationship`;
    if (bodyEl) bodyEl.innerHTML = bodyHtml(edge, edgeIdx);
    pane.open();
  }

  return { openFor, close: pane.close, el: pane.el };
}

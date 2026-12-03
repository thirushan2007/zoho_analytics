/* ============================================================
   create-pane.js — "New ontology" config right pane
   Mode (With AI / Design Myself), then instructions (With AI
   only), then source tables grouped by Zoho app. AI drafts
   entities, relationships, and mappings. "Design Myself" keeps
   the same source-table selection but skips AI: the primary
   action becomes "Next" and hands the tables to the manual
   field-mapping wizard (field-mapping.js), where the user builds
   a model per table before the ontology is saved.
   ("Use as-is" and "Standard Zoho model" are hidden for now —
   see the note on MODES.)
   ============================================================ */

import { createRightPane } from '../../components/right-pane.js';
import { createDropdownMenu, createPopupMenu } from '../../components/popup-menu.js';
import { checkbox } from '../../components/checkbox.js';
import { selectField, textField } from '../../components/input.js';
import { icon } from '../../icons.js';
import { SOURCES, SOURCE_TABLES } from './ontology-model.js';
import { DEFAULT_ONTOLOGY_NAME } from './ontology-store.js';

/* Entities built by concatenation so the literal sequences stay intact. */
const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&' + 'amp;')
    .replace(/</g, '&' + 'lt;')
    .replace(/"/g, '&' + 'quot;');

/* Mode options — `hint` is the tooltip shown on each dropdown menu
   row (never on the select trigger, where it would block the popover)
   and the sr-only described-by text (replaces the old inline
   .ont-create__hint). "from-scratch" is the manual path.

   NOTE (hidden modes): "Use as-is" and "Standard Zoho model" are
   commented out for now — only "With AI" and "Design Myself" are
   offered. Re-enable later by uncommenting the entries below; the
   mode values, store labels (ontology-store.js MODE_LABELS), and
   list filter values are still in place. */
const MODES = [
  {
    value: 'with-ai',
    label: 'With AI',
    hint: 'AI analyses the selected tables to draft entities, relationships, and field mappings.',
  },
  /* Hidden for now — re-enable later (see note above).
  {
    value: 'as-is',
    label: 'Use as-is',
    hint: 'Brings each selected table in as an entity exactly as it is today. Existing keys become relationships — no AI restructuring or renaming.',
  },
  {
    value: 'standard',
    label: 'Standard Zoho model',
    hint: 'Fits the selected tables onto the prebuilt Zoho Customer 360 ontology, so entities and relationships follow the standard model.',
  },
  */
  {
    value: 'from-scratch',
    label: 'Design Myself', /* renamed from "From scratch" */
    hint: 'Pick the source tables, then map each table yourself',
  },
];

const MANUAL_MODE = 'from-scratch';

/* Mock knowledge bases the user can attach as AI context — in the
   product these are curated docs (schema notes, metric definitions,
   business glossaries) already uploaded to the workspace. */
const KNOWLEDGE_BASES = [
  { id: 'kb-metrics', label: 'Metric definitions — FY25' },
  { id: 'kb-glossary', label: 'Business glossary' },
  { id: 'kb-schema', label: 'Schema notes — Zoho CRM' },
  { id: 'kb-support', label: 'Support taxonomy' },
];

/* Max attachment label before truncation (chips stay one line). */
const ATTACH_LABEL_MAX = 28;

/* Same boxed toggles as the Data → tables panel (tree-panel.js):
   ZR-folderClose is the "−" box, ZR-folderOpen the "+" box. */
const COLLAPSE_ICON = icon('ZR-folderClose', { size: 15 });
const EXPAND_ICON = icon('ZR-folderOpen', { size: 15 });

/* Rows reuse the sidebar tree-row chrome (css/sidebar.css) so the
   config list matches the Data → tables panel: checkbox first, then
   the table glyph in the tree icon cell, then the table name (its
   <label for> keeps the name clickable as the checkbox control). */
function tableRowHtml(table, { included = false } = {}) {
  const inputId = `ont-create-${table.id}`;
  return `
    <li>
      <div class="tree-row ont-create__table${included ? ' ont-create__table--included' : ''}">
        ${checkbox({
          checked: included,
          disabled: included,
          value: table.id,
          id: inputId,
          ariaLabel: table.label,
          cls: 'ont-create__check',
        })}
        <span class="tree-row__icon">${icon('ZR-table24', { size: 16, cls: 'za-icon--multicolor' })}</span>
        <label class="tree-row__label" for="${esc(inputId)}">${esc(table.label)}</label>
        ${included
          ? '<span class="ont-create__included">Included</span>'
          : `<span class="ont-create__rows">${esc(table.rows)} rows</span>`}
      </div>
    </li>`;
}

function sourceGroupHtml(sourceId, { include } = {}) {
  const source = SOURCES[sourceId];
  const tables = SOURCE_TABLES.filter((t) => t.source === sourceId);
  /* Include mode: a group whose tables are all already in the ontology
     has nothing new to select — its select-all box starts disabled. */
  const anyNew = tables.some((t) => !(include?.selected?.has(t.id) ?? false));
  return `
    <section class="tree-group" aria-label="${esc(source.fullLabel)} tables">
      <div class="tree-group__header">
        <button class="tree-toggle" type="button"
                aria-expanded="false" aria-label="Expand ${esc(source.fullLabel)}">
          ${EXPAND_ICON}
        </button>
        ${checkbox({
          checked: false,
          disabled: !anyNew,
          value: sourceId,
          id: `ont-create-all-${sourceId}`,
          ariaLabel: `Select all ${source.fullLabel} tables`,
          cls: 'ont-create__check-all',
        })}
        <span class="tree-group__icon">${icon('ZR-explorer', { size: 16 })}</span>
        <span class="tree-group__label">${esc(source.fullLabel)}</span>
      </div>
      <ul class="tree-group__list" hidden>${tables.map((t) => tableRowHtml(t, {
        included: include?.selected?.has(t.id) ?? false,
      })).join('')}</ul>
    </section>`;
}

function bodyHtml({ include } = {}) {
  return `
    <div class="ont-create">
      ${include ? '' : `
      <div class="ont-create__field">
        <label class="za-input-label" for="ontName">Name</label>
        ${textField({ value: DEFAULT_ONTOLOGY_NAME, id: 'ontName', cls: 'ont-create__name' })}
      </div>

      <div class="ont-create__field">
        <label class="za-input-label" for="ontMode">Mode</label>
        ${selectField({ value: MODES[0].label, label: 'Mode', id: 'ontMode', cls: 'ont-create__mode' })}
        <!-- Mode hint: tooltip for pointer users, described-by text for AT. -->
        <span class="za-sr-only" id="ontModeHint">${esc(MODES[0].hint)}</span>
      </div>

      <div class="ont-create__field" id="ontInstructionWrap">
        <label class="za-input-label" for="ontInstruction">Instructions</label>
        <div class="za-input-field za-input-field--large ont-create__instruction">
          <div class="za-input-field__control">
            <textarea class="ZATextInput" id="ontInstruction"
              placeholder="e.g. Unify CRM, support, and delivery data into a Customer 360 model centred on the Customer entity."></textarea>
          </div>
          <button type="button" class="ont-create__attach" id="ontAttachBtn"
                  aria-label="Attach a file or knowledge base" aria-haspopup="menu" aria-expanded="false"
                  data-tooltip="Attach context">
            ${icon('ZR-attachment', { size: 16 })}
          </button>
        </div>
        <input type="file" id="ontAttachFile" hidden multiple
               accept=".pdf,.doc,.docx,.txt,.md,.csv,.png,.jpg,.jpeg" />
        <ul class="ont-create__attachments" id="ontAttachments" role="list"
            aria-label="Attached context" hidden></ul>
      </div>`}

      <div class="ont-create__field" id="ontTablesWrap">
        <span class="ont-create__tables-label" id="ontCreateTablesLabel">Source tables</span>
        <div class="ont-create__groups" role="group" aria-labelledby="ontCreateTablesLabel">
          ${Object.keys(SOURCES).map((id) => sourceGroupHtml(id, { include })).join('')}
        </div>
      </div>
    </div>`;
}

/**
 * @param {object} opts
 * @param {Function} opts.onCreate — create: { mode, name, tables, instruction };
 *   include: { tables } (newly selected tables only)
 * @param {object} [opts.include] — Include-tables mode: { name, selected: Set<string> }
 *   hides Name / Mode / Instructions and disables already-included tables.
 */
export function createOntologyPane({ onCreate, include = null } = {}) {
  let mode = MODES[0].value;

  const pane = createRightPane({
    size: 'm',
    title: include ? 'Include tables' : 'New ontology',
    description: include
      ? `Add more source tables to ${include.name} — tables already in it are marked Included.`
      : 'Select the source tables and describe what the ontology should represent.',
    body: bodyHtml({ include }),
    cls: 'ont-create-pane',
    actions: [
      { label: 'Cancel', primary: false },
      {
        label: include ? 'Include tables' : 'Create ontology',
        primary: true,
        onClick: ({ close, paneEl }) => {
          /* Disabled (already-included) tables are not re-reported. */
          const tables = [...paneEl.querySelectorAll('.ont-create__check input:checked:not(:disabled)')]
            .map((input) => input.value);
          if (include) {
            close();
            onCreate?.({ tables });
            return;
          }
          /* Cleared name falls back to the default label. */
          const name = paneEl.querySelector('#ontName')?.value.trim() || DEFAULT_ONTOLOGY_NAME;
          const instruction = mode === 'with-ai'
            ? paneEl.querySelector('#ontInstruction')?.value.trim() ?? ''
            : '';
          close();
          /* From scratch keeps the selected tables but skips the AI
             run — the host hands them to the mapping wizard. */
          onCreate?.({
            mode,
            name,
            tables,
            instruction: mode === MANUAL_MODE ? '' : instruction,
            attachments: attachments.map(({ kind, label, kbId }) => ({ kind, label, kbId })),
          });
        },
      },
    ],
  });

  const paneEl = pane.paneEl;
  const createBtn = paneEl?.querySelector('.za-right-pane__footer .za-btn--primary');
  const modeField = paneEl?.querySelector('.ont-create__mode');
  const modeInput = paneEl?.querySelector('#ontMode');
  const instructionWrap = paneEl?.querySelector('#ontInstructionWrap');
  const createBtnLabel = createBtn?.querySelector('.za-btn__label');

  /* ── Mode select (DS select trigger + dropdown menu) ────── */
  let modeMenu = null;

  function destroyModeMenu() {
    modeMenu?.el.remove();
    modeMenu = null;
  }

  function setMode(next) {
    mode = next.value;
    if (modeInput) {
      modeInput.value = next.label;
      modeInput.setAttribute('aria-describedby', 'ontModeHint');
    }
    /* The selected mode's hint is exposed as sr-only described-by
       text — the visible tooltip lives on the menu rows only. */
    const hintEl = paneEl?.querySelector('#ontModeHint');
    if (hintEl) hintEl.textContent = next.hint;
    /* Instructions apply to "With AI" only. */
    if (instructionWrap) instructionWrap.hidden = next.value !== 'with-ai';
    /* From scratch still selects tables — it just maps them by hand,
       so the primary action continues into the mapping wizard. */
    if (createBtnLabel) {
      createBtnLabel.textContent = next.value === MANUAL_MODE ? 'Next' : 'Create ontology';
    }
    syncCreateState();
  }

  modeField?.addEventListener('click', () => {
    if (modeMenu) { modeMenu.toggle(modeInput); return; }
    modeMenu = createDropdownMenu(
      MODES.map((m) => ({
        label: m.label,
        selected: m.value === mode,
        onClick: () => { setMode(m); destroyModeMenu(); },
      })),
      { heading: 'Mode', width: 220 },
    );
    /* Per-option hints — menu rows are keyed by their MODES index.
       data-tooltip drives the DS floating tooltip on hover/focus. */
    MODES.forEach((m, i) => {
      const row = modeMenu.el.querySelector(`[data-index="${i}"]`);
      if (!row) return;
      row.setAttribute('data-tooltip', m.hint);
      row.setAttribute('data-tooltip-side', 'left');
      row.setAttribute('aria-label', `${m.label} — ${m.hint}`);
    });
    /* Menus default to --za-z-popup (1000); lift above the right pane (--za-z-modal). */
    modeMenu.el.style.zIndex = 'calc(var(--za-z-modal) + 1)';
    modeMenu.toggle(modeInput);
  });

  /* ── Attachments (file upload + knowledge base) ────────────
     Chips collect under the textarea; each is removable. The list
     travels in the onCreate payload so the host can pass it to the
     AI run (or ignore it for non-AI modes). */
  const attachBtn = paneEl?.querySelector('#ontAttachBtn');
  const attachFileInput = paneEl?.querySelector('#ontAttachFile');
  const attachList = paneEl?.querySelector('#ontAttachments');
  let attachments = [];
  let attachSeq = 0;
  let attachMenu = null;
  let kbMenu = null;

  function destroyAttachMenus() {
    attachMenu?.el.remove();
    attachMenu = null;
    kbMenu?.el.remove();
    kbMenu = null;
  }

  function renderAttachments() {
    if (!attachList) return;
    attachList.hidden = attachments.length === 0;
    attachList.innerHTML = attachments.map((a) => `
      <li class="ont-create__attachment" data-attach-id="${esc(a.id)}">
        ${icon(a.kind === 'kb' ? 'ZR-document' : 'ZR-file', { size: 14, cls: 'ont-create__attachment-icon' })}
        <span class="ont-create__attachment-label" title="${esc(a.label)}">${esc(
          a.label.length > ATTACH_LABEL_MAX ? `${a.label.slice(0, ATTACH_LABEL_MAX)}…` : a.label,
        )}</span>
        <button type="button" class="ont-create__attachment-remove"
                aria-label="Remove ${esc(a.label)}">
          ${icon('ZR-close', { size: 10 })}
        </button>
      </li>`).join('');
  }

  function addAttachments(items) {
    attachments = attachments.concat(items.map((item) => {
      attachSeq += 1;
      return { id: `att-${attachSeq}`, ...item };
    }));
    renderAttachments();
  }

  function removeAttachment(id) {
    attachments = attachments.filter((a) => a.id !== id);
    renderAttachments();
  }

  attachList?.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('.ont-create__attachment-remove');
    if (!removeBtn) return;
    const li = removeBtn.closest('[data-attach-id]');
    removeAttachment(li?.dataset.attachId);
  });

  /* Hidden file input → chip per selected file. */
  attachFileInput?.addEventListener('change', () => {
    const files = [...(attachFileInput.files || [])];
    if (files.length) {
      addAttachments(files.map((f) => ({ kind: 'file', label: f.name })));
    }
    attachFileInput.value = '';
  });

  /* Knowledge-base picker — checkbox list, Ok applies. */
  function openKnowledgeBasePicker() {
    destroyAttachMenus();
    kbMenu = createPopupMenu({
      heading: 'Knowledge base',
      showSearch: true,
      searchPlaceholder: 'Search knowledge bases',
      items: KNOWLEDGE_BASES.map((kb) => ({
        label: kb.label,
        id: kb.id,
        checkbox: true,
        checked: attachments.some((a) => a.kind === 'kb' && a.kbId === kb.id),
      })),
      confirmLabel: 'Attach',
      onApply: (checkedIds) => {
        /* Remove kb chips that were unchecked; add newly checked. */
        attachments = attachments.filter(
          (a) => a.kind !== 'kb' || checkedIds.includes(a.kbId),
        );
        const have = new Set(attachments.filter((a) => a.kind === 'kb').map((a) => a.kbId));
        const fresh = KNOWLEDGE_BASES
          .filter((kb) => checkedIds.includes(kb.id) && !have.has(kb.id))
          .map((kb) => ({ kind: 'kb', kbId: kb.id, label: kb.label }));
        if (fresh.length) addAttachments(fresh);
        else renderAttachments();
      },
    });
    kbMenu.el.style.zIndex = 'calc(var(--za-z-modal) + 1)';
    kbMenu.open(attachBtn);
  }

  /* Attach menu — Upload file / Knowledge base. */
  attachBtn?.addEventListener('click', () => {
    if (attachMenu) { attachMenu.toggle(attachBtn); return; }
    attachMenu = createDropdownMenu(
      [
        {
          label: 'Upload file',
          iconId: 'ZR-file',
          onClick: () => { attachFileInput?.click(); },
        },
        {
          label: 'Knowledge base',
          iconId: 'ZR-document',
          onClick: () => openKnowledgeBasePicker(),
        },
      ],
      { width: 200, onOpenChange: (isOpen) => {
        if (!isOpen) { attachMenu?.el.remove(); attachMenu = null; }
      } },
    );
    attachMenu.el.style.zIndex = 'calc(var(--za-z-modal) + 1)';
    attachMenu.open(attachBtn);
  });

  /* ── Folder collapse (same behaviour as tree-panel.js) ───── */
  paneEl?.querySelector('.ont-create__groups')?.addEventListener('click', (e) => {
    const toggle = e.target.closest('.tree-toggle');
    if (!toggle) return;
    const group = toggle.closest('.tree-group');
    const list = group?.querySelector('.tree-group__list');
    const label = group?.querySelector('.tree-group__label')?.textContent ?? '';
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    toggle.setAttribute('aria-label', `${expanded ? 'Expand' : 'Collapse'} ${label}`);
    toggle.innerHTML = expanded ? EXPAND_ICON : COLLAPSE_ICON;
    if (list) list.hidden = expanded;
  });

  /* Create / Next / Include stays disabled until at least one new
     table is selected — every mode starts from source tables. */
  function syncCreateState() {
    if (!createBtn) return;
    const anyChecked = !!paneEl?.querySelector('.ont-create__check input:checked:not(:disabled)');
    createBtn.disabled = !anyChecked;
  }
  paneEl?.querySelectorAll('.ont-create__check input').forEach((input) => {
    input.addEventListener('change', syncCreateState);
  });

  /* ── Folder select-all (one per source group) ─────────────
     Checks every selectable table in the group; while only some
     are selected the box shows the indeterminate state (JS-only,
     same pattern as the Explorer select-all checkboxes). */
  const syncFolderCheckbox = (group) => {
    const folderInput = group.querySelector('.ont-create__check-all input');
    if (!folderInput || folderInput.disabled) return;
    const tableInputs = [...group.querySelectorAll('.ont-create__check input:not(:disabled)')];
    const checked = tableInputs.filter((input) => input.checked).length;
    folderInput.checked = checked > 0 && checked === tableInputs.length;
    folderInput.indeterminate = checked > 0 && checked < tableInputs.length;
  };

  paneEl?.querySelectorAll('.tree-group').forEach((group) => {
    const folderInput = group.querySelector('.ont-create__check-all input');
    folderInput?.addEventListener('change', () => {
      group.querySelectorAll('.ont-create__check input:not(:disabled)').forEach((input) => {
        input.checked = folderInput.checked;
      });
      folderInput.indeterminate = false;
      syncCreateState();
    });
    group.querySelectorAll('.ont-create__check input').forEach((input) => {
      input.addEventListener('change', () => syncFolderCheckbox(group));
    });
    syncFolderCheckbox(group);
  });

  /* Seed the default mode (sr-only hint + field visibility). */
  if (!include) setMode(MODES[0]);
  syncCreateState();

  return pane;
}

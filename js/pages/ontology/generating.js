/* ============================================================
   generating.js — AI generation progress view
   Staged checklist while the "AI" analyses source tables and
   drafts the ontology. Pure DS status pills; timers simulate
   the analysis, then onDone() swaps in the canvas.
   Include-tables runs the same view with evolve-focused copy.
   ============================================================ */

import { icon } from '../../icons.js';
import { status } from '../../components/status.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/"/g, '"');

const STAGE_DURATIONS = [1400, 1300, 1500, 1300, 1100];
const FINAL_PAUSE = 700;

function stages(tableCount) {
  return [
    `Analysing ${tableCount} source tables`,
    'Identifying entities & attributes',
    'Auto-mapping source fields to ontology',
    'Inferring relationships between entities',
    'Composing ontology canvas',
  ];
}

/* Include-tables variant — the ontology already exists, so the AI
   evolves the current models instead of drafting from scratch. */
function includeStages(tableCount) {
  return [
    `Analysing ${tableCount} new source ${tableCount === 1 ? 'table' : 'tables'}`,
    'Fitting tables into existing models',
    'Evolving entities with new fields',
    'Updating relationships',
    'Refreshing ontology canvas',
  ];
}

export function renderGenerating({ tableCount, instruction, include = false } = {}) {
  const stageLabels = include ? includeStages(tableCount) : stages(tableCount);
  const title = include ? 'Updating your ontology' : 'Generating your ontology';
  const fallback = include
    ? 'AI is fitting the new tables into your existing models — current mappings stay compatible.'
    : 'AI is drafting entities, relationships, and field mappings from your source tables.';
  return `
    <section class="ont-generating" aria-labelledby="ontGenTitle">
      <span class="ont-generating__icon" aria-hidden="true">
        ${icon('ZA-DataModelObject24', { size: 40 })}
      </span>
      <h1 class="ont-generating__title" id="ontGenTitle">${title}</h1>
      <p class="ont-generating__subtitle">
        ${instruction
          ? `“${esc(instruction)}”`
          : fallback}
      </p>
      <ul class="ont-generating__stages" role="status" aria-live="polite">
        ${stageLabels.map((label, i) => `
          <li class="ont-generating__stage" data-stage="${i}">
            <span class="ont-generating__pill" data-pill>
              ${status({ status: 'neutral', label: 'Queued', showIcon: false })}
            </span>
            <span class="ont-generating__label">${esc(label)}</span>
          </li>`).join('')}
      </ul>
    </section>`;
}

/** Advance the stage list on timers. Returns a cancel function. */
export function startGenerating(container, { onDone } = {}) {
  const rows = [...(container?.querySelectorAll('.ont-generating__stage') ?? [])];
  const timers = [];

  const setPill = (row, html) => {
    const pill = row?.querySelector('[data-pill]');
    if (pill) pill.innerHTML = html;
  };

  let elapsed = 0;
  rows.forEach((row, i) => {
    timers.push(setTimeout(() => {
      if (i > 0) {
        setPill(rows[i - 1], status({ status: 'success', label: 'Done', showIcon: false }));
        rows[i - 1].classList.remove('is-active');
      }
      setPill(row, status({ status: 'progress', label: 'In progress', showIcon: false }));
      row.classList.add('is-active');
    }, elapsed));
    elapsed += STAGE_DURATIONS[i] ?? 1200;
  });

  timers.push(setTimeout(() => {
    const last = rows[rows.length - 1];
    setPill(last, status({ status: 'success', label: 'Done', showIcon: false }));
    last?.classList.remove('is-active');
  }, elapsed));

  timers.push(setTimeout(() => onDone?.(), elapsed + FINAL_PAUSE));

  return () => timers.forEach(clearTimeout);
}

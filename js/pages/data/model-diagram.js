/* Model Diagram — opened from Edit Design (same topbar tab) */

import { icon } from '../../icons.js';
import { button } from '../../components/button.js';
import { searchField } from '../../components/input.js';
import {
  MODEL_DIAGRAM_EDGES,
  MODEL_DIAGRAM_NODES,
} from './model-diagram-data.js';

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

export const DATA_MODEL_DIAGRAM_PATH = '/data/model-diagram';
export const MODEL_DIAGRAM_RETURN_KEY = 'dl-model-diagram-return';

const CANVAS_W = 960;
const CANVAS_H = 520;

function nodeCenter(node) {
  return { x: node.x + 112, y: node.y + 52 };
}

function edgesSvg(nodes) {
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const paths = MODEL_DIAGRAM_EDGES.map((edge) => {
    const from = byId[edge.from];
    const to = byId[edge.to];
    if (!from || !to) return '';
    const a = nodeCenter(from);
    const b = nodeCenter(to);
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const d = `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
    const label = edge.label
      ? `<text class="md-edge__label" x="${mx}" y="${my - 6}" text-anchor="middle">${esc(edge.label)}</text>`
      : '';
    return `<path class="md-edge" d="${d}" fill="none" />${label}`;
  }).join('');

  return `
    <svg class="md-edges" viewBox="0 0 ${CANVAS_W} ${CANVAS_H}"
         width="${CANVAS_W}" height="${CANVAS_H}" aria-hidden="true">
      ${paths}
    </svg>`;
}

function nodeHtml(node) {
  const cols = node.columns
    .map((col) => `<li class="md-node__col">${esc(col)}</li>`)
    .join('');
  return `
    <article class="md-node${node.focus ? ' md-node--focus' : ''}"
             data-md-node="${esc(node.id)}"
             data-label="${esc(node.label.toLowerCase())}"
             style="left: ${node.x}px; top: ${node.y}px;">
      <header class="md-node__head">
        ${icon('ZR-table24', { size: 16, cls: 'md-node__icon', multicolor: true })}
        <h2 class="md-node__title">${esc(node.label)}</h2>
      </header>
      <ul class="md-node__cols">${cols}</ul>
    </article>`;
}

export function renderModelDiagram() {
  const nodes = MODEL_DIAGRAM_NODES;
  return `
    <div class="md-page">
      <header class="md-header">
        <div>
          <h1 class="md-header__title">Model Diagram</h1>
          <p class="md-header__desc">Relationships between tables in this workspace</p>
        </div>
        <button type="button" class="md-header__close" id="mdCloseBtn"
                aria-label="Close model diagram">
          ${icon('ZR-close', { size: 20 })}
        </button>
      </header>

      <div class="md-toolbar">
        ${searchField({
    name: 'md-search',
    placeholder: 'Search Tables',
    label: 'Search tables in diagram',
    cls: 'md-search',
  })}
        <div class="md-toolbar__zoom" role="group" aria-label="Zoom">
          ${button({
    label: '−',
    primary: false,
    ariaLabel: 'Zoom out',
    cls: 'md-zoom-btn',
    id: 'mdZoomOutBtn',
  })}
          ${button({
    label: '+',
    primary: false,
    ariaLabel: 'Zoom in',
    cls: 'md-zoom-btn',
    id: 'mdZoomInBtn',
  })}
          ${button({
    label: 'Fit to Screen',
    primary: false,
    cls: 'md-fit-btn',
            id: 'mdFitBtn',
  })}
        </div>
      </div>

      <div class="md-canvas-wrap">
        <div class="md-canvas" id="mdCanvas" style="--md-scale: 1">
          ${edgesSvg(nodes)}
          <div class="md-nodes">
            ${nodes.map(nodeHtml).join('')}
          </div>
        </div>
      </div>
    </div>`;
}

export function exitModelDiagram() {
  const ret = sessionStorage.getItem(MODEL_DIAGRAM_RETURN_KEY) || '/data';
  location.hash = `#${ret}`;
}

export function initModelDiagram(root) {
  if (!root) return;

  root.querySelector('#mdCloseBtn')?.addEventListener('click', exitModelDiagram);

  const canvas = root.querySelector('#mdCanvas');
  let scale = 1;
  const setScale = (next) => {
    scale = Math.min(1.4, Math.max(0.6, next));
    if (canvas) canvas.style.setProperty('--md-scale', String(scale));
  };

  root.querySelector('#mdZoomInBtn')?.addEventListener('click', () => setScale(scale + 0.1));
  root.querySelector('#mdZoomOutBtn')?.addEventListener('click', () => setScale(scale - 0.1));
  root.querySelector('#mdFitBtn')?.addEventListener('click', () => setScale(1));

  const search = root.querySelector('.md-search input');
  search?.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    root.querySelectorAll('[data-md-node]').forEach((node) => {
      const label = node.dataset.label || '';
      const match = !q || label.includes(q);
      node.classList.toggle('md-node--dim', Boolean(q && !match));
      node.classList.toggle('md-node--match', Boolean(q && match));
    });
  });
}

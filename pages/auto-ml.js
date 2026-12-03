/* ============================================================
   auto-ml.js — AutoML empty state + New Analysis dialog
   ============================================================ */

import { icon } from '../js/icons.js';
import { typeCardGrid, wireTypeCardGrid } from '../ai-design-components/js/type-card.js';

const TYPES = [
  {
    id: 'scratch',
    title: 'Build From Scratch',
    iconId: 'ZA-buildFromScratch',
    description:
      'Create a new analysis by choosing your data, features and model type with full flexibility.',
  },
  {
    id: 'pmml',
    title: 'PMML Model',
    iconId: 'ZA-pmml',
    description:
      'Upload a PMML file to use a prebuilt model and start making predictions directly.',
  },
];

function typeDialog() {
  return `
    <div class="aml-dialog-backdrop" data-aml-backdrop hidden>
      <div class="za-dialog za-dialog--type-picker za-dialog--hug aml-type-dialog" role="dialog" aria-modal="true"
           aria-labelledby="aml-type-title"
           style="--za-dialog-width: 640px; --za-dialog-height: auto;">
        <header class="za-dialog__header">
          <div class="za-dialog__heading">
            <h2 class="za-dialog__title" id="aml-type-title">New Analysis</h2>
          </div>
          <button type="button" class="za-dialog__close" aria-label="Close" data-aml-dialog-close>
            ${icon('ZR-close', { size: 12 })}
          </button>
        </header>
        <div class="za-dialog__body">
          ${typeCardGrid({
            name: 'aml-type',
            ariaLabel: 'Analysis type',
            items: TYPES.map((t, i) => ({
              id: t.id,
              title: t.title,
              description: t.description,
              iconHtml: icon(t.iconId, { size: 48, cls: 'za-icon--multicolor' }),
              checked: i === 0,
            })),
          })}
        </div>
        <footer class="za-dialog__footer">
          <button type="button" class="za-btn za-btn--secondary" data-aml-dialog-close>
            <span class="za-btn__label">Cancel</span>
          </button>
          <button type="button" class="za-btn za-btn--primary" data-aml-dialog-next>
            <span class="za-btn__label">Next</span>
          </button>
        </footer>
      </div>
    </div>`;
}

export function render() {
  return `
    <div class="aml-page">
      <header class="aml-header">
        <div class="aml-header__text">
          <h1 class="aml-title">AutoML</h1>
          <p class="aml-subtitle">
            Build, train, deploy and manage machine learning models using AutoML
          </p>
        </div>
        <button type="button" class="aml-close" aria-label="Close AutoML" data-aml-close>
          ${icon('ZR-close', { size: 16 })}
        </button>
      </header>

      <div class="aml-empty">
        <div class="aml-empty__art" aria-hidden="true">
          ${icon('emptyMLModel', { size: 160, cls: 'za-icon--multicolor' })}
        </div>
        <p class="aml-empty__desc">
          Build machine learning models with automated assistance, train, test,
          compare, deploy and manage models seamlessly.
        </p>
        <button type="button" class="za-btn za-btn--primary" data-aml-create>
          <span class="za-btn__label">Create New Analysis</span>
        </button>
      </div>

      ${typeDialog()}
    </div>`;
}

export function init() {
  const root = document.querySelector('.aml-page');
  if (!root) return;

  const backdrop = root.querySelector('[data-aml-backdrop]');

  const openDialog = () => {
    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    backdrop.querySelector('input[name="aml-type"]:checked')?.focus();
  };

  const closeDialog = () => {
    backdrop.hidden = true;
    document.body.style.overflow = '';
  };

  root.querySelector('[data-aml-close]')?.addEventListener('click', () => {
    location.hash = '#/explorer';
  });

  root.querySelector('[data-aml-create]')?.addEventListener('click', openDialog);

  backdrop.querySelectorAll('[data-aml-dialog-close]').forEach((btn) => {
    btn.addEventListener('click', closeDialog);
  });

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) closeDialog();
  });

  wireTypeCardGrid(backdrop, 'aml-type');

  backdrop.querySelector('[data-aml-dialog-next]')?.addEventListener('click', () => {
    closeDialog();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && backdrop && !backdrop.hidden) closeDialog();
  });
}

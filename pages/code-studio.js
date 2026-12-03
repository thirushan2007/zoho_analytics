/* ============================================================
   code-studio.js — Empty state, type picker, IDE editor
   ============================================================ */

import { icon } from '../js/icons.js';

const TYPES = [
  {
    id: 'transform',
    title: 'Data Transformation',
    iconId: 'ZA-Data-Transformation',
    fileName: 'DataTransformation.py',
    features: [
      'Transforming',
      'Filtering',
      'Enriching',
      'Reshaping',
      'Geo Processing',
      'Managing Dates',
    ],
  },
  {
    id: 'ml',
    title: 'ML Model',
    iconId: 'ZA-ML-model',
    fileName: 'MLModel.py',
    features: [
      'Classification',
      'Regression',
      'Forecasting',
      'Causal',
      'Time Series',
      'Custom ML',
    ],
  },
];

const SAMPLE_CODE = [
  'from DataTransformationUtil import DataTransformationUtil',
  'from ZohoAnalytics import ZohoAnalyticsAPIClient, InitConfig, Environment',
  'import pandas as pd',
  '',
  '',
  'class DataTransformation:',
  '',
  '    def __init__(self, za_connection, logger, output_path):',
  '        """',
  '        Initializes the DataTransformation class with Zoho Analytics',
  '        connection, logger, and output path.',
  '        """',
  '        self.za = za_connection',
  '        self.logger = logger',
  '        self.output_path = output_path',
  '        self.dt = DataTransformationUtil(za_connection, logger)',
  '',
  '    def process_data(self, data_input_dict):',
  '        """',
  '        This method processes the input data and returns the processed data.',
  '        """',
  "        # Fetch data from the StoreSales table as a DataFrame",
  "        sales_df = self.dt.get_table_as_DataFrame('StoreSales')",
  '',
  "        # Group by Product Category and aggregate Sales",
  "        result_df = sales_df.groupby('Product Category').agg({",
  "            'Sales': ['min', 'max', 'sum', 'mean']",
  '        }).reset_index()',
  '',
  '        # Upload the processed data to a new table',
  '        self.dt.upload_tabledata_from_DataFrame(',
  "            result_df, 'StoreSalesProcessed', import_type='truncateadd'",
  '        )',
  '',
  '        return result_df',
];

const KEYWORDS = new Set([
  'from', 'import', 'class', 'def', 'return', 'as', 'in', 'if', 'else',
  'elif', 'for', 'while', 'with', 'try', 'except', 'finally', 'pass', 'None',
  'True', 'False', 'and', 'or', 'not', 'is', 'lambda', 'yield',
]);

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightLine(line) {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#')) {
    return `<span class="cs-tok cs-tok--comment">${escapeHtml(line)}</span>`;
  }
  if (trimmed.startsWith('"""') || trimmed.startsWith("'''")) {
    return `<span class="cs-tok cs-tok--comment">${escapeHtml(line)}</span>`;
  }

  let out = '';
  let i = 0;
  while (i < line.length) {
    const ch = line[i];

    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      while (j < line.length && line[j] !== quote) {
        if (line[j] === '\\') j += 1;
        j += 1;
      }
      j = Math.min(j + 1, line.length);
      out += `<span class="cs-tok cs-tok--string">${escapeHtml(line.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    if (/[A-Za-z_]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j += 1;
      const word = line.slice(i, j);
      const cls = KEYWORDS.has(word) ? 'cs-tok--kw' : null;
      out += cls
        ? `<span class="cs-tok ${cls}">${escapeHtml(word)}</span>`
        : escapeHtml(word);
      i = j;
      continue;
    }

    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[0-9.]/.test(line[j])) j += 1;
      out += `<span class="cs-tok cs-tok--num">${escapeHtml(line.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    out += escapeHtml(ch);
    i += 1;
  }

  return out;
}

function renderCodeLines(activeLine = 18) {
  return SAMPLE_CODE.map((line, index) => {
    const n = index + 1;
    const active = n === activeLine ? ' is-active' : '';
    return `
      <div class="cs-code__row${active}">
        <span class="cs-code__gutter">${n}</span>
        <pre class="cs-code__line">${highlightLine(line) || '&nbsp;'}</pre>
      </div>`;
  }).join('');
}

function typeCard(type, selected) {
  const features = type.features
    .map((f) => `<li class="cs-type-card__feature">${f}</li>`)
    .join('');

  return `
    <label class="cs-type-card${selected ? ' is-selected' : ''}" data-cs-type="${type.id}">
      <span class="cs-type-card__radio">
        <span class="za-radio">
          <input type="radio" name="cs-type" class="za-radio__input" value="${type.id}"
                 ${selected ? 'checked' : ''} />
          <span class="za-radio__circle"><span class="za-radio__dot"></span></span>
        </span>
      </span>
      <span class="cs-type-card__icon" aria-hidden="true">
        ${icon(type.iconId, { size: 48, cls: 'za-icon--multicolor' })}
      </span>
      <span class="cs-type-card__title">${type.title}</span>
      <ul class="cs-type-card__list">${features}</ul>
    </label>`;
}

function typeDialog() {
  return `
    <div class="cs-dialog-backdrop" data-cs-backdrop hidden>
      <div class="za-dialog cs-type-dialog" role="dialog" aria-modal="true"
           aria-labelledby="cs-type-title"
           style="--za-dialog-width: 640px; --za-dialog-height: auto;">
        <header class="za-dialog__header">
          <div class="za-dialog__heading">
            <h2 class="za-dialog__title" id="cs-type-title">Select Code Studio Type</h2>
          </div>
          <button type="button" class="za-dialog__close" aria-label="Close" data-cs-dialog-close>
            ${icon('ZR-close', { size: 12 })}
          </button>
        </header>
        <div class="za-dialog__body">
          <div class="cs-type-grid" role="radiogroup" aria-label="Code Studio type">
            ${TYPES.map((t, i) => typeCard(t, i === 0)).join('')}
          </div>
        </div>
        <footer class="za-dialog__footer cs-type-dialog__footer">
          <button type="button" class="za-btn za-btn--secondary" data-cs-dialog-close>
            <span class="za-btn__label">Cancel</span>
          </button>
          <button type="button" class="za-btn za-btn--primary" data-cs-dialog-create>
            <span class="za-btn__label">Create</span>
          </button>
        </footer>
      </div>
    </div>`;
}

function libraryTree(fileName) {
  return `
    <aside class="cs-library" aria-label="Library">
      <div class="cs-library__header">
        <span class="cs-library__title">Library</span>
        <div class="cs-library__actions">
          <button type="button" class="cs-icon-btn" aria-label="Search files">
            ${icon('ZA-search', { size: 14 })}
          </button>
          <button type="button" class="cs-icon-btn" aria-label="Add file">
            ${icon('ZR-createNew', { size: 14 })}
          </button>
        </div>
      </div>
      <ul class="cs-library__tree">
        <li>
          <button type="button" class="cs-tree-item is-selected" data-cs-file>
            <span class="cs-tree-item__icon" aria-hidden="true">
              ${icon('ZR-file', { size: 14 })}
            </span>
            <span class="cs-tree-item__label za-truncate">${fileName}</span>
          </button>
        </li>
        <li>
          <button type="button" class="cs-tree-item">
            <span class="cs-tree-item__icon" aria-hidden="true">
              ${icon('ZR-defaultFolder', { size: 14, cls: 'za-icon--multicolor' })}
            </span>
            <span class="cs-tree-item__label za-truncate">lib</span>
          </button>
        </li>
        <li>
          <button type="button" class="cs-tree-item">
            <span class="cs-tree-item__icon" aria-hidden="true">
              ${icon('ZR-defaultFolder', { size: 14, cls: 'za-icon--multicolor' })}
            </span>
            <span class="cs-tree-item__label za-truncate">Resources</span>
          </button>
        </li>
      </ul>
    </aside>`;
}

function editorView(type) {
  const fileName = type?.fileName ?? TYPES[0].fileName;

  return `
    <div class="cs-editor" data-cs-editor hidden>
      <header class="cs-editor__toolbar">
        <div class="cs-editor__title-group">
          <h1 class="cs-editor__title">Untitled-7</h1>
          <button type="button" class="cs-icon-btn" aria-label="Save">
            ${icon('ZA-Save', { size: 16 })}
          </button>
        </div>
        <div class="cs-editor__actions">
          <span class="za-status za-status--neutral">
            <span class="za-status__label">Yet to deploy</span>
          </span>
          <button type="button" class="za-btn za-btn--secondary cs-btn-run">
            ${icon('ZA-Play', { size: 14, cls: 'za-btn__icon' })}
            <span class="za-btn__label">Test Run</span>
          </button>
          <button type="button" class="za-btn za-btn--primary">
            <span class="za-btn__label">Deploy</span>
          </button>
        </div>
      </header>

      <div class="cs-editor__body">
        ${libraryTree(fileName)}

        <div class="cs-workspace">
          <div class="cs-tabs" role="tablist" aria-label="Open files">
            <div class="cs-tab is-active" role="tab" aria-selected="true">
              <span class="cs-tab__label">${fileName}</span>
              <button type="button" class="cs-tab__close" aria-label="Close ${fileName}">
                ${icon('ZR-close', { size: 8 })}
              </button>
            </div>
          </div>

          <div class="cs-code-pane">
            <div class="cs-code" role="textbox" aria-label="${fileName}" aria-readonly="true">
              ${renderCodeLines(18)}
            </div>
            <div class="cs-minimap" aria-hidden="true">
              ${SAMPLE_CODE.map((line) =>
                `<span class="cs-minimap__line">${escapeHtml(line.trim() ? line : ' ')}</span>`
              ).join('')}
            </div>
          </div>

          <div class="cs-bottom">
            <div class="cs-bottom__tabs" role="tablist" aria-label="Console panels">
              <button type="button" class="cs-bottom__tab is-active" role="tab" aria-selected="true">
                Console
              </button>
              <button type="button" class="cs-bottom__tab" role="tab" aria-selected="false">
                Output
              </button>
            </div>
            <div class="cs-bottom__meta">
              <span class="cs-bottom__lang">
                ${icon('logo-python', { size: 14, cls: 'za-icon--multicolor' })}
                <span>Python</span>
              </span>
            </div>
          </div>
        </div>

        <aside class="cs-rail" aria-label="Code Studio tools">
          <button type="button" class="cs-rail__btn" aria-label="Tables">
            ${icon('ZR-table', { size: 16 })}
          </button>
          <button type="button" class="cs-rail__btn" aria-label="Code snippet">
            ${icon('ZR-Code-snippet', { size: 16 })}
          </button>
          <button type="button" class="cs-rail__btn" aria-label="Comments">
            ${icon('ZR-chat', { size: 16 })}
          </button>
        </aside>
      </div>
    </div>`;
}

function emptyView() {
  return `
    <div class="cs-landing" data-cs-landing>
      <header class="cs-header">
        <h1 class="cs-title">Code Studio</h1>
        <button type="button" class="cs-close" aria-label="Close Code Studio" data-cs-close>
          ${icon('ZR-close', { size: 16 })}
        </button>
      </header>

      <div class="cs-empty">
        <div class="cs-empty__art" aria-hidden="true">
          ${icon('emptyCodeStudio', { size: 160, cls: 'za-icon--multicolor' })}
        </div>
        <h2 class="cs-empty__title">Build ML models and data transformations with code</h2>
        <p class="cs-empty__desc">
          Build your custom machine learning model or perform data transformations
          with your custom code using Code Studio
        </p>
        <button type="button" class="za-btn za-btn--primary" data-cs-create>
          <span class="za-btn__label">Create New</span>
        </button>
      </div>
    </div>`;
}

export function render() {
  return `
    <div class="cs-page">
      ${emptyView()}
      ${editorView(TYPES[0])}
      ${typeDialog()}
    </div>`;
}

export function init() {
  const root = document.querySelector('.cs-page');
  if (!root) return;

  const backdrop = root.querySelector('[data-cs-backdrop]');
  const landing = root.querySelector('[data-cs-landing]');
  const editor = root.querySelector('[data-cs-editor]');

  const openDialog = () => {
    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    backdrop.querySelector('input[name="cs-type"]:checked')?.focus();
  };

  const closeDialog = () => {
    backdrop.hidden = true;
    document.body.style.overflow = '';
  };

  const showEditor = (typeId) => {
    const type = TYPES.find((t) => t.id === typeId) ?? TYPES[0];
    const fileName = type.fileName;

    root.querySelectorAll('[data-cs-file] .cs-tree-item__label, .cs-tab__label').forEach((el) => {
      el.textContent = fileName;
    });

    const tabClose = root.querySelector('.cs-tab__close');
    if (tabClose) tabClose.setAttribute('aria-label', `Close ${fileName}`);

    const code = root.querySelector('.cs-code');
    if (code) code.setAttribute('aria-label', fileName);

    landing.hidden = true;
    editor.hidden = false;
    closeDialog();
  };

  root.querySelector('[data-cs-close]')?.addEventListener('click', () => {
    location.hash = '#/explorer';
  });

  root.querySelector('[data-cs-create]')?.addEventListener('click', openDialog);

  backdrop.querySelectorAll('[data-cs-dialog-close]').forEach((btn) => {
    btn.addEventListener('click', closeDialog);
  });

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) closeDialog();
  });

  backdrop.addEventListener('change', (event) => {
    const input = event.target.closest('input[name="cs-type"]');
    if (!input) return;
    backdrop.querySelectorAll('.cs-type-card').forEach((card) => {
      card.classList.toggle('is-selected', card.dataset.csType === input.value);
    });
  });

  backdrop.querySelector('[data-cs-dialog-create]')?.addEventListener('click', () => {
    const selected = backdrop.querySelector('input[name="cs-type"]:checked')?.value;
    showEditor(selected);
  });

  root.querySelectorAll('.cs-bottom__tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      root.querySelectorAll('.cs-bottom__tab').forEach((t) => {
        t.classList.toggle('is-active', t === tab);
        t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
      });
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && backdrop && !backdrop.hidden) closeDialog();
  });
}

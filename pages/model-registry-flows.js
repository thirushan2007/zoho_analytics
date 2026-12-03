/* ============================================================
   model-registry-flows.js — Register · Compare builder · Deploy pane
   Reference: docs/model-registry.md · docs/design-system.md
   ============================================================ */

import { searchField, selectField, textField } from '../js/components/input.js';
import { rightPane, createRightPane, setRightPaneOpen } from '../js/components/right-pane.js';
import { createAlertDialog } from '../js/components/alert.js';
import { createDialog } from '../js/components/dialog.js';
import { radio } from '../js/components/radio.js';
import { checkbox } from '../js/components/checkbox.js';
import { toggle } from '../js/components/toggle.js';
import { link } from '../js/components/link.js';
import { button, buttonSplit } from '../js/components/button.js';
import { uploadDropzone, initUploadDropzone } from '../ai-design-components/js/upload-dropzone.js';
import { note } from '../js/components/note.js';
import { status } from '../js/components/status.js';
import { tag } from '../js/components/tag.js';
import { tableTh, tableCellText } from '../js/components/table.js';
import { wizard, initWizard } from '../js/components/wizard.js';
import { typeCardGrid, wireTypeCardGrid } from '../ai-design-components/js/type-card.js';
import { createDropdownMenu, createPopupMenu } from '../js/components/popup-menu.js';
import { focusFirst, restoreFocus } from '../js/components/a11y.js';
import { showNotification } from '../js/components/notification.js';
import { icon } from '../js/icons.js';
import { progressBar } from '../ai-design-components/js/progress.js';

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/** Close when clicking the scrim (not the pane) — match createRightPane. */
function wirePaneHostDismiss(host, close) {
  host?.addEventListener('click', (e) => {
    if (e.target === host) close();
  });
}

const COMPARE_FEATURE_IMPORTANCE = [
  { name: 'Customer Age', pct: 85 },
  { name: 'Monthly Charges', pct: 72 },
  { name: 'Total Charges', pct: 68 },
  { name: 'Contract Length', pct: 54 },
  { name: 'Tenure', pct: 43 },
  { name: 'Payment Method', pct: 38 },
  { name: 'Internet Service', pct: 31 },
  { name: 'Phone Service', pct: 28 },
  { name: 'Online Security', pct: 22 },
  { name: 'Tech Support', pct: 18 },
];

const COMPARE_PDP_POINTS = [
  [18, 0.72], [25, 0.48], [30, 0.28], [35, 0.32], [40, 0.38],
  [45, 0.48], [50, 0.58], [55, 0.68], [60, 0.78], [65, 0.88], [70, 0.95],
];

const COMPARE_CONFUSION = {
  tn: 850,
  fp: 50,
  fn: 75,
  tp: 325,
  precision: '86.7%',
  recall: '81.3%',
};
const REGISTER_SOURCES = [
  { id: 'automl', title: 'AutoML', text: 'Pick a trained model from an AutoML analysis', iconId: 'ZA-AutoML_nav' },
  { id: 'code-studio', title: 'Code Studio', text: 'Register a model from your ML scripts', iconId: 'ZA-codestudioDefault' },
  { id: 'jupyter', title: 'JupyterNotebook', text: 'Register an exported model from Jupyter', iconId: 'ZA-jupyterNotebooks24' },
  { id: 'pmml', title: 'PMML Upload', text: 'Upload and register a PMML file', iconId: 'ZA-pmml' },
];

const REGISTER_WIZARD_STEP2 = 'Select Model';
const REGISTER_WIZARD_STEP3 = 'Registration Details';

function registerWizardHtml(activeStep) {
  return wizard({
    labels: [
      'Select Model Source',
      REGISTER_WIZARD_STEP2,
      REGISTER_WIZARD_STEP3,
    ],
    active: activeStep,
    clickable: true,
    cls: 'mr-register-wizard',
  });
}

function registerStep2SourceTitle(sourceId) {
  const title = REGISTER_SOURCES.find((s) => s.id === sourceId)?.title || 'Model';
  return `${title} Model`;
}

function registerPaneDescription() {
  return 'Choose where your model is coming from to begin the registration process.';
}

function registerSourceIconHtml(sourceId, iconId) {
  if (sourceId === 'jupyter') {
    return `<span class="mr-register-source-icon mr-register-source-icon--jupyter" aria-hidden="true">
      <img class="mr-register-source-icon__img" src="images/icons/mr-jupyter-notebook.svg" alt="" width="47" height="55" />
    </span>`;
  }
  return `<span class="mr-register-source-icon">${icon(iconId, { size: 48, cls: 'za-icon--multicolor' })}</span>`;
}

function registerStep1Body(selectedSource = 'automl') {
  return `
    <div class="mr-register-step1">
      ${typeCardGrid({
        name: 'mr-register-source',
        ariaLabel: 'Model source',
        dense: true,
        cls: 'mr-register-source-grid',
        items: REGISTER_SOURCES.map((s) => ({
          id: s.id,
          title: s.title,
          description: s.text,
          iconHtml: registerSourceIconHtml(s.id, s.iconId),
          checked: s.id === selectedSource,
        })),
      })}
    </div>`;
}
const REGISTER_ANALYSES = {
  automl: [
    {
      id: 'aml-sales-forecast',
      label: 'sales Forecast-Product Line A - 31.08.2026',
      models: [
        { id: 'aml-arima', name: 'ARIMA Model', algorithm: 'ARIMA', score: '0.91', trainedOn: '12 Nov 2025' },
        { id: 'aml-linear-reg', name: 'Linear Regression', algorithm: 'Linear Regression', score: '0.85', trainedOn: '12 Nov 2025' },
      ],
    },
    {
      id: 'aml-churn-analysis',
      label: 'Customer Churn Analysis - 8 Nov 2024',
      models: [
        { id: 'aml-churn-xgb', name: 'Customer Churn Predictor v3', algorithm: 'XGBoost', score: '0.94', trainedOn: '8 Nov 2024' },
        { id: 'aml-churn-rf', name: 'Churn Risk Assessment v2', algorithm: 'Random Forest', score: '0.92', trainedOn: '8 Nov 2024' },
      ],
    },
    {
      id: 'aml-reco-study',
      label: 'Product Recommendation Study - 5 Nov 2024',
      models: [
        { id: 'aml-reco-engine', name: 'Product Recommendation v3', algorithm: 'Gradient Boosting', score: '0.91', trainedOn: '5 Nov 2024' },
      ],
    },
  ],
};

const REGISTER_JUPYTER_NOTEBOOKS = [
  {
    id: 'jnb-cnn',
    label: 'Image Classification CNN.ipynb',
    lastModified: '09 Nov 2024 15:20',
    hasModel: true,
  },
  {
    id: 'jnb-churn',
    label: 'Churn Baseline Notebook.ipynb',
    lastModified: '26 Nov 2024 11:05',
    hasModel: true,
  },
  {
    id: 'jnb-sales-eda',
    label: 'Sales EDA Notebook.ipynb',
    lastModified: '20 Nov 2024 09:30',
    hasModel: false,
  },
];

const REGISTER_CODE_STUDIO_SCRIPTS = [
  {
    id: 'cs-price-opt',
    label: 'Price Optimization Algorithm',
    description: 'ML model for optimizing product pricing based on market conditions',
    lastRun: '05 Nov 2024 14:22',
  },
  {
    id: 'cs-churn-pipeline',
    label: 'Customer Churn ML Pipeline',
    description: 'End-to-end pipeline for predicting customer churn from behavioral signals',
    lastRun: '28 Nov 2024 09:15',
  },
  {
    id: 'cs-sales-forecast',
    label: 'Sales Forecast Script',
    description: 'Regression script for quarterly sales forecasting across product lines',
    lastRun: '24 Nov 2024 16:40',
  },
];

function getRegisterAnalyses(sourceId) {
  return REGISTER_ANALYSES[sourceId] || [];
}

function getRegisterCodeStudioScripts() {
  return REGISTER_CODE_STUDIO_SCRIPTS;
}

function getRegisterCodeStudioScript(scriptId) {
  return REGISTER_CODE_STUDIO_SCRIPTS.find((s) => s.id === scriptId) || null;
}

function getRegisterJupyterNotebooks() {
  return REGISTER_JUPYTER_NOTEBOOKS;
}

function getRegisterJupyterNotebook(notebookId) {
  return REGISTER_JUPYTER_NOTEBOOKS.find((n) => n.id === notebookId) || null;
}

function registerNotebookStatusLabel(notebook) {
  return notebook?.hasModel ? 'Has Model' : 'No Model';
}

function registerNotebookFieldStatus(notebook) {
  if (!notebook) return '';
  return status({
    status: notebook.hasModel ? 'neutral' : 'failed',
    label: registerNotebookStatusLabel(notebook),
    showIcon: false,
  });
}

function getRegisterAnalysis(sourceId, analysisId) {
  return getRegisterAnalyses(sourceId).find((a) => a.id === analysisId) || null;
}

function getRegisterTrainedModel(sourceId, analysisId, modelId) {
  return getRegisterAnalysis(sourceId, analysisId)?.models?.find((m) => m.id === modelId) || null;
}

function defaultRegisterStep2Selection(sourceId) {
  if (sourceId === 'code-studio') {
    const script = getRegisterCodeStudioScripts()[0];
    return { analysisId: '', modelId: script?.id || '' };
  }
  if (sourceId === 'jupyter') {
    const notebook = getRegisterJupyterNotebooks().find((n) => n.hasModel)
      || getRegisterJupyterNotebooks()[0];
    return { analysisId: '', modelId: notebook?.id || '' };
  }
  const analysis = getRegisterAnalyses(sourceId)[0];
  if (!analysis) return { analysisId: '', modelId: '' };
  return { analysisId: analysis.id, modelId: '' };
}

const REGISTER_REGISTRY_MODELS = [
  'sales Forecast-Product Line A - 31.08.2026',
  'Customer Churn Predictor v3',
  'Churn Risk Assessment v2',
  'Product Recommendation v3',
];

const REGISTER_TAG_OPTIONS = [
  { id: 'accounts', label: 'Accounts', swatch: '#4CAF50' },
  { id: 'accessible', label: 'Accessible', swatch: '#F9A825' },
  { id: 'ad-spend', label: 'Ad Spend', swatch: '#26A69A' },
  { id: 'billable', label: 'Billable', swatch: '#D7CCC8' },
  { id: 'catelog', label: 'Catelog', swatch: '#FF8A80' },
  { id: 'sales', label: 'Sales', swatch: '#FF5722' },
  { id: 'it', label: 'IT', swatch: '#795548' },
  { id: 'marketing', label: 'Marketing', swatch: '#827717' },
  { id: 'catalog', label: 'Catalog', swatch: '#78909C' },
  { id: 'preview', label: 'Preview', swatch: '#880E4F' },
];

function positionRegisterMenu(menuEl, anchorEl, boundaryEl, { matchWidth = true } = {}) {
  if (!menuEl || !anchorEl || !boundaryEl) return;

  const anchorRect = anchorEl.getBoundingClientRect();
  const boundaryRect = boundaryEl.getBoundingClientRect();
  const gap = 4;

  if (matchWidth) {
    menuEl.style.width = `${anchorRect.width}px`;
  }

  menuEl.style.maxHeight = '';
  const list = menuEl.querySelector('.popup-menu__list');
  if (list) {
    list.style.maxHeight = '';
    list.style.overflowY = '';
  }

  let left = anchorRect.left;
  let top = anchorRect.bottom + gap;
  const menuWidth = menuEl.offsetWidth || anchorRect.width;

  left = Math.max(boundaryRect.left, Math.min(left, boundaryRect.right - menuWidth));

  let menuHeight = menuEl.offsetHeight || 300;
  const spaceBelow = boundaryRect.bottom - top;
  const spaceAbove = anchorRect.top - boundaryRect.top - gap;

  if (menuHeight > spaceBelow && spaceAbove > spaceBelow) {
    top = anchorRect.top - menuHeight - gap;
  }

  const opensBelow = top >= anchorRect.bottom - 1;
  const available = opensBelow
    ? boundaryRect.bottom - top - 8
    : top - boundaryRect.top;

  if (menuHeight > available && available > 0) {
    menuEl.style.maxHeight = `${available}px`;
    if (list) {
      const chromeHeight = menuEl.offsetHeight - list.offsetHeight;
      list.style.maxHeight = `${Math.max(80, available - chromeHeight)}px`;
      list.style.overflowY = 'auto';
    }
    menuHeight = menuEl.offsetHeight;
    if (opensBelow && top + menuHeight > boundaryRect.bottom && spaceAbove > spaceBelow) {
      top = Math.max(boundaryRect.top, anchorRect.top - menuHeight - gap);
    }
  }

  top = Math.max(boundaryRect.top, Math.min(top, boundaryRect.bottom - menuHeight));

  menuEl.style.left = `${left}px`;
  menuEl.style.top = `${top}px`;
}

function markRegisterMenu(menu, boundaryEl, { matchWidth = true } = {}) {
  menu?.el?.classList.add('mr-register-menu');
  if (!menu || !boundaryEl) return menu;

  const origOpen = menu.open.bind(menu);
  const origToggle = menu.toggle.bind(menu);

  const reposition = (anchorEl) => {
    if (!anchorEl || !menu.el.classList.contains('is-open')) return;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        positionRegisterMenu(menu.el, anchorEl, boundaryEl, { matchWidth });
      });
    });
  };

  menu.open = (anchorEl) => {
    origOpen(anchorEl);
    reposition(anchorEl);
  };

  menu.toggle = (anchorEl) => {
    const wasOpen = menu.el.classList.contains('is-open');
    origToggle(anchorEl);
    if (!wasOpen) reposition(anchorEl);
  };

  return menu;
}

function registerTagMenuSwatch(swatch) {
  return `<span class="mr-register-tag-menu-swatch" style="--za-tag-swatch: ${esc(swatch)}" aria-hidden="true"><span class="za-tag__swatch"></span></span>`;
}

function registerFieldHelpBtn(tooltip, ariaLabel) {
  return `<button type="button" class="mr-register-field-help"
          data-tooltip="${esc(tooltip)}"
          aria-label="${esc(ariaLabel)}">
    ${icon('ZA-help', { size: 16 })}
  </button>`;
}

function registerRadioWithHelp({
  name,
  label,
  value,
  checked = false,
  tooltip = '',
  helpLabel = '',
} = {}) {
  return `<span class="mr-register-radio-help">
    ${radio({ name, label, value, checked })}
    ${registerFieldHelpBtn(tooltip, helpLabel || `About ${label}`)}
  </span>`;
}

function registerTextareaField({ id, name, value = '', label = '', placeholder = '', rows = 4 } = {}) {
  const idAttr = id ? ` id="${esc(id)}"` : '';
  const nameAttr = name ? ` name="${esc(name)}"` : '';
  const labelAttr = label ? ` aria-label="${esc(label)}"` : '';
  const phAttr = placeholder ? ` placeholder="${esc(placeholder)}"` : '';
  return `
    <div class="za-input-field za-input-field--large mr-register-textarea">
      <div class="za-input-field__control">
        <textarea class="ZATextInput"${idAttr}${nameAttr}${labelAttr}${phAttr} rows="${rows}">${esc(value)}</textarea>
      </div>
    </div>`;
}

const COMPARE_SLOT_DETAILS = {
  'Churn Models Performance Analysis': [
    { slot: 'A', title: 'Customer Churn Predictor', version: 'V2', selectLabel: 'Customer Churn Predictor', accuracy: '94.2', type: 'Classification', source: 'AutoML Training Run #47', lastTrained: '2 days ago', status: 'deployed', precision: '94.2%', recall: '89.2%', f1: '90.8%' },
    { slot: 'B', title: 'Churn Risk Assessment', version: 'V2', selectLabel: 'Churn Risk Assessment', accuracy: '91.8', type: 'Classification', source: 'ML_Pipeline_v3', lastTrained: '1 week ago', status: 'deployed', precision: '89.1%', recall: '86.7%', f1: '87.9%' },
    { slot: 'C', title: 'Customer Retention Model', version: 'V2', selectLabel: 'Customer Retention Model', accuracy: '92.7', type: 'Classification', source: 'Deep_Learning_Studio', lastTrained: '3 days ago', status: 'deployed', precision: '90.8%', recall: '88.4%', f1: '89.6%' },
  ],
  'Sales Forecast Comparison': [
    { slot: 'A', title: 'Sales Forecast Engine', version: 'V2', selectLabel: 'Sales Forecast Engine', accuracy: '88.4', type: 'Regression', source: 'Code Studio Pipeline', lastTrained: '4 days ago', status: 'deployed', precision: '86.2%', recall: '84.1%', f1: '85.1%' },
    { slot: 'B', title: 'Q4 Sales Predictor', version: 'V2', selectLabel: 'Q4 Sales Predictor', accuracy: '85.9', type: 'Regression', source: 'AutoML Run #12', lastTrained: '1 week ago', status: 'deployed', precision: '83.4%', recall: '82.0%', f1: '82.7%' },
  ],
  'Recommendation Algorithm Analysis': [
    { slot: 'A', title: 'Product Recommendation', version: 'V3', selectLabel: 'Product Recommendation', accuracy: '91.2', type: 'Recommendation', source: 'JNB Export', lastTrained: '30 min ago', status: 'deployed', precision: '88.5%', recall: '87.1%', f1: '87.8%' },
    { slot: 'B', title: 'Content-Based Recommender', version: 'V2', selectLabel: 'Content-Based Recommender', accuracy: '87.6', type: 'Recommendation', source: 'Code Studio', lastTrained: '2 days ago', status: 'deployed', precision: '85.2%', recall: '84.0%', f1: '84.6%' },
    { slot: 'C', title: 'Hybrid Recommendation Engine', version: 'V2', selectLabel: 'Hybrid Recommendation Engine', accuracy: '89.8', type: 'Recommendation', source: 'AutoML Run #31', lastTrained: '5 days ago', status: 'deployed', precision: '87.0%', recall: '86.3%', f1: '86.6%' },
  ],
};

const COMPARE_MODEL_OPTIONS = [
  { id: 'churn-v2', title: 'Customer Churn Predictor', version: 'V2', accuracy: '94.2', type: 'Classification', source: 'AutoML Training Run #47', lastTrained: '2 days ago', status: 'deployed', precision: '94.2%', recall: '89.2%', f1: '90.8%' },
  { id: 'risk-v2', title: 'Churn Risk Assessment', version: 'V2', accuracy: '91.8', type: 'Classification', source: 'ML_Pipeline_v3', lastTrained: '1 week ago', status: 'deployed', precision: '89.1%', recall: '86.7%', f1: '87.9%' },
  { id: 'retain-v2', title: 'Customer Retention Model', version: 'V2', accuracy: '92.7', type: 'Classification', source: 'Deep_Learning_Studio', lastTrained: '3 days ago', status: 'deployed', precision: '90.8%', recall: '88.4%', f1: '89.6%' },
  { id: 'sales-v2', title: 'Sales Forecast Engine', version: 'V2', accuracy: '88.4', type: 'Regression', source: 'Code Studio Pipeline', lastTrained: '4 days ago', status: 'deployed', precision: '86.2%', recall: '84.1%', f1: '85.1%' },
  { id: 'reco-v3', title: 'Product Recommendation', version: 'V3', accuracy: '91.2', type: 'Recommendation', source: 'JNB Export', lastTrained: '30 min ago', status: 'deployed', precision: '88.5%', recall: '87.1%', f1: '87.8%' },
];

const PANE_BACK = `
  <svg class="za-btn__icon" viewBox="0 0 6 11" fill="none" aria-hidden="true">
    <path d="M5.08579 0.5L0.792894 4.79289C0.402369 5.18342 0.402369 5.81658 0.792893 6.20711L5.08579 10.5" stroke="currentColor" stroke-linecap="round"/>
  </svg>`;

export function slugifyComparisonName(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getCompareSlotsForName(name) {
  return COMPARE_SLOT_DETAILS[name] || [];
}

const SERVER_SIZES = ['4 GB', '6 GB', '8 GB', '12 GB', '16 GB', '24 GB', '32 GB'];
const DEPLOY_FREE_CREDITS = 428;

function deployFieldHint(text) {
  return `<p class="mr-deploy-hint">${esc(text)}</p>`;
}

function deployCreditsHint(count = DEPLOY_FREE_CREDITS) {
  return `<p class="mr-deploy-hint">Free Credits: <span class="mr-deploy-hint__credits">${esc(String(count))}</span></p>`;
}

function deployServerOptionsRow({
  name = 'mr-deploy-size',
  defaultSize = '8 GB',
  credits = DEPLOY_FREE_CREDITS,
  linkLabel = 'Buy credits',
} = {}) {
  return `
    <div class="mr-deploy-form__row">
      <span class="za-input-label">Server Options</span>
      <div class="mr-deploy-server-row">
        <div class="mr-deploy-server-row__select" data-mr-deploy-server-size>
          ${selectField({ value: defaultSize, label: 'Server options', name })}
        </div>
        ${link({ label: linkLabel, href: '#' })}
      </div>
      ${deployCreditsHint(credits)}
    </div>`;
}

function wireServerSizeDropdown(pane) {
  const wrap = pane?.querySelector('[data-mr-deploy-server-size] .za-input-field');
  const input = wrap?.querySelector('input');
  if (!wrap || !input) return;

  const menu = createDropdownMenu(
    SERVER_SIZES.map((size) => ({
      label: size,
      onClick: () => { input.value = size; },
    })),
  );
  menu.el.classList.add('mr-deploy-menu');

  const open = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (wrap.classList.contains('za-input-field--disabled') || input.disabled) return;
    menu.toggle(wrap);
  };

  wrap.addEventListener('click', open);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') open(event);
  });
}

function deployEnvironmentFieldset({ name }) {
  return `
    <fieldset class="mr-deploy-form__row mr-deploy-form__fieldset">
      <legend class="za-input-label">Environment <span aria-hidden="true">*</span></legend>
      <div class="mr-deploy-form__radios" role="radiogroup" aria-label="Environment">
        ${radio({ name, label: 'Production', value: 'production', checked: true })}
        ${radio({ name, label: 'Staging', value: 'staging' })}
        ${radio({ name, label: 'Development', value: 'development' })}
      </div>
    </fieldset>`;
}

/* ── Compare page (full route + topbar tab) ───────────────── */

function modelStatusHtml(modelStatus) {
  const deployed = modelStatus === 'deployed' || modelStatus === 'Deployed';
  return status({
    status: deployed ? 'success' : 'progress',
    label: deployed ? 'Deployed' : 'Ready',
    showIcon: false,
  });
}

function metricCardsHtml(model) {
  const items = [
    { value: `${model.accuracy}%`, label: 'Accuracy' },
    { value: model.precision, label: 'Precision' },
    { value: model.recall, label: 'Recall' },
    { value: model.f1, label: 'F1-Score' },
  ];
  return `
    <div class="mr-compare-metrics">
      ${items.map((item) => `
        <div class="mr-compare-metric">
          <span class="mr-compare-metric__value">${esc(item.value)}</span>
          <span class="mr-compare-metric__label">${esc(item.label)}</span>
        </div>`).join('')}
    </div>`;
}

function overviewListHtml(model) {
  const rows = [
    ['Accuracy', `${model.accuracy}%`, true],
    ['Source', model.source, false],
    ['Version', model.version || 'V1', false],
    ['Status', null, false],
    ['Model Type', model.type, false],
    ['Last Trained', model.lastTrained, false],
  ];
  return `
    <dl class="mr-compare-overview">
      ${rows.map(([label, value, bold]) => `
        <div class="mr-compare-overview__row">
          <dt class="mr-compare-overview__label">${esc(label)}</dt>
          <span class="mr-compare-overview__colon" aria-hidden="true">:</span>
          <dd class="mr-compare-overview__value${bold ? ' is-emphasis' : ''}">
            ${label === 'Status' ? modelStatusHtml(model.status) : esc(value)}
          </dd>
        </div>`).join('')}
    </dl>`;
}

/** Section title + help tooltip (replaces visible section subtitle). */
function compareSectionTitle(label, help) {
  return `
    <div class="mr-compare-column__section-head">
      <h3 class="mr-compare-column__section-title">${esc(label)}</h3>
      <button type="button" class="mr-compare-column__section-help"
              data-tooltip="${esc(help)}"
              data-tooltip-side="bottom"
              aria-label="About ${esc(label)}">
        <img src="images/za-ds/table-help.svg" alt="" width="14" height="14" />
      </button>
    </div>`;
}

/** Horizontal feature-importance bars (Top N). */
function featureImportanceHtml(slot = 'A') {
  const rows = COMPARE_FEATURE_IMPORTANCE.map((f) => `
    <div class="mr-compare-fi__row" role="listitem">
      <span class="mr-compare-fi__name">${esc(f.name)}</span>
      ${progressBar({
        value: f.pct,
        max: 100,
        label: `${f.name} importance`,
        showValue: false,
        variant: 'brand',
        cls: 'mr-compare-fi__bar',
      })}
      <span class="mr-compare-fi__pct">${esc(String(f.pct))}%</span>
    </div>`).join('');
  return `
    <section class="mr-compare-analysis" data-mr-compare-fi aria-label="Feature Importance">
      <header class="mr-compare-analysis__head">
        <div class="mr-compare-analysis__titles">
          ${compareSectionTitle('Feature Importance', 'Features ranked by their impact on model predictions')}
        </div>
        <div class="mr-compare-analysis__top" data-mr-compare-fi-top data-mr-compare-slot="${esc(slot)}">
          ${selectField({
            value: 'Top 10',
            label: `Feature importance count ${slot}`,
            name: `mr-compare-fi-top-${slot}`,
          })}
        </div>
      </header>
      <div class="mr-compare-fi" role="list">${rows}</div>
    </section>`;
}

function comparePdpSvg() {
  const w = 320;
  const h = 152;
  /* Labels are HTML outside; overflow:visible keeps edge dots/stroke visible. */
  const pad = { t: 0, r: 0, b: 0, l: 0 };
  const xs = COMPARE_PDP_POINTS.map((p) => p[0]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const innerW = w - pad.l - pad.r;
  const innerH = h - pad.t - pad.b;
  const toX = (x) => pad.l + ((x - minX) / (maxX - minX || 1)) * innerW;
  const toY = (y) => pad.t + (1 - y) * innerH;
  const path = COMPARE_PDP_POINTS.map((p, i) =>
    `${i === 0 ? 'M' : 'L'}${toX(p[0]).toFixed(1)} ${toY(p[1]).toFixed(1)}`).join(' ');
  const dots = COMPARE_PDP_POINTS.map((p) => {
    const x = toX(p[0]).toFixed(1);
    const y = toY(p[1]).toFixed(1);
    return `<line class="mr-compare-pdp__dot" x1="${x}" y1="${y}" x2="${x}" y2="${y}" />`;
  }).join('');
  const grid = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const y = toY(t);
    return `<line class="mr-compare-pdp__grid" x1="${pad.l}" y1="${y}" x2="${w - pad.r}" y2="${y}" />`;
  }).join('');
  return `
    <svg class="mr-compare-pdp__svg" viewBox="0 0 ${w} ${h}" role="img"
         aria-label="Partial dependence of customer age on churn">
      ${grid}
      <path class="mr-compare-pdp__line" d="${path}" fill="none" />
      ${dots}
    </svg>`;
}

function partialDependenceHtml() {
  const xs = COMPARE_PDP_POINTS.map((p) => p[0]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const yTicks = [100, 75, 50, 25, 0]
    .map((v) => `<span class="mr-compare-pdp__tick">${v}%</span>`)
    .join('');
  const xTicks = [18, 30, 40, 50, 60, 70].map((age) => {
    const pct = ((age - minX) / (maxX - minX || 1)) * 100;
    return `<span class="mr-compare-pdp__tick mr-compare-pdp__tick--x" style="left:${pct.toFixed(2)}%">${age}</span>`;
  }).join('');
  return `
    <section class="mr-compare-analysis" aria-label="Partial Dependence Plot">
      <header class="mr-compare-analysis__head">
        <div class="mr-compare-analysis__titles">
          ${compareSectionTitle('Partial Dependence Plot', 'Shows how customer age independently affects churn prediction')}
        </div>
      </header>
      <div class="mr-compare-pdp__chart">
        <div class="mr-compare-pdp__y" aria-hidden="true">${yTicks}</div>
        <div class="mr-compare-pdp__plot">${comparePdpSvg()}</div>
        <div class="mr-compare-pdp__x" aria-hidden="true">${xTicks}</div>
      </div>
      <p class="mr-compare-analysis__note">Higher customer age correlates with increased churn probability, with a sharp increase after age 45.</p>
    </section>`;
}

function confusionMatrixHtml() {
  const c = COMPARE_CONFUSION;
  return `
    <section class="mr-compare-analysis" aria-label="Confusion Matrix">
      <header class="mr-compare-analysis__head">
        ${compareSectionTitle('Confusion Matrix', 'Model performance breakdown by actual vs predicted classes')}
      </header>
      <div class="mr-compare-cm" role="table" aria-label="Confusion matrix">
        <div class="mr-compare-cm__corner" aria-hidden="true"></div>
        <div class="mr-compare-cm__colhead" role="columnheader">Predicted No Churn</div>
        <div class="mr-compare-cm__colhead" role="columnheader">Predicted Churn</div>
        <div class="mr-compare-cm__rowhead" role="rowheader">Actual No Churn</div>
        <div class="mr-compare-cm__cell is-good" role="cell">
          <span class="mr-compare-cm__value">${esc(String(c.tn))}</span>
          <span class="mr-compare-cm__label">True Negative</span>
        </div>
        <div class="mr-compare-cm__cell is-bad" role="cell">
          <span class="mr-compare-cm__value">${esc(String(c.fp))}</span>
          <span class="mr-compare-cm__label">False Positive</span>
        </div>
        <div class="mr-compare-cm__rowhead" role="rowheader">Actual Churn</div>
        <div class="mr-compare-cm__cell is-bad" role="cell">
          <span class="mr-compare-cm__value">${esc(String(c.fn))}</span>
          <span class="mr-compare-cm__label">False Negative</span>
        </div>
        <div class="mr-compare-cm__cell is-good" role="cell">
          <span class="mr-compare-cm__value">${esc(String(c.tp))}</span>
          <span class="mr-compare-cm__label">True Positive</span>
        </div>
      </div>
      <div class="mr-compare-cm__footer">
        <span>Precision: <strong>${esc(c.precision)}</strong></span>
        <span>Recall: <strong>${esc(c.recall)}</strong></span>
      </div>
    </section>`;
}

function compareAnalysisStackHtml(slot) {
  return `
    <div class="mr-compare-analysis-stack">
      ${featureImportanceHtml(slot)}
      <hr class="mr-compare-column__rule" />
      ${partialDependenceHtml()}
      <hr class="mr-compare-column__rule" />
      ${confusionMatrixHtml()}
    </div>`;
}

function compareSelectHtml(slot, model, { empty = false } = {}) {
  const value = empty || !model
    ? 'Select a Model to compare'
    : (model.selectLabel || model.title);
  return `
    <div class="mr-compare-select" data-mr-compare-select data-mr-compare-slot="${esc(slot)}">
      <span class="mr-compare-select__caption">Select a Model to compare</span>
      <div class="mr-compare-select__field">
        ${selectField({
          value,
          label: `Selected model ${slot}`,
          name: `mr-compare-model-${slot}`,
        })}
      </div>
    </div>`;
}

function compareColumnChrome(slot, inner) {
  return `
    <section class="mr-compare-column" data-mr-compare-column="${esc(slot)}"
             aria-label="Model ${esc(slot)}">
      <header class="mr-compare-column__chrome">
        <h2 class="mr-compare-column__slot">Model ${esc(slot)}</h2>
        <button type="button" class="mr-compare-column__reset" data-mr-compare-reset
                aria-label="Reset Model ${esc(slot)}" data-tooltip="Reset">
          ${icon('ZR-refresh', { size: 14 })}
        </button>
        <button type="button" class="mr-compare-column__close" data-mr-compare-close
                aria-label="Remove Model ${esc(slot)}">
          ${icon('ZR-close', { size: 12 })}
        </button>
      </header>
      <div class="mr-compare-column__inner">
        ${inner}
      </div>
    </section>`;
}

function compareModelColumn(slot, model, { empty = false } = {}) {
  if (empty || !model) {
    return compareColumnChrome(slot, `
      ${compareSelectHtml(slot, null, { empty: true })}
      <div class="mr-compare-column__empty">
        <p class="mr-compare-column__empty-text">
          Choose a model from the dropdown above to view its performance metrics and analysis
        </p>
      </div>`);
  }

  return compareColumnChrome(slot, `
    ${compareSelectHtml(slot, model)}
    <div class="mr-compare-column__body">
      <h3 class="mr-compare-column__section-title">Overview</h3>
      ${overviewListHtml(model)}
      <hr class="mr-compare-column__rule" />
      <h3 class="mr-compare-column__section-title">Performance Metrics</h3>
      ${metricCardsHtml(model)}
      <hr class="mr-compare-column__rule" />
      ${compareAnalysisStackHtml(slot)}
    </div>`);
}

/**
 * @param {object} [comparison]
 * @param {boolean} [comparison.isNew]
 * @param {string} [comparison.name]
 * @param {Array} [comparison.slots]
 * @param {number} [comparison.visibleSlots] — for new compare (2 or 3)
 */
export function comparePageHtml(comparison = { isNew: true }) {
  const isNew = Boolean(comparison?.isNew);
  const title = isNew ? 'New Comparison' : (comparison?.name || 'Compare Models');
  const slotsData = isNew
    ? null
    : (comparison.slots || getCompareSlotsForName(comparison.name) || []);
  const visible = isNew
    ? Math.min(3, Math.max(2, comparison.visibleSlots || 2))
    : Math.min(3, Math.max(2, slotsData?.length || 0));

  let columns = '';
  if (isNew) {
    const letters = ['A', 'B', 'C'].slice(0, visible);
    columns = letters.map((slot) => compareModelColumn(slot, null, { empty: true })).join('');
  } else {
    columns = slotsData.map((m) => compareModelColumn(m.slot, m)).join('');
    /* A comparison always shows at least 2 columns */
    for (let i = slotsData.length; i < visible; i += 1) {
      columns += compareModelColumn(['A', 'B', 'C'][i], null, { empty: true });
    }
  }

  const canAct = !isNew;
  const showAdd = visible > 0 && visible < 3;
  const addColBtn = button({
    label: '',
    primary: false,
    disabled: !showAdd,
    icon: icon('ZR-createNew', { size: 16, cls: 'za-btn__icon' }),
    ariaLabel: 'Add Model',
    cls: 'mr-compare-add-col',
  }).replace(
    '<button ',
    showAdd ? '<button data-mr-compare-add ' : '<button data-mr-compare-add hidden ',
  );
  return `
    <div class="mr-page mr-page--compare" data-mr-compare-page data-mr-compare-new="${isNew ? 'true' : 'false'}">
      <header class="mr-compare-page__header">
        <div class="mr-compare-page__header-start">
          <button type="button" class="mr-compare-page__back" data-mr-compare-back aria-label="Back to comparisons">
            ${PANE_BACK}
          </button>
          <div class="mr-compare-page__titles">
            <h1 class="mr-compare-page__title">${esc(title)}</h1>
            <p class="mr-compare-page__subtitle">Compare model performance side by side</p>
          </div>
        </div>
        <div class="mr-compare-page__actions">
          ${button({
            label: 'Zia Insights',
            primary: false,
            icon: icon('ZR-zia', { size: 16, cls: 'za-btn__icon' }),
            cls: 'mr-compare-zia-btn',
          })}
          ${button({
            label: 'Run Prediction',
            primary: false,
            disabled: !canAct,
            icon: icon('ZA-wand', { size: 16, cls: 'za-btn__icon' }),
            cls: 'mr-compare-run',
          })}
          ${buttonSplit({
            label: 'Save Comparison',
            primary: true,
            disabled: !canAct,
            icon: false,
            cls: 'mr-compare-save',
            toggleAriaLabel: 'Save comparison options',
          })}
        </div>
      </header>
      <div class="mr-card mr-compare-canvas" data-mr-compare-canvas>
        <div class="mr-compare-canvas__viewport" data-mr-compare-viewport
             aria-label="Comparison canvas">
          <div class="mr-compare-stage">
            <div class="mr-compare-builder__row">
              <div class="mr-compare-builder__columns" data-mr-compare-columns>${columns}</div>
              ${addColBtn}
            </div>
          </div>
        </div>
      </div>
      <div class="mr-pane-host" data-mr-compare-zia-host hidden aria-hidden="true"></div>
      <div class="mr-pane-host" data-mr-compare-predict-host hidden aria-hidden="true"></div>
    </div>`;
}

/** @deprecated use comparePageHtml */
export function compareBuilderHtml(comparison) {
  return comparePageHtml(comparison);
}

const COMPARE_PREDICT_FIELDS_BY_TYPE = {
  Classification: [
    { id: 'customer-age', label: 'Customer Age', placeholder: 'e.g., 35' },
    { id: 'monthly-charges', label: 'Monthly Charges', placeholder: 'e.g., 79.45' },
    { id: 'total-charges', label: 'Total Charges', placeholder: 'e.g., 287' },
    { id: 'contract-length', label: 'Contract Length (Months)', placeholder: 'e.g., 24' },
    { id: 'tenure', label: 'Tenure (Months)', placeholder: 'e.g., 36' },
  ],
  Regression: [
    { id: 'period', label: 'Period', placeholder: 'e.g., Q4' },
    { id: 'pipeline-value', label: 'Pipeline Value', placeholder: 'e.g., 480000' },
    { id: 'discount', label: 'Discount %', placeholder: 'e.g., 8' },
    { id: 'season-length', label: 'Season Length', placeholder: 'e.g., 12' },
    { id: 'region-code', label: 'Region Code', placeholder: 'e.g., NA-West' },
  ],
  Recommendation: [
    { id: 'user-segment', label: 'User Segment', placeholder: 'e.g., Returning' },
    { id: 'category', label: 'Category', placeholder: 'e.g., Electronics' },
    { id: 'recency', label: 'Recency (Days)', placeholder: 'e.g., 14' },
    { id: 'catalog-size', label: 'Catalog Size', placeholder: 'e.g., 240' },
    { id: 'session-count', label: 'Session Count', placeholder: 'e.g., 6' },
  ],
};

const COMPARE_PREDICT_FIGMA_RESULTS = {
  'Sales Forecast Engine': { prediction: 'Unlikely to Churn', confidence: 90.6 },
  'Q4 Sales Predictor': { prediction: 'Unlikely to Churn', confidence: 93.2 },
};

function comparePredictPrimaryType(models) {
  const type = String(models[0]?.type || 'Classification');
  if (type.toLowerCase().includes('regress')) return 'Regression';
  if (type.toLowerCase().includes('recommend')) return 'Recommendation';
  return 'Classification';
}

function comparePredictFieldsForModels(models) {
  return COMPARE_PREDICT_FIELDS_BY_TYPE[comparePredictPrimaryType(models)]
    || COMPARE_PREDICT_FIELDS_BY_TYPE.Classification;
}

function predictModelHash(value) {
  let hash = 0;
  for (const ch of String(value)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return hash;
}

function comparePredictOutcome(model, salt = 0) {
  const preset = COMPARE_PREDICT_FIGMA_RESULTS[model?.title];
  if (preset && salt === 0) return { ...preset };
  const hash = predictModelHash(`${model?.title || ''}:${salt}`);
  const confidence = Number((86 + (hash % 120) / 10).toFixed(1));
  const type = String(model?.type || '').toLowerCase();
  if (type.includes('regress')) {
    return { prediction: `${(120 + (hash % 80)).toLocaleString()} units`, confidence };
  }
  if (type.includes('recommend')) {
    return { prediction: hash % 2 ? 'Top-3 bundle' : 'Personalized set', confidence };
  }
  return { prediction: hash % 2 ? 'Likely to Churn' : 'Unlikely to Churn', confidence };
}

function comparePredictModelsNoteHtml(models) {
  if (!models.length) {
    return note({
      heading: true,
      icon: false,
      title: 'Model Selection',
      text: 'Select at least one model in the comparison to generate predictions.',
      cls: 'mr-compare-predict__note',
    });
  }
  const items = models.map((m) => `<li>${esc(m.title)}</li>`).join('');
  return `
    <div class="za-note za-note--default mr-compare-predict__note" role="note">
      <div class="za-note__header">
        <span class="za-note__title">Model Selection</span>
      </div>
      <div class="za-note__body">
        <p class="za-note__text">Predictions will be generated using all ${models.length} selected models for comparison.</p>
        <ul class="mr-compare-predict__model-list">${items}</ul>
      </div>
    </div>`;
}

function comparePredictResultCardHtml(model, outcome) {
  const version = model.version || 'V2';
  const conf = Number(outcome.confidence);
  return `
    <article class="mr-compare-predict__card">
      <div class="mr-compare-predict__card-head">
        <h3 class="mr-compare-predict__card-title za-truncate" data-tooltip="${esc(model.title)}">${esc(model.title)}</h3>
        ${status({ status: 'info', label: version, showIcon: false, cls: 'mr-version-badge' })}
      </div>
      <div class="mr-compare-predict__card-rows">
        <div class="mr-compare-predict__kv">
          <span class="mr-compare-predict__kv-label">Prediction:</span>
          <span class="mr-compare-predict__kv-value">${esc(outcome.prediction)}</span>
        </div>
        <div class="mr-compare-predict__kv">
          <span class="mr-compare-predict__kv-label">Confidence:</span>
          <span class="mr-compare-predict__kv-value">${esc(String(conf))}%</span>
        </div>
        ${progressBar({
          value: conf,
          max: 100,
          showValue: false,
          variant: 'brand',
          label: `${model.title} confidence`,
          cls: 'mr-compare-predict__bar',
        })}
      </div>
    </article>`;
}

function comparePredictPaneBody(models = [], { showResults = false, salt = 0, fieldValues = {} } = {}) {
  const fields = comparePredictFieldsForModels(models).map((f) => {
    const fieldId = `mr-compare-predict-${f.id}`;
    return `
      <div class="mr-compare-predict__field">
        <label class="za-input-label" for="${esc(fieldId)}">${esc(f.label)}</label>
        ${textField({
          id: fieldId,
          name: fieldId,
          value: fieldValues[fieldId] || '',
          placeholder: f.placeholder,
          label: f.label,
        })}
      </div>`;
  }).join('');

  const runLabel = showResults ? 'Run Again' : 'Run Prediction';
  const runDisabled = models.length === 0;
  const results = !showResults ? '' : (
    models.length
      ? models.map((m) => comparePredictResultCardHtml(m, comparePredictOutcome(m, salt))).join('')
      : `<p class="mr-empty mr-empty--secondary">No models selected to score.</p>`
  );

  return `
    <div class="mr-compare-predict" data-mr-compare-predict>
      ${comparePredictModelsNoteHtml(models)}
      <h2 class="mr-compare-predict__section-title">Enter Feature Values</h2>
      <form class="mr-compare-predict__form" data-mr-compare-predict-form>
        ${fields}
      </form>
      ${button({
        label: runLabel,
        primary: true,
        disabled: runDisabled,
        cls: 'mr-compare-predict__run',
      })}
      <div class="mr-compare-predict__output" data-mr-compare-predict-output ${showResults ? '' : 'hidden'}>
        <hr class="mr-compare-predict__rule" />
        <h2 class="mr-compare-predict__section-title">Prediction Results</h2>
        <div class="mr-compare-predict__results" data-mr-compare-predict-result>
          ${results}
        </div>
      </div>
    </div>`;
}

function initComparePredictPane(scope) {
  const host = scope.querySelector('[data-mr-compare-predict-host]');
  if (!host) return { open() {}, close() {} };

  host.innerHTML = rightPane({
    size: 'm',
    title: 'Run Model Prediction',
    description: 'Provide input features to score the models in this comparison',
    showBack: false,
    body: comparePredictPaneBody([]),
    actions: [
      { label: 'Cancel', primary: false },
    ],
    cls: 'mr-compare-predict-pane',
  });

  const pane = host.querySelector('.mr-compare-predict-pane');
  const bodyEl = host.querySelector('.za-right-pane__body');
  let lastFocus = null;
  let showResults = false;
  let salt = 0;

  const fieldInputs = () => [...(bodyEl?.querySelectorAll('.mr-compare-predict__field input, .mr-compare-predict__field .ZATextInput') || [])];

  const collectFieldValues = () => {
    const values = {};
    fieldInputs().forEach((input) => {
      if (input.id) values[input.id] = String(input.value || '');
    });
    return values;
  };

  const syncRunEnabled = () => {
    const runBtn = bodyEl?.querySelector('.mr-compare-predict__run');
    if (!runBtn) return;
    const models = getFilledCompareModels(scope);
    const inputs = fieldInputs();
    const filled = inputs.length > 0 && inputs.every((input) => String(input.value || '').trim() !== '');
    runBtn.disabled = models.length === 0 || !filled;
  };

  const wireRun = () => {
    const form = bodyEl?.querySelector('[data-mr-compare-predict-form]');
    const runBtn = bodyEl?.querySelector('.mr-compare-predict__run');
    fieldInputs().forEach((input) => {
      input.addEventListener('input', syncRunEnabled);
      input.addEventListener('change', syncRunEnabled);
    });
    const runPrediction = (event) => {
      event?.preventDefault();
      if (runBtn?.disabled) return;
      if (showResults) salt += 1;
      showResults = true;
      refreshBody({ fieldValues: collectFieldValues() });
      showNotification({ text: 'Prediction processed.', variant: 'success' });
    };
    form?.addEventListener('submit', runPrediction);
    runBtn?.addEventListener('click', runPrediction);
    syncRunEnabled();
  };

  const refreshBody = ({ fieldValues = {} } = {}) => {
    if (!bodyEl) return;
    const models = getFilledCompareModels(scope);
    bodyEl.innerHTML = comparePredictPaneBody(models, { showResults, salt, fieldValues });
    wireRun();
  };

  const setOpen = (next) => {
    if (next) lastFocus = document.activeElement;
    setRightPaneOpen(host, next, {
      paneEl: pane,
      onOpened: () => requestAnimationFrame(() => focusFirst(pane)),
      onClosed: () => {
        restoreFocus(lastFocus);
        lastFocus = null;
      },
    });
  };

  const close = () => setOpen(false);
  const open = () => {
    showResults = false;
    salt = 0;
    refreshBody();
    setOpen(true);
  };

  host.querySelector('.za-right-pane__close')?.addEventListener('click', close);
  host.querySelector('.za-right-pane__footer .za-btn--secondary')?.addEventListener('click', close);
  wirePaneHostDismiss(host, close);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && host.classList.contains('is-open')) close();
  });

  return { open, close };
}

function getFilledCompareModels(scope) {
  const catalog = [
    ...COMPARE_MODEL_OPTIONS,
    ...Object.values(COMPARE_SLOT_DETAILS).flat(),
  ];
  const filled = [];
  scope.querySelectorAll('[data-mr-compare-column]').forEach((col) => {
    if (!col.querySelector('.mr-compare-column__body')) return;
    const label = col.querySelector('[data-mr-compare-select] input')?.value?.trim();
    if (!label) return;
    const model = catalog.find((m) => m.title === label || m.selectLabel === label);
    if (model) {
      filled.push({
        ...model,
        slot: col.dataset.mrCompareColumn || '',
      });
    }
  });
  return filled;
}

function pickBestCompareModel(models) {
  if (!models.length) return null;
  return [...models].sort((a, b) => Number(b.accuracy) - Number(a.accuracy))[0];
}

const ZIA_MODE_LABELS = { low: 'Low', medium: 'Medium', high: 'High' };

function compareZiaEmptyHtml() {
  return `
    <div class="mr-compare-zia" data-mr-compare-zia>
      ${note({
        title: 'Select models to compare',
        text: 'Select at least two models to generate comparison insights.',
        heading: true,
        icon: true,
        state: 'default',
      })}
    </div>`;
}

function compareZiaDriverRows(limit = 5) {
  return COMPARE_FEATURE_IMPORTANCE.slice(0, limit).map((f) => `
    <div class="mr-compare-zia__driver" role="listitem">
      <span class="mr-compare-zia__driver-name">${esc(f.name)}</span>
      ${progressBar({
        value: f.pct,
        max: 100,
        label: `${f.name} impact`,
        showValue: false,
        variant: 'brand',
        cls: 'mr-compare-zia__driver-bar',
      })}
      <span class="mr-compare-zia__driver-pct">${esc(String(f.pct))}%</span>
    </div>`).join('');
}

function compareZiaDetailHtml(best) {
  const name = best?.title || 'the leading model';
  return `
    <div class="mr-compare-zia__detail-body">
      <p class="mr-compare-zia__lead">
        ${esc(name)} leads largely because Customer Age and Monthly Charges dominate its decision surface.
        Partial dependence shows churn risk rising sharply after age 45, while confusion-matrix false positives
        stay lower than peer models.
      </p>
      <h3 class="mr-compare-zia__section-title">Possible reasons</h3>
      <ul class="mr-compare-zia__bullets">
        <li>Top contributors: Customer Age (+85% relative importance) and Monthly Charges (+72%).</li>
        <li>Stronger recall on true churn cases reduces missed attrition vs lower-accuracy peers.</li>
        <li>Contract Length and Tenure amplify separation once age and spend are controlled.</li>
      </ul>
      ${note({
        title: 'Data limits',
        text: 'Missing drivers such as campaign exposure were not present in training metadata, so Zia could not score their impact in this comparison.',
        heading: true,
        icon: false,
        state: 'default',
        cls: 'mr-compare-zia__caveat',
      })}
    </div>`;
}

const ZIA_HEADER_ICONS = 'images/model-registry/zia-insights';

function compareZiaHeaderIcon(name) {
  return `<span class="mr-compare-zia-head__glyph mr-compare-zia-head__glyph--${name}" aria-hidden="true"></span>`;
}

function compareZiaHeaderToolsHtml() {
  return `
    <div class="mr-compare-zia-head__tools">
      <div class="za-segmented mr-compare-zia-head__views" role="radiogroup" aria-label="Insight type">
        <label class="za-segmented__option">
          <input type="radio" name="mr-compare-zia-view" class="za-segmented__input"
                 value="text" aria-label="Textual insights" />
          <span class="za-segmented__label">${compareZiaHeaderIcon('text')}</span>
        </label>
        <label class="za-segmented__option">
          <input type="radio" name="mr-compare-zia-view" class="za-segmented__input"
                 value="visual" aria-label="Visual insights" checked />
          <span class="za-segmented__label">${compareZiaHeaderIcon('chart')}</span>
        </label>
      </div>
      <span class="mr-compare-zia-head__divider" aria-hidden="true"></span>
      <div class="mr-compare-zia-head__actions">
        <button type="button" class="mr-detail__icon-btn mr-compare-zia-head__btn" data-mr-compare-zia-mode
                aria-label="Mode, Medium" data-tooltip="Mode: Medium" data-tooltip-side="top"
                aria-haspopup="menu" aria-expanded="false">
          ${compareZiaHeaderIcon('letter')}
        </button>
        <button type="button" class="mr-detail__icon-btn mr-compare-zia-head__btn" data-mr-compare-zia-language
                aria-label="Language" data-tooltip="Language" data-tooltip-side="top"
                aria-haspopup="menu" aria-expanded="false">
          ${compareZiaHeaderIcon('globe')}
        </button>
        <button type="button" class="mr-detail__icon-btn mr-compare-zia-head__btn" data-mr-compare-zia-settings
                aria-label="Settings" data-tooltip="Settings">
          ${compareZiaHeaderIcon('settings')}
        </button>
      </div>
    </div>`;
}

function wireCompareZiaHeader(host, { onVerbosity, getVerbosity }) {
  const header = host.querySelector('.za-right-pane__header');
  if (!header || header.querySelector('.mr-compare-zia-head__tools')) return;
  header.classList.add('mr-compare-zia-head');
  header.insertAdjacentHTML(
    'afterbegin',
    `<img class="mr-compare-zia-head__logo" src="${ZIA_HEADER_ICONS}/zia-logo.svg" width="20" height="20" alt="" aria-hidden="true" />`,
  );
  const closeBtn = header.querySelector('.za-right-pane__close');
  closeBtn?.insertAdjacentHTML('beforebegin', compareZiaHeaderToolsHtml());
  const actions = header.querySelector('.mr-compare-zia-head__actions');
  if (closeBtn && actions) {
    closeBtn.classList.add('mr-compare-zia-head__btn');
    actions.appendChild(closeBtn);
  }

  const languageBtn = header.querySelector('[data-mr-compare-zia-language]');
  const languageMenu = createDropdownMenu(
    ['English', 'Spanish', 'French'].map((label) => ({ label, onClick: () => {} })),
    {
      align: 'end',
      onOpenChange: (open) => languageBtn?.setAttribute('aria-expanded', String(open)),
    },
  );
  languageMenu.el.classList.add('mr-deploy-menu');
  languageBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    languageMenu.toggle(languageBtn);
  });

  const modeBtn = header.querySelector('[data-mr-compare-zia-mode]');
  const modeKeys = Object.keys(ZIA_MODE_LABELS);
  const syncMode = () => {
    const key = getVerbosity?.() || 'medium';
    const label = ZIA_MODE_LABELS[key] || 'Medium';
    modeBtn?.setAttribute('aria-label', `Mode, ${label}`);
    modeBtn?.setAttribute('data-tooltip', `Mode: ${label}`);
    modeBtn?.setAttribute('data-tooltip-side', 'top');
  };
  const modeMenu = createDropdownMenu(
    modeKeys.map((key) => ({
      label: ZIA_MODE_LABELS[key],
      onClick: () => {
        onVerbosity(key);
        syncMode();
      },
    })),
    {
      align: 'end',
      onOpenChange: (open) => modeBtn?.setAttribute('aria-expanded', String(open)),
    },
  );
  modeMenu.el.classList.add('mr-deploy-menu');
  modeBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    modeMenu.setSelected(Math.max(0, modeKeys.indexOf(getVerbosity?.() || 'medium')));
    modeMenu.toggle(modeBtn);
  });
  syncMode();
}

function compareZiaInsightsBody(models, verbosity = 'medium') {
  if (models.length < 2) return compareZiaEmptyHtml();

  const best = pickBestCompareModel(models);
  const ranked = [...models].sort((a, b) => Number(b.accuracy) - Number(a.accuracy));
  const second = ranked[1];
  const accGap = (Number(best.accuracy) - Number(second.accuracy)).toFixed(1);
  const bestF1 = best.f1 || '—';

  const recommendation = note({
    title: 'Recommended Model',
    text: `${best.title} (${best.version}) is the strongest overall fit (Accuracy ${best.accuracy}%, F1 ${bestF1}). It outperforms ${second.title} by ${accGap} pts on accuracy while keeping balanced precision and recall.`,
    heading: true,
    icon: false,
    state: 'success',
    cls: 'mr-compare-zia__rec',
  });

  if (verbosity === 'low') {
    return `
      <div class="mr-compare-zia" data-mr-compare-zia data-verbosity="low">
        <div class="mr-compare-zia__main" data-mr-compare-zia-main>
          ${recommendation}
          <section class="mr-compare-zia__section" aria-label="Key Insights">
            <h3 class="mr-compare-zia__section-title">Key Insights</h3>
            <ul class="mr-compare-zia__bullets">
              <li>Accuracy Leader: ${esc(best.title)} achieves ${esc(best.accuracy)}% accuracy.</li>
              <li>Largest accuracy gap vs next model: ${esc(accGap)} pts.</li>
              <li>Primary drivers: Customer Age and Monthly Charges.</li>
            </ul>
          </section>
        </div>
        <div class="mr-compare-zia__detail" data-mr-compare-zia-detail hidden></div>
      </div>`;
  }

  const snapshot = `
    <section class="mr-compare-zia__section" aria-label="Performance snapshot">
      <h3 class="mr-compare-zia__section-title">Performance snapshot</h3>
      <div class="mr-compare-zia__snap">
        <div class="mr-compare-zia__snap-card">
          <span class="mr-compare-zia__snap-label">Accuracy gap</span>
          <span class="mr-compare-zia__snap-value">+${esc(accGap)} pts</span>
        </div>
        <div class="mr-compare-zia__snap-card">
          <span class="mr-compare-zia__snap-label">Best F1</span>
          <span class="mr-compare-zia__snap-value">${esc(bestF1)}</span>
        </div>
        <div class="mr-compare-zia__snap-card">
          <span class="mr-compare-zia__snap-label">Precision (leader)</span>
          <span class="mr-compare-zia__snap-value">${esc(COMPARE_CONFUSION.precision)}</span>
        </div>
      </div>
    </section>`;

  const keyInsights = `
    <section class="mr-compare-zia__section" aria-label="Key Insights">
      <h3 class="mr-compare-zia__section-title">Key Insights</h3>
      <ul class="mr-compare-zia__bullets">
        <li>Accuracy Leader: ${esc(best.title)} achieves ${esc(best.accuracy)}% accuracy, outperforming ${esc(second.title)} by ${esc(accGap)}%.</li>
        <li>Feature Performance: Customer age and monthly charges are the strongest predictors across both models, with 85% and 70% importance respectively.</li>
        <li>Training Freshness: ${esc(best.title)} was trained ${esc(best.lastTrained || 'recently')}, ensuring up-to-date learning from recent data patterns.</li>
      </ul>
    </section>`;

  const recommendations = `
    <section class="mr-compare-zia__section mr-compare-zia__recs" aria-label="Recommendations">
      <button type="button" class="mr-compare-zia__recs-toggle" data-mr-compare-zia-recs
              aria-expanded="true" aria-controls="mr-compare-zia-recs-list">
        <span class="mr-compare-zia__recs-caret" aria-hidden="true"></span>
        <span class="mr-compare-zia__section-title">Recommendations</span>
      </button>
      <ul class="mr-compare-zia__bullets" id="mr-compare-zia-recs-list" data-mr-compare-zia-recs-list>
        <li>Deploy ${esc(best.title)} for production use due to superior accuracy and recent training.</li>
        <li>Focus data collection on customer age and monthly charges for maximum prediction impact.</li>
        <li>Consider A/B testing both models with a 80/20 traffic split to validate performance in production.</li>
      </ul>
    </section>`;

  const diagnostic = `
    <section class="mr-compare-zia__section" aria-label="Why this model leads">
      <div class="mr-compare-zia__section-head">
        <h3 class="mr-compare-zia__section-title">Why this model leads</h3>
        ${link({ label: 'Know more', cls: 'mr-compare-zia__know-more' })}
      </div>
      <p class="mr-compare-zia__lead">Key drivers that most influence predictions for the leading model:</p>
      <div class="mr-compare-zia__drivers" role="list">${compareZiaDriverRows(5)}</div>
    </section>`;

  const outlook = note({
    title: 'Predictive Outlook',
    text: 'Higher customer age correlates with increased churn probability, with a sharp rise after age 45. Prefer the leading model when scoring older high-spend cohorts.',
    heading: true,
    icon: false,
    state: 'default',
    cls: 'mr-compare-zia__outlook',
  });

  const highExtra = verbosity === 'high' ? `
    <section class="mr-compare-zia__section" aria-label="Contribution insights">
      <h3 class="mr-compare-zia__section-title">Confusion matrix interpretation</h3>
      <ul class="mr-compare-zia__bullets">
        <li>True positives (${esc(String(COMPARE_CONFUSION.tp))}) outweigh false positives (${esc(String(COMPARE_CONFUSION.fp))}), yielding precision ${esc(COMPARE_CONFUSION.precision)} and recall ${esc(COMPARE_CONFUSION.recall)}.</li>
        <li>Peer models show wider FP/FN imbalance under the same cohort.</li>
      </ul>
    </section>` : '';

  return `
    <div class="mr-compare-zia" data-mr-compare-zia data-verbosity="${esc(verbosity)}">
      <div class="mr-compare-zia__main" data-mr-compare-zia-main>
        ${recommendation}
        ${snapshot}
        ${keyInsights}
        ${recommendations}
        ${diagnostic}
        ${outlook}
        ${highExtra}
      </div>
      <div class="mr-compare-zia__detail" data-mr-compare-zia-detail hidden>
        ${compareZiaDetailHtml(best)}
      </div>
    </div>`;
}

function initCompareZiaInsightsPane(scope) {
  const host = scope.querySelector('[data-mr-compare-zia-host]');
  if (!host) return { open() {}, close() {}, isOpen: () => false };

  let verbosity = 'medium';
  let lastFocus = null;
  let view = 'main';

  const renderBody = () => compareZiaInsightsBody(getFilledCompareModels(scope), verbosity);

  host.innerHTML = rightPane({
    size: 'm',
    title: 'Insights',
    showDescription: false,
    showBack: false,
    body: renderBody(),
    actions: [
      { label: 'Cancel', primary: false },
      { label: 'OK', primary: true },
    ],
    cls: 'mr-compare-zia-pane',
  });

  const pane = host.querySelector('.mr-compare-zia-pane');
  const bodyEl = host.querySelector('.za-right-pane__body');
  const titleEl = host.querySelector('.za-right-pane__title');

  const setView = (next) => {
    view = next;
    const main = host.querySelector('[data-mr-compare-zia-main]');
    const detail = host.querySelector('[data-mr-compare-zia-detail]');
    const isDetail = next === 'detail';
    if (main) main.hidden = isDetail;
    if (detail) detail.hidden = !isDetail;
    if (titleEl) titleEl.textContent = isDetail ? 'Why this model leads' : 'Insights';
  };

  const wireBody = () => {
    const recsToggle = host.querySelector('[data-mr-compare-zia-recs]');
    const recsList = host.querySelector('[data-mr-compare-zia-recs-list]');
    recsToggle?.addEventListener('click', () => {
      const open = recsToggle.getAttribute('aria-expanded') !== 'true';
      recsToggle.setAttribute('aria-expanded', String(open));
      if (recsList) recsList.hidden = !open;
    });

    host.querySelector('.mr-compare-zia__know-more')?.addEventListener('click', (e) => {
      e.preventDefault();
      setView('detail');
      requestAnimationFrame(() => focusFirst(pane));
    });
  };

  const refresh = () => {
    if (!bodyEl) return;
    bodyEl.innerHTML = renderBody();
    setView('main');
    wireBody();
  };

  const setOpen = (next) => {
    if (next) lastFocus = document.activeElement;
    setRightPaneOpen(host, next, {
      paneEl: pane,
      onOpened: () => requestAnimationFrame(() => focusFirst(pane)),
      onClosed: () => {
        setView('main');
        restoreFocus(lastFocus);
        lastFocus = null;
      },
    });
  };

  const close = () => setOpen(false);
  const open = () => {
    refresh();
    setOpen(true);
  };

  wireCompareZiaHeader(host, {
    getVerbosity: () => verbosity,
    onVerbosity: (key) => {
      verbosity = key;
      refresh();
    },
  });
  host.querySelector('.za-right-pane__close')?.addEventListener('click', close);
  host.querySelectorAll('.za-right-pane__footer .za-btn').forEach((btn) => {
    btn.addEventListener('click', close);
  });
  wirePaneHostDismiss(host, close);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && host.classList.contains('is-open')) {
      if (view === 'detail') {
        setView('main');
        return;
      }
      close();
    }
  });

  wireBody();

  return {
    open,
    close,
    isOpen: () => host.classList.contains('is-open'),
  };
}

function compareSaveAsDialogBodyHtml(name = '', description = '') {
  const nameId = 'mr-compare-save-as-name';
  const descId = 'mr-compare-save-as-description';
  return `
    <div class="mr-compare-save-as">
      <div class="mr-compare-save-as__field">
        <label class="za-input-label" for="${esc(nameId)}">Name:</label>
        ${textField({
          id: nameId,
          name: nameId,
          value: name,
          placeholder: 'Enter comparison name',
          label: 'Name',
        })}
      </div>
      <div class="mr-compare-save-as__field">
        <label class="za-input-label" for="${esc(descId)}">Description:</label>
        ${registerTextareaField({
          id: descId,
          name: descId,
          value: description,
          label: 'Description',
          placeholder: '',
          rows: 4,
        })}
      </div>
    </div>`;
}

function wireCompareSaveSplit(scope) {
  const split = scope.querySelector('.mr-compare-save');
  const mainBtn = split?.querySelector('.za-btn-split__main');
  const toggleBtn = split?.querySelector('.za-btn-split__toggle');
  if (!split || !mainBtn || !toggleBtn) return;

  mainBtn.addEventListener('click', () => {
    if (mainBtn.disabled) return;
    showNotification({ text: 'Comparison saved.', variant: 'success' });
  });

  const nameInput = () => saveAsDialog.el.querySelector('#mr-compare-save-as-name');
  const descInput = () => saveAsDialog.el.querySelector('#mr-compare-save-as-description');
  const okBtn = () => saveAsDialog.el.querySelector('.za-dialog__footer .za-btn--primary');

  const syncSaveAsOk = () => {
    const filled = String(nameInput()?.value || '').trim() !== '';
    const btn = okBtn();
    if (btn) btn.disabled = !filled;
    nameInput()?.setAttribute('aria-invalid', filled ? 'false' : 'true');
  };

  const fillSaveAsForm = () => {
    const current = scope.querySelector('.mr-compare-page__title')?.textContent?.trim() || '';
    const input = nameInput();
    if (input) input.value = current ? `${current}-copy` : '';
    const desc = descInput();
    if (desc) desc.value = '';
    syncSaveAsOk();
  };

  const saveAsDialog = createDialog({
    title: 'Save As',
    showDescription: false,
    width: '480px',
    height: 'auto',
    cls: 'za-dialog--hug mr-compare-save-as-dialog',
    body: compareSaveAsDialogBodyHtml(),
    actions: [
      {
        label: 'Cancel',
        primary: false,
        onClick: ({ close }) => close(),
      },
      {
        label: 'OK',
        primary: true,
        onClick: ({ close }) => {
          const name = nameInput()?.value?.trim() || '';
          if (!name) {
            syncSaveAsOk();
            nameInput()?.focus();
            return;
          }
          const titleEl = scope.querySelector('.mr-compare-page__title');
          if (titleEl) titleEl.textContent = name;
          showNotification({ text: `Comparison saved as “${name}”.`, variant: 'success' });
          close();
        },
      },
    ],
    onOpenChange: (open) => {
      if (!open) return;
      fillSaveAsForm();
      requestAnimationFrame(() => {
        const input = nameInput();
        if (!input) return;
        fillSaveAsForm();
        input.focus();
        input.select?.();
      });
    },
  });

  nameInput()?.addEventListener('input', syncSaveAsOk);
  syncSaveAsOk();

  const openSaveAs = () => {
    if (mainBtn.disabled || toggleBtn.disabled) return;
    fillSaveAsForm();
    requestAnimationFrame(() => saveAsDialog.open());
  };

  const saveMenu = createDropdownMenu(
    [{ label: 'Save as', onClick: openSaveAs }],
    {
      inset: true,
      align: 'end',
      width: 160,
      onOpenChange: (open) => {
        toggleBtn.setAttribute('aria-expanded', String(open));
      },
    },
  );
  toggleBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (toggleBtn.disabled) return;
    saveMenu.toggle(toggleBtn);
  });
}

export function wireComparePage(scope, { onBack, modelOptions = COMPARE_MODEL_OPTIONS } = {}) {
  if (!scope) return;

  const predictPane = initComparePredictPane(scope);
  const ziaPane = initCompareZiaInsightsPane(scope);

  scope.querySelector('[data-mr-compare-back]')?.addEventListener('click', () => {
    onBack?.();
  });

  scope.querySelector('.mr-compare-zia-btn')?.addEventListener('click', () => {
    predictPane.close();
    ziaPane.open();
  });
  scope.querySelector('.mr-compare-run')?.addEventListener('click', (e) => {
    if (e.currentTarget.disabled) return;
    ziaPane.close();
    predictPane.open();
  });
  wireCompareSaveSplit(scope);

  const syncActionButtons = () => {
    const filled = scope.querySelectorAll('[data-mr-compare-column] .mr-compare-column__body').length;
    const runBtn = scope.querySelector('.mr-compare-run');
    const saveMain = scope.querySelector('.mr-compare-save .za-btn-split__main');
    const saveToggle = scope.querySelector('.mr-compare-save .za-btn-split__toggle');
    const addBtn = scope.querySelector('[data-mr-compare-add]');
    const count = scope.querySelectorAll('[data-mr-compare-column]').length;
    if (runBtn) runBtn.disabled = filled < 1;
    if (saveMain) saveMain.disabled = filled < 1;
    if (saveToggle) saveToggle.disabled = filled < 1;
    if (addBtn) {
      const showAdd = count > 0 && count < 3;
      addBtn.hidden = !showAdd;
      addBtn.disabled = !showAdd;
      addBtn.setAttribute('aria-disabled', String(!showAdd));
    }
    /* Close is locked at the 2-column minimum; reset stays available */
    const canClose = count > 2;
    scope.querySelectorAll('[data-mr-compare-close]').forEach((closeBtn) => {
      closeBtn.disabled = !canClose;
      closeBtn.setAttribute('aria-disabled', String(!canClose));
    });
  };

  const fillColumn = (slot, model) => {
    const col = scope.querySelector(`[data-mr-compare-column="${slot}"]`);
    if (!col || !model) return;
    const next = document.createElement('div');
    next.innerHTML = compareModelColumn(slot, { ...model, selectLabel: model.title, slot }).trim();
    const section = next.firstElementChild;
    col.replaceWith(section);
    wireColumnSelect(section);
    wireColumnClose(section);
    wireColumnReset(section);
    wireFeatureTopSelect(section);
    syncActionButtons();
  };

  const wireColumnSelect = (columnEl) => {
    const wrap = columnEl.querySelector('[data-mr-compare-select] .za-input-field');
    const input = wrap?.querySelector('input');
    const slot = columnEl.dataset.mrCompareColumn;
    if (!wrap || !input || !slot) return;

    const menu = createDropdownMenu(
      modelOptions.map((m) => ({
        label: `${m.title} (${m.version})`,
        onClick: () => fillColumn(slot, m),
      })),
    );
    wrap.addEventListener('click', (e) => {
      e.preventDefault();
      menu.toggle(input);
    });
  };

  const wireFeatureTopSelect = (columnEl) => {
    const wrap = columnEl.querySelector('[data-mr-compare-fi-top] .za-input-field');
    const input = wrap?.querySelector('input');
    if (!wrap || !input) return;
    const menu = createDropdownMenu(
      ['Top 5', 'Top 10', 'Top 15'].map((label) => ({
        label,
        onClick: () => { input.value = label; },
      })),
    );
    wrap.addEventListener('click', (e) => {
      e.preventDefault();
      menu.toggle(input);
    });
  };

  const relabelColumns = () => {
    const host = scope.querySelector('[data-mr-compare-columns]');
    if (!host) return;
    [...host.querySelectorAll('[data-mr-compare-column]')].forEach((col, i) => {
      const slot = ['A', 'B', 'C'][i] || String(i + 1);
      col.dataset.mrCompareColumn = slot;
      col.setAttribute('aria-label', `Model ${slot}`);
      const title = col.querySelector('.mr-compare-column__slot');
      if (title) title.textContent = `Model ${slot}`;
      const close = col.querySelector('[data-mr-compare-close]');
      if (close) close.setAttribute('aria-label', `Remove Model ${slot}`);
      const reset = col.querySelector('[data-mr-compare-reset]');
      if (reset) reset.setAttribute('aria-label', `Reset Model ${slot}`);
      const select = col.querySelector('[data-mr-compare-select]');
      if (select) select.dataset.mrCompareSlot = slot;
    });
  };

  const wireColumnClose = (columnEl) => {
    columnEl.querySelector('[data-mr-compare-close]')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const host = scope.querySelector('[data-mr-compare-columns]');
      if (!host) return;
      const count = host.querySelectorAll('[data-mr-compare-column]').length;
      if (count <= 2) return;
      columnEl.remove();
      relabelColumns();
      syncActionButtons();
    });
  };

  /* Reset clears the model and returns the column to "Select a Model to compare" */
  const wireColumnReset = (columnEl) => {
    columnEl.querySelector('[data-mr-compare-reset]')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const slot = columnEl.dataset.mrCompareColumn;
      const wrap = document.createElement('div');
      wrap.innerHTML = compareModelColumn(slot, null, { empty: true }).trim();
      const section = wrap.firstElementChild;
      columnEl.replaceWith(section);
      wireColumnSelect(section);
      wireColumnClose(section);
      wireColumnReset(section);
      syncActionButtons();
      section.querySelector('.mr-compare-select input')?.focus();
    });
  };

  scope.querySelectorAll('[data-mr-compare-column]').forEach((col) => {
    wireColumnSelect(col);
    wireColumnClose(col);
    wireColumnReset(col);
    wireFeatureTopSelect(col);
  });

  const addModel = () => {
    const host = scope.querySelector('[data-mr-compare-columns]');
    if (!host) return;
    const count = host.querySelectorAll('[data-mr-compare-column]').length;
    if (count >= 3) return;
    const slot = ['A', 'B', 'C'][count];
    const wrap = document.createElement('div');
    wrap.innerHTML = compareModelColumn(slot, null, { empty: true }).trim();
    const section = wrap.firstElementChild;
    host.appendChild(section);
    wireColumnSelect(section);
    wireColumnClose(section);
    wireColumnReset(section);
    syncActionButtons();
  };

  scope.querySelector('[data-mr-compare-add]')?.addEventListener('click', (e) => {
    if (e.currentTarget.disabled) return;
    addModel();
  });

  syncActionButtons();
}

/** @deprecated use wireComparePage */
export function wireCompareBuilder(scope, onBack) {
  wireComparePage(scope, { onBack });
}

export function isCompareBuilderOpen() {
  return false;
}

export function getActiveComparison() {
  return null;
}

export function openCompareBuilder() {}

export function closeCompareBuilder() {}

/* ── Register Model wizard (M right pane — Figma 8646:1385) ── */

function registerTrainedModelRow(model, { checked = false }) {
  return `
    <div class="za-table__row mr-register-trained-row${checked ? ' is-selected' : ''}" role="row"
         data-register-trained="${esc(model.id)}" tabindex="0">
      <div class="za-table__td mr-table__utility mr-register-trained__select" role="cell">
        ${radio({ name: 'mr-register-trained', value: model.id, ariaLabel: model.name, checked, label: '' })}
      </div>
      ${tableCellText({ title: model.name, className: 'mr-register-trained__name' })}
      ${tableCellText({ title: model.algorithm, className: 'mr-register-trained__algorithm' })}
      ${tableCellText({ title: model.score, className: 'mr-register-trained__score' })}
      ${tableCellText({ title: model.trainedOn, className: 'mr-register-trained__trained-on' })}
    </div>`;
}

function registerTrainedModelsTableHtml(models = [], { selectedId = '' } = {}) {
  const rows = models.map((model) => registerTrainedModelRow(model, {
    checked: model.id === selectedId,
  })).join('');

  return `
    <div class="za-table mr-table mr-table--register-trained" role="table" aria-label="Preview trained models">
      <div class="za-table__head">
        <div class="za-table__row" role="row">
          <div class="za-table__th mr-table__utility mr-register-trained__select" role="columnheader">
            <span class="sr-only">Select</span>
          </div>
          ${['Model Name', 'Algorithm', 'Score', 'Trained On'].map((label) => tableTh(label, {
            help: false,
            showText: true,
          })).join('')}
        </div>
      </div>
      <div class="za-table__body" data-register-trained-body>${rows}</div>
    </div>`;
}

function registerScriptPreviewNote({ label = '', description = '', lastRun = '' } = {}) {
  if (!label) return '';
  return `
    <div class="za-note za-note--default mr-register-script-preview" role="note">
      <div class="za-note__header">
        <span class="za-note__title">${esc(label)}</span>
      </div>
      <p class="za-note__text">${esc(description)}</p>
      <p class="mr-register-script-preview__meta">Last run: ${esc(lastRun)}</p>
    </div>`;
}

function registerNotebookPreviewNote(notebook) {
  if (!notebook?.label) return '';
  return `
    <div class="za-note za-note--default mr-register-notebook-preview" role="note">
      <div class="za-note__header">
        <span class="za-note__title">${esc(notebook.label)}</span>
      </div>
      <p class="mr-register-notebook-preview__meta">Last modified: ${esc(notebook.lastModified)}</p>
      <div class="mr-register-notebook-preview__status">
        ${notebook.hasModel
          ? status({ status: 'success', label: 'Model output detected', showIcon: true })
          : status({ status: 'failed', label: 'No model output detected', showIcon: true })}
      </div>
    </div>`;
}

function registerJupyterStep2Body({ notebookId = '' } = {}) {
  const notebooks = getRegisterJupyterNotebooks();
  const notebook = getRegisterJupyterNotebook(notebookId) || notebooks[0];

  return `
    <div class="mr-register-step2">
      <div class="mr-register-step-intro">
        <p class="mr-register-step-intro__title">${esc(registerStep2SourceTitle('jupyter'))}</p>
        <p class="mr-register-step-intro__desc">Choose a notebook with model outputs to register.</p>
      </div>
      <div class="mr-register-analysis-field">
        <label class="za-input-label" for="mr-register-notebook">Select Notebook</label>
        <div class="mr-register-notebook-select" data-mr-register-notebook>
          ${selectField({
            id: 'mr-register-notebook',
            value: notebook?.label || 'Select notebook',
            label: 'Select notebook',
            name: 'mr-register-notebook',
          })}
          <div class="mr-register-notebook-select__badge" data-mr-register-notebook-badge>
            ${registerNotebookFieldStatus(notebook)}
          </div>
        </div>
      </div>
      <div class="mr-register-preview">
        <h3 class="mr-register-preview__title">Preview</h3>
        <div data-mr-register-notebook-preview>
          ${registerNotebookPreviewNote(notebook || {})}
        </div>
      </div>
    </div>`;
}

function registerCodeStudioStep2Body({ scriptId = '' } = {}) {
  const scripts = getRegisterCodeStudioScripts();
  const script = getRegisterCodeStudioScript(scriptId) || scripts[0];

  return `
    <div class="mr-register-step2">
      <div class="mr-register-step-intro">
        <p class="mr-register-step-intro__title">Code Studio Script</p>
        <p class="mr-register-step-intro__desc">Choose an ML script from your code studio workspace.</p>
      </div>
      <div class="mr-register-analysis-field">
        <label class="za-input-label" for="mr-register-script">Select ML Script</label>
        <div class="mr-register-analysis-select" data-mr-register-script>
          ${selectField({
            id: 'mr-register-script',
            value: script?.label || 'Select ML script',
            label: 'Select ML script',
            name: 'mr-register-script',
          })}
        </div>
      </div>
      <div class="mr-register-preview">
        <h3 class="mr-register-preview__title">Preview</h3>
        <div data-mr-register-script-preview>
          ${registerScriptPreviewNote(script || {})}
        </div>
      </div>
    </div>`;
}

function registerPmmlStep2Body() {
  return `
    <div class="mr-register-step2">
      <div class="mr-register-step-intro">
        <p class="mr-register-step-intro__title">${esc(registerStep2SourceTitle('pmml'))}</p>
        <p class="mr-register-step-intro__desc">Upload and register a PMML model file.</p>
      </div>
      ${uploadDropzone({
        id: 'mr-register-pmml-upload',
        buttonLabel: 'Upload PMML File',
        supportedFormats: '.pmml',
        maxFileSize: '10 MB',
        accept: '.pmml',
        ariaLabel: 'Upload PMML file',
      })}
    </div>`;
}

function registerStep2Body(sourceId, { analysisId = '', selectedId = '' } = {}) {
  if (sourceId === 'pmml') return registerPmmlStep2Body();
  if (sourceId === 'code-studio') return registerCodeStudioStep2Body({ scriptId: selectedId });
  if (sourceId === 'jupyter') return registerJupyterStep2Body({ notebookId: selectedId });

  const analyses = getRegisterAnalyses(sourceId);
  if (!analyses.length) {
    return `
      <div class="mr-register-step2">
        ${note({ heading: false, icon: false, text: 'This source is not available in the prototype.' })}
      </div>`;
  }

  const analysis = getRegisterAnalysis(sourceId, analysisId) || analyses[0];
  const models = analysis?.models || [];
  const selectedModelId = selectedId || '';

  return `
    <div class="mr-register-step2">
      <div class="mr-register-step-intro">
        <p class="mr-register-step-intro__title">${esc(registerStep2SourceTitle(sourceId))}</p>
        <p class="mr-register-step-intro__desc">Choose an analysis and select a trained model to register.</p>
      </div>
      <div class="mr-register-analysis-field">
        <label class="za-input-label" for="mr-register-analysis">Select Analytics</label>
        <div class="mr-register-analysis-select" data-mr-register-analysis>
          ${selectField({
            id: 'mr-register-analysis',
            value: analysis?.label || 'Select analytics',
            label: 'Select analytics',
            name: 'mr-register-analysis',
          })}
        </div>
      </div>
      <div class="mr-register-preview">
        <h3 class="mr-register-preview__title">Preview</h3>
        <div data-mr-register-trained-table>
          ${registerTrainedModelsTableHtml(models, { selectedId: selectedModelId })}
        </div>
      </div>
    </div>`;
}

function registerTagsHtml(tagIds = []) {
  if (!tagIds.length) return '';
  return tagIds.map((id) => {
    const opt = REGISTER_TAG_OPTIONS.find((t) => t.id === id);
    if (!opt) return '';
    return tag({ text: opt.label, state: 'enable', swatch: opt.swatch });
  }).join('');
}

function registerStep3Body({
  registrationType = 'new-model',
  modelName = '',
  description = '',
  tagIds = [],
  versionName = 'v1',
} = {}) {
  return `
    <div class="mr-register-step3">
      <div class="mr-register-form">
        <div class="mr-register-form__row">
          <span class="za-input-label">Registration Type</span>
          <div class="mr-register-form__radios" role="radiogroup" aria-label="Registration type">
            ${registerRadioWithHelp({
              name: 'mr-register-type',
              label: 'New Model',
              value: 'new-model',
              checked: registrationType === 'new-model',
              tooltip: 'Register this trained model as a new model in the registry.',
              helpLabel: 'About New Model',
            })}
            ${registerRadioWithHelp({
              name: 'mr-register-type',
              label: 'New Version',
              value: 'new-version',
              checked: registrationType === 'new-version',
              tooltip: 'Add this trained model as a new version of an existing registry model.',
              helpLabel: 'About New Version',
            })}
          </div>
        </div>
        <div class="mr-register-form__row">
          <label class="za-input-label" for="mr-register-model-name">Model Name <span aria-hidden="true">*</span></label>
          <div data-mr-register-model-name>
            ${selectField({
              id: 'mr-register-model-name',
              value: modelName || 'Select a model',
              label: 'Model name',
              name: 'mr-register-model-name',
            })}
          </div>
        </div>
        <div class="mr-register-form__row mr-register-version-row" data-mr-register-version-row${registrationType === 'new-version' ? '' : ' hidden'}>
          <label class="za-input-label" for="mr-register-version-name">Version Name</label>
          ${textField({
            id: 'mr-register-version-name',
            name: 'mr-register-version-name',
            value: versionName,
            label: 'Version name',
            placeholder: 'v1',
          })}
        </div>
        <div class="mr-register-form__row">
          <label class="za-input-label" for="mr-register-description">Description <span aria-hidden="true">*</span></label>
          ${registerTextareaField({
            id: 'mr-register-description',
            name: 'mr-register-description',
            value: description,
            label: 'Description',
            placeholder: 'Large Input text box',
            rows: 4,
          })}
        </div>
        <div class="mr-register-form__row mr-register-tags-row">
          <div class="mr-register-tags-row__inline">
            <span class="za-input-label">Tags</span>
            <div class="mr-register-tags" data-mr-register-tags>${registerTagsHtml(tagIds)}</div>
            ${link({ label: 'Add Tags', cls: 'mr-register-add-tag' })}
          </div>
        </div>
      </div>
    </div>`;
}

function getRegisterSourceValue(scope) {
  return scope?.querySelector('input[name="mr-register-source"]:checked')?.value || 'automl';
}

function getRegisterPaneEl(host) {
  return host?.querySelector('.mr-register-pane') || null;
}

/**
 * Register Model — M right pane in page host (Figma 8646:1385).
 * Uses the same host pattern as Create Deployment so the CTA reliably opens.
 * @returns {{ open: Function, close: Function }}
 */
export function initRegisterModelFlow(root) {
  const host = root?.querySelector('[data-mr-register-host]');
  if (!host) {
    console.error('[model-registry] Missing [data-mr-register-host]');
    return { open() {}, close() {} };
  }

  let step = 1;
  let selectedSource = 'automl';
  let selectedAnalysis = '';
  let selectedPick = '';
  let pmmlReady = false;
  let registrationType = 'new-model';
  let selectedTags = [];
  let versionName = 'v1';
  let lastFocus = null;
  let registerAnalysisMenu = null;
  let registerModelMenu = null;
  let registerTagsMenu = null;

  host.innerHTML = rightPane({
    size: 'm',
    title: 'Registration Details',
    description: 'Choose where your model is coming from to begin the registration process.',
    showDescription: true,
    body: registerStep1Body(selectedSource),
    actions: [
      { label: 'Cancel', primary: false },
      { label: 'Next', primary: true },
    ],
    cls: 'mr-register-pane',
  });

  const paneEl = getRegisterPaneEl(host);
  const headerEl = paneEl?.querySelector('.za-right-pane__header');
  if (headerEl && !headerEl.querySelector('.mr-register-wizard-rail')) {
    const rail = document.createElement('div');
    rail.className = 'mr-register-wizard-rail';
    rail.innerHTML = `
      <div class="mr-register-wizard-rail__line" aria-hidden="true"></div>
      <div class="mr-register-wizard-rail__wizard" data-mr-register-wizard></div>
    `;
    headerEl.appendChild(rail);
  }
  paneEl?.classList.add('mr-register-pane--wizard');

  function syncPaneChrome() {
    setPaneChrome({
      title: 'Registration Details',
      description: registerPaneDescription(),
    });
  }

  function updateRegisterWizard() {
    const slot = paneEl?.querySelector('[data-mr-register-wizard]');
    if (!slot) return;
    slot.innerHTML = registerWizardHtml(step);
    initWizard(slot, {
      canActivate: (targetStep) => {
        if (targetStep <= step) return true;
        if (targetStep === 2) return true;
        if (targetStep === 3) {
          if (step === 1) return false;
          return canGoNextFromStep2();
        }
        return false;
      },
      onStep: (targetStep) => goToRegisterStep(targetStep),
    });
  }

  function goToRegisterStep(targetStep) {
    if (targetStep === step) return;

    if (targetStep < step) {
      if (targetStep === 1) showStep1();
      else if (targetStep === 2) showStep2();
      return;
    }

    if (targetStep === 2) {
      if (step === 1) {
        selectedSource = getRegisterSourceValue(paneEl);
        selectedAnalysis = '';
        selectedPick = '';
        pmmlReady = false;
      }
      showStep2();
      return;
    }

    if (targetStep === 3) {
      if (step === 1) {
        selectedSource = getRegisterSourceValue(paneEl);
        const defaults = defaultRegisterStep2Selection(selectedSource);
        selectedAnalysis = defaults.analysisId;
        selectedPick = (selectedSource === 'code-studio' || selectedSource === 'jupyter')
          ? defaults.modelId
          : '';
        showStep2();
        return;
      }
      if (!canGoNextFromStep2()) return;
      showStep3();
    }
  }

  function canGoNextFromStep2() {
    if (selectedSource === 'pmml') return pmmlReady;
    if (selectedSource === 'jupyter') {
      const notebook = getRegisterJupyterNotebook(selectedPick);
      return Boolean(notebook?.hasModel);
    }
    return Boolean(selectedPick);
  }

  function canCompleteRegister() {
    const modelName = paneEl?.querySelector('#mr-register-model-name')?.value?.trim();
    const description = paneEl?.querySelector('#mr-register-description')?.value?.trim();
    const versionOk = registrationType !== 'new-version'
      || Boolean(paneEl?.querySelector('#mr-register-version-name')?.value?.trim());
    return Boolean(modelName && description && versionOk);
  }

  function setPrimaryLabel(label) {
    const primary = paneEl?.querySelector('.za-right-pane__footer .za-btn--primary .za-btn__label');
    if (primary) primary.textContent = label;
  }

  function setPrimaryDisabled(disabled) {
    const primary = paneEl?.querySelector('.za-right-pane__footer .za-btn--primary');
    if (primary) primary.disabled = disabled;
  }

  function syncFooter() {
    if (step === 1) {
      setPrimaryLabel('Next');
      setPrimaryDisabled(false);
    } else if (step === 2) {
      setPrimaryLabel('Next');
      setPrimaryDisabled(!canGoNextFromStep2());
    } else {
      setPrimaryLabel('Next');
      setPrimaryDisabled(!canCompleteRegister());
    }
  }

  function setPaneChrome({ title, description }) {
    const titleEl = paneEl?.querySelector('.za-right-pane__title');
    const descEl = paneEl?.querySelector('.za-right-pane__desc');
    if (titleEl) titleEl.textContent = title;
    if (descEl) {
      descEl.textContent = description;
      descEl.hidden = !description;
    }
  }

  function wireRegisterStep1() {
    wireTypeCardGrid(paneEl, 'mr-register-source');
    paneEl?.querySelectorAll('.za-type-card').forEach((cardEl) => {
      cardEl.addEventListener('click', () => {
        selectedSource = cardEl.dataset.typeCard || selectedSource;
      });
    });
  }

  function refreshRegisterTrainedTable() {
    const tableHost = paneEl?.querySelector('[data-mr-register-trained-table]');
    const analysis = getRegisterAnalysis(selectedSource, selectedAnalysis);
    if (!tableHost || !analysis) return;
    tableHost.innerHTML = registerTrainedModelsTableHtml(analysis.models, { selectedId: selectedPick });
    wireRegisterTrainedRows();
  }

  function selectRegisterAnalysis(analysisId) {
    selectedAnalysis = analysisId;
    const analysis = getRegisterAnalysis(selectedSource, analysisId);
    selectedPick = '';
    const input = paneEl?.querySelector('[data-mr-register-analysis] input');
    if (input && analysis) input.value = analysis.label;
    refreshRegisterTrainedTable();
    syncFooter();
  }

  function selectRegisterPick(pickId) {
    selectedPick = pickId;
    paneEl?.querySelectorAll('input[name="mr-register-trained"]').forEach((input) => {
      input.checked = input.value === pickId;
    });
    paneEl?.querySelectorAll('.mr-register-trained-row').forEach((row) => {
      row.classList.toggle('is-selected', row.dataset.registerTrained === pickId);
    });
    syncFooter();
  }

  function wireRegisterTrainedRows() {
    paneEl?.querySelectorAll('.mr-register-trained-row').forEach((rowEl) => {
      const pickId = rowEl.dataset.registerTrained;
      const activate = () => selectRegisterPick(pickId);
      rowEl.addEventListener('click', (e) => {
        if (e.target.closest('.za-radio')) return;
        activate();
      });
      rowEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });
      rowEl.querySelector('.za-radio__input')?.addEventListener('change', () => {
        if (rowEl.querySelector('.za-radio__input')?.checked) activate();
      });
    });
  }

  function wireRegisterAnalysisDropdown(sourceId) {
    const wrap = paneEl?.querySelector('[data-mr-register-analysis] .za-input-field');
    const input = wrap?.querySelector('input');
    const analyses = getRegisterAnalyses(sourceId);
    if (!wrap || !input || !analyses.length) return;

    registerAnalysisMenu?.el?.remove();
    const menuBoundary = paneEl?.querySelector('.za-right-pane__body');
    registerAnalysisMenu = markRegisterMenu(createDropdownMenu(
      analyses.map((analysis) => ({
        label: analysis.label,
        id: analysis.id,
        onClick: () => selectRegisterAnalysis(analysis.id),
      })),
      {
        showSearch: true,
        searchPlaceholder: 'Search analyses…',
      },
    ), menuBoundary);

    const open = (event) => {
      event.preventDefault();
      event.stopPropagation();
      registerAnalysisMenu.toggle(wrap);
    };

    wrap.addEventListener('click', open);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') open(event);
    });
  }

  function refreshRegisterNotebookPreview() {
    const host = paneEl?.querySelector('[data-mr-register-notebook-preview]');
    const badge = paneEl?.querySelector('[data-mr-register-notebook-badge]');
    const notebook = getRegisterJupyterNotebook(selectedPick);
    if (!host || !notebook) return;
    host.innerHTML = registerNotebookPreviewNote(notebook);
    if (badge) badge.innerHTML = registerNotebookFieldStatus(notebook);
  }

  function selectRegisterNotebook(notebookId) {
    selectedPick = notebookId;
    const notebook = getRegisterJupyterNotebook(notebookId);
    const input = paneEl?.querySelector('[data-mr-register-notebook] input');
    if (input && notebook) input.value = notebook.label;
    refreshRegisterNotebookPreview();
    syncFooter();
  }

  function wireRegisterJupyterStep2() {
    const wrap = paneEl?.querySelector('[data-mr-register-notebook] .za-input-field');
    const input = wrap?.querySelector('input');
    const notebooks = getRegisterJupyterNotebooks();
    if (!wrap || !input || !notebooks.length) return;

    registerAnalysisMenu?.el?.remove();
    const menuBoundary = paneEl?.querySelector('.za-right-pane__body');
    registerAnalysisMenu = markRegisterMenu(createDropdownMenu(
      notebooks.map((notebook) => ({
        label: notebook.label,
        id: notebook.id,
        secondary: registerNotebookStatusLabel(notebook),
        onClick: () => selectRegisterNotebook(notebook.id),
      })),
      {
        showSearch: true,
        searchPlaceholder: 'Search notebooks…',
      },
    ), menuBoundary);
    registerAnalysisMenu.el.classList.add('mr-register-notebook-menu');
    registerAnalysisMenu.el.querySelectorAll('[data-id]').forEach((row) => {
      const notebook = getRegisterJupyterNotebook(row.dataset.id);
      const secondary = row.querySelector('.popup-menu__secondary');
      if (secondary && notebook) {
        secondary.innerHTML = registerNotebookFieldStatus(notebook);
        secondary.classList.add('mr-register-notebook-menu__status');
      }
    });

    const open = (event) => {
      event.preventDefault();
      event.stopPropagation();
      registerAnalysisMenu.toggle(wrap);
    };

    wrap.addEventListener('click', open);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') open(event);
    });
  }

  function refreshRegisterScriptPreview() {
    const host = paneEl?.querySelector('[data-mr-register-script-preview]');
    const script = getRegisterCodeStudioScript(selectedPick);
    if (!host || !script) return;
    host.innerHTML = registerScriptPreviewNote(script);
  }

  function selectRegisterScript(scriptId) {
    selectedPick = scriptId;
    const script = getRegisterCodeStudioScript(scriptId);
    const input = paneEl?.querySelector('[data-mr-register-script] input');
    if (input && script) input.value = script.label;
    refreshRegisterScriptPreview();
    syncFooter();
  }

  function wireRegisterCodeStudioStep2() {
    const wrap = paneEl?.querySelector('[data-mr-register-script] .za-input-field');
    const input = wrap?.querySelector('input');
    const scripts = getRegisterCodeStudioScripts();
    if (!wrap || !input || !scripts.length) return;

    registerAnalysisMenu?.el?.remove();
    const menuBoundary = paneEl?.querySelector('.za-right-pane__body');
    registerAnalysisMenu = markRegisterMenu(createDropdownMenu(
      scripts.map((script) => ({
        label: script.label,
        id: script.id,
        onClick: () => selectRegisterScript(script.id),
      })),
      {
        showSearch: true,
        searchPlaceholder: 'Search scripts…',
      },
    ), menuBoundary);

    const open = (event) => {
      event.preventDefault();
      event.stopPropagation();
      registerAnalysisMenu.toggle(wrap);
    };

    wrap.addEventListener('click', open);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') open(event);
    });
  }

  function wireRegisterStep2(sourceId) {
    if (sourceId === 'pmml') {
      const uploadEl = paneEl?.querySelector('#mr-register-pmml-upload');
      initUploadDropzone(uploadEl, {
        onSelect: () => {
          pmmlReady = true;
          syncFooter();
        },
      });
      return;
    }

    if (sourceId === 'code-studio') {
      wireRegisterCodeStudioStep2();
      return;
    }

    if (sourceId === 'jupyter') {
      wireRegisterJupyterStep2();
      return;
    }

    if (!getRegisterAnalyses(sourceId).length) return;

    wireRegisterAnalysisDropdown(sourceId);
    wireRegisterTrainedRows();
  }

  function wireRegisterModelDropdown(defaultValue = '') {
    const wrap = paneEl?.querySelector('[data-mr-register-model-name] .za-input-field');
    const input = wrap?.querySelector('input');
    if (!wrap || !input) return;

    registerModelMenu?.el?.remove();
    const menuBoundary = paneEl?.querySelector('.za-right-pane__body');
    registerModelMenu = markRegisterMenu(createDropdownMenu(
      REGISTER_REGISTRY_MODELS.map((label) => ({
        label,
        onClick: () => {
          input.value = label;
          syncFooter();
        },
      })),
    ), menuBoundary);

    if (defaultValue) input.value = defaultValue;

    const open = (event) => {
      event.preventDefault();
      event.stopPropagation();
      registerModelMenu.toggle(wrap);
    };

    wrap.addEventListener('click', open);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') open(event);
    });
  }

  function renderRegisterTags() {
    const host = paneEl?.querySelector('[data-mr-register-tags]');
    if (!host) return;
    host.innerHTML = registerTagsHtml(selectedTags);
  }

  function syncRegisterTagsMenuCheckboxes() {
    registerTagsMenu?.el?.querySelectorAll('[data-id]').forEach((row) => {
      const id = row.dataset.id;
      const cb = row.querySelector('.za-checkbox__input');
      if (!cb || !id) return;
      const checked = selectedTags.includes(id);
      cb.checked = checked;
      row.setAttribute('aria-checked', checked ? 'true' : 'false');
    });
  }

  function wireRegisterTagsMenu() {
    registerTagsMenu?.el?.remove();
    const menuBoundary = paneEl?.querySelector('.za-right-pane__body');
    registerTagsMenu = markRegisterMenu(createPopupMenu({
      heading: '',
      showSearch: true,
      searchPlaceholder: 'Search tag',
      actionButtons: false,
      width: 260,
      items: REGISTER_TAG_OPTIONS.map((opt) => ({
        variant: 'data',
        id: opt.id,
        label: opt.label,
        showCheckbox: true,
        checked: selectedTags.includes(opt.id),
        showIcon: true,
        iconHtml: registerTagMenuSwatch(opt.swatch),
      })),
    }), menuBoundary, { matchWidth: false });

    registerTagsMenu.el.querySelectorAll('.popup-menu__list .za-checkbox__input').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = cb.closest('[data-id]')?.dataset.id;
        if (!id) return;
        if (cb.checked) {
          if (!selectedTags.includes(id)) selectedTags.push(id);
        } else {
          selectedTags = selectedTags.filter((t) => t !== id);
        }
        cb.closest('[role="menuitemcheckbox"]')
          ?.setAttribute('aria-checked', cb.checked ? 'true' : 'false');
        renderRegisterTags();
      });
    });

    paneEl?.querySelector('.mr-register-add-tag')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      syncRegisterTagsMenuCheckboxes();
      registerTagsMenu.toggle(e.currentTarget);
    });
  }

  function syncRegisterVersionRowVisibility() {
    registrationType = paneEl?.querySelector('input[name="mr-register-type"]:checked')?.value
      || registrationType;
    const versionRow = paneEl?.querySelector('[data-mr-register-version-row]');
    if (versionRow) versionRow.hidden = registrationType !== 'new-version';
  }

  function wireRegisterStep3({ modelName = '' } = {}) {
    wireRegisterModelDropdown(modelName);
    paneEl?.querySelector('#mr-register-description')?.addEventListener('input', () => syncFooter());
    paneEl?.querySelector('#mr-register-model-name')?.addEventListener('input', () => syncFooter());
    const versionInput = paneEl?.querySelector('#mr-register-version-name');
    if (versionInput) {
      versionInput.value = versionName;
      versionInput.addEventListener('input', () => {
        versionName = versionInput.value;
        syncFooter();
      });
    }
    paneEl?.querySelectorAll('input[name="mr-register-type"]').forEach((input) => {
      input.addEventListener('change', () => {
        syncRegisterVersionRowVisibility();
        syncFooter();
      });
    });
    syncRegisterVersionRowVisibility();
    wireRegisterTagsMenu();
  }

  function showStep1() {
    step = 1;
    syncPaneChrome();
    const bodyEl = paneEl?.querySelector('.za-right-pane__body');
    if (bodyEl) bodyEl.innerHTML = registerStep1Body(selectedSource);
    wireRegisterStep1();
    updateRegisterWizard();
    syncFooter();
  }

  function showStep2() {
    step = 2;
    syncPaneChrome();
    if (selectedSource === 'code-studio' || selectedSource === 'jupyter') {
      if (!selectedPick) {
        const defaults = defaultRegisterStep2Selection(selectedSource);
        selectedPick = defaults.modelId;
      }
    } else if (selectedSource !== 'pmml' && !selectedAnalysis) {
      const defaults = defaultRegisterStep2Selection(selectedSource);
      selectedAnalysis = defaults.analysisId;
    }
    const bodyEl = paneEl?.querySelector('.za-right-pane__body');
    if (bodyEl) {
      bodyEl.innerHTML = registerStep2Body(selectedSource, {
        analysisId: selectedAnalysis,
        selectedId: selectedPick,
      });
    }
    wireRegisterStep2(selectedSource);
    updateRegisterWizard();
    syncFooter();
  }

  function showStep3() {
    step = 3;
    syncPaneChrome();
    const analysis = getRegisterAnalysis(selectedSource, selectedAnalysis);
    const modelName = selectedSource === 'pmml'
      ? 'PMML Model'
      : selectedSource === 'code-studio'
        ? (getRegisterCodeStudioScript(selectedPick)?.label || '')
        : selectedSource === 'jupyter'
          ? (getRegisterJupyterNotebook(selectedPick)?.label || '')
          : (analysis?.label || getRegisterTrainedModel(selectedSource, selectedAnalysis, selectedPick)?.name || '');
    const bodyEl = paneEl?.querySelector('.za-right-pane__body');
    if (bodyEl) {
      bodyEl.innerHTML = registerStep3Body({
        registrationType,
        modelName,
        description: '',
        tagIds: selectedTags,
        versionName,
      });
    }
    wireRegisterStep3({ modelName });
    updateRegisterWizard();
    syncFooter();
  }

  function resetState() {
          step = 1;
          selectedSource = 'automl';
    selectedAnalysis = '';
          selectedPick = '';
          pmmlReady = false;
    registrationType = 'new-model';
    selectedTags = [];
    versionName = 'v1';
    registerAnalysisMenu?.el?.remove();
    registerAnalysisMenu = null;
    registerModelMenu?.el?.remove();
    registerModelMenu = null;
    registerTagsMenu?.el?.remove();
    registerTagsMenu = null;
  }

  function close() {
    setRightPaneOpen(host, false, {
      paneEl,
      onClosed: () => {
        restoreFocus(lastFocus);
        lastFocus = null;
        resetState();
        showStep1();
      },
    });
  }

  function open() {
    resetState();
    showStep1();
    lastFocus = document.activeElement;
    setRightPaneOpen(host, true, {
      paneEl,
      onOpened: () => requestAnimationFrame(() => focusFirst(paneEl)),
    });
  }

  paneEl?.querySelector('[data-pane-close]')?.addEventListener('click', close);

  const footerBtns = paneEl?.querySelectorAll('.za-right-pane__footer .za-btn') || [];
  footerBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (btn.classList.contains('za-btn--secondary')) {
          close();
        return;
      }
          if (step === 1) {
        selectedSource = getRegisterSourceValue(paneEl);
        selectedAnalysis = '';
            selectedPick = '';
            pmmlReady = false;
        showStep2();
        return;
      }
      if (step === 2) {
        if (!canGoNextFromStep2()) return;
        showStep3();
            return;
          }
          if (!canCompleteRegister()) return;
          showNotification({ text: 'Model registered successfully.', variant: 'success' });
          close();
    });
  });

  wirePaneHostDismiss(host, close);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && host.classList.contains('is-open')) {
      e.preventDefault();
      close();
    }
  });

  wireRegisterStep1();
  updateRegisterWizard();
  syncFooter();

  return { open, close };
}

/* ── Create Deployment side pane ───────────────────────────── */
function deployPaneBody() {
  return `
    <div class="mr-deploy-form">
      <div class="mr-deploy-form__row">
        <label class="za-input-label" for="mr-deploy-name">Deployment Name <span aria-hidden="true">*</span></label>
        ${textField({ id: 'mr-deploy-name', name: 'mr-deploy-name', placeholder: 'Deployment Name', label: 'Deployment name', cls: 'mr-lone-text' })}
        ${deployFieldHint('Deployment name must be unique within this workspace')}
      </div>
      <div class="mr-deploy-form__row">
        <label class="za-input-label" for="mr-deploy-model">Model <span aria-hidden="true">*</span></label>
        <div data-mr-deploy-model>${selectField({ id: 'mr-deploy-model', value: 'Select a model', label: 'Select a model', name: 'mr-deploy-model' })}</div>
      </div>
      <div class="mr-deploy-form__row">
        <label class="za-input-label" for="mr-deploy-version">Model Version <span aria-hidden="true">*</span></label>
        <div data-mr-deploy-version>${selectField({ id: 'mr-deploy-version', value: 'Select a version', label: 'Select a version', name: 'mr-deploy-version', disabled: true })}</div>
        ${deployFieldHint('Version cannot be changed after deployment creation')}
      </div>
      ${deployEnvironmentFieldset({ name: 'mr-deploy-env' })}
      ${deployServerOptionsRow({ name: 'mr-deploy-size', defaultSize: '8 GB' })}
    </div>`;
}

/* ── Run Model (Zoho Analytics Table) right pane ──────────── */

const RUN_MODEL_TABLES = [
  'Customer_Transactions',
  'Sales_Pipeline',
  'Churn_Features',
  'Marketing_Leads',
];

const RUN_MODEL_WRITE_TYPES = [
  'Add Records at the end',
  'Update existing records',
  'Replace all records',
];

const RUN_MODEL_REPEAT = ['Weekly Once', 'Daily Once', 'Monthly Once', 'Hourly'];
const RUN_MODEL_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const RUN_MODEL_HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')} Hrs`);
const RUN_MODEL_MINS = Array.from({ length: 12 }, (_, i) => `${String(i * 5).padStart(2, '0')} Mins`);
const RUN_MODEL_NOTIFY = ['01', '02', '03', '05', '10'];

function runModelPaneBody() {
  return `
    <div class="mr-run-model-form">
      <div class="mr-run-model-form__row">
        <label class="za-input-label" for="mr-run-job-name">Run Job Name</label>
        ${textField({
          id: 'mr-run-job-name',
          name: 'mr-run-job-name',
          label: 'Run Job Name',
          placeholder: 'Enter run job name',
        })}
      </div>

      <hr class="mr-run-model-form__rule" />

      <h3 class="mr-run-model-form__section">Input Configuration</h3>
      <div class="mr-run-model-form__row">
        <label class="za-input-label" for="mr-run-input-table">Input Table</label>
        <div data-mr-run-input-table>
          ${selectField({
            id: 'mr-run-input-table',
            name: 'mr-run-input-table',
            label: 'Input Table',
            value: 'Select a table',
          })}
        </div>
        ${deployFieldHint('Select the table containing input records')}
      </div>

      <hr class="mr-run-model-form__rule" />

      <h3 class="mr-run-model-form__section">Output Configuration</h3>
      <fieldset class="mr-deploy-form__fieldset">
        <legend class="sr-only">Output mode</legend>
        <div class="mr-deploy-form__radios" role="radiogroup" aria-label="Output mode">
          ${radio({
            name: 'mr-run-output-mode',
            label: 'Append to existing table',
            value: 'append',
            checked: true,
          })}
          ${radio({
            name: 'mr-run-output-mode',
            label: 'Create New Table',
            value: 'create',
          })}
        </div>
      </fieldset>

      <div class="mr-run-model-form__row">
        <label class="za-input-label" for="mr-run-output-name">Output Table Name</label>
        ${textField({
          id: 'mr-run-output-name',
          name: 'mr-run-output-name',
          label: 'Output Table Name',
          placeholder: 'Enter new table name',
        })}
        ${deployFieldHint('Predictions will be written to this table')}
      </div>

      <div class="mr-run-model-form__row">
        <label class="za-input-label" for="mr-run-pred-col">Prediction Column Name</label>
        ${textField({
          id: 'mr-run-pred-col',
          name: 'mr-run-pred-col',
          label: 'Prediction Column Name',
          placeholder: 'Prediction',
          value: 'Prediction',
        })}
      </div>

      <div class="mr-run-model-form__row">
        <label class="za-input-label" for="mr-run-write-type">Write Type</label>
        <div data-mr-run-write-type>
          ${selectField({
            id: 'mr-run-write-type',
            name: 'mr-run-write-type',
            label: 'Write Type',
            value: 'Add Records at the end',
          })}
        </div>
      </div>

      <hr class="mr-run-model-form__rule" />

      <div class="mr-run-model-schedule">
        <button type="button" class="mr-run-model-schedule__toggle"
                data-mr-run-schedule-toggle
                aria-expanded="true"
                aria-controls="mr-run-schedule-body">
          <span class="mr-run-model-schedule__caret" aria-hidden="true"></span>
          <span class="mr-run-model-schedule__title">Schedule Setting</span>
        </button>
        <div class="mr-run-model-schedule__body" id="mr-run-schedule-body" data-mr-run-schedule-body>
          <div class="mr-run-model-form__row mr-run-model-form__row--half">
            <label class="za-input-label" for="mr-run-repeat">Repeat</label>
            <div data-mr-run-repeat>
              ${selectField({
                id: 'mr-run-repeat',
                name: 'mr-run-repeat',
                label: 'Repeat',
                value: 'Weekly Once',
              })}
            </div>
          </div>

          <div class="mr-run-model-form__row mr-run-model-form__row--half">
            <label class="za-input-label" for="mr-run-perform">Perform Every</label>
            <div data-mr-run-perform>
              ${selectField({
                id: 'mr-run-perform',
                name: 'mr-run-perform',
                label: 'Perform Every',
                value: 'Sunday',
              })}
            </div>
          </div>

          <div class="mr-run-model-form__row">
            <span class="za-input-label" id="mr-run-time-label">
              Time <span class="mr-run-model-form__label-meta">(IST Timezone)</span>
            </span>
            <div class="mr-run-model-form__time" role="group" aria-labelledby="mr-run-time-label">
              <div data-mr-run-hrs>
                ${selectField({
                  id: 'mr-run-hrs',
                  name: 'mr-run-hrs',
                  label: 'Hours',
                  value: '00 Hrs',
                })}
              </div>
              <div data-mr-run-mins>
                ${selectField({
                  id: 'mr-run-mins',
                  name: 'mr-run-mins',
                  label: 'Minutes',
                  value: '00 Mins',
                })}
              </div>
            </div>
            ${link({ label: 'Change Timezone', href: '#', cls: 'mr-run-model-form__tz-link' })}
          </div>

          <hr class="mr-run-model-form__rule" />

          <div class="mr-run-model-form__row">
            <label class="za-input-label" for="mr-run-notify">Notify me after every</label>
            <div class="mr-run-model-form__notify">
              <div class="mr-run-model-form__notify-select" data-mr-run-notify>
                ${selectField({
                  id: 'mr-run-notify',
                  name: 'mr-run-notify',
                  label: 'Notify after sync failures',
                  value: '05',
                })}
              </div>
              <span class="mr-run-model-form__notify-suffix">Sync Failure(s)</span>
            </div>
            <p class="mr-run-model-form__mail-note">
              ${icon('ZA-help', { size: 16 })}
              <span>Notification will be mailed to - keerthanasekar.s@zohocorp.com</span>
            </p>
          </div>
        </div>
      </div>
    </div>`;
}

function wireSelectDropdown(wrap, options) {
  const field = wrap?.querySelector('.za-input-field') || wrap;
  const input = field?.querySelector('input');
  if (!field || !input) return;
  const menu = createDropdownMenu(
    options.map((label) => ({
      label,
      onClick: () => { input.value = label; },
    })),
  );
  menu.el.classList.add('mr-deploy-menu');
  field.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    menu.toggle(field);
  });
}

export function initRunModelPaneFlow(root) {
  const host = root.querySelector('[data-mr-run-model-host]');
  if (!host) return { open() {}, close() {} };

  host.innerHTML = rightPane({
    size: 'm',
    title: 'Run Model',
    description: 'Run Predictions on an existing Zoho Analytics table and write results back.',
    body: runModelPaneBody(),
    actions: [
      { label: 'Cancel', primary: false },
      { label: 'Save', primary: false },
      { label: 'Save & Run', primary: true },
    ],
    cls: 'mr-run-model-pane',
  });

  const pane = host.querySelector('.mr-run-model-pane');
  let lastFocus = null;

  const setOpen = (next) => {
    if (next) lastFocus = document.activeElement;
    setRightPaneOpen(host, next, {
      paneEl: pane,
      onOpened: () => requestAnimationFrame(() => focusFirst(pane)),
      onClosed: () => {
        restoreFocus(lastFocus);
        lastFocus = null;
      },
    });
  };

  const close = () => setOpen(false);

  const resetForm = () => {
    const jobName = pane?.querySelector('#mr-run-job-name');
    if (jobName) jobName.value = '';
    const inputTable = pane?.querySelector('[data-mr-run-input-table] input');
    if (inputTable) inputTable.value = 'Select a table';
    const outputName = pane?.querySelector('#mr-run-output-name');
    if (outputName) outputName.value = '';
    const predCol = pane?.querySelector('#mr-run-pred-col');
    if (predCol) predCol.value = 'Prediction';
    const writeType = pane?.querySelector('[data-mr-run-write-type] input');
    if (writeType) writeType.value = 'Add Records at the end';
    pane?.querySelectorAll('input[name="mr-run-output-mode"]').forEach((el) => {
      el.checked = el.value === 'append';
    });
    const repeat = pane?.querySelector('[data-mr-run-repeat] input');
    if (repeat) repeat.value = 'Weekly Once';
    const perform = pane?.querySelector('[data-mr-run-perform] input');
    if (perform) perform.value = 'Sunday';
    const hrs = pane?.querySelector('[data-mr-run-hrs] input');
    if (hrs) hrs.value = '00 Hrs';
    const mins = pane?.querySelector('[data-mr-run-mins] input');
    if (mins) mins.value = '00 Mins';
    const notify = pane?.querySelector('[data-mr-run-notify] input');
    if (notify) notify.value = '05';
    const scheduleToggle = pane?.querySelector('[data-mr-run-schedule-toggle]');
    const scheduleBody = pane?.querySelector('[data-mr-run-schedule-body]');
    if (scheduleToggle && scheduleBody) {
      scheduleToggle.setAttribute('aria-expanded', 'true');
      scheduleBody.hidden = false;
    }
  };

  const open = () => {
    resetForm();
    setOpen(true);
  };

  host.querySelector('.za-right-pane__close')?.addEventListener('click', close);

  const footerBtns = host.querySelectorAll('.za-right-pane__footer .za-btn');
  footerBtns[0]?.addEventListener('click', close);
  footerBtns[1]?.addEventListener('click', () => {
    showNotification({ text: 'Run job saved.', variant: 'success' });
    close();
  });
  footerBtns[2]?.addEventListener('click', () => {
    showNotification({ text: 'Run job saved and started.', variant: 'success' });
    close();
  });
  wirePaneHostDismiss(host, close);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && host.classList.contains('is-open')) close();
  });

  pane?.querySelector('[data-mr-run-schedule-toggle]')?.addEventListener('click', () => {
    const toggleBtn = pane.querySelector('[data-mr-run-schedule-toggle]');
    const body = pane.querySelector('[data-mr-run-schedule-body]');
    if (!toggleBtn || !body) return;
    const openNext = toggleBtn.getAttribute('aria-expanded') !== 'true';
    toggleBtn.setAttribute('aria-expanded', String(openNext));
    body.hidden = !openNext;
  });

  pane?.querySelector('.mr-run-model-form__tz-link')?.addEventListener('click', (e) => {
    e.preventDefault();
    showNotification({ text: 'Timezone picker coming soon.', variant: 'default' });
  });

  wireSelectDropdown(pane?.querySelector('[data-mr-run-input-table]'), RUN_MODEL_TABLES);
  wireSelectDropdown(pane?.querySelector('[data-mr-run-write-type]'), RUN_MODEL_WRITE_TYPES);
  wireSelectDropdown(pane?.querySelector('[data-mr-run-repeat]'), RUN_MODEL_REPEAT);
  wireSelectDropdown(pane?.querySelector('[data-mr-run-perform]'), RUN_MODEL_DAYS);
  wireSelectDropdown(pane?.querySelector('[data-mr-run-hrs]'), RUN_MODEL_HOURS);
  wireSelectDropdown(pane?.querySelector('[data-mr-run-mins]'), RUN_MODEL_MINS);
  wireSelectDropdown(pane?.querySelector('[data-mr-run-notify]'), RUN_MODEL_NOTIFY);

  return { open, close };
}

/* ── External File – Predict right pane ───────────────────── */

function externalFilePredictPaneBody() {
  return `
    <div class="mr-run-model-form mr-ext-file-form">
      <div class="mr-run-model-form__row">
        <label class="za-input-label" for="mr-ext-batch-name">Batch Name</label>
        ${textField({
          id: 'mr-ext-batch-name',
          name: 'mr-ext-batch-name',
          label: 'Batch Name',
          placeholder: 'Enter batch name',
        })}
      </div>

      <h3 class="mr-run-model-form__section">Input Configuration</h3>

      <div class="mr-ext-file-upload" data-mr-ext-file-upload>
        <div class="mr-ext-file-upload__zone" data-mr-ext-file-zone tabindex="0"
             role="button" aria-label="Upload file">
          <p class="mr-ext-file-upload__action">
            ${link({ label: 'Click to upload', href: '#', cls: 'mr-ext-file-upload__link' })}
            <span> or drag and drop</span>
          </p>
          <p class="mr-ext-file-upload__hint">Maximum file size 100MB</p>
        </div>
        <input type="file" class="sr-only" data-mr-ext-file-input
               accept=".csv,.xlsx,.xls,.json,.txt" tabindex="-1" />
        <p class="mr-ext-file-upload__file" data-mr-ext-file-name hidden></p>
      </div>

      <div class="mr-ext-file-form__options">
        <div class="mr-ext-file-form__option-block">
          ${checkbox({
            id: 'mr-ext-feat-1',
            name: 'mr-ext-feat-1',
            label: 'Include additional feature values',
            checked: true,
          })}
          <div class="mr-deploy-form__radios mr-ext-file-form__radios"
               role="radiogroup" aria-label="Feature selection"
               data-mr-ext-feature-radios>
            ${radio({
              name: 'mr-ext-feature-mode',
              label: 'All Features',
              value: 'all',
              checked: true,
            })}
            ${radio({
              name: 'mr-ext-feature-mode',
              label: 'Specified Features',
              value: 'specified',
            })}
          </div>
        </div>
        ${checkbox({
          id: 'mr-ext-feat-2',
          name: 'mr-ext-feat-2',
          label: 'Include additional feature values',
          checked: true,
        })}
        ${checkbox({
          id: 'mr-ext-feat-3',
          name: 'mr-ext-feat-3',
          label: 'Include additional feature values',
          checked: true,
        })}
      </div>
    </div>`;
}

export function initExternalFilePredictPaneFlow(root) {
  const host = root.querySelector('[data-mr-external-file-host]');
  if (!host) return { open() {}, close() {} };

  host.innerHTML = rightPane({
    size: 'm',
    title: 'External File - Predict',
    description: 'Make predictions on external data or download recent results.',
    body: externalFilePredictPaneBody(),
    actions: [
      { label: 'Cancel', primary: false },
      { label: 'Make Predictions', primary: true },
    ],
    cls: 'mr-ext-file-pane',
  });

  const pane = host.querySelector('.mr-ext-file-pane');
  let lastFocus = null;
  let selectedFile = null;

  const setOpen = (next) => {
    if (next) lastFocus = document.activeElement;
    setRightPaneOpen(host, next, {
      paneEl: pane,
      onOpened: () => requestAnimationFrame(() => focusFirst(pane)),
      onClosed: () => {
        restoreFocus(lastFocus);
        lastFocus = null;
      },
    });
  };

  const close = () => setOpen(false);

  const fileNameEl = pane?.querySelector('[data-mr-ext-file-name]');
  const fileInput = pane?.querySelector('[data-mr-ext-file-input]');
  const zone = pane?.querySelector('[data-mr-ext-file-zone]');
  const feat1 = pane?.querySelector('#mr-ext-feat-1');
  const featureRadios = pane?.querySelector('[data-mr-ext-feature-radios]');

  const syncFeatureRadios = () => {
    const enabled = !!feat1?.checked;
    if (featureRadios) featureRadios.hidden = !enabled;
    featureRadios?.querySelectorAll('input[type="radio"]').forEach((el) => {
      el.disabled = !enabled;
    });
  };

  const setFile = (file) => {
    selectedFile = file || null;
    if (!fileNameEl) return;
    if (file) {
      fileNameEl.hidden = false;
      fileNameEl.textContent = file.name;
    } else {
      fileNameEl.hidden = true;
      fileNameEl.textContent = '';
    }
  };

  const resetForm = () => {
    const batch = pane?.querySelector('#mr-ext-batch-name');
    if (batch) batch.value = '';
    if (fileInput) fileInput.value = '';
    setFile(null);
    if (feat1) feat1.checked = true;
    const feat2 = pane?.querySelector('#mr-ext-feat-2');
    if (feat2) feat2.checked = true;
    const feat3 = pane?.querySelector('#mr-ext-feat-3');
    if (feat3) feat3.checked = true;
    pane?.querySelectorAll('input[name="mr-ext-feature-mode"]').forEach((el) => {
      el.checked = el.value === 'all';
    });
    syncFeatureRadios();
  };

  const open = () => {
    resetForm();
    setOpen(true);
  };

  const pickFile = () => fileInput?.click();

  zone?.addEventListener('click', (e) => {
    if (e.target.closest('.mr-ext-file-upload__link')) {
      e.preventDefault();
    }
    pickFile();
  });

  zone?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pickFile();
    }
  });

  pane?.querySelector('.mr-ext-file-upload__link')?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    pickFile();
  });

  fileInput?.addEventListener('change', () => {
    setFile(fileInput.files?.[0] || null);
  });

  zone?.addEventListener('dragover', (e) => {
    e.preventDefault();
    zone.classList.add('is-dragover');
  });
  zone?.addEventListener('dragleave', () => {
    zone.classList.remove('is-dragover');
  });
  zone?.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('is-dragover');
    const file = e.dataTransfer?.files?.[0];
    if (file) setFile(file);
  });

  feat1?.addEventListener('change', syncFeatureRadios);

  host.querySelector('.za-right-pane__close')?.addEventListener('click', close);
  const footerBtns = host.querySelectorAll('.za-right-pane__footer .za-btn');
  footerBtns[0]?.addEventListener('click', close);
  footerBtns[1]?.addEventListener('click', () => {
    showNotification({
      text: selectedFile
        ? `Predictions started for ${selectedFile.name}.`
        : 'Predictions started.',
      variant: 'success',
    });
    close();
  });
  wirePaneHostDismiss(host, close);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && host.classList.contains('is-open')) close();
  });

  syncFeatureRadios();

  return { open, close };
}

/* ── External API – Predict right pane ────────────────────── */

const EXT_API_SECRET = 'zoho_api_key_1234567890abcdef';
const EXT_API_SECRET_MASK = '••••••••••••••••••••••••';

function externalApiSnippet({
  predictionType = 'batch',
  iface = 'cli',
  platform = 'mac',
  showSecrets = true,
} = {}) {
  const key = showSecrets ? EXT_API_SECRET : EXT_API_SECRET_MASK;
  const path = predictionType === 'realtime'
    ? '/analytics/v2/deployments/1-1-1/predict/realtime'
    : '/analytics/v2/deployments/1-1-1/predict/batch';
  const body = predictionType === 'realtime'
    ? `{
  "instances": [
    { "age": 42, "tenure": 24, "monthly_charges": 79.9 }
  ]
}`
    : `{
  "input_file": "s3://my-bucket/input.csv",
  "output_file": "s3://my-bucket/output.csv",
  "batch_size": 1000
}`;

  if (iface === 'http') {
    return `POST ${path} HTTP/1.1
Host: api.zoho.com
Authorization: Bearer ${key}
Content-Type: application/json

${body}`;
  }

  if (iface === 'api-client') {
    return `import requests

url = "https://api.zoho.com${path}"
headers = {
  "Authorization": f"Bearer ${key}",
  "Content-Type": "application/json",
}
payload = ${body}

response = requests.post(url, headers=headers, json=payload)
print(response.json())`;
  }

  const shell = platform === 'windows' ? 'curl.exe' : 'curl';
  const cont = platform === 'windows' ? '^' : '\\';
  return `${shell} -X POST "https://api.zoho.com${path}" ${cont}
  -H "Authorization: Bearer ${key}" ${cont}
  -H "Content-Type: application/json" ${cont}
  -d '${body.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim()}'`;
}

function externalApiPredictPaneBody() {
  return `
    <div class="mr-run-model-form mr-ext-api-form">
      <div class="mr-run-model-form__row">
        <span class="za-input-label" id="mr-ext-api-pred-label">Prediction type</span>
        <div class="mr-deploy-form__radios" role="radiogroup" aria-labelledby="mr-ext-api-pred-label">
          ${radio({ name: 'mr-ext-api-pred', label: 'Batch', value: 'batch', checked: true })}
          ${radio({ name: 'mr-ext-api-pred', label: 'Real-time', value: 'realtime' })}
        </div>
      </div>

      <div class="mr-run-model-form__row">
        <span class="za-input-label" id="mr-ext-api-iface-label">Interface</span>
        <div class="mr-deploy-form__radios" role="radiogroup" aria-labelledby="mr-ext-api-iface-label">
          ${radio({ name: 'mr-ext-api-iface', label: 'CLI', value: 'cli', checked: true })}
          ${radio({ name: 'mr-ext-api-iface', label: 'API Client', value: 'api-client' })}
          ${radio({ name: 'mr-ext-api-iface', label: 'HTTP', value: 'http' })}
        </div>
      </div>

      <div class="mr-run-model-form__row" data-mr-ext-api-platform-row>
        <span class="za-input-label" id="mr-ext-api-platform-label">Platform</span>
        <div class="mr-deploy-form__radios" role="radiogroup" aria-labelledby="mr-ext-api-platform-label">
          ${radio({ name: 'mr-ext-api-platform', label: 'Mac', value: 'mac', checked: true })}
          ${radio({ name: 'mr-ext-api-platform', label: 'Linux', value: 'linux' })}
          ${radio({ name: 'mr-ext-api-platform', label: 'Windows', value: 'windows' })}
        </div>
      </div>

      <div class="mr-ext-api-code" data-mr-ext-api-code>
        <button type="button" class="mr-ext-api-code__copy" data-mr-ext-api-copy aria-label="Copy code">
          ${icon('ZA-Copy', { size: 14 })}
          <span>Copy</span>
        </button>
        <pre class="mr-ext-api-code__pre" data-mr-ext-api-pre tabindex="0"></pre>
      </div>

      ${checkbox({
        id: 'mr-ext-api-secrets',
        name: 'mr-ext-api-secrets',
        label: 'Show Secrets',
        checked: true,
      })}
    </div>`;
}

export function initExternalApiPredictPaneFlow(root) {
  const host = root.querySelector('[data-mr-external-api-host]');
  if (!host) return { open() {}, close() {} };

  host.innerHTML = rightPane({
    size: 'm',
    title: 'External API - Predict',
    description: 'Make predictions using API requests',
    body: externalApiPredictPaneBody(),
    actions: [
      { label: 'Cancel', primary: false },
    ],
    cls: 'mr-ext-api-pane',
  });

  const pane = host.querySelector('.mr-ext-api-pane');
  let lastFocus = null;

  const setOpen = (next) => {
    if (next) lastFocus = document.activeElement;
    setRightPaneOpen(host, next, {
      paneEl: pane,
      onOpened: () => requestAnimationFrame(() => focusFirst(pane)),
      onClosed: () => {
        restoreFocus(lastFocus);
        lastFocus = null;
      },
    });
  };

  const close = () => setOpen(false);

  const preEl = pane?.querySelector('[data-mr-ext-api-pre]');
  const platformRow = pane?.querySelector('[data-mr-ext-api-platform-row]');
  const secretsEl = pane?.querySelector('#mr-ext-api-secrets');

  const readState = () => ({
    predictionType: pane?.querySelector('input[name="mr-ext-api-pred"]:checked')?.value || 'batch',
    iface: pane?.querySelector('input[name="mr-ext-api-iface"]:checked')?.value || 'cli',
    platform: pane?.querySelector('input[name="mr-ext-api-platform"]:checked')?.value || 'mac',
    showSecrets: !!secretsEl?.checked,
  });

  const syncSnippet = () => {
    const state = readState();
    if (platformRow) platformRow.hidden = state.iface !== 'cli';
    if (preEl) preEl.textContent = externalApiSnippet(state);
  };

  const resetForm = () => {
    pane?.querySelectorAll('input[name="mr-ext-api-pred"]').forEach((el) => {
      el.checked = el.value === 'batch';
    });
    pane?.querySelectorAll('input[name="mr-ext-api-iface"]').forEach((el) => {
      el.checked = el.value === 'cli';
    });
    pane?.querySelectorAll('input[name="mr-ext-api-platform"]').forEach((el) => {
      el.checked = el.value === 'mac';
    });
    if (secretsEl) secretsEl.checked = true;
    syncSnippet();
  };

  const open = () => {
    resetForm();
    setOpen(true);
  };

  pane?.querySelectorAll('input[name="mr-ext-api-pred"], input[name="mr-ext-api-iface"], input[name="mr-ext-api-platform"]')
    .forEach((el) => el.addEventListener('change', syncSnippet));
  secretsEl?.addEventListener('change', syncSnippet);

  pane?.querySelector('[data-mr-ext-api-copy]')?.addEventListener('click', async () => {
    const text = preEl?.textContent || '';
    try {
      await navigator.clipboard?.writeText(text);
      showNotification({ text: 'Code copied to clipboard.', variant: 'success' });
    } catch {
      showNotification({ text: 'Unable to copy code.', variant: 'error' });
    }
  });

  host.querySelector('.za-right-pane__close')?.addEventListener('click', close);
  host.querySelector('.za-right-pane__footer .za-btn')?.addEventListener('click', close);
  wirePaneHostDismiss(host, close);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && host.classList.contains('is-open')) close();
  });

  syncSnippet();

  return { open, close };
}

export function initDeployPaneFlow(root, { models = [] } = {}) {
  const host = root.querySelector('[data-mr-deploy-host]');
  if (!host) return { open() {}, close() {} };

  host.innerHTML = rightPane({
    size: 'm',
    title: 'Create Deployment',
    description: 'Create a deployment endpoint for a registered model version',
    body: deployPaneBody(),
    actions: [
      { label: 'Cancel', primary: false },
      { label: 'Create Deployment', primary: true },
    ],
    cls: 'mr-deploy-pane',
  });

  const pane = host.querySelector('.mr-deploy-pane');
  let lastFocus = null;
  let selectedModel = null;
  let editMode = false;

  const titleEl = pane?.querySelector('.za-right-pane__title');
  const descEl = pane?.querySelector('.za-right-pane__desc');
  const primaryBtn = host.querySelector('.za-right-pane__footer .za-btn--primary');
  const primaryLabel = primaryBtn?.querySelector('.za-btn__label');

  const setChrome = ({ title, description, primary }) => {
    if (titleEl) titleEl.textContent = title;
    if (descEl) {
      descEl.textContent = description;
      descEl.hidden = !description;
    }
    if (primaryLabel) primaryLabel.textContent = primary;
  };

  const setOpen = (next) => {
    if (next) lastFocus = document.activeElement;
    setRightPaneOpen(host, next, {
      paneEl: pane,
      onOpened: () => requestAnimationFrame(() => focusFirst(pane)),
      onClosed: () => {
        restoreFocus(lastFocus);
        lastFocus = null;
      },
    });
  };

  const close = () => setOpen(false);

  const nameInput = pane?.querySelector('#mr-deploy-name');
  const modelWrap = pane?.querySelector('[data-mr-deploy-model] .za-input-field');
  const versionWrap = pane?.querySelector('[data-mr-deploy-version] .za-input-field');
  const modelInput = modelWrap?.querySelector('input');
  const versionInput = versionWrap?.querySelector('input');
  const sizeInput = pane?.querySelector('[data-mr-deploy-server-size] input');

  let versionMenuToggle = null;

  const applyModel = (model, versionValue = 'Select a version') => {
    selectedModel = model || null;
    if (modelInput) modelInput.value = model?.name || 'Select a model';
    if (versionInput) versionInput.value = versionValue;
    if (model) {
      versionWrap?.classList.remove('za-input-field--disabled');
      versionInput?.removeAttribute('disabled');
      const versions = model.versionRows?.length
        ? model.versionRows.map((v) => v.version)
        : Array.from({ length: model.versions || 1 }, (_, i) => `v${model.versions - i}`);
      versionMenuToggle = createDropdownMenu(
        versions.map((v) => ({
          label: v,
          onClick: () => { if (versionInput) versionInput.value = v; },
        })),
      );
      versionMenuToggle.el.classList.add('mr-deploy-menu');
    } else {
      versionWrap?.classList.add('za-input-field--disabled');
      versionInput?.setAttribute('disabled', 'disabled');
      versionMenuToggle = null;
    }
  };

  const mapServerConfigToSize = (serverConfig) => {
    const raw = String(serverConfig || '');
    const match = raw.match(/(\d+)\s*GB/i);
    if (match) {
      const label = `${match[1]} GB`;
      if (SERVER_SIZES.includes(label)) return label;
    }
    if (/large/i.test(raw)) return '8 GB';
    if (/medium/i.test(raw)) return '4 GB';
    if (/small/i.test(raw)) return '4 GB';
    return '8 GB';
  };

  const resetForm = () => {
    editMode = false;
    if (nameInput) nameInput.value = '';
    applyModel(null, 'Select a version');
    pane?.querySelectorAll('input[name="mr-deploy-env"]').forEach((radioEl) => {
      radioEl.checked = radioEl.value === 'production';
    });
    if (sizeInput) sizeInput.value = '8 GB';
    setChrome({
      title: 'Create Deployment',
      description: 'Create a deployment endpoint for a registered model version',
      primary: 'Create Deployment',
    });
  };

  const applyPrefill = (prefill) => {
    if (!prefill) {
      resetForm();
      return;
    }
    editMode = true;
    if (nameInput) nameInput.value = prefill.name || '';
    const model = models.find((m) => m.name === prefill.model) || null;
    applyModel(model, prefill.version || 'Select a version');
    const env = String(prefill.environment || 'production').toLowerCase();
    pane?.querySelectorAll('input[name="mr-deploy-env"]').forEach((radioEl) => {
      radioEl.checked = radioEl.value === env;
    });
    if (sizeInput) sizeInput.value = mapServerConfigToSize(prefill.serverConfig);
    setChrome({
      title: 'Edit Deployment',
      description: 'Update this deployment endpoint settings',
      primary: 'Save',
    });
  };

  const open = (prefill) => {
    applyPrefill(prefill || null);
    setOpen(true);
  };

  host.querySelector('.za-right-pane__close')?.addEventListener('click', close);
  host.querySelector('.za-right-pane__footer .za-btn--secondary')?.addEventListener('click', close);
  wirePaneHostDismiss(host, close);

  primaryBtn?.addEventListener('click', () => {
    showNotification({
      text: editMode ? 'Deployment updated successfully.' : 'Deployment created successfully.',
      variant: 'success',
    });
    close();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && host.classList.contains('is-open')) close();
  });

  const modelMenu = createDropdownMenu(
    models.map((m) => ({
      label: m.name,
      onClick: () => {
        applyModel(m, 'Select a version');
      },
    })),
  );
  modelMenu.el.classList.add('mr-deploy-menu');

  modelWrap?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    modelMenu.toggle(modelWrap);
  });

  versionWrap?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (selectedModel && versionMenuToggle) {
      versionMenuToggle.toggle(versionWrap);
    }
  });

  wireServerSizeDropdown(pane);

  root.querySelector('[data-mr-action="deployments"]')?.addEventListener('click', () => open());

  return { open, close };
}

/* ── Version actions: Deploy / Retrain / Details / Delete ─── */

function nextVersionLabel(model) {
  const nums = (model?.versionRows || [])
    .map((v) => Number(String(v.version).replace(/^v/i, '')))
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length ? Math.max(...nums) : model?.versions || 0) + 1;
  return `v${next}`;
}

function deployVersionPaneBody({ modelName, version, statusLabel }) {
  const versionStatusLabel = statusLabel === 'Deployed' ? 'Active' : statusLabel || 'Ready';
  return `
    <div class="mr-deploy-form">
      <div class="mr-deploy-form__row">
        <label class="za-input-label" for="mr-deploy-ver-name">Deployment Name <span aria-hidden="true">*</span></label>
        ${textField({
          id: 'mr-deploy-ver-name',
          name: 'mr-deploy-ver-name',
          value: `${modelName} - Prod`,
          label: 'Deployment name',
          cls: 'mr-lone-text',
        })}
        ${deployFieldHint('Deployment name must be unique within this workspace')}
      </div>
      <div class="mr-deploy-form__row">
        <label class="za-input-label" for="mr-deploy-ver-model">Model <span aria-hidden="true">*</span></label>
        ${selectField({
          id: 'mr-deploy-ver-model',
          value: modelName,
          label: 'Model',
          name: 'mr-deploy-ver-model',
          disabled: true,
        })}
        ${deployFieldHint('Model is preselected from context')}
      </div>
      <div class="mr-deploy-form__row">
        <label class="za-input-label" for="mr-deploy-ver-version">Model Version <span aria-hidden="true">*</span></label>
        <div class="mr-deploy-version-select">
          ${selectField({
            id: 'mr-deploy-ver-version',
            value: version,
            label: 'Model version',
            name: 'mr-deploy-ver-version',
            disabled: true,
          })}
          <div class="mr-deploy-version-select__badge">
            ${status({
              status: versionStatusLabel === 'Active' || statusLabel === 'Deployed' ? 'success' : 'progress',
              label: versionStatusLabel,
              showIcon: false,
            })}
          </div>
        </div>
        ${deployFieldHint('Version is preselected from context')}
      </div>
      ${deployEnvironmentFieldset({ name: 'mr-deploy-ver-env' })}
      ${deployServerOptionsRow({ name: 'mr-deploy-ver-size', defaultSize: '8 GB' })}
    </div>`;
}

const TRAINING_TABLES = [
  'customer_data_2024',
  'customer_data_2023',
  'sales_transactions',
  'user_analytics',
  'marketing_data',
];

function wireTrainingTableDropdown(pane) {
  const wrap = pane?.querySelector('[data-mr-retrain-table] .za-input-field');
  const input = wrap?.querySelector('input');
  if (!wrap || !input) return;

  input.value = TRAINING_TABLES[0];

  /* Create once (same pattern as deploy model select). Recreating on each
     open leaked document capture listeners and could close the menu immediately. */
  const menu = createDropdownMenu(
    TRAINING_TABLES.map((table) => ({
      label: table,
      iconId: 'ZR-table24',
      multicolor: true,
      onClick: () => {
        input.value = table;
      },
    })),
    { width: 280 },
  );

  const open = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (wrap.classList.contains('za-input-field--disabled') || input.disabled) return;
    menu.toggle(wrap);
  };

  wrap.addEventListener('click', open);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') open(event);
  });
}

function wireRetrainSameConfigToggle(pane) {
  const switchEl = pane?.querySelector('.mr-retrain-toggle .za-toggle__input');
  const tableField = pane?.querySelector('[data-mr-retrain-table] .za-input-field');
  const tableInput = tableField?.querySelector('input');
  if (!switchEl || !tableField || !tableInput) return;

  const sync = () => {
    const sameConfig = switchEl.checked;
    switchEl.setAttribute('aria-checked', String(sameConfig));
    tableField.classList.toggle('za-input-field--disabled', sameConfig);
    if (sameConfig) tableInput.setAttribute('disabled', '');
    else tableInput.removeAttribute('disabled');
  };

  switchEl.addEventListener('change', sync);
  sync();
}

function retrainPaneBody({ modelName, version, nextVersion }) {
  const now = new Date();
  const stamp = now.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  const versionLabel = String(version || 'v1').toUpperCase();
  const nextLabel = String(nextVersion || 'v2').toUpperCase();
  return `
    <div class="mr-retrain-form">
      <div class="mr-retrain-meta" role="group" aria-label="Parent model">
        <div class="mr-retrain-meta__labels">
          <p class="mr-retrain-meta__label">Model Name</p>
          <p class="mr-retrain-meta__label">Parent Version</p>
        </div>
        <div class="mr-retrain-meta__colons" aria-hidden="true">
          <span>:</span>
          <span>:</span>
        </div>
        <div class="mr-retrain-meta__values">
          <p class="mr-retrain-meta__value">${esc(modelName)}</p>
          ${status({ status: 'info', label: versionLabel, showIcon: false })}
        </div>
      </div>

      <div class="za-note za-note--default mr-retrain-note" role="note">
        <div class="za-note__header">
          <span class="za-note__title">Note</span>
        </div>
        <ul class="mr-retrain-note__list">
          <li>This new version will be derived from ${esc(versionLabel)}</li>
          <li>Creating version number will be ${esc(nextLabel)}</li>
        </ul>
      </div>

      <div class="mr-deploy-form__row">
        <label class="za-input-label" for="mr-retrain-name">Version Name</label>
        ${textField({
          id: 'mr-retrain-name',
          name: 'mr-retrain-name',
          value: `Retrained - ${stamp}`,
          label: 'Version name',
          cls: 'mr-lone-text',
        })}
      </div>

      <hr class="mr-retrain-divider" />

      ${toggle({
        name: 'mr-retrain-same-config',
        label: 'Use same training configuration as parent',
        checked: false,
        cls: 'mr-retrain-toggle',
      })}

      <div class="mr-deploy-form__row">
        <label class="za-input-label" for="mr-retrain-table">Training Table</label>
        <div class="mr-retrain-table-field" data-mr-retrain-table>
          ${selectField({
            id: 'mr-retrain-table',
            name: 'mr-retrain-table',
            value: TRAINING_TABLES[0],
            label: 'Training table',
          })}
        </div>
        <p class="mr-deploy-hint">Training data must match the original model schema</p>
      </div>
    </div>`;
}

function versionDetailsBody({ modelName, version, versionName, statusLabel }) {
  return `
    <div class="mr-deploy-form">
      ${note({
        title: versionName || version,
        text: `${modelName} · ${version} · ${statusLabel || 'Ready'}`,
        heading: true,
        icon: false,
      })}
      ${note({
        heading: false,
        icon: false,
        text: 'View metrics, lineage, and deployments for this version from the registry list.',
      })}
    </div>`;
}

function disposeStackedPane(cls) {
  document.querySelectorAll('.za-right-pane-backdrop').forEach((el) => {
    if (el.querySelector(`.${cls}`)) el.remove();
  });
}

/**
 * Version-row actions opened as stacked M panes / alert over the versions L pane.
 * @returns {{ deployVersion, retrain, viewDetails, deleteVersion }}
 */
export function initVersionActionFlows({ models = [] } = {}) {
  const resolve = (ctx = {}) => {
    const model = models.find((m) => m.id === ctx.modelId);
    const versionRow = model?.versionRows?.find((v) => v.version === ctx.version);
    return {
      model,
      modelName: model?.name || 'Model',
      version: ctx.version || versionRow?.version || 'v1',
      versionName: ctx.versionName || versionRow?.name || '',
      statusLabel: ctx.status || versionRow?.status || 'Ready',
      nextVersion: nextVersionLabel(model),
    };
  };

  const openStackedPane = ({ cls, title, description, body, actions }) => {
    disposeStackedPane(cls);
    const api = createRightPane({
      size: 'm',
      title,
      description,
      showDescription: true,
      body,
      actions,
      cls,
      closeOnBackdrop: true,
    });
    api.el.classList.add('mr-stack-pane-backdrop');
    if (cls === 'mr-deploy-version-pane') wireServerSizeDropdown(api.paneEl);
    if (cls === 'mr-retrain-pane') {
      wireTrainingTableDropdown(api.paneEl);
      wireRetrainSameConfigToggle(api.paneEl);
    }
    api.open();
    return api;
  };

  const deployVersion = (ctx) => {
    const info = resolve(ctx);
    openStackedPane({
      cls: 'mr-deploy-version-pane',
      title: 'Create Deployment',
      description: 'Create a deployment endpoint for a registered model version',
      body: deployVersionPaneBody(info),
      actions: [
        { label: 'Cancel', primary: false },
        {
          label: 'Create Deployment',
          primary: true,
          onClick: ({ close }) => {
            showNotification({ text: 'Deployment created successfully.', variant: 'success' });
            close();
          },
        },
      ],
    });
  };

  const retrain = (ctx) => {
    const info = resolve(ctx);
    openStackedPane({
      cls: 'mr-retrain-pane',
      title: 'Retrain Model Version',
      description: 'Create a new model version based on an existing version using updated data.',
      body: retrainPaneBody(info),
      actions: [
        { label: 'Cancel', primary: false },
        {
          label: 'Start Retraining',
          primary: true,
          onClick: ({ close }) => {
            showNotification({ text: 'Model retraining started.', variant: 'success' });
            close();
          },
        },
      ],
    });
  };

  const viewDetails = (ctx) => {
    const info = resolve(ctx);
    const modelId = ctx.modelId || info.model?.id;
    if (!modelId) return;
    const version = ctx.version || info.version;
    const base = `#/model-registry/models/${encodeURIComponent(modelId)}`;
    location.hash = version
      ? `${base}/${encodeURIComponent(version)}`
      : base;
  };

  const deleteVersion = (ctx) => {
    const info = resolve(ctx);
    const alert = createAlertDialog({
      title: 'Delete version?',
      description: `Are you sure you want to delete ${info.version} (${info.versionName || info.modelName})? This action cannot be undone.`,
      actions: [
        { label: 'Cancel', primary: false },
        {
          label: 'Delete',
          primary: true,
          danger: true,
          onClick: ({ close }) => {
            showNotification({ text: 'Version deleted.', variant: 'success' });
            close();
          },
        },
      ],
    });
    alert.el.classList.add('mr-version-delete-alert');
    alert.open();
  };

  return { deployVersion, retrain, viewDetails, deleteVersion };
}

/* ============================================================
   model-registry-v2.js — Model Registry (Models · Compare · Deployments)
   Reference: https://ready-shine-17384619.figma.site/
   DS: tabs, searchField, button, za-table, tag, status, popup-menu
   ============================================================ */

import { icon } from '../js/icons.js';
import { searchField, selectField, textField } from '../js/components/input.js';
import { tabs, initTabs } from '../js/components/tabs.js';
import { status } from '../js/components/status.js';
import { button } from '../js/components/button.js';
import { note } from '../js/components/note.js';
import { progressBar } from '../ai-design-components/js/progress.js';
import { card } from '../js/components/card.js';
import { createDropdownMenu } from '../js/components/popup-menu.js';
import { createAlertDialog } from '../js/components/alert.js';
import {
  calendarMarkup,
  initCalendar,
  formatLongDate,
  parseDateKey,
} from '../ai-design-components/js/calendar.js';
import { showNotification } from '../js/components/notification.js';
import {
  tableTh,
  tableCellText,
  tableCellControl,
  tableCellTags,
} from '../js/components/table.js';
import {
  comparePageHtml,
  wireComparePage,
  slugifyComparisonName,
  getCompareSlotsForName,
  initRegisterModelFlow,
  initDeployPaneFlow,
  initVersionActionFlows,
} from './model-registry-v2-flows.js';
import {
  initRunModelPaneFlow,
  initExternalFilePredictPaneFlow,
  initExternalApiPredictPaneFlow,
} from './model-registry-flows.js';
import { openTopbarTab } from '../js/components/topbar-tabs.js';
import { sidePane, initSidePane } from '../js/components/side-pane.js';
import { link } from '../js/components/link.js';

const MR_COMPARE_TAB_KEY = 'mr-v2-open-compare-tab';
const MR_DEPLOY_TAB_KEY = 'mr-v2-open-deploy-tab';
const MR_BASE = '/model-registry-v2';
const MR_HASH = `#${MR_BASE}`;

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const TAB_META = [
  {
    id: 'models',
    label: 'Models',
    heading: 'Models',
    subtitle: 'Manage Models and Versions that are registered',
    searchPlaceholder: 'Search models',
    searchLabel: 'Search models',
    actionLabel: 'Register Model',
  },
  {
    id: 'compare',
    label: 'Compare Models',
    heading: 'Compare Models',
    subtitle: 'Analyze and compare your machine learning models side by side',
    searchPlaceholder: 'Search comparisons',
    searchLabel: 'Search comparisons',
    actionLabel: 'New Comparison',
  },
  {
    id: 'deployments',
    label: 'Deployments',
    heading: 'Deployments',
    subtitle: 'Configure and manage your deployments',
    searchPlaceholder: 'Search deployments',
    searchLabel: 'Search deployments',
    actionLabel: 'New Deployment',
  },
];

const MODELS = [
  {
    id: 'churn',
    name: 'Customer Churn Predictor',
    versions: 3,
    target: 'churn_status',
    createdBy: 'Sarah Chen',
    lastModified: '2 hours ago',
    detail: {
      modelType: 'Classification',
      algorithm: 'Gradient Boosting',
      score: 0.928,
      version: 'V2',
      trainedOn: '2024-11-05',
      dataType: 'Customer_data_2024',
      trainingTable: 'Churn_status',
      featureCount: 'Structured',
      targetColumn: '24',
    },
    versionRows: [
      {
        name: 'Production Release',
        version: 'v3',
        status: 'Deployed',
        source: 'automl',
        performance: '94.2%',
        deployments: 2,
        lastModified: '2 hours ago',
        lineage: 'Retrained from v2',
        lineageTip: 'Derived from v2 on 12 Nov 2024 by Sarah Chen',
      },
      { name: 'Staging Candidate', version: 'v2', status: 'Ready', source: 'automl', performance: '92.8%', deployments: 1, lastModified: '1 day ago' },
      { name: 'Initial Baseline', version: 'v1', status: 'Ready', source: 'automl', performance: '89.1%', deployments: 0, lastModified: '2 weeks ago' },
    ],
  },
  {
    id: 'sales',
    name: 'Sales Forecast Engine',
    versions: 3,
    target: 'sales_amount',
    createdBy: 'Michael Rodriguez',
    lastModified: '4 hours ago',
    detail: {
      modelType: 'Regression',
      algorithm: 'ARIMA',
      score: 0.884,
      version: 'V3',
      trainedOn: '2024-10-28',
      dataType: 'Sales_transactions',
      trainingTable: 'sales_amount',
      featureCount: 'Structured',
      targetColumn: '18',
    },
    versionRows: [
      { name: 'Q4 Production', version: 'v3', status: 'Deployed', source: 'code-studio', performance: '88.4%', deployments: 1, lastModified: '4 hours ago' },
      { name: 'Holiday Candidate', version: 'v2', status: 'Ready', source: 'code-studio', performance: '86.1%', deployments: 0, lastModified: '1 week ago' },
      { name: 'Baseline Forecast', version: 'v1', status: 'Ready', source: 'code-studio', performance: '82.5%', deployments: 0, lastModified: '3 weeks ago' },
    ],
  },
  {
    id: 'reco',
    name: 'Product Recommendation',
    versions: 1,
    target: 'recommendation_score',
    createdBy: 'Emily Watson',
    lastModified: '30 min ago',
    detail: {
      modelType: 'Recommendation',
      algorithm: 'Hybrid Recommender',
      score: 0.912,
      version: 'V1',
      trainedOn: '2024-11-01',
      dataType: 'Product_catalog',
      trainingTable: 'recommendation_score',
      featureCount: 'Structured',
      targetColumn: '32',
    },
    versionRows: [
      { name: 'Hybrid Recommender', version: 'v1', status: 'Deployed', source: 'jnb', performance: '91.2%', deployments: 2, lastModified: '30 min ago' },
    ],
  },
  {
    id: 'fraud',
    name: 'Fraud Detection System',
    versions: 1,
    target: 'is_fraud',
    createdBy: 'David Kim',
    lastModified: '15 min ago',
    detail: {
      modelType: 'Anomaly Detection',
      algorithm: 'Isolation Forest',
      score: 0.96,
      version: 'V1',
      trainedOn: '2024-11-08',
      dataType: 'Transaction_stream',
      trainingTable: 'is_fraud',
      featureCount: 'Structured',
      targetColumn: '41',
    },
    versionRows: [
      { name: 'Realtime Detector', version: 'v1', status: 'Deployed', source: 'pmml', performance: '96.0%', deployments: 1, lastModified: '15 min ago' },
    ],
  },
  {
    id: 'inventory',
    name: 'Inventory Optimizer',
    versions: 1,
    target: 'inventory_level',
    createdBy: 'Lisa Park',
    lastModified: '2 months ago',
    detail: {
      modelType: 'Regression',
      algorithm: 'Gradient Boosting',
      score: 0.847,
      version: 'V1',
      trainedOn: '2024-09-12',
      dataType: 'Inventory_levels',
      trainingTable: 'inventory_level',
      featureCount: 'Structured',
      targetColumn: '15',
    },
    versionRows: [
      { name: 'Stock Optimizer', version: 'v1', status: 'Ready', source: 'automl', performance: '84.7%', deployments: 0, lastModified: '2 months ago' },
    ],
  },
];

const COMPARISONS = [
  {
    name: 'Churn Models Performance Analysis',
    models: [
      { label: 'Customer Churn Predictor', version: 'v3' },
      { label: 'Advanced Churn Model', version: 'v2' },
      { label: 'Ensemble Churn Predictor', version: 'v3' },
    ],
    createdBy: 'Sarah Chen',
    createdAt: '2024-11-01',
    lastOpened: '2 hours ago',
  },
  {
    name: 'Sales Forecast Comparison',
    models: [
      { label: 'Sales Forecast Engine', version: 'v2' },
      { label: 'Q4 Sales Predictor', version: 'v2' },
    ],
    createdBy: 'Michael Rodriguez',
    createdAt: '2024-10-28',
    lastOpened: '1 day ago',
  },
  {
    name: 'Recommendation Algorithm Analysis',
    models: [
      { label: 'Product Recommendation', version: 'v3' },
      { label: 'Content-Based Recommender', version: 'v2' },
      { label: 'Hybrid Recommendation Engine', version: 'v2' },
    ],
    createdBy: 'Emily Watson',
    createdAt: '2024-10-25',
    lastOpened: '3 days ago',
  },
];

const DEPLOYMENTS = [
  {
    id: 'production-churn-api',
    name: 'Production Churn API',
    model: 'Customer Churn Predictor',
    version: 'v3',
    type: 'Classification',
    source: 'automl',
    status: 'active',
    lastRun: '2 min ago',
    createdBy: 'Sarah Chen',
    environment: 'Production',
    schedule: 'Continuous',
    scheduleLabel: 'Real-time',
    endpoint: 'https://api.zoho.com/ml/churn/predict',
    serverConfig: 'Large (4 vCPU, 8GB RAM)',
    deployedAt: '04 Nov 2024 10:30:00',
    dataConfig: {
      inputTable: 'Customer_data_2024',
      outputTable: 'Churn_scores',
      predictionColumn: 'Churn_prediction',
      writeMode: 'Overwrite',
    },
  },
  {
    id: 'weekly-batch-scoring',
    name: 'Weekly Batch Scoring',
    model: 'Customer Churn Predictor',
    version: 'v3',
    type: 'Classification',
    source: 'automl',
    status: 'active',
    lastRun: '3 days ago',
    createdBy: 'Sarah Chen',
    environment: 'Production',
    schedule: 'Weekly',
    scheduleLabel: 'Weekly',
    endpoint: 'https://api.zoho.com/ml/churn/batch',
    serverConfig: 'Medium (2 vCPU, 4GB RAM)',
    deployedAt: '28 Oct 2024 09:00:00',
    dataConfig: {
      inputTable: 'Customer_Weekly_Data',
      outputTable: 'Weekly_Churn_Scores',
      predictionColumn: 'Prediction',
      writeMode: 'Append',
    },
  },
  {
    id: 'staging-test',
    name: 'Staging Test',
    model: 'Customer Churn Predictor',
    version: 'v2',
    type: 'Classification',
    source: 'automl',
    status: 'active',
    lastRun: '1 day ago',
    createdBy: 'Sarah Chen',
    environment: 'Staging',
    schedule: 'Manual',
    scheduleLabel: 'Manual',
    endpoint: 'https://api.zoho.com/ml/churn/staging',
    serverConfig: 'Small (1 vCPU, 2GB RAM)',
    deployedAt: '20 Oct 2024 14:15:00',
    dataConfig: {
      inputTable: 'Customer_data_staging',
      outputTable: 'Staging_churn_scores',
      predictionColumn: 'Churn_prediction',
      writeMode: 'Append',
    },
  },
  {
    id: 'daily-sales-forecast',
    name: 'Daily Sales Forecast',
    model: 'Sales Forecast Engine',
    version: 'v3',
    type: 'Regression',
    source: 'code-studio',
    status: 'active',
    lastRun: '4 hours ago',
    createdBy: 'Michael Rodriguez',
    environment: 'Production',
    schedule: 'Daily',
    scheduleLabel: 'Daily',
    endpoint: 'https://api.zoho.com/ml/sales/forecast',
    serverConfig: 'Large (4 vCPU, 8GB RAM)',
    deployedAt: '01 Nov 2024 08:00:00',
    dataConfig: {
      inputTable: 'Sales_history',
      outputTable: 'Sales_forecast_results',
      predictionColumn: 'Forecast_units',
      writeMode: 'Append',
    },
  },
  {
    id: 'recommendation-api',
    name: 'Recommendation API',
    model: 'Product Recommendation',
    version: 'v1',
    type: 'Recommendation',
    source: 'jnb',
    status: 'active',
    lastRun: '30 min ago',
    createdBy: 'Emily Watson',
    environment: 'Production',
    schedule: 'Continuous',
    scheduleLabel: 'Real-time',
    endpoint: 'https://api.zoho.com/ml/recs/predict',
    serverConfig: 'Large (4 vCPU, 8GB RAM)',
    deployedAt: '15 Oct 2024 11:20:00',
    dataConfig: {
      inputTable: 'User_events',
      outputTable: 'Recommendation_scores',
      predictionColumn: 'Recommended_items',
      writeMode: 'Overwrite',
    },
  },
  {
    id: 'batch-recommendations',
    name: 'Batch Recommendations',
    model: 'Product Recommendation',
    version: 'v1',
    type: 'Recommendation',
    source: 'jnb',
    status: 'paused',
    lastRun: '6 hours ago',
    createdBy: 'Emily Watson',
    environment: 'Staging',
    schedule: 'Hourly',
    scheduleLabel: 'Hourly',
    endpoint: 'https://api.zoho.com/ml/recs/batch',
    serverConfig: 'Medium (2 vCPU, 4GB RAM)',
    deployedAt: '12 Oct 2024 16:45:00',
    dataConfig: {
      inputTable: 'User_events',
      outputTable: 'Batch_recommendation_scores',
      predictionColumn: 'Recommended_items',
      writeMode: 'Append',
    },
  },
  {
    id: 'real-time-fraud-check',
    name: 'Real-time Fraud Check',
    model: 'Fraud Detection System',
    version: 'v1',
    type: 'Anomaly Detection',
    source: 'pmml',
    status: 'active',
    lastRun: '15 min ago',
    createdBy: 'David Kim',
    environment: 'Production',
    schedule: 'Continuous',
    scheduleLabel: 'Real-time',
    endpoint: 'https://api.zoho.com/ml/fraud/check',
    serverConfig: 'XLarge (8 vCPU, 16GB RAM)',
    deployedAt: '05 Nov 2024 07:30:00',
    dataConfig: {
      inputTable: 'Transactions_stream',
      outputTable: 'Fraud_check_results',
      predictionColumn: 'Fraud_score',
      writeMode: 'Overwrite',
    },
  },
];

const SOURCE_LABELS = { automl: 'AutoML', 'code-studio': 'Code Studio', jnb: 'JNB', pmml: 'PMML' };

const META_ICON = {
  user: `<span class="mr-meta-icon" aria-hidden="true">${icon('ZR-user', { size: 14 })}</span>`,
  calendar: `<span class="mr-meta-icon" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1.5" y="2.5" width="11" height="10" rx="1" stroke="currentColor"/><path d="M1.5 5.5h11M4.5 1v2M9.5 1v2" stroke="currentColor" stroke-linecap="round"/></svg></span>`,
  clock: `<span class="mr-meta-icon" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="5.5" stroke="currentColor"/><path d="M7 4v3.5l2 1.5" stroke="currentColor" stroke-linecap="round"/></svg></span>`,
  compare: `<span class="mr-meta-icon mr-meta-icon--compare" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 12V4M12 12V4M4 8h8" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg></span>`,
};

function sourceLabel(source) {
  return SOURCE_LABELS[source] || source;
}

function notify(text, variant = 'success') {
  showNotification({ text, variant });
}

function deployStatus(kind) {
  return status({
    status: kind === 'active' ? 'success' : 'info',
    label: kind === 'active' ? 'Active' : 'Paused',
    showIcon: false,
  });
}

function deployEnvStatus(environment) {
  const prod = String(environment || '').toLowerCase() === 'production';
  return status({
    status: prod ? 'success' : 'progress',
    label: environment || '—',
    showIcon: false,
  });
}

function getDeploymentById(id) {
  if (!id) return null;
  return DEPLOYMENTS.find((d) => d.id === id) || null;
}

function openDeploymentDetail(deploymentId) {
  if (!deploymentId) return;
  location.hash = `${MR_HASH}/deployments/${encodeURIComponent(deploymentId)}`;
}

function backToDeploymentsList() {
  try {
    sessionStorage.setItem(MR_DEPLOY_TAB_KEY, '1');
  } catch {
    /* ignore */
  }
  location.hash = MR_HASH;
}

function versionStatus(label) {
  const kind = label === 'Deployed' ? 'success' : 'progress';
  return status({ status: kind, label, showIcon: false });
}

function tableCellMenu({ menuClass = 'mr-row-menu', iconId = 'ZA-moreActions' } = {}) {
  return `
    <div class="za-table__td za-table__td--actions mr-table__actions" role="cell">
      <button type="button" class="za-table__action za-table__action--options ${menuClass}"
              aria-label="More options" aria-haspopup="menu" aria-expanded="false">
        ${icon(iconId, { size: 16 })}
      </button>
    </div>`;
}

function tableCellPlain(text) {
  return tableCellControl(`<p class="za-table__title">${esc(text)}</p>`, { className: '' });
}

function tableCellVersionCount(model) {
  const n = model.versions;
  return tableCellControl(
    `<p class="za-table__title">${esc(String(n))}</p>`,
    { className: '' },
  );
}

function tableCellMeta(text, iconKey) {
  return `
    <div class="za-table__td mr-table__meta" role="cell">
      ${META_ICON[iconKey] || ''}
      <p class="za-table__title">${esc(text)}</p>
    </div>`;
}

/** Table / List head — DS `tableTh` without help icons. */
function tableHeadRow(labels) {
  return `
    <div class="za-table__head">
      <div class="za-table__row" role="row">
        ${labels.map((label) => tableTh(label, {
          help: false,
          showText: label !== '',
        })).join('')}
      </div>
    </div>`;
}

function modelsTableHead() {
  return `
    <div class="za-table__head">
      <div class="za-table__row" role="row">
        ${tableTh('Model Name', { help: false })}
        ${tableTh('Versions', { help: false })}
        ${tableTh('Target', { help: false })}
        ${tableTh('Created By', { help: false })}
        ${tableTh('Last Modified', { help: false })}
        ${tableTh('', { help: false, showText: false })}
      </div>
    </div>`;
}

function versionNameCell(v) {
  const lineageTip = v.lineageTip || v.lineage || '';
  const lineage = v.lineage
    ? `<p class="za-table__desc"${lineageTip ? ` data-tooltip="${esc(lineageTip)}"` : ''}>${esc(v.lineage)}</p>`
    : '';
  return `
    <div class="za-table__td mr-version-name" role="cell">
      <div class="za-table__cell-copy">
        <div class="mr-version-name__title-row">
          <p class="za-table__title">${esc(v.name)}</p>
          ${status({ status: 'info', label: v.version, showIcon: false, cls: 'mr-version-badge' })}
        </div>
        ${lineage}
      </div>
    </div>`;
}

function versionTableHtml(model) {
  if (!model.versionRows?.length) {
    return `
      <div class="mr-empty-state mr-model-versions__empty">
        <p class="mr-empty">No model versions found</p>
        <p class="mr-empty mr-empty--secondary">Add a version from the model menu to get started.</p>
      </div>`;
  }
  const head = tableHeadRow(
    ['Version Name', 'Status', 'Source', 'Performance', 'Deployments', 'Last Modified', ''],
  );
  const rows = model.versionRows.map((v) => `
    <div class="za-table__row mr-version-row" role="row" tabindex="0"
         data-mr-version-model="${esc(model.id)}"
         data-mr-version="${esc(v.version)}"
         data-mr-version-name="${esc(v.name)}"
         data-mr-version-status="${esc(v.status)}"
         aria-label="Open details for ${esc(v.name)} ${esc(v.version)}">
      ${versionNameCell(v)}
      ${tableCellControl(versionStatus(v.status), { className: '' })}
      ${tableCellPlain(sourceLabel(v.source || 'automl'))}
      ${tableCellPlain(`Accuracy: ${v.performance}`)}
      ${tableCellPlain(String(v.deployments))}
      ${tableCellPlain(v.lastModified)}
      ${tableCellMenu({ menuClass: 'mr-row-menu mr-row-menu--version' })}
    </div>`).join('');

  return `
    <div class="za-table mr-table mr-table--versions" role="table" aria-label="Versions for ${esc(model.name)}">
      ${head}
      <div class="za-table__body">${rows}</div>
    </div>`;
}

function modelRow(model) {
  return `
    <div class="za-table__row mr-model-row" role="row" tabindex="0"
         data-mr-model-id="${esc(model.id)}"
         aria-label="View versions for ${esc(model.name)}">
      ${tableCellText({ title: model.name })}
      ${tableCellVersionCount(model)}
      ${tableCellPlain(model.target)}
      ${tableCellPlain(model.createdBy)}
      ${tableCellPlain(model.lastModified)}
      ${tableCellMenu({ menuClass: 'mr-row-menu mr-row-menu--model' })}
    </div>`;
}

function modelsTable(rows) {
  if (!rows.length) return `<p class="mr-empty">No models match your search.</p>`;
  return `
    <div class="za-table mr-table mr-table--models" role="table" aria-label="Registered models">
      ${modelsTableHead()}
      <div class="za-table__body">${rows.map((r) => modelRow(r)).join('')}</div>
    </div>`;
}

/** Truncate Models Included chip label to 16 letters, then "...". */
function truncateCompareTagLabel(text, max = 16) {
  const value = String(text ?? '');
  if (value.length <= max) return { label: value, truncated: false };
  return { label: `${value.slice(0, max)}...`, truncated: true };
}

function compareModelTags(models = []) {
  if (!models.length) return tableCellTags([]);
  const full = `${models[0].label} (${models[0].version})`;
  const { label } = truncateCompareTagLabel(full, 16);
  /* status() has no tooltip option, so the wrapper carries the tooltip and accessible name */
  const modelChip = `
    <span class="mr-compare-model-chip" role="group" aria-label="${esc(full)}" data-tooltip="${esc(full)}">
      ${status({ status: 'neutral', label, showIcon: false, cls: 'mr-compare-model-tag' })}
    </span>`;
  const extra = models.length - 1;
  let moreChip = '';
  if (extra > 0) {
    const remaining = models
      .slice(1)
      .map((m) => `${m.label} (${m.version})`)
      .join(', ');
    moreChip = `
    <span class="mr-compare-model-chip mr-compare-model-chip--more" role="group" aria-label="${esc(`${extra} more models: ${remaining}`)}" data-tooltip="${esc(remaining)}">
      ${status({ status: 'neutral', label: `+${extra}`, showIcon: false, cls: 'mr-compare-model-tag mr-compare-model-tag--more' })}
    </span>`;
  }
  return `<div class="za-table__td za-table__td--tags" role="cell">${modelChip}${moreChip}</div>`;
}

function compareDeleteCell() {
  return `
    <div class="za-table__td za-table__td--actions mr-table__actions" role="cell">
      <button type="button" class="za-table__action za-table__action--delete mr-compare-delete"
              data-mr-compare-delete
              aria-label="Delete comparison">
        <img class="za-icon-img" src="images/za-ds/table-delete.svg" alt="" width="16" height="16" />
      </button>
    </div>`;
}

function compareRow(row, index) {
  return `
    <div class="za-table__row mr-compare-row" role="row" data-mr-compare-index="${index}" tabindex="0"
         data-mr-compare-name="${esc(row.name)}">
      <div class="za-table__td mr-table__compare-name" role="cell">
        <button type="button" class="mr-compare-row__name za-link">${esc(row.name)}</button>
      </div>
      ${compareModelTags(row.models)}
      ${tableCellPlain(row.createdBy)}
      ${tableCellPlain(row.createdAt)}
      ${tableCellPlain(row.lastOpened)}
      ${compareDeleteCell()}
    </div>`;
}

function compareTable(rows) {
  if (!rows.length) return `<p class="mr-empty">No comparisons match your search.</p>`;
  return `
    <div class="za-table mr-table mr-table--compare" role="table" aria-label="Model comparisons">
      ${tableHeadRow(['Comparison Name', 'Models Included', 'Created By', 'Created At', 'Last Opened', ''])}
      <div class="za-table__body">${rows.map((row, i) => compareRow(row, i)).join('')}</div>
    </div>`;
}

function deploymentRow(row) {
  const deployId = row.id || String(row.name || '').toLowerCase().replace(/\s+/g, '-');
  return `
    <div class="za-table__row mr-deploy-row" role="row" tabindex="0"
         data-mr-deploy-id="${esc(deployId)}"
         data-mr-deploy-name="${esc(row.name)}"
         aria-label="Open deployment ${esc(row.name)}">
      <div class="za-table__td mr-table__deploy-name" role="cell">
        <button type="button" class="mr-deploy-row__name za-link">${esc(row.name)}</button>
      </div>
      ${tableCellText({ title: row.model })}
      ${tableCellPlain(row.version)}
      ${tableCellPlain(row.type)}
      ${tableCellPlain(sourceLabel(row.source))}
      ${tableCellControl(deployStatus(row.status), { className: '' })}
      ${tableCellPlain(row.lastRun)}
      ${tableCellPlain(row.createdBy)}
      ${tableCellMenu({ menuClass: 'mr-row-menu mr-row-menu--deployment' })}
    </div>`;
}

function deploymentsTable(rows) {
  if (!rows.length) return `<p class="mr-empty">No deployments match your search.</p>`;
  return `
    <div class="za-table mr-table mr-table--deployments" role="table" aria-label="Model deployments">
      ${tableHeadRow(['Deployment Name', 'Model Name', 'Version', 'Model Type', 'Source', 'Status', 'Last Run', 'Created By', ''])}
      <div class="za-table__body">${rows.map(deploymentRow).join('')}</div>
    </div>`;
}

function getVersionDeployments(model, versionRow) {
  if (!model || !versionRow) return [];
  const modelName = model.name;
  const version = versionRow.version;
  return DEPLOYMENTS.filter((row) => row.model === modelName && row.version === version);
}

function detailDeploymentRow(row) {
  return `
    <div class="za-table__row mr-deploy-row" role="row" tabindex="0"
         data-mr-deploy-id="${esc(row.id)}"
         data-mr-deploy-name="${esc(row.name)}"
         aria-label="Open deployment ${esc(row.name)}">
      <div class="za-table__td mr-table__deploy-name" role="cell">
        <button type="button" class="mr-deploy-row__name za-link">${esc(row.name)}</button>
      </div>
      ${tableCellPlain(row.environment || '—')}
      ${tableCellPlain(row.schedule || '—')}
      ${tableCellPlain(row.lastRun)}
      ${tableCellControl(deployStatus(row.status), { className: '' })}
      ${tableCellMenu({ menuClass: 'mr-row-menu mr-row-menu--deployment' })}
    </div>`;
}

function detailDeploymentsPanel(model, versionRow) {
  const rows = getVersionDeployments(model, versionRow);
  if (!rows.length) {
    return `
      <div class="mr-empty-state">
        <p class="mr-empty">No deployments for this version</p>
        <p class="mr-empty mr-empty--secondary">Deploy this version to create an endpoint and see it listed here.</p>
      </div>`;
  }
  return `
    <div class="za-table mr-table mr-table--detail-deployments" role="table"
         aria-label="Deployments for ${esc(versionRow?.name || versionRow?.version || 'version')}">
      ${tableHeadRow(['Deployment Name', 'Environment', 'Schedule', 'Last Run', 'Status', ''])}
      <div class="za-table__body">${rows.map(detailDeploymentRow).join('')}</div>
    </div>`;
}

/** Activity log mock — keyed by modelId::version */
const ACTIVITY_LOG = {
  'churn::v3': {
    interval: 'Not Scheduled',
    days: {
      '2025-10-04': {
        status: 'success',
        rows: [
          {
            deploymentName: 'Production Churn API',
            activity: 'Schedule Run',
            startTime: '02:10:04 AM EDT',
            endTime: '02:11:18 AM EDT',
            duration: '00:01:14',
            status: 'success',
            computeSize: '1 GB (2 CPU)',
            creditsUsed: '0.12',
          },
        ],
      },
      '2025-10-12': {
        status: 'success',
        rows: [
          {
            deploymentName: 'Weekly Batch Scoring',
            activity: 'Schedule Run',
            startTime: '01:00:00 AM EDT',
            endTime: '01:04:22 AM EDT',
            duration: '00:04:22',
            status: 'success',
            computeSize: '2 GB (4 CPU)',
            creditsUsed: '0.48',
          },
        ],
      },
      '2025-10-19': {
        status: 'success',
        rows: [
          {
            deploymentName: 'Production Churn API',
            activity: 'Manual Run',
            startTime: '11:42:08 AM EDT',
            endTime: '11:43:01 AM EDT',
            duration: '00:00:53',
            status: 'success',
            computeSize: '1 GB (2 CPU)',
            creditsUsed: '0.08',
          },
        ],
      },
      '2025-10-26': {
        status: 'success',
        rows: [
          {
            deploymentName: 'Weekly Batch Scoring',
            activity: 'Schedule Run',
            startTime: '01:00:00 AM EDT',
            endTime: '01:03:41 AM EDT',
            duration: '00:03:41',
            status: 'success',
            computeSize: '2 GB (4 CPU)',
            creditsUsed: '0.41',
          },
        ],
      },
      '2025-10-30': {
        status: 'failed',
        rows: [
          {
            deploymentName: 'Production Churn API',
            activity: 'Schedule Run',
            startTime: '01:20:26 AM EDT',
            endTime: '01:21:39 AM EDT',
            duration: '00:01:12',
            status: 'failed',
            computeSize: '1 GB (2 CPU)',
            creditsUsed: '-',
          },
        ],
      },
    },
  },
  'churn::v2': {
    interval: 'Daily',
    days: {
      '2025-10-18': {
        status: 'success',
        rows: [
          {
            deploymentName: 'Staging Test',
            activity: 'Manual Run',
            startTime: '03:15:00 PM EDT',
            endTime: '03:15:44 PM EDT',
            duration: '00:00:44',
            status: 'success',
            computeSize: '1 GB (2 CPU)',
            creditsUsed: '0.06',
          },
        ],
      },
    },
  },
  'sales::v3': {
    interval: 'Not Scheduled',
    days: {
      '2025-10-30': {
        status: 'failed',
        rows: [
          {
            deploymentName: 'Sales Forecast API',
            activity: 'Schedule Run',
            startTime: '01:20:26 AM EDT',
            endTime: '01:21:39 AM EDT',
            duration: '00:01:12',
            status: 'failed',
            computeSize: '1 GB (2 CPU)',
            creditsUsed: '-',
          },
        ],
      },
      '2025-10-22': {
        status: 'success',
        rows: [
          {
            deploymentName: 'Daily Sales Forecast',
            activity: 'Schedule Run',
            startTime: '12:05:00 AM EDT',
            endTime: '12:08:16 AM EDT',
            duration: '00:03:16',
            status: 'success',
            computeSize: '2 GB (4 CPU)',
            creditsUsed: '0.35',
          },
        ],
      },
    },
  },
};

function getActivityLog(model, versionRow) {
  if (!model || !versionRow) {
    return { interval: 'Not Scheduled', days: {} };
  }
  const key = `${model.id}::${versionRow.version}`;
  return ACTIVITY_LOG[key] || { interval: 'Not Scheduled', days: {} };
}

function getDeployActivityLog(dep) {
  if (!dep) return { interval: 'Not Scheduled', days: {} };
  const days = {};
  Object.values(ACTIVITY_LOG).forEach((log) => {
    Object.entries(log.days || {}).forEach(([iso, day]) => {
      const rows = (day.rows || []).filter((r) => r.deploymentName === dep.name);
      if (!rows.length) return;
      const existing = days[iso]?.rows || [];
      const merged = existing.concat(rows);
      days[iso] = {
        status: merged.some((r) => r.status === 'failed') ? 'failed' : 'success',
        rows: merged,
      };
    });
  });
  return {
    interval: dep.scheduleLabel || dep.schedule || 'Not Scheduled',
    days,
  };
}

function activityDayStatuses(log) {
  const map = {};
  Object.entries(log.days || {}).forEach(([iso, day]) => {
    if (day?.status === 'success' || day?.status === 'failed') map[iso] = day.status;
  });
  return map;
}

function latestActivityDate(log) {
  const keys = Object.keys(log.days || {}).sort();
  return keys.length ? keys[keys.length - 1] : null;
}

function activityStatusCell(kind) {
  const failed = kind === 'failed';
  const label = failed ? 'Failed' : 'Success';
  const cls = failed ? 'mr-activity-status is-failed' : 'mr-activity-status is-success';
  return tableCellControl(
    `<p class="za-table__title ${cls}">${esc(label)}</p>`,
    { className: '' },
  );
}

function activityRowHtml(row) {
  return `
    <div class="za-table__row" role="row">
      ${tableCellText({ title: row.deploymentName })}
      ${tableCellPlain(row.activity)}
      ${tableCellPlain(row.startTime)}
      ${tableCellPlain(row.endTime)}
      ${tableCellPlain(row.duration)}
      ${activityStatusCell(row.status)}
      ${tableCellPlain(row.computeSize)}
      ${tableCellPlain(row.creditsUsed ?? '—')}
    </div>`;
}

function activityTableBodyHtml(rows) {
  if (!rows?.length) {
    return `<p class="mr-empty mr-empty--secondary">No activity for this date.</p>`;
  }
  return `
    <div class="za-table mr-table mr-table--activity" role="table" aria-label="Activity log">
      ${tableHeadRow([
        'Deployment Name',
        'Activity',
        'Start Time',
        'End Time',
        'Duration',
        'Status',
        'Compute Size',
        'Credits Used',
      ])}
      <div class="za-table__body">${rows.map(activityRowHtml).join('')}</div>
    </div>`;
}

function activityPanelHtml(log) {
  const dayStatuses = activityDayStatuses(log);
  const selectedDate = latestActivityDate(log) || (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  })();
  const parts = parseDateKey(selectedDate) || {
    year: new Date().getFullYear(),
    month: new Date().getMonth(),
    day: new Date().getDate(),
  };
  const day = log.days?.[selectedDate];
  const rows = day?.rows || [];

  return `
    <div class="mr-detail-activity" data-mr-activity>
      <div class="mr-detail-activity__calendar" data-mr-activity-calendar>
        ${calendarMarkup({
          year: parts.year,
          month: parts.month,
          dayStatuses,
          selectedDate,
          subtitle: 'Data Synchronization history for the last 45 days',
        })}
      </div>
      <div class="mr-detail-activity__details">
        <div class="mr-detail-activity__meta">
          <p class="mr-detail-activity__date" data-mr-activity-date>Date: ${esc(formatLongDate(selectedDate))}</p>
          <p class="mr-detail-activity__interval" data-mr-activity-interval>
            Data Synchronization Interval: ${esc(log.interval || 'Not Scheduled')}
          </p>
        </div>
        <div class="mr-detail-activity__table" data-mr-activity-table>
          ${activityTableBodyHtml(rows)}
        </div>
      </div>
    </div>`;
}

function wireActivityPanel(host, log) {
  const rootEl = host.querySelector('[data-mr-activity]');
  const calHost = host.querySelector('[data-mr-activity-calendar]');
  const dateEl = host.querySelector('[data-mr-activity-date]');
  const tableHost = host.querySelector('[data-mr-activity-table]');
  if (!rootEl || !calHost || !tableHost) return;

  const dayStatuses = activityDayStatuses(log);
  const initial = latestActivityDate(log)
    || calHost.querySelector('[data-za-calendar-day].is-selected')?.dataset.zaCalendarDay
    || null;

  const paintDay = (iso) => {
    const day = log.days?.[iso];
    if (dateEl) dateEl.textContent = `Date: ${formatLongDate(iso)}`;
    tableHost.innerHTML = activityTableBodyHtml(day?.rows || []);
  };

  initCalendar(calHost, {
    dayStatuses,
    selectedDate: initial,
    subtitle: 'Data Synchronization history for the last 45 days',
    onSelect: paintDay,
  });
}

function detailActivityPanel(model, versionRow) {
  return activityPanelHtml(getActivityLog(model, versionRow));
}

function panelHtml(tab, selected) {
  const hidden = selected ? '' : ' hidden';
  return `
    <section class="mr-panel" role="tabpanel" data-mr-panel="${tab.id}"
             aria-label="${esc(tab.heading)}"${hidden}>
      <header class="mr-section-head">
        <div class="mr-section-head__actions">
          ${searchField({
            name: `mr-search-${tab.id}`,
            placeholder: tab.searchPlaceholder,
            label: tab.searchLabel,
            cls: 'mr-search',
          })}
          <button type="button" class="za-btn za-btn--primary mr-action-btn"
                  data-mr-action="${esc(tab.id)}"
                  ${tab.id === 'models' ? 'data-mr-register="1"' : ''}
                  aria-haspopup="dialog">
            <span class="mr-btn-plus" aria-hidden="true">+</span>
            <span class="za-btn__label">${esc(tab.actionLabel)}</span>
          </button>
        </div>
      </header>
      <div class="mr-panel__body" data-mr-body="${tab.id}"></div>
    </section>`;
}

const DETAIL_TABS = [
  { id: 'details', label: 'Details' },
  { id: 'explanation', label: 'Explanation' },
  { id: 'what-if', label: 'What-If Analysis' },
  { id: 'deployments', label: 'Deployments' },
  { id: 'activity', label: 'Activity Log' },
];

const DETAIL_BACK = `
  <svg viewBox="0 0 6 11" fill="none" aria-hidden="true">
    <path d="M5.08579 0.5L0.792894 4.79289C0.402369 5.18342 0.402369 5.81658 0.792893 6.20711L5.08579 10.5" stroke="currentColor" stroke-linecap="round"/>
  </svg>`;

function getDetailModelId() {
  const path = location.hash.replace(/^#/, '') || '';
  const match = path.match(/^\/model-registry-v2\/models\/([^/?#]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

function getDeploymentDetailId() {
  const path = location.hash.replace(/^#/, '') || '';
  const match = path.match(/^\/model-registry-v2\/deployments\/([^/?#]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

/** Versions list route: `#/model-registry-v2/models/:id/versions` */
function getVersionsListModelId() {
  const path = location.hash.replace(/^#/, '') || '';
  const match = path.match(/^\/model-registry-v2\/models\/([^/?#]+)\/versions\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function getDetailVersionId() {
  const path = location.hash.replace(/^#/, '') || '';
  if (/\/models\/[^/?#]+\/versions\/?$/.test(path)) return null;
  const match = path.match(/^\/model-registry-v2\/models\/[^/?#]+\/([^/?#]+)/);
  if (!match) return null;
  const version = decodeURIComponent(match[1]);
  return version === 'versions' ? null : version;
}

function openVersionsList(modelId) {
  if (!modelId) return;
  location.hash = `${MR_HASH}/models/${encodeURIComponent(modelId)}/versions`;
}

function openVersionDetail(modelId, version) {
  if (!modelId) return;
  const base = `${MR_HASH}/models/${encodeURIComponent(modelId)}`;
  location.hash = version ? `${base}/${encodeURIComponent(version)}` : base;
}

/**
 * Breadcrumb trail: Models / Versions [/ current with optional menu].
 * @param {{ modelId: string, currentLabel?: string, currentMenu?: boolean }} opts
 */
function mrV2BreadcrumbHtml({ modelId, currentLabel = null, currentMenu = false } = {}) {
  const versionsHref = `${MR_HASH}/models/${encodeURIComponent(modelId)}/versions`;
  const sep = `<span class="mr-v2-breadcrumb__sep" aria-hidden="true"><svg viewBox="0 0 4 8" fill="none" focusable="false"><path d="M0.5 0.5L3.5 4L0.5 7.5" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
  const modelsCrumb = link({ label: 'Models', href: MR_HASH, cls: 'mr-v2-breadcrumb__link' });
  const versionsCrumb = currentLabel
    ? link({ label: 'Versions', href: versionsHref, cls: 'mr-v2-breadcrumb__link' })
    : `<span class="mr-v2-breadcrumb__current" aria-current="page">Versions</span>`;

  let currentCrumb = '';
  if (currentLabel) {
    if (currentMenu) {
      currentCrumb = `
        ${sep}
        <button type="button" class="mr-v2-breadcrumb__trigger"
                data-mr-v2-crumb-version
                aria-haspopup="menu" aria-expanded="false"
                aria-label="Switch version">
          <span class="mr-v2-breadcrumb__current-label">${esc(currentLabel)}</span>
          ${icon('ZR-dropDown', { size: 10, cls: 'mr-v2-breadcrumb__caret' })}
        </button>`;
    } else {
      currentCrumb = `
        ${sep}
        <span class="mr-v2-breadcrumb__current" aria-current="page">${esc(currentLabel)}</span>`;
    }
  }

  return `
    <nav class="mr-v2-breadcrumb" aria-label="Breadcrumb">
      ${modelsCrumb}
      ${sep}
      ${versionsCrumb}
      ${currentCrumb}
    </nav>`;
}

/** @returns {'new'|string|null} slug, `'new'`, or null */
function getCompareRouteSlug() {
  const path = location.hash.replace(/^#/, '') || '';
  const match = path.match(/^\/model-registry-v2\/compare\/([^/?#]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

function getComparisonBySlug(slug) {
  if (!slug || slug === 'new') return null;
  return COMPARISONS.find((row) => slugifyComparisonName(row.name) === slug) || null;
}

function openCompareInTopbar(comparison = null) {
  const isNew = !comparison?.name;
  if (isNew) {
    openTopbarTab({
      id: 'mr-v2-compare-new',
      label: 'Compare Models',
      route: '/model-registry-v2/compare/new',
      iconId: 'ZA-AutoML_nav',
    });
    location.hash = '#/model-registry-v2/compare/new';
    return;
  }
  const slug = slugifyComparisonName(comparison.name);
  openTopbarTab({
    id: `mr-v2-compare-${slug}`,
    label: 'Compare Models',
    route: `/model-registry-v2/compare/${slug}`,
    iconId: 'ZA-AutoML_nav',
  });
  location.hash = `#/model-registry-v2/compare/${encodeURIComponent(slug)}`;
}

function backToCompareList() {
  try {
    sessionStorage.setItem(MR_COMPARE_TAB_KEY, '1');
  } catch {
    /* ignore */
  }
  location.hash = '#/model-registry-v2';
}

function renderComparePage(slug) {
  const isNew = !slug || slug === 'new';
  const row = isNew ? null : getComparisonBySlug(slug);
  const comparison = isNew || !row
    ? { isNew: true, visibleSlots: 2 }
    : {
        isNew: false,
        name: row.name,
        slots: getCompareSlotsForName(row.name),
      };
  return comparePageHtml(comparison);
}

function initComparePage(slug) {
  const root = document.querySelector('.mr-page--compare');
  if (!root) return;

  const isNew = !slug || slug === 'new';
  const row = isNew ? null : getComparisonBySlug(slug);
  const label = 'Compare Models';
  const routeSlug = isNew || !row ? 'new' : slugifyComparisonName(row.name);
  const tabId = isNew || !row ? 'mr-v2-compare-new' : `mr-v2-compare-${routeSlug}`;

  openTopbarTab({
    id: 'model-registry-v2',
    label: 'Model Registry',
    route: '/model-registry-v2',
    iconId: 'ZA-AutoML_nav',
  });

  openTopbarTab({
    id: tabId,
    label,
    route: `/model-registry-v2/compare/${routeSlug}`,
    iconId: 'ZA-AutoML_nav',
  });

  wireComparePage(root, { onBack: backToCompareList });
}

function getModelById(id) {
  return MODELS.find((m) => m.id === id) || null;
}

function resolveVersionRow(model, versionId) {
  const rows = model?.versionRows || [];
  if (!rows.length) return null;
  if (versionId) {
    const found = rows.find((v) => v.version === versionId);
    if (found) return found;
  }
  return rows[0];
}

function modelHeaderStatus(versionRow) {
  const deployed = versionRow?.status === 'Deployed';
  return status({
    status: deployed ? 'success' : 'progress',
    label: deployed ? 'Active' : 'Ready',
    showIcon: false,
  });
}

function detailKvRow(label, valueHtml) {
  return `
    <div class="mr-detail-kv__row">
      <span class="mr-detail-kv__label">${esc(label)}</span>
      <span class="mr-detail-kv__sep" aria-hidden="true">:</span>
      <span class="mr-detail-kv__value">${valueHtml}</span>
    </div>`;
}

const DETAIL_FEATURE_IMPORTANCE = [
  { name: 'Account Balance', score: 0.9 },
  { name: 'Usage Frequency', score: 0.75 },
  { name: 'Support Tickets', score: 0.6 },
  { name: 'Contract Length', score: 0.45 },
  { name: 'Payment History', score: 0.3 },
];

/** Mock PDP curves: x in [0,1], y = predicted response in [0,1] */
const DETAIL_PDP_SERIES = {
  'Account Balance': [
    [0, 0.18], [0.15, 0.22], [0.3, 0.31], [0.45, 0.48], [0.6, 0.66], [0.75, 0.78], [0.9, 0.86], [1, 0.9],
  ],
  'Usage Frequency': [
    [0, 0.55], [0.15, 0.5], [0.3, 0.42], [0.45, 0.36], [0.6, 0.4], [0.75, 0.52], [0.9, 0.68], [1, 0.74],
  ],
  'Support Tickets': [
    [0, 0.22], [0.15, 0.28], [0.3, 0.38], [0.45, 0.52], [0.6, 0.64], [0.75, 0.72], [0.9, 0.78], [1, 0.82],
  ],
  'Contract Length': [
    [0, 0.72], [0.15, 0.64], [0.3, 0.52], [0.45, 0.4], [0.6, 0.32], [0.75, 0.28], [0.9, 0.26], [1, 0.25],
  ],
  'Payment History': [
    [0, 0.7], [0.15, 0.58], [0.3, 0.45], [0.45, 0.38], [0.6, 0.34], [0.75, 0.4], [0.9, 0.5], [1, 0.58],
  ],
};

const EXPLANATION_HELP = {
  featureImportance: 'Features ranked by their impact on model predictions.',
  partialDependence: 'Partial dependence plots show how features affect predictions',
};

function detailSectionHelp(label, help) {
  return `
    <span class="mr-detail-section__help"
          data-tooltip="${esc(help)}"
          data-tooltip-side="bottom"
          aria-label="About ${esc(label)}">
      <img src="images/za-ds/table-help.svg" alt="" width="14" height="14" />
    </span>`;
}

const DETAIL_PERFORMANCE_METRICS = [
  { label: 'Precision', value: '0.942' },
  { label: 'Recall', value: '0.891' },
  { label: 'Accuracy', value: '0.924' },
  { label: 'F1-Score', value: '0.916' },
  { label: 'AUC-ROC', value: '0.961' },
  { label: 'Log Loss', value: '0.187' },
];

function detailPerformanceWidgetsHtml() {
  const cards = DETAIL_PERFORMANCE_METRICS.map((m) =>
    card({
      title: m.value,
      description: m.label,
      showCheck: false,
      showFav: false,
      showMore: false,
      additional: '',
      media: '',
      cls: 'mr-deploy-monitoring__kpi',
    }),
  ).join('');

  return `
    <section class="mr-detail-performance" aria-labelledby="mr-detail-metrics-title">
      <h2 id="mr-detail-metrics-title" class="mr-detail-section__title">Metrics</h2>
      <div class="mr-detail-performance__widgets" role="list" aria-label="Model performance metrics">
        ${cards}
      </div>
    </section>`;
}

function detailDetailsPanel(model, versionRow) {
  const d = model.detail || {};
  const v = versionRow || {};
  const lineageRow = v.lineage
    ? detailKvRow(
      'Lineage',
      v.lineageTip
        ? `<span data-tooltip="${esc(v.lineageTip)}">${esc(v.lineage)}</span>`
        : esc(v.lineage),
    )
    : '';
  return `
    ${detailPerformanceWidgetsHtml()}
    <section class="mr-detail-section" aria-labelledby="mr-detail-summary-title">
      <h2 id="mr-detail-summary-title" class="mr-detail-section__title">Model Summary</h2>
      <div class="mr-detail-kv">
        ${detailKvRow('Version', esc(v.version || '—'))}
        ${detailKvRow('Status', esc(v.status || '—'))}
        ${detailKvRow('Source', esc(sourceLabel(v.source || '—')))}
        ${detailKvRow('Performance', esc(v.performance || '—'))}
        ${detailKvRow('Deployments', esc(v.deployments != null ? String(v.deployments) : '—'))}
        ${detailKvRow('Last Modified', esc(v.lastModified || '—'))}
        ${lineageRow}
      </div>
    </section>
    <section class="mr-detail-section" aria-labelledby="mr-detail-training-title">
      <h2 id="mr-detail-training-title" class="mr-detail-section__title">Training Details</h2>
      <div class="mr-detail-kv">
        ${detailKvRow('Trained On', esc(d.trainedOn || '—'))}
        ${detailKvRow('Data Type', esc(d.dataType || '—'))}
        ${detailKvRow('Training Table', esc(d.trainingTable || '—'))}
        ${detailKvRow('Feature Count', esc(d.featureCount || '—'))}
        ${detailKvRow('Target Column', esc(d.targetColumn || '—'))}
      </div>
    </section>`;
}

function detailFeatureImportanceHtml() {
  const rows = DETAIL_FEATURE_IMPORTANCE.map((f) => `
    <div class="mr-detail-fi__row" role="listitem">
      <span class="mr-detail-fi__label">${esc(f.name)}</span>
      ${progressBar({
        value: f.score,
        label: f.name,
        decimals: 2,
        variant: 'brand',
        cls: 'mr-detail-fi__bar',
      })}
    </div>`).join('');

  return `
    <section class="mr-detail-fi" aria-labelledby="mr-detail-fi-title">
      <header class="mr-detail-explanation__head">
        <h2 id="mr-detail-fi-title" class="mr-detail-section__title">Feature Importance</h2>
        ${detailSectionHelp('Feature Importance', EXPLANATION_HELP.featureImportance)}
      </header>
      <div class="mr-detail-fi__list" role="list">
        ${rows}
      </div>
    </section>`;
}

function pdpPointToPx(seriesPoint, width, height, pad) {
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  return {
    x: pad.l + seriesPoint[0] * innerW,
    y: pad.t + (1 - seriesPoint[1]) * innerH,
  };
}

/** Catmull–Rom → cubic Bezier SVG path (smooth spline). */
function pdpSplinePathFromSeries(series, width, height, pad) {
  if (!series?.length) return '';
  const pts = series.map((p) => pdpPointToPx(p, width, height, pad));
  if (pts.length === 1) return `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  if (pts.length === 2) {
    return `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)}`;
  }

  let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i === 0 ? 0 : i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function detailPdpChartSvg(featureName) {
  const series = DETAIL_PDP_SERIES[featureName] || DETAIL_PDP_SERIES['Account Balance'];
  const width = 720;
  const height = 340;
  /* Extra bottom/left room so axis titles never collide with tick labels */
  const pad = { t: 16, r: 16, b: 64, l: 64 };
  const path = pdpSplinePathFromSeries(series, width, height, pad);
  const yTicks = [0, 0.2, 0.4, 0.6, 0.8, 1];
  const xTicks = [0, 0.25, 0.5, 0.75, 1];
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const baseline = height - pad.b;
  const drop = icon('ZR-dropDown', { size: 8, cls: 'mr-detail-pdp__axis-caret' });

  const grid = yTicks.map((t) => {
    const y = pad.t + (1 - t) * innerH;
    return `
      <line class="mr-detail-pdp__grid" x1="${pad.l}" y1="${y}" x2="${width - pad.r}" y2="${y}" />
      <text class="mr-detail-pdp__axis-label" x="${pad.l - 10}" y="${y + 3}" text-anchor="end">${t.toFixed(1)}</text>`;
  }).join('');

  const xLabels = xTicks.map((t) => {
    const x = pad.l + t * innerW;
    return `<text class="mr-detail-pdp__axis-label" x="${x}" y="${baseline + 16}" text-anchor="middle">${Math.round(t * 100)}</text>`;
  }).join('');

  const markers = series.map((p) => {
    const { x, y } = pdpPointToPx(p, width, height, pad);
    return `<circle class="mr-detail-pdp__marker" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" />`;
  }).join('');

  const first = pdpPointToPx(series[0], width, height, pad);
  const last = pdpPointToPx(series[series.length - 1], width, height, pad);
  const areaPath = `${path} L${last.x.toFixed(1)} ${baseline} L${first.x.toFixed(1)} ${baseline} Z`;

  const titleY = pad.t + innerH / 2;
  const titleX = pad.l + innerW / 2;

  return `
    <svg class="mr-detail-pdp__svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"
         role="img" aria-label="Partial dependence for ${esc(featureName)}">
      ${grid}
      <path class="mr-detail-pdp__area" d="${areaPath}" />
      <path class="mr-detail-pdp__curve" d="${path}" fill="none" />
      ${markers}
      ${xLabels}
      <g class="mr-detail-pdp__axis-title-group" transform="translate(16 ${titleY}) rotate(-90)">
        <text class="mr-detail-pdp__axis-title" text-anchor="middle" dominant-baseline="middle">Prediction</text>
      </g>
      <foreignObject x="${titleX - 70}" y="${baseline + 28}" width="140" height="20">
        <div class="mr-detail-pdp__axis-caption" xmlns="http://www.w3.org/1999/xhtml" aria-hidden="true">
          <span>Feature value</span>${drop}
        </div>
      </foreignObject>
      <line class="mr-detail-pdp__guide" data-mr-pdp-guide hidden x1="0" y1="${pad.t}" x2="0" y2="${baseline}" />
      <circle class="mr-detail-pdp__dot" data-mr-pdp-dot hidden r="4.5" cx="0" cy="0" />
    </svg>`;
}

function detailPartialDependenceHtml(featureName = DETAIL_FEATURE_IMPORTANCE[0].name) {
  return `
    <section class="mr-detail-pdp" data-mr-pdp data-mr-pdp-feature="${esc(featureName)}"
             aria-labelledby="mr-detail-pdp-title">
      <header class="mr-detail-explanation__head">
        <h2 id="mr-detail-pdp-title" class="mr-detail-section__title">Partial Dependence</h2>
        ${detailSectionHelp('Partial Dependence', EXPLANATION_HELP.partialDependence)}
      </header>
      <div class="mr-detail-pdp__toolbar">
        <label class="za-input-label" for="mr-detail-pdp-feature">Feature</label>
        <div class="mr-detail-pdp__select" data-mr-pdp-select>
          ${selectField({
            id: 'mr-detail-pdp-feature',
            name: 'mr-detail-pdp-feature',
            value: featureName,
            label: 'Feature',
          })}
        </div>
      </div>
      <div class="mr-detail-pdp__chart" data-mr-pdp-chart>
        ${detailPdpChartSvg(featureName)}
        <div class="mr-detail-pdp__readout" data-mr-pdp-readout aria-live="polite"></div>
      </div>
      ${note({
        heading: false,
        icon: true,
        text: 'Mean model response while other features are held at their average. Hover the curve to inspect prediction vs feature value.',
        cls: 'mr-detail-pdp__note',
      })}
    </section>`;
}

function detailExplanationPanelHtml() {
  return `
    <div class="mr-detail-explanation" data-mr-explanation>
      ${detailFeatureImportanceHtml()}
      <hr class="mr-detail-explanation__divider" />
      ${detailPartialDependenceHtml()}
    </div>`;
}

function detailPlaceholderPanel(label) {
  return `
    <div class="mr-detail-placeholder">
      <p class="mr-empty mr-empty--secondary">${esc(label)} will appear here in a later iteration.</p>
    </div>`;
}

const WHAT_IF_FIELDS = [
  { id: 'account-balance', label: 'Account Balance' },
  { id: 'monthly-usage', label: 'Monthly Usage' },
  { id: 'support-tickets', label: 'Support Tickets' },
  { id: 'contract-length', label: 'Contract Length' },
];

function detailWhatIfEmptyHtml() {
  return `<div class="mr-detail-whatif__empty"></div>`;
}

function detailWhatIfChartSvg(churnProb = 0.874) {
  const retain = Math.max(0, Math.min(1, 1 - churnProb));
  const churn = Math.max(0, Math.min(1, churnProb));
  const size = 160;
  const cx = size / 2;
  const cy = size / 2;
  const r = 56;
  const c = 2 * Math.PI * r;
  const churnLen = churn * c;
  const retainLen = retain * c;
  const churnPct = (churn * 100).toFixed(1);
  const retainPct = (retain * 100).toFixed(1);

  return `
    <svg class="mr-detail-whatif__donut" viewBox="0 0 ${size} ${size}" role="img"
         aria-label="Prediction class probabilities"
         data-mr-whatif-donut
         data-churn-pct="${esc(churnPct)}"
         data-retain-pct="${esc(retainPct)}">
      <circle class="mr-detail-whatif__donut-track" cx="${cx}" cy="${cy}" r="${r}"
              fill="none" stroke-width="14" />
      <circle class="mr-detail-whatif__donut-retain" cx="${cx}" cy="${cy}" r="${r}"
              fill="none" stroke-width="14"
              stroke-dasharray="${retainLen} ${c}"
              stroke-dashoffset="0"
              transform="rotate(-90 ${cx} ${cy})"
              data-mr-whatif-arc="retain"
              data-pct="${esc(retainPct)}"
              tabindex="0"
              role="img"
              aria-label="Retain ${esc(retainPct)}%" />
      <circle class="mr-detail-whatif__donut-churn" cx="${cx}" cy="${cy}" r="${r}"
              fill="none" stroke-width="14"
              stroke-dasharray="${churnLen} ${c}"
              stroke-dashoffset="${-retainLen}"
              transform="rotate(-90 ${cx} ${cy})"
              data-mr-whatif-arc="churn"
              data-pct="${esc(churnPct)}"
              tabindex="0"
              role="img"
              aria-label="Churn ${esc(churnPct)}%" />
      <text class="mr-detail-whatif__donut-value" data-mr-whatif-hover-value
            x="${cx}" y="${cy - 4}" text-anchor="middle"></text>
      <text class="mr-detail-whatif__donut-label" data-mr-whatif-hover-label
            x="${cx}" y="${cy + 16}" text-anchor="middle"></text>
    </svg>`;
}

function detailWhatIfResultHtml(churnProb = 0.874) {
  return `
    <div class="mr-detail-whatif__result">
      <div class="mr-detail-whatif__chart">
        ${detailWhatIfChartSvg(churnProb)}
        <ul class="mr-detail-whatif__legend" aria-label="Chart legend">
          <li class="mr-detail-whatif__legend-item">
            <span class="mr-detail-whatif__swatch is-churn" aria-hidden="true"></span>
            Churn
          </li>
          <li class="mr-detail-whatif__legend-item">
            <span class="mr-detail-whatif__swatch is-retain" aria-hidden="true"></span>
            Retain
          </li>
        </ul>
      </div>
    </div>`;
}

function detailWhatIfPanel() {
  const fields = WHAT_IF_FIELDS.map((f) => {
    const fieldId = `mr-whatif-${f.id}`;
    return `
      <div class="mr-detail-whatif__field">
        <label class="za-input-label" for="${esc(fieldId)}">${esc(f.label)}</label>
        ${textField({
          id: fieldId,
          name: fieldId,
          value: '',
          placeholder: 'Type here',
          label: f.label,
        })}
      </div>`;
  }).join('');

  return `
    <div class="mr-detail-whatif" data-mr-whatif>
      <section class="mr-detail-whatif__inputs" aria-labelledby="mr-whatif-inputs-title">
        <h2 id="mr-whatif-inputs-title" class="mr-detail-section__title">Input Features</h2>
        <form class="mr-detail-whatif__form" data-mr-whatif-form>
          ${fields}
          ${button({
            label: 'Process Prediction',
            primary: true,
            id: 'mr-whatif-process',
            cls: 'mr-detail-whatif__submit',
            disabled: true,
          })}
        </form>
      </section>
      <section class="mr-detail-whatif__output" aria-labelledby="mr-whatif-output-title">
        <h2 id="mr-whatif-output-title" class="mr-detail-section__title">Prediction Output</h2>
        <div class="mr-detail-whatif__output-body" data-mr-whatif-output>
          ${detailWhatIfEmptyHtml()}
        </div>
      </section>
    </div>`;
}

function detailTabPanelHtml(tabId, model, versionRow) {
  if (tabId === 'details') return detailDetailsPanel(model, versionRow);
  if (tabId === 'explanation') return detailExplanationPanelHtml();
  if (tabId === 'what-if') return detailWhatIfPanel();
  if (tabId === 'deployments') return detailDeploymentsPanel(model, versionRow);
  if (tabId === 'activity') return detailActivityPanel(model, versionRow);
  const label = DETAIL_TABS.find((t) => t.id === tabId)?.label || 'Content';
  return detailPlaceholderPanel(label);
}

function parseDetailNavItemId(itemId) {
  const match = String(itemId || '').match(/^(.+)::(.+)$/);
  if (!match) return null;
  return { modelId: match[1], version: match[2] };
}

function buildDetailNavSections(selectedModelId, selectedVersionId, query = '') {
  const q = query.trim().toLowerCase();
  const rows = MODELS.filter((m) => !q || m.name.toLowerCase().includes(q));
  if (!rows.length) {
    return {
      sections: [],
      emptyHtml: `<p class="mr-empty mr-empty--secondary">No models match your search.</p>`,
    };
  }
  return {
    emptyHtml: '',
    sections: rows.map((m) => ({
      id: m.id,
      label: m.name,
      expanded: m.id === selectedModelId,
      items: (m.versionRows || []).map((v) => ({
        id: `${m.id}::${v.version}`,
        label: v.name,
        selected: m.id === selectedModelId && v.version === selectedVersionId,
        cls: 'mr-detail__nav-version',
      })),
    })),
  };
}

function detailSidePaneHtml(selectedModelId, selectedVersionId, query = '') {
  const { sections, emptyHtml } = buildDetailNavSections(selectedModelId, selectedVersionId, query);
  return sidePane({
    title: 'Models',
    showHeading: true,
    showSearch: true,
    searchPlaceholder: 'Search',
    searchId: 'mr-detail-search',
    layout: 'tree',
    cls: 'za-side-pane--fill mr-detail__side-pane',
    sections,
    navHtml: emptyHtml || undefined,
  });
}

function detailNavTreeHtml(selectedModelId, selectedVersionId, query = '') {
  const { sections, emptyHtml } = buildDetailNavSections(selectedModelId, selectedVersionId, query);
  if (emptyHtml) return emptyHtml;
  const shell = sidePane({
    title: 'Models',
    showHeading: false,
    showSearch: false,
    layout: 'tree',
    sections,
  });
  const host = document.createElement('div');
  host.innerHTML = shell;
  return host.querySelector('.za-side-pane__nav')?.innerHTML || '';
}

/** Append version id badge beside each detail nav version title (side-pane labels are text-only). */
function decorateDetailVersionNav(root) {
  root?.querySelectorAll('.mr-detail__nav-version').forEach((btn) => {
    if (btn.querySelector('.mr-version-badge')) return;
    const itemId = btn.getAttribute('data-side-pane-item') || '';
    const version = itemId.includes('::') ? itemId.slice(itemId.lastIndexOf('::') + 2) : '';
    if (!version) return;
    btn.insertAdjacentHTML(
      'beforeend',
      status({ status: 'info', label: version, showIcon: false, cls: 'mr-version-badge' }),
    );
  });
}

function renderModelDetailPage(modelId, versionId) {
  const model = getModelById(modelId) || MODELS[0];
  const selectedId = model?.id || modelId;
  const versionRow = resolveVersionRow(model, versionId);
  const selectedVersionId = versionRow?.version || versionId;
  const title = versionRow?.name || model.name;

  return `
    <div class="mr-page mr-page--detail">
      <header class="mr-header">
        <div class="mr-v2-breadcrumb-bar" data-mr-v2-breadcrumb>
          ${mrV2BreadcrumbHtml({
            modelId: selectedId,
            currentLabel: title,
            currentMenu: true,
          })}
        </div>
      </header>
      <div class="mr-detail">
        <div class="mr-detail__nav" data-mr-detail-nav>
          ${detailSidePaneHtml(selectedId, selectedVersionId)}
        </div>

        <div class="mr-detail__main">
          <header class="mr-detail__header">
            <div class="mr-detail__header-start">
              <button type="button" class="mr-detail__back" data-mr-detail-back
                      aria-label="Back to versions">
                ${DETAIL_BACK}
              </button>
              <h1 class="mr-detail__title">${esc(title)}</h1>
              <span class="mr-detail__status" data-mr-detail-status>${modelHeaderStatus(versionRow)}</span>
              <button type="button" class="mr-detail__icon-btn" data-mr-detail-refresh
                      aria-label="Refresh" data-tooltip="Refresh">
                ${icon('ZR-refresh', { size: 16 })}
              </button>
              <button type="button" class="mr-detail__icon-btn" data-mr-detail-more
                      aria-label="More options" aria-haspopup="menu" aria-expanded="false">
                ${icon('ZR-more', { size: 16 })}
              </button>
            </div>
            <div class="mr-detail__header-actions">
              ${button({
                label: 'Retrain',
                primary: true,
                id: 'mr-detail-retrain',
                cls: 'mr-detail__action',
                icon: icon('ZR-refresh', { size: 14 }),
              })}
              ${button({
                label: 'Deploy',
                primary: false,
                id: 'mr-detail-deploy',
                cls: 'mr-detail__action',
                icon: icon('ZR-createNew', { size: 14 }),
              })}
            </div>
          </header>

          <div class="mr-detail__tabs">
            ${tabs({
              tier: 'primary',
              labels: DETAIL_TABS.map((t) => t.label),
              selected: 0,
              bottomLine: true,
              name: 'mr-detail-tabs',
              cls: 'mr-detail-tabs',
            })}
          </div>

          <div class="mr-detail__body" data-mr-detail-body>
            ${detailTabPanelHtml('details', model, versionRow)}
          </div>
        </div>
      </div>
      <div class="mr-pane-host" data-mr-deploy-host hidden aria-hidden="true"></div>
    </div>`;
}

function initModelDetailPage(modelId, versionId) {
  const root = document.querySelector('.mr-page--detail');
  if (!root) return;

  openTopbarTab({
    id: 'model-registry-v2',
    label: 'Model Registry',
    route: '/model-registry-v2',
    iconId: 'ZA-AutoML_nav',
  });

  let selectedId = getModelById(modelId)?.id || MODELS[0]?.id;
  let selectedVersionId = resolveVersionRow(getModelById(selectedId), versionId)?.version;
  const versionActions = initVersionActionFlows({ models: MODELS });
  const deployPane = initDeployPaneFlow(root, { models: MODELS });

  const versionCtx = () => {
    const model = getModelById(selectedId);
    const row = resolveVersionRow(model, selectedVersionId);
    return {
      modelId: selectedId,
      version: row?.version,
      versionName: row?.name,
      status: row?.status,
    };
  };

  const navHost = root.querySelector('[data-mr-detail-nav]');
  const bodyEl = root.querySelector('[data-mr-detail-body]');
  const statusEl = root.querySelector('[data-mr-detail-status]');
  const titleEl = root.querySelector('.mr-detail__title');
  let searchQuery = '';

  const currentTabIndex = () => {
    const selected = root.querySelector('[data-tabs-name="mr-detail-tabs"] .za-tabs__tab.is-selected');
    return selected ? Number(selected.dataset.tabsIndex) : 0;
  };

  const syncBody = (tabIndex = currentTabIndex()) => {
    const model = getModelById(selectedId);
    if (!model || !bodyEl) return;
    const versionRow = resolveVersionRow(model, selectedVersionId);
    const tab = DETAIL_TABS[tabIndex] || DETAIL_TABS[0];
    bodyEl.innerHTML = detailTabPanelHtml(tab.id, model, versionRow);
    if (tab.id === 'explanation') wireExplanationPanel(bodyEl);
    if (tab.id === 'what-if') wireWhatIfPanel(bodyEl);
    if (tab.id === 'deployments') {
      wireRowMenus(bodyEl, 'deployment', {
        editDeployment: (idOrName) => {
          const dep = getDeploymentById(idOrName) || getDeploymentByName(idOrName);
          deployPane.open(deploymentEditPrefill(dep));
        },
      });
      wireDeploymentsList(bodyEl);
    }
    if (tab.id === 'activity') wireActivityPanel(bodyEl, model, versionRow);
  };

  const wireActivityPanel = (host, model, versionRow) => {
    const root = host.querySelector('[data-mr-activity]');
    const calHost = host.querySelector('[data-mr-activity-calendar]');
    const dateEl = host.querySelector('[data-mr-activity-date]');
    const tableHost = host.querySelector('[data-mr-activity-table]');
    if (!root || !calHost || !tableHost) return;

    const log = getActivityLog(model, versionRow);
    const dayStatuses = activityDayStatuses(log);
    const initial = latestActivityDate(log)
      || calHost.querySelector('[data-za-calendar-day].is-selected')?.dataset.zaCalendarDay
      || null;

    const paintDay = (iso) => {
      const day = log.days?.[iso];
      if (dateEl) dateEl.textContent = `Date: ${formatLongDate(iso)}`;
      tableHost.innerHTML = activityTableBodyHtml(day?.rows || []);
    };

    initCalendar(calHost, {
      dayStatuses,
      selectedDate: initial,
      subtitle: 'Data Synchronization history for the last 45 days',
      onSelect: paintDay,
    });
  };

  const wireWhatIfPanel = (host) => {
    const form = host.querySelector('[data-mr-whatif-form]');
    const output = host.querySelector('[data-mr-whatif-output]');
    const processBtn = host.querySelector('#mr-whatif-process');
    if (!form || !output || !processBtn) return;

    const inputs = [...form.querySelectorAll('.mr-detail-whatif__field .ZATextInput, .mr-detail-whatif__field input')];

    const syncProcessEnabled = () => {
      const ready = inputs.length > 0 && inputs.every((input) => String(input.value || '').trim() !== '');
      processBtn.disabled = !ready;
    };

    const bindDonutHover = (root) => {
      const svg = root.querySelector('[data-mr-whatif-donut]');
      if (!svg) return;
      const valueEl = svg.querySelector('[data-mr-whatif-hover-value]');
      const labelEl = svg.querySelector('[data-mr-whatif-hover-label]');

      const show = (arc) => {
        const kind = arc?.dataset.mrWhatifArc;
        const pct = arc?.dataset.pct;
        if (!kind || !pct) return;
        const label = kind === 'churn' ? 'Churn' : 'Retain';
        if (valueEl) valueEl.textContent = `${pct}%`;
        if (labelEl) labelEl.textContent = label;
      };

      const clear = () => {
        if (valueEl) valueEl.textContent = '';
        if (labelEl) labelEl.textContent = '';
      };

      svg.querySelectorAll('[data-mr-whatif-arc]').forEach((arc) => {
        arc.addEventListener('pointerenter', () => show(arc));
        arc.addEventListener('pointerleave', clear);
        arc.addEventListener('focus', () => show(arc));
        arc.addEventListener('blur', clear);
      });
    };

    const runPrediction = (event) => {
      event.preventDefault();
      if (processBtn.disabled) return;
      output.innerHTML = detailWhatIfResultHtml();
      bindDonutHover(output);
    };

    inputs.forEach((input) => {
      input.addEventListener('input', syncProcessEnabled);
      input.addEventListener('change', syncProcessEnabled);
    });
    syncProcessEnabled();

    form.addEventListener('submit', runPrediction);
    processBtn.addEventListener('click', runPrediction);
  };

  const interpolatePdp = (series, x) => {
    if (!series?.length) return 0;
    if (x <= series[0][0]) return series[0][1];
    if (x >= series[series.length - 1][0]) return series[series.length - 1][1];
    for (let i = 0; i < series.length - 1; i += 1) {
      const [x0, y0] = series[i];
      const [x1, y1] = series[i + 1];
      if (x >= x0 && x <= x1) {
        const t = (x - x0) / (x1 - x0 || 1);
        return y0 + (y1 - y0) * t;
      }
    }
    return series[series.length - 1][1];
  };

  const wirePartialDependence = (host) => {
    const rootPdp = host.querySelector('[data-mr-pdp]');
    if (!rootPdp) return;

    let feature = rootPdp.dataset.mrPdpFeature || DETAIL_FEATURE_IMPORTANCE[0].name;
    const selectWrap = rootPdp.querySelector('[data-mr-pdp-select] .za-input-field');
    const input = selectWrap?.querySelector('input');
    const chartHost = rootPdp.querySelector('[data-mr-pdp-chart]');
    let axisObserver = null;

    /* viewBox text is scaled with the chart, so a 14px font-size does not paint at 14px.
       Divide by the screen scale so the axis labels stay at --za-text-md. */
    const syncPdpAxisLabelSize = (svg) => {
      const scale = svg.getScreenCTM()?.a || (svg.getBoundingClientRect().width / 720);
      if (!scale) return;
      const target = parseFloat(getComputedStyle(svg).getPropertyValue('--za-text-md')) || 14;
      const userUnits = target / scale;
      svg.querySelectorAll('.mr-detail-pdp__axis-label').forEach((label) => {
        label.style.fontSize = `${userUnits}px`;
      });
    };

    const bindChartHover = (chartEl, featureName) => {
      const svg = chartEl?.querySelector('.mr-detail-pdp__svg');
      const guide = chartEl?.querySelector('[data-mr-pdp-guide]');
      const dot = chartEl?.querySelector('[data-mr-pdp-dot]');
      const readout = chartEl?.querySelector('[data-mr-pdp-readout]');
      if (!svg || !guide || !dot) return;

      axisObserver?.disconnect();
      syncPdpAxisLabelSize(svg);
      axisObserver = new ResizeObserver(() => syncPdpAxisLabelSize(svg));
      axisObserver.observe(svg);

      const pad = { t: 16, r: 16, b: 64, l: 64 };
      const width = 720;
      const height = 340;
      const innerW = width - pad.l - pad.r;
      const innerH = height - pad.t - pad.b;
      const series = DETAIL_PDP_SERIES[featureName] || DETAIL_PDP_SERIES['Account Balance'];

      const updateAt = (clientX) => {
        const rect = svg.getBoundingClientRect();
        const sx = ((clientX - rect.left) / rect.width) * width;
        const xNorm = Math.max(0, Math.min(1, (sx - pad.l) / innerW));
        const y = interpolatePdp(series, xNorm);
        const px = pad.l + xNorm * innerW;
        const py = pad.t + (1 - y) * innerH;
        guide.setAttribute('x1', String(px));
        guide.setAttribute('x2', String(px));
        guide.hidden = false;
        dot.setAttribute('cx', String(px));
        dot.setAttribute('cy', String(py));
        dot.hidden = false;
        if (readout) {
          readout.textContent = `Value ${Math.round(xNorm * 100)} · Prediction ${y.toFixed(2)}`;
        }
      };

      svg.addEventListener('pointermove', (e) => updateAt(e.clientX));
      svg.addEventListener('pointerleave', () => {
        guide.hidden = true;
        dot.hidden = true;
        if (readout) readout.textContent = '';
      });
    };

    const renderChart = () => {
      if (!chartHost) return;
      chartHost.innerHTML = `
        ${detailPdpChartSvg(feature)}
        <div class="mr-detail-pdp__readout" data-mr-pdp-readout aria-live="polite"></div>`;
      bindChartHover(chartHost, feature);
    };

    if (selectWrap && input) {
      const menu = createDropdownMenu(
        DETAIL_FEATURE_IMPORTANCE.map((f) => ({
          label: f.name,
          onClick: () => {
            feature = f.name;
            rootPdp.dataset.mrPdpFeature = feature;
            input.value = feature;
            renderChart();
          },
        })),
      );
      const open = (event) => {
        event.preventDefault();
        event.stopPropagation();
        menu.toggle(selectWrap);
      };
      selectWrap.addEventListener('click', open);
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') open(event);
      });
    }

    bindChartHover(chartHost, feature);
  };

  const wireExplanationPanel = (host) => {
    wirePartialDependence(host);
  };

  const syncHeader = () => {
    const model = getModelById(selectedId);
    const versionRow = resolveVersionRow(model, selectedVersionId);
    const title = versionRow?.name || model?.name || '';
    if (titleEl) titleEl.textContent = title;
    if (statusEl) statusEl.innerHTML = modelHeaderStatus(versionRow);
    const crumbLabel = root.querySelector('.mr-v2-breadcrumb__current-label');
    if (crumbLabel) crumbLabel.textContent = title;
  };

  const onNavSelect = (itemId) => {
    const parsed = parseDetailNavItemId(itemId);
    if (!parsed) return;
    const { modelId, version } = parsed;
    if (modelId === selectedId && version === selectedVersionId) return;
    location.hash = `#/model-registry-v2/models/${encodeURIComponent(modelId)}/${encodeURIComponent(version)}`;
  };

  initSidePane(navHost, { onSelect: onNavSelect });
  decorateDetailVersionNav(navHost);

  navHost?.querySelector('#mr-detail-search')?.addEventListener('input', (event) => {
    searchQuery = event.target.value;
    const nav = navHost.querySelector('.za-side-pane__nav');
    if (!nav) return;
    nav.innerHTML = detailNavTreeHtml(selectedId, selectedVersionId, searchQuery);
    decorateDetailVersionNav(navHost);
  });

  root.querySelector('[data-mr-detail-back]')?.addEventListener('click', () => {
    openVersionsList(selectedId);
  });

  root.querySelector('[data-mr-detail-refresh]')?.addEventListener('click', () => {
    notify('Model details refreshed.', 'info');
  });

  const moreBtn = root.querySelector('[data-mr-detail-more]');
  if (moreBtn) {
    const moreMenu = createDropdownMenu([
      { label: 'Archive model', onClick: () => notify('Model archived.', 'success') },
      'divider',
      {
        label: 'Delete model',
        danger: true,
        onClick: () => confirmDeleteModelDetail(titleEl?.textContent?.trim()),
      },
    ]);
    moreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      moreMenu.toggle(e.currentTarget);
    });
  }

  const refreshDetailNav = () => {
    const nav = navHost?.querySelector('.za-side-pane__nav');
    if (!nav) return;
    nav.innerHTML = detailNavTreeHtml(selectedId, selectedVersionId, searchQuery);
    decorateDetailVersionNav(navHost);
  };

  const commitTitleEdit = () => {
    if (!titleEl || titleEl.getAttribute('contenteditable') !== 'true') return;
    const previous = titleEl.dataset.mrTitleDraft || titleEl.textContent || '';
    const next = String(titleEl.textContent || '').trim();
    titleEl.removeAttribute('contenteditable');
    titleEl.classList.remove('is-editing');
    delete titleEl.dataset.mrTitleDraft;

    if (!next) {
      titleEl.textContent = previous;
      return;
    }

    const model = getModelById(selectedId);
    const versionRow = resolveVersionRow(model, selectedVersionId);
    if (versionRow) {
      versionRow.name = next;
    } else if (model) {
      model.name = next;
    }
    titleEl.textContent = next;
    refreshDetailNav();
    notify('Version name updated.', 'success');
  };

  const cancelTitleEdit = () => {
    if (!titleEl || titleEl.getAttribute('contenteditable') !== 'true') return;
    titleEl.textContent = titleEl.dataset.mrTitleDraft || titleEl.textContent || '';
    titleEl.removeAttribute('contenteditable');
    titleEl.classList.remove('is-editing');
    delete titleEl.dataset.mrTitleDraft;
  };

  titleEl?.addEventListener('dblclick', () => {
    if (titleEl.getAttribute('contenteditable') === 'true') return;
    titleEl.dataset.mrTitleDraft = titleEl.textContent || '';
    titleEl.setAttribute('contenteditable', 'true');
    titleEl.classList.add('is-editing');
    titleEl.focus();
    const range = document.createRange();
    range.selectNodeContents(titleEl);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  });

  titleEl?.addEventListener('keydown', (event) => {
    if (titleEl.getAttribute('contenteditable') !== 'true') return;
    if (event.key === 'Enter') {
      event.preventDefault();
      commitTitleEdit();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      cancelTitleEdit();
    }
  });

  titleEl?.addEventListener('blur', () => {
    commitTitleEdit();
  });

  root.querySelector('#mr-detail-retrain')?.addEventListener('click', () => {
    versionActions.retrain(versionCtx());
  });

  root.querySelector('#mr-detail-deploy')?.addEventListener('click', () => {
    versionActions.deployVersion(versionCtx());
  });

  initTabs(root);
  const tabList = root.querySelector('[data-tabs-name="mr-detail-tabs"]');
  const syncDetailTab = () => {
    syncBody(currentTabIndex());
  };
  tabList?.addEventListener('click', syncDetailTab);
  tabList?.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
      requestAnimationFrame(syncDetailTab);
    }
  });

  syncHeader();

  const crumbTrigger = root.querySelector('[data-mr-v2-crumb-version]');
  if (crumbTrigger) {
    const model = getModelById(selectedId);
    const items = (model?.versionRows || []).map((v) => ({
      label: v.name,
      onClick: () => openVersionDetail(selectedId, v.version),
    }));
    if (items.length) {
      const crumbMenu = createDropdownMenu(items);
      crumbTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        crumbMenu.toggle(e.currentTarget);
      });
    }
  }
}

function renderVersionsListPage(modelId) {
  const model = getModelById(modelId) || MODELS[0];
  const id = model?.id || modelId;
  const modelName = model?.name || 'Model';
  /* Same Model Registry shell as list — only primary tabs are replaced by breadcrumbs. */
  return `
    <div class="mr-page mr-page--nested" data-mr-nest="versions" data-mr-nest-model="${esc(id)}">
      <header class="mr-header">
        <div class="mr-v2-breadcrumb-bar" data-mr-v2-breadcrumb>
          ${mrV2BreadcrumbHtml({ modelId: id })}
        </div>
      </header>

      <div class="mr-card">
        <section class="mr-panel" data-mr-panel="versions" aria-label="Versions for ${esc(modelName)}">
          <header class="mr-section-head">
            <div class="mr-section-head__actions">
              ${searchField({
                name: 'mr-search-versions',
                placeholder: 'Search',
                label: 'Search versions',
                cls: 'mr-search',
              })}
              <button type="button" class="za-btn za-btn--primary mr-action-btn"
                      data-mr-versions-add>
                <span class="mr-btn-plus" aria-hidden="true">+</span>
                <span class="za-btn__label">Add version</span>
              </button>
            </div>
          </header>
          <div class="mr-panel__body" data-mr-versions-body>
            ${versionTableHtml(model)}
          </div>
        </section>
      </div>

      <div class="mr-pane-host" data-mr-deploy-host hidden aria-hidden="true"></div>
      <div class="mr-register-host" data-mr-register-host hidden aria-hidden="true"></div>
    </div>`;
}

function initVersionsListPage(modelId) {
  const root = document.querySelector('.mr-page--nested[data-mr-nest="versions"]');
  if (!root) return;

  openTopbarTab({
    id: 'model-registry-v2',
    label: 'Model Registry',
    route: MR_BASE,
    iconId: 'ZA-AutoML_nav',
  });

  const model = getModelById(modelId) || MODELS[0];
  const versionActions = initVersionActionFlows({ models: MODELS });
  const body = root.querySelector('[data-mr-versions-body]');
  const search = root.querySelector('input[name="mr-search-versions"]');

  const paint = (query = '') => {
    if (!body || !model) return;
    const q = query.trim().toLowerCase();
    const filtered = {
      ...model,
      versionRows: (model.versionRows || []).filter((v) => {
        if (!q) return true;
        return [v.name, v.version, v.status, sourceLabel(v.source), v.performance, v.lastModified]
          .some((val) => String(val).toLowerCase().includes(q));
      }),
    };
    if (!(filtered.versionRows || []).length && q) {
      body.innerHTML = `<p class="mr-empty">No versions match your search.</p>`;
      return;
    }
    body.innerHTML = versionTableHtml(filtered);
    wireRowMenus(body, 'version', versionActions);
    wireVersionRows(body, versionActions);
  };

  search?.addEventListener('input', (e) => paint(e.target.value));
  root.querySelector('[data-mr-versions-add]')?.addEventListener('click', () => {
    notify('Add version flow opened.', 'info');
  });

  initRegisterModelFlow(root);
  initDeployPaneFlow(root, { models: MODELS });
  paint();
}

const DEPLOY_DETAIL_TABS = [
  { id: 'details', label: 'Details' },
  { id: 'run-jobs', label: 'Run Jobs' },
  { id: 'monitoring', label: 'Monitoring' },
  { id: 'activity', label: 'Activity Log' },
];

const DEPLOY_ICON_PLAY = `
  <svg class="za-btn__icon" viewBox="0 0 14 14" width="16" height="16" fill="none" aria-hidden="true">
    <path d="M3.5 2.5v9l8-4.5-8-4.5Z" fill="currentColor"/>
  </svg>`;

const DEPLOY_ICON_PAUSE = `
  <svg class="za-btn__icon" viewBox="0 0 14 14" width="16" height="16" fill="none" aria-hidden="true">
    <path d="M4 2.5h2.2v9H4V2.5Zm3.8 0H10v9H7.8V2.5Z" fill="currentColor"/>
  </svg>`;

function deployNavCardHtml(dep, selectedId) {
  const selected = dep.id === selectedId ? ' is-selected' : '';
  return `
    <button type="button" class="mr-deploy-nav__card${selected}"
            data-mr-deploy-nav="${esc(dep.id)}"
            aria-current="${dep.id === selectedId ? 'page' : 'false'}">
      <div class="mr-deploy-nav__card-top">
        <span class="mr-deploy-nav__card-title">${esc(dep.name)}</span>
        <span class="mr-deploy-nav__card-badges">
          ${deployStatus(dep.status)}
        </span>
      </div>
      <p class="mr-deploy-nav__card-model">${esc(dep.model)}</p>
    </button>`;
}

function deployNavListHtml(selectedId, query = '') {
  const q = query.trim().toLowerCase();
  const rows = DEPLOYMENTS.filter((d) => {
    if (!q) return true;
    return [d.name, d.model, d.version, d.environment, d.status]
      .some((v) => String(v).toLowerCase().includes(q));
  });
  if (!rows.length) {
    return `<p class="mr-empty mr-empty--secondary">No deployments match your search.</p>`;
  }
  return rows.map((d) => deployNavCardHtml(d, selectedId)).join('');
}

function deployDetailSummaryHtml(dep) {
  return `
    <section class="mr-detail-section" aria-labelledby="mr-deploy-summary-title">
      <h2 id="mr-deploy-summary-title" class="mr-detail-section__title">Deployment Summary</h2>
      <div class="mr-detail-kv">
        ${detailKvRow('Status', deployStatus(dep.status))}
        ${detailKvRow('Environment', deployEnvStatus(dep.environment))}
        ${detailKvRow('Model', esc(dep.model))}
        ${detailKvRow('Version', esc(dep.version))}
        ${detailKvRow('Schedule', esc(dep.scheduleLabel || dep.schedule || '—'))}
        ${detailKvRow('Last Run', esc(dep.lastRun || '—'))}
        ${detailKvRow('Deployed By', esc(dep.createdBy || '—'))}
        ${detailKvRow('Deployed At', esc(dep.deployedAt || '—'))}
      </div>
    </section>`;
}

function deployDetailEndpointHtml(dep) {
  return `
    <section class="mr-detail-section" aria-labelledby="mr-deploy-endpoint-title">
      <h2 id="mr-deploy-endpoint-title" class="mr-detail-section__title">Endpoint Configuration</h2>
      <div class="mr-detail-kv">
        ${detailKvRow('Endpoint URL', textField({
          id: 'mr-deploy-endpoint-url',
          name: 'mr-deploy-endpoint-url',
          value: dep.endpoint || '',
          label: 'Endpoint URL',
          readonly: true,
        }))}
        ${detailKvRow('Server Configuration', esc(dep.serverConfig || '—'))}
      </div>
    </section>`;
}

function deployDetailDataHtml(dep) {
  const cfg = dep.dataConfig || {};
  return `
    <section class="mr-detail-section" aria-labelledby="mr-deploy-data-title">
      <h2 id="mr-deploy-data-title" class="mr-detail-section__title">Data Configuration</h2>
      <div class="mr-detail-kv">
        ${detailKvRow('Input Table', esc(cfg.inputTable || '—'))}
        ${detailKvRow('Output Table', esc(cfg.outputTable || '—'))}
        ${detailKvRow('Prediction Column', esc(cfg.predictionColumn || '—'))}
        ${detailKvRow('Write Mode', esc(cfg.writeMode || '—'))}
      </div>
    </section>`;
}

function runJobStatus(kind) {
  if (kind === 'failed') {
    return status({ status: 'failed', label: 'Failed', showIcon: false });
  }
  if (kind === 'running') {
    return status({ status: 'progress', label: 'Running', showIcon: false });
  }
  return status({ status: 'success', label: 'Success', showIcon: false });
}

function getDeployRunJobs(dep) {
  if (!dep) return [];
  const input = dep.dataConfig?.inputTable || '—';
  const output = dep.dataConfig?.outputTable || dep.dataConfig?.outputColumn || '—';
  const schedule = dep.scheduleLabel || dep.schedule || 'Manual';
  const seed = [
    {
      id: `${dep.id}-job-1`,
      name: `${dep.name} — Primary`,
      input,
      output,
      lastRun: dep.lastRun || '—',
      schedule,
      status: dep.status === 'paused' ? 'failed' : 'success',
    },
    {
      id: `${dep.id}-job-2`,
      name: `${dep.name} — Batch`,
      input,
      output,
      lastRun: '1 day ago',
      schedule: schedule === 'Real-time' ? 'Daily' : schedule,
      status: 'success',
    },
    {
      id: `${dep.id}-job-3`,
      name: `${dep.name} — Validation`,
      input,
      output,
      lastRun: '3 days ago',
      schedule: 'Manual',
      status: 'running',
    },
  ];
  return seed;
}

function deployRunJobActionsCell(job) {
  return `
    <div class="za-table__td za-table__td--actions mr-table__actions mr-run-job-actions" role="cell">
      <div class="mr-run-job-actions__btns">
        <button type="button" class="za-table__action" data-mr-run-job-play="${esc(job.id)}"
                aria-label="Run ${esc(job.name)}">
          ${icon('ZA-play', { size: 16 })}
        </button>
        <button type="button" class="za-table__action" data-mr-run-job-edit="${esc(job.id)}"
                aria-label="Edit ${esc(job.name)}">
          ${icon('ZA-edit', { size: 16 })}
        </button>
        <button type="button" class="za-table__action" data-mr-run-job-delete="${esc(job.id)}"
                aria-label="Delete ${esc(job.name)}">
          ${icon('ZR-trash', { size: 16 })}
        </button>
      </div>
    </div>`;
}

function deployRunJobRow(job) {
  return `
    <div class="za-table__row mr-run-job-row" role="row" data-mr-run-job-id="${esc(job.id)}">
      ${tableCellText({ title: job.name })}
      ${tableCellPlain(job.input)}
      ${tableCellPlain(job.output)}
      ${tableCellPlain(job.lastRun)}
      ${tableCellPlain(job.schedule)}
      <div class="za-table__td" role="cell" data-mr-run-job-status>${runJobStatus(job.status)}</div>
      ${deployRunJobActionsCell(job)}
    </div>`;
}

function deployRunJobsPanel(dep) {
  const rows = getDeployRunJobs(dep);
  if (!rows.length) {
    return `
      <div class="mr-empty-state">
        <p class="mr-empty">No run jobs for this deployment</p>
        <p class="mr-empty mr-empty--secondary">Scheduled or manual runs will appear here.</p>
      </div>`;
  }
  return `
    <div class="za-table mr-table mr-table--run-jobs" role="table"
         aria-label="Run jobs for ${esc(dep.name)}">
      ${tableHeadRow(['Run Name', 'Input', 'Output', 'Last Run', 'Schedule', 'Status', ''])}
      <div class="za-table__body">${rows.map(deployRunJobRow).join('')}</div>
    </div>`;
}

function wireDeployRunJobs(scope) {
  if (!scope) return;
  scope.querySelectorAll('[data-mr-run-job-play]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = btn.closest('[data-mr-run-job-id]');
      const statusEl = row?.querySelector('[data-mr-run-job-status]');
      const name = row?.querySelector('.za-table__title')?.textContent?.trim() || 'Run job';
      const running = btn.getAttribute('data-mr-run-job-running') === 'true';

      if (running) {
        btn.innerHTML = icon('ZA-play', { size: 16 });
        btn.setAttribute('aria-label', `Run ${name}`);
        btn.removeAttribute('data-mr-run-job-running');
        if (statusEl) statusEl.innerHTML = runJobStatus('success');
        notify(`Paused "${name}".`, 'success');
        return;
      }

      btn.innerHTML = icon('ZA-Pause', { size: 16 });
      btn.setAttribute('aria-label', `Pause ${name}`);
      btn.setAttribute('data-mr-run-job-running', 'true');
      if (statusEl) statusEl.innerHTML = runJobStatus('running');
      notify(`Started "${name}".`, 'success');
    });
  });
  scope.querySelectorAll('[data-mr-run-job-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      notify('Edit run job settings.', 'info');
    });
  });
  scope.querySelectorAll('[data-mr-run-job-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = btn.closest('[data-mr-run-job-id]');
      const name = row?.querySelector('.za-table__title')?.textContent?.trim() || 'this run job';
      const alert = createAlertDialog({
        title: 'Are you sure you want to Delete?',
        description: `This will permanently remove "${name}".`,
        actions: [
          { label: 'Cancel', primary: false },
          {
            label: 'Delete',
            primary: true,
            danger: true,
            onClick: ({ close }) => {
              row?.remove();
              notify('Run job deleted.', 'success');
              close();
            },
          },
        ],
      });
      alert.open();
    });
  });
}

const MONITOR_RUN_TYPES = ['API', 'Batch', 'Scheduled'];
const MONITOR_TIME_RANGES = ['Last 7 Days', 'Last 30 Days', 'Last 90 Days', 'Last 1 Year'];

const MONITOR_KPIS = [
  { label: 'Total Predictions', value: '1.2M' },
  { label: 'Total Requests', value: '45.3K' },
  { label: 'Median Response Time', value: '125ms' },
  { label: 'Median Execution Time', value: '87ms' },
  { label: 'Peak Load', value: '1,234' },
  { label: 'Consumers', value: '23' },
  { label: 'Data Error Rate', value: '1.2%' },
  { label: 'System Error Rate', value: '0.3%' },
  { label: 'Cache Hit Rate', value: '78.5%' },
];

/** Hourly prediction volume mock (0h–23h) for Monitoring chart. */
const MONITOR_PREDICTION_HOURS = [
  420, 380, 510, 650, 580, 470, 390, 440, 520, 610, 480, 350,
  210, 280, 360, 430, 560, 720, 680, 590, 540, 500, 460, 410,
];

function monitorPredictionsChartSvg() {
  const values = MONITOR_PREDICTION_HOURS;
  const width = 720;
  const height = 280;
  const pad = { t: 16, r: 16, b: 48, l: 56 };
  const chartW = width - pad.l - pad.r;
  const chartH = height - pad.t - pad.b;
  const max = 800;
  const yTicks = [0, 200, 400, 600, 800];
  const barGap = 3;
  const barW = (chartW - barGap * (values.length - 1)) / values.length;
  const baseline = pad.t + chartH;

  const hGrid = yTicks.map((t) => {
    const y = pad.t + chartH * (1 - t / max);
    return `
      <line class="mr-deploy-monitoring__grid" x1="${pad.l}" y1="${y.toFixed(1)}" x2="${width - pad.r}" y2="${y.toFixed(1)}" />
      <text class="mr-deploy-monitoring__tick" x="${pad.l - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end">${t}</text>`;
  }).join('');

  const vGrid = values.map((_, i) => {
    const x = pad.l + i * (barW + barGap) + barW / 2;
    return `<line class="mr-deploy-monitoring__grid mr-deploy-monitoring__grid--v" x1="${x.toFixed(1)}" y1="${pad.t}" x2="${x.toFixed(1)}" y2="${baseline}" />`;
  }).join('');

  const bars = values.map((v, i) => {
    const h = (Math.min(v, max) / max) * chartH;
    const x = pad.l + i * (barW + barGap);
    const y = baseline - h;
    return `<rect class="mr-deploy-monitoring__bar" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="1" />`;
  }).join('');

  const xLabels = values.map((_, i) => {
    const x = pad.l + i * (barW + barGap) + barW / 2;
    return `<text class="mr-deploy-monitoring__tick" x="${x.toFixed(1)}" y="${baseline + 16}" text-anchor="middle">${i}h</text>`;
  }).join('');

  const yTitleX = 14;
  const yTitleY = pad.t + chartH / 2;
  const xTitleX = pad.l + chartW / 2;
  const xTitleY = height - 8;

  return `
    <svg class="mr-deploy-monitoring__chart-svg" viewBox="0 0 ${width} ${height}" width="100%" height="${height}"
         role="img" aria-label="Total predictions by hour, 0 to 23">
      <line class="mr-deploy-monitoring__axis-line" x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${baseline}" />
      <line class="mr-deploy-monitoring__axis-line" x1="${pad.l}" y1="${baseline}" x2="${width - pad.r}" y2="${baseline}" />
      ${hGrid}
      ${vGrid}
      ${bars}
      ${xLabels}
      <g class="mr-deploy-monitoring__axis-title-group" transform="translate(${yTitleX} ${yTitleY}) rotate(-90)">
        <text class="mr-deploy-monitoring__axis-title" text-anchor="middle" dominant-baseline="middle">Predictions</text>
      </g>
      <text class="mr-deploy-monitoring__axis-title" x="${xTitleX}" y="${xTitleY}" text-anchor="middle">Hour</text>
    </svg>`;
}

/** Hourly latency mock (ms) — Median Response / Execution Time. */
const MONITOR_LATENCY_RESPONSE = [
  95, 88, 102, 118, 125, 110, 98, 105, 112, 128, 135, 122,
  108, 115, 130, 138, 125, 118, 110, 105, 100, 92, 88, 96,
];
const MONITOR_LATENCY_EXECUTION = [
  55, 48, 62, 70, 78, 65, 58, 72, 80, 88, 95, 82,
  68, 75, 90, 98, 85, 78, 70, 65, 60, 52, 48, 58,
];

function monitorSmoothLinePath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  let d = `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function monitorLatencyChartSvg() {
  const response = MONITOR_LATENCY_RESPONSE;
  const execution = MONITOR_LATENCY_EXECUTION;
  const width = 720;
  const height = 300;
  const pad = { t: 16, r: 16, b: 56, l: 56 };
  const chartW = width - pad.l - pad.r;
  const chartH = height - pad.t - pad.b;
  const max = 140;
  const yTicks = [0, 35, 70, 105, 140];
  const n = response.length;
  const baseline = pad.t + chartH;
  const xAt = (i) => pad.l + (n === 1 ? chartW / 2 : (i / (n - 1)) * chartW);
  const yAt = (v) => pad.t + chartH * (1 - Math.min(v, max) / max);

  const hGrid = yTicks.map((t) => {
    const y = yAt(t);
    return `
      <line class="mr-deploy-monitoring__grid" x1="${pad.l}" y1="${y.toFixed(1)}" x2="${width - pad.r}" y2="${y.toFixed(1)}" />
      <text class="mr-deploy-monitoring__tick" x="${pad.l - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end">${t}</text>`;
  }).join('');

  const vGrid = response.map((_, i) => {
    const x = xAt(i);
    return `<line class="mr-deploy-monitoring__grid mr-deploy-monitoring__grid--v" x1="${x.toFixed(1)}" y1="${pad.t}" x2="${x.toFixed(1)}" y2="${baseline}" />`;
  }).join('');

  const xLabels = response.map((_, i) => {
    const x = xAt(i);
    return `<text class="mr-deploy-monitoring__tick" x="${x.toFixed(1)}" y="${baseline + 16}" text-anchor="middle">${i}h</text>`;
  }).join('');

  const responsePts = response.map((v, i) => ({ x: xAt(i), y: yAt(v) }));
  const executionPts = execution.map((v, i) => ({ x: xAt(i), y: yAt(v) }));

  const responseDots = responsePts.map((p) =>
    `<circle class="za-line-chart__point mr-deploy-monitoring__latency-point mr-deploy-monitoring__latency-point--response" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" />`,
  ).join('');
  const executionDots = executionPts.map((p) =>
    `<circle class="za-line-chart__point mr-deploy-monitoring__latency-point mr-deploy-monitoring__latency-point--execution" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" />`,
  ).join('');

  const yTitleX = 14;
  const yTitleY = pad.t + chartH / 2;

  return `
    <svg class="mr-deploy-monitoring__chart-svg za-line-chart__svg" viewBox="0 0 ${width} ${height}" width="100%" height="${height}"
         role="img" aria-label="Latency trends: median response and execution time by hour">
      <line class="mr-deploy-monitoring__axis-line" x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${baseline}" />
      <line class="mr-deploy-monitoring__axis-line" x1="${pad.l}" y1="${baseline}" x2="${width - pad.r}" y2="${baseline}" />
      ${hGrid}
      ${vGrid}
      <path class="za-line-chart__line mr-deploy-monitoring__latency-line mr-deploy-monitoring__latency-line--response"
            d="${monitorSmoothLinePath(responsePts)}" />
      <path class="za-line-chart__line mr-deploy-monitoring__latency-line mr-deploy-monitoring__latency-line--execution"
            d="${monitorSmoothLinePath(executionPts)}" />
      ${responseDots}
      ${executionDots}
      ${xLabels}
      <g class="mr-deploy-monitoring__axis-title-group" transform="translate(${yTitleX} ${yTitleY}) rotate(-90)">
        <text class="mr-deploy-monitoring__axis-title" text-anchor="middle" dominant-baseline="middle">Time (ms)</text>
      </g>
    </svg>`;
}

/** Hourly error-rate mock (%) — Data Errors / System Errors (stacked). */
const MONITOR_ERROR_DATA = [
  0.55, 0.48, 0.62, 0.70, 0.85, 0.72, 0.60, 0.68, 0.78, 0.92, 1.05, 0.88,
  0.70, 0.82, 0.95, 1.10, 0.98, 0.85, 0.75, 0.68, 0.60, 0.52, 0.48, 0.58,
];
const MONITOR_ERROR_SYSTEM = [
  0.22, 0.18, 0.28, 0.35, 0.42, 0.30, 0.25, 0.38, 0.45, 0.55, 0.62, 0.48,
  0.35, 0.42, 0.58, 0.70, 0.55, 0.48, 0.40, 0.35, 0.30, 0.25, 0.20, 0.28,
];

function monitorStackedAreaPath(upperPts, lowerPts) {
  if (!upperPts.length) return '';
  let d = monitorSmoothLinePath(upperPts);
  for (let i = lowerPts.length - 1; i >= 0; i -= 1) {
    d += ` L${lowerPts[i].x.toFixed(1)} ${lowerPts[i].y.toFixed(1)}`;
  }
  return `${d} Z`;
}

function monitorErrorRatesChartSvg() {
  const dataErr = MONITOR_ERROR_DATA;
  const systemErr = MONITOR_ERROR_SYSTEM;
  const width = 720;
  const height = 300;
  const pad = { t: 16, r: 16, b: 48, l: 56 };
  const chartW = width - pad.l - pad.r;
  const chartH = height - pad.t - pad.b;
  const max = 2.2;
  const yTicks = [0, 0.55, 1.1, 1.65, 2.2];
  const n = dataErr.length;
  const baseline = pad.t + chartH;
  const xAt = (i) => pad.l + (n === 1 ? chartW / 2 : (i / (n - 1)) * chartW);
  const yAt = (v) => pad.t + chartH * (1 - Math.min(v, max) / max);
  const fmtTick = (t) => (Number.isInteger(t) ? String(t) : t.toFixed(2).replace(/0$/, ''));

  const hGrid = yTicks.map((t) => {
    const y = yAt(t);
    return `
      <line class="mr-deploy-monitoring__grid" x1="${pad.l}" y1="${y.toFixed(1)}" x2="${width - pad.r}" y2="${y.toFixed(1)}" />
      <text class="mr-deploy-monitoring__tick" x="${pad.l - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end">${fmtTick(t)}</text>`;
  }).join('');

  const vGrid = dataErr.map((_, i) => {
    const x = xAt(i);
    return `<line class="mr-deploy-monitoring__grid mr-deploy-monitoring__grid--v" x1="${x.toFixed(1)}" y1="${pad.t}" x2="${x.toFixed(1)}" y2="${baseline}" />`;
  }).join('');

  const xLabels = dataErr.map((_, i) => {
    const x = xAt(i);
    return `<text class="mr-deploy-monitoring__tick" x="${x.toFixed(1)}" y="${baseline + 16}" text-anchor="middle">${i}h</text>`;
  }).join('');

  const baselinePts = dataErr.map((_, i) => ({ x: xAt(i), y: baseline }));
  const dataTopPts = dataErr.map((v, i) => ({ x: xAt(i), y: yAt(v) }));
  const stackTopPts = dataErr.map((v, i) => ({ x: xAt(i), y: yAt(v + systemErr[i]) }));

  const gradId = 'mr-monitor-error-grads';
  const yTitleX = 14;
  const yTitleY = pad.t + chartH / 2;

  return `
    <svg class="mr-deploy-monitoring__chart-svg za-area-chart__svg" viewBox="0 0 ${width} ${height}" width="100%" height="${height}"
         role="img" aria-label="Error rates over time: data and system errors by hour">
      <defs>
        <linearGradient id="${gradId}-data" x1="0" y1="0" x2="0" y2="1">
          <stop stop-color="var(--za-area-chart-orange)" stop-opacity="0.85"/>
          <stop offset="1" stop-color="var(--za-area-chart-orange)" stop-opacity="0.25"/>
        </linearGradient>
        <linearGradient id="${gradId}-system" x1="0" y1="0" x2="0" y2="1">
          <stop stop-color="var(--za-status-danger)" stop-opacity="0.75"/>
          <stop offset="1" stop-color="var(--za-status-danger)" stop-opacity="0.2"/>
        </linearGradient>
      </defs>
      <line class="mr-deploy-monitoring__axis-line" x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${baseline}" />
      <line class="mr-deploy-monitoring__axis-line" x1="${pad.l}" y1="${baseline}" x2="${width - pad.r}" y2="${baseline}" />
      ${hGrid}
      ${vGrid}
      <path class="za-area-chart__fill mr-deploy-monitoring__error-fill mr-deploy-monitoring__error-fill--data"
            fill="url(#${gradId}-data)" d="${monitorStackedAreaPath(dataTopPts, baselinePts)}" />
      <path class="za-area-chart__fill mr-deploy-monitoring__error-fill mr-deploy-monitoring__error-fill--system"
            fill="url(#${gradId}-system)" d="${monitorStackedAreaPath(stackTopPts, dataTopPts)}" />
      <path class="za-area-chart__line za-area-chart__line--orange mr-deploy-monitoring__error-line"
            d="${monitorSmoothLinePath(dataTopPts)}" />
      <path class="za-area-chart__line mr-deploy-monitoring__error-line mr-deploy-monitoring__error-line--system"
            d="${monitorSmoothLinePath(stackTopPts)}" />
      ${xLabels}
      <g class="mr-deploy-monitoring__axis-title-group" transform="translate(${yTitleX} ${yTitleY}) rotate(-90)">
        <text class="mr-deploy-monitoring__axis-title" text-anchor="middle" dominant-baseline="middle">Error Rate (%)</text>
      </g>
    </svg>`;
}

function deployMonitoringPanel(dep) {
  const kpis = MONITOR_KPIS.map((m) =>
    card({
      title: m.value,
      description: m.label,
      showCheck: false,
      showFav: false,
      showMore: false,
      additional: '',
      media: '',
      cls: 'mr-deploy-monitoring__kpi',
    }),
  ).join('');

  return `
    <div class="mr-deploy-monitoring" data-mr-deploy-monitoring>
      <div class="mr-deploy-monitoring__toolbar">
        <div class="mr-deploy-monitoring__filters">
          <div class="mr-deploy-monitoring__filter" data-mr-monitor-run-type>
            <label class="za-input-label" for="mr-monitor-run-type">Run Type</label>
            ${selectField({
              id: 'mr-monitor-run-type',
              name: 'mr-monitor-run-type',
              value: 'API',
              label: 'Run Type',
            })}
          </div>
          <div class="mr-deploy-monitoring__filter" data-mr-monitor-time-range>
            <label class="za-input-label" for="mr-monitor-time-range">Time Range</label>
            ${selectField({
              id: 'mr-monitor-time-range',
              name: 'mr-monitor-time-range',
              value: 'Last 1 Year',
              label: 'Time Range',
            })}
          </div>
        </div>
        <div class="mr-deploy-monitoring__actions">
          <button type="button" class="za-link mr-deploy-monitoring__action" data-mr-monitor-refresh>
            ${icon('ZR-refresh', { size: 14 })}
            <span>Refresh</span>
          </button>
          <button type="button" class="za-link mr-deploy-monitoring__action" data-mr-monitor-reset>
            ${icon('ZR-reset', { size: 14 })}
            <span>Reset</span>
          </button>
        </div>
      </div>
      <div class="mr-deploy-monitoring__kpis" role="list" aria-label="Monitoring metrics for ${esc(dep?.name || 'deployment')}">
        ${kpis}
      </div>
      <section class="mr-deploy-monitoring__chart" aria-labelledby="mr-monitor-chart-title">
        <div class="mr-deploy-monitoring__chart-head">
          <h2 id="mr-monitor-chart-title" class="mr-detail-section__title">Total Predictions</h2>
          <p class="mr-deploy-monitoring__chart-sub">Prediction volume over selected time period</p>
        </div>
        <div class="mr-deploy-monitoring__chart-body">
          ${monitorPredictionsChartSvg()}
        </div>
      </section>
      <section class="mr-deploy-monitoring__chart" aria-labelledby="mr-monitor-latency-title">
        <div class="mr-deploy-monitoring__chart-head">
          <h2 id="mr-monitor-latency-title" class="mr-detail-section__title">Latency Trends</h2>
          <p class="mr-deploy-monitoring__chart-sub">Response and execution time over selected time period</p>
        </div>
        <div class="mr-deploy-monitoring__chart-body">
          ${monitorLatencyChartSvg()}
        </div>
        <ul class="mr-deploy-monitoring__legend" aria-label="Latency series">
          <li class="mr-deploy-monitoring__legend-item mr-deploy-monitoring__legend-item--response">
            <span class="mr-deploy-monitoring__legend-swatch" aria-hidden="true"></span>
            <span>Median Response Time</span>
          </li>
          <li class="mr-deploy-monitoring__legend-item mr-deploy-monitoring__legend-item--execution">
            <span class="mr-deploy-monitoring__legend-swatch" aria-hidden="true"></span>
            <span>Median Execution Time</span>
          </li>
        </ul>
      </section>
      <section class="mr-deploy-monitoring__chart" aria-labelledby="mr-monitor-errors-title">
        <div class="mr-deploy-monitoring__chart-head">
          <h2 id="mr-monitor-errors-title" class="mr-detail-section__title">Error Rates Over Time</h2>
          <p class="mr-deploy-monitoring__chart-sub">Data and system error rates over selected time period</p>
        </div>
        <div class="mr-deploy-monitoring__chart-body">
          ${monitorErrorRatesChartSvg()}
        </div>
        <ul class="mr-deploy-monitoring__legend" aria-label="Error rate series">
          <li class="mr-deploy-monitoring__legend-item mr-deploy-monitoring__legend-item--data-errors">
            <span class="mr-deploy-monitoring__legend-swatch mr-deploy-monitoring__legend-swatch--square" aria-hidden="true"></span>
            <span>Data Errors</span>
          </li>
          <li class="mr-deploy-monitoring__legend-item mr-deploy-monitoring__legend-item--system-errors">
            <span class="mr-deploy-monitoring__legend-swatch mr-deploy-monitoring__legend-swatch--square" aria-hidden="true"></span>
            <span>System Errors</span>
          </li>
        </ul>
      </section>
    </div>`;
}

function wireMonitorSelect(scope, hostSel, options, defaultValue) {
  const host = scope.querySelector(hostSel);
  const wrap = host?.querySelector('.za-input-field');
  const input = wrap?.querySelector('input');
  if (!wrap || !input) return null;

  const menu = createDropdownMenu(
    options.map((label) => ({
      label,
      onClick: () => { input.value = label; },
    })),
    { inset: true, align: 'start', width: 200 },
  );

  const open = (event) => {
    event.preventDefault();
    event.stopPropagation();
    menu.toggle(wrap);
  };
  wrap.addEventListener('click', open);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') open(event);
  });

  return {
    reset: () => { input.value = defaultValue; },
    get value() { return input.value; },
  };
}

function wireDeployMonitoring(scope) {
  if (!scope) return;
  const runType = wireMonitorSelect(scope, '[data-mr-monitor-run-type]', MONITOR_RUN_TYPES, 'API');
  const timeRange = wireMonitorSelect(scope, '[data-mr-monitor-time-range]', MONITOR_TIME_RANGES, 'Last 1 Year');

  scope.querySelector('[data-mr-monitor-refresh]')?.addEventListener('click', () => {
    notify('Monitoring metrics refreshed.', 'success');
  });
  scope.querySelector('[data-mr-monitor-reset]')?.addEventListener('click', () => {
    runType?.reset();
    timeRange?.reset();
    notify('Monitoring filters reset.', 'info');
  });
}

function deployActivityPanel(dep) {
  return activityPanelHtml(getDeployActivityLog(dep));
}

function deployDetailTabPanelHtml(tabId, dep) {
  if (tabId === 'details') {
    return `
      <div class="mr-deploy-details">
        ${deployDetailSummaryHtml(dep)}
        ${deployDetailEndpointHtml(dep)}
        ${deployDetailDataHtml(dep)}
      </div>`;
  }
  if (tabId === 'run-jobs') {
    return deployRunJobsPanel(dep);
  }
  if (tabId === 'monitoring') {
    return deployMonitoringPanel(dep);
  }
  if (tabId === 'activity') {
    return deployActivityPanel(dep);
  }
  const label = DEPLOY_DETAIL_TABS.find((t) => t.id === tabId)?.label || 'Content';
  return detailPlaceholderPanel(label);
}

function deploySidePaneHtml(selectedId, query = '') {
  return sidePane({
    title: 'Deployments',
    showHeading: true,
    showSearch: true,
    searchPlaceholder: 'Search',
    searchId: 'mr-deploy-nav-search',
    layout: 'flat',
    cls: 'za-side-pane--fill mr-detail__side-pane mr-deploy-side-pane',
    navHtml: `<div class="mr-deploy-nav__list" data-mr-deploy-nav-list>${deployNavListHtml(selectedId, query)}</div>`,
  });
}

function renderDeploymentDetailPage(deploymentId) {
  const dep = getDeploymentById(deploymentId) || DEPLOYMENTS[0];
  const selectedId = dep?.id || deploymentId;

  return `
    <div class="mr-page mr-page--detail mr-page--deploy-detail">
      <header class="mr-header">
        <h1 class="mr-title">Model Registry</h1>
        <p class="mr-subtitle">Manage, deploy and monitor your models</p>
      </header>

      <div class="mr-detail mr-deploy-detail">
        <div class="mr-detail__nav mr-deploy-nav" data-mr-deploy-nav-host>
          ${deploySidePaneHtml(selectedId)}
        </div>

        <div class="mr-detail__main">
          <header class="mr-detail__header mr-deploy-detail__header">
            <div class="mr-detail__header-start mr-deploy-detail__header-start">
              <button type="button" class="mr-detail__back" data-mr-detail-back
                      aria-label="Back to Model Registry">
                ${DETAIL_BACK}
              </button>
              <div class="mr-deploy-detail__title-block">
                <h1 class="mr-detail__title">${esc(dep.name)}</h1>
                <p class="mr-deploy-detail__crumb">
                  <span>${esc(dep.model)}</span>
                  <span class="mr-deploy-detail__crumb-sep" aria-hidden="true">&gt;</span>
                  <span>${esc(dep.version)}</span>
                </p>
              </div>
            </div>
            <div class="mr-detail__header-actions mr-deploy-detail__actions">
              ${button({
                label: 'Run Model',
                primary: false,
                id: 'mr-deploy-run',
                cls: 'mr-detail__action',
                icon: DEPLOY_ICON_PLAY,
                caret: true,
                ariaHaspopup: 'menu',
                ariaExpanded: false,
              })}
              ${button({
                label: '',
                ariaLabel: 'Edit Settings',
                primary: false,
                id: 'mr-deploy-edit',
                cls: 'mr-detail__action mr-detail__action--icon',
                icon: icon('ZR-settings', { size: 14 }),
              })}
              ${button({
                label: '',
                ariaLabel: 'Pause',
                primary: false,
                id: 'mr-deploy-pause',
                cls: 'mr-detail__action mr-detail__action--icon',
                icon: DEPLOY_ICON_PAUSE,
              })}
              ${button({
                label: '',
                ariaLabel: 'Delete',
                primary: false,
                danger: true,
                id: 'mr-deploy-delete',
                cls: 'mr-detail__action mr-detail__action--icon',
                icon: icon('ZR-trash', { size: 14 }),
              })}
            </div>
          </header>

          <div class="mr-detail__tabs">
            ${tabs({
              tier: 'primary',
              labels: DEPLOY_DETAIL_TABS.map((t) => t.label),
              selected: 0,
              bottomLine: true,
              name: 'mr-deploy-detail-tabs',
              cls: 'mr-detail-tabs',
            })}
          </div>

          <div class="mr-detail__body" data-mr-deploy-detail-body>
            ${deployDetailTabPanelHtml('details', dep)}
          </div>
        </div>
      </div>

      <div class="mr-pane-host" data-mr-deploy-host hidden aria-hidden="true"></div>
      <div class="mr-pane-host" data-mr-run-model-host hidden aria-hidden="true"></div>
      <div class="mr-pane-host" data-mr-external-file-host hidden aria-hidden="true"></div>
      <div class="mr-pane-host" data-mr-external-api-host hidden aria-hidden="true"></div>
    </div>`;
}

function initDeploymentDetailPage(deploymentId) {
  const root = document.querySelector('.mr-page--deploy-detail');
  if (!root) return;

  openTopbarTab({
    id: 'model-registry-v2',
    label: 'Model Registry',
    route: MR_BASE,
    iconId: 'ZA-AutoML_nav',
  });

  let selectedId = getDeploymentById(deploymentId)?.id || DEPLOYMENTS[0]?.id;
  const bodyEl = root.querySelector('[data-mr-deploy-detail-body]');
  const navHost = root.querySelector('[data-mr-deploy-nav-host]');
  let navList = root.querySelector('[data-mr-deploy-nav-list]');
  let searchQuery = '';
  const titleEl = root.querySelector('.mr-detail__title');
  const crumbEl = root.querySelector('.mr-deploy-detail__crumb');

  const currentTabIndex = () => {
    const selected = root.querySelector('[data-tabs-name="mr-deploy-detail-tabs"] .za-tabs__tab.is-selected');
    return selected ? Number(selected.dataset.tabsIndex) : 0;
  };

  const syncMain = (tabIndex = currentTabIndex()) => {
    const dep = getDeploymentById(selectedId);
    if (!dep || !bodyEl) return;
    const tab = DEPLOY_DETAIL_TABS[tabIndex] || DEPLOY_DETAIL_TABS[0];
    if (titleEl) titleEl.textContent = dep.name;
    if (crumbEl) {
      crumbEl.innerHTML = `
        <span>${esc(dep.model)}</span>
        <span class="mr-deploy-detail__crumb-sep" aria-hidden="true">&gt;</span>
        <span>${esc(dep.version)}</span>`;
    }
    bodyEl.innerHTML = deployDetailTabPanelHtml(tab.id, dep);
    if (tab.id === 'run-jobs') wireDeployRunJobs(bodyEl);
    if (tab.id === 'monitoring') wireDeployMonitoring(bodyEl);
    if (tab.id === 'activity') wireActivityPanel(bodyEl, getDeployActivityLog(dep));
  };

  const refreshNav = () => {
    if (!navList) return;
    navList.innerHTML = deployNavListHtml(selectedId, searchQuery);
    wireNav();
  };

  const selectDeployment = (id, { pushHash = true } = {}) => {
    if (!id || id === selectedId) {
      syncMain();
      return;
    }
    selectedId = id;
    refreshNav();
    syncMain(0);
    syncPauseControl(getDeploymentById(selectedId));
    /* Reset tabs to Details */
    root.querySelectorAll('[data-tabs-name="mr-deploy-detail-tabs"] .za-tabs__tab').forEach((tab, i) => {
      const on = i === 0;
      tab.classList.toggle('is-selected', on);
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    if (pushHash) openDeploymentDetail(selectedId);
  };

  const wireNav = () => {
    navList = root.querySelector('[data-mr-deploy-nav-list]');
    navList?.querySelectorAll('[data-mr-deploy-nav]').forEach((btn) => {
      btn.addEventListener('click', () => selectDeployment(btn.dataset.mrDeployNav));
    });
  };

  wireNav();
  syncMain();

  navHost?.querySelector('#mr-deploy-nav-search')?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    refreshNav();
  });

  root.querySelector('[data-mr-detail-back]')?.addEventListener('click', () => {
    backToDeploymentsList();
  });

  const runBtn = root.querySelector('#mr-deploy-run');
  const runModelPane = initRunModelPaneFlow(root);
  const externalFilePane = initExternalFilePredictPaneFlow(root);
  const externalApiPane = initExternalApiPredictPaneFlow(root);

  const runMenu = createDropdownMenu(
    [
      {
        label: 'Zoho Analytics Table',
        onClick: () => runModelPane.open(),
      },
      {
        label: 'External File',
        onClick: () => externalFilePane.open(),
      },
      {
        label: 'External API',
        onClick: () => externalApiPane.open(),
      },
    ],
    {
      inset: true,
      align: 'end',
      width: 220,
      onOpenChange: (open) => {
        runBtn?.setAttribute('aria-expanded', String(open));
      },
    },
  );
  runBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    runMenu.toggle(runBtn);
  });

  const deployPane = initDeployPaneFlow(root, { models: MODELS });

  root.querySelector('#mr-deploy-edit')?.addEventListener('click', () => {
    const dep = getDeploymentById(selectedId);
    deployPane.open(deploymentEditPrefill(dep));
  });

  const pauseBtn = root.querySelector('#mr-deploy-pause');
  const syncPauseControl = (dep) => {
    if (!pauseBtn || !dep) return;
    const paused = dep.status !== 'active';
    pauseBtn.innerHTML = `${paused ? DEPLOY_ICON_PLAY : DEPLOY_ICON_PAUSE}`;
    pauseBtn.setAttribute('aria-label', paused ? 'Resume' : 'Pause');
  };
  syncPauseControl(getDeploymentById(selectedId));

  pauseBtn?.addEventListener('click', () => {
    const dep = getDeploymentById(selectedId);
    if (!dep) return;
    const nextPaused = dep.status === 'active';
    dep.status = nextPaused ? 'paused' : 'active';
    syncPauseControl(dep);
    refreshNav();
    syncMain();
    notify(nextPaused ? 'Deployment paused.' : 'Deployment resumed.', 'success');
  });

  root.querySelector('#mr-deploy-delete')?.addEventListener('click', () => {
    const dep = getDeploymentById(selectedId);
    const alert = createAlertDialog({
      title: 'Are you sure you want to Delete?',
      description: `This will permanently remove "${dep?.name || 'this deployment'}".`,
      actions: [
        { label: 'Cancel', primary: false },
        {
          label: 'Delete',
          primary: true,
          danger: true,
          onClick: ({ close }) => {
            notify('Deployment deleted.', 'success');
            close();
            backToDeploymentsList();
          },
        },
      ],
    });
    alert.open();
  });

  initTabs(root);
  const tabList = root.querySelector('[data-tabs-name="mr-deploy-detail-tabs"]');
  const syncDetailTab = () => syncMain(currentTabIndex());
  tabList?.addEventListener('click', syncDetailTab);
  tabList?.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
      requestAnimationFrame(syncDetailTab);
    }
  });
}

function renderListPage() {
  return `
    <div class="mr-page" data-mr-nest="list">
      <header class="mr-header">
        <h1 class="mr-title">Model Registry</h1>
        <p class="mr-subtitle">Manage, deploy and monitor your models</p>
      </header>

      <div class="mr-card">
        <div class="mr-card__tabs">
          ${tabs({
            tier: 'primary',
            labels: TAB_META.map((t) => t.label),
            selected: 0,
            bottomLine: true,
            name: 'mr-tabs',
            cls: 'mr-tabs',
          })}
        </div>

        ${TAB_META.map((tab, i) => panelHtml(tab, i === 0)).join('')}
      </div>

      <div class="mr-pane-host" data-mr-deploy-host hidden aria-hidden="true"></div>
      <div class="mr-register-host" data-mr-register-host hidden aria-hidden="true"></div>
    </div>`;
}

export function render() {
  const compareSlug = getCompareRouteSlug();
  if (compareSlug) return renderComparePage(compareSlug);
  const versionsModelId = getVersionsListModelId();
  if (versionsModelId) return renderVersionsListPage(versionsModelId);
  const deploymentId = getDeploymentDetailId();
  if (deploymentId) return renderDeploymentDetailPage(deploymentId);
  const detailId = getDetailModelId();
  if (detailId) return renderModelDetailPage(detailId, getDetailVersionId());
  return renderListPage();
}

function filterModels(q) {
  if (!q) return MODELS;
  return MODELS.filter((row) =>
    [row.name, row.target, row.createdBy, row.lastModified].some((v) => v.toLowerCase().includes(q)),
  );
}

function filterComparisons(q) {
  if (!q) return COMPARISONS;
  return COMPARISONS.filter((row) => {
    const hay = [row.name, row.createdBy, row.createdAt, row.lastOpened, ...row.models.map((m) => `${m.label} ${m.version}`)];
    return hay.some((v) => v.toLowerCase().includes(q));
  });
}

function filterDeployments(q) {
  if (!q) return DEPLOYMENTS;
  return DEPLOYMENTS.filter((row) =>
    [row.name, row.model, row.version, row.type, SOURCE_LABELS[row.source], row.createdBy, row.lastRun]
      .some((v) => String(v).toLowerCase().includes(q)),
  );
}

function renderPanelBody(root, tabId, query = '', versionActions = {}, panelHandlers = {}) {
  const body = root.querySelector(`[data-mr-body="${tabId}"]`);
  const panel = root.querySelector(`[data-mr-panel="${tabId}"]`);
  if (!body) return;
  const q = query.trim().toLowerCase();

  panel?.querySelector('.mr-section-head')?.removeAttribute('hidden');

  if (tabId === 'models') body.innerHTML = modelsTable(filterModels(q));
  else if (tabId === 'compare') {
    const rows = filterComparisons(q);
    body.innerHTML = compareTable(rows);
    wireCompareList(body, rows);
  } else {
    body.innerHTML = deploymentsTable(filterDeployments(q));
    wireDeploymentsList(body);
  }

  wirePanelInteractions(body, versionActions, panelHandlers);
}

function wireDeploymentsList(scope) {
  scope.querySelectorAll('.mr-deploy-row[data-mr-deploy-id]').forEach((rowEl) => {
    const open = () => openDeploymentDetail(rowEl.dataset.mrDeployId);
    rowEl.addEventListener('click', (e) => {
      if (e.target.closest('.mr-row-menu')) return;
      open();
    });
    rowEl.querySelector('.mr-deploy-row__name')?.addEventListener('click', (e) => {
      e.stopPropagation();
      open();
    });
    rowEl.addEventListener('keydown', (e) => {
      if (e.target.closest('.mr-row-menu')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

function wireCompareList(scope, rows) {
  scope.querySelectorAll('.mr-compare-row').forEach((rowEl) => {
    const openRow = () => {
      const index = Number(rowEl.dataset.mrCompareIndex);
      const comparison = rows[index];
      if (!comparison) return;
      openCompareInTopbar(comparison);
    };
    rowEl.addEventListener('click', (e) => {
      if (e.target.closest('[data-mr-compare-delete]')) return;
      openRow();
    });
    rowEl.querySelector('.mr-compare-row__name')?.addEventListener('click', (e) => {
      e.stopPropagation();
      openRow();
    });
    rowEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openRow();
      }
    });

    rowEl.querySelector('[data-mr-compare-delete]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const index = Number(rowEl.dataset.mrCompareIndex);
      const comparison = rows[index];
      const name = comparison?.name || rowEl.dataset.mrCompareName || 'this comparison';
      const alert = createAlertDialog({
        title: 'Delete comparison?',
        description: `Are you sure you want to delete "${name}"? This action cannot be undone.`,
        actions: [
          { label: 'Cancel', primary: false },
          {
            label: 'Delete',
            primary: true,
            danger: true,
            onClick: ({ close }) => {
              showNotification({ text: 'Comparison deleted.', variant: 'success' });
              close();
            },
          },
        ],
      });
      requestAnimationFrame(() => alert.open());
    });
  });
}

function deploymentEditPrefill(dep) {
  if (!dep) return null;
  return {
    name: dep.name,
    model: dep.model,
    version: dep.version,
    environment: dep.environment,
    serverConfig: dep.serverConfig,
  };
}

function getDeploymentByName(name) {
  return DEPLOYMENTS.find((d) => d.name === name) || null;
}

function confirmDeleteModel(row) {
  const modelId = row?.dataset.mrModelId;
  const model = getModelById(modelId);
  const name = model?.name || row?.querySelector('.za-table__title')?.textContent?.trim() || 'this model';
  const alert = createAlertDialog({
    title: 'Are you sure you want to Delete?',
    description: `This will permanently remove "${name}".`,
    actions: [
      { label: 'Cancel', primary: false },
      {
        label: 'Delete',
        primary: true,
        danger: true,
        onClick: ({ close }) => {
          const index = MODELS.findIndex((m) => m.id === modelId);
          if (index >= 0) MODELS.splice(index, 1);
          const table = row?.closest('.za-table');
          const nextFocus = row?.nextElementSibling?.querySelector('.mr-row-menu')
            || row?.previousElementSibling?.querySelector('.mr-row-menu');
          row?.remove();
          if (table && !table.querySelector('.mr-model-row')) {
            table.outerHTML = '<p class="mr-empty">No models match your search.</p>';
          }
          notify('Model deleted.', 'success');
          close();
          if (nextFocus?.isConnected) nextFocus.focus();
        },
      },
    ],
  });
  requestAnimationFrame(() => alert.open());
}

function confirmDeleteModelDetail(name) {
  const alert = createAlertDialog({
    title: 'Are you sure you want to Delete?',
    description: `This will permanently remove "${name || 'this model'}".`,
    actions: [
      { label: 'Cancel', primary: false },
      {
        label: 'Delete',
        primary: true,
        danger: true,
        onClick: ({ close }) => {
          notify('Model deleted.', 'success');
          close();
        },
      },
    ],
  });
  requestAnimationFrame(() => alert.open());
}

function pauseDeploymentRow(row, deployId, deployName) {
  const dep = getDeploymentById(deployId) || getDeploymentByName(deployName);
  if (dep) dep.status = 'paused';
  const pill = row?.querySelector('.za-status');
  if (pill) pill.outerHTML = deployStatus('paused');
  notify('Deployment paused.', 'success');
}

function confirmDeleteDeployment(row, deployId, deployName) {
  const dep = getDeploymentById(deployId) || getDeploymentByName(deployName);
  const name = dep?.name || deployName || 'this deployment';
  const alert = createAlertDialog({
    title: 'Are you sure you want to Delete?',
    description: `This will permanently remove "${name}".`,
    actions: [
      { label: 'Cancel', primary: false },
      {
        label: 'Delete',
        primary: true,
        danger: true,
        onClick: ({ close }) => {
          const index = DEPLOYMENTS.findIndex((d) => (dep?.id && d.id === dep.id) || d.name === name);
          if (index >= 0) DEPLOYMENTS.splice(index, 1);
          const table = row?.closest('.za-table');
          const nextFocus = row?.nextElementSibling?.querySelector('.mr-row-menu')
            || row?.previousElementSibling?.querySelector('.mr-row-menu');
          row?.remove();
          if (table && !table.querySelector('.mr-deploy-row')) {
            table.outerHTML = table.classList.contains('mr-table--detail-deployments')
              ? `<div class="mr-empty-state">
                  <p class="mr-empty">No deployments for this version</p>
                  <p class="mr-empty mr-empty--secondary">Deploy this version to create an endpoint and see it listed here.</p>
                </div>`
              : `<p class="mr-empty">No deployments match your search.</p>`;
          }
          notify('Deployment deleted.', 'success');
          close();
          if (nextFocus?.isConnected) nextFocus.focus();
        },
      },
    ],
  });
  requestAnimationFrame(() => alert.open());
}

function wireRowMenus(scope, variant = 'model', handlers = {}) {
  const menus = {
    model: null, // built per-row with context
    version: null, // built per-row with context
    deployment: [
      { label: 'View Details', onClick: () => notify('Opening deployment details.', 'info') },
      { label: 'Edit Deployment', onClick: () => notify('Edit deployment settings.', 'info') },
      { label: 'Switch Version', onClick: () => notify('Switch version flow opened.', 'info') },
      'divider',
      { label: 'Pause', onClick: () => notify('Deployment paused.', 'success') },
      { label: 'Delete', onClick: () => notify('Deployment deleted.', 'success'), danger: true },
    ],
  };

  const selector = {
    model: '.mr-row-menu--model',
    version: '.mr-row-menu--version',
    deployment: '.mr-row-menu--deployment',
  }[variant] || '.mr-row-menu';

  scope.querySelectorAll(selector).forEach((btn) => {
    let menuItems = menus[variant] || menus.deployment;
    if (variant === 'model') {
      const row = btn.closest('[data-mr-model-id]');
      const modelId = row?.dataset.mrModelId;
      menuItems = [
        { label: 'View version', onClick: () => openVersionsList(modelId) },
        { label: 'Add version', onClick: () => notify('Add version flow opened.', 'info') },
        { label: 'Archive', onClick: () => notify('Model archived.', 'success') },
        'divider',
        { label: 'Delete', onClick: () => confirmDeleteModel(row), danger: true },
      ];
    }
    if (variant === 'version') {
      const row = btn.closest('[data-mr-version-model]');
      const ctx = {
        modelId: row?.dataset.mrVersionModel,
        version: row?.dataset.mrVersion,
        versionName: row?.dataset.mrVersionName,
        status: row?.dataset.mrVersionStatus,
      };
      menuItems = [
        { label: 'Deploy version', onClick: () => handlers.deployVersion?.(ctx) },
        { label: 'Retrain', onClick: () => handlers.retrain?.(ctx) },
        { label: 'View Details', onClick: () => handlers.viewDetails?.(ctx) },
        { label: 'Archive Version', onClick: () => notify('Version archived.', 'success') },
        'divider',
        { label: 'Delete version', onClick: () => handlers.deleteVersion?.(ctx), danger: true },
      ];
    }
    if (variant === 'deployment') {
      const row = btn.closest('[data-mr-deploy-id]') || btn.closest('[data-mr-deploy-name]');
      const deployId = row?.dataset.mrDeployId;
      const deployName = row?.dataset.mrDeployName;
      menuItems = [
        { label: 'View Details', onClick: () => openDeploymentDetail(deployId) },
        {
          label: 'Edit Deployment',
          onClick: () => {
            if (handlers.editDeployment) {
              handlers.editDeployment(deployId || deployName);
              return;
            }
            notify('Edit deployment settings.', 'info');
          },
        },
        { label: 'Switch Version', onClick: () => notify('Switch version flow opened.', 'info') },
        'divider',
        { label: 'Pause', onClick: () => pauseDeploymentRow(row, deployId, deployName) },
        {
          label: 'Delete',
          danger: true,
          onClick: () => confirmDeleteDeployment(row, deployId, deployName),
        },
      ];
    }
    const menu = createDropdownMenu(menuItems);
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      menu.toggle(event.currentTarget);
    });
  });
}

function wireModelRows(scope) {
  scope.querySelectorAll('.mr-model-row[data-mr-model-id]').forEach((rowEl) => {
    const openVersions = () => openVersionsList(rowEl.dataset.mrModelId);

    rowEl.addEventListener('click', (event) => {
      if (event.target.closest('.mr-row-menu')) return;
      openVersions();
    });

    rowEl.addEventListener('keydown', (event) => {
      if (event.target.closest('.mr-row-menu')) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openVersions();
      }
    });
  });
}

function wireVersionRows(scope, versionActions = {}) {
  scope.querySelectorAll('.mr-version-row[data-mr-version-model]').forEach((rowEl) => {
    const openDetails = () => {
      versionActions.viewDetails?.({
        modelId: rowEl.dataset.mrVersionModel,
        version: rowEl.dataset.mrVersion,
        versionName: rowEl.dataset.mrVersionName,
        status: rowEl.dataset.mrVersionStatus,
      });
    };

    rowEl.addEventListener('click', (event) => {
      if (event.target.closest('.mr-row-menu')) return;
      openDetails();
    });

    rowEl.addEventListener('keydown', (event) => {
      if (event.target.closest('.mr-row-menu')) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openDetails();
      }
    });
  });
}

function wirePanelInteractions(scope, versionActions = {}, panelHandlers = {}) {
  wireRowMenus(scope, 'model');
  wireModelRows(scope);
  wireRowMenus(scope, 'deployment', panelHandlers);
}

function wireTabTooltips(root) {
  root.querySelectorAll('.mr-tabs .za-tabs__tab').forEach((tab, i) => {
    const meta = TAB_META[i];
    if (!meta) return;
    tab.setAttribute('data-tooltip', meta.subtitle);
    tab.setAttribute('data-tooltip-side', 'bottom');
  });
}

export function init() {
  const compareSlug = getCompareRouteSlug();
  if (compareSlug) {
    initComparePage(compareSlug);
    return;
  }

  const versionsModelId = getVersionsListModelId();
  if (versionsModelId) {
    initVersionsListPage(versionsModelId);
    return;
  }

  const deploymentId = getDeploymentDetailId();
  if (deploymentId) {
    initDeploymentDetailPage(deploymentId);
    return;
  }

  const detailId = getDetailModelId();
  if (detailId) {
    initModelDetailPage(detailId, getDetailVersionId());
    return;
  }

  const root = document.querySelector('.mr-page');
  if (!root) return;

  openTopbarTab({
    id: 'model-registry-v2',
    label: 'Model Registry',
    route: '/model-registry-v2',
    iconId: 'ZA-AutoML_nav',
  });

  const versionActions = initVersionActionFlows({ models: MODELS });
  const deployPane = initDeployPaneFlow(root, { models: MODELS });
  const panelHandlers = {
    editDeployment: (deployIdOrName) => {
      const dep = getDeploymentById(deployIdOrName) || getDeploymentByName(deployIdOrName);
      deployPane.open(deploymentEditPrefill(dep));
    },
  };

  const tabList = root.querySelector('[data-tabs-name="mr-tabs"]');
  const tabButtons = tabList ? [...tabList.querySelectorAll('.za-tabs__tab')] : [];
  const panels = [...root.querySelectorAll('.mr-panel')];

  const syncPanels = () => {
    const selected = tabList?.querySelector('.za-tabs__tab.is-selected');
    const index = selected ? Number(selected.dataset.tabsIndex) : 0;
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
    });
  };

  const showTab = (index) => {
    tabButtons.forEach((tab, i) => {
      const on = i === index;
      tab.classList.toggle('is-selected', on);
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    syncPanels();
  };

  initTabs(root);
  wireTabTooltips(root);
  tabList?.addEventListener('click', syncPanels);
  tabList?.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
      requestAnimationFrame(syncPanels);
    }
  });

  TAB_META.forEach((tab) => {
    renderPanelBody(root, tab.id, '', versionActions, panelHandlers);
    root.querySelector(`[name="mr-search-${tab.id}"]`)?.addEventListener('input', (event) => {
      renderPanelBody(root, tab.id, event.target.value, versionActions, panelHandlers);
    });
  });

  let openCompareTab = false;
  let openDeployTab = false;
  try {
    openCompareTab = sessionStorage.getItem(MR_COMPARE_TAB_KEY) === '1';
    if (openCompareTab) sessionStorage.removeItem(MR_COMPARE_TAB_KEY);
    openDeployTab = sessionStorage.getItem(MR_DEPLOY_TAB_KEY) === '1';
    if (openDeployTab) sessionStorage.removeItem(MR_DEPLOY_TAB_KEY);
  } catch {
    openCompareTab = false;
    openDeployTab = false;
  }
  if (openDeployTab) showTab(2);
  else if (openCompareTab) showTab(1);

  const registerFlow = initRegisterModelFlow(root);

  /* Explicit CTA binding — Register Model opens Registration Details right pane */
  root.querySelectorAll('[data-mr-register], [data-mr-action="models"]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      registerFlow.open();
    });
  });

  root.querySelector('[data-mr-action="compare"]')?.addEventListener('click', () => {
    openCompareInTopbar(null);
  });
}

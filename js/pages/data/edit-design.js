/* Edit Design screen — opened from Data view (same topbar tab) */

import { icon } from '../../icons.js';
import { button } from '../../components/button.js';
import { searchField, textField } from '../../components/input.js';
import { toggle } from '../../components/toggle.js';
import { link } from '../../components/link.js';
import { tabs, initTabs } from '../../components/tabs.js';
import { VENDORS_DESIGN_COLUMNS, VENDORS_LOOKUPS } from './vendors-design-columns.js';
import {
  DATA_MODEL_DIAGRAM_PATH,
  MODEL_DIAGRAM_RETURN_KEY,
} from './model-diagram.js';

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

export const DATA_EDIT_DESIGN_PATH = '/data/edit-design';

function tableTitle() {
  return sessionStorage.getItem('dl-selected-table') || 'Vendors';
}

function columnsRowHtml(col, index) {
  const defaultCell = col.isDecisionBox
    ? toggle({
      checked: col.defaultValueToggle,
      ariaLabel: `Default value for ${col.name}`,
      cls: 'ed-toggle',
    })
    : textField({
      value: col.defaultValue || '',
      label: `Default value for ${col.name}`,
      cls: 'ed-field ed-field--compact',
    });

  return `
    <tr class="ed-tr${col.highlight ? ' is-highlight' : ''}">
      <td class="ed-td ed-td--index">${index + 1}</td>
      <td class="ed-td ed-td--name">${esc(col.name)}</td>
      <td class="ed-td">${esc(col.dataType)}</td>
      <td class="ed-td">${toggle({
    checked: col.mandatory,
    label: col.mandatory ? 'Yes' : 'No',
    ariaLabel: `Mandatory for ${col.name}`,
    cls: 'ed-toggle',
  })}</td>
      <td class="ed-td">${defaultCell}</td>
      <td class="ed-td">${esc(col.drillDown)}</td>
      <td class="ed-td">${toggle({
    checked: col.personalData,
    label: col.personalData ? 'Yes' : 'No',
    ariaLabel: `Personal data for ${col.name}`,
    cls: 'ed-toggle',
  })}</td>
      <td class="ed-td">${esc(col.description)}</td>
      <td class="ed-td">${esc(col.synonyms)}</td>
      <td class="ed-td">${esc(col.defaultFunction)}</td>
      <td class="ed-td">${esc(col.columnProperty)}</td>
    </tr>`;
}

function columnsPanelHtml() {
  return `
    <section class="ed-panel" data-ed-panel="columns" aria-labelledby="ed-panel-columns">
      <div class="ed-toolbar">
        <div class="ed-toolbar__left">
          ${searchField({
    name: 'ed-col-search',
    placeholder: 'Search',
    label: 'Search columns',
    cls: 'ed-search',
  })}
          ${button({
    label: 'Export',
    primary: false,
    icon: icon('ZR-export', { size: 16, cls: 'za-btn__icon' }),
    cls: 'ed-export-btn',
  })}
        </div>
        <p class="ed-toolbar__hint">* Double click on any cell to edit the value</p>
      </div>
      <div class="ed-grid-wrap">
        <table class="ed-grid">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Column Name</th>
              <th scope="col">Data Type</th>
              <th scope="col">Is Mandatory?</th>
              <th scope="col">Default Value</th>
              <th scope="col">Drill Down Path</th>
              <th scope="col">Is Personal Data?</th>
              <th scope="col">Description</th>
              <th scope="col">Synonyms</th>
              <th scope="col">Default Function</th>
              <th scope="col">Column Property</th>
            </tr>
          </thead>
          <tbody>
            ${VENDORS_DESIGN_COLUMNS.map(columnsRowHtml).join('')}
            <tr class="ed-tr ed-tr--new">
              <td class="ed-td ed-td--index"></td>
              <td class="ed-td ed-td--name"></td>
              <td class="ed-td">Plain Text</td>
              <td class="ed-td">${toggle({ checked: false, label: 'No', ariaLabel: 'Mandatory for new column', cls: 'ed-toggle' })}</td>
              <td class="ed-td">${textField({ value: '', label: 'Default value for new column', cls: 'ed-field ed-field--compact' })}</td>
              <td class="ed-td"></td>
              <td class="ed-td">${toggle({ checked: false, label: 'No', ariaLabel: 'Personal data for new column', cls: 'ed-toggle' })}</td>
              <td class="ed-td"></td>
              <td class="ed-td"></td>
              <td class="ed-td"></td>
              <td class="ed-td"></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>`;
}

function lookupsPanelHtml() {
  const rows = VENDORS_LOOKUPS.map(
    (row, i) => `
      <tr>
        <td class="ed-td ed-td--index">${i + 1}</td>
        <td class="ed-td">${esc(row.column)}</td>
        <td class="ed-td">${esc(row.relatedTable)}</td>
        <td class="ed-td">${esc(row.relatedColumn)}</td>
        <td class="ed-td">${esc(row.cardinality)}</td>
      </tr>`,
  ).join('');

  return `
    <section class="ed-panel" data-ed-panel="lookups" hidden aria-labelledby="ed-panel-lookups">
      <div class="ed-toolbar">
        <div class="ed-toolbar__left">
          ${searchField({
    name: 'ed-lookup-search',
    placeholder: 'Search',
    label: 'Search lookups',
    cls: 'ed-search',
  })}
        </div>
        ${link({ label: '+ Add Lookup', cls: 'ed-add-link' })}
      </div>
      <div class="ed-grid-wrap">
        <table class="ed-grid ed-grid--lookups">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Column</th>
              <th scope="col">Related Table</th>
              <th scope="col">Related Column</th>
              <th scope="col">Cardinality</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>`;
}

function formulaSubPanel(id, title, description, addLabel, hidden) {
  return `
    <div class="ed-panel ed-panel--formula" data-ed-formula-panel="${id}"${hidden ? ' hidden' : ''}>
      <h2 class="ed-formula-head">${esc(title)}</h2>
      <p class="ed-formula-desc">${esc(description)}</p>
      ${link({ label: addLabel, cls: 'ed-add-link' })}
    </div>`;
}

function formulasPanelHtml() {
  const formulaDesc =
    'These are formula types where you could add a new column to your data table, whose values are derived based on the calculation/formula defined. You can define a powerful mathematical formula which uses the table columns in combination with operators and in-built functions.';
  const aggregateDesc =
    'Aggregate formulas are formulas where you should use aggregate functions(SUM, AVG..) in the calculation. The result of aggregate formulas will not be added as another column in the base table. They will be just associated to the table on which it has been created and can be used in creating reports(Chart, Pivot tables and Summary Views) like any other table columns';
  const bucketDesc =
    'Bucket columns allow you to group your column data based on certain conditions. You can define the conditions for grouping the values and assign a suitable bucket label for them. Using this column in the reports would allow you to view your column data within the defined bucket labels.';

  return `
    <section class="ed-panel" data-ed-panel="formulas" hidden aria-labelledby="ed-panel-formulas">
      <div class="ed-formula-subtabs">
        ${tabs({
    tier: 'secondary',
    name: 'ed-formula-tabs',
    labels: ['Formula Column', 'Aggregate Formula', 'Bucket Column'],
    selected: 0,
    bottomLine: true,
    cls: 'ed-formula-tabs',
  })}
      </div>
      ${formulaSubPanel('formula', 'Formula Column', formulaDesc, '+ Add Formula Column', false)}
      ${formulaSubPanel('aggregate', 'Aggregate Column', aggregateDesc, '+ Add Aggregate Formula', true)}
      ${formulaSubPanel('bucket', 'Bucket Column', bucketDesc, '+ Add Bucket Column', true)}
    </section>`;
}

export function renderEditDesign() {
  const title = tableTitle();
  return `
    <div class="ed-page">
      <header class="ed-header">
        <div>
          <h1 class="ed-header__title">${esc(title)}</h1>
          <p class="ed-header__desc">This table contains vendors data from Zoho CRM</p>
        </div>
        <button type="button" class="ed-header__close" id="edCloseBtn"
                aria-label="Close edit design">
          ${icon('ZR-close', { size: 20 })}
        </button>
      </header>

      <div class="ed-tabs-row">
        ${tabs({
    tier: 'primary',
    name: 'ed-main-tabs',
    labels: ['Columns', 'Lookups', 'Formulas and Buckets'],
    selected: 0,
    bottomLine: false,
    cls: 'ed-main-tabs',
  })}
        ${button({
    id: 'edModelDiagramBtn',
    label: 'Model Diagram',
    primary: false,
    icon: icon('ZR-modelDiagram', { size: 16, cls: 'za-btn__icon' }),
    cls: 'ed-model-btn',
  })}
      </div>

      <div class="ed-body">
        ${columnsPanelHtml()}
        ${lookupsPanelHtml()}
        ${formulasPanelHtml()}
      </div>

      <footer class="ed-footer">
        ${button({ label: 'Cancel', primary: false, id: 'edCancelBtn' })}
        ${button({ label: 'Save & Close', primary: false, id: 'edSaveCloseBtn' })}
        ${button({ label: 'Save', primary: true, id: 'edSaveBtn' })}
      </footer>
    </div>`;
}

function showMainPanel(root, panelId) {
  root.querySelectorAll('[data-ed-panel]').forEach((panel) => {
    const id = panel.dataset.edPanel;
    if (id === 'formula') return;
    panel.hidden = id !== panelId;
  });
}

function showFormulaSubPanel(root, subId) {
  root.querySelectorAll('[data-ed-formula-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.edFormulaPanel !== subId;
  });
}

function bindMainTabs(root) {
  const list = root.querySelector('[data-tabs-name="ed-main-tabs"]');
  if (!list) return;

  const map = ['columns', 'lookups', 'formulas'];
  list.addEventListener('click', (event) => {
    const tab = event.target.closest('.za-tabs__tab');
    if (!tab || !list.contains(tab)) return;
    const index = Number(tab.dataset.tabsIndex);
    if (Number.isNaN(index) || !map[index]) return;
    showMainPanel(root, map[index]);
  });
}

function bindFormulaTabs(root) {
  const list = root.querySelector('[data-tabs-name="ed-formula-tabs"]');
  if (!list) return;

  const map = ['formula', 'aggregate', 'bucket'];
  list.addEventListener('click', (event) => {
    const tab = event.target.closest('.za-tabs__tab');
    if (!tab || !list.contains(tab)) return;
    const index = Number(tab.dataset.tabsIndex);
    if (Number.isNaN(index) || !map[index]) return;
    showFormulaSubPanel(root, map[index]);
  });
}

export function exitEditDesign() {
  location.hash = '#/data';
}

export function initEditDesign(root) {
  if (!root) return;

  initTabs(root);
  bindMainTabs(root);
  bindFormulaTabs(root);
  showMainPanel(root, 'columns');

  const closeActions = () => exitEditDesign();
  root.querySelector('#edCloseBtn')?.addEventListener('click', closeActions);
  root.querySelector('#edCancelBtn')?.addEventListener('click', closeActions);
  root.querySelector('#edSaveCloseBtn')?.addEventListener('click', closeActions);
  root.querySelector('#edSaveBtn')?.addEventListener('click', closeActions);

  root.querySelector('#edModelDiagramBtn')?.addEventListener('click', () => {
    sessionStorage.setItem(MODEL_DIAGRAM_RETURN_KEY, DATA_EDIT_DESIGN_PATH);
    location.hash = `#${DATA_MODEL_DIAGRAM_PATH}`;
  });

  const colSearch = root.querySelector('.ed-search input');
  const tbody = root.querySelector('[data-ed-panel="columns"] tbody');
  if (colSearch && tbody) {
    colSearch.addEventListener('input', () => {
      const q = colSearch.value.trim().toLowerCase();
      tbody.querySelectorAll('.ed-tr:not(.ed-tr--new)').forEach((row, i) => {
        const col = VENDORS_DESIGN_COLUMNS[i];
        if (!col) return;
        const match = !q || col.name.toLowerCase().includes(q);
        row.hidden = !match;
      });
    });
  }
}

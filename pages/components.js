/* Components — Design-system showcase
   Markup helpers live in js/components/* — import them here.
*/
import { createDropdownMenu, menuOption } from '../js/components/popup-menu.js';
import { profileMenuMarkup } from '../js/components/profile-menu.js';
import { defaultRibbonBadge } from '../js/components/ribbon.js';
import { tabs, initTabs } from '../js/components/tabs.js';
import { CHEVRON, CHEVRON_UP, textField as inputTextField, selectField as inputSelectField, searchField as inputSearchField } from '../js/components/input.js';
import { checkbox } from '../js/components/checkbox.js';
import { radio } from '../js/components/radio.js';
import { toggle } from '../js/components/toggle.js';
import { button, buttonSplit, BUTTON_UPLOAD_ICON } from '../js/components/button.js';
import { linkText } from '../js/components/link.js';
import { note } from '../js/components/note.js';
import { status } from '../js/components/status.js';
import { tag } from '../js/components/tag.js';
import { tokenField, initTokenField } from '../js/components/token-field.js';
import { slider } from '../js/components/slider.js';
import { widget } from '../js/components/widget.js';
import { pieChart } from '../js/components/pie-chart.js';
import { lineChart } from '../js/components/line-chart.js';
import { comboChart } from '../js/components/combo-chart.js';
import { scatterChart } from '../js/components/scatter-chart.js';
import { treemapChart } from '../js/components/treemap-chart.js';
import { bubbleChart } from '../js/components/bubble-chart.js';
import { sankeyChart } from '../js/components/sankey-chart.js';
import { sunburstChart } from '../js/components/sunburst-chart.js';
import { funnelChart } from '../js/components/funnel-chart.js';
import { areaChart, AREA_CHART_VARIANTS } from '../js/components/area-chart.js';
import { wizard } from '../js/components/wizard.js';
import { card } from '../js/components/card.js';
import { ribbon } from '../js/components/ribbon.js';
import { tooltip } from '../js/components/tooltip.js';
import {
  colorPicker,
  colorPickerPanel,
  initColorPickers,
} from '../js/components/color-picker.js';
import { segmentedControl } from '../js/components/segmented-control.js';
import {
  listView,
  listTable,
  listRow,
  listEmptyRow,
  listRowMenuBtn,
  initListView,
  createListFilter,
} from '../js/components/list-view.js';
import { themeLayoutPicker, themeColorPicker, initThemeColorPicker } from '../js/components/theme-picker.js';
import { dialog } from '../js/components/dialog.js';
import { feedbackPaneMarkup, initFeedback } from '../js/components/feedback.js';
import { rightPane } from '../js/components/right-pane.js';
import { sidePane, initSidePane } from '../js/components/side-pane.js';
import { filterPaneShowcase, filterBarShowcase, initFilterPane } from '../js/components/filter-pane.js';
import { notificationMarkup as notification } from '../js/components/notification.js';
import {
  tableTh,
  tableAvatar,
  tableCellText,
  tableCellTags,
  tableCellActions,
  tableCellControl,
  tableCellIconText,
  tableCellBadges,
  tableCellBadgeRow,
  tableCellLink,
  tableCol,
  TABLE_HELP_ICON,
  TABLE_EXPAND_ICON,
  TABLE_COLLAPSE_ICON,
  TABLE_DASH_ICON,
} from '../js/components/table.js';

const UPLOAD_GLYPH = BUTTON_UPLOAD_ICON;

/* Showcase input variants — thin wrappers with demo defaults */
function textField(opts = {}) {
  return inputTextField({ placeholder: '', value: opts.value ?? 'Input text', disabled: opts.disabled, error: opts.error, errorText: opts.errorText, label: 'Text input' });
}
function selectField(opts = {}) {
  return inputSelectField({ placeholder: '', value: opts.value ?? 'Input text', disabled: opts.disabled, error: opts.error, errorText: opts.errorText, label: 'Select input' });
}
function searchField(opts = {}) {
  return inputSearchField({ placeholder: '', value: opts.value ?? 'Input text', disabled: opts.disabled, error: opts.error, errorText: opts.errorText, label: 'Search' });
}

function copyField({ value = 'Input text', disabled = false, error = false, errorText = 'Input text' } = {}) {
  return `
    <div class="za-input-field za-input-field--copy${error ? ' za-input-field--error' : ''}${disabled ? ' za-input-field--disabled' : ''}">
      <div class="za-input-field__control">
        <input type="text" class="ZATextInput${error ? ' ZAErrorField' : ''}" value="${value}" aria-label="Copy input"${disabled ? ' disabled' : ''} />
        <button type="button" class="za-input-copy-btn"${disabled ? ' disabled' : ''}>Copy</button>
      </div>
      ${error ? `<span class="ZAErrormsg">${errorText}</span>` : ''}
    </div>`;
}

function stepperField({ value = 'Input text', disabled = false, error = false, errorText = 'Input text' } = {}) {
  return `
    <div class="za-input-field za-input-field--stepper${error ? ' za-input-field--error' : ''}${disabled ? ' za-input-field--disabled' : ''}">
      <div class="za-input-field__control">
        <input type="text" class="ZATextInput${error ? ' ZAErrorField' : ''}" value="${value}" aria-label="Number input"${disabled ? ' disabled' : ''} />
        <div class="za-input-stepper">
          <button type="button" class="za-input-stepper__btn za-input-stepper__btn--up" aria-label="Increase">${CHEVRON_UP}</button>
          <button type="button" class="za-input-stepper__btn" aria-label="Decrease">${CHEVRON}</button>
        </div>
      </div>
      ${error ? `<span class="ZAErrormsg">${errorText}</span>` : ''}
    </div>`;
}

function lineField({ value = 'Input text', disabled = false, error = false, errorText = 'Input text' } = {}) {
  return `
    <div class="za-input-field za-input-field--line${error ? ' za-input-field--error' : ''}${disabled ? ' za-input-field--disabled' : ''}">
      <div class="za-input-field__control">
        <input type="text" class="ZATextInput${error ? ' ZAErrorField' : ''}" value="${value}" aria-label="Line select"${disabled ? ' disabled' : ''} />
        <button type="button" class="za-input-affix" aria-label="Open"${disabled ? ' disabled' : ''}>${CHEVRON}</button>
      </div>
      ${error ? `<span class="ZAErrormsg">${errorText}</span>` : ''}
    </div>`;
}

function textareaField({ value = 'Large Input text box', disabled = false, error = false, errorText = 'Input text' } = {}) {
  return `
    <div class="za-input-field za-input-field--large${error ? ' za-input-field--error' : ''}${disabled ? ' za-input-field--disabled' : ''}">
      <div class="za-input-field__control">
        <textarea class="ZATextInput${error ? ' ZAErrorField' : ''}" aria-label="Large text input"${disabled ? ' disabled' : ''}>${value}</textarea>
      </div>
      ${error ? `<span class="ZAErrormsg">${errorText}</span>` : ''}
    </div>`;
}

const TEXTAREA_VARIANTS = [
  { key: 'textarea', label: 'Textarea', render: textareaField },
];

const TOGGLE_ROWS = [
  { key: 'enabled',  label: 'Enabled',  opts: {} },
  { key: 'disabled', label: 'Disabled', opts: { disabled: true } },
];

const TOGGLE_COLS = [
  { key: 'on',  label: 'On',  opts: { checked: true } },
  { key: 'off', label: 'Off', opts: { checked: false } },
];

const CHECKBOX_ROWS = [
  { key: 'enabled',  label: 'Enabled',  opts: {} },
  { key: 'disabled', label: 'Disabled', opts: { disabled: true } },
];

const CHECKBOX_COLS = [
  { key: 'checked',   label: 'Checked',   opts: { checked: true } },
  { key: 'unchecked', label: 'Unchecked', opts: { checked: false } },
];

const RADIO_ROWS = [
  { key: 'enabled',  label: 'Enabled',  name: 'demo-radio-enabled',  opts: {} },
  { key: 'disabled', label: 'Disabled', name: 'demo-radio-disabled', opts: { disabled: true } },
];

const RADIO_COLS = [
  { key: 'on',  label: 'On',  opts: { checked: true } },
  { key: 'off', label: 'Off', opts: { checked: false } },
];

const BUTTON_ROWS = [
  { key: 'primary',            label: 'Primary',            opts: { primary: true, icon: true } },
  { key: 'secondary',          label: 'Secondary',          opts: { primary: false, icon: true } },
  { key: 'primary-disabled',   label: 'Primary · Disabled', opts: { primary: true, disabled: true, icon: true } },
  { key: 'secondary-disabled', label: 'Secondary · Disabled', opts: { primary: false, disabled: true, icon: true } },
];

const BUTTON_COLS = [
  { key: 'default', label: 'Default (hover/tap via CSS)', render: button },
  { key: 'split',   label: 'Split button',                render: buttonSplit },
];

const SLIDER_ROWS = [
  { key: '0',   label: '0',   opts: { level: 0 } },
  { key: '25',  label: '25',  opts: { level: 25 } },
  { key: '50',  label: '50',  opts: { level: 50 } },
  { key: '75',  label: '75',  opts: { level: 75 } },
  { key: '100', label: '100', opts: { level: 100 } },
];

const SLIDER_COLS = [
  { key: 'default',  label: 'Default (hover via CSS)', opts: { disabled: false } },
  { key: 'disabled', label: 'Disabled',                opts: { disabled: true } },
];

const NOTE_ROWS = [
  { key: 'default', label: 'Default', opts: { state: 'default' } },
  { key: 'success', label: 'Success', opts: { state: 'success' } },
  { key: 'error',   label: 'Error',   opts: { state: 'error' } },
];

const NOTE_COLS = [
  { key: 'heading-icon', label: 'With heading + icon', opts: { heading: true, icon: true } },
  { key: 'heading',      label: 'With heading',      opts: { heading: true, icon: false } },
  { key: 'plain-icon',   label: 'No heading + icon', opts: { heading: false, icon: true } },
  { key: 'plain',        label: 'No heading, no icon', opts: { heading: false, icon: false } },
];

const LINK_COLS = [
  { key: 'default', label: 'Default', opts: { hover: false } },
  { key: 'hover',   label: 'Hover',   opts: { hover: true } },
];

const COLOR_PICKER_COLS = [
  { key: 'enabled',  label: 'Enabled',  opts: { disabled: false } },
  { key: 'disabled', label: 'Disabled', opts: { disabled: true } },
];

const NOTIFICATION_ROWS = [
  { key: 'success', label: 'Success', opts: { variant: 'success' } },
  { key: 'error',   label: 'Error',   opts: { variant: 'error' } },
  { key: 'warning', label: 'Warning', opts: { variant: 'warning' } },
  { key: 'default', label: 'Default', opts: { variant: 'default' } },
];

const TOOLTIP_ROWS = [
  { key: 'top',    label: 'Arrow · Top',    arrow: 'top',    positions: ['start', 'center', 'end'] },
  { key: 'bottom', label: 'Arrow · Bottom', arrow: 'bottom', positions: ['start', 'center', 'end'] },
  { key: 'left',   label: 'Arrow · Left',   arrow: 'left',   positions: ['start', 'center', 'end'] },
  { key: 'right',  label: 'Arrow · Right',  arrow: 'right',  positions: ['start', 'center', 'end'] },
];

const TOOLTIP_COLS = [
  { key: 'start',  label: 'Start' },
  { key: 'center', label: 'Center' },
  { key: 'end',    label: 'End' },
];

const ALERT_ICON = `
  <svg class="za-alert__icon" viewBox="0 0 41 37" fill="none" aria-hidden="true">
    <path d="M17.0361 3C18.5758 0.333475 22.4243 0.333475 23.9639 3L39.1191 29.25C40.6587 31.9167 38.7345 35.25 35.6553 35.25H5.34473C2.26552 35.25 0.341261 31.9167 1.88086 29.25L17.0361 3Z" stroke="currentColor" stroke-width="2"/>
    <path d="M20 13V24" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <circle cx="20" cy="27" r="1" fill="currentColor"/>
  </svg>`;

const ALERT_DESC = 'The following column(s) cannot be used as they are being modified as part of an ongoing parent query table save operation.';

function alertDialog({
  variant = 'alert',
  title = 'Alert Message',
  description = ALERT_DESC,
  actions = [
    { label: 'Save', primary: false },
    { label: 'Cancel', primary: false },
    { label: 'OK', primary: true },
  ],
  groups = null,
  footnote = null,
} = {}) {
  const isMulti = variant === 'multi';
  const titleId = `za-alert-title-${variant}`;

  const extra = isMulti ? `
      <div class="za-alert__extra">
        <div class="za-alert__panel">
          ${(groups || []).map(g => `
            <div class="za-alert__group">
              <p class="za-alert__group-title">${g.title}</p>
              <ul class="za-alert__list">
                ${(g.items || []).map(item =>
                  `<li class="za-alert__list-item">${item}</li>`
                ).join('')}
              </ul>
            </div>`).join('')}
        </div>
        ${footnote ? `<p class="za-alert__footnote">${footnote}</p>` : ''}
      </div>` : '';

  const actionBtns = actions.map(a =>
    button({ label: a.label, primary: !!a.primary, icon: false })
  ).join('');

  return `
    <div class="za-alert${isMulti ? ' za-alert--multi' : ''}" role="alertdialog" aria-labelledby="${titleId}" aria-modal="false">
      <div class="za-alert__inner">
        <div class="za-alert__main">
          ${ALERT_ICON}
          <div class="za-alert__copy">
            <h2 class="za-alert__title" id="${titleId}">${title}</h2>
            <p class="za-alert__desc">${description}</p>
          </div>
        </div>
        ${extra}
        <div class="za-alert__actions">${actionBtns}</div>
      </div>
    </div>`;
}

const ALERT_ROWS = [
  {
    key: 'alert',
    label: 'Alert',
    opts: {
      variant: 'alert',
      title: 'Alert Message',
      actions: [
        { label: 'Save', primary: false },
        { label: 'Cancel', primary: false },
        { label: 'OK', primary: true },
      ],
    },
  },
  {
    key: 'multi',
    label: 'Multi-list',
    opts: {
      variant: 'multi',
      title: 'Alert Messege',
      actions: [
        { label: 'Cancel', primary: false },
        { label: 'Cancel', primary: false },
        { label: 'OK', primary: true },
      ],
      groups: [
        {
          title: 'Account Performance',
          items: ['1.Account Name', '1.Account Name', '1.Account Name', '1.Account Name'],
        },
        {
          title: 'Account Performance',
          items: ['1.Account Name'],
        },
        {
          title: 'Account Performance',
          items: ['1.Account Name'],
        },
      ],
      footnote: 'Please wait for the operation to complete or use other columns.',
    },
  },
];

const RIGHT_PANE_ROWS = [
  { key: 's', label: 'S', opts: { size: 's' } },
  { key: 'm', label: 'M', opts: { size: 'm' } },
  { key: 'l', label: 'L', opts: { size: 'l' } },
];

/** Tree — Figma 7000:72552 · Show Heading + Search · collapsible Sub Nav */
const SIDE_PANE_TREE = {
  title: 'Organisation Settings',
  showHeading: true,
  showSearch: true,
  searchPlaceholder: 'Search',
  layout: 'tree',
  sections: [
    {
      id: 'general',
      label: 'General',
      expanded: true,
      items: [
        { id: 'org-details', label: 'Organization details', selected: true },
        { id: 'plan', label: 'Plan details' },
        { id: 'users', label: 'Manage users' },
      ],
    },
    { id: 'controls', label: 'Controls / Configuration', expanded: false },
    { id: 'data-admin', label: 'Data Adminstration', expanded: false },
    { id: 'directory', label: 'Zoho Directory', expanded: false },
  ],
};

/** Grouped — Figma 7000:72576 · no heading/search · items + Line dividers */
const SIDE_PANE_GROUPED = {
  title: 'Settings',
  showHeading: false,
  showSearch: false,
  layout: 'flat',
  nav: [
    { id: 'general', label: 'General' },
    { id: 'resources', label: 'Resources' },
    'divider',
    { id: 'format', label: 'Format', selected: true },
    { id: 'grid', label: 'Grid Options' },
    { id: 'palettes', label: 'Color Palettes' },
    { id: 'slideshows', label: 'Slideshows' },
    'divider',
    { id: 'tags', label: 'Manage Tags' },
    { id: 'users', label: 'Manage Users' },
    { id: 'groups', label: 'Manage Groups' },
    'divider',
    { id: 'shared', label: 'Shared Details' },
    { id: 'schedules', label: 'Email Schedules' },
    { id: 'alerts', label: 'Alerts' },
    'divider',
    { id: 'variables', label: 'Variables' },
    { id: 'backup', label: 'Backup' },
  ],
};

/** Category — Figma 7000:72600 · heading, no search · items + one Line */
const SIDE_PANE_CATEGORY = {
  title: 'Category',
  showHeading: true,
  showSearch: false,
  layout: 'flat',
  nav: [
    { id: 'all', label: 'All', selected: true },
    { id: 'popular', label: 'Most Popular' },
    { id: 'recent', label: 'Recent' },
    'divider',
    { id: 'files', label: 'Files & Feeds' },
    { id: 'cloud', label: 'Cloud storage drive' },
    { id: 'databases', label: 'Databases & Data takes' },
    { id: 'streaming', label: 'Streaming Data' },
    { id: 'zoho-apps', label: 'Zoho Apps' },
    { id: 'crm', label: 'Sales CRM' },
    { id: 'marketing', label: 'Marketing' },
    { id: 'finance', label: 'Finance' },
    { id: 'hr', label: 'Human Resources' },
    { id: 'services', label: 'Services' },
    { id: 'erp', label: 'ERP' },
    { id: 'pm', label: 'Product Management' },
    { id: 'ecommerce', label: 'E Commerce' },
    { id: 'social', label: 'Social Media' },
    { id: 'survey', label: 'Survey Forms' },
    { id: 'custom', label: 'Custom Solutions' },
  ],
};

const SIDE_PANE_VARIANTS = [
  { key: 'tree', label: 'Tree', opts: SIDE_PANE_TREE },
  { key: 'grouped', label: 'Grouped', opts: SIDE_PANE_GROUPED },
  { key: 'category', label: 'Category', opts: SIDE_PANE_CATEGORY },
];

/** Secondary text · Default / Hover / Select (Figma 6998:52857) */
const SIDE_PANE_ITEM_STATES = [
  { id: 'default', label: 'Organization details' },
  { id: 'hover', label: 'Plan details', hover: true },
  { id: 'select', label: 'Manage users', selected: true },
];


const DIALOG_ROWS = [
  { key: 'default', label: 'Default', opts: {} },
  {
    key: 'custom',
    label: 'Custom size',
    opts: {
      width: '560px',
      body: '<p class="za-dialog__body-text">Override size with <code>--za-dialog-width</code> / <code>--za-dialog-height</code>.</p>',
    },
  },
];

function headingLabels(count) {
  return Array.from({ length: count }, (_, i) => `Heading ${i + 1}`);
}

const TABS_ROWS = [
  {
    key: 'primary-3',
    label: 'Primary · 3',
    opts: { tier: 'primary', labels: headingLabels(3), selected: 0, bottomLine: true, name: 'tabs-p3' },
  },
  {
    key: 'primary-4',
    label: 'Primary · 4',
    opts: { tier: 'primary', labels: headingLabels(4), selected: 1, bottomLine: true, name: 'tabs-p4' },
  },
  {
    key: 'primary-5',
    label: 'Primary · 5',
    opts: { tier: 'primary', labels: headingLabels(5), selected: 0, bottomLine: true, name: 'tabs-p5' },
  },
  {
    key: 'secondary-8',
    label: 'Secondary · 8',
    opts: { tier: 'secondary', labels: headingLabels(8), selected: 0, bottomLine: true, name: 'tabs-s8' },
  },
  {
    key: 'secondary-no-line',
    label: 'No bottom line',
    opts: { tier: 'secondary', labels: headingLabels(4), selected: 2, bottomLine: false, name: 'tabs-s4' },
  },
];

const CARD_COLS = [
  { key: 'default',  label: 'Default',  opts: { state: 'default' } },
  { key: 'hover',    label: 'Hover',    opts: { state: 'hover' } },
  { key: 'selected', label: 'Selected', opts: { state: 'selected' } },
];

function wizardLabels(count) {
  return Array.from({ length: count }, (_, i) => `Heading ${i + 1}`);
}

const WIZARD_ROWS = [
  { key: 'l2-a1', label: 'Level 2 · Active 1', opts: { labels: wizardLabels(2), active: 1 } },
  { key: 'l2-a2', label: 'Level 2 · Active 2', opts: { labels: wizardLabels(2), active: 2 } },
  { key: 'l3-a1', label: 'Level 3 · Active 1', opts: { labels: wizardLabels(3), active: 1 } },
  { key: 'l3-a2', label: 'Level 3 · Active 2', opts: { labels: wizardLabels(3), active: 2 } },
  { key: 'l3-a3', label: 'Level 3 · Active 3', opts: { labels: wizardLabels(3), active: 3 } },
  { key: 'l4-a2', label: 'Level 4 · Active 2', opts: { labels: wizardLabels(4), active: 2 } },
  { key: 'l5-a1', label: 'Level 5 · Active 1', opts: { labels: wizardLabels(5), active: 1 } },
  { key: 'l5-a3', label: 'Level 5 · Active 3', opts: { labels: wizardLabels(5), active: 3 } },
];

const COMBO_CHART_ROWS = [
  {
    key: 'combo-39917',
    label: 'Bar · Bubble',
    opts: { presetId: '8530:39917' },
  },
  {
    key: 'combo-39932',
    label: 'Bar · Line · Point',
    opts: { presetId: '8530:39932' },
  },
  {
    key: 'combo-39949',
    label: 'Bar · Point',
    opts: { presetId: '8530:39949' },
  },
  {
    key: 'combo-39964',
    label: 'Bar · Line · Point · Area',
    opts: { presetId: '8530:39964' },
  },
  {
    key: 'combo-39980',
    label: 'Line · Point · Bubble · Area',
    opts: { presetId: '8530:39980' },
  },
  {
    key: 'combo-40008',
    label: 'Line · Point · Bubble',
    opts: { presetId: '8530:40008' },
  },
];

const LINE_CHART_ROWS = [
  { key: 'line-false',   label: 'Line · Point False',        opts: { line: 'line', point: false } },
  { key: 'line-true',    label: 'Line · Point True',         opts: { line: 'line', point: true } },
  { key: 'smooth-false', label: 'Smooth Line · Point False', opts: { line: 'smooth', point: false } },
  { key: 'smooth-true',  label: 'Smooth Line · Point True',  opts: { line: 'smooth', point: true } },
  { key: 'step-true',    label: 'Step Line · Point True',    opts: { line: 'step', point: true } },
];

const PIE_CHART_ROWS = [
  { key: 'pie',        label: 'Pie',        opts: { variant: 'pie' } },
  { key: 'semi-pie',   label: 'Semi Pie',   opts: { variant: 'semi-pie' } },
  { key: 'ring',       label: 'Ring',       opts: { variant: 'ring' } },
  { key: 'semi-ring',  label: 'Semi Ring',  opts: { variant: 'semi-ring' } },
];

const WIDGET_ROWS = [
  { key: 'teal',       label: 'Teal',       opts: { type: 'teal' } },
  { key: 'purple',     label: 'Purple',     opts: { type: 'purple' } },
  { key: 'orange',     label: 'Orange',     opts: { type: 'orange' } },
  { key: 'indigo',     label: 'Indigo',     opts: { type: 'indigo' } },
  { key: 'laurel',     label: 'Laurel',     opts: { type: 'laurel' } },
  { key: 'clay',       label: 'Clay',       opts: { type: 'clay' } },
  { key: 'ceris',      label: 'Ceris',      opts: { type: 'ceris' } },
  { key: 'cornflower', label: 'Cornflower', opts: { type: 'cornflower' } },
  { key: 'neutral',    label: 'Neutral',    opts: { type: 'neutral' } },
];

const STATUS_ROWS = [
  { key: 'success',  label: 'Success',  opts: { status: 'success' } },
  { key: 'failed',   label: 'Failed',   opts: { status: 'failed' } },
  { key: 'info',     label: 'Info',     opts: { status: 'info' } },
  { key: 'progress', label: 'Progress', opts: { status: 'progress' } },
  { key: 'neutral',  label: 'Neutral',  opts: { status: 'neutral' } },
];

const TAG_ROWS = [
  { key: 'enable',   label: 'Enable',   opts: { state: 'enable' } },
  { key: 'disabled', label: 'Disabled', opts: { state: 'disabled' } },
  { key: 'multiple', label: 'Multiple', opts: { state: 'multiple' } },
  { key: 'catalog',  label: 'Catalog',  opts: { state: 'catalog', text: 'Customer Churn Predictor (v3)' } },
];

function tableColumnTypesDemo() {
  const users = [
    { title: 'User Name 1', description: 'user1@email.com', avatar: {} },
    { title: 'User Name 2', description: 'user2@email.com', avatar: { icon: true } },
    { title: 'User Name 3', description: 'user3@email.com', avatar: { initials: 'KS' } },
    { title: 'User Name 4', description: 'user4@email.com', avatar: {} },
    { title: 'User Name 5', description: 'user5@email.com', avatar: { icon: true } },
  ];

  const tagRows = [
    [{ state: 'catalog', text: 'Customer Churn Predictor (v3)' }, { state: 'catalog', text: 'Advanced Churn Model (v2)' }],
    [{ state: 'enable', text: 'Sales' }, { state: 'enable', text: 'Marketing', swatch: '#CC3929' }, { state: 'multiple', text: '+1' }],
    [{ state: 'enable', text: 'Product' }, { state: 'enable', text: 'Designer', swatch: '#CC3929' }, { state: 'multiple', text: '+3' }],
    [{ state: 'enable', text: 'QA' }, { state: 'enable', text: 'Marketing', swatch: '#CC3929' }, { state: 'multiple', text: '+4' }],
    [{ state: 'enable', text: 'Sales' }, { state: 'enable', text: 'Marketing', swatch: '#CC3929' }],
    [{ state: 'enable', text: 'Product' }, { state: 'enable', text: 'Designer', swatch: '#CC3929' }, { state: 'multiple', text: '+1' }],
  ];

  const multiBadges = [
    [{ status: 'info', label: 'Outdated' }, { status: 'failed', label: 'Confidential' }],
    [{ status: 'progress', label: 'Trusted' }, { status: 'failed', label: 'Confidential' }],
    [{ status: 'failed', label: 'Confidential' }, { status: 'info', label: 'Outdated' }],
    [{ status: 'progress', label: 'Trusted' }, { status: 'failed', label: 'Confidential' }],
    [{ status: 'info', label: 'Outdated' }, { status: 'success', label: 'Success' }],
  ];

  const badgeRows = [
    { text: '23.08.2024, 03:49 PM', status: { status: 'success', label: 'Sync Success', showIcon: false } },
    { text: '24.08.2024, 01:00 PM', status: { status: 'failed', label: 'Failed', showIcon: false } },
    { text: '25.08.2024, 11:30 PM', status: { status: 'info', label: 'Partial Success', showIcon: false } },
    { text: '30.08.2024, 12:00 PM', status: { status: 'progress', label: 'In Progress', showIcon: false } },
    { text: '23.08.2024, 03:49 PM', status: { status: 'success', label: 'Success', showIcon: false } },
  ];

  return `
    <div class="za-table-cols">
      ${tableCol({
        modifier: 'checkbox',
        header: tableTh('', { subtle: true, showText: false, prefix: checkbox({ label: '', checked: false }) }),
        cells: Array.from({ length: 5 }, () => tableCellControl(checkbox({ label: '', checked: true }))),
      })}
      ${tableCol({
        modifier: 'sno',
        header: tableTh('S.No.', { subtle: true, help: true }),
        cells: ['01', '02', '03', '04', '05'].map(n =>
          tableCellControl(`<p class="za-table__title">${n}</p>`)),
      })}
      ${tableCol({
        header: tableTh('Only Text', { subtle: true, help: true }),
        cells: ['Text 1', 'text 2', 'text 3', 'text 4', 'text 5'].map(t => tableCellText({ title: t })),
      })}
      ${tableCol({
        header: tableTh('Users', { subtle: true, help: false }),
        cells: users.map(u => tableCellText(u)),
      })}
      ${tableCol({
        header: tableTh('Status', { subtle: true, help: false }),
        cells: Array.from({ length: 5 }, () => tableCellControl(toggle({ checked: true, label: '' }))),
      })}
      ${tableCol({
        header: tableTh('Name', { subtle: true, help: false }),
        cells: [1, 2, 3, 4, 5].map(n => tableCellIconText({ title: `Dashboard ${n}` })),
      })}
      ${tableCol({
        header: tableTh('Last schedule', { subtle: true, help: false }),
        cells: Array.from({ length: 5 }, () => tableCellText({
          title: 'Success',
          description: '09 Apr 2026 14:55:01',
          titleClass: 'za-table__title--success',
        })),
      })}
      ${tableCol({
        header: tableTh('User Tags', { subtle: true, help: false }),
        cells: tagRows.map(tags => tableCellTags(tags)),
      })}
      ${tableCol({
        header: tableTh('Status Badge', { subtle: true, help: false }),
        cells: multiBadges.map(items => tableCellBadges(items)),
      })}
      ${tableCol({
        header: tableTh('Badge Status', { subtle: true, help: false }),
        cells: badgeRows.map(row => tableCellBadgeRow(row)),
      })}
      ${tableCol({
        header: tableTh('Link', { subtle: true, help: false }),
        cells: Array.from({ length: 5 }, () => tableCellLink({ label: 'Sync Now' })),
      })}
      ${tableCol({
        modifier: 'actions',
        header: tableTh('', { subtle: true, showText: false }),
        cells: Array.from({ length: 5 }, () => tableCellActions()),
      })}
      ${tableCol({
        modifier: 'icons',
        header: tableTh('', { subtle: true, showText: false, prefix: TABLE_EXPAND_ICON }),
        cells: Array.from({ length: 5 }, () => tableCellControl(TABLE_COLLAPSE_ICON)),
      })}
    </div>`;
}

function tableList({
  headers = ['Header', 'Header', 'Header', 'Header'],
  rows,
} = {}) {
  const defaultRow = () => `
    <div class="za-table__row" role="row">
      ${tableCellText({ title: 'Text field', description: 'Text Description', avatar: true })}
      ${tableCellText({ title: 'Text field' })}
      ${tableCellTags([
        { state: 'enable', text: 'Tag Label' },
        { state: 'enable', text: 'Tag Label', swatch: '#CC3929' },
        { state: 'multiple' },
      ])}
      ${tableCellActions()}
    </div>`;

  const bodyRows = (rows || [defaultRow(), defaultRow()]).join('');

  return `
    <div class="za-table" role="table">
      <div class="za-table__head">
        <div class="za-table__row" role="row">
          ${headers.map(h => tableTh(h)).join('')}
        </div>
      </div>
      <div class="za-table__body">
        ${bodyRows}
      </div>
    </div>`;
}

const STATES = [
  { key: 'default',  label: 'Default',  opts: {} },
  { key: 'disabled', label: 'Disabled', opts: { disabled: true } },
  { key: 'error',    label: 'Error',    opts: { error: true } },
];

const VARIANTS = [
  { key: 'text',    label: 'Text',    render: textField },
  { key: 'select',  label: 'Select',  render: selectField },
  { key: 'search',  label: 'Search',  render: searchField },
  { key: 'copy',    label: 'Copy',    render: copyField },
  { key: 'stepper', label: 'Stepper', render: stepperField },
  { key: 'line',    label: 'Line',    render: lineField },
];

/* ── List View demo ───────────────────────────────────────── */
const LIST_VIEW_DEMO_DATA = [
  { id: 'sales-overview', name: 'Sales Overview', type: 'Tabular', owner: 'Finance Team', status: 'Published', modified: '2026-10-06T09:30:00' },
  { id: 'marketing-funnel', name: 'Marketing Funnel Analysis', type: 'Pivot', owner: 'Marketing Ops', status: 'Draft', modified: '2026-10-05T14:10:00' },
  { id: 'support-sla', name: 'Support SLA Tracker', type: 'Summary', owner: 'Support Ops', status: 'Published', modified: '2026-09-28T11:45:00' },
  { id: 'pipeline-region', name: 'Pipeline by Region', type: 'Pivot', owner: 'Sales Ops', status: 'Draft', modified: '2026-10-04T16:20:00' },
  { id: 'revenue-forecast', name: 'Revenue Forecast 2027', type: 'Tabular', owner: 'Finance Team', status: 'Published', modified: '2026-10-01T08:05:00' },
];

const LIST_VIEW_DEMO_COLUMNS = [
  { key: 'name', label: 'Report Name', sortable: true },
  { key: 'type', label: 'Type' },
  { key: 'owner', label: 'Owner' },
  { key: 'modified', label: 'Last Modified' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: '', cls: 'za-list-table__th--actions' },
];

const LIST_VIEW_DEMO_FILTERS = [
  { key: 'type', label: 'Type', kind: 'checkbox', values: ['Tabular', 'Pivot', 'Summary'] },
  { key: 'owner', label: 'Owner', kind: 'checkbox', values: ['Finance Team', 'Marketing Ops', 'Sales Ops', 'Support Ops'] },
  { key: 'status', label: 'Status', kind: 'checkbox', values: ['Published', 'Draft'] },
  { key: 'modified', label: 'Last Modified', kind: 'date' },
];

const listViewDemoState = { query: '', sortAsc: true };
let listViewDemoFilter = null;

const listViewDemoFmt = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', year: 'numeric',
});

function listViewDemoRows() {
  const q = listViewDemoState.query.trim().toLowerCase();
  let rows = !q ? [...LIST_VIEW_DEMO_DATA] : LIST_VIEW_DEMO_DATA.filter((row) =>
    [row.name, row.type, row.owner, row.status].some((v) => v.toLowerCase().includes(q)));
  if (listViewDemoFilter) rows = rows.filter((row) => listViewDemoFilter.test(row));
  rows.sort((a, b) => (listViewDemoState.sortAsc
    ? a.name.localeCompare(b.name)
    : b.name.localeCompare(a.name)));

  if (!rows.length) {
    return listEmptyRow(LIST_VIEW_DEMO_COLUMNS.length, {
      title: 'No reports found',
      text: 'Try adjusting your search or filter.',
    });
  }

  return rows.map((row) => listRow({
    id: row.id,
    cells: [
      `<span class="za-list-table__name">${row.name}</span>`,
      `<span class="za-list-table__muted">${row.type}</span>`,
      row.owner,
      `<span class="za-list-table__muted">${listViewDemoFmt.format(new Date(row.modified))}</span>`,
      status({
        status: row.status === 'Published' ? 'success' : 'neutral',
        label: row.status,
        showIcon: false,
      }),
      listRowMenuBtn({ id: row.id, label: `More actions for ${row.name}` }),
    ],
  })).join('');
}

function listViewDemoHtml() {
  return listView({
    title: 'Reports',
    searchPlaceholder: 'Search reports',
    searchLabel: 'Search reports',
    filter: true,
    action: { label: 'New Report' },
    body: listTable({
      columns: LIST_VIEW_DEMO_COLUMNS,
      rows: listViewDemoRows(),
      ariaLabel: 'Reports',
    }),
    cls: 'za-list-view--demo',
  });
}

export function render() {
  const headerCols = VARIANTS.map(v =>
    `<div class="za-input-showcase__col-label">${v.label}</div>`
  ).join('');

  const rows = STATES.map(state => {
    const cells = VARIANTS.map(v =>
      `<div class="za-input-showcase__cell">${v.render(state.opts)}</div>`
    ).join('');
    return `
      <div class="za-input-showcase__row">
        <div class="za-input-showcase__row-label">${state.label}</div>
        ${cells}
      </div>`;
  }).join('');

  const textareaCols = TEXTAREA_VARIANTS.map(v =>
    `<div class="za-input-showcase__col-label">${v.label}</div>`
  ).join('');

  const textareaRows = STATES.map(state => {
    const cells = TEXTAREA_VARIANTS.map(v =>
      `<div class="za-input-showcase__cell">${v.render(state.opts)}</div>`
    ).join('');
    return `
      <div class="za-input-showcase__row">
        <div class="za-input-showcase__row-label">${state.label}</div>
        ${cells}
      </div>`;
  }).join('');

  const toggleCols = TOGGLE_COLS.map(c =>
    `<div class="za-input-showcase__col-label">${c.label}</div>`
  ).join('');

  const toggleRows = TOGGLE_ROWS.map(row => {
    const cells = TOGGLE_COLS.map(col =>
      `<div class="za-input-showcase__cell">${toggle({ ...row.opts, ...col.opts })}</div>`
    ).join('');
    return `
      <div class="za-input-showcase__row za-input-showcase__row--toggle">
        <div class="za-input-showcase__row-label">${row.label}</div>
        ${cells}
      </div>`;
  }).join('');

  const checkboxCols = CHECKBOX_COLS.map(c =>
    `<div class="za-input-showcase__col-label">${c.label}</div>`
  ).join('');

  const checkboxRows = CHECKBOX_ROWS.map(row => {
    const cells = CHECKBOX_COLS.map(col =>
      `<div class="za-input-showcase__cell">${checkbox({ ...row.opts, ...col.opts, label: col.label })}</div>`
    ).join('');
    return `
      <div class="za-input-showcase__row za-input-showcase__row--checkbox">
        <div class="za-input-showcase__row-label">${row.label}</div>
        ${cells}
      </div>`;
  }).join('');

  const radioCols = RADIO_COLS.map(c =>
    `<div class="za-input-showcase__col-label">${c.label}</div>`
  ).join('');

  const radioRows = RADIO_ROWS.map(row => {
    const cells = RADIO_COLS.map(col =>
      `<div class="za-input-showcase__cell">${radio({ name: row.name, ...row.opts, ...col.opts, label: col.label })}</div>`
    ).join('');
    return `
      <div class="za-input-showcase__row za-input-showcase__row--radio">
        <div class="za-input-showcase__row-label">${row.label}</div>
        ${cells}
      </div>`;
  }).join('');

  const buttonCols = BUTTON_COLS.map(c =>
    `<div class="za-input-showcase__col-label">${c.label}</div>`
  ).join('');

  const buttonRows = BUTTON_ROWS.map(row => {
    const cells = BUTTON_COLS.map(col =>
      `<div class="za-input-showcase__cell">${col.render({ ...row.opts })}</div>`
    ).join('');
    return `
      <div class="za-input-showcase__row za-input-showcase__row--button">
        <div class="za-input-showcase__row-label">${row.label}</div>
        ${cells}
      </div>`;
  }).join('');

  const sliderCols = SLIDER_COLS.map(c =>
    `<div class="za-input-showcase__col-label">${c.label}</div>`
  ).join('');

  const sliderRows = SLIDER_ROWS.map(row => {
    const cells = SLIDER_COLS.map(col =>
      `<div class="za-input-showcase__cell">${slider({ ...row.opts, ...col.opts })}</div>`
    ).join('');
    return `
      <div class="za-input-showcase__row za-input-showcase__row--slider">
        <div class="za-input-showcase__row-label">${row.label}</div>
        ${cells}
      </div>`;
  }).join('');

  const noteCols = NOTE_COLS.map(c =>
    `<div class="za-input-showcase__col-label">${c.label}</div>`
  ).join('');

  const noteRows = NOTE_ROWS.map(row => {
    const cells = NOTE_COLS.map(col =>
      `<div class="za-input-showcase__cell">${note({ ...row.opts, ...col.opts })}</div>`
    ).join('');
    return `
      <div class="za-input-showcase__row za-input-showcase__row--note">
        <div class="za-input-showcase__row-label">${row.label}</div>
        ${cells}
      </div>`;
  }).join('');

  const linkCols = LINK_COLS.map(c =>
    `<div class="za-input-showcase__col-label">${c.label}</div>`
  ).join('');

  const colorPickerCols = COLOR_PICKER_COLS.map(c =>
    `<div class="za-input-showcase__col-label">${c.label}</div>`
  ).join('');

  const notificationRows = NOTIFICATION_ROWS.map(row => `
      <div class="za-input-showcase__row za-input-showcase__row--notification">
        <div class="za-input-showcase__row-label">${row.label}</div>
        <div class="za-input-showcase__cell">${notification(row.opts)}</div>
      </div>`).join('');

  const tooltipCols = TOOLTIP_COLS.map(c =>
    `<div class="za-input-showcase__col-label">${c.label}</div>`
  ).join('');

  const tooltipRows = TOOLTIP_ROWS.map(row => {
    const cells = row.positions.map(pos =>
      `<div class="za-input-showcase__cell za-input-showcase__cell--tooltip">${tooltip({ arrow: row.arrow, position: pos })}</div>`
    ).join('');
    return `
      <div class="za-input-showcase__row za-input-showcase__row--tooltip">
        <div class="za-input-showcase__row-label">${row.label}</div>
        ${cells}
      </div>`;
  }).join('');

  const alertRows = ALERT_ROWS.map(row => `
      <div class="za-input-showcase__row za-input-showcase__row--alert">
        <div class="za-input-showcase__row-label">${row.label}</div>
        <div class="za-input-showcase__cell za-input-showcase__cell--alert">${alertDialog(row.opts)}</div>
      </div>`).join('');

  const rightPaneRows = RIGHT_PANE_ROWS.map(row => `
      <div class="za-input-showcase__row za-input-showcase__row--right-pane">
        <div class="za-input-showcase__row-label">${row.label}</div>
        <div class="za-input-showcase__cell za-input-showcase__cell--right-pane">${rightPane(row.opts)}</div>
      </div>`).join('');

  const sidePaneDemo = `
      <div class="za-input-showcase__row za-input-showcase__row--side-pane">
        ${SIDE_PANE_VARIANTS.map((v) => `
          <div class="za-input-showcase__cell za-input-showcase__cell--side-pane">
            <div class="za-input-showcase__col-label">${v.label}</div>
            ${sidePane(v.opts)}
          </div>`).join('')}
        <div class="za-input-showcase__cell za-input-showcase__cell--side-pane-states">
          <div class="za-input-showcase__col-label">Item states</div>
          ${SIDE_PANE_ITEM_STATES.map((item) => {
            const state = item.selected ? 'Select' : item.hover ? 'Hover' : 'Default';
            return `<div class="za-input-showcase__state-block">
              <div class="za-input-showcase__state-label">${state}</div>
              <button type="button"
                      class="za-side-pane__item${item.selected ? ' is-selected' : ''}${item.hover ? ' is-hover' : ''}"
                      tabindex="-1">
                <span class="za-side-pane__item-label">${item.label}</span>
              </button>
            </div>`;
          }).join('')}
        </div>
      </div>`;

  const dialogRows = DIALOG_ROWS.map(row => `
      <div class="za-input-showcase__row za-input-showcase__row--dialog">
        <div class="za-input-showcase__row-label">${row.label}</div>
        <div class="za-input-showcase__cell za-input-showcase__cell--dialog">${dialog(row.opts)}</div>
      </div>`).join('');

  const tabsRows = TABS_ROWS.map(row => `
      <div class="za-input-showcase__row za-input-showcase__row--tabs">
        <div class="za-input-showcase__row-label">${row.label}</div>
        <div class="za-input-showcase__cell za-input-showcase__cell--tabs">${tabs(row.opts)}</div>
      </div>`).join('');

  const cardCols = CARD_COLS.map(c =>
    `<div class="za-input-showcase__col-label">${c.label}</div>`
  ).join('');

  const cardRow = `
      <div class="za-input-showcase__row za-input-showcase__row--card">
        <div class="za-input-showcase__row-label">State</div>
        ${CARD_COLS.map(col =>
          `<div class="za-input-showcase__cell za-input-showcase__cell--card">${card(col.opts)}</div>`
        ).join('')}
      </div>`;

  const wizardRows = WIZARD_ROWS.map(row => `
      <div class="za-input-showcase__row za-input-showcase__row--wizard">
        <div class="za-input-showcase__row-label">${row.label}</div>
        <div class="za-input-showcase__cell za-input-showcase__cell--wizard">${wizard(row.opts)}</div>
      </div>`).join('');

  const comboChartRows = COMBO_CHART_ROWS.map(row => `
      <div class="za-input-showcase__row za-input-showcase__row--combo-chart">
        <div class="za-input-showcase__row-label">${row.label}</div>
        <div class="za-input-showcase__cell za-input-showcase__cell--combo-chart">${comboChart(row.opts)}</div>
      </div>`).join('');

  const lineChartRows = LINE_CHART_ROWS.map(row => `
      <div class="za-input-showcase__row za-input-showcase__row--line-chart">
        <div class="za-input-showcase__row-label">${row.label}</div>
        <div class="za-input-showcase__cell za-input-showcase__cell--line-chart">${lineChart(row.opts)}</div>
      </div>`).join('');

  const areaChartRows = AREA_CHART_VARIANTS.map(row => `
      <div class="za-input-showcase__row za-input-showcase__row--area-chart">
        <div class="za-input-showcase__row-label">${row.label}</div>
        <div class="za-input-showcase__cell za-input-showcase__cell--area-chart">${areaChart(row.opts)}</div>
      </div>`).join('');

  const pieChartRows = PIE_CHART_ROWS.map(row => `
      <div class="za-input-showcase__row za-input-showcase__row--pie-chart">
        <div class="za-input-showcase__row-label">${row.label}</div>
        <div class="za-input-showcase__cell za-input-showcase__cell--pie-chart">${pieChart(row.opts)}</div>
      </div>`).join('');

  const widgetRows = WIDGET_ROWS.map(row => `
      <div class="za-input-showcase__row za-input-showcase__row--widget">
        <div class="za-input-showcase__row-label">${row.label}</div>
        <div class="za-input-showcase__cell za-input-showcase__cell--widget">${widget(row.opts)}</div>
      </div>`).join('');

  const statusRows = STATUS_ROWS.map(row => `
      <div class="za-input-showcase__row za-input-showcase__row--status">
        <div class="za-input-showcase__row-label">${row.label}</div>
        <div class="za-input-showcase__cell za-input-showcase__cell--status">${status(row.opts)}</div>
      </div>`).join('');

  const tagRows = TAG_ROWS.map(row => `
      <div class="za-input-showcase__row za-input-showcase__row--tag">
        <div class="za-input-showcase__row-label">${row.label}</div>
        <div class="za-input-showcase__cell za-input-showcase__cell--tag">${tag(row.opts)}</div>
      </div>`).join('');

  const tableDemo = tableList();
  const columnTypesDemo = tableColumnTypesDemo();

  return `
    <nav class="za-input-showcase za-input-showcase--toc" aria-label="Component list">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Components</h1>
        <p class="za-input-showcase__desc">Jump to a design-system control</p>
      </header>
      <div class="za-input-showcase__toc" id="zaDsToc"></div>
    </nav>

    <section class="za-input-showcase" id="za-ds-side-pane">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Side pane</h1>
        <p class="za-input-showcase__desc">Figma 6998:52849 — Tree (7000:72552) · Grouped (7000:72576) · Category (7000:72600) · Secondary text Default / Hover / Select</p>
      </header>
      <div class="za-input-showcase__grid">
        ${sidePaneDemo}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Input</h1>
        <p class="za-input-showcase__desc">Figma component set — text, select, search, copy, stepper, line arrow · Default / Disabled / Error (hover via CSS)</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--head">
          <div class="za-input-showcase__row-label"></div>
          ${headerCols}
        </div>
        ${rows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Large Inputs</h1>
        <p class="za-input-showcase__desc">Figma component set 6300:12205 — resizable textarea · Default / Disabled / Error (hover via CSS)</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--head">
          <div class="za-input-showcase__row-label"></div>
          ${textareaCols}
        </div>
        ${textareaRows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Toggle Button</h1>
        <p class="za-input-showcase__desc">Figma component set 2608:5626 — On / Off · Enabled / Disabled · label order (Text Button / Button Text)</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--head za-input-showcase__row--toggle">
          <div class="za-input-showcase__row-label"></div>
          ${toggleCols}
        </div>
        ${toggleRows}
        <div class="za-input-showcase__row za-input-showcase__row--toggle">
          <div class="za-input-showcase__row-label">Order</div>
          <div class="za-input-showcase__cell">${toggle({ checked: true, label: 'Button Text (default)' })}</div>
          <div class="za-input-showcase__cell">${toggle({ checked: true, reverse: true, label: 'Text Button (reversed)' })}</div>
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Check box</h1>
        <p class="za-input-showcase__desc">Figma component set 2608:6618 — Check (No / Yes) · Enable (No / Yes)</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--head za-input-showcase__row--checkbox">
          <div class="za-input-showcase__row-label"></div>
          ${checkboxCols}
        </div>
        ${checkboxRows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Radio Button</h1>
        <p class="za-input-showcase__desc">Figma component set 2608:6600 — On/off (On / Off) · Enable (Yes / No)</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--head za-input-showcase__row--radio">
          <div class="za-input-showcase__row-label"></div>
          ${radioCols}
        </div>
        ${radioRows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Button</h1>
        <p class="za-input-showcase__desc">Figma component set 2608:4683 — Primary (Yes / No) · Default / Split button · Default / Hover / Tap / Disabled</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--head za-input-showcase__row--button">
          <div class="za-input-showcase__row-label"></div>
          ${buttonCols}
        </div>
        ${buttonRows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Slider</h1>
        <p class="za-input-showcase__desc">Figma component set 6334:2580 — Level (0 / 25 / 50 / 75 / 100) · Default / Hover / Disable</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--head za-input-showcase__row--slider">
          <div class="za-input-showcase__row-label"></div>
          ${sliderCols}
        </div>
        ${sliderRows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Note</h1>
        <p class="za-input-showcase__desc">Figma component set 6718:52737 — Default / Success / Error · With heading + icon · With heading · No heading + icon · No heading, no icon</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--head za-input-showcase__row--note">
          <div class="za-input-showcase__row-label"></div>
          ${noteCols}
        </div>
        ${noteRows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Link Text</h1>
        <p class="za-input-showcase__desc">Figma component set 2610:3298 — Default / Hover (underline on hover)</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--head za-input-showcase__row--link">
          <div class="za-input-showcase__row-label"></div>
          ${linkCols}
        </div>
        <div class="za-input-showcase__row za-input-showcase__row--link">
          <div class="za-input-showcase__row-label">State</div>
          ${LINK_COLS.map(col =>
            `<div class="za-input-showcase__cell">${linkText(col.opts)}</div>`
          ).join('')}
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Color picker</h1>
        <p class="za-input-showcase__desc">Swatch trigger 879:611 — Enabled / Disabled · Panel set 6718:51471</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--head za-input-showcase__row--color-picker">
          <div class="za-input-showcase__row-label"></div>
          ${colorPickerCols}
        </div>
        <div class="za-input-showcase__row za-input-showcase__row--color-picker">
          <div class="za-input-showcase__row-label">Swatch</div>
          ${COLOR_PICKER_COLS.map(col =>
            `<div class="za-input-showcase__cell">${colorPicker(col.opts)}</div>`
          ).join('')}
        </div>
        <div class="za-input-showcase__row za-input-showcase__row--color-picker">
          <div class="za-input-showcase__row-label">Live</div>
          <div class="za-input-showcase__cell">
            ${colorPicker({ color: '#2C66DD', label: 'Open color picker', cls: 'za-color-picker--showcase-live' })}
          </div>
        </div>
      </div>
      <div class="za-input-showcase__grid" style="margin-top: var(--za-pad-l)">
        <div class="za-input-showcase__row za-input-showcase__row--head za-input-showcase__row--color-picker-panel">
          <div class="za-input-showcase__row-label"></div>
          <div class="za-input-showcase__col-label">Color prest</div>
          <div class="za-input-showcase__col-label">Color custom</div>
          <div class="za-input-showcase__col-label">Pattern</div>
        </div>
        <div class="za-input-showcase__row za-input-showcase__row--color-picker-panel">
          <div class="za-input-showcase__row-label">Panel</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--color-picker-panel">
            ${colorPickerPanel({ mode: 'color', colorTab: 'presets', color: '#348EF3' })}
          </div>
          <div class="za-input-showcase__cell za-input-showcase__cell--color-picker-panel">
            ${colorPickerPanel({ mode: 'color', colorTab: 'custom', color: '#1A50AB', hue: 214 })}
          </div>
          <div class="za-input-showcase__cell za-input-showcase__cell--color-picker-panel">
            ${colorPickerPanel({ mode: 'pattern', selectedPattern: 'strip-v' })}
          </div>
        </div>
        <div class="za-input-showcase__row za-input-showcase__row--head za-input-showcase__row--color-picker-panel">
          <div class="za-input-showcase__row-label"></div>
          <div class="za-input-showcase__col-label">Pattern color</div>
          <div class="za-input-showcase__col-label">Colour pallates</div>
          <div class="za-input-showcase__col-label">Palette · pattern</div>
        </div>
        <div class="za-input-showcase__row za-input-showcase__row--color-picker-panel">
          <div class="za-input-showcase__row-label">Panel</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--color-picker-panel">
            ${colorPickerPanel({ mode: 'pattern-color', color: '#59C35A' })}
          </div>
          <div class="za-input-showcase__cell za-input-showcase__cell--color-picker-panel">
            ${colorPickerPanel({ mode: 'color', colorTab: 'presets', paletteOpen: true, paletteId: 'za-default' })}
          </div>
          <div class="za-input-showcase__cell za-input-showcase__cell--color-picker-panel">
            ${colorPickerPanel({ mode: 'pattern-color', paletteOpen: true, paletteId: 'za-default' })}
          </div>
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Segmented control</h1>
        <p class="za-input-showcase__desc">Button group for mutually exclusive options (e.g. row spacing)</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row">
          <div class="za-input-showcase__row-label">Row spacing</div>
          <div class="za-input-showcase__cell">
            ${segmentedControl({
              name: 'showcaseRowSpacing',
              value: 1,
              options: [
                { value: 1, label: 1 },
                { value: 2, label: 2 },
                { value: 3, label: 3 },
              ],
            })}
          </div>
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Theme picker</h1>
        <p class="za-input-showcase__desc">Layout thumbnails + color swatches for view themes</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row">
          <div class="za-input-showcase__row-label">Layout</div>
          <div class="za-input-showcase__cell">${themeLayoutPicker({ selected: 2 })}</div>
        </div>
        <div class="za-input-showcase__row">
          <div class="za-input-showcase__row-label">Color</div>
          <div class="za-input-showcase__cell">${themeColorPicker({ selected: 'green' })}</div>
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Notification</h1>
        <p class="za-input-showcase__desc">Figma component set 981:1372 — Success / Error / Warning / Default</p>
      </header>
      <div class="za-input-showcase__grid">
        ${notificationRows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Tooltip</h1>
        <p class="za-input-showcase__desc">Figma 2442:3288 — 14px regular · Arrow (Top / Bottom / Left / Right) · Position (Start / Center / End)</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--head za-input-showcase__row--tooltip">
          <div class="za-input-showcase__row-label"></div>
          ${tooltipCols}
        </div>
        ${tooltipRows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Alert</h1>
        <p class="za-input-showcase__desc">Figma component set 2603:5058 — Alert / Multi-list</p>
      </header>
      <div class="za-input-showcase__grid">
        ${alertRows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Right Pane</h1>
        <p class="za-input-showcase__desc">Figma component set 5662:833 — S (400) / M (600) / L (1000)</p>
      </header>
      <div class="za-input-showcase__grid">
        ${rightPaneRows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Filter Pane</h1>
        <p class="za-input-showcase__desc">Right pane shell + accordion filters (Created/Modified By · Created/Modified On)</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--filter-pane">
          <div class="za-input-showcase__row-label">S</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--filter-pane">${filterPaneShowcase()}</div>
        </div>
        <div class="za-input-showcase__row za-input-showcase__row--filter-bar">
          <div class="za-input-showcase__row-label">Bar</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--filter-bar">${filterBarShowcase()}</div>
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Dialog</h1>
        <p class="za-input-showcase__desc">Figma 2610:3634 Pop Up Default — default 400×240; override via --za-dialog-width / --za-dialog-height</p>
      </header>
      <div class="za-input-showcase__grid">
        ${dialogRows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Feedback</h1>
        <p class="za-input-showcase__desc">At Your Service — right pane 698px · topbar Feedback · Ask a Question / Suggest a Feature / Report a Bug</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--right-pane">
          <div class="za-input-showcase__row-label">Default</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--feedback">
            ${feedbackPaneMarkup()}
          </div>
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Horizontal tabs</h1>
        <p class="za-input-showcase__desc">Figma 2621:5369 — Primary 16px / Secondary 14px · custom tab count · Bottom line Yes/No</p>
      </header>
      <div class="za-input-showcase__grid">
        ${tabsRows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Cards</h1>
        <p class="za-input-showcase__desc">Figma component set 847:380 — Default / Hover / Selected</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--head za-input-showcase__row--card">
          <div class="za-input-showcase__row-label"></div>
          ${cardCols}
        </div>
        ${cardRow}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Wizard</h1>
        <p class="za-input-showcase__desc">Figma component set 6023:6761 — Level 2–5 · Active State · Completed / Current / Pending</p>
      </header>
      <div class="za-input-showcase__grid">
        ${wizardRows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Widget</h1>
        <p class="za-input-showcase__desc">Figma component set 7484:1114 — Teal / Purple / Orange / Indigo / Laurel / Clay / Ceris / Cornflower / Neutral · optional icon, description, link</p>
      </header>
      <div class="za-input-showcase__grid">
        ${widgetRows}
        <div class="za-input-showcase__row za-input-showcase__row--widget">
          <div class="za-input-showcase__row-label">+ Link</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--widget">${widget({ type: 'teal', showLink: true, showIcon: false })}</div>
        </div>
        <div class="za-input-showcase__row za-input-showcase__row--widget">
          <div class="za-input-showcase__row-label">No icon</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--widget">${widget({ type: 'purple', showIcon: false })}</div>
        </div>
        <div class="za-input-showcase__row za-input-showcase__row--widget">
          <div class="za-input-showcase__row-label">No desc</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--widget">${widget({ type: 'orange', showDescription: false })}</div>
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Area</h1>
        <p class="za-input-showcase__desc">Figma component set 8530:39744 — Smooth Line · Point · Stacked · six variants</p>
      </header>
      <div class="za-input-showcase__grid">
        ${areaChartRows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Funnel</h1>
        <p class="za-input-showcase__desc">Figma 8530:39617 — six tapered stages · demo labels $215,526,90K / $21,40K</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--funnel-chart">
          <div class="za-input-showcase__row-label">Default</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--funnel-chart">${funnelChart()}</div>
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Sun burst</h1>
        <p class="za-input-showcase__desc">Figma 8530:39849 — inner and outer rings · orange, blue, purple segments</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--sunburst-chart">
          <div class="za-input-showcase__row-label">Default</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--sunburst-chart">${sunburstChart()}</div>
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Sankey</h1>
        <p class="za-input-showcase__desc">Figma 8530:39794 — three source nodes · flow ribbons at 30% opacity · two target nodes</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--sankey-chart">
          <div class="za-input-showcase__row-label">Default</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--sankey-chart">${sankeyChart()}</div>
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Bubble</h1>
        <p class="za-input-showcase__desc">Figma component set 8530:40036 — Bubble / Geo Pie Chart · demo label 20.4%</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--bubble-chart">
          <div class="za-input-showcase__row-label">Bubble</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--bubble-chart">${bubbleChart({ variant: 'bubble' })}</div>
        </div>
        <div class="za-input-showcase__row za-input-showcase__row--bubble-chart">
          <div class="za-input-showcase__row-label">Geo Pie Chart</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--bubble-chart">${bubbleChart({ variant: 'geo-pie' })}</div>
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Tree Map</h1>
        <p class="za-input-showcase__desc">Figma 8530:39820 — nested cells · 4px column gap · purple #8D75FE · orange #FF9F2F · 4px corner radius</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--treemap-chart">
          <div class="za-input-showcase__row-label">Default</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--treemap-chart">${treemapChart()}</div>
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Scatter Plot</h1>
        <p class="za-input-showcase__desc">Figma 8530:39812 — default demo markers · white fill · #866BFF stroke · 13.82px diameter</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row za-input-showcase__row--scatter-chart">
          <div class="za-input-showcase__row-label">Default</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--scatter-chart">${scatterChart()}</div>
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Combo</h1>
        <p class="za-input-showcase__desc">Figma component set 8530:39916 — Bar / Line / Point / Bubble / Area · six documented variant presets</p>
      </header>
      <div class="za-input-showcase__grid">
        ${comboChartRows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Line</h1>
        <p class="za-input-showcase__desc">Figma component set 8530:39881 — Line / Smooth Line / Step Line · Point True / False · default stroke #866BFF</p>
      </header>
      <div class="za-input-showcase__grid">
        ${lineChartRows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Pie</h1>
        <p class="za-input-showcase__desc">Figma component set 8530:39864 — Pie / Semi Pie / Ring / Semi Ring · default segment palette (green, purple, orange, blue)</p>
      </header>
      <div class="za-input-showcase__grid">
        ${pieChartRows}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Status</h1>
        <p class="za-input-showcase__desc">Figma component set 5414:947 — Success / Failed / Info / Progress / Neutral · optional icon, text</p>
      </header>
      <div class="za-input-showcase__grid">
        ${statusRows}
        <div class="za-input-showcase__row za-input-showcase__row--status">
          <div class="za-input-showcase__row-label">No icon</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--status">${status({ status: 'success', showIcon: false })}</div>
        </div>
        <div class="za-input-showcase__row za-input-showcase__row--status">
          <div class="za-input-showcase__row-label">Icon only</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--status">${status({ status: 'failed', showText: false })}</div>
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Tag</h1>
        <p class="za-input-showcase__desc">Figma component set 5660:6936 — Enable / Disabled / Multiple · customisable swatch</p>
      </header>
      <div class="za-input-showcase__grid">
        ${tagRows}
        <div class="za-input-showcase__row za-input-showcase__row--tag">
          <div class="za-input-showcase__row-label">Swatch</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--tag">${tag({ state: 'enable', swatch: '#2C66DD', text: 'Blue tag' })}</div>
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Token field</h1>
        <p class="za-input-showcase__desc">Email / contact bubble input — avatar token chips with remove + inline type field (Add Users · Share)</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row">
          <div class="za-input-showcase__row-label">Default</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--token-field">
            ${tokenField({
              id: 'za-ds-token-demo',
              label: 'Email Address',
              large: true,
              tokens: [
                {
                  id: 'jude',
                  label: 'Jude Martin A',
                  value: 'judemartin@zohocorp.com',
                  avatar: { src: 'images/za-ds/profile-avatar.png' },
                },
                {
                  id: 'anita',
                  label: 'Anita Joseph',
                  value: 'anita.joseph@zoho.com',
                  avatar: { initials: 'AJ', tone: 'cornflower' },
                },
              ],
            })}
          </div>
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Ribbon</h1>
        <p class="za-input-showcase__desc">Default badge (live ZDBHome `.defaultDB`) — corner on cards · inline in list trails</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row">
          <div class="za-input-showcase__row-label">Corner (card)</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--ribbon">
${ribbon({ label: 'Default' })}
            ${defaultRibbonBadge({ ariaLabel: 'Default workspace' })}
          </div>
        </div>
        <div class="za-input-showcase__row">
          <div class="za-input-showcase__row-label">Inline (list)</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--ribbon">
            ${ribbon({ label: 'Default', variant: 'inline' })}
            ${defaultRibbonBadge({ inline: true, ariaLabel: 'Default organization' })}
          </div>
        </div>
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Table / List</h1>
        <p class="za-input-showcase__desc">Figma component set 6642:9734 — Default · Heading + Rows slots · header cells, body cells (avatar, text, tags, actions)</p>
      </header>
      <div class="za-input-showcase__cell za-input-showcase__cell--table">
        ${tableDemo}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Column Types</h1>
        <p class="za-input-showcase__desc">Figma component set 6097:2508 — Checkbox, S.No., Only Text, Users, Toggle, Icon with text, Schedule status, User Tags, Multiple Badge, Badge, Link, Multiple Icon, Icons</p>
      </header>
      <div class="za-input-showcase__cell za-input-showcase__cell--table">
        ${columnTypesDemo}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">List View</h1>
        <p class="za-input-showcase__desc">Module listing pattern — page header (title + search + filter + primary action), sortable data table with hover row actions and empty row, slide-down "Filter by" panel (checkbox + date columns, Cancel / Apply / Clear all, active-count badge). Helpers: listView() · listTable() · listRow() · createListFilter() · initListView()</p>
      </header>
      <div class="za-input-showcase__cell za-input-showcase__cell--list-view">
        ${listViewDemoHtml()}
      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Pop up — Menu</h1>
        <p class="za-input-showcase__desc">
          Figma 5464:6386 · Menu Options 5548:6819 —
          Heading · Data · Data Hover · Search · Font inputs · Line · Link · Link Hover ·
          with / without heading · Action Buttons · inset shell
        </p>
      </header>
      <div class="za-input-showcase__cell za-input-showcase__cell--popup-menu">

        <!-- Full menu: search + font + heading + data + links + actions -->
        <div class="popup-menu-demo">
          <p class="popup-menu-demo__label">Full menu (Action Buttons = Yes)</p>
          <div class="popup-menu popup-menu--static">
            <div class="popup-menu__options">
              ${menuOption({ variant: 'search', placeholder: 'Search...' })}
              ${menuOption({ variant: 'font' })}
              ${menuOption({ variant: 'heading', label: 'Switch Axis', showHeadingArrow: true })}
              ${menuOption({
                variant: 'data',
                label: 'Data value Primary',
                secondary: 'in (column name) Dat...',
                showSecondary: true,
                showCheckbox: true,
                checked: true,
                showIcon: true,
                showArrow: true,
                id: 'demo-1',
              })}
              ${menuOption({
                variant: 'data-hover',
                label: 'Data value Primary',
                secondary: 'in (column name) Dat...',
                showSecondary: true,
                showCheckbox: true,
                checked: true,
                showIcon: true,
                showArrow: true,
                id: 'demo-2',
              })}
              ${menuOption({ variant: 'line' })}
              ${menuOption({ variant: 'link', label: 'Show More Columns' })}
              ${menuOption({ variant: 'link-hover', label: 'Show More Columns' })}
            </div>
            <div class="popup-menu__divider"></div>
            <div class="popup-menu__actions">
              <button type="button" class="za-btn za-btn--secondary">
                <span class="za-btn__label">Cancel</span>
              </button>
              <button type="button" class="za-btn za-btn--primary">
                <span class="za-btn__label">Ok</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Inset shell (Share / Sort / Card more) -->
        <div class="popup-menu-demo">
          <p class="popup-menu-demo__label">Inset shell — disabled / selected / link</p>
          <div class="popup-menu popup-menu--static popup-menu--inset">
            <div class="popup-menu__options">
              ${menuOption({ variant: 'data', label: 'Share Views', disabled: true })}
              ${menuOption({ variant: 'data', label: 'Make Views Public', disabled: true })}
              ${menuOption({ variant: 'line' })}
              ${menuOption({ variant: 'heading', label: 'Sort by View Name' })}
              ${menuOption({ variant: 'data', label: 'Ascending', asButton: true, selected: true })}
              ${menuOption({ variant: 'data', label: 'Descending', asButton: true })}
              ${menuOption({ variant: 'line' })}
              ${menuOption({ variant: 'link', label: 'Share to Support' })}
            </div>
          </div>
        </div>

        <!-- Simple list like workspace picker (no actions) -->
        <div class="popup-menu-demo">
          <p class="popup-menu-demo__label">Heading + Data (Action Buttons = No)</p>
          <div class="popup-menu popup-menu--static">
            <div class="popup-menu__options">
              ${menuOption({ variant: 'heading', label: 'Switch Axis' })}
              ${['Dashboards', 'Inventory Reports', 'Sales Reports', 'Lead Reports', 'Potentials/Pipeline Reports', 'Expected Revenue']
                .map((label) => menuOption({ variant: 'data', label, id: label, asButton: true }))
                .join('')}
            </div>
          </div>
        </div>

        <!-- Data only — no heading (dropdown lists) -->
        <div class="popup-menu-demo">
          <p class="popup-menu-demo__label">Data only — no heading</p>
          <div class="popup-menu popup-menu--static">
            <div class="popup-menu__options">
              ${['Dashboards', 'Inventory Reports', 'Sales Reports', 'Lead Reports', 'Expected Revenue']
                .map((label, i) => menuOption({
                  variant: i === 0 ? 'data-hover' : 'data',
                  label,
                  id: `nh-${label}`,
                  asButton: true,
                }))
                .join('')}
            </div>
          </div>
        </div>

        <!-- Search + checkboxes + actions, no heading -->
        <div class="popup-menu-demo">
          <p class="popup-menu-demo__label">Search + Data + actions — no heading</p>
          <div class="popup-menu popup-menu--static">
            <div class="popup-menu__options">
              ${menuOption({ variant: 'search', placeholder: 'Search...' })}
              ${[['Dashboards', true], ['Visits & Events', true], ['Visitors', false], ['Conversations', false]]
                .map(([label, checked]) => menuOption({
                  variant: 'data',
                  label,
                  id: `tag-${label}`,
                  showCheckbox: true,
                  checked,
                }))
                .join('')}
            </div>
            <div class="popup-menu__divider"></div>
            <div class="popup-menu__actions">
              <button type="button" class="za-btn za-btn--secondary">
                <span class="za-btn__label">Cancel</span>
              </button>
              <button type="button" class="za-btn za-btn--primary">
                <span class="za-btn__label">Ok</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Option variant strip -->
        <div class="popup-menu-demo">
          <p class="popup-menu-demo__label">Menu Options variants</p>
          <div class="popup-menu-demo__variants">
            ${menuOption({ variant: 'search', placeholder: 'Input text' })}
            ${menuOption({ variant: 'font' })}
            ${menuOption({ variant: 'heading', label: 'Switch Axis', showHeadingArrow: true })}
            ${menuOption({
              variant: 'data',
              label: 'Data value Primary',
              secondary: 'in (column name) Dat...',
              showSecondary: true,
              showCheckbox: true,
              checked: true,
              showIcon: true,
              showArrow: true,
            })}
            ${menuOption({
              variant: 'data-hover',
              label: 'Data value Primary',
              secondary: 'in (column name) Dat...',
              showSecondary: true,
              showCheckbox: true,
              checked: true,
              showIcon: true,
              showArrow: true,
            })}
            ${menuOption({ variant: 'line' })}
            ${menuOption({ variant: 'link' })}
            ${menuOption({ variant: 'link-hover' })}
          </div>
        </div>

      </div>
    </section>

    <section class="za-input-showcase">
      <header class="za-input-showcase__header">
        <h1 class="za-input-showcase__title">Profile menu</h1>
        <p class="za-input-showcase__desc">Topbar account panel — profile, appearance, header color, font, device links</p>
      </header>
      <div class="za-input-showcase__grid">
        <div class="za-input-showcase__row">
          <div class="za-input-showcase__row-label">Default</div>
          <div class="za-input-showcase__cell za-input-showcase__cell--profile-menu">
            ${profileMenuMarkup({ static: true })}
          </div>
        </div>
      </div>
    </section>`;
}

export function init() {
  const toc = document.getElementById('zaDsToc');
  if (toc) {
    document.querySelectorAll('.za-input-showcase:not(.za-input-showcase--toc)').forEach((section) => {
      const title = section.querySelector('.za-input-showcase__title');
      if (!title) return;
      const label = title.textContent.trim();
      const id = `za-ds-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
      section.id = id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'za-link';
      btn.textContent = label;
      btn.addEventListener('click', () => {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      toc.appendChild(btn);
    });
  }

  initSidePane(document);

  /* ── Card more button → DS dropdown (Data / Line options) ─ */
  const cardMenu = createDropdownMenu(
    [
      { label: 'Open', onClick: () => {} },
      { label: 'Edit', onClick: () => {} },
      { label: 'Rename / Tag', onClick: () => {} },
      { label: 'Delete', danger: true, onClick: () => {} },
      'divider',
      { label: 'Share this View', onClick: () => {} },
      { label: 'Edit Shared Details', onClick: () => {} },
      'divider',
      { label: 'Dependency Details', onClick: () => {} },
      { label: 'More Info', onClick: () => {} },
      { label: 'Move to Folder', arrow: true, onClick: () => {} },
    ],
    { inset: true },
  );

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.za-card__more');
    if (btn) { e.stopPropagation(); cardMenu.toggle(btn); }
  });

  document.querySelectorAll('.za-slider-group').forEach((group) => {
    const range = group.querySelector('.za-slider__input');
    const field = group.querySelector('.za-slider__field .ZATextInput');
    if (!range) return;

    const sync = () => {
      range.style.setProperty('--za-slider-pct', `${range.value}%`);
      if (field) field.value = range.value;
    };

    range.addEventListener('input', sync);

    group.querySelectorAll('.za-input-stepper__btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dir = btn.dataset.step === 'up' ? 1 : -1;
        const step = Number(range.step) || 1;
        const next = Number(range.value) + dir * step;
        range.value = Math.min(Number(range.max), Math.max(Number(range.min), next));
        range.dispatchEvent(new Event('input', { bubbles: true }));
      });
    });
  });

  initTabs(document);
  initFilterPane(document);

  /* ── List View demo — search + sort + filter + row menu ── */
  const listViewDemoRoot = document.querySelector('.za-input-showcase__cell--list-view .za-list-view');
  if (listViewDemoRoot) {
    const rerenderRows = () => {
      listViewDemoRoot.querySelector('[data-list-rows]').innerHTML = listViewDemoRows();
    };
    listViewDemoFilter = createListFilter({
      columns: LIST_VIEW_DEMO_FILTERS,
      onApply: rerenderRows,
    });
    listViewDemoFilter.mount(listViewDemoRoot);
    initListView(listViewDemoRoot, {
      onSearch: (value) => {
        listViewDemoState.query = value;
        rerenderRows();
      },
      onSort: () => {
        listViewDemoState.sortAsc = !listViewDemoState.sortAsc;
        rerenderRows();
      },
    });

    const rowMenu = createDropdownMenu([
      { label: 'Open', onClick: () => {} },
      { label: 'Edit', onClick: () => {} },
      'divider',
      { label: 'Delete', danger: true, onClick: () => {} },
    ]);
    listViewDemoRoot.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-list-row-menu]');
      if (btn) {
        e.stopPropagation();
        rowMenu.toggle(btn);
      }
    });
  }
  initFeedback(document.querySelector('.za-input-showcase__cell--feedback'));
  document.querySelectorAll('[data-token-field]').forEach((field) => {
    initTokenField(field);
  });

  initColorPickers(document);

  const themeColorShowcase = document.querySelector('.za-theme-color-picker');
  if (themeColorShowcase) {
    initThemeColorPicker(themeColorShowcase, {
      selected: 'green',
      customColor: '#0C8844',
      onChange: ({ color, customColor, fromPreset }) => {
        themeColorShowcase.querySelectorAll('[data-theme-color]').forEach((btn) => {
          const on = fromPreset && btn.dataset.themeColor === color;
          btn.classList.toggle('is-selected', on);
          btn.setAttribute('aria-pressed', String(on));
        });
        const customWrap = themeColorShowcase.querySelector('.za-theme-color-picker__custom');
        const customBtn = themeColorShowcase.querySelector('.za-theme-color-custom__picker');
        customWrap?.classList.toggle('is-selected', color === 'custom');
        customBtn?.classList.toggle('is-selected', color === 'custom');
        if (customColor && customBtn) {
          customBtn.style.setProperty('--za-color-picker-value', customColor);
        }
      },
    });
  }
}

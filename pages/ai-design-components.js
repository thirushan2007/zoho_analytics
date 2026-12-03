/* AI Design Components — showcase for agent-staged controls
   Helpers live in ai-design-components/js/* — register samples below.
   Do not put pages or feature panes in ai-design-components/.
*/
import { note } from '../js/components/note.js';
import { link } from '../js/components/link.js';
import { icon } from '../js/icons.js';
import { progressBar } from '../ai-design-components/js/progress.js';
import {
  uploadDropzone,
  initUploadDropzone,
} from '../ai-design-components/js/upload-dropzone.js';
import { segmentedControl } from '../ai-design-components/js/segmented-control.js';
import { typeCardGrid } from '../ai-design-components/js/type-card.js';
import {
  calendarMarkup,
  initCalendar,
} from '../ai-design-components/js/calendar.js';
import { createChooseOrganizationMenu } from '../ai-design-components/js/choose-organization.js';
import { alertDialogMarkup } from '../ai-design-components/js/alert-dialog.js';
import { orgDetailsDialogMarkup } from '../ai-design-components/js/org-details-dialog.js';

/**
 * Registry of AI-staged component samples.
 * Add an entry when a control lands under ai-design-components/.
 *
 * @type {Array<{ id: string, title: string, description: string, render: () => string }>}
 */
const COMPONENTS = [
  {
    id: 'progress',
    title: 'Progress',
    description: 'Read-only meter — default (text fill) · brand · optional fixed track.',
    render: () => `
      <div class="adc-progress-demo">
        ${[
          { label: '0.90', opts: { value: 0.9, decimals: 2, label: 'Account Balance' } },
          { label: '0.75', opts: { value: 0.75, decimals: 2, label: 'Usage Frequency' } },
          { label: '0.45', opts: { value: 0.45, decimals: 2, label: 'Contract Length' } },
          { label: 'Brand · fixed', opts: { value: 0.928, variant: 'brand', fixedTrack: true, label: 'Model score' } },
        ].map((row) => `
          <div class="adc-progress-demo__row">
            <span class="adc-progress-demo__label">${row.label}</span>
            ${progressBar({ ...row.opts, cls: 'za-progress--showcase' })}
          </div>`).join('')}
      </div>`,
  },
  {
    id: 'upload-dropzone',
    title: 'Upload — Drag and drop',
    description: 'File upload drop zone with browse button and format hints.',
    render: () => `
      <div data-adc-upload-dropzone>
        ${uploadDropzone()}
      </div>`,
  },
  {
    id: 'segmented-control',
    title: 'Segmented control',
    description: 'Button group for mutually exclusive options (e.g. row spacing).',
    render: () => segmentedControl({
      name: 'adcRowSpacing',
      value: 1,
      options: [
        { value: 1, label: 1 },
        { value: 2, label: 2 },
        { value: 3, label: 3 },
      ],
    }),
  },
  {
    id: 'type-card',
    title: 'Type cards',
    description: 'Source / type picker — radio + icon + title + description (AutoML · Code Studio · Model Registry).',
    render: () => typeCardGrid({
      name: 'adc-type-card',
      ariaLabel: 'Example type cards',
      items: [
        {
          id: 'automl',
          title: 'AutoML',
          description: 'Pick a trained model from an AutoML analysis',
          iconHtml: icon('ZA-AutoML_nav', { size: 48, cls: 'za-icon--multicolor' }),
          checked: true,
        },
        {
          id: 'code-studio',
          title: 'Code Studio',
          description: 'Register a model from your ML scripts',
          iconHtml: icon('ZA-codestudioDefault', { size: 48, cls: 'za-icon--multicolor' }),
        },
      ],
    }),
  },
  {
    id: 'calendar',
    title: 'Calendar',
    description: 'Month grid with success / failed day fills — sync & activity history.',
    render: () => `
      <div class="adc-calendar-demo" data-adc-calendar>
        ${calendarMarkup({
          year: 2025,
          month: 3,
          selectedDate: '2025-04-30',
          dayStatuses: {
            '2025-04-04': 'success',
            '2025-04-12': 'success',
            '2025-04-19': 'success',
            '2025-04-26': 'success',
            '2025-04-30': 'failed',
          },
        })}
      </div>`,
  },,
  {
    id: 'choose-organization',
    title: 'Choose Organization',
    description: 'Topbar organization picker — search, list, manage-orgs link.',
    render: () => note({
      state: 'default',
      heading: true,
      title: 'Interactive in topbar',
      text: 'Mounted on #topbarOrgBtn via createChooseOrganizationMenu(). Open Home to try it.',
    }),
  },
  {
    id: 'alert-dialog',
    title: 'Alert dialog (org flows)',
    description: 'Confirm / destructive alert shell used by Manage Organizations.',
    render: () => `
      <div class="adc-alert-demo" style="position:relative;min-height:12rem;width:100%;">
        ${alertDialogMarkup({ backdropClass: 'za-dialog-backdrop is-open', backdropAttr: 'data-adc-alert' })}
      </div>`,
  },
  {
    id: 'org-details-dialog',
    title: 'Org details dialog',
    description: 'Create / Edit Organization form shell shared by Manage Organizations.',
    render: () => `
      <div class="adc-org-details-demo" style="position:relative;min-height:16rem;width:100%;overflow:auto;">
        ${orgDetailsDialogMarkup()}
      </div>`,
  },
,
  {
    id: 'choose-organization',
    title: 'Choose Organization',
    description: 'Topbar organization picker — search, list, manage-orgs link.',
    render: () => note({
      state: 'default',
      heading: true,
      title: 'Interactive in topbar',
      text: 'Mounted on #topbarOrgBtn via createChooseOrganizationMenu(). Open Home to try it.',
    }),
  },
  {
    id: 'alert-dialog',
    title: 'Alert dialog (org flows)',
    description: 'Confirm / destructive alert shell used by Manage Organizations.',
    render: () => `
      <div class="adc-alert-demo" style="position:relative;min-height:12rem;width:100%;">
        ${alertDialogMarkup({ backdropClass: 'za-dialog-backdrop is-open', backdropAttr: 'data-adc-alert' })}
      </div>`,
  },
  {
    id: 'org-details-dialog',
    title: 'Org details dialog',
    description: 'Create / Edit Organization form shell shared by Manage Organizations.',
    render: () => `
      <div class="adc-org-details-demo" style="position:relative;min-height:16rem;width:100%;overflow:auto;">
        ${orgDetailsDialogMarkup()}
      </div>`,
  }
];

function emptyState() {
  return `
    <div class="adc-empty" role="status">
      <h2 class="adc-empty__title">No AI design components yet</h2>
      <p class="adc-empty__text">
        Agent-built controls belong in <code>ai-design-components/js/</code> and
        <code>ai-design-components/css/</code>. Register a sample in this page’s
        <code>COMPONENTS</code> array. Do not move product pages or feature panes here.
      </p>
      ${note({
        state: 'default',
        heading: true,
        title: 'Promote when ready',
        text: 'Approved controls move to css/za-design-system/ + js/components/ and appear on #/components.',
      })}
    </div>`;
}

function sectionHtml({ id, title, description, render }) {
  let demo = '';
  try {
    demo = typeof render === 'function' ? render() : '';
  } catch (err) {
    demo = note({
      state: 'error',
      heading: true,
      title: 'Failed to render sample',
      text: err?.message || 'Unknown error',
    });
  }
  return `
    <section class="adc-section" id="adc-${id}" aria-labelledby="adc-title-${id}">
      <h2 class="adc-section__title" id="adc-title-${id}">${title}</h2>
      ${description ? `<p class="adc-section__desc">${description}</p>` : ''}
      <div class="adc-section__demo">${demo}</div>
    </section>`;
}

export function render() {
  const body = COMPONENTS.length
    ? COMPONENTS.map(sectionHtml).join('')
    : emptyState();

  return `
    <div class="adc-page">
      <header class="adc-page__header">
        <h1 class="adc-page__title">AI Design Components</h1>
        <p class="adc-page__lede">
          Staging showcase for controls designed by agents. Official product design-system
          samples stay on ${link({ label: '#/components', href: '#/components' })}.
        </p>
      </header>
      <div class="adc-page__body">
        ${body}
      </div>
    </div>`;
}

export function init() {
  initUploadDropzone(document.querySelector('[data-adc-upload-dropzone]'), {
    onSelect: () => {},
  });

  document.querySelectorAll('[data-adc-calendar]').forEach((host) => {
    initCalendar(host, {
      dayStatuses: {
        '2025-04-04': 'success',
        '2025-04-12': 'success',
        '2025-04-19': 'success',
        '2025-04-26': 'success',
        '2025-04-30': 'failed',
      },
      selectedDate: '2025-04-30',
    });
  });
}

export function destroy() {
  // Cleanup listeners for registered samples if needed.
}

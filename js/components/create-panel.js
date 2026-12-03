/* ============================================================
   create-panel.js — "Create new" side panel
   Figma: Side Nav Bar → Create new table (7000:64895)
   Opened from the rail's "+" button.
   ============================================================ */

import { icon } from '../icons.js';

const GROUPS = [
  {
    title: 'Create New Table',
    items: [
      {
        icon: 'ZR-table24',
        title: 'New Table / Import Data',
        text: 'Create a data table by importing data from a wide range of sources.',
      },
    ],
  },
  {
    title: 'Transform Data',
    items: [
      {
        icon: 'ZA-DataPipeline24',
        title: 'Data Pipeline',
        text: 'Effortlessly combine and transform data from various sources using our intuitive pipeline interface.',
      },
      {
        icon: 'ZR-query24',
        title: 'Query Table',
        text: 'Perform advanced transformations on your data in any database dialect, using SQL SELECT queries.',
      },
    ],
  },
  {
    title: 'Create New Report / Dashboard',
    items: [
      {
        icon: 'ZR-chart24',
        title: 'Chart View',
        text: 'Chart View allows you to create a graphical view using different types of charts.',
      },
      {
        icon: 'ZR-pivot24',
        title: 'Pivot View',
        text: 'Pivot View allows you to view data summarized in a grid both in horizontal and vertical columns.',
      },
      {
        icon: 'ZR-summary24',
        title: 'Summary View',
        text: 'Summary View allows you to view data with grouping and data summaries.',
      },
      {
        icon: 'ZR-tabular24',
        title: 'Tabular View',
        text: 'Tabular View provides you a way to list your values in a simple tabular format.',
      },
      {
        icon: 'ZR-dashboard24',
        title: 'Dashboard',
        text: 'Dashboard allows you to combine multiple reports in a single page for a quick overview.',
      },
    ],
  },
  {
    title: 'Create New Code / ML Model',
    items: [
      {
        icon: 'ZA-codestudioDefault',
        title: 'Code / ML Model',
        text: 'Develop your own custom function with code and machine learning models.',
      },
      {
        icon: 'ZA-AutoML_nav',
        title: 'AutoML',
        text: 'Build, train, validate, and deploy machine learning models.',
      },
    ],
  },
  {
    title: 'Create Views from Template',
    items: [
      {
        icon: 'ZR-import',
        title: 'Import from Template',
        text: 'Create views by importing pre-built templates of reports and dashboards.',
      },
    ],
  },
  {
    title: 'Auto Generate Reports',
    items: [
      {
        icon: 'ZA-Nav-SimilartoAnothertable24',
        title: 'Similar to Another Table',
        text: 'Will generate reports for the selected table, similar to what is available for another table in this workspace.',
      },
      {
        icon: 'ZA-Nav-AutoAnalysis24',
        title: 'With Auto Analysis',
        text: 'Will auto generate reports for the selected table, by analyzing & applying advanced rules on the data in the table.',
      },
    ],
  },
];

function createItem({ icon: id, title, text }) {
  return `
    <button class="create-item" type="button">
      <span class="create-item__icon">${icon(id, { size: 24, cls: 'za-icon--multicolor' })}</span>
      <span class="create-item__body">
        <span class="create-item__title">${title}</span>
        <span class="create-item__text">${text}</span>
      </span>
    </button>`;
}

function createGroup({ title, items }) {
  return `
    <section class="create-group">
      <h2 class="create-group__title">${title}</h2>
      ${items.map(createItem).join('')}
    </section>`;
}

export function render() {
  return `<div class="create-panel">${GROUPS.map(createGroup).join('')}</div>`;
}

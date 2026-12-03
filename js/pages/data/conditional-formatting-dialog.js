/* ============================================================
   conditional-formatting-dialog.js — Data > More > Conditional Formatting
   Layout chrome: css/pages/data.css (.dl-cf-dialog*)
   ============================================================ */

import { createDialog } from '../../components/dialog.js';
import { selectField, textField } from '../../components/input.js';
import { link } from '../../components/link.js';
import { createDropdownMenu } from '../../components/popup-menu.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const CONDITION_OPS = [
  'Contains',
  'Does Not Contain',
  'Is',
  'Is Not',
  'Starts With',
  'Ends With',
];

function formatActionHtml({ removable = false } = {}) {
  if (removable) {
    return link({ label: 'Remove', cls: 'dl-cf-dialog__remove' });
  }
  return link({ label: 'Reset', cls: 'dl-cf-dialog__reset' });
}

function formatOptionsHtml({ removable = false } = {}) {
  return `
    <div class="dl-cf-dialog__format">
      <button type="button" class="dl-cf-dialog__format-btn dl-cf-dialog__format-btn--text"
              aria-label="Text color">
        <span aria-hidden="true">A</span>
      </button>
      <button type="button" class="dl-cf-dialog__format-btn dl-cf-dialog__format-btn--fill"
              aria-label="Background color">
        <span class="dl-cf-dialog__format-swatch" aria-hidden="true"></span>
      </button>
      ${formatActionHtml({ removable })}
    </div>`;
}

function ruleHeadHtml() {
  return `
    <div class="dl-cf-dialog__rule-head">
      <span class="dl-cf-dialog__col-label">Condition:</span>
      <div class="dl-cf-dialog__value-head">
        <span class="dl-cf-dialog__col-label">Value:</span>
        <p class="dl-cf-dialog__hint">E.g., Jo matches John, Abraham Joey etc.</p>
      </div>
      <span class="dl-cf-dialog__col-label">Format Options:</span>
    </div>`;
}

function ruleFieldsHtml({ index = 0, condition = 'Contains', removable = false } = {}) {
  const suffix = index > 0 ? `-${index}` : '';
  return `
    <div class="dl-cf-dialog__rule-row" data-cf-rule>
      <div class="dl-cf-dialog__field">
        ${selectField({
          id: `dl-cf-condition${suffix}`,
          name: `cfCondition${suffix}`,
          label: 'Condition',
          value: condition,
          cls: 'dl-cf-dialog__select',
        })}
      </div>
      <div class="dl-cf-dialog__field dl-cf-dialog__field--value">
        ${textField({
          id: `dl-cf-value${suffix}`,
          name: `cfValue${suffix}`,
          label: 'Value',
          cls: 'dl-cf-dialog__value',
        })}
      </div>
      ${formatOptionsHtml({ removable })}
    </div>`;
}

function rulesSectionHtml() {
  return `
    <div class="dl-cf-dialog__rules" data-cf-rules>
      ${ruleHeadHtml()}
      <div class="dl-cf-dialog__rule-list" data-cf-rule-list>
        ${ruleFieldsHtml()}
      </div>
    </div>`;
}

function dialogBodyHtml(columnName = 'Vendor Name') {
  return `
    <div class="dl-cf-dialog">
      <p class="dl-cf-dialog__column">
        Column Name: <span class="dl-cf-dialog__column-name">${esc(columnName)}</span>
      </p>
      ${rulesSectionHtml()}
      ${link({ label: '+Add Another Rule', cls: 'dl-cf-dialog__add-rule' })}
    </div>`;
}

/**
 * @param {object} [opts]
 * @param {string} [opts.columnName]
 */
export function createConditionalFormattingDialog({ columnName = 'Vendor Name' } = {}) {
  let ruleCount = 1;

  const dlg = createDialog({
    title: 'Conditional Formatting',
    showDescription: false,
    width: '600px',
    height: 'auto',
    cls: 'za-dialog--hug dl-cf-dialog-shell',
    body: dialogBodyHtml(columnName),
    actions: [
      { label: 'Cancel', primary: false, onClick: ({ close }) => close() },
      { label: 'OK', primary: true, onClick: ({ close }) => close() },
    ],
    onOpenChange: (open) => {
      if (!open) return;
      const ruleList = dlg.dialogEl?.querySelector('[data-cf-rule-list]');
      if (!ruleList) return;
      ruleList.innerHTML = ruleFieldsHtml();
      ruleCount = 1;
      bindConditionMenus();
    },
  });

  const syncRuleActions = () => {
    const ruleList = dlg.dialogEl?.querySelector('[data-cf-rule-list]');
    if (!ruleList) return;
    const rows = ruleList.querySelectorAll('[data-cf-rule]');
    const removable = rows.length > 1;
    rows.forEach((row) => {
      const format = row.querySelector('.dl-cf-dialog__format');
      if (!format) return;
      format.querySelector('.dl-cf-dialog__reset, .dl-cf-dialog__remove')?.remove();
      format.insertAdjacentHTML('beforeend', formatActionHtml({ removable }));
    });
    ruleCount = rows.length;
  };

  const bindConditionMenus = () => {
    dlg.dialogEl?.querySelectorAll('.dl-cf-dialog__select').forEach((field) => {
      if (field.dataset.cfBound) return;
      field.dataset.cfBound = 'true';
      const input = field.querySelector('input');
      const menu = createDropdownMenu(
        CONDITION_OPS.map((label) => ({
          label,
          selected: label === (input?.value || 'Contains'),
          onClick: () => {
            if (input) input.value = label;
          },
        })),
        { inset: true, align: 'start', width: 180 },
      );
      field.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        menu.toggle(field);
      });
    });
  };

  dlg.dialogEl?.addEventListener('click', (e) => {
    const addBtn = e.target.closest('.dl-cf-dialog__add-rule');
    if (addBtn) {
      e.preventDefault();
      const ruleList = dlg.dialogEl?.querySelector('[data-cf-rule-list]');
      if (!ruleList) return;
      ruleCount += 1;
      const wrapper = document.createElement('div');
      wrapper.innerHTML = ruleFieldsHtml({ index: ruleCount - 1 });
      const row = wrapper.firstElementChild;
      if (row) ruleList.appendChild(row);
      bindConditionMenus();
      syncRuleActions();
      row?.querySelector('.dl-cf-dialog__value input')?.focus();
      return;
    }

    const removeBtn = e.target.closest('.dl-cf-dialog__remove');
    if (removeBtn) {
      e.preventDefault();
      const ruleList = dlg.dialogEl?.querySelector('[data-cf-rule-list]');
      const rule = removeBtn.closest('[data-cf-rule]');
      const rows = ruleList?.querySelectorAll('[data-cf-rule]');
      if (!ruleList || !rule || !rows || rows.length <= 1) return;
      rule.remove();
      syncRuleActions();
      return;
    }

    const resetBtn = e.target.closest('.dl-cf-dialog__reset');
    if (resetBtn) {
      e.preventDefault();
      const rule = resetBtn.closest('[data-cf-rule]');
      rule?.querySelectorAll('.dl-cf-dialog__format-btn').forEach((btn) => {
        btn.classList.remove('dl-cf-dialog__format-btn--active');
        btn.style.removeProperty('color');
        btn.style.removeProperty('background-color');
      });
      const swatch = rule?.querySelector('.dl-cf-dialog__format-swatch');
      if (swatch) swatch.style.removeProperty('background-color');
    }
  });

  bindConditionMenus();

  return {
    open: () => {
      requestAnimationFrame(() => dlg.open());
    },
    close: () => dlg.close(),
  };
}

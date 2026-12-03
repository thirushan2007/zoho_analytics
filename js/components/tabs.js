/* ============================================================
   tabs.js — ZA Tabs markup + selection wiring
   Figma: Tabs (2621:5369) · css/za-design-system/tabs.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/**
 * @param {object}   [opts]
 * @param {'primary'|'secondary'} [opts.tier]
 * @param {string[]} [opts.labels]
 * @param {(string|null|undefined)[]} [opts.helps]  Tooltip text per tab (help icon)
 * @param {number}   [opts.selected]
 * @param {boolean}  [opts.bottomLine]
 * @param {string}   [opts.name]
 * @param {string}   [opts.cls]
 */
export function tabs({
  tier = 'primary',
  labels = ['Heading 1', 'Heading 2', 'Heading 3'],
  helps = [],
  selected = 0,
  bottomLine = true,
  name = 'tabs',
  cls = '',
} = {}) {
  const tierMod = tier === 'secondary' ? 'za-tabs--secondary' : 'za-tabs--primary';
  const lineMod = bottomLine ? ' za-tabs--line' : '';
  const extra = cls ? ` ${cls}` : '';
  const safeName = esc(name);

  const items = labels.map((label, i) => {
    const isSelected = i === selected;
    const help = helps[i];
    const helpEl = help
      ? `<span class="za-tabs__help"
               data-tooltip="${esc(help)}"
               data-tooltip-side="bottom"
               aria-label="About ${esc(label)}">
           <img src="images/za-ds/table-help.svg" alt="" width="14" height="14" />
         </span>`
      : '';
    return `
      <button type="button"
        class="za-tabs__tab${isSelected ? ' is-selected' : ''}"
        role="tab"
        aria-selected="${isSelected ? 'true' : 'false'}"
        tabindex="${isSelected ? '0' : '-1'}"
        data-tabs-name="${safeName}"
        data-tabs-index="${i}">
        <span class="za-tabs__tab-main">
          <span class="za-tabs__label">${esc(label)}</span>
          ${helpEl}
        </span>
      </button>`;
  }).join('');

  return `
    <div class="za-tabs ${tierMod}${lineMod}${extra}" role="tablist" data-tabs-name="${safeName}">
      ${items}
    </div>`;
}

function selectTab(list, tab) {
  list.querySelectorAll('.za-tabs__tab').forEach((el) => {
    const on = el === tab;
    el.classList.toggle('is-selected', on);
    el.setAttribute('aria-selected', String(on));
    el.tabIndex = on ? 0 : -1;
  });
}

/** Wire click + arrow-key selection for every `.za-tabs[role="tablist"]` under `root`. */
export function initTabs(root = document) {
  root.querySelectorAll('.za-tabs[role="tablist"]').forEach((list) => {
    if (list.dataset.tabsReady === 'true') return;
    list.dataset.tabsReady = 'true';

    list.addEventListener('click', (event) => {
      const tab = event.target.closest('.za-tabs__tab');
      if (!tab || !list.contains(tab)) return;
      selectTab(list, tab);
    });

    list.addEventListener('keydown', (event) => {
      const tabs = [...list.querySelectorAll('.za-tabs__tab')];
      const current = event.target.closest('.za-tabs__tab');
      if (!current || !list.contains(current)) return;
      const i = tabs.indexOf(current);
      let next = -1;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (i + 1) % tabs.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (i - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      if (next < 0) return;
      event.preventDefault();
      selectTab(list, tabs[next]);
      tabs[next].focus();
    });
  });
}

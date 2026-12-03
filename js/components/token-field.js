/* ============================================================
   token-field.js — ZA Token / bubble field
   Live: contact-textarea + .bubble · css/za-design-system/token-field.css
   ============================================================ */

import { nextId } from './a11y.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const TOKEN_CLOSE = `
  <svg viewBox="0 0 8 8" fill="none" aria-hidden="true">
    <path d="M0.5 0.5L7.5 7.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.5 0.5L0.5 7.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

/**
 * @param {object} [opts]
 * @param {string} [opts.id]
 * @param {string} [opts.label]
 * @param {string} [opts.value]
 * @param {{ src?: string, initials?: string, tone?: string }} [opts.avatar]
 * @param {boolean} [opts.removable]
 * @param {string} [opts.cls]
 */
export function token({
  id = '',
  label = '',
  value = '',
  avatar = null,
  removable = true,
  cls = '',
} = {}) {
  const tokenId = id || value || label;
  const text = label || value;
  const extra = cls ? ` ${cls}` : '';
  let avatarHtml = '';
  if (avatar?.src) {
    avatarHtml = `
      <span class="za-token__avatar" aria-hidden="true">
        <img src="${esc(avatar.src)}" alt="" width="24" height="24" />
      </span>`;
  } else if (avatar?.initials || text) {
    const initials = avatar?.initials
      || String(text).split(/\s+/).map((p) => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
      || '?';
    const tone = avatar?.tone ? ` za-token__avatar--${esc(avatar.tone)}` : '';
    avatarHtml = `
      <span class="za-token__avatar${tone}" aria-hidden="true">${esc(initials)}</span>`;
  }

  const removeBtn = removable
    ? `<button type="button" class="za-token__remove" data-token-remove
               aria-label="Remove ${esc(text)}">${TOKEN_CLOSE}</button>`
    : '';

  return `
    <span class="za-token${extra}" data-token-id="${esc(tokenId)}"
          data-token-value="${esc(value || label)}" data-token-label="${esc(text)}"
          role="listitem">
      ${avatarHtml}
      <span class="za-token__label">${esc(text)}</span>
      ${removeBtn}
    </span>`;
}

/**
 * @param {object} [opts]
 * @param {string} [opts.id]
 * @param {string} [opts.name]
 * @param {string} [opts.label]
 * @param {string} [opts.placeholder]
 * @param {Array}  [opts.tokens]
 * @param {boolean} [opts.large]
 * @param {boolean} [opts.disabled]
 * @param {boolean} [opts.error]
 * @param {string} [opts.cls]
 */
export function tokenField({
  id = '',
  name = '',
  label = 'Email Address',
  placeholder = '',
  tokens = [],
  large = false,
  disabled = false,
  error = false,
  cls = '',
} = {}) {
  const fieldId = id || nextId('za-token-field');
  const inputId = `${fieldId}-input`;
  const stateCls = `${large ? ' za-token-field--large' : ''}${error ? ' za-token-field--error' : ''}${disabled ? ' za-token-field--disabled' : ''}`;
  const extra = cls ? ` ${cls}` : '';
  const nameAttr = name ? ` name="${esc(name)}"` : '';
  const disabledAttr = disabled ? ' disabled' : '';
  const listHtml = tokens.map((t) => token(t)).join('');

  return `
    <div class="za-token-field${stateCls}${extra}" id="${esc(fieldId)}" role="group"
         aria-label="${esc(label)}" data-token-field>
      <div class="za-token-field__control" data-token-control>
        <div class="za-token-field__list" data-token-list role="list">
          ${listHtml}
        </div>
        <input type="text" class="za-token-field__input ZATextInput" id="${esc(inputId)}"
               ${nameAttr} aria-label="${esc(label)}" placeholder="${esc(placeholder)}"
               autocomplete="off"${disabledAttr} data-token-input />
      </div>
    </div>`;
}

function readTokenEl(el) {
  return {
    id: el.dataset.tokenId || '',
    value: el.dataset.tokenValue || '',
    label: el.dataset.tokenLabel || el.querySelector('.za-token__label')?.textContent?.trim() || '',
  };
}

/**
 * Bind add / remove / keyboard on a token field root.
 * @param {HTMLElement} el
 * @param {object} [opts]
 * @param {(tokens: Array<{id:string,value:string,label:string}>) => void} [opts.onChange]
 * @param {(token: {id:string,value:string,label:string}) => boolean|void} [opts.onBeforeAdd]
 * @returns {{ add: Function, remove: Function, clear: Function, getTokens: Function, focus: Function }}
 */
export function initTokenField(el, { onChange, onBeforeAdd } = {}) {
  if (!el) return null;
  if (el.dataset.tokenBound === '1') return el._zaTokenApi || null;
  el.dataset.tokenBound = '1';

  const list = () => el.querySelector('[data-token-list]');
  const input = () => el.querySelector('[data-token-input]');

  const getTokens = () =>
    [...el.querySelectorAll('.za-token')].map(readTokenEl);

  const emit = () => onChange?.(getTokens());

  const remove = (tokenId) => {
    const node = el.querySelector(`.za-token[data-token-id="${CSS.escape(String(tokenId))}"]`);
    if (!node) return false;
    node.remove();
    emit();
    return true;
  };

  const add = (item) => {
    if (!item) return false;
    const value = String(item.value || item.label || '').trim();
    if (!value) return false;
    const id = String(item.id || value);
    const existing = getTokens();
    if (existing.some((t) => t.value.toLowerCase() === value.toLowerCase()
      || t.id.toLowerCase() === id.toLowerCase())) {
      return false;
    }
    const next = {
      id,
      value,
      label: item.label || value,
      avatar: item.avatar || null,
      removable: item.removable !== false,
    };
    if (onBeforeAdd?.(next) === false) return false;
    const listEl = list();
    if (!listEl) return false;
    listEl.insertAdjacentHTML('beforeend', token(next));
    emit();
    return true;
  };

  const clear = () => {
    list()?.querySelectorAll('.za-token').forEach((node) => node.remove());
    const inp = input();
    if (inp) inp.value = '';
    emit();
  };

  const commitInput = () => {
    const inp = input();
    if (!inp) return;
    const raw = inp.value.trim();
    if (!raw) return;
    const parts = raw.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
    let added = false;
    parts.forEach((part) => {
      if (add({ id: part, value: part, label: part })) added = true;
    });
    if (added || parts.length) inp.value = '';
  };

  el.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('[data-token-remove]');
    if (removeBtn) {
      e.preventDefault();
      const chip = removeBtn.closest('.za-token');
      if (chip) remove(chip.dataset.tokenId);
      return;
    }
    if (e.target.closest('.za-token')) return;
    input()?.focus();
  });

  input()?.addEventListener('keydown', (e) => {
    const inp = input();
    if (e.key === 'Enter' || e.key === ',' || e.key === ';') {
      e.preventDefault();
      commitInput();
      return;
    }
    if (e.key === 'Backspace' && inp && !inp.value) {
      const chips = el.querySelectorAll('.za-token');
      const last = chips[chips.length - 1];
      if (last) {
        e.preventDefault();
        remove(last.dataset.tokenId);
      }
    }
  });

  input()?.addEventListener('blur', () => {
    commitInput();
  });

  const api = {
    add,
    remove,
    clear,
    getTokens,
    focus: () => input()?.focus(),
    commitInput,
  };
  el._zaTokenApi = api;
  return api;
}

/* ============================================================
   profile-menu.js — Topbar Profile / Account panel
   ------------------------------------------------------------
   Usage:
     import { createProfileMenu } from './components/profile-menu.js';
     const menu = createProfileMenu();
     menu.toggle(avatarBtn);
   ============================================================ */

import { icon } from '../icons.js';
import { bindFocusTrap, focusFirst, restoreFocus } from './a11y.js';
import {
  getAppearance,
  getTheme,
  setAppearance,
  setHeaderColor,
} from '../theme.js';

const GIFT_ICON = `
  <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <rect x="5" y="12" width="18" height="12" rx="2" fill="#E8B84A"/>
    <rect x="5" y="9" width="18" height="4" rx="1" fill="#F0C85C"/>
    <rect x="12.5" y="9" width="3" height="15" fill="#C9922A"/>
    <path d="M14 9c-2.2-3.5-6-3.2-6-1.2S11.2 9 14 9c2.2-3.5 6-3.2 6-1.2S16.8 9 14 9z"
          fill="#E8B84A" stroke="#C9922A" stroke-width="0.8"/>
    <circle cx="21" cy="7" r="1.2" fill="#F5D76E"/>
    <circle cx="7" cy="8" r="0.9" fill="#F5D76E"/>
  </svg>`;

const HEADER_SWATCHES = [
  { id: 'black',  value: '#181C21', label: 'Black' },
  { id: 'grey',   value: '#C6CED9', label: 'Grey', light: true },
  { id: 'blue',   value: '#085CF3', label: 'Blue' },
  { id: 'navy',   value: 'linear-gradient(135deg, #0B1F4A, #1E3A8A)', solid: '#0B1F4A', label: 'Navy' },
  { id: 'magenta', value: 'linear-gradient(135deg, #7B2CBF, #E040FB)', solid: '#9C27B0', label: 'Magenta' },
  { id: 'crimson', value: 'linear-gradient(135deg, #B71C1C, #FF5722)', solid: '#D32F2F', label: 'Crimson' },
  { id: 'rose',   value: 'linear-gradient(135deg, #AD1457, #F06292)', solid: '#C2185B', label: 'Rose' },
  { id: 'violet', value: 'linear-gradient(135deg, #4527A0, #7E57C2)', solid: '#512DA8', label: 'Violet' },
  { id: 'teal',   value: 'linear-gradient(135deg, #00695C, #26A69A)', solid: '#00897B', label: 'Teal' },
];

const APPEARANCES = [
  { id: 'dark',  label: 'Dark',  iconId: 'ZA-Dark' },
  { id: 'light', label: 'Light', iconId: 'ZA-Light' },
  { id: 'night', label: 'Night', iconId: 'ZA-Night' },
  { id: 'auto',  label: 'Auto',  iconId: 'ZA-System' },
];

function escapeAttr(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function appearanceButtons(selected = 'dark') {
  return APPEARANCES.map((item) => `
    <button type="button"
            class="za-profile-menu__appearance${item.id === selected ? ' is-selected' : ''}"
            data-appearance="${item.id}"
            aria-pressed="${item.id === selected}">
      ${icon(item.iconId, { width: 58, height: 40, cls: 'za-profile-menu__appearance-thumb' })}
      <span>${escapeAttr(item.label)}</span>
    </button>`).join('');
}

function swatchButtons(selected = 'blue') {
  return HEADER_SWATCHES.map((sw) => {
    const light = sw.light ? ' za-profile-menu__swatch--light' : '';
    const sel = sw.id === selected ? ' is-selected' : '';
    return `
      <button type="button"
              class="za-profile-menu__swatch${light}${sel}"
              data-header-color="${escapeAttr(sw.id)}"
              data-header-value="${escapeAttr(sw.solid || sw.value)}"
              aria-label="${escapeAttr(sw.label)}"
              aria-pressed="${sw.id === selected}"
              style="--za-profile-swatch: ${escapeAttr(sw.value)}">
        ${icon('ZR-tick', { size: 12 })}
      </button>`;
  }).join('');
}

/**
 * Static markup for showcase or custom mounting.
 */
export function profileMenuMarkup({
  name = 'Jude Martin Antony Doss',
  email = 'judemartin@zohocorp.com',
  userId = '60040406428',
  avatarSrc = 'images/za-ds/profile-avatar.png',
  appearance = 'dark',
  headerColor = 'blue',
  fontFamily = 'lato',
  static: isStatic = false,
} = {}) {
  return `
    <div class="za-profile-menu${isStatic ? ' za-profile-menu--static' : ''}"
         role="dialog" aria-modal="false" aria-label="Profile menu">
      <header class="za-profile-menu__header">
        <button type="button" class="za-profile-menu__close" aria-label="Close"
                data-profile-close>
          ${icon('ZR-close', { size: 10 })}
        </button>
        <div class="za-profile-menu__user">
          <img class="za-profile-menu__avatar" src="${escapeAttr(avatarSrc)}"
               alt="" width="56" height="56" draggable="false" />
          <div class="za-profile-menu__identity">
            <p class="za-profile-menu__name" title="${escapeAttr(name)}">${escapeAttr(name)}</p>
            <div class="za-profile-menu__email-row">
              <p class="za-profile-menu__email" title="${escapeAttr(email)}">${escapeAttr(email)}</p>
              <button type="button" class="za-profile-menu__copy" aria-label="Copy email"
                      data-profile-copy-email data-email="${escapeAttr(email)}">
                ${icon('ZA-Copy', { size: 12 })}
              </button>
            </div>
            <p class="za-profile-menu__userid">User ID: ${escapeAttr(userId)}</p>
          </div>
        </div>
        <div class="za-profile-menu__account-actions">
          <a class="za-link" href="#" data-profile-account>My Account</a>
          <span class="za-profile-menu__sep" aria-hidden="true">|</span>
          <button type="button" class="za-profile-menu__signout" data-profile-signout>Sign Out</button>
        </div>
      </header>

      <div class="za-profile-menu__refer">
        <span class="za-profile-menu__refer-icon" aria-hidden="true">${GIFT_ICON}</span>
        <p class="za-profile-menu__refer-text">
          Refer and Earn <strong>15%</strong> of your subscription fee!
          <a class="za-link" href="#" data-profile-refer>Know More</a>
        </p>
      </div>

      <div class="za-profile-menu__body">
        <div class="za-profile-menu__section">
          <button type="button" class="za-profile-menu__a11y" data-profile-a11y>
            <span class="za-profile-menu__a11y-badge">${icon('ZA-A11y-Profile', { size: 16 })}</span>
            Accessibility
          </button>
        </div>

        <hr class="za-profile-menu__divider" />

        <div class="za-profile-menu__section">
          <h3 class="za-profile-menu__section-title">Appearance</h3>
          <div class="za-profile-menu__appearances" role="group" aria-label="Appearance">
            ${appearanceButtons(appearance)}
          </div>
        </div>

        <div class="za-profile-menu__header-color" data-profile-header-color>
          <hr class="za-profile-menu__divider" />
          <div class="za-profile-menu__section">
            <h3 class="za-profile-menu__section-title">Header Color</h3>
            <div class="za-profile-menu__swatches" role="group" aria-label="Header Color">
              ${swatchButtons(headerColor)}
            </div>
          </div>
        </div>

        <hr class="za-profile-menu__divider" />

        <div class="za-profile-menu__section">
          <h3 class="za-profile-menu__section-title">Font Family</h3>
          <div class="za-profile-menu__fonts" role="group" aria-label="Font Family">
            <button type="button"
                    class="za-profile-menu__font za-profile-menu__font--lato${fontFamily === 'lato' ? ' is-selected' : ''}"
                    data-font="lato" aria-pressed="${fontFamily === 'lato'}">
              <span class="za-profile-menu__font-sample">Ag</span>
              <span class="za-profile-menu__font-label">Lato</span>
            </button>
            <button type="button"
                    class="za-profile-menu__font za-profile-menu__font--puvi${fontFamily === 'puvi' ? ' is-selected' : ''}"
                    data-font="puvi" aria-pressed="${fontFamily === 'puvi'}">
              <span class="za-profile-menu__font-sample">Ag</span>
              <span class="za-profile-menu__font-label">Puvi</span>
            </button>
          </div>
        </div>

        <hr class="za-profile-menu__divider" />

        <div class="za-profile-menu__section">
          <h3 class="za-profile-menu__section-title">Get on your device</h3>
          <div class="za-profile-menu__devices">
            <div class="za-profile-menu__device">
              <p class="za-profile-menu__device-label">Zoho Analytics</p>
              <div class="za-profile-menu__device-stores">
                <a class="za-profile-menu__store" href="#" aria-label="Zoho Analytics on Google Play">
                  ${icon('ZA-googlePlay', { width: 19, height: 20 })}
                </a>
                <a class="za-profile-menu__store" href="#" aria-label="Zoho Analytics on the App Store">
                  ${icon('ZA-apple', { width: 16, height: 20 })}
                </a>
              </div>
            </div>
            <div class="za-profile-menu__device">
              <p class="za-profile-menu__device-label">Zoho Analytics - Dashboards</p>
              <div class="za-profile-menu__device-stores">
                <a class="za-profile-menu__store" href="#" aria-label="Dashboards on Google Play">
                  ${icon('ZA-googlePlay', { width: 19, height: 20 })}
                </a>
                <a class="za-profile-menu__store" href="#" aria-label="Dashboards on the App Store">
                  ${icon('ZA-apple', { width: 16, height: 20 })}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button type="button" class="za-profile-menu__chat" aria-label="Chat support"
              data-profile-chat>
        ${icon('ZR-chat', { size: 20 })}
      </button>
    </div>`;
}

/**
 * Create and mount an interactive profile menu.
 * @returns {{ open, close, toggle, el }}
 */
export function createProfileMenu(opts = {}) {
  const host = document.createElement('div');
  host.innerHTML = profileMenuMarkup({
    ...opts,
    appearance: opts.appearance ?? getAppearance(),
  });
  const el = host.firstElementChild;
  el.inert = true;
  document.body.appendChild(el);

  let anchor = null;

  bindFocusTrap(el, () => el.classList.contains('is-open'));

  function position(anchorEl) {
    const pad = 8;
    const r = anchorEl.getBoundingClientRect();
    const mw = el.offsetWidth || 400;
    let left = r.right - mw;
    let top = r.bottom + pad;
    if (left < pad) left = pad;
    if (left + mw > window.innerWidth - pad) {
      left = Math.max(pad, window.innerWidth - mw - pad);
    }
    /* Fill remaining browser height below the anchor */
    const available = Math.max(240, window.innerHeight - top - pad);
    el.style.height = `${Math.round(available)}px`;
    el.style.maxHeight = `${Math.round(available)}px`;
    el.style.left = `${Math.round(left)}px`;
    el.style.top = `${Math.round(top)}px`;
  }

  function open(anchorEl) {
    anchor = anchorEl;
    anchor?.setAttribute('aria-expanded', 'true');
    el.setAttribute('aria-modal', 'true');
    el.inert = false;
    el.classList.add('is-open');
    requestAnimationFrame(() => {
      position(anchorEl);
      focusFirst(el);
    });
  }

  function close({ restore = true } = {}) {
    el.classList.remove('is-open');
    el.setAttribute('aria-modal', 'false');
    el.inert = true;
    anchor?.setAttribute('aria-expanded', 'false');
    if (restore) restoreFocus(anchor);
    anchor = null;
  }

  function toggle(anchorEl) {
    el.classList.contains('is-open') ? close({ restore: false }) : open(anchorEl);
  }

  el.querySelector('[data-profile-close]')?.addEventListener('click', close);

  el.querySelector('[data-profile-copy-email]')?.addEventListener('click', async (e) => {
    const email = e.currentTarget.dataset.email;
    try {
      await navigator.clipboard?.writeText(email);
    } catch {
      /* ignore clipboard failures in prototype */
    }
  });

  const headerColorBlock = el.querySelector('[data-profile-header-color]');

  function syncHeaderColorVisibility(theme = getTheme()) {
    if (!headerColorBlock) return;
    headerColorBlock.hidden = theme === 'night';
  }

  syncHeaderColorVisibility();

  el.querySelectorAll('[data-appearance]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const appearance = btn.dataset.appearance;
      setAppearance(appearance);
      el.querySelectorAll('[data-appearance]').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-selected', on);
        b.setAttribute('aria-pressed', String(on));
      });
      syncHeaderColorVisibility(getTheme());
    });
  });

  document.addEventListener('za:appearancechange', (e) => {
    syncHeaderColorVisibility(e.detail?.theme || getTheme());
  });

  el.querySelectorAll('[data-header-color]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (getTheme() === 'night') return;
      el.querySelectorAll('[data-header-color]').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-selected', on);
        b.setAttribute('aria-pressed', String(on));
      });
      const value = btn.dataset.headerValue;
      if (value) setHeaderColor(value);
    });
  });

  el.querySelectorAll('[data-font]').forEach((btn) => {
    btn.addEventListener('click', () => {
      el.querySelectorAll('[data-font]').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-selected', on);
        b.setAttribute('aria-pressed', String(on));
      });
      const font = btn.dataset.font === 'lato'
        ? 'Lato, "Zoho puvi", -apple-system, BlinkMacSystemFont, sans-serif'
        : '"Zoho puvi", -apple-system, BlinkMacSystemFont, sans-serif';
      document.documentElement.style.setProperty('--za-font-sans', font);
    });
  });

  document.addEventListener('click', (e) => {
    if (
      el.classList.contains('is-open') &&
      !el.contains(e.target) &&
      !anchor?.contains(e.target)
    ) {
      close({ restore: false });
    }
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && el.classList.contains('is-open')) close();
  });

  window.addEventListener('resize', () => {
    if (el.classList.contains('is-open') && anchor) position(anchor);
  });

  return { open, close, toggle, el };
}

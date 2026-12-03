/* ============================================================
   notification.js — Toast Notification (Figma 981:1372)
   Usage:
     import { showNotification } from './components/notification.js';
     showNotification({ variant: 'success', text: '…' });
   ============================================================ */

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const NOTIF_CLOSE = `
  <svg viewBox="0 0 8 8" fill="none" aria-hidden="true">
    <path d="M0 0L8 8M8 0L0 8" stroke="currentColor" stroke-linecap="round"/>
  </svg>`;

const NOTIF_ICONS = {
  success: `
    <svg class="za-notification__icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M0 12C0 5.37258 5.37258 0 12 0C18.6274 0 24 5.37258 24 12C24 18.6274 18.6274 24 12 24C5.37258 24 0 18.6274 0 12Z" fill="var(--za-notification-success-icon)"/>
      <path d="M7 12.8767L10.3212 16.5L17 7.5" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  error: `
    <svg class="za-notification__icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M19.4164 23H4.58364C2.97265 23 1.51066 22.1964 0.672813 20.8504C-0.165036 19.5044 -0.223757 17.865 0.515709 16.4649L7.93207 2.42311C8.73345 0.905837 10.2542 0 12 0C13.7458 0 15.2665 0.905837 16.0679 2.42311L23.4843 16.4649C24.2238 17.865 24.165 19.5044 23.3272 20.8504C22.4893 22.1964 21.0273 23 19.4164 23Z" fill="var(--za-notification-error-icon)"/>
      <path d="M12 6.80359V12.5316" stroke="white" stroke-width="2" stroke-linecap="round"/>
      <path d="M11.5 16.0316C12.0523 16.0316 12.5 16.4793 12.5 17.0316C12.5 17.5839 12.0523 18.0316 11.5 18.0316C10.9477 18.0316 10.5 17.5839 10.5 17.0316C10.5 16.4793 10.9477 16.0316 11.5 16.0316Z" fill="white" stroke="white"/>
    </svg>`,
  warning: `
    <svg class="za-notification__icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M0 12C0 5.37258 5.37258 0 12 0C18.6274 0 24 5.37258 24 12C24 18.6274 18.6274 24 12 24C5.37258 24 0 18.6274 0 12Z" fill="var(--za-notification-warning-icon)"/>
      <path d="M12.5439 10.0849L11.6191 17.7958H10.5635L11.4873 10.0849H12.5439ZM12.3291 6.204C12.4277 6.20417 12.5253 6.22504 12.6152 6.26552C12.72 6.31217 12.8125 6.37412 12.8916 6.45107C12.95 6.50879 12.9992 6.57491 13.0391 6.64638C13.1206 6.82132 13.1428 6.93084 13.1416 7.04091C13.1377 7.16474 13.118 7.25507 13.0781 7.33779C13.0283 7.44112 12.9629 7.53211 12.8828 7.60927C12.8003 7.68789 12.7048 7.75164 12.6006 7.79775C12.5074 7.83939 12.4095 7.86016 12.3105 7.86025C12.2201 7.86013 12.1307 7.841 12.0488 7.80263C11.8612 7.68993 11.8194 7.65521 11.7812 7.61709C11.7057 7.54096 11.6448 7.45156 11.6016 7.35341C11.5495 7.2052 11.5376 7.12775 11.5381 7.0497C11.5377 6.93674 11.5606 6.831 11.6045 6.7333C11.6515 6.62518 11.7157 6.53 11.7949 6.44814C11.8693 6.37176 11.9576 6.30947 12.0547 6.26552C12.1433 6.22439 12.2358 6.20425 12.3291 6.204Z" fill="white"/>
    </svg>`,
  default: `
    <svg class="za-notification__icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M0 12C0 5.37258 5.37258 0 12 0C18.6274 0 24 5.37258 24 12C24 18.6274 18.6274 24 12 24C5.37258 24 0 18.6274 0 12Z" fill="var(--za-notification-default-icon)"/>
      <path d="M12 6V12" stroke="white" stroke-width="2" stroke-linecap="round"/>
      <path d="M12 18C12.2771 18 12.5017 17.7761 12.5017 17.5C12.5017 17.2239 12.2771 17 12 17C11.7229 17 11.4983 17.2239 11.4983 17.5C11.4983 17.7761 11.7229 18 12 18Z" stroke="white" stroke-width="2"/>
    </svg>`,
};

/**
 * @param {object} opts
 * @param {'success'|'error'|'warning'|'default'} [opts.variant]
 * @param {string} [opts.text]
 */
export function notificationMarkup({
  variant = 'success',
  text = 'Notification message',
} = {}) {
  const mod = variant === 'default' ? 'za-notification--default'
    : variant === 'error' ? 'za-notification--error'
    : variant === 'warning' ? 'za-notification--warning'
    : 'za-notification--success';
  const role = variant === 'error' || variant === 'warning' ? 'alert' : 'status';

  return `
    <div class="za-notification ${mod}" role="${role}" aria-atomic="true">
      <div class="za-notification__body">
        ${NOTIF_ICONS[variant] || NOTIF_ICONS.success}
        <p class="za-notification__text">${esc(text)}</p>
      </div>
      <div class="za-notification__dismiss">
        <span class="za-notification__rule" aria-hidden="true"></span>
        <button type="button" class="za-notification__close" aria-label="Dismiss">${NOTIF_CLOSE}</button>
      </div>
    </div>`;
}

function ensureHost() {
  let host = document.querySelector('.za-notification-host');
  if (host) return host;
  host = document.createElement('div');
  host.className = 'za-notification-host';
  document.body.appendChild(host);
  return host;
}

/**
 * Show a floating toast at the top of the viewport.
 * @param {object} opts
 * @param {'success'|'error'|'warning'|'default'} [opts.variant]
 * @param {string} [opts.text]
 * @param {number} [opts.duration]  ms before auto-dismiss (0 = stay)
 * @returns {{ dismiss: () => void, el: HTMLElement }}
 */
export function showNotification({
  variant = 'success',
  text = '',
  duration = 6000,
} = {}) {
  const host = ensureHost();
  const wrap = document.createElement('div');
  wrap.className = 'za-notification-host__item';
  wrap.innerHTML = notificationMarkup({ variant, text });
  const el = wrap.querySelector('.za-notification');
  el?.classList.add('is-floating');
  host.appendChild(wrap);

  requestAnimationFrame(() => {
    wrap.classList.add('is-visible');
  });

  let timer = 0;
  const dismiss = () => {
    clearTimeout(timer);
    wrap.classList.remove('is-visible');
    window.setTimeout(() => wrap.remove(), 180);
  };

  el?.querySelector('.za-notification__close')?.addEventListener('click', dismiss);

  if (duration > 0) {
    timer = window.setTimeout(dismiss, duration);
  }

  return { dismiss, el };
}

/* ============================================================
   share-view-pane.js — Share view(s) right pane
   Shell: za-right-pane · Body: email / permissions / invite
   Inline: Contacts List · Subview: Apply Permissions & Filters
   ============================================================ */

import { icon } from '../../icons.js';
import { link } from '../../components/link.js';
import { checkbox } from '../../components/checkbox.js';
import { textField } from '../../components/input.js';
import { tabs, initTabs } from '../../components/tabs.js';
import { setRightPaneOpen } from '../../components/right-pane.js';
import { contactsListMarkup, initContactsList } from './contacts-list.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const PANE_CLOSE = `
  <svg viewBox="0 0 8 8" fill="none" aria-hidden="true">
    <path d="M0.5 0.5L7.5 7.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.5 0.5L0.5 7.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

const PANE_BACK = `
  <svg viewBox="0 0 6 11" fill="none" aria-hidden="true">
    <path d="M5.08579 0.5L0.792894 4.79289C0.402369 5.18342 0.402369 5.81658 0.792893 6.20711L5.08579 10.5" stroke="currentColor" stroke-linecap="round"/>
  </svg>`;

const DEFAULT_PERMS = 'Read Only, Zia Insights, Allow Commenting';

const DEFAULT_INVITE_CTX = {
  viewTitle: 'Timesheets Dashboard',
  workspaceName: 'Zoho Projects_BI_Analytics',
  senderName: 'Jude Martin Antony Doss',
  viewUrl: 'https://analytics.zoho.in/open-view/465596000005531235',
  workspaceUrl: 'https://analytics.zoho.in/workspace/465596000005531047',
};

function inviteDefaults(ctx = {}) {
  const {
    viewTitle = DEFAULT_INVITE_CTX.viewTitle,
    workspaceName = DEFAULT_INVITE_CTX.workspaceName,
    senderName = DEFAULT_INVITE_CTX.senderName,
    viewUrl = DEFAULT_INVITE_CTX.viewUrl,
    workspaceUrl = DEFAULT_INVITE_CTX.workspaceUrl,
  } = ctx;
  return {
    subject: `Invitation to access ${viewTitle} View`,
    message: [
      `Check out my "${viewTitle}" view in the link below:`,
      viewUrl,
      '',
      `This view is listed under "${workspaceName}" Workspace.`,
      workspaceUrl,
      '',
      'Thank you and Have a Nice Day,',
      senderName,
    ].join('\n'),
  };
}

function inviteMessageMarkup(id, inviteCtx = {}, open = false) {
  const { subject, message } = inviteDefaults(inviteCtx);
  const subjectId = `${id}-invite-subject`;
  const messageId = `${id}-invite-message`;

  return `
    <div class="explorer-share-view-pane__msg" data-share-msg${open ? '' : ' hidden'}>
      <div class="explorer-share-view-pane__msg-field">
        <div class="explorer-share-view-pane__label-row">
          <label class="za-input-label" for="${esc(subjectId)}">Subject</label>
          ${checkbox({
            label: 'Send a copy to me',
            name: 'sendCopy',
            cls: 'explorer-share-view-pane__send-copy',
          })}
        </div>
        ${textField({
          id: subjectId,
          name: 'inviteSubject',
          label: 'Subject',
          value: subject,
          cls: 'explorer-share-view-pane__msg-subject',
        })}
      </div>

      <div class="explorer-share-view-pane__msg-field">
        <label class="za-input-label" for="${esc(messageId)}">Message</label>
        <div class="za-input-field za-input-field--large explorer-share-view-pane__msg-body">
          <div class="za-input-field__control">
            <textarea class="ZATextInput" id="${esc(messageId)}" name="inviteMessage"
                      aria-label="Message" rows="8">${esc(message)}</textarea>
          </div>
        </div>
      </div>
    </div>`;
}

/** @type {{ value: string, label: string, summary: string, checked?: boolean, disabled?: boolean }[]} */
const READ_OPTIONS = [
  { value: 'readAccess', label: 'Read Access', summary: 'Read Only', checked: true, disabled: true },
  { value: 'exportData', label: 'Export Data', summary: 'Export Data' },
  { value: 'viewUnderlying', label: 'View Underlying Data', summary: 'View Underlying Data' },
  { value: 'drillDown', label: 'Drill Down', summary: 'Drill Down', disabled: true },
  { value: 'drillThrough', label: 'Drill Through', summary: 'Drill Through' },
  { value: 'drillActions', label: 'Drill Actions', summary: 'Drill Actions' },
  { value: 'ziaInsights', label: 'Zia Insights', summary: 'Zia Insights', checked: true },
];

/** @type {{ value: string, label: string, summary: string, checked?: boolean, disabled?: boolean }[]} */
const SHARE_OPTIONS = [
  { value: 'shareView', label: 'Share View / Child Reports', summary: 'Share View / Child Reports' },
  { value: 'allowCommenting', label: 'Allow Commenting', summary: 'Allow Commenting', checked: true },
  { value: 'accessPresets', label: 'Access Admin/Owner Presets', summary: 'Access Admin/Owner Presets' },
  { value: 'allowPresetCreation', label: 'Allow Preset creation', summary: 'Allow Preset creation' },
];

const PERM_SUMMARY_BY_VALUE = Object.fromEntries(
  [...READ_OPTIONS, ...SHARE_OPTIONS].map((o) => [o.value, o.summary]),
);

function permCheckbox(opt, group) {
  return checkbox({
    checked: Boolean(opt.checked),
    disabled: Boolean(opt.disabled),
    label: opt.label,
    name: 'sharePerm',
    value: opt.value,
    cls: 'explorer-share-view-pane__perm-item',
    id: `share-perm-${group}-${opt.value}`,
  });
}

function permGroup({ title, group, options }) {
  return `
    <section class="explorer-share-view-pane__perm-group" data-perm-group="${esc(group)}">
      ${checkbox({
        label: title,
        name: `sharePermGroup-${group}`,
        cls: 'explorer-share-view-pane__perm-group-title',
        value: group,
      })}
      <div class="explorer-share-view-pane__perm-grid">
        ${options.map((opt) => permCheckbox(opt, group)).join('')}
      </div>
    </section>`;
}

function permissionsViewMarkup(id) {
  const titleId = `${id}-perms-title`;
  const tabsName = `${id}-perms-tabs`;

  return `
    <div class="explorer-share-view-pane__view" data-share-view-panel="permissions" hidden>
      <header class="za-right-pane__header">
        <div class="za-right-pane__heading">
          <div class="za-right-pane__title-row">
            <button type="button" class="za-right-pane__back" data-share-perms-back aria-label="Back">
              ${PANE_BACK}
            </button>
            <h2 class="za-right-pane__title" id="${esc(titleId)}">Apply Permissions &amp; Filters</h2>
          </div>
        </div>
        <div class="explorer-share-view-pane__header-tools">
          <button type="button" class="za-right-pane__close" data-share-close aria-label="Close">
            ${PANE_CLOSE}
          </button>
        </div>
      </header>

      <div class="za-right-pane__body explorer-share-view-pane__perms-body">
        ${tabs({
          tier: 'primary',
          labels: ['Permissions', 'Filter Criteria'],
          selected: 0,
          bottomLine: true,
          name: tabsName,
          cls: 'explorer-share-view-pane__perms-tabs',
        })}

        <div class="explorer-share-view-pane__perms-panels">
          <div class="explorer-share-view-pane__perms-panel" data-perms-panel="0">
            <p class="explorer-share-view-pane__perms-intro">Select the permissions to be granted for this view</p>
            ${permGroup({ title: 'Read Options', group: 'read', options: READ_OPTIONS })}
            ${permGroup({ title: 'Sharing and Collaboration Options', group: 'share', options: SHARE_OPTIONS })}
          </div>
          <div class="explorer-share-view-pane__perms-panel" data-perms-panel="1" hidden>
            <p class="explorer-share-view-pane__perms-intro">Define filter criteria applied when this view is shared.</p>
          </div>
        </div>
      </div>
    </div>`;
}

/**
 * @param {object} [opts]
 * @param {string} [opts.id]
 * @param {boolean} [opts.visible]
 * @param {boolean} [opts.contactsOpen]
 * @param {string} [opts.permissionsSummary]
 * @param {object} [opts.inviteCtx]
 * @param {boolean} [opts.messageOpen]
 */
export function shareViewPaneMarkup({
  id = 'zaShareViewPane',
  visible = false,
  contactsOpen = false,
  permissionsSummary = DEFAULT_PERMS,
  inviteCtx = {},
  messageOpen = false,
} = {}) {
  const titleId = `${id}-title`;
  const recipientsId = `${id}-recipients`;
  const contactsId = `${id}-contacts`;

  return `
    <aside class="za-right-pane za-right-pane--m explorer-share-view-pane${contactsOpen ? ' is-contacts-open' : ''}"
           id="${esc(id)}"
           role="complementary" aria-labelledby="${esc(titleId)}"
           data-share-view="share"${visible ? '' : ' hidden'}>
      <div class="explorer-share-view-pane__main">
        <div class="explorer-share-view-pane__view" data-share-view-panel="share">
          <header class="za-right-pane__header">
            <div class="za-right-pane__heading">
              <div class="za-right-pane__title-row">
                <h2 class="za-right-pane__title" id="${esc(titleId)}">Share the view(s) to new Users / Groups</h2>
              </div>
            </div>
            <div class="explorer-share-view-pane__header-tools">
              <button type="button" class="explorer-share-view-pane__help"
                      data-share-help
                      data-tooltip="Learn how to share views with users and groups."
                      aria-label="Help">
                ${icon('ZR-questionmark', { size: 16 })}
              </button>
              <button type="button" class="za-right-pane__close" data-share-close aria-label="Close">
                ${PANE_CLOSE}
              </button>
            </div>
          </header>

          <div class="za-right-pane__body">
            <div class="explorer-share-view-pane__form">
              <div class="explorer-share-view-pane__label-row">
                <label class="za-input-label" for="${esc(recipientsId)}">Enter email addresses or group names</label>
                ${link({ label: 'Pick Users / Groups', cls: 'explorer-share-view-pane__pick' })}
              </div>

              <div class="za-input-field za-input-field--large explorer-share-view-pane__recipients">
                <div class="za-input-field__control">
                  <textarea class="ZATextInput" id="${esc(recipientsId)}" name="recipients"
                            aria-label="Enter email addresses or group names" rows="5"></textarea>
                </div>
              </div>

              <div class="explorer-share-view-pane__perms">
                ${link({ label: 'Apply Permissions & Filters', cls: 'explorer-share-view-pane__perms-link' })}
                <span class="explorer-share-view-pane__perms-summary"> - ${esc(permissionsSummary)}</span>
              </div>

              <div class="explorer-share-view-pane__invite">
                ${checkbox({
                  checked: true,
                  label: 'Send Invitation Mail',
                  name: 'sendInvite',
                  cls: 'explorer-share-view-pane__invite-check',
                })}
                <span class="explorer-share-view-pane__invite-sep" aria-hidden="true">-</span>
                <button type="button" class="za-link explorer-share-view-pane__edit-msg"
                        data-share-edit-msg
                        aria-expanded="${messageOpen ? 'true' : 'false'}">
                  Edit Message
                </button>
              </div>

              ${inviteMessageMarkup(id, inviteCtx, messageOpen)}
            </div>
          </div>

          <footer class="za-right-pane__footer explorer-share-view-pane__footer">
            ${link({ label: 'Existing Shared Details', cls: 'explorer-share-view-pane__existing' })}
            <div class="explorer-share-view-pane__actions">
              <button type="button" class="za-btn za-btn--secondary" data-share-cancel>
                <span class="za-btn__label">Cancel</span>
              </button>
              <button type="button" class="za-btn za-btn--primary" data-share-submit>
                <span class="za-btn__label">Share</span>
              </button>
            </div>
          </footer>
        </div>

        ${permissionsViewMarkup(id)}
      </div>

      ${contactsListMarkup({ id: contactsId, visible: contactsOpen })}
    </aside>`;
}

/**
 * @param {HTMLElement} groupEl
 */
function syncGroupCheckbox(groupEl) {
  const groupCb = groupEl.querySelector('.explorer-share-view-pane__perm-group-title .za-checkbox__input');
  if (!groupCb) return;
  const items = [...groupEl.querySelectorAll('.explorer-share-view-pane__perm-item .za-checkbox__input')]
    .filter((input) => !input.disabled);
  if (!items.length) {
    groupCb.checked = false;
    return;
  }
  groupCb.checked = items.every((input) => input.checked);
}

/**
 * @param {HTMLElement} root
 */
function syncAllGroupCheckboxes(root) {
  root.querySelectorAll('[data-perm-group]').forEach(syncGroupCheckbox);
}

/**
 * @param {HTMLElement} root
 * @returns {string}
 */
function buildPermissionsSummary(root) {
  const checked = [...root.querySelectorAll('input[name="sharePerm"]:checked')]
    .map((input) => PERM_SUMMARY_BY_VALUE[input.value])
    .filter(Boolean);
  return checked.length ? checked.join(', ') : DEFAULT_PERMS;
}

/**
 * @param {object} [opts]
 * @param {HTMLElement|string} [opts.host]
 * @param {string} [opts.id]
 * @param {string} [opts.permissionsSummary]
 * @param {object} [opts.inviteCtx]
 * @param {(payload: { recipients: string, sendInvite: boolean, subject?: string, message?: string, sendCopy?: boolean }) => void} [opts.onShare]
 * @param {() => void} [opts.onCancel]
 * @param {() => void} [opts.onExistingDetails]
 * @param {(open: boolean) => void} [opts.onOpenChange]
 */
export function createShareViewPane({
  host,
  id = 'zaShareViewPane',
  permissionsSummary = DEFAULT_PERMS,
  inviteCtx = {},
  onShare,
  onCancel,
  onExistingDetails,
  onOpenChange,
} = {}) {
  const mount = typeof host === 'string' ? document.querySelector(host) : host;
  const empty = {
    el: null,
    open() {},
    close() {},
    toggle() {},
    isOpen: () => false,
    openContacts() {},
    closeContacts() {},
    setInviteContext() {},
    reset() {},
    destroy() {},
  };
  if (!mount) return empty;

  let currentInviteCtx = { ...DEFAULT_INVITE_CTX, ...inviteCtx };

  mount.insertAdjacentHTML('beforeend', shareViewPaneMarkup({
    id,
    permissionsSummary,
    inviteCtx: currentInviteCtx,
  }));
  const el = document.getElementById(id);
  if (!el) return empty;

  const contactsEl = el.querySelector('.explorer-contacts-list');
  const recipients = () => el.querySelector(`#${CSS.escape(id)}-recipients`);
  const inviteInput = () => el.querySelector('input[name="sendInvite"]');
  const sendCopyInput = () => el.querySelector('input[name="sendCopy"]');
  const subjectInput = () => el.querySelector(`#${CSS.escape(id)}-invite-subject`);
  const messageInput = () => el.querySelector(`#${CSS.escape(id)}-invite-message`);
  const msgPanel = () => el.querySelector('[data-share-msg]');
  const editMsgBtn = () => el.querySelector('[data-share-edit-msg]');
  const summaryEl = () => el.querySelector('.explorer-share-view-pane__perms-summary');
  const permsRoot = () => el.querySelector('[data-share-view-panel="permissions"]');

  initTabs(el);

  const applyInviteDefaults = () => {
    const { subject, message } = inviteDefaults(currentInviteCtx);
    const subjectEl = subjectInput();
    const messageEl = messageInput();
    if (subjectEl) subjectEl.value = subject;
    if (messageEl) messageEl.value = message;
    const copy = sendCopyInput();
    if (copy) copy.checked = false;
  };

  const setMessageOpen = (open) => {
    const panel = msgPanel();
    const btn = editMsgBtn();
    if (panel) panel.hidden = !open;
    btn?.setAttribute('aria-expanded', String(open));
  };

  const appendRecipient = (value) => {
    const ta = recipients();
    if (!ta || !value) return;
    const current = ta.value.trim();
    if (current.split(/[,\n]/).map((s) => s.trim()).filter(Boolean).includes(value)) return;
    ta.value = current ? `${current}, ${value}` : value;
    ta.dispatchEvent(new Event('input', { bubbles: true }));
  };

  const setContactsOpen = (open) => {
    el.classList.toggle('is-contacts-open', open);
    if (contactsEl) {
      contactsEl.hidden = !open;
      contactsEl.classList.toggle('is-open', open);
    }
    el.querySelector('.explorer-share-view-pane__pick')
      ?.setAttribute('aria-expanded', String(open));
  };

  const openContacts = () => setContactsOpen(true);
  const closeContacts = () => setContactsOpen(false);

  initContactsList(contactsEl, {
    onAdd: (contact) => appendRecipient(contact.email || contact.name),
    onClose: () => closeContacts(),
  });

  const setShareView = (view) => {
    el.dataset.shareView = view;
    el.querySelectorAll('[data-share-view-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.shareViewPanel !== view;
    });
    if (view === 'permissions') closeContacts();
  };

  const showShareForm = () => setShareView('share');
  const showPermissions = () => {
    setShareView('permissions');
    syncAllGroupCheckboxes(permsRoot() || el);
  };

  const applyPermissionsSummary = () => {
    const text = buildPermissionsSummary(permsRoot() || el);
    const node = summaryEl();
    if (node) node.textContent = ` - ${text}`;
  };

  const showPermsTab = (index) => {
    const root = permsRoot();
    if (!root) return;
    root.querySelectorAll('[data-perms-panel]').forEach((panel) => {
      panel.hidden = Number(panel.dataset.permsPanel) !== index;
    });
  };

  el.querySelector('.explorer-share-view-pane__perms-tabs')?.addEventListener('click', (event) => {
    const tab = event.target.closest('.za-tabs__tab');
    if (!tab) return;
    showPermsTab(Number(tab.dataset.tabsIndex ?? 0));
  });

  el.querySelectorAll('[data-perm-group]').forEach((groupEl) => {
    syncGroupCheckbox(groupEl);

    groupEl.querySelector('.explorer-share-view-pane__perm-group-title .za-checkbox__input')
      ?.addEventListener('change', (event) => {
        const checked = event.currentTarget.checked;
        groupEl.querySelectorAll('.explorer-share-view-pane__perm-item .za-checkbox__input').forEach((input) => {
          if (input.disabled) return;
          input.checked = checked;
        });
      });

    groupEl.addEventListener('change', (event) => {
      if (!(event.target instanceof HTMLInputElement)) return;
      if (!event.target.closest('.explorer-share-view-pane__perm-item')) return;
      syncGroupCheckbox(groupEl);
    });
  });

  const reset = () => {
    const ta = recipients();
    if (ta) ta.value = '';
    const cb = inviteInput();
    if (cb) cb.checked = true;
    applyInviteDefaults();
    setMessageOpen(false);
    closeContacts();
    showShareForm();
    const search = contactsEl?.querySelector('.explorer-contacts-list__search .ZATextInput');
    if (search) {
      search.value = '';
      search.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };

  const setInviteContext = (ctx = {}) => {
    currentInviteCtx = { ...currentInviteCtx, ...ctx };
    applyInviteDefaults();
  };

  const setOpen = (open) => {
    setRightPaneOpen(el, open, {
      paneEl: el,
      onOpenChange,
      onOpened: () => {
        requestAnimationFrame(() => recipients()?.focus?.());
      },
      onClosed: () => {
        closeContacts();
        setMessageOpen(false);
        showShareForm();
      },
    });
  };

  const open = () => setOpen(true);
  const close = () => setOpen(false);
  const toggle = () => setOpen(!el.classList.contains('is-open'));

  const cancel = () => {
    close();
    onCancel?.();
  };

  el.querySelectorAll('[data-share-close]').forEach((btn) => {
    btn.addEventListener('click', cancel);
  });
  el.querySelector('[data-share-cancel]')?.addEventListener('click', cancel);
  el.querySelector('[data-share-perms-back]')?.addEventListener('click', () => {
    applyPermissionsSummary();
    showShareForm();
  });
  el.querySelector('.explorer-share-view-pane__perms-link')?.addEventListener('click', () => {
    showPermissions();
  });
  editMsgBtn()?.addEventListener('click', () => {
    const panel = msgPanel();
    const next = Boolean(panel?.hidden);
    setMessageOpen(next);
    if (next) {
      requestAnimationFrame(() => subjectInput()?.focus?.());
    }
  });
  inviteInput()?.addEventListener('change', (event) => {
    if (!event.currentTarget.checked) setMessageOpen(false);
  });
  el.querySelector('.explorer-share-view-pane__existing')?.addEventListener('click', () => {
    onExistingDetails?.();
  });
  el.querySelector('.explorer-share-view-pane__pick')?.addEventListener('click', () => {
    if (el.classList.contains('is-contacts-open')) closeContacts();
    else openContacts();
  });
  el.querySelector('[data-share-submit]')?.addEventListener('click', () => {
    onShare?.({
      recipients: recipients()?.value?.trim() || '',
      sendInvite: Boolean(inviteInput()?.checked),
      sendCopy: Boolean(sendCopyInput()?.checked),
      subject: subjectInput()?.value?.trim() || '',
      message: messageInput()?.value || '',
    });
    close();
  });

  return {
    el,
    open,
    close,
    toggle,
    isOpen: () => el.classList.contains('is-open'),
    openContacts,
    closeContacts,
    setInviteContext,
    reset,
    destroy() {
      el.remove();
    },
  };
}


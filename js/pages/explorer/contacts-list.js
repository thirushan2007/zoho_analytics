/* ============================================================
   contacts-list.js — Contacts List inline panel (share pick)
   Used inside share-view-pane as an attached right panel.
   ============================================================ */

import { icon } from '../../icons.js';
import { searchField, CHEVRON } from '../../components/input.js';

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

const PLUS_ICON = `
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="8" cy="8" r="7.25" stroke="currentColor" stroke-width="1.2"/>
    <path d="M8 5v6M5 8h6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
  </svg>`;

const tone = (i) => (i % 2 === 0 ? 'cornflower' : 'teal');

function makeContacts(prefix, domain, names) {
  return names.map((name, i) => {
    const first = name.split(' ')[0] || name;
    const id = `${prefix}-${i + 1}`;
    const local = name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');
    return {
      id,
      name,
      email: `${local || id}@${domain}`,
      initials: (first[0] || '?').toUpperCase(),
      tone: tone(i),
      ...(i === 0 && prefix === 'shared'
        ? { avatar: 'images/za-ds/profile-avatar.png' }
        : {}),
    };
  });
}

export const DEFAULT_CONTACTS = {
  shared: makeContacts('shared', 'zohocorp.com', [
    'Jude Martin Antony Doss',
    'Prasanna K',
    'Arun Kumar',
    'Meera N',
    'Sanjay R',
    'Priya S',
    'Alex Reventh',
    'zreports_qa',
    'Lakshmi V',
    'Karthik M',
  ]),
  zoho: makeContacts('zoho', 'zoho.com', [
    'Anita Joseph',
    'Bala Krishnan',
    'Chitra Devi',
    'Deepak Rao',
    'Esha Patel',
    'Farhan Ali',
    'Geetha Nair',
    'Hari Prasad',
    'Indira S',
    'Jegan Raj',
  ]),
  google: makeContacts('google', 'gmail.com', [
    'Kevin Hart',
    'Lisa Wong',
    'Mike Torres',
    'Nina Brooks',
    'Omar Hassan',
    'Paula Reed',
    'Quinn Murphy',
    'Rita Gomez',
    'Sam Carter',
    'Tina Blake',
  ]),
  o365: makeContacts('o365', 'outlook.com', [
    'Uma Sharma',
    'Victor Lopez',
    'Wendy Hall',
    'Xavier Young',
    'Yara Khan',
    'Zane Cooper',
    'Amy Foster',
    'Ben Adler',
    'Cara Miles',
    'Dan Pierce',
  ]),
  groups: makeContacts('groups', 'zohocorp.com', [
    'Sales Analytics Group',
    'Support Ops Team',
    'Marketing Workspace',
    'Finance Reviewers',
    'Product Managers',
    'QA Automation',
    'Data Engineering',
    'Customer Success',
    'Executive Dashboards',
    'Regional Leads',
  ]).map((c) => ({
    ...c,
    email: c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '@groups.zohocorp.com',
  })),
  org: makeContacts('org', 'zohocorp.com', [
    'Organization Admin',
    'Workspace Owner',
    'HR Analytics',
    'IT Helpdesk',
    'Legal Compliance',
    'Procurement Team',
    'Facilities Ops',
    'Security Team',
    'Learning & Development',
    'Internal Comms',
  ]),
};

const DEFAULT_SECTIONS = [
  { id: 'shared', label: 'Shared Contacts', open: true, showRefresh: true },
  { id: 'zoho', label: 'Zoho Contacts', open: false },
  { id: 'google', label: 'Google Contacts', open: false },
  { id: 'o365', label: 'Office 365 Contacts', open: false },
  { id: 'groups', label: 'Groups', open: false },
  { id: 'org', label: 'Organization Contacts', open: false },
];

function contactAvatar(contact) {
  if (contact.avatar) {
    return `
      <span class="explorer-contacts-list__avatar" aria-hidden="true">
        <img src="${esc(contact.avatar)}" alt="" width="28" height="28" />
      </span>`;
  }
  const tone = contact.tone ? ` explorer-contacts-list__avatar--${esc(contact.tone)}` : '';
  return `
    <span class="explorer-contacts-list__avatar${tone}" aria-hidden="true">${esc(contact.initials || '?')}</span>`;
}

function contactRowHtml(contact) {
  return `
    <div class="explorer-contacts-list__row" data-contact-id="${esc(contact.id)}"
         data-contact-email="${esc(contact.email)}" data-contact-name="${esc(contact.name)}">
      ${contactAvatar(contact)}
      <div class="explorer-contacts-list__identity">
        <p class="explorer-contacts-list__name">${esc(contact.name)}</p>
        <p class="explorer-contacts-list__email">${esc(contact.email)}</p>
      </div>
      <button type="button" class="explorer-contacts-list__add" data-contact-add
              aria-label="Add ${esc(contact.name)}" data-tooltip="Add">
        ${PLUS_ICON}
      </button>
    </div>`;
}

function sectionHtml(section, contactsBySection) {
  const open = Boolean(section.open);
  const contacts = contactsBySection[section.id] || [];
  const count = section.count ?? contacts.length;
  return `
    <section class="explorer-contacts-list__section${open ? ' is-open' : ''}" data-contacts-section="${esc(section.id)}">
      <button type="button" class="explorer-contacts-list__section-head" data-contacts-section-toggle
              aria-expanded="${open ? 'true' : 'false'}">
        <span class="explorer-contacts-list__section-chevron" aria-hidden="true">${CHEVRON}</span>
        <span class="explorer-contacts-list__section-label">${esc(section.label)} (${count})</span>
        ${section.showRefresh ? `
          <span class="explorer-contacts-list__refresh" data-contacts-refresh
                data-tooltip="Refresh" aria-label="Refresh" role="button" tabindex="0">
            ${icon('ZR-refresh', { size: 14 })}
          </span>` : ''}
      </button>
      <div class="explorer-contacts-list__section-body" data-contacts-rows>
        ${contacts.length
          ? contacts.map((c) => contactRowHtml(c)).join('')
          : `<p class="explorer-contacts-list__empty">No Users Available.</p>`}
      </div>
    </section>`;
}

/**
 * @param {object} [opts]
 * @param {string} [opts.id]
 * @param {boolean} [opts.visible]
 * @param {Record<string, Array>} [opts.contacts]
 * @param {Array} [opts.sections]
 */
export function contactsListMarkup({
  id = 'zaContactsList',
  visible = false,
  contacts = DEFAULT_CONTACTS,
  sections = DEFAULT_SECTIONS,
} = {}) {
  const titleId = `${id}-title`;
  const searchId = `${id}-search`;

  return `
    <aside class="explorer-contacts-list" id="${esc(id)}"
           role="complementary" aria-labelledby="${esc(titleId)}"${visible ? '' : ' hidden'}>
      <header class="explorer-contacts-list__header">
        <h3 class="explorer-contacts-list__title" id="${esc(titleId)}">Contacts List</h3>
        <button type="button" class="explorer-contacts-list__close" data-contacts-close aria-label="Close">
          ${PANE_CLOSE}
        </button>
      </header>

      <div class="explorer-contacts-list__toolbar">
        ${searchField({
          id: searchId,
          name: 'contactsSearch',
          placeholder: 'Search Contacts',
          label: 'Search Contacts',
          cls: 'explorer-contacts-list__search',
        })}
      </div>

      <div class="explorer-contacts-list__body">
        ${sections.map((s) => sectionHtml(s, contacts)).join('')}
      </div>
    </aside>`;
}

/**
 * Bind accordion, search, add, close on a contacts list root.
 * @param {HTMLElement} el
 * @param {object} [opts]
 * @param {(contact: {id:string,name:string,email:string}) => void} [opts.onAdd]
 * @param {() => void} [opts.onClose]
 */
export function initContactsList(el, { onAdd, onClose } = {}) {
  if (!el || el.dataset.contactsBound === '1') return;
  el.dataset.contactsBound = '1';

  el.querySelectorAll('[data-contacts-section-toggle]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      if (e.target.closest('[data-contacts-refresh]')) return;
      const section = btn.closest('.explorer-contacts-list__section');
      if (!section) return;
      const open = !section.classList.contains('is-open');
      section.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  el.querySelectorAll('[data-contacts-refresh]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  });

  const search = el.querySelector('.explorer-contacts-list__search .ZATextInput');
  search?.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    el.querySelectorAll('.explorer-contacts-list__section').forEach((section) => {
      let anyVisible = false;
      section.querySelectorAll('.explorer-contacts-list__row').forEach((row) => {
        const name = row.dataset.contactName?.toLowerCase() || '';
        const email = row.dataset.contactEmail?.toLowerCase() || '';
        const match = !q || name.includes(q) || email.includes(q);
        row.hidden = Boolean(q) && !match;
        if (match) anyVisible = true;
      });
      if (q && anyVisible) {
        section.classList.add('is-open');
        section.querySelector('[data-contacts-section-toggle]')
          ?.setAttribute('aria-expanded', 'true');
      }
    });
  });

  el.querySelectorAll('[data-contact-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = btn.closest('.explorer-contacts-list__row');
      if (!row) return;
      onAdd?.({
        id: row.dataset.contactId || '',
        name: row.dataset.contactName || '',
        email: row.dataset.contactEmail || '',
      });
    });
  });

  el.querySelector('[data-contacts-close]')?.addEventListener('click', () => {
    onClose?.();
  });
}

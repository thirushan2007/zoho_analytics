/* ============================================================
   topbar.js — Top Nav Bar (Figma 6712:26836)
   Icons come from the ZA sprite library (images/icons/*.svg).
   Usage:
     import { mount } from './components/topbar.js';
     mount(); // fills #app-topbar
   ============================================================ */

import { icon } from '../icons.js';
import { CHEVRON } from './input.js';
import { createDropdownMenu } from './popup-menu.js';
import { createChooseOrganizationMenu, getOrgById } from '../../ai-design-components/js/choose-organization.js';
import { createProfileMenu } from './profile-menu.js';
import { mountFeedback } from './feedback.js';
import { initTopbarTabs } from './topbar-tabs.js';
import { manageOrganizationsUrl } from '../router.js';

const ACTIVE_ORG_KEY = 'za-active-org';

function readActiveOrg() {
  try {
    const raw = sessionStorage.getItem(ACTIVE_ORG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeActiveOrg(id, name) {
  if (!id) return;
  try {
    sessionStorage.setItem(ACTIVE_ORG_KEY, JSON.stringify({ id, name: name || '' }));
  } catch {
    /* ignore quota / private mode */
  }
}

function isHomeV2Route() {
  return (location.hash || '').startsWith('#/home-v2');
}

function homeHashForRoute() {
  return isHomeV2Route() ? '#/home-v2' : '#/home';
}

export function render() {
  const orgLabel = String(readActiveOrg()?.name || 'sudhirmeenan.r')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

  return `
  <header class="topbar">
    <div class="topbar-left">
      <a href="#/home" class="topbar-logo" aria-label="Zoho Analytics home">
        ${icon('ZA-prodLogo', { size: 24, cls: 'topbar-logo__mark' })}
        <span class="topbar-logo__name">Analytics</span>
      </a>

      <button type="button" class="topbar-link topbar-org" id="topbarOrgBtn"
              data-nav="org" aria-haspopup="listbox" aria-expanded="false"
              title="Choose Organization" aria-label="Choose Organization">
        <span>${orgLabel}</span>
        ${icon('ZR-dropDown', { width: 10, height: 5 })}
      </button>

      <nav class="topbar-nav topbar-nav--workspace" aria-label="Workspace navigation">
        <a href="#/home" class="topbar-link" data-nav="home">Home</a>
        <button type="button" class="topbar-link topbar-workspace" id="topbarWorkspaceBtn"
                data-nav="workspace" aria-haspopup="menu" aria-expanded="false">
          <span class="topbar-workspace__label"
                data-tooltip="Finepick 360">Finepick 360</span>
          ${CHEVRON}
        </button>
        <a href="#/explorer" class="topbar-org-back" data-nav="org-back">
          ${icon('ZR-backIcon', { size: 16 })}
          <span>Back</span>
        </a>
      </nav>

      <div class="topbar-tabs" id="topbarTabs" role="tablist"
           aria-label="Open views" hidden></div>
    </div>

    <div class="topbar-right">
      <a href="#" class="topbar-edition topbar-edition--home">
        <span class="topbar-edition__name">Enterprise Edition</span>
        <span class="topbar-edition__cta">SUBSCRIPTION</span>
      </a>
      <a href="#" class="topbar-edition topbar-edition--workspace">
        <span class="topbar-edition__name">Free Edition</span>
        <span class="topbar-edition__cta">UPGRADE</span>
      </a>

      <div class="topbar-icons">
        <button type="button" class="topbar-icon-btn topbar-icon-btn--workspace" data-topbar="search"
                title="Search" aria-label="Search">
          ${icon('ZA-search', { size: 16 })}
        </button>
        <button type="button" class="topbar-icon-btn" id="topbarFeedbackBtn"
                title="Feedback" aria-label="Feedback">
          ${icon('ZA-feedback', { width: 16, height: 14 })}
        </button>
        <button type="button" class="topbar-icon-btn" title="Notifications" aria-label="Notifications">
          ${icon('ZA-notification', { size: 16 })}
        </button>
        <a href="#/org-settings" class="topbar-icon-btn" data-topbar="org-settings"
           title="Organization Settings" aria-label="Organization Settings">
          ${icon('ZA-settings', { size: 16 })}
        </a>

        <button type="button" class="topbar-icon-btn" id="topbarHelpBtn" title="Help"
                aria-haspopup="menu" aria-expanded="false" aria-label="Help">
          ${icon('ZA-help', { size: 17 })}
        </button>

        <button type="button" class="topbar-avatar" id="topbarProfileBtn"
                title="Profile" aria-label="Profile"
                aria-haspopup="dialog" aria-expanded="false">
          <img class="topbar-avatar__img" src="images/za-ds/profile-avatar.png"
               alt="" width="28" height="28" draggable="false" />
        </button>

        <button type="button" class="topbar-icon-btn" data-topbar="apps" title="Apps"
                aria-label="Apps">
          ${icon('ZA-bentoMenu', { size: 16 })}
        </button>
      </div>
    </div>
  </header>`;
}

/** Mount topbar HTML into a host element (defaults to #app-topbar). */
export function mount(host = document.getElementById('app-topbar')) {
  if (!host) {
    console.warn('[topbar] mount host #app-topbar not found');
    return null;
  }
  host.innerHTML = render();
  init();
  initTopbarTabs();
  return host;
}

function bindMenu(btn, menu) {
  if (!btn || !menu) return;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    menu.toggle(btn);
    btn.setAttribute('aria-expanded', String(menu.el.classList.contains('is-open')));
  });
  document.addEventListener('click', () => {
    btn.setAttribute('aria-expanded', String(menu.el.classList.contains('is-open')));
  });
}

/** Wire topbar interactions (call after markup is in the DOM). */
export function init() {
  const feedbackDialog = mountFeedback();

  const helpBtn = document.getElementById('topbarHelpBtn');
  const helpMenu = createDropdownMenu([
    { label: 'User Guide', onClick: () => {} },
    { label: "What's New", selected: true, onClick: () => {} },
    { label: 'Icons Gallery', onClick: () => window.open('build/icons/', '_blank', 'noopener') },
    'divider',
    { label: 'Blogs', onClick: () => {} },
    { label: 'Share Feedback', onClick: () => feedbackDialog?.open() },
    { label: 'Need a Demo?', onClick: () => {} },
    'divider',
    { label: 'Contact Support', onClick: () => {} },
  ], { width: 220 });
  bindMenu(helpBtn, helpMenu);

  const workspaceBtn = document.getElementById('topbarWorkspaceBtn');
  const workspaceLabel = workspaceBtn?.querySelector('.topbar-workspace__label');
  const WORKSPACES = [
    'Finepick 360',
    'Google AdWords Ad groups Performance Analysis',
    'Sales Analytics',
    '2015 Expenses',
    'Zoho CRM Analytics',
    'Zoho BugTracker Analytics',
    'Bundesliga',
    'Zoho CRM Sample Workspace 29 Sept-Copy',
  ];

  let workspaceMenu;
  const selectWorkspace = (name, index) => {
    workspaceMenu?.setSelected(index);
    if (workspaceLabel) {
      workspaceLabel.textContent = name;
      workspaceLabel.setAttribute('data-tooltip', name);
    }
  };

  workspaceMenu = createDropdownMenu(
    WORKSPACES.map((label, i) => ({
      label,
      selected: i === 0,
      onClick: () => selectWorkspace(label, i),
    })),
    {
      width: 280,
      showSearch: true,
      searchPlaceholder: 'Search Workspace',
      inset: true,
    },
  );
  bindMenu(workspaceBtn, workspaceMenu);

  const orgBtn = document.getElementById('topbarOrgBtn');
  if (orgBtn && !orgBtn.dataset.chooseOrgBound) {
    orgBtn.dataset.chooseOrgBound = '1';

    const setOrgLabel = (name) => {
      const label = orgBtn.querySelector('span');
      if (label && name) label.textContent = name;
    };

    const savedOrg = readActiveOrg();
    const initialOrgId = orgBtn.dataset.orgId || savedOrg?.id || 'sudhir';
    if (savedOrg?.name) setOrgLabel(savedOrg.name);

    const menu = createChooseOrganizationMenu({
      selectedId: initialOrgId,
      homeHash: homeHashForRoute,
      onSelect: (id) => {
        orgBtn.dataset.orgId = id;
        const org = getOrgById(id);
        if (org) setOrgLabel(org.name);
        writeActiveOrg(id, org?.name);
        window.dispatchEvent(
          new CustomEvent('za:org-selected', { detail: { id, org, source: 'choose-org' } }),
        );
      },
      onManageOrganizations: () => {
        const path = (location.hash || '').replace(/^#/, '').split('?')[0];
        if (path === '/home' || document.body.dataset.homeManageDialog === '1') return;
        window.open(manageOrganizationsUrl(), '_blank', 'noopener,noreferrer');
      },
    });
    orgBtn.dataset.orgId = initialOrgId;
    orgBtn._zaChooseOrgMenu = menu;
    orgBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.toggle(orgBtn);
      orgBtn.setAttribute(
        'aria-expanded',
        String(menu.el.classList.contains('is-open')),
      );
    });
    document.addEventListener('click', () => {
      orgBtn.setAttribute(
        'aria-expanded',
        String(menu.el.classList.contains('is-open')),
      );
    });
  }

  const profileBtn = document.getElementById('topbarProfileBtn');
  const profileMenu = createProfileMenu();
  if (profileBtn) {
    profileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      profileMenu.toggle(profileBtn);
      profileBtn.setAttribute(
        'aria-expanded',
        String(profileMenu.el.classList.contains('is-open')),
      );
    });
    document.addEventListener('click', () => {
      profileBtn.setAttribute(
        'aria-expanded',
        String(profileMenu.el.classList.contains('is-open')),
      );
    });
  }
}

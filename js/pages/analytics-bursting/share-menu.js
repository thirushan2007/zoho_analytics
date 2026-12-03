/** Dashboard Share menu — live IDC order, with Analytics Bursting under Email. */

const EMAIL_SUBMENU = {
  showSearch: false,
  width: 280,
  items: [
    { label: 'Email as Excel (ZIP)', onClick: () => {} },
    { label: 'Email as HTML', onClick: () => {} },
    { label: 'Layout as in Dashboard - PDF', onClick: () => {} },
    { label: 'Each Report in a New Page - PDF', onClick: () => {} },
    { label: 'Edit Email Schedules', onClick: () => {} },
  ],
};

export function buildDashboardShareItems({ onAnalyticsBursting, onManageBursting } = {}) {
  return [
    { label: 'Share this View', iconId: 'ZR-share', onClick: () => {} },
    { label: 'Make this View Public', iconId: 'ZR-web', onClick: () => {} },
    { label: 'Edit Shared Details', iconId: 'ZR-edit', onClick: () => {} },
    'divider',
    {
      label: 'Email',
      iconId: 'ZR-mail',
      arrow: true,
      submenu: EMAIL_SUBMENU,
    },
    'divider',
    {
      label: 'Analytics Bursting',
      iconId: 'ZA-analyticsBursting',
      arrow: true,
      submenu: {
        showSearch: false,
        width: 280,
        items: [
          { label: 'Create New Bursting', onClick: () => onAnalyticsBursting?.() },
          { label: 'Manage Bursting Schedules', onClick: () => onManageBursting?.() },
        ],
      },
    },
    'divider',
    {
      label: 'Slack',
      iconId: 'logo-slack',
      multicolor: true,
      arrow: true,
      submenu: {
        showSearch: false,
        items: [
          { label: 'Post to Slack', onClick: () => {} },
          { label: 'Manage Slack Integration', onClick: () => {} },
        ],
      },
    },
    {
      label: 'Cliq',
      iconId: 'logo-ZCliq',
      multicolor: true,
      arrow: true,
      submenu: {
        showSearch: false,
        items: [
          { label: 'Post to Cliq', onClick: () => {} },
          { label: 'Manage Cliq Integration', onClick: () => {} },
        ],
      },
    },
    'divider',
    { label: 'Embed', iconId: 'ZR-embed', onClick: () => {} },
    { label: 'URL/Permalink', iconId: 'ZR-link', onClick: () => {} },
    { label: 'Slideshow', iconId: 'ZR-slideshow', onClick: () => {} },
    'divider',
    { label: 'Share to Support', iconId: 'ZR-support', onClick: () => {} },
  ];
}

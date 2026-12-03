/* ============================================================
   ai-studio.js — AI Studio module shell
   Rail item `#/ai-studio` with a secondary sidebar strip
   (see SUBNAV_ITEMS in js/components/sidebar.js):

     /ai-studio/code-studio    → delegated to pages/code-studio.js
     /ai-studio/auto-ml        → delegated to pages/auto-ml.js
     /ai-studio/custom-agents  → stub (not built yet)

   Bare /ai-studio redirects to the Code Studio sub-tab.
   ============================================================ 
   

   sample testing
   */


import { stub } from './stub.js';
import * as codeStudioPage from './code-studio.js';
import * as autoMlPage from './auto-ml.js';

const CODE_STUDIO_PATH = '/ai-studio/code-studio';
const AUTO_ML_PATH = '/ai-studio/auto-ml';
const CUSTOM_AGENTS_PATH = '/ai-studio/custom-agents';

const DEFAULT_SUB = CODE_STUDIO_PATH;

const STUB_PAGES = {
  [CUSTOM_AGENTS_PATH]: {
    title: 'Custom Agents',
    icon: 'logo-ziaAgents-unfilled',
    description: 'Build and manage Zia agents that answer questions and act on your data.',
  },
};

const VALID_PATHS = new Set([
  CODE_STUDIO_PATH,
  AUTO_ML_PATH,
  ...Object.keys(STUB_PAGES),
]);

function currentPath() {
  return location.hash.replace('#', '');
}

export function render() {
  const path = currentPath();
  if (path === AUTO_ML_PATH) return autoMlPage.render();
  if (STUB_PAGES[path]) {
    const { title, icon: iconId, description } = STUB_PAGES[path];
    return stub(title, iconId, description);
  }
  /* Code Studio is the default sub-tab — also covers bare /ai-studio
     for the frame between render() and the init() redirect. */
  return codeStudioPage.render();
}

export function init() {
  const path = currentPath();
  /* Bare /ai-studio and unknown sub-paths land on Code Studio. */
  if (!VALID_PATHS.has(path)) {
    location.replace(`#${DEFAULT_SUB}`);
    return;
  }
  if (path === AUTO_ML_PATH) {
    autoMlPage.init();
    return;
  }
  if (STUB_PAGES[path]) return;
  codeStudioPage.init();
}
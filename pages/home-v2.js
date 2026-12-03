/* ============================================================
   home-v2.js — Home duplicate · Manage Orgs → standalone page
   Same Workspaces UI as #/home. Choose Org → Manage Organizations
   opens #/manage-organizations (new tab), not the in-page dialog.
   ============================================================ */

import {
  render as homeRender,
  init as homeInit,
  destroy as homeDestroy,
} from './home.js';

export function render() {
  return homeRender();
}

export function init() {
  homeInit();
}

export function destroy() {
  homeDestroy();
}

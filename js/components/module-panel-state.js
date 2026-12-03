/* ============================================================
   module-panel-state.js — Open / dismiss state for #sidebarModule
   ============================================================ */

let dismissed = false;

export function isModulePanelDismissed() {
  return dismissed;
}

export function closeModulePanel() {
  dismissed = true;
  document.getElementById('sidebarModule')?.classList.remove('is-open');
}

export function openModulePanel() {
  dismissed = false;
  const moduleEl = document.getElementById('sidebarModule');
  if (!moduleEl?.dataset.path) return;
  moduleEl.classList.add('is-open');
}

export function resetModulePanelDismissed() {
  dismissed = false;
}

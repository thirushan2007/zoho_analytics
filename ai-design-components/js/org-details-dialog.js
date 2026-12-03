/* ============================================================
   org-details-dialog.js — Create / Edit Organization (shared)
   Live ref: Org Settings → Organization Details (ZAOrgRenameDialog)
   Size 432×auto · Name + Description · Help + Close · Cancel + Save
   Uses DS dialog() + za-dialog-backdrop.
   Staging: ai-design-components
   ============================================================ */

import { icon } from '../../js/icons.js';
import { textField } from '../../js/components/input.js';
import { dialog } from '../../js/components/dialog.js';
import { bindFocusTrap, focusFirst, restoreFocus } from '../../js/components/a11y.js';

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

export function orgDetailsDialogMarkup() {
  const helpBtn = `
    <button type="button" class="za-dialog__help" aria-label="Help"
            data-mo-org-help data-tooltip="Help">
      ${icon('ZA-help', { size: 16 })}
    </button>`;

  const body = `
    <form class="mo-org-form" id="moOrgForm" autocomplete="off" novalidate>
      <div class="mo-org-form__field" data-mo-org-name-field>
        <label class="za-input-label" for="moOrgName">Organization Name:</label>
        ${textField({
          id: 'moOrgName',
          name: 'orgName',
          label: 'Organization Name',
          cls: 'mo-org-form__input',
        })}
      </div>

      <div class="mo-org-form__field">
        <label class="za-input-label" for="moOrgDesc">Description:</label>
        <div class="za-input-field za-input-field--large mo-org-form__input">
          <div class="za-input-field__control">
            <textarea class="ZATextInput" id="moOrgDesc" name="description"
                      aria-label="Description" rows="3"></textarea>
          </div>
        </div>
      </div>
    </form>`;

  return `
    <div class="za-dialog-backdrop" data-mo-org-backdrop hidden>
      ${dialog({
        title: 'Organization Details',
        showDescription: false,
        width: '432px',
        height: 'auto',
        cls: 'za-dialog--auto-height mo-org-dialog',
        titleId: 'moOrgDialogTitle',
        headerActions: helpBtn,
        body,
        actions: [
          { label: 'Cancel', primary: false },
          { label: 'Save', primary: true, type: 'submit', form: 'moOrgForm' },
        ],
      })}
    </div>`;
}

/**
 * @param {HTMLElement} root
 * @param {object} opts
 * @param {(payload: { mode: 'create'|'edit', orgId?: string, name: string, description: string }) => void} opts.onSave
 * @param {AbortSignal} [opts.signal]
 */
export function initOrgDetailsDialog(root, { onSave, signal } = {}) {
  const backdrop = root.querySelector('[data-mo-org-backdrop]');
  const dialogEl =
    root.querySelector('[data-mo-org-dialog]') ||
    backdrop?.querySelector('.mo-org-dialog') ||
    backdrop?.querySelector('.za-dialog');
  if (dialogEl) dialogEl.setAttribute('data-mo-org-dialog', '');

  const form = root.querySelector('#moOrgForm');
  const nameInput = root.querySelector('#moOrgName');
  const descInput = root.querySelector('#moOrgDesc');
  const nameField = root.querySelector('[data-mo-org-name-field]');
  const nameWrap = nameField?.querySelector('.za-input-field');
  const cancelBtn = dialogEl?.querySelector('.za-dialog__footer .za-btn--secondary');

  /** @type {{ mode: 'create'|'edit', orgId?: string } | null} */
  let context = null;
  let returnFocus = null;
  let open = false;

  bindFocusTrap(backdrop, () => open);

  const clearNameError = () => {
    nameWrap?.classList.remove('za-input-field--error');
    nameInput?.classList.remove('ZAErrorField');
    nameField?.querySelector('.ZAErrormsg')?.remove();
  };

  const setNameError = (message = 'Organization name cannot be empty') => {
    if (!nameWrap || !nameInput) return;
    nameWrap.classList.add('za-input-field--error');
    nameInput.classList.add('ZAErrorField');
    if (!nameField.querySelector('.ZAErrormsg')) {
      nameWrap.insertAdjacentHTML('afterend', `<span class="ZAErrormsg">${esc(message)}</span>`);
    }
  };

  const close = () => {
    if (!open || !backdrop) return;
    open = false;
    backdrop.hidden = true;
    backdrop.inert = true;
    context = null;
    clearNameError();
    form?.reset();
    restoreFocus(returnFocus);
    returnFocus = null;
  };

  /**
   * Open shared Create / Edit dialog.
   * @param {{ mode?: 'create'|'edit', org?: object|null, anchor?: HTMLElement|null }} [opts]
   */
  const openDialog = ({ mode = 'create', org = null, anchor = null } = {}) => {
    if (!backdrop) return;
    context = { mode, orgId: org?.id };
    returnFocus = anchor instanceof HTMLElement ? anchor : document.activeElement;

    form?.reset();
    clearNameError();

    if (mode === 'edit' && org) {
      if (nameInput) nameInput.value = org.name || '';
      if (descInput) descInput.value = org.description || '';
    }

    open = true;
    backdrop.hidden = false;
    backdrop.inert = false;
    requestAnimationFrame(() => {
      focusFirst(dialogEl);
      nameInput?.focus();
      if (mode === 'edit') nameInput?.select?.();
    });
  };

  const submit = () => {
    const name = nameInput?.value?.trim() || '';
    const description = descInput?.value?.trim() || '';

    if (!name) {
      setNameError();
      nameInput?.focus();
      return;
    }

    onSave?.({
      mode: context?.mode || 'create',
      orgId: context?.orgId,
      name,
      description,
    });
    close();
  };

  dialogEl?.querySelector('[data-dialog-close]')?.addEventListener('click', close, { signal });
  cancelBtn?.addEventListener('click', close, { signal });

  root.querySelector('[data-mo-org-help]')?.addEventListener(
    'click',
    (e) => {
      e.preventDefault();
      /* Prototype: help docs URL not wired yet. */
    },
    { signal },
  );

  backdrop?.addEventListener(
    'click',
    (event) => {
      if (event.target === backdrop) close();
    },
    { signal },
  );

  form?.addEventListener(
    'submit',
    (event) => {
      event.preventDefault();
      submit();
    },
    { signal },
  );

  nameInput?.addEventListener('input', clearNameError, { signal });

  document.addEventListener(
    'keydown',
    (event) => {
      if (!open) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
    },
    { signal },
  );

  if (backdrop) backdrop.inert = true;

  return { open: openDialog, close };
}

/* ============================================================
   publish-dialog.js — "Publish v{n}" dialog
   zdf-proto publish flow on the ZA design system: required
   change summary (500 max + live char count) and a read-only
   "Changes in this version" list. Publishing archives the
   current live version and makes the draft live.
   ============================================================ */

import { createDialog } from '../../components/dialog.js';
import { showNotification } from '../../components/notification.js';
import { publishDraft } from './ontology-store.js';
import { changeRows, changesHtml } from './version-changes.js';

/**
 * @param {object} opts
 * @param {object} opts.ontology  ontology with a draft to publish
 * @param {(published: object) => void} [opts.onPublish]
 */
export function openPublishDialog({ ontology, onPublish } = {}) {
  const draft = ontology?.draft;
  if (!ontology || !draft) return null;

  const body = `
    <div class="ont-publish">
      <div class="ont-publish__field">
        <label class="za-input-label" for="ontPublishSummary">Change summary</label>
        <div class="za-input-field za-input-field--large ont-publish__summary">
          <div class="za-input-field__control">
            <textarea class="ZATextInput" id="ontPublishSummary" maxlength="500" required
              aria-describedby="ontPublishError"
              placeholder="e.g. Included Campaigns and Deals — Customer and Deal models evolved with new fields."></textarea>
          </div>
        </div>
        <div class="ont-publish__meta">
          <span class="ont-publish__error" id="ontPublishError" role="alert" hidden>
            Add a summary of what changed in this version.
          </span>
          <span class="ont-publish__count" id="ontPublishCount" aria-hidden="true">0/500</span>
        </div>
      </div>
      <div class="ont-publish__changes">
        <h3 class="ont-publish__heading">Changes in this version</h3>
        ${changesHtml(changeRows(draft))}
      </div>
    </div>`;

  let dlg;
  dlg = createDialog({
    title: `Publish v${draft.version}`,
    description: `Publishing makes these changes live on ${ontology.name} — the current live version moves to history.`,
    width: '520px',
    /* Sizes to content (summary + changes list) — the DS default is a
       fixed 240px height, which collapsed the body to a sliver. */
    cls: 'za-dialog--hug ont-publish-dialog',
    onOpenChange: (open) => {
      /* One-shot dialog — remove from the DOM after close. */
      if (!open) window.setTimeout(() => dlg.el.remove(), 250);
    },
    body,
    actions: [
      { label: 'Cancel', primary: false },
      {
        label: `Publish v${draft.version}`,
        primary: true,
        onClick: ({ close, dialogEl }) => {
          const textarea = dialogEl.querySelector('#ontPublishSummary');
          const summary = textarea?.value.trim() ?? '';
          if (!summary) {
            const error = dialogEl.querySelector('#ontPublishError');
            if (error) error.hidden = false;
            textarea?.setAttribute('aria-invalid', 'true');
            textarea?.focus();
            return;
          }
          const published = publishDraft(ontology.id, summary);
          close();
          if (published) {
            showNotification({
              variant: 'success',
              text: `${ontology.name} v${published.version} published — the ontology is now live.`,
            });
          }
          onPublish?.(published);
        },
      },
    ],
  });

  /* Stacks above the version-history right pane (both --za-z-modal). */
  dlg.el.style.zIndex = 'calc(var(--za-z-modal) + 1)';

  const textarea = dlg.dialogEl?.querySelector('#ontPublishSummary');
  const count = dlg.dialogEl?.querySelector('#ontPublishCount');
  const error = dlg.dialogEl?.querySelector('#ontPublishError');
  textarea?.addEventListener('input', () => {
    if (count) count.textContent = `${textarea.value.length}/500`;
    if (error) error.hidden = true;
    textarea.removeAttribute('aria-invalid');
  });

  dlg.open();
  return dlg;
}

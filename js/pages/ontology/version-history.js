/* ============================================================
   version-history.js — Version history right pane
   zdf-proto pattern on the ZA design system: the unpublished
   draft card sits on top (Discard changes / Publish now),
   followed by version cards — newest first, Live pill on the
   current live version.
   ============================================================ */

import { createRightPane } from '../../components/right-pane.js';
import { createAlertDialog } from '../../components/alert.js';
import { button } from '../../components/button.js';
import { link } from '../../components/link.js';
import { status } from '../../components/status.js';
import { showNotification } from '../../components/notification.js';
import { discardDraft } from './ontology-store.js';
import { changeRows, changesHtml } from './version-changes.js';
import { openPublishDialog } from './publish-dialog.js';

/* Entities built by concatenation so the literal sequences stay intact. */
const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&' + 'amp;')
    .replace(/</g, '&' + 'lt;')
    .replace(/"/g, '&' + 'quot;');

const dateFmt = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', year: 'numeric',
  hour: 'numeric', minute: '2-digit',
});

function draftCardHtml(draft) {
  return `
    <section class="ont-ver-card ont-ver-card--draft" aria-label="Draft version ${draft.version}">
      <div class="ont-ver-card__head">
        <span class="ont-ver-card__badge">v${draft.version}</span>
        ${status({ status: 'info', label: 'Draft', showIcon: false })}
      </div>
      <p class="ont-ver-card__text">Unpublished changes — review and publish to make this version live.</p>
      ${changesHtml(changeRows(draft))}
      <div class="ont-ver-card__actions">
        ${link({ label: 'Discard changes', cls: 'ont-ver-card__discard' })}
        ${button({ label: 'Publish now', primary: true, cls: 'ont-ver-card__publish' })}
      </div>
    </section>`;
}

function versionCardHtml(v) {
  return `
    <section class="ont-ver-card" aria-label="Version ${v.version}${v.status === 'live' ? ' (live)' : ''}">
      <div class="ont-ver-card__head">
        <span class="ont-ver-card__badge">v${v.version}</span>
        ${v.status === 'live' ? status({ status: 'success', label: 'Live', showIcon: false }) : ''}
      </div>
      <p class="ont-ver-card__text">${esc(v.summary)}</p>
      ${v.changes ? changesHtml(changeRows(v.changes)) : ''}
      <p class="ont-ver-card__meta">${esc(v.author)} · ${esc(dateFmt.format(new Date(v.date)))}</p>
    </section>`;
}

/**
 * @param {object} opts
 * @param {object} opts.ontology
 * @param {() => void} [opts.onChange]  draft published / discarded — re-render the canvas
 */
export function openVersionHistory({ ontology, onChange } = {}) {
  if (!ontology) return null;
  const draft = ontology.draft;

  const pane = createRightPane({
    size: 'm',
    title: 'Version history',
    description: ontology.name,
    cls: 'ont-ver-pane',
    body: `
      <div class="ont-ver">
        ${draft ? draftCardHtml(draft) : ''}
        ${ontology.versions.map(versionCardHtml).join('')}
      </div>`,
    actions: [{ label: 'Close', primary: false }],
  });

  pane.paneEl?.querySelector('.ont-ver-card__discard')?.addEventListener('click', () => {
    const version = ontology.draft?.version;
    /* Discard is destructive (reverts the graph) — confirm first. */
    let dlg;
    dlg = createAlertDialog({
      title: `Discard draft v${version}?`,
      description: 'Discarding reverts the ontology to the live version — the included tables and evolved models in this draft will be removed.',
      actions: [
        { label: 'Cancel', primary: false },
        {
          label: 'Discard',
          danger: true,
          onClick: ({ close }) => {
            close();
            discardDraft(ontology.id);
            pane.close();
            showNotification({
              variant: 'default',
              text: `Draft v${version} discarded — ${ontology.name} is back to the live version.`,
            });
            onChange?.();
          },
        },
      ],
      onOpenChange: (open) => { if (!open) window.setTimeout(() => dlg.el.remove(), 200); },
    });
    /* Stacks above the history pane (both --za-z-modal). */
    dlg.el.style.zIndex = 'calc(var(--za-z-modal) + 1)';
    dlg.open();
  });

  pane.paneEl?.querySelector('.ont-ver-card__publish')?.addEventListener('click', () => {
    openPublishDialog({
      ontology,
      onPublish: (published) => {
        if (!published) return;
        pane.close();
        onChange?.();
      },
    });
  });

  pane.open();
  return pane;
}

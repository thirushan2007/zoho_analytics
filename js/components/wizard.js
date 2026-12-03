/* ============================================================
   wizard.js — ZA Wizard / progress steps markup
   css/za-design-system/wizard.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const WIZARD_SEP = `
  <span class="za-wizard__sep" aria-hidden="true">
    <svg viewBox="0 0 12.5 28" fill="none">
      <path d="M0 0H0.5V28H0V0Z" fill="var(--za-bg-canvas)"/>
      <path d="M0.5 0L11.32 12.67C11.99 13.43 11.99 14.57 11.32 15.33L0.5 28V0Z" fill="var(--za-bg-canvas)"/>
      <path d="M0.5 0V1H11.8V0H0.5ZM11.8 28V27H0.5V28H11.8Z" fill="currentColor"/>
      <path d="M0.5 0.5L11.3189 12.6713C11.9925 13.429 11.9925 14.571 11.3189 15.3287L0.5 27.5" stroke="currentColor" stroke-linecap="round"/>
    </svg>
  </span>`;

/**
 * @param {object}   [opts]
 * @param {string[]} [opts.labels]
 * @param {number}   [opts.active]    1-based current step
 * @param {number}   [opts.reached]   farthest step visited (bursting flow)
 * @param {boolean}  [opts.clickable] all steps as buttons (model-registry flow)
 * @param {string}   [opts.cls]
 */
export function wizard({
  labels = ['Heading 1', 'Heading 2', 'Heading 3'],
  active = 1,
  reached,
  clickable = false,
  cls = '',
} = {}) {
  const extra = cls ? ` ${cls}` : '';
  const farthest = Math.max(active, Number(reached) || active);
  const clickableMod = clickable ? ' za-wizard--clickable' : '';
  const steps = labels.map((label, i) => {
    const n = i + 1;
    const state = n === active ? 'is-current' : n <= farthest ? 'is-completed' : 'is-pending';
    const isLast = i === labels.length - 1;

    if (clickable) {
      return `
      <div class="za-wizard__item${isLast ? ' za-wizard__item--last' : ''}"
           ${n === active ? 'aria-current="step"' : ''}>
        <button type="button" class="za-wizard__step ${state}" data-wizard-step="${n}"
                aria-label="${esc(label)}">
          <span class="za-wizard__badge" aria-hidden="true">${n}</span>
          <span class="za-wizard__label">${esc(label)}</span>
        </button>
        ${isLast ? '' : WIZARD_SEP}
      </div>`;
    }

    /* Bursting-style: only reached/completed steps are clickable. */
    const stepClickable = state === 'is-completed';
    const tag = stepClickable ? 'button' : 'div';
    const clickableAttrs = stepClickable
      ? ` type="button" data-za-wizard-step="${n}" aria-label="Go to ${esc(label)}"`
      : '';
    return `
      <div class="za-wizard__item${isLast ? ' za-wizard__item--last' : ''}"
           ${n === active ? 'aria-current="step"' : ''}>
        <${tag} class="za-wizard__step ${state}"${clickableAttrs}>
          <span class="za-wizard__badge" aria-hidden="true">${n}</span>
          <span class="za-wizard__label">${esc(label)}</span>
        </${tag}>
        ${isLast ? '' : WIZARD_SEP}
      </div>`;
  }).join('');

  return `
    <nav class="za-wizard${clickableMod}${extra}" aria-label="Progress">
      ${steps}
    </nav>`;
}

/**
 * Wire wizard step clicks.
 * - Model Registry: `{ onStep, canActivate }` on `.za-wizard--clickable` / `[data-wizard-step]`
 * - Analytics Bursting: `{ onSelect }` on `[data-za-wizard-step]`
 */
export function initWizard(scopeOrRoot, {
  onStep = () => {},
  canActivate = () => true,
  onSelect,
} = {}) {
  if (!scopeOrRoot) return;

  if (typeof onSelect === 'function') {
    scopeOrRoot.querySelectorAll('[data-za-wizard-step]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        onSelect(Number(btn.dataset.zaWizardStep));
      });
    });
    return;
  }

  const nav = scopeOrRoot.querySelector?.('.za-wizard--clickable') || (
    scopeOrRoot.classList?.contains('za-wizard--clickable') ? scopeOrRoot : null
  );
  if (!nav) return;

  nav.querySelectorAll('[data-wizard-step]').forEach((stepEl) => {
    const stepNum = Number(stepEl.dataset.wizardStep);
    const allowed = canActivate(stepNum);
    stepEl.disabled = !allowed;
    stepEl.classList.toggle('is-disabled', !allowed);
    stepEl.setAttribute('aria-disabled', allowed ? 'false' : 'true');

    const activate = () => {
      if (!canActivate(stepNum)) return;
      onStep(stepNum);
    };
    stepEl.addEventListener('click', activate);
    stepEl.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        activate();
      }
    });
  });
}

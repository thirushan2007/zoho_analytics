/* ============================================================
   themes-dialog.js — Pivot view > Themes (anchored za-dialog)
   ============================================================ */

import { createDialog } from '../../components/dialog.js';
import { selectField } from '../../components/input.js';
import { link } from '../../components/link.js';
import { createDropdownMenu } from '../../components/popup-menu.js';
import { slider, initSliders } from '../../components/slider.js';
import { segmentedControl, getSegmentedValue } from '../../components/segmented-control.js';
import { themeLayoutPicker, themeColorPicker, initThemeColorPicker } from '../../components/theme-picker.js';

const FONT_OPTIONS = ['Default', 'Arial', 'Helvetica', 'Times New Roman', 'Verdana'];

const DEFAULTS = {
  layout: 3,
  color: 'green',
  customColor: '#0C8844',
  font: 'Default',
  zoom: 100,
  rowSpacing: 1,
};

function dialogBodyHtml(state = DEFAULTS) {
  return `
    <div class="pv-themes-form" data-themes-form>
      <section class="pv-themes-form__section">
        <label class="za-input-label">Theme Layout :</label>
        ${themeLayoutPicker({
          selected: state.layout,
          color: state.color,
          customColor: state.customColor,
        })}
      </section>

      <section class="pv-themes-form__section">
        <label class="za-input-label">Theme Color :</label>
        ${themeColorPicker({ selected: state.color, customColor: state.customColor })}
      </section>

      <section class="pv-themes-form__controls">
        <div class="pv-themes-form__field">
          <label class="za-input-label" for="pv-theme-font">Font :</label>
          ${selectField({
            id: 'pv-theme-font',
            name: 'themeFont',
            label: 'Font',
            value: state.font,
          })}
        </div>

        <div class="pv-themes-form__field pv-themes-form__field--zoom">
          <label class="za-input-label" for="pv-theme-zoom">Zoom :</label>
          <div class="pv-themes-form__zoom">
            ${slider({
              id: 'pv-theme-zoom',
              level: state.zoom,
              min: 50,
              max: 150,
              step: 10,
              showField: false,
              label: 'Zoom',
            })}
            <span class="pv-themes-form__zoom-value" data-theme-zoom-value>${state.zoom}%</span>
          </div>
        </div>

        <div class="pv-themes-form__field">
          <span class="za-input-label" id="pv-theme-spacing-label">Row Spacing :</span>
          ${segmentedControl({
            name: 'themeRowSpacing',
            value: state.rowSpacing,
            ariaLabelledby: 'pv-theme-spacing-label',
            options: [
              { value: 1, label: 1 },
              { value: 2, label: 2 },
              { value: 3, label: 3 },
            ],
          })}
        </div>
      </section>

      <footer class="pv-themes-form__footer">
        ${link({ label: 'Reset to default', cls: 'pv-themes-form__reset' })}
      </footer>
    </div>`;
}

/**
 * @param {object} [opts]
 * @param {() => HTMLElement|null} [opts.getAnchor]
 */
export function createThemesDialog({ getAnchor } = {}) {
  let state = { ...DEFAULTS };

  const dlg = createDialog({
    title: 'Themes',
    showDescription: false,
    width: '560px',
    height: 'auto',
    anchored: true,
    /* Dialog left edge aligns with Themes button label (below-start, 2px gap). */
    placement: 'below-start',
    closeOnBackdrop: true,
    cls: 'za-dialog--hug pv-themes-dialog-shell',
    body: dialogBodyHtml(state),
    actions: [],
    onOpenChange: (open) => {
      const anchor = getAnchor?.();
      anchor?.setAttribute('aria-expanded', String(open));
      if (!open) return;
      refreshBody();
      bindControls();
      requestAnimationFrame(() => {
        requestAnimationFrame(() => dlg.reposition());
      });
    },
  });

  const refreshBody = () => {
    const body = dlg.dialogEl?.querySelector('.za-dialog__body');
    if (!body) return;
    body.innerHTML = dialogBodyHtml(state);
  };

  const bindFontMenu = () => {
    const field = dlg.dialogEl?.querySelector('#pv-theme-font')?.closest('.za-input-field');
    const input = dlg.dialogEl?.querySelector('#pv-theme-font');
    if (!field || !input || field.dataset.themeFontBound) return;
    field.dataset.themeFontBound = 'true';

    const menu = createDropdownMenu(
      FONT_OPTIONS.map((label) => ({
        label,
        selected: label === input.value,
        onClick: () => {
          input.value = label;
          state.font = label;
        },
      })),
      { inset: true, align: 'start', width: 200 },
    );

    field.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      menu.toggle(field);
    });
  };

  const bindControls = () => {
    bindFontMenu();
    initSliders(dlg.dialogEl);

    const zoomInput = dlg.dialogEl?.querySelector('#pv-theme-zoom');
    const zoomValue = dlg.dialogEl?.querySelector('[data-theme-zoom-value]');
    zoomInput?.addEventListener('input', () => {
      state.zoom = Number(zoomInput.value);
      if (zoomValue) zoomValue.textContent = `${state.zoom}%`;
    });

    dlg.dialogEl?.querySelectorAll('[data-theme-layout]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.layout = Number(btn.dataset.themeLayout);
        refreshBody();
        bindControls();
      });
    });

    const themeColorRoot = dlg.dialogEl?.querySelector('.za-theme-color-picker');
    if (themeColorRoot) {
      initThemeColorPicker(themeColorRoot, {
        selected: state.color,
        customColor: state.customColor,
        onChange: ({ color, customColor }) => {
          state.color = color;
          if (customColor) state.customColor = customColor;
          refreshBody();
          bindControls();
        },
      });
    }

    dlg.dialogEl?.querySelectorAll('.za-segmented__input').forEach((input) => {
      input.addEventListener('change', () => {
        const val = getSegmentedValue(dlg.dialogEl, 'themeRowSpacing');
        if (val != null) state.rowSpacing = Number(val);
      });
    });

    dlg.dialogEl?.querySelector('.pv-themes-form__reset')?.addEventListener('click', (e) => {
      e.preventDefault();
      state = { ...DEFAULTS };
      refreshBody();
      bindControls();
    });
  };

  return {
    open: (anchor) => {
      const el = anchor || getAnchor?.();
      if (!el) return;
      dlg.open(el);
    },
    close: () => dlg.close(),
    get isOpen() { return dlg.isOpen; },
  };
}

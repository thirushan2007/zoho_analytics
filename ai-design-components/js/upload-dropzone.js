/* ============================================================
   upload-dropzone.js — Drag-and-drop file upload
   Staging: ai-design-components/css/upload-dropzone.css
   ============================================================ */

import { icon } from '../../js/icons.js';
import { button, BUTTON_UPLOAD_ICON } from '../../js/components/button.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/**
 * @param {object} [opts]
 * @param {string} [opts.id]
 * @param {string} [opts.cls]
 * @param {string} [opts.buttonLabel]
 * @param {string} [opts.hint]
 * @param {string} [opts.supportedFormats]
 * @param {string} [opts.maxFileSize]
 * @param {string} [opts.accept]
 * @param {string} [opts.ariaLabel]
 */
export function uploadDropzone({
  id = '',
  cls = '',
  buttonLabel = 'Primary',
  hint = 'Drag and drop',
  supportedFormats = '.jpeg, .jpg, .png, .bmp, .ico, .gif',
  maxFileSize = '3 MB',
  accept = '',
  ariaLabel = 'Upload file',
} = {}) {
  const rootAttrs = id ? `id="${esc(id)}"` : '';
  const extra = cls ? ` ${cls}` : '';
  const acceptAttr = accept ? ` accept="${esc(accept)}"` : '';
  const inputId = id ? `${id}-input` : 'upload-dropzone-input';
  const btnHtml = button({
    label: buttonLabel,
    primary: true,
    icon: BUTTON_UPLOAD_ICON,
    cls: 'za-upload-dropzone__btn',
  }).replace('<button type="button"', '<button type="button" data-upload-dropzone-trigger');

  return `
    <div class="za-upload-dropzone${extra}" ${rootAttrs} role="group" aria-label="${esc(ariaLabel)}">
      <div class="za-upload-dropzone__zone" data-upload-dropzone-zone tabindex="0"
           aria-describedby="${esc(inputId)}-meta">
        <span class="za-upload-dropzone__icon" aria-hidden="true">
          ${icon('ZA-upload', { size: 48, cls: 'za-icon--multicolor' })}
        </span>
        <p class="za-upload-dropzone__hint">${esc(hint)}</p>
        ${btnHtml}
        <input type="file" class="za-upload-dropzone__input za-sr-only"
               id="${esc(inputId)}"${acceptAttr} tabindex="-1" />
      </div>
      <div class="za-upload-dropzone__meta" id="${esc(inputId)}-meta">
        <p class="za-upload-dropzone__meta-line">Supported Formats: ${esc(supportedFormats)}</p>
        <p class="za-upload-dropzone__meta-line">Maximum File Size: ${esc(maxFileSize)}</p>
      </div>
    </div>`;
}

/**
 * @param {Element} root
 * @param {{ onSelect?: (file: File) => void }} [opts]
 */
export function initUploadDropzone(root, { onSelect } = {}) {
  const zone = root?.querySelector('[data-upload-dropzone-zone]');
  const input = root?.querySelector('.za-upload-dropzone__input');
  const trigger = root?.querySelector('[data-upload-dropzone-trigger]');
  if (!zone || !input) return;

  const pick = () => input.click();
  const handleFile = (file) => {
    if (!file) return;
    onSelect?.(file);
  };

  trigger?.addEventListener('click', (e) => {
    e.stopPropagation();
    pick();
  });

  zone.addEventListener('click', (e) => {
    if (e.target.closest('[data-upload-dropzone-trigger]')) return;
    pick();
  });

  zone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick();
    }
  });

  input.addEventListener('change', () => {
    handleFile(input.files?.[0]);
  });

  zone.addEventListener('dragover', (e) => {
    e.preventDefault();
    zone.classList.add('is-dragover');
  });

  zone.addEventListener('dragleave', () => {
    zone.classList.remove('is-dragover');
  });

  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('is-dragover');
    handleFile(e.dataTransfer?.files?.[0]);
  });
}

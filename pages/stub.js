/* Generic stub page — placeholder for modules that aren't built yet */

import { icon } from '../js/icons.js';

export function stub(title, iconId, description) {
  return `
    <div class="page-stub">
      <span class="page-stub__icon">${icon(iconId, { size: 48 })}</span>
      <h2 class="page-stub__title">${title}</h2>
      <p class="page-stub__text">${description}</p>
    </div>
  `;
}

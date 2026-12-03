/* ============================================================
   truncate-tooltip.js — Floating za-tooltip for:
     • Truncated / ellipsis text
     • Icon chrome with data-tooltip / title (replaces native title)

   Placement:
      • Truncated labels in .popup-menu → right of text (product pattern)
      • Optional data-tooltip-side="right|left|top|bottom"
      • Optional data-tooltip-align="start|center|end" (top/bottom tips)
      • Otherwise top/bottom from viewport space + start/center/end
    ============================================================ */

const TIP_GAP = 8;
const EDGE = 8;

let tip = null;
let activeEl = null;
let hideTimer = 0;

function ensureTip() {
  if (tip) return tip;
  tip = document.createElement('div');
  tip.className = 'za-tooltip za-tooltip--top za-tooltip--center is-floating';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  document.body.appendChild(tip);
  return tip;
}

function isEllipsisCandidate(el) {
  if (!(el instanceof Element)) return false;
  const style = getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden') return false;
  const clamp = style.webkitLineClamp;
  if (clamp && clamp !== 'none') return true;
  return style.textOverflow === 'ellipsis';
}

function isTruncated(el) {
  const style = getComputedStyle(el);
  const clamp = style.webkitLineClamp;
  if (clamp && clamp !== 'none') {
    return el.scrollHeight > el.clientHeight + 1;
  }
  return el.scrollWidth > el.clientWidth + 1;
}

function isIconTipHost(el) {
  if (!(el instanceof Element)) return false;
  if (el.matches('button, a, [role="button"], [role="menuitem"]')) return true;
  if (el.classList.contains('za-btn__icon') || el.classList.contains('za-icon')) return true;
  return false;
}

function promoteTitle(el) {
  const title = el.getAttribute('title');
  if (!title?.trim()) return;
  if (!el.hasAttribute('data-tooltip')) {
    el.setAttribute('data-tooltip', title.trim());
  }
  el.removeAttribute('title');
}

function findTooltipTarget(start) {
  let el = start instanceof Element ? start : start?.parentElement;
  while (el && el !== document.body) {
    if (el.hasAttribute?.('data-tooltip')) {
      promoteTitle(el);
      return el;
    }
    if (el.hasAttribute?.('data-truncate-tooltip') && isTruncated(el)) return el;
    if (el.hasAttribute?.('title') && el.getAttribute('title').trim() && isIconTipHost(el)) {
      promoteTitle(el);
      return el;
    }
    if (isEllipsisCandidate(el) && isTruncated(el)) return el;
    el = el.parentElement;
  }
  return null;
}

function tipText(el) {
  return (
    el.getAttribute('data-tooltip') ||
    el.getAttribute('data-truncate-tooltip') ||
    el.getAttribute('title') ||
    el.getAttribute('aria-label') ||
    el.textContent ||
    ''
  ).trim().replace(/\s+/g, ' ');
}

/** Map viewport thirds → start | center | end (left / center / right). */
function pickAlign(rect) {
  const mid = rect.left + rect.width / 2;
  const vw = window.innerWidth;
  if (mid < vw / 3) return 'start';
  if (mid > (vw * 2) / 3) return 'end';
  return 'center';
}

/**
 * Preferred tip side relative to the anchor:
 *   data-tooltip-side="right|left|top|bottom" overrides
 *   Truncated labels inside .popup-menu default to right (product pattern)
 *   Otherwise top/bottom from available space
 */
function resolveSide(el, rect, tipW, tipH) {
  const explicit = el.getAttribute?.('data-tooltip-side');
  if (explicit === 'left' || explicit === 'right' || explicit === 'top' || explicit === 'bottom') {
    return explicit;
  }

  const inMenu = Boolean(el.closest?.('.popup-menu'));
  if (inMenu && isEllipsisCandidate(el)) {
    const spaceRight = window.innerWidth - rect.right - EDGE;
    const spaceLeft = rect.left - EDGE;
    if (tipW + TIP_GAP <= spaceRight) return 'right';
    if (tipW + TIP_GAP <= spaceLeft) return 'left';
  }

  const spaceBelow = window.innerHeight - rect.bottom - EDGE;
  return tipH + TIP_GAP <= spaceBelow ? 'bottom' : 'top';
}

function placeTip(el) {
  const node = ensureTip();
  const text = tipText(el);
  if (!text) {
    hideTip(true);
    return;
  }

  node.textContent = text;
  node.hidden = false;

  const rect = el.getBoundingClientRect();
  const tipW = node.offsetWidth;
  const tipH = node.offsetHeight;
  const side = resolveSide(el, rect, tipW, tipH);

  let left;
  let top;
  let arrow;
  let align;

  if (side === 'right' || side === 'left') {
    /* Tip to the right → caret on tip’s left edge (--left); tip left → --right. */
    arrow = side === 'right' ? 'left' : 'right';
    align = 'center';
    left = side === 'right' ? rect.right + TIP_GAP : rect.left - tipW - TIP_GAP;
    top = rect.top + rect.height / 2 - tipH / 2;
  } else {
    /* --top = caret points up (tip below); --bottom = caret points down (tip above). */
    const placeBelow = side === 'bottom';
    arrow = placeBelow ? 'top' : 'bottom';
    /* data-tooltip-align pins the caret (e.g. center on the anchor);
       default maps viewport thirds → start/center/end. */
    const alignOverride = el.getAttribute?.('data-tooltip-align');
    align = (alignOverride === 'start' || alignOverride === 'center' || alignOverride === 'end')
      ? alignOverride
      : pickAlign(rect);
    if (align === 'start') left = rect.left;
    else if (align === 'end') left = rect.right - tipW;
    else left = rect.left + rect.width / 2 - tipW / 2;
    top = placeBelow ? rect.bottom + TIP_GAP : rect.top - tipH - TIP_GAP;
  }

  left = Math.max(EDGE, Math.min(left, window.innerWidth - tipW - EDGE));
  top = Math.max(EDGE, Math.min(top, window.innerHeight - tipH - EDGE));

  node.className = `za-tooltip za-tooltip--${arrow} za-tooltip--${align} is-floating`;
  node.style.left = `${Math.round(left)}px`;
  node.style.top = `${Math.round(top)}px`;
  node.classList.add('is-visible');
}

function hideTip(immediate = false) {
  activeEl = null;
  const node = tip;
  if (!node) return;
  node.classList.remove('is-visible');
  clearTimeout(hideTimer);
  if (immediate) {
    node.hidden = true;
    return;
  }
  hideTimer = window.setTimeout(() => {
    if (!activeEl) node.hidden = true;
  }, 120);
}

function onOver(event) {
  const el = findTooltipTarget(event.target);
  if (!el) {
    if (activeEl) hideTip();
    return;
  }
  if (el === activeEl) return;
  activeEl = el;
  clearTimeout(hideTimer);
  placeTip(el);
}

function onOut(event) {
  if (!activeEl) return;
  const next = event.relatedTarget;
  if (next && activeEl.contains(next)) return;
  if (next && findTooltipTarget(next) === activeEl) return;
  hideTip();
}

function onScroll() {
  if (activeEl) hideTip(true);
}

/** Install once — covers all pages, including truncated text after re-renders. */
export function initTruncateTooltips() {
  if (document.documentElement.dataset.truncateTips === '1') return;
  document.documentElement.dataset.truncateTips = '1';
  ensureTip();
  document.addEventListener('mouseover', onOver);
  document.addEventListener('mouseout', onOut);
  window.addEventListener('scroll', onScroll, true);
  window.addEventListener('resize', onScroll);
}

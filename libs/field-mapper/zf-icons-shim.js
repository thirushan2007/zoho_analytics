/* ============================================================
   zf-icons-shim.js — window.ZfIcons shim for the field-mapper lib
   ------------------------------------------------------------
   The borrowed libs/field-mapper component (from zdf-proto) calls
   window.ZfIcons.* for inline SVG icons. zdf-proto backs ZfIcons
   with the Lucide CDN bundle; analytics_proto does not load Lucide,
   so this shim implements just the icons the lib uses, with the
   same (cls, size) → SVG-string API.

   Icon path data is Lucide (ISC licence) — same glyphs zdf-proto
   renders via the CDN. datatype() carries zdf-proto's custom
   datatype artwork verbatim.

   Load BEFORE the other libs/field-mapper scripts (they capture
   root.ZfIcons at IIFE time).
   ============================================================ */
;(function (root) {
  'use strict';

  function svg(inner, cls, size) {
    var s = size || 16;
    return '<svg xmlns="http://www.w3.org/2000/svg"' + (cls ? ' class="' + cls + '"' : '') +
      ' width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none"' +
      ' stroke="currentColor" stroke-width="2" stroke-linecap="round"' +
      ' stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  }

  /* Lucide glyph path data (viewBox 24) */
  var GLYPHS = {
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    filter: '<path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
    table: '<path d="M12 3v18"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/>',
    sliders: '<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
    helpCircle: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    gitMerge: '<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/>',
    ellipsisVertical: '<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    check: '<path d="M20 6 9 17l-5-5"/>'
  };

  function make(name) {
    return function (cls, size) { return svg(GLYPHS[name], cls, size); };
  }

  var ZfIcons = {};
  Object.keys(GLYPHS).forEach(function (name) { ZfIcons[name] = make(name); });

  /* Raw factory — same signature as zdf-proto's ZfIcons.svg */
  ZfIcons.svg = function (inner, opts) {
    opts = opts || {};
    return svg(inner, opts.cls, opts.size);
  };

  /* Custom datatype icons — copied verbatim from zdf-proto's
     zf_design_system/components/icons.js (not Lucide artwork). */
  ZfIcons.datatype = function (type, cls) {
    var DT = {
      number: '<g transform="translate(2 2)" stroke="currentColor" stroke-linecap="round">' +
          '<path d="M0.5 3.85167H11.5"/><path d="M0.5 8.14854H11.5"/>' +
          '<path d="M4.80555 0.500107L2.41425 11.5001"/><path d="M9.58662 0.500107L7.19531 11.5001"/></g>',
      text: '<g transform="translate(2.75 2)" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M10.5 2.33605V0.5H0.5V2.42141"/><path d="M5.5 1L5.5 11.5"/></g>',
      date: '<g transform="translate(2.75 2)" stroke="currentColor">' +
          '<path d="M0.5 2.56974C0.5 2.01745 0.947715 1.56974 1.5 1.56974H9.49556C10.0478 1.56974 10.4956 2.01746 10.4956 2.56974V10.4999C10.4956 11.0522 10.0478 11.4999 9.49556 11.4999H1.5C0.947714 11.4999 0.5 11.0522 0.5 10.4999V2.56974Z"/>' +
          '<path d="M7.70978 2.64266V0.508057" stroke-linecap="round"/><path d="M3.35028 2.6346V0.5" stroke-linecap="round"/>' +
          '<path d="M0.5 4.83358H10.4956"/></g>',
      boolean: '<g transform="translate(2 2)" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M0.5 3.0942L2.13174 5.16955L6.71034 0.5"/><path d="M7.64844 11.4998L11.4999 7.34906"/>' +
          '<path d="M11.499 11.4998L7.64753 7.34906"/><path d="M11.3321 1.01889L1.07422 11.3367"/></g>',
      table: '<rect width="14" height="5" transform="matrix(1 0 0 -1 1 6)" fill="currentColor" fill-opacity="0.2"/>' +
          '<path d="M8 15L8 6" stroke="currentColor"/><path d="M15 6H1" stroke="currentColor"/>' +
          '<path d="M15 10.5H1" stroke="currentColor"/><rect x="0.5" y="0.5" width="15" height="15" rx="1" stroke="currentColor"/>'
    };
    var body = DT[type] || DT.text;
    return '<svg class="' + (cls || '') + '" width="16" height="16" viewBox="0 0 16 16" fill="none" ' +
      'xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + body + '</svg>';
  };

  root.ZfIcons = ZfIcons;
})(window);

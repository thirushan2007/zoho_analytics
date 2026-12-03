/* ============================================================
   libs/field-mapper/utils.js — Data Model Mapping Utilities
   ============================================================
   Ported from field-mapper-component/src/js/utils.js
   Changes:
   - Removed ES module exports, exposed as window.DataModelMappingUtils
   - Replaced getSVGIcon() (sprite <use xlink:href>) with ZfIcons inline SVGs
   - Replaced lyte-connect-item DOM traversal with .zdp_dm_shape_wrapper
   - createElement kept as a plain utility
   ============================================================ */
;(function (root) {
  'use strict';

  var ZfIcons = root.ZfIcons;

  /* ---- helpers ---- */
  function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  /* Datatype → ZfIcons key mapping */
  var datatypeToZfIcon = {
    'number':      'number',
    'text':        'text',
    'boolean':     'boolean',
    'date':        'date',
    'time':        'date',
    'duration':    'date',
    'email':       'text',
    'length':      'number',
    'currency':    'number',
    'temperature': 'number',
    'list':        'text',
    'map':         'text',
    'datetime':    'date',
    'url':         'text'
  };

  /* ---- exported utilities ---- */

  function getConnectionKey(sourceElement, targetElement) {
    return sourceElement.id + '_to_' + targetElement.id;
  }

  function getColumnDatatype(datatype) {
    if (!datatype) return 'text';
    if (typeof datatype === 'string') return datatype;
    if (isObject(datatype) && datatype.type) return datatype.type;
    return 'text';
  }

  /**
   * Returns an SVG element for the datatype icon.
   * Uses ZfIcons.datatype() if available, falls back to a text node.
   */
  function getDatatypeIcon(datatype) {
    var dtStr = getColumnDatatype(datatype);
    var zfKey = datatypeToZfIcon[dtStr] || 'text';
    if (ZfIcons && typeof ZfIcons.datatype === 'function') {
      // ZfIcons.datatype returns an SVG string; wrap in a span
      var wrapper = document.createElement('span');
      wrapper.innerHTML = ZfIcons.datatype(zfKey, 'zdp_dm_dt_icon');
      return wrapper.firstChild || document.createTextNode('-');
    }
    return document.createTextNode(dtStr.charAt(0).toUpperCase());
  }

  function ensureAnchorId(element, prefix) {
    prefix = prefix || 'anchor';
    if (!element) return null;
    if (!element.id || element.id.trim() === '') {
      var unique = Date.now() + '_' + Math.floor(Math.random() * 10000);
      element.id = 'zdp_dm_dynamic_' + prefix + '_' + unique;
    }
    return element;
  }

  function buildColumnLookup(tables) {
    var lookup = {};
    var keys = Object.keys(tables);
    for (var i = 0; i < keys.length; i++) {
      var table = tables[keys[i]];
      if (!table.columns) continue;
      for (var j = 0; j < table.columns.length; j++) {
        var col = table.columns[j];
        lookup[col.id] = { tableId: table.id, column: col };
      }
    }
    return lookup;
  }

  function updateMappedCounts(table) {
    if (!table.columns) return;
    var mapped = 0;
    for (var i = 0; i < table.columns.length; i++) {
      if (table.columns[i].mapped) mapped++;
    }
    table.mappedCount = mapped;
    table.unmappedCount = table.columns.length - mapped;
  }

  /**
   * Find the node element by traversing up from an anchor or child element.
   * Replaces the live code's lyte-connect-item traversal with .zdp_dm_shape_wrapper.
   */
  function findNodeElement(element) {
    if (!element) return null;

    // Direct check
    if (element.__data__ && element.__data__.tableId) return element;

    // Walk up to our shape wrapper (replaces lyte-connect-item)
    var shapeWrapper = element.closest('.zdp_dm_shape_wrapper');
    if (shapeWrapper) {
      if (shapeWrapper.__data__ && shapeWrapper.__data__.tableId) return shapeWrapper;

      var nodeWrapper = shapeWrapper.querySelector('[zdp-dm-node-wrapper]');
      if (nodeWrapper && nodeWrapper.__data__ && nodeWrapper.__data__.tableId) return shapeWrapper;
    }

    // Try node wrapper directly
    var nw = element.closest('[zdp-dm-node-wrapper]');
    if (nw) {
      if (nw.__data__ && nw.__data__.tableId) {
        var parent = nw.closest('.zdp_dm_shape_wrapper');
        return parent || nw;
      }
      var parentWrapper = nw.closest('.zdp_dm_shape_wrapper');
      if (parentWrapper && parentWrapper.__data__ && parentWrapper.__data__.tableId) return parentWrapper;
    }

    return null;
  }

  function getColumnInfoFromElement(element) {
    var columnRow = element ? element.closest('[data-column-id]') : null;
    if (!columnRow && element) columnRow = element.closest('[data-column-name]');

    if (columnRow && columnRow.getAttribute('data-column-is-new') === 'true') {
      return { isNew: true };
    }

    if (columnRow) {
      return {
        id: columnRow.getAttribute('data-column-id'),
        name: columnRow.getAttribute('data-column-name')
      };
    }

    if (element && element.parentElement) {
      var parentRow = element.parentElement.closest('[data-column-id]');
      if (!parentRow) parentRow = element.parentElement.closest('[data-column-name]');
      if (parentRow) {
        return {
          id: parentRow.getAttribute('data-column-id'),
          name: parentRow.getAttribute('data-column-name')
        };
      }
    }

    return null;
  }

  function isColumnRowVisible(element) {
    if (!element) return false;
    var row = element.closest('.zdp_dm_column_row');
    return row && row.style.display !== 'none' && !row.classList.contains('zdp_dm_col_filter_hide');
  }

  /**
   * Get an element's offset position relative to a given ancestor by
   * walking the offsetParent chain. Immune to scroll position, so
   * intermediate icons stay attached when the canvas scrolls.
   */
  function getOffsetRelativeTo(el, ancestor) {
    var left = 0, top = 0;
    var cur = el;
    while (cur && cur !== ancestor) {
      left += cur.offsetLeft || 0;
      top  += cur.offsetTop  || 0;
      cur = cur.offsetParent;
    }
    return { left: left, top: top };
  }

  function calculateIntermediateIconPosition(sourceElement, targetElement, parentElement) {
    if (!sourceElement || !targetElement || !parentElement) return null;

    /* Find the canvas area (the positioned ancestor for all nodes) */
    var canvasArea = parentElement.closest('.zdp_dm_canvas_area') || parentElement.offsetParent;

    var sourceNode = findNodeElement(sourceElement);
    /* Section anchors are inside the node header — findNodeElement won't find them.
       Fall back to walking closest('.zdp_dm_shape_wrapper'). */
    if (!sourceNode) {
      sourceNode = sourceElement.closest ? sourceElement.closest('.zdp_dm_shape_wrapper') : null;
    }
    if (!sourceNode) return null;

    /* Get positions relative to the canvas area — immune to scroll */
    var srcNodePos = getOffsetRelativeTo(sourceNode, canvasArea);
    var parentPos  = getOffsetRelativeTo(parentElement, canvasArea);
    var tgtPos     = getOffsetRelativeTo(targetElement, canvasArea);

    var sourceRightX = srcNodePos.left + sourceNode.offsetWidth;
    var targetLeftX  = parentPos.left;
    var midX = (sourceRightX + targetLeftX) / 2 - parentPos.left;
    var targetY = tgtPos.top + targetElement.offsetHeight / 2 - parentPos.top;

    return { x: midX, y: targetY };
  }

  function createElement(tagName, attributes, childNodes) {
    var element = document.createElement(tagName);

    if (isObject(attributes)) {
      var keys = Object.keys(attributes);
      for (var i = 0; i < keys.length; i++) {
        element.setAttribute(keys[i], attributes[keys[i]]);
      }
    }

    if (childNodes !== null && childNodes !== undefined) {
      if (Array.isArray(childNodes)) {
        for (var j = 0; j < childNodes.length; j++) {
          element.appendChild(childNodes[j]);
        }
      } else if (typeof childNodes === 'object') {
        element.appendChild(childNodes);
      } else if (typeof childNodes === 'string' || typeof childNodes === 'number') {
        element.innerHTML = childNodes;
      }
    }

    return element;
  }

  /**
   * Replacement for getSVGIcon that used <use xlink:href="#sprite-id">.
   * Now creates inline SVG using ZfIcons paths where possible,
   * or falls back to a simple placeholder.
   */
  function getSVGIcon(iconIdentifier, attrs) {
    // Map common sprite ids to ZfIcons helpers
    var iconMap = {
      'icons-right-arrow-10': function () {
        if (ZfIcons && ZfIcons.chevronRight) return _htmlToEl(ZfIcons.chevronRight('zdp_dm_arrow_icon', 10));
        return _fallbackSvg('›', attrs);
      },
      'icons-info-16': function () {
        if (ZfIcons && ZfIcons.helpCircle) return _htmlToEl(ZfIcons.helpCircle('zdp_dm_toolbox_info_svg', 16));
        return _fallbackSvg('i', attrs);
      },
      'icons-delete-16': function () {
        if (ZfIcons && ZfIcons.x) return _htmlToEl(ZfIcons.x('zdp_dm_toolbox_delete_svg', 16));
        return _fallbackSvg('✕', attrs);
      },
      'icons-search-18': function () {
        if (ZfIcons && ZfIcons.filter) return _htmlToEl(ZfIcons.filter('zdp_dm_search_icon', 14));
        return _fallbackSvg('🔍', attrs);
      },
      'icons-heavy-plus': function () {
        if (ZfIcons && ZfIcons.plus) return _htmlToEl(ZfIcons.plus('', 14));
        return _fallbackSvg('+', attrs);
      },
      'icons-undo-18': function () {
        // Undo arrow SVG
        var svg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>';
        return _htmlToEl(svg);
      },
      'icons-redo-18': function () {
        var svg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>';
        return _htmlToEl(svg);
      }
    };

    var factory = iconMap[iconIdentifier];
    if (factory) return factory();

    // Generic fallback — try to extract a label from the identifier
    var label = iconIdentifier ? iconIdentifier.replace(/^icons-/, '').replace(/-/g, ' ') : '?';
    return _fallbackSvg(label.charAt(0).toUpperCase(), attrs);
  }

  function _htmlToEl(html) {
    var tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.firstChild;
  }

  function _fallbackSvg(char, attrs) {
    var el = createElement('span', attrs || {});
    el.textContent = char;
    el.style.display = 'inline-flex';
    el.style.alignItems = 'center';
    el.style.justifyContent = 'center';
    return el;
  }

  /**
   * Show a centered popup for datatype mismatch error.
   * Identical to the live code but uses createElement helper.
   */
  function showDatatypeMismatchPopup(sourceColumn, targetColumn, sourceDatatypeString, targetDatatypeString, onClose) {
    var backdrop = createElement('div', { 'class': 'zdp_dm_popup_backdrop' });
    var popup = createElement('div', { 'class': 'zdp_dm_new_column_popup zdp_dm_error_popup' });

    var header = createElement('div', { 'class': 'zdp_dm_popup_header' });
    header.appendChild(createElement('div', { 'class': 'zdp_dm_popup_title' }, 'Datatype Mismatch'));

    var content = createElement('div', { 'class': 'zdp_dm_popup_form' });
    content.appendChild(createElement('div', { 'class': 'zdp_dm_popup_error_message' }, 'The selected columns have different datatypes and cannot be mapped.'));

    var details = createElement('div', { 'class': 'zdp_dm_popup_error_details' });

    var sourceInfo = createElement('div', { 'class': 'zdp_dm_popup_error_column_info' });
    sourceInfo.appendChild(createElement('div', { 'class': 'zdp_dm_popup_label' }, 'Source Column:'));
    sourceInfo.appendChild(createElement('div', { 'class': 'zdp_dm_popup_error_value' }, sourceColumn.name + ' (' + sourceDatatypeString + ')'));

    var targetInfo = createElement('div', { 'class': 'zdp_dm_popup_error_column_info' });
    targetInfo.appendChild(createElement('div', { 'class': 'zdp_dm_popup_label' }, 'Target Column:'));
    targetInfo.appendChild(createElement('div', { 'class': 'zdp_dm_popup_error_value' }, targetColumn.name + ' (' + targetDatatypeString + ')'));

    details.appendChild(sourceInfo);
    details.appendChild(targetInfo);
    content.appendChild(details);

    var buttonGroup = createElement('div', { 'class': 'zdp_dm_popup_button_group' });
    var okButton = createElement('button', { type: 'button', 'class': 'zdp_dm_popup_button zdp_dm_popup_button_create' }, 'OK');
    buttonGroup.appendChild(okButton);

    popup.appendChild(header);
    popup.appendChild(content);
    popup.appendChild(buttonGroup);

    document.body.appendChild(backdrop);
    document.body.appendChild(popup);

    popup.__backdrop__ = backdrop;

    var closePopup = function () {
      if (backdrop.parentElement) document.body.removeChild(backdrop);
      if (popup.parentElement) document.body.removeChild(popup);
      if (onClose) onClose();
    };

    backdrop.addEventListener('click', closePopup);
    okButton.addEventListener('click', closePopup);

    return popup;
  }

  /* ---- expose ---- */
  root.DataModelMappingUtils = {
    isObject: isObject,
    getConnectionKey: getConnectionKey,
    getColumnDatatype: getColumnDatatype,
    getDatatypeIcon: getDatatypeIcon,
    ensureAnchorId: ensureAnchorId,
    buildColumnLookup: buildColumnLookup,
    updateMappedCounts: updateMappedCounts,
    findNodeElement: findNodeElement,
    getColumnInfoFromElement: getColumnInfoFromElement,
    isColumnRowVisible: isColumnRowVisible,
    calculateIntermediateIconPosition: calculateIntermediateIconPosition,
    createElement: createElement,
    getSVGIcon: getSVGIcon,
    showDatatypeMismatchPopup: showDatatypeMismatchPopup
  };

})(window);

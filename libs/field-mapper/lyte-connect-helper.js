/* ============================================================
   libs/field-mapper/lyte-connect-helper.js — SVG Connection Engine
   ============================================================
   Drop-in replacement for the Lyte Connect wrapper.
   Same class name, same API surface. Instead of delegating to the
   Lyte Connect framework, this renders shapes as plain <div>s and
   draws bezier SVG <path> connections between anchor points.

   When adopting back into the live product:
   1. Delete this file
   2. Drop in the real Lyte Connect wrapper (lyte-connect-helper.js)
   3. Load lyte-connect.js + app.js framework files
   4. Swap DOM generation back to the Lyte Component template
   ============================================================ */
;(function (root) {
  'use strict';

  var Utils = root.DataModelMappingUtils;
  var Enums = root.DataModelMappingEnums;
  var ZfIcons = root.ZfIcons;
  var getSVGIcon = Utils.getSVGIcon;
  var createElement = Utils.createElement;

  /* ---- Connection ID counter ---- */
  var _connId = 0;

  /* ============================================================
     DataModelMappingLyteHelper
     ============================================================ */
  function DataModelMappingLyteHelper(options) {
    this.options = this._resolveDefaults(options);
    /** @type {HTMLElement|null} */
    this.lyteInstance = null;   // kept for API compat — points to canvas wrapper
    this._svgEl = null;
    this._canvasArea = null;
    this._connections = [];    // { id, srcEl, tgtEl, pathEl, class }
    this._shapes = {};         // id → wrapper element
    this._resizeObs = null;
  }

  /* ---- setup ---- */
  DataModelMappingLyteHelper.prototype.setup = function () {
    var container = this.options.container;
    if (!container) throw new Error('DataModelMappingLyteHelper: Container is required');

    /* Canvas wrapper (replaces <lyte-connect>) */
    var wrapper = document.createElement('div');
    wrapper.className = 'zdp_dm_canvas_wrapper';
    wrapper.id = 'zdp_lyte_canvas_area_element';

    /* Controls bar — floats over the canvas area (populated by insertShape('canvas_controls')) */
    this._controlsBarEl = null;

    var area = document.createElement('div');
    area.className = 'zdp_dm_canvas_area';
    wrapper.appendChild(area);

    /* SVG overlay for connection lines */
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'zdp_dm_svg_overlay');
    svg.style.position = 'absolute';
    svg.style.top = '0';
    svg.style.left = '0';
    svg.style.width = '100%';
    svg.style.height = '100%';
    svg.style.pointerEvents = 'none';
    svg.style.overflow = 'visible';
    svg.style.zIndex = '50';
    area.appendChild(svg);

    container.appendChild(wrapper);

    this._svgEl = svg;
    this._canvasArea = area;
    this.lyteInstance = wrapper;   // For API compat checks like `if (this.lyteHelper.lyteInstance)`

    /* Resize observer — redraw connections when container changes size */
    var self = this;
    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObs = new ResizeObserver(function () {
        self._updateSvgSize();
        self._redrawAll();
      });
      this._resizeObs.observe(wrapper);
      this._resizeObs.observe(area);
    }

    /* No scroll handler needed — the SVG overlay is a child of
       canvas_area (position: relative), so it physically scrolls
       with the content. Coordinates are canvas-area-local via
       offsetLeft/offsetTop, not viewport-relative. */
  };

  /* ---- insertShape ---- */
  DataModelMappingLyteHelper.prototype.insertShape = function (shapeOptions) {
    if (!this._canvasArea) {
      console.error('DataModelMappingLyteHelper: Canvas not initialised');
      return null;
    }

    var id = shapeOptions.id;
    var wrapper = document.createElement('div');
    wrapper.id = id;
    wrapper.className = 'zdp_dm_shape_wrapper zdp_lyte_connect_item' + (shapeOptions.class ? ' ' + shapeOptions.class : '');
    wrapper.style.position = 'absolute';
    wrapper.style.overflow = 'visible';

    /* Position */
    if (shapeOptions.position) {
      wrapper.style.left = (shapeOptions.position.left || 0) + 'px';
      wrapper.style.top = (shapeOptions.position.top || 0) + 'px';
    }

    /* Generate inner HTML based on node type */
    var html = this._generateNodeHTML(shapeOptions);
    wrapper.innerHTML = html;

    /* Canvas controls float ON the canvas (Figma design) — a pill overlaid
       on the canvas area, not a bar above it. */
    if (shapeOptions.type === 'canvas_controls') {
      /* Clear the inline position/overflow set above — the float class
         positions the bar over the canvas top-center. */
      wrapper.removeAttribute('style');
      wrapper.classList.add('zdp_dm_canvas_controls_float');
      this._controlsBarEl = wrapper;
      /* Insert before the canvas area */
      this.lyteInstance.insertBefore(wrapper, this._canvasArea);
      this._shapes[id] = wrapper;
      if (this.options.onCreate) {
        this.options.onCreate(id, null, shapeOptions, null, null, false);
      }
      return wrapper;
    }

    this._canvasArea.appendChild(wrapper);
    this._shapes[id] = wrapper;

    /* Fire onCreate callback (same signature as Lyte) */
    if (this.options.onCreate) {
      this.options.onCreate(id, null, shapeOptions, null, null, false);
    }

    return wrapper;
  };

  /* ---- connect ---- */
  DataModelMappingLyteHelper.prototype.connect = function (sourceElement, targetElement, options) {
    options = options || {};
    var srcEl = typeof sourceElement === 'string' ? document.querySelector(sourceElement) : sourceElement;
    var tgtEl = typeof targetElement === 'string' ? document.querySelector(targetElement) : targetElement;

    if (!srcEl || !tgtEl) {
      console.error('DataModelMappingLyteHelper: Source or target element not found');
      throw new Error('Connection elements not found');
    }

    var connClass = options.class || 'normal_style';
    var pathEl = this._createPath(srcEl, tgtEl, connClass);

    var conn = {
      id: 'conn_' + (++_connId),
      srcEl: srcEl,
      tgtEl: tgtEl,
      pathEl: pathEl,
      'class': connClass,
      /* Compat fields — Lyte getConnections returns these */
      connection_elem: pathEl,
      src: srcEl,
      target: tgtEl
    };

    this._connections.push(conn);
    return conn;
  };

  /* ---- getConnections ---- */
  DataModelMappingLyteHelper.prototype.getConnections = function (element) {
    if (!element) return null;

    var srcArr = [];
    var tgtArr = [];

    for (var i = 0; i < this._connections.length; i++) {
      var c = this._connections[i];
      if (c.srcEl === element) {
        srcArr.push({ src: c.srcEl, target: c.tgtEl, connection_elem: c.pathEl });
      }
      if (c.tgtEl === element) {
        tgtArr.push({ src: c.srcEl, target: c.tgtEl, connection_elem: c.pathEl });
      }
    }

    return { src: srcArr, target: tgtArr };
  };

  /* ---- disconnect ---- */
  DataModelMappingLyteHelper.prototype.disconnect = function (connectionElement) {
    if (!connectionElement) return;

    for (var i = this._connections.length - 1; i >= 0; i--) {
      if (this._connections[i].pathEl === connectionElement) {
        if (connectionElement.parentNode) {
          connectionElement.parentNode.removeChild(connectionElement);
        }
        this._connections.splice(i, 1);
        return;
      }
    }
  };

  /* ---- updateItem ---- */
  DataModelMappingLyteHelper.prototype.updateItem = function (element) {
    if (!element) return;
    /* Redraw all connections touching this element */
    this._redrawForElement(element);
  };

  /* ---- updateIndividualConnection ---- */
  DataModelMappingLyteHelper.prototype.updateIndividualConnection = function (connectionElement) {
    if (!connectionElement) return;

    for (var i = 0; i < this._connections.length; i++) {
      var c = this._connections[i];
      if (c.pathEl === connectionElement) {
        this._updatePath(c);
        return;
      }
    }
  };

  /* ---- deleteShape ---- */
  DataModelMappingLyteHelper.prototype.deleteShape = function (elementOrId) {
    var id = typeof elementOrId === 'string' ? elementOrId : elementOrId.id;
    var el = this._shapes[id];
    if (!el) return;

    /* Remove connections for this shape */
    for (var i = this._connections.length - 1; i >= 0; i--) {
      var c = this._connections[i];
      if (el.contains(c.srcEl) || el.contains(c.tgtEl)) {
        if (c.pathEl && c.pathEl.parentNode) c.pathEl.parentNode.removeChild(c.pathEl);
        this._connections.splice(i, 1);
      }
    }

    if (el.parentNode) el.parentNode.removeChild(el);
    delete this._shapes[id];
  };

  /* ---- clearCanvas ---- */
  DataModelMappingLyteHelper.prototype.clearCanvas = function () {
    /* Remove all connections */
    for (var i = 0; i < this._connections.length; i++) {
      var p = this._connections[i].pathEl;
      if (p && p.parentNode) p.parentNode.removeChild(p);
    }
    this._connections = [];

    /* Remove all shapes */
    var ids = Object.keys(this._shapes);
    for (var j = 0; j < ids.length; j++) {
      var el = this._shapes[ids[j]];
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }
    this._shapes = {};
  };

  /* ---- destroy ---- */
  DataModelMappingLyteHelper.prototype.destroy = function () {
    this.hideCursorPreview();
    this.clearCanvas();
    if (this._resizeObs) {
      this._resizeObs.disconnect();
      this._resizeObs = null;
    }
    if (this.lyteInstance && this.lyteInstance.parentNode) {
      this.lyteInstance.parentNode.removeChild(this.lyteInstance);
    }
    this.lyteInstance = null;
    this._svgEl = null;
    this._canvasArea = null;
  };

  /* ---- getData ---- */
  DataModelMappingLyteHelper.prototype.getData = function () {
    /* Returns an array of shape data (for compat) */
    var data = [];
    var ids = Object.keys(this._shapes);
    for (var i = 0; i < ids.length; i++) {
      data.push({ id: ids[i] });
    }
    return data;
  };

  /* ---- setReadonly ---- */
  DataModelMappingLyteHelper.prototype.setReadonly = function () {
    /* No-op in proto — always in select/click mode */
  };

  /* ============================================================
     SVG path drawing
     ============================================================ */

  /** Create a bezier <path> between two elements */
  DataModelMappingLyteHelper.prototype._createPath = function (srcEl, tgtEl, connClass) {
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('class', 'zdp_dm_connection_path ' + (connClass || 'normal_style'));
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke-width', '2');

    var d = this._calcBezier(srcEl, tgtEl);
    path.setAttribute('d', d);

    this._svgEl.appendChild(path);
    return path;
  };

  /** Update an existing connection path */
  DataModelMappingLyteHelper.prototype._updatePath = function (conn) {
    if (!conn.pathEl) return; //check if svg path exists.
    if (conn.srcEl.checkVisibility() && conn.tgtEl.checkVisibility()) { //check if source and target elements are both visible
      var d = this._calcBezier(conn.srcEl, conn.tgtEl);
      conn.pathEl.setAttribute('d', d);
    }
    else{
      conn.pathEl.remove();
      return;
    }
  };

  /** Calculate bezier path string between two anchor elements */
  DataModelMappingLyteHelper.prototype._calcBezier = function (srcEl, tgtEl) {
    /* Use offsetLeft/offsetTop to get canvas-area-local coordinates.
       getBoundingClientRect() is viewport-relative and breaks on scroll
       because both the anchor and the canvas area shift together,
       making scroll-offset correction double-count. Instead, walk up
       the offsetParent chain to get the position relative to _canvasArea. */
    var srcPos = this._getOffsetRelativeTo(srcEl, this._canvasArea);
    var tgtPos = this._getOffsetRelativeTo(tgtEl, this._canvasArea);

    /* Source exits from right edge, target enters from left edge */
    var x1 = srcPos.left + srcEl.offsetWidth;
    var y1 = srcPos.top  + srcEl.offsetHeight / 2;
    var x2 = tgtPos.left;
    var y2 = tgtPos.top  + tgtEl.offsetHeight / 2;

    /* Control point offset — proportional to horizontal distance, capped */
    var dx = Math.abs(x2 - x1);
    var offset = Math.min(dx * 0.45, 150);

    var cx1 = x1 + offset;
    var cy1 = y1;
    var cx2 = x2 - offset;
    var cy2 = y2;

    return 'M ' + x1 + ' ' + y1 + ' C ' + cx1 + ' ' + cy1 + ', ' + cx2 + ' ' + cy2 + ', ' + x2 + ' ' + y2;
  };

  /* ---- Cursor-following preview line (click-to-connect pending state) ----
     Draws a dashed bezier from the selected column's anchor to the mouse
     position, so the pending mapping is visible while moving to the other
     side. side 'source': anchor(right edge) → cursor; 'target': cursor →
     anchor(left edge). */
  DataModelMappingLyteHelper.prototype.showCursorPreview = function (anchorEl, side, colInfo) {
    this.hideCursorPreview();
    if (!this._svgEl || !this._canvasArea || !anchorEl) return;
    var self = this;
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('class', 'zdp_dm_connection_path zdp_dm_cursor_preview');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke-width', '2');
    this._svgEl.appendChild(path);
    /* Floating chip — the selected column's datatype + name rides the line's
       free end so the pending pick stays identifiable under the cursor.
       Appended to <body> and fixed-positioned so it stays above every layer
       (connection SVG, node cards, intermediate icons) in the canvas. */
    var chip = null;
    if (colInfo && colInfo.name) {
      chip = document.createElement('div');
      chip.className = 'zdp_dm_cursor_chip';
      var dtBox = document.createElement('span');
      dtBox.className = 'zdp_dm_datatype_box zdp_dm_datatype_' + (colInfo.type || 'text');
      var dtIcon = Utils.getDatatypeIcon ? Utils.getDatatypeIcon(colInfo.datatype || colInfo.type || 'text') : null;
      if (dtIcon) dtBox.appendChild(dtIcon);
      var nameSpan = document.createElement('span');
      nameSpan.className = 'zdp_dm_cursor_chip_name';
      nameSpan.textContent = colInfo.name;
      chip.appendChild(dtBox);
      chip.appendChild(nameSpan);
      document.body.appendChild(chip);
    }
    /* Free end starts at the anchor so the line grows out toward the cursor */
    var anchorPos = this._getOffsetRelativeTo(anchorEl, this._canvasArea);
    var startX = (side === 'target') ? anchorPos.left : anchorPos.left + anchorEl.offsetWidth;
    var startY = anchorPos.top + anchorEl.offsetHeight / 2;
    this._cursorPreview = {
      pathEl: path, chipEl: chip, anchorEl: anchorEl, side: side === 'target' ? 'target' : 'source',
      curX: startX, curY: startY, targetX: startX, targetY: startY
    };
    this._cursorPreviewMove = function (e) {
      var cp = self._cursorPreview;
      if (!cp || !self._canvasArea) return;
      var areaRect = self._canvasArea.getBoundingClientRect();
      cp.targetX = e.clientX - areaRect.left + self._canvasArea.scrollLeft;
      cp.targetY = e.clientY - areaRect.top + self._canvasArea.scrollTop;
    };
    document.addEventListener('mousemove', this._cursorPreviewMove, true);
    /* rAF loop — ease the free end toward the cursor for a subtle glide */
    var tick = function () {
      var cp = self._cursorPreview;
      if (!cp) return;
      cp.curX += (cp.targetX - cp.curX) * 0.22;
      cp.curY += (cp.targetY - cp.curY) * 0.22;
      self._renderCursorPreview();
      self._cursorPreviewRaf = requestAnimationFrame(tick);
    };
    this._cursorPreviewRaf = requestAnimationFrame(tick);
  };

  DataModelMappingLyteHelper.prototype._renderCursorPreview = function () {
    var cp = this._cursorPreview;
    if (!cp || !this._canvasArea) return;
    var anchorPos = this._getOffsetRelativeTo(cp.anchorEl, this._canvasArea);
    var x1, y1, x2, y2;
    if (cp.side === 'source') {
      x1 = anchorPos.left + cp.anchorEl.offsetWidth;
      y1 = anchorPos.top + cp.anchorEl.offsetHeight / 2;
      x2 = cp.curX; y2 = cp.curY;
    } else {
      x1 = cp.curX; y1 = cp.curY;
      x2 = anchorPos.left;
      y2 = anchorPos.top + cp.anchorEl.offsetHeight / 2;
    }
    var dx = Math.abs(x2 - x1);
    var offset = Math.min(dx * 0.45, 150);
    cp.pathEl.setAttribute('d', 'M ' + x1 + ' ' + y1 + ' C ' + (x1 + offset) + ' ' + y1 + ', ' + (x2 - offset) + ' ' + y2 + ', ' + x2 + ' ' + y2);
    /* Chip sits just past the line's free end (the cursor end), vertically
       centered on it — right of the cursor for source picks, left for target.
       The chip lives on <body> (position: fixed), so convert the
       canvas-relative point to viewport coordinates. */
    if (cp.chipEl) {
      var freeX = cp.side === 'source' ? x2 : x1;
      var freeY = cp.side === 'source' ? y2 : y1;
      var areaRect = this._canvasArea.getBoundingClientRect();
      var viewX = areaRect.left + freeX - this._canvasArea.scrollLeft;
      var viewY = areaRect.top + freeY - this._canvasArea.scrollTop;
      cp.chipEl.style.left = (cp.side === 'source' ? viewX + 10 : viewX - 10) + 'px';
      cp.chipEl.style.top = viewY + 'px';
      cp.chipEl.style.transform = cp.side === 'source' ? 'translateY(-50%)' : 'translate(-100%, -50%)';
    }
  };

  DataModelMappingLyteHelper.prototype.hideCursorPreview = function () {
    if (this._cursorPreviewRaf) {
      cancelAnimationFrame(this._cursorPreviewRaf);
      this._cursorPreviewRaf = null;
    }
    if (this._cursorPreviewMove) {
      document.removeEventListener('mousemove', this._cursorPreviewMove, true);
      this._cursorPreviewMove = null;
    }
    if (this._cursorPreview && this._cursorPreview.pathEl && this._cursorPreview.pathEl.parentNode) {
      this._cursorPreview.pathEl.parentNode.removeChild(this._cursorPreview.pathEl);
    }
    if (this._cursorPreview && this._cursorPreview.chipEl && this._cursorPreview.chipEl.parentNode) {
      this._cursorPreview.chipEl.parentNode.removeChild(this._cursorPreview.chipEl);
    }
    this._cursorPreview = null;
  };

  /** Ensure SVG overlay matches the canvas area dimensions */
  DataModelMappingLyteHelper.prototype._updateSvgSize = function () {

    if (!this._svgEl || !this._canvasArea) return;
    var w = this._canvasArea.scrollWidth;
    var h = this._canvasArea.scrollHeight;
    this._svgEl.setAttribute('width', w);
    this._svgEl.setAttribute('height', h);
    this._svgEl.style.width = w + 'px';
    this._svgEl.style.height = h + 'px';
  };

  /** Redraw all connections */
  DataModelMappingLyteHelper.prototype._redrawAll = function () {
    for (var i = 0; i < this._connections.length; i++) {
      this._updatePath(this._connections[i]);
    }
  };

  /** Get an element's offset position relative to a given ancestor.
      Walks the offsetParent chain — immune to scroll position. */
  DataModelMappingLyteHelper.prototype._getOffsetRelativeTo = function (el, ancestor) {
    var left = 0, top = 0;
    var cur = el;
    while (cur && cur !== ancestor) {
      left += cur.offsetLeft || 0;
      top  += cur.offsetTop  || 0;
      cur = cur.offsetParent;
    }
    return { left: left, top: top };
  };

  /** Redraw connections touching a specific element */
  DataModelMappingLyteHelper.prototype._redrawForElement = function (element) {
    for (var i = 0; i < this._connections.length; i++) {
      var c = this._connections[i];
      if (element.contains(c.srcEl) || element.contains(c.tgtEl) || c.srcEl === element || c.tgtEl === element) {
        this._updatePath(c);
      }
    }
  };

  /* ============================================================
     DOM generation — replaces the Lyte Component template
     ============================================================
     Generates the same DOM structure the template produced,
     using the same class names, data attributes, and IDs.
     ============================================================ */

  DataModelMappingLyteHelper.prototype._generateNodeHTML = function (options) {
    var type = options.type;
    var nodeObj = options.nodeObj || {};

    switch (type) {
      case 'source_search':
        return this._searchBarHTML('source', options.label, nodeObj);
      case 'target_search':
        return this._searchBarHTML('target', options.label, nodeObj);
      case 'canvas_controls':
        return this._canvasControlsHTML();
      case Enums.DATA_MODEL_NODE_TYPE.MODEL_PLACEHOLDER:
        return this._placeholderHTML(nodeObj);
      case Enums.DATA_MODEL_NODE_TYPE.SOURCE:
        return this._tableNodeHTML(options, 'source');
      case Enums.DATA_MODEL_NODE_TYPE.TARGET:
        return this._tableNodeHTML(options, 'target');
      default:
        return '';
    }
  };

  /* ---- Search bar ---- */
  DataModelMappingLyteHelper.prototype._searchBarHTML = function (type, title, nodeObj) {
    var isTarget = type === 'target';

    var html = '<div class="zdp_dm_global_search_section zdp_dm_' + type + '_search">';
    html += '<div class="zdp_dm_search_header">';
    html += '<h3 class="zdp_dm_search_title">' + _esc(title) + '</h3>';

    if (!isTarget) {
      /* Source side: green accent "+" button (left) + "Advanced" button (right) */
      html += '<div class="zdp_dm_search_header_actions">';
      html += '<button type="button" class="btn-secondary-accent btn-secondary-accent--icon-only btn-secondary-accent--sm zdp_dm_add_model_btn" id="zdp_dm_add_model_btn" title="Add related table">';
      html += (ZfIcons && ZfIcons.plus ? ZfIcons.plus('', 14) : '+');
      html += '</button>';
      html += '<button type="button" class="zdp_dm_advanced_btn" id="zdp_dm_advanced_btn" title="Advanced options">';
      html += (ZfIcons && ZfIcons.sliders ? ZfIcons.sliders('', 14) : '⚙');
      html += '<span>Advanced</span>';
      html += '</button>';
      html += '</div>';
    }

    html += '</div>';
    html += '<div class="zdp_dm_search_input_wrapper">';
    html += (ZfIcons && ZfIcons.search ? ZfIcons.search('zdp_dm_search_icon', 14) : '<span class="zdp_dm_search_icon">🔍</span>');
    html += '<input type="text" id="zdp_dm_' + type + '_search_input" class="zdp_dm_search_input" placeholder="Search ' + type + ' columns">';
    html += '</div>';
    html += '</div>';
    return html;
  };

  /* ---- Canvas controls (undo/redo + reset + AI map) ---- */
  DataModelMappingLyteHelper.prototype._canvasControlsHTML = function () {
    /* Same arrangement as the list view toolbar:
       undo | redo | filter (icon-only) | Remove mapping | Auto map —
       buttons sit directly on the canvas (no enclosing pill) */
    /* Same Lucide undo-2 / redo-2 glyphs as the list view (and the design) */
    var undoSvg   = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"/></svg>';
    var redoSvg   = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 14 5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13"/></svg>';
    /* Lucide "sparkles" — the glyph in the design's Auto map icon segment */
    var aiSvg     = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/></svg>';

    var html = '<div class="zdp_dm_canvas_controls zdp_dm_canvas_controls--figma">';

    /* Icon buttons: undo / redo */
    html += '<button type="button" class="zdp_dm_ctrl_icon zdp_dm_undo_btn" id="zdp_dm_undo_btn" title="Undo (Ctrl+Z)" disabled>' + undoSvg + '</button>';
    html += '<button type="button" class="zdp_dm_ctrl_icon zdp_dm_redo_btn" id="zdp_dm_redo_btn" title="Redo (Ctrl+Shift+Z)" disabled>' + redoSvg + '</button>';

    /* Column filter (All / Mapped / Unmapped) — icon-only funnel button, same
       as the list view; carries is-active while a non-All filter is applied.
       Wired in setupColumnFilterDropdown */
    var colFilterSvg = (ZfIcons && ZfIcons.filter) ? ZfIcons.filter('', 14) : '';
    html += '<div class="zdp_dm_filter_drop" id="zdp_dm_col_filter_drop">' +
              '<button type="button" class="zdp_dm_ctrl_icon zdp_dm_filter_drop_btn" title="Filter columns">' +
                colFilterSvg +
              '</button>' +
              '<div class="zdp_dm_filter_drop_menu" style="display:none;">' +
                '<button type="button" class="zdp_dm_filter_drop_opt is-selected" data-filter="all">All</button>' +
                '<button type="button" class="zdp_dm_filter_drop_opt" data-filter="mapped">Mapped</button>' +
                '<button type="button" class="zdp_dm_filter_drop_opt" data-filter="unmapped">Unmapped</button>' +
              '</div>' +
            '</div>';

    /* Text buttons: Remove mapping / Auto map (split: violet icon segment + label) */
    html += '<button type="button" class="zdp_dm_ctrl_text zdp_dm_reset_btn" id="zdp_dm_reset_btn" title="Reset all mappings">Remove mapping</button>';
    html += '<button type="button" class="zdp_dm_ctrl_primary zdp_dm_ai_map_btn" id="zdp_dm_ai_map_btn" title="AI auto-map"><span class="zdp_dm_ai_map_ic">' + aiSvg + '</span><span>Auto map</span></button>';

    html += '</div>';
    return html;
  };

  /* ---- Model placeholder ---- */
  DataModelMappingLyteHelper.prototype._placeholderHTML = function (nodeObj) {
    var content = nodeObj.content || '';
    return '<div class="zdp_dm_model_placeholder" id="zdp_dm_model_placeholder">' + content + '</div>';
  };

  /* ---- Table node (source or target) ---- */
  DataModelMappingLyteHelper.prototype._tableNodeHTML = function (options, side) {
    var tableId = options.tableId;
    var nodeObj = options.nodeObj || {};
    var label = options.label || '';
    var isTarget = side === 'target';
    var nodeClass = isTarget ? 'zdp_dm_target_node' : 'zdp_dm_source_node';

    var html = '<div class="zdp_dm_node ' + nodeClass + '" zdp-dm-node-wrapper="" zdp-dm-node-type="' + side + '" zdp-dm-node-id="' + _esc(tableId) + '">';

    /* --- Header --- */
    html += '<div class="zdp_dm_node_header">';
    html += '<div class="zdp_dm_node_header_content">';
    html += '<div class="zdp_dm_node_icon"></div>';
    html += '<div class="zdp_dm_node_title_wrapper"><p class="zdp_dm_node_title">' + _esc(label) + '</p></div>';
    html += '</div>';

    /* Source node header actions: Filter, Path (inline), ⋮ menu (Merge, PII, Remove) */
    if (!isTarget) {
      var isPrimary = !!nodeObj.isPrimary;
      html += '<div class="zdp_dm_node_header_actions">';

      /* Filter — always shown inline */
      html += '<button type="button" class="zdp_dm_header_action_btn" data-action="filter" title="Filter">';
      html += (ZfIcons && ZfIcons.filter ? ZfIcons.filter('', 13) : '⚙');
      html += '</button>';

      /* Path — only for related (non-primary) tables, shown inline */
      if (!isPrimary) {
        html += '<button type="button" class="zdp_dm_header_action_btn" data-action="path" title="Path">';
        html += (ZfIcons && ZfIcons.route ? ZfIcons.route('', 13) : '⤴');
        html += '</button>';
      }

      /* ⋮ more menu — items differ by primary vs related */
      html += '<div class="zdp_dm_header_menu_wrapper">';
      html += '<button type="button" class="zdp_dm_header_action_btn zdp_dm_header_more_btn" data-action="more" title="More options">';
      html += (ZfIcons && ZfIcons.ellipsisVertical ? ZfIcons.ellipsisVertical('', 13) : '⋮');
      html += '</button>';
      html += '<div class="zdp_dm_header_dropdown" style="display:none;">';
      if (!isPrimary) {
        html += '<button type="button" class="zdp_dm_dropdown_item" data-action="merge">';
        html += (ZfIcons && ZfIcons.gitMerge ? ZfIcons.gitMerge('', 14) : '⇅');
        html += '<span>Merge records</span></button>';
      }
      html += '<button type="button" class="zdp_dm_dropdown_item" data-action="pii">';
      html += (ZfIcons && ZfIcons.shield ? ZfIcons.shield('', 14) : '🛡');
      html += '<span>PII/ePHI handling</span></button>';
      if (!isPrimary) {
        html += '<button type="button" class="zdp_dm_dropdown_item zdp_dm_dropdown_item--danger" data-action="remove">';
        html += (ZfIcons && ZfIcons.trash ? ZfIcons.trash('', 14) : '🗑');
        html += '<span>Remove table</span></button>';
      }
      html += '</div>'; // /dropdown
      html += '</div>'; // /menu_wrapper

      html += '</div>'; // /header_actions
    }

    /* Target node action icons */
    if (isTarget && nodeObj.actions && nodeObj.actions.length) {
      html += '<div class="zdp_dm_node_actions">';
      for (var a = 0; a < nodeObj.actions.length; a++) {
        html += '<i class="zdp_dm_action_icon" data-action-type="' + _esc(nodeObj.actions[a].type) + '"></i>';
      }
      html += '</div>';
    }

    html += '</div>'; // /header

    /* --- Mapped section --- */
    html += this._sectionHTML(tableId, side, 'mapped', nodeObj.mappedColumns || [], nodeObj.mappedCount || 0, false);

    /* --- Unmapped section --- */
    html += this._sectionHTML(tableId, side, 'unmapped', nodeObj.unmappedColumns || [], nodeObj.unmappedCount || 0, !!nodeObj.allowNewColumns);

    html += '</div>'; // /node
    return html;
  };

  /* ---- Section (mapped / unmapped) ---- */
  DataModelMappingLyteHelper.prototype._sectionHTML = function (tableId, side, sectionType, columns, count, allowNewColumns) {
    var isMapped = sectionType === 'mapped';
    var sectionClass = isMapped ? 'zdp_dm_mapped_section' : 'zdp_dm_unmapped_section';

    var html = '<div class="zdp_dm_section ' + sectionClass + '">';

    /* Section header */
    html += '<div class="zdp_dm_section_header zdp_dm_section_header_expanded">';
    html += '<div class="zdp_dm_section_title_wrapper">';
    html += '<p class="zdp_dm_section_title">' + (isMapped ? 'Mapped' : 'Unmapped') + ' columns (' + count + ')</p>';
    html += '</div>';
    html += '<p class="zdp_dm_collapse_text">Collapse</p>';
    html += '</div>';

    /* Columns list */
    html += '<div class="zdp_dm_columns_list">';

    /* New column placeholder (unmapped section of target only) */
    if (!isMapped && allowNewColumns && side === 'target') {
      html += '<div class="zdp_dm_column_row" data-column-is-new="true" data-column-name="New column">';
      html += '<div id="zdp_dm_drag_indicator_target_' + _esc(tableId) + '_new_column" class="zdp_dm_drag_indicator lyteConnectAnchorPoint"></div>';
      html += '<div class="zdp_dm_column_content">';
      html += '<div class="zdp_dm_datatype_box zdp_dm_new_column_icon">';
      html += (ZfIcons && ZfIcons.plus ? ZfIcons.plus('', 12) : '+');
      html += '</div>';
      html += '<p class="zdp_dm_column_name">New column</p>';
      html += '</div>';
      html += '</div>';
    }

    /* Column rows */
    for (var i = 0; i < columns.length; i++) {
      html += this._columnRowHTML(tableId, side, columns[i]);
    }

    html += '</div>'; // /columns_list
    html += '</div>'; // /section
    return html;
  };

  /* ---- Single column row ---- */
  DataModelMappingLyteHelper.prototype._columnRowHTML = function (tableId, side, column) {
    var isTarget = side === 'target';
    var prefix = isTarget ? 'target' : 'source';
    var dtType = Utils.getColumnDatatype(column.datatype);
    var datatypeClass = 'zdp_dm_datatype_' + dtType;
    var anchorId = 'zdp_dm_drag_indicator_' + prefix + '_' + _esc(tableId) + '_' + _esc(column.id);

    var html = '<div class="zdp_dm_column_row">';

    /* Target: anchor dot BEFORE content (left side) */
    if (isTarget) {
      html += '<div id="' + anchorId + '" class="zdp_dm_drag_indicator lyteConnectAnchorPoint"></div>';
    }

    html += '<div class="zdp_dm_column_content">';
    html += '<div class="zdp_dm_datatype_box ' + datatypeClass + '" data-column-id="' + _esc(column.id) + '"></div>';
    html += '<p class="zdp_dm_column_name">' + _esc(column.name) + '</p>';
    html += '</div>';

    if (column.isPrimaryKey) {
      html += '<div class="zdp_dm_tag zdp_dm_tag_pk">PK</div>';
    }

    /* Source: anchor dot AFTER content (right side) */
    if (!isTarget) {
      html += '<div id="' + anchorId + '" class="zdp_dm_drag_indicator lyteConnectAnchorPoint"></div>';
    }

    html += '</div>';
    return html;
  };

  /* ---- Defaults ---- */
  DataModelMappingLyteHelper.prototype._resolveDefaults = function (options) {
    return {
      container: options.container || null,
      lineType: options.lineType || 'line',
      connectorRadius: options.connectorRadius || 40,
      readonly: options.readonly !== false,
      canvasWrapper: options.canvasWrapper || null,
      onCreate: options.onCreate || null,
      onConnect: options.onConnect || null,
      onBeforeConnectionCreation: options.onBeforeConnectionCreation || null
    };
  };

  /* ---- Utility ---- */
  function _esc(s) {
    if (s == null) return '';
    return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; });
  }

  /* ---- Expose ---- */
  root.DataModelMappingLyteHelper = DataModelMappingLyteHelper;
})(window);

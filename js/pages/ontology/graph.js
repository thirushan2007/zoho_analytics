/* ============================================================
   graph.js — SVG renderer for the ontology graph
   Hand-placed nodes (coordinates live in ontology-model.js),
   directed edges with arrowheads + rotated predicate labels.
   The canvas is movable: drag nodes to rearrange (edges follow),
   drag empty space to pan, arrow keys nudge a focused node.
   A floating controls pill (bottom-right) adds auto arrange,
   fit to screen, and reset to 100%; scroll wheel zooms.
   Auto arrange computes an elliptical radial "snowflake" layout
   (hubs at the centre, BFS rings outward, degree-weighted wedges)
   and flies nodes to it — ported from zdf-proto's ontology-graph.
   ============================================================ */

import { icon } from '../../icons.js';
import { NODES } from './ontology-models.js';

/* Per-ontology view state (zoom + pan) kept for the session so leaving the
   canvas for another tab and coming back restores exactly where the user
   left off — same in-memory lifetime as the ontology store. */
const viewStateByOntology = new Map();

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/"/g, '"');

const round = (n) => Math.round(n * 100) / 100;

function edgeGeometry(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;

  /* Trim the line to the circle outlines; extra room at the head
     so the arrowhead clears the target node. */
  const x1 = from.x + ux * (from.r + 2);
  const y1 = from.y + uy * (from.r + 2);
  const x2 = to.x - ux * (to.r + 8);
  const y2 = to.y - uy * (to.r + 8);

  /* Predicate label sits just off the midpoint, rotated along the
     edge and kept upright on left-pointing edges. */
  let angle = Math.atan2(dy, dx) * (180 / Math.PI);
  if (angle > 90) angle -= 180;
  if (angle < -90) angle += 180;
  const lx = (x1 + x2) / 2 + -uy * 12;
  const ly = (y1 + y2) / 2 + ux * 12;

  /* Warning badge sits on the opposite side of the line from the label. */
  const bx = (x1 + x2) / 2 + uy * 16;
  const by = (y1 + y2) / 2 + -ux * 16;

  return { x1, y1, x2, y2, angle, lx, ly, bx, by };
}

function edgeHtml({ from, to, predicate, warning }, byId, idx) {
  const a = byId[from];
  const b = byId[to];
  if (!a || !b) return '';
  const g = edgeGeometry(a, b);
  return `
    <g class="ont-edge" data-from="${esc(from)}" data-to="${esc(to)}" data-edge-idx="${idx}"
       role="button" tabindex="0"
       aria-label="${esc(`${predicate}: ${a.label} to ${b.label} relationship. Activate to review and edit.`)}">
      <line class="ont-edge__hit"
            x1="${round(g.x1)}" y1="${round(g.y1)}"
            x2="${round(g.x2)}" y2="${round(g.y2)}" />
      <line class="ont-edge__line"
            x1="${round(g.x1)}" y1="${round(g.y1)}"
            x2="${round(g.x2)}" y2="${round(g.y2)}"
            marker-end="url(#ontArrow)" />
      <text class="ont-edge__label" text-anchor="middle"
            x="${round(g.lx)}" y="${round(g.ly)}"
            transform="rotate(${round(g.angle)} ${round(g.lx)} ${round(g.ly)})">${esc(predicate)}</text>
      ${warning ? `
        <g class="ont-edge__warn" transform="translate(${round(g.bx)} ${round(g.by)})" aria-hidden="true">
          <circle class="ont-edge__warn-dot" r="7" />
          <text class="ont-edge__warn-mark" text-anchor="middle" dominant-baseline="central">!</text>
        </g>` : ''}
    </g>`;
}

/* Node labels wrap to at most two lines inside the circle; the
   second line ellipsizes when the text would cross the border.
   ~7.5px per char at the 13px label size, line width ≈ 1.5r
   (the chord near the circle's vertical centre). */
const LABEL_LINE_HEIGHT = 15;
const LABEL_BASELINE_OFFSET = 4; /* baseline ≈ optical centre for 13px */

function wrappedLabelLines(label, r) {
  const max = Math.max(6, Math.floor((r * 1.5) / 7.5));
  const ellipsize = (s) => `${s.slice(0, Math.max(1, max - 1))}…`;
  const lines = [''];
  for (const word of String(label).split(/\s+/).filter(Boolean)) {
    const i = lines.length - 1;
    const candidate = lines[i] ? `${lines[i]} ${word}` : word;
    if (candidate.length <= max) {
      lines[i] = candidate;
    } else if (lines.length === 1 && lines[0]) {
      lines.push(word);
    } else if (!lines[0]) {
      lines[0] = ellipsize(word); /* single word longer than the line */
      break;
    } else {
      lines[i] = ellipsize(lines[i]); /* overflow past line 2 */
      break;
    }
  }
  return lines.map((l) => (l.length > max ? ellipsize(l) : l));
}

function nodeHtml(node) {
  const lines = wrappedLabelLines(node.label, node.r);
  const firstDy = LABEL_BASELINE_OFFSET - ((lines.length - 1) * LABEL_LINE_HEIGHT) / 2;
  /* Full-label tooltip only when the visible text was ellipsized. */
  const truncated = lines.some((l) => l.endsWith('…'));
  return `
    <g class="ont-node ont-node--${esc(node.source)}" data-node-id="${esc(node.id)}"
       transform="translate(${node.x} ${node.y})"
       role="button" tabindex="0"
       ${truncated ? `data-tooltip="${esc(node.label)}"` : ''}
       aria-label="${esc(`${node.label} — ${node.entityType} entity. Activate to view schema and data preview. Use arrow keys to move the node.`)}">
      <circle class="ont-node__circle" r="${node.r}" />
      <text class="ont-node__label" text-anchor="middle">${lines.map((line, i) => `
        <tspan x="0" dy="${i === 0 ? firstDy : LABEL_LINE_HEIGHT}">${esc(line)}</tspan>`).join('')}
      </text>
    </g>`;
}

export function renderGraph(nodes, edges) {
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  return `
    <svg class="ont-graph__svg" viewBox="0 0 1500 950" preserveAspectRatio="xMidYMid meet"
         role="group" aria-label="Customer 360 ontology graph">
      <defs>
        <marker id="ontArrow" viewBox="0 0 10 10" refX="8" refY="5"
                markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" class="ont-edge__arrow" />
        </marker>
      </defs>
      <g class="ont-graph__edges">${edges.map((e, i) => edgeHtml(e, byId, i)).join('')}</g>
      <g class="ont-graph__nodes">${nodes.map(nodeHtml).join('')}</g>
    </svg>`;
}

/* Floating canvas controls — dark pill pinned to the bottom-right of
   .ont-graph: auto arrange, fit to screen, reset to 100%. Zoom in/out
   is wired to the scroll wheel (see initGraph), so the pill stays at
   three actions. */
export function renderGraphControls() {
  const btn = (id, iconId, label) => `
    <button type="button" class="ont-graph-controls__btn" id="${id}"
            aria-label="${label}" data-tooltip="${label}">
      ${icon(iconId, { size: 16 })}
    </button>`;
  return `
    <div class="ont-graph-controls" role="toolbar" aria-label="Canvas controls">
      ${btn('ontAutoArrangeBtn', 'ZR-magicwand', 'Auto arrange')}
      ${btn('ontFitScreenBtn', 'ZR-autoFit', 'Fit to screen')}
      ${btn('ontZoomResetBtn', 'ZR-reset', 'Reset to 100%')}
    </div>`;
}

/** Update a predicate label in place (after a rename in the details pane). */
export function updateEdgeLabel(container, edgeIdx, label) {
  const text = container?.querySelector(`.ont-edge[data-edge-idx="${edgeIdx}"] .ont-edge__label`);
  if (text) text.textContent = label;
}

/** Wire node + edge selection and lineage highlight (mouse + keyboard).
    `ontologyId` scopes the saved zoom/pan so switching tabs restores the
    canvas exactly as it was left. */
export function initGraph(container, { onSelect, onSelectEdge, ontologyId } = {}) {
  if (!container) return;
  const svg = container.querySelector('.ont-graph__svg');
  const savedView = ontologyId ? viewStateByOntology.get(ontologyId) : null;
  const nodeEls = container.querySelectorAll('.ont-node');
  const edgeEls = container.querySelectorAll('.ont-edge');

  /* Adjacency from the rendered edges: node id → neighbor ids + edge els.
     Lineage is direction-agnostic — both upstream and downstream light up. */
  const neighbors = new Map();
  edgeEls.forEach((edgeEl) => {
    const { from, to } = edgeEl.dataset;
    if (!neighbors.has(from)) neighbors.set(from, { nodes: new Set(), edges: new Set() });
    if (!neighbors.has(to)) neighbors.set(to, { nodes: new Set(), edges: new Set() });
    neighbors.get(from).nodes.add(to);
    neighbors.get(from).edges.add(edgeEl);
    neighbors.get(to).nodes.add(from);
    neighbors.get(to).edges.add(edgeEl);
  });

  const clearHighlight = () => {
    svg?.classList.remove('is-highlighting');
    nodeEls.forEach((n) => n.classList.remove('is-lit'));
    edgeEls.forEach((e) => e.classList.remove('is-lit'));
  };

  const applyHighlight = (nodeIds, litEdges) => {
    clearHighlight();
    svg?.classList.add('is-highlighting');
    nodeEls.forEach((n) => {
      if (nodeIds.has(n.dataset.nodeId)) n.classList.add('is-lit');
    });
    litEdges.forEach((e) => e.classList.add('is-lit'));
  };

  /* Hovered node → 1-hop neighborhood */
  const highlightNode = (id) => {
    if (svg?.classList.contains('is-lineage-off')) return;
    const rel = neighbors.get(id);
    applyHighlight(
      new Set([id, ...(rel?.nodes ?? [])]),
      new Set(rel?.edges ?? []),
    );
  };

  /* Hovered edge → just the edge + its two endpoint nodes */
  const highlightEdge = (edgeEl) => {
    if (svg?.classList.contains('is-lineage-off')) return;
    applyHighlight(new Set([edgeEl.dataset.from, edgeEl.dataset.to]), new Set([edgeEl]));
  };

  const clearSelection = () => {
    nodeEls.forEach((n) => n.classList.remove('is-selected'));
    edgeEls.forEach((e) => e.classList.remove('is-selected'));
  };

  /* Set while the click that trails a drag is in flight — swallowed
     so releasing a drag never selects the node/edge under the cursor. */
  let suppressClick = false;

  const activate = (el, handler) => {
    el.addEventListener('click', () => {
      if (suppressClick) return;
      handler();
    });
    el.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handler();
      }
    });
  };

  nodeEls.forEach((el) => {
    activate(el, () => {
      clearSelection();
      el.classList.add('is-selected');
      onSelect?.(el.dataset.nodeId);
    });
    el.addEventListener('mouseenter', () => highlightNode(el.dataset.nodeId));
    el.addEventListener('mouseleave', clearHighlight);
    el.addEventListener('focus', () => highlightNode(el.dataset.nodeId));
    el.addEventListener('blur', clearHighlight);
  });

  edgeEls.forEach((el) => {
    activate(el, () => {
      clearSelection();
      el.classList.add('is-selected');
      onSelectEdge?.(Number(el.dataset.edgeIdx));
    });
    el.addEventListener('mouseenter', () => highlightEdge(el));
    el.addEventListener('mouseleave', clearHighlight);
    el.addEventListener('focus', () => highlightEdge(el));
    el.addEventListener('blur', clearHighlight);
  });

  /* ── Movability ───────────────────────────────────────────
     Drag a node to reposition it (connected edges follow);
     drag empty canvas to pan the viewBox; arrow keys nudge a
     focused node (Shift = bigger step). Positions write back
     into the canonical NODES so a re-render keeps the layout.
     No SVG on the empty canvas → nothing to wire. */
  if (!svg) return;
  const elById = new Map();
  const posById = new Map();
  nodeEls.forEach((el) => {
    const m = /translate\(\s*([-\d.]+)[ ,]([-\d.]+)\s*\)/.exec(el.getAttribute('transform') ?? '');
    if (!m) return;
    elById.set(el.dataset.nodeId, el);
    posById.set(el.dataset.nodeId, {
      x: Number(m[1]),
      y: Number(m[2]),
      r: Number(el.querySelector('.ont-node__circle')?.getAttribute('r')) || 0,
    });
  });

  const updateEdgeEl = (edgeEl) => {
    const a = posById.get(edgeEl.dataset.from);
    const b = posById.get(edgeEl.dataset.to);
    if (!a || !b) return;
    const g = edgeGeometry(a, b);
    edgeEl.querySelectorAll('.ont-edge__hit, .ont-edge__line').forEach((line) => {
      line.setAttribute('x1', round(g.x1));
      line.setAttribute('y1', round(g.y1));
      line.setAttribute('x2', round(g.x2));
      line.setAttribute('y2', round(g.y2));
    });
    const label = edgeEl.querySelector('.ont-edge__label');
    if (label) {
      label.setAttribute('x', round(g.lx));
      label.setAttribute('y', round(g.ly));
      label.setAttribute('transform', `rotate(${round(g.angle)} ${round(g.lx)} ${round(g.ly)})`);
    }
    const warn = edgeEl.querySelector('.ont-edge__warn');
    if (warn) warn.setAttribute('transform', `translate(${round(g.bx)} ${round(g.by)})`);
  };

  const persistPos = (id) => {
    const node = NODES.find((n) => n.id === id);
    const p = posById.get(id);
    if (node && p) {
      node.x = round(p.x);
      node.y = round(p.y);
    }
  };

  const moveNodeTo = (id, x, y) => {
    const p = posById.get(id);
    const el = elById.get(id);
    if (!p || !el) return;
    p.x = x;
    p.y = y;
    el.setAttribute('transform', `translate(${round(x)} ${round(y)})`);
    (neighbors.get(id)?.edges ?? []).forEach(updateEdgeEl);
  };

  const svgPoint = (e) =>
    new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());

  let drag = null; /* { kind: 'node' | 'pan', moved, … } */

  nodeEls.forEach((el) => {
    el.addEventListener('pointerdown', (e) => {
      /* No node drag while an auto-arrange flight is writing positions. */
      if (e.button !== 0 || !posById.has(el.dataset.nodeId) || arrangeAnim) return;
      const pt = svgPoint(e);
      const p = posById.get(el.dataset.nodeId);
      drag = {
        kind: 'node', id: el.dataset.nodeId, el,
        startX: pt.x, startY: pt.y, baseX: p.x, baseY: p.y,
        moved: false,
      };
      /* Capture on the node itself, not the svg: capturing on the svg
         retargets pointerup there, so the trailing click lands on the
         press/release common ancestor (the svg) and the node's click
         handler never fires — selection and the details pane break.
         Move/up events still bubble node → svg for the drag handlers. */
      el.setPointerCapture(e.pointerId);
    });
    /* Keyboard move — arrows nudge, Shift-arrow jumps. */
    el.addEventListener('keydown', (event) => {
      const step = event.shiftKey ? 25 : 5;
      const delta = {
        ArrowLeft: [-step, 0], ArrowRight: [step, 0],
        ArrowUp: [0, -step], ArrowDown: [0, step],
      }[event.key];
      if (!delta) return;
      event.preventDefault();
      const p = posById.get(el.dataset.nodeId);
      if (!p) return;
      moveNodeTo(el.dataset.nodeId, p.x + delta[0], p.y + delta[1]);
      persistPos(el.dataset.nodeId);
    });
  });

  svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('.ont-node, .ont-edge')) return;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    drag = {
      kind: 'pan',
      startClientX: e.clientX, startClientY: e.clientY,
      vbX: svg.viewBox.baseVal.x, vbY: svg.viewBox.baseVal.y,
      scaleX: 1 / ctm.a, scaleY: 1 / ctm.d,
      moved: false,
    };
    svg.setPointerCapture(e.pointerId);
  });

  svg.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (drag.kind === 'node') {
      const pt = svgPoint(e);
      const dx = pt.x - drag.startX;
      const dy = pt.y - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) < 4) return;
      if (!drag.moved) drag.el.classList.add('is-dragging');
      drag.moved = true;
      moveNodeTo(drag.id, drag.baseX + dx, drag.baseY + dy);
      return;
    }
    const dx = (e.clientX - drag.startClientX) * drag.scaleX;
    const dy = (e.clientY - drag.startClientY) * drag.scaleY;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    svg.classList.add('is-panning');
    svg.viewBox.baseVal.x = drag.vbX - dx;
    svg.viewBox.baseVal.y = drag.vbY - dy;
    persistViewState();
  });

  const endDrag = () => {
    if (!drag) return;
    if (drag.moved) {
      if (drag.kind === 'node') {
        drag.el.classList.remove('is-dragging');
        persistPos(drag.id);
      }
      svg.classList.remove('is-panning');
      /* Swallow the click trailing the drag so it doesn't select. */
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
    }
    drag = null;
  };
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);

  /* ── Zoom & auto-arrange controls ─────────────────────────
     The pill (renderGraphControls) sits inside the same
     container. Zoom scales the viewBox — 100% is the base
     1500 × 950 box, clamped between 20% and 400%. Scroll
     zooms around the cursor; fit / reset animate. */
  const BASE_VB = { x: 0, y: 0, w: 1500, h: 950 };
  const VB_ASPECT = BASE_VB.h / BASE_VB.w;
  const MIN_VB_W = BASE_VB.w / 4;   /* 400% */
  const MAX_VB_W = BASE_VB.w / 0.2; /* 20% */
  const clampVbW = (w) => Math.min(MAX_VB_W, Math.max(MIN_VB_W, w));

  /* factor > 1 zooms in. The focal point (SVG coords) stays
     stationary on screen; defaults to the viewBox centre. */
  const zoomBy = (factor, focal) => {
    const v = svg.viewBox.baseVal;
    const w = clampVbW(v.width / factor);
    const s = w / v.width;
    const fx = focal?.x ?? v.x + v.width / 2;
    const fy = focal?.y ?? v.y + v.height / 2;
    v.x = fx - (fx - v.x) * s;
    v.y = fy - (fy - v.y) * s;
    v.width = w;
    v.height = w * VB_ASPECT;
  };

  let vbAnim = null;
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t);
  const animateViewBox = (target, duration = 280) => {
    if (vbAnim) cancelAnimationFrame(vbAnim);
    const v = svg.viewBox.baseVal;
    const from = { x: v.x, y: v.y, w: v.width };
    const t0 = performance.now();
    const step = (now) => {
      const t = easeInOut(Math.min(1, (now - t0) / duration));
      const w = from.w + (target.w - from.w) * t;
      v.x = from.x + (target.x - from.x) * t;
      v.y = from.y + (target.y - from.y) * t;
      v.width = w;
      v.height = w * VB_ASPECT;
      vbAnim = t < 1 ? requestAnimationFrame(step) : null;
      if (t >= 1) persistViewState();
    };
    vbAnim = requestAnimationFrame(step);
  };

  const resetZoom = () => animateViewBox({ x: BASE_VB.x, y: BASE_VB.y, w: BASE_VB.w });

  /* Frame every node (padded, centred). The 400% clamp keeps a
     tiny graph from blowing up; the aspect correction keeps the
     padded bounding box fully inside the letterboxed viewBox. */
  const fitToScreen = (duration = 280) => {
    if (!posById.size) return;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    posById.forEach(({ x, y, r }) => {
      minX = Math.min(minX, x - r);
      minY = Math.min(minY, y - r);
      maxX = Math.max(maxX, x + r);
      maxY = Math.max(maxY, y + r);
    });
    const PAD = 80;
    const w = clampVbW(Math.max(maxX - minX + PAD * 2, (maxY - minY + PAD * 2) / VB_ASPECT));
    animateViewBox({
      x: (minX + maxX) / 2 - w / 2,
      y: (minY + maxY) / 2 - (w * VB_ASPECT) / 2,
      w,
    }, duration);
  };

  /* Restore the last view for this ontology, or fit the graph on first
     load — before any pan/zoom listeners attach. */
  const applyViewState = () => {
    if (savedView) {
      const v = svg.viewBox.baseVal;
      v.x = savedView.x;
      v.y = savedView.y;
      v.width = savedView.w;
      v.height = savedView.w * VB_ASPECT;
    } else {
      fitToScreen(0);
    }
  };
  applyViewState();

  /* Persist the current viewBox whenever it changes (pan / zoom / fit /
     arrange) so a later tab switch restores it verbatim. */
  const persistViewState = () => {
    if (!ontologyId) return;
    const v = svg.viewBox.baseVal;
    viewStateByOntology.set(ontologyId, { x: v.x, y: v.y, w: v.width });
  };

  /* Scroll to zoom — instant (no animation) so the cursor anchor
     never lags. Skipped mid-drag so a pan / node move can't jump. */
  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (drag) return;
    if (vbAnim) {
      cancelAnimationFrame(vbAnim);
      vbAnim = null;
    }
    zoomBy(Math.exp(-e.deltaY * 0.0022), svgPoint(e));
    persistViewState();
  }, { passive: false });

  /* Auto arrange — elliptical "snowflake": hubs at the centre, depth
     rings spread outward by BFS distance with a horizontal bias so
     wide screens fill first. Component galaxies stay separated;
     isolates orbit the outer rim. Positions are computed exactly,
     then animated over. Ported from zdf-proto ontology-graph.js. */
  let arrangeAnim = null;
  const autoArrange = () => {
    const ids = [...posById.keys()];
    if (ids.length < 2 || arrangeAnim) return;

    /* Adjacency (direction-agnostic). */
    const nbrs = new Map(ids.map((id) => [id, new Set()]));
    edgeEls.forEach((el) => {
      const { from, to } = el.dataset;
      if (nbrs.has(from) && nbrs.has(to)) {
        nbrs.get(from).add(to);
        nbrs.get(to).add(from);
      }
    });

    /* Connected components (direction-agnostic). */
    const compOf = new Map();
    const comps = [];
    ids.forEach((id) => {
      if (compOf.has(id)) return;
      const stack = [id];
      const comp = [];
      compOf.set(id, comps.length);
      while (stack.length) {
        const cur = stack.pop();
        comp.push(cur);
        (nbrs.get(cur) ?? []).forEach((nid) => {
          if (!compOf.has(nid)) {
            compOf.set(nid, comps.length);
            stack.push(nid);
          }
        });
      }
      comps.push(comp);
    });
    /* Biggest component at the centre; smaller galaxies + isolates orbit it. */
    comps.sort((a, b) => b.length - a.length);

    const cx = BASE_VB.w / 2;
    const cy = BASE_VB.h / 2;
    const pos = new Map();
    const spokes = [];
    let maxDepth = 0;

    comps.forEach((comp) => {
      /* BFS tree from the highest-degree node — the snowflake's hub. */
      let hub = comp[0];
      comp.forEach((id) => {
        if ((nbrs.get(id)?.size ?? 0) > (nbrs.get(hub)?.size ?? 0)) hub = id;
      });
      const depth = new Map([[hub, 0]]);
      const parent = new Map([[hub, null]]);
      const queue = [hub];
      for (let qi = 0; qi < queue.length; qi++) {
        const id = queue[qi];
        (nbrs.get(id) ?? []).forEach((nid) => {
          if (!depth.has(nid)) {
            depth.set(nid, depth.get(id) + 1);
            parent.set(nid, id);
            queue.push(nid);
          }
        });
      }
      comp.forEach((id) => { maxDepth = Math.max(maxDepth, depth.get(id)); });
      spokes.push({ comp, hub, depth, parent });
    });

    /* Ring pitch: wide enough for the biggest circles plus a label gap. */
    const maxR = ids.reduce((m, id) => Math.max(m, posById.get(id)?.r ?? 58), 58);
    const RING_STEP = maxR * 2 + 90;
    /* Horizontal stretch matching the viewBox aspect — rings are ellipses
       that fill landscape screens before growing vertically. */
    const ASPECT_X = 1 / VB_ASPECT;

    /* Recursively fan a subtree into its parent's angular wedge — wider
       wedges for higher-degree branches, like arms of a flake. */
    const placeBranch = (sp, id, a0, a1) => {
      const kids = sp.comp.filter((k) => sp.parent.get(k) === id);
      const d = sp.depth.get(id);
      const r = d * RING_STEP;
      const mid = (a0 + a1) / 2;
      pos.set(id, {
        x: cx + r * ASPECT_X * Math.cos(mid),
        y: cy + r * Math.sin(mid),
        r: posById.get(id)?.r ?? 58,
      });
      let a = a0;
      const weight = (k) => 1 + (nbrs.get(k)?.size ?? 0);
      const total = kids.reduce((s, k) => s + weight(k), 0) || 1;
      kids.forEach((k) => {
        const w = (a1 - a0) * (weight(k) / total);
        placeBranch(sp, k, a, a + w);
        a += w;
      });
    };

    spokes.forEach((sp, ci) => {
      if (ci === 0) {
        placeBranch(sp, sp.hub, -Math.PI / 2, Math.PI * 1.5);
      } else {
        /* Small components get a compact wedge on the outer rim. */
        const slot = (Math.PI * 2) / spokes.length;
        const a0 = -Math.PI / 2 + slot * ci + slot * 0.15;
        placeBranch(sp, sp.hub, a0, a0 + slot * 0.7);
        const dShift = (maxDepth + 1) * RING_STEP + maxR * 2;
        sp.comp.forEach((id) => {
          const p = pos.get(id);
          p.x += dShift * ASPECT_X * Math.cos(a0 + slot * 0.35) - cx;
          p.y += dShift * Math.sin(a0 + slot * 0.35) - cy;
        });
      }
    });

    /* Overlap cleanup: short pairwise repulsion, edges hold via the flight. */
    for (let it = 0; it < 40; it++) {
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          const a = pos.get(ids[i]);
          const b = pos.get(ids[j]);
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let d = Math.hypot(dx, dy);
          const want = a.r + b.r + 26;
          if (d >= want) continue;
          if (d < 1) {
            dx = Math.random() - 0.5;
            dy = Math.random() - 0.5;
            d = 1;
          }
          const push = (((want - d) / 2) * 0.6);
          a.x -= (dx / d) * push;
          a.y -= (dy / d) * push;
          b.x += (dx / d) * push;
          b.y += (dy / d) * push;
        }
      }
    }

    const start = new Map(ids.map((id) => [id, { ...posById.get(id) }]));
    const t0 = performance.now();
    const step = (now) => {
      const t = easeInOut(Math.min(1, (now - t0) / 450));
      ids.forEach((id) => {
        const s = start.get(id);
        const tgt = pos.get(id);
        moveNodeTo(id, s.x + (tgt.x - s.x) * t, s.y + (tgt.y - s.y) * t);
      });
      if (t < 1) {
        arrangeAnim = requestAnimationFrame(step);
      } else {
        arrangeAnim = null;
        ids.forEach(persistPos);
        fitToScreen(300);
      }
    };
    arrangeAnim = requestAnimationFrame(step);
  };

  container.querySelector('#ontAutoArrangeBtn')?.addEventListener('click', autoArrange);
  container.querySelector('#ontFitScreenBtn')?.addEventListener('click', () => fitToScreen());
  container.querySelector('#ontZoomResetBtn')?.addEventListener('click', resetZoom);
}

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { svgPathBbox } from 'svg-path-bbox';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '../..');

export const TIERS = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
};

export const LOGO_TIER_FILES = new Set([
  'emptyStates.svg',
  'logo.svg',
  'ZALogos.svg',
  'Whatsnew6000.svg',
  'paymentOverdue.svg',
  'paymentOverdueDark.svg',
  'accessDenied.svg',
  'accessDeniedDark.svg',
  'noEmailSchedule.svg',
  'noEmailScheduleDark.svg',
  'otherBIIntegrations.svg',
  'thirdPartyServices.svg',
  'onpremiseIcons.svg',
  'footerIcons.svg',
  'apluscloud.svg',
  'calendarf.svg',
  'klaviyof.svg',
  'ImageEditor-Icons.svg',
  'createOrAddData.svg',
  'zaCatalogIcons.svg',
]);

export const STANDALONE_DOMAIN_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)+\.svg$/;

export function loadRegistry() {
  const registryPath = path.join(ROOT, 'data/icon-registry.json');
  if (!fs.existsSync(registryPath)) return {};
  return JSON.parse(fs.readFileSync(registryPath, 'utf8'));
}

export function registryByFile(registry) {
  const map = new Map();
  for (const [key, entry] of Object.entries(registry)) {
    if (entry.file) map.set(entry.file.replace(/\\/g, '/'), { key, entry });
  }
  return map;
}

export function registryBySymbol(registry) {
  const map = new Map();
  for (const [id, entry] of Object.entries(registry)) {
    if (!id.startsWith('file:')) map.set(id, entry);
  }
  return map;
}

export function parseViewBox(viewBox) {
  if (!viewBox) return null;
  const parts = viewBox.trim().split(/[\s,]+/).map(Number);
  if (parts.length !== 4 || parts.some(Number.isNaN)) return null;
  return { x: parts[0], y: parts[1], w: parts[2], h: parts[3] };
}

export function tierFromMaxDim(maxDim) {
  if (maxDim <= TIERS.xs) return 'xs';
  if (maxDim <= TIERS.sm) return 'sm';
  if (maxDim <= TIERS.md) return 'md';
  if (maxDim <= TIERS.lg) return 'lg';
  if (maxDim <= TIERS.xl) return 'xl';
  return 'logo';
}

export function tierSize(tier) {
  if (tier === 'logo') return null;
  return TIERS[tier] ?? null;
}

export function inferTierFromViewBox(viewBox, { forceLogo = false } = {}) {
  const vb = parseViewBox(viewBox);
  if (!vb) return 'sm';
  if (forceLogo) return 'logo';
  const maxDim = Math.max(vb.w, vb.h);
  const aspect = Math.max(vb.w, vb.h) / Math.min(vb.w, vb.h);
  if (aspect > 1.35 || maxDim > TIERS.xl) return 'logo';
  return tierFromMaxDim(maxDim);
}

export function slugFromId(id) {
  const base = id.replace(/^(ZR|ZA|DT|ZIA)-/i, '');
  return base
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/_/g, '-')
    .toLowerCase();
}

export function deriveNameFromFilename(filePath) {
  const base = path.basename(filePath, '.svg');
  if (base.includes('-')) return base;
  return base.toLowerCase();
}

export function isLogoContext(filePath, spriteFileName = '') {
  const rel = filePath.replace(/\\/g, '/');
  if (rel.includes('/import/')) return true;
  if (spriteFileName && LOGO_TIER_FILES.has(spriteFileName)) return true;
  return false;
}

function expandRect(x, y, w, h, bbox) {
  const x2 = x + w;
  const y2 = y + h;
  if (!bbox) return { minX: x, minY: y, maxX: x2, maxY: y2 };
  return {
    minX: Math.min(bbox.minX, x),
    minY: Math.min(bbox.minY, y),
    maxX: Math.max(bbox.maxX, x2),
    maxY: Math.max(bbox.maxY, y2),
  };
}

function numAttr(el, name, fallback = 0) {
  const v = parseFloat(el.getAttribute(name));
  return Number.isFinite(v) ? v : fallback;
}

export function computeContentBBox(svgMarkup, fallbackViewBox) {
  let bbox = null;
  const pathRe = /<path\b[^>]*\bd="([^"]+)"/gi;
  let match;
  while ((match = pathRe.exec(svgMarkup)) !== null) {
    try {
      const pb = svgPathBbox(match[1]);
      bbox = expandRect(pb[0], pb[1], pb[2] - pb[0], pb[3] - pb[1], bbox);
    } catch {
      /* skip invalid path */
    }
  }

  const rectRe = /<rect\b[^>]*>/gi;
  while ((match = rectRe.exec(svgMarkup)) !== null) {
    const tag = match[0];
    const x = parseFloat(/x="([^"]+)"/.exec(tag)?.[1] ?? '0');
    const y = parseFloat(/y="([^"]+)"/.exec(tag)?.[1] ?? '0');
    const w = parseFloat(/width="([^"]+)"/.exec(tag)?.[1] ?? '0');
    const h = parseFloat(/height="([^"]+)"/.exec(tag)?.[1] ?? '0');
    bbox = expandRect(x, y, w, h, bbox);
  }

  const circleRe = /<circle\b[^>]*>/gi;
  while ((match = circleRe.exec(svgMarkup)) !== null) {
    const tag = match[0];
    const cx = parseFloat(/cx="([^"]+)"/.exec(tag)?.[1] ?? '0');
    const cy = parseFloat(/cy="([^"]+)"/.exec(tag)?.[1] ?? '0');
    const r = parseFloat(/r="([^"]+)"/.exec(tag)?.[1] ?? '0');
    bbox = expandRect(cx - r, cy - r, r * 2, r * 2, bbox);
  }

  const lineRe = /<line\b[^>]*>/gi;
  while ((match = lineRe.exec(svgMarkup)) !== null) {
    const tag = match[0];
    const x1 = parseFloat(/x1="([^"]+)"/.exec(tag)?.[1] ?? '0');
    const y1 = parseFloat(/y1="([^"]+)"/.exec(tag)?.[1] ?? '0');
    const x2 = parseFloat(/x2="([^"]+)"/.exec(tag)?.[1] ?? '0');
    const y2 = parseFloat(/y2="([^"]+)"/.exec(tag)?.[1] ?? '0');
    bbox = expandRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1), bbox);
  }

  if (!bbox && fallbackViewBox) {
    const vb = parseViewBox(fallbackViewBox);
    if (vb) bbox = { minX: vb.x, minY: vb.y, maxX: vb.x + vb.w, maxY: vb.y + vb.h };
  }

  if (!bbox) return null;
  return {
    minX: bbox.minX,
    minY: bbox.minY,
    width: bbox.maxX - bbox.minX,
    height: bbox.maxY - bbox.minY,
  };
}

export function fitTransform(bbox, tierSizePx, padding = 1) {
  if (!bbox || bbox.width <= 0 || bbox.height <= 0) {
    return { scale: 1, tx: padding, ty: padding };
  }
  const inner = tierSizePx - padding * 2;
  const scale = Math.min(inner / bbox.width, inner / bbox.height);
  const tx = (tierSizePx - bbox.width * scale) / 2 - bbox.minX * scale;
  const ty = (tierSizePx - bbox.height * scale) / 2 - bbox.minY * scale;
  return { scale, tx, ty };
}

export function monochromeSvgColors(svg) {
  const parts = svg.split(/(<defs[\s\S]*?<\/defs>)/gi);
  return parts
    .map((part, i) => {
      if (/^<defs/i.test(part)) return part;
      return part
        .replace(/\bfill="#[^"]+"/gi, 'fill="currentColor"')
        .replace(/\bstroke="#[^"]+"/gi, 'stroke="currentColor"');
    })
    .join('');
}

export function stripFigmaAttrs(markup) {
  return markup
    .replace(/\sstyle="display:\s*block;?"/gi, '')
    .replace(/\sstyle="position:absolute;width:0;height:0;overflow:hidden"/gi, '')
    .replace(/\spreserveAspectRatio="none"/gi, '')
    .replace(/\soverflow="visible"/gi, '')
    .replace(/\swidth="100%"/gi, '')
    .replace(/\sheight="100%"/gi, '')
    .replace(/\swidth="[\d.]+"/gi, '')
    .replace(/\sheight="[\d.]+"/gi, '')
    .replace(/\sid="(?:Vector|Group[^"]*|Path[^"]*|Ellipse[^"]*)"/gi, '')
    .replace(/fill="var\(--fill-0,\s*[^"]+\)"/gi, 'fill="currentColor"')
    .replace(/stroke="var\(--stroke-0,\s*[^"]+\)"/gi, 'stroke="currentColor"')
    .replace(/fill="#(?:006AFF|494949|000000|000|black)"/gi, 'fill="currentColor"')
    .replace(/stroke="#(?:006AFF|494949|000000|000|black)"/gi, 'stroke="currentColor"')
    .replace(/\bfill="#000"/gi, 'fill="currentColor"')
    .replace(/\bstroke="#000"/gi, 'stroke="currentColor"');
}

export function walkSvgFiles(dir = path.join(ROOT, 'images')) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  function walk(current) {
    for (const name of fs.readdirSync(current)) {
      const full = path.join(current, name);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) walk(full);
      else if (name.endsWith('.svg')) out.push(full);
    }
  }
  walk(dir);
  return out.sort();
}

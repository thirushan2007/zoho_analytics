#!/usr/bin/env node
/**
 * normalize-icons.mjs — Batch-align SVG icons to tier grid + semantic annotation
 *
 * Usage:
 *   node scripts/normalize-icons.mjs --dry-run
 *   node scripts/normalize-icons.mjs --path images/za-ds
 *   node scripts/normalize-icons.mjs --path images/icons/sideNavBarIcons.svg
 *   node scripts/normalize-icons.mjs --all-sprites
 *   node scripts/normalize-icons.mjs --all
 */
import fs from 'node:fs';
import path from 'node:path';
import { optimize } from 'svgo';
import {
  ROOT,
  computeContentBBox,
  fitTransform,
  inferTierFromViewBox,
  isLogoContext,
  loadRegistry,
  registryByFile,
  registryBySymbol,
  slugFromId,
  monochromeSvgColors,
  stripFigmaAttrs,
  tierSize,
  walkSvgFiles,
} from './lib/icon-utils.mjs';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const allSprites = args.includes('--all-sprites');
const all = args.includes('--all');
const pathIdx = args.indexOf('--path');
const tierOverride = args.includes('--tier') ? args[args.indexOf('--tier') + 1] : null;

const registry = loadRegistry();
const byFile = registryByFile(registry);
const bySymbol = registryBySymbol(registry);

const PROTO_SPRITES = [
  'sideNavBarIcons.svg', 'commonIcons.svg', 'baseIcons.svg', 'shellIcons.svg',
  'navBarIcons.svg', 'zaCommonIcons.svg', 'ZALogos.svg', 'zaExplorerIcons.svg',
  'ProfileSlider.svg', 'datatype.svg', 'chartchooser.svg', 'zaZiaCopilot.svg',
  'logo.svg', 'emptyStates.svg', 'dialogueIcons.svg',
];

function rel(p) {
  return path.relative(ROOT, p).replace(/\\/g, '/');
}

function svgoClean(svg, { sprite = false } = {}) {
  try {
    const plugins = sprite
      ? [
          { name: 'preset-default', params: { overrides: { removeHiddenElems: false, removeEmptyContainers: false } } },
          { name: 'removeViewBox', active: false },
          { name: 'removeTitle', active: false },
        ]
      : [
          'preset-default',
          { name: 'removeViewBox', active: false },
          { name: 'removeTitle', active: false },
        ];
    const { data } = optimize(svg, { multipass: !sprite, plugins });
    if (sprite && (!data || !/<symbol\b/i.test(data))) return svg;
    return data || svg;
  } catch {
    return svg;
  }
}

function metaForSymbol(id, spriteName) {
  const entry = bySymbol.get(id) ?? {};
  const name = entry.name ?? slugFromId(id);
  const label = entry.label ?? name.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const category = entry.category ?? 'action';
  return { name, label, category, tier: entry.tier };
}

function metaForFile(filePath) {
  const r = rel(filePath);
  const entry = byFile.get(r)?.entry;
  if (entry) return { name: entry.name, label: entry.label, category: entry.category, tier: entry.tier };
  const base = path.basename(filePath, '.svg');
  const name = base.includes('-') ? base : base.toLowerCase();
  return {
    name,
    label: name.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    category: filePath.includes('/import/') ? 'logo' : 'action',
    tier: filePath.includes('/import/') ? 'logo' : 'sm',
  };
}

function injectMetaAttrs(openTag, meta) {
  let tag = openTag
    .replace(/\sdata-za-name="[^"]*"/g, '')
    .replace(/\sdata-za-label="[^"]*"/g, '')
    .replace(/\sdata-za-category="[^"]*"/g, '');
  tag = tag.replace(/\/?>$/, '');
  return `${tag} data-za-name="${meta.name}" data-za-label="${meta.label}" data-za-category="${meta.category}">`;
}

function normalizeInnerContent(inner, tier, viewBox, { logo = false } = {}) {
  let body = stripFigmaAttrs(inner);
  body = body.replace(/<title>[\s\S]*?<\/title>/gi, '');

  if (logo) {
    return { inner: body, viewBox: viewBox ?? '0 0 24 24' };
  }

  const size = tierSize(tierOverride ?? tier);
  if (!size) return { inner: body, viewBox: viewBox ?? '0 0 24 24' };

  const bbox = computeContentBBox(body, viewBox);
  const { scale, tx, ty } = fitTransform(bbox, size, 1);
  const wrapped = `<g transform="translate(${tx.toFixed(3)} ${ty.toFixed(3)}) scale(${scale.toFixed(6)})">${body}</g>`;
  return { inner: wrapped, viewBox: `0 0 ${size} ${size}` };
}

function normalizeStandalone(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const meta = metaForFile(filePath);
  const logo = meta.tier === 'logo' || isLogoContext(filePath);
  const vbMatch = raw.match(/viewBox="([^"]+)"/);
  const tier = tierOverride ?? meta.tier ?? inferTierFromViewBox(vbMatch?.[1], { forceLogo: logo });

  const innerMatch = raw.match(/<svg\b[^>]*>([\s\S]*)<\/svg>/i);
  if (!innerMatch) return null;

  const { inner, viewBox } = normalizeInnerContent(innerMatch[1], tier, vbMatch?.[1], { logo });
  const title = `<title>${meta.label}</title>`;
  const open = injectMetaAttrs(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="none" preserveAspectRatio="xMidYMid meet"`,
    meta,
  );
  let svg = `${open}${title}${inner}</svg>`;
  if (!logo) svg = monochromeSvgColors(svg);
  svg = svgoClean(svg);
  return svg;
}

const fitSprites = args.includes('--fit');

function normalizeSpriteFile(filePath) {
  const spriteName = path.basename(filePath);
  const logoFile = isLogoContext(filePath, spriteName);
  let content = fs.readFileSync(filePath, 'utf8');
  content = stripFigmaAttrs(content);

  content = content.replace(/<symbol\b([^>]*)>([\s\S]*?)<\/symbol>/gi, (full, attrs, inner) => {
    try {
      const id = /id="([^"]+)"/.exec(attrs)?.[1];
      if (!id) return full;

      const meta = metaForSymbol(id, spriteName);
      const vb = /viewBox="([^"]+)"/.exec(attrs)?.[1];
      const tier = tierOverride ?? meta.tier ?? inferTierFromViewBox(vb, { forceLogo: logoFile });
      const logo = logoFile || tier === 'logo';

      let newInner = inner;
      let viewBox = vb ?? '0 0 16 16';
      if (fitSprites && !logo) {
        const fitted = normalizeInnerContent(inner, tier, vb, { logo });
        newInner = fitted.inner;
        viewBox = fitted.viewBox;
      }

      const title = logo ? '' : `<title>${meta.label}</title>`;
      const cleanAttrs = attrs
        .replace(/\sviewBox="[^"]*"/, '')
        .replace(/\sdata-za-name="[^"]*"/g, '')
        .replace(/\sdata-za-label="[^"]*"/g, '')
        .replace(/\sdata-za-category="[^"]*"/g, '');

      const open = injectMetaAttrs(`<symbol${cleanAttrs} viewBox="${viewBox}"`, meta);
      return `${open}${title}${newInner}</symbol>`;
    } catch {
      return full;
    }
  });

  if (!/xmlns=/.test(content)) {
    content = content.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  if (!/aria-hidden=/.test(content)) {
    content = content.replace(
      /<svg\b([^>]*)>/,
      '<svg$1 aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">',
    );
  }

  return svgoClean(content, { sprite: true });
}

function writeFile(filePath, data) {
  if (dryRun) {
    console.log('[dry-run]', rel(filePath));
    return;
  }
  fs.writeFileSync(filePath, data, 'utf8');
  console.log('updated', rel(filePath));
}

function collectTargets() {
  if (pathIdx >= 0) {
    const p = path.resolve(ROOT, args[pathIdx + 1]);
    if (fs.statSync(p).isDirectory()) return walkSvgFiles(p);
    return [p];
  }
  if (all) return walkSvgFiles();
  if (allSprites) return walkSvgFiles(path.join(ROOT, 'images/icons'));
  return [
    ...walkSvgFiles(path.join(ROOT, 'images/za-ds')),
    ...walkSvgFiles(path.join(ROOT, 'images/dashboard-editor')),
    ...walkSvgFiles(path.join(ROOT, 'images/import')),
    ...PROTO_SPRITES.map((f) => path.join(ROOT, 'images/icons', f)),
  ].filter((p) => fs.existsSync(p));
}

let count = 0;
for (const filePath of collectTargets()) {
  try {
    const isSprite = rel(filePath).startsWith('images/icons/');
    const out = isSprite ? normalizeSpriteFile(filePath) : normalizeStandalone(filePath);
    if (out != null && out !== '') {
      writeFile(filePath, out);
      count += 1;
    }
  } catch (err) {
    console.error('failed', rel(filePath), err.message);
  }
}

console.log(`Done — ${count} file(s)${dryRun ? ' (dry-run)' : ''}.`);

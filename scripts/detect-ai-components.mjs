#!/usr/bin/env node
/**
 * detect-ai-components.mjs
 *
 * Detects component files that belong in AI Design Components staging
 * (especially useful while merging). Never touches pages/ or js/pages/.
 *
 * Usage:
 *   node scripts/detect-ai-components.mjs
 *   node scripts/detect-ai-components.mjs --base origin/default
 *   node scripts/detect-ai-components.mjs --base origin/default --move
 *
 * Exit codes: 0 = nothing to do / success; 1 = candidates found (detect-only);
 *             2 = error
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

/** Official product DS + shell — never auto-stage these */
const CORE_JS = new Set([
  'a11y', 'alert', 'button', 'card', 'checkbox', 'color-picker',
  'create-panel', 'dashboard-panel', 'data-panel', 'dialog', 'feedback',
  'filter-pane', 'index', 'input', 'link', 'module-panel-state', 'note',
  'notification', 'popup-menu', 'profile-menu', 'radio', 'reports-panel',
  'ribbon', 'right-pane', 'side-pane', 'sidebar', 'slider', 'status',
  'table', 'tabs', 'tag', 'toggle', 'token-field', 'tooltip', 'topbar',
  'tree-panel', 'truncate-tooltip', 'widget', 'wizard',
]);

const CORE_CSS = new Set([
  ...CORE_JS,
  'colors', 'font', 'spacing', 'themes', 'typography',
]);

const args = process.argv.slice(2);
const move = args.includes('--move');
const baseIdx = args.indexOf('--base');
const base = baseIdx >= 0 ? args[baseIdx + 1] : null;

function listDir(rel, ext) {
  const dir = path.join(ROOT, rel);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith(ext) && !f.startsWith('.'))
    .map((f) => f.slice(0, -ext.length));
}

function gitAddedSince(baseRef) {
  try {
    const out = execSync(
      `git diff --name-only --diff-filter=A ${baseRef}...HEAD`,
      { cwd: ROOT, encoding: 'utf8' },
    );
    return out.split('\n').map((s) => s.trim()).filter(Boolean);
  } catch {
    return null;
  }
}

function basenameNoExt(filePath) {
  return path.basename(filePath).replace(/\.(js|css)$/, '');
}

function collectCandidatesFromTree() {
  const js = listDir('js/components', '.js').filter((n) => !CORE_JS.has(n));
  const css = listDir('css/za-design-system', '.css').filter((n) => !CORE_CSS.has(n));
  const names = new Set([...js, ...css]);
  return [...names].sort().map((name) => ({
    name,
    js: js.includes(name) ? `js/components/${name}.js` : null,
    css: css.includes(name) ? `css/za-design-system/${name}.css` : null,
    source: 'not-in-core-allowlist',
  }));
}

function collectCandidatesFromDiff(added) {
  const byName = new Map();
  for (const file of added) {
    if (file.startsWith('pages/') || file.startsWith('js/pages/')) continue;
    let name = null;
    let kind = null;
    if (file.startsWith('js/components/') && file.endsWith('.js')) {
      name = basenameNoExt(file);
      if (CORE_JS.has(name)) continue;
      kind = 'js';
    } else if (file.startsWith('css/za-design-system/') && file.endsWith('.css')) {
      name = basenameNoExt(file);
      if (CORE_CSS.has(name)) continue;
      kind = 'css';
    } else {
      continue;
    }
    const row = byName.get(name) || { name, js: null, css: null, source: `diff-vs-${base}` };
    row[kind] = file;
    byName.set(name, row);
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
}

function listStagedAi() {
  return listDir('ai-design-components/js', '.js');
}

function readText(rel) {
  const p = path.join(ROOT, rel);
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
}

function wiringGaps(name) {
  const gaps = [];
  const indexHtml = readText('index.html');
  const pageJs = readText('pages/ai-design-components.js');
  const cssRel = `ai-design-components/css/${name}.css`;
  const jsRel = `ai-design-components/js/${name}.js`;

  if (!fs.existsSync(path.join(ROOT, jsRel))) {
    gaps.push(`Missing helper: ${jsRel}`);
  }
  if (!fs.existsSync(path.join(ROOT, cssRel))) {
    gaps.push(`Missing styles: ${cssRel} (optional if CSS-less)`);
  }
  if (fs.existsSync(path.join(ROOT, cssRel)) && !indexHtml.includes(cssRel)) {
    gaps.push(`Link CSS in index.html → <link rel="stylesheet" href="${cssRel}" />`);
  }
  // Registry: look for id: 'name' or id: "name"
  const idRe = new RegExp(`id:\\s*['"]${name}['"]`);
  if (!idRe.test(pageJs)) {
    gaps.push(
      `Register sample in pages/ai-design-components.js → COMPONENTS entry with id: '${name}'`,
    );
  }
  return gaps;
}

function notifyBlock(candidates, moved) {
  const lines = [];
  lines.push('');
  lines.push('══════════════════════════════════════════════════');
  lines.push(' AI Design Components — detection report');
  lines.push('══════════════════════════════════════════════════');
  lines.push('');

  if (!candidates.length && !listStagedAi().length) {
    lines.push('No non-core / merge-added component candidates found.');
    lines.push('Core DS stays in js/components/ + css/za-design-system/.');
    lines.push('Pages and js/pages/ are never staged here.');
    lines.push('');
    return lines.join('\n');
  }

  if (candidates.length) {
    lines.push(moved ? 'Moved into ai-design-components/:' : 'Candidates to stage (components only):');
    for (const c of candidates) {
      lines.push(`  • ${c.name}`);
      if (c.js) lines.push(`      from ${c.js}`);
      if (c.css) lines.push(`      from ${c.css}`);
      lines.push(`      reason: ${c.source}`);
    }
    lines.push('');
  }

  const names = [
    ...candidates.map((c) => c.name),
    ...listStagedAi(),
  ];
  const unique = [...new Set(names)].sort();

  lines.push('You still need to add / verify:');
  lines.push('');
  let anyGap = false;
  for (const name of unique) {
    const gaps = wiringGaps(name);
    if (!gaps.length) {
      lines.push(`  ✓ ${name} — registry + CSS link look complete`);
      continue;
    }
    anyGap = true;
    lines.push(`  → ${name}`);
    for (const g of gaps) lines.push(`      - ${g}`);
  }
  if (!anyGap && unique.length) {
    lines.push('  (All staged components appear wired.)');
  }

  lines.push('');
  lines.push('Also check:');
  lines.push('  - Update any imports from js/components/<name>.js → ai-design-components/js/<name>.js');
  lines.push('  - Remove DS showcase samples from pages/components.js if they were added there by mistake');
  lines.push('  - Do NOT move pages/ or js/pages/* into ai-design-components/');
  lines.push('');
  lines.push('Showcase: #/ai-design-components');
  lines.push('Docs:     ai-design-components/README.md');
  lines.push('');
  return lines.join('\n');
}

function ensureDir(rel) {
  const p = path.join(ROOT, rel);
  fs.mkdirSync(p, { recursive: true });
}

function moveCandidate(c) {
  ensureDir('ai-design-components/js');
  ensureDir('ai-design-components/css');
  const moved = [];
  if (c.js) {
    const dest = `ai-design-components/js/${c.name}.js`;
    const from = path.join(ROOT, c.js);
    const to = path.join(ROOT, dest);
    if (fs.existsSync(from)) {
      fs.renameSync(from, to);
      moved.push({ from: c.js, to: dest });
    }
  }
  if (c.css) {
    const dest = `ai-design-components/css/${c.name}.css`;
    const from = path.join(ROOT, c.css);
    const to = path.join(ROOT, dest);
    if (fs.existsSync(from)) {
      fs.renameSync(from, to);
      moved.push({ from: c.css, to: dest });
    }
  }
  return moved;
}

function main() {
  let candidates;
  if (base) {
    const added = gitAddedSince(base);
    if (added === null) {
      console.error(`Could not diff against ${base}. Is it a valid ref?`);
      process.exit(2);
    }
    candidates = collectCandidatesFromDiff(added);
  } else {
    candidates = collectCandidatesFromTree();
  }

  if (move && candidates.length) {
    console.log('Moving candidates into ai-design-components/ …');
    for (const c of candidates) {
      const movedFiles = moveCandidate(c);
      for (const m of movedFiles) {
        console.log(`  ${m.from} → ${m.to}`);
      }
    }
  }

  const report = notifyBlock(candidates, move && candidates.length > 0);
  console.log(report);

  if (!move && candidates.length) {
    console.log('Tip: re-run with --move to relocate candidates (after user approval).');
    console.log(`     node scripts/detect-ai-components.mjs${base ? ` --base ${base}` : ''} --move\n`);
    process.exit(1);
  }
}

main();

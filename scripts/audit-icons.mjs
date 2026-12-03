#!/usr/bin/env node
/**
 * audit-icons.mjs — Report SVG alignment + naming violations under images/
 *
 * Usage:
 *   node scripts/audit-icons.mjs
 *   node scripts/audit-icons.mjs --strict   # exit 1 on any UI-tier violation
 *   node scripts/audit-icons.mjs --json     # machine-readable output
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT,
  STANDALONE_DOMAIN_PATTERN,
  inferTierFromViewBox,
  isLogoContext,
  loadRegistry,
  parseViewBox,
  registryByFile,
  registryBySymbol,
  tierSize,
  walkSvgFiles,
} from './lib/icon-utils.mjs';

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const asJson = args.includes('--json');

const registry = loadRegistry();
const byFile = registryByFile(registry);
const bySymbol = registryBySymbol(registry);

function rel(p) {
  return path.relative(ROOT, p).replace(/\\/g, '/');
}

function auditStandaloneFile(filePath, content) {
  const issues = [];
  const r = rel(filePath);
  const name = path.basename(filePath);
  const fileEntry = byFile.get(r)?.entry;
  const logo = isLogoContext(filePath) || fileEntry?.tier === 'logo';

  if (filePath.includes('/dashboard-editor/') && name.startsWith('icon-')) {
    issues.push({ type: 'naming', msg: `rename to dashboard-{name}.svg (found ${name})` });
  }

  if (!filePath.includes('/icons/')) {
    if (!STANDALONE_DOMAIN_PATTERN.test(name) && !filePath.includes('/import/')) {
      issues.push({ type: 'naming', msg: `filename should match {domain}-{slug}.svg` });
    }
    if (!content.includes('data-za-name=')) {
      issues.push({ type: 'annotation', msg: 'missing data-za-name on root svg' });
    }
    if (!byFile.has(r)) {
      issues.push({ type: 'registry', msg: 'not listed in data/icon-registry.json' });
    }
  }

  if (/preserveAspectRatio="none"/.test(content)) {
    issues.push({ type: 'aspect', msg: 'preserveAspectRatio="none"' });
  }

  const vbMatch = content.match(/viewBox="([^"]+)"/);
  const vb = parseViewBox(vbMatch?.[1]);
  if (vb && !logo) {
    if (Math.abs(vb.w - vb.h) > 0.5) {
      issues.push({ type: 'viewbox', msg: `non-square viewBox ${vbMatch[1]}` });
    }
    if (!Number.isInteger(vb.w) || !Number.isInteger(vb.h)) {
      issues.push({ type: 'viewbox', msg: `fractional viewBox ${vbMatch[1]}` });
    }
  }

  if (/fill="#|stroke="#/.test(content) && !logo && !filePath.includes('/feedback/')) {
    const withoutClip = content.replace(/<clipPath[\s\S]*?<\/clipPath>/gi, '');
    if (/fill="#|stroke="#/.test(withoutClip)) {
      issues.push({ type: 'color', msg: 'hardcoded hex fill/stroke (use currentColor)' });
    }
  }

  return issues;
}

function auditSpriteFile(filePath, content) {
  const issues = [];
  const spriteName = path.basename(filePath);
  const logoFile = isLogoContext(filePath, spriteName);
  const symbolRe = /<symbol\b([^>]*)>([\s\S]*?)<\/symbol>/gi;
  let match;

  while ((match = symbolRe.exec(content)) !== null) {
    const attrs = match[1];
    const inner = match[2];
    const id = /id="([^"]+)"/.exec(attrs)?.[1];
    if (!id) continue;

    const vb = /viewBox="([^"]+)"/.exec(attrs)?.[1];
    const tier = inferTierFromViewBox(vb, { forceLogo: logoFile });
    const entry = bySymbol.get(id);
    const symIssues = [];

    if (tier !== 'logo') {
      const parsed = parseViewBox(vb);
      if (parsed && entry?.tier) {
        const expected = tierSize(entry.tier);
        if (expected && (Math.abs(parsed.w - expected) > 0.5 || Math.abs(parsed.h - expected) > 0.5)) {
          symIssues.push(`viewBox ${vb} ≠ registry tier ${expected}`);
        }
      } else if (parsed) {
        const expected = tierSize(tier);
        if (expected && (Math.abs(parsed.w - expected) > 0.5 || Math.abs(parsed.h - expected) > 0.5)) {
          symIssues.push(`viewBox ${vb} ≠ tier ${expected}`);
        }
        if (Math.abs(parsed.w - parsed.h) > 0.5) symIssues.push(`non-square ${vb}`);
      }
      if (!/data-za-name=/.test(attrs)) {
        symIssues.push('missing data-za-name');
      }
    }

    if (entry && entry.tier && tier !== 'logo' && entry.tier !== tier) {
      symIssues.push(`tier ${tier} ≠ registry ${entry.tier}`);
    }

    if (symIssues.length) {
      issues.push({ id, tier, problems: symIssues });
    }
  }

  return issues;
}

const report = {
  files: [],
  summary: { files: 0, violations: 0, symbols: 0, symbolViolations: 0 },
};

for (const filePath of walkSvgFiles()) {
  const content = fs.readFileSync(filePath, 'utf8');
  const r = rel(filePath);
  report.summary.files += 1;

  let fileIssues;
  if (r.startsWith('images/icons/')) {
    const symIssues = auditSpriteFile(filePath, content);
    report.summary.symbols += (content.match(/<symbol\b/gi) ?? []).length;
    report.summary.symbolViolations += symIssues.length;
    if (symIssues.length) {
      fileIssues = { path: r, sprite: symIssues };
      report.summary.violations += symIssues.length;
    }
  } else {
    const issues = auditStandaloneFile(filePath, content);
    if (issues.length) {
      fileIssues = { path: r, issues };
      report.summary.violations += issues.length;
    }
  }

  if (fileIssues) report.files.push(fileIssues);
}

for (const [key, entry] of Object.entries(registry)) {
  if (key.startsWith('file:') && entry.file && !fs.existsSync(path.join(ROOT, entry.file))) {
    report.files.push({ path: entry.file, issues: [{ type: 'registry', msg: 'registry entry points to missing file' }] });
    report.summary.violations += 1;
  }
}

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log('Icon audit —', report.summary.files, 'SVG files');
  console.log('Violations:', report.summary.violations, '(symbols:', report.summary.symbolViolations + ')');
  for (const item of report.files.slice(0, 40)) {
    console.log('\n' + item.path);
    if (item.issues) item.issues.forEach((i) => console.log('  -', i.type + ':', i.msg));
    if (item.sprite) item.sprite.slice(0, 8).forEach((s) => console.log('  -', s.id + ':', s.problems.join('; ')));
    if (item.sprite && item.sprite.length > 8) console.log(`  … +${item.sprite.length - 8} more symbols`);
  }
  if (report.files.length > 40) console.log(`\n… +${report.files.length - 40} more files`);
}

process.exit(strict && report.summary.violations > 0 ? 1 : 0);

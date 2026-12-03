#!/usr/bin/env node
/**
 * build-zip.mjs — Production build + zip the dist/ folder
 *
 * Runs `vite build`, then packs the contents of dist/ into dist.zip at the
 * repo root (index.html at the zip root — no dist/ parent folder),
 * excluding OS junk (.DS_Store, __MACOSX, Thumbs.db, desktop.ini).
 *
 * Usage:
 *   npm run build-zip
 *   node scripts/build-zip.mjs
 */
import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ZIP_NAME = 'dist.zip';

/** zip -x patterns — in Info-ZIP, `*` also matches path separators. */
const EXCLUDES = ['*.DS_Store', '*__MACOSX*', '*Thumbs.db', '*desktop.ini'];

function run(cmd, args, cwd = ROOT) {
  const res = spawnSync(cmd, args, { cwd, stdio: 'inherit' });
  if (res.error) {
    console.error(`[build-zip] failed to run "${cmd}": ${res.error.message}`);
    process.exit(1);
  }
  if (res.status !== 0) process.exit(res.status ?? 1);
}

// 1. Production build (same entry as `npm run build`)
run(process.execPath, [path.join(ROOT, 'node_modules/vite/bin/vite.js'), 'build']);

// 2. Remove any previous zip — `zip -r` updates archives in place, which
//    would keep stale entries from earlier builds.
rmSync(path.join(ROOT, ZIP_NAME), { force: true });

// 3. Zip the contents of dist/ (requires Info-ZIP `zip`, preinstalled on macOS/Linux)
run('zip', ['-r', path.join(ROOT, ZIP_NAME), '.', '-x', ...EXCLUDES], path.join(ROOT, 'dist'));

console.log(`\n[build-zip] Wrote ${ZIP_NAME} (excluded: ${EXCLUDES.join(', ')})`);

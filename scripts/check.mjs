// Repository checks used by CI and the release workflow:
//   1. every JavaScript file parses
//   2. sw.js is up to date with the app files (run `node scripts/build-sw.mjs` if not)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let failed = false;

const jsFiles = [];
const walk = (dir) => {
  for (const name of fs.readdirSync(path.join(root, dir))) {
    const rel = path.posix.join(dir, name);
    if (fs.statSync(path.join(root, rel)).isDirectory()) walk(rel);
    else if (/\.(m?js)$/.test(name)) jsFiles.push(rel);
  }
};
['js', 'scripts'].forEach(walk);
jsFiles.push('sw.js');
for (const f of jsFiles) {
  try { execFileSync(process.execPath, ['--check', path.join(root, f)], { stdio: 'pipe' }); }
  catch (e) { failed = true; console.error(`Syntax error in ${f}:\n${e.stderr}`); }
}
console.log(`Syntax: ${jsFiles.length} files checked`);

const before = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
execFileSync(process.execPath, [path.join(root, 'scripts/build-sw.mjs')], { stdio: 'pipe' });
const after = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
if (before !== after) {
  failed = true;
  fs.writeFileSync(path.join(root, 'sw.js'), before);
  console.error('sw.js is out of date. Run `node scripts/build-sw.mjs` and commit the result.');
} else {
  console.log('sw.js: up to date');
}

process.exit(failed ? 1 : 0);

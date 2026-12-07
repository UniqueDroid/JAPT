// Generates sw.js with the list of all files needed offline.
// Run after every change to app files:  node scripts/build-sw.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const include = ['index.html', 'manifest.webmanifest', 'css', 'js', 'icons', 'vendor'];
const skip = (p) => /(^|\/)(LICENSE[^/]*|.*\.md|.*\.map)$/.test(p);

const files = [];
const walk = (rel) => {
  const abs = path.join(root, rel);
  if (fs.statSync(abs).isDirectory()) {
    for (const name of fs.readdirSync(abs).sort()) walk(path.posix.join(rel, name));
  } else if (!skip(rel)) files.push(rel);
};
include.forEach(walk);

const hash = crypto.createHash('sha256');
for (const f of files) hash.update(f).update(fs.readFileSync(path.join(root, f)));
const version = hash.digest('hex').slice(0, 12);

const appVersion = (fs.readFileSync(path.join(root, 'js/version.js'), 'utf8').match(/VERSION = '([^']+)'/) || [])[1] || '0';
const template = fs.readFileSync(path.join(root, 'scripts/sw.template.js'), 'utf8');
const out = template
  .replace('__VERSION__', version)
  .replace('__APP_VERSION__', appVersion)
  .replace('__FILES__', JSON.stringify(['./', ...files], null, 2));
fs.writeFileSync(path.join(root, 'sw.js'), out);
console.log(`sw.js written: ${files.length} files, version ${version}`);

import fs from 'node:fs';
const dir = process.argv[2], out = process.argv[3];
const names = process.argv.slice(4);
let s = '// Lucide-Icons (ISC-Lizenz, siehe vendor/LICENSE-lucide.txt) – generiert von scripts/build-icons.mjs\nexport const ICONS = {\n';
for (const n of names) {
  let svg = fs.readFileSync(`${dir}/${n}.svg`, 'utf8');
  svg = svg.replace(/<!--[\s\S]*?-->/g, '').replace(/\n\s*/g, '').replace(/ class="[^"]*"/, '').trim();
  const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  s += `  ${JSON.stringify(n)}: ${JSON.stringify(inner)},\n`;
}
s += '};\n';
fs.writeFileSync(out, s);

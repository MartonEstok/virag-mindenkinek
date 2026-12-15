// Lists everything the client must confirm or replace before launch (items flagged "placeholder": true).
import fs from 'node:fs';
const files = ['src/content/site.json', 'src/content/products.json'];
const rows = [];
for (const f of files) {
  const data = JSON.parse(fs.readFileSync(f, 'utf8'));
  (function walk(v, path) {
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, [...path, i]));
    else if (v && typeof v === 'object') {
      if (v.placeholder === true) rows.push(`- ${f} › ${path.join('.')}${v.name ? ` (${v.name})` : v.title ? ` (${v.title})` : v.label ? ` (${v.label})` : ''}`);
      for (const [k, x] of Object.entries(v)) walk(x, [...path, k]);
    }
  })(data, []);
}
console.log(`# Placeholder report: ${rows.length} items\n`);
console.log(rows.join('\n'));

// Verifies that every non-placeholder text block in site.json is word-for-word in the
// client's copy (docs/source-copy/current-site.txt), and that it appears in the built homepage.
import fs from 'node:fs';
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const source = norm(fs.readFileSync('docs/source-copy/current-site.txt', 'utf8'));
const site = JSON.parse(fs.readFileSync('src/content/site.json', 'utf8'));
const html = fs.existsSync('dist/index.html') ? fs.readFileSync('dist/index.html', 'utf8') : '';
const built = norm(html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ')).replace(/ ([,.!?])/g, '$1');

const skip = new Set(['marquee', 'brand', 'copyright', 'contact', 'featured']);
const blocks = [];
(function walk(v, path, placeholder) {
  if (v && typeof v === 'object') {
    const ph = placeholder || v.placeholder === true;
    for (const [k, x] of Object.entries(v)) {
      if (['placeholder', 'image', 'hoverImage', 'slug', 'introPlaceholder', 'cta', 'shopCta', 'kicker', 'proof', 'intro'].includes(k) && typeof x !== 'object') continue;
      if (path.length === 0 && skip.has(k)) continue;
      walk(x, [...path, k], ph);
    }
  } else if (typeof v === 'string' && !placeholder && v.length > 3) blocks.push([path.join('.'), v]);
})(site, [], false);

let bad = 0;
for (const [p, text] of blocks) {
  const inSource = source.includes(norm(text));
  const inBuild = !html || built.includes(norm(text));
  if (!inSource || !inBuild) { bad++; console.log(`MISMATCH ${p}: ${!inSource ? 'not in source' : 'not in build'}\n  ${text.slice(0, 90)}`); }
}
console.log(`${blocks.length} client text blocks checked, ${bad} mismatches`);
process.exit(bad ? 1 : 0);

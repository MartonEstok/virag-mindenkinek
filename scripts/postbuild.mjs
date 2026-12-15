// Rewrites root-absolute URLs ("/img/x.webp", "/bolt.html", "/#rolam") in the built
// pages to relative ones, so dist/ works from any folder, file:// or a preview path.
import fs from 'node:fs/promises';
import path from 'node:path';

const dist = 'dist';
async function* walk(dir) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}
const rel = (file) => {
  const depth = path.relative(dist, path.dirname(file)).split(path.sep).filter(Boolean).length;
  return depth === 0 ? './' : '../'.repeat(depth);
};
const fix = (v, prefix) => {
  if (!v.startsWith('/') || v.startsWith('//')) return v;
  if (v === '/') return prefix + 'index.html';
  if (v.startsWith('/#')) return prefix + 'index.html' + v.slice(1);
  return prefix + v.slice(1);
};

let pages = 0;
for await (const file of walk(dist)) {
  if (file.endsWith('.html')) {
    const prefix = rel(file);
    let html = await fs.readFile(file, 'utf8');
    html = html.replace(/\b(href|src|poster|content|imagesrcset|srcset)=("([^"]*)"|'([^']*)'|([^\s>"']+))/g, (m, attr, raw, dq, sq, bare) => {
      const val = dq ?? sq ?? bare;
      let out;
      if (attr === 'srcset' || attr === 'imagesrcset') out = val.split(',').map((part) => { const t = part.trim().split(/\s+/); t[0] = fix(t[0], prefix); return t.join(' '); }).join(', ');
      else if (attr === 'content' && !val.startsWith('/')) return m;
      else out = fix(val, prefix);
      return `${attr}="${out}"`;
    });
    html = html.replace(/(["'(])\/assets\//g, `$1${prefix}assets/`);
    html = html.replaceAll('data-root="__ROOT__"', `data-root="${prefix}"`);
    html = html.replace(/(application\/ld\+json">[^<]*)/g, (m) => m.replaceAll('"/img/', `"${prefix}img/`));
    await fs.writeFile(file, html);
    pages++;
  } else if (file.endsWith('.css')) {
    let css = await fs.readFile(file, 'utf8');
    css = css.replaceAll('url(/assets/', 'url(./').replaceAll('url("/assets/', 'url("./');
    await fs.writeFile(file, css);
  } else if (file.endsWith('.js') && file.includes('assets')) {
    // chunks import each other relatively; nothing to do
  }
}
console.log(`postbuild: rewrote ${pages} html files`);

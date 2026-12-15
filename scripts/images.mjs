// Downloads the credited Unsplash photos and writes responsive WebP files to public/img
// plus a manifest (src/content/images.json). Run: npm run images
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const credits = JSON.parse(await fs.readFile('src/content/credits.json', 'utf8'));
const WIDTHS = [480, 800, 1280, 1920];
const BIG = new Set(['peonies', 'table-white']); // full-bleed hero/closing photos also get 2400 px
const outDir = 'public/img';
const cacheDir = '.cache/photos';
await fs.mkdir(outDir, { recursive: true });
await fs.mkdir(cacheDir, { recursive: true });

const manifest = {};
for (const p of credits.photos) {
  const cached = path.join(cacheDir, `${p.slug}.jpg`);
  try {
    await fs.access(cached);
  } catch {
    const url = `https://images.unsplash.com/photo-${p.unsplashId}?w=2400&q=85&fm=jpg&fit=max`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${p.slug}: HTTP ${res.status}`);
    await fs.writeFile(cached, Buffer.from(await res.arrayBuffer()));
  }
  const img = sharp(cached);
  const meta = await img.metadata();
  const widths = [...WIDTHS, ...(BIG.has(p.slug) ? [2400] : [])].filter((w) => w <= meta.width);
  for (const w of widths) {
    await sharp(cached).resize({ width: w }).webp({ quality: w >= 1920 ? 66 : 72 }).toFile(path.join(outDir, `${p.slug}-${w}.webp`));
  }
  // tiny blurred placeholder colour
  const { dominant } = await sharp(cached).stats();
  manifest[p.slug] = { w: meta.width, h: meta.height, widths, color: `rgb(${dominant.r},${dominant.g},${dominant.b})` };
  console.log(p.slug, meta.width + 'x' + meta.height, widths.join(','));
}
await fs.writeFile('src/content/images.json', JSON.stringify(manifest, null, 2) + '\n');

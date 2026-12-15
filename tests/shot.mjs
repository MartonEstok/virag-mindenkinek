// Usage: node tests/shot.mjs <url> <outPrefix> [width] [height] — scrolls the page and saves viewport screenshots
import { chromium } from 'playwright-core';
const [url, out, w = '1440', h = '900', extra = ''] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, reducedMotion: extra.includes('reduced') ? 'reduce' : 'no-preference', hasTouch: extra.includes('touch'), isMobile: extra.includes('touch') });
const page = await ctx.newPage();
const logs = [];
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) logs.push(`[${m.type()}] ${m.text()}`); });
page.on('pageerror', (e) => logs.push('[pageerror] ' + e.message));
page.on('requestfailed', (r) => logs.push('[reqfail] ' + r.url()));
await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(3600);
const total = await page.evaluate(() => document.documentElement.scrollHeight);
console.log('scrollHeight', total);
let i = 0;
for (let y = 0; y < total; y += Math.round(+h * 0.9)) {
  await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await page.waitForTimeout(1800);
  await page.screenshot({ path: `${out}-${String(i++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 62 });
  if (i > 24) break;
}
console.log(logs.join('\n') || 'no console issues');
await browser.close();

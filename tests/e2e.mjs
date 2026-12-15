// End-to-end checks against a served build. Usage: node tests/e2e.mjs http://localhost:4321/
import { chromium } from 'playwright-core';
const base = (process.argv[2] || 'http://localhost:4321/').replace(/index.html$/, '');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let failed = 0;
const ok = (name, cond, extra = '') => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`); if (!cond) failed++; };
const newPage = async (opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') page.errors.push(m.text()); });
  return page;
};

/* 1. homepage: no errors, copy, no lorem, buttons visible above the fold */
{
  const page = await newPage();
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForTimeout(3500);
  const text = await page.evaluate(() => document.body.innerText);
  ok('home: no console/page errors', page.errors.length === 0, page.errors.join(' | '));
  ok('home: no lorem ipsum', !/lorem|ipsum/i.test(await page.content()));
  ok('home: H1 text', (await page.locator('h1').innerText()).replace(/\s+/g, ' ').includes('Virágdekorációk esküvőre, rendezvényre és a fontos alkalmakra'));
  const vis = async (sel) => page.locator(sel).first().evaluate((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.top >= 0 && r.bottom <= innerHeight && cs.opacity !== '0' && r.width > 0; });
  ok('home: hero "Kérj ajánlatot" visible without scrolling', await vis('#hero [data-open-inquiry]'));
  ok('home: hero "Bolt" button visible without scrolling', await vis('#hero a[href$="bolt.html"]'));
  ok('home: exactly two service cards', (await page.locator('.service').count()) === 2);
  ok('home: four pillars', (await page.locator('.pillar').count()) === 4);
  ok('home: four process steps in order', (await page.locator('.step h3').allInnerTexts()).join('|') === 'Kapcsolatfelvétel és rövid egyeztetés|Tervezés és ajánlatadás|Előkészítés és finomhangolás|Kivitelezés az alkalomhoz igazítva');
  ok('home: three featured products', (await page.locator('#kedvencek .card').count()) === 3);
  ok('home: footer copyright', text.includes('Copyright © 2026 VIRÁG MINDENKINEK'));
  // intro plays once per session
  ok('home: intro removed after playing', (await page.locator('#intro').count()) === 0);
  await page.reload({ waitUntil: 'load' });
  ok('home: no intro on second visit', !(await page.evaluate(() => document.documentElement.classList.contains('js-intro'))));
  // counters never show 0 once scrolled to
  await page.locator('#counters').scrollIntoViewIfNeeded();
  await page.waitForTimeout(3500);
  const counts = await page.locator('[data-count]').allInnerTexts();
  ok('home: counters finished, none zero', counts.every((c) => c.replace(/\D/g, '') !== '0' && c.replace(/\D/g, '') !== ''), counts.join(','));
  // wordmark accents
  const fonts = await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family + ' ' + f.style + ' ' + f.unicodeRange.slice(0, 20)).length; });
  ok('home: webfonts loaded', fonts > 0, String(fonts));
  await page.close();
}

/* 2. inquiry form: from every quote button, validation, no network on submit */
{
  const page = await newPage();
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForTimeout(3500);
  const reqs = [];
  page.on('request', (r) => { if (r.method() !== 'GET') reqs.push(r.method() + ' ' + r.url()); });
  const buttons = ['#hero [data-open-inquiry]', '.services__foot [data-open-inquiry]', '#folyamat [data-open-inquiry]', '#kapcsolat [data-open-inquiry]'];
  for (const [i, sel] of buttons.entries()) {
    await page.locator(sel).first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await page.locator(sel).first().click({ force: true });
    await page.waitForTimeout(500);
    const open = await page.locator('dialog#inquiry[open]').count();
    const focused = await page.evaluate(() => document.activeElement?.getAttribute('name'));
    ok(`inquiry: opens from button ${i + 1} with focus on first field`, open === 1 && focused === 'name', `focus=${focused}`);
    if (i < buttons.length - 1) await page.keyboard.press('Escape');
  }
  const dlg = page.locator('dialog#inquiry');
  await dlg.locator('input[name=name]').fill('Teszt Elek');
  await dlg.locator('input[name=email]').fill('hibas-cim');
  await dlg.locator('textarea').fill('Esküvőt tervezünk');
  await dlg.locator('button[type=submit]').click();
  ok('inquiry: invalid email shows Hungarian error', (await dlg.locator('[data-error-for=email]').innerText()).includes('Érvénytelen e-mail'));
  await dlg.locator('input[name=email]').fill('teszt@example.com');
  await dlg.locator('button[type=submit]').click();
  await page.waitForTimeout(300);
  ok('inquiry: thank-you replaces form', await dlg.locator('[data-inquiry-thanks]').isVisible() && !(await dlg.locator('form').isVisible()));
  ok('inquiry: no network request carries the data', reqs.length === 0, reqs.join(','));
  // occasion preselect from service card
  await page.keyboard.press('Escape');
  await page.locator('.service button').nth(1).scrollIntoViewIfNeeded();
  await page.locator('.service button').nth(1).click({ force: true });
  ok('inquiry: service card preselects occasion', (await dlg.locator('select').inputValue()) === 'Rendezvény');
  await page.close();
}

/* 3. shop: filter, product, cart, checkout */
{
  const page = await newPage();
  await page.goto(base + 'bolt.html', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  const total = await page.locator('#catalog .card').count();
  ok('shop: at least 12 products', total >= 12, String(total));
  ok('shop: price format', /^\d{1,3}( \d{3})* Ft-tól$/.test((await page.locator('.card__price').first().innerText()).trim()), await page.locator('.card__price').first().innerText());
  await page.locator('[data-filter="Kegyeleti"]').click();
  const shown = await page.locator('#catalog .card:not([hidden])').count();
  const cats = await page.locator('#catalog .card:not([hidden])').evaluateAll((els) => [...new Set(els.map((e) => e.dataset.category))]);
  ok('shop: filter shows only Kegyeleti', shown > 0 && cats.length === 1 && cats[0] === 'Kegyeleti', `${shown} ${cats}`);
  ok('shop: kegyeleti cards are calm (no tilt)', (await page.locator('#catalog .card:not([hidden])').first().getAttribute('data-tilt')) === null);
  await page.locator('[data-filter="all"]').click();
  await page.goto(base + 'bolt/tulipan-kraft.html', { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const p0 = (await page.locator('#price').innerText());
  await page.locator('.pill').nth(2).click();
  ok('product: price updates with size', (await page.locator('#price').innerText()) !== p0, `${p0} -> ${await page.locator('#price').innerText()}`);
  await page.locator('[data-qty-plus]').click();
  await page.locator('#card-msg').fill('Boldog szülinapot!');
  await page.locator('button:has-text("Kosárba")').click();
  await page.waitForTimeout(900);
  ok('cart: drawer opens with the item', (await page.locator('#cart-drawer.is-open .line').count()) === 1);
  ok('cart: header count = 2', (await page.locator('[data-cart-count]').first().innerText()) === '2');
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(500);
  ok('cart: survives reload', (await page.locator('[data-cart-count]').first().innerText()) === '2');
  await page.goto(base + 'kosar.html', { waitUntil: 'load' });
  await page.waitForTimeout(600);
  ok('checkout: shown with lines', await page.locator('#checkout').isVisible() && (await page.locator('#cart-page-lines .line').count()) === 1);
  const reqs = [];
  page.on('request', (r) => { if (r.method() !== 'GET') reqs.push(r.url()); });
  await page.locator('#co-date').fill('2030-05-01');
  await page.locator('#co-name').fill('Teszt Elek');
  await page.locator('#co-email').fill('a@b.hu');
  await page.locator('#co-address').fill('Dabas, Fő utca 1.');
  await page.locator('#checkout-form button[type=submit]').click();
  ok('checkout: missing phone → Hungarian error, no continue', (await page.locator('#checkout-form [data-error-for=phone]').innerText()).length > 0 && (await page.locator('#order-done').isHidden()));
  await page.locator('#co-phone').fill('+36 30 123 4567');
  await page.locator('#checkout-form button[type=submit]').click();
  await page.waitForTimeout(500);
  ok('checkout: demo confirmation shown', await page.locator('#order-done').isVisible() && (await page.locator('#order-done').innerText()).includes('bemutató'));
  ok('checkout: no network request', reqs.length === 0, reqs.join(','));
  ok('checkout: cart cleared', (await page.locator('[data-cart-count]').first().innerText()) === '0');
  ok('shop pages: no errors', page.errors.length === 0, page.errors.join(' | '));
  await page.close();
}

/* 4. no JavaScript: content and links usable */
{
  const page = await newPage({ javaScriptEnabled: false });
  await page.goto(base, { waitUntil: 'load' });
  const text = await page.evaluate(() => document.body.innerText);
  const hidden = await page.evaluate(() => [...document.querySelectorAll('main h1, main h2, .manifesto__text, .step p, .pillar p')].filter((e) => getComputedStyle(e).visibility === 'hidden' || getComputedStyle(e).opacity === '0').length);
  ok('no-JS: copy present', text.includes('Esküvőknél a személyes részletekre') && text.includes('Kivitelezés az alkalomhoz igazítva'));
  ok('no-JS: nothing hidden', hidden === 0, String(hidden));
  await page.close();
}

/* 5. reduced motion */
{
  const page = await newPage({ reducedMotion: 'reduce' });
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => ({
    intro: getComputedStyle(document.getElementById('intro')).display,
    marquee: getComputedStyle(document.querySelector('.marquee__track')).animationName,
    lenis: document.documentElement.classList.contains('lenis'),
    hidden: [...document.querySelectorAll('[data-reveal],[data-split]')].filter((e) => getComputedStyle(e).opacity === '0' || getComputedStyle(e).visibility === 'hidden').length,
    gl: !!document.querySelector('#hero-media canvas'),
    counter: document.querySelector('[data-count]').textContent,
  }));
  ok('reduced: no intro', r.intro === 'none');
  ok('reduced: marquee static', r.marquee === 'none', r.marquee);
  ok('reduced: no smooth scroll / WebGL', !r.lenis && !r.gl);
  ok('reduced: all content visible', r.hidden === 0, String(r.hidden));
  ok('reduced: counters show final value', r.counter.replace(/\D/g, '') === '20', r.counter);
  await page.close();
}

/* 6. touch device: pointer effects off, no horizontal overflow */
{
  const page = await newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForTimeout(3500);
  const r = await page.evaluate(() => ({ cursor: document.documentElement.classList.contains('has-cursor'), gl: !!document.querySelector('#hero-media canvas'), overflow: document.documentElement.scrollWidth - innerWidth, hscroll: document.getElementById('folyamat').classList.contains('is-hscroll') }));
  ok('touch: no custom cursor / hero WebGL', !r.cursor && !r.gl);
  ok('touch: no horizontal overflow', r.overflow <= 1, String(r.overflow));
  ok('touch: process is stacked, not horizontal', !r.hscroll);
  const vis = async (sel) => page.locator(sel).first().evaluate((e) => { const b = e.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight && getComputedStyle(e).opacity !== '0'; });
  ok('touch: both hero CTAs above the fold', (await vis('#hero [data-open-inquiry]')) && (await vis('#hero a[href$="bolt.html"]')));
  await page.locator('#menu-btn').click();
  await page.waitForTimeout(900);
  ok('touch: mobile menu opens', await page.locator('#mobile-menu.is-open').count() === 1);
  ok('touch: no errors', page.errors.length === 0, page.errors.join(' | '));
  await page.close();
}

await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);

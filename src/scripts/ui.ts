import { products, ft, delivery } from '../lib';
import { cart, el, renderLines, subtotal, shipping, priceOf, product } from './cart';

const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const html = document.documentElement;

/* ───────── scroll lock (shared with smooth scroll) ───────── */
let locks = 0;
function lock(on: boolean) {
  locks = Math.max(0, locks + (on ? 1 : -1));
  const locked = locks > 0;
  html.classList.toggle('scroll-locked', locked);
  window.dispatchEvent(new CustomEvent('vm:lock', { detail: locked }));
}

/* ───────── validation ───────── */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+\d][\d\s\-()/]{5,}$/;
function setError(f: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, msg: string) {
  f.setAttribute('aria-invalid', msg ? 'true' : 'false');
  const slot = f.closest('form')?.querySelector<HTMLElement>(`[data-error-for="${f.name}"]`);
  if (slot) { slot.textContent = msg; f.setAttribute('aria-describedby', msg ? '' : ''); }
}
export function validate(form: HTMLFormElement): boolean {
  let first: HTMLElement | null = null;
  const fields = $$<HTMLInputElement>('input[name], textarea[name], select[name]', form).filter((f) => f.type !== 'radio' && f.name !== 'website' && !f.disabled);
  for (const f of fields) {
    const v = f.value.trim();
    let msg = '';
    if (f.required && !v) msg = f.name === 'phone' ? 'Add meg a telefonszámodat.' : f.name === 'email' ? 'Add meg az e-mail címedet.' : 'Ezt a mezőt kötelező kitölteni.';
    else if (f.type === 'email' && v && !EMAIL.test(v)) msg = 'Érvénytelen e-mail cím.';
    else if (f.type === 'tel' && v && !PHONE.test(v)) msg = 'Érvénytelen telefonszám.';
    else if (f.type === 'date' && v && f.min && v < f.min) msg = 'A dátum nem lehet a múltban.';
    setError(f, msg);
    if (msg && !first) first = f;
  }
  first?.focus();
  return !first;
}
function liveClear(form: HTMLFormElement) {
  form.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.getAttribute?.('aria-invalid') === 'true') setError(t, '');
  });
}

/* ───────── header, menu ───────── */
function initHeader() {
  const header = $('#site-header')!;
  const btn = $('#menu-btn')!;
  const menu = $('#mobile-menu')!;
  const solidAlways = header.dataset.solid === 'true';
  const onScroll = () => header.classList.toggle('is-solid', solidAlways || window.scrollY > 40 || menu.classList.contains('is-open'));
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  const setMenu = (open: boolean) => {
    menu.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Bezárás' : 'Menü';
    lock(open);
    if (!open) onScroll();
    else header.classList.remove('is-solid');
  };
  btn.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  menu.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a, button')) setMenu(false); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false); });
}

/* ───────── cart drawer ───────── */
function initDrawer() {
  const drawer = $('#cart-drawer')!;
  const overlay = $('#overlay')!;
  let opener: HTMLElement | null = null;
  const set = (open: boolean) => {
    drawer.classList.toggle('is-open', open);
    overlay.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    lock(open);
    if (open) $('[data-cart-close]', drawer)?.focus();
    else opener?.focus();
  };
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const o = t.closest<HTMLElement>('[data-cart-open]');
    if (o) { opener = o; set(true); }
    if (t.closest('[data-cart-close]') || (t === overlay && drawer.classList.contains('is-open'))) set(false);
  });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('is-open')) set(false); });
  window.addEventListener('cart:open', () => set(true));
}

/* ───────── inquiry dialog + forms ───────── */
const INQUIRY_ENDPOINT = ''; // set to a form service URL on launch; empty keeps submission local (demo)
function initInquiry() {
  const dlg = $<HTMLDialogElement>('#inquiry');
  if (dlg) {
    document.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-open-inquiry]');
      if (!b) return;
      e.preventDefault();
      const form = $<HTMLFormElement>('[data-inquiry-form]', dlg)!;
      const thanks = $('[data-inquiry-thanks]', dlg)!;
      form.hidden = false; thanks.hidden = true;
      const occ = b.dataset.occasion;
      const sel = $<HTMLSelectElement>('select[name=occasion]', form);
      if (occ && sel) sel.value = occ;
      if (!dlg.open) { dlg.showModal(); lock(true); }
      $<HTMLInputElement>('input[name=name]', form)?.focus();
    });
    const close = () => { if (dlg.open) dlg.close(); };
    dlg.addEventListener('close', () => lock(false));
    dlg.addEventListener('click', (e) => { if (e.target === dlg || (e.target as HTMLElement).closest('[data-dialog-close]')) close(); });
  }
  $$<HTMLFormElement>('[data-inquiry-form]').forEach((form) => {
    liveClear(form);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate(form)) return;
      if ((form.elements.namedItem('website') as HTMLInputElement)?.value) return; // honeypot
      const data = Object.fromEntries(new FormData(form).entries());
      if (INQUIRY_ENDPOINT) {
        try {
          await fetch(INQUIRY_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        } catch { /* fall through to thank-you; endpoint errors are handled at launch */ }
      }
      const thanks = form.nextElementSibling as HTMLElement | null;
      form.hidden = true;
      if (thanks) { thanks.hidden = false; thanks.focus(); }
      form.reset();
    });
  });
}

/* ───────── shop filters ───────── */
function initFilters() {
  const wrap = $('#filters');
  if (!wrap) return;
  const cards = $$('#catalog .card');
  const status = $('#filter-status')!;
  const apply = (cat: string) => {
    let n = 0;
    cards.forEach((c) => { const show = cat === 'all' || c.dataset.category === cat; c.hidden = !show; if (show) n++; });
    $$('.chip', wrap).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === cat)));
    status.textContent = `${n} termék`;
    window.dispatchEvent(new CustomEvent('vm:layout'));
  };
  wrap.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.chip');
    if (b) apply(b.dataset.filter!);
  });
  const hash = decodeURIComponent(location.hash.slice(1));
  if (hash) apply(hash);
}

/* ───────── product page ───────── */
function initProduct() {
  const root = $('[data-product]');
  if (!root) return;
  const p = product(root.dataset.product!);
  const form = $<HTMLFormElement>('#add-form')!;
  const price = $('#price')!;
  const out = $('#qty-out')!;
  let qty = 1;
  const size = () => ($<HTMLInputElement>('input[name=size]:checked', form)!).value;
  form.addEventListener('change', () => { const s = p.sizes.find((x) => x.name === size())!; price.textContent = ft(s.price); });
  $('[data-qty-minus]', form)!.addEventListener('click', () => { qty = Math.max(1, qty - 1); out.textContent = String(qty); });
  $('[data-qty-plus]', form)!.addEventListener('click', () => { qty = Math.min(99, qty + 1); out.textContent = String(qty); });
  const msg = $<HTMLTextAreaElement>('#card-msg', form)!;
  msg.addEventListener('input', () => { $('#msg-count')!.textContent = String(msg.value.length); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    cart.add(p.slug, size(), qty, msg.value.trim().slice(0, 200));
    window.dispatchEvent(new CustomEvent('cart:open'));
  });
}

/* ───────── cart page + demo checkout ───────── */
function initCheckout() {
  const page = $('#cart-page');
  if (!page) return;
  const empty = $('#cart-empty')!;
  const box = $('#checkout')!;
  const done = $('#order-done')!;
  const form = $<HTMLFormElement>('#checkout-form')!;
  const mode = () => ($<HTMLInputElement>('input[name=mode]:checked', form)!).value;
  const date = $<HTMLInputElement>('#co-date')!;
  const t = new Date(); t.setDate(t.getDate() + 1);
  date.min = t.toISOString().slice(0, 10);
  let finished = false;

  const render = () => {
    if (finished) return;
    const has = cart.lines.length > 0;
    empty.hidden = has; box.hidden = !has;
    if (!has) return;
    renderLines($('#cart-page-lines')!);
    const ship = shipping(mode());
    $('#co-sub')!.textContent = ft(subtotal());
    $('#co-ship')!.textContent = mode() === 'pickup' ? 'Ingyenes' : ship === 0 ? 'Ingyenes' : ft(ship);
    $('#co-total')!.textContent = ft(subtotal() + ship);
    const addr = $<HTMLInputElement>('#co-address')!;
    $('#address-field')!.hidden = mode() === 'pickup';
    addr.required = mode() !== 'pickup'; addr.disabled = mode() === 'pickup';
  };
  window.addEventListener('cart:change', render);
  form.addEventListener('change', render);
  liveClear(form);
  render();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate(form)) return;
    const ship = shipping(mode());
    const total = subtotal() + ship;
    const summary = $('#order-summary')!;
    summary.replaceChildren();
    const wrap = el('div');
    renderLines(wrap, false);
    summary.append(wrap, el('div', { class: 'sum', style: 'margin-top:1rem' }, el('span', { text: 'Összesen' }), el('b', { text: ft(total) })));
    finished = true;
    cart.clear();
    box.hidden = true; empty.hidden = true; done.hidden = false;
    done.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  void products; void delivery; void priceOf;
}

export function initUI() {
  initHeader();
  initDrawer();
  initInquiry();
  initFilters();
  initProduct();
  initCheckout();
}

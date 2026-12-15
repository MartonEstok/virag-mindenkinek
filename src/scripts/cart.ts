import { products, ft, delivery, type Product } from '../lib';

export type Line = { id: string; slug: string; size: string; qty: number; message: string };
const KEY = 'vm-cart-v1';
const root = () => document.documentElement.dataset.root || './';

/* Storage: localStorage, falling back to window.name when storage is blocked
   (sandboxed previews, strict privacy modes) so the cart still survives page changes. */
const NAME_PREFIX = 'vmcart:';
function rawGet(): string {
  try {
    const v = localStorage.getItem(KEY);
    if (v !== null) return v;
  } catch { /* blocked */ }
  return window.name.startsWith(NAME_PREFIX) ? window.name.slice(NAME_PREFIX.length) : '[]';
}
function rawSet(json: string) {
  try { localStorage.setItem(KEY, json); return; } catch { /* blocked */ }
  if (window.name === '' || window.name.startsWith(NAME_PREFIX)) window.name = NAME_PREFIX + json;
}
function read(): Line[] {
  try {
    const raw = JSON.parse(rawGet());
    return Array.isArray(raw) ? raw.filter((l) => l && products.some((p) => p.slug === l.slug)) : [];
  } catch {
    return [];
  }
}
let lines: Line[] = read();
const emit = () => window.dispatchEvent(new CustomEvent('cart:change'));
const save = () => {
  rawSet(JSON.stringify(lines));
  emit();
};

export const cart = {
  get lines() { return lines; },
  count: () => lines.reduce((n, l) => n + l.qty, 0),
  add(slug: string, size: string, qty: number, message: string) {
    const id = `${slug}|${size}|${message}`;
    const found = lines.find((l) => l.id === id);
    if (found) found.qty = Math.min(99, found.qty + qty);
    else lines.push({ id, slug, size, qty, message });
    save();
  },
  setQty(id: string, qty: number) {
    const l = lines.find((x) => x.id === id);
    if (!l) return;
    if (qty <= 0) lines = lines.filter((x) => x.id !== id);
    else l.qty = Math.min(99, qty);
    save();
  },
  remove(id: string) { lines = lines.filter((l) => l.id !== id); save(); },
  clear() { lines = []; save(); },
};

export const product = (slug: string) => products.find((p) => p.slug === slug) as Product;
export const priceOf = (l: Line) => (product(l.slug).sizes.find((s) => s.name === l.size) ?? product(l.slug).sizes[0]).price;
export const subtotal = () => lines.reduce((n, l) => n + priceOf(l) * l.qty, 0);
export const shipping = (mode: string) => (mode === 'pickup' || subtotal() === 0 || subtotal() >= delivery.freeFrom ? 0 : delivery.fee);

type Attrs = Record<string, string | number | boolean | undefined>;
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...kids: (Node | string)[]) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    if (k === 'class') n.className = String(v);
    else if (k === 'text') n.textContent = String(v);
    else n.setAttribute(k, v === true ? '' : String(v));
  }
  for (const kid of kids) n.append(kid);
  return n;
}

/** Render the cart lines into `target`. `editable` shows quantity controls. */
export function renderLines(target: HTMLElement, editable = true) {
  target.replaceChildren();
  for (const l of lines) {
    const p = product(l.slug);
    const img = el('img', { src: `${root()}img/${p.images[0]}-480.webp`, alt: p.name, width: 80, height: 96, loading: 'lazy' });
    const info = el('div', {},
      el('p', { class: 'line__name', text: p.name }),
      el('p', { class: 'line__meta', text: l.size }),
    );
    if (l.message) info.append(el('p', { class: 'line__meta', text: `„${l.message}”` }));
    if (editable) {
      const out = el('output', { text: String(l.qty) });
      const minus = el('button', { type: 'button', 'aria-label': 'Kevesebb' }, '−');
      const plus = el('button', { type: 'button', 'aria-label': 'Több' }, '+');
      minus.addEventListener('click', () => cart.setQty(l.id, l.qty - 1));
      plus.addEventListener('click', () => cart.setQty(l.id, l.qty + 1));
      const rm = el('button', { type: 'button', class: 'link-btn', text: 'Törlés' });
      rm.addEventListener('click', () => cart.remove(l.id));
      info.append(el('div', { class: 'line__ctrl' }, el('div', { class: 'qty' }, minus, out, plus), rm));
    } else {
      info.append(el('p', { class: 'line__meta', text: `${l.qty} db` }));
    }
    target.append(el('div', { class: 'line' }, img, info, el('span', { class: 'line__price', text: ft(priceOf(l) * l.qty) })));
  }
}

function renderDrawer() {
  const body = document.getElementById('cart-lines');
  const foot = document.getElementById('cart-foot');
  if (!body || !foot) return;
  foot.replaceChildren();
  if (!lines.length) {
    body.replaceChildren(el('div', { class: 'empty' }, el('p', { class: 'lead', text: 'A kosarad üres.' }), el('a', { class: 'btn btn--sm', href: `${root()}bolt.html`, text: 'Irány a bolt' })));
    return;
  }
  renderLines(body);
  foot.append(
    el('div', { class: 'sum' }, el('span', { text: 'Részösszeg' }), el('b', { text: ft(subtotal()) })),
    el('a', { class: 'btn', href: `${root()}kosar.html`, text: 'Pénztár' }),
  );
}

function renderBadge() {
  const n = cart.count();
  document.querySelectorAll<HTMLElement>('[data-cart-count]').forEach((b) => {
    b.textContent = String(n);
    b.classList.toggle('has-items', n > 0);
    b.closest('button')?.setAttribute('aria-label', `Kosár, ${n} tétel`);
  });
}

export function initCart() {
  const update = () => { renderBadge(); renderDrawer(); };
  window.addEventListener('cart:change', update);
  window.addEventListener('storage', (e) => { if (e.key === KEY) { lines = read(); update(); } });
  update();
}

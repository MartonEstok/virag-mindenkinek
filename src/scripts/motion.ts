import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

const html = document.documentElement;
const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const nbsp = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export function initMotion() {
  const reduced = html.classList.contains('reduced') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) { html.classList.add('motion-ready'); return; }
  const finePointer = matchMedia('(pointer: fine) and (hover: hover)').matches;
  html.classList.add('motion-ready');

  /* smooth scroll */
  const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  window.addEventListener('vm:lock', (e) => ((e as CustomEvent).detail ? lenis.stop() : lenis.start()));
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href*="#"]');
    if (!a) return;
    const u = new URL(a.href, location.href);
    if (u.pathname !== location.pathname || !u.hash) return;
    const t = document.querySelector(u.hash);
    if (t) { e.preventDefault(); lenis.scrollTo(t as HTMLElement, { offset: -70, duration: 1.6 }); }
  });

  /* header hides on scroll down, returns on scroll up */
  const header = $('#site-header')!;
  let lastY = 0;
  lenis.on('scroll', ({ scroll }: { scroll: number }) => {
    const down = scroll > lastY;
    header.classList.toggle('is-hidden', down && scroll > 500 && !html.classList.contains('scroll-locked'));
    lastY = scroll;
  });

  const ready = (document.fonts?.ready ?? Promise.resolve()).catch(() => undefined);
  let playHero: () => void = () => {};

  ready.then(() => {
    /* split headlines into masked lines */
    $$('[data-split]').forEach((el) => {
      const isHero = el.hasAttribute('data-hero-title');
      try {
        SplitText.create(el, {
          type: 'lines', mask: 'lines', autoSplit: true, aria: 'none',
          onSplit: (self) => {
            el.classList.add('is-split');
            const tween = gsap.from(self.lines, {
              yPercent: 115, duration: 1.25, ease: 'expo.out', stagger: 0.11, paused: isHero,
              scrollTrigger: isHero ? undefined : { trigger: el, start: 'top 88%', once: true },
            });
            if (isHero) playHero = () => tween.play();
            return tween;
          },
        });
      } catch { el.classList.add('is-split'); }
    });

    /* manifesto: words fill with scroll */
    $$('[data-fill]').forEach((el) => {
      const s = SplitText.create(el, { type: 'words', wordsClass: 'word', aria: 'none' });
      gsap.fromTo(s.words, { opacity: 0.16 }, {
        opacity: 1, ease: 'none', stagger: 0.6, duration: 1,
        scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 52%', scrub: 0.6 },
      });
    });
    ScrollTrigger.refresh();
  });

  /* generic reveals */
  ScrollTrigger.batch('[data-reveal]:not([data-reveal="mask"])', {
    start: 'top 90%', once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, overwrite: true, clearProps: 'willChange' }),
  });
  $$('[data-reveal="mask"]').forEach((el) => {
    gsap.to(el, { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 0 0)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    const img = $('img', el);
    if (img) gsap.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  /* parallax */
  const heroMedia = $('#hero-media');
  if (heroMedia) gsap.to(heroMedia, { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  $$('[data-parallax-bg] img').forEach((img) => gsap.fromTo(img, { yPercent: -9 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: img.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('.about__img img').forEach((img) => gsap.to(img, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: img.closest('.about__img'), start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* pillars: pinned photo cross-fades */
  const stackImgs = $$('#pillar-stack img');
  if (stackImgs.length) {
    $$('[data-pillar]').forEach((p, i) => ScrollTrigger.create({
      trigger: p, start: 'top 58%', end: 'bottom 58%',
      onToggle: (self) => { if (self.isActive) stackImgs.forEach((im, k) => im.classList.toggle('is-active', k === i)); },
    }));
  }

  /* counters count up once, then burst petals */
  $$('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    const o = { v: 0 };
    el.textContent = '0';
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: () => gsap.to(o, {
        v: target, duration: 2.4, ease: 'power3.out',
        onUpdate: () => { el.textContent = nbsp(Math.round(o.v)); },
        onComplete: () => { el.textContent = nbsp(target); burst(el); },
      }),
    });
  });
  function burst(host: HTMLElement) {
    const box = host.parentElement!;
    box.style.position = 'relative';
    for (let i = 0; i < 9; i++) {
      const p = document.createElement('i');
      p.style.cssText = 'position:absolute;left:30%;top:30%;width:.55rem;height:.9rem;border-radius:100% 0 100% 0;background:var(--blush);pointer-events:none;opacity:.95';
      box.append(p);
      const a = (Math.PI * 2 * i) / 9 + Math.random() * 0.5;
      gsap.to(p, { x: Math.cos(a) * (40 + Math.random() * 40), y: Math.sin(a) * (40 + Math.random() * 40) - 20, rotation: Math.random() * 360, opacity: 0, duration: 1.3, ease: 'power2.out', onComplete: () => p.remove() });
    }
  }

  /* process: horizontal pinned track on desktop, step markers elsewhere */
  const mm = gsap.matchMedia();
  const section = $('#folyamat');
  const track = $('#process-track');
  const steps = $$('[data-step]');
  if (section && track) {
    mm.add('(min-width: 1024px)', () => {
      section.classList.add('is-hscroll');
      const stem = document.createElement('div');
      stem.className = 'process__stem';
      stem.setAttribute('aria-hidden', 'true');
      $('.process__viewport', section)!.append(stem);
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 64);
      const tl = gsap.to([track, stem], {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: section, pin: true, scrub: 0.7, start: 'top top', end: () => '+=' + (dist() + 200),
          invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: (self) => {
            gsap.set(stem, { scaleX: self.progress, transformOrigin: 'left center' });
            steps.forEach((s, i) => s.classList.toggle('is-on', self.progress >= (i / steps.length) * 0.95));
          },
        },
      });
      stem.style.width = `${track.scrollWidth - 64}px`;
      ScrollTrigger.addEventListener('refreshInit', () => { stem.style.width = `${track.scrollWidth - 64}px`; });
      return () => { section.classList.remove('is-hscroll'); stem.remove(); steps.forEach((s) => s.classList.remove('is-on')); tl.kill(); };
    });
    mm.add('(max-width: 1023px)', () => {
      steps.forEach((s) => ScrollTrigger.create({ trigger: s, start: 'top 75%', onEnter: () => s.classList.add('is-on') }));
    });
  }

  /* layout changes (filters) */
  window.addEventListener('vm:layout', () => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());

  /* intro → hero */
  const heroFade = () => gsap.fromTo('[data-hero-fade]', { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.14, delay: 0.25, clearProps: 'transform' });
  const startHero = () => {
    const wait = ready.then(() => new Promise<void>((r) => requestAnimationFrame(() => r())));
    wait.then(() => { playHero(); heroFade(); });
  };
  if (html.classList.contains('js-intro')) runIntro(startHero);
  else startHero();

  function runIntro(done: () => void) {
    const intro = $('#intro')!;
    const petalWrap = $('#intro-petals')!;
    const word = $('#intro-word')!;
    try { sessionStorage.setItem('vm-intro', '1'); } catch { /* ignore */ }
    const split = SplitText.create(word, { type: 'chars', charsClass: 'intro__char' });
    const W = innerWidth, H = innerHeight;
    const petals: HTMLElement[] = [];
    for (let i = 0; i < 26; i++) { const p = document.createElement('span'); p.className = 'intro__petal'; petalWrap.append(p); petals.push(p); }
    gsap.set(split.chars, { yPercent: 120, opacity: 0, rotate: 8 });
    const tl = gsap.timeline({
      defaults: { ease: 'expo.out' },
      onComplete: () => { intro.remove(); html.classList.remove('js-intro'); ScrollTrigger.refresh(); },
    });
    petals.forEach((p, i) => {
      const a = (i / petals.length) * Math.PI * 2;
      const r = Math.max(W, H) * (0.55 + Math.random() * 0.3);
      tl.fromTo(p, { x: Math.cos(a) * r, y: Math.sin(a) * r, rotation: Math.random() * 360, opacity: 0, scale: 0.6 },
        { x: (Math.random() - 0.5) * W * 0.5, y: (Math.random() - 0.5) * H * 0.4, rotation: `+=${180 + Math.random() * 200}`, opacity: 0.9, scale: 0.8 + Math.random() * 1.1, duration: 1.2 }, 0.02 * i);
      tl.to(p, { y: '-=60', opacity: 0, duration: 0.7, ease: 'power2.in' }, 1.15 + 0.01 * i);
    });
    tl.to(split.chars, { yPercent: 0, opacity: 1, rotate: 0, duration: 0.8, stagger: 0.028 }, 0.15);
    tl.add(() => done(), 1.45);
    tl.to(intro, { yPercent: -104, duration: 0.95, ease: 'expo.inOut' }, 1.45);
    tl.fromTo('#hero-media', { scale: 1.18 }, { scale: 1, duration: 1.6, ease: 'expo.out' }, 1.45);
  }

  /* pointer-driven effects */
  if (finePointer) {
    html.classList.add('has-cursor');
    initCursor();
    initMagnetic();
    initTilt();
    initHeroGL();
  }

  function initCursor() {
    const cur = $('#cursor')!;
    const label = $('#cursor-label')!;
    const x = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
    const y = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
    window.addEventListener('pointermove', (e) => { cur.classList.add('is-on'); x(e.clientX); y(e.clientY); }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('is-on'));
    document.addEventListener('pointerover', (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor]');
      if (t) { label.textContent = t.dataset.cursor!; cur.classList.add('is-label'); } else cur.classList.remove('is-label');
    });
  }
  function initMagnetic() {
    $$('[data-magnetic]').forEach((b) => {
      const mx = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'power3' });
      const my = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'power3' });
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * 0.28); my((e.clientY - (r.top + r.height / 2)) * 0.38);
      });
      b.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
  }
  function initTilt() {
    $$('[data-tilt]').forEach((card) => {
      const img = $('.card__img', card);
      if (!img) return;
      gsap.set(img, { transformPerspective: 900 });
      const rx = gsap.quickTo(img, 'rotationX', { duration: 0.6, ease: 'power3' });
      const ry = gsap.quickTo(img, 'rotationY', { duration: 0.6, ease: 'power3' });
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 8); rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
      });
      card.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  }
  function initHeroGL() {
    const media = heroMedia;
    const img = media && $<HTMLImageElement>('img', media);
    if (!media || !img) return;
    import('./hero-gl').then((m) => m.initHeroGL(media, img)).catch(() => { /* image stays as the fallback */ });
  }
}

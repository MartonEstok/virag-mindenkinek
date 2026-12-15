import { Renderer, Program, Mesh, Triangle, Texture } from 'ogl';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const vertex = /* glsl */ `
attribute vec2 uv; attribute vec2 position; varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }`;

const fragment = /* glsl */ `
precision highp float;
uniform sampler2D tMap; uniform vec2 uRes; uniform vec2 uImg; uniform vec2 uMouse; uniform float uTime; uniform float uForce;
varying vec2 vUv;
void main() {
  vec2 ratio = vec2(min((uRes.x / uRes.y) / (uImg.x / uImg.y), 1.0), min((uRes.y / uRes.x) / (uImg.y / uImg.x), 1.0));
  vec2 uv = vec2(vUv.x * ratio.x + (1.0 - ratio.x) * 0.5, vUv.y * ratio.y + (1.0 - ratio.y) * 0.5);
  vec2 p = vUv - uMouse; p.x *= uRes.x / uRes.y;
  float d = length(p);
  vec2 dir = p / max(d, 0.0001);
  float wave = sin(d * 38.0 - uTime * 3.4) * exp(-d * 5.0) * uForce;
  uv += dir * wave * 0.02;
  uv += vec2(sin(uTime * 0.25 + vUv.y * 3.0), cos(uTime * 0.2 + vUv.x * 3.0)) * 0.0028;
  float ca = wave * 0.006;
  vec3 col = vec3(texture2D(tMap, uv + dir * ca).r, texture2D(tMap, uv).g, texture2D(tMap, uv - dir * ca).b);
  gl_FragColor = vec4(col, 1.0);
}`;

/** Cursor-driven ripple over the hero photo. The <img> stays underneath as the fallback. */
export function initHeroGL(media: HTMLElement, img: HTMLImageElement) {
  const renderer = new Renderer({ alpha: false, antialias: false, dpr: Math.min(window.devicePixelRatio || 1, 1.5), powerPreference: 'high-performance' });
  const gl = renderer.gl;
  if (!gl) return;
  const canvas = gl.canvas as HTMLCanvasElement;
  canvas.setAttribute('aria-hidden', 'true');
  media.append(canvas);

  const texture = new Texture(gl, { generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR });
  const program = new Program(gl, {
    vertex, fragment,
    uniforms: { tMap: { value: texture }, uRes: { value: [1, 1] }, uImg: { value: [1, 1] }, uMouse: { value: [0.5, 0.5] }, uTime: { value: 0 }, uForce: { value: 0 } },
  });
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

  const load = new Image();
  load.decoding = 'async';
  const resize = () => {
    renderer.setSize(media.clientWidth, media.clientHeight);
    program.uniforms.uRes.value = [gl.canvas.width, gl.canvas.height];
  };
  const target = { x: 0.5, y: 0.5, f: 0 };
  const cur = { x: 0.5, y: 0.5, f: 0 };
  let last = { x: 0, y: 0 };
  const hero = media.closest('section')!;
  hero.addEventListener('pointermove', (e) => {
    const r = media.getBoundingClientRect();
    target.x = (e.clientX - r.left) / r.width;
    target.y = 1 - (e.clientY - r.top) / r.height;
    const v = Math.hypot(e.clientX - last.x, e.clientY - last.y);
    last = { x: e.clientX, y: e.clientY };
    target.f = Math.min(1.4, target.f + v * 0.02);
  }, { passive: true });

  const update = (t: number) => {
    cur.x += (target.x - cur.x) * 0.12; cur.y += (target.y - cur.y) * 0.12;
    target.f *= 0.94; cur.f += (target.f - cur.f) * 0.1;
    const u = program.uniforms;
    u.uMouse.value = [cur.x, cur.y]; u.uTime.value = t; u.uForce.value = 0.25 + cur.f;
    renderer.render({ scene: mesh });
  };
  let running = false;
  const tick = (t: number) => update(t);
  const setRunning = (on: boolean) => {
    if (on === running) return;
    running = on;
    if (on) gsap.ticker.add(tick); else gsap.ticker.remove(tick);
  };

  load.onload = () => {
    texture.image = load;
    program.uniforms.uImg.value = [load.naturalWidth, load.naturalHeight];
    resize();
    update(0);
    canvas.classList.add('is-ready');
    ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom top', onToggle: (s) => setRunning(s.isActive) });
    window.addEventListener('resize', resize);
  };
  load.src = img.currentSrc || img.src;
}

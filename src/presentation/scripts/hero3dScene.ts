import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  AmbientLight,
  DirectionalLight,
  PointLight,
  NormalBlending,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
  CircleGeometry,
  BoxGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const PALETTE = ['#e8bcb9', '#f39f5a', '#ae445a', '#862549', '#f39f5a'];
const SCREEN_W = 600;
const SCREEN_H = 1347;
const SWITCH_MS = 3400;
const FADE_MS = 700;
const FRAME_MS = 1000 / 60 - 1;

/** Builds and runs the scene inside [stage]. Returns a function that tears it down. */
export async function createHeroScene(stage: HTMLElement): Promise<() => void> {
  const screens: string[] = JSON.parse(stage.dataset.screens ?? '[]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 900px)').matches;

  const renderer = new WebGLRenderer({ antialias: !small, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  stage.prepend(renderer.domElement);

  const scene = new Scene();
  // Three cheap lights instead of a reflection environment: an environment map costs a long
  // main-thread task (render + prefilter) that blocked slow phones for seconds.
  scene.add(new AmbientLight('#e8bcb9', 0.9));
  const key = new DirectionalLight('#ffffff', 2.2);
  key.position.set(3, 4, 6);
  scene.add(key);
  const rim = new PointLight('#f39f5a', 30, 12);
  rim.position.set(-3, -1, -2);
  scene.add(rim);

  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  // The canvas is 1.2x the stage (see Hero.astro), so the camera is 1.2x further: same phone size.
  const CANVAS_SCALE = 1.2;
  camera.position.set(0, 0, (small ? 11.5 : 10.5) * CANVAS_SCALE);

  // ---------- Phone ----------
  const phone = new Group();
  const bodyMat = new MeshStandardMaterial({ color: '#2a1d3f', metalness: 0.55, roughness: 0.3 });
  const body = new Mesh(new RoundedBoxGeometry(2.06, 4.36, 0.2, 6, 0.26), bodyMat);
  phone.add(body);

  // Screen: a canvas we draw screenshots into, with rounded corners and a cross-fade between screens.
  const canvas = document.createElement('canvas');
  canvas.width = SCREEN_W;
  canvas.height = SCREEN_H;
  const ctx = canvas.getContext('2d')!;
  const screenTex = new CanvasTexture(canvas);
  screenTex.colorSpace = SRGBColorSpace;
  screenTex.anisotropy = 4;
  const screen = new Mesh(new PlaneGeometry(1.9, 1.9 * (SCREEN_H / SCREEN_W)), new MeshBasicMaterial({ map: screenTex, transparent: true, toneMapped: false }));
  screen.position.z = 0.101;
  phone.add(screen);

  const camHole = new Mesh(new CircleGeometry(0.045, 24), new MeshBasicMaterial({ color: '#05040a' }));
  camHole.position.set(0, 2.0, 0.103);
  phone.add(camHole);

  const btnMat = new MeshStandardMaterial({ color: '#3a2a52', metalness: 0.6, roughness: 0.35 });
  for (const [y, h] of [[0.9, 0.55], [0.15, 0.32]] as const) {
    const b = new Mesh(new BoxGeometry(0.04, h, 0.08), btnMat);
    b.position.set(1.04, y, 0);
    phone.add(b);
  }
  phone.rotation.set(-0.08, -0.38, 0.06);
  phone.scale.setScalar(1.15);
  scene.add(phone);

  await nextFrame();

  // ---------- Particle orb ----------
  const count = small ? 900 : 1800;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const c = new Color();
  // The phone sits inside the cloud and no dot may ever pass over it:
  //  - dots IN FRONT of the phone (z > CLEAR_Z) only exist outside a circle (CLEAR_R) larger than
  //    the phone's outline (corners included, with its sway and bob);
  //  - dots BEHIND it may be anywhere on the shell.
  // The cloud spins only around the camera axis (z), which keeps that clear zone where it is.
  const CLEAR_R = 3.05;
  const CLEAR_Z = -0.45;
  for (let i = 0; i < count; i++) {
    let x = 0, y = 0, z = 0;
    do {
      const u = Math.random() * 2 - 1;
      const theta = Math.random() * Math.PI * 2;
      const r = 3.05 + Math.random() * 0.9;
      const sxy = Math.sqrt(1 - u * u);
      x = r * sxy * Math.cos(theta);
      y = r * u * 1.08;
      z = r * sxy * Math.sin(theta);
    } while (z > CLEAR_Z && Math.hypot(x, y) < CLEAR_R);
    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;
    c.set(PALETTE[(Math.random() * PALETTE.length) | 0]);
    col.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  geo.setAttribute('color', new BufferAttribute(col, 3));
  // Points are squares by default: a small soft-edged disc texture makes every particle round.
  const dotMat = new PointsMaterial({ size: 0.075, map: discTexture(), alphaTest: 0.02, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, sizeAttenuation: true });
  const orb = new Points(geo, dotMat);
  scene.add(orb);

  const applyTheme = () => {
    const light = document.documentElement.dataset.theme === 'light';
    dotMat.blending = light ? NormalBlending : AdditiveBlending;
    dotMat.size = light ? 0.085 : 0.075;
    dotMat.opacity = light ? 0.75 : 0.9;
    dotMat.needsUpdate = true;
    bodyMat.color.set(light ? '#3b2a52' : '#2a1d3f');
  };
  applyTheme();

  await nextFrame();

  // ---------- Screens ----------
  const images = await Promise.all(screens.map(loadImage));
  let current = 0;
  let fadeFrom = -1;
  let fadeStart = 0;
  let lastSwitch = performance.now();
  const drawScreen = (now: number) => {
    ctx.clearRect(0, 0, SCREEN_W, SCREEN_H);
    ctx.save();
    roundRect(ctx, 0, 0, SCREEN_W, SCREEN_H, 54);
    ctx.clip();
    const k = fadeFrom >= 0 ? Math.min(1, (now - fadeStart) / FADE_MS) : 1;
    if (fadeFrom >= 0 && k < 1) {
      ctx.globalAlpha = 1;
      ctx.drawImage(images[fadeFrom], 0, 0, SCREEN_W, SCREEN_H);
      ctx.globalAlpha = easeInOut(k);
    }
    ctx.drawImage(images[current], 0, 0, SCREEN_W, SCREEN_H);
    ctx.restore();
    screenTex.needsUpdate = true;
    if (k >= 1) fadeFrom = -1;
  };
  drawScreen(performance.now());

  // ---------- Pointer (desktop: mouse position; touch: drag) ----------
  let targetX = 0, targetY = 0;
  let rect = stage.getBoundingClientRect();
  const onPointer = (e: PointerEvent) => {
    const r = rect;
    targetY = ((e.clientX - (r.left + r.width / 2)) / window.innerWidth) * 1.1;
    targetX = ((e.clientY - (r.top + r.height / 2)) / window.innerHeight) * 0.5;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });
  const onScroll = () => { rect = stage.getBoundingClientRect(); };
  window.addEventListener('scroll', onScroll, { passive: true });

  // ---------- Size ----------
  const resize = () => {
    rect = stage.getBoundingClientRect();
    const width = rect.width * CANVAS_SCALE;
    const height = rect.height * CANVAS_SCALE;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  resize();

  // ---------- Loop: runs only while visible ----------
  let raf = 0;
  let visible = true;
  let lastFrame = 0;
  const t0 = performance.now();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (now - lastFrame < FRAME_MS) return; // cap at 60 fps on 90/120 Hz screens
    lastFrame = now;
    const t = (now - t0) / 1000;

    if (now - lastSwitch > SWITCH_MS && images.length > 1) {
      fadeFrom = current;
      current = (current + 1) % images.length;
      fadeStart = now;
      lastSwitch = now;
    }
    if (fadeFrom >= 0) drawScreen(now);

    const swayY = Math.sin(t * 0.5) * 0.18;
    const swayX = Math.sin(t * 0.7) * 0.05;
    phone.rotation.y += (-0.38 + swayY + targetY - phone.rotation.y) * 0.05;
    phone.rotation.x += (-0.08 + swayX + targetX - phone.rotation.x) * 0.05;
    phone.position.y = Math.sin(t * 0.9) * 0.08;
    orb.rotation.z = t * 0.05; // camera-axis spin only: keeps the space in front of the phone clear
    renderer.render(scene, camera);
  };
  const run = () => { if (!raf && visible && !document.hidden) { lastFrame = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) run(); else stop(); });
  io.observe(stage);
  const onVis = () => (document.hidden ? stop() : run());
  document.addEventListener('visibilitychange', onVis);
  const onTheme = () => { applyTheme(); if (reduced) renderer.render(scene, camera); };
  window.addEventListener('themechange', onTheme);

  // Compile shaders and upload textures before the first visible frame, then show it.
  renderer.compile(scene, camera);
  await nextFrame();
  if (reduced) renderer.render(scene, camera);
  else run();
  stage.classList.add('is-live');

  return () => {
    stop();
    io.disconnect();
    ro.disconnect();
    window.removeEventListener('pointermove', onPointer);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('themechange', onTheme);
    document.removeEventListener('visibilitychange', onVis);
    renderer.dispose();
    renderer.domElement.remove();
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A 64px white disc with a soft edge, used as the shape of each particle. */
function discTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.55, 'rgba(255,255,255,1)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(32, 32, 32, 0, Math.PI * 2);
  g.fill();
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

const easeInOut = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

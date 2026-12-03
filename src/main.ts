import './style.css';
import { reviewSeed } from './composition';
import { direct } from './director';
import { blendPalette, palettes } from './palette';
import { Painting } from './painting';
import { createRenderer } from './renderer';
import { reviewTime } from './timing';

const view = document.querySelector<HTMLElement>('#view')!;
const canvas = document.querySelector<HTMLCanvasElement>('#painting')!;
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const query = new URLSearchParams(location.search);
const requestedSeed = Number(query.get('seed') ?? crypto.getRandomValues(new Uint32Array(1))[0]);
const paintAt = direct(Number.isSafeInteger(requestedSeed) ? requestedSeed : reviewSeed);
const fixedPalette = palettes.find(palette => palette.id === query.get('palette'));
const painting = new Painting();
const stillStart = preference.matches || query.get('motion') === 'still';
const requestedTime = Number(query.get('at') ?? (stillStart ? 21 : reviewTime));
let time = Number.isFinite(requestedTime) ? Math.max(0, Math.min(1800, requestedTime)) : reviewTime;
let paused = false;
let previousTimestamp = 0;
let request = 0;

function render() {
  const scene = paintAt(time);
  const palette = fixedPalette ?? blendPalette(palettes[scene.palette],
    palettes[scene.nextPalette], scene.blend);
  painting.draw(palette, scene);
  renderer?.present();
}

function useFallback() {
  renderer?.dispose();
  renderer = null;
  const staticCanvas = painting.surface.canvas;
  staticCanvas.id = 'painting';
  staticCanvas.setAttribute('role', 'img');
  staticCanvas.setAttribute('aria-label', canvas.getAttribute('aria-label')!);
  canvas.replaceWith(staticCanvas);
  render();
}

let renderer = createRenderer(canvas, painting.surface.canvas, useFallback);

function resize() {
  const w = view.clientWidth;
  const h = view.clientHeight;
  const ratio = Math.min(devicePixelRatio, 1.6, Math.sqrt(2_000_000 / (w * h)));
  painting.resize(Math.max(1, Math.round(w * ratio)), Math.max(1, Math.round(h * ratio)));
  renderer?.resize();
  render();
}

function canAnimate() {
  return !document.hidden && !preference.matches && !paused && query.get('motion') !== 'still';
}

function tick(timestamp: number) {
  request = 0;
  if (!canAnimate()) {
    previousTimestamp = 0;
    return;
  }
  if (!previousTimestamp || timestamp - previousTimestamp >= 28) {
    time += previousTimestamp ? Math.min(.18, (timestamp - previousTimestamp) / 1000) : 0;
    previousTimestamp = timestamp;
    render();
  }
  schedule();
}

function schedule() {
  if (!request && canAnimate()) request = requestAnimationFrame(tick);
}

function resetClock() {
  previousTimestamp = 0;
  schedule();
}

window.addEventListener('keydown', event => {
  if (event.code !== 'Space' || event.repeat) return;
  event.preventDefault();
  paused = !paused;
  resetClock();
});
preference.addEventListener('change', resetClock);
document.addEventListener('visibilitychange', resetClock);
window.addEventListener('resize', resize);
window.addEventListener('pagehide', event => {
  if (!event.persisted) renderer?.dispose();
});
if (!renderer) useFallback();
resize();
schedule();

// Waiting workers activate naturally when the artwork is closed.
if (import.meta.env.PROD && location.protocol !== 'file:' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js')
    .catch(error => console.warn('Offline setup failed', error));
}

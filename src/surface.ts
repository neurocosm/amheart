import { randomFrom } from './composition.ts';

export function canvas2d() {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D is unavailable');
  return { canvas, context };
}

export function makeGrain() {
  const { canvas, context } = canvas2d();
  canvas.width = canvas.height = 256;
  const random = randomFrom(794);
  const pixels = context.createImageData(256, 256);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const color = random() > .54 ? 255 : 28;
    pixels.data[i] = color;
    pixels.data[i + 1] = color;
    pixels.data[i + 2] = color;
    pixels.data[i + 3] = random() ** 2 * 43;
  }
  context.putImageData(pixels, 0, 0);
  return canvas;
}

type Point = [number, number];
export type Curve = (t: number) => Point;

export function brush(ctx: CanvasRenderingContext2D, curve: Curve, width: number,
  color: string, opacity: number, seed: number, coverage = 1, woody = false) {
  const count = Math.ceil(112 * coverage);
  if (!count || opacity < .001) return;
  const points = Array.from({ length: count + 1 }, (_, i) => {
    const t = i / 112;
    const [x, y] = curve(t);
    const [nx, ny] = curve(t + .001);
    const length = Math.hypot(nx - x, ny - y) || 1;
    const taper = woody ? Math.max(.045, (1 - t) ** .71 * Math.min(1, (1 - i / count) * 8))
      : Math.min(1, .08 + Math.sin(Math.PI * i / count) ** .65 * 1.2);
    return { x, y, dx: (y - ny) / length, dy: (nx - x) / length, taper };
  });
  const random = randomFrom(seed);
  const track = (offset: number, phase: number, start: number, end: number) => {
    for (let i = start; i <= end; i++) {
      const { x, y, dx, dy, taper } = points[i];
      const wobble = .033 * Math.sin(i * .76 + phase) + .05 * Math.cos(i * .24 - phase);
      const shift = (offset + wobble) * width * taper;
      if (i === start) ctx.moveTo(x + dx * shift, y + dy * shift);
      else ctx.lineTo(x + dx * shift, y + dy * shift);
    }
  };

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  for (let layer = 0; layer < 4; layer++) {
    ctx.beginPath();
    ctx.globalAlpha = opacity * (.34 + layer * .08);
    ctx.lineWidth = width * (.044 + layer * .018);
    for (let strand = layer; strand < 28; strand += 4) {
      const offset = (strand / 27 - .5) * .98;
      const start = Math.floor(random() ** 2 * count * .30);
      const end = Math.ceil(count * (.64 + random() * .36));
      track(offset, random() * 6, start, end);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

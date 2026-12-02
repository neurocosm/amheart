import type { Composition } from './composition';
import { randomFrom } from './composition';
import { gesture } from './motif';
import { mixColor } from './palette';
import type { Palette } from './palette';
import { brush, canvas2d, makeGrain } from './surface';
import type { Curve } from './surface';
import { ease } from './timing';
import type { frame } from './timing';
import type { Family } from './director';
import { routes } from './routes';

export class Painting {
  readonly surface = canvas2d();
  private readonly ground = canvas2d();
  private readonly grain = makeGrain();
  private groundKey = '';

  resize(width: number, height: number) {
    this.surface.canvas.width = this.ground.canvas.width = width;
    this.surface.canvas.height = this.ground.canvas.height = height;
    this.groundKey = '';
  }

  private layGround(palette: Palette) {
    const key = palette.background.join();
    if (this.groundKey === key) return;
    this.groundKey = key;
    const { canvas, context: ctx } = this.ground;
    const { width: w, height: h } = canvas;
    const [base, wash, edge, light] = palette.background;
    const unit = Math.min(w, h);
    ctx.clearRect(0, 0, w, h);
    const random = randomFrom(5184);
    const sweep = (color: string, x: number, y: number, rx: number, ry: number, angle: number) => {
      ctx.save();
      ctx.translate(x * w, y * h);
      ctx.rotate(angle);
      ctx.scale(rx * w, ry * h);
      const pigment = ctx.createRadialGradient(0, 0, .10, 0, 0, 1);
      pigment.addColorStop(0, color);
      pigment.addColorStop(.53, color + '9e');
      pigment.addColorStop(1, color + '00');
      ctx.fillStyle = pigment;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    };
    sweep(wash, .19, .76, .67, .48, -.32);
    sweep(edge, .84, .16, .64, .57, -.38);
    sweep(wash, .83, .84, .49, .30, -.44);
    sweep(light, .48, .50, .44, .45, -.28);

    const darkFleck = mixColor(wash, edge, .42);
    const lightFleck = mixColor(base, light, .66);
    for (let i = 0; i < 1400; i++) {
      const x = random();
      const y = random();
      const field = Math.sin(x * 7 + y * 5);
      const radius = (.0005 + random() ** 3 * .009) * unit;
      ctx.globalAlpha = (.04 + random() * .27) * (.55 + Math.abs(field) * .45);
      ctx.fillStyle = field > .15 ? darkFleck : lightFleck;
      ctx.beginPath();
      ctx.ellipse(x * w, y * h, radius, radius * (.22 + random() * .47), -.42 + random(), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  draw(palette: Palette, frames: readonly {
    composition: Composition;
    family: Family;
    state: ReturnType<typeof frame>;
  }[]) {
    const { state } = frames[0];
    this.layGround(palette);
    const { canvas, context: ctx } = this.surface;
    const { width: w, height: h } = canvas;
    ctx.fillStyle = palette.background[0];
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * (.5 - .013 * state.drift), h * (.5 + .009 * state.undulation));
    ctx.transform(1.09 + .018 * state.undulation, .012 * state.drift,
      -.019 * state.undulation, 1.10 - .014 * state.undulation, 0, 0);
    ctx.drawImage(this.ground.canvas, -w / 2, -h / 2);
    ctx.restore();
    for (const { composition, family, state } of frames) {
      if (state.opacity > .001) this.drawMotif(composition, family, palette, state);
    }
    ctx.globalAlpha = .34;
    ctx.fillStyle = ctx.createPattern(this.grain, 'repeat')!;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }

  private drawMotif(scene: Composition, family: Family, palette: Palette, state: ReturnType<typeof frame>) {
    const { canvas: { width: w, height: h }, context: ctx } = this.surface;
    const unit = Math.min(w * .34, h * .365);
    ctx.save();
    ctx.translate(w * (.50 + .024 * state.drift), h * (.47 - .014 * state.undulation));
    ctx.rotate(scene.angle + .060 * state.morph + .034 * state.drift);
    ctx.scale(unit * state.breath * scene.width, unit * state.breath);
    const { primary: p, outline: o, accent: a, highlight: l } = palette;
    const stroke = (curve: Curve, width: number, color: string, opacity: number, offset: number, growth = 1) =>
      brush(ctx, curve, width, color, opacity * state.opacity, scene.seed + offset, growth);
    if (family !== 'heart') {
      for (const [index, curve] of routes(family, scene, state.morph).entries()) {
        const delay = family === 'branch' ? [0, 6, 8, 4][index] : index * 2.4;
        const growth = ease(delay, delay + (index === 0 ? 12 : 10), state.age);
        const width = index === 0 ? .19 : index === 1 ? .135 : .095;
        const seed = 100 + index * 10;
        stroke(curve, width * 1.38, o[index % 2], .88, seed, growth);
        stroke(curve, width, index === 1 ? a[0] : p[index % 3], .97, seed + 1, growth);
        const edge: Curve = t => {
          const [x, y] = curve(t);
          return [x - width * .18, y - width * .16];
        };
        stroke(edge, width * .28, index === 0 ? p[2] : a[1], .84, seed + 2, growth);
        stroke(edge, width * .08, l[0], .73, seed + 3, growth);
      }
      ctx.restore();
      return;
    }

    const sweep = (start: number, length: number, radius: number, drift: number): Curve => t => {
      const theta = start + t * length;
      const r = radius - t * drift;
      return [Math.cos(theta) * r - .06, Math.sin(theta) * r * .85 + .07];
    };

    stroke(sweep(2.48, 3.71, 1.25, .31), .29, p[2], .44, 67);
    stroke(sweep(2.58, 3.44, 1.31, .34), .15, a[0], .61, 70);
    stroke(sweep(2.71, 2.63, 1.38, .39), .075, o[1], .56, 72);
    stroke(sweep(.29, 2.42, 1.30, .21), .19, p[1], .44, 40);
    stroke(sweep(.39, 2.11, 1.38, .29), .09, p[2], .55, 43);

    const heartBand = (scale: number, dx: number, dy: number, phase = 0): Curve => t => {
      const [x, y] = gesture(phase + t * (1 - phase), state.morph, scene.lean);
      const uneven = .016 * Math.sin(t * 19 + scene.phase);
      return [dx + x * scale + uneven, dy + y * scale];
    };
    const reveal = state.coverage;
    stroke(heartBand(1.02, .01, .02), .26, p[2], .7, 5, reveal);
    stroke(heartBand(1.01, -.023, .035), .192, o[0], .96, 4, reveal);
    stroke(heartBand(.98, .012, -.017), .17, p[0], .91, 1, reveal);
    stroke(heartBand(.94, .033, -.034, .018), .105, p[1], .9, 2, reveal);
    stroke(heartBand(.91, .015, -.032, .024), .033, l[0], .69, 3, reveal);
    stroke(heartBand(.74, .015, .084, .045), .098, p[2], .69, 21, reveal);
    stroke(heartBand(.67, .018, .09, .12), .06, a[0], .61, 22, reveal);

    const curl: Curve = t => {
      const angle = t * 10.4 + .68;
      const radius = .49 * Math.max(0, 1 - t) ** 1.3 + .031;
      return [Math.cos(angle) * radius + scene.curlOffset + state.morph * .44,
        Math.sin(angle) * radius * .83 + .13 - state.morph * .29];
    };
    stroke(curl, .21, p[2], .52, 30, reveal);
    stroke(curl, .133, a[0], .81, 31, reveal);
    stroke(curl, .062, o[1], .84, 32, reveal);
    stroke(t => { const [x, y] = curl(t); return [x - .027, y - .034]; }, .036, l[0], .84, 33, reveal);

    for (const [index, ring] of scene.rings.entries()) {
      const oval: Curve = t => {
        const angle = ring.tilt + t * 5.91;
        const r = ring.radius * (1.08 - t * .23);
        return [ring.x + Math.cos(angle) * r, ring.y - .24 + Math.sin(angle) * r * .76];
      };
      stroke(oval, .028, index % 2 ? p[0] : a[0], .72, 80 + index, reveal);
      stroke(t => { const [x, y] = oval(t); return [x - .01, y - .018]; },
        .013, l[0], .82, 92 + index, reveal);
    }
    ctx.restore();
  }
}

import { randomFrom } from './composition';
import type { Scene } from './director';
import { paintOrchard } from './orchard';
import { mixColor } from './palette';
import type { Palette } from './palette';
import { canvas2d, makeGrain } from './surface';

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

  draw(palette: Palette, scene: Scene) {
    const { state } = scene;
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
    const unit = Math.min(w * .384, h * .323) * state.breath;
    ctx.save();
    ctx.translate(w * (.5 + .012 * state.drift), h * .49);
    ctx.scale(unit * scene.mirror, unit);
    paintOrchard(ctx, scene, palette);
    ctx.restore();
    ctx.globalAlpha = .34;
    ctx.fillStyle = ctx.createPattern(this.grain, 'repeat')!;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }
}

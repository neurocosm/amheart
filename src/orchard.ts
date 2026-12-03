import type { Scene } from './director';
import { flowingPath, heart } from './motif.ts';
import type { Palette } from './palette';
import { brush } from './surface.ts';
import type { Curve } from './surface.ts';
import { ease } from './timing.ts';

type Point = [number, number];

const pointOnHeart = heart(.5, 0)[1];

export function spiralFruit(t: number, hand = 1, loosen = 0): Point {
  const angle = -Math.PI / 2 + hand * t * Math.PI * (4.35 - 2.35 * loosen);
  const radius = 1 - (.94 - .72 * loosen) * Math.min(1, t);
  return [Math.cos(angle) * radius, Math.sin(angle) * radius * .92];
}

export function bloomCurve(t: number, morph: number, lean: number): Point {
  const [sx, sy] = spiralFruit(t, 1, ease(0, .55, morph));
  const shape = ease(.26, 1, morph);
  const [hx, hy] = heart(t, lean);
  return [sx + (hx - sx) * shape, sy + (hy - sy) * shape];
}

export function paintOrchard(ctx: CanvasRenderingContext2D, scene: Scene, palette: Palette) {
  const { age, actionAge, focus, opacity, sceneSeed, treeOpacity } = scene;
  const { primary, accent, highlight, outline } = palette;
  const treeLight = accent[0];
  const paint = (curve: Curve, width: number, colors: [string, string], id: number, growth: number, alpha = 1, woody = false) => {
    brush(ctx, curve, width * 1.35, outline[0], alpha * opacity, sceneSeed + id, growth, woody);
    brush(ctx, curve, width, colors[0], alpha * opacity, sceneSeed + id + 1, growth, woody);
    brush(ctx, curve, width * .32, colors[1], alpha * opacity * .88, sceneSeed + id + 2, growth, woody);
  };
  const leaf = (x: number, y: number, angle: number, scale: number, growth: number, id: number, alpha: number) => {
    if (growth <= 0 || alpha <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale * growth, scale * growth);
    const contour: Curve = t => {
      const [x, y] = heart(t, 0);
      return [x * .72, y - pointOnHeart];
    };
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const [px, py] = contour(i / 48);
      if (!i) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = id % 2 ? primary[0] : accent[0];
    ctx.globalAlpha = alpha * opacity * .38;
    ctx.fill();
    ctx.globalAlpha = 1;
    paint(contour, .16, [id % 2 ? primary[0] : accent[0], highlight[0]], id, 1, alpha);
    ctx.restore();
  };

  if (treeOpacity > 0) {
    const bark: [string, string] = scene.form === 'birch'
      ? [highlight[0], accent[0]]
      : [outline[1], treeLight];
    scene.tree.branches.forEach(({ curve, start, duration, width }, i) =>
      paint(curve, width, bark, 5 + i * 3, ease(start, start + duration, age), treeOpacity, true));
    scene.tree.foliage.forEach(({ point: [x, y], angle, size, start }, i) => {
      const extent = size * ease(start, start + 3, age);
      if (!extent) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = i % 4 ? accent[0] : highlight[0];
      ctx.globalAlpha = treeOpacity * opacity * (i % 4 ? .47 : .27);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-extent * .54, -extent * .69, 0, -extent * 1.7);
      ctx.quadraticCurveTo(extent * .62, -extent * .75, 0, 0);
      ctx.fill();
      ctx.restore();
    });
    scene.tree.leaves.forEach(({ point: [x, y], angle, size, start }, i) =>
      leaf(x, y, angle, size, ease(start, start + 4, age), 60 + i * 3, treeOpacity));
  }

  const fruitGrowth = ease(14, 20, age);
  if (fruitGrowth <= 0) return;
  const featured = scene.tree.anchors[scene.featured];
  const companion = scene.tree.anchors.reduce((furthest, anchor) =>
    Math.abs(anchor[0] - featured[0]) > Math.abs(furthest[0] - featured[0]) ? anchor : furthest);
  const hangingFruit = ([ax, ay]: Point, size: number, id: number) => {
    const direction = ax < 0 ? -1 : 1;
    const x = ax + direction * .055;
    const y = ay + .13 + .92 * size;
    paint(flowingPath([[ax, ay], [ax, ay + .07], [x, ay + .13]]), .024,
      [treeLight, highlight[0]], id, ease(13, 15, age), treeOpacity);
    return [x, y] as Point;
  };
  if (treeOpacity > 0) {
    const [x, y] = hangingFruit(companion, .135, 110);
    paint(t => {
      const [px, py] = spiralFruit(t, -1);
      return [x + px * .135, y + py * .135];
    }, .041, [primary[2], highlight[0]], 113, fruitGrowth, treeOpacity);
  }

  const attachedBloom = scene.event === 'branch-bloom' ? ease(2, 9, actionAge) : 0;
  const ripeness = scene.event === 'ripen' ? ease(0, 6, actionAge) : 0;
  const smallScale = .155 + .045 * ripeness;
  const [attachedX, attachedY] = hangingFruit(featured, smallScale, 116);
  const x = attachedX * (1 - focus);
  const y = attachedY + (-.42 - attachedY) * focus;
  const scale = smallScale + (.836 - smallScale) * focus;
  if (attachedBloom > 0) {
    const bud = scene.tree.leaves.reduce((tip, candidate) =>
      Math.abs(candidate.point[0] - featured[0]) < Math.abs(tip.point[0] - featured[0]) ? candidate : tip);
    const [bx, by] = bud.point;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(bud.angle);
    const full = bud.size + .14 * attachedBloom;
    const petal: Curve = t => {
      const [px, py] = heart(t, scene.lean);
      return [px * full, (py - pointOnHeart) * full];
    };
    paint(petal, .024, [primary[1], highlight[0]], 120, attachedBloom);
    ctx.restore();
  }
  const tip = heart(.5, scene.lean);
  const verticalScale = scale * (1 + .022 * focus * Math.sin(age * 1.1));
  const stemPath = flowingPath([
    [x + tip[0] * scale, y + tip[1] * verticalScale], [-.10,.57], [.08,.92], [-.04,1.30]
  ]);
  if (scene.stem > 0) {
    paint(stemPath, .076, [treeLight, highlight[0]], 90, scene.stem);
    const [lx, ly] = stemPath(.43);
    const [rx, ry] = stemPath(.65);
    leaf(lx, ly, -.94, .27, ease(21, 25, actionAge), 95, 1);
    leaf(rx, ry, .99, .24, ease(22.4, 26, actionAge), 98, 1);
  }
  const bloom: Curve = t => {
    const [px, py] = bloomCurve(t, scene.morph, scene.lean);
    return [x + px * scale, y + py * verticalScale];
  };
  paint(bloom, .053 + .106 * focus, [primary[0], primary[2]], 102, fruitGrowth);
  paint(t => {
    const [px, py] = bloom(t);
    return [x + (px - x) * .88, y + (py - y) * .88];
  }, .021 + .034 * focus, [primary[1], highlight[0]], 107, fruitGrowth, .74 * focus);

  paint(t => {
    const [px, py] = spiralFruit(t, scene.mirror);
    return [x - scale * .32 + px * scale * .30, y + py * scale * .29];
  }, .055, [accent[0], highlight[0]], 112, focus * ease(9, 12, actionAge), 1 - ease(16, 19, actionAge));
}

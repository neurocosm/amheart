import { flowingPath } from './motif.ts';
import type { Curve } from './surface.ts';

export const silhouettes = ['spreading', 'forked', 'windswept', 'willow', 'live-oak', 'birch', 'old-apple'] as const;
export type Silhouette = (typeof silhouettes)[number];
type Point = [number, number];

const profiles = {
  spreading: { height: .74, bend: .10, width: 1.18, base: .67, limbs: [[.24,-.96,.66],[.29,.91,.55],[.51,-.66,.64],[.59,.65,.68],[.73,-.32,.49]] },
  forked: { height: 1.00, bend: -.11, width: .74, base: .94, limbs: [[.32,-.80,.68],[.43,.74,.66],[.53,-.48,.80],[.62,.58,.76]] },
  windswept: { height: .85, bend: .72, width: .96, base: .84, limbs: [[.33,.92,.29],[.49,.85,.42],[.64,.69,.41],[.47,-.49,.49]] },
  willow: { height: 1, bend: .16, width: 1.08, base: 1.03, limbs: [[.38,-.84,1.01],[.45,.88,.94],[.56,-.65,.76],[.61,.64,.81],[.71,-.42,.57],[.74,.33,.51]] },
  'live-oak': { height: .77, bend: -.20, width: 1.19, base: .97, limbs: [[.39,-.98,.48],[.44,.97,.46],[.55,-.75,.63],[.61,.71,.62],[.76,-.49,.51],[.79,.38,.45]] },
  birch: { height: 1.14, bend: .13, width: .66, base: 1.02, limbs: [[.48,-.53,.47],[.57,.57,.53],[.66,-.45,.44],[.75,.43,.38]] },
  'old-apple': { height: .72, bend: -.42, width: .89, base: .93, limbs: [[.39,-.93,.46],[.47,.97,.62],[.64,-.62,.69],[.71,.65,.61]] }
} satisfies Record<Silhouette, { height: number; bend: number; width: number; base: number; limbs: number[][] }>;

export function growTree(form: Silhouette, random: () => number) {
  const profile = profiles[form];
  const height = profile.height * (1.72 + random() * .25);
  const width = profile.width * (.88 + random() * .24);
  const bend = profile.bend * (.78 + random() * .27);
  const sway = (random() - .5) * .30;
  const trunk = flowingPath(Array.from({ length: 6 }, (_, i): Point => {
    const t = i / 5;
    return [bend * t * t - bend * .38 + Math.sin(t * Math.PI * 2) * sway,
      profile.base - height * t];
  }));
  const trunkWidth = form === 'live-oak' ? .27 : form === 'birch' ? .093 : form === 'old-apple' ? .22 : .17;
  const branches = [{ curve: trunk, start: 0, duration: 10, width: trunkWidth }];
  const foliage: { point: Point; angle: number; size: number; start: number }[] = [];
  const root = trunk(0);
  for (const direction of [-1, 1]) {
    const spread = direction * (.13 + random() * .17);
    branches.push({ curve: flowingPath([root, [root[0] + spread * .4, root[1] + .065],
      [root[0] + spread, root[1] + .085]]), start: .2, duration: 4, width: trunkWidth * .49 });
  }
  const leaves: { point: Point; angle: number; size: number; start: number }[] = [];
  const addLeaf = (point: Point, side: number, start: number) => {
    leaves.push({ point, angle: side * (.18 + random() * .85), size: .095 + random() * .075, start });
  };

  if (form === 'birch') {
    for (const [direction, heightFraction] of [[-1, .81], [1, .90]]) {
      const companion = flowingPath([root, [root[0] + direction * .24, root[1] - .53],
        [root[0] + direction * .37, root[1] - height * .63],
        [root[0] + direction * .47, root[1] - height * heightFraction]]);
      branches.push({ curve: companion, start: 1 + direction * .5, duration: 10, width: .073 });
      for (const junction of [.54, .72, .85]) {
        const [x, y] = companion(junction);
        const tip: Point = [x + direction * (.15 + random() * .18), y - .21 - random() * .12];
        branches.push({ curve: flowingPath([[x,y], [x + direction * .11, y - .08], tip]),
          start: 5 + junction * 6, duration: 4, width: .032 });
        addLeaf(tip, direction, 9 + junction * 6);
      }
    }
  }

  const anchors = profile.limbs.map(([junction, span, lift], index) => {
    const root = trunk(junction);
    const spread = span * width * (.80 + random() * .24);
    const up = lift * (.86 + random() * .20);
    const tip: Point = [root[0] + spread, Math.max(-1.10, root[1] - up)];
    const droop = form === 'old-apple' && index < 2 ? .24 : 0;
    tip[1] += droop;
    const limb = flowingPath([root, [root[0] + spread * .45, root[1] - up * .20],
      [root[0] + spread * .79, root[1] - up * .65 - droop * .65], tip]);
    const start = 2.3 + junction * 6;
    const side = Math.sign(span);
    branches.push({ curve: limb, start, duration: 6, width: (form === 'live-oak' ? .14 : form === 'birch' ? .06 : .10) * (1 - index * .083) });
    if (form === 'willow') {
      for (const [strand, junction] of [.63, .82, 1].entries()) {
        const [x, y] = limb(junction);
        const drop = .36 + random() * .42;
        const tail = flowingPath([[x,y], [x + side * .11, y - .095],
          [x + side * .17, y + drop * .36], [x + side * .12, y + drop]]);
        const hangStart = start + 5 + strand * .5;
        branches.push({ curve: tail, start: hangStart, duration: 5, width: .021 });
        for (const t of [.29,.47,.64,.79,.94]) {
          foliage.push({ point: tail(t), angle: Math.PI * (.78 + random() * .45),
            size: .024 + random() * .030, start: hangStart + t * 5 });
        }
        if (strand === 1) {
          leaves.push({ point: tail(.86), angle: Math.PI + side * .32, size: .078, start: hangStart + 5 });
        }
      }
    } else {
      addLeaf(tip, side, start + 6);
      if (form === 'live-oak') {
        // Small sprays fan from the outer limbs, leaving space between crowns.
        for (const [spray, junction] of [.74, .88, .97].entries()) {
          const [x, y] = limb(junction);
          const fan = (spray - 1) * .13 + side * .055;
          const end: Point = [x + fan, y - .16 - random() * .13];
          const shoot = flowingPath([[x, y], [x + fan * .35, y - .085], end]);
          branches.push({ curve: shoot, start: start + 5 + spray * .3, duration: 4, width: .025 });
          for (const t of [.44, .63, .81, .98]) {
            for (const direction of [-1, 1]) {
              foliage.push({ point: shoot(t), angle: direction * (.45 + random() * .85),
                size: .049 + random() * .060, start: start + 7 + t * 3 });
            }
          }
        }
      }
      if (form === 'live-oak' || form === 'old-apple' || form === 'birch') {
        for (const t of [.68,.84,1]) {
          const [x,y] = limb(t);
          for (const direction of [-1,1]) {
            foliage.push({ point: [x,y], angle: direction * (.43 + random() * 1.05),
              size: .044 + random() * .043, start: start + 5 + 2 * t });
          }
        }
      }
    }
    if (form !== 'willow' && (index < 2 || random() > .46)) {
      const joint = limb(.59);
      const twigTip: Point = [joint[0] + side * (.07 + random() * .16), Math.max(-1.07, joint[1] - .23 - random() * .15)];
      branches.push({ curve: flowingPath([joint, [(joint[0] + twigTip[0]) / 2 - side * .045, joint[1] - .14], twigTip]),
        start: start + 3.7, duration: 4, width: .043 });
      addLeaf(twigTip, side, start + 7.7);
    }
    return limb(form === 'old-apple' ? .91 : .73);
  });
  addLeaf(trunk(1), Math.sign(bend || 1), 10);
  return { branches, leaves, foliage, anchors };
}

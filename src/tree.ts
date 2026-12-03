import { flowingPath } from './motif.ts';
import type { Curve } from './surface.ts';

export const silhouettes = ['spreading', 'forked', 'windswept'] as const;
export type Silhouette = (typeof silhouettes)[number];
type Point = [number, number];

const profiles = {
  spreading: { height: .74, bend: .10, width: 1.18, base: .67, limbs: [[.24,-.96,.66],[.29,.91,.55],[.51,-.66,.64],[.59,.65,.68],[.73,-.32,.49]] },
  forked: { height: 1.00, bend: -.11, width: .74, base: .94, limbs: [[.32,-.80,.68],[.43,.74,.66],[.53,-.48,.80],[.62,.58,.76]] },
  windswept: { height: .85, bend: .72, width: .96, base: .84, limbs: [[.33,.92,.29],[.49,.85,.42],[.64,.69,.41],[.47,-.49,.49]] }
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
  const branches = [{ curve: trunk, start: 0, duration: 10, width: form === 'spreading' ? .20 : .15 }];
  const leaves: { point: Point; angle: number; size: number; start: number }[] = [];
  const addLeaf = (point: Point, side: number, start: number) => {
    leaves.push({ point, angle: side * (.18 + random() * .85), size: .095 + random() * .075, start });
  };

  const anchors = profile.limbs.map(([junction, span, lift], index) => {
    const root = trunk(junction);
    const spread = span * width * (.80 + random() * .24);
    const up = lift * (.86 + random() * .20);
    const tip: Point = [root[0] + spread, Math.max(-1.02, root[1] - up)];
    const limb = flowingPath([root, [root[0] + spread * .45, root[1] - up * .20],
      [root[0] + spread * .79, root[1] - up * .65], tip]);
    const start = 2.3 + junction * 6;
    const side = Math.sign(span);
    branches.push({ curve: limb, start, duration: 6, width: .095 - index * .008 });
    addLeaf(tip, side, start + 6);
    if (index < 2 || random() > .46) {
      const joint = limb(.59);
      const twigTip: Point = [joint[0] + side * (.07 + random() * .16), Math.max(-1.07, joint[1] - .23 - random() * .15)];
      branches.push({ curve: flowingPath([joint, [(joint[0] + twigTip[0]) / 2 - side * .045, joint[1] - .14], twigTip]),
        start: start + 3.7, duration: 4, width: .043 });
      addLeaf(twigTip, side, start + 7.7);
    }
    return limb(.73);
  });
  addLeaf(trunk(1), Math.sign(bend || 1), 10);
  return { branches, leaves, anchors };
}

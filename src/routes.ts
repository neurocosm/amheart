import type { Composition } from './composition';
import type { Family } from './director';
import { flowingPath } from './motif';

type Point = [number, number];

export function routes(family: Exclude<Family, 'heart'>, scene: Composition, morph: number) {
  const turn = scene.phase;
  if (family === 'coil') {
    return [0, 1, 2].map(index => (t: number): Point => {
      const angle = t * (9.7 + morph * 2.2) + index * 2.16 + turn;
      const r = 1.1 * (1 - .9 * t);
      return [Math.cos(angle) * r, Math.sin(angle) * r * .86 + (index - 1) * .12];
    });
  }

  const waypoints: Record<Exclude<Family, 'heart' | 'coil'>, Point[][]> = {
    weave: [
      [[-1.13,.66],[-.72,.11],[-.80,-.62],[-.29,-.93],[.24,-.52],[-.33,.15],[.10,.72],[.89,.64],[1.12,-.32]],
      [[-1.04,-.51],[-.53,-.70],[-.16,-.26],[.22,.25],[.80,.19],[.95,-.39],[.43,-.64],[-.17,-.25],[-.67,.69]],
      [[.72,-.94],[.91,-.51],[.58,-.12],[.08,-.02],[-.43,.49],[-.08,.94],[.63,.90]]
    ],
    branch: [
      [[-.43,1.02],[-.16,.62],[-.20,.21],[.15,-.18],[.40,-.52],[.03,-.93],[-.34,-.61],[-.17,-.43]],
      [[-.20,.21],[-.55,.12],[-.77,-.21],[-.65,-.57],[-.89,-.81]],
      [[.15,-.18],[.57,-.05],[.90,-.30],[.74,-.65],[.47,-.50]],
      [[-.16,.62],[.24,.53],[.67,.39],[.90,.59],[.72,.78]]
    ],
    ribbon: [
      [[-1.12,.37],[-.80,-.28],[-.31,-.48],[.24,-.21],[.54,.32],[.30,.71],[-.29,.54],[-.52,.06],[-.02,-.62],[.72,-.84],[1.07,-.39]],
      [[-.99,.74],[-.61,.33],[-.73,-.22],[-.45,-.72],[.19,-.67],[.68,-.18],[.94,.48],[.54,.88]],
      [[.74,-.63],[1.05,-.22],[.83,.33],[.20,.39],[-.42,.05],[-.96,-.41]]
    ]
  };
  return waypoints[family].map((points, index) => flowingPath(points.map(([x, y]) => [
    x + .095 * Math.sin(y * 3 + turn) + morph * .17 * Math.sin(y * 3 + (family === 'branch' ? 0 : index)),
    y + .095 * Math.cos(x * 3 - turn) + morph * .17 * Math.cos(x * 3 - (family === 'branch' ? 0 : index))
  ])));
}

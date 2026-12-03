import { randomFrom } from './composition.ts';
import { ease, frame } from './timing.ts';
import { growTree, silhouettes } from './tree.ts';
import type { Silhouette } from './tree.ts';

const events = ['flower', 'branch-bloom', 'ripen'] as const;
const historySize = 4;

export function direct(seed: number) {
  let random = randomFrom(seed);
  const choose = <T,>(options: readonly T[], recent: T[]): T => {
    const candidates = options.filter(option => option !== recent[0]);
    const ranked = candidates.map(option => {
      const lastSeen = recent.indexOf(option);
      return { option, score: random() - (lastSeen < 0 ? 0 : .76 / (1 + lastSeen)) };
    });
    return ranked.reduce((best, next) => next.score > best.score ? next : best).option;
  };

  function generate(recent: { form: Silhouette; event: typeof events[number]; palette: number }[], start: number) {
    const form = choose(silhouettes, recent.map(scene => scene.form));
    const event = choose(events, recent.map(scene => scene.event));
    const tree = growTree(form, random);
    const featured = Math.floor(random() * tree.anchors.length);
    const palette = choose([0, 1, 2, 3], recent.map(scene => scene.palette));
    const reveal = 21 + random() * 4;
    const rest = event === 'flower' ? 30 : event === 'branch-bloom' ? 16 : 10;
    return {
      start, form, event, tree, featured, palette, reveal,
      mirror: random() < .5 ? -1 : 1,
      lean: random() * .16 - .08,
      sceneSeed: Math.floor(random() * 2 ** 32),
      duration: reveal + rest + random() * 4
    };
  }
  type Arrangement = ReturnType<typeof generate>;
  let history: Arrangement[] = [];
  let current = generate(history, 0);
  let next = generate([current], current.duration);

  return (time: number) => {
    if (time < current.start) {
      // Replaying the same seed produces the same selection history when seeking backward.
      random = randomFrom(seed);
      history = [];
      current = generate(history, 0);
      next = generate([current], current.duration);
    }
    while (time >= next.start) {
      history = [current, ...history].slice(0, historySize);
      current = next;
      next = generate([current, ...history], current.start + current.duration);
    }
    const age = time - current.start;
    const actionAge = age - current.reveal;
    const focus = current.event === 'flower' ? ease(0, 8, actionAge) : 0;
    const morph = current.event === 'flower' ? ease(9, 17, actionAge) : 0;
    const fade = ease(current.duration - 4, current.duration, age);
    return {
      ...current, age, actionAge, focus, morph,
      nextPalette: next.palette,
      blend: fade,
      state: frame(time),
      treeOpacity: 1 - focus,
      stem: current.event === 'flower' ? ease(18, 24, actionAge) : 0,
      opacity: 1 - fade
    };
  };
}

export type Scene = ReturnType<ReturnType<typeof direct>>;

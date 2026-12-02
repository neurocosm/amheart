import { plan, randomFrom } from './composition.ts';
import { frame } from './timing.ts';

const families = ['weave', 'branch', 'coil', 'ribbon', 'heart'] as const;
export type Family = (typeof families)[number];
export const sceneInterval = 26;
const overlap = 7;

export function sequence(seed: number) {
  const random = randomFrom(seed);
  let recent: Family[] = [];
  let lastPalette = -1;
  let generated = 0;
  return () => {
    const available = families.filter(family => !recent.includes(family));
    const eligible = generated++ < 4 ? available.filter(family => family !== 'heart') : available;
    const family = eligible[Math.floor(random() * eligible.length)];
    recent = [family, ...recent].slice(0, 3);
    lastPalette = (lastPalette + 1 + Math.floor(random() * 3)) % 4;
    return {
      family,
      palette: lastPalette,
      composition: plan(Math.floor(random() * 4294967296))
    };
  };
}

export function direct(seed: number) {
  const next = sequence(seed);
  let current = next();
  let incoming = next();
  let start = 0;

  return (time: number) => {
    while (time >= start + sceneInterval) {
      start += sceneInterval;
      current = incoming;
      incoming = next();
    }
    const age = time - start;
    const blend = Math.max(0, (age - sceneInterval + overlap) / overlap);
    return {
      current,
      incoming,
      frames: [
        { ...current, state: frame(age + overlap, time, 1 - blend) },
        { ...incoming, state: frame(blend * overlap, time, blend) }
      ] as const,
      blend
    };
  };
}

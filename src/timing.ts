export const reviewTime = 5;

export function ease(from: number, to: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

export function frame(age: number, clock: number, weight: number) {
  return {
    age,
    breath: 1 + .025 * Math.sin(clock * .55),
    drift: Math.sin(clock * .17),
    undulation: Math.sin(clock * .12),
    coverage: ease(0, 13, age),
    morph: ease(12, 28, age),
    opacity: ease(0, 1, weight)
  };
}

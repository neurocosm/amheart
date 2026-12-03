export const reviewTime = 2.5;

export function ease(from: number, to: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

export function frame(clock: number) {
  return {
    breath: 1 + .015 * Math.sin(clock * .55),
    drift: Math.sin(clock * .13),
    undulation: Math.sin(clock * .10)
  };
}

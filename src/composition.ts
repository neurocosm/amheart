export const reviewSeed = 621127;

export function randomFrom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let bits = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    bits ^= bits + Math.imul(bits ^ (bits >>> 7), 61 | bits);
    return ((bits ^ (bits >>> 14)) >>> 0) / 4294967296;
  };
}

export function plan(seed: number) {
  const random = randomFrom(seed);
  return {
    seed,
    angle: -.19 + random() * .28,
    lean: .09 + random() * .16,
    phase: random() * Math.PI * 2,
    width: .9 + random() * .17,
    curlOffset: -.34 + random() * .23,
    rings: Array.from({ length: 7 }, (_, index) => ({
      x: .94 + index * .034 + random() * .17,
      y: .76 + index * .063 + random() * .10,
      radius: .015 + random() * .048,
      tilt: random() * Math.PI
    }))
  };
}

export type Composition = ReturnType<typeof plan>;

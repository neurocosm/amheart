type Point = [number, number];

export function heart(t: number, lean: number): Point {
  const a = t * 2 * Math.PI;
  const x = Math.sin(a) ** 3;
  const y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 18;
  return [x + y * lean + .04 * Math.sin(3 * a), y * (1 + .12 * x) - .08 * x];
}

export function spiral(t: number): Point {
  const a = 1.25 + t * Math.PI * 4.7;
  const radius = 1.15 * Math.max(0, 1 - t) ** 1.2 + .045;
  return [.15 + Math.cos(a) * radius, -.08 + Math.sin(a) * radius * .83];
}

export function gesture(t: number, morph: number, lean: number): Point {
  const [hx, hy] = heart(t, lean);
  const [sx, sy] = spiral(t);
  return [hx + (sx - hx) * morph, hy + (sy - hy) * morph];
}

// Interpolate through waypoints with shared tangents at each bend.
export function flowingPath(points: Point[]) {
  return (t: number): Point => {
    const position = Math.min(1, Math.max(0, t)) * (points.length - 1);
    const i = Math.min(points.length - 2, Math.floor(position));
    const u = position - i;
    const a = points[Math.max(0, i - 1)];
    const b = points[i];
    const c = points[i + 1];
    const d = points[Math.min(points.length - 1, i + 2)];
    const component = (axis: 0 | 1) =>
      (2 * u ** 3 - 3 * u ** 2 + 1) * b[axis] +
      (u ** 3 - 2 * u ** 2 + u) * (c[axis] - a[axis]) * .49 +
      (-2 * u ** 3 + 3 * u ** 2) * c[axis] +
      (u ** 3 - u ** 2) * (d[axis] - b[axis]) * .49;
    return [component(0), component(1)];
  };
}

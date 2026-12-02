import data from '../data/palettes.json';

const activePaletteIds = ['radiant-hearts', 'soft-spiral', 'turquoise-magenta', 'ochre-rust'];
export const palettes = data.palettes.filter(palette => activePaletteIds.includes(palette.id));
export type Palette = (typeof palettes)[number];
const roles = ['background', 'primary', 'outline', 'highlight', 'accent'] as const;

export function mixColor(a: string, b: string, amount: number) {
  if (a === b || amount === 0) return a;
  if (amount === 1) return b;
  const rgb = [1, 3, 5].map(offset => {
    const start = parseInt(a.slice(offset, offset + 2), 16);
    const end = parseInt(b.slice(offset, offset + 2), 16);
    return Math.round(Math.sqrt(start ** 2 * (1 - amount) + end ** 2 * amount))
      .toString(16).padStart(2, '0');
  });
  return '#' + rgb.join('');
}

export function blendPalette(a: Palette, b: Palette, amount: number): Palette {
  const result = { ...b };
  for (const role of roles) {
    result[role] = b[role].map((color, index) => mixColor(a[role][index], color, amount));
  }
  return result;
}

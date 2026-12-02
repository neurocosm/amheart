# Palette design

The canonical starter values are in [data/palettes.json](../data/palettes.json). These hexadecimal colors are proposed interpretations of photographed colors, not exact samples, calibrated reproductions, or palettes approved by Angela. Tune them during visual review.

| Palette | References | Character |
| --- | --- | --- |
| Radiant Hearts | 02, 03, 21 | Luminous yellow/orange field, red/pink gestures, dark plum/teal structure |
| Soft Spiral | 10, 11 | Cream and pale green field, pastel pink/blue/lavender, softened teal edges |
| Earthbound Heart | 13, 15, 17, 19 | Ochre/rust/olive/mauve with slate and charcoal structure |
| Flowering Light | 01, 12, 24 | Light luminous field, plum/brown branches, pastel floral and halo accents |

## Roles and selection

- Background: the quiet field or layered wash.
- Primary: the main motif’s painted strokes.
- Outline: enclosing edges and structural gestures; it need not trace every boundary.
- Highlight: light centers and sparse lifted marks.
- Accent: limited cool/warm counterpoints and small supporting details.

Each role contains candidate colors, not instructions to use every listed color simultaneously. Pick a restrained subset per scene. Keep outline/background separation and reserve small accents. The interface needs its own accessible text/control colors, independent of artwork palettes.

## Transitions

Interpolate related color roles rather than unrelated random RGB channels. Prefer a perceptual color space such as OKLab/OKLCH with gamut handling. Preserve dark structural strokes and luminous highlights during blends. Test the middle of each transition, where muddy mixtures or lost contrast can occur. Lock the current palette when requested.

Start with Radiant Hearts and Soft Spiral in the first milestone. Introduce the other two after the first composition earns visual approval. New palettes are allowed if their relationships fit the visual language.

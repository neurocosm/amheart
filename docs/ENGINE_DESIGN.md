# Engine design

This is a proposed architecture, not implemented capability. Build only what the active milestone needs.

## Technology decisions

| Layer | Initial choice | Reason |
| --- | --- | --- |
| App/build | Vite, TypeScript, HTML/CSS | Small modular app, typed state, straightforward static deployment |
| Curves | Numeric Bézier/sampled paths; SVG optional for authoring/export | Editable heart, ribbon and branch structures |
| Brush surface | Canvas 2D procedural textures | Bristle marks, irregular coverage, grain and translucent stroke layers |
| Renderer | Three.js WebGLRenderer with WebGL 2 | GPU compositing, textured ribbons and later spatial spirals |
| Custom effects | Focused GLSL shaders | Edge breakup, restrained displacement and controlled dissolution |
| PWA | Manifest, local icons, service worker | Installation and offline app assets |
| Saved state | localStorage initially | Small preferences, seed and recent scene descriptors |

Bundle dependencies locally. Choose maintained compatible versions at implementation time and commit the lockfile. No backend, account, runtime generative AI, WebGPU dependency, or UI framework is required initially. WebGPU remains a future option, not an automatic migration goal.

## Modules and responsibilities

- App: canvas lifecycle, controls, resizing, preferences, visibility and accessibility.
- Motifs: heart, spiral, ribbon, tree and intermediate-form parameters, independent of rendering.
- Surface: repeatable procedural brush textures and stroke variation.
- Composition planner: focal placement, scale, whitespace, supporting groups and overlap rules.
- Director: scene life cycle, weighted choices, palette timing, event scheduling and recent-history penalties.
- Renderer: textured meshes, layers, depth, lighting-independent painted shading and image capture.
- Persistence: seed, configuration, history summary and schema version.

Suggested application folders after implementation: src/app/, src/engine/, src/motifs/, src/render/, src/ui/, public/. References stay outside public/ and outside production imports.

## Motif representation

Represent a motif with type, seed, normalized position, scale, orientation, palette roles, stroke profile, lifecycle progress, deformation parameters, depth range, and a bounded detail count. A motif group may contain rings, flecks or blossoms without each becoming a competing focal subject.

Curves use continuous control points. Use a shared point count and parameterization when interpolating compatible paths; align path direction and landmarks so a heart does not twist unpredictably halfway through a morph. Use taper and sparse asymmetric perturbations to avoid uniform tubing.

Trees change topology as branches appear. Schedule branch births and retirements rather than trying to interpolate unrelated path arrays. A tree-to-heart transition may retain selected trunk/limb paths, fade secondary limbs and grow a closing curve. Intermediate forms can be inventions.

Spatial spirals use a radius and height profile along a helix or ribbon. Limit camera movement and depth excursions. Avoid glossy materials and strong lighting that makes paint look like plastic. A calm orthographic or gently perspective view is a design option to evaluate.

## Painted rendering

Use textured, tapered ribbon geometry or repeated brush stamps along paths. Vary opacity, width and coverage with seeded noise anchored to the stroke. Separate broad underpainting, main strokes, limited highlights and fine texture. Keep grain stable rather than flickering randomly per frame. Use restrained shader displacement and dissolve masks. Pool and cache textures; do not regenerate all brush data every animation frame.

Original photographs guide appearance; they are not the default animated texture source. Begin with procedural textures. Any later use of extracted source textures must retain provenance and an explicit asset decision.

## Scene life cycle

Emergence → development → relative stillness → release. This is a flexible life cycle with overlapping transitions, not a fixed scene playlist. A new scene may inherit a curve, color, position or motif fragment from its predecessor.

Starting tuning values (provisional):

- One focal group and zero to two supporting groups.
- Typical scene duration 60–150 seconds; palette transitions 20–60 seconds.
- Gentle breathing cycles around 8–16 seconds, with small amplitude.
- At most one major event at a time; secondary movements remain subdued.
- Maintain an intentionally quiet region; evaluate composition visually rather than relying only on a coverage percentage.

Still mode stops autonomous movement. Breathing mode limits motion and scene changes. Flowing mode permits gradual scene evolution. Pause freezes all artwork clocks, including palette and dissolve progress; UI remains usable.

## Variation with memory

Use a seeded pseudorandom generator for layout and behavior choices. Record scene descriptors such as motif family, focal region, palette, density band, depth treatment and transition family. Penalize recent similar descriptors in a bounded history (start with 12). Reject compositions that break hard constraints. If candidates are exhausted, relax novelty penalties while retaining composition and motion limits.

Remembered variation reduces obvious repetition; it cannot guarantee that no visual state ever recurs. Repeated motifs are welcome. Do not use independent random choices every frame. Separate palette timing from scene timing so every scene does not perform the same synchronized color change.

Save seed, settings, engine version and scene state for review. A seed reproduces decisions within a compatible engine version; exact cross-device pixel identity is not promised.

## Timing and resources

Use requestAnimationFrame and elapsed time, not frame-count-based motion. Freeze simulation while hidden; resume without jumping through all elapsed hidden time. Respect reduced motion on first load and respond to preference changes. Cap device pixel ratio, allow resolution scaling, bound motif/vertex/texture counts, dispose retired resources and handle WebGL context loss.

Target a stable 30 fps or better on agreed test hardware rather than assuming 60 fps everywhere. Hardware is not yet specified. Show a useful static procedural fallback if WebGL 2 is unavailable. It is acceptable for the fallback to omit spatial effects.

## PWA foundation

Provide name, short name, start URL, scope, standalone display, theme/background colors and local 192/512 icons. Support static hosting under a repository subpath; keep Vite base path, asset URLs, manifest scope and service-worker scope consistent. HTTPS or localhost is needed for service-worker testing.

Cache the built app shell and local rendering assets after the initial visit. Cache versions must retire safely; preserve user preferences separately. Provide a controlled update flow so a new worker does not disrupt an active artwork session. Source reference images must not enter the offline cache or production bundle by default. Installation availability varies by browser; do not promise universal install prompts.

## Exports and deferred work

First milestone: PNG snapshot of the current canvas, with capture compatible with the rendering strategy. Keep the canvas origin-clean. Store seed/config separately for reproducibility. SVG exports, video capture, sound reactivity, fluid simulation, user photo uploads and WebGPU are deferred.

## Official implementation references

- https://threejs.org/docs/pages/WebGLRenderer
- https://threejs.org/docs/pages/ShaderMaterial
- https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API
- https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable
- https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation

Consult current official documentation when coding. These links are implementation starting points, not pinned dependency versions.

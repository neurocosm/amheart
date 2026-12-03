# Angela’s Living Artwork

Working title • Milestone 1

A browser-based generative artwork inspired by Angela’s paintings: hearts breathe, spirals unfold through depth, trees grow and dissolve, and new forms develop between them. Every scene should feel composed enough to stand as a painting of its own.

The references supply a visual language, not a fixed inventory or a slideshow. Generate new arrangements, forms, and transitions while preserving familiar gestures, painted texture, and color relationships. No runtime AI service is required.

## Status

The living painting grows trees with spreading, forked, and windswept silhouettes, plus willow, live oak, birch, and old apple forms. Their branches carry heart-shaped leaves and spiral fruit. A fruit can become a heart flower, a leaf can bloom on the branch, or the tree can ripen and fade. The seeded director favors arrangements that differ from recent scenes.

## GitHub Pages

The live painting opens at [the project homepage](https://neurocosm.github.io/amheart/). The public project description lives at [About](https://neurocosm.github.io/amheart/about.html).

Pages publishes the root of `main`. After editing the app or `public/about.html`, run `npm run build:pages` and commit the regenerated root `index.html`, `about.html`, `sw.js`, `manifest.webmanifest`, `icons/`, and `pages-assets/` along with the source changes. Vite uses `web/index.html` as its source template.

## Run locally

Use Node.js 22.18+ in the 22.x line or Node.js 24+.

```sh
npm ci
npm run dev
npm run typecheck
npm test
npm run build
npm run preview -- --host 0.0.0.0 --port 3000 --strictPort
```

Open port 3000 in the browser on the same machine as the preview server. In Codex Cloud, use shared Chrome or an authenticated HTTP preview configured for port 3000. The development server omits service-worker registration.

Open the app and leave it running to see the compositions change. Press Space to pause or resume. The system’s reduced-motion setting holds a still composition. Add `?seed=621127` to reproduce a sequence, or `?seed=621127&motion=still` to hold the tree in full leaf. For a fixed preview with seed 42, use `?seed=42&motion=still&at=97` for apple, `at=190` for birch, `at=322` for live oak, or `at=415` for willow.

## Check the production service worker

1. Build and start the production preview above. Open the app on localhost or HTTPS.
2. In browser DevTools, wait for the service worker to control the page. Set the browser offline and reload. Check that the artwork still animates.
3. To test a repository subpath, stop the preview and run the commands below. Open `/amheart/` and repeat the offline test.

```sh
APP_BASE=/amheart/ npm run build
APP_BASE=/amheart/ npm run preview -- --port 3000 --strictPort
```

An updated worker waits for existing tabs to close and then activates on the next visit. Three.js presents the Canvas 2D painting as a single textured plane in this milestone. With WebGL 2 unavailable, the procedural painting continues through Canvas 2D. Device performance, native PWA installation, and artistic fidelity still need owner review.

## Start here

1. Read [the artistic direction](docs/ARTISTIC_DIRECTION.md).
2. Review [the visual analysis](docs/VISUAL_LANGUAGE.md) alongside [the reference guide](references/README.md).
3. Read [the engine design](docs/ENGINE_DESIGN.md) and [palettes](docs/PALETTES.md).
4. Use [the first Codex task](docs/FIRST_CODEX_TASK.md) to build the first vertical slice.
5. Follow [the roadmap](docs/ROADMAP.md) and [acceptance criteria](docs/ACCEPTANCE_CRITERIA.md).

[AGENTS.md](AGENTS.md) gives repository-wide implementation guidance. [Setup instructions](docs/REPOSITORY_SETUP.md) explain how to upload this package.

## Experience

Artwork fills the available browser viewport and resizes with the window. Maximizing the browser makes it immersive; optional fullscreen is a convenience. There is no native operating-system screensaver requirement. The canvas has no on-screen controls. The app is designed as an installable, offline-capable PWA.

## Implementation

Vite and TypeScript bundle the app locally. The engine separates seeded composition planning, motif curves, timing, palette data, and painting from the interface. See the engine design for later spatial rendering and scene direction.

## Relationship to Art Engine Lab

Develop this application in its own repository. Its reusable experiments may later inform Art Engine Lab. A proposed Lab entry is supplied in [ART_ENGINE_LAB_ENTRY.md](docs/ART_ENGINE_LAB_ENTRY.md); no existing repository has been modified.

## References and attribution

The included paintings are Angela’s source artwork. Generated scenes are new procedural interpretations inspired by those references, not paintings made by Angela or exact reproductions. No open-source license is assigned by this starter. See [ATTRIBUTION_AND_REFERENCES.md](docs/ATTRIBUTION_AND_REFERENCES.md).

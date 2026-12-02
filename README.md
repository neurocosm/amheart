# Angela’s Living Artwork

Working title • Project brief v0.1 • December 2, 2026

A browser-based generative artwork inspired by Angela’s paintings: hearts breathe, spirals unfold through depth, trees grow and dissolve, and new forms develop between them. Every scene should feel composed enough to stand as a painting of its own.

The references supply a visual language, not a fixed inventory or a slideshow. Generate new arrangements, forms, and transitions while preserving familiar gestures, painted texture, and color relationships. No runtime AI service is required.

## Status

This repository starter contains planning documents, proposed palette data, and selected visual references. It contains no runnable application yet. The working title, attribution wording, and sharing preferences remain open for Tony and Angela to settle. Tony is contacting Angela; this package records no permission outcome.

## Start here

1. Read [the artistic direction](docs/ARTISTIC_DIRECTION.md).
2. Review [the visual analysis](docs/VISUAL_LANGUAGE.md) alongside [the reference guide](references/README.md).
3. Read [the engine design](docs/ENGINE_DESIGN.md) and [palettes](docs/PALETTES.md).
4. Use [the first Codex task](docs/FIRST_CODEX_TASK.md) to build the first vertical slice.
5. Follow [the roadmap](docs/ROADMAP.md) and [acceptance criteria](docs/ACCEPTANCE_CRITERIA.md).

[AGENTS.md](AGENTS.md) gives repository-wide implementation guidance. [Setup instructions](docs/REPOSITORY_SETUP.md) explain how to upload this package.

## Experience

Artwork fills the available browser viewport and resizes with the window. Maximizing the browser makes it immersive; optional fullscreen is a convenience. There is no native operating-system screensaver requirement. Controls fade during viewing and return through pointer, touch, or keyboard interaction. The app is designed as an installable, offline-capable PWA.

## Proposed implementation

Vite + TypeScript, semantic HTML/CSS controls, Canvas 2D for procedural brush textures, and Three.js with WebGL 2 for rendering and controlled depth. Use curved paths for editable motifs. Keep scene logic independent of the renderer. Confirm dependency versions when implementation begins; commit a lockfile. See the engine design for tradeoffs and fallback behavior.

## Relationship to Art Engine Lab

Develop this application in its own repository. Its reusable experiments may later inform Art Engine Lab. A proposed Lab entry is supplied in [ART_ENGINE_LAB_ENTRY.md](docs/ART_ENGINE_LAB_ENTRY.md); no existing repository has been modified.

## References and attribution

The included paintings are Angela’s source artwork. Generated scenes are new procedural interpretations inspired by those references, not paintings made by Angela or exact reproductions. No open-source license is assigned by this starter. See [ATTRIBUTION_AND_REFERENCES.md](docs/ATTRIBUTION_AND_REFERENCES.md).

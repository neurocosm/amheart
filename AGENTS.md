# Instructions for Codex

## Read before implementation

Read README.md, docs/ARTISTIC_DIRECTION.md, docs/ENGINE_DESIGN.md, docs/PALETTES.md, docs/ACCEPTANCE_CRITERIA.md, and the current milestone in docs/ROADMAP.md. Inspect the selected reference images. Start with docs/FIRST_CODEX_TASK.md unless Tony assigns another task.

## Artistic requirements

- Generate original compositions using the reference paintings’ visual language. Do not reduce the app to a slideshow, photo crossfade, or moving wallpaper made from photographs.
- Permit new forms and combinations absent from the references. Favor continuous curves, asymmetry, tapered painted strokes, nested forms, and controlled warm/cool relationships.
- Preserve breathing room. Normally one focal motif and at most two supporting motif groups; small marks belong to a group rather than becoming independent attention-grabbing subjects.
- Forms may emerge, breathe, grow, coil, uncoil, move through depth, change palette, and dissolve. Keep motion gentle by default.
- Do not substitute glowing neon tubes, glossy plastic, generic particle clouds, or smooth gradients for painted texture.
- Use restrained randomness with recent-history penalties. Do not claim mathematically guaranteed non-repetition.

## Implementation requirements

- Build the assigned milestone as a runnable, reviewable slice. Make routine reversible implementation decisions without repeatedly asking for approval.
- Use TypeScript modules, semantic HTML/CSS controls, Vite, Canvas 2D texture generation, and Three.js/WebGL 2 as the starting architecture. Explain any material departure.
- Keep motif geometry, composition planning, palette data, animation state, and rendering separate. Avoid speculative framework building.
- Keep dependencies small and locally bundled; no runtime CDN requirement, telemetry, accounts, API keys, or paid service dependency.
- Store proposed palette roles in data/palettes.json. These are interpreted colors, not exact extracted pigments.
- Establish PWA manifest, icons, offline caching, and safe cache updates in the first runnable milestone. Do not cache source references or ship them in the production bundle by default.
- Respect reduced motion, provide pause, handle hidden tabs and renderer/context failure, cap pixel ratio, and dispose graphics resources.
- Keep source paintings in references/ unmodified. Procedural paint textures are the default. Do not use source signatures as generated marks or imply that Angela authored generated scenes.
- Do not choose a software license or assert artwork permission. Do not deploy, publish, contact Angela, or modify Art Engine Lab as part of local implementation unless Tony authorizes that action.

## Verification and handoff

Run the production build and type check; test scene-planning invariants and seeded reproducibility when those systems exist. Inspect the rendered result in a browser at desktop and narrow viewport sizes when browser tooling is available. Verify pause/resume, resizing, hidden-tab recovery, reduced motion, and offline reload after an initial online visit. Record untested device-specific features honestly.

Report what changed, how to run it, what was actually checked, and remaining visual limitations. Update README with real commands only after those commands exist. Update milestone status based on implemented behavior. Save a seed/settings snapshot for any composition used in visual review.

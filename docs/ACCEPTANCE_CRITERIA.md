# Acceptance criteria

## Milestone 1: first living painting

### Visual

- One primary heart/spiral arrangement and restrained supporting marks.
- Visible taper, irregular stroke edges, layered paint coverage and stable texture.
- A gentle birth/breathe/transform/dissolve cycle; at least one compatible heart/spiral transformation.
- Two selectable palettes with a controlled role-preserving transition.
- No use of photograph crossfades as the core effect, no copied signature, and no competing scene-wide motion.
- Owner review determines whether the result has the intended character; automated checks cannot establish artistic success.

### Interaction and layout

- Canvas fills the viewport without page scrolling at desktop and narrow viewport sizes.
- Resize preserves proportions and recomposes or safely reframes the scene.
- Keyboard/touch/pointer controls allow pause, motion mode, palette, new composition and PNG capture.
- Controls fade while idle but remain discoverable; keyboard focus reveals them and is never hidden mid-use.
- Reduced motion initially produces a still or very restrained view. Pause freezes artwork time.

### Runtime and PWA

- Actual documented install, development, type-check and build commands work.
- App uses bundled local assets and requires no account, secret key or runtime network service.
- Manifest and icons resolve; worker controls the expected URL scope.
- After one successful online load and caching, offline reload displays usable artwork and controls.
- Test both normal root hosting and the intended repository subpath configuration.
- Hidden-tab resume causes no large motion jump; graphics failure has a useful fallback.
- PNG export succeeds without a blank canvas or cross-origin error.

## Later engine checks

Test seeded planning reproducibility, lifecycle boundaries, palette-role validity, history penalties, fallback when novelty candidates are exhausted, and hard limits on scene complexity. Ensure history is bounded and retired scenes release resources. These tests should check behavior rather than duplicate implementation details.

## Suggested manual review

Review a saved composition in Still, Breathing and Flowing modes. Run a ten-minute session to look for obvious loops, accumulating clutter, performance degradation and increasingly rapid motion. Inspect narrow and wide layouts. Record browser/device, settings, seed, findings, and any untested installation behavior. Performance targets are provisional until hardware is agreed.

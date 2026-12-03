import assert from 'node:assert/strict';
import { test } from 'node:test';
import { direct } from '../src/director.ts';
import { growTree, silhouettes } from '../src/tree.ts';
import { randomFrom } from '../src/composition.ts';
import { heart } from '../src/motif.ts';
import { bloomCurve, spiralFruit } from '../src/orchard.ts';

test('a fruit-to-flower event holds recognizable stages in order', () => {
  const paint = direct(621127);
  let scene = paint(0);
  while (scene.event !== 'flower') scene = paint(scene.start + scene.duration);
  const reveal = scene.start + scene.reveal;
  assert.equal(paint(reveal).treeOpacity, 1);
  assert.equal(paint(reveal + 8).focus, 1);
  assert.equal(paint(reveal + 8).morph, 0);
  assert.equal(paint(reveal + 17).morph, 1);
  assert.equal(paint(reveal + 24).stem, 1);
});

test('the spiral and the heart are endpoints of the same guided stroke', () => {
  for (let i = 0; i <= 100; i++) {
    const t = i / 100;
    assert.deepEqual(bloomCurve(t, 0, .06), spiralFruit(t));
    const endpoint = bloomCurve(t, 1, .06);
    assert.ok(endpoint.every((value, axis) => Math.abs(value - heart(t, .06)[axis]) < 1e-9));
    assert.ok(bloomCurve(t, .5, .06).every(Number.isFinite));
  }
});

test('seeded history avoids consecutive silhouettes, events and palettes', () => {
  const paint = direct(42);
  const duplicate = direct(42);
  const forms = new Set<string>();
  const events = new Set<string>();
  let scene = paint(0);
  for (let i = 0; i < 60; i++) {
    forms.add(scene.form);
    events.add(scene.event);
    const copy = duplicate(scene.start);
    assert.equal(copy.sceneSeed, scene.sceneSeed);
    assert.equal(copy.featured, scene.featured);
    assert.deepEqual(copy.tree.anchors, scene.tree.anchors);
    const next = paint(scene.start + scene.duration);
    assert.notEqual(next.form, scene.form);
    assert.notEqual(next.event, scene.event);
    assert.notEqual(next.palette, scene.palette);
    assert.notEqual(next.sceneSeed, scene.sceneSeed);
    assert.ok(scene.tree.anchors[scene.featured]);
    scene = next;
  }
  assert.equal(forms.size, silhouettes.length);
  assert.equal(events.size, 3);
  assert.equal(paint(0).sceneSeed, duplicate(0).sceneSeed);
});

test('tree silhouettes vary in height, balance and branch structure', () => {
  const paint = direct(42);
  const treeByForm = new Map<string, ReturnType<typeof paint>['tree']>();
  let scene = paint(0);
  while (!treeByForm.has('spreading') || !treeByForm.has('forked') || !treeByForm.has('windswept')) {
    treeByForm.set(scene.form, scene.tree);
    scene = paint(scene.start + scene.duration);
  }
  const spreading = treeByForm.get('spreading')!;
  const forked = treeByForm.get('forked')!;
  const windswept = treeByForm.get('windswept')!;
  assert.ok(spreading.branches[0].curve(1)[1] > forked.branches[0].curve(1)[1]);
  assert.ok(spreading.anchors.length > forked.anchors.length);
  assert.ok(windswept.anchors.filter(([x]) => x > 0).length >= 3);
});

test('botanical forms keep their characteristic trunk and canopy structure', () => {
  const oak = growTree('live-oak', randomFrom(31));
  const birch = growTree('birch', randomFrom(31));
  const willow = growTree('willow', randomFrom(31));
  const apple = growTree('old-apple', randomFrom(31));
  assert.ok(oak.branches[0].width > apple.branches[0].width);
  assert.ok(birch.branches[0].curve(1)[1] < oak.branches[0].curve(1)[1]);
  assert.equal(birch.branches.filter(branch => branch.width >= .07 && branch.curve(0)[1] === birch.branches[0].curve(0)[1]).length, 3);
  assert.ok(willow.branches.filter(branch => branch.curve(1)[1] - branch.curve(0)[1] > .3).length >= 12);
  assert.ok(willow.leaves.some(leaf => leaf.angle > Math.PI / 2));
  assert.ok(apple.anchors.every(point => point.every(Number.isFinite)));
});

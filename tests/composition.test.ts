import assert from 'node:assert/strict';
import { test } from 'node:test';
import { plan } from '../src/composition.ts';
import { gesture } from '../src/motif.ts';
import { frame } from '../src/timing.ts';
import { direct, sceneInterval, sequence } from '../src/director.ts';

test('the seed reproduces the composition within the layout bounds', () => {
  const baseline = plan(621127);
  assert.deepEqual(plan(621127), baseline);
  assert.notDeepEqual(plan(621128), baseline);
  for (let seed = 0; seed < 1000; seed++) {
    const { angle, lean, rings } = plan(seed);
    assert.ok(angle >= -.19 && angle <= .09);
    assert.ok(lean >= .09 && lean <= .25);
    assert.equal(rings.length, 7);
    assert.ok(rings.every(ring => ring.radius >= .015 && ring.radius <= .063));
  }
});

test('flow grows a stroke, morphs the curve and then releases it', () => {
  assert.ok(frame(0, 0, 1).coverage < frame(13, 0, 1).coverage);
  assert.equal(frame(8, 0, 1).morph, 0);
  assert.equal(frame(28, 0, 1).morph, 1);
  assert.equal(frame(20, 0, 0).opacity, 0);
  for (let i = 0; i <= 100; i++) {
    assert.ok(gesture(i / 100, .5, .14).every(Number.isFinite));
  }
});

test('the director varies motif and palette without recent repeats', () => {
  const next = sequence(621127);
  const repeated = sequence(621127);
  const scenes = Array.from({ length: 60 }, () => next());
  assert.deepEqual(scenes, Array.from({ length: 60 }, () => repeated()));
  assert.ok(scenes.slice(0, 4).every(scene => scene.family !== 'heart'));
  assert.equal(new Set(scenes.map(scene => scene.family)).size, 5);
  for (let i = 1; i < scenes.length; i++) {
    assert.ok(!scenes.slice(Math.max(0, i - 3), i).some(scene => scene.family === scenes[i].family));
    assert.notEqual(scenes[i - 1].palette, scenes[i].palette);
  }
});

test('the growing composition carries through the handoff', () => {
  const paint = direct(621127);
  const before = paint(sceneInterval - .001);
  const after = paint(sceneInterval);
  assert.equal(before.incoming, after.current);
  assert.ok(Math.abs(before.frames[1].state.coverage - after.frames[0].state.coverage) < .001);
  assert.equal(after.frames[0].state.opacity, 1);
});

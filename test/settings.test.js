'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeSettings } = require('../src/shared/settings');

test('defaults create the hacker companion for Monster', () => {
  const settings = normalizeSettings();
  assert.equal(settings.name, 'hacker');
  assert.equal(settings.ownerName, 'Monster');
  assert.equal(settings.language, 'fa');
  assert.equal(settings.alwaysOnTop, true);
});

test('personalization values are validated and clamped', () => {
  const settings = normalizeSettings({
    name: '  Nova  ',
    personality: 'unknown',
    theme: 'violet',
    accentColor: 'red',
    scale: 99,
    opacity: 0,
    animationSpeed: -1,
    customQuotes: 'سلام\n\nدنیا'
  });
  assert.equal(settings.name, 'Nova');
  assert.equal(settings.personality, 'mysterious');
  assert.equal(settings.theme, 'violet');
  assert.equal(settings.accentColor, '#22d3ee');
  assert.equal(settings.scale, 1.8);
  assert.equal(settings.opacity, 0.25);
  assert.equal(settings.animationSpeed, 0.4);
  assert.deepEqual(settings.customQuotes, ['سلام', 'دنیا']);
});

test('invalid position is discarded', () => {
  assert.equal(normalizeSettings({ position: { x: 'left', y: 20 } }).position, null);
  assert.deepEqual(normalizeSettings({ position: { x: 10.6, y: 20.2 } }).position, { x: 11, y: 20 });
});

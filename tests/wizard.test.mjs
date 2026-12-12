import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const L = require('../setup-wizard/logic.js');
const { zipParts, crc32 } = require('../setup-wizard/zip.js');

test('camera count picks the package', () => {
  assert.equal(L.recommend({ cameras: '1' }).package, 'small-church');
  assert.equal(L.recommend({ cameras: '3' }).package, 'standard-church');
  assert.equal(L.recommend({ cameras: '4' }).package, 'advanced-church');
});
test('upload and computer limit the profile', () => {
  assert.equal(L.recommend({ upload: 'low', resolution: '1080' }).profile, 'limited');
  assert.equal(L.recommend({ upload: 'high', resolution: '1080', computer: 'basic' }).profile, 'standard');
  assert.equal(L.recommend({ upload: 'high', resolution: '1080', computer: 'high' }).profile, 'high');
  assert.equal(L.recommend({ upload: 'standard', platform: 'both' }).profile, 'limited');
  assert.equal(L.recommend({ upload: 'high', resolution: '1080', platform: 'both' }).profile, 'standard');
});
test('noise suppression only for bare microphones', () => {
  assert.equal(L.recommend({ audio: 'mixer' }).noiseSuppression, false);
  assert.equal(L.recommend({ audio: 'usbmic' }).noiseSuppression, true);
});
test('every answer combination of key questions yields a valid recommendation', () => {
  for (const [cameras] of L.QUESTIONS.find((q) => q.id === 'cameras').options)
    for (const [upload] of L.QUESTIONS.find((q) => q.id === 'upload').options)
      for (const [resolution] of L.QUESTIONS.find((q) => q.id === 'resolution').options) {
        const r = L.recommend({ cameras, upload, resolution });
        assert.ok(['limited', 'standard', 'high'].includes(r.profile));
      }
});
test('zip has correct signatures and CRC', () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
  const out = Buffer.concat(zipParts([{ name: 'a/b.txt', data: new TextEncoder().encode('hi') }]));
  assert.equal(out.readUInt32LE(0), 0x04034b50);
  assert.equal(out.readUInt32LE(out.length - 22), 0x06054b50);
});
test('customise edits the real collection', () => {
  const col = JSON.parse(readFileSync(new URL('../presets/small-church/ChurchCast-Small-Church.json', import.meta.url), 'utf8'));
  const brand = JSON.parse(readFileSync(new URL('../assets/brand.json', import.meta.url), 'utf8'));
  const out = L.customise(col, { noiseSuppression: true }, { church: 'Grace Test Chapel', accent: '#3ddc84', minutes: 7 }, brand.accent);
  const by = Object.fromEntries(out.sources.map((s) => [s.name, s]));
  assert.equal(by['TXT Church Name'].settings.text, 'Grace Test Chapel');
  assert.equal(by['TXT Service Title'].settings.color, 0xff84dc3d);
  assert.match(by['Countdown Timer'].settings.url, /minutes=7$/);
  assert.equal(by['Church Audio Input (assign device)'].filters.find((f) => f.name.startsWith('Noise')).enabled, true);
});

test('dark accent colours are flagged, the default is not', () => {
  assert.ok(L.accentWarning('#2e7d32'));
  assert.equal(L.accentWarning('#f5b83d'), null);
});

// Build real OBS scene collection exports by driving a THROWAWAY portable OBS.
// Never point this at the OBS you use for services: it creates scene collections.
//
//   OBS_PORT=4466 OBS_PASSWORD=... node scripts/build/build-obs.mjs <portable-obs-folder>
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve as abs, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connect, sleep } from './obsws.mjs';
import { PACKAGES, resolve, installRoot, HYMNFLOW_ROOT, AUDIO_FILTERS, VERSION } from './spec.mjs';

const ROOT = abs(dirname(fileURLToPath(import.meta.url)), '..', '..');
const portable = process.argv[2];
if (!portable) throw new Error('Pass the portable OBS folder (the one containing portable_mode.txt).');
const scenesDir = join(portable, 'config', 'obs-studio', 'basic', 'scenes');

function collectMedia() {
  const found = new Map();
  const walk = (d) => readdirSync(d).forEach((f) => {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(png|html)$/.test(f)) found.set(f, p);
  });
  walk(join(ROOT, 'assets'));
  return found;
}

async function build(obs, spec, media) {
  const pkg = resolve(spec);
  const outDir = join(ROOT, 'presets', pkg.id);
  const mediaDir = join(outDir, 'media');
  mkdirSync(mediaDir, { recursive: true });
  const need = new Set(['countdown.html']);
  for (const s of Object.values(pkg.sources)) if (s.media) need.add(s.media.file);
  for (const f of need) copyFileSync(media.get(f), join(mediaDir, f));

  const root = mediaDir.replace(/\\/g, '/').replace(/\/media$/, '');
  const fileUrl = (p) => 'file:///' + p.replace(/\\/g, '/');
  const settingsFor = (s) => {
    const out = { ...s.settings };
    if (s.media) out.file = `${root}/media/${s.media.file}`;
    if (out.url) out.url = out.url.replace('{ROOT}', fileUrl(root)).replace('{HYMNFLOW}', fileUrl(HYMNFLOW_ROOT));
    return out;
  };

  const { sceneCollections } = await obs.call('GetSceneCollectionList');
  if (sceneCollections.includes(pkg.title)) throw new Error(`"${pkg.title}" already exists; use a fresh portable OBS.`);
  await obs.call('CreateSceneCollection', { sceneCollectionName: pkg.title });
  await sleep(2500);

  const all = [...pkg.scenes, ...pkg.nests];
  for (const sc of all) await obs.call('CreateScene', { sceneName: sc.name });
  await obs.call('SetCurrentProgramScene', { sceneName: pkg.scenes[0].name });
  const initial = (await obs.call('GetSceneList')).scenes.map((s) => s.sceneName);
  for (const n of initial) if (!all.some((s) => s.name === n)) await obs.call('RemoveScene', { sceneName: n });

  const created = new Set(all.map((s) => s.name));
  for (const sc of [...pkg.nests, ...pkg.scenes]) {
    for (const item of sc.items) {
      let sceneItemId;
      if (created.has(item.source)) {
        ({ sceneItemId } = await obs.call('CreateSceneItem', { sceneName: sc.name, sourceName: item.source }));
      } else {
        const def = pkg.sources[item.source];
        if (!def) throw new Error(`Unknown source ${item.source}`);
        ({ sceneItemId } = await obs.call('CreateInput', { sceneName: sc.name, inputName: item.source, inputKind: def.kind, inputSettings: settingsFor(def) }));
        created.add(item.source);
      }
      if (item.x === undefined) continue;
      const t = { positionX: item.x, positionY: item.y, alignment: 5, boundsType: 'OBS_BOUNDS_SCALE_INNER', boundsAlignment: 0, boundsWidth: item.w, boundsHeight: item.h };
      if (item.text) {
        t.boundsType = 'OBS_BOUNDS_MAX_ONLY';
        if (item.text === 'center') t.alignment = 0;
        else t.boundsAlignment = 1;
      }
      await obs.call('SetSceneItemTransform', { sceneName: sc.name, sceneItemId, sceneItemTransform: t });
    }
  }

  const mic = 'Church Audio Input (assign device)';
  for (const f of AUDIO_FILTERS) {
    await obs.call('CreateSourceFilter', { sourceName: mic, filterName: f.name, filterKind: f.kind, filterSettings: f.settings });
    await obs.call('SetSourceFilterEnabled', { sourceName: mic, filterName: f.name, filterEnabled: f.enabled });
  }
  await obs.call('SetCurrentSceneTransition', { transitionName: 'Fade' });
  await obs.call('SetCurrentSceneTransitionDuration', { transitionDuration: 400 });
  await obs.call('SetCurrentProgramScene', { sceneName: pkg.scenes[0].name });

  // Switching collections makes OBS write the finished one to disk.
  await sleep(1500);
  await obs.call('SetSceneCollection' in obs ? 'SetSceneCollection' : 'SetCurrentSceneCollection', { sceneCollectionName: 'Untitled' });
  await sleep(2500);
  const file = readdirSync(scenesDir).filter((f) => f.endsWith('.json'))
    .find((f) => JSON.parse(readFileSync(join(scenesDir, f), 'utf8')).name === pkg.title);
  const data = JSON.parse(readFileSync(join(scenesDir, file), 'utf8'));

  // Portability clean-up: no global audio devices (our audio lives in [SRC] Church Audio).
  for (const k of Object.keys(data)) if (/^(DesktopAudioDevice|AuxAudioDevice)\d$/.test(k)) delete data[k];
  // Extra built-in transitions (obs-websocket cannot create them).
  data.transitions = [
    { id: 'fade_to_color_transition', name: 'Fade to Black', settings: { color: 4278190080 } },
    { id: 'slide_transition', name: 'Slide', settings: {} },
  ];
  data.scene_order = [...pkg.scenes, ...pkg.nests].map((s) => ({ name: s.name }));
  data.current_scene = data.current_program_scene = pkg.scenes[0].name;

  const json = JSON.stringify(data, null, 2).split(root).join(installRoot(pkg));
  writeFileSync(join(outDir, `${pkg.folder}.json`), json + '\n');
  writeFileSync(join(outDir, 'package.json'), JSON.stringify({
    id: pkg.id, title: pkg.title, folder: pkg.folder, version: VERSION, cameras: pkg.cameras,
    scenes: pkg.scenes.map((s) => s.name), collection: `${pkg.folder}.json`,
  }, null, 2) + '\n');
  console.log(`built ${pkg.title}: ${pkg.scenes.length} scenes, ${pkg.nests.length} device scenes`);
}

const obs = await connect();
const v = await obs.call('GetVersion');
console.log('OBS', v.obsVersion, 'websocket', v.obsWebSocketVersion);
await obs.call('SetVideoSettings', { baseWidth: 1920, baseHeight: 1080, outputWidth: 1920, outputHeight: 1080, fpsNumerator: 30, fpsDenominator: 1 });
const media = collectMedia();
for (const p of PACKAGES) await build(obs, p, media);
obs.close();

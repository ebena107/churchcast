// Load each collection in a THROWAWAY portable OBS, check it and screenshot every scene.
//   OBS_PORT=4466 OBS_PASSWORD=... node scripts/validation/verify-obs.mjs <screenshot-folder>
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { connect, sleep } from '../build/obsws.mjs';
import { PACKAGES } from '../build/spec.mjs';

const out = resolve(process.argv[2] || 'verify-output');
mkdirSync(out, { recursive: true });
const obs = await connect();
const report = { obs: (await obs.call('GetVersion')).obsVersion, collections: [], profiles: [] };
let failures = 0;
const check = (ok, what) => { if (!ok) { failures++; console.log('FAIL', what); } return ok; };

const { sceneCollections } = await obs.call('GetSceneCollectionList');
for (const pkg of PACKAGES) {
  if (!check(sceneCollections.includes(pkg.title), `collection listed: ${pkg.title}`)) continue;
  const current = (await obs.call('GetSceneCollectionList')).currentSceneCollectionName;
  if (current !== pkg.title) await obs.call('SetCurrentSceneCollection', { sceneCollectionName: pkg.title });
  await sleep(4000);
  const names = (await obs.call('GetSceneList')).scenes.map((s) => s.sceneName);
  for (const s of pkg.scenes) check(names.includes(s.name), `${pkg.title}: scene ${s.name}`);
  for (const s of pkg.scenes) {
    const { sceneItems } = await obs.call('GetSceneItemList', { sceneName: s.name });
    check(sceneItems.length === s.items.length, `${pkg.title}: ${s.name} has ${sceneItems.length}/${s.items.length} items`);
  }
  const special = await obs.call('GetSpecialInputs');
  check(Object.values(special).every((v) => !v), `${pkg.title}: no global audio devices (${JSON.stringify(special)})`);
  const { filters } = await obs.call('GetSourceFilterList', { sourceName: 'Church Audio Input (assign device)' });
  check(filters.length === 4, `${pkg.title}: 4 audio filters`);
  const { transitions } = await obs.call('GetSceneTransitionList');
  for (const t of ['Cut', 'Fade', 'Fade to Black', 'Slide']) check(transitions.some((x) => x.transitionName === t), `${pkg.title}: transition ${t}`);
  let i = 0;
  for (const s of pkg.scenes) {
    await obs.call('SetCurrentProgramScene', { sceneName: s.name });
    await sleep(1800);
    await obs.call('SaveSourceScreenshot', { sourceName: s.name, imageFormat: 'png', imageFilePath: join(out, `${pkg.id}-${String(++i).padStart(2, '0')}.png`), imageWidth: 960, imageHeight: 540 });
  }
  await obs.call('SetCurrentProgramScene', { sceneName: pkg.scenes[0].name });
  report.collections.push({ title: pkg.title, scenes: pkg.scenes.length });
  console.log('checked', pkg.title);
}

for (const name of process.env.SKIP_RECORDING ? [] : ['ChurchCast Limited Bandwidth', 'ChurchCast Standard Broadband', 'ChurchCast High Speed']) {
  const list = (await obs.call('GetProfileList')).profiles;
  if (!check(list.includes(name), `profile listed: ${name}`)) continue;
  await obs.call('SetCurrentProfile', { profileName: name });
  await sleep(2500);
  const v = await obs.call('GetVideoSettings');
  await obs.call('StartRecord');
  await sleep(6000);
  const { outputPath } = await obs.call('StopRecord');
  await sleep(2500);
  report.profiles.push({ name, output: `${v.outputWidth}x${v.outputHeight}@${v.fpsNumerator / v.fpsDenominator}`, recording: outputPath });
}
report.failures = failures;
writeFileSync(join(out, 'obs-report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
obs.close();

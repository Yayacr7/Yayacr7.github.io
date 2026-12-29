// Put the Audio2Face curves into the characters: node voice/bake.mjs CURVES_DIR WAV_DIR   (after models.mjs, before build.mjs)
// Each spoken line becomes one glTF animation (name = line id) of morph weights at 30 fps in its speaker's glb,
// each wav becomes a small mp3 in dist/assets/voice, and voice/index.json lists line lengths for the game.
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { readFileSync, writeFileSync, mkdirSync, statSync, existsSync, readdirSync, rmSync } from 'node:fs'; import { execFile } from 'node:child_process'; import { promisify } from 'node:util'; import { LINES } from './lines.mjs'; const run = promisify(execFile);
export const GLB = { bit: 'bit', ferra: 'ferra', gran: 'gran', dot: 'platelet' };
export const DRIVERS = ['browInnerUp', 'browOuterUp', 'browDown', 'eyeBlink', 'eyeSquint', 'eyeWide', 'eyeUp', 'eyeDown', 'eyeLeft', 'eyeRight', 'jaw'];
// These mouths are simpler and further from the camera than a real face, so the same weights are played a little bigger.
const GAIN = { bit: 1.6, ferra: 1.5, gran: 1.5, dot: 1.6 }, c01 = x => Math.max(0, Math.min(1, x));
/** 52 ARKit + tongue weights -> this game's mouth shapes and brow / lid / eye drivers */
export function retarget(c, i, who) {
  const g = GAIN[who], a = n => c.arkit[n]?.[i] || 0, t = n => c.tongue[n]?.[i] || 0, o = {}; const open = c01(a('jawOpen') * g - a('mouthClose') * .08)   /* on NVIDIA's mesh the gap between the lips follows jawOpen alone (voice/check.py) */;
  const press = c01((a('mouthPressLeft') + a('mouthPressRight')) * .4 + (a('mouthRollLower') + a('mouthRollUpper')) * .35), shut = 1 - .8 * c01(press * 1.5 - open * 2);
  const up = c01((t('tongueUp') + t('tongueTipUp') + t('tongueRollUp') - t('tongueDown')) * 1.3), out = c01((a('tongueOut') + t('tongueStretch')) * 1.2); o.tongueOut = open * out; o.tongueUp = (open - o.tongueOut) * up; o.jawOpen = open - o.tongueUp - o.tongueOut;
  o.mouthFunnel = c01(a('mouthFunnel') * g * .9) * shut; o.mouthPucker = c01(a('mouthPucker') * g); o.mouthLeft = c01(a('mouthLeft') * g); o.mouthRight = c01(a('mouthRight') * g); o.mouthShrugLower = c01(a('mouthShrugLower') + a('mouthShrugUpper') * .4); o.mouthPress = press;
  for (const s of ['Left', 'Right']) { o['mouthSmile' + s] = c01((a('mouthSmile' + s) + a('mouthDimple' + s) * .5) * g); o['mouthFrown' + s] = c01(a('mouthFrown' + s) * g); o['mouthStretch' + s] = c01(a('mouthStretch' + s) * g); o['mouthUpperUp' + s] = c01(a('mouthUpperUp' + s) * g) * shut; o['mouthLowerDown' + s] = c01(a('mouthLowerDown' + s) * g * .8) * shut; }
  const e = c.eyes[i], ex = (e[0] + e[2]) / 2 / 20, ey = (e[1] + e[3]) / 2 / 20, avg = n => (a(n + 'Left') + a(n + 'Right')) / 2;   // degrees -> share of 20 degrees; x tips down, y turns to the character's left
  return { m: o, d: { browInnerUp: c01(a('browInnerUp') * 1.4), browOuterUp: c01(avg('browOuterUp') * 1.4), browDown: c01(avg('browDown') * 1.4), eyeBlink: c01(avg('eyeBlink')), eyeSquint: c01(avg('eyeSquint') + avg('cheekSquint') * .5), eyeWide: c01(avg('eyeWide')), eyeUp: c01(-ex), eyeDown: c01(ex), eyeLeft: c01(ey), eyeRight: c01(-ey), jaw: c01(a('jawOpen')) } };
}
if (process.argv[1].endsWith('bake.mjs')) {
  const [, , CD, WD] = process.argv; await MeshoptDecoder.ready; await MeshoptEncoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  const curves = Object.fromEntries(LINES.map(l => { const c = JSON.parse(readFileSync(`${CD}/${l.id}.json`)); if (c.text !== l.text) throw new Error('stale curves for ' + l.id); return [l.id, c]; }));
  await Promise.all(Object.entries(GLB).map(async ([who, glb]) => {
    const f = `dist/assets/${glb}.glb`, before = statSync(f).size, doc = await io.read(f), root = doc.getRoot(), buf = root.listBuffers()[0]; for (const a of root.listAnimations()) { for (const s of a.listSamplers()) { s.getInput()?.dispose(); s.getOutput()?.dispose(); } a.dispose(); } root.listNodes().filter(n => n.getName() === 'a2fDrivers').forEach(n => { n.getMesh().dispose(); n.dispose(); });
    const mouth = root.listNodes().filter(n => n.getMesh()?.getExtras().targetNames?.includes('jawOpen')); if (mouth.length !== 2) throw new Error(glb + ': expected two talking meshes, found ' + mouth.length); const names = mouth[0].getMesh().getExtras().targetNames;
    const pos = doc.createAccessor('drvPos').setType('VEC3').setArray(new Float32Array(9)).setBuffer(buf), prim = doc.createPrimitive().setAttribute('POSITION', pos).setMaterial(root.listMaterials()[0]); for (const n of DRIVERS) prim.addTarget(doc.createPrimitiveTarget(n).setAttribute('POSITION', pos));
    const drv = doc.createNode('a2fDrivers').setMesh(doc.createMesh('a2fDrivers').addPrimitive(prim).setExtras({ targetNames: DRIVERS }).setWeights(DRIVERS.map(() => 0))); root.listScenes()[0].addChild(drv);
    const times = {}; let frames = 0;
    for (const l of LINES.filter(l => l.who === who)) {
      const c = curves[l.id], n = c.frames; frames += n; times[n] ||= doc.createAccessor('t' + n).setType('SCALAR').setArray(Float32Array.from({ length: n }, (_, i) => i / 30)).setBuffer(buf); const W = new Uint8Array(n * names.length), D = new Uint8Array(n * DRIVERS.length);
      for (let i = 0; i < n; i++) { const r = retarget(c, i, who); names.forEach((k, j) => W[i * names.length + j] = Math.round((r.m[k] || 0) * 255)); DRIVERS.forEach((k, j) => D[i * DRIVERS.length + j] = Math.round(r.d[k] * 255)); }
      const acc = v => doc.createAccessor().setType('SCALAR').setArray(v).setNormalized(true).setBuffer(buf), an = doc.createAnimation(l.id), add = (arr, nodes) => { const s = doc.createAnimationSampler().setInput(times[n]).setOutput(acc(arr)).setInterpolation('LINEAR'); an.addSampler(s); for (const nd of nodes) an.addChannel(doc.createAnimationChannel().setTargetNode(nd).setTargetPath('weights').setSampler(s)); }; add(W, mouth); add(D, [drv]);
    }
    await io.write(f, doc); console.log(glb.padEnd(9), LINES.filter(l => l.who === who).length, 'lines', frames, 'frames', before / 1024 | 0, '->', statSync(f).size / 1024 | 0, 'KB');
  }));
  mkdirSync('dist/assets/voice', { recursive: true }); const keep = new Set(LINES.map(l => l.id + '.mp3')); for (const f of readdirSync('dist/assets/voice')) if (f.endsWith('.mp3') && !keep.has(f)) rmSync('dist/assets/voice/' + f); let kb = 0; const mp3 = async l => { const o = `dist/assets/voice/${l.id}.mp3`; await run('ffmpeg', ['-v', 'error', '-y', '-i', `${WD}/${l.id}.wav`, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '48k', '-ac', '1', o]); kb += statSync(o).size / 1024; }; for (let i = 0; i < LINES.length; i += 4) await Promise.all(LINES.slice(i, i + 4).map(mp3));
  const idx = { _main: LINES.filter(l => !l.vary).map(l => l.id) }; for (const l of LINES) idx[l.id] = +curves[l.id].sec.toFixed(2); writeFileSync('voice/index.json', JSON.stringify(idx)); console.log(LINES.length, 'mp3 files', kb | 0, 'KB');
}

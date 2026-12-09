/* The champion face: bakes the head that face.py models in Blender into a
   small packed form for the 3D view (THREE.SkyforgeFace).
     blender -b --factory-startup --python vendor/three/face.py -- OUT_DIR
     node vendor/three/face.mjs OUT_DIR/face.json     (writes face-baked.json)
   build.mjs then reads face-baked.json, so rebuilding three-skyforge.min.js
   does not need Blender.
   meshoptimizer 1.3.0 (MIT):
     - simplifyWithAttributes cuts Blender's dense sculpt (about 38,000
       triangles) to about 4,200, told about the normals, the colour slots
       and every expression's movement so the lips, brows and mouth seam stay
       (and the six identity shapes that make each champion's face their own);
     - reorderMesh orders the triangles for the GPU's vertex cache.         */
import { MeshoptSimplifier } from 'meshoptimizer/simplifier';
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { readFileSync, writeFileSync } from 'fs';

const b64 = t => Buffer.from(t.buffer, t.byteOffset, t.byteLength).toString('base64');

export async function bakeFace(src, target = 4200) {
  await MeshoptSimplifier.ready; await MeshoptEncoder.ready;
  const F = JSON.parse(readFileSync(src, 'utf8'));
  const count = F.pos.length / 3, M = F.morph.length;
  const pos = new Float32Array(F.pos);
  let idx = new Uint32Array(F.idx);
  /* the simplifier takes at most 32 numbers a vertex: expressions give their
     full movement, the identity shapes (id_*) how far each vertex moves */
  const ex = F.morph.map((m, j) => j).filter(j => !F.morph[j].name.startsWith('id_'));
  const id = F.morph.map((m, j) => j).filter(j => F.morph[j].name.startsWith('id_'));
  const na = 4 + ex.length * 3 + id.length, attr = new Float32Array(count * na), wts = [0.3, 0.3, 0.3, 3];
  ex.forEach(() => wts.push(6, 6, 6)); id.forEach(() => wts.push(6));
  for (let i = 0; i < count; i++) {
    let o = i * na;
    attr[o++] = F.nrm[i * 3]; attr[o++] = F.nrm[i * 3 + 1]; attr[o++] = F.nrm[i * 3 + 2]; attr[o++] = F.slot[i];
    for (const m of ex) for (let k = 0; k < 3; k++) attr[o++] = F.morph[m].dpos[i * 3 + k];
    for (const m of id) { const d = F.morph[m].dpos; attr[o++] = Math.hypot(d[i * 3], d[i * 3 + 1], d[i * 3 + 2]); }
  }
  const tgt = Math.min(idx.length, target * 3);
  const [simp, err] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, attr, na, wts, null, tgt, 0.01);
  idx = new Uint32Array(simp);
  const [remap, n2] = MeshoptEncoder.reorderMesh(idx, true, false);
  const p2 = new Float32Array(n2 * 3), nr = new Int8Array(n2 * 3), sl = new Uint8Array(n2);
  const md = []; for (let m = 0; m < M; m++) md.push({ p: new Float32Array(n2 * 3), n: new Int8Array(n2 * 3) });
  for (let i = 0; i < count; i++) {
    const j = remap[i]; if (j === 0xffffffff) continue;
    for (let k = 0; k < 3; k++) {
      p2[j * 3 + k] = pos[i * 3 + k]; nr[j * 3 + k] = Math.round(F.nrm[i * 3 + k] * 127);
      for (let m = 0; m < M; m++) {
        md[m].p[j * 3 + k] = F.morph[m].dpos[i * 3 + k];
        md[m].n[j * 3 + k] = Math.max(-127, Math.min(127, Math.round(F.morph[m].dnrm[i * 3 + k] * 127)));
      }
    }
    sl[j] = F.slot[i];
  }
  /* positions and movements to 16 bits */
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n2; i++) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p2[i * 3 + k]); mx[k] = Math.max(mx[k], p2[i * 3 + k]); }
  const sc = mx.map((v, k) => (v - mn[k]) / 65535), q = new Uint16Array(n2 * 3);
  for (let i = 0; i < n2; i++) for (let k = 0; k < 3; k++) q[i * 3 + k] = Math.round((p2[i * 3 + k] - mn[k]) / sc[k]);
  const morph = md.map((d, m) => {
    let big = 1e-6; for (const v of d.p) big = Math.max(big, Math.abs(v));
    const s = big / 32767, qq = new Int16Array(n2 * 3);
    for (let i = 0; i < qq.length; i++) qq[i] = Math.round(d.p[i] / s);
    /* identity shapes are gentle, so they keep the base normals (saves download) */
    return { name: F.morph[m].name, scale: s, dpos: b64(qq), dnrm: F.morph[m].name.startsWith('id_') ? '' : b64(d.n) };
  });
  /* hair styles from Blender: simplified (normals respected) and cache-ordered */
  const hair = {};
  for (const [nm, Hs] of Object.entries(F.hair || {})) {
    const hp = new Float32Array(Hs.pos), hn = Hs.nrm, hc = hp.length / 3;
    let hi = new Uint32Array(Hs.idx);
    const ha = new Float32Array(hn);
    const [hs] = MeshoptSimplifier.simplifyWithAttributes(hi, hp, 3, ha, 3, [0.5, 0.5, 0.5], null, Math.min(hi.length, 1700 * 3), 0.03);
    hi = new Uint32Array(hs);
    const [rm, hn2] = MeshoptEncoder.reorderMesh(hi, true, false);
    const P2 = new Float32Array(hn2 * 3), N2 = new Int8Array(hn2 * 3);
    for (let i = 0; i < hc; i++) { const j = rm[i]; if (j === 0xffffffff) continue;
      for (let k = 0; k < 3; k++) { P2[j * 3 + k] = hp[i * 3 + k]; N2[j * 3 + k] = Math.round(hn[i * 3 + k] * 127); } }
    const hmn = [1e9, 1e9, 1e9], hmx = [-1e9, -1e9, -1e9];
    for (let i = 0; i < hn2; i++) for (let k = 0; k < 3; k++) { hmn[k] = Math.min(hmn[k], P2[i * 3 + k]); hmx[k] = Math.max(hmx[k], P2[i * 3 + k]); }
    const hsc = hmx.map((v, k) => (v - hmn[k]) / 65535), Q = new Uint16Array(hn2 * 3);
    for (let i = 0; i < hn2; i++) for (let k = 0; k < 3; k++) Q[i * 3 + k] = Math.round((P2[i * 3 + k] - hmn[k]) / hsc[k]);
    hair[nm] = { count: hn2, min: hmn, scale: hsc, pos: b64(Q), nrm: b64(N2), idx: b64(new Uint16Array(hi)), tris: hi.length / 3, from: Hs.idx.length / 3 };
  }
  return {
    v: 2, slots: F.slots, eye: F.eye, hair, count: n2, min: mn, scale: sc,
    pos: b64(q), nrm: b64(nr), slot: b64(sl), idx: b64(new Uint16Array(idx)), morph,
    stats: { hair: Object.fromEntries(Object.entries(hair).map(([k, v]) => [k, v.from + '->' + v.tris])), blenderTriangles: F.idx.length / 3, triangles: idx.length / 3, vertices: n2, error: +err.toFixed(4) }
  };
}

if (process.argv[2]) {
  const out = await bakeFace(process.argv[2]);
  writeFileSync(new URL('./face-baked.json', import.meta.url), JSON.stringify(out));
  console.log('face:', JSON.stringify(out.stats));
}

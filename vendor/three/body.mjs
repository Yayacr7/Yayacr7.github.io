/* The champion body for the 3D view.

   Every champion is drawn from this one skinned mesh: a skeleton of 23
   bones, with arms and legs that are single smooth tubes which bend at the
   elbow and knee (their skin is shared between the two bones around the
   joint, which is what skeletal animation means). The game moves the bones
   every frame from its own pose rig, so no animation clips are needed;
   costume colours come from a colour slot on every vertex.

   meshoptimizer (MIT, https://github.com/zeux/meshoptimizer) prepares the
   mesh here, once, when the 3D file is built:
     - simplifyWithAttributes makes the low-detail body (used for the
       after-images and on weaker devices), keeping colour edges and the
       bend weights;
     - reorderMesh puts the triangles in the order the GPU's vertex cache
       likes and the vertices in the order they are first read.
   build.mjs then bakes the result into three-skyforge.min.js as
   THREE.SkyforgeBody, so the game loads nothing extra. */
import * as THREE from 'three';
import { MeshoptSimplifier } from 'meshoptimizer/simplifier';
import { MeshoptEncoder } from 'meshoptimizer/encoder';

/* bone order is part of the file format: the game looks bones up by name */
export const BONES = ['torso', 'hips', 'belt', 'emblem', 'neck',
  'aUF', 'aLF', 'deF', 'glF', 'cuF', 'lUF', 'lLF', 'btF', 'trF',
  'aUB', 'aLB', 'deB', 'glB', 'cuB', 'lUB', 'lLB', 'btB', 'trB'];
/* colour slots, filled in by the game from each champion's costume */
export const SLOTS = ['suit', 'skin', 'fore', 'leg', 'boot', 'trim', 'glove', 'cuff', 'trunks', 'hips'];
const BI = Object.fromEntries(BONES.map((n, i) => [n, i]));
const SI = Object.fromEntries(SLOTS.map((n, i) => [n, i]));

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

/* ---- placing unit shapes, exactly as the game's 3D code places them ---- */
function basis(c, X, Y, Z, ax, ay, az) {
  const m = new THREE.Matrix4();
  m.set(X.x * ax, Y.x * ay, Z.x * az, c.x,
        X.y * ax, Y.y * ay, Z.y * az, c.y,
        X.z * ax, Y.z * ay, Z.z * az, c.z,
        0, 0, 0, 1);
  return m;
}
function seg(A, B, r, rz) {
  const d = B.clone().sub(A), L = d.length(); d.divideScalar(L);
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d);
  return new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), q, V(r, L, rz || r));
}
function ball(c, r, ry) { return new THREE.Matrix4().compose(c, new THREE.Quaternion(), V(r, ry || r, r)); }

/* ---- the mesh being built ---- */
const P = [], N = [], SK = [], WT = [], SL = [], OL = [], IDX = [];
function vert(p, n, b0, b1, w0, slot, ol) {
  P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z);
  SK.push(b0, b1); WT.push(w0); SL.push(slot); OL.push(ol);
  return P.length / 3 - 1;
}
/* a rigid part: a three.js shape in its bone's unit frame, moved to the bind pose */
function part(geo, bone, slot, ol, bind) {
  const nm = new THREE.Matrix3().getNormalMatrix(bind);
  const pa = geo.attributes.position, na = geo.attributes.normal, base = P.length / 3;
  for (let i = 0; i < pa.count; i++) {
    const p = V(pa.getX(i), pa.getY(i), pa.getZ(i)).applyMatrix4(bind);
    const n = V(na.getX(i), na.getY(i), na.getZ(i)).applyMatrix3(nm).normalize();
    vert(p, n, BI[bone], BI[bone], 255, SI[slot], ol);
  }
  const ix = geo.index.array;
  for (let i = 0; i < ix.length; i++) IDX.push(base + ix[i]);
  geo.dispose();
}
/* an arm or a leg: one tube over two bones. Each bone's frame starts at its
   joint, with Y running down the bone (its length) and X, Z across it (its
   radius), so the tube tapers to 0.78 of its width along each bone just as
   the old separate shapes did. Around the middle joint the skin is shared:
   all upper bone at 80% of the way down, half and half at the joint, all
   lower bone 20% of the way into the lower bone. */
function limb(uName, lName, slotU, slotL, BU, BL) {
  const e = BU.elements, X = V(e[0], e[1], e[2]).normalize(), Y = V(e[4], e[5], e[6]).normalize(), Z = V(e[8], e[9], e[10]).normalize();
  const RAD = 12, rings = [0, 0.22, 0.44, 0.62, 0.76, 0.86, 0.93, 1, 1, 1.06, 1.13, 1.22, 1.36, 1.55, 1.78, 2];
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const bU = BI[uName], bL = BI[lName];
  const ringStart = [];
  rings.forEach((s, ri) => {
    const w = 1 - smooth(0.8, 1.2, s);
    /* the colour edge sits on the joint: the first of the two rings at s=1 has the upper colour */
    const slot = (s < 1 || (s === 1 && rings[ri + 1] === 1)) ? slotU : slotL;
    ringStart.push(P.length / 3);
    for (let k = 0; k <= RAD; k++) {
      const th = k / RAD * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th);
      const ru = 1 - 0.22 * s, rl = 1 - 0.22 * (s - 1);
      const pu = V(ru * c, s, ru * sn).applyMatrix4(BU), pl = V(rl * c, s - 1, rl * sn).applyMatrix4(BL);
      const p = pu.multiplyScalar(w).addScaledVector(pl, 1 - w);
      const n = X.clone().multiplyScalar(c).addScaledVector(Z, sn).normalize();
      vert(p, n, bU, bL, Math.round(w * 255), SI[slot], 1);
    }
  });
  for (let ri = 0; ri < rings.length - 1; ri++) {
    if (rings[ri] === rings[ri + 1]) continue;     /* the two colour rings share a place: no strip between them */
    const a0 = ringStart[ri], b0 = ringStart[ri + 1];
    for (let k = 0; k < RAD; k++) {
      const a = a0 + k, b = a0 + k + 1, c = b0 + k, d = b0 + k + 1;
      IDX.push(a, c, b, b, c, d);
    }
  }
  /* end caps, so the tube is closed for the ink outline */
  [[0, bU, slotU, BU, -1, 1], [1, bL, slotL, BL, 1, 0.78]].forEach(([t, bone, slot, B, dir, rr]) => {
    const n = Y.clone().multiplyScalar(dir);
    const ctr = vert(V(0, t, 0).applyMatrix4(B), n, bone, bone, 255, SI[slot], 1);
    const st = P.length / 3;
    for (let k = 0; k <= RAD; k++) {
      const th = k / RAD * Math.PI * 2;
      vert(V(rr * Math.cos(th), t, rr * Math.sin(th)).applyMatrix4(B), n, bone, bone, 255, SI[slot], 1);
    }
    for (let k = 0; k < RAD; k++) {
      if (dir < 0) IDX.push(ctr, st + k, st + k + 1); else IDX.push(ctr, st + k + 1, st + k);
    }
  });
}

/* ---- the shapes ---- */
function lathe(pts, segs) {
  return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), segs);
}
/* chest wider than the waist, shoulders rounded off */
const torsoGeo = () => lathe([[0, -0.5], [0.72, -0.5], [0.77, -0.32], [0.86, -0.08], [0.95, 0.16], [1, 0.3],
  [0.97, 0.4], [0.84, 0.47], [0.52, 0.505], [0, 0.515]], 18);
/* flat top under the belt, rounded underneath */
const hipsGeo = () => lathe([[0, -0.57], [0.5, -0.55], [0.8, -0.45], [0.95, -0.25], [1, 0.08], [1, 0.5], [0, 0.5]], 16);
/* a rounded boot with a flat sole, the size of the old unit box */
function bootGeo() {
  const g = new THREE.SphereGeometry(0.5, 16, 10), p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    p.setX(i, p.getX(i) * 1.1);
    if (p.getY(i) < -0.32) { p.setY(i, -0.32); n.setXYZ(i, 0, -1, 0); }
  }
  return g;
}

export function buildBody() {
  P.length = N.length = SK.length = WT.length = SL.length = OL.length = IDX.length = 0;
  const m = Object.fromEntries(BONES.map((n, i) => [n, BIND[i]]));
  part(torsoGeo(), 'torso', 'suit', 1, m.torso);
  part(hipsGeo(), 'hips', 'hips', 1, m.hips);
  part(new THREE.CylinderGeometry(1, 1, 1, 16, 1), 'belt', 'trim', 0, m.belt);
  part(new THREE.CircleGeometry(1, 20), 'emblem', 'trim', 0, m.emblem);
  part(new THREE.CylinderGeometry(1, 1, 1, 10, 1, true), 'neck', 'skin', 0, m.neck);
  ['F', 'B'].forEach(s => {
    limb('aU' + s, 'aL' + s, 'suit', 'fore', m['aU' + s], m['aL' + s]);
    part(new THREE.SphereGeometry(1, 14, 10), 'de' + s, 'suit', 0, m['de' + s]);
    part(new THREE.SphereGeometry(1, 16, 12), 'gl' + s, 'glove', 1, m['gl' + s]);
    part(new THREE.CylinderGeometry(1, 1, 1, 14, 1), 'cu' + s, 'cuff', 1, m['cu' + s]);
    limb('lU' + s, 'lL' + s, 'leg', 'leg', m['lU' + s], m['lL' + s]);
    part(bootGeo(), 'bt' + s, 'boot', 1, m['bt' + s]);
    part(new THREE.CylinderGeometry(0.78, 1, 1, 14, 1), 'tr' + s, 'trunks', 1, m['tr' + s]);
  });
  return { P, N, SK, WT, SL, OL, IDX };
}

/* the bind pose: a champion of the base size facing +X, arms straight out
   to the sides along Z and legs straight down. Any straight pose would do;
   this one keeps the parts apart, so the simplifier sees each one clearly.
   Every placement matches how the game's 3D code places that part. */
function bindMatrices() {
  const pel = V(0, 95, 0), neck = V(0, 158, 0), head = V(0, 170, 0);
  const Y = UP.clone(), X = V(0, 0, 1), Z = X.clone().cross(Y), chest = -1;
  const halfW = 18.2, halfD = halfW * 0.6, Lt = neck.y - pel.y, hw = Math.max(14, halfW * 0.78);
  const m = {};
  m.torso = basis(pel.clone().lerp(neck, 0.5).addScaledVector(Y, 2), X, Y, Z, halfW, Lt * 1.18, halfD);
  m.hips = basis(pel.clone().addScaledVector(Y, -2), X, Y, Z, hw, 11, hw * 0.66);
  m.belt = basis(pel.clone().addScaledVector(Y, 3.4), X, Y, Z, hw * 1.04, 2.6, hw * 0.7);
  const b = Z.clone().multiplyScalar(chest), d = Y.clone().cross(b);
  m.emblem = basis(pel.clone().lerp(neck, 0.72).addScaledVector(Z, chest * halfD * 0.97), d, Y, b, 6.5, 6.5, 1);
  m.neck = seg(neck, head, 3.4);
  [['F', V(0, 152, 14), 1], ['B', V(0, 152, -14), -1]].forEach(([s, sh, side]) => {
    const D = V(0, 0, side), L1 = 28, L2 = 26, AX = V(-1, 0, 0), AZ = AX.clone().cross(D);
    m['aU' + s] = basis(sh, AX, D, AZ, 5.9, L1, 5.9);
    const el = sh.clone().addScaledVector(D, L1), ha = el.clone().addScaledVector(D, L2);
    m['aL' + s] = basis(el, AX, D, AZ, 4.6, L2, 4.6);
    m['de' + s] = ball(sh, 6.4);
    const gs = s === 'F' ? 6.9 : 6.5;
    m['gl' + s] = new THREE.Matrix4().compose(ha.clone().addScaledVector(D, 2.6), new THREE.Quaternion().setFromUnitVectors(UP, D), V(gs * 0.92, gs * 1.12, gs * 0.92));
    m['cu' + s] = seg(ha.clone().addScaledVector(D, -4.6), ha.clone().addScaledVector(D, -0.6), 3.8);
    const hi = V(0, 92, 8 * side), LD = V(0, -1, 0), LX = V(0, 0, 1), LZ = LX.clone().cross(LD);
    m['lU' + s] = basis(hi, LX, LD, LZ, 8, 40, 8);
    const kn = hi.clone().addScaledVector(LD, 40), ft = kn.clone().addScaledVector(LD, 40);
    m['lL' + s] = basis(kn, LX, LD, LZ, 6, 40, 6);
    m['bt' + s] = new THREE.Matrix4().compose(V(ft.x + 2.2, ft.y + 2.2, ft.z), new THREE.Quaternion(), V(13, 5.6, 7));
    m['tr' + s] = seg(hi, hi.clone().lerp(kn, 0.55), 9.4);
  });
  return BONES.map(n => m[n]);
}

const BIND = bindMatrices();

function b64(typed) { return Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength).toString('base64'); }

/* build, optimize, pack */
export async function bakeBody() {
  await MeshoptSimplifier.ready; await MeshoptEncoder.ready;
  buildBody();
  const count = P.length / 3;
  let pos = new Float32Array(P), idx = new Uint32Array(IDX);
  const fullTris = idx.length / 3;

  /* 1. the low-detail body: about 45% of the triangles. Normals, the colour
        slot and the bend weight are given to the simplifier so it keeps
        colour edges and the smooth part of each joint. */
  const attr = new Float32Array(count * 5);
  for (let i = 0; i < count; i++) {
    attr[i * 5] = N[i * 3]; attr[i * 5 + 1] = N[i * 3 + 1]; attr[i * 5 + 2] = N[i * 3 + 2];
    attr[i * 5 + 3] = SL[i]; attr[i * 5 + 4] = WT[i] / 255;
  }
  const target = Math.floor(idx.length * 0.45 / 3) * 3;
  const [lowRaw, lowErr] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, attr, 5, [0.25, 0.25, 0.25, 4, 2], null, target, 0.02);
  const low = new Uint32Array(lowRaw);

  /* 2. vertex cache and vertex fetch order for the full body */
  const [remap, unique] = MeshoptEncoder.reorderMesh(idx, true, false);
  const n2 = unique;
  const pos2 = new Float32Array(n2 * 3), nrm2 = new Int8Array(n2 * 3), sk2 = new Uint8Array(n2 * 2),
    wt2 = new Uint8Array(n2), pk2 = new Uint8Array(n2);
  for (let i = 0; i < count; i++) {
    const j = remap[i]; if (j === 0xffffffff) continue;
    for (let k = 0; k < 3; k++) { pos2[j * 3 + k] = P[i * 3 + k]; nrm2[j * 3 + k] = Math.round(N[i * 3 + k] * 127); }
    sk2[j * 2] = SK[i * 2]; sk2[j * 2 + 1] = SK[i * 2 + 1]; wt2[j] = WT[i];
    pk2[j] = SL[i] | (OL[i] << 7);
  }
  for (let i = 0; i < low.length; i++) low[i] = remap[low[i]];

  /* 3. positions to 16 bits over the body's own box */
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n2; i++) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], pos2[i * 3 + k]); mx[k] = Math.max(mx[k], pos2[i * 3 + k]); }
  const q = new Uint16Array(n2 * 3), sc = mx.map((v, k) => (v - mn[k]) / 65535);
  for (let i = 0; i < n2; i++) for (let k = 0; k < 3; k++) q[i * 3 + k] = Math.round((pos2[i * 3 + k] - mn[k]) / sc[k]);

  const inv = BIND.map(m => m.clone().invert().elements.map(v => +v.toFixed(7)));
  return {
    v: 1, bones: BONES, slots: SLOTS, count: n2, inv,
    min: mn, scale: sc,
    pos: b64(q), nrm: b64(nrm2), sk: b64(sk2), wt: b64(wt2), pk: b64(pk2),
    idx: b64(new Uint16Array(idx)), low: b64(new Uint16Array(low)),
    stats: { vertices: n2, triangles: fullTris, lowTriangles: low.length / 3, lowError: +lowErr.toFixed(4) }
  };
}

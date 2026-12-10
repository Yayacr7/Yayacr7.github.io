// The toy globe: one low-poly mesh for land and sea, pins drawn as one
// instanced mesh, a few clouds and stars. Everything here is cheap to draw.
import * as THREE from 'three';
import { mergeVertices, mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { isLand } from './land.js';
import { latLonToXYZ, xyzToLatLon } from './geo.js';
import { LANDMARKS } from './data.js';

export const R = 10;
const PIN_R = R + 0.12;

function desert(lat, lon) {
  return (lat > 15 && lat < 32 && lon > -17 && lon < 58) || (lat > -31 && lat < -19 && lon > 117 && lon < 143) ||
    (lat > 38 && lat < 46 && lon > 92 && lon < 112) || (lat > -27 && lat < -18 && lon > 15 && lon < 25) ||
    (lat > 30 && lat < 37 && lon > -117 && lon < -104) || (lat > 24 && lat < 32 && lon > 58 && lon < 72);
}
function noise(x, y, z) { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); }

export function makeGlobe(gradient) {
  const group = new THREE.Group();
  // --- land + sea in one mesh ---
  let g = new THREE.IcosahedronGeometry(R, 30);
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  g = mergeVertices(g);
  const p = g.attributes.position, land = new Uint8Array(p.count), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const { lat, lon } = xyzToLatLon(v.x, v.y, v.z);
    const L = isLand(lat, lon) ? 1 : 0;
    land[i] = L;
    const h = L ? R + 0.13 + noise(v.x, v.y, v.z) * 0.1 + (lat > 72 || lat < -62 ? 0.06 : 0) : R - 0.02;
    v.setLength(h); p.setXYZ(i, v.x, v.y, v.z);
  }
  const idx = g.index.array;
  const ng = g.toNonIndexed(), np = ng.attributes.position, col = new Float32Array(np.count * 3), c = new THREE.Color();
  for (let f = 0; f < idx.length / 3; f++) {
    const n = land[idx[f * 3]] + land[idx[f * 3 + 1]] + land[idx[f * 3 + 2]];
    const cx = (np.getX(f * 3) + np.getX(f * 3 + 1) + np.getX(f * 3 + 2)) / 3, cy = (np.getY(f * 3) + np.getY(f * 3 + 1) + np.getY(f * 3 + 2)) / 3, cz = (np.getZ(f * 3) + np.getZ(f * 3 + 1) + np.getZ(f * 3 + 2)) / 3;
    const { lat, lon } = xyzToLatLon(cx, cy, cz), j = noise(cx, cy, cz);
    const snow = lat > 72 || lat < -62 || (lat > 60 && lon > -60 && lon < -20);
    if (n === 0) c.setHex(j < 0.5 ? 0x3f97cf : 0x4aa1d6);
    else if (n === 1) c.setHex(snow ? 0xd9e8ef : 0x62bde0);
    else if (snow) c.setHex(j < 0.5 ? 0xf4f8fb : 0xe3edf3);
    else if (n === 2) c.setHex(desert(lat, lon) ? 0xe9cf92 : 0xf0dca0);
    else if (desert(lat, lon)) c.setHex(j < 0.5 ? 0xe6c27c : 0xdcb46c);
    else if (Math.abs(lat) < 20) c.setHex(j < 0.5 ? 0x4fae4e : 0x5bb85a);
    else if (Math.abs(lat) > 52) c.setHex(j < 0.5 ? 0x5f9a5c : 0x6aa565);
    else c.setHex(j < 0.5 ? 0x78c062 : 0x86c96a);
    for (let k = 0; k < 3; k++) { col[(f * 3 + k) * 3] = c.r; col[(f * 3 + k) * 3 + 1] = c.g; col[(f * 3 + k) * 3 + 2] = c.b; }
  }
  ng.setAttribute('color', new THREE.BufferAttribute(col, 3));
  ng.computeVertexNormals();
  const earth = new THREE.Mesh(ng, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradient }));
  group.add(earth);
  // soft atmosphere rim
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.06, 40, 24), new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.16, side: THREE.BackSide, depthWrite: false }));
  group.add(atmo);

  // --- clouds: a handful of puffs merged into one mesh that drifts ---
  const puffs = [];
  for (let i = 0; i < 16; i++) {
    const lat = -55 + noise(i, 1, 2) * 120, lon = -180 + noise(i, 3, 4) * 360;
    const [x, y, z] = latLonToXYZ(lat, lon, R + 1.0);
    const base = new THREE.Vector3(x, y, z), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), base.clone().normalize());
    for (let k = 0; k < 3; k++) {
      const s = new THREE.IcosahedronGeometry(0.32 + noise(i, k, 9) * 0.2, 0);
      const off = new THREE.Vector3((k - 1) * 0.42, 0, (noise(i, k, 5) - 0.5) * 0.3).applyQuaternion(q);
      s.applyMatrix4(new THREE.Matrix4().compose(base.clone().add(off), q, new THREE.Vector3(1, 0.6, 1)));
      puffs.push(s);
    }
  }
  const clouds = new THREE.Mesh(mergeGeometries(puffs), new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: gradient, transparent: true, opacity: 0.92 }));
  group.add(clouds);

  // --- pins: one instanced mesh (stem + head) ---
  const stem = new THREE.CylinderGeometry(0.035, 0.035, 0.55, 5); stem.translate(0, 0.275, 0);
  const head = new THREE.SphereGeometry(0.16, 10, 8); head.translate(0, 0.62, 0);
  stem.deleteAttribute('uv'); head.deleteAttribute('uv');
  const pinGeo = mergeGeometries([stem, head]);
  const pins = new THREE.InstancedMesh(pinGeo, new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: gradient }), LANDMARKS.length);
  const pinPos = [];
  const m = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0);
  LANDMARKS.forEach((lm, i) => {
    const [x, y, z] = latLonToXYZ(lm.lat, lm.lon, PIN_R);
    const pos = new THREE.Vector3(x, y, z), q = new THREE.Quaternion().setFromUnitVectors(up, pos.clone().normalize());
    pinPos.push({ base: pos, q, head: pos.clone().add(pos.clone().normalize().multiplyScalar(0.62)) });
    m.compose(pos, q, new THREE.Vector3(1, 1, 1)); pins.setMatrixAt(i, m);
    pins.setColorAt(i, new THREE.Color(0xff6b5e));
  });
  group.add(pins);

  // the mystery guess marker and the line to the answer
  const guess = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 8).translate(0, 0.35, 0).rotateX(Math.PI), new THREE.MeshToonMaterial({ color: 0x7b5cff, gradientMap: gradient }));
  guess.visible = false; group.add(guess);
  const arcGeo = new THREE.BufferGeometry().setFromPoints(new Array(48).fill(0).map(() => new THREE.Vector3()));
  const arc = new THREE.Line(arcGeo, new THREE.LineDashedMaterial({ color: 0x7b5cff, dashSize: 0.3, gapSize: 0.18 }));
  arc.visible = false; group.add(arc);

  // stars
  const sp = new Float32Array(700 * 3);
  for (let i = 0; i < 700; i++) { const t = new THREE.Vector3(noise(i, 0, 1) - 0.5, noise(i, 2, 3) - 0.5, noise(i, 4, 5) - 0.5).normalize().multiplyScalar(220 + noise(i, 6, 7) * 60); sp.set([t.x, t.y, t.z], i * 3); }
  const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(sp, 3)), new THREE.PointsMaterial({ color: 0xffffff, size: 1.4, sizeAttenuation: false }));
  group.add(stars);

  const api = {
    group, earth, clouds, pins, pinPos,
    // stamped pins turn gold, filtered-out pins shrink away
    paint(stamps, shown, selectedId, zoom = 1) {
      const s = new THREE.Vector3();
      LANDMARKS.forEach((lm, i) => {
        const on = shown.has(lm.id), sel = lm.id === selectedId;
        s.setScalar(on ? (sel ? 1.5 : 1) * zoom : 0.0001);
        m.compose(pinPos[i].base, pinPos[i].q, s); pins.setMatrixAt(i, m);
        pins.setColorAt(i, new THREE.Color(sel ? 0x7b5cff : stamps[lm.id] ? 0xf2c14e : 0xff6b5e));
      });
      pins.instanceMatrix.needsUpdate = true; pins.instanceColor.needsUpdate = true;
    },
    setGuess(lat, lon) {
      if (lat == null) { guess.visible = false; arc.visible = false; return; }
      const [x, y, z] = latLonToXYZ(lat, lon, R + 0.15);
      guess.position.set(x, y, z); guess.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), guess.position.clone().normalize().negate());
      guess.visible = true;
    },
    setArc(a, b) {
      const va = new THREE.Vector3(...latLonToXYZ(a.lat, a.lon, 1)), vb = new THREE.Vector3(...latLonToXYZ(b.lat, b.lon, 1));
      const pts = arcGeo.attributes.position, ang = va.angleTo(vb);
      for (let i = 0; i < 48; i++) {
        const t = i / 47, w = new THREE.Vector3();
        if (ang < 1e-4) w.copy(va); else w.copy(va).multiplyScalar(Math.sin((1 - t) * ang) / Math.sin(ang)).add(vb.clone().multiplyScalar(Math.sin(t * ang) / Math.sin(ang)));
        w.normalize().multiplyScalar(R + 0.2 + Math.sin(t * Math.PI) * Math.min(3, ang * 2.2));
        pts.setXYZ(i, w.x, w.y, w.z);
      }
      pts.needsUpdate = true; arc.computeLineDistances(); arc.visible = true;
    },
    warm(v) { guess.visible = v; arc.visible = v; if (v) arc.computeLineDistances(); },
    // where a screen ray hits the ball, as lat/lon (or null)
    pick(ray) {
      const inv = group.matrixWorld.clone().invert(), r = ray.clone().applyMatrix4(inv);
      const hit = r.intersectSphere(new THREE.Sphere(new THREE.Vector3(), R + 0.1), new THREE.Vector3());
      return hit ? xyzToLatLon(hit.x, hit.y, hit.z) : null;
    },
  };
  return api;
}

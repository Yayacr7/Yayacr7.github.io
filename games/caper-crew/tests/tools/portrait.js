// Face close-ups for checking the character faces (not part of the game build).
import * as THREE from 'three';
import { View } from '../../src/view.js';
import { COLORS, HATS } from '../../src/crew.js';
const SK = [0xffd9b8, 0xf1c27d, 0xc68642, 0x8d5524, 0xe0ac69, 0xffe0c4];
const canvas = document.querySelector('canvas');
const v = new View(canvas);
const chars = HATS.map((hat, i) => ({ id: i, name: COLORS[i].name, color: COLORS[i].hex, skin: SK[i], hat, x: 20 + i * 1.25, z: 28, heading: 0, isPlayer: false }));
v.setCrew(chars);
for (const c of v.chars) c.tag.visible = false;
const keep = new Set([v.hemi, v.sun, v.sun.target, ...v.chars.map((c) => c.group)]);
for (const o of v.scene.children) if (!keep.has(o)) o.visible = false;
v.scene.background = new THREE.Color(0xf3e3d0); v.scene.fog = null;
v.renderer.setPixelRatio(1);
v.renderer.setSize(innerWidth, innerHeight, false);
v.camera.aspect = innerWidth / innerHeight; v.camera.fov = 30; v.camera.updateProjectionMatrix();
window.shot = (mode) => {
  const cx = 20 + 2.5 * 1.25;
  if (mode === 'back') { v.camera.position.set(cx, 2.0, 28 - 9.2); }
  else if (mode === 'back34') { v.camera.position.set(cx + 6, 2.4, 28 - 6.5); }
  else if (mode === 'side') { v.camera.position.set(cx + 7, 2.0, 28 + 3); }
  else if (mode === 'game') { v.camera.position.set(cx, 9, 28 + 11); }
  else if (mode === 'close') { v.camera.position.set(20 + 1.25, 1.75, 28 + 3.2); v.camera.lookAt(20 + 1.25, 1.62, 28); v.renderer.render(v.scene, v.camera); return true; }
  else { v.camera.position.set(cx, 1.9, 28 + 9.2); }
  v.camera.lookAt(cx, mode === 'game' ? 1 : 1.55, 28);
  for (const c of v.chars) { c.group.updateMatrixWorld(true); }
  v.renderer.render(v.scene, v.camera);
  return true;
};
window.ready = true;

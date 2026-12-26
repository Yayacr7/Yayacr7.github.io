// The actors. Every body and movement was made in Blender; here they are loaded, coloured and made to talk.
import * as T from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
export const rim = { value: new T.Color('#9db8ff') };
export function glowEdge(m, k = .5) { // a soft edge light, so nobody disappears into the night
  m.onBeforeCompile = s => { s.uniforms.uRim = rim; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += uRim * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.6) * ${k.toFixed(2)};`); }; return m;
}
const SWAP = { sal: { Cheer: 'Flap', Point: 'Flap', Look: 'Idle' }, duchess: { Look: 'Idle', Cheer: 'Talk' } };
export class Actor {
  constructor(kit, model, { scale = 1, tint, shadow = true } = {}) {
    this.model = model; const k = kit[model]; this.group = new T.Group(); this.body = clone(k.scene); this.group.add(this.body); this.body.scale.setScalar(scale); this.scale = scale; const mats = {};
    this.body.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; o.castShadow = shadow; o.receiveShadow = shadow; const eye = o.material.name.endsWith('Eye'); o.material = mats[eye] ||= glowEdge(new T.MeshStandardMaterial({ map: k.map, roughness: eye ? .12 : .85, color: tint ? '#' + tint : '#ffffff' }), eye ? .1 : .5); });
    this.mouth = this.body.getObjectByName('mouth'); this.head = this.body.getObjectByName('head'); this.mixer = new T.AnimationMixer(this.body); this.clips = {}; for (const a of k.clips) { const c = this.clips[a.name] = this.mixer.clipAction(a); if (a.name === 'Splat') { c.setLoop(T.LoopOnce); c.clampWhenFinished = true; } } this.now = null; this.open = 0; this.wide = 0;
  }
  play(name, fade = .22) {
    const n = this.clips[name] ? name : (SWAP[this.model]?.[name] || 'Idle'), a = this.clips[n]; if (a === this.now) return; a.reset().setEffectiveWeight(1).play(); if (this.now && fade) a.crossFadeFrom(this.now, fade, false); else if (this.now) this.now.stop(); this.now = a;
  }
  /** Riding poses: six clips mixed by weight, each at its own moment. */
  pose(names, w, ph) { names.forEach((n, i) => { const a = this.clips[n]; if (!a.isRunning()) a.play(); a.paused = false; a.setEffectiveTimeScale(0).setEffectiveWeight(w[i]); a.time = ph[i] * a.getClip().duration * .9999; }); this.now = null; this.mixer.update(0); this.lips(0); }
  free() { this.mixer.stopAllAction(); for (const a of Object.values(this.clips)) a.setEffectiveTimeScale(1); this.now = null; }
  update(dt, wide = 0) { this.mixer.update(dt); this.lips(dt, wide); }
  lips(dt, wide = 0) { this.wide += (wide - this.wide) * (1 - Math.exp(-28 * dt)); if (this.mouth) this.mouth.scale.set(1 - .12 * this.wide, .07 + 1.02 * this.wide, 1); }
}

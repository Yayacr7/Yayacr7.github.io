// A bare page for looking at the city from chosen cameras. Used by tools/look.mjs, not part of the game.
import * as T from 'three/webgpu';
import { QUALITY, Stage, LOOK, U } from './stage.js';
import { Person } from './people.js';
import * as poses from './poses.js';
import { Cutscene } from './cutscene.js';
const p = new URLSearchParams(location.search);
window.ready = (async () => {
  if (p.get('m')) window.morphs = (o) => { console.warn(o.who, JSON.stringify(Object.fromEntries(Object.entries(o.K).map(([k, i]) => [k, +o.face.morphTargetInfluences[i].toFixed(3)]).filter((x) => x[1])))); };
  for (const k of (p.get('no') ?? '').split(',')) for (const q of Object.values(QUALITY)) if (k in q) q[k] = 0;
  const s = await Stage.open(document.querySelector('canvas'), { quality: p.get('q') ?? 'medium', forceWebGL: p.get('gl') !== '0' });
  Object.assign(window, { s, T, LOOK, U, Person, poses, people: {} }); s.resize(innerWidth, innerHeight, 1);
  window.view = async ({ cam, aim, lens = 28, all = 0, dusk = 0, blur = 0, focus = 6, cast = [], surge = [], style = .1, frames = 3, film = '' }) => {
    const c = s.camera; c.position.set(...cam); c.fov = 2 * Math.atan(13.365 / 2 / lens) * 180 / Math.PI; c.updateProjectionMatrix(); c.lookAt(...aim); s.memory.reset(); s.memory.all = all; s.setDusk(dusk);
    for (const [q, r] of surge) { s.memory.surge(q); s.memory.advance(r / 18); }
    LOOK.focus.value = focus; LOOK.blur.value = blur; LOOK.style.value = style; for (const o of Object.values(people)) o.visible = false;
    for (const [who, at, yaw, pose, extra] of cast) { const o = people[who] ??= new Person(who, s.scene, who.length); o.visible = true; o.position.set(...at); o.yaw = yaw; o.want = pose ? new Function('p', 'return p.' + pose)(poses) : poses.stand(1); Object.assign(o, extra ?? {}); if (extra?.look) o.look = new T.Vector3(...extra.look); o.group.updateMatrixWorld(true); o.update(.016, true); o.update(.016, true); }
    if (window.morphs) for (const o of Object.values(people)) if (o.K) morphs(o); s.cut = true; s.soften = null; s.world.torch = null; s.world.rimRgb.value.setScalar(0); if (film) { LOOK.exposure.value = 1; Cutscene.prototype.film.call({ cast: Object.fromEntries(cast.map(([w]) => [w, people[w]])) }, s, people[film], true); } const t = performance.now(); for (const l of s.world.lamps) l.on = 0; for (let i = 0; i < 30; i++) s.world.updateLights(c.position, c.position, s.memory, .05, i); for (let i = 0; i < frames; i++) s.frame(.033, new T.Vector3(...(cast[0]?.[1] ?? cam))); return Math.round((performance.now() - t) / frames);
  };
  return s.webgpu ? 'webgpu' : 'webgl2';
})();

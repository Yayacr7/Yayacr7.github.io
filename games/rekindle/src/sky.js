import * as T from 'three/webgpu';
import { Fn, cameraPosition, dot, exp, float, floor, fract, max, mix, normalize, positionWorld, pow, saturate, smoothstep, step, uniform, vec3, vec4 } from 'three/tsl';
import { U, hash } from './surface.js';
import { cloudsAt, duskAt } from './clouds.js';

export const MOON = new T.Vector3(-.45, .62, .64).normalize();
export const SUN = new T.Vector3(-.86, .235, .45).normalize();
export const moonDir = uniform(MOON);

/** Colour of the sky in a direction. It warms from below as the city wakes. */
export const skyColor = Fn(([dir]) => {
  const d = normalize(dir).toVar(), h = saturate(d.y), low = pow(h.oneMinus(), 5);
  const night = mix(vec3(.016, .026, .056), vec3(.0035, .0065, .018), pow(h, .5)).toVar();
  const V = cloudsAt(d).toVar(), cloud = V.w.oneMinus();
  const mu = saturate(dot(d, vec3(MOON.x, MOON.y, MOON.z))), halo = pow(mu, 26).mul(.10).add(pow(mu, 360).mul(.6)), disc = smoothstep(.99955, .99972, mu);
  const cellp = d.mul(190), s = hash(floor(cellp)), star = step(.9972, s).mul(smoothstep(.42, .05, fract(cellp).sub(.5).length())).mul(cloud.oneMinus()).mul(smoothstep(.04, .3, d.y));
  night.addAssign(vec3(.55, .68, 1).mul(halo).mul(V.w)); night.addAssign(vec3(1, .97, .9).mul(disc.mul(7)).mul(V.w)); night.addAssign(star.mul(.7).mul(U.share.mul(.75).oneMinus()));
  // Clouds at night: silver where the moon comes through, black against it, and lit from below by every street that has its lights back.
  night.assign(night.mul(V.w)); night.addAssign(vec3(.42, .54, .84).mul(V.x).mul(1.5)); night.addAssign(vec3(.010, .015, .028).mul(V.z)); night.addAssign(vec3(.30, .165, .075).mul(V.y).mul(U.share).mul(.85));
  night.addAssign(vec3(.34, .19, .085).mul(low).mul(U.share).mul(.55));
  // Evening: takram's atmosphere for the air, then the sun itself, then the clouds in front of it.
  const sm = saturate(dot(d, vec3(SUN.x, SUN.y, SUN.z))), dusk = duskAt(d).mul(vec3(1.6, 1.75, 2.1)).add(vec3(.030, .044, .085).mul(smoothstep(0, .5, h).mul(.6).add(.4))).toVar();
  dusk.addAssign(vec3(1, .55, .22).mul(pow(sm, 9).mul(.55).add(pow(sm, 260).mul(7)))); dusk.assign(dusk.mul(V.w).add(vec3(1, .50, .24).mul(V.x).mul(5.5)).add(vec3(.20, .16, .22).mul(V.z)).add(vec3(.42, .17, .11).mul(V.y).mul(.55)));
  dusk.addAssign(vec3(.44, .30, .21).mul(pow(h.oneMinus(), 9)).mul(sm.mul(.6).add(.55))); // miles of gold dust along the horizon
  return mix(night, dusk, U.dusk);
});

export function makeSky() {
  const m = new T.MeshBasicNodeMaterial({ side: T.BackSide, depthWrite: false, fog: false });
  m.colorNode = vec4(skyColor(positionWorld.sub(cameraPosition)), 1);
  const s = new T.Mesh(new T.SphereGeometry(9000, 48, 24), m); s.frustumCulled = false; s.renderOrder = -10; return s;
}

/** What shiny things reflect: the sky, and two rows of dark buildings with windows in them. */
export function makeEnv(renderer, awake, dusk) {
  const scene = new T.Scene(), keep = [U.share.value, U.dusk.value], m = new T.MeshBasicNodeMaterial({ side: T.BackSide }); U.share.value = awake; U.dusk.value = dusk;
  m.colorNode = vec4(skyColor(positionWorld), 1); scene.add(new T.Mesh(new T.SphereGeometry(90, 32, 16), m));
  const w = new T.MeshBasicNodeMaterial(), P = positionWorld, k = floor(P.div(vec3(2.2, 2.6, 2.2)).add(.01)), f = fract(P.div(vec3(2.2, 2.6, 2.2)).add(.01));
  const lit = step(hash(k), .42).mul(step(.25, f.y)).mul(step(f.y, .8));
  w.colorNode = vec4(mix(vec3(.010, .013, .02), vec3(.20, .11, .07), dusk).add(vec3(1, .6, .3).mul(lit).mul(awake * .9)), 1);
  for (let i = 0; i < 26; i++) { const h = 12 + (i * 37 % 26), b = new T.Mesh(new T.BoxGeometry(8, h, 6), w); b.position.set((i >> 1) * 9 - 56, h / 2 - 3, i & 1 ? 15 : -15); scene.add(b); }
  const g = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshBasicMaterial({ color: new T.Color(.012 + dusk * .12 + awake * .03, .012 + dusk * .075 + awake * .018, .014 + dusk * .05 + awake * .008) })); g.rotation.x = -Math.PI / 2; g.position.y = -2; scene.add(g);
  const gen = new T.PMREMGenerator(renderer), rt = gen.fromScene(scene, .02, .1, 200); [U.share.value, U.dusk.value] = keep;
  gen.dispose(); return rt.texture;
}

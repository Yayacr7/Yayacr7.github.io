// The director's desk: Theatre.js (core, Apache-2.0) plays the timelines in story/film.json, one sheet for each scene.
// Theatre's editor is AGPL, so it is only ever in the development build (node build.mjs studio) and never in the game people play.
import { getProject, types } from '@theatre/core';
import state from '../story/film.json';
if (STUDIO) { const s = (await import('@theatre/studio')).default; s.initialize(); }
const n = (v, a = -1e4, b = 1e4) => types.number(v, { range: [a, b] }), xyz = () => ({ x: 0, y: 0, z: 0 }), project = getProject('Rekindle', { state }), open = {};
export class Film {
  static of(id) { return open[id] ??= new Film(id); }
  constructor(id) {
    const s = this.sheet = project.sheet(id); this.camera = s.object('Camera', { pos: xyz(), aim: xyz(), lens: n(50, 8, 300), fstop: n(2.8, .9, 22), hand: n(.7, 0, 6), roll: n(0, -20, 20) }); this.focus = s.object('Focus', { rack: n(0, 0, 1), who: n(-1, -1, 9), to: xyz() }); this.light = s.object('Light', { key: n(1, 0, 4), rim: n(1, 0, 4), warm: n(0, 0, 1), flick: n(0, 0, 1), fade: n(0, 0, 1) });
    // Where Micah and Nadia stand: which idle (0 loose, 1 pocket, 2 crossed, 3 hips, 4 alert) and a turn of the head in radians.
    this.people = Object.fromEntries(['MICAH', 'NADIA'].map((w) => [w, s.object(w, { idle: n(0, 0, 4), turn: n(0, -1.2, 1.2) })]));
  }
  /** Everything the crew does at this moment. */
  at(t) { this.sheet.sequence.position = Math.max(0, t); this.c = this.camera.value; this.f = this.focus.value; this.l = this.light.value; this.p = { MICAH: this.people.MICAH.value, NADIA: this.people.NADIA.value }; return this; }
}

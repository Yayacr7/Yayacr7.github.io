// What a body does. Every pose is a set of places for hips, hands and feet (see POSE in people.js).
import { POSE, blend } from './people.js';
import { clamp01, smooth } from './memory.js';
const P = (o) => Object.assign(POSE(), o), TAU = Math.PI * 2, mir = ([x, y, z]) => [x, y, -z];

/** Hand positions for talking, as [left, right, left elbow, right elbow]. */
const HANDS = {
  rest: [[.02, -.405, -.045], [.035, -.40, .05]], hip: [[.03, -.40, -.05], [.03, -.245, .06], null, [-.5, 0, .9]], point: [[.02, -.40, -.05], [.40, .02, -.02], null, [-.1, -.6, .5]], open: [[.24, -.24, -.10], [.25, -.23, .10]], one: [[.02, -.40, -.05], [.27, -.17, .06]],
  fold: [[.17, -.17, .15], [.19, -.145, -.15], [-.2, -.4, -.8], [-.2, -.4, .8]], hold: [[.03, -.40, -.05], [.26, -.08, -.05]], lap: [[.21, -.25, .06], [.215, -.24, -.06]], work: [[.29, -.20, .03], [.30, -.19, -.03]], chest: [[.03, -.40, -.05], [.15, -.10, -.16], null, [-.2, -.5, .7]],
};
const GRIP = { point: [.34, .12], open: [.10, .08], one: [.34, .12], fold: [.45, .45], hold: [.34, .8], work: [.6, .6], hip: [.34, .55] };
export const GESTURES = Object.keys(HANDS);
export function hands(p, g, k = 1) { const [l, r, el, er] = HANDS[g] ?? HANDS.rest; p.hl = p.hl.map((v, i) => v + (l[i] - v) * k); p.hr = p.hr.map((v, i) => v + (r[i] - v) * k); if (el) p.el = el; if (er) p.er = er; const c = GRIP[g]; if (c) { p.gl += (c[0] - p.gl) * k; p.gr += (c[1] - p.gr) * k; } return p; }

export function stand(t, seed = 0, tense = 0) {
  const s = Math.sin(t * .55 + seed), w = Math.sin(t * .23 + seed * 2);
  return hands(P({ hip: [0, -.006 - tense * .02, s * .010], turn: [s * .014, w * .03, tense * .05], chest: [-s * .02, -w * .04, .03 + tense * .06], fl: [.012 + tense * .06, 0, -.012 - tense * .02], fr: [-.02 - tense * .06, 0, .014 + tense * .02], kl: [1, 0, -.22], kr: [1, 0, .24] }), 'rest');
}
export const sit = (t, seed = 0) => { const s = Math.sin(t * .5 + seed); return hands(P({ hip: [-.02, -.252, 0], turn: [0, 0, -.06], chest: [0, s * .02, .10], fl: [.245, 0, -.02], fr: [.235, 0, .02], kl: [1, .35, -.1], kr: [1, .35, .1] }), 'lap'); };
export const kneel = (t, seed = 0) => hands(P({ hip: [-.03, -.272, 0], turn: [0, 0, .06], chest: [0, 0, .10], fl: [.19, 0, -.02], fr: [-.24, .045, .02], tr: .95, kl: [1, .2, -.1], kr: [.9, -.6, .15] }), 'work');
export const crouch = (t, v) => { const c = Math.sin(t * 9) * Math.min(1, v / 2); return P({ hip: [-.02, -.17, 0], turn: [0, 0, .38], chest: [0, 0, .25], head: [0, 0, -.35], fl: [.10 + c * .1, Math.max(0, c) * .03, -.03], fr: [-.08 - c * .1, Math.max(0, -c) * .03, .03], hl: [.20, -.27, .02], hr: [.18, -.28, -.02], kl: [1, 0, -.35], kr: [1, 0, .35] }); };

/** Walk to sprint. phase goes round once every two steps; v in metres a second. */
export function locomotion(phase, v, lean = 0) {
  const r = smooth((v - 2.2) / 3), s = smooth((v - 6) / 5), stride = .115 + r * .085 + s * .075, lift = .035 + r * .085 + s * .085, out = POSE();
  const foot = (ph) => { // half the turn on the ground, moving back under the hip
    ph = ((ph % 1) + 1) % 1; const down = .58 - r * .16 - s * .08;
    if (ph < down) { const k = ph / down; return [stride * (1 - 2 * k) + .01, r * .004, (-.35 * (1 - k * 5) * (k < .2) * (1 - r * .7)) + Math.max(0, k - .62) * (1.7 + r)]; }
    const k = (ph - down) / (1 - down), a = smooth(k); return [stride * (-1 + 2 * a) + .01 + Math.sin(k * Math.PI) * .015, Math.sin(Math.pow(k, .82) * Math.PI) * lift, (.65 + r * .9) * (1 - k) ** 1.2 - .2 * k * (1 - r)];
  };
  const L = foot(phase), R = foot(phase + .5), sw = Math.sin((phase + .06) * TAU), bob = Math.cos(phase * TAU * 2);
  out.fl = [L[0], L[1], -.0 + .022 * r]; out.fr = [R[0], R[1], .0 - .022 * r]; out.tl = L[2]; out.tr = R[2]; out.kl = [1, 0, -.06]; out.kr = [1, 0, .06];
  out.hip = [0, -.014 - r * .022 - s * .012 - bob * (.007 + r * .013), Math.sin(phase * TAU) * -.009 * (1 - r * .5)];
  out.turn = [Math.sin(phase * TAU) * .03 + lean * .5, Math.cos(phase * TAU) * (.07 + r * .07), .03 + r * .10 + s * .12]; out.chest = [-Math.sin(phase * TAU) * .03 + lean * .3, -Math.cos(phase * TAU) * (.16 + r * .22), .03 + r * .05 + s * .05]; out.head = [-lean * .4, Math.cos(phase * TAU) * (.05 + r * .08), -.05 - r * .1 - s * .1];
  const arm = (k, z) => { const swing = k * (.12 + r * .14 + s * .04); return [swing + .02 + r * .05, -.385 + r * .155 + Math.abs(k) * .02 * r + Math.max(0, k) * r * .10, z * (.05 - Math.max(0, k) * .06 * r)]; };
  out.hl = arm(-Math.cos((phase + .02) * TAU), -1); out.hr = arm(Math.cos((phase + .02) * TAU), 1); out.el = [-1, -.1, -.35]; out.er = [-1, -.1, .35]; out.gl = out.gr = .34 + r * .4; return out;
}
export function air(vy, v, t) { // rising: one knee up, arms driving; falling: spread and searching for the ground
  const up = smooth((vy + 2) / 9), f = Math.sin(t * 5) * .02;
  return blend(POSE(), P({ hip: [0, -.02, 0], turn: [0, 0, .12], chest: [0, 0, .06], head: [0, 0, .12], fl: [.14, .12, -.03], fr: [-.10, .09, .03], tl: .3, tr: .7, hl: [.10, -.08 + f, -.30], hr: [.06, -.05 - f, .31], el: [-.5, -.8, -.4], er: [-.5, -.8, .4] }),
    P({ hip: [0, 0, 0], turn: [0, .12, .28 + Math.min(.25, v * .015)], chest: [0, -.25, .08], head: [0, 0, -.3], fl: [.17, .19, 0], fr: [-.17, .05, 0], tl: .1, tr: 1.0, hl: [.30, .10, -.05], hr: [-.16, -.32, .10], el: [-.3, -.8, -.5], er: [-1, .2, .4] }), up);
}
export const charge = (k) => P({ gl: k, gr: k, hip: [-.03, -.16 * k - .01, 0], turn: [0, 0, .42 * k], chest: [0, 0, .28 * k], head: [0, 0, -.45 * k], hl: [-.22 * k, -.34, -.10], hr: [-.22 * k, -.34, .10], fl: [.03, 0, -.02], fr: [-.05, 0, .02], kl: [1, 0, -.3], kr: [1, 0, .3] });
export const dash = () => P({ gl: .8, gr: .8, hip: [0, -.06, 0], turn: [0, 0, .95], chest: [0, 0, .12], head: [0, 0, -.85], hl: [-.18, -.33, -.10], hr: [-.18, -.33, .10], fl: [-.34, .20, .01], fr: [-.40, .10, -.01], tl: 1.3, tr: 1.3 });
export function climb(phase) { const c = Math.sin(phase * TAU), a = (k, z) => [.20, .12 + k * .17, z * .06], f = (k) => [.155, .13 + k * .12, 0]; return P({ gl: .75, gr: .75, hip: [-.02, -.02, c * .012], turn: [c * .06, 0, -.05], chest: [-c * .08, c * .10, .02], head: [0, 0, -.45], hl: a(c, -1), hr: a(-c, 1), fl: f(-c), fr: f(c), tl: -.7, tr: -.7, el: [-.3, -.8, -.7], er: [-.3, -.8, .7], kl: [.6, .2, -.9], kr: [.6, .2, .9] }); }
/** side: +1 when the wall is on the right. */
export function wallrun(phase, side) { const p = locomotion(phase, 11); p.turn[0] = -side * .42; p.chest[0] = -side * .10; p.head[0] = side * .35; const w = side > 0 ? 'r' : 'l', z = side; p['h' + w] = [.10, -.02, z * .27]; p['e' + w] = [-.4, -.9, z * .2]; p.fl[2] += side * .10; p.fr[2] += side * .10; p.fl[1] += .06; p.fr[1] += .06; return p; }
/** Head down, arms back, straight at the street. */
export const dive = (t) => { const s = Math.sin(t * 17) * .012; return P({ gl: .3, gr: .3, hip: [0, 0, 0], turn: [0, 0, .12], chest: [0, 0, -.10], head: [0, 0, -.75], hl: [-.12, -.36 + s, -.15], hr: [-.12, -.36 - s, .15], fl: [-.05, .04, -.02], fr: [-.14, .10, .02], tl: 1.0, tr: 1.0 }); };
/** Over the shoulder and up again. k goes 0 to 1. */
export const roll = (k) => { const c = Math.sin(Math.min(1, k * 1.1) * Math.PI); return P({ gl: .5, gr: .5, hip: [0, -.22 * c, 0], turn: [.2 * c, 0, .45 * c], chest: [0, 0, .75 * c], head: [0, 0, .6 * c], hl: [.24, -.22, .03], hr: [.24, -.22, -.03], fl: [.12 * c, .06 * c, 0], fr: [.06 * c, .04 * c, 0], tl: .5 * c, tr: .5 * c }); };
/** One hand on the bonnet, both feet through to the side. */
export const vault = (k) => { const m = Math.sin(k * Math.PI); return P({ gl: .1, gr: .6, hip: [0, -.04, .05 * m], turn: [-.45 * m, -.25 * m, .45 * m], chest: [0, .2 * m, .15], head: [.3 * m, .1, -.35 * m], hl: [.12, -.42, -.12], hr: [.05, .02 - .2 * (1 - m), .30], fl: [.22 * m, .34 * m, .10 * m], fr: [.05 - .12 * (1 - m), .27 * m, .12 * m], tl: .3, tr: .5 }); };
export const skid = () => P({ hip: [-.10, -.15, 0], turn: [.05, .5, -.26], chest: [0, -.25, .16], head: [0, -.3, .02], hl: [.18, -.22, -.20], hr: [-.12, -.20, .26], fl: [.34, 0, -.03], fr: [.02, 0, .10], kl: [1, 0, -.1], kr: [1, 0, .5] });
export const mantle = () => P({ hip: [0, -.05, 0], turn: [0, 0, .5], chest: [0, 0, .2], head: [0, 0, -.3], hl: [.16, -.30, -.04], hr: [.16, -.30, .04], fl: [.18, .24, 0], fr: [-.12, .08, 0], tl: .2, tr: .9, el: [-1, .3, -.6], er: [-1, .3, .6] });
export const land = (k) => { const a = stand(0), b = P({ hip: [-.03, -.27, 0], turn: [.05, .15, .5], chest: [0, .1, .3], head: [0, 0, -.55], hl: [-.15, -.15, -.25], hr: [.22, -.33, .02], fl: [.12, 0, -.05], fr: [-.16, .03, .06], tr: .8, kl: [1, 0, -.45], kr: [1, -.3, .5] }); return blend(POSE(), a, b, k); };

// ---- the fight
const GUARD = P({ gl: 1, gr: 1, hip: [0, -.045, 0], turn: [0, -.45, .08], chest: [0, -.10, .10], head: [0, .45, .02], hl: [.20, -.03, .06], hr: [.13, -.05, -.05], el: [-.1, -1, -.35], er: [-.1, -1, .35], fl: [.12, 0, -.03], fr: [-.12, .012, .03], tr: .35, kl: [1, 0, -.2], kr: [1, 0, .4] });
export const guard = (t) => { const p = blend(POSE(), GUARD, GUARD, 1), b = Math.sin(t * 5.2); p.hip[1] += b * .006; p.hl[1] += b * .008; p.hr[1] -= b * .006; return p; };
const HIT = [ // [wind-up, contact]: lead straight, rear straight, rising kick
  [P({ ...GUARD, turn: [0, -.75, .04], chest: [0, -.25, .06], hl: [.08, -.06, .02] }), P({ ...GUARD, hip: [.05, -.055, 0], turn: [0, -.95, .16], chest: [0, -.35, .10], hl: [.43, .035, .17], hr: [.12, -.02, -.06], el: [-.1, -.7, -.7], head: [0, .95, .05], fl: [.20, 0, -.02] })],
  [P({ ...GUARD, turn: [0, -.85, .04], chest: [0, -.35, .04], hr: [.02, -.06, .10] }), P({ ...GUARD, hip: [.07, -.06, 0], turn: [0, .42, .20], chest: [0, .55, .12], hr: [.43, .03, -.16], hl: [.12, -.03, .10], er: [-.1, -.6, .8], head: [0, -.65, .05], fl: [.20, 0, -.03], fr: [-.16, .03, .05], tr: .8 })],
  [P({ ...GUARD, hip: [-.01, -.09, 0], turn: [0, -.65, .10], chest: [0, -.35, .20], fr: [-.24, .05, .06], tr: 1.0, hl: [.18, -.02, .02] }), P({ ...GUARD, hip: [.05, .005, 0], turn: [-.16, .75, -.42], chest: [0, .35, .12], head: [0, -.65, .22], fr: [.45, .46, -.10], tr: -.3, fl: [.02, 0, 0], tl: .15, hl: [-.05, -.12, -.24], hr: [.10, -.25, .18], kr: [.9, .7, .3], kl: [1, 0, -.3] })],
];
export function strike(step, t, at, end) { const [w, c] = HIT[step]; if (t < at) { const k = t / at; return k < .45 ? blend(POSE(), GUARD, w, smooth(k / .45)) : blend(POSE(), w, c, ((k - .45) / .55) ** 2); } const k = (t - at) / (end - at); return k < .22 ? blend(POSE(), c, c, 1) : blend(POSE(), c, GUARD, smooth((k - .22) / .78)); }
export const dodge = (k) => P({ hip: [0, -.18 * Math.sin(k * Math.PI), 0], turn: [0, 0, .55 * Math.sin(k * Math.PI)], chest: [.1, -.35, .35], head: [0, .3, -.3], hl: [.19, -.05, .05], hr: [.12, -.10, -.04], fl: [.18 - k * .2, .03, -.05], fr: [-.18 + k * .2, .05, .05], el: [0, -1, -.4], er: [0, -1, .4], kl: [1, 0, -.4], kr: [1, 0, .4], tr: .7 });
export const hurt = (k) => blend(POSE(), GUARD, P({ hip: [-.05, -.05, .02], turn: [.12, .4, -.34], chest: [.15, .35, -.22], head: [.25, .5, -.35], hl: [.14, -.28, -.18], hr: [.20, -.22, .20], fl: [.18, .03, -.03], fr: [-.10, 0, .05] }), k);
/** Crane's one big swing: a long coil you can read, then all of him at once. */
export const swing = (k, out) => { const c = P({ hip: [-.05, -.07, 0], turn: [0, -.85, -.02], chest: [0, -.55, -.04], head: [0, 1.15, .02], hr: [-.20, .02, .22], er: [-.8, .1, .7], hl: [.22, -.10, .10], fl: [.15, 0, -.03], fr: [-.15, .01, .05], tr: .3 }), d = P({ hip: [.09, -.09, 0], turn: [0, .65, .30], chest: [.05, .75, .18], head: [0, -.85, -.1], hr: [.40, -.02, -.24], er: [-.1, -.1, 1], hl: [-.10, -.26, -.14], fl: [.24, 0, -.03], fr: [-.20, .04, .06], tr: 1.0 }); return out ? (k < .16 ? blend(POSE(), c, d, smooth(k / .16)) : blend(POSE(), d, GUARD, smooth((k - .45) / .55))) : blend(POSE(), GUARD, c, smooth(k * 1.5)); };
/** 0 standing, 1 flat on his back. */
export const down = (k) => blend(POSE(), GUARD, P({ hip: [-.18, -.455, 0], turn: [.06, .1, -1.38], chest: [.05, .1, -.05], head: [.3, .3, .2], hl: [.06, -.20, -.32], hr: [-.10, .05, .36], el: [0, -.2, -1], er: [0, .2, 1], fl: [.36, .02, -.06], fr: [.22, .02, .06], tl: -1.1, tr: -.5, kl: [.4, 1, -.2], kr: [.4, 1, .3] }), smooth(k));
export const rise = (k) => blend(POSE(), down(1), k < .55 ? kneel(0) : GUARD, k < .55 ? smooth(k / .55) : 1);
/** The surge: gather, then open. */
export const surge = (k) => { const g = P({ gl: .95, gr: .95, hip: [0, -.09, 0], turn: [0, 0, .32], chest: [0, 0, .32], head: [0, 0, .25], hl: [.13, -.17, .15], hr: [.13, -.17, -.15], el: [-.2, -.5, -.9], er: [-.2, -.5, .9] }), o = P({ gl: .02, gr: .02, hip: [0, .008, 0], turn: [0, 0, -.13], chest: [0, 0, -.22], head: [0, 0, -.30], hl: [-.04, -.14, -.37], hr: [-.04, -.14, .37], el: [-.4, -.7, -.3], er: [-.4, -.7, .3], fl: [.06, 0, -.03], fr: [-.07, 0, .03] }); return k < .28 ? blend(POSE(), stand(0), g, smooth(k / .28)) : k < .42 ? blend(POSE(), g, o, smooth((k - .28) / .14)) : blend(POSE(), o, stand(0), smooth((k - .66) / .34)); };

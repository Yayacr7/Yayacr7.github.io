// Plays the same random fights, hunts, leaps and surges through the browser rules and the Unreal C++ rules, and compares every step.
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import * as R from '../src/rules.js'; import { Field } from '../src/memory.js'; import { mouthAt } from '../src/speech.js';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rk-')), core = path.resolve(import.meta.dirname, '../../../unreal/rekindle/Source/Rekindle');
fs.writeFileSync(dir + '/t.cpp', `#include "Core/WorldMemoryMath.h"\n#include "Core/TraversalRules.h"\n#include "Core/StoryRules.h"\n#include "Core/CombatRules.h"\n#include <cstdio>
#pragma GCC diagnostic ignored "-Wunused-result"
int main(){ char op; Combat::FHero H; Combat::FCrane C; Story::FHunterBrain B; WorldMemory::FField F; Traversal::FTuning T; float a,b,c,d,e,f,g,h,i; B.bAllowed=true;
while(scanf(" %c",&op)==1){ switch(op){
case 'a': printf("%d\\n",(int)H.Attack()); break; case 'd': printf("%d\\n",(int)H.Dodge()); break; case 'r': scanf("%f",&a); printf("%d\\n",(int)H.Receive(a)); break;
case 'h': scanf("%f",&a); { int o=H.Advance(a); printf("%d %d %.3f\\n",o,H.Step,H.Guard);} break;
case 'c': scanf("%f %f %f",&a,&b,&c); { int o=C.Advance(a,b*100,c>0); printf("%d %d %.3f\\n",o,(int)C.State,C.Poise);} break; case 'p': scanf("%f %f",&a,&b); printf("%d\\n",(int)C.Receive(a,b>0)); break;
case 'b': { Story::FHunterBrain::FSenses S; scanf("%f %f %f %f %f %f %f %f %f",&a,&b,&c,&d,&e,&f,&g,&h,&i); S.Dt=a; S.Stage=(WorldMemory::EAlertStage)(int)b; S.bSeesPlayer=c>0; S.bPlayerHidden=d>0; S.bPlayerIndoors=e>0; S.bNewSurge=f>0; S.Distance=g*100; S.ToGoal=h*100; S.bGuardBroken=i>0; B.Advance(S); printf("%d %.3f\\n",(int)B.State,B.Suspicion);} break;
case 'l': scanf("%f %f %f",&a,&b,&c); printf("%.3f %.3f %.3f %.3f\\n",Traversal::LeapUp(T,a)/100,Traversal::ClimbSpeedAt(T,a)/100,Traversal::CameraFov(60,b*100,c),Traversal::CameraArm(380,b*100)/100); break;
case 's': scanf("%f %f %f %f",&a,&b,&c,&d); F.AddSurge(a*100,b*100,c*100,d*100); printf("0\\n"); break; case 'v': scanf("%f",&a); F.Advance(a,1800); printf("0\\n"); break; case 'm': scanf("%f %f %f",&a,&b,&c); printf("%.3f\\n",F.Sample(a*100,b*100,c*100,300)); break; }}}`);
execFileSync('g++', ['-std=c++20', '-O1', '-w', '-I', core, '-o', dir + '/t', dir + '/t.cpp']);
let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, n3 = (v) => +v.toFixed(3), H = new R.HeroFight(), C = new R.CraneFight(), B = new R.Brain(), F = new Field(), script = [], mine = []; B.allowed = true;
const BLOW = { missed: 0, dodged: 1, perfect: 2, hit: 3, broken: 4 }, CS = ['ready', 'windup', 'recover', 'down'], BS = ['away', 'investigate', 'search', 'chase', 'ambush', 'caught'], add = (op, args, out) => { script.push([op, ...args].join(' ')); mine.push(out); }, f32 = Math.fround;
for (let i = 0; i < 6000; i++) {
  const dt = Math.round(10 + rnd() * 50) / 1024; // exact in both kinds of number, so only the rules can differ
  const calm = Math.floor(i / 250) % 3 === 0; add('h', [dt], (() => { const o = H.advance(dt); return [o, H.step, H.guard]; })()); if (rnd() < .3) add('a', [], [+H.attack()]); if (rnd() < .06) add('d', [], [+H.dodge()]); if (rnd() < .05) { const p = n3(rnd() * 40); add('r', [p], [BLOW[H.receive(p)]]); }
  const far = n3(rnd() * 4), can = +(rnd() < .8); add('c', [dt, far, can], (() => { const o = +C.advance(dt, far, !!can); return [o, CS.indexOf(C.state), C.poise]; })()); if (rnd() < .12) { const p = n3(rnd() * 18), hv = +(rnd() < .4); add('p', [p, hv], [+C.receive(p, !!hv)]); }
  const S = [dt * 4, calm ? 0 : Math.floor(rnd() * 4), +(!calm && rnd() < (Math.floor(i / 60) % 2 ? .9 : .15)), +(rnd() < .1), +(rnd() < .3), +(!calm && rnd() < .04), n3(rnd() * 30), n3(rnd() * 20), +(rnd() < .5)]; B.advance({ dt: S[0], stage: S[1], sees: !!S[2], hidden: !!S[3], indoors: !!S[4], newSurge: !!S[5], distance: S[6], toGoal: S[7], broken: !!S[8] }); add('b', S, [BS.indexOf(B.state), B.suspicion]);
  if (i % 10 === 0) { const a = n3(rnd() * 1.6), v = n3(rnd() * 30), k = n3(rnd() * 14); add('l', [a, v, k], [R.leapUp(a), R.climbSpeed(a), R.fovAt(60, v, k), R.armAt(3.8, v)]); const p = [n3(rnd() * 80 - 40), n3(rnd() * 10), n3(rnd() * 30 - 15)]; add('m', p, [F.at(p, 3)]); add('v', [dt], (F.advance(dt, 18), [0])); } if (i % 300 === 0) { const p = [n3(rnd() * 80 - 40), 1, n3(rnd() * 30 - 15)]; add('s', [...p, 15], (F.add(p, 15), [0])); }
}
const theirs = execFileSync(dir + '/t', { input: script.join('\n'), maxBuffer: 1e8 }).toString().trim().split('\n').map((l) => l.split(' ').map(Number)); let bad = 0, seen = new Set();
mine.forEach((m, i) => { seen.add(script[i][0] + (script[i][0] === 'b' ? m[0] : script[i][0] === 'r' ? m[0] : '')); if (m.some((v, k) => Math.abs(v - theirs[i][k]) > .012)) if (bad++ < 5) console.log('DIFFERS', script[i], m, theirs[i]); });
const need = ['b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'r1', 'r2', 'r3'].filter((k) => !seen.has(k)); if (need.length) { bad++; console.log('never reached', need); }
let open = 0; for (let k = 0; k <= 60; k++) open = Math.max(open, mouthAt('They built you a mural.', k / 60)[0]); if (open < .2) { bad++; console.log('mouth never opens'); }
fs.rmSync(dir, { recursive: true }); console.log(`rules: ${mine.length} steps compared with the C++, ${bad} differ`); process.exit(bad ? 1 : 0);

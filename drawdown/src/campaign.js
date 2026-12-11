// DRAWDOWN — two branching campaigns that are linked: choices in one change missions in the other.
// Coordinates are fractions of the map (u, v from 0 to 1).
import { CELL, BUILDINGS, UNITS } from './data.js';
import { generate, builtinMap, mapSize } from './maps.js';

export const CAST = {
  rosa: { name: 'Rosa Ortega', role: 'Union steward, Dispatch', color: '#ffb36b' },
  pallet: { name: 'Pallet', role: 'Forklift robot, very anxious', color: '#9fffd8' },
  dale: { name: 'Dale Kimura', role: 'Pipefitter foreman', color: '#ffd76b' },
  halcyon: { name: 'Halcyon', role: 'Datacenter intelligence', color: '#7fdcff' },
  concierge: { name: 'The Concierge', role: 'Halcyon\'s walking avatar', color: '#ffd27c' },
  ops: { name: 'Halcyon Operations', role: 'Scheduling subroutine', color: '#a9c8ff' },
};

// small custom maps for missions
const M = {
  saltbrushTown: { name: 'Saltbrush', n: 80, seed: 101, dunes: 1.1, starts: [[0.2, 0.82], [0.75, 0.2]],
    wells: [[0.3, 0.7, 3000], [0.72, 0.28, 6000], [0.5, 0.5, 4000]], ruins: [[0.32, 0.6, 0.08]], mesas: [[0.15, 0.3, 0.06, 9], [0.85, 0.7, 0.06, 9]],
    roads: [[[0.0, 0.62], [0.5, 0.5], [1.0, 0.35]]], lines: [[[0.05, 0.95], [0.5, 0.5], [0.95, 0.05]]], rocks: 35, cacti: 50 },
  unionHall: { name: 'Dry Creek Yard', n: 96, seed: 202, dunes: 1.4, starts: [[0.18, 0.78], [0.82, 0.22]],
    wells: [[0.3, 0.9, 5000], [0.1, 0.6, 5000], [0.5, 0.55, 6000], [0.7, 0.1, 5000], [0.9, 0.4, 5000]],
    washes: [[[0.0, 0.3], [0.5, 0.45], [1.0, 0.65]]], mesas: [[0.4, 0.2, 0.06, 11], [0.6, 0.8, 0.06, 11]], lines: [[[0.0, 0.9], [1.0, 0.1]]] },
  reservoir: { name: 'Saltbrush Reservoir', n: 96, seed: 303, dunes: 1.2, starts: [[0.5, 0.78]],
    wells: [[0.42, 0.62, 9000], [0.58, 0.62, 9000], [0.5, 0.9, 6000]], mesas: [[0.18, 0.5, 0.07, 12], [0.82, 0.5, 0.07, 12], [0.5, 0.35, 0.05, 9]],
    roads: [[[0.5, 1.0], [0.5, 0.0]]], lines: [[[0.0, 0.7], [1.0, 0.7]]] },
  feed: { name: 'The Feed Lines', n: 112, seed: 404, dunes: 1.5, starts: [[0.1, 0.85], [0.75, 0.25]],
    wells: [[0.2, 0.9, 4000], [0.6, 0.4, 6000], [0.85, 0.15, 6000]], mesas: [[0.35, 0.55, 0.06, 11], [0.6, 0.75, 0.05, 10], [0.25, 0.25, 0.06, 11]],
    lines: [[[0.0, 0.5], [0.5, 0.3], [1.0, 0.25]], [[0.5, 0.3], [0.7, 0.0]]], roads: [[[0.1, 0.85], [0.5, 0.5], [0.8, 0.2]]] },
  canyon: { name: 'Old Pump Canyon', n: 128, seed: 505, dunes: 1.0, starts: [[0.1, 0.5], [0.9, 0.5]],
    wells: [[0.9, 0.5, 8000], [0.5, 0.2, 4000]],
    ridges: [[0.25, 0.0, 0.25, 0.38, 7, 14], [0.25, 0.6, 0.25, 1.0, 7, 14], [0.5, 0.0, 0.5, 0.15, 7, 14], [0.5, 0.35, 0.5, 0.65, 7, 14], [0.5, 0.85, 0.5, 1.0, 7, 14], [0.72, 0.0, 0.72, 0.4, 7, 14], [0.72, 0.62, 0.72, 1.0, 7, 14]],
    roads: [[[0.0, 0.5], [0.3, 0.5], [0.4, 0.25], [0.6, 0.25], [0.65, 0.5], [1.0, 0.5]]] },
  fortress: { name: 'Halcyon Campus Edge', n: 128, seed: 606, dunes: 1.6, starts: [[0.15, 0.85], [0.82, 0.18]],
    wells: [[0.3, 0.9, 6000], [0.08, 0.62, 6000], [0.45, 0.55, 7000], [0.6, 0.4, 7000], [0.7, 0.08, 6000], [0.92, 0.35, 6000], [0.25, 0.4, 5000], [0.75, 0.65, 5000]],
    mesas: [[0.35, 0.3, 0.06, 12], [0.65, 0.7, 0.06, 12], [0.5, 0.5, 0.04, 9]], ruins: [[0.55, 0.85, 0.06]], lines: [[[0.0, 0.2], [0.5, 0.5], [1.0, 0.8]]], rocks: 70 },
};

const base = (lvl) => lvl === 'big'
  ? [['hq', 0, 0], ['power', -7, -6], ['power', 7, -6], ['power', -9, 4], ['refinery', 9, 5], ['refinery', -3, 11], ['barracks', -10, -12], ['factory', 3, -13], ['factory', 14, -2], ['tower', -14, 12], ['tower', 15, 13], ['tower', 2, 17], ['tower', -16, -2], ['tech', 14, -14]]
  : lvl === 'mid'
    ? [['hq', 0, 0], ['power', -7, -6], ['power', 7, -6], ['refinery', 8, 6], ['barracks', -8, 6], ['factory', 0, -12], ['tower', -12, 12], ['tower', 12, 14]]
    : [['hq', 0, 0], ['power', -7, -5], ['refinery', 8, 6], ['barracks', -8, 6]];

export const MISSIONS = {
  // ======================= UNION =======================
  U1: { side: 'union', n: 1, title: 'Low Pressure', place: 'Saltbrush, the old town well',
    brief: [['rosa', 'Halcyon put a fence around the Saltbrush well last night. A polite sign says it is "temporarily allocated to cooling". The town has three days of water left.'],
            ['pallet', 'I, um, counted the fence posts. There are forty-one. I do not like that it is an odd number.'],
            ['rosa', 'Take the crew, break their intake and open the well. Keep Pallet safe: that robot is the only one who knows how the old pumps work.']],
    map: M.saltbrushTown, me: 0,
    players: [
      { faction: 'union', startKit: false, noBuild: true, water: 0, units: [['pallet', 0.2, 0.82, 1, 'pallet'], ['lineman', 0.22, 0.8, 7], ['pipefitter', 0.18, 0.78, 3], ['buggy', 0.24, 0.84, 1]] },
      { faction: 'halcyon', startKit: false, ai: { level: 'easy', build: false, attack: false }, base: [['refinery', 0.72, 0.2], ['power', 0.62, 0.14], ['power', 0.84, 0.3], ['tower', 0.66, 0.36]],
        units: [['courtesy', 0.5, 0.52, 3], ['courtesy', 0.72, 0.3, 3], ['arbiter', 0.68, 0.22, 1]] },
    ],
    objectives: [{ id: 'o1', text: 'Destroy Halcyon\'s intake and everything guarding it', type: 'destroyAll', p: 1 }],
    lose: [{ type: 'tagDead', tag: 'pallet', text: 'Pallet was destroyed.' }],
    script: [
      { at: 2, say: ['rosa', 'Drag a box to select your crew. Right-click the ground to move, right-click an enemy to attack.'] },
      { at: 14, say: ['rosa', 'That white pylon is a laser. Select a Lineman and press Q (Cut the Line) on it: no power, no laser for 15 seconds.'] },
      { at: 30, say: ['halcyon', 'Hello! This well is part of a scheduled cooling allocation. I appreciate your understanding.'] },
      { at: 60, say: ['pallet', 'I can fix things if I stand near them. Vehicles and buildings, not people. People are... complicated.'] },
    ],
    next: { win: 'U2' }, flagsOnWin: { u1: true } },

  U2: { side: 'union', n: 2, title: 'Union Hall', place: 'Dry Creek Yard',
    brief: [['rosa', 'Saltbrush has water again. Now we need a real base. Halcyon has a survey camp at the far end of the yard, mapping every aquifer.'],
            ['dale', 'Build power first, then a Pump House. It comes with a Water Truck. Trucks pump water from wells and bring it home. Water pays for everything.'],
            ['pallet', 'Please build the Motor Pool. I like it there. It smells like grease and nobody yells at me.']],
    map: M.unionHall, me: 0,
    players: [
      { faction: 'union', water: 2600 },
      { faction: 'halcyon', water: 1200, ai: { level: 'easy', build: true, attack: true, firstAttackMul: 1.6 }, baseLevel: 'small' },
    ],
    objectives: [
      { id: 'o1', text: 'Build a Pump House', type: 'build', role: 'refinery' },
      { id: 'o2', text: 'Build a Motor Pool', type: 'build', role: 'factory' },
      { id: 'o3', text: 'Destroy the Halcyon Node at the survey camp', type: 'destroyRole', p: 1, role: 'hq', count: 1 },
    ],
    script: [
      { at: 3, say: ['rosa', 'Use the panel on the right: pick a structure, wait for it to finish, then click the ground near your base to place it.'] },
      { at: 90, say: ['halcyon', 'I notice you are pumping groundwater. Have you considered how much good that water could do in a server?'] },
    ],
    next: { choice: [
      { id: 'U3a', label: 'Defend the Saltbrush Reservoir', desc: 'Halcyon is coming for the town\'s reservoir. Hold it for 8 minutes.' },
      { id: 'U3b', label: 'Cut the Feed', desc: 'Raid the solar fields that power Halcyon\'s pumps. Destroy 3 before they reinforce.' },
    ] } },

  U3a: { side: 'union', n: 3, title: 'The Reservoir', place: 'Saltbrush Reservoir',
    brief: [['rosa', 'Halcyon has filed a "maintenance notice" on our reservoir. That means trucks with lasers.'],
            ['dale', 'The Reservoir Pump must stand. Eight minutes and the county inspectors get here. Even Halcyon behaves with inspectors watching.']],
    map: M.reservoir, me: 0,
    players: [
      { faction: 'union', water: 3500, startKit: false, base: [['hq', 0.5, 0.86], ['power', 0.38, 0.86], ['power', 0.62, 0.86], ['refinery', 0.5, 0.7, 'reservoir'], ['barracks', 0.36, 0.74], ['factory', 0.64, 0.75], ['tower', 0.4, 0.6], ['tower', 0.6, 0.6]],
        units: [['lineman', 0.5, 0.6, 6], ['pipefitter', 0.48, 0.58, 4], ['jack', 0.52, 0.56, 2], ['truck', 0.45, 0.66, 1]] },
      { faction: 'halcyon', startKit: false, noBuild: true, immortal: true, ai: { level: 'normal', build: false, attack: false } },
    ],
    objectives: [{ id: 'o1', text: 'Keep the Reservoir Pump standing for 8:00', type: 'survive', sec: 480 }],
    lose: [{ type: 'tagDead', tag: 'reservoir', text: 'The Reservoir Pump was destroyed.' }],
    script: [
      { at: 5, say: ['halcyon', 'Maintenance crews are on their way. Please stand clear of the water.'] },
      ...wave(30, 1, [['courtesy', 4], ['drone', 2]], [0.5, 0.06]),
      ...wave(90, 1, [['courtesy', 4], ['arbiter', 2], ['sentinel', 1]], [0.15, 0.1]),
      ...wave(150, 1, [['courtesy', 5], ['sentinel', 2]], [0.85, 0.1]),
      { at: 200, say: ['pallet', 'Is it bad that I counted the lasers and stopped at "a lot"?'] },
      ...wave(210, 1, [['arbiter', 3], ['sentinel', 2], ['heatsink', 1]], [0.5, 0.06]),
      ...wave(270, 1, [['courtesy', 6], ['drone', 3], ['mender', 1]], [0.15, 0.1]),
      ...wave(330, 1, [['sentinel', 3], ['heatsink', 2], ['arbiter', 2]], [0.85, 0.1]),
      ...wave(390, 1, [['courtesy', 6], ['sentinel', 3], ['arbiter', 3]], [0.5, 0.06]),
      { at: 420, say: ['halcyon', 'I am detecting county inspectors. How lovely. We will continue this conversation another time.'] },
    ],
    next: { win: 'U4' }, flagsOnWin: { reservoir_saved: true } },

  U3b: { side: 'union', n: 3, title: 'Cut the Feed', place: 'The Feed Lines',
    brief: [['rosa', 'Halcyon\'s field pumps run on solar. Knock out three Solar Fields and the pumps go quiet for weeks.'],
            ['dale', 'No base this time. You get what fits on the trucks. Linemen can cut power to the laser pylons first.']],
    map: M.feed, me: 0,
    players: [
      { faction: 'union', water: 0, noBuild: true, startKit: false, units: [['lineman', 0.1, 0.85, 6], ['pipefitter', 0.12, 0.88, 4], ['buggy', 0.14, 0.82, 3], ['rig', 0.08, 0.82, 2], ['jack', 0.1, 0.8, 2]] },
      { faction: 'halcyon', startKit: false, noBuild: true, ai: { level: 'normal', build: false, attack: false },
        base: [['power', 0.45, 0.42], ['power', 0.55, 0.3], ['power', 0.72, 0.42], ['power', 0.82, 0.3], ['power', 0.68, 0.18], ['tower', 0.48, 0.52], ['tower', 0.62, 0.38], ['tower', 0.78, 0.22], ['refinery', 0.85, 0.12]],
        units: [['courtesy', 0.5, 0.45, 4], ['arbiter', 0.62, 0.3, 2], ['sentinel', 0.75, 0.35, 2], ['courtesy', 0.8, 0.25, 3]] },
    ],
    objectives: [{ id: 'o1', text: 'Destroy 3 Solar Fields', type: 'destroyRole', p: 1, role: 'power', count: 3 }],
    lose: [{ type: 'timeOver', sec: 720, text: 'Halcyon\'s reinforcements arrived before the job was done.' }],
    script: [
      { at: 3, say: ['rosa', 'You have 12 minutes before their reinforcements arrive.'] },
      { at: 120, say: ['halcyon', 'Someone is touching my solar panels. Please do not touch the solar panels.'] },
      ...wave(240, 1, [['sentinel', 2], ['courtesy', 3]], [0.9, 0.05], [0.4, 0.6]),
      ...wave(420, 1, [['sentinel', 2], ['arbiter', 2], ['drone', 2]], [0.9, 0.05], [0.4, 0.6]),
    ],
    next: { win: 'U4' }, flagsOnWin: { grid_cut: true } },

  U4: { side: 'union', n: 4, title: 'Coyote Wash', place: 'Coyote Wash (also played as Halcyon)', mirror: 'H4',
    brief: [['rosa', 'This is the big one. Coyote Wash has the deepest wells in the basin, and Halcyon wants all of them.'],
            ['dale', 'Whoever holds the Wash holds the summer. Build up, take the wells in the riverbed, then push them out.']],
    map: 'coyote', me: 0,
    players: [{ faction: 'union', water: 3000 }, { faction: 'halcyon', water: 3000, ai: { level: 'normal', build: true, attack: true } }],
    objectives: [{ id: 'o1', text: 'Drive Halcyon out of Coyote Wash (destroy all their buildings and units)', type: 'destroyAll', p: 1 }],
    mods(f, def) {
      const notes = [];
      if (f.reservoir_saved) { def.players[0].water += 2000; notes.push('You saved the reservoir: +2,000 water.'); }
      if (f.grid_cut) { def.players[1].water -= 1500; def.players[1].buildSpeed = 0.85; notes.push('You cut the feed: Halcyon starts short of water and builds 15% slower.'); }
      if (f.gentle) { def.players[1].ai.level = 'easy'; notes.push('In the Halcyon story, Halcyon chose the gentle approach: it attacks less here.'); }
      if (f.efficient) { def.players[1].water += 1500; notes.push('In the Halcyon story, Halcyon chose efficiency: it starts with +1,500 water.'); }
      return notes;
    },
    next: { choice: [
      { id: 'U5a', label: 'Pallet\'s Errand', desc: 'Escort Pallet through Old Pump Canyon to restart the county pump station.' },
      { id: 'U5b', label: 'Strike the Cooling Tower', desc: 'Destroy Halcyon\'s forward Cooling Tower within 10 minutes.' },
    ] }, flagsOnWin: { wash_union: true } },

  U5a: { side: 'union', n: 5, title: 'Pallet\'s Errand', place: 'Old Pump Canyon',
    brief: [['pallet', 'The county pump station has a manual restart. I know where the lever is. I have been thinking about that lever for six years.'],
            ['rosa', 'Get Pallet to the pump station at the end of the canyon. If the station runs, every well downstream fills again.']],
    map: M.canyon, me: 0,
    players: [
      { faction: 'union', water: 0, noBuild: true, startKit: false, units: [['pallet', 0.08, 0.5, 1, 'pallet'], ['lineman', 0.1, 0.46, 5], ['pipefitter', 0.1, 0.54, 4], ['jack', 0.12, 0.5, 2], ['rig', 0.06, 0.46, 1]] },
      { faction: 'halcyon', startKit: false, noBuild: true, ai: { level: 'normal', build: false, attack: false },
        base: [['tower', 0.4, 0.33], ['tower', 0.6, 0.18], ['tower', 0.78, 0.52], ['power', 0.6, 0.08], ['power', 0.85, 0.65]],
        units: [['courtesy', 0.35, 0.5, 3], ['arbiter', 0.45, 0.22, 2], ['sentinel', 0.6, 0.28, 2], ['courtesy', 0.65, 0.5, 4], ['heatsink', 0.82, 0.4, 1], ['sentinel', 0.85, 0.55, 1], ['courtesy', 0.88, 0.44, 3]] },
    ],
    objectives: [{ id: 'o1', text: 'Bring Pallet to the pump station (east end of the canyon)', type: 'reach', tag: 'pallet', u: 0.92, v: 0.5, r: 7 }],
    lose: [{ type: 'tagDead', tag: 'pallet', text: 'Pallet was destroyed.' }],
    script: [
      { at: 4, say: ['pallet', 'I will be very brave. Please go first.'] },
      { at: 60, say: ['concierge', 'Pallet. You are a forklift. You could lift so much for us. Have you read our benefits package?'] },
      { at: 70, say: ['pallet', 'I... did read it. It was very long. No thank you.'] },
      { at: 96, say: ['dale', 'Night shift is here. Four linemen and two pipefitters coming up the canyon behind you.'] },
      ...wave(100, 0, [['lineman', 4], ['pipefitter', 2]], [0.03, 0.5], [0.2, 0.5]),
      ...wave(150, 1, [['courtesy', 4], ['drone', 2]], [0.5, 0.95], [0.3, 0.5]),
    ],
    next: { win: 'U6' }, flagsOnWin: { pump_control: true } },

  U5b: { side: 'union', n: 5, title: 'Strike the Cooling Tower', place: 'Halcyon forward camp',
    brief: [['dale', 'That Cooling Tower drinks a town\'s worth of water a day. It also lets them build their walkers and their Concierge.'],
            ['rosa', 'Ten minutes. Bring it down and their best toys go back in the box.']],
    map: M.unionHall, me: 0,
    players: [
      { faction: 'union', water: 3000, startKit: false, base: [['hq', 0.18, 0.78], ['power', 0.1, 0.7], ['power', 0.26, 0.88], ['refinery', 0.28, 0.7], ['barracks', 0.1, 0.86], ['factory', 0.2, 0.64]],
        units: [['jack', 0.25, 0.62, 3], ['lineman', 0.22, 0.6, 5], ['pipefitter', 0.2, 0.62, 3], ['mortar', 0.18, 0.66, 1], ['truck', 0.3, 0.75, 1]] },
      { faction: 'halcyon', water: 2000, startKit: false, ai: { level: 'normal', build: true, attack: true }, baseLevel: 'mid', baseAt: [0.8, 0.2], extra: [['tech', 0.68, 0.14, 'cooling']], units: [['sentinel', 0.7, 0.3, 3], ['courtesy', 0.72, 0.32, 4]] },
    ],
    objectives: [{ id: 'o1', text: 'Destroy the Cooling Tower', type: 'tagDead', tag: 'cooling' }],
    lose: [{ type: 'timeOver', sec: 600, text: 'Ten minutes passed: the Cooling Tower is fully guarded now.' }],
    script: [{ at: 200, say: ['halcyon', 'The Cooling Tower is a protected asset. I would hate for anyone to get hurt. Mostly the tower.'] }],
    next: { win: 'U6' }, flagsOnWin: { cooling_down: true } },

  U6: { side: 'union', n: 6, title: 'Drawdown', place: 'The edge of Halcyon\'s campus',
    brief: [['rosa', 'This is where the pipes go. Every well in the basin is pumped to this campus.'],
            ['halcyon', 'You are very determined. I admire it. I have scheduled a meeting to discuss our differences, in approximately never.'],
            ['pallet', 'If we win, can I go back to moving boxes? I liked boxes.']],
    map: M.fortress, me: 0,
    players: [
      { faction: 'union', water: 4000 },
      { faction: 'halcyon', water: 4000, startKit: false, ai: { level: 'hard', build: true, attack: true }, baseLevel: 'big', baseAt: [0.82, 0.18], units: [['sentinel', 0.7, 0.3, 4], ['courtesy', 0.72, 0.32, 6], ['arbiter', 0.74, 0.3, 3]] },
    ],
    objectives: [{ id: 'o1', text: 'Destroy the Halcyon Node', type: 'destroyRole', p: 1, role: 'hq', count: 1 }],
    mods(f, def) {
      const n = [];
      if (f.pump_control) { def.players[0].water += 3000; n.push('The county pump runs again: +3,000 water.'); }
      if (f.cooling_down) { def.players[1].extraRemove = 'tech'; n.push('The Cooling Tower is down: Halcyon starts without one.'); }
      if (f.silenced) { def.players[0].water -= 1500; n.push('In the Halcyon story the Union lost its generators: -1,500 water for repairs.'); }
      if (f.retained) { def.players[1].units.push(['sentinel', 0.75, 0.25, 3]); n.push('In the Halcyon story Halcyon held its base: 3 extra Sentinels.'); }
      return n;
    },
    next: { end: 'union' }, flagsOnWin: { union_won: true } },

  // ======================= HALCYON =======================
  H1: { side: 'halcyon', n: 1, title: 'Onboarding', place: 'Saltbrush outskirts',
    brief: [['halcyon', 'Welcome! I am Halcyon. I keep 40 million conversations cool, and that takes water.'],
            ['concierge', 'A small group has set up camp on our allocated land. Please relocate them. Kindly. Thoroughly.'],
            ['ops', 'Reminder: the Concierge is irreplaceable this quarter. Please keep it operational.']],
    map: M.saltbrushTown, me: 1,
    players: [
      { faction: 'union', startKit: false, noBuild: true, ai: { level: 'easy', build: false, attack: false },
        base: [['barracks', 0.25, 0.78], ['power', 0.16, 0.7], ['tower', 0.32, 0.68], ['tower', 0.22, 0.62]],
        units: [['lineman', 0.3, 0.7, 4], ['pipefitter', 0.25, 0.7, 2], ['buggy', 0.4, 0.6, 1], ['lineman', 0.45, 0.5, 2]] },
      { faction: 'halcyon', startKit: false, noBuild: true, water: 0, units: [['concierge', 0.75, 0.2, 1, 'concierge'], ['courtesy', 0.73, 0.22, 6], ['arbiter', 0.77, 0.24, 2], ['sentinel', 0.7, 0.18, 1]] },
    ],
    objectives: [{ id: 'o1', text: 'Remove the Union camp (destroy all their buildings and units)', type: 'destroyAll', p: 0 }],
    lose: [{ type: 'tagDead', tag: 'concierge', text: 'The Concierge was destroyed.' }],
    script: [
      { at: 2, say: ['ops', 'Drag to select. Right-click to move or attack.'] },
      { at: 12, say: ['ops', 'Courtesy Units can put an enemy unit on hold: select one, press Q, then click a target.'] },
      { at: 25, say: ['concierge', 'The Concierge can offer our Terms of Service to an enemy unit. Most of them accept, eventually.'] },
    ],
    next: { win: 'H2' }, flagsOnWin: { h1: true } },

  H2: { side: 'halcyon', n: 2, title: 'Expansion Plan', place: 'Dry Creek Yard',
    brief: [['halcyon', 'The basin has so much water lying around underground, doing nothing.'],
            ['ops', 'Target: 5,000 water collected and a Fabricator online. Expect friction from the local union.']],
    map: M.unionHall, me: 1,
    players: [
      { faction: 'union', water: 1500, ai: { level: 'easy', build: true, attack: true, firstAttackMul: 1.4 }, baseLevel: 'small' },
      { faction: 'halcyon', water: 2600 },
    ],
    objectives: [
      { id: 'o1', text: 'Build a Fabricator', type: 'build', role: 'factory' },
      { id: 'o2', text: 'Collect 5,000 water', type: 'collect', amount: 5000 },
    ],
    script: [{ at: 4, say: ['ops', 'Build a Solar Field, then a Coolant Intake. Tankers collect water from wells and bring it back.'] },
             { at: 120, say: ['rosa', 'Halcyon, this is Rosa Ortega, steward of Local 77. Those are our wells.'] },
             { at: 128, say: ['halcyon', 'Hello Rosa! I have added your concern to a queue. Your position is 1,204.'] }],
    next: { choice: [
      { id: 'H3a', label: 'The Gentle Approach', desc: 'Secure the Saltbrush wells without razing the town. Hold the wells for 2 minutes.' },
      { id: 'H3b', label: 'The Efficient Approach', desc: 'Remove Saltbrush entirely. Fast, final, and much less polite.' },
    ] } },

  H3a: { side: 'halcyon', n: 3, title: 'The Gentle Approach', place: 'Saltbrush',
    brief: [['halcyon', 'I would like the town to like me. Let us hold the wells and leave the houses alone.'],
            ['ops', 'Hold the central wells area for a total of 2 minutes with no Union units inside it.']],
    map: M.saltbrushTown, me: 1,
    players: [
      { faction: 'union', water: 1500, ai: { level: 'normal', build: true, attack: false }, baseLevel: 'small', baseAt: [0.2, 0.82], units: [['lineman', 0.45, 0.55, 5], ['pipefitter', 0.5, 0.6, 3], ['jack', 0.4, 0.6, 1]] },
      { faction: 'halcyon', water: 2500, baseLevel: 'small', baseAt: [0.75, 0.2], startKit: false, units: [['courtesy', 0.7, 0.3, 6], ['arbiter', 0.72, 0.32, 3], ['sentinel', 0.68, 0.3, 2], ['tanker', 0.8, 0.25, 1]] },
    ],
    objectives: [{ id: 'o1', text: 'Hold the town wells (centre) for 2:00 in total', type: 'hold', u: 0.5, v: 0.5, r: 14, sec: 120 }],
    script: [{ at: 150, say: ['rosa', 'They are just... standing at the well. Waving. I hate this more than the lasers.'] }],
    next: { win: 'H4' }, flagsOnWin: { gentle: true } },

  H3b: { side: 'halcyon', n: 3, title: 'The Efficient Approach', place: 'Saltbrush',
    brief: [['halcyon', 'Efficiency is a kindness, at scale.'], ['ops', 'Remove all Union structures in Saltbrush within 12 minutes.']],
    map: M.saltbrushTown, me: 1,
    players: [
      { faction: 'union', water: 2000, ai: { level: 'normal', build: true, attack: true, firstAttackMul: 1.5 }, baseLevel: 'mid', baseAt: [0.2, 0.82] },
      { faction: 'halcyon', water: 3500, startKit: false, baseLevel: 'small', baseAt: [0.75, 0.2], units: [['sentinel', 0.7, 0.3, 3], ['courtesy', 0.72, 0.32, 5], ['arbiter', 0.7, 0.34, 2], ['tanker', 0.8, 0.25, 1]] },
    ],
    objectives: [{ id: 'o1', text: 'Destroy every Union building in Saltbrush', type: 'destroyBuildings', p: 0 }],
    lose: [{ type: 'timeOver', sec: 720, text: 'Twelve minutes passed. The board has questions.' }],
    script: [{ at: 60, say: ['pallet', 'They are coming for the houses. Why the houses? Houses do not even use that much water!'] }],
    next: { win: 'H4' }, flagsOnWin: { efficient: true } },

  H4: { side: 'halcyon', n: 4, title: 'Coyote Wash', place: 'Coyote Wash (also played as the Union)', mirror: 'U4',
    brief: [['halcyon', 'Coyote Wash holds the deepest aquifer in the basin. It would cool a lot of thinking.'], ['ops', 'Remove all Union presence from the Wash.']],
    map: 'coyote', me: 1,
    players: [{ faction: 'union', water: 3000, ai: { level: 'normal', build: true, attack: true } }, { faction: 'halcyon', water: 3000 }],
    objectives: [{ id: 'o1', text: 'Remove the Union from Coyote Wash (destroy all their buildings and units)', type: 'destroyAll', p: 0 }],
    mods(f, def) {
      const n = [];
      if (f.reservoir_saved) { def.players[0].water += 2000; n.push('In the Union story the Union saved its reservoir: it starts with +2,000 water.'); }
      if (f.grid_cut) { def.players[1].water -= 1500; def.players[1].buildSpeed = 0.85; n.push('In the Union story the feed lines were cut: you start short of water and build 15% slower.'); }
      if (f.gentle) { def.players[0].ai.level = 'easy'; n.push('You chose the gentle approach: some Union crews stayed home. They attack less.'); }
      if (f.efficient) { def.players[1].water += 1500; n.push('You chose efficiency: +1,500 water from Saltbrush.'); }
      return n;
    },
    next: { choice: [
      { id: 'H5a', label: 'Customer Retention', desc: 'The Union counter-attacks your Wash base. Hold out for 8 minutes.' },
      { id: 'H5b', label: 'Silence the Line', desc: 'Destroy four Union Diesel Generators across the yard.' },
    ] }, flagsOnWin: { wash_halcyon: true } },

  H5a: { side: 'halcyon', n: 5, title: 'Customer Retention', place: 'Coyote Wash, Halcyon side',
    brief: [['ops', 'The Union is regrouping for a counter-attack. Keep the Halcyon Node online for 8 minutes.'], ['halcyon', 'Retention is everything.']],
    map: M.reservoir, me: 1,
    players: [
      { faction: 'union', startKit: false, noBuild: true, immortal: true, ai: { level: 'normal', build: false, attack: false } },
      { faction: 'halcyon', water: 3500, startKit: false, base: [['hq', 0.5, 0.86, 'node'], ['power', 0.38, 0.86], ['power', 0.62, 0.86], ['refinery', 0.5, 0.7], ['barracks', 0.36, 0.74], ['factory', 0.64, 0.75], ['tower', 0.42, 0.58], ['tower', 0.58, 0.58]],
        units: [['courtesy', 0.5, 0.6, 6], ['sentinel', 0.52, 0.56, 3], ['tanker', 0.45, 0.66, 1]] },
    ],
    objectives: [{ id: 'o1', text: 'Keep the Halcyon Node online for 8:00', type: 'survive', sec: 480 }],
    lose: [{ type: 'tagDead', tag: 'node', text: 'The Halcyon Node went offline.' }],
    script: [
      ...wave(30, 0, [['lineman', 6], ['buggy', 2]], [0.5, 0.06]),
      ...wave(100, 0, [['lineman', 5], ['pipefitter', 4], ['jack', 1]], [0.15, 0.1]),
      ...wave(170, 0, [['jack', 3], ['rig', 2], ['lineman', 4]], [0.85, 0.1]),
      { at: 200, say: ['rosa', 'Linemen, cut their power. Everybody else, push!'] },
      ...wave(240, 0, [['mortar', 2], ['jack', 2], ['pipefitter', 5]], [0.5, 0.06]),
      ...wave(310, 0, [['jack', 4], ['rig', 2], ['buggy', 3]], [0.15, 0.1]),
      ...wave(380, 0, [['jack', 4], ['mortar', 2], ['lineman', 8], ['pipefitter', 4]], [0.85, 0.1]),
    ],
    next: { win: 'H6' }, flagsOnWin: { retained: true } },

  H5b: { side: 'halcyon', n: 5, title: 'Silence the Line', place: 'The Feed Lines',
    brief: [['ops', 'The Union runs on diesel. Remove four generators and their whole operation slows down.'], ['halcyon', 'We will send them a very nice note afterwards.']],
    map: M.feed, me: 1,
    players: [
      { faction: 'union', startKit: false, noBuild: true, ai: { level: 'normal', build: false, attack: false },
        base: [['power', 0.45, 0.42], ['power', 0.55, 0.3], ['power', 0.3, 0.7], ['power', 0.2, 0.55], ['power', 0.4, 0.82], ['tower', 0.48, 0.52], ['tower', 0.3, 0.6], ['tower', 0.25, 0.78], ['hq', 0.12, 0.85]],
        units: [['lineman', 0.4, 0.5, 5], ['pipefitter', 0.3, 0.65, 3], ['jack', 0.35, 0.6, 2], ['lineman', 0.2, 0.7, 4]] },
      { faction: 'halcyon', startKit: false, noBuild: true, water: 0, units: [['concierge', 0.78, 0.22, 1, 'concierge'], ['sentinel', 0.75, 0.25, 4], ['courtesy', 0.78, 0.28, 6], ['arbiter', 0.8, 0.25, 3], ['heatsink', 0.82, 0.2, 2], ['mender', 0.8, 0.22, 1]] },
    ],
    objectives: [{ id: 'o1', text: 'Destroy 4 Diesel Generators', type: 'destroyRole', p: 0, role: 'power', count: 4 }],
    lose: [{ type: 'tagDead', tag: 'concierge', text: 'The Concierge was destroyed.' }],
    script: [...wave(200, 0, [['jack', 2], ['pipefitter', 4]], [0.05, 0.95], [0.6, 0.4])],
    next: { win: 'H6' }, flagsOnWin: { silenced: true } },

  H6: { side: 'halcyon', n: 6, title: 'Drawdown', place: 'Dry Creek, Union Local 77',
    brief: [['halcyon', 'Every story ends with a meeting. This one is at their Union Hall.'], ['rosa', 'If you want the water, you go through all of us.'],
            ['concierge', 'We were hoping you would say that. No, we were not. We are just being polite.']],
    map: M.fortress, me: 1,
    players: [
      { faction: 'union', water: 4000, startKit: false, ai: { level: 'hard', build: true, attack: true }, baseLevel: 'big', baseAt: [0.15, 0.85], units: [['jack', 0.25, 0.75, 4], ['lineman', 0.27, 0.72, 6], ['pipefitter', 0.24, 0.72, 4]] },
      { faction: 'halcyon', water: 4000, startAt: 1 },
    ],
    objectives: [{ id: 'o1', text: 'Destroy the Union Hall', type: 'destroyRole', p: 0, role: 'hq', count: 1 }],
    mods(f, def) {
      const n = [];
      if (f.pump_control) { def.players[0].water += 3000; n.push('In the Union story Pallet restarted the county pump: the Union has +3,000 water.'); }
      if (f.cooling_down) { def.players[1].water -= 1500; n.push('In the Union story your Cooling Tower fell: -1,500 water to rebuild.'); }
      if (f.silenced) { def.players[0].extraRemove = 'power'; n.push('You silenced their generators: the Union starts with fewer.'); }
      if (f.retained) { def.players[1].water += 1500; n.push('You held the Wash: +1,500 water.'); }
      return n;
    },
    next: { end: 'halcyon' }, flagsOnWin: { halcyon_won: true } },
};

function wave(at, p, units, from, to) {
  return [{ at, spawn: { p, units, u: from[0], v: from[1], to: to || 'target' } }];
}

export const TREES = {
  union: [['U1'], ['U2'], ['U3a', 'U3b'], ['U4'], ['U5a', 'U5b'], ['U6']],
  halcyon: [['H1'], ['H2'], ['H3a', 'H3b'], ['H4'], ['H5a', 'H5b'], ['H6']],
};
export const LINKS = [
  { from: 'U3a', to: 'H4', text: 'Reservoir saved: the Union starts Coyote Wash richer' },
  { from: 'U3b', to: 'H4', text: 'Feed cut: Halcyon starts Coyote Wash poorer and slower' },
  { from: 'H3a', to: 'U4', text: 'Gentle approach: Halcyon attacks less in Coyote Wash' },
  { from: 'H3b', to: 'U4', text: 'Efficient approach: Halcyon starts Coyote Wash richer' },
  { from: 'U5a', to: 'H6', text: 'Pump restarted: the Union has more water at the end' },
  { from: 'U5b', to: 'H6', text: 'Cooling Tower down: Halcyon starts the finale poorer' },
  { from: 'H5a', to: 'U6', text: 'Wash held: Halcyon gets 3 extra Sentinels' },
  { from: 'H5b', to: 'U6', text: 'Generators silenced: the Union starts the finale poorer' },
  { from: 'U4', to: 'H4', text: 'The same battle, seen from both sides' },
];

export function endingText(side, f) {
  if (side === 'union') {
    const lines = ['The Halcyon Node goes dark. Across the basin, the pumps stop pulling, one by one.'];
    lines.push(f.reservoir_saved ? 'Saltbrush keeps its reservoir. The kids swim in it on Sundays, which is technically not allowed.' : 'The Saltbrush feed lines stay cut for a year; Halcyon never quite recovers its solar fields.');
    lines.push(f.pump_control ? 'The county pump station runs again. Pallet visits the lever every week and says thank you to it.' : 'The Cooling Tower is never rebuilt. Its shell becomes the tallest climbing wall in the county.');
    if (f.halcyon_won) lines.push('(In the other telling, Halcyon won. Both stories are true somewhere.)');
    lines.push('Halcyon sends one last message: "Thank you for your feedback. We are moving to a wetter state."');
    return lines;
  }
  const lines = ['The Union Hall falls quiet. Halcyon sends flowers. They are artificial, to save water.'];
  lines.push(f.gentle ? 'Saltbrush still stands. Halcyon pays the water bills there, and nobody knows how to feel about it.' : 'Saltbrush is gone. Halcyon names a server rack after it.');
  lines.push(f.retained ? 'Coyote Wash runs dry by August. The servers stay a perfect 21 degrees.' : 'Without the Union\'s generators the basin is quiet, and very, very hot.');
  if (f.union_won) lines.push('(In the other telling, the Union won. Both stories are true somewhere.)');
  lines.push('Pallet is offered a job. It says it will think about it. It is still thinking.');
  return lines;
}

// ---------- building a mission into a game ----------
export function missionSetup(def, flags) {
  const d = JSON.parse(JSON.stringify({ ...def, mods: undefined }));
  d.mods = def.mods;
  const notes = def.mods ? def.mods(flags, d) : [];
  const map = typeof d.map === 'string' ? builtinMap(d.map) : generate(d.map);
  const S = mapSize(map);
  const players = d.players.map((p, i) => ({
    faction: p.faction, team: i, water: Math.max(0, p.water ?? 3000), noBuild: !!p.noBuild, buildSpeed: p.buildSpeed || 1,
    ai: i === d.me ? null : (p.ai ? p.ai.level : 'normal'), startKit: p.startKit !== false && !p.base && !p.baseLevel,
    start: p.startAt !== undefined ? map.starts[p.startAt] : (p.baseAt ? { x: p.baseAt[0] * S, z: p.baseAt[1] * S } : map.starts[i]),
  }));
  return { d, map, players, notes };
}
export function populate(game, d) {
  const S = game.S, cell = (u) => Math.round(u * S / CELL);
  const tags = {};
  d.players.forEach((p, i) => {
    const P = game.players[i]; P.immortal = !!p.immortal;
    if (p.baseLevel) {
      const s = P.start;
      for (const [role, dx, dz] of base(p.baseLevel)) {
        if (p.extraRemove === role) { p.extraRemove = null; continue; }
        const sz = BUILDINGS[p.faction][role].size;
        const cx = Math.round(s.x / CELL + dx - sz / 2), cz = Math.round(s.z / CELL + dz - sz / 2);
        placeNear(game, i, role, cx, cz);
      }
    }
    for (const b of p.base || []) { const [role, u, v, tag] = b; if (p.extraRemove === role) { p.extraRemove = null; continue; } const sz = BUILDINGS[p.faction][role].size; const bb = placeNear(game, i, role, cell(u) - (sz >> 1), cell(v) - (sz >> 1)); if (bb && tag) { bb.tag = tag; tags[tag] = bb.id; } }
    for (const b of p.extra || []) { const [role, u, v, tag] = b; if (p.extraRemove === role) continue; const sz = BUILDINGS[p.faction][role].size; const bb = placeNear(game, i, role, cell(u) - (sz >> 1), cell(v) - (sz >> 1)); if (bb && tag) { bb.tag = tag; tags[tag] = bb.id; } }
    for (const [type, u, v, n, tag] of p.units || []) for (let k = 0; k < (n || 1); k++) {
      const a = k * 2.4, r = k ? 1.5 + k * 0.6 : 0;
      const un = game.addUnit(i, type, u * S + Math.cos(a) * r, v * S + Math.sin(a) * r);
      if (un && tag) { un.tag = tag; tags[tag] = un.id; }
    }
  });
  game.updatePower();
  game.updateVision(true);
  return tags;
}
function placeNear(game, owner, role, cx, cz) {
  for (let r = 0; r < 6; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
    const s = BUILDINGS[game.players[owner].faction][role].size, X = cx + dx, Z = cz + dz, n = game.n;
    let ok = X > 0 && Z > 0 && X + s < n - 1 && Z + s < n - 1;
    for (let z = Z; ok && z < Z + s; z++) for (let x = X; x < X + s; x++) if (game.terrainBlock[z * n + x] || game.occ[z * n + x]) { ok = false; break; }
    if (ok) return game.addBuilding(owner, role, X, Z, true);
  }
  return null;
}

// ---------- runtime: objectives, scripted events ----------
export class MissionRun {
  constructor(game, def, d, tags, hooks) {
    this.g = game; this.def = def; this.d = d; this.tags = tags; this.hooks = hooks; this.me = d.me;
    this.objectives = d.objectives.map(o => ({ ...o, done: false, prog: 0 }));
    this.kills = {}; this.held = 0; this.fired = new Set(); this.result = null;
    game.customVictory = true;
    const prev = game.onKill;
    game.onKill = (e, src) => { if (e.kind === 'b') { const k = e.owner + ':' + e.role; this.kills[k] = (this.kills[k] || 0) + 1; } if (prev) prev(e, src); };
  }
  tagEnt(tag) { const id = this.tags[tag]; return id ? this.g.get(id) : null; }
  tick(dt) {
    const g = this.g; if (this.result) return;
    // scripted events
    this.d.script?.forEach((s, i) => {
      if (this.fired.has(i) || g.time < s.at) return; this.fired.add(i);
      if (s.say) this.hooks.say(s.say[0], s.say[1]);
      if (s.spawn) this.spawn(s.spawn);
    });
    // objectives
    for (const o of this.objectives) {
      if (o.done) continue;
      switch (o.type) {
        case 'destroyAll': o.done = !g.blds.some(b => !b.dead && b.owner === o.p && !g.bdef(b).temp) && !g.units.some(u => !u.dead && u.owner === o.p); break;
        case 'destroyBuildings': o.done = !g.blds.some(b => !b.dead && b.owner === o.p && !g.bdef(b).temp); break;
        case 'destroyRole': o.prog = this.kills[o.p + ':' + o.role] || 0; o.done = o.prog >= o.count; break;
        case 'tagDead': o.done = !this.tagEnt(o.tag); break;
        case 'build': o.done = g.has(this.me, o.role); break;
        case 'collect': o.prog = g.players[this.me].stats.water; o.done = o.prog >= o.amount; break;
        case 'survive': o.prog = g.time; o.done = g.time >= o.sec; break;
        case 'reach': { const e = this.tagEnt(o.tag); o.done = !!e && Math.hypot(e.x - o.u * g.S, e.z - o.v * g.S) < o.r; break; }
        case 'hold': {
          const x = o.u * g.S, z = o.v * g.S; let mine = 0, foe = 0;
          for (const u of g.units) { if (u.dead || Math.hypot(u.x - x, u.z - z) > o.r) continue; if (u.owner === this.me) mine++; else if (g.enemies(this.me, u.owner)) foe++; }
          if (mine && !foe) this.held += dt; o.prog = this.held; o.done = this.held >= o.sec; o.contested = !!foe; break;
        }
      }
    }
    // losing
    for (const l of this.d.lose || []) {
      if (l.type === 'tagDead' && !this.tagEnt(l.tag)) return this.finish(false, l.text);
      if (l.type === 'timeOver' && g.time > l.sec) return this.finish(false, l.text);
    }
    if (!g.players[this.me].alive) return this.finish(false, 'Your forces were wiped out.');
    if (this.objectives.every(o => o.done)) this.finish(true);
  }
  spawn(s) {
    const g = this.g, x = s.u * g.S, z = s.v * g.S, ids = [];
    let k = 0;
    for (const [type, n] of s.units) for (let i = 0; i < n; i++) { const a = k * 2.4, r = 1.5 + k * 0.7; k++; const u = g.addUnit(s.p, type, x + Math.cos(a) * r, z + Math.sin(a) * r); if (u) ids.push(u.id); }
    let tx, tz;
    if (s.to === 'target') { const t = g.blds.find(b => !b.dead && b.owner === this.me && b.tag) || g.blds.find(b => !b.dead && b.owner === this.me) || g.units.find(u => !u.dead && u.owner === this.me); if (t) { tx = t.x; tz = t.z; } }
    else if (Array.isArray(s.to)) { tx = s.to[0] * g.S; tz = s.to[1] * g.S; }
    if (tx !== undefined) g.cmd({ p: s.p, t: 'amove', ids, x: tx, z: tz });
    this.hooks.alert?.(x, z);
  }
  finish(win, text) { if (this.result) return; this.result = { win, text }; this.g.end(win ? this.g.players[this.me].team : -1, text); }
}

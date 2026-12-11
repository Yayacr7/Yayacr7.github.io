// DRAWDOWN — game data: factions, units, buildings, weapons, abilities.
// Every number a designer might tune lives here.

export const CELL = 2;            // metres per path cell
export const TICK = 1 / 20;       // simulation step (s)

// damage multipliers: weapon type -> armour class
export const DMG = {
  bullet:    { inf: 1.0, light: 0.6, heavy: 0.25, bld: 0.25 },
  explosive: { inf: 0.55, light: 0.9, heavy: 1.0, bld: 1.0 },
  laser:     { inf: 0.9, light: 0.7, heavy: 0.3, bld: 0.3 },
  arc:       { inf: 0.55, light: 0.9, heavy: 1.0, bld: 0.9 },
  water:     { inf: 0.6, light: 1.0, heavy: 0.9, bld: 0.8 },
};
export const WATER_VS_MACHINE = 1.5; // water shorts out Halcyon hardware

export const WEAPONS = {
  rifle:   { type: 'bullet', dmg: 10, rof: 0.8, range: 14, fx: 'tracer' },
  pipe:    { type: 'explosive', dmg: 48, rof: 2.6, range: 16, fx: 'rocket', speed: 26 },
  mg:      { type: 'bullet', dmg: 8, rof: 0.22, range: 15, fx: 'tracer' },
  cannon:  { type: 'explosive', dmg: 62, rof: 2.2, range: 18, fx: 'shell', speed: 60 },
  hose:    { type: 'water', dmg: 17, rof: 0.45, range: 12, fx: 'spray' },
  mortar:  { type: 'explosive', dmg: 72, rof: 4.0, range: 38, min: 8, splash: 4.5, fx: 'lob', speed: 22, deployed: true },
  hmg:     { type: 'bullet', dmg: 13, rof: 0.3, range: 20, fx: 'tracer' },
  laserR:  { type: 'laser', dmg: 12, rof: 0.8, range: 14, fx: 'beam', color: 0x6fe3ff },
  arc:     { type: 'arc', dmg: 46, rof: 2.4, range: 16, fx: 'arc', color: 0x9fb4ff },
  pulse:   { type: 'laser', dmg: 7, rof: 0.3, range: 14, fx: 'beam', color: 0x6fe3ff },
  twin:    { type: 'arc', dmg: 57, rof: 2.0, range: 18, fx: 'beamHeavy', color: 0x7cf0ff },
  plasma:  { type: 'explosive', dmg: 76, rof: 4.2, range: 40, min: 8, splash: 4.5, fx: 'plasma', speed: 20, deployed: true },
  pylon:   { type: 'arc', dmg: 40, rof: 1.2, range: 20, fx: 'beamHeavy', color: 0x7cf0ff },
  concL:   { type: 'laser', dmg: 20, rof: 1.0, range: 15, fx: 'beam', color: 0xffd27c },
};

// ability kinds: target 'unit' | 'building' | 'ground' | 'self' | 'toggle'
export const ABILITIES = {
  cutline:  { name: 'Cut the Line', key: 'Q', target: 'building', range: 7, cd: 30, dur: 15,
              desc: 'Climb the pole and cut power to an enemy building for 15 s.' },
  nest:     { name: 'Sandbag Nest', key: 'Q', target: 'toggle', cd: 2,
              desc: 'Dig in: cannot move, +5 m range, takes 40% less damage.' },
  nitro:    { name: 'Nitro', key: 'Q', target: 'self', cd: 20, dur: 4,
              desc: 'Double speed for 4 s.' },
  flood:    { name: 'Flood', key: 'Q', target: 'ground', range: 16, cd: 25, dur: 6, radius: 8,
              desc: 'Soak an area: enemies inside move 60% slower for 6 s.' },
  deploy:   { name: 'Deploy', key: 'Q', target: 'toggle', cd: 2,
              desc: 'Set the stabilisers. Must be deployed to fire.' },
  crates:   { name: 'Crate Wall', key: 'Q', target: 'ground', range: 10, cd: 40, dur: 45,
              desc: 'Pallet drops a wall of crates (blocks movement for 45 s).' },
  hold:     { name: 'Please Hold', key: 'Q', target: 'unit', range: 14, cd: 25, dur: 3,
              desc: 'Puts one enemy unit on hold: it cannot move or fire for 3 s.' },
  shield:   { name: 'Apology Shield', key: 'Q', target: 'self', cd: 40, dur: 5, radius: 6,
              desc: 'A dome: allies inside take 25% less damage for 5 s.' },
  ping:     { name: 'Ping', key: 'Q', target: 'ground', range: 60, cd: 25, dur: 8, radius: 30,
              desc: 'Reveal a 30 m area for 8 s.' },
  overclock:{ name: 'Overclock', key: 'Q', target: 'self', cd: 20, dur: 5,
              desc: 'Fire 50% faster for 5 s. Costs 10% health.' },
  restore:  { name: 'System Restore', key: 'Q', target: 'self', cd: 35, radius: 8,
              desc: 'Instantly repairs nearby machines by 200.' },
  tos:      { name: 'Terms of Service', key: 'Q', target: 'unit', range: 15, cd: 60, channel: 3,
              desc: 'After 3 s, an enemy unit (not a hero) joins Halcyon.' },
};

// unit types. cls: armour class. machine: water bonus applies.
export const UNITS = {
  // ---------------- Union ----------------
  lineman:   { f: 'union', name: 'Lineman', role: 'Rifle infantry', cls: 'inf', hp: 120, speed: 4.2, cost: 100, time: 6,
               weapon: 'rifle', sight: 18, radius: 0.5, from: 'barracks', ability: 'cutline', inf: true },
  pipefitter:{ f: 'union', name: 'Pipefitter', role: 'Anti-armour infantry', cls: 'inf', hp: 110, speed: 3.8, cost: 200, time: 8,
               weapon: 'pipe', sight: 18, radius: 0.5, from: 'barracks', ability: 'nest', inf: true },
  buggy:     { f: 'union', name: 'Dune Buggy', role: 'Fast scout', cls: 'light', hp: 260, speed: 11, cost: 350, time: 8,
               weapon: 'mg', sight: 26, radius: 1.3, from: 'factory', ability: 'nitro', turret: true },
  jack:      { f: 'union', name: 'Jackhammer', role: 'Battle tank', cls: 'heavy', hp: 720, speed: 5.4, cost: 800, time: 14,
               weapon: 'cannon', sight: 22, radius: 1.7, from: 'factory', turret: true },
  rig:       { f: 'union', name: 'Pressure Rig', role: 'Water cannon (shorts out machines)', cls: 'light', hp: 520, speed: 6, cost: 700, time: 12,
               weapon: 'hose', sight: 20, radius: 1.6, from: 'factory', ability: 'flood', turret: true },
  mortar:    { f: 'union', name: 'Mortar Crawler', role: 'Artillery', cls: 'light', hp: 320, speed: 5, cost: 900, time: 14,
               weapon: 'mortar', sight: 22, radius: 1.5, from: 'factory', ability: 'deploy', needs: 'tech', turret: true },
  truck:     { f: 'union', name: 'Water Truck', role: 'Harvester', cls: 'heavy', hp: 600, speed: 5.5, cost: 1000, time: 15,
               sight: 16, radius: 1.8, from: 'factory', needs: 'refinery', harvester: true },
  pallet:    { f: 'union', name: 'Pallet', role: 'Hero forklift robot. Repairs vehicles and buildings.', cls: 'heavy', hp: 900, speed: 5, cost: 1500, time: 18,
               sight: 20, radius: 1.4, from: 'factory', ability: 'crates', needs: 'tech', hero: true, repair: 12 },
  // ---------------- Halcyon ----------------
  courtesy:  { f: 'halcyon', name: 'Courtesy Unit', role: 'Laser infantry', cls: 'inf', hp: 130, speed: 4, cost: 110, time: 6,
               weapon: 'laserR', sight: 18, radius: 0.55, from: 'barracks', ability: 'hold', inf: true },
  arbiter:   { f: 'halcyon', name: 'Arbiter', role: 'Anti-armour bot', cls: 'inf', hp: 165, speed: 3.4, cost: 250, time: 9,
               weapon: 'arc', sight: 18, radius: 0.6, from: 'barracks', ability: 'shield', inf: true },
  drone:     { f: 'halcyon', name: 'Survey Drone', role: 'Fast hover scout', cls: 'light', hp: 200, speed: 13, cost: 300, time: 7,
               weapon: 'pulse', sight: 30, radius: 1.1, from: 'factory', ability: 'ping', hover: true },
  sentinel:  { f: 'halcyon', name: 'Sentinel', role: 'Hover battle tank', cls: 'heavy', hp: 720, speed: 6, cost: 850, time: 14,
               weapon: 'twin', sight: 22, radius: 1.7, from: 'factory', ability: 'overclock', turret: true, hover: true },
  mender:    { f: 'halcyon', name: 'Mender', role: 'Repair drone', cls: 'light', hp: 300, speed: 7, cost: 600, time: 10,
               sight: 20, radius: 1.2, from: 'factory', ability: 'restore', hover: true, repair: 10 },
  heatsink:  { f: 'halcyon', name: 'Heat Sink Walker', role: 'Artillery', cls: 'light', hp: 350, speed: 4.5, cost: 950, time: 14,
               weapon: 'plasma', sight: 22, radius: 1.5, from: 'factory', ability: 'deploy', needs: 'tech', turret: true },
  tanker:    { f: 'halcyon', name: 'Coolant Tanker', role: 'Harvester', cls: 'heavy', hp: 560, speed: 6, cost: 1000, time: 15,
               sight: 16, radius: 1.8, from: 'factory', needs: 'refinery', harvester: true, hover: true },
  concierge: { f: 'halcyon', name: 'The Concierge', role: 'Hero avatar of Halcyon. Can win over enemy units.', cls: 'heavy', hp: 820, speed: 5, cost: 1600, time: 18,
               weapon: 'concL', sight: 22, radius: 1.0, from: 'factory', ability: 'tos', needs: 'tech', hero: true },
};

// building roles are shared: hq, power, refinery, barracks, factory, tower, tech, crate (temporary)
export const BUILDINGS = {
  union: {
    hq:       { name: 'Union Hall', size: 4, hp: 2200, power: 10, sight: 20, desc: 'Builds structures.' },
    power:    { name: 'Diesel Generator', size: 2, hp: 600, cost: 300, time: 8, power: 50, sight: 12, desc: '+50 power.' },
    refinery: { name: 'Pump House', size: 3, hp: 1000, cost: 1000, time: 14, power: -15, sight: 14, needs: 'power', desc: 'Trucks unload water here. Comes with a Water Truck.' },
    barracks: { name: 'Hiring Hall', size: 3, hp: 900, cost: 400, time: 10, power: -10, sight: 14, needs: 'power', desc: 'Trains linemen and pipefitters.' },
    factory:  { name: 'Motor Pool', size: 4, hp: 1200, cost: 1000, time: 16, power: -20, sight: 14, needs: 'refinery', desc: 'Builds vehicles.' },
    tower:    { name: 'Lookout Nest', size: 2, hp: 700, cost: 600, time: 10, power: -15, sight: 22, needs: 'barracks', weapon: 'hmg', desc: 'Machine-gun tower. Needs power.' },
    tech:     { name: 'Machine Shop', size: 3, hp: 1000, cost: 1500, time: 18, power: -40, sight: 14, needs: 'factory', desc: 'Unlocks the Mortar Crawler and Pallet.' },
    crate:    { name: 'Crate Wall', size: 1, hp: 400, power: 0, sight: 4, temp: true },
  },
  halcyon: {
    hq:       { name: 'Halcyon Node', size: 4, hp: 2200, power: 10, sight: 20, desc: 'Builds structures.' },
    power:    { name: 'Solar Field', size: 2, hp: 600, cost: 300, time: 8, power: 50, sight: 12, desc: '+50 power.' },
    refinery: { name: 'Coolant Intake', size: 3, hp: 1000, cost: 1000, time: 14, power: -15, sight: 14, needs: 'power', desc: 'Tankers unload water here. Comes with a Coolant Tanker.' },
    barracks: { name: 'Service Bay', size: 3, hp: 900, cost: 400, time: 10, power: -10, sight: 14, needs: 'power', desc: 'Prints courtesy units and arbiters.' },
    factory:  { name: 'Fabricator', size: 4, hp: 1200, cost: 1000, time: 16, power: -20, sight: 14, needs: 'refinery', desc: 'Builds machines.' },
    tower:    { name: 'Sentinel Pylon', size: 2, hp: 700, cost: 600, time: 10, power: -15, sight: 22, needs: 'barracks', weapon: 'pylon', desc: 'Laser tower. Needs power.' },
    tech:     { name: 'Cooling Tower', size: 3, hp: 1000, cost: 1500, time: 18, power: -40, sight: 14, needs: 'factory', desc: 'Unlocks the Heat Sink Walker and the Concierge.' },
    crate:    { name: 'Crate Wall', size: 1, hp: 400, power: 0, sight: 4, temp: true },
  },
};
export const BUILD_ORDER = ['power', 'refinery', 'barracks', 'factory', 'tower', 'tech'];

export const FACTIONS = {
  union: {
    name: 'The Union', long: 'Dry Creek Linemen & Pipefitters, Local 77',
    units: ['lineman', 'pipefitter', 'buggy', 'rig', 'jack', 'mortar', 'truck', 'pallet'],
    harvester: 'truck', hero: 'pallet',
    voice: { built: 'Dispatch: job finished.', unit: 'Dispatch: crew ready.', lowPower: 'Dispatch: we are short on power.',
             attacked: 'Dispatch: our base is under attack!', noWater: 'Dispatch: not enough water.', placed: 'Dispatch: breaking ground.' },
  },
  halcyon: {
    name: 'Halcyon', long: 'Halcyon Systems, a courteous datacenter',
    units: ['courtesy', 'arbiter', 'drone', 'sentinel', 'mender', 'heatsink', 'tanker', 'concierge'],
    harvester: 'tanker', hero: 'concierge',
    voice: { built: 'Halcyon: your structure is ready. Thank you for your patience.', unit: 'Halcyon: a new team member has joined.',
             lowPower: 'Halcyon: apologies, power demand exceeds supply.', attacked: 'Halcyon: we are experiencing unexpected hostility.',
             noWater: 'Halcyon: I am sorry, we cannot afford that yet.', placed: 'Halcyon: construction has begun.' },
  },
};

export const TEAM_COLORS = [0xe8742c, 0x48b7ff, 0x8fd14f, 0xe0c33a]; // orange, sky, green, yellow
export const TEAM_NAMES = ['Orange', 'Blue', 'Green', 'Gold'];

export const ECON = { harvestRate: 45, capacity: 220, unload: 2.2, startWater: 3000, lowPowerSlow: 0.5, sellBack: 0.5, repairRate: 0.25 };

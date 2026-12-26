// The ways to fight. The three bare-handed ones were acted out on video and measured (blender/capture.py).
export const STYLES = {
  sword: { n: 'Sword', line: 'Strong and steady', c: 0xffd98a, css: '#ffd98a' },
  storm: { n: 'Storm Fists', line: 'Fast. Every hit makes the next one faster', c: 0x4ab8ff, css: '#7fd0ff', kit: { L: .3, mv: ['storm1', 'storm2', 'storm3', 'storm4'], hv: 'storm5', k: -.15, c: 0x4ab8ff }, sp: 1.1, rt: 1.22, idle: 'storm0', beats: 'wind' },
  stone: { n: 'Stone Guard', line: 'Slow. Small hits do not stop you, and blocks break', c: 0xff9a30, css: '#ffb45e', kit: { L: .3, mv: ['stone1', 'stone2', 'stone3'], hv: 'stone4', k: 0, c: 0xff9a30 }, sp: .92, rt: 1.08, idle: 'stone0', beats: 'storm' },
  wind: { n: 'Open Hand', line: 'Push them from far away', c: 0x5cffc0, css: '#8cf5cf', kit: { L: .3, mv: ['wind1', 'wind2', 'wind3'], hv: 'wind4', k: 1.7, c: 0x5cffc0 }, sp: 1, rt: 1.1, idle: 'wind0', beats: 'stone' },
};
export const ORDER4 = ['sword', 'storm', 'stone', 'wind'];
export const counter = s => ORDER4.find(k => STYLES[k].beats === s) || 'storm'; // the style that beats this one
export const RIVALS = [ // who waits in the Ring, from easy to hard. all: changes style during the fight
  { id: 'nilo', n: 'Nilo', sty: 'storm', hp: 90, skill: .28, line: 'Never stops talking', say: 'I hope you brought a snack' }, { id: 'zaria', n: 'Zaria', sty: 'wind', hp: 100, skill: .36, line: 'Calm as deep water', say: 'Breathe. Then fall' }, { id: 'bastian', n: 'Bastian', sty: 'stone', hp: 115, skill: .38, line: 'Holds gates open for fun', say: 'I will go easy. Maybe' },
  { id: 'titus', n: 'Titus', sty: 'stone', hp: 125, skill: .46, line: 'Forty years on the sand', say: 'Show me what you learned' }, { id: 'ishan', n: 'Ishan', sty: 'wind', hp: 125, skill: .52, line: 'Brings his own weather', say: 'The wind picked a side' }, { id: 'nyra', n: 'Nyra', sty: 'storm', hp: 130, skill: .56, line: 'Too hot to hold', say: 'Try to keep up' },
  { id: 'brann', n: 'Brann', sty: 'stone', hp: 150, skill: .6, line: 'Winter with arms', say: 'You are standing on my floor' }, { id: 'azan', n: 'Azan', sty: 'storm', all: 1, hp: 150, skill: .68, line: 'Every style, no warning', say: 'Pick a style. I have all of them' }, { id: 'ferrox', n: 'The Golden Mask', sty: 'stone', all: 1, hp: 170, skill: .76, line: 'Nobody has seen him lose', say: '...' } ];

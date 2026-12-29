// Every spoken line as JSON, for run.py. node tools/a2f/lines.mjs > LINES.json
import { allLines, keyOf } from '../lines.mjs';
console.log(JSON.stringify(allLines().map((l) => ({ pack: l.pack, who: l.who, text: l.text, mood: l.mood, key: keyOf(l.who, l.text) }))));

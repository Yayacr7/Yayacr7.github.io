/** the same short id for a spoken line everywhere: script, sound file, face animation, scene */
export const lineId = (who, text) => { let h = 5381; for (const c of who + '|' + text) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return who + '_' + h.toString(36); };

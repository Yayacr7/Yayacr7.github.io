// Reads the packed model files made by tools/pack.mjs. Runs in the browser and in node (for the tests and the walk map).
import { MeshoptDecoder as D } from 'meshoptimizer/decoder';

export async function unzip(bytes) {
  const s = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}

export class ModelFile {
  static async open(bytes) {
    // A server that already unpacked the file for us sends no gzip mark.
    const b = bytes[0] === 0x1f && bytes[1] === 0x8b ? await unzip(bytes) : bytes;
    await D.ready;
    const f = new ModelFile(), n = new DataView(b.buffer, b.byteOffset).getUint32(0, true);
    f.info = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n)));
    f.bytes = b.subarray(4 + n);
    f.meshes = f.info.meshes;
    return f;
  }
  /** One stream of vertex data as the given typed array. */
  read([at, len, size], n, Type) {
    const out = new Uint8Array(n * size);
    D.decodeVertexBuffer(out, n, size, this.bytes.subarray(at, at + len));
    return new Type(out.buffer);
  }
  index(m) {
    const out = new Uint8Array(m.tris * 12);
    D.decodeIndexBuffer(out, m.tris * 3, 4, this.bytes.subarray(m.index[0], m.index[0] + m.index[1]));
    return new Uint32Array(out.buffer);
  }
}

/** Every solid thing in the city as one mesh: [positions, triangles]. */
export function solidWorld(file, layout) {
  let nv = 0, nt = 0;
  const parts = layout.filter(([m]) => file.meshes[m]);
  for (const [m] of parts) { nv += file.meshes[m].n; nt += file.meshes[m].tris; }
  const boxes = layout.filter(([m]) => m.startsWith('SM_Tower'));
  const pos = new Float32Array((nv + boxes.length * 8 + 4) * 3), idx = new Uint32Array((nt + boxes.length * 12 + 2) * 3), cache = {};
  let v = 0, t = 0;
  for (const [m, x, y, z, yaw] of parts) {
    const info = file.meshes[m], c = cache[m] ??= [file.read(info.pos, info.n, Float32Array), file.index(info)];
    const a = yaw * Math.PI / 180, co = Math.cos(a), si = Math.sin(a);
    for (let i = 0; i < info.n; i++) {
      const px = c[0][i * 3], py = c[0][i * 3 + 1], pz = c[0][i * 3 + 2];
      pos[(v + i) * 3] = x + px * co + pz * si; pos[(v + i) * 3 + 1] = z + py; pos[(v + i) * 3 + 2] = -y - px * si + pz * co;
    }
    for (let i = 0; i < c[1].length; i++) idx[t + i] = c[1][i] + v;
    v += info.n; t += c[1].length;
  }
  for (const [, x, y] of boxes) {
    for (let k = 0; k < 8; k++) pos.set([x + (k & 1 ? 18 : -18), k & 2 ? 160 : 0, -y + (k & 4 ? 19 : -19)], (v + k) * 3);
    idx.set([0, 2, 1, 1, 2, 3, 4, 5, 6, 5, 7, 6, 0, 1, 4, 1, 5, 4, 2, 6, 3, 3, 6, 7, 0, 4, 2, 2, 4, 6, 1, 3, 5, 3, 7, 5].map((k) => k + v), t);
    v += 8; t += 36;
  }
  // The sill of the lobby's stair door: the two floors stop a hand's width apart there.
  pos.set([-2.6, .02, -30.3, -1, .02, -30.3, -2.6, .02, -29.9, -1, .02, -29.9], v * 3); idx.set([0, 2, 1, 1, 2, 3].map((k) => k + v), t);
  return [pos, idx];
}

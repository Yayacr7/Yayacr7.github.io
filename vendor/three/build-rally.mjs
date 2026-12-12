/* Builds three-rally.min.js for Skyforge Rally: all of three.js r187 plus the post-processing
   (bloom, output) and RoomEnvironment add-ons, as one classic script that sets window.THREE.
   Rebuild:  npm install three@0.187.0 esbuild@0.25
             node vendor/three/build-rally.mjs        (from the repo root) */
import { build } from 'esbuild';
import { writeFileSync } from 'fs';
const entry = `export * from 'three';
export { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
export { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
export { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
export { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
export { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
export { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
`;
writeFileSync('vendor/three/.entry-rally.mjs', entry);
await build({ entryPoints: ['vendor/three/.entry-rally.mjs'], bundle: true, minify: true, format: 'iife', globalName: 'THREE',
  outfile: 'vendor/three/three-rally.min.js', target: ['es2018'], legalComments: 'none',
  banner: { js: '/* three.js r187 (MIT, see LICENSE in this folder) + post-processing add-ons, for Skyforge Rally by build-rally.mjs */' } });

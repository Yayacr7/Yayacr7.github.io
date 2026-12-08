/* Builds three-skyforge.min.js: only the parts of three.js the 3D view uses,
   minified into one classic script that sets window.THREE.
   Rebuild:  npm install three@0.187.0 esbuild@0.25
             node vendor/three/build.mjs            (from the repo root)   */
import { build } from 'esbuild';
import { writeFileSync } from 'fs';
const names = ['WebGLRenderer','Scene','PerspectiveCamera','Group','Mesh','Points','Sprite',
  'SpriteMaterial','PointsMaterial','BufferGeometry','BufferAttribute','Float32BufferAttribute',
  'CylinderGeometry','SphereGeometry','BoxGeometry','ConeGeometry','TorusGeometry','RingGeometry',
  'CircleGeometry','PlaneGeometry','MeshToonMaterial','MeshBasicMaterial','MeshLambertMaterial',
  'ShaderMaterial','CanvasTexture','DataTexture','Color','Vector3','Matrix4','Quaternion','Fog',
  'HemisphereLight','DirectionalLight','AmbientLight','BackSide','FrontSide','DoubleSide',
  'AdditiveBlending','NormalBlending','NearestFilter','LinearFilter','SRGBColorSpace',
  'RGBAFormat','RedFormat','LineSegments','LineBasicMaterial','REVISION'];
const entry = 'export { ' + names.join(', ') + " } from 'three';\n";
writeFileSync('vendor/three/.entry.mjs', entry);
await build({
  entryPoints: ['vendor/three/.entry.mjs'], bundle: true, minify: true, format: 'iife',
  globalName: 'THREE', outfile: 'vendor/three/three-skyforge.min.js', target: ['es2018'],
  legalComments: 'none',
  banner: { js: '/* three.js r187 (MIT, see LICENSE in this folder), cut down for Skyforge Champions by build.mjs */' }
});

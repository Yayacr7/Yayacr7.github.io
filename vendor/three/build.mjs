/* Builds three-skyforge.min.js: only the parts of three.js the 3D view uses,
   minified into one classic script that sets window.THREE, with the
   champion body (body.mjs, optimized by meshoptimizer) baked in as
   THREE.SkyforgeBody, and the champion face (modelled in Blender by face.py,
   baked by face.mjs into face-baked.json) as THREE.SkyforgeFace.
   Rebuild:  npm install three@0.187.0 esbuild@0.25 meshoptimizer@1.3.0
             node vendor/three/build.mjs            (from the repo root)   */
import { build } from 'esbuild';
import { writeFileSync, readFileSync } from 'fs';
import { bakeBody } from './body.mjs';
const names = ['WebGLRenderer','Scene','PerspectiveCamera','Group','Mesh','Points','Sprite',
  'SpriteMaterial','PointsMaterial','BufferGeometry','BufferAttribute','Float32BufferAttribute',
  'CylinderGeometry','SphereGeometry','BoxGeometry','ConeGeometry','TorusGeometry','RingGeometry',
  'CircleGeometry','PlaneGeometry','MeshToonMaterial','MeshBasicMaterial','MeshLambertMaterial',
  'ShaderMaterial','CanvasTexture','DataTexture','Color','Vector3','Matrix4','Quaternion','Fog',
  'HemisphereLight','DirectionalLight','AmbientLight','BackSide','FrontSide','DoubleSide',
  'AdditiveBlending','NormalBlending','NearestFilter','LinearFilter','SRGBColorSpace',
  'RGBAFormat','RedFormat','LineSegments','LineBasicMaterial','REVISION',
  'SkinnedMesh','Skeleton','InstancedMesh','DynamicDrawUsage','Vector2','PCFShadowMap',
  'WebGLRenderTarget','HalfFloatType',
  'MeshStandardMaterial','MeshPhysicalMaterial','PMREMGenerator','ACESFilmicToneMapping','NoToneMapping'];
/* the Ultra 3D glow: post-processing passes from three.js's own addons */
const addons = { EffectComposer: 'postprocessing/EffectComposer.js', RenderPass: 'postprocessing/RenderPass.js',
  UnrealBloomPass: 'postprocessing/UnrealBloomPass.js', OutputPass: 'postprocessing/OutputPass.js',
  ShaderPass: 'postprocessing/ShaderPass.js', RoomEnvironment: 'environments/RoomEnvironment.js' };
const entry = 'export { ' + names.join(', ') + " } from 'three';\n" +
  Object.entries(addons).map(([n, f]) => `export { ${n} } from 'three/examples/jsm/${f}';\n`).join('');
writeFileSync('vendor/three/.entry.mjs', entry);
const body = await bakeBody();
console.log('champion body:', JSON.stringify(body.stats));
const face = JSON.parse(readFileSync('vendor/three/face-baked.json', 'utf8'));
console.log('champion face:', JSON.stringify(face.stats));
await build({
  entryPoints: ['vendor/three/.entry.mjs'], bundle: true, minify: true, format: 'iife',
  globalName: 'THREE', outfile: 'vendor/three/three-skyforge.min.js', target: ['es2018'],
  legalComments: 'none',
  banner: { js: '/* three.js r187 (MIT, see LICENSE in this folder), cut down for Skyforge Champions by build.mjs.\n   THREE.SkyforgeBody: the champion body from body.mjs, optimized with meshoptimizer 1.3.0 (MIT, see LICENSE-meshoptimizer).\n   THREE.SkyforgeFace: the champion face, modelled in Blender 5.3 by face.py and baked by face.mjs. */' },
  footer: { js: 'THREE.SkyforgeBody=' + JSON.stringify(body) + ';THREE.SkyforgeFace=' + JSON.stringify(face) + ';' }
});

var de=Object.create;var V=Object.defineProperty;var fe=Object.getOwnPropertyDescriptor;var pe=Object.getOwnPropertyNames;var he=Object.getPrototypeOf,me=Object.prototype.hasOwnProperty;var Y=(i,e)=>()=>{try{return e||i((e={exports:{}}).exports,e),e.exports}catch(t){throw e=0,t}};var ge=(i,e,t,a)=>{if(e&&typeof e=="object"||typeof e=="function")for(let r of pe(e))!me.call(i,r)&&r!==t&&V(i,r,{get:()=>e[r],enumerable:!(a=fe(e,r))||a.enumerable});return i};var X=(i,e,t)=>(t=i!=null?de(he(i)):{},ge(e||!i||!i.__esModule?V(t,"default",{value:i,enumerable:!0}):t,i));var K=Y((Lt,Z)=>{Z.exports=globalThis.rekindleThree.webgpu});var J=Y((Ct,Q)=>{Q.exports=globalThis.rekindleThree.tsl});var y=X(K(),1),m=X(J(),1);var ve=`
const PU_A: f32 = 1.41283765e+03;
const PU_B: f32 = 1.64593172e+00;
const PU_C: f32 = 4.31384981e-01;
const PU_D: f32 = -2.94139609e-03;
const PU_E: f32 = 1.92653254e-01;
const PU_F: f32 = 6.26026094e-03;
const PU_G: f32 = 9.98620152e-01;
const PU_Y0: f32 = 1.57945760e-06;
const PU_Y1: f32 = 3.22087631e-02;
const PU_X0: f32 = 2.23151711e-03;
const PU_X1: f32 = 3.70974749e-01;
const PU_XMAX: f32 = 3.13512325;  // pu_forward1(65504) = PU_E*log(65504+PU_F)+PU_G
const PU_NORM: f32 = 0.318966;    // 1 / PU_XMAX

fn pu_forward1(y: f32) -> f32 {
  if (y <= PU_Y0) { return PU_A * y; }
  if (y <= PU_Y1) { return PU_B * pow(y, PU_C) + PU_D; }
  return PU_E * log(y + PU_F) + PU_G;
}
fn pu_inverse1(x: f32) -> f32 {
  if (x <= PU_X0) { return x / PU_A; }
  if (x <= PU_X1) { return pow((x - PU_D) / PU_B, 1.0 / PU_C); }
  return exp((x - PU_G) / PU_E) - PU_F;
}
fn pu_forward(y: vec3<f32>) -> vec3<f32> {
  return vec3<f32>(pu_forward1(y.x), pu_forward1(y.y), pu_forward1(y.z)) * PU_NORM;
}
fn pu_inverse(x: vec3<f32>) -> vec3<f32> {
  let xs = x * PU_XMAX;
  return vec3<f32>(pu_inverse1(xs.x), pu_inverse1(xs.y), pu_inverse1(xs.z));
}
`;var xe=`
${ve}
struct P { imgW:u32, imgH:u32, srgb:u32, hdr:u32, flipY:u32, tonemap:u32, _p1:u32, _p2:u32 };

fn linearToSrgb(c: vec3<f32>) -> vec3<f32> {
  let hi = pow(c, vec3<f32>(1.0 / 2.4)) * 1.055 - 0.055;
  let lo = c * 12.92;
  return select(lo, hi, c > vec3<f32>(0.0031308));
}

fn acesTonemap(c: vec3<f32>) -> vec3<f32> {
  return clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), vec3<f32>(0.0), vec3<f32>(1.0));
}

fn resolveRgb(rgbIn: vec3<f32>, p: P) -> vec3<f32> {
  var rgb = rgbIn;
  if (p.tonemap == 1u) { rgb = linearToSrgb(acesTonemap(rgb)); }
  else {
    if (p.srgb == 1u) { rgb = linearToSrgb(rgb); }
    if (p.hdr == 0u) { rgb = clamp(rgb, vec3<f32>(0.0), vec3<f32>(1.0)); }
  }
  return rgb; // NOTE: unclamped \u2014 hdr float outputs keep their range; unorm sinks clamp
}
`,qt=`
${xe}
@group(0) @binding(0) var<storage, read> accum: array<f32>;
@group(0) @binding(1) var<storage, read> weight: array<f32>;
@group(0) @binding(2) var<storage, read_write> dst: array<u32>;
@group(0) @binding(3) var<uniform> p: P;
@group(0) @binding(4) var<storage, read> exposure: array<f32>; // [inputScale]

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (gid.x >= p.imgW || gid.y >= p.imgH) { return; }
  let idx = gid.y * p.imgW + gid.x;
  let gplane = p.imgW * p.imgH;
  let w = weight[idx] + 1e-8;
  var rgb = vec3<f32>(accum[0u*gplane+idx], accum[1u*gplane+idx], accum[2u*gplane+idx]) / w;
  if (p.hdr == 1u) { rgb = pu_inverse(max(rgb, vec3<f32>(0.0))) / exposure[0]; }
  rgb = clamp(resolveRgb(rgb, p), vec3<f32>(0.0), vec3<f32>(1.0));
  let oy = select(gid.y, p.imgH - 1u - gid.y, p.flipY == 1u);
  dst[oy * p.imgW + gid.x] = pack4x8unorm(vec4<f32>(rgb, 1.0));
}
`;function D(i){let e=new Float32Array(16);for(let t=0;t<16;t++)e[t]=i[t];return e}function ye(i,e){let t=new Float32Array(16);for(let a=0;a<4;a++)for(let r=0;r<4;r++){let s=0;for(let o=0;o<4;o++)s+=i[o*4+r]*e[a*4+o];t[a*4+r]=s}return t}function ee(i){let e=Array.from(i),[t,a,r,s,o,l,n,f,h,x,$,g,w,_,b,p]=e,c=t*l-a*o,v=t*n-r*o,u=t*f-s*o,T=a*n-r*l,z=a*f-s*l,L=r*f-s*n,P=h*_-x*w,A=h*b-$*w,C=h*p-g*w,S=x*b-$*_,R=x*p-g*_,q=$*p-g*b,d=c*q-v*R+u*S+T*C-z*A+L*P;return d?(d=1/d,new Float32Array([(l*q-n*R+f*S)*d,(r*R-a*q-s*S)*d,(_*L-b*z+p*T)*d,($*z-x*L-g*T)*d,(n*C-o*q-f*A)*d,(t*q-r*C+s*A)*d,(b*u-w*L-p*v)*d,(h*L-$*u+g*v)*d,(o*R-l*C+f*P)*d,(a*C-t*R-s*P)*d,(w*z-_*u+p*c)*d,(x*u-h*z-g*c)*d,(l*A-o*S-n*P)*d,(t*S-a*A+r*P)*d,(_*v-w*T-b*c)*d,(h*T-x*v+$*c)*d])):new Float32Array(16)}var we=i=>i.startsWith("depth"),G=class{device;timings=new Map;querySet;resolve;free=[];names=[];capacity;constructor(e,t=16){this.device=e,this.capacity=t*2,this.querySet=e.createQuerySet({type:"timestamp",count:this.capacity}),this.resolve=e.createBuffer({size:this.capacity*8,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC})}static supported(e){return e.features.has("timestamp-query")}begin(){this.names=[]}pass(e){let t=this.names.length;if(!(2*t+1>=this.capacity))return this.names.push(e),{querySet:this.querySet,beginningOfPassWriteIndex:2*t,endOfPassWriteIndex:2*t+1}}end(e){let t=this.names.length;if(!t)return;let a=this.names.slice(),r=this.free.pop()??this.device.createBuffer({size:this.capacity*8,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST});return e.resolveQuerySet(this.querySet,0,t*2,this.resolve,0),e.copyBufferToBuffer(this.resolve,0,r,0,t*16),()=>{r.mapAsync(GPUMapMode.READ,0,t*16).then(()=>{let s=new BigInt64Array(r.getMappedRange(0,t*16)),o=0;for(let l=0;l<t;l++){let n=Number(s[2*l+1]-s[2*l])/1e6;o+=n,this.timings.set(a[l],n)}this.timings.set("total",o),r.unmap(),this.free.push(r)}).catch(()=>{})}}destroy(){this.querySet.destroy(),this.resolve.destroy();for(let e of this.free)e.destroy()}},_e=["rgba16float","rg16float","r16float"],be=`
fn rn16f(x: f32) -> f32 {
  let b = bitcast<u32>(x);
  let s = b & 0x80000000u;
  let a = b & 0x7fffffffu;
  if (a >= 0x7f800000u) { return x; }
  if (a >= 0x38800000u) {
    let r = (a + 0xfffu + ((a >> 13u) & 1u)) & 0xffffe000u;
    if (r >= 0x47800000u) { return bitcast<f32>(s | 0x7f800000u); }
    return bitcast<f32>(s | r);
  }
  let e = a >> 23u;
  if (e < 102u) { return bitcast<f32>(s); }
  let m = (a & 0x7fffffu) | 0x800000u;
  let sh = 126u - e;
  let hw = 1u << (sh - 1u);
  let lo = m & ((hw << 1u) - 1u);
  var q = m >> sh;
  if (lo > hw || (lo == hw && (q & 1u) == 1u)) { q = q + 1u; }
  return bitcast<f32>(s | bitcast<u32>(ldexp(f32(q), -24)));
}
fn rn16_4(v: vec4f) -> vec4f {
  let c = clamp(v, vec4f(-65504.0), vec4f(65504.0));
  return vec4f(rn16f(c.x), rn16f(c.y), rn16f(c.z), rn16f(c.w));
}
`,$e=new Float32Array(1);new Uint32Array($e.buffer);function Pe(i,e){let t=1;for(let a=e;a<i.length;a++){let r=i[a];if(r==="("||r==="[")t++;else if((r===")"||r==="]")&&(t--,t===0))return a}return-1}function Se(i,e,t){let a=[],r=0;for(let s=e;s<t;s++){let o=i[s];o==="("||o==="["?r++:o===")"||o==="]"?r--:o===","&&r===0&&a.push(s)}return a}function Te(i){let e=new RegExp(`var\\s+(\\w+)\\s*:\\s*texture_storage_2d<\\s*(${_e.join("|")})\\s*,`,"g");return[...i.matchAll(e)].map(t=>t[1])}function Re(i){let e=new Set(Te(i));if(!e.size)return i;let t=/textureStore\s*\(\s*(\w+)\s*,/g,a="",r=0,s=0;for(let o=t.exec(i);o;o=t.exec(i)){if(!e.has(o[1]))continue;let l=i.indexOf("(",o.index),n=Pe(i,l+1);if(n<0)throw new Error(`roundF16Stores: unbalanced textureStore(${o[1]}, ...)`);let f=Se(i,l+1,n);if(f.length!==2)throw new Error(`roundF16Stores: textureStore(${o[1]}, ...) with ${f.length+1} arguments`);let h=i.slice(f[1]+1,n);a+=i.slice(r,f[1]+1)+` rn16_4(${h.trim()})`,r=n,t.lastIndex=n,s++}return s?a+i.slice(r)+be:i}var te=(i,e)=>e==="nearest"?Re(i):i,ke=`
struct Params {
  projInv: mat4x4f,
  reproj: mat4x4f,
  viewProjInv: mat4x4f,
  eye: vec3f,
  firstFrame: i32,
  dims: vec2i,
  invDims: vec2f,
  mvScale: vec2f,
  normUnpack: vec2f,
  depthSigma: f32,
  invertedDepth: u32,
  visThreshold: f32,
  _pad: f32,
};
@group(0) @binding(0) var<uniform> P: Params;

fn tileCountX() -> u32 { return (u32(P.dims.x) + 7u) / 8u; }
fn roundedDivide(v: u32, d: u32) -> u32 { return (v + d - 1u) / d; }
fn tileIndexFromPixel(p: vec2u) -> vec2u { return vec2u(p.x / 8u, p.y / 4u); }
fn linearTileIndex(t: vec2u) -> u32 { return t.y * tileCountX() + t.x; }
fn bitMaskFromPixel(p: vec2u) -> u32 { return 1u << ((p.y % 4u) * 8u + (p.x % 8u)); }

const TILE_META_DATA_CLEAR_MASK: u32 = 1u;
const TILE_META_DATA_LIGHT_MASK: u32 = 2u;

// Port addition: sky / unwritten normals (0,0,0) must not become NaN filter weights.
fn safeNormalize(n: vec3f) -> vec3f {
  let l2 = dot(n, n);
  return select(vec3f(0.0, 0.0, 1.0), n * inverseSqrt(l2), l2 > 1e-12);
}

fn linearDepth(did: vec2f, depth: f32) -> f32 {
  let uv = (did + 0.5) * P.invDims;
  let ndc = 2.0 * vec2f(uv.x, 1.0 - uv.y) - 1.0;
  let projected = P.projInv * vec4f(ndc, depth, 1.0);
  return abs(projected.z / projected.w);
}
`;function Ae(){let e=a=>Math.exp(-3*a*a/81),t=e(0);for(let a=1;a<=8;a++)t+=2*e(a);return Array.from({length:9},(a,r)=>(e(r)/t).toPrecision(9))}var Ht=`
${ke}
@group(0) @binding(1) var t_depth: texture_2d<f32>;
@group(0) @binding(2) var t_velocity: texture_2d<f32>;
@group(0) @binding(3) var t_normal: texture_2d<f32>;
@group(0) @binding(4) var t_history: texture_2d<f32>;
@group(0) @binding(5) var t_prev_depth: texture_2d<f32>;
@group(0) @binding(6) var t_prev_moments: texture_2d<f32>;
@group(0) @binding(7) var s_linear: sampler;
@group(0) @binding(8) var<storage, read_write> tile_metadata: array<u32>;
@group(0) @binding(9) var o_reprojection: texture_storage_2d<rgba16float, write>;
@group(0) @binding(10) var o_moments: texture_storage_2d<rgba16float, write>;
@group(0) @binding(11) var<storage, read> shadow_mask: array<u32>;

const KW = array<f32, 9>(${Ae().join(", ")});
const KERNEL_RADIUS: i32 = 8;

var<workgroup> wg_false_count: u32;
var<workgroup> wg_neighborhood: array<array<f32, 24>, 8>;
var<workgroup> wg_quad_depth: array<f32, 64>;
var<workgroup> wg_quad_velocity: array<vec2f, 64>;

fn loadDepth(p: vec2i) -> f32 { return textureLoad(t_depth, p, 0).r; }
fn isShadowReceiver(p: vec2i) -> bool { let d = loadDepth(p); return d > 0.0 && d < 1.0; }
fn loadNormals(p: vec2i) -> vec3f {
  let n = textureLoad(t_normal, p, 0).xyz * P.normUnpack.x + P.normUnpack.y;
  return safeNormalize(n);
}
fn loadVelocity(p: vec2i) -> vec2f { return textureLoad(t_velocity, p, 0).xy * P.mvScale; }
fn loadRaytracedShadowMask(i: u32) -> u32 { return shadow_mask[i]; }

// FFX_DNSR_Shadows_ThreadGroupAllTrue, LDS path (wave size != 64 on most WebGPU targets).
fn threadGroupAllTrue(val: bool, li: u32) -> bool {
  workgroupBarrier();
  if (li == 0u) { wg_false_count = 0u; }
  workgroupBarrier();
  if (!val) { wg_false_count = 1u; }
  return workgroupUniformLoad(&wg_false_count) == 0u;
}

// returns (all_in_light, all_in_shadow)
fn searchSpatialRegion(gid: vec2u) -> vec2<bool> {
  let base_tile = vec2i(tileIndexFromPixel(gid * 8u));
  let tmax = vec2i(i32(roundedDivide(u32(P.dims.x), 8u)), i32(roundedDivide(u32(P.dims.y), 4u))) - 1;
  var or_mask = 0u;
  var and_mask = 0xFFFFFFFFu;
  for (var j = -2; j <= 3; j++) {
    for (var i = -1; i <= 1; i++) {
      let ti = clamp(base_tile + vec2i(i, j), vec2i(0), tmax);
      let m = loadRaytracedShadowMask(linearTileIndex(vec2u(ti)));
      or_mask |= m;
      and_mask &= m;
    }
  }
  return vec2<bool>(and_mask == 0xFFFFFFFFu, or_mask == 0u);
}

fn isDisoccluded(did: vec2i, depth: f32, velocity: vec2f) -> bool {
  let dims = P.dims;
  let uv = (vec2f(did) + 0.5) * P.invDims;
  let ndc = (2.0 * uv - 1.0) * vec2f(1.0, -1.0);
  let previous_uv = uv + velocity;
  var disoccluded = true;
  if (all(previous_uv > vec2f(0.0)) && all(previous_uv < vec2f(1.0))) {
    let normal = loadNormals(did);
    var clip = P.reproj * vec4f(ndc, depth, 1.0);
    clip.z /= clip.w;
    let homogeneous = P.viewProjInv * vec4f(ndc, depth, 1.0);
    let world_position = homogeneous.xyz / homogeneous.w;
    let view_direction = normalize(P.eye - world_position);
    var z_alignment = 1.0 - dot(view_direction, normal);
    z_alignment = pow(max(z_alignment, 0.0), 8.0);
    let linear_depth = linearDepth(vec2f(did), clip.z);
    let idx = vec2i(previous_uv * vec2f(dims));
    let previous_depth = linearDepth(vec2f(idx), textureLoad(t_prev_depth, idx, 0).r);
    let depth_difference = abs(previous_depth - linear_depth) / linear_depth;
    let depth_tolerance = mix(1e-2, 1e-1, z_alignment);
    disoccluded = depth_difference >= depth_tolerance;
  }
  return disoccluded;
}

fn closer(a: f32, b: f32) -> bool {
  if (P.invertedDepth != 0u) { return a > b; }
  return a < b;
}

// FFX_DNSR_Shadows_GetClosestVelocity: 2x2 min-depth velocity via QuadReadX/Y.
fn closestVelocity(did: vec2i, depth: f32, gtid: vec2u, li: u32) -> vec2f {
  var cv = loadVelocity(did);
  var cd = depth;
  wg_quad_depth[li] = cd;
  wg_quad_velocity[li] = cv;
  workgroupBarrier();
  let nx = gtid.y * 8u + (gtid.x ^ 1u);
  var nd = wg_quad_depth[nx];
  var nv = wg_quad_velocity[nx];
  if (closer(nd, cd)) { cd = nd; cv = nv; }
  workgroupBarrier();
  wg_quad_depth[li] = cd;
  wg_quad_velocity[li] = cv;
  workgroupBarrier();
  let ny = (gtid.y ^ 1u) * 8u + gtid.x;
  nd = wg_quad_depth[ny];
  nv = wg_quad_velocity[ny];
  if (closer(nd, cd)) { cd = nd; cv = nv; }
  return cv;
}

// The horizontal part of a 17x17 local neighborhood kern
fn horizontalNeighborhood(did: vec2i) -> f32 {
  if (did.y < 0 || did.y >= P.dims.y) { return 0.0; }
  let tile_index = vec2u(u32(did.x) / 8u, u32(did.y) / 4u);
  let lti = linearTileIndex(tile_index);
  let first = tile_index.x == 0u;
  let last = tile_index.x == (roundedDivide(u32(P.dims.x), 8u) - 1u);
  var left_tile = 0u;
  if (!first) { left_tile = loadRaytracedShadowMask(lti - 1u); }
  let center_tile = loadRaytracedShadowMask(lti);
  var right_tile = 0u;
  if (!last) { right_tile = loadRaytracedShadowMask(lti + 1u); }
  let row_base = (u32(did.y) % 4u) * 8u;
  let left = (left_tile >> row_base) & 0xFFu;
  let center = (center_tile >> row_base) & 0xFFu;
  let right = (right_tile >> row_base) & 0xFFu;
  var nb = left | (center << 8u) | (right << 16u);
  nb = nb >> (u32(did.x) % 8u);
  var moment = 0.0;
  for (var i = 0u; i < 8u; i++) {
    if (((1u << i) & nb) != 0u) { moment += KW[8u - i]; }
  }
  if (((1u << 8u) & nb) != 0u) { moment += KW[0]; }
  for (var i = 1u; i <= 8u; i++) {
    if (((1u << (8u + i)) & nb) != 0u) { moment += KW[i]; }
  }
  return moment;
}

fn computeLocalNeighborhood(did: vec2i, gtid: vec2u) -> f32 {
  var acc = 0.0;
  let upper = horizontalNeighborhood(vec2i(did.x, did.y - 8));
  let center = horizontalNeighborhood(did);
  let lower = horizontalNeighborhood(vec2i(did.x, did.y + 8));
  wg_neighborhood[gtid.x][gtid.y] = upper;
  wg_neighborhood[gtid.x][gtid.y + 8u] = center;
  wg_neighborhood[gtid.x][gtid.y + 16u] = lower;
  workgroupBarrier();
  acc += center * KW[0];
  acc += upper * KW[KERNEL_RADIUS];
  acc += lower * KW[KERNEL_RADIUS];
  for (var i = 1; i < KERNEL_RADIUS; i++) {
    let u = wg_neighborhood[gtid.x][u32(8 + i32(gtid.y) - i)];
    let l = wg_neighborhood[gtid.x][u32(8 + i32(gtid.y) + i)];
    acc += (u + l) * KW[i];
  }
  return acc;
}

fn writeTileMetaData(gid: vec2u, gtid: vec2u, is_cleared: bool, all_in_light: bool) {
  if (all(gtid == vec2u(0u))) {
    let light_mask = select(0u, TILE_META_DATA_LIGHT_MASK, all_in_light);
    let clear_mask = select(0u, TILE_META_DATA_CLEAR_MASK, is_cleared);
    tile_metadata[gid.y * tileCountX() + gid.x] = light_mask | clear_mask;
  }
}

fn clearTargets(did: vec2u, gtid: vec2u, gid: vec2u, shadow_value: f32, is_receiver: bool, all_in_light: bool, inb: bool) {
  writeTileMetaData(gid, gtid, true, all_in_light);
  if (inb) {
    textureStore(o_reprojection, did, vec4f(shadow_value, 0.0, 0.0, 0.0)); // mean, variance
    let temporal_sample_count = select(0.0, 1.0, is_receiver);
    textureStore(o_moments, did, vec4f(shadow_value, 0.0, temporal_sample_count, 0.0));
  }
}

@compute @workgroup_size(8, 8)
fn main(@builtin(local_invocation_id) lid: vec3u, @builtin(workgroup_id) gid3: vec3u,
        @builtin(local_invocation_index) li: u32) {
  let gtid = lid.xy;
  let gid = gid3.xy;
  let did = gid * 8u + gtid;
  let inb = all(did < vec2u(P.dims));
  let pdid = vec2i(min(did, vec2u(P.dims) - 1u));

  let is_receiver = inb && isShadowReceiver(pdid);
  let skip_sky = threadGroupAllTrue(!is_receiver, li);
  if (skip_sky) {
    clearTargets(did, gtid, gid, 0.0, is_receiver, false, inb);
    return;
  }

  let region = searchSpatialRegion(gid);
  let all_in_light = region.x;
  let all_in_shadow = region.y;
  let shadow_value = select(0.0, 1.0, all_in_light);
  let can_skip = all_in_light || all_in_shadow;
  let skip_tile = threadGroupAllTrue(can_skip, li);
  if (skip_tile) {
    clearTargets(did, gtid, gid, shadow_value, is_receiver, all_in_light, inb);
    return;
  }

  writeTileMetaData(gid, gtid, false, false);

  let depth = loadDepth(pdid);
  let velocity = closestVelocity(pdid, depth, gtid, li);
  let local_neighborhood = computeLocalNeighborhood(vec2i(did), gtid);

  let uv = (vec2f(did) + 0.5) * P.invDims;
  let history_uv = uv + velocity;
  let history_pos = vec2i(history_uv * vec2f(P.dims));

  let shadow_tile = loadRaytracedShadowMask(linearTileIndex(tileIndexFromPixel(did)));

  var moments_current = vec3f(0.0);
  var variance = 0.0;
  var shadow_clamped = 0.0;
  if (is_receiver) {
    let hit_light = (shadow_tile & bitMaskFromPixel(did)) != 0u;
    let shadow_current = select(0.0, 1.0, hit_light);
    {
      let disoccluded = isDisoccluded(pdid, depth, velocity);
      let prev_load = textureLoad(t_prev_moments, clamp(history_pos, vec2i(0), P.dims - 1), 0).xyz;
      let previous_moments = select(prev_load, vec3f(0.0), disoccluded);
      let old_m = previous_moments.x;
      let old_s = previous_moments.y;
      let sample_count = previous_moments.z + 1.0;
      let new_m = old_m + (shadow_current - old_m) / sample_count;
      let new_s = old_s + (shadow_current - old_m) * (shadow_current - new_m);
      variance = select(1.0, new_s / (sample_count - 1.0), sample_count > 1.0);
      moments_current = vec3f(new_m, new_s, sample_count);
    }
    {
      let mean = local_neighborhood;
      let spatial_variance = max(local_neighborhood - mean * mean, 0.0);
      let std_deviation = sqrt(spatial_variance);
      let nmin = mean - 0.5 * std_deviation;
      let nmax = mean + 0.5 * std_deviation;
      var shadow_previous = shadow_current;
      if (P.firstFrame == 0) {
        shadow_previous = textureSampleLevel(t_history, s_linear, history_uv, 0.0).x;
      }
      shadow_clamped = clamp(shadow_previous, nmin, nmax);
      let sigma = 20.0;
      let temporal_discontinuity = (shadow_previous - mean) / max(0.5 * std_deviation, 0.001);
      let sample_counter_damper = exp(-temporal_discontinuity * temporal_discontinuity / sigma);
      moments_current.z *= sample_counter_damper;
      if (moments_current.z < 16.0) {
        let variance_boost = max(16.0 - moments_current.z, 1.0);
        variance = max(variance, spatial_variance);
        variance *= variance_boost;
      }
    }
    let history_weight = sqrt(max(8.0 - moments_current.z, 0.0) / 8.0);
    shadow_clamped = mix(shadow_clamped, shadow_current, mix(0.05, 1.0, history_weight));
  }

  if (inb) {
    textureStore(o_reprojection, did, vec4f(shadow_clamped, variance, 0.0, 0.0));
    textureStore(o_moments, did, vec4f(moments_current, 0.0));
  }
}
`;var M=`
struct Params {
  invProjection: mat4x4f,
  invView: mat4x4f,
  prevViewProjection: mat4x4f,
  renderSize: vec2u,
  inverseRenderSize: vec2f,
  motionVectorScale: vec2f,
  normalsUnpackMul: f32,
  normalsUnpackAdd: f32,
  isRoughnessPerceptual: u32,
  temporalStabilityFactor: f32,
  roughnessThreshold: f32,
  missDistance: f32,
  tileCountIndex: u32,  // tiled passes: u32 index of the tile count in tile_count
  tileListBase: u32,    // tiled passes: u32 index of the first tile in tile_list
  sampleFlags: u32,    // port addition: sample affinity bits (0 = FFX as is)
  hitDistanceWeight: f32,
  resolveFlags: u32,   // port addition: 1 = black samples keep the history (keepHistoryOnBlack); 2 | 4 = preserveEnergy
  paramsPad0: u32,
  paramsPad1: u32,
  paramsPad2: u32,
};
@group(0) @binding(0) var<uniform> P: Params;

const GAUSSIAN_K: f32 = 3.0;
const RADIANCE_WEIGHT_BIAS: f32 = 0.6;
const RADIANCE_WEIGHT_VARIANCE_K: f32 = 0.1;
const AVG_RADIANCE_LUMINANCE_WEIGHT: f32 = 0.3;
const PREFILTER_VARIANCE_WEIGHT: f32 = 4.4;
const REPROJECT_SURFACE_DISCARD_VARIANCE_WEIGHT: f32 = 1.5;
const PREFILTER_VARIANCE_BIAS: f32 = 0.1;
const PREFILTER_NORMAL_SIGMA: f32 = 512.0;
const PREFILTER_DEPTH_SIGMA: f32 = 4.0;
const DISOCCLUSION_NORMAL_WEIGHT: f32 = 1.4;
const DISOCCLUSION_DEPTH_WEIGHT: f32 = 1.0;
const DISOCCLUSION_THRESHOLD: f32 = 0.9;
const REPROJECTION_NORMAL_SIMILARITY_THRESHOLD: f32 = 0.9999;
const LOCAL_NEIGHBORHOOD_RADIUS: i32 = 4;
fn samplesForRoughness(r: f32) -> f32 { return 1.0 - exp(-r * 100.0); }

// Port addition (off when P.sampleFlags == 0): how much sample q may stand in for p, from each
// one's ray length (misses at P.missDistance) and hit source code.
fn sampleAffinity(pt: f32, ps: f32, qt: f32, qs: f32) -> f32 {
  var w = 1.0;
  // bit 3: a miss (code 0) has affinity with any source; only two different hit sources are kept apart
  if ((P.sampleFlags & 1u) != 0u && abs(ps - qs) > 0.5 && ((P.sampleFlags & 8u) == 0u || (ps > 0.5 && qs > 0.5))) { w = 0.0; }
  if ((P.sampleFlags & 2u) != 0u) { w *= exp(-P.hitDistanceWeight * abs(pt - qt) / max(pt + qt, 1.0e-6)); }
  return w;
}
fn rayLengthOrMiss(t: f32) -> f32 { return select(t, P.missDistance, t <= 0.0); }
// Which hit sources a workgroup's 16x16 neighbourhood holds (one bit per code): where it holds one
// (or, with bit 3, one hit source plus misses) and no hit-distance weight is on, every affinity is
// 1 and the shaders take FFX's own path.
fn sourceBit(code: f32) -> u32 { return 1u << min(u32(code), 31u); }
fn groupNeedsAffinity(mask: u32) -> bool {
  if ((P.sampleFlags & 2u) != 0u) { return true; }
  return countOneBits(select(mask, mask & 6u, (P.sampleFlags & 8u) != 0u)) > 1u;
}

fn isGlossyReflection(roughness: f32) -> bool { return roughness < P.roughnessThreshold; }
fn isMirrorReflection(roughness: f32) -> bool { return roughness < 0.0001; }

fn safeNormalize(n: vec3f) -> vec3f {
  let l2 = dot(n, n);
  return select(vec3f(0.0, 0.0, 1.0), n * inverseSqrt(l2), l2 > 1e-12);
}
fn notFinite(v: f32) -> bool { return (bitcast<u32>(v) & 0x7f800000u) == 0x7f800000u; }
fn anyNotFinite3(v: vec3f) -> bool { return notFinite(v.x) || notFinite(v.y) || notFinite(v.z); }

fn clampPx(p: vec2i) -> vec2i { return clamp(p, vec2i(0), vec2i(P.renderSize) - 1); }

fn projectPosition(origin: vec3f, m: mat4x4f) -> vec3f {
  var projected = m * vec4f(origin, 1.0);
  var p = projected.xyz / projected.w;
  p = vec3f(0.5 * p.xy + 0.5, p.z);
  p.y = 1.0 - p.y;
  return p;
}
fn invProjectPosition(coord_in: vec3f, m: mat4x4f) -> vec3f {
  var coord = coord_in;
  coord.y = 1.0 - coord.y;
  coord = vec3f(2.0 * coord.xy - 1.0, coord.z);
  let projected = m * vec4f(coord, 1.0);
  return projected.xyz / projected.w;
}
fn getLinearDepth(uv: vec2f, depth: f32) -> f32 {
  return abs(invProjectPosition(vec3f(uv, depth), P.invProjection).z);
}
fn screenSpaceToViewSpace(c: vec3f) -> vec3f { return invProjectPosition(c, P.invProjection); }
fn worldSpaceToScreenSpacePrevious(p: vec3f) -> vec3f { return projectPosition(p, P.prevViewProjection); }
fn viewSpaceToWorldSpace(v: vec4f) -> vec3f { return (P.invView * v).xyz; }

fn roundUp8(v: vec2u) -> vec2u {
  let rd = v & vec2u(~7u);
  return select(v + 8u, v, rd == v);
}

fn luminance(c: vec3f) -> f32 { return max(dot(c, vec3f(0.299, 0.587, 0.114)), 0.001); }
fn computeTemporalVariance(history_radiance: vec3f, radiance: vec3f) -> f32 {
  let hl = luminance(history_radiance);
  let l = luminance(radiance);
  let diff = abs(hl - l) / max(max(hl, l), 0.5);
  return diff * diff;
}

fn clipAABB(aabb_min: vec3f, aabb_max: vec3f, prev_sample: vec3f) -> vec3f {
  let aabb_center = 0.5 * (aabb_max + aabb_min);
  let extent_clip = 0.5 * (aabb_max - aabb_min) + 0.001;
  let color_vector = prev_sample - aabb_center;
  let cvc = abs(color_vector / extent_clip);
  let max_abs_unit = max(max(cvc.x, cvc.y), cvc.z);
  if (max_abs_unit > 1.0) { return aabb_center + color_vector / max_abs_unit; }
  return prev_sample;
}

fn localNeighborhoodKernelWeight(i: f32) -> f32 {
  let radius = f32(LOCAL_NEIGHBORHOOD_RADIUS) + 1.0;
  return exp(-GAUSSIAN_K * (i * i) / (radius * radius));
}

// roughness stored as provided in .w of the prepared normal/roughness texture
fn toLinearRoughness(raw: f32) -> f32 { return select(raw, raw * raw, P.isRoughnessPerceptual != 0u); }

// exact bilinear of an r32float texture at uv (clamp-to-edge), = textureSampleLevel w/ linear sampler
fn bilinear1(t: texture_2d<f32>, uv: vec2f) -> f32 {
  let size = vec2f(P.renderSize);
  let p = uv * size - 0.5;
  let f = fract(p);
  let i = vec2i(floor(p));
  let a = textureLoad(t, clampPx(i), 0).x;
  let b = textureLoad(t, clampPx(i + vec2i(1, 0)), 0).x;
  let c = textureLoad(t, clampPx(i + vec2i(0, 1)), 0).x;
  let d = textureLoad(t, clampPx(i + vec2i(1, 1)), 0).x;
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
`,re=`@compute @workgroup_size(8, 8)
fn main(@builtin(local_invocation_id) lid: vec3u, @builtin(global_invocation_id) gdid: vec3u) {`;function Fe(i){if(!i.includes(re))throw new Error("tiledWgsl: entry point not found");return i.replace(re,`
@group(1) @binding(0) var<storage, read> tile_list: array<u32>;
@group(1) @binding(1) var<storage, read> tile_count: array<u32>;
@compute @workgroup_size(8, 8)
fn main(@builtin(local_invocation_id) lid: vec3u, @builtin(workgroup_id) wg: vec3u,
        @builtin(num_workgroups) nwg: vec3u) {
  let tile_index = wg.y * nwg.x + wg.x;
  if (tile_index >= tile_count[P.tileCountIndex]) { return; }
  let tile = tile_list[P.tileListBase + tile_index];
  let gdid = vec3u(vec2u(tile & 0xffffu, tile >> 16u) + lid.xy, 0u);`)}function ae(i){return`
${M}
@group(0) @binding(1) var t_depth_in: ${i?"texture_depth_2d":"texture_2d<f32>"};
@group(0) @binding(2) var t_normal_in: texture_2d<f32>;
@group(0) @binding(3) var t_rough_in: texture_2d<f32>;
@group(0) @binding(4) var o_depth: texture_storage_2d<r32float, write>;
@group(0) @binding(5) var o_normrough: texture_storage_2d<rgba16float, write>;

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= P.renderSize)) { return; }
  let d = ${i?"textureLoad(t_depth_in, id.xy, 0)":"textureLoad(t_depth_in, id.xy, 0).r"};
  let n = safeNormalize(P.normalsUnpackMul * textureLoad(t_normal_in, id.xy, 0).xyz + P.normalsUnpackAdd);
  let r = textureLoad(t_rough_in, id.xy, 0).r;
  textureStore(o_depth, id.xy, vec4f(d, 0.0, 0.0, 0.0));
  textureStore(o_normrough, id.xy, vec4f(n, r));
}
`}var ie=`
${M}
@group(0) @binding(1) var t_depth: texture_2d<f32>;
@group(0) @binding(2) var t_normrough: texture_2d<f32>;
@group(0) @binding(3) var t_motion: texture_2d<f32>;
@group(0) @binding(4) var t_radiance: texture_2d<f32>;
@group(0) @binding(5) var t_raylength: texture_2d<f32>;
@group(0) @binding(6) var t_radiance_history: texture_2d<f32>;
@group(0) @binding(7) var t_depth_history: texture_2d<f32>;
@group(0) @binding(8) var t_normrough_history: texture_2d<f32>;
@group(0) @binding(9) var t_variance_history: texture_2d<f32>;
@group(0) @binding(10) var t_sample_count_history: texture_2d<f32>;
@group(0) @binding(11) var s_linear: sampler;
@group(0) @binding(12) var o_reprojected: texture_storage_2d<rgba16float, write>;
@group(0) @binding(13) var o_variance: texture_storage_2d<r32float, write>;
@group(0) @binding(14) var o_sample_count: texture_storage_2d<r32float, write>;
@group(0) @binding(15) var o_avg_radiance: texture_storage_2d<rgba16float, write>;

var<workgroup> wg_radiance: array<array<vec4f, 16>, 16>;

fn loadRadiance(p: vec2i) -> vec3f { return textureLoad(t_radiance, clampPx(p), 0).xyz; }
fn loadDepth(p: vec2i) -> f32 { return textureLoad(t_depth, p, 0).r; }
fn loadNormal(p: vec2i) -> vec3f { return textureLoad(t_normrough, p, 0).xyz; }
fn loadRoughness(p: vec2i) -> f32 { return toLinearRoughness(textureLoad(t_normrough, p, 0).w); }
fn loadMotionVector(p: vec2i) -> vec2f { return P.motionVectorScale * textureLoad(t_motion, p, 0).xy; }
fn loadRayLength(p: vec2i) -> f32 {
  let t = textureLoad(t_raylength, p, 0).r;
  return select(t, P.missDistance, t <= 0.0);
}
fn sampleRadianceHistory(uv: vec2f) -> vec3f { return textureSampleLevel(t_radiance_history, s_linear, uv, 0.0).xyz; }
fn loadRadianceHistory(p: vec2i) -> vec3f { return textureLoad(t_radiance_history, clampPx(p), 0).xyz; }
fn sampleNormalHistory(uv: vec2f) -> vec3f {
  return safeNormalize(textureSampleLevel(t_normrough_history, s_linear, uv, 0.0).xyz);
}
fn loadNormalHistory(p: vec2i) -> vec3f { return safeNormalize(textureLoad(t_normrough_history, clampPx(p), 0).xyz); }
fn sampleRoughnessHistory(uv: vec2f) -> f32 {
  return toLinearRoughness(textureSampleLevel(t_normrough_history, s_linear, uv, 0.0).w);
}
fn sampleDepthHistory(uv: vec2f) -> f32 { return bilinear1(t_depth_history, uv); }
fn loadDepthHistory(p: vec2i) -> f32 { return textureLoad(t_depth_history, clampPx(p), 0).r; }
fn sampleVarianceHistory(uv: vec2f) -> f32 { return bilinear1(t_variance_history, uv); }
fn sampleNumSamplesHistory(uv: vec2f) -> f32 { return bilinear1(t_sample_count_history, uv); }

fn initializeGroupSharedMemory(did_in: vec2i, gtid: vec2i) {
  let did = did_in - 4;
  let offs = array<vec2i, 4>(vec2i(0, 0), vec2i(8, 0), vec2i(0, 8), vec2i(8, 8));
  for (var i = 0; i < 4; i++) {
    let q = gtid + offs[i];
    wg_radiance[q.y][q.x] = vec4f(loadRadiance(did + offs[i]), 0.0);
  }
}

fn getLuminanceWeight(v: vec3f) -> f32 {
  return max(exp(-luminance(v) * AVG_RADIANCE_LUMINANCE_WEIGHT), 1.0e-2);
}

fn getHitPositionReprojection(did: vec2i, uv: vec2f, reflected_ray_length: f32) -> vec2f {
  let z = loadDepth(did);
  var view_space_ray = screenSpaceToViewSpace(vec3f(uv, z));
  let surface_depth = length(view_space_ray);
  let ray_length = surface_depth + reflected_ray_length;
  view_space_ray /= surface_depth;
  view_space_ray *= ray_length;
  let world_hit_position = viewSpaceToWorldSpace(vec4f(view_space_ray, 1.0));
  let prev_hit_position = worldSpaceToScreenSpacePrevious(world_hit_position);
  return prev_hit_position.xy;
}

fn getDisocclusionFactor(normal: vec3f, history_normal: vec3f, linear_depth: f32, history_linear_depth: f32) -> f32 {
  return 1.0
    * exp(-abs(1.0 - max(0.0, dot(normal, history_normal))) * DISOCCLUSION_NORMAL_WEIGHT)
    * exp(-abs(history_linear_depth - linear_depth) / linear_depth * DISOCCLUSION_DEPTH_WEIGHT);
}

struct Moments { mean: vec3f, variance: vec3f };

fn estimateLocalNeighborhoodInGroup(gtid: vec2i) -> Moments {
  var m = Moments(vec3f(0.0), vec3f(0.0));
  var acc = 0.0;
  for (var j = -LOCAL_NEIGHBORHOOD_RADIUS; j <= LOCAL_NEIGHBORHOOD_RADIUS; j++) {
    for (var i = -LOCAL_NEIGHBORHOOD_RADIUS; i <= LOCAL_NEIGHBORHOOD_RADIUS; i++) {
      let q = gtid + vec2i(i, j);
      let radiance = wg_radiance[q.y][q.x].xyz;
      let w = localNeighborhoodKernelWeight(f32(i)) * localNeighborhoodKernelWeight(f32(j));
      acc += w;
      m.mean += radiance * w;
      m.variance += radiance * radiance * w;
    }
  }
  m.mean /= acc;
  m.variance /= acc;
  m.variance = abs(m.variance - m.mean * m.mean);
  return m;
}

fn dot2(a: vec3f) -> f32 { return dot(a, a); }

struct Pick { disocclusion_factor: f32, reprojection_uv: vec2f, reprojection: vec3f };

fn pickReprojection(did: vec2i, gtid: vec2i, screen_size: vec2u, roughness: f32, ray_length: f32) -> Pick {
  var o = Pick(0.0, vec2f(0.0), vec3f(0.0));
  let local_neighborhood = estimateLocalNeighborhoodInGroup(gtid);
  let uv = (vec2f(did) + 0.5) / vec2f(screen_size);
  let normal = loadNormal(did);
  var history_normal: vec3f;
  var history_linear_depth: f32;
  {
    let motion_vector = loadMotionVector(did);
    let surface_reprojection_uv = uv + motion_vector;
    let hit_reprojection_uv = getHitPositionReprojection(did, uv, ray_length);
    let surface_normal = sampleNormalHistory(surface_reprojection_uv);
    let hit_normal = sampleNormalHistory(hit_reprojection_uv);
    let surface_history = sampleRadianceHistory(surface_reprojection_uv);
    let hit_history = sampleRadianceHistory(hit_reprojection_uv);
    let hit_normal_similarity = dot(safeNormalize(hit_normal), safeNormalize(normal));
    let surface_normal_similarity = dot(safeNormalize(surface_normal), safeNormalize(normal));
    let hit_roughness = sampleRoughnessHistory(hit_reprojection_uv);
    let surface_roughness = sampleRoughnessHistory(surface_reprojection_uv);
    if (hit_normal_similarity > REPROJECTION_NORMAL_SIMILARITY_THRESHOLD
        && hit_normal_similarity + 1.0e-3 > surface_normal_similarity
        && abs(hit_roughness - roughness) < abs(surface_roughness - roughness) + 1.0e-3) {
      history_normal = hit_normal;
      history_linear_depth = getLinearDepth(hit_reprojection_uv, sampleDepthHistory(hit_reprojection_uv));
      o.reprojection_uv = hit_reprojection_uv;
      o.reprojection = hit_history;
    } else {
      if (dot2(surface_history - local_neighborhood.mean) <
          REPROJECT_SURFACE_DISCARD_VARIANCE_WEIGHT * length(local_neighborhood.variance)) {
        history_normal = surface_normal;
        history_linear_depth = getLinearDepth(surface_reprojection_uv, sampleDepthHistory(surface_reprojection_uv));
        o.reprojection_uv = surface_reprojection_uv;
        o.reprojection = surface_history;
      } else {
        // FFX returns with reprojection_uv / reprojection unset (undefined in HLSL).
        o.disocclusion_factor = 0.0;
        o.reprojection_uv = surface_reprojection_uv;
        return o;
      }
    }
  }
  let depth = loadDepth(did);
  let linear_depth = getLinearDepth(uv, depth);
  o.disocclusion_factor = getDisocclusionFactor(normal, history_normal, linear_depth, history_linear_depth);
  if (o.disocclusion_factor > DISOCCLUSION_THRESHOLD) { return o; }

  if (o.disocclusion_factor < DISOCCLUSION_THRESHOLD) {
    let dudv = 1.0 / vec2f(screen_size);
    let base_uv = o.reprojection_uv;
    for (var y = -1; y <= 1; y++) {
      for (var x = -1; x <= 1; x++) {
        let suv = base_uv + vec2f(f32(x), f32(y)) * dudv;
        let hn = sampleNormalHistory(suv);
        let hld = getLinearDepth(suv, sampleDepthHistory(suv));
        let w = getDisocclusionFactor(normal, hn, linear_depth, hld);
        if (w > o.disocclusion_factor) {
          o.disocclusion_factor = w;
          o.reprojection_uv = suv;
        }
      }
    }
    o.reprojection = sampleRadianceHistory(o.reprojection_uv);
  }

  // Rare slow path - triggered only on the edges.
  if (o.disocclusion_factor < DISOCCLUSION_THRESHOLD) {
    let fs = vec2f(screen_size);
    let uvx = fract(fs.x * o.reprojection_uv.x + 0.5);
    let uvy = fract(fs.y * o.reprojection_uv.y + 0.5);
    let rtc = vec2i(fs * o.reprojection_uv - 0.5);
    let r00 = loadRadianceHistory(rtc + vec2i(0, 0));
    let r10 = loadRadianceHistory(rtc + vec2i(1, 0));
    let r01 = loadRadianceHistory(rtc + vec2i(0, 1));
    let r11 = loadRadianceHistory(rtc + vec2i(1, 1));
    let n00 = loadNormalHistory(rtc + vec2i(0, 0));
    let n10 = loadNormalHistory(rtc + vec2i(1, 0));
    let n01 = loadNormalHistory(rtc + vec2i(0, 1));
    let n11 = loadNormalHistory(rtc + vec2i(1, 1));
    let d00 = getLinearDepth(o.reprojection_uv, loadDepthHistory(rtc + vec2i(0, 0)));
    let d10 = getLinearDepth(o.reprojection_uv, loadDepthHistory(rtc + vec2i(1, 0)));
    let d01 = getLinearDepth(o.reprojection_uv, loadDepthHistory(rtc + vec2i(0, 1)));
    let d11 = getLinearDepth(o.reprojection_uv, loadDepthHistory(rtc + vec2i(1, 1)));
    let half_t = DISOCCLUSION_THRESHOLD / 2.0;
    var w = vec4f(
      select(0.0, 1.0, getDisocclusionFactor(normal, n00, linear_depth, d00) > half_t),
      select(0.0, 1.0, getDisocclusionFactor(normal, n10, linear_depth, d10) > half_t),
      select(0.0, 1.0, getDisocclusionFactor(normal, n01, linear_depth, d01) > half_t),
      select(0.0, 1.0, getDisocclusionFactor(normal, n11, linear_depth, d11) > half_t));
    w.x = w.x * (1.0 - uvx) * (1.0 - uvy);
    w.y = w.y * uvx * (1.0 - uvy);
    w.z = w.z * (1.0 - uvx) * uvy;
    w.w = w.w * uvx * uvy;
    let ws = max(w.x + w.y + w.z + w.w, 1.0e-3);
    w /= ws;
    o.reprojection = r00 * w.x + r10 * w.y + r01 * w.z + r11 * w.w;
    let hld = d00 * w.x + d10 * w.y + d01 * w.z + d11 * w.w;
    let hn = n00 * w.x + n10 * w.y + n01 * w.z + n11 * w.w;
    o.disocclusion_factor = getDisocclusionFactor(normal, hn, linear_depth, hld);
  }
  o.disocclusion_factor = select(o.disocclusion_factor, 0.0, o.disocclusion_factor < DISOCCLUSION_THRESHOLD);
  return o;
}

@compute @workgroup_size(8, 8)
fn main(@builtin(local_invocation_id) lid: vec3u, @builtin(global_invocation_id) gdid: vec3u) {
  let screen_size = P.renderSize;
  let max_samples = 32.0;
  let did = vec2i(gdid.xy);
  var gtid = vec2i(lid.xy);
  let inb = all(gdid.xy < screen_size);
  let pd = clampPx(did);

  initializeGroupSharedMemory(did, gtid);
  workgroupBarrier();
  gtid += 4;

  let roughness = loadRoughness(pd);
  var radiance = loadRadiance(pd);
  let ray_length = loadRayLength(pd);

  if (isGlossyReflection(roughness)) {
    let pick = pickReprojection(pd, gtid, screen_size, roughness, ray_length);
    let ruv = pick.reprojection_uv;
    if (ruv.x > 0.0 && ruv.y > 0.0 && ruv.x < 1.0 && ruv.y < 1.0) {
      let prev_variance = sampleVarianceHistory(ruv);
      var num_samples = sampleNumSamplesHistory(ruv) * pick.disocclusion_factor;
      let s_max_samples = max(8.0, max_samples * samplesForRoughness(roughness));
      num_samples = min(s_max_samples, num_samples + 1.0);
      let new_variance = computeTemporalVariance(radiance, pick.reprojection);
      if (pick.disocclusion_factor < DISOCCLUSION_THRESHOLD) {
        if (inb) {
          textureStore(o_reprojected, did, vec4f(0.0));
          textureStore(o_variance, did, vec4f(1.0));
          textureStore(o_sample_count, did, vec4f(1.0));
        }
      } else {
        let variance_mix = mix(new_variance, prev_variance, 1.0 / num_samples);
        if (inb) {
          textureStore(o_reprojected, did, vec4f(pick.reprojection, 0.0));
          textureStore(o_variance, did, vec4f(variance_mix));
          textureStore(o_sample_count, did, vec4f(num_samples));
        }
        // Mix in reprojection for radiance mip computation
        radiance = mix(radiance, pick.reprojection, 0.3);
      }
    } else if (inb) {
      textureStore(o_reprojected, did, vec4f(0.0));
      textureStore(o_variance, did, vec4f(1.0));
      textureStore(o_sample_count, did, vec4f(1.0));
    }
  }

  // Downsample 8x8 -> 1 radiance using groupshared memory
  var weight = select(getLuminanceWeight(radiance), 1.0, (P.resolveFlags & 2u) != 0u);
  radiance *= weight;
  if (!inb || anyNotFinite3(radiance) || weight > 1.0e3) {
    radiance = vec3f(0.0);
    weight = 0.0;
  }
  gtid -= 4;
  workgroupBarrier(); // everyone is done reading the neighborhood before it is overwritten
  wg_radiance[gtid.y][gtid.x] = vec4f(radiance, weight);
  workgroupBarrier();
  for (var i = 2; i <= 8; i = i * 2) {
    let ox = gtid.x * i;
    let oy = gtid.y * i;
    let ix = gtid.x * i + i / 2;
    let iy = gtid.y * i + i / 2;
    if (ix < 8 && iy < 8) {
      let sum = wg_radiance[oy][ox] + wg_radiance[iy][ox] + wg_radiance[oy][ix] + wg_radiance[iy][ix];
      wg_radiance[oy][ox] = sum;
    }
    workgroupBarrier();
  }
  if (gtid.x == 0 && gtid.y == 0) {
    let sum = wg_radiance[0][0];
    let weight_acc = max(sum.w, 1.0e-3);
    textureStore(o_avg_radiance, gdid.xy / 8u, vec4f(sum.xyz / weight_acc, 0.0));
  }
}
`,se=`
${M}
@group(0) @binding(1) var t_depth: texture_2d<f32>;
@group(0) @binding(2) var t_normrough: texture_2d<f32>;
@group(0) @binding(3) var t_radiance: texture_2d<f32>;
@group(0) @binding(4) var t_variance: texture_2d<f32>;
@group(0) @binding(5) var t_avg_radiance: texture_2d<f32>;
@group(0) @binding(6) var s_linear: sampler;
@group(0) @binding(7) var o_radiance: texture_storage_2d<rgba16float, write>;
@group(0) @binding(8) var o_variance: texture_storage_2d<r32float, write>;
@group(0) @binding(9) var t_raylength: texture_2d<f32>;
@group(0) @binding(10) var t_hit_source: texture_2d<f32>;

struct NS { radiance: vec3f, variance: f32, normal: vec3f, depth: f32 };
var<workgroup> wg_rv: array<array<vec4f, 16>, 16>;  // radiance, variance
var<workgroup> wg_nd: array<array<vec4f, 16>, 16>;  // normal, linear depth
var<workgroup> wg_ts: array<array<vec2f, 16>, 16>;  // ray length, hit source (port addition)
var<workgroup> wg_source_mask: atomic<u32>;          // port addition (sourceBit)

fn loadNS(idx: vec2i) -> NS {
  let a = wg_rv[idx.y][idx.x];
  let b = wg_nd[idx.y][idx.x];
  return NS(a.xyz, a.w, b.xyz, b.w);
}

fn initializeGroupSharedMemory(did_in: vec2i, gtid: vec2i) {
  let did = did_in - 4;
  let offs = array<vec2i, 4>(vec2i(0, 0), vec2i(8, 0), vec2i(0, 8), vec2i(8, 8));
  for (var i = 0; i < 4; i++) {
    let p = clampPx(did + offs[i]);
    let q = gtid + offs[i];
    let radiance = textureLoad(t_radiance, p, 0).xyz;
    let variance = textureLoad(t_variance, p, 0).x;
    let normal = textureLoad(t_normrough, p, 0).xyz;
    let uv = (vec2f(p) + 0.5) / vec2f(P.renderSize);
    let depth = getLinearDepth(uv, textureLoad(t_depth, p, 0).x);
    wg_rv[q.y][q.x] = vec4f(radiance, variance);
    wg_nd[q.y][q.x] = vec4f(normal, depth);
    if (P.sampleFlags != 0u) {
      let code = floor(textureLoad(t_hit_source, p, 0).r + 0.5);
      var t = 0.0;
      if ((P.sampleFlags & 2u) != 0u) { t = rayLengthOrMiss(textureLoad(t_raylength, p, 0).r); }
      wg_ts[q.y][q.x] = vec2f(t, code);
      atomicOr(&wg_source_mask, sourceBit(code));
    }
  }
}

fn edgeStoppingNormalWeight(np: vec3f, nq: vec3f) -> f32 { return pow(max(dot(np, nq), 0.0), PREFILTER_NORMAL_SIGMA); }
fn edgeStoppingDepthWeight(cd: f32, nd: f32) -> f32 { return exp(-abs(cd - nd) * cd * PREFILTER_DEPTH_SIGMA); }
fn radianceWeight(cr: vec3f, nr: vec3f, variance: f32) -> f32 {
  if ((P.resolveFlags & 4u) != 0u) { return 1.0; }
  return max(exp(-(RADIANCE_WEIGHT_BIAS + variance * RADIANCE_WEIGHT_VARIANCE_K) * length(cr - nr)), 1.0e-2);
}

const SAMPLE_OFFSETS = array<vec2i, 15>(
  vec2i(0, 1), vec2i(-2, 1), vec2i(2, -3), vec2i(-3, 0), vec2i(1, 2), vec2i(-1, -2), vec2i(3, 0), vec2i(-3, 3),
  vec2i(0, -3), vec2i(-1, -1), vec2i(2, 1), vec2i(-2, -2), vec2i(1, 0), vec2i(0, 2), vec2i(3, -1));

@compute @workgroup_size(8, 8)
fn main(@builtin(local_invocation_id) lid: vec3u, @builtin(global_invocation_id) gdid: vec3u) {
  let did = vec2i(gdid.xy);
  var gtid = vec2i(lid.xy);
  let inb = all(gdid.xy < P.renderSize);
  let pd = clampPx(did);
  let center_roughness = toLinearRoughness(textureLoad(t_normrough, pd, 0).w);
  if (P.sampleFlags != 0u) {
    if (all(lid.xy == vec2u(0u))) { atomicStore(&wg_source_mask, 0u); }
    workgroupBarrier();
  }
  initializeGroupSharedMemory(did, gtid);
  workgroupBarrier();
  let affine = P.sampleFlags != 0u && groupNeedsAffinity(atomicLoad(&wg_source_mask));
  gtid += 4;
  let center = loadNS(gtid);
  var resolved_radiance = center.radiance;
  var resolved_variance = center.variance;
  let needs_denoiser = center.variance > 0.0 && isGlossyReflection(center_roughness) && !isMirrorReflection(center_roughness);
  if (needs_denoiser) {
    let uv8 = (vec2f(did) + 0.5) / vec2f(roundUp8(P.renderSize));
    let avg_radiance = textureSampleLevel(t_avg_radiance, s_linear, uv8, 0.0).xyz;
    // FFX_DNSR_Reflections_Resolve
    var accumulated_weight = radianceWeight(avg_radiance, center.radiance, center.variance);
    var accumulated_radiance = center.radiance * accumulated_weight;
    var accumulated_variance = center.variance * accumulated_weight * accumulated_weight;
    let variance_weight = max(PREFILTER_VARIANCE_BIAS, 1.0 - exp(-(center.variance * PREFILTER_VARIANCE_WEIGHT)));
    for (var i = 0; i < 15; i++) {
      let nb = loadNS(gtid + SAMPLE_OFFSETS[i]);
      var w = 1.0;
      w *= edgeStoppingNormalWeight(center.normal, nb.normal);
      w *= edgeStoppingDepthWeight(center.depth, nb.depth);
      w *= radianceWeight(avg_radiance, nb.radiance, center.variance);
      w *= variance_weight;
      if (affine) {
        let ct = wg_ts[gtid.y][gtid.x];
        let nq = gtid + SAMPLE_OFFSETS[i];
        let nt = wg_ts[nq.y][nq.x];
        w *= sampleAffinity(ct.x, ct.y, nt.x, nt.y);
      }
      accumulated_weight += w;
      accumulated_radiance += w * nb.radiance;
      accumulated_variance += w * w * nb.variance;
    }
    resolved_radiance = accumulated_radiance / accumulated_weight;
    resolved_variance = accumulated_variance / (accumulated_weight * accumulated_weight);
  }
  if (inb) {
    textureStore(o_radiance, did, vec4f(resolved_radiance, resolved_radiance.z));
    textureStore(o_variance, did, vec4f(resolved_variance));
  }
}
`,oe=`
${M}
@group(0) @binding(1) var t_normrough: texture_2d<f32>;
@group(0) @binding(2) var t_radiance: texture_2d<f32>;
@group(0) @binding(3) var t_variance: texture_2d<f32>;
@group(0) @binding(4) var t_sample_count: texture_2d<f32>;
@group(0) @binding(5) var t_avg_radiance: texture_2d<f32>;
@group(0) @binding(6) var t_reprojected: texture_2d<f32>;
@group(0) @binding(7) var s_linear: sampler;
@group(0) @binding(8) var o_radiance: texture_storage_2d<rgba16float, write>;
@group(0) @binding(9) var o_variance: texture_storage_2d<r32float, write>;
@group(0) @binding(10) var t_raylength: texture_2d<f32>;
@group(0) @binding(11) var t_hit_source: texture_2d<f32>;

const RADIANCE_THRESHOLD: f32 = 0.0001;
var<workgroup> wg_radiance: array<array<vec3f, 16>, 16>;
var<workgroup> wg_ts: array<array<vec2f, 16>, 16>;  // ray length, hit source (port addition)
var<workgroup> wg_source_mask: atomic<u32>;          // port addition (sourceBit)

fn initializeGroupSharedMemory(did_in: vec2i, gtid: vec2i) {
  let did = did_in - 4;
  let offs = array<vec2i, 4>(vec2i(0, 0), vec2i(8, 0), vec2i(0, 8), vec2i(8, 8));
  for (var i = 0; i < 4; i++) {
    let q = gtid + offs[i];
    wg_radiance[q.y][q.x] = textureLoad(t_radiance, clampPx(did + offs[i]), 0).xyz;
    if ((P.sampleFlags & 4u) != 0u) {
      let p = clampPx(did + offs[i]);
      let code = floor(textureLoad(t_hit_source, p, 0).r + 0.5);
      var t = 0.0;
      if ((P.sampleFlags & 2u) != 0u) { t = rayLengthOrMiss(textureLoad(t_raylength, p, 0).r); }
      wg_ts[q.y][q.x] = vec2f(t, code);
      atomicOr(&wg_source_mask, sourceBit(code));
    }
  }
}

struct Moments { mean: vec3f, variance: vec3f };
fn estimateLocalNeighborhoodInGroup(gtid: vec2i) -> Moments {
  var m = Moments(vec3f(0.0), vec3f(0.0));
  var acc = 0.0;
  for (var j = -LOCAL_NEIGHBORHOOD_RADIUS; j <= LOCAL_NEIGHBORHOOD_RADIUS; j++) {
    for (var i = -LOCAL_NEIGHBORHOOD_RADIUS; i <= LOCAL_NEIGHBORHOOD_RADIUS; i++) {
      let q = gtid + vec2i(i, j);
      let radiance = wg_radiance[q.y][q.x];
      let w = localNeighborhoodKernelWeight(f32(i)) * localNeighborhoodKernelWeight(f32(j));
      acc += w;
      m.mean += radiance * w;
      m.variance += radiance * radiance * w;
    }
  }
  m.mean /= acc;
  m.variance /= acc;
  m.variance = abs(m.variance - m.mean * m.mean);
  return m;
}

// Port addition: the same moments over the neighbours whose samples have affinity with the centre
// (sampleAffinity), and over all of them (FFX's) in the same loop. mixed = some neighbour was
// weighted down (the 8x8 average then mixes sources).
struct AffineMoments { m: Moments, full: Moments, mixed: bool };
fn estimateAffineNeighborhoodInGroup(gtid: vec2i) -> AffineMoments {
  var m = Moments(vec3f(0.0), vec3f(0.0));
  var f = Moments(vec3f(0.0), vec3f(0.0));
  var acc = 0.0;
  var full = 0.0;
  let c = wg_ts[gtid.y][gtid.x];
  for (var j = -LOCAL_NEIGHBORHOOD_RADIUS; j <= LOCAL_NEIGHBORHOOD_RADIUS; j++) {
    for (var i = -LOCAL_NEIGHBORHOOD_RADIUS; i <= LOCAL_NEIGHBORHOOD_RADIUS; i++) {
      let q = gtid + vec2i(i, j);
      let radiance = wg_radiance[q.y][q.x];
      let t = wg_ts[q.y][q.x];
      let k = localNeighborhoodKernelWeight(f32(i)) * localNeighborhoodKernelWeight(f32(j));
      let w = k * sampleAffinity(c.x, c.y, t.x, t.y);
      full += k;
      f.mean += radiance * k;
      f.variance += radiance * radiance * k;
      acc += w;
      m.mean += radiance * w;
      m.variance += radiance * radiance * w;
    }
  }
  m.mean /= acc; // the centre has affinity 1 with itself, so acc > 0
  m.variance /= acc;
  m.variance = abs(m.variance - m.mean * m.mean);
  f.mean /= full;
  f.variance /= full;
  f.variance = abs(f.variance - f.mean * f.mean);
  return AffineMoments(m, f, acc < 0.999 * full);
}

@compute @workgroup_size(8, 8)
fn main(@builtin(local_invocation_id) lid: vec3u, @builtin(global_invocation_id) gdid: vec3u) {
  let did = vec2i(gdid.xy);
  var gtid = vec2i(lid.xy);
  let inb = all(gdid.xy < P.renderSize);
  let pd = clampPx(did);
  let history_clip_weight = P.temporalStabilityFactor;
  if ((P.sampleFlags & 4u) != 0u) {
    if (all(lid.xy == vec2u(0u))) { atomicStore(&wg_source_mask, 0u); }
    workgroupBarrier();
  }
  initializeGroupSharedMemory(did, gtid);
  workgroupBarrier();
  let affine = (P.sampleFlags & 4u) != 0u && groupNeedsAffinity(atomicLoad(&wg_source_mask));
  gtid += 4;
  let radiance = wg_radiance[gtid.y][gtid.x];
  // Port addition (P.resolveFlags bit 1, off by default): FFX writes 0 (output and next frame's history)
  // wherever this frame's prefiltered radiance is black. Where black is a sample (a dark environment, a
  // sparse glossy reflection whose rays all missed this frame), that erases the history: keep going instead.
  if (radiance.x + radiance.y + radiance.z < RADIANCE_THRESHOLD && (P.resolveFlags & 1u) == 0u) {
    if (inb) {
      textureStore(o_radiance, did, vec4f(0.0));
      textureStore(o_variance, did, vec4f(0.0));
    }
    return;
  }
  var new_signal = radiance;
  let roughness = toLinearRoughness(textureLoad(t_normrough, pd, 0).w);
  var new_variance = textureLoad(t_variance, pd, 0).x;
  if (isGlossyReflection(roughness)) {
    let num_samples = textureLoad(t_sample_count, pd, 0).x;
    let uv8 = (vec2f(did) + 0.5) / vec2f(roundUp8(P.renderSize));
    var avg_radiance = textureSampleLevel(t_avg_radiance, s_linear, uv8, 0.0).xyz;
    let old_signal = textureLoad(t_reprojected, pd, 0).xyz;
    var ln: Moments;
    if (!affine) {
      ln = estimateLocalNeighborhoodInGroup(gtid);
    } else {
      // port addition: statistics of the centre's own samples; where the 8x8 average mixes in
      // other ones, their local mean stands in for it
      let a = estimateAffineNeighborhoodInGroup(gtid);
      ln = a.m;
      if (a.mixed) {
        if ((P.sampleFlags & 16u) != 0u) {
          // bit 4: centre the boxes on the centre's own samples, but keep FFX's box width
          let w = sqrt(a.full.variance) + length(a.full.mean - avg_radiance);
          ln = Moments(a.m.mean, w * w);
        }
        avg_radiance = a.m.mean;
      }
    }
    // Clip history based on the current local statistics
    let color_std = (sqrt(ln.variance) + length(ln.mean - avg_radiance)) * history_clip_weight * 1.4;
    ln.mean = mix(ln.mean, avg_radiance, vec3f(0.2));
    let radiance_min = ln.mean - color_std;
    let radiance_max = ln.mean + color_std;
    let clipped_old_signal = clipAABB(radiance_min, radiance_max, old_signal);
    let accumulation_speed = 1.0 / max(num_samples, 1.0);
    let weight = 1.0 - accumulation_speed;
    // Blend with average for small sample count
    new_signal = mix(new_signal, avg_radiance, 1.0 / max(num_samples + 1.0, 1.0));
    // Clip outliers
    {
      let rmin = avg_radiance - color_std;
      let rmax = avg_radiance + color_std;
      new_signal = clipAABB(rmin, rmax, new_signal);
    }
    // Blend with history
    new_signal = mix(new_signal, clipped_old_signal, weight);
    new_variance = mix(computeTemporalVariance(new_signal, clipped_old_signal), new_variance, weight);
    if (anyNotFinite3(new_signal) || notFinite(new_variance)) {
      new_signal = vec3f(0.0);
      new_variance = 0.0;
    }
  }
  if (inb) {
    textureStore(o_radiance, did, vec4f(new_signal, new_signal.z));
    textureStore(o_variance, did, vec4f(new_variance));
  }
}
`,ne=272,ze=()=>GPUTextureUsage.STORAGE_BINDING|GPUTextureUsage.TEXTURE_BINDING,E=class{name="ffx-reflections";device;opts;motionVectorScale;timer;width=0;height=0;frame=0;needsReset=!0;params;sampler;noHitSource;layouts={};pipes={};tiledPipes;noCount;depth=[];normRough=[];result=[];finalVariance=[];lastVariance;sampleCount=[];avgRadiance=[];reprojected;reprojVariance;prefiltered;prefilterVariance;constructor(e,t={}){this.device=e,this.opts={temporalStabilityFactor:t.temporalStabilityFactor??.7,roughnessThreshold:t.roughnessThreshold??1,roughnessIsPerceptual:t.roughnessIsPerceptual??!0,missDistance:t.missDistance,currentFrameStatistics:t.currentFrameStatistics??!0,timestamps:t.timestamps??!0,separateHitSources:t.separateHitSources??!1,hitDistanceWeight:t.hitDistanceWeight??0,missesMatchAnySource:t.missesMatchAnySource??!1,keepHistoryOnBlack:t.keepHistoryOnBlack??!1,preserveEnergy:t.preserveEnergy??!0,f16Rounding:t.f16Rounding??"nearest"};let a=t.motionVectorScale??[-.5,.5];this.motionVectorScale=[a[0],a[1]],this.opts.timestamps&&G.supported(e)&&(this.timer=new G(e)),this.params=e.createBuffer({size:ne,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.sampler=e.createSampler({magFilter:"linear",minFilter:"linear",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}),this.noHitSource=e.createTexture({label:"ffx-reflections no hit source",size:[1,1],format:"r32float",usage:GPUTextureUsage.TEXTURE_BINDING}),this.createPipelines()}setOptions(e){for(let[t,a]of Object.entries(e))a!==void 0&&(this.opts[t]=a)}get options(){return{...this.opts}}get gpuTimings(){return this.timer?.timings}get variance(){return this.lastVariance}createPipelines(){let e=this.device,t=GPUShaderStage.COMPUTE,a={binding:0,visibility:t,buffer:{type:"uniform"}},r=(n,f="unfilterable-float")=>({binding:n,visibility:t,texture:{sampleType:f}}),s=(n,f)=>({binding:n,visibility:t,storageTexture:{access:"write-only",format:f}}),o=n=>({binding:n,visibility:t,sampler:{type:"filtering"}});for(let n of["depth","float"])this.layouts[`prepare_${n}`]=e.createBindGroupLayout({label:`ffx-reflections prepare (${n})`,entries:[a,r(1,n==="depth"?"depth":"unfilterable-float"),r(2),r(3),s(4,"r32float"),s(5,"rgba16float")]});this.layouts.reproject=e.createBindGroupLayout({label:"ffx-reflections reproject",entries:[a,r(1),r(2),r(3),r(4),r(5),r(6,"float"),r(7),r(8,"float"),r(9),r(10),o(11),s(12,"rgba16float"),s(13,"r32float"),s(14,"r32float"),s(15,"rgba16float")]}),this.layouts.prefilter=e.createBindGroupLayout({label:"ffx-reflections prefilter",entries:[a,r(1),r(2),r(3),r(4),r(5,"float"),o(6),s(7,"rgba16float"),s(8,"r32float"),r(9),r(10)]}),this.layouts.resolve=e.createBindGroupLayout({label:"ffx-reflections resolve_temporal",entries:[a,r(1),r(2),r(3),r(4),r(5,"float"),r(6),o(7),s(8,"rgba16float"),s(9,"r32float"),r(10),r(11)]}),this.layouts.tiles=e.createBindGroupLayout({label:"ffx-reflections tiles",entries:[0,1].map(n=>({binding:n,visibility:t,buffer:{type:"read-only-storage"}}))});let l=(n,f,h)=>{this.pipes[n]=e.createComputePipeline({label:`ffx-reflections ${n}`,layout:e.createPipelineLayout({bindGroupLayouts:[h]}),compute:{module:e.createShaderModule({label:`ffx-reflections ${n}`,code:te(f,this.opts.f16Rounding)}),entryPoint:"main"}})};l("prepare_depth",ae(!0),this.layouts.prepare_depth),l("prepare_float",ae(!1),this.layouts.prepare_float),l("reproject",ie,this.layouts.reproject),l("prefilter",se,this.layouts.prefilter),l("resolve",oe,this.layouts.resolve)}createTiledPipelines(){let e=this.device,t={};for(let[a,r]of[["reproject",ie],["prefilter",se],["resolve",oe]])t[a]=e.createComputePipeline({label:`ffx-reflections ${a} (tiles)`,layout:e.createPipelineLayout({bindGroupLayouts:[this.layouts[a],this.layouts.tiles]}),compute:{module:e.createShaderModule({label:`ffx-reflections ${a} (tiles)`,code:te(Fe(r),this.opts.f16Rounding)}),entryPoint:"main"}});return this.noCount=e.createBuffer({label:"ffx-reflections no tile count",size:4,usage:GPUBufferUsage.STORAGE,mappedAtCreation:!0}),new Uint32Array(this.noCount.getMappedRange()).fill(4294967295),this.noCount.unmap(),this.tiledPipes=t}configure({width:e,height:t}){this.destroyTargets(),this.width=e,this.height=t;let a=this.device,r=GPUTextureUsage.RENDER_ATTACHMENT,s=(l,n,f=0,h=e,x=t)=>a.createTexture({label:`ffx-reflections ${l}`,size:[h,x],format:n,usage:ze()|r|f}),o=(l,n,f=0,h=e,x=t)=>[s(`${l}0`,n,f,h,x),s(`${l}1`,n,f,h,x)];this.depth=o("depth","r32float"),this.normRough=o("normal+roughness","rgba16float"),this.result=o("result","rgba16float",GPUTextureUsage.COPY_SRC),this.finalVariance=o("variance","r32float"),this.sampleCount=o("sample count","r32float"),this.avgRadiance=o("avg radiance","rgba16float",0,Math.ceil(e/8),Math.ceil(t/8)),this.reprojected=s("reprojected radiance","rgba16float"),this.reprojVariance=s("reproject variance","r32float"),this.prefiltered=s("prefiltered radiance","rgba16float"),this.prefilterVariance=s("prefilter variance","r32float"),this.needsReset=!0,this.frame=0}resetHistory(){this.needsReset=!0}dispatch(e,t,a){if(!this.reprojected)throw new Error("FfxReflectionDenoiser: call configure() before dispatch()");if(!t.roughness)throw new Error("FfxReflectionDenoiser: guides.roughness is required");let{width:r,height:s}=this;for(let[d,k]of[["radiance",e.radiance],["hitDistance",e.hitDistance],["depth",t.depth],["normal",t.normal],["motion",t.motion],["roughness",t.roughness],...e.hitSource?[["hitSource",e.hitSource]]:[]])if(k.width!==r||k.height!==s)throw new Error(`FfxReflectionDenoiser: ${d} is ${k.width}x${k.height}, configured ${r}x${s}`);let o=this.device,l=e.tiles;if(l){for(let d of["listOffset","countOffset","indirectOffset"])if((l[d]??0)%4)throw new Error(`FfxReflectionDenoiser: tiles.${d} must be a multiple of 4`)}let n=l?this.tiledPipes??this.createTiledPipelines():void 0,f=D(a.view),h=D(a.projection),x=ye(D(a.prevProjection),D(a.prevView)),$=new ArrayBuffer(ne),g=new Float32Array($),w=new Uint32Array($);g.set(ee(h),0),g.set(ee(f),16),g.set(x,32),w[48]=r,w[49]=s,g[50]=1/r,g[51]=1/s,g[52]=this.motionVectorScale[0],g[53]=this.motionVectorScale[1],g[54]=1,g[55]=0,w[56]=this.opts.roughnessIsPerceptual?1:0,g[57]=this.opts.temporalStabilityFactor,g[58]=this.opts.roughnessThreshold,g[59]=this.opts.missDistance??a.far,w[60]=l?.count?(l.countOffset??0)/4:0,w[61]=(l?.listOffset??0)/4;let _=this.opts.separateHitSources&&!!e.hitSource,b=this.opts.hitDistanceWeight>0;w[62]=_||b?(_?1:0)|(b?2:0)|4|16|(_&&this.opts.missesMatchAnySource?8:0):0,g[63]=this.opts.hitDistanceWeight,w[64]=(this.opts.keepHistoryOnBlack?1:0)|(this.opts.preserveEnergy?6:0),o.queue.writeBuffer(this.params,0,$);let p=o.createCommandEncoder({label:"ffx-reflections"});if(this.needsReset)for(let d of[...this.sampleCount,...this.avgRadiance,this.reprojected,...this.result,...this.finalVariance,...this.depth,...this.normRough])p.beginRenderPass({colorAttachments:[{view:d.createView(),loadOp:"clear",storeOp:"store",clearValue:[0,0,0,0]}]}).end();let c=this.frame&1,v=c^1,u=d=>d.createView(),T=we(t.depth.format)?"depth":"float",z=T==="depth"?t.depth.createView({aspect:"depth-only"}):t.depth.createView(),L={binding:0,resource:{buffer:this.params}},P=(d,k)=>o.createBindGroup({layout:this.layouts[d],entries:[L,...k.map((H,N)=>({binding:N+1,resource:H}))]}),A=[Math.ceil(r/8),Math.ceil(s/8)],C=l&&o.createBindGroup({layout:this.layouts.tiles,entries:[{binding:0,resource:{buffer:l.list}},{binding:1,resource:{buffer:l.count??this.noCount}}]}),S=(d,k,H,N=!1)=>{let F=p.beginComputePass({label:`ffx-reflections ${d}`,timestampWrites:this.timer?.pass(d)});N&&l&&n?(F.setPipeline(n[k]),F.setBindGroup(0,H),F.setBindGroup(1,C),F.dispatchWorkgroupsIndirect(l.indirect,l.indirectOffset??0)):(F.setPipeline(this.pipes[k]),F.setBindGroup(0,H),F.dispatchWorkgroups(A[0],A[1])),F.end()},R=this.opts.currentFrameStatistics?c:v;this.timer?.begin(),S("prepare",`prepare_${T}`,P(`prepare_${T}`,[z,u(t.normal),u(t.roughness),u(this.depth[c]),u(this.normRough[c])])),S("reproject","reproject",P("reproject",[u(this.depth[c]),u(this.normRough[c]),u(t.motion),u(e.radiance),u(e.hitDistance),u(this.result[v]),u(this.depth[v]),u(this.normRough[v]),u(this.finalVariance[v]),u(this.sampleCount[v]),this.sampler,u(this.reprojected),u(this.reprojVariance),u(this.sampleCount[c]),u(this.avgRadiance[c])]),!0),S("prefilter","prefilter",P("prefilter",[u(this.depth[c]),u(this.normRough[c]),u(e.radiance),u(this.reprojVariance),u(this.avgRadiance[R]),this.sampler,u(this.prefiltered),u(this.prefilterVariance),u(e.hitDistance),u(e.hitSource??this.noHitSource)]),!0),S("resolve_temporal","resolve",P("resolve",[u(this.normRough[c]),u(this.prefiltered),u(this.prefilterVariance),u(this.sampleCount[R]),u(this.avgRadiance[R]),u(this.reprojected),this.sampler,u(this.result[c]),u(this.finalVariance[c]),u(e.hitDistance),u(e.hitSource??this.noHitSource)]),!0);let q=this.timer?.end(p);return o.queue.submit([p.finish()]),q?.(),this.needsReset=!1,this.frame++,this.lastVariance=this.finalVariance[c],this.result[c]}destroyTargets(){for(let e of[...this.depth,...this.normRough,...this.result,...this.finalVariance,...this.sampleCount,...this.avgRadiance])e.destroy();for(let e of[this.reprojected,this.reprojVariance,this.prefiltered,this.prefilterVariance])e?.destroy();this.depth=[],this.normRough=[],this.result=[],this.finalVariance=[],this.sampleCount=[],this.avgRadiance=[],this.lastVariance=void 0,this.reprojected=this.reprojVariance=this.prefiltered=this.prefilterVariance=void 0}dispose(){this.destroyTargets(),this.params.destroy(),this.noCount?.destroy(),this.noHitSource.destroy(),this.timer?.destroy()}},Le=16,Dt=`
struct Params {
  // Current inverse view-projection (jittered when the frame is), positions relative to the
  // current eye.
  invViewProj: mat4x4f,
  // Previous frame's inverse view-projection, positions relative to the CURRENT eye.
  prevInvViewProj: mat4x4f,
  // Linear depth from device depth d: -(x * d + y) / (z * d + w), from the inverse projection.
  linearDepth: vec4f,
  renderSize: vec2u,
  inverseRenderSize: vec2f,
  // guides.motion (NDC delta) -> Capsaicin's uv velocity (current - previous, y down).
  motionScale: vec2f,
  // g_ScreenProbesConstants.cell_size: world size per unit distance of about one probe tile.
  cellSize: f32,
  // FLAG_* below.
  flags: u32,
  // Port addition: the history clip's width in standard deviations (0 = off, Capsaicin as is)
  // and the radius of its spatial neighbourhood.
  clipGamma: f32,
  clipRadius: i32,
  // Port addition: changed regions (world boxes relative to the current eye).
  changeCount: u32,
  _pad0: u32,
  changeBoxes: array<vec4f, ${Le*2}>,  // min, max pairs
};
@group(0) @binding(0) var<uniform> P: Params;

const FLAG_HISTORY_VALID: u32 = 1u;
const FLAG_HINT_IN_ALPHA: u32 = 2u;
const FLAG_REVERSED_DEPTH: u32 = 4u;
const FLAG_NORMALS_UNORM: u32 = 8u;
const FLAG_ALL_CHANGED: u32 = 16u;

// gi_denoiser.hlsl:26
const kGIDenoiser_MaxBlurMask: f32 = 8.0;
// Port addition (changeReset): the history kept inside a changed region, in samples.
const CHANGED_HISTORY_SAMPLES: f32 = 3.0;
// Port addition (historyClamp): the short history's length in samples.
const SHORT_HISTORY_SAMPLES: f32 = 4.0;
const LARGEST_HALF: f32 = 65504.0;

fn luminance(color: vec3f) -> f32 {
  return dot(color, vec3f(0.2126, 0.7152, 0.0722)); // math/color.hlsl:34-37
}

// transformPointProjection(uv, depth, transform) (math/transform.hlsl:94-113).
fn transformPointProjection(uv: vec2f, depth: f32, transform: mat4x4f) -> vec3f {
  let ret = transform * vec4f(2.0 * vec2f(uv.x, 1.0 - uv.y) - 1.0, depth, 1.0);
  return ret.xyz / ret.w;
}

// View-space distance along the view axis (toLinearDepth's role).
fn linearDepth(depth: f32) -> f32 {
  return -(P.linearDepth.x * depth + P.linearDepth.y) / (P.linearDepth.z * depth + P.linearDepth.w);
}

fn clampTexel(st: vec2f) -> vec2i {
  return clamp(vec2i(floor(st * vec2f(P.renderSize))), vec2i(0), vec2i(P.renderSize) - 1);
}

fn atFarPlane(depth: f32) -> bool {
  return select(depth >= 1.0, depth <= 0.0, (P.flags & FLAG_REVERSED_DEPTH) != 0u);
}

// NaN or infinity, by the bits: WGSL lets compilers assume finite maths, so x != x can fold away.
fn isFinite(x: f32) -> bool {
  return (bitcast<u32>(x) & 0x7f800000u) != 0x7f800000u;
}
fn isFinite3(v: vec3f) -> bool {
  return isFinite(v.x) && isFinite(v.y) && isFinite(v.z);
}

// GIDenoiser_RemoveNaNs (gi_denoiser.hlsl:64-91): squashes, saturates and unsquashes, so a NaN
// or infinite value comes out finite (at most 1e4). The non-finite case is explicit (0, what
// HLSL's saturate(NaN) gives) rather than left to saturate.
fn removeNaNs1(c: f32) -> f32 {
  var color = c / (1.0 + c);
  color = select(0.0, color, isFinite(color));
  color = saturate(color);
  return color / max(1.0 - color, 1e-4);
}
fn removeNaNs3(c: vec3f) -> vec3f {
  return vec3f(removeNaNs1(c.x), removeNaNs1(c.y), removeNaNs1(c.z));
}

// The half nearest to value, a tie to the even one (pmndrs/gi's rcNearestHalf, MIT): written
// before every half store, since stores and pack2x16float truncate on some GPUs.
fn nearestHalf(value: f32) -> f32 {
  let clamped = clamp(value, -LARGEST_HALF, LARGEST_HALF);
  let bits = pack2x16float(vec2f(clamped, 0.0)) & 0xffffu;
  let magnitude = abs(clamped);
  let packedMagnitude = abs(unpack2x16float(bits).x);
  if (magnitude == packedMagnitude) {
    return unpack2x16float(bits).x;
  }
  var lower = bits;
  var upper = bits + 1u;
  if (packedMagnitude > magnitude) {
    lower = bits - 1u;
    upper = bits;
  } else if ((bits & 0x7fffu) >= 0x7bffu) {
    return unpack2x16float(bits).x;
  }
  let below = magnitude - abs(unpack2x16float(lower).x);
  let above = abs(unpack2x16float(upper).x) - magnitude;
  let upperIsEven = (upper & 1u) == 0u;
  return unpack2x16float(select(lower, upper, above < below || (above == below && upperIsEven))).x;
}
fn nearestHalf4(v: vec4f) -> vec4f {
  return vec4f(nearestHalf(v.x), nearestHalf(v.y), nearestHalf(v.z), nearestHalf(v.w));
}
`;var qe=1,Ee=2,He=4,De=8;var Ge=`
struct Frame {
  projInv: mat4x4f,      // current clip -> view (unjittered)
  viewInv: mat4x4f,      // current view -> world
  view: mat4x4f,         // world -> current view
  prevView: mat4x4f,     // world -> previous view
  prevProjInv: mat4x4f,  // previous clip -> previous view
  prevViewInv: mat4x4f,  // previous view -> world
  dims: vec2f,
  invDims: vec2f,
  camPos: vec3f,
  near: f32,
  prevCamPos: vec3f,
  far: f32,
  flags: u32,
  frameIndex: u32,
  pad0: f32,
  pad1: f32,
}

const FRAME_RESET = ${qe}u;
const FRAME_HAS_VIEWZ = ${Ee}u;
const FRAME_HAS_MOTIONZ = ${He}u;
const FRAME_HAS_ROUGHNESS = ${De}u;

fn hasFlag(f: u32) -> bool { return (F.flags & f) != 0u; }

fn uvOf(p: vec2i) -> vec2f { return (vec2f(p) + 0.5) * F.invDims; }
// uv (row 0 = top) -> NDC (+y up)
fn ndcOf(uv: vec2f) -> vec2f { return vec2f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0); }

// View-space point on the pixel ray through ndc whose view z is vz (negative in
// front). Two finite points on the ray, so it works for perspective,
// orthographic, reversed-Z and infinite-far projections alike.
fn unprojectZ(projInv: mat4x4f, ndc: vec2f, vz: f32) -> vec3f {
  let a = projInv * vec4f(ndc, 0.3, 1.0);
  let b = projInv * vec4f(ndc, 0.6, 1.0);
  let pa = a.xyz / a.w;
  let pb = b.xyz / b.w;
  let t = (vz - pa.z) / (pb.z - pa.z);
  return pa + (pb - pa) * t;
}

fn luma(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }

fn inside(p: vec2i) -> bool {
  return p.x >= 0 && p.y >= 0 && f32(p.x) < F.dims.x && f32(p.y) < F.dims.y;
}
fn clampPix(p: vec2i) -> vec2i { return clamp(p, vec2i(0), vec2i(F.dims) - 1); }

// ---- packed geometry: linear depth, depth slope, normal, roughness
struct Geo {
  z: f32,        // linear depth = -viewZ (> 0); 0 = sky / no surface
  grad: vec2f,   // dz/dpixel (x right, y down), from the prepass
  n: vec3f,      // world-space unit normal
  rough: f32,    // perceptual roughness
}

fn octWrap(v: vec2f) -> vec2f {
  return (1.0 - abs(v.yx)) * select(vec2f(-1.0), vec2f(1.0), v >= vec2f(0.0));
}
fn octEncode(n: vec3f) -> vec2f {
  var p = n.xy / (abs(n.x) + abs(n.y) + abs(n.z));
  if (n.z < 0.0) { p = octWrap(p); }
  return p;
}
fn octDecode(e: vec2f) -> vec3f {
  var n = vec3f(e, 1.0 - abs(e.x) - abs(e.y));
  let t = max(-n.z, 0.0);
  n = vec3f(n.xy + select(vec2f(t), vec2f(-t), n.xy >= vec2f(0.0)), n.z);
  return normalize(n);
}
// Tap texture (rg32uint, ping-pong): x = linear depth bits, y = octahedral
// normal 12+12 bits | roughness 8 bits. The depth slope is only needed at the
// center pixel, so it lives in its own r32uint (pack2x16float), current frame only.
fn packGeoTap(g: Geo) -> vec2u {
  let e = vec2u(round(clamp(octEncode(g.n) * 0.5 + 0.5, vec2f(0.0), vec2f(1.0)) * 4095.0));
  let r = u32(round(clamp(g.rough, 0.0, 1.0) * 255.0));
  return vec2u(bitcast<u32>(g.z), e.x | (e.y << 12u) | (r << 24u));
}
fn packGrad(g: Geo) -> u32 { return pack2x16float(clamp(g.grad, vec2f(-60000.0), vec2f(60000.0))); }
fn geoTap(t: texture_2d<u32>, p: vec2i) -> Geo {
  let v = textureLoad(t, p, 0).xy;
  var g: Geo;
  g.z = bitcast<f32>(v.x);
  g.n = octDecode(vec2f(f32(v.y & 4095u), f32((v.y >> 12u) & 4095u)) / 4095.0 * 2.0 - 1.0);
  g.rough = f32(v.y >> 24u) / 255.0;
  g.grad = vec2f(0.0);
  return g;
}
`,Me=`
const TAP_OFFS = array<vec2i, 4>(vec2i(0, 0), vec2i(1, 0), vec2i(0, 1), vec2i(1, 1));

// 5-fetch Catmull-Rom on a filterable texture (bilinear taps), uv in [0, 1].
fn sampleCatmullRom(tex: texture_2d<f32>, smp: sampler, uv: vec2f) -> vec4f {
  let pos = uv * F.dims;
  let t1 = floor(pos - 0.5) + 0.5;
  let f = pos - t1;
  let w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  let w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  let w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  let w3 = f * f * (-0.5 + 0.5 * f);
  let w12 = w1 + w2;
  let t0 = (t1 - 1.0) * F.invDims;
  let t3 = (t1 + 2.0) * F.invDims;
  let t12 = (t1 + w2 / w12) * F.invDims;
  var c = textureSampleLevel(tex, smp, vec2f(t12.x, t0.y), 0.0) * (w12.x * w0.y);
  c += textureSampleLevel(tex, smp, vec2f(t0.x, t12.y), 0.0) * (w0.x * w12.y);
  c += textureSampleLevel(tex, smp, t12, 0.0) * (w12.x * w12.y);
  c += textureSampleLevel(tex, smp, vec2f(t3.x, t12.y), 0.0) * (w3.x * w12.y);
  c += textureSampleLevel(tex, smp, vec2f(t12.x, t3.y), 0.0) * (w12.x * w3.y);
  let wsum = w12.x * w0.y + w0.x * w12.y + w12.x * w12.y + w3.x * w12.y + w12.x * w3.y;
  return c / wsum;
}
`;var Mt=`
struct Reproj {
  prevUV: vec2f,
  base: vec2i,       // top-left texel of the 2x2 footprint
  w: vec4f,          // bilinear x validity, taps (0,0) (1,0) (0,1) (1,1); not normalized
  bil: vec4f,        // bilinear weights alone
  valid: vec4f,      // per-tap validity (0 / 1)
  sumW: f32,
  allValid: bool,    // all four taps valid (Catmull-Rom allowed)
  expPrev: vec3f,    // expected previous view-space position of this surface point
  world: vec3f,      // current world position
}

// Expected position of pixel p's surface point in the previous frame's view
// space, from NDC motion (+ optional 2.5D motion z).
fn expectedPrev(p: vec2i, g: Geo, prevUV: vec2f, world: vec3f) -> vec3f {
  var prevVz: f32;
  if (hasFlag(FRAME_HAS_MOTIONZ)) {
    prevVz = -g.z + textureLoad(motionZTex, p, 0).r;
  } else {
    prevVz = (F.prevView * vec4f(world, 1.0)).z;
  }
  return unprojectZ(F.prevProjInv, ndcOf(prevUV), prevVz);
}

// Per-tap test (SPEC C-7): distance of the expected point to the previous
// surface plane at tap q, with the pairwise-averaged normal, relative to the
// view distance; backfacing taps rejected; plus SVGF's normal-agreement test.
fn tapValid(q: vec2i, g: Geo, expPrev: vec3f, planeTol: f32, normalTol: f32) -> bool {
  if (!inside(q)) { return false; }
  let gq = geoTap(geoPrev, q);
  if (gq.z <= 0.0) { return false; }
  let ndn = dot(g.n, gq.n);
  if (ndn <= 0.0 || ndn < normalTol) { return false; }
  let Q = unprojectZ(F.prevProjInv, ndcOf(uvOf(q)), -gq.z);
  let nAvg = normalize((F.prevView * vec4f(g.n + gq.n, 0.0)).xyz);
  return abs(dot(nAvg, Q - expPrev)) <= planeTol * length(expPrev);
}

fn reproject(p: vec2i, g: Geo, planeTol: f32, normalTol: f32) -> Reproj {
  var r: Reproj;
  let uv = uvOf(p);
  let mv = textureLoad(motionTex, p, 0).xy;   // NDC delta, current - previous, +y up
  r.prevUV = uv - vec2f(mv.x, -mv.y) * 0.5;
  let viewPos = unprojectZ(F.projInv, ndcOf(uv), -g.z);
  r.world = (F.viewInv * vec4f(viewPos, 1.0)).xyz;
  r.expPrev = expectedPrev(p, g, r.prevUV, r.world);
  let pp = r.prevUV * F.dims - 0.5;
  r.base = vec2i(floor(pp));
  let f = pp - floor(pp);
  let bil = vec4f((1.0 - f.x) * (1.0 - f.y), f.x * (1.0 - f.y), (1.0 - f.x) * f.y, f.x * f.y);
  var valid = vec4f(0.0);
  if (tapValid(r.base, g, r.expPrev, planeTol, normalTol)) { valid.x = 1.0; }
  if (tapValid(r.base + vec2i(1, 0), g, r.expPrev, planeTol, normalTol)) { valid.y = 1.0; }
  if (tapValid(r.base + vec2i(0, 1), g, r.expPrev, planeTol, normalTol)) { valid.z = 1.0; }
  if (tapValid(r.base + vec2i(1, 1), g, r.expPrev, planeTol, normalTol)) { valid.w = 1.0; }
  r.w = bil * valid;
  r.bil = bil;
  r.valid = valid;
  r.sumW = r.w.x + r.w.y + r.w.z + r.w.w;
  r.allValid = all(valid > vec4f(0.5));
  return r;
}

${Me}
`,Oe=1,Ne=2,Ie=4;var Ot=`
struct CovParams {
  flags: u32,
  frames: f32,     // coverage history cap (frames - 1)
  radius: f32,     // coverage blur radius in pixels at roughness 1, young history
  rot: f32,        // per-frame rotation offset in [0, 1)
  res: f32,        // height / 1080
  pad0: f32, pad1: f32, pad2: f32,
}
const CV_ALPHA = ${Oe}u;
const CV_HAS_HIT = ${Ne}u;
const CV_DIFFUSE = ${Ie}u;
`;var je=1,Be=2,Ue=4,We=8,Ve=16,Ye=32;var Xe=`
struct Params {
  alpha: f32, momentsAlpha: f32, maxHistory: f32, planeTol: f32,
  normalTol: f32, sigmaZ: f32, sigmaN: f32, sigmaL: f32,
  rampFrames: f32, varBoost: f32, specScale: f32, specKappa: f32,
  lobeFraction: f32, gradNoiseK: f32, radiusScale: f32, flags: u32,
  gradRadius: i32, gradDown: i32, gradDims: vec2i,
  varRadius: i32, lumFloor: f32, pad1: i32, pad2: i32,
}
const P_CATMULL = ${je}u;
const P_ANTILAG = ${Be}u;
const P_REMODULATE = ${Ue}u;
const P_GRADIENT_INPUT = ${We}u;
const P_KERNEL_BOX3 = ${Ve}u;
const P_VAR_OF_MEAN = ${Ye}u;
fn finite3(c: vec3f) -> vec3f {
  let b = bitcast<vec3u>(c) & vec3u(0x7f800000u);
  return select(c, vec3f(0.0), b == vec3u(0x7f800000u));
}
`;var Ze=new Float32Array(1);new Uint32Array(Ze.buffer);var Ke=1,Qe=2,Je=4,et=8,tt=16,rt=32,at=64;var Nt=`
struct RFrame {
  proj: mat4x4f,     // current projection (unjittered), view -> clip
  unp: vec4f,        // 1/P0, 1/P5, P8, P9   (view position from linear depth)
  unp2: vec4f,       // P12, P13, ortho (0/1), 2/(P5 H) (world size of a pixel per unit depth)
  rot: f32,          // golden-ratio rotation offset of this frame (SPEC D3b)
  pad0: f32, pad1: f32, pad2: f32,
  prevProj: mat4x4f, // previous projection (unjittered), previous view -> clip (virtual motion, R-9)
  prevUnp: vec4f,    // 1/P0, 1/P5, P8, P9 of the previous projection
}
struct RParams {
  hitA: f32, hitB: f32, maxRadiance: f32, preRadius: f32,
  maxRadius: f32, minRadius: f32, aCap: f32, aFast: f32,
  aFix: f32, fixTol: f32, fixMinWeight: f32, fireflyK: f32,
  lagGamma: f32, lagEMax: f32, lagHitTol: f32, stabFrames: f32,
  stabGammaLo: f32, stabGammaHi: f32, stabBeta: f32, planeTol: f32,
  geoTolLo: f32, geoTolHi: f32, normalTight: f32, lobeFraction: f32,
  postLo: f32, postHi: f32, postDelta: f32, hitTolLo: f32,
  hitTolHi: f32, hitTolTight: f32, specScale: f32, flags: u32,
  lagCurSigma: f32, lagCurHitTol: f32, lagStdErr: f32, virtGamma: f32,
  virtAngle: f32, virtHitLo: f32, virtHitHi: f32, specMinRadius: f32,
  virtCurv: f32, virtWiden: f32, detRough: f32, specCentre: f32,
  elong: f32, occClamp: f32, pad7: f32, pad8: f32,
}
const RP_HAS_HIT = ${Ke}u;
const RP_REMODULATE = ${Qe}u;
const RP_NO_ANTILAG = ${Je}u;
const RP_NO_FIREFLY = ${et}u;
const RP_NO_HISTORY_FIX = ${tt}u;
const RP_NO_STABILIZE = ${rt}u;
const RP_NO_VIRTUAL = ${at}u;
`;var It=`
fn catmullRomLoad1(tex: texture_2d<f32>, uv: vec2f) -> f32 {
  let pos = uv * F.dims - 0.5;
  let t1 = floor(pos);
  let f = pos - t1;
  let w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  let w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  let w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  let w3 = f * f * (-0.5 + 0.5 * f);
  let b = vec2i(t1) - 1;
  ${[0,1,2,3].map(i=>`let r${i} = ${[0,1,2,3].map(e=>`textureLoad(tex, clampPix(b + vec2i(${e}, ${i})), 0).r * w${e}.x`).join(" + ")};`).join(`
  `)}
  return r0 * w0.y + r1 * w1.y + r2 * w2.y + r3 * w3.y;
}
`;var jt=Array.from({length:16},(i,e)=>{let t=Math.sqrt((e+.5)/16),a=e*2.399963229728653;return[t*Math.cos(a),t*Math.sin(a)]});var it="return vec4u(pack2x16float(y.xy), pack2x16float(y.zw), pack2x16float(c.xy), pack2x16float(c.zw));";var st=`
// y = (a, b.x, b.y, b.z) of the luma, c = (Co, Cg, s0, s1)
struct SH { y: vec4f, c: vec4f }
fn shUnpack(u: vec4u) -> SH {
  return SH(vec4f(unpack2x16float(u.x), unpack2x16float(u.y)), vec4f(unpack2x16float(u.z), unpack2x16float(u.w)));
}
fn shClampH(v: vec4f) -> vec4f { return clamp(v, vec4f(-65504.0), vec4f(65504.0)); }
fn shPack(p: SH) -> vec4u {
  let y = shClampH(p.y);
  let c = shClampH(p.c);
  ${it}
}
fn shFinite4(v: vec4f) -> vec4f {
  let b = bitcast<vec4u>(v) & vec4u(0x7f800000u);
  return select(v, vec4f(0.0), b == vec4u(0x7f800000u));
}
// Malvar & Sullivan 2003
fn rgbToYCoCg(c: vec3f) -> vec3f {
  return vec3f(0.25 * c.r + 0.5 * c.g + 0.25 * c.b, 0.5 * c.r - 0.5 * c.b, -0.25 * c.r + 0.5 * c.g - 0.25 * c.b);
}
fn yCoCgToRgb(y: f32, co: f32, cg: f32) -> vec3f { return vec3f(y + co - cg, y + cg, y - co - cg); }
// Y(n) = a + b.n
fn shEval(y: vec4f, n: vec3f) -> f32 { return y.x + dot(y.yzw, n); }
// Rec. 709 luminance of RGB(Y(n), Co, Cg), clamped at 0 (SPEC M7-5):
// 0.2126 R + 0.7152 G + 0.0722 B = Y + 0.1404 Co + 0.4304 Cg
fn shLum(p: SH, n: vec3f) -> f32 { return max(shEval(p.y, n) + 0.1404 * p.c.x + 0.4304 * p.c.y, 0.0); }
`;var ot=`
fn shOutputPayload(p: SH, ng: vec3f, guardK: f32) -> SH {
  let yg = shEval(p.y, ng);
  let bl = length(p.y.yzw);
  let b = p.y.yzw * min(1.0, guardK * max(yg, 0.0) / max(bl, 1e-6));
  let a = yg - dot(b, ng);
  let inv = 1.0 / max(yg, 1e-4);
  return SH(vec4f(a, b), vec4f(clamp(p.c.x * inv, -2.0, 2.0), clamp(p.c.y * inv, -2.0, 2.0), yg, 0.0));
}
// Y of the ambient + one light model: A + I max(0, n.d); I = 2|b|, A = max(a - |b|/2, 0)
fn shSharpY(y: vec4f, n: vec3f) -> f32 {
  let bl = length(y.yzw);
  let d = y.yzw / max(bl, 1e-12);
  return max(y.x - 0.5 * bl, 0.0) + 2.0 * bl * max(dot(n, d), 0.0);
}
fn shResolveY(p: SH, nd: vec3f, sharpen: f32, ng: vec3f) -> f32 {
  var y = max(shEval(p.y, nd), 0.0);
  if (sharpen > 0.0) {
    let yg = max(p.c.z, 0.0);
    let ys = shSharpY(p.y, nd) * yg / max(shSharpY(p.y, ng), 1e-4);
    y = mix(y, ys, sharpen);
  }
  return y;
}
fn shResolveDiffuse(p: SH, nd: vec3f, sharpen: f32, ng: vec3f) -> vec3f {
  let y = shResolveY(p, nd, sharpen, ng);
  return max(yCoCgToRgb(y, y * p.c.x, y * p.c.y), vec3f(0.0));
}

// Specular dominant direction (SPEC R-2: Lagarde & de Rousiers 2014, simple fit, with GGX alpha = r^2).
fn shDominantDir(n: vec3f, v: vec3f, rough: f32) -> vec3f {
  let a = rough * rough;
  let f = (1.0 - a) * (sqrt(1.0 - a) + a);
  return normalize(mix(n, reflect(-v, n), f));
}
// Integral over the sphere of the product of two spherical Gaussians mu exp(lambda (w.p - 1)).
fn shSgInner(p1: vec3f, l1: f32, m1: f32, p2: vec3f, l2: f32, m2: f32) -> f32 {
  let lm = length(l1 * p1 + l2 * p2);
  return 6.2831853 * m1 * m2 * exp(lm - l1 - l2) * (1.0 - exp(-2.0 * lm)) / max(lm, 1e-4);
}
// Amplitude of a unit-integral SG of sharpness lambda.
fn shSgNorm(l: f32) -> f32 { return l / (6.2831853 * (1.0 - exp(-2.0 * l))); }
// Response of the specular lobe of normal n to the payload's lighting model (ambient + one SG light of
// sharpness lightSharp carrying the clamped-cosine light's power I = 2|b|): the GGX NDF as an SG of
// sharpness 2/alpha^2 warped to the reflection direction (sharpness / (4 |n.v|); Pettineo's SG series
// part 4, after Wang et al. 2009), normalized to unit integral (the ratio only needs the shape).
fn shSpecResponse(y: vec4f, n: vec3f, v: vec3f, alpha: f32, lightSharp: f32) -> f32 {
  let bl = length(y.yzw);
  let d = y.yzw / max(bl, 1e-12);
  let amb = max(y.x - 0.5 * bl, 0.0);
  let ml = 2.0 * bl * shSgNorm(lightSharp);
  let r = reflect(-v, n);
  let lw = clamp(2.0 / max(alpha * alpha, 1e-6) / (4.0 * max(abs(dot(n, v)), 1e-3)), 1e-3, 1e5);
  return amb + shSgInner(r, lw, shSgNorm(lw), d, lightSharp, ml);
}
// Specular ratio resolve (SPEC M7-10, our design): the plain value at the guide normal (Y_g, from the
// output payload) times the detail / guide ratio of the lobe responses, clamped to [0, rhoMax] and
// faded to 1 below roughness fadeR (L1 carries nothing at mirror scales).
fn shResolveSpecular(p: SH, nd: vec3f, ng: vec3f, v: vec3f, rough: f32, lightSharp: f32, rhoMax: f32, fadeR: f32) -> vec3f {
  let alpha = max(rough * rough, 1e-3);
  let rd = shSpecResponse(p.y, nd, v, alpha, lightSharp);
  let rg = shSpecResponse(p.y, ng, v, alpha, lightSharp);
  var ratio = clamp(rd / max(rg, 1e-8), 0.0, rhoMax);
  if (lightSharp <= 0.0) {   // 'l1' variant: the payload itself at the two dominant directions
    ratio = clamp(max(shEval(p.y, shDominantDir(nd, v, rough)), 0.0) / max(shEval(p.y, shDominantDir(ng, v, rough)), 1e-6), 0.0, rhoMax);
  }
  ratio = mix(1.0, ratio, smoothstep(0.5 * fadeR, fadeR, rough));
  let y = max(p.c.z, 0.0) * ratio;
  return max(yCoCgToRgb(y, y * p.c.x, y * p.c.y), vec3f(0.0));
}
`,nt=st+ot,Bt=Xe.replace("varRadius: i32, lumFloor: f32, pad1: i32, pad2: i32,",`varRadius: i32, shGuard: f32, shSharpen: f32, shFlags: u32,
  shLightSharp: f32, shRhoMax: f32, shFadeR: f32, shPad: f32,
  shDetailPow: f32, shX1: f32, lumFloor: f32, shX3: f32,`);var lt=1,ut=2,ct=4,dt=8,ft=16,pt=32,ht=64,mt=128,gt=256,vt=1,xt=2,yt=4,wt=8;var _t=`  trEps: f32, trMaxN: f32, trFlags: u32, trClampSigma: f32,
  trClampFloor: f32, q7: f32, q8: f32, q9: f32,
`,I=`
struct ShadowParams {
  proj: mat4x4f,         // current unjittered projection (view -> clip)
  A0: vec3f, lightSize: f32,      // view-space point of pixel q at linear depth z:
  Ax: vec3f, maxHistory: f32,     //   X(q, z) = A0 + Ax*q.x + Ay*q.y + z*(B0 + Bx*q.x + By*q.y)
  Ay: vec3f, clampSigma: f32,     //   (q in pixels, centre = p + 0.5)
  B0: vec3f, clampFloor: f32,
  Bx: vec3f, planeTol: f32,
  By: vec3f, radiusScale: f32,
  light: vec3f, antiLag: f32,     // world position (sphere) or unit direction toward the light
  pixScale: f32, pixOrtho: f32, minRadiusPx: f32, maxRadiusPx: f32,
  flags: u32, maxWHistory: f32, geoTol: f32, normalCos: f32,
  noiseScale: f32, anisoMax: f32, tilesX: u32, tilesY: u32,
  antiLagHistory: f32, freshBoost: f32, youngMean: f32, youngMinPx: f32,
  terminatorPx: f32, historyScale: f32, minHistory: f32, historyShrink: f32,
  PA0: vec3f, youngFrames: f32,   // the same affine form for the previous frame's projection
  PAx: vec3f, noiseBlend: f32,
  PAy: vec3f, noiseYoung: f32,
  PB0: vec3f, youngTaper: f32,
  PBx: vec3f, pass1Phase: f32,
  PBy: vec3f, youngBase: f32,   // history A channel = A + youngBase x (young frames left), see temporal
  clampMinTaps: f32, clampEdgePx: f32, rotationStep: f32, stabilize: f32,
  stabilizeBox: f32, stabilizeAntiLag: f32, stabilizeYoung: f32, noiseCap: f32,
  snapHardPx: f32, q4: f32, q5: f32, q6: f32,
}
// history length A from the history's A channel (strips the young-frames counter)
fn histA(z: f32) -> f32 { return z - SP.youngBase * floor(z / SP.youngBase); }
fn spFlag(f: u32) -> bool { return (SP.flags & f) != 0u; }
const SF_SPHERE = ${lt}u;
const SF_NOISE = ${ut}u;
const SF_ANISO = ${ct}u;
const SF_NO_SKIP = ${dt}u;
const SF_MERGE_MIN = ${ft}u;
const SF_HAS_HIT = ${pt}u;
const SF_CATMULL = ${ht}u;
const SF_SNAP = ${mt}u;
const SF_SNAP_CHANGE = ${gt}u;
const G_INF = 0x7f800000u;   // +inf bits: "no occluder estimate"
`;function bt(i){return i?I.replace(`q6: f32,
}`,`q6: f32,
${_t}}`)+`fn trFlag(f: u32) -> bool { return (SP.trFlags & f) != 0u; }
const TR_HAS_T = ${vt}u;
const TR_HAS_HIT = ${xt}u;
const TR_OWN_GATE = ${yt}u;
const TR_OWN_ANTILAG = ${wt}u;
fn min3(v: vec3f) -> f32 { return min(v.x, min(v.y, v.z)); }
fn max3(v: vec3f) -> f32 { return max(v.x, max(v.y, v.z)); }
`:I}function $t(i=!1){return`
${bt(i)}
@group(0) @binding(0) var<uniform> SP: ShadowParams;
@group(0) @binding(1) var<storage, read> tileStats: array<vec2u>;
@group(0) @binding(2) var<storage, read_write> tileMinG: array<u32>;
@group(0) @binding(3) var<storage, read_write> args: array<atomic<u32>>;   // [count, 1, 1]
@group(0) @binding(4) var<storage, read_write> list: array<u32>;
@group(0) @binding(5) var<storage, read_write> activeTile: array<u32>;   // 1 = in the list (stabilize's box source)
${i?`@group(0) @binding(6) var<storage, read_write> listTau: array<u32>;   // tau tiles (args[4..7]); list = v-only tiles
`:""}
@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) gid: vec3u) {
  if (gid.x >= SP.tilesX || gid.y >= SP.tilesY) { return; }
  var minG = G_INF;
  var fl = 0u;
  for (var dy = -1; dy <= 1; dy++) {
    for (var dx = -1; dx <= 1; dx++) {
      let t = vec2i(gid.xy) + vec2i(dx, dy);
      if (t.x < 0 || t.y < 0 || u32(t.x) >= SP.tilesX || u32(t.y) >= SP.tilesY) { continue; }
      let s = tileStats[u32(t.y) * SP.tilesX + u32(t.x)];
      minG = min(minG, s.x);
      fl |= s.y;
    }
  }
  let idx = gid.y * SP.tilesX + gid.x;
  tileMinG[idx] = minG;
  // penumbra in the 3x3 tiles: a fractional history, or raw samples that disagree
  let isActive = (fl & 1u) != 0u || (fl & 6u) == 6u || spFlag(SF_NO_SKIP);
${i?`  // tau tiles (M8-5): lit samples both attenuated and clear in the 3x3 tiles, or tau differs from raw T
  let isTr = (fl & 24u) == 24u || (fl & 32u) != 0u;
  activeTile[idx] = select(0u, 1u, isActive) | select(0u, 2u, isTr);
  // two indirect lists: v-only tiles run the opaque passes as they are, tau tiles the colour variants
  if (isTr) {
    let k = atomicAdd(&args[4], 1u);
    listTau[k] = idx;
  } else if (isActive) {`:`  activeTile[idx] = select(0u, 1u, isActive);
  if (isActive) {`}
    let k = atomicAdd(&args[0], 1u);
    list[k] = idx;
  }
}
`}var Ut=$t(!1);var Wt=`
${Ge}
${I}
@group(0) @binding(0) var<uniform> F: Frame;
@group(0) @binding(1) var<uniform> SP: ShadowParams;
@group(0) @binding(2) var curTex: texture_2d<f32>;     // this frame's spatial output (penumbra tiles)
@group(0) @binding(3) var boxTex: texture_2d<f32>;     // T: the unfiltered copy in tiles the spatial passes skipped
@group(0) @binding(4) var prevTex: texture_2d<f32>;    // last frame's final output
@group(0) @binding(5) var motionTex: texture_2d<f32>;
@group(0) @binding(6) var histCur: texture_2d<f32>;    // this frame's temporal history (A: 0 = no valid history)
@group(0) @binding(7) var<storage, read> list: array<u32>;
@group(0) @binding(8) var<storage, read> activeTile: array<u32>;
@group(0) @binding(9) var outTex: texture_storage_2d<r32float, write>;   // final output (other tiles: the unfiltered copy)

var<workgroup> sC: array<f32, 100>;   // 10x10: 8x8 tile + 1-px halo of the spatial output

@compute @workgroup_size(8, 8)
fn main(@builtin(local_invocation_id) lid: vec3u, @builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wid: vec3u) {
  // indirect over the penumbra tiles (as the spatial passes); elsewhere the final output already holds
  // the temporal pass's unfiltered copy, which the box clamp would pass through unchanged
  let tile = list[wid.x];
  let t0 = vec2i(i32((tile % SP.tilesX) * 8u), i32((tile / SP.tilesX) * 8u));
  let base = t0 - 1;
  for (var i = li; i < 100u; i += 64u) {
    let q = clampPix(base + vec2i(i32(i % 10u), i32(i / 10u)));
    // halo pixels in tiles the spatial passes skipped: T holds their (exact) unfiltered value there
    if (activeTile[u32(q.y / 8) * SP.tilesX + u32(q.x / 8)] != 0u) { sC[i] = textureLoad(curTex, q, 0).r; }
    else { sC[i] = textureLoad(boxTex, q, 0).r; }
  }
  workgroupBarrier();
  let p = t0 + vec2i(lid.xy);
  if (!inside(p)) { return; }
  let cur = textureLoad(curTex, p, 0).r;
  var lo = cur;
  var hi = cur;
  for (var dy = 0u; dy < 3u; dy++) {
    for (var dx = 0u; dx < 3u; dx++) {
      let v = sC[(lid.y + dy) * 10u + lid.x + dx];
      lo = min(lo, v);
      hi = max(hi, v);
    }
  }
  var v = cur;
  let A = histA(textureLoad(histCur, p, 0).z);
  if (!hasFlag(FRAME_RESET) && A > 0.5) {
    let mv = textureLoad(motionTex, p, 0).xy;
    let pp = (uvOf(p) - vec2f(mv.x, -mv.y) * 0.5) * F.dims - 0.5;
    let b = vec2i(floor(pp));
    let f = pp - floor(pp);
    let h = mix(mix(textureLoad(prevTex, clampPix(b), 0).r, textureLoad(prevTex, clampPix(b + vec2i(1, 0)), 0).r, f.x),
                mix(textureLoad(prevTex, clampPix(b + vec2i(0, 1)), 0).r, textureLoad(prevTex, clampPix(b + vec2i(1, 1)), 0).r, f.x), f.y);
    // only where the 3x3 range is narrow (wide, smooth penumbrae, where the boil is): at sharp edges
    // the range spans the step, the clamp holds nothing back and resampling would blur the edge
    var a = mix(SP.stabilize, 1.0, saturate((hi - lo - SP.stabilizeBox) / max(SP.stabilizeBox, 1e-4)));
    let hc = clamp(h, lo, hi);
    // anti-lag: a history the box had to move (stabilizeAntiLag), or a short temporal history (anti-lag
    // restarts of the temporal pass mark changing penumbrae; stabilizeYoung), takes more of this frame
    a = max(a, saturate(abs(hc - h) * SP.stabilizeAntiLag));
    if (SP.stabilizeYoung > 0.0) { a = max(a, saturate(1.0 - A / SP.stabilizeYoung)); }
    v = mix(hc, cur, a);
  }
  textureStore(outTex, p, vec4f(v, 0.0, 0.0, 0.0));
}
`;var Vt=`
${nt}
struct RP { sharpen: f32, pad0: f32, pad1: f32, pad2: f32 }
@group(0) @binding(0) var<uniform> R: RP;
@group(0) @binding(1) var payload: texture_2d<u32>;
@group(0) @binding(2) var detailN: texture_2d<f32>;
@group(0) @binding(3) var guideN: texture_2d<f32>;
@group(0) @binding(4) var outRgb: texture_storage_2d<rgba16float, write>;
fn unit(v: vec3f) -> vec3f { return v / max(length(v), 1e-6); }
@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) gid: vec3u) {
  let dims = textureDimensions(outRgb);
  if (any(gid.xy >= dims)) { return; }
  let p = vec2i(gid.xy);
  let sh = shUnpack(textureLoad(payload, p, 0));
  let nd = unit(textureLoad(detailN, p, 0).xyz);
  let ng = unit(textureLoad(guideN, p, 0).xyz);
  textureStore(outRgb, p, vec4f(shResolveDiffuse(sh, nd, R.sharpen, ng), 1.0));
}
`;var ue=i=>i.backend;function Pt(i){let e=ue(i)?.device;if(!e)throw new Error("denoiser/three: renderer is not initialized or not backed by WebGPU");return e}function le(i,e){let t=ue(i).get(e)?.texture;if(!t)throw new Error(`denoiser/three: texture "${e.name||e.uuid}" has no GPU allocation yet \u2014 render to it or call renderer.initTexture() first`);return t}function St(i,e,t,a){let r=i.elements,s=e.elements,o=s[15]===1,l=o?(s[12]-r[12])*t/2:(r[8]-s[8])*t/2,n=o?(r[13]-s[13])*a/2:(s[9]-r[9])*a/2;return!(Math.hypot(l,n)>1e-4)||Math.max(Math.abs(l),Math.abs(n))>1.5?[0,0]:[l,n]}var B=class{prevView=new Float32Array(16);prevProjection=new Float32Array(16);hasPrev=!1;update(e,t={}){e.updateMatrixWorld();let a=Float32Array.from(e.matrixWorldInverse.elements),r=Float32Array.from((t.unjitteredProjection??e.projectionMatrix).elements),s=e.near??.1,o=e.far??1e3,l=e.matrixWorld.elements,n={view:a,projection:r,prevView:this.hasPrev?this.prevView.slice():a,prevProjection:this.hasPrev?this.prevProjection.slice():r,jitter:t.jitter??[0,0],near:s,far:o,position:[l[12],l[13],l[14]],reversedDepth:e.reversedDepth??!1};return this.prevView.set(a),this.prevProjection.set(r),this.hasPrev=!0,n}reset(){this.hasPrev=!1}};function Tt(i){return i?i.isTexture?i:i.value?.isTexture?i.value:i.renderTarget?.texture??i.passNode?.renderTarget?.texture??null:null}var U=class extends y.Node{isTemporalDenoiseNode=!0;enabled=!0;create;inputNodes;guideNodes;camera;options;cameraHistory=new B;outputCount;_renderer=null;_denoiser=null;_outputs;_outputNodes;_blit=null;_width=0;_height=0;_needsReset=!0;_warned=!1;constructor(e,t,a,r,s={},o=1){super("vec4"),this.create=e,this.inputNodes=t,this.guideNodes=a,this.camera=r,this.options=s,this.outputCount=o,this._outputs=new Array(o).fill(null),this._outputNodes=new Array(o).fill(null),this.updateBeforeType=y.NodeUpdateType.FRAME}get denoiser(){return this._denoiser}resetHistory(){this._needsReset=!0}setup(e){let t=e.renderer;this._renderer=t,this._denoiser??=this.create(Pt(t));let a=e.getNodeProperties(this);for(let[r,s]of Object.entries(this.inputNodes))s&&(a[`input_${r}`]=s);for(let[r,s]of Object.entries(this.guideNodes))s&&(a[`guide_${r}`]=s);return this.getOutputNode(0)}get outputTexture(){return this.getOutputTexture(0)}get _output(){return this._outputs[0]}getOutputTexture(e){if(e<0||e>=this.outputCount)throw new Error(`denoiser/three: output ${e} out of range (${this.outputCount})`);return this._outputs[e]??=this._makeOutput(1,1,e)}getOutputNode(e){return this._outputNodes[e]??=(0,m.passTexture)(this,this.getOutputTexture(e))}dispatchDenoiser(e,t,a,r){return[e.dispatch(t,a,r)]}_makeOutput(e,t,a=0){let r=new y.StorageTexture(e,t);return r.name=`${this._denoiser?.name??"temporal-denoise"}-output${a||""}`,r.type=y.HalfFloatType,r.format=y.RGBAFormat,r.colorSpace=y.NoColorSpace,r.minFilter=r.magFilter=y.LinearFilter,r.generateMipmaps=!1,r}_allocateOutputs(e,t){for(let a=0;a<this.outputCount;a++){let r=this._outputs[a]??(this._outputs[a]=this._makeOutput(e,t,a));r.setSize(e,t),this._renderer.initTexture(r)}this._blit?.clear()}_projection(){if(this.options.unjitteredProjection)return this.options.unjitteredProjection();let e=this.camera;if(this.options.ignoreViewOffset===!1||!e.view?.enabled||!e.updateProjectionMatrix)return;e.view.enabled=!1,e.updateProjectionMatrix();let t=e.projectionMatrix.clone();return e.view.enabled=!0,e.updateProjectionMatrix(),t}_gpu(e,t){let a=Tt(e);if(!a)return null;try{return le(this._renderer,a)}catch(r){return this._warned||(this._warned=!0,console.warn(`denoiser/three: ${t} has no GPU texture yet (${r.message})`)),null}}updateBefore(e){let t=this._renderer,a=this._denoiser;if(!t||!a)return;if(!this.enabled){this._needsReset=!0;return}let r=this._gpu(this.guideNodes.depth,"depth"),s=this._gpu(this.guideNodes.normal,"normal"),o=this._gpu(this.guideNodes.motion,"motion");if(!r||!s||!o)return;let l={depth:r,normal:s,motion:o};if(this.guideNodes.roughness){let p=this._gpu(this.guideNodes.roughness,"roughness");if(!p)return;l.roughness=p}for(let p of["albedo","viewZ","motionZ"]){if(!this.guideNodes[p])continue;let c=this._gpu(this.guideNodes[p],p);if(!c)return;l[p]=c}let n={};for(let[p,c]of Object.entries(this.inputNodes)){if(!c)continue;let v=this._gpu(c,`input "${p}"`);if(!v)return;n[p]=v}let f=r.width,h=r.height;(f!==this._width||h!==this._height)&&(a.configure({width:f,height:h}),this._width=f,this._height=h,this.cameraHistory.reset(),this._allocateOutputs(f,h),this._needsReset=!1),this._needsReset&&(a.resetHistory(),this.cameraHistory.reset(),this._needsReset=!1);let x=this._projection(),$=this.options.jitter?.()??(x?St(this.camera.projectionMatrix,x,f,h):void 0),g=this.cameraHistory.update(this.camera,{unjitteredProjection:x,jitter:$}),w=this.dispatchDenoiser(a,n,l,g),_=a.device,b=_.createCommandEncoder({label:`${a.name} output copy`});for(let p=0;p<this.outputCount;p++){let c=w[p];if(!c)continue;let v=le(t,this.getOutputTexture(p));c.format===v.format&&c.usage&GPUTextureUsage.COPY_SRC?b.copyTextureToTexture({texture:c},{texture:v},{width:f,height:h}):(this._blit??=new W(_)).record(b,c,v)}_.queue.submit([b.finish()]),this.options.onDispatch?.(a)}dispose(){this._denoiser?.dispose(),this._denoiser=null;for(let e of this._outputs)e?.dispose();this._outputs.fill(null),this._outputNodes.fill(null),this._blit?.clear(),this._blit=null,super.dispose()}};function Rt(i){return(0,m.nodeObject)(i)}var W=class{device;layout;pipeline;groups=new Map;constructor(e){this.device=e,this.layout=e.createBindGroupLayout({label:"denoiser/three output blit",entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,texture:{sampleType:"unfilterable-float"}},{binding:1,visibility:GPUShaderStage.COMPUTE,storageTexture:{access:"write-only",format:"rgba16float"}}]}),this.pipeline=e.createComputePipeline({label:"denoiser/three output blit",layout:e.createPipelineLayout({bindGroupLayouts:[this.layout]}),compute:{entryPoint:"main",module:e.createShaderModule({label:"denoiser/three output blit",code:`
@group(0) @binding(0) var src: texture_2d<f32>;
@group(0) @binding(1) var dst: texture_storage_2d<rgba16float, write>;
@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) id: vec3u) {
  let size = min(textureDimensions(dst), textureDimensions(src));
  if (id.x >= size.x || id.y >= size.y) { return; }
  textureStore(dst, id.xy, textureLoad(src, id.xy, 0));
}`})}})}record(e,t,a){let r=this.groups.get(t);(!r||r.dst!==a)&&(r={dst:a,group:this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:t.createView()},{binding:1,resource:a.createView()}]})},this.groups.set(t,r),this.groups.size>16&&this.groups.delete(this.groups.keys().next().value));let s=e.beginComputePass({label:"denoiser/three output blit"});s.setPipeline(this.pipeline),s.setBindGroup(0,r.group),s.dispatchWorkgroups(Math.ceil(a.width/8),Math.ceil(a.height/8)),s.end()}clear(){this.groups.clear()}};function j(i,e,t,a={}){if(i?.isTextureNode&&!a.force)return i;let r=(0,m.convertToTexture)(t(i));return r.setResolutionScale?.(e),r}var O=i=>(0,m.select)(i.greaterThanEqual(0).and(i.lessThan(6e4)),i,(0,m.float)(0)),kt=i=>(0,m.vec3)(O(i.x),O(i.y),O(i.z));function At(i){let e=(0,m.uniform)(new y.Matrix4);return e.onFrameUpdate(()=>{i.updateMatrixWorld(),e.value.copy(i.matrixWorld)}),e}function Ft(i,e){let t=e.normalSpace??"world",a=e.normalEncoding??"signed";if(i?.isTextureNode&&t==="world"&&a==="signed")return i;let r=i.xyz;a==="packed"&&(r=r.mul(2).sub(1)),t==="view"&&(r=At(e.camera).mul((0,m.vec4)(r,0)).xyz);let s=(0,m.convertToTexture)((0,m.vec4)(r.normalize(),1));return s.setResolutionScale?.(e.resolutionScale??1),s}function ce(i,e){let t=e.resolutionScale??1,a=e.sanitize??!0,r=e.hitDistance?e.hitDistance.isTextureNode?e.hitDistance.r:e.hitDistance:i.a,s=j(i,t,n=>(0,m.vec4)(a?kt(n.rgb):n.rgb,1),{force:a||!i.isTextureNode}),o=j((0,m.vec4)(a?O((0,m.float)(r)):(0,m.float)(r),0,0,1),t,n=>n,{force:!0}),l=e.roughness.isTextureNode?e.roughness:j(e.roughness,t,n=>(0,m.vec4)(n,0,0,1));return Rt(new U(n=>new E(n,e.denoiser),{radiance:s,hitDistance:o},{depth:e.depth,normal:Ft(e.normal,e),motion:e.velocity,roughness:l},e.camera,e.node))}var lr=ce;export{lr as default};

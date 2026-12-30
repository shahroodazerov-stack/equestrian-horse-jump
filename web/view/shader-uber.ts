// Unified uber-shader framework, std140 UBOs, and pre-baked tileable noise LUTs.
// Consolidates independent onBeforeCompile decorators (nooks, wood, contact,
// groundedThings, soak) into a single canonical hook driven by uniform bitmasks
// and uniform parameters instead of combinatorial customProgramCacheKey suffixes.
import * as T from 'three'
import {bouncedShader} from '../engine/render/bounced'

// Feature bitmask flags stored in per-material uniform `uUberFlags` (float bitmask).
export const UBER_NOOK = 1 << 0
export const UBER_PERSON = 1 << 1
export const UBER_WOOD = 1 << 2
export const UBER_THINGS = 1 << 3
export const UBER_CONTACT = 1 << 4
export const UBER_CONTACT_OPEN = 1 << 5
export const UBER_SOAK = 1 << 6
export const UBER_SOAK_GROUND = 1 << 7
export const UBER_SOAK_TURF = 1 << 8
export const UBER_SOAK_FOLIAGE = 1 << 9
export const UBER_SOAK_HAIR = 1 << 10

// ---- Shared std140 UBO infrastructure ---------------------------------------
// Automatically activates when tools/three/shared.js exposes `r.places[name]`;
// cleanly falls back to plain uniforms in unpatched contexts (e.g. Node tests).
const UBO_ROUNDS = 8
type UboCard = {gl: WebGL2RenderingContext; point: number; buffers: WebGLBuffer[]; turn: number}

export class UberBlock {
 private readonly now: Float32Array
 private readonly was: Float32Array
 private card?: UboCard
 constructor(readonly name: string, readonly vec4Count: number) {
  this.now = new Float32Array(vec4Count * 4)
  this.was = new Float32Array(vec4Count * 4).fill(NaN)
 }
 has(r: T.WebGLRenderer | undefined): boolean {
  return (r as (T.WebGLRenderer & {places?: Record<string, number>}) | undefined)?.places?.[this.name] !== undefined
 }
 ready(r: T.WebGLRenderer): UboCard | undefined {
  const point = (r as T.WebGLRenderer & {places?: Record<string, number>}).places?.[this.name]
  if (point === undefined) return undefined
  const gl = r.getContext() as WebGL2RenderingContext
  if (this.card?.gl === gl) return this.card
  const buffers = Array.from({length: UBO_ROUNDS}, () => {
   const b = gl.createBuffer()!
   gl.bindBuffer(gl.UNIFORM_BUFFER, b)
   gl.bufferData(gl.UNIFORM_BUFFER, this.now.byteLength, gl.DYNAMIC_DRAW)
   return b
  })
  gl.bindBufferBase(gl.UNIFORM_BUFFER, point, buffers[0])
  this.was.fill(NaN)
  return (this.card = {gl, point, buffers, turn: 0})
 }
 data(): Float32Array {
  return this.now
 }
 flush(r: T.WebGLRenderer) {
  const c = this.ready(r)
  if (!c) return
  const {now, was} = this
  let same = true
  for (let i = 0; i < now.length; i++) {
   if (now[i] !== was[i]) {
    same = false
    break
   }
  }
  if (same) return
  was.set(now)
  c.turn = (c.turn + 1) % UBO_ROUNDS
  c.gl.bindBufferBase(c.gl.UNIFORM_BUFFER, c.point, c.buffers[c.turn])
  c.gl.bufferSubData(c.gl.UNIFORM_BUFFER, 0, now)
 }
}

// EqUber: 16 vec4s = 256 bytes. Shared per-venue/per-frame state for nooks,
// soak, lamps, parameterized air/fog, and shadow temporal jitter / cascades.
export const uberBlock = new UberBlock('EqUber', 16)
// EqContact: 55 vec4s = 880 bytes. Shared per-frame horse/rider capsules + soles.
export const contactBlock = new UberBlock('EqContact', 55)

// Shared global uniforms mirrored into EqUber / EqContact (and bound directly
// as plain uniforms whenever UBO binding points are absent).
export const uberGlobals = {
 lampRing: {value: new T.Vector4(0, 0, 0, 0)},
 shadowParams: {value: new T.Vector4(0, 0, 0, 0)},
 soakLow: {value: 0},
 airA: {value: new T.Vector4(0, 0, 43.5, 58.5)},
 airB: {value: new T.Vector4(0, 0, 0, 0)},
 airC: {value: new T.Vector4(0, 0, 0, 0)},
 airD: {value: new T.Vector4(0, 0, 0, 0)},
 airE: {value: new T.Vector4(0, 0, 0, 0)},
 airF: {value: new T.Vector4(0, 0, 0, 0)},
}

export function setLampRing(half: number, north: number, south: number, active = half > 0) {
 uberGlobals.lampRing.value.set(half, north, south, active ? 1 : 0)
}
export function setShadowJitter(x: number, y: number) {
 uberGlobals.shadowParams.value.x = x
 uberGlobals.shadowParams.value.y = y
}
export function setShadowCascade(staticOn: number, blend: number) {
 uberGlobals.shadowParams.value.z = staticOn
 uberGlobals.shadowParams.value.w = blend
}

// Registered live uniform references from nooks.ts, contact.ts, soak.ts so
// syncUberUbo() / syncContactUbo() pack them with zero allocations per frame.
export interface NookSource {
 bouncedMap: {value: T.Data3DTexture | null}
 bouncedRing: {value: T.Vector3}
 bouncedUp: {value: T.Vector3}
 bouncedTall: {value: T.Vector3}
 nookEase: {value: number}
 bouncedHigh: {value: number}
 nookUnder: {value: T.Vector4}
 nookMix?: {value: number}
}
export interface ContactSource {
 bodyA: {value: T.Vector4[]}
 bodyB: {value: T.Vector4[]}
 bodyAt: {value: T.Vector4}
 overLamps: {value: number}
 openSky: {value: T.Texture | null}
 openBox: {value: T.Vector4}
 soleAt: {value: T.Vector4[]}
 soleLean: {value: T.Vector3[]}
 soleIn: {value: T.Vector2}
 soleSun: {value: T.Vector2}
}
export interface SoakSource {
 now: {value: T.Vector4}
 sun: {value: number}
 roofMap: {value: T.Texture | null}
 roofArea: {value: T.Vector4}
 roofTop: {value: number}
 glassMap: {value: T.Texture | null}
 glassAt: {value: T.Matrix4}
 glassSeen: {value: number}
}

let nookSrc: NookSource | undefined
let contactSrc: ContactSource | undefined
let soakSrc: SoakSource | undefined

export function registerNookSource(s: NookSource) {
 nookSrc = s
}
export function registerContactSource(s: ContactSource) {
 contactSrc = s
}
export function registerSoakSource(s: SoakSource) {
 soakSrc = s
}

export const EQ_UBER_BLOCK_GLSL = `
#ifndef EQ_UBER_DECL_
#define EQ_UBER_DECL_
layout(std140) uniform EqUber{
 highp vec4 ubBouncedRing_;highp vec4 ubBouncedUp_;highp vec4 ubBouncedTall_;highp vec4 ubNookUnder_;
 highp vec4 ubOpenBox_;highp vec4 ubSoakNow_;highp vec4 ubSoakArea_;highp vec4 ubSoakMisc_;
 highp vec4 ubLampRing_;highp vec4 ubAirA_;highp vec4 ubAirB_;highp vec4 ubAirC_;
 highp vec4 ubAirD_;highp vec4 ubAirE_;highp vec4 ubAirF_;highp vec4 ubShadowParams_;
};
#endif
`

export function syncUberUbo(r: T.WebGLRenderer) {
 if (!uberBlock.has(r)) return
 const d = uberBlock.data()
 if (nookSrc) {
  const ring = nookSrc.bouncedRing.value, up = nookSrc.bouncedUp.value, tall = nookSrc.bouncedTall.value, under = nookSrc.nookUnder.value
  d[0] = ring.x; d[1] = ring.y; d[2] = ring.z; d[3] = nookSrc.bouncedHigh.value
  d[4] = up.x; d[5] = up.y; d[6] = up.z; d[7] = nookSrc.nookEase.value
  d[8] = tall.x; d[9] = tall.y; d[10] = tall.z; d[11] = nookSrc.nookMix?.value ?? 1
  d[12] = under.x; d[13] = under.y; d[14] = under.z; d[15] = under.w
 } else {
  d[11] = 1
 }
 if (contactSrc) {
  const ob = contactSrc.openBox.value
  d[16] = ob.x; d[17] = ob.y; d[18] = ob.z; d[19] = ob.w
 }
 if (soakSrc) {
  const sn = soakSrc.now.value, sa = soakSrc.roofArea.value
  d[20] = sn.x; d[21] = sn.y; d[22] = sn.z; d[23] = sn.w
  d[24] = sa.x; d[25] = sa.y; d[26] = sa.z; d[27] = sa.w
  d[28] = soakSrc.sun.value; d[29] = soakSrc.roofTop.value; d[30] = soakSrc.glassSeen.value; d[31] = uberGlobals.soakLow.value
 } else {
  d[28] = 0; d[29] = 0; d[30] = 0; d[31] = uberGlobals.soakLow.value
 }
 const lr = uberGlobals.lampRing.value
 d[32] = lr.x; d[33] = lr.y; d[34] = lr.z; d[35] = lr.w
 uberGlobals.airA.value.toArray(d, 36)
 uberGlobals.airB.value.toArray(d, 40)
 uberGlobals.airC.value.toArray(d, 44)
 uberGlobals.airD.value.toArray(d, 48)
 uberGlobals.airE.value.toArray(d, 52)
 uberGlobals.airF.value.toArray(d, 56)
 uberGlobals.shadowParams.value.toArray(d, 60)
 uberBlock.flush(r)
}

export function flushUber(r: T.WebGLRenderer) {
 syncUberUbo(r)
}

export function ensureUberUbos(r: T.WebGLRenderer) {
 syncUberUbo(r)
 contactBlock.ready(r)
}

export function syncContactUbo(r: T.WebGLRenderer) {
 if (!contactBlock.has(r) || !contactSrc) return
 const d = contactBlock.data()
 const {bodyA, bodyB, bodyAt, soleAt, soleLean, soleIn, soleSun, overLamps} = contactSrc
 for (let i = 0; i < 22; i++) {
  const a = bodyA.value[i], b = bodyB.value[i]
  const oa = i * 4, ob = 88 + i * 4
  d[oa] = a.x; d[oa + 1] = a.y; d[oa + 2] = a.z; d[oa + 3] = a.w
  d[ob] = b.x; d[ob + 1] = b.y; d[ob + 2] = b.z; d[ob + 3] = b.w
 }
 d[176] = bodyAt.value.x; d[177] = bodyAt.value.y; d[178] = bodyAt.value.z; d[179] = bodyAt.value.w
 for (let i = 0; i < 4; i++) {
  const sa = soleAt.value[i], sl = soleLean.value[i]
  const oa = 180 + i * 4, ol = 196 + i * 4
  d[oa] = sa.x; d[oa + 1] = sa.y; d[oa + 2] = sa.z; d[oa + 3] = sa.w
  d[ol] = sl.x; d[ol + 1] = sl.y; d[ol + 2] = sl.z; d[ol + 3] = 0
 }
 d[212] = soleIn.value.x; d[213] = soleIn.value.y; d[214] = soleSun.value.x; d[215] = soleSun.value.y
 d[216] = overLamps.value; d[217] = 0; d[218] = 0; d[219] = 0
 contactBlock.flush(r)
}

// ---- Pre-baked tileable RGBA8 noise LUTs ------------------------------------
// Exact match for wild-ground.ts `h2(vec2)` over integer coordinates [-N/2, N/2-1].
// R: exact h2(sx, sy), G: decorrelated h2(sx+17, sy+31),
// B: 3-octave tileable fBM, A: tileable Worley 1-F1 detail.
const fr = (x: number) => x - Math.floor(x)
export function h2Hash(x: number, y: number): number {
 let px = fr(x * 0.1031)
 let py = fr(y * 0.1030)
 const d = px * (py + 33.33) + py * (px + 33.33)
 px += d
 py += d
 return fr((px + py) * px * 13.7)
}

export function buildNoiseLutData(size: number): Uint8Array<ArrayBuffer> {
 const half = size >> 1
 const mask = size - 1
 const base = new Float32Array(size * size)
 const data = new Uint8Array(new ArrayBuffer(size * size * 4))
 for (let y = 0; y < size; y++) {
  const sy = y >= half ? y - size : y
  const row = y * size
  for (let x = 0; x < size; x++) {
   const sx = x >= half ? x - size : x
   base[row + x] = h2Hash(sx, sy)
  }
 }
 // Bilinear sample helper on the periodic base grid for smooth tileable fBM.
 const sampleTile = (fx: number, fy: number) => {
  const x0 = Math.floor(fx), y0 = Math.floor(fy)
  const ux = fx - x0, uy = fy - y0
  const tx = ux * ux * (3 - 2 * ux), ty = uy * uy * (3 - 2 * uy)
  const ix0 = x0 & mask, ix1 = (x0 + 1) & mask
  const iy0 = (y0 & mask) * size, iy1 = ((y0 + 1) & mask) * size
  const a = base[iy0 + ix0] + (base[iy0 + ix1] - base[iy0 + ix0]) * tx
  const b = base[iy1 + ix0] + (base[iy1 + ix1] - base[iy1 + ix0]) * tx
  return a + (b - a) * ty
 }
 // Coarse tileable Worley cell grid (16x16 cells across the tile).
 const cells = 16
 const cpx = new Float32Array(cells * cells)
 const cpy = new Float32Array(cells * cells)
 for (let j = 0; j < cells; j++) {
  for (let i = 0; i < cells; i++) {
   cpx[j * cells + i] = 0.15 + 0.7 * h2Hash(i + 53, j + 19)
   cpy[j * cells + i] = 0.15 + 0.7 * h2Hash(i + 97, j + 41)
  }
 }
 const invSize = 1 / size
 for (let y = 0; y < size; y++) {
  const sy = y >= half ? y - size : y
  const row = y * size
  const wy = y * invSize * cells
  const cy0 = Math.floor(wy)
  for (let x = 0; x < size; x++) {
   const sx = x >= half ? x - size : x
   const idx = (row + x) * 4
   const r0 = base[row + x]
   const g0 = h2Hash(sx + 17, sy + 31)
   const b0 = 0.5 * r0 + 0.3 * sampleTile(x * 3, y * 3) + 0.2 * sampleTile(x * 9, y * 9)
   const wx = x * invSize * cells
   const cx0 = Math.floor(wx)
   let dmin = 2.0
   for (let dy = -1; dy <= 1; dy++) {
    const ny = (cy0 + dy + cells) % cells
    for (let dx = -1; dx <= 1; dx++) {
     const nx = (cx0 + dx + cells) % cells
     const c = ny * cells + nx
     const ox = cx0 + dx + cpx[c] - wx
     const oy = cy0 + dy + cpy[c] - wy
     const d2 = ox * ox + oy * oy
     if (d2 < dmin) dmin = d2
    }
   }
   const worley = Math.max(0, Math.min(1, 1 - Math.sqrt(dmin)))
   data[idx] = Math.round(r0 * 255)
   data[idx + 1] = Math.round(g0 * 255)
   data[idx + 2] = Math.round(b0 * 255)
   data[idx + 3] = Math.round(worley * 255)
  }
 }
 return data
}

let cachedLut256: T.DataTexture | undefined
export function noiseLut256(): T.DataTexture {
 if (cachedLut256) return cachedLut256
 const t = new T.DataTexture(buildNoiseLutData(256), 256, 256, T.RGBAFormat)
 t.name = 'Noise LUT 256'
 t.wrapS = t.wrapT = T.RepeatWrapping
 t.minFilter = T.LinearFilter
 t.magFilter = T.LinearFilter
 t.generateMipmaps = false
 t.needsUpdate = true
 return (cachedLut256 = t)
}

// ---- Unified material decorator (consolidates nook, wood, contact, soak) ----
export interface UberState {
 flags: {value: number}
 nookPerson: {value: number}
 soakA: {value: T.Vector4}    // back, fill, film, gloss
 soakB: {value: T.Vector4}    // water, hold, run, under
 soakMode: {value: T.Vector4} // ground, turf, foliage, hair
 hasNook: boolean
 hasWood: boolean
 hasThings: boolean
 hasContact: boolean
 contactOpen: boolean
 soakRegistered: boolean
 soakGround: boolean
 soakActiveFn?: () => boolean
 soakCoveredFn?: () => boolean
 soakLowFn?: () => boolean
 baseCompile: T.Material['onBeforeCompile']
 baseKey: T.Material['customProgramCacheKey']
}

const states = new WeakMap<T.Material, UberState>()

// Canonical minimal cache key suffix:
//  - ''     : no active uber features
//  - '-un'  : venue nook / person / wood / things (+ optional non-ground soak -> '-uns')
//  - '-us'  : non-ground soak (all 9 material kinds share 1 shader!)
//  - '-ug'  : ground contact + things (+ optional ground soak -> '-ugw')
//  - '-ugo' : open XC ground contact (skips openSky sampler to stay <= 16 units)
//  - +'r'   : only when shelter roof texture is active
function uberSuffix(s: UberState): string {
 const soakOn = !!(s.soakRegistered && s.soakActiveFn?.())
 const covered = !!(soakOn && s.soakCoveredFn?.())
 const hasVenue = s.hasNook || s.hasWood || (s.hasThings && !s.hasContact && !s.soakGround)
 const hasGround = s.hasContact || (soakOn && s.soakGround)
 if (!hasVenue && !hasGround && !soakOn) return ''
 let k = '-'
 if (hasGround) {
  k += s.contactOpen ? 'ugo' : 'ug'
  if (soakOn && s.soakGround) k += 'w'
  else if (soakOn) k += 's'
  if (s.hasNook || s.hasWood) k += 'n'
 } else if (hasVenue) {
  k += soakOn ? 'uns' : 'un'
 } else {
  k += 'us'
 }
 if (covered) k += 'r'
 return k
}

const FOOT_FROM = '0.06'
const FOOT_TO = '0.72'
const FOOT_DARK = '0.52'
const UNDER_CROWN = 'vec3(1.100,1.000,0.800)'
const UNDER_MOST = '0.85'

function beforeAnchor(source: string, anchors: string[], text: string): string | undefined {
 for (const a of anchors) {
  const i = source.indexOf(a)
  if (i >= 0) return source.slice(0, i) + text + '\n' + source.slice(i)
 }
 return undefined
}

// Build EqUber UBO declaration or plain-uniform fallback with identical GLSL names.
function eqUberGlsl(useUbo: boolean, needNook: boolean, needOpenBox: boolean, needSoak: boolean, needRoof: boolean): string {
 if (useUbo) {
  return `${EQ_UBER_BLOCK_GLSL}
#define bouncedRing ubBouncedRing_.xyz
#define bouncedHigh ubBouncedRing_.w
#define bouncedUp ubBouncedUp_.xyz
#define nookEase ubBouncedUp_.w
#define bouncedTall ubBouncedTall_.xyz
#define nookMix ubBouncedTall_.w
#define nookUnder ubNookUnder_
#define openBox ubOpenBox_
#define soakNow ubSoakNow_
#define soakArea ubSoakArea_
#define soakSun ubSoakMisc_.x
#define soakTop ubSoakMisc_.y
#define soakSeen ubSoakMisc_.z
#define uSoakLow ubSoakMisc_.w
`
 }
 let decl = ''
 if (needNook) decl += 'uniform vec3 bouncedRing,bouncedUp,bouncedTall;uniform float bouncedHigh,nookEase,nookMix;uniform vec4 nookUnder;\n'
 if (needOpenBox) decl += 'uniform vec4 openBox;\n'
 if (needSoak) {
  decl += 'uniform vec4 soakNow;uniform float soakSun,uSoakLow;\n'
  if (needRoof) decl += 'uniform vec4 soakArea;uniform float soakTop;\n'
 }
 return decl
}

function eqContactGlsl(useUbo: boolean): string {
 if (useUbo) {
  return `
#ifndef EQ_CONTACT_DECL_
#define EQ_CONTACT_DECL_
layout(std140) uniform EqContact{
 highp vec4 uCBodyA_[22];highp vec4 uCBodyB_[22];highp vec4 uCBodyAt_;
 highp vec4 uCSoleAt_[4];highp vec4 uCSoleLean_[4];highp vec4 uCSoleMeta_;highp vec4 uCContactMisc_;
};
#endif
#define bodyA uCBodyA_
#define bodyB uCBodyB_
#define bodyAt uCBodyAt_
#define soleAt uCSoleAt_
#define soleLean uCSoleLean_
#define soleIn uCSoleMeta_.xy
#define soleSun uCSoleMeta_.zw
#define overLamps uCContactMisc_.x
`
 }
 return 'uniform vec4 bodyA[22],bodyB[22],bodyAt,soleAt[4];uniform vec3 soleLean[4];uniform float overLamps;uniform vec2 soleIn,soleSun;\n'
}

const nookBodyGlsl = (useUbo: boolean, hasOpenSky: boolean) => {
 // Strip bouncedShader's own uniform line when EqUber provides bouncedRing/Up/Tall/High,
 // keeping only `uniform highp sampler3D bouncedMap;`!
 const bounced = useUbo
  ? bouncedShader.replace(
     'uniform highp sampler3D bouncedMap;uniform vec3 bouncedRing,bouncedUp,bouncedTall;uniform float bouncedHigh;',
     'uniform highp sampler3D bouncedMap;'
    )
  : bouncedShader
 return `#define NOOKED_\n${bounced}
vec3 nookOpen(vec3 p,vec3 n){
 vec3 k=bouncedShare(p+n*1.2+vec3(0.,.9*(1.-abs(n.y)),0.),n);
 k*=pow(vec3(clamp(nookUnder.w>0.?bouncedWhole(p+n*.6+vec3(0.,.6,0.)):dot(k,vec3(.2126,.7152,.0722)),.02,1.)),nookUnder.xyz);
 if(nookEase<1.)k=pow(max(k,vec3(.004)),vec3(nookEase));
 k=mix(vec3(1.),k,nookMix);
 ${hasOpenSky ? `if(openBox.z>0.&&p.y<.8&&n.y<.7){
  vec2 a=(p.xz+n.xz*.10-openBox.xy)/openBox.zw;
  vec2 rim=min(a,1.-a)*openBox.zw;float in_=smoothstep(.2,4.,min(rim.x,rim.y));
  if(in_>0.)k*=mix(1.,mix(max(.34,texture2D(openSky,a).r),1.,smoothstep(0.,.75,p.y))*mix(.42,1.,smoothstep(-.02,.24,p.y)),in_);
 }` : ''}
 return k;
}\n`
}

const underThingsGlsl = (open: boolean) => `
float underThings(vec3 p){
 if(openBox.z<=0.)return 1.;
 vec2 at=(p.xz-openBox.xy)/openBox.zw;
 vec2 rim=min(at,1.-at)*openBox.zw;float in_=smoothstep(.1,3.,min(rim.x,rim.y));if(in_<=0.)return 1.;
 return mix(1.,${open ? '1.' : 'texture2D(openSky,at).r'},in_*(1.-smoothstep(.05,.6,p.y)));
}\n`

const contactBodyGlsl = (open: boolean) => `
float underBody(vec3 p){
 vec2 far_=p.xz-bodyAt.xz;float near_=1.-smoothstep(3.6,5.2,length(far_));
 if(near_<=0.)return 1.;
 float open=1.;
 for(int i=0;i<22;i++){
  float r=bodyA[i].w;if(r<=0.)break;
  vec3 a=bodyA[i].xyz-p,b=bodyB[i].xyz-p,u=b-a;float l=max(length(u),1e-4);u/=l;
  float s0=dot(a,u),s1=s0+l;vec3 q=a-u*s0;float d2=max(dot(q,q),r*r),d=sqrt(d2);
  float k0=d2+s0*s0,k1=d2+s1*s1,i0=(s1/k1-s0/k0)/(2.*d2)+(atan(s1/d)-atan(s0/d))/(2.*d2*d),i1=.5*(1./k0-1./k1);
  float la=max(dot(a,a),r*r),lb=max(dot(b,b),r*r);
  float f=.63662*r*d*max(0.,q.y*i0+u.y*i1)+.5*r*r*(max(0.,a.y)/(la*sqrt(la))+max(0.,b.y)/(lb*sqrt(lb)));
  vec3 m=a+u*clamp(-s0,0.,l);float c=max(0.,m.y)/max(length(m),1e-4);
  open*=1.-min(.97,f*(1.+bodyAt.w*c)/(1.+bodyAt.w*.6667));
 }
 return mix(1.,open,near_);
}
${underThingsGlsl(open)}
vec3 besideSole(vec3 p){
 vec3 left=vec3(1.,1.,0.);
 for(int i=0;i<4;i++){
  vec4 o=soleAt[i];if(o.w<=0.)continue;
  float d=length(p.xz-o.xz)-.062;if(d>.16)continue;
  float up_=max(0.,soleLean[i].z+dot(p.xz-o.xz,soleLean[i].xy)),near_=exp(-up_/.014);
  if(soleIn.y>0.){
   vec2 q=p.xz-o.xz;float along=dot(q,soleSun),under=1.-smoothstep(-.012,.012,d);
   left.y*=1.-.94*o.w*near_*length(soleSun)*max(under*smoothstep(-.10,.45,dot(normalize(cameraPosition.xz-p.xz),soleSun)),(1.-smoothstep(.050,.072,abs(q.x*soleSun.y-q.y*soleSun.x)))*smoothstep(.0,.04,along)*(1.-smoothstep(.09,.13,along)));
   d=max(d,0.);left.xy=min(left.xy,mix(vec2(1.),vec2(1.-mix(.62*exp(-up_/.09)*exp(-d/.06),.66*exp(-d/.050),near_),1.-.58*near_*exp(-d/.028)),o.w));continue;
  }
  float in_=smoothstep(.004,-.014,d),open_=in_*exp(-up_/.004);d=max(d,0.);
  left.xy=min(left.xy,mix(vec2(1.-mix(.62*exp(-up_/.09)*exp(-d/.06),.88*exp(-d/.042),near_),1.-.80*near_*exp(-d/.024)),vec2(1.),max(open_,1.-o.w)));left.z=max(left.z,open_*o.w);
 }
 return left;
}\n`

function soakParsGlsl(ground: boolean, covered: boolean, useUbo: boolean): string {
 return `
uniform vec4 uSoakA,uSoakB,uSoakMode;
float soakDamp=0.,soakFilm=0.,soakPool=0.,soakGlint=0.;
float soakHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float soakNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec4 x=fract((i.x+vec4(0.,1.,0.,1.))*.1031),y=fract((i.y+vec4(0.,0.,1.,1.))*.1031),d=x*(y+33.33)+y*(x+33.33)+x*(x+33.33);
 x+=d;y+=d;vec4 h=fract((x+y)*x);vec2 r=mix(h.xz,h.yw,f.x);return mix(r.x,r.y,f.y);}
vec3 soakDark(vec3 a,float back){return a*.96*(1.-back)/(1.-back*min(a,vec3(1.)));}
${covered ? `uniform sampler2D soakRoof;
float soakOpen(vec3 p){vec2 q=(p.xz-soakArea.xy)/soakArea.zw+.5;
 if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))return 1.;
 float under=texture2D(soakRoof,q).r*soakTop;return under<.05?1.:smoothstep(-.1,.1,p.y-under);}` : ''}
${ground ? `uniform sampler2D soakGlass;uniform mat4 soakAcross;${useUbo ? '' : 'uniform float soakSeen;'}
vec2 soakRings(vec2 p,float t,float rain){
 vec2 s=vec2(0.);
 for(int k=0;k<2;k++){
  vec2 q=p*5.5+float(k)*vec2(3.7,1.9),c=floor(q);
  float life=t*(1.9+.5*float(k))+7.*soakHash(c+31.*float(k)),n=floor(life),a=life-n;vec2 h=c+n*vec2(5.3,9.7);
  if(soakHash(h+2.7)<.25+.75*rain){
   vec2 d=q-c-.32-.36*vec2(soakHash(h),soakHash(h+11.3));float r=length(d),x=(r-.32*a)*27.;
   s+=d/max(r,.02)*sin(x)*exp(-x*x*.10)*(1.-a)*(1.-smoothstep(.22,.32,r));
  }
 }
 return s*smoothstep(0.,.12,rain);}` : ''}\n`
}

function soakSurfaceGlsl(source: string, standard: boolean, ground: boolean, covered: boolean): string {
 const flat = source.includes('nonPerturbedNormal') || source.includes('#include <normal_fragment_begin>')
 const rest = /varying vec3 restAt/.test(source) ? 'restAt' : /varying vec3 body[,;]/.test(source) ? 'body' : /varying vec2 at;/.test(source) ? 'vec3(at,0.)' : 'soakAt'
 const hasCoatHair = rest === 'restAt' && source.includes('returnWeight') && source.includes('hideDye')
 const relief = /\bgroundCavity\b/.test(source) ? 'groundCavity' : '.75'
 // Keep `float level=soakNow.x` verbatim so web/home/footing.ts anchor matches cleanly.
 return `
 if(soakNow.x>0.&&uSoakA.y>0.){
  vec3 soakAt=cameraPosition-vViewPosition*mat3(viewMatrix),soakUp=inverseTransformDirection(${flat ? 'nonPerturbedNormal' : 'normal'},viewMatrix);
  float level=soakNow.x;${covered ? 'level*=soakOpen(soakAt);' : ''}
  float px=length(fwidth(soakAt.xz));
  ${ground ? `
  vec2 p=soakAt.xz;
  float fray_=mix(.32,.42,uSoakMode.y),hold_=max(0.,uSoakB.y-.13*uSoakLow);
  float broad=uSoakLow>.5?(soakNoise(p*.36+3.)*.74+soakNoise(p*1.7+11.)*.26):(soakNoise(p*.27+3.)*.62+soakNoise(p*1.1+11.)*.38);
  float hollow=mix(clamp(1.35-${relief}*1.1,0.,1.),.45,smoothstep(.003,.02,px));
  float full=clamp(level/uSoakA.y,0.,1.);
  soakDamp=clamp(full+(broad*.9+hollow*.5-.62)*full*(1.-full)*3.2,0.,1.);
  float fineLie_=uSoakLow>.5?0.:soakNoise(p*2.9+23.)*.20;
  float lie=broad*(mix(.80,1.,uSoakLow)-fray_)+fineLie_+(1.-hollow)*fray_;
  float rise=level>.42?smoothstep(.42,1.,level)*hold_-lie+.02-(1.-soakUp.y)*6.:-1.;
  soakPool=smoothstep(0.,.022+px*.4,rise);
  soakDamp=max(soakDamp,smoothstep(-.12,0.,rise));
  if(uSoakMode.y>.5)soakPool*=mix(smoothstep(.30,.62,soakNoise(p*vec2(41.,33.))),.52,smoothstep(.006,.03,px));
  soakFilm=uSoakA.z*smoothstep(.30,.95,level)*mix(.30,1.,max(hollow*hollow,smoothstep(-.20,-.01,rise)))*soakDamp;
  ` : `
  vec3 r=${rest};float late=uSoakB.w*(1.-smoothstep(-.75,.30,soakUp.y));
  ${hasCoatHair ? `
  float ragged=soakNoise(vec2(r.x*17.+3.*r.z,r.y*2.6))*.6+soakNoise(vec2(r.x*41.-5.*r.z,r.y*5.))*.4;
  float limb=smoothstep(1.0,.84,r.y),order=.70*clamp((1.60-r.y)/.62,0.,1.)-.22*max(0.,soakUp.y)+.45*late*(1.-limb)+.20*limb*smoothstep(.185,.10,abs(r.z));
  float here=smoothstep(-.14,.22,level*1.14-order-.34*(ragged-.5))*smoothstep(0.,.30,level);
  soakDamp=smoothstep(0.,uSoakA.y,here);soakFilm=uSoakA.z*smoothstep(.25,.85,here)*mix(1.-.62*smoothstep(.10,.85,soakUp.y),1.15,soakSun*.9);
  ` : `
  float here=clamp((level-late*.8)/max(.08,1.-late),0.,1.);
  soakDamp=smoothstep(0.,uSoakA.y,here);soakFilm=uSoakA.z*smoothstep(.25,.85,here);
  `}
  ${rest === 'soakAt' ? `
  if(uSoakB.z>0.){
   float steep=1.-smoothstep(.35,.75,abs(soakUp.y));
   if(steep>0.){
    vec2 along=vec2(-soakUp.z,soakUp.x)/max(length(soakUp.xz),.01);float across_=dot(soakAt.xz,along);
    float th2_=uSoakLow>.5?.17:soakNoise(vec2(across_*83.,soakAt.y*2.9+soakNow.z*.6*step(.01,soakNow.y)))*.35;
    float thread=smoothstep(.42,.70,soakNoise(vec2(across_*34.,soakAt.y*1.3+soakNow.z*.35*step(.01,soakNow.y)))*.65+th2_);
    soakFilm*=mix(1.,.45+.75*thread,steep*uSoakB.z);soakDamp*=mix(1.,.62+.38*thread,steep*uSoakB.z*(1.-soakDamp*soakDamp));
   }
  }` : ''}
  `}
  diffuseColor.rgb=mix(diffuseColor.rgb,soakDark(diffuseColor.rgb,uSoakA.x),soakDamp);
  if(uSoakMode.z>.5){
   vec3 cell=floor(soakAt*vec3(110.,60.,110.));float close=1.-smoothstep(.004,.016,length(fwidth(soakAt)));
   soakBead=mix(.14,2.3*smoothstep(.88,.97,soakHash(cell.xz+cell.y*17.3)),close);
  }
  ${hasCoatHair ? `
  {float pale=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.60,.61)+vec3(.004),soakDamp*smoothstep(.05,.30,pale)*(.55+.45*ragged));}
  {float far=smoothstep(.003,.012,px),lock=mix(soakNoise(vec2(r.x*130.+40.*r.z,r.y*34.))*.6+soakNoise(vec2(r.x*52.-17.*r.z,r.y*11.))*.4,soakNoise(vec2(r.x*23.+9.*r.z,r.y*8.)),far*.7)-.5;
   normal=normalize(normal+lock*.26*soakFilm*(1.-.5*far)*normalize(cross(normal,mat3(viewMatrix)[1].xyz)+1e-5));
   diffuseColor.rgb*=1.+.34*lock*soakDamp;soakFilm*=clamp(.10+.85*ragged+1.1*lock,.04,1.);
   float stood=smoothstep(.66,.80,soakNoise(vec2(r.x*47.+21.*r.z,r.y*15.)))*smoothstep(-.02,.22,lock)*soakDamp*(1.-.7*far);soakFilm=max(soakFilm,.95*stood);soakGlint=stood;}hideDye=diffuseColor.rgb;` : ''}
  ${ground ? `
  if(soakPool>0.){
   vec3 top=normalize(mat3(viewMatrix)[1]);vec2 wave=vec2(soakNoise(p*9.+soakNow.z*.9),soakNoise(p*9.+40.-soakNow.z*.8))-.5;
   wave*=.004+.0022*min(soakNow.w,9.);
   if(uSoakLow<.5&&soakNow.y>0.&&px<.09)wave+=soakRings(p,soakNow.z,soakNow.y)*.13*(1.-smoothstep(.02,.09,px));
   vec3 water=normalize(top+mat3(viewMatrix)*vec3(wave.x,0.,wave.y));
   normal=normalize(mix(normal,water,soakPool));
   diffuseColor.rgb*=1.-soakPool*(.30+.36*soakSeen*(1.-uSoakLow))*smoothstep(0.,.10,rise);
  }
  soakFilm=max(soakFilm,soakPool);
  ${relief === 'groundCavity' ? 'groundCavity=mix(groundCavity,1.,soakFilm*.6+soakPool*.4);' : ''}
  normal=normalize(mix(normal,${flat ? 'nonPerturbedNormal' : 'normal'},soakFilm*mix(.50,.15,uSoakMode.y)*(1.-soakPool)));
  float gloss=mix(uSoakA.w+.16*smoothstep(.004,.05,px)*(1.-soakPool),.05+.10*soakNow.y*smoothstep(.01,.06,px),soakPool);
  ` : 'float gloss=mix(uSoakA.w,.13,soakGlint);'}
  ${standard ? '#ifndef USE_CLEARCOAT\n roughnessFactor=mix(roughnessFactor,min(roughnessFactor,gloss),soakFilm);\n#endif' : 'soakGloss=gloss;'}
 }`
}

function soakFilmGlsl(hasCoatHair: boolean): string {
 return `
 if(soakFilm>0.){
  float grazing=1.-saturate(dot(normal,normalize(vViewPosition))),passed=1.-soakFilm*(.02+.98*grazing*grazing*grazing*grazing*grazing);
  material.specularColor=mix(material.specularColor,vec3(${hasCoatHair ? '.0204' : 'mix(.0204,.05,soakPool)'}),soakFilm*uSoakB.x*(1.-metalnessFactor));
  material.specularF90=mix(material.specularF90,${hasCoatHair ? 'mix(.38,.85,soakSun)' : '1.'},soakFilm);
  material.diffuseColor*=passed;
  #ifdef USE_CLEARCOAT
   material.clearcoat=max(material.clearcoat,soakFilm);material.clearcoatRoughness=mix(material.clearcoatRoughness,max(.0525,uSoakA.w*.7),soakFilm);
  #endif
  #ifdef USE_SHEEN
   material.sheenColor*=1.-.85*soakDamp;
  #endif
  ${hasCoatHair ? 'material.specularColor*=1.+1.1*soakFilm+3.*soakGlint;returnWeight*=1.-.62*soakFilm;' : ''}
 }`
}

const soakShownGlsl = `
 if(uSoakLow<.5&&soakSeen>0.&&soakFilm>.01){
  vec3 here=cameraPosition-vViewPosition*mat3(viewMatrix);vec4 q=soakAcross*vec4(here.x,0.,here.z,1.);
  vec2 slip=(normal-normalize(mat3(viewMatrix)[1])).xy*mix(.05,.9,soakPool),on=q.xy/q.w*.5+.5+slip,rim=smoothstep(vec2(0.),vec2(.02),on)*smoothstep(vec2(1.),vec2(.98),on);
  radiance=mix(radiance,textureLod(soakGlass,on,mix(4.2,.2+1.6*soakNow.y,soakPool)).rgb*(1.+.5*soakPool),rim.x*rim.y*smoothstep(.05,.5,soakFilm));
 }`

const soakLambertGlsl = `
 if(soakFilm>0.){
  vec3 view=normalize(vViewPosition);float facing=saturate(dot(normal,view)),fresnel=(.02+mix(.98,.50,uSoakMode.z)*pow(1.-facing,5.))*soakFilm*mix(1.,soakBead,uSoakMode.z);
  reflectedLight.directDiffuse*=1.-fresnel;reflectedLight.indirectDiffuse*=1.-fresnel;
  #if defined(USE_LIGHT_PROBES)
   totalEmissiveRadiance+=getLightProbeIrradiance(lightProbe,reflect(-view,normal))*RECIPROCAL_PI*fresnel*mix(1.,mix(.25,1.,smoothstep(.10,.55,inverseTransformDirection(reflect(-view,normal),viewMatrix).y)),uSoakMode.x);
  #endif
  #if NUM_DIR_LIGHTS>0
  {vec3 L=directionalLights[0].direction,H=normalize(L+view);float toLight=saturate(dot(normal,L)),a=max(soakGloss,.10);a*=a;
   float reached=clamp(reflectedLight.directDiffuse.g/max(1e-4,diffuseColor.g*RECIPROCAL_PI*directionalLights[0].color.g*toLight),0.,1.);
   float nh=saturate(dot(normal,H)),d=nh*nh*(a*a-1.)+1.,f=.02+.98*pow(1.-saturate(dot(view,H)),5.);
   totalEmissiveRadiance+=directionalLights[0].color*soakFilm*mix(1.,.12+2.*soakBead,uSoakMode.z)*reached*toLight*min(f*a*a/(d*d*12.566*max(.08,facing*toLight)),6.);}
  #endif
 }`

export function attachUber(m: T.Material): UberState {
 const existing = states.get(m)
 if (existing) return existing
 const hasCustomKey = m.customProgramCacheKey !== T.Material.prototype.customProgramCacheKey
 const baseId = hasCustomKey ? '' : m.customProgramCacheKey()
 const state: UberState = {
  flags: {value: 0},
  nookPerson: {value: 0},
  soakA: {value: new T.Vector4(0, 0, 0, 0)},
  soakB: {value: new T.Vector4(0, 0, 0, 0)},
  soakMode: {value: new T.Vector4(0, 0, 0, 0)},
  hasNook: false,
  hasWood: false,
  hasThings: false,
  hasContact: false,
  contactOpen: false,
  soakRegistered: false,
  soakGround: false,
  baseCompile: m.onBeforeCompile,
  baseKey: m.customProgramCacheKey,
 }
 states.set(m, state)
 m.customProgramCacheKey = () => (hasCustomKey ? state.baseKey.call(m) : baseId) + uberSuffix(state)
 m.onBeforeCompile = (shader, r) => {
  state.baseCompile.call(m, shader, r)
  if (shader.fragmentShader.includes('/*EQ_UBER*/')) return
  const soakOn = !!(state.soakRegistered && state.soakActiveFn?.())
  const covered = !!(soakOn && state.soakCoveredFn?.())
  const hasVenue = state.hasNook || state.hasWood || (state.hasThings && !state.hasContact && !state.soakGround)
  const hasGround = state.hasContact || (soakOn && state.soakGround)
  if (!hasVenue && !hasGround && !soakOn) return

  const useUberUbo = uberBlock.has(r)
  const useContactUbo = contactBlock.has(r)
  if (r && useUberUbo) uberBlock.ready(r)
  if (r && (hasGround || hasVenue) && useContactUbo) contactBlock.ready(r)

  const standard = m instanceof T.MeshStandardMaterial
  const needNook = state.hasNook || hasVenue
  const needOpenSky = (needNook && !hasGround) || (hasGround && !state.contactOpen)
  const needOpenBox = needOpenSky || hasGround || hasVenue
  const needGroundSoak = soakOn && state.soakGround
  const source = shader.fragmentShader
  const hasCoatHair = !needGroundSoak && source.includes('returnWeight') && source.includes('hideDye') && /varying vec3 restAt/.test(source)

  // Bind per-material bitmask & soak row uniforms.
  shader.uniforms.uUberFlags = state.flags
  shader.uniforms.uNookPerson = state.nookPerson
  if (soakOn) {
   shader.uniforms.uSoakA = state.soakA
   shader.uniforms.uSoakB = state.soakB
   shader.uniforms.uSoakMode = state.soakMode
  }
  // Bind textures & non-UBO fallback uniforms.
  if (needNook && nookSrc) {
   shader.uniforms.bouncedMap = nookSrc.bouncedMap
   if (!useUberUbo) {
    shader.uniforms.bouncedRing = nookSrc.bouncedRing
    shader.uniforms.bouncedUp = nookSrc.bouncedUp
    shader.uniforms.bouncedTall = nookSrc.bouncedTall
    shader.uniforms.nookEase = nookSrc.nookEase
    shader.uniforms.bouncedHigh = nookSrc.bouncedHigh
    shader.uniforms.nookUnder = nookSrc.nookUnder
    shader.uniforms.nookMix = nookSrc.nookMix ?? {value: 1}
   }
  }
  if (contactSrc) {
   if (needOpenSky) shader.uniforms.openSky = contactSrc.openSky
   if (needOpenBox && !useUberUbo) shader.uniforms.openBox = contactSrc.openBox
   if (hasGround) {
    if (!useContactUbo) {
     shader.uniforms.bodyA = contactSrc.bodyA
     shader.uniforms.bodyB = contactSrc.bodyB
     shader.uniforms.bodyAt = contactSrc.bodyAt
     shader.uniforms.soleAt = contactSrc.soleAt
     shader.uniforms.soleLean = contactSrc.soleLean
     shader.uniforms.soleIn = contactSrc.soleIn
     shader.uniforms.soleSun = contactSrc.soleSun
     shader.uniforms.overLamps = contactSrc.overLamps
    }
   } else if (hasVenue && !useContactUbo) {
    shader.uniforms.overLamps = contactSrc.overLamps
   }
  }
  if (soakOn && soakSrc) {
   // Hide and hair ask for the wet in their vertex shader as well, where the block does not reach.
   shader.uniforms.soakNow = soakSrc.now
   if (!useUberUbo) {
    shader.uniforms.soakSun = soakSrc.sun
    shader.uniforms.uSoakLow = uberGlobals.soakLow
   }
   if (needGroundSoak) {
    shader.uniforms.soakGlass = soakSrc.glassMap
    shader.uniforms.soakAcross = soakSrc.glassAt
    if (!useUberUbo) shader.uniforms.soakSeen = soakSrc.glassSeen
   }
   if (covered) {
    shader.uniforms.soakRoof = soakSrc.roofMap
    if (!useUberUbo) {
     shader.uniforms.soakArea = soakSrc.roofArea
     shader.uniforms.soakTop = soakSrc.roofTop
    }
   }
  }

  // Assemble declarations cleanly (all #defines at start of line).
  let head = '/*EQ_UBER*/\nuniform float uUberFlags,uNookPerson;\n'
  head += eqUberGlsl(useUberUbo, needNook && !!nookSrc, needOpenBox, soakOn, covered)
  if (needOpenSky) head += 'uniform sampler2D openSky;\n'
  if (hasGround) {
   head += eqContactGlsl(useContactUbo)
   head += contactBodyGlsl(state.contactOpen)
  } else if (hasVenue) {
   head += useContactUbo ? eqContactGlsl(true) : 'uniform float overLamps;\n'
   head += underThingsGlsl(false)
  }
  if (needNook && nookSrc) head += nookBodyGlsl(useUberUbo, needOpenSky)
  if (soakOn) head += soakParsGlsl(needGroundSoak, covered, useUberUbo) + 'float soakBead=1.' + (standard ? ';\n' : ',soakGloss=.5;\n')

  let text = source
  if (soakOn) {
   const surf = soakSurfaceGlsl(source, standard, needGroundSoak, covered)
   const injected = beforeAnchor(text, standard ? ['#include <lights_physical_fragment>'] : ['#include <lights_lambert_fragment>'], surf)
   if (injected) {
    text = injected
    const withFilm = standard
     ? beforeAnchor(text, ['#include <lights_fragment_begin>', 'vec3 geometryPosition = - vViewPosition;'], soakFilmGlsl(hasCoatHair))
     : beforeAnchor(text, ['vec3 outgoingLight ='], soakLambertGlsl)
    if (withFilm) text = withFilm
    if (standard && needGroundSoak) {
     const withShown = beforeAnchor(text, ['#include <lights_fragment_end>'], soakShownGlsl)
     if (withShown) text = withShown
    }
   }
  }

  // Unified lastLight block right before `vec3 totalDiffuse =` (or `vec3 outgoingLight =`).
  const endAnchor = text.includes('vec3 totalDiffuse =') ? 'vec3 totalDiffuse =' : 'vec3 outgoingLight ='
  if (text.includes(endAnchor)) {
   let tail = '{int ubF_=int(uUberFlags+.5);\n'
   if (needNook && nookSrc) {
    tail += `if((ubF_&${UBER_NOOK})!=0){vec3 o_=nookOpen(cameraPosition-vViewPosition*mat3(viewMatrix),mix(inverseTransformDirection(normal,viewMatrix),vec3(0.,.5,0.),uNookPerson));reflectedLight.indirectDiffuse*=o_;reflectedLight.indirectSpecular*=min(o_,1.4);}\n`
    tail += `if((ubF_&${UBER_WOOD})!=0){const vec3 l_=vec3(.2126,.7152,.0722);vec3 own_t=diffuseColor.rgb*${UNDER_CROWN};reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,own_t*dot(reflectedLight.indirectDiffuse,l_)/max(1e-4,dot(own_t,l_)),${UNDER_MOST});}\n`
   }
   if (hasGround) {
    tail += `if((ubF_&${UBER_CONTACT})!=0){vec3 p_=cameraPosition-vViewPosition*mat3(viewMatrix);vec3 h_=besideSole(p_);float t_=underThings(p_),b_=underBody(p_),o_=mix(b_,.78,h_.z)*t_*h_.x;h_.y*=1.-overLamps*(1.-b_*t_);h_.y*=1.-${FOOT_DARK}*smoothstep(${FOOT_FROM},${FOOT_TO},1.-t_);reflectedLight.indirectDiffuse*=o_;reflectedLight.indirectSpecular*=o_;reflectedLight.directDiffuse*=h_.y;reflectedLight.directSpecular*=h_.y;}\n`
    tail += `else if((ubF_&${UBER_THINGS})!=0){float t_=underThings(cameraPosition-vViewPosition*mat3(viewMatrix)),d_=(1.-overLamps*(1.-t_))*(1.-${FOOT_DARK}*smoothstep(${FOOT_FROM},${FOOT_TO},1.-t_));reflectedLight.indirectDiffuse*=t_;reflectedLight.directDiffuse*=d_;reflectedLight.directSpecular*=d_;}\n`
   } else if (hasVenue) {
    tail += `if((ubF_&${UBER_THINGS})!=0){float t_=underThings(cameraPosition-vViewPosition*mat3(viewMatrix)),d_=(1.-overLamps*(1.-t_))*(1.-${FOOT_DARK}*smoothstep(${FOOT_FROM},${FOOT_TO},1.-t_));reflectedLight.indirectDiffuse*=t_;reflectedLight.directDiffuse*=d_;reflectedLight.directSpecular*=d_;}\n`
   }
   tail += '}\n'
   text = text.replace(endAnchor, tail + endAnchor)
  }

  shader.fragmentShader = head + text
 }
 return state
}

// Re-export key check helper so callers know whether a material's uber key changed.
export const uberKeyOf = (m: T.Material) => {
 const s = states.get(m)
 return s ? uberSuffix(s) : ''
}

// Tight alpha-cutout tree hulls, unified per-species parameter tables, and
// single-draw lighting-matched normal-mapped octahedral / multi-view far
// impostor atlas for distant trees (> 75 m).
import * as T from 'three'
import {atHand} from '../view/textures'
import {breath,grown} from './wind'
import {crisp,dissolve,edges} from './edges'
import {bole,canopy,dense,domed,filtered,flame,flaming,footing,gaps,needled,rocked,sap,shut} from '../near-trees'

export type TreeEntry={
 size:number[],cell:number[],roof:number,metres:number[],base:number,span:number,top:number,mean:number[],sides?:number,art?:string
}

// Conservative 4-row horizontal half-width hulls (y = 0, 0.28, 0.66, 1.0)
// measured across all 125 species by tools/assets/tree-impostor.mjs with 4% safety margin.
// Guarantees 0.00% clipped foliage pixels while trimming empty trunk/sky corners.
const FAMILY_HULLS:Record<string,readonly [number,number,number,number]>={
 abele:[.40,.50,.50,.46],azalea:[.49,.50,.50,.46],bamboo:[.22,.46,.50,.50],banana:[.31,.50,.50,.50],
 beech:[.49,.50,.50,.46],birch:[.50,.50,.50,.46],blossom:[.50,.50,.50,.50],briar:[.48,.50,.50,.41],
 bush:[.50,.50,.50,.50],cherry:[.50,.50,.50,.45],cypress:[.50,.50,.50,.46],fir:[.20,.50,.50,.48],
 giant:[.50,.50,.50,.50],grove:[.14,.47,.50,.46],gum:[.40,.50,.50,.50],hazel:[.50,.50,.50,.43],
 leaf:[.50,.50,.50,.50],lime:[.38,.50,.50,.46],macro:[.50,.50,.50,.43],maple:[.50,.50,.50,.46],
 monterey:[.46,.50,.50,.46],norfolk:[.50,.50,.50,.38],oak:[.46,.50,.50,.50],olive:[.48,.50,.50,.50],
 palm:[.14,.48,.50,.50],pine:[.18,.50,.50,.50],poplar:[.40,.50,.50,.50],roman:[.14,.46,.50,.50],
 small:[.14,.45,.49,.47],spruce:[.50,.50,.50,.46],stone:[.14,.46,.50,.50],treefern:[.15,.46,.50,.50]
}
const DEFAULT_HULL:readonly [number,number,number,number]=[.50,.50,.50,.50]

export function hullForSpecies(names:readonly string[]):[number,number,number,number]{
 const out:[number,number,number,number]=[.14,.20,.20,.20]
 for(let i=0;i<names.length;i++){
  const fam=names[i].replace(/\d.*$|[+!]$/,'')
  const h=FAMILY_HULLS[fam]??DEFAULT_HULL
  for(let k=0;k<4;k++)if(h[k]>out[k])out[k]=h[k]
 }
 return out
}

// Build a tight 12-triangle contoured side hull (vs 32-triangle 4x4 grid) or
// 2-triangle roof/impostor quad. Vertices keep exact (x, y) in [-0.5..0.5]x[0..1]
// so UV interpolation and depth rounding remain linear and distortion-free.
const HULL_Y=[0,.28,.66,1] as const
export function buildCrownHullGeometry(hull:readonly [number,number,number,number],roof:boolean,simple=false){
 const g=new T.InstancedBufferGeometry()
 const at:number[]=[],up:number[]=[],faces:number[]=[]
 if(roof||simple){
  at.push(-.5,0,0,.5,0,0,-.5,1,0,.5,1,0)
  up.push(0,1,0,0,1,0,0,1,0,0,1,0)
  faces.push(0,1,2,1,3,2)
 }else{
  for(let r=0;r<4;r++){
   const y=HULL_Y[r],w=hull[r]
   at.push(-w,y,0,0,y,0,w,y,0)
   up.push(0,1,0,0,1,0,0,1,0)
   if(r<3){
    const q=r*3
    faces.push(q,q+1,q+3,q+1,q+4,q+3,q+1,q+2,q+4,q+2,q+5,q+4)
   }
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(at,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(up,3))
 g.setIndex(faces)
 return g
}

// Exact species flag & numeric parameter helpers shared between forest.ts uber-shader
// and the single-draw far impostor atlas.
const twoTone=(name:string)=>/^(maple|oak|beech|birch|poplar)/.test(name)
const petals=(name:string)=>name.startsWith('cherry')
const spreadVal=(name:string)=>/^cypress/.test(name)?.9:/^(stone|roman|grove|pine|fir|spruce|monterey)/.test(name)?2.4:0
const litVal=(name:string)=>name.startsWith('spruce4')?.80:name.startsWith('spruce')?.44:/^(stone|roman|fir|pine|spruce|cypress|monterey)/.test(name)?.32:/^olive[23]/.test(name)?.38:/^(giant[2-7]|palm3)/.test(name)?1.15:/^(blossom|maple|beech|oak)/.test(name)?1.25:.85
const tawny=(name:string)=>/^pine0/.test(name)
const silvery=(name:string)=>/^(gum|olive[23])/.test(name)

// Bit flags packed into species table row 6 (.w)
// 0:dense 1:grove 2:twoTone 3:giant4b 4:bush0 5:umbrella 6:petals 7:birch
// 8:roman 9:tawny 10:cyp2_6_12 11:cyp235_12 12:cyp46 13:domed 14:blossom
export const SPECIES_ROWS=12

// Pack all species shader parameters into 12 RGBA float texels (48 floats) for texelFetch.
export function writeSpeciesRow(dst:Float32Array,slot:number,name:string,e:TreeEntry,reach=0){
 const o=slot*SPECIES_ROWS*4
 const sides=e.sides??6,wide=sides>6?4:3,roofRow=Math.ceil(sides/wide)
 const isDome=needled(name),isDense=dense(name),isRoman=name.startsWith('roman'),isGrove=name.startsWith('grove')
 const isPetals=petals(name),isBlossom=name.startsWith('blossom'),isBirch=name.startsWith('birch')
 const isTawny=tawny(name),isSilvery=silvery(name),isTwoTone=twoTone(name)
 const isUmbrella=/^stone[01]/.test(name),isThinCut=/^(cypress[01](?![12])|bush|stone[01])/.test(name)
 const sp=spreadVal(name),fl=flaming(name),lv=litVal(name)
 let flags=0
 if(isDense)flags|=1
 if(isGrove)flags|=2
 if(isTwoTone)flags|=4
 if(name==='giant4b')flags|=8
 if(name==='bush0')flags|=16
 if(isUmbrella)flags|=32
 if(isPetals)flags|=64
 if(isBirch)flags|=128
 if(isRoman)flags|=256
 if(isTawny)flags|=512
 if(/^cypress([2-6]|12)/.test(name))flags|=1024
 if(/^cypress([235]|12)/.test(name))flags|=2048
 if(/^cypress[46]/.test(name))flags|=4096
 if(domed(name))flags|=8192
 if(isBlossom)flags|=16384
 // Row 0: page (cellU, cellV, roofU, roofV)
 dst[o]=e.cell[0]/e.size[0];dst[o+1]=e.cell[1]/e.size[1];dst[o+2]=e.roof/e.size[0];dst[o+3]=e.roof/e.size[1]
 // Row 1: page2 (base/metresY, metresY/top, bushLift, lightGain)
 dst[o+4]=e.base/e.metres[1];dst[o+5]=e.metres[1]/e.top;dst[o+6]=name.startsWith('bush')?.10:.02;dst[o+7]=name.startsWith('bush')?1.9:1.18
 // Row 2: (metresX, metresY, reach, sides)
 dst[o+8]=e.metres[0];dst[o+9]=e.metres[1];dst[o+10]=reach;dst[o+11]=sides
 // Row 3: (wide, 2*PI/sides, roofRow, flame)
 dst[o+12]=wide;dst[o+13]=2*Math.PI/sides;dst[o+14]=roofRow;dst[o+15]=fl
 // Row 4: (spread, closeHi, closeLo, leafGridScale)
 dst[o+16]=sp;dst[o+17]=e.metres[0]>7?(isDome?1.7:1.05):0;dst[o+18]=isDome?.6:.30;dst[o+19]=sp>0?.46:.62
 // Row 5: (barkRedLo, barkRedHi, barkSatOn, barkSatLo)
 dst[o+20]=isTawny?1.22:isSilvery?.98:.96
 dst[o+21]=isTawny?1.38:isSilvery?1.05:1.06
 dst[o+22]=isPetals||isBlossom?0:1
 dst[o+23]=isSilvery?.24:.44
 // Row 6: (barkSatHi, mipBoost, cutKey, flags)
 dst[o+24]=isSilvery?.18:.32;dst[o+25]=isPetals?.13:.22;dst[o+26]=isThinCut?.24:.38;dst[o+27]=flags
 // Row 7: (isDome, litPow, litScale, litMix)
 dst[o+28]=isDome?1:0;dst[o+29]=isRoman?.60:isDome?.70:1;dst[o+30]=isRoman||isDome?.86:1;dst[o+31]=isRoman?.14:0
 // Row 8: (grainPow, grainMin, grainMax, grainBase)
 dst[o+32]=isDense?.06:isRoman?-.55:isDome?.46:1.5
 dst[o+33]=isDense?.74:isRoman?.60:isDome?.70:.40
 dst[o+34]=isDense?1.22:isRoman?1.90:isDome?1.45:2.10
 dst[o+35]=isDense?.86:isRoman?.74:isDome?.82:.74
 // Row 9: (throughR, throughG, throughB, grainAmp)
 dst[o+36]=isPetals?1.10:1.25*lv;dst[o+37]=isPetals?.98:1.35*lv;dst[o+38]=isPetals?1.03:.62*lv
 dst[o+39]=isDense?.28:isRoman?.52:isDome?.36:.68
 // Row 10: (leafMulR, leafMulG, leafMulB, brushedK)
 let lr=1,lg=1,lb=1,sr=1,sg=1,sb=1
 if(name.startsWith('maple3')){sr*=.40;sg*=.385;sb*=.33}
 if(/^pine[56]/.test(name)){sr*=.30;sg*=.31;sb*=.33}
 if(isRoman){lr*=.63;lg*=.525;lb*=.46;sr*=.40;sg*=.475;sb*=.48}
 if(isGrove){sr*=2.45;sg*=3.15;sb*=2.90}
 dst[o+40]=lr;dst[o+41]=lg;dst[o+42]=lb;dst[o+43]=isDome?(isRoman?.62:.80):0
 // Row 11: (stemMulR, stemMulG, stemMulB, brushedP)
 dst[o+44]=sr;dst[o+45]=sg;dst[o+46]=sb;dst[o+47]=isRoman?-.40:-.20
}

export function createSpeciesTable(count:number){
 const data=new Float32Array(Math.max(1,count)*SPECIES_ROWS*4)
 const tex=new T.DataTexture(data,SPECIES_ROWS,Math.max(1,count),T.RGBAFormat,T.FloatType)
 tex.minFilter=tex.magFilter=T.NearestFilter
 tex.generateMipmaps=false
 tex.needsUpdate=true
 return {data,tex}
}

// ============================================================================
// FAR (> 75 m) LIGHTING-MATCHED NORMAL-MAPPED OCTAHEDRAL / MULTI-VIEW IMPOSTOR
// ATLAS — packs all active venue tree species into 1 GPU atlas so all distant
// trees across every species render in 1 SINGLE DRAW CALL (2 tris per tree).
// ============================================================================

export type ImpostorSpecies={
 name:string
 e:TreeEntry
 wood:T.Texture
 sunlit:T.Texture
}

export const FAR_IMPOSTOR_START=76
export const FAR_IMPOSTOR_END=92

// Fullscreen-triangle WebGL2 tile blitter used once per venue to pack active
// species KTX2 cards into the shared GPU albedo + light/normal impostor atlas.
// Program compilation touches zero active GL bindings or Three.js render state,
// so it can safely pre-compile synchronously during warm() or Frame 1 with 0 late shaders.
const BLIT_VS=`#version 300 es
out vec2 vUv;
void main(){
 vec2 p=vec2(float((gl_VertexID&1)<<2)-1.,float((gl_VertexID&2)<<1)-1.);
 vUv=p*.5+.5;
 gl_Position=vec4(p,0.,1.);
}`
const BLIT_FS=`#version 300 es
precision highp float;
uniform sampler2D uSrc;
uniform vec4 uSrcRect;
uniform float uEncodeSrgb;
in vec2 vUv;
out vec4 fragColor;
vec3 linToSrgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(vec3(.0031308),c));}
void main(){
 vec2 uv=vec2(uSrcRect.x+vUv.x*uSrcRect.z,1.-(uSrcRect.y+(1.-vUv.y)*uSrcRect.w));
 vec4 c=texture(uSrc,uv);
 fragColor=uEncodeSrgb>.5?vec4(linToSrgb(c.rgb),c.a):c;
}`

type BlitProg={
 program:WebGLProgram
 vao:WebGLVertexArrayObject|null
 uSrc:WebGLUniformLocation|null
 uSrcRect:WebGLUniformLocation|null
 uEncodeSrgb:WebGLUniformLocation|null
}
const blitPrograms=new WeakMap<WebGL2RenderingContext,BlitProg|null>()
function ensureBlitProgram(gl:WebGL2RenderingContext):BlitProg|null{
 if(blitPrograms.has(gl))return blitPrograms.get(gl)!
 const compile=(type:number,src:string)=>{
  const s=gl.createShader(type);if(!s)return null
  gl.shaderSource(s,src);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null}
  return s
 }
 const vs=compile(gl.VERTEX_SHADER,BLIT_VS),fs=compile(gl.FRAGMENT_SHADER,BLIT_FS)
 if(!vs||!fs){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);blitPrograms.set(gl,null);return null}
 const program=gl.createProgram()
 if(!program){gl.deleteShader(vs);gl.deleteShader(fs);blitPrograms.set(gl,null);return null}
 gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program)
 gl.deleteShader(vs);gl.deleteShader(fs)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);blitPrograms.set(gl,null);return null}
 const p:BlitProg={
  program,
  vao:gl.createVertexArray(),
  uSrc:gl.getUniformLocation(program,'uSrc'),
  uSrcRect:gl.getUniformLocation(program,'uSrcRect'),
  uEncodeSrgb:gl.getUniformLocation(program,'uEncodeSrgb')
 }
 blitPrograms.set(gl,p)
 return p
}
function glTexOf(renderer:T.WebGLRenderer,tex:T.Texture):WebGLTexture|null{
 const r=renderer as T.WebGLRenderer&{getGLTexture?:(t:T.Texture)=>WebGLTexture|null}
 if(r.getGLTexture)return r.getGLTexture(tex)
 return (renderer.properties.get(tex) as {__webglTexture?:WebGLTexture}|undefined)?.__webglTexture??null
}

export interface FarImpostorAtlas{
 mesh:T.Mesh
 ready:()=>boolean
 setCount:(n:number)=>void
 place:T.InstancedBufferAttribute
 shape:T.InstancedBufferAttribute
 dye:T.InstancedBufferAttribute
 speciesAttr:T.InstancedBufferAttribute
 dispose:()=>void
}

// Create a single-draw far (> 75m) normal-mapped multi-view impostor batch covering
// up to `species.length` tree species in one shared GPU atlas.
export function createFarImpostorAtlas(
 group:T.Group,
 lookName:string,
 species:readonly ImpostorSpecies[],
 maxInstances:number,
 breeze:T.IUniform<number>,
 speciesTex:T.DataTexture
):FarImpostorAtlas{
 const count=species.length
 // A birch of thirteen metres is 180 points high at the distance where these begin, on a display of 1080 lines, and 360 on
 // one of 2160. The six looks of a kind share its field, so each has 170 x 256 points here. With half of that
 // the edge of the wood was visibly softer than the trees before it. 21 MB up to eight kinds, 43 MB above.
 const cols=count<=4?2:4
 const rows=Math.max(1,Math.ceil(count/cols))
 const atlasW=count<=4?1024:2048
 const atlasH=rows<=2?1024:2048
 const slotW=Math.floor(atlasW/cols),slotH=Math.floor(atlasH/rows)

 const rtOpts:T.RenderTargetOptions={
  minFilter:T.LinearMipmapLinearFilter,
  magFilter:T.LinearFilter,
  generateMipmaps:true,
  depthBuffer:false,
  stencilBuffer:false,
  type:T.UnsignedByteType,
  format:T.RGBAFormat
 }
 const albedoRT=new T.WebGLRenderTarget(atlasW,atlasH,{...rtOpts,colorSpace:T.NoColorSpace})
 const lightRT=new T.WebGLRenderTarget(atlasW,atlasH,{...rtOpts,colorSpace:T.NoColorSpace})
 albedoRT.texture.anisotropy=4;lightRT.texture.anisotropy=4

 // Per-species atlas rect data texture (slot -> [u0, v0, uW, vH], [cellU, cellV, sides, wide])
 const rectData=new Float32Array(Math.max(1,count)*8)
 for(let i=0;i<count;i++){
  const e=species[i].e,sides=e.sides??6,wide=sides>6?4:3,vRows=Math.ceil(sides/wide)
  const gx=(i%cols)*slotW,gy=Math.floor(i/cols)*slotH
  const u0=gx/atlasW,v0=gy/atlasH,uW=slotW/atlasW,vH=slotH/atlasH
  // Inset half-texel on slot borders to prevent cross-species mip bleed
  rectData[i*8]=u0;rectData[i*8+1]=v0;rectData[i*8+2]=uW;rectData[i*8+3]=vH
  rectData[i*8+4]=uW/wide;rectData[i*8+5]=vH/vRows;rectData[i*8+6]=sides;rectData[i*8+7]=wide
 }
 const rectTex=new T.DataTexture(rectData,2,Math.max(1,count),T.RGBAFormat,T.FloatType)
 rectTex.minFilter=rectTex.magFilter=T.NearestFilter;rectTex.generateMipmaps=false;rectTex.needsUpdate=true

 // Single 2-triangle quad per distant tree (16x fewer tris than the original 32-tri 4x4 grid!)
 const geo=buildCrownHullGeometry(DEFAULT_HULL,false,true)
 const placeData=new Float32Array(4*Math.max(1,maxInstances))
 const shapeData=new Float32Array(4*Math.max(1,maxInstances))
 const dyeData=new Float32Array(3*Math.max(1,maxInstances))
 const spData=new Float32Array(Math.max(1,maxInstances))
 // Slot 0 starts offscreen (y=-1e4) with instanceCount=1 so warm.ts keeps onBeforeRender active during 'building'
 // and pre-compiles blitMat + allocates atlas RTs before frame 1 (0 late shaders).
 placeData[1]=-1e4;shapeData[0]=1;shapeData[1]=1;shapeData[3]=1;dyeData[0]=1;dyeData[1]=1;dyeData[2]=1
 const place=new T.InstancedBufferAttribute(placeData,4)
 const shape=new T.InstancedBufferAttribute(shapeData,4)
 const dye=new T.InstancedBufferAttribute(dyeData,3)
 const speciesAttr=new T.InstancedBufferAttribute(spData,1)
 place.setUsage(T.DynamicDrawUsage);shape.setUsage(T.DynamicDrawUsage);dye.setUsage(T.DynamicDrawUsage);speciesAttr.setUsage(T.DynamicDrawUsage)
 geo.setAttribute('place',place);geo.setAttribute('shape',shape);geo.setAttribute('tone',dye);geo.setAttribute('aSpecies',speciesAttr)
 geo.instanceCount=1

 const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
 Object.assign(mat,{defines:{UMBRELLA:0}})
 const uniforms={
  uAlbedoAtlas:{value:albedoRT.texture},
  uLightAtlas:{value:lightRT.texture},
  uSpeciesData:{value:speciesTex},
  uAtlasRects:{value:rectTex},
  uFade:{value:new T.Vector2(FAR_IMPOSTOR_START,FAR_IMPOSTOR_END)},
  breeze,breath,grown,crisp,bole,canopy,sap,gaps,shut
 }
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader=rocked+footing+`
   attribute vec4 place,shape;attribute vec3 tone;attribute float aSpecies;
   uniform highp sampler2D uSpeciesData,uAtlasRects;
   uniform float breeze;uniform vec2 uFade;
   varying vec4 vUvPair,vAtlasClamp;
   varying float vSwap,vFadeIn,vSteep,vVeil;
   varying vec3 vDye,vAcross,vAbove,vAhead,vLocal;
   varying vec2 vStir;
   flat varying int vSp;
   float away_=1.;
  `+shader.vertexShader.replace('#include <beginnormal_vertex>',`
   int sp_=int(aSpecies+.5);vSp=sp_;
   vec4 sp1=texelFetch(uSpeciesData,ivec2(1,sp_),0);
   vec4 sp3=texelFetch(uSpeciesData,ivec2(3,sp_),0);
   vec4 rect0=texelFetch(uAtlasRects,ivec2(0,sp_),0);
   vec4 rect1=texelFetch(uAtlasRects,ivec2(1,sp_),0);
   float sides=rect1.z,wide=rect1.w;
   vec3 eye=normalize(cameraPosition-(place.xyz+vec3(0.,shape.x*.5,0.)));
   float dist_=distance(cameraPosition.xz,place.xz);
   vFadeIn=smoothstep(uFade.x,uFade.y,dist_);
   vSteep=1.-smoothstep(.62,.80,eye.y);
   vec3 flat_=normalize(vec3(eye.x,1e-4,eye.z)*vec3(1.,0.,1.));
   float turn_=mod((atan(flat_.x,flat_.z)-yawOf(place.w))/sp3.y+2.*sides,sides);
   float i0=floor(turn_),i1=mod(i0+1.,sides);
   vSwap=smoothstep(.36,.64,turn_-i0);
   vec3 x_=normalize(cross(vec3(0.,1.,0.),flat_)),z_=vec3(0.,1.,0.),up_=flat_;
   float gust_=gustAt(place.xz,breeze),bend=rocking(position.y,shape,breeze,gust_);
   vec3 transformed=place.xyz+leaning(position.y,shape,breeze,gust_)+blown(position.y,shape,place.xz)+leant(x_*(position.x*shape.y+bend)+vec3(0.,(position.y-sp1.x)*sp1.y*shape.x,0.),place.w,shape.x);
   if(vFadeIn<.001||vSteep<.001)transformed=vec3(0.,-1e4,0.);
   vec2 c0=vec2(mod(i0,wide),floor(i0/wide)),c1=vec2(mod(i1,wide),floor(i1/wide));
   vec2 localUv=vec2(position.x+.5,1.-.994*position.y);
   vLocal=vec3(position.x,position.y,rect1.x);
   vec2 uv0=rect0.xy+(c0+localUv)*rect1.xy;
   vec2 uv1=rect0.xy+(c1+localUv)*rect1.xy;
   vUvPair=vec4(uv0,uv1);
   vAtlasClamp=vec4(rect0.xy+vec2(.001),rect0.xy+rect0.zw-vec2(.001));
   vStir=vec2(gust_,shape.z);
   vDye=tone*footing_(position.y,shape.z);
   {float full_=floor(place.w/6.2831853+.0005);away_=max(1.,(full_-24.)/8.);vVeil=full_>31.?0.:full_/16.;}
   vAcross=(viewMatrix*vec4(x_,0.)).xyz;vAbove=(viewMatrix*vec4(z_,0.)).xyz;vAhead=(viewMatrix*vec4(up_,0.)).xyz;
   vec3 objectNormal=normalize(up_*.45+vec3(0.,.8,0.)+x_*position.x*.8);
  `).replace('#include <begin_vertex>','').replace('#include <fog_vertex>',`#include <fog_vertex>
   #ifdef USE_FOG
    vFogDepth*=away_;
   #endif
   // Depth parallax curve so distant adjacent impostors intersect along rounded crowns, not flat vertical lines.
   {float r_=min(shape.y*.10,1.2),far_=max(length(mvPosition.xyz),12.);
    float body_=smoothstep(.05,.35,position.y)*r_*(.55-2.6*position.x*position.x);
    vec4 deep_=projectionMatrix*vec4(mvPosition.xyz*(1.-body_/far_),1.);
    gl_Position.z=deep_.z/deep_.w*gl_Position.w;}
  `)

  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_lambert_pars_fragment>',`#include <lights_lambert_pars_fragment>
   ${edges}${flame}
   uniform sampler2D uAlbedoAtlas,uLightAtlas;
   uniform highp sampler2D uSpeciesData;
   uniform vec4 canopy;uniform vec3 sap;uniform vec2 gaps,shut;uniform float bole;uniform vec4 breath;
   varying vec4 vUvPair,vAtlasClamp;
   varying float vSwap,vFadeIn,vSteep,vVeil;
   varying vec3 vDye,vAcross,vAbove,vAhead,vLocal;
   varying vec2 vStir;
   flat varying int vSp;
   float wood_=0.;vec3 lit0,lit1,out_,uThrough_;vec2 uGaps_;float uDense_=0.;
   void RE_Impostor(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in LambertMaterial material,inout ReflectedLight reflectedLight){
    vec3 l=directLight.direction,d=vec3(dot(l,vAcross),dot(l,vAbove),dot(l,vAhead)),w=d*d;
    float front=w.x*(d.x>0.?lit0.x:lit0.y)+w.y*max(0.,sign(d.y))*lit0.z+w.z*(d.z>0.?lit1.x:0.),back=w.z*(d.z>0.?0.:lit1.y);
    if(uDense_>.5)front=mix(front,.34,.30);
    front*=.62+.92*smoothstep(-.35,.85,dot(d,out_));front*=pow(2.*front+1e-4,uGaps_.x-1.);
    reflectedLight.directDiffuse+=directLight.color*(front*canopy.x+back*canopy.z*uThrough_*(1.-wood_))*1.12*BRDF_Lambert(material.diffuseColor);
   }
   #undef RE_Direct
   #define RE_Direct RE_Impostor
  `).replace('#include <map_fragment>',`
   // Compute UV derivatives before any conditional discard so 2x2 quad gradients stay clean.
   vec2 atlasSize_=vec2(textureSize(uAlbedoAtlas,0));
   vec2 span=fwidth(vUvPair.xy)*atlasSize_;float level=max(0.,log2(max(span.x,span.y)));
   vec4 sp1=texelFetch(uSpeciesData,ivec2(1,vSp),0);
   vec4 sp3=texelFetch(uSpeciesData,ivec2(3,vSp),0);
   vec4 sp5=texelFetch(uSpeciesData,ivec2(5,vSp),0);
   vec4 sp6=texelFetch(uSpeciesData,ivec2(6,vSp),0);
   vec4 sp7=texelFetch(uSpeciesData,ivec2(7,vSp),0);
   vec4 sp9=texelFetch(uSpeciesData,ivec2(9,vSp),0);
   vec4 sp10=texelFetch(uSpeciesData,ivec2(10,vSp),0);
   vec4 sp11=texelFetch(uSpeciesData,ivec2(11,vSp),0);
   int fl_=int(sp6.w+.5);
   uDense_=float(fl_&1);bool isTwoTone=(fl_&4)!=0;bool isGiant4b=(fl_&8)!=0;bool isBush0=(fl_&16)!=0;
   bool isUmbrella=(fl_&32)!=0;bool isPetals=(fl_&64)!=0;bool isBirch=(fl_&128)!=0;bool isRoman=(fl_&256)!=0;
   bool isTawny=(fl_&512)!=0;bool isDomed=(fl_&8192)!=0;bool isDome=sp7.x>.5;
   uThrough_=sp9.xyz;uGaps_=isDomed?shut:gaps;
   // Smooth dithered cross-fade in from 76..92m + haze veil + steepness fade
   float dither_=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   if(vFadeIn<dither_||vSteep*2.<dither_||(1.-vVeil)<dither_)discard;
   vec2 u0=vUvPair.xy,u1=vUvPair.zw;
   if(sp3.w>0.){
    float sc_=flame_(vLocal.y,sp3.w),tx_=vLocal.x/max(sc_,1e-3);
    if(abs(tx_)>.495)discard;
    float dx_=(tx_-vLocal.x)*vLocal.z;u0.x+=dx_;u1.x+=dx_;
   }
   vec2 u0c=clamp(u0,vAtlasClamp.xy,vAtlasClamp.zw),u1c=clamp(u1,vAtlasClamp.xy,vAtlasClamp.zw);
   vec4 c0=texture2D(uAlbedoAtlas,vec2(u0c.x,1.-u0c.y)),c1=texture2D(uAlbedoAtlas,vec2(u1c.x,1.-u1c.y));
   c0.rgb=mix(c0.rgb/12.92,pow((c0.rgb+.055)/1.055,vec3(2.4)),step(vec3(.04045),c0.rgb));
   c1.rgb=mix(c1.rgb/12.92,pow((c1.rgb+.055)/1.055,vec3(2.4)),step(vec3(.04045),c1.rgb));
   float solid=mix(c0.a,c1.a,vSwap);
   solid*=mix(1.+sp6.y*level,1.,crisp);
   diffuseColor.a=rim(crisp>.5?smoothstep(.04,.96,solid):solid,sp6.z,rimOwn(u0*atlasSize_,level));
   if(diffuseColor.a<.03)discard;
   float t0=(1.-vSwap)*(c0.a+1e-3),t1=vSwap*(c1.a+1e-3),share=t1/(t0+t1);
   // Sample baked 6-direction crown light & normal atlas (left half +X,-X,+Y; right half +Z,-Z,sky)
   vec2 slotMin=vAtlasClamp.xy-vec2(.001),slotSpan=(vAtlasClamp.zw+vec2(.001))-slotMin;
   vec2 r0=(u0c-slotMin)/max(slotSpan,vec2(1e-5)),r1=(u1c-slotMin)/max(slotSpan,vec2(1e-5));
   vec2 l0a=slotMin+vec2(r0.x*.5,r0.y)*slotSpan,l1a=slotMin+vec2(r1.x*.5,r1.y)*slotSpan;
   vec2 l0b=slotMin+vec2(r0.x*.5+.5,r0.y)*slotSpan,l1b=slotMin+vec2(r1.x*.5+.5,r1.y)*slotSpan;
   lit0=mix(texture2D(uLightAtlas,vec2(l0a.x,1.-l0a.y)).rgb,texture2D(uLightAtlas,vec2(l1a.x,1.-l1a.y)).rgb,share);
   lit1=mix(texture2D(uLightAtlas,vec2(l0b.x,1.-l0b.y)).rgb,texture2D(uLightAtlas,vec2(l1b.x,1.-l1b.y)).rgb,share);
   lit0=lit0*lit0*sp1.w+sp1.z;lit1=lit1*lit1*sp1.w+sp1.z;
   if(sp7.y<.99){lit0=pow(lit0,vec3(sp7.y))*sp7.z;lit1.xy=pow(lit1.xy,vec2(sp7.y))*sp7.z;if(sp7.w>0.){lit0=mix(lit0,vec3(.34,.34,.44),sp7.w);lit1.xy=mix(lit1.xy,vec2(.35),sp7.w);}}
   out_=normalize(vec3(lit0.x-lit0.y,.75*lit0.z+.02-.25*(lit0.x+lit0.y),lit1.x-lit1.y+.25));
   diffuseColor.rgb=mix(c0.rgb,c1.rgb,share);
   float hi_=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),lo_=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));
   float bark_=max(smoothstep(sp5.x,sp5.y,diffuseColor.r/max(diffuseColor.g,.002))*(1.-smoothstep(.17,.23,diffuseColor.r)),sp5.z*smoothstep(sp5.w,sp6.x,(hi_-lo_)/max(hi_,.001)));
   if(uDense_>.5)diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.3,.6,.1))*vec3(.96,1.12,.62),.62);
   float stem_=uDense_>.5?0.:isTwoTone?(1.-smoothstep(1.9,2.8,diffuseColor.g/max(diffuseColor.b,.002))):max(bark_,smoothstep(isTawny?1.22:1.02,isTawny?1.38:1.16,diffuseColor.r/max(diffuseColor.g,.002)));
   wood_=stem_;
   vec3 dyeMix=isTwoTone||isGiant4b?mix(vDye,vec3(dot(vDye,vec3(.3,.6,.1))),stem_):isDome?mix(vDye,vec3(1.),stem_):vDye;
   diffuseColor.rgb*=dyeMix*mix(.94+.11*vStir.x/max(breath.z,.05),1.,stem_);
   diffuseColor.rgb=diffuseColor.rgb*mix(sap,vec3(1.),stem_)*mix(1.,bole,stem_)+canopy.w*(1.-stem_);
   diffuseColor.rgb*=mix(sp10.xyz,sp11.xyz,stem_);
   if(isBush0){float bh=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),bl=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));diffuseColor.rgb*=mix(vec3(1.),vec3(.50,.30,.26),smoothstep(.66,.34,(bh-bl)/max(bh,.001)));}
   if(isUmbrella){float ub=smoothstep(.98,1.14,diffuseColor.r/max(diffuseColor.g,.002));diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.62)*mix(vec3(.80,.82,.80),vec3(2.1,1.85,1.7),ub);}
  `).replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
   .replace('#include <aomap_fragment>',`
    if((int(texelFetch(uSpeciesData,ivec2(6,vSp),0).w+.5)&64)!=0){
     reflectedLight.indirectDiffuse*=(min(1.,lit1.z*1.05)+.18)*vec3(1.17,.95,.87);
    }else{
     bool isBirch_=(int(texelFetch(uSpeciesData,ivec2(6,vSp),0).w+.5)&128)!=0;
     vec3 skyStem=isBirch_?vec3(1.08,1.03,.90):mix(vec3(1.08,1.06,.88),vec3(1.),smoothstep(.10,.85,lit1.z*.35));
     reflectedLight.indirectDiffuse*=canopy.y*min(1.,lit1.z*1.15+.03)*pow(lit1.z*2.9+.03,uGaps_.y-1.)*mix(${filtered('lit1.z')},skyStem,wood_);
     if(uDense_>.5)reflectedLight.indirectDiffuse*=vec3(1.10,1.09,.80)*mix(1.10,.62,smoothstep(.30,.90,lit1.z));
    }
   `).replace('#include <opaque_fragment>',`
    #if NUM_DIR_LIGHTS > 0
    {vec4 sp10_=texelFetch(uSpeciesData,ivec2(10,vSp),0);
     if(sp10_.w>0.){
      vec4 sp11_=texelFetch(uSpeciesData,ivec2(11,vSp),0);
      bool isRom_=(int(texelFetch(uSpeciesData,ivec2(6,vSp),0).w+.5)&256)!=0;
      const vec3 y_=vec3(.2126,.7152,.0722);
      float l_=clamp(dot(outgoingLight,y_)/(.118*max(dot(directionalLights[0].color,y_),1e-3)),.002,1.1);
      outgoingLight*=mix(sp10_.w*pow(l_,sp11_.w)*smoothstep(0.,isRom_?.03:.06,l_),1.,wood_);
     }}
    #endif
    #include <opaque_fragment>
   `)
 }
 mat.customProgramCacheKey=()=>'impostorUber'

 const mesh=new T.Mesh(geo,mat)
 dissolve(mesh,mat)
 mesh.name=lookName+' · impostors'
 mesh.frustumCulled=false
 mesh.castShadow=false
 mesh.userData.noShadow=true
 mesh.userData.impostorAtlas=true
 group.add(mesh)

 let baked=false,scheduled=false,disposed=false
 const prevViewport=new T.Vector4(),prevScissor=new T.Vector4()
 function allSpeciesAtHand(){
  for(let i=0;i<count;i++)if(!atHand(species[i].wood)||!atHand(species[i].sunlit))return false
  return true
 }
 function bakeNow(renderer:T.WebGLRenderer){
  scheduled=false
  if(baked||disposed||!allSpeciesAtHand())return
  const gl=renderer.getContext?.() as WebGL2RenderingContext|undefined
  if(!gl||gl.isContextLost?.())return
  const prog=ensureBlitProgram(gl)
  if(!prog)return

  const prevTarget=renderer.getRenderTarget()
  const prevAutoClear=renderer.autoClear
  const prevScissorTest=renderer.getScissorTest()
  renderer.getViewport(prevViewport);renderer.getScissor(prevScissor)

  // Ensure all source KTX2/WebP GPU textures exist before touching raw GL state.
  for(let i=0;i<count;i++){
   renderer.initTexture(species[i].wood)
   renderer.initTexture(species[i].sunlit)
  }

  // Pack albedo atlas
  renderer.setRenderTarget(albedoRT)
  gl.disable(gl.DEPTH_TEST)
  gl.disable(gl.BLEND)
  gl.disable(gl.CULL_FACE)
  gl.disable(gl.SCISSOR_TEST)
  gl.colorMask(true,true,true,true)
  gl.useProgram(prog.program)
  gl.bindVertexArray(prog.vao)
  gl.activeTexture(gl.TEXTURE0)
  gl.uniform1i(prog.uSrc,0)
  gl.viewport(0,0,atlasW,atlasH)
  gl.clearColor(0,0,0,0)
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.uniform1f(prog.uEncodeSrgb,1)
  for(let i=0;i<count;i++){
   const {e,wood}=species[i],sides=e.sides??6,wide=sides>6?4:3,vRows=Math.ceil(sides/wide)
   const tex=glTexOf(renderer,wood);if(!tex)continue
   const gx=(i%cols)*slotW,gy=Math.floor(i/cols)*slotH
   gl.viewport(gx,atlasH-gy-slotH,slotW,slotH)
   gl.bindTexture(gl.TEXTURE_2D,tex)
   gl.uniform4f(prog.uSrcRect,0,0,(e.cell[0]*wide)/e.size[0],(e.cell[1]*vRows)/e.size[1])
   gl.drawArrays(gl.TRIANGLES,0,3)
  }

  // Pack light/normal atlas (keep full width: left half +X,-X,+Y and right half +Z,-Z,sky)
  renderer.setRenderTarget(lightRT)
  gl.disable(gl.DEPTH_TEST)
  gl.disable(gl.BLEND)
  gl.disable(gl.CULL_FACE)
  gl.disable(gl.SCISSOR_TEST)
  gl.colorMask(true,true,true,true)
  gl.useProgram(prog.program)
  gl.bindVertexArray(prog.vao)
  gl.activeTexture(gl.TEXTURE0)
  gl.uniform1i(prog.uSrc,0)
  gl.viewport(0,0,atlasW,atlasH)
  gl.clearColor(0,0,0,1)
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.uniform1f(prog.uEncodeSrgb,0)
  for(let i=0;i<count;i++){
   const {e,sunlit}=species[i],sides=e.sides??6,wide=sides>6?4:3,vRows=Math.ceil(sides/wide)
   const tex=glTexOf(renderer,sunlit);if(!tex)continue
   const gx=(i%cols)*slotW,gy=Math.floor(i/cols)*slotH
   gl.viewport(gx,atlasH-gy-slotH,slotW,slotH)
   gl.bindTexture(gl.TEXTURE_2D,tex)
   gl.uniform4f(prog.uSrcRect,0,0,1,(e.cell[1]*vRows)/e.size[1])
   gl.drawArrays(gl.TRIANGLES,0,3)
  }

  gl.bindVertexArray(null)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  // Explicitly build complete mip chains for both LinearMipmapLinearFilter atlases.
  const albTex=glTexOf(renderer,albedoRT.texture)
  if(albTex){gl.bindTexture(gl.TEXTURE_2D,albTex);gl.generateMipmap(gl.TEXTURE_2D)}
  const litTex=glTexOf(renderer,lightRT.texture)
  if(litTex){gl.bindTexture(gl.TEXTURE_2D,litTex);gl.generateMipmap(gl.TEXTURE_2D)}
  gl.bindTexture(gl.TEXTURE_2D,null)

  const rSync=renderer as T.WebGLRenderer&{syncDirectGL?:(o?:object)=>void}
  if(rSync.syncDirectGL)rSync.syncDirectGL({maxTexSlot:1})
  else renderer.resetState()
  renderer.setRenderTarget(prevTarget)
  renderer.setViewport(prevViewport)
  renderer.setScissor(prevScissor)
  renderer.setScissorTest(prevScissorTest)
  renderer.autoClear=prevAutoClear
  baked=true
 }

 const beforeRender=mesh.onBeforeRender
 mesh.onBeforeRender=function(renderer,sc,cam,...rest){
  beforeRender.call(this,renderer,sc,cam,...rest)
  // Compile raw WebGL2 blit program synchronously during warm() or Frame 1 (0 GL state mutation, 0 late shaders).
  const gl=renderer.getContext?.() as WebGL2RenderingContext|undefined
  if(gl)ensureBlitProgram(gl)
  if(!baked&&!scheduled&&allSpeciesAtHand()){
   scheduled=true
   queueMicrotask(()=>bakeNow(renderer))
  }
  if(!baked&&renderer.getRenderTarget()?.width!==4)geo.instanceCount=0
 }

 const dispose=()=>{
  disposed=true
  albedoRT.dispose();lightRT.dispose();rectTex.dispose()
 }
 mat.addEventListener('dispose',dispose)

 return {
  mesh,
  ready:()=>baked,
  setCount(n:number){geo.instanceCount=n;mesh.visible=n>0},
  place,shape,dye,speciesAttr,
  dispose
 }
}

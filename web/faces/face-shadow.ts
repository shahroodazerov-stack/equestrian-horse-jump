// A shadow picture for one head. The picture that follows the pair has nine millimetres to a
// point, so the peak, the nose and the strap could not draw a line on a cheek with it.
// This one covers forty centimetres round the head, four tenths of a millimetre to a point, and
// is drawn only while a lens is near enough to see it.
//
// It belongs to the first lamp that throws shadows. For every other lamp, and from further
// away, skin-shader.ts reads the arcs that were baked for the head at rest.
import * as T from 'three'
import {depthSheet} from '../sun-shadow'
import {movesPars,uniformsOf,type Felt,type Moves} from '../people/face-shapes'
import {pieces,type Suit} from '../people/suit'

// The sun is .0093 wide, and haze makes it wider. The peak draws one hard line across the cheekbones on a clear day.
const VEIL=.015
const HALF=.20,DEEP=.36,SIZE=1024
// way: from the view to the lamp's own frame, in metres, the middle of the head at nought. wide: how much
// the edge of a shadow grows for each metre between the thing and the skin.
export type FaceShade={map:{value:T.Texture|null},way:{value:T.Matrix4},on:{value:number},wide:{value:number}}
export const noShade=():FaceShade=>({map:{value:null},way:{value:new T.Matrix4()},on:{value:0},wide:{value:.01}})
export const shadeUniforms=(s:FaceShade)=>({faceDark:s.map,faceLamp:s.way,faceOn:s.on,faceWide:s.wide})
// at: the point as the lens sees it, n: how the surface lies there. Red light creeps under the skin for
// some millimetres and rounds the edge of a shadow, blue hardly does: scatter in metres, .0017 for skin, 0 for the rest.
export const shadePars=`
 uniform highp sampler2D faceDark;uniform mat4 faceLamp;uniform float faceOn,faceWide;
 vec3 faceShade(vec3 at,vec3 n,float scatter){
  vec3 p=(faceLamp*vec4(at,1.)).xyz,m=mat3(faceLamp)*n;
  if(max(max(abs(p.x),abs(p.y)),abs(p.z)*${(HALF/DEEP).toFixed(4)})>${(HALF-.004).toFixed(4)})return vec3(1.);
  // The surface itself rises towards the lamp on one side. Near its own edge of light it must not take itself for a roof.
  // Nor may it be let off too much: then a cheek close behind the wing of the nose, or below the bridge, was lit right
  // through the nose, in small bright spots.
  vec2 slope=-m.xy/max(m.z,.22);slope*=min(1.,1.6/max(length(slope),1e-3));float own=.0005+.0008*smoothstep(.42,.0,m.z);
  float turn=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+dot(viewMatrix[3].xyz,vec3(13.7,91.1,47.3))+dot(viewMatrix[0].xyz,vec3(437.,613.,271.)));
  float reach=clamp(.16*faceWide,.0014,.034),over=0.,hits=0.;
  // 3 rotated blocker-search taps (reused in the filter when within penumbra) + 5 rotated Poisson filter taps = 8 taps total.
  float sr0,sr1,sr2,su0,su1,su2;
  for(int i=0;i<3;i++){float r=sqrt((float(i)+.5)/3.)*reach,a=float(i)*2.39996+turn;vec2 d=r*vec2(cos(a),sin(a));
   float z=${DEEP.toFixed(2)}-${(2*DEEP).toFixed(2)}*textureLod(faceDark,(p.xy+d)*${(.5/HALF).toFixed(4)}+.5,0.).r,up=z-p.z-dot(slope,d);
   if(i==0){sr0=r;su0=up;}else if(i==1){sr1=r;su1=up;}else{sr2=r;su2=up;}
   if(up>own+.3*r){over+=up;hits++;}}
  if(hits<.5&&scatter==0.)return vec3(1.);
  float edge=max(.0006,hits>.5?over/hits*faceWide:0.);vec3 wide=sqrt(vec3(edge*edge)+scatter*scatter*vec3(1.,.42,.26)),invW2=1./(wide*wide),lit=vec3(0.),sum=vec3(1e-4);float far=wide.r*1.7;
  if(sr0<=far*1.05){vec3 w=sr0*exp(-sr0*sr0*invW2);lit+=w*step(su0,own+.3*sr0);sum+=w;}
  if(sr1<=far*1.05){vec3 w=sr1*exp(-sr1*sr1*invW2);lit+=w*step(su1,own+.3*sr1);sum+=w;}
  if(sr2<=far*1.05){vec3 w=sr2*exp(-sr2*sr2*invW2);lit+=w*step(su2,own+.3*sr2);sum+=w;}
  for(int i=0;i<5;i++){float t=(float(i)+.5)/5.,r=t*far,a=float(i+3)*2.39996+turn;vec2 d=r*vec2(cos(a),sin(a));
   float z=${DEEP.toFixed(2)}-${(2*DEEP).toFixed(2)}*textureLod(faceDark,(p.xy+d)*${(.5/HALF).toFixed(4)}+.5,0.).r;vec3 w=r*exp(-r*r*invW2);
   lit+=w*step(z-p.z-dot(slope,d),own+.3*r);sum+=w;}
  return lit/sum;
 }`

// The parts of a suit that can throw a shadow on a face, kept with the suit: helmet, strap, collar, hair.
const lists=new WeakMap<Suit,T.BufferGeometry>()
function above(suit:Suit,face:T.Vector3){
 const known=lists.get(suit);if(known)return known
 const {position:p,color:c}=suit.buffers,hide=pieces.indexOf('hide'),wool=pieces.indexOf('wool'),near=(i:number)=>Math.hypot(p.getX(i)-face.x,p.getY(i)-face.y,p.getZ(i)-face.z)<.30,all:number[]=[]
 for(const [name,list] of suit.lists.full){
  const id=pieces.indexOf(name);if(name==='skin'||name==='vest'||name==='tails'||name==='twill'||name==='boot'||name==='badge')continue
  for(let i=0;i<list.length;i+=3)if(near(list[i])&&(id!==hide||c.getW(list[i])>.5)&&(id!==wool||p.getY(list[i])>face.y-.30))all.push(list[i],list[i+1],list[i+2])
 }
 const g=new T.BufferGeometry();for(const k of ['position','skinIndex','skinWeight','color','_rest'])g.setAttribute(k,suit.buffers[k]);g.setIndex(new T.BufferAttribute(Uint32Array.from(all),1));lists.set(suit,g);return g
}

const suns=new WeakMap<T.Object3D,{lamp?:T.DirectionalLight,ago:number}>()
function sunOf(scene:T.Object3D){
 let s=suns.get(scene);if(!s)suns.set(scene,s={ago:0})
 if(s.ago--<=0||s.lamp&&(!s.lamp.visible||!s.lamp.castShadow)){
  let found:T.DirectionalLight|undefined;scene.traverseVisible(o=>{if(!found&&o instanceof T.DirectionalLight&&o.castShadow)found=o});s.lamp=found;s.ago=40
 }
 return s.lamp
}
// The picture goes with the shape of the head. The shape may be worn again by the next one who rides, so what waits for that
// knows the picture alone and not the person, who would stay in memory with everything he wears.
function goWith(g:T.BufferGeometry,own:{map?:T.WebGLRenderTarget}){const end=()=>{g.removeEventListener('dispose',end);own.map?.dispose();own.map=undefined};g.addEventListener('dispose',end)}
// near: how high the head must stand in the picture, as a share of it, before this is worth a drawing.
const NEAR=.075
export function faceShadow(o:{skin:T.SkinnedMesh,suit:Suit,head:T.Bone,face:T.Vector3,moves:Moves,felt:Felt,shade:FaceShade}){
 const {skin,shade,head}=o,eye=new T.OrthographicCamera(-HALF,HALF,HALF,-HALF,0,2*DEEP),mid=new T.Vector3(),dir=new T.Vector3(),lens=new T.Vector3(),view=new T.Matrix4(),last=new Float32Array(64).fill(NaN),now=new Float32Array(64)
 const plain=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide}),moving=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})
 // The chin strap gives way when the mouth opens, as in suit.ts. Its shade stayed where it was, a red stripe across the jaw.
 plain.onBeforeCompile=s=>{Object.assign(s.uniforms,{jaw_:{value:o.felt.value[2]},brow_:{value:o.face}});s.vertexShader='attribute vec4 color,_rest;uniform vec4 jaw_;uniform vec3 brow_;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n if(int(_rest.w*32.767+.5)==${pieces.indexOf('hide')}&&color.a>.5&&jaw_.y>0.){vec3 p_=position-brow_;transformed+=jaw_.y*smoothstep(-.055,-.095,p_.y)*smoothstep(-.050,-.004,p_.x)*vec3(-.021,-.016,0.);}`)}
 plain.customProgramCacheKey=()=>'face-shadow-strap'
 // The skin goes where the face goes. What lies inside the mouth, the sockets and the nostrils is drawn seven
 // millimetres deeper: it throws nothing on the lips and lids round it, and yet no light goes in at one nostril
 // or eye and comes out on the other side of the nose.
 moving.onBeforeCompile=s=>{Object.assign(s.uniforms,uniformsOf(o.moves,o.felt));s.vertexShader='attribute vec4 color;\n'+movesPars+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n feel();transformed+=faceWay;').replace('#include <project_vertex>',`#include <project_vertex>\n if(color.a<.5)gl_Position.z+=${(.007/DEEP).toFixed(5)};`)}
 moving.customProgramCacheKey=()=>'face-shadow-2'
 const worn=new T.SkinnedMesh(above(o.suit,o.face),plain),bare=new T.SkinnedMesh(skin.geometry,moving)
 const stage=new T.Scene();stage.matrixAutoUpdate=stage.matrixWorldAutoUpdate=false
 for(const m of [worn,bare]){m.bind(skin.skeleton,skin.bindMatrix);m.matrixAutoUpdate=m.matrixWorldAutoUpdate=m.frustumCulled=false;stage.add(m)}
 const own:{map?:T.WebGLRenderTarget}={};let map:T.WebGLRenderTarget|undefined,busy=false
 const draw=(r:T.WebGLRenderer,scene:T.Object3D,camera:T.Camera)=>{
  if(busy||(scene as T.Scene).overrideMaterial)return
  const sun=r.shadowMap.enabled?sunOf(scene):undefined
  mid.copy(o.face).add(offset).applyMatrix4(head.matrixWorld)
  const size=2*.13*camera.projectionMatrix.elements[5]/(2*Math.max(.05,lens.setFromMatrixPosition(camera.matrixWorld).distanceTo(mid)))
  if(!sun||!(camera as T.PerspectiveCamera).isPerspectiveCamera||(camera as T.PerspectiveCamera).far<=1||size<NEAR){shade.on.value=0;return}
  dir.setFromMatrixPosition(sun.matrixWorld).sub(lens.setFromMatrixPosition(sun.target.matrixWorld)).normalize()
  // Drawn again only when head, face or lamp have moved.
  now.set(head.matrixWorld.elements,0);now[16]=dir.x;now[17]=dir.y;now[18]=dir.z
  if(skin.skeleton.bones[4]!==head)now.set(skin.skeleton.bones[4].matrixWorld.elements,32)
  const fv=o.felt.value
  for(let i=0;i<fv.length;i++){const v=fv[i],k=48+4*i;now[k]=v.x;now[k+1]=v.y;now[k+2]=v.z;now[k+3]=v.w}
  eye.position.copy(mid).addScaledVector(dir,DEEP);eye.up.set(0,1,0);if(Math.abs(dir.y)>.98)eye.up.set(1,0,0);eye.lookAt(mid);eye.updateMatrixWorld()
  if(!own.map)map=undefined
  let dirty=!map
  if(!dirty)for(let i=0;i<64;i++)if(Math.abs(now[i]-last[i])>2e-6){dirty=true;break}
  if(dirty){
   last.set(now);busy=true
   if(!map){
    map=depthSheet(SIZE);map.texture.name='Face shadow';shade.map.value=map.depthTexture
    own.map=map;goWith(skin.geometry,own)
   }
   const to=r.getRenderTarget(),face=r.getActiveCubeFace(),level=r.getActiveMipmapLevel(),{autoReset}=r.info,{autoClear}=r
   bare.matrixWorld.copy(skin.matrixWorld);bare.bindMatrixInverse.copy(skin.bindMatrixInverse)
   worn.matrixWorld.copy(skin.matrixWorld);worn.bindMatrixInverse.copy(skin.bindMatrixInverse)
   r.setRenderTarget(map);r.info.autoReset=false;r.autoClear=false;r.state.buffers.depth.setMask(true);r.clear(true,true,false);r.render(stage,eye)
   r.info.autoReset=autoReset;r.autoClear=autoClear
   r.setRenderTarget(to,face,level);busy=false
  }
  // The lamp's frame has its nought in the middle of the head and its z towards the lamp.
  view.makeTranslation(0,0,DEEP).multiply(eye.matrixWorldInverse);shade.way.value.multiplyMatrices(view,camera.matrixWorld)
  const s=sun.shadow,c=s.camera as T.OrthographicCamera;shade.wide.value=s.radius>=32&&s.radius<35?Math.max(VEIL,(s.radius-32)*(c.right-c.left)/(c.far-c.near)):VEIL;shade.on.value=1
 }
 return {draw,dispose(){map?.dispose();map=own.map=undefined;plain.dispose();moving.dispose()}}
}
// From between the eyes to the middle of head and helmet.
const offset=new T.Vector3(-.075,-.015,0)

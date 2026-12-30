// It is dark under a roof, behind the boards and in every opening of a stand, on a
// grey day too: light from all sides reaches a place only as far as it sees the
// sky. The probe of the photographed sky knows nothing of roofs, so everything
// got the light of an open field.
//
// Once for each place the sky over some fifty thousand points is counted, in the
// same way as over the heads of the public (people/crowd-light.ts), and kept as a
// small block of numbers. Whatever is lit there looks itself up in it. What stands
// in the ring gets a dark foot from the picture from above in contact.ts.
import * as T from 'three'
import {openness} from '../people/crowd-light'
import type {Guest} from '../people/crowd-parties'
import {groundOf} from '../daylit'
import {blockOf,bounced,bouncedShader,field,type Bounced} from '../engine/render/bounced'
import {spotFor} from './places'
import type {LampRig} from '../engine/render/lamps'
import {onVenue} from '../venue/parts'
import {lastLight,shade} from './contact'
import {attachUber,registerNookSource,syncUberUbo,UBER_NOOK,UBER_PERSON,UBER_WOOD} from '../view/shader-uber'

// In the open that count is the first answer, for the hair of a horse and for whoever stands in a lane. What walls,
// stands, fences and public get is more than a count: the light that comes back from everything around them, in its
// own colour and from its own side (web/engine/render/bounced.ts). It is worked out on a second core while the rest of the place
// is built, and until it is there the count has its place.

// The block: metres between two points, and how many of them each way.
export const block={step:2.4,nx:72,ny:10,nz:88} as const
const {step,nx,ny,nz}=block
// What is left of the light from all sides where no sky is seen, as long as only the count is known.
export const deepest=.20
const open={
 bouncedMap:{value:null as T.Data3DTexture|null},
 bouncedRing:{value:new T.Vector3()},  // from where the light over the ring comes, and how upright it is
 bouncedUp:{value:new T.Vector3()},bouncedTall:{value:new T.Vector3()}, // the same two for each colour
 nookEase:{value:1},                   // see `eased` below
 bouncedHigh:{value:0},                // metres from the lowest layer to the highest. 0: nothing is known
 nookUnder:{value:new T.Vector4()},    // how much deeper the shade under a roof is than the light alone says: `under` of the place (moods.ts)
 nookMix:{value:1}                     // smooth fade-in when async bounced light arrives in a closed hall
}
registerNookSource(open)
const at=(i:number,n:number)=>(i-(n-1)/2)*step
export function countSky(sc:T.Object3D){
 const points:Guest[]=[]
 // openness() looks from 1.2 metres above the feet.
 for(let j=0;j<ny;j++)for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)points.push({x:at(i,nx),y:j*step-.8,z:at(k,nz),sky:1} as unknown as Guest)
 openness(sc,points,false,true)
 const data=new Uint8Array(nx*ny*nz);points.forEach((p,i)=>{data[i]=Math.round(255*((p as unknown as {sky:number}).sky??1))})
 return data
}
// NOOKED_ tells a material that made up some of this light by itself that it need not (web/arena/surfaces.ts).
// How a place keeps its roofs: 1 as counted. On a day of thin cloud the sand is as bright as the sky and lights every ceiling, and
// in the photographs of such days the wall behind the last row has two thirds of the light of the sand. Below one lifts what is
// darkest most and leaves the open alone. web/light/feature.ts sets it from `mood.nook`.
export const eased=open.nookEase
export const nookShader='#define NOOKED_\n'+bouncedShader+`
 uniform sampler2D openSky;uniform vec4 openBox;uniform float nookEase;uniform vec4 nookUnder;
 vec3 nookOpen(vec3 p,vec3 n){
  // Read a step in front of the surface: the points behind it know another room. A wall is read a little higher too: the boards before
  // the rows of a stand are lower than the points are apart, and had a bright round spot wherever one of them looked over the edge.
  vec3 k=bouncedShare(p+n*1.2+vec3(0.,.9*(1.-abs(n.y)),0.),n);k*=pow(vec3(clamp(nookUnder.w>0.?bouncedWhole(p+n*.6+vec3(0.,.6,0.)):dot(k,vec3(.2126,.7152,.0722)),.02,1.)),nookUnder.xyz);if(nookEase<1.)k=pow(max(k,vec3(.004)),vec3(nookEase));
  // The foot of what stands in the ring.
  if(openBox.z>0.&&p.y<.8&&n.y<.7){
   vec2 a=(p.xz+n.xz*.10-openBox.xy)/openBox.zw;
   // A hall that stands half in the picture and half beside it was black up to a sharp edge. So the picture ends over four metres, and
   // the foot of a wall under its own eaves keeps a third of the light: how much comes in under a roof is counted above already.
   vec2 rim=min(a,1.-a)*openBox.zw;float in_=smoothstep(.2,4.,min(rim.x,rim.y));
   if(in_>0.)k*=mix(1.,mix(max(.34,texture2D(openSky,a).r),1.,smoothstep(0.,.75,p.y))*mix(.42,1.,smoothstep(-.02,.24,p.y)),in_);
  }
  return k;
 }`
const people=/public|Ring crew/i
const never=/^(Competition surface|Run-off|Pressed sand|Standing blades|Distant blades|Photographed sky)$/
const done=new WeakSet<T.Material>()
export function nooked(m:T.Material,person:boolean){
 if(done.has(m)||!(m instanceof T.MeshStandardMaterial||m instanceof T.MeshLambertMaterial))return
 done.add(m)
 // Somebody in the crowd has his own shader for what his neighbours leave him, so here he looks up.
 // Unified via shader-uber bitmask + uNookPerson uniform so walls, stands, and crowd share one program.
 const state=attachUber(m)
 const hadVenue=state.hasNook||state.hasWood
 state.hasNook=true
 state.flags.value|=UBER_NOOK|(person?UBER_PERSON:0)
 state.nookPerson.value=person?1:0
 if(!hadVenue)m.needsUpdate=true
}
// The same for a point that only the program asks for: 1 in the open, 0 where no sky is seen.
let counted:Uint8Array|undefined
export function openAt(x:number,y:number,z:number){
 if(!counted)return 1
 const q=[x/step+(nx-1)/2,z/step+(nz-1)/2,(y-.4)/step].map((v,i)=>Math.max(0,Math.min([nx,nz,ny][i]-1.001,v))),[i,k,j]=q.map(Math.floor),[a,b,c]=[q[0]-i,q[1]-k,q[2]-j]
 let sum=0;for(let n=0;n<8;n++){const u=n&1,v=n>>1&1,w=n>>2;sum+=(u?a:1-a)*(v?b:1-b)*(w?c:1-c)*counted[(j+w)*nz*nx+(k+v)*nx+i+u]}
 return sum/255
}
// The count in the form of the light that comes back: the same grey from all sides.
function asCounted(data:Uint8Array):Bounced{
 const {nx,ny,nz,low}=field,high=block.ny*step,all=nx*ny*nz,rows=new Uint16Array(12*all),half=new Uint16Array(256)
 for(let v=0;v<256;v++){const t=Math.min(1,Math.max(0,(v/255-.03)/.89));half[v]=T.DataUtils.toHalfFloat(deepest+(1-deepest)*t*t*(3-2*t))}
 for(let j=0;j<ny;j++){const y=Math.min(block.ny-1,Math.round((high*(j/(ny-1))**2+low-.4)/step));for(let i=0;i<nx*nz;i++){const k=4*(j*nx*nz+i);rows[k]=rows[k+1]=rows[k+2]=half[data[y*nx*nz+i]]}}
 return {map:blockOf(rows),high}
}
// The points are 2.4 metres apart, and the rows of a stand are closer together than that: a point between two rows is dark, the next one looks
// over the edge and is light, so every board and every table had a chain of round spots. On the level each point takes a half of what
// the eight round it have. Above and below it nothing changes: a roof keeps the sun out.
function evened(map:T.Data3DTexture){
 const d=map.image.data as unknown as Uint16Array,{nx,nz}=field,flat=T.DataUtils.fromHalfFloat,half=T.DataUtils.toHalfFloat,row=new Float32Array(4*nx*nz),mid=new Float32Array(4*nx*nz)
 for(let j=0;j<map.image.depth;j++){
  const o=4*nx*nz*j;for(let i=0;i<row.length;i++)row[i]=flat(d[o+i])
  for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)for(let q=0,a=4*(k*nx+i),l=i?4:0,r=i<nx-1?4:0;q<4;q++,a++)mid[a]=.25*row[a-l]+.5*row[a]+.25*row[a+r]
  for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)for(let q=0,a=4*(k*nx+i),l=k?4*nx:0,r=k<nz-1?4*nx:0;q<4;q++,a++)d[o+a]=half(.25*mid[a-l]+.5*mid[a]+.25*mid[a+r])
 }
 map.needsUpdate=true
}
onVenue('nooks',({scene,course,low,sun})=>{
 counted=undefined;open.bouncedHigh.value=0;open.nookMix.value=1;{const u=course.night?0:spotFor(course)?.mood?.under??0;if(typeof u==='number')open.nookUnder.value.set(u,u,u,0);else open.nookUnder.value.set(...u,1)}
 if(low||course.mode===2)return
 const data=countSky(scene)
 // The ring itself is the open field that the light was measured for. Under a closed
 // roof there is no sky to count: a hall is lit by its lamps.
 const middle:number[]=[];for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)if(Math.abs(at(i,nx))<22&&Math.abs(at(k,nz))<30)middle.push(data[k*nx+i])
 const full=middle.sort((a,b)=>a-b)[middle.length>>1],closed=full<90
 if(!closed){for(let i=0;i<data.length;i++)data[i]=Math.min(255,Math.round(data[i]*255/full));counted=data}
 let now:Bounced|undefined,relit=scene.userData.relit as number|undefined,asked=0,gone=false,frames=0,fadeFrom=-1
 const show=(b:Bounced)=>{
  const had=!!now;now?.map.dispose();now=b;if(b.report)evened(b.map)
  open.bouncedMap.value=b.map;open.bouncedHigh.value=b.high
  const r=b.report,none=[0,0,0];open.bouncedRing.value.fromArray(r?.way??none);open.bouncedUp.value.fromArray(r?.up??none);open.bouncedTall.value.fromArray(r?.tall??none)
  // Smooth ~0.9s fade-in when async bounced light arrives after frame 1 in a closed hall (fixes pop-in).
  if(!had&&b.report&&frames>1){fadeFrom=performance.now();open.nookMix.value=0}else{fadeFrom=-1;open.nookMix.value=1}
 }
 const far=scene.getObjectByName('Distant shadow') as T.DirectionalLight|undefined,dress=course.mode===1
 // A roof that is a lamp lets the sun through in one place only, and spreads the rest of it (web/sun-shadow.ts).
 const share=(l:T.DirectionalLight)=>l===sun&&far&&far.color.g<-1&&far.color.g>-3?-2-far.color.g:1
 function ask(){
  const mine=++asked,beams=scene.children.filter((o):o is T.DirectionalLight=>o instanceof T.DirectionalLight&&o!==far&&o.visible&&o.intensity>0)
   .map(l=>({to:l.position.clone().sub(l.target.position).normalize(),light:l.color.clone().multiplyScalar(l.intensity*share(l)),top:closed||scene.userData.hall?lampsHang:course.night?mastsStand:undefined}))
  const ground=groundOf(course);scene.updateMatrixWorld()
  bounced(scene,{ground,beyond:ground.map(v=>.6*v) as [number,number,number],ring:dress?[10,30]:[30,45],sky:closed||!(scene.environment instanceof T.DataTexture)?undefined:scene.environment,strength:scene.environmentIntensity,beams,rig:scene.userData.lampRig as LampRig|undefined},b=>{if(gone||mine!==asked)b.map.dispose();else show(b)})
 }
 if(counted)show(asCounted(counted))
 ask()
 scene.traverse(o=>{if(o instanceof T.Mesh&&!never.test(o.name))for(const m of [o.material].flat())nooked(m,people.test(o.name))})
 const before=scene.onBeforeRender
 scene.onBeforeRender=(...all)=>{
  before.apply(scene,all)
  const [r,,eye]=all
  if((eye as T.PerspectiveCamera).far>1){
   frames++
   if(fadeFrom>=0){const t=Math.min(1,(performance.now()-fadeFrom)/900);open.nookMix.value=t*t*(3-2*t);if(t>=1)fadeFrom=-1}
  }
  syncUberUbo(r)
 }
 return {
  // After dark the panes give nothing and the lamps do, so the light comes from somewhere else (web/light/palace.ts).
  update(){if(scene.userData.relit!==relit){relit=scene.userData.relit;ask()}},
  change:ask,
  dispose(){gone=true;scene.onBeforeRender=before;now?.map.dispose();if(open.bouncedMap.value===now?.map){open.bouncedMap.value=null;open.bouncedHigh.value=0;open.nookMix.value=1}}
 }
})
// Metres above the ground: what is higher than that throws no shade in the light of the lamps.
const lampsHang=13,mastsStand=34

// A trunk stands under its own crown. What lights its shaded side has come off leaves
// and grass or through them, and the blue sky reaches it hardly at all. The probe
// knows only the open sky, and painted grey bark violet with it.
const wood=new WeakSet<T.Material>()
onVenue('wood',({scene,low})=>{
 if(low)return
 scene.traverse(o=>{
  const m=o instanceof T.Mesh?o.material as T.Material:undefined
  if(!m||m.name!=='Bark'||wood.has(m)||!(m instanceof T.MeshStandardMaterial||m instanceof T.MeshLambertMaterial))return
  wood.add(m)
  const state=attachUber(m)
  const hadVenue=state.hasNook||state.hasWood
  state.hasWood=true
  state.flags.value|=UBER_WOOD
  if(!hadVenue)m.needsUpdate=true
 })
 return undefined
})

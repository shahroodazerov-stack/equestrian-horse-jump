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
import {stops} from '../../content/circuit'
import {ring} from '../arena/palais-form'
import {openness} from '../people/crowd-light'
import type {Guest} from '../people/crowd-parties'
import {showerOf} from '../people/crowd-rain'
import {onVenue} from '../venue/parts'
import {lastLight,shade} from './contact'
import {lateUnderGlass} from './places'

// The block: metres between two points, and how many of them each way.
export const block={step:2.4,nx:72,ny:10,nz:88} as const
const {step,nx,ny,nz}=block
// What is left of the light from all sides where no sky is seen: on what looks up
// or to the side, on the underside of a roof, which the ring lights from below, and
// on people, whose own shader has already counted their neighbours.
export const deepest={side:.16,under:.30,people:.30}
// Share of that dark which a roof of white cloth takes away again. It lets an eighth of
// the sun through, and under a high one that is nearly as much as the shade outside has.
// The vault in Paris is glass from end to end. The iron and the walls under it have the
// light of its panes and of the bright sand on them. In photographs the pale wall
// behind the gallery is a third as bright as the floor, and here it was a tenth.
// In Shanghai the roof is deep and its deck black: seats and walls under it have a sixth of the light of the sand (photograph 605).
// At Markopoulo the lawn, a white wall and forty metres of open side throw so much under the roof that the upper rows show their blue.
const cloth:Record<string,number>={mexico:.5,rio:.5,miami:.5,glass:.26,shanghai:.05,athens:.36}
const open={
 nookLeft:{value:new T.Vector3(deepest.side,deepest.under,deepest.people)},
 nookDeep:{value:1},
 nookSky:{value:null as T.Data3DTexture|null},
 nookAt:{value:new T.Vector4(0,0,0,0)},
 // Half of the ring along x and z under a roof that is a lamp, and what is left of its light behind the rail (palace.ts).
 nookRing:{value:new T.Vector3(1e4,1e4,1)}
}
// Beside a lawn in full sun a covered stand sinks further than the share of its sky: the sun gives the ring
// five times what the sky does, and the lens is set for the ring. In broadcasts from Aachen the public under the
// roof has a third of the brightness of the grass on the screen, and the blocks beside it, in the sun, two thirds.
// Its roof is deep and dark. The others are smaller and stand higher, and more light finds its way in.
const besideTheSun:Record<string,number>={cable:2.6},smallRoof=1.45
export const underTheRoof=(scene:string)=>besideTheSun[scene]??smallRoof
const at=(i:number,n:number)=>(i-(n-1)/2)*step
export function countSky(sc:T.Object3D){
 const points:Guest[]=[]
 // openness() looks from 1.2 metres above the feet.
 for(let j=0;j<ny;j++)for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)points.push({x:at(i,nx),y:j*step-.8,z:at(k,nz),sky:1} as unknown as Guest)
 openness(sc,points,false,true)
 const data=new Uint8Array(nx*ny*nz);points.forEach((p,i)=>{data[i]=Math.round(255*((p as unknown as {sky:number}).sky??1))})
 return data
}
export const nookShader=`
 uniform highp sampler3D nookSky;uniform vec4 nookAt;uniform vec3 nookLeft,nookRing;uniform float nookDeep;uniform sampler2D openSky;uniform vec4 openBox;
 float nookOpen(vec3 p,vec3 n,float side_,float under_){
  float k=1.;
  if(nookAt.w>0.){
   vec3 q=((p+n*1.1-nookAt.xyz)/nookAt.w+.5)/vec3(${nx}.,${ny}.,${nz}.);
   if(all(greaterThan(q.xz,vec2(0.)))&&all(lessThan(q.xz,vec2(1.)))&&q.y<1.)
    {
     // A wall hides half of the sky itself, and that half never lit it: the probe is read along its normal.
     float sky_=min(1.,texture(nookSky,max(q,vec3(0.)).xzy).r*(1.75-.75*smoothstep(.15,.45,abs(n.y))));
     k=mix(mix(side_,under_,smoothstep(-.2,-.8,n.y)),1.,smoothstep(.03,.92,sky_));
     k=pow(k,nookDeep)*mix(1.,.42,smoothstep(1.,2.6,nookDeep)*smoothstep(-.3,-.8,n.y)*smoothstep(4.,7.,p.y));
     // Nothing was counted above the block and beside it. It ends softly, or every tall house shows a level line.
     vec2 rim_=min(q.xz,1.-q.xz)*vec2(${(nx*step).toFixed(1)},${(nz*step).toFixed(1)});
     k=mix(k,1.,max(smoothstep(mix(.42,.84,smoothstep(.1,.5,-n.y)),.97,q.y),1.-smoothstep(0.,9.,min(rim_.x,rim_.y))));
    }
  }
  if(nookRing.z<1.){vec2 o_=max(abs(p.xz)-nookRing.xy,0.);k*=mix(1.,nookRing.z,smoothstep(.5,4.,length(o_))*smoothstep(16.,9.,p.y));}
  // The foot of what stands in the ring.
  if(openBox.z>0.&&p.y<.8&&n.y<.7){
   vec2 a=(p.xz+n.xz*.10-openBox.xy)/openBox.zw;
   if(all(greaterThan(a,vec2(0.)))&&all(lessThan(a,vec2(1.))))
    k*=mix(texture2D(openSky,a).r,1.,smoothstep(0.,.75,p.y))*mix(.42,1.,smoothstep(-.02,.24,p.y));
  }
  return k;
 }`
const people=/public|Ring crew/i
const never=/^(Competition surface|Run-off|Pressed sand|Standing blades|Distant blades|Photographed sky)$/
const done=new WeakSet<T.Material>()
export function nooked(m:T.Material,person:boolean){
 if(done.has(m)||!(m instanceof T.MeshStandardMaterial||m instanceof T.MeshLambertMaterial))return
 done.add(m)
 lastLight(m,person?'-nook-person':'-nook',nookShader,`{float o_=nookOpen(cameraPosition-vViewPosition*mat3(viewMatrix),${person?'vec3(0.,.5,0.),nookLeft.z,nookLeft.z':'inverseTransformDirection(normal,viewMatrix),nookLeft.x,nookLeft.y'});
  reflectedLight.indirectDiffuse*=o_;reflectedLight.indirectSpecular*=o_;}`,{...open,openSky:shade.openSky,openBox:shade.openBox})
}
// The same for a point that only the program asks for: 1 in the open, 0 where no sky is seen.
let counted:Uint8Array|undefined
export function openAt(x:number,y:number,z:number){
 if(!counted||!open.nookAt.value.w)return 1
 const q=[x/step+(nx-1)/2,z/step+(nz-1)/2,(y-.4)/step].map((v,i)=>Math.max(0,Math.min([nx,nz,ny][i]-1.001,v))),[i,k,j]=q.map(Math.floor),[a,b,c]=[q[0]-i,q[1]-k,q[2]-j]
 let sum=0;for(let n=0;n<8;n++){const u=n&1,v=n>>1&1,w=n>>2;sum+=(u?a:1-a)*(v?b:1-b)*(w?c:1-c)*counted[(j+w)*nz*nx+(k+v)*nx+i+u]}
 return sum/255
}
// The same for the light of another hour. After dark the panes give nothing.
let ofRoof=0
const leave=(thin:number)=>open.nookLeft.value.set(deepest.side,deepest.under,deepest.people).multiplyScalar(1-thin).addScalar(thin)
export function underRoof(thin=ofRoof,behind=1){leave(thin);open.nookRing.value.set(ring.x+.8,ring.near+.8,behind)}
onVenue('nooks',({scene,course,low})=>{
 counted=undefined
 open.nookAt.value.w=0;open.nookRing.value.z=1
 if(low||course.mode===2)return
 const stop=stops[course.circuit?.site??0],thin=lateUnderGlass(course)?0:cloth[stop.place??stop.scene]??0
 ofRoof=thin;leave(thin)
 let sunny=false;scene.traverse(o=>{if(o instanceof T.DirectionalLight&&o.castShadow&&o.visible)sunny=true})
 open.nookDeep.value=sunny&&!thin&&!course.night&&!showerOf(course)?underTheRoof(stop.scene):1
 const data=countSky(scene)
 // The ring itself is the open field that the light was measured for. Under a closed
 // roof there is no sky to count: a hall is lit by its lamps.
 const ring:number[]=[];for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)if(Math.abs(at(i,nx))<22&&Math.abs(at(k,nz))<30)ring.push(data[k*nx+i])
 const full=ring.sort((a,b)=>a-b)[ring.length>>1]
 if(full<90)return
 for(let i=0;i<data.length;i++)data[i]=Math.min(255,Math.round(data[i]*255/full))
 counted=data
 const map=new T.Data3DTexture(data,nx,nz,ny);map.format=T.RedFormat;map.minFilter=map.magFilter=T.LinearFilter;map.unpackAlignment=1;map.needsUpdate=true
 open.nookSky.value=map;open.nookAt.value.set(at(0,nx),.4,at(0,nz),step)
 scene.traverse(o=>{if(o instanceof T.Mesh&&!never.test(o.name))for(const m of [o.material].flat())nooked(m,people.test(o.name))})
 return {dispose(){map.dispose();if(open.nookSky.value===map){open.nookSky.value=null;open.nookAt.value.w=0;open.nookRing.value.z=1}}}
})

// A trunk stands under its own crown. What lights its shaded side has come off leaves
// and grass or through them, and the blue sky reaches it hardly at all. The probe
// knows only the open sky, and painted grey bark violet with it.
const wood=new WeakSet<T.Material>(),underCrown=[1.10,1,.80],most=.85
onVenue('wood',({scene,low})=>{
 if(low)return
 scene.traverse(o=>{
  const m=o instanceof T.Mesh?o.material as T.Material:undefined
  if(!m||m.name!=='Bark'||wood.has(m))return
  wood.add(m)
  lastLight(m,'-wood',`const vec3 underCrown=vec3(${underCrown.map(v=>v.toFixed(3))});`,`{const vec3 l_=vec3(.2126,.7152,.0722);vec3 own_t=diffuseColor.rgb*underCrown;
   reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,own_t*dot(reflectedLight.indirectDiffuse,l_)/max(1e-4,dot(own_t,l_)),${most.toFixed(2)});}`,{})
 })
 return undefined
})

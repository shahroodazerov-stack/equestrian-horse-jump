// In Aachen the public says goodbye with white handkerchiefs. When the lap of honour begins they come out of the
// pockets one after the other, until half the stadium waves in time with the music.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {pairFrom,type Guest} from './crowd-parties'
import {placeOf} from './crowd-wardrobe'

const part=(x:number)=>x-Math.floor(x)
// Only every other card has a picture on its feet (crowd-acting.ts). The others wave from their seats.
const ups=(g:Guest)=>g.sheet!=='seated'||g.who!%2===1&&part(g.phase*5.31)<.9
export function linenOf(list:Guest[],c?:Course){
 const share=placeOf(c).linen??0;if(!share||c?.home)return []
 return list.filter(g=>!g.job&&!g.gear&&!g.under&&g.who!==undefined&&!(g.sheet==='rail'&&g.who>=pairFrom)&&!(g.sheet==='standing'&&g.who>=16)&&part(g.phase*17.9+g.x*.37+g.z*.21)<share)
}
export function linen(sc:T.Object3D,all:Guest[],course:Course|undefined,low:boolean,live:Record<string,{value:unknown}>,seen:{stage?:{value:T.DataTexture}}){
 const some=linenOf(all,course);if(!some.length)return
 const n=some.length,figure=!low&&!!seen.stage,place=new Float32Array(n*4),trait=new Float32Array(n*4),box=new T.Box3(),at=new T.Vector3(),of=new Int32Array(all.length).fill(-1),order=new Map(all.map((g,i)=>[g,i]))
 some.forEach((p,i)=>{p.linen=true;place.set([p.x,p.y,p.z,p.yaw],i*4);trait.set([p.phase,p.size,p.mirror?-1:1,ups(p)?1:0],i*4);box.expandByPoint(at.set(p.x,p.y,p.z));of[order.get(p)!]=i})
 const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1,low?2:3,low?2:4) as unknown as T.InstancedBufferGeometry),slot=new T.InstancedBufferAttribute(new Float32Array(n).fill(-1),1).setUsage(T.DynamicDrawUsage)
 g.setAttribute('place',new T.InstancedBufferAttribute(place,4));g.setAttribute('trait',new T.InstancedBufferAttribute(trait,4));g.setAttribute('slot',slot);g.instanceCount=n;box.expandByScalar(2.6);g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere())
 const m=new T.MeshLambertMaterial({color:0xf3f3ef,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,live,figure?{stage:seen.stage}:{})
  s.vertexShader=`attribute vec4 place,trait;attribute float slot;uniform vec4 ride,given;varying float fold_;${figure?'uniform highp sampler2D stage;\n #define SLOT(i) texelFetch(stage,ivec2(i,int(slot+.5)),0)':''}\n`+s.vertexShader
   .replace('#include <beginnormal_vertex>',`
    vec3 facing=vec3(sin(place.w),0.,cos(place.w)),right=vec3(-facing.z,0.,facing.x);float own_=fract(trait.x*2.93),down=.5-position.y,wide=position.x;
    // Out of the pocket one after the other, and a little beside the beat.
    float out_=smoothstep(0.,1.,(given.w-1.-9.*own_)/2.),beat=3.14159265*(given.w+.10*(fract(trait.x*4.7)-.5)),swing=1.5*sin(beat),late=1.7*sin(beat-1.1);
    vec3 hand=place.xyz+facing*.20+right*trait.z*(.27+.11*sin(beat))+vec3(0.,mix(1.36,1.95,trait.w)*(.98+.04*own_)*trait.y+.03*cos(2.*beat),0.);
    ${figure?`if(slot>-.5&&SLOT(55).x>0.){vec4 w1=SLOT(61),pl=SLOT(52);float s=sin(pl.w),c=cos(pl.w),z=SLOT(53).w;hand=mix(hand,pl.xyz+abs(z)*(vec3(s,0.,c)*(w1.x+.03)+vec3(0.,w1.y+.05,0.))+z*vec3(-c,0.,s)*w1.z,SLOT(55).x);}`:''}
    // The cloth hangs from the fingers and its end follows the hand.
    float a=mix(swing,late,down),f=down*(1.+.4*down);vec3 fall=right*sin(-a*.9)-vec3(0.,cos(a*.9)-.35*abs(cos(beat)),0.),side=normalize(facing*.75+right*.65*cos(beat*.5+trait.x*3.));
    float wave=sin(5.*down-2.*beat+4.*wide+trait.x*5.);fold_=wave;
    vec3 objectNormal=normalize(vec3(0.,1.,0.)+.35*facing+.55*wave*side);`)
   // From across the ring one sees them a little larger than they are.
   .replace('#include <begin_vertex>','vec3 transformed=hand+out_*(1.+.7*smoothstep(25.,90.,distance(cameraPosition,hand)))*(fall*f*.24+side*wide*(.03+.25*down)+normalize(cross(side,fall))*.035*wave*down);')
  // Thin cloth is as light on the far side as on this one.
  s.fragmentShader='varying float fold_;\n'+s.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb*=.86+.14*fold_;').replace('#include <normal_fragment_maps>','normal*=faceDirection;')
 }
 m.customProgramCacheKey=()=>'crowd-linen'+low+figure
 const mesh=new T.Mesh(g,m);mesh.name='White handkerchiefs';mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;mesh.visible=false;sc.add(mesh)
 return {mesh,count:n,wave(beats:number){mesh.visible=beats>0},
  seat(lines:number,who:(row:number)=>number){if(!mesh.visible)return;const a=slot.array as Float32Array;a.fill(-1);for(let i=0;i<lines;i++){const j=who(i),k=j<0?-1:of[j];if(k>=0)a[k]=i}slot.needsUpdate=true}}
}

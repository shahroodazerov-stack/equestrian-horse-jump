// The hind quarters end in the gaskin and not in a hem (tools/assets/horse/quarters.py).
import assert from 'node:assert/strict'
import {mare} from '../rig-canvas'
for(const low of [false,true]){
 const {geometry:g,skeleton}=await mare(low).then(m=>{let k:any;m.traverse((o:any)=>{if(o.isSkinnedMesh&&!k)k=o});return k}),p=g.attributes.position,J=g.attributes.skinIndex,W=g.attributes.skinWeight
 const names=skeleton.bones.map((b:{name:string})=>b.name),share=(i:number,n:string)=>{let s=0;for(let k=0;k<4;k++)if(names[J.getComponent(i,k)]===n)s+=W.getComponent(i,k);return s}
 // From behind each leg is one wedge: it gets narrower from the thigh down to the hock without a step.
 const wide=(y:number)=>{let a=9,b=-9;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-y)<.02&&p.getX(i)<-.55&&p.getZ(i)<-.002){a=Math.min(a,p.getZ(i));b=Math.max(b,p.getZ(i))}return b-a}
 const list=[.94,.88,.82,.76,.70].map(wide);for(let i=1;i<list.length;i++)assert(list[i-1]-list[i]>-.004&&list[i-1]-list[i]<.055,`${low?'light':'full'} body: ${list.map(v=>v.toFixed(3))}`)
 // The back of the thigh goes over from pelvis to shin little by little, so a swinging leg takes it along.
 const goes=(y:number)=>{let s=0,n=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-y)<.02&&p.getX(i)<-.82&&p.getZ(i)<-.08&&p.getZ(i)>-.2){s+=share(i,'LHLower');n++}return s/n}
 const shin=[1.15,1.0,.88,.78].map(goes);for(let i=1;i<shin.length;i++)assert(shin[i]>shin[i-1],`share of the shin ${shin.map(v=>v.toFixed(2))}`);assert(shin[1]>.1&&shin[1]<.8)
 // Both halves hold the middle line alike, or the skin opens under the tail.
 const mid=new Map<string,number>();let pairs=0
 for(let i=0;i<p.count;i++)if(Math.abs(p.getZ(i))<1e-6&&p.getX(i)<-.4&&p.getY(i)>.9){const k=[p.getX(i),p.getY(i)].map(v=>v.toFixed(6)).join(),j=mid.get(k);if(j===undefined){mid.set(k,i);continue}
  for(const n of names)assert(Math.abs(share(i,n)-share(j,n))<.02,`${k} ${n}`);pairs++}
 assert(pairs>20)
 console.log(low?'light':'full','wide',list.map(v=>v.toFixed(3)).join(' '),'shin',shin.map(v=>v.toFixed(2)).join(' '),'middle',pairs)
}

// The feelers as they grow. hair.glb and plaits.glb hold them as they were set: a stubble of one length, which nobody
// saw from two steps away. On a living horse at home they are as long as a hand is broad, each a length of its own, the
// longest under the chin and at the corners of the lips; they start out stiff, bow under their own weight, and the light
// catches them. The scissors before a show leave half the length and not every one (single() in web/hair.ts).
import type * as T from 'three'
import {rand} from '../mesh'
// g: one hair after the other, in rings of four corners; the second colour says how far along the hair a corner lies.
export function grown(g:T.BufferGeometry){
 const p=g.attributes.position,c=g.attributes.color,r=rand(8123);if(!c)return g
 for(let i=0;i<p.count;){
  let n=i+1;while(n<p.count&&!(c.getY(n)<.02&&c.getY(n-1)>.02))n++
  const rings=(n-i)/4,luck=r(),lone=r(),bow=r()-.5
  if(rings===Math.floor(rings)){
   const mid=(k:number,q:number)=>{let s=0;for(let j=0;j<4;j++)s+=p.getComponent(i+4*k+j,q);return s/4},root=[0,1,2].map(q=>mid(0,q))
   // The soft short beard only gets a little longer. Of the feelers one in five is long, most are half of that and some have fallen out:
   // all long and all of one thickness, they stood on the lip of a grey like straws in a broom. None stands in the nostril.
   const beard=rings<6,under=root[1]<1.462,eye=root[1]>1.7,hole=Math.hypot(root[0]-1.4236,root[1]-1.5135,Math.abs(root[2])-.0503)<.034,out=!beard&&!eye&&(luck*7.13+lone*3.7)%1<.24,stretch=beard?1.1+1.1*luck:eye?1.05+.4*luck:(under?.85:1)*(lone<.20?1.75+.9*luck:.85+.75*luck),thick=c.getW(i)*(eye?.75:.62+.22*luck),sag=beard?.10:(under?.22:.42)*(.5+luck)
   for(let k=0;k<rings;k++){
    const t=k/(rings-1),m=[0,1,2].map(q=>mid(k,q)),d=m.map((v,q)=>(v-root[q])*(stretch-1)),far=Math.hypot(...m.map((v,q)=>v-root[q]))*stretch
    // Straight out of the skin, then it gives way: the bend lies in the thin outer half, and no two bend alike.
    d[1]-=sag*t*t*far;d[2]+=.62*bow*t*t*far;d[0]-=.30*(lone-.35)*t*t*far
    for(let j=0;j<4;j++){const v=i+4*k+j;p.setXYZ(v,p.getX(v)+d[0],p.getY(v)+d[1],p.getZ(v)+d[2]);c.setX(v,lone<.36?.2+.4*luck:luck);if(!beard)c.setW(v,hole||out?0:Math.min(1,thick*(1-.80*t)))}
   }
  }
  i=n
 }
 p.needsUpdate=c.needsUpdate=true;return g
}

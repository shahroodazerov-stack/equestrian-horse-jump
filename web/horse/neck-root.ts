// Where the neck comes out of the withers, on a horse that is ridden. In body.glb the skin of the crest changes from the
// back to the neck within eight centimetres. When his head came up at a landing the neck sank into the withers there
// like a plug, with a step in the line of the crest that a plaited mane does not hide. Under that skin the last bones
// of the neck and the first of the back bend one after the other, so here it gets a forearm's length for it.
// Worked out once for a body, by the place in the standing horse, as the elbow is (web/jump/elbow.ts). Mane, plaits,
// crest and reins ask the skin which joints carry them, and go along. At home, where he grazes, yard/homecoming/withers.ts
// spreads it wider still.
import type * as T from 'three'
import {clip} from '../mesh'
import {CHEST} from './rig-bend'

const s3=(a:number,b:number,x:number)=>{const u=clip((x-a)/(b-a));return u*u*(3-2*u)}
// From where to where along the crest, how far that line leans, and from which height on it holds.
export const way={from:.33,to:.69,lean:.35,low:1.46,high:1.63}
// How much of this place moves with the neck, of what does not belong to the head: 0 on the back, 1 on the neck.
export const grows=(x:number,y:number)=>s3(way.from,way.to,x+way.lean*(y-1.72))
export const holds=(y:number)=>s3(way.low,way.high,y)
const done=new WeakSet<object>()
export function neckRoot(mesh:T.SkinnedMesh){
 const g=mesh.geometry,names=mesh.skeleton.bones.map(b=>b.name),{skinIndex:J,skinWeight:W}=g.attributes,[root,neck,spine,chest]=['NeckRoot','Neck','Spine',CHEST].map(n=>names.indexOf(n))
 if(!J||root<0||chest<0||done.has(W))return
 done.add(W);const p=g.attributes.rest??g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),on=holds(y);if(on<=0||x<way.from-.05||x>way.to+.15)continue
  const own=new Map<number,number>();for(let k=0;k<4;k++){const v=W.getComponent(i,k),b=J.getComponent(i,k);if(v>0)own.set(b,(own.get(b)??0)+v)}
  const of=(b:number)=>own.get(b)??0,N=of(neck),R=of(root),S=of(spine),C=of(chest),all=N+R+S+C;if(all<=0)continue
  // NeckRoot stands halfway between the two, so it carries the middle of the way.
  const s=grows(x,y),n=Math.max(0,2*s-1),r=1-Math.abs(2*s-1),b=Math.max(0,1-2*s),back=S+C>0?S/(S+C):0,to=[n,r,b*back,b*(1-back)]
  ;[neck,root,spine,chest].forEach((j,k)=>own.set(j,of(j)+on*(all*to[k]-of(j))))
  const best=[...own].filter(q=>q[1]>1e-4).sort((q,w)=>w[1]-q[1]).slice(0,4),sum=best.reduce((q,w)=>q+w[1],0)
  for(let k=0;k<4;k++){J.setComponent(i,k,best[k]?.[0]??0);W.setComponent(i,k,best[k]?best[k][1]/sum:0)}
 }
 J.needsUpdate=W.needsUpdate=true
}

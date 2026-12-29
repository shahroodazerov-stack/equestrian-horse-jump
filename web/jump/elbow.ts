// The skin in front of the elbow. When a foreleg reaches for the ground with a straight
// elbow, before a landing and in a long canter, the top of the forearm moves up and ahead
// against the breast. In body.glb the skin there changes from the breast to the forearm
// within two centimetres, and opened into a gash a hand long. Here it gets a longer way:
// the shares of the joints are spread over the skin like warmth, as far as four centimetres,
// strongest in the fold itself and not at all a span away from it.
// Worked out once for a body, by the place in the standing horse, before anything bends.
import type * as T from 'three'
import {clip} from '../mesh'
import {CHEST} from '../horse/rig-bend'

// The fold: ahead, up, how far it reaches, and how far the shares are spread, in metres.
export const fold={x:.655,y:.99,reach:.16,wide:.038}
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// 1 in the fold, 0 a span away and along the middle of the breast, where the straps run.
export const near=(x:number,y:number,z:number)=>smooth(2*(1-Math.hypot(x-fold.x,y-fold.y)/fold.reach))*smooth((Math.abs(z)-.016)/.03)
// And over the elbow, on the outside. When the foreleg folds after a long stride the arm swings up against the ribs, the point of the elbow by more than a
// hand. The skin went from blade to arm within a hand's breadth, so it was pushed over itself and hung there in one thick roll, like a lip. The big muscle under it
// reaches from the elbow to the top of the blade, and the skin goes with it: here it gets that whole way. How much of it is the arm's, by the height, and where that holds.
export const roll={top:1.43,low:.955}
const arm=(x:number,y:number)=>{const t=clip((roll.top-y)/(roll.top-roll.low));return (.45*t+.55*smooth(t))*smooth((x-.31)/.13)}
export const over=(x:number,y:number,z:number)=>smooth((x-.33)/.08)*smooth((.68-x)/.13)*smooth((Math.abs(z)-.15)/.06)*smooth((y-.95)/.06)*smooth((1.45-y)/.05)
const done=new WeakSet<object>()

export function elbows(mesh:T.SkinnedMesh){
 const g=mesh.geometry,index=g.index?.array,names=mesh.skeleton.bones.map(b=>b.name),{skinIndex:J,skinWeight:W}=g.attributes
 if(!index||!J||!names.includes(CHEST)||done.has(W))return
 done.add(W)
 const p=g.attributes.rest??g.attributes.position
 // Where the picture on the skin has a seam two points lie in one place. They stay together.
 const spots=new Map<string,number>(),spot=new Int32Array(p.count).fill(-1),first:number[]=[],share:number[]=[]
 const put=(i:number)=>{
  if(spot[i]>=0)return spot[i]
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),key=`${Math.round(x*1e5)},${Math.round(y*1e5)},${Math.round(z*1e5)}`
  let n=spots.get(key);if(n===undefined){spots.set(key,n=first.length);first.push(i);share.push(near(x,y,z))}
  return spot[i]=n
 }
 const wide=fold.reach+.03,close=(i:number)=>Math.hypot(p.getX(i)-fold.x,p.getY(i)-fold.y)<wide
 const beside:Set<number>[]=[];let length=0,edges=0
 for(let t=0;t<index.length;t+=3){
  const tri=[index[t],index[t+1],index[t+2]];if(!tri.every(close))continue
  const n=tri.map(put)
  for(let k=0;k<3;k++){
   const a=n[k],b=n[(k+1)%3];if(a===b)continue
   (beside[a]??=new Set()).add(b);(beside[b]??=new Set()).add(a)
   const i=first[a],j=first[b];length+=Math.hypot(p.getX(i)-p.getX(j),p.getY(i)-p.getY(j),p.getZ(i)-p.getZ(j));edges++
  }
 }
 if(!edges)return
 // One column for each joint that has a share here.
 const bones:number[]=[],column=(b:number)=>{const k=bones.indexOf(b);return k<0?bones.push(b)-1:k}
 const legs=['L','R'].map(s=>['Upper','Elbow','Lower','Blade'].map(j=>column(names.indexOf(s+'F'+j)))),chest=column(names.indexOf(CHEST)),spine=column(names.indexOf('Spine'))
 for(const i of first)for(let k=0;k<4;k++)if(W.getComponent(i,k)>0)column(J.getComponent(i,k))
 const m=bones.length,n=first.length
 let now=new Float64Array(n*m),next=now.slice()
 first.forEach((i,a)=>{for(let k=0;k<4;k++)if(W.getComponent(i,k)>0)now[a*m+column(J.getComponent(i,k))]+=W.getComponent(i,k)})
 // One step carries a share as far as one edge, so a coarse body needs fewer of them.
 const steps=Math.max(1,Math.round((fold.wide*edges/length)**2)),rings=beside.map(b=>[...b])
 for(let step=0;step<steps;step++){
  next.set(now)
  for(let a=0;a<n;a++)if(share[a]>0&&rings[a])for(let c=0;c<m;c++){let sum=0;for(const b of rings[a])sum+=now[b*m+c];next[a*m+c]+=share[a]*(sum/rings[a].length-now[a*m+c])}
  ;[now,next]=[next,now]
 }
 for(let i=0;i<p.count;i++){
  const a=spot[i];if(a<0||share[a]<=0)continue
  const w=Array.from(now.subarray(a*m,a*m+m)),x=p.getX(i),z=p.getZ(i)
  // A point can hang on four joints and here it would like six. The back below the saddle and
  // the breast move as good as one this far ahead, and the joint of the elbow lies halfway
  // between arm and forearm: where breast and blade both hold the skin those two do it.
  const over=smooth((x-.5)/.06)*smooth(4*share[a]),back=w[spine]*over;w[spine]-=back;w[chest]+=back
  const [upper,elbow,lower,blade]=legs[+(z>0)],half=w[elbow]*smooth(Math.min(w[chest],w[blade])/.02)/2;w[elbow]-=2*half;w[upper]+=half;w[lower]+=half
  const best=w.map((v,c)=>[v,c]).sort((q,r)=>r[0]-q[0]).slice(0,4),all=best.reduce((s,q)=>s+q[0],0)
  best.forEach(([v,c],k)=>{J.setComponent(i,k,bones[c]);W.setComponent(i,k,v/all)})
 }
 // One place after the other, by where it lies. What the arm gives back goes to the blade, and nearer the girth to the breast.
 for(const side of ['L','R']){
  const [up,blade]=['Upper','Blade'].map(j=>names.indexOf(side+'F'+j)),trunk=names.indexOf(CHEST)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(side==='L'?z>=0:z<0)continue
   const much=over(x,y,z);if(much<=0)continue
   const own=new Map<number,number>();for(let k=0;k<4;k++){const v=W.getComponent(i,k),b=J.getComponent(i,k);if(v>0)own.set(b,(own.get(b)??0)+v)}
   const was=own.get(up)??0,now=was+much*(arm(x,y)-was),rest=1-was,give=Math.max(0,1-now)
   own.delete(up);for(const [b,v] of own)own.set(b,rest>1e-4?v/rest*give*Math.min(1,rest/.25):0)
   const left=give-[...own.values()].reduce((q,v)=>q+v,0),on=smooth((x-.38)/.16);own.set(blade,(own.get(blade)??0)+left*on);own.set(trunk,(own.get(trunk)??0)+left*(1-on));own.set(up,now)
   const best=[...own].sort((q,r)=>r[1]-q[1]).slice(0,4),all=best.reduce((q,b)=>q+b[1],0)
   for(let k=0;k<4;k++){J.setComponent(i,k,best[k]?.[0]??0);W.setComponent(i,k,best[k]?best[k][1]/all:0)}
  }
 }
 J.needsUpdate=W.needsUpdate=true
}

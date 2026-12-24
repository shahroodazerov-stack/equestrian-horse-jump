// The rail of the ring where it is not painted white. Local frame of a side: x along the rail, z away
// from the ring is negative, the rail at z=-.1.
import * as T from 'three'
import {group} from '../mesh'
import {Body,type P3} from './body'
import {gateLeaf} from './gate-posts'
import {P} from './parts'
import {paint,settle,type Finish} from './surfaces'
import {ageOf} from './wear'

const {PI,ceil}=Math
// What the rail is made of, by the row of the arena: finish, boards, posts.
// Everywhere else it is white.
const kinds:Record<number,[Finish,number,number]>={
 1:['timber',0x5d4635,0x4a382b],   // dark stained oak
 2:['timber',0xa9794a,0x8d6239],   // peeled pine
 6:['timber',0x8c4a26,0x6f381d],   // varnished mahogany
 14:['timber',0x7d6a52,0x66553f],  // old oak
 16:['timber',0xb98c57,0x9b7040],  // larch
 18:['timber',0xb7b1a4,0xa09a8c],  // driftwood
 23:['timber',0x87532f,0x6c4126],  // ipe
 25:['timber',0xc79a63,0xa87d4a],  // cedar
 26:['zinc',0xaeb6b8,0x99a2a5],
 27:['timber',0x74492e,0x5b3823],  // palm and acacia
 28:['timber',0xc9b592,0xab9672]   // bleached chestnut
}
export const railed=(site:number)=>!!kinds[site]
// Posts and three boards, pegged, with heavier posts at the ends.
export const heights=[.312,.696,1.08]
export function timberRail(sc:T.Object3D,runs:{side:number,start:number,finish:number}[],low:boolean,site=1){
 const [finish_,light,deep]=kinds[site],age=ageOf(site),q=(n:number)=>{const v=Math.sin(n*12.9898+site*4.1)*43758.5453;return v-Math.floor(v)}
 const all=group(sc);all.name='Ring rail'
 for(let side=0;side<4;side++){
  const b=new Body(),shade=(k:number)=>new T.Color(light).multiplyScalar(k).getHex(),fresh=paint(finish_,shade(1.22)),tired=paint(finish_,shade(.80)),oak=paint(finish_,light),rust=paint('zinc',0x74462c),dark=paint(finish_,deep),d=side%2?45:60,root=group(all,-d*Math.sin(side*PI/2),0,-d*Math.cos(side*PI/2));root.rotation.y=side*PI/2
  for(const {start,finish} of runs.filter(r=>r.side===side)){
   const n=ceil((finish-start)/2.76),v=(finish-start)/n
   for(let i=0;i<=n;i++){
    const x=start+i*v,end=i===0||i===n,w=end?.24:.15,h=end?1.52:1.25,z=-.2
    b.slab(dark,x,h/2,z,w,h,w,'bt',[0,1,0])
    // In an old ground a cap is gone here and there, and the wood under it has turned grey.
    if(end||q(x+side*9)>.09*age)cap(b,dark,x,h,z,w)
    if(!low&&!end)for(const y of heights)b.slab(q(x*5.1+y*3+side)<.55*age?rust:P.zinc(),x,y,-.075,.03,.03,.012,'k')
   }
   for(let i=0;i<n;i++)for(const y of heights){const x=start+(i+.5)*v,u=q(x*3.7+y*11+side),s=.004*((i*7+y*30)%3-1)-(q(x*1.9+y*5)<.14*age?.011:0);b.slab(u<.10*age?fresh:u>1-.17*age?tired:oak,x,y+s,-.104,v-.006,.135,.046,'',[1,0,0])}
  }
  b.into(root)
 }
 settle(all)
 return all
}
// Weathered top of a post: four slopes throw the rain off.
function cap(b:Body,m:T.Material,x:number,y:number,z:number,w:number,rise=w*.34){
 const q=w/2+.012,A:P3[]=[[x-q,y,z+q],[x+q,y,z+q],[x+q,y,z-q],[x-q,y,z-q]],top:P3=[x,y+rise,z]
 for(let j=0;j<4;j++)b.tri(m,A[j],A[(j+1)%4],top)
}
// The far part of the railed lane, in the wood of the place. Its first six metres, the two
// posts and the leaf are those of gate-posts.ts. `door` turns on the left post.
export function gateLane(lane:T.Object3D,door:T.Object3D,site:number,low=false){
 const [finish,light,deep]=kinds[site]??['timber',0xf3f2ec,0xe9e8e1] as const,board=paint(finish,light),post=paint(finish,deep),b=new Body()
 for(const s of [-1,1]){
  for(let j=3;j<=7;j++){b.slab(post,s*2.86,.64,3*j,.17,1.28,.17,'bt',[0,1,0]);cap(b,post,s*2.86,1.28,3*j,.17)}
  for(let j=2;j<7;j++)for(const y of heights)b.slab(board,s*2.86,y,3*j+1.5,.05,.135,2.99,'',[0,0,1])
 }
 b.into(lane);settle(lane);gateLeaf(door,site,low)
}

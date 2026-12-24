// The rail of the ring where it is not painted white. Local frame of a side: x along the rail, z away
// from the ring is negative, the rail at z=-.1.
import * as T from 'three'
import {group} from '../mesh'
import {Body,type P3} from './body'
import {identity} from './identity'
import {P} from './parts'
import {paint,settle,type Finish} from './surfaces'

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
 const [finish_,light,deep]=kinds[site]
 const all=group(sc);all.name='Ring rail'
 for(let side=0;side<4;side++){
  const b=new Body(),oak=paint(finish_,light),dark=paint(finish_,deep),d=side%2?45:60,root=group(all,-d*Math.sin(side*PI/2),0,-d*Math.cos(side*PI/2));root.rotation.y=side*PI/2
  for(const {start,finish} of runs.filter(r=>r.side===side)){
   const n=ceil((finish-start)/2.76),v=(finish-start)/n
   for(let i=0;i<=n;i++){
    const x=start+i*v,end=i===0||i===n,w=end?.24:.15,h=end?1.52:1.25,z=-.2
    b.slab(dark,x,h/2,z,w,h,w,'bt',[0,1,0])
    cap(b,dark,x,h,z,w)
    if(!low&&!end)for(const y of heights)b.slab(P.zinc(),x,y,-.075,.03,.03,.012,'k')
   }
   for(let i=0;i<n;i++)for(const y of heights){const x=start+(i+.5)*v,s=.004*((i*7+y*30)%3-1);b.slab(oak,x,y+s,-.104,v-.006,.135,.046,'',[1,0,0])}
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
// The way into the ring: a railed lane, two painted posts and the gate, in the
// wood of the place and the first paint of its show. `door` turns on the left post.
export function gateLane(lane:T.Object3D,door:T.Object3D,site:number){
 const [finish,light,deep]=kinds[site]??['timber',0xf3f2ec,0xe9e8e1] as const,colours=identity(site).paint
 // White paint would vanish between white rails.
 const pale=(c:number)=>new T.Color(c).getHSL({h:0,s:0,l:0}).l>.8,first=pale(colours[0])?colours[1]:colours[0]
 const board=paint(finish,light),post=paint(finish,deep),show=paint('timber',first),band=paint('timber',colours[2]),b=new Body(),g=new Body()
 for(const s of [-1,1]){
  for(let j=1;j<=7;j++){b.slab(post,s*2.86,.64,3*j,.17,1.28,.17,'bt',[0,1,0]);cap(b,post,s*2.86,1.28,3*j,.17)}
  // Beside the gate one board is enough: the things of the grooms show under it.
  for(let j=0;j<7;j++)for(const y of j<2?[heights[2]]:heights)b.slab(board,s*2.86,y,3*j+1.5,.05,.135,2.99,'',[0,0,1])
  b.slab(show,s*2.835,.82,0,.27,1.64,.27,'b',[0,1,0]);b.slab(band,s*2.835,1.5,0,.286,.08,.286,'');b.slab(show,s*2.835,1.655,0,.33,.03,.33,'');cap(b,show,s*2.835,1.67,0,.31,.11)
  for(const y of [.35,1.13])b.pipe(P.dark(),[[s*2.71,y-.075,.05],[s*2.71,y+.075,.05]],.033,8)
 }
 for(const y of [.31,.62,1.17])g.slab(board,2.71,y,0,5.42,.11,.05,'',[1,0,0])
 for(const x of [.095,2.71,5.3])g.slab(show,x,.74,0,.118,1.1,.09,'',[0,1,0])
 // Two braces carry the weight of the leaf to its hinges.
 for(const [x0,x1] of [[.12,2.68],[5.28,2.74]])g.bar(board,[x0,.34,.03],[x1,1.13,.03],.09,.035)
 g.slab(P.zinc(),5.3,1.08,.06,.21,.047,.04)
 b.into(lane);g.into(door);settle(lane);settle(door)
}

// Who stands inside the boards while others ride, as photographs of real rings have them: two or three of the ground crew with their rakes near the
// corners, press photographers together where the last line comes towards them, one of them on a knee, a steward with a radio by the gate, a
// television camera on its legs in a corner and one on a shoulder. Nobody of them is near the way of the horse or in front of a fence.
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {floorOf,inside} from '../../content/small'
import {entryOf} from '../arena/entry'
import {freeGround} from './crowd-jobs'
import type {Guest} from './crowd-parties'
import type {Does} from './crowd-tasks'
const {hypot,atan2,sin,floor,min,abs}=Math,part=(x:number)=>x-floor(x)
type Disc={x:number,z:number,r:number}
// One post: what is done there, how many stand together, and what makes a place good.
type Post={does:readonly Does[],apart:number,good:(p:{x:number,z:number,way:number})=>number}
export function posted(c:Course|undefined,jobs:readonly Guest[],things:readonly Disc[]=[]):Guest[]{
 if(!c?.circuit||c.home||c.mode!==0&&c.mode!==3||!c.route.length||!c.g.length)return []
 const site=c.circuit.site,f=floorOf(c),free=freeGround(c,things),gate=entryOf(c),own=(n:number)=>part(sin(site*12.9898+n*78.233+c.g.length)*43758.5453),out:Guest[]=[]
 const spots:{x:number,z:number,way:number}[]=[];for(let x=-f.half;x<=f.half;x+=.9)for(let z=-f.north;z<=f.south;z+=.9){const d=inside(f,x,z);if(d<.35||d>1.5)continue;const way=free(x,z,.5);if(way>2.4&&hypot(x-gate,z-60)>5)spots.push({x,z,way})}
 if(!spots.length)return []
 // The last fences, and where they are ridden to.
 const jumps=c.g.filter(g=>g.k),last=jumps.at(-1)!,mid={x:last.p[0]+last.d[0]*7,z:-last.p[1]-last.d[1]*7},corner=(p:{x:number,z:number})=>hypot(f.half-abs(p.x),min(p.z+f.north,f.south-p.z))
 const posts:Post[]=[
  {does:['snaps','low','snaps'],apart:.95,good:p=>-abs(hypot(p.x-mid.x,p.z-mid.z)-13)},
  {does:['radio'],apart:1,good:p=>-hypot(p.x-gate,p.z-52)},
  {does:['leans','pockets'],apart:1.15,good:p=>-corner(p)-.05*hypot(p.x-gate,p.z-60)},
  {does:['tripod'],apart:1,good:p=>-corner(p)-.05*(p.z+f.north)},
  {does:['leans'],apart:1,good:p=>-abs(p.z-4)-.6*own(4)*abs(p.x)},
  {does:['shoulder'],apart:1,good:p=>-abs(hypot(p.x-gate,p.z-60)-11)},
  // While somebody else rides he levels what the last one has thrown up where they come in.
  ...(stops[site].real&&c.circuit.sand?[{does:['rakes'],apart:1,good:(p:{x:number,z:number})=>-abs(hypot(p.x-gate,p.z-60)-17)} as Post]:[]),
  ...(stops[site].real?[{does:['behind','hips'],apart:1.1,good:(p:{x:number,z:number})=>-abs(p.z+f.north*.35)} as Post]:[])
 ]
 const near=(x:number,z:number)=>min(...[...jobs,...out].map(g=>hypot(g.x-x,g.z-z)))
 posts.forEach((post,n)=>{
  let best=-1e9,at:typeof spots[number]|undefined;for(const p of spots){const v=post.good(p)+min(p.way,5)*.8+1.3*own(n*7+p.x*.31+p.z*.17);if(v>best&&near(p.x,p.z)>3.4){best=v;at=p}}
  if(!at)return
  // Along the boards, whichever way they run there: where the distance to them stays.
  const dx=inside(f,at.x+.5,at.z)-inside(f,at.x-.5,at.z),dz=inside(f,at.x,at.z+.5)-inside(f,at.x,at.z-.5),l=hypot(dx,dz)||1,nx=dx/l,nz=dz/l
  post.does.slice(0,n===0&&own(31)<.4?2:3).forEach((does,k)=>{
   const s=(k-(post.does.length-1)/2)*post.apart*(1+.3*own(n*3+k)),x=at.x-nz*s+nx*.3*own(n+k*5),z=at.z+nx*s+nz*.3*own(n*2+k*3);if(k&&free(x,z,.4)<2||inside(f,x,z)<.3)return
   const lens=does==='snaps'||does==='low'||does==='tripod'||does==='shoulder',look=lens?atan2(mid.x-x,mid.z-z):atan2(nx,nz)+.9*(own(n*11+k)-.5),phase=n*1.31+k*.83+site*.37+own(n+k)
   out.push({x,y:0,z,yaw:look,size:.97+.06*own(n*5+k),phase,shade:1,stand:true,who:27+(n+k)%2,follow:1,sheet:'standing',cloth:0xcfccc3,mirror:false,tilt:0,packed:0,sky:1,job:'hand',figure:'standing'+(27+(n+k)%2),does})
  })
 })
 return out
}

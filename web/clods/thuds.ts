// What a pole does to the ground as it comes down. Thirteen kilos fall from a metre and a half: in sand they leave a trough some
// millimetres deep, with one end first a centimetre or two there, and a low spurt of sand goes out to both sides. No picture in
// here: `thudsAt` says what came down in one tick, from what the ride has shown of its poles, so a replay finds the same marks.
import type {Course} from '../../content/courses'
import {inTray} from '../arena/fence-floor'
import type {Trough} from '../nature/arena-sand'
import {Met} from '../physics/world'
import type {Rails} from '../rail-motion'
import type {Thud} from '../thrown'
const {abs,hypot,max,min,sqrt}=Math
// Slower than this it is laid down, and nothing shows. And so many ticks after a blow it is still the same one.
const least=.75,same=9,round=.05
// Pascals that ridden sand bears before it gives way under something narrow. Set so that a pole that falls flat goes in as far as on
// photographs of knocked down fences on sand and fibre: the grooves of the harrow are pressed flat and a little more. A judgement.
const bears=1.05e5
export type Fell=Thud&Trough
export function thudsAt(rails:Rails,c:Course,tick:number,before:readonly Fell[]=[]):Fell[]{
 const out:Fell[]=[]
 c.g.forEach((g,i)=>{
  if(!g.k)return
  for(const k of rails.knocks(i,tick)){
   const wet=inTray(c,i,k.x,k.z)
   if(k.with!==Met.ground&&!(wet&&k.with===Met.wall)||k.speed<least)continue
   const limb=i*16+k.what,plan=rails.poles(i)[k.what],p=rails.at(i,k.what,tick);if(!plan||!p||wet&&p.y>.3)continue
   if([...before.slice(-12),...out].some(q=>q.limb===limb&&tick-q.tick<same))continue
   // How it lies: its own length, x, turned as it is. x to the right of the jump and z the way he goes.
   const [a,b,d,w]=p.q,lx=1-2*(b*b+d*d),ly=2*(a*b+d*w),lz=2*(a*d-b*w),flat=hypot(lx,lz);if(flat<.35)continue
   const all=2*plan.half,rise=abs(ly)/flat,even=rise*plan.half<.035,long=even?all*flat:min(all,max(.22,.05/rise)),far=even?0:ly>0?-1:1,mass=(plan.mass??13)*(even?1:.32)
   const s=far*(plan.half*flat-long/2),x=p.x+lx/flat*s,z=p.z+lz/flat*s,ux=lx/flat,uz=lz/flat
   // The blow is used up in pressing a round pole into the sand: its width grows with the root of the depth.
   const deep=min(.026,max(.002,(.5*mass*k.speed*k.speed/(bears*long*2*sqrt(2*round)*(2/3)))**(2/3)))
   out.push({tick,limb,x:g.p[0]+x*g.d[1]+z*g.d[0],v:g.p[1]-x*g.d[0]+z*g.d[1],dx:ux*g.d[1]+uz*g.d[0],dv:-ux*g.d[0]+uz*g.d[1],long,low:even?max(-.8,min(.8,-ly*plan.half/.045)):far*.7,speed:k.speed,mass,deep:wet?0:deep,wet})
  }
 })
 return out
}

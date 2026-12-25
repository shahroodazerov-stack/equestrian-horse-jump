// What goes through the green of a brush fence: each leg and the belly, one record for each time.
// No picture in here. Whoever bends twigs, throws leaves or lets it rustle reads `through`.
import {groundAt,type Course} from '../../content/courses'
const {abs,cos,hypot,max,sin}=Math
// The fence is measured where it is firm. Its tips stand up to a hand and a half above that and give
// way, as on a real course, where 20 cm of loose brush are allowed over the fixed part. They are the
// first thing a leg meets, so it counts from this many metres over the measured height on.
export const shoots=.20
// `limb` 0 to 3 as everywhere, 4 the belly. `from` and `to` are the ticks of the first and the last
// moment in the green. While something is still in there, `to` is the tick of now. x, v and `speed`
// along x and v belong to the deepest moment, `at`. `low` is how many metres it was under the
// measured height then: below 0 it only went through the tips.
export type Through={fence:number,limb:number,from:number,to:number,at:number,x:number,v:number,low:number,vx:number,vv:number}
// Along the horse and up, from his middle: the lowest of breast, girth and flank, as in water.ts.
const belly=[[.52,.98],[.12,.86],[-.28,.90]]
export class Brush{
 // Everything seen so far, in the order in which it went in. A replay that goes back in time still
 // knows what comes: whoever draws leaves out what has a `from` after the tick of now.
 readonly through:Through[]=[]
 private inside=new Map<number,Through>()
 private was:number[]=[];private last=0
 private fences:number[]
 constructor(private c:Course){this.fences=c.mode===1?[]:c.g.flatMap((g,i)=>g.k===5?[i]:[])}
 // The ride is taken up again at this tick and goes another way from here.
 back(tick:number){if(tick>=this.last)return;this.last=tick;this.inside.clear();this.was.length=0;const kept=this.through.filter(t=>t.to<=tick);this.through.splice(0,Infinity,...kept)}
 step(s:Float32Array){
  const tick=s[0];if(!this.fences.length||tick<=this.last)return
  if(tick!==this.last+1){this.inside.clear();this.was.length=0}
  this.last=tick
  let i=-1,near=1
  if(s[19]>=0)for(const j of this.fences){const g=this.c.g[j],d=hypot(s[1]-g.p[0]-g.d[0]*g.l/2,s[2]-g.p[1]-g.d[1]*g.l/2)/(g.w/2+g.l/2+2.6);if(d<near){near=d;i=j}}
  if(i<0){this.inside.clear();this.was.length=0;return}
  const g=this.c.g[i],dx=sin(s[3]),dz=cos(s[3]),top=groundAt(this.c,...g.p)+g.h
  const goes=(limb:number,ahead:number,right:number,y:number)=>{
   const x=s[1]+ahead*dx+right*dz,v=s[2]+ahead*dz-right*dx,a=x-g.p[0],b=v-g.p[1],on=a*g.d[0]+b*g.d[1],off=a*g.d[1]-b*g.d[0]
   const low=top-s[33]-y,ox=this.was[2*limb],ov=this.was[2*limb+1];this.was[2*limb]=x;this.was[2*limb+1]=v
   return {x,v,low,vx:ox===undefined?s[4]*dx:(x-ox)*120,vv:ov===undefined?s[4]*dz:(v-ov)*120,hit:on>-.05&&on<g.l+.05&&abs(off)<g.w/2&&low>-shoots}
  }
  for(let limb=0;limb<5;limb++){
   let p
   if(limb<4)p=goes(limb,s[48+4*limb],s[50+4*limb],s[49+4*limb])
   else for(const [k,[ahead,y]] of belly.entries()){const q=goes(4+k,ahead,0,y+max(0,s[17]));if(q.hit&&(!p||q.low>p.low))p=q}
   const had=this.inside.get(limb)
   if(!p?.hit){this.inside.delete(limb);continue}
   const {hit,...now}=p
   if(!had){const t={fence:i,limb,from:tick,to:tick,at:tick,...now};this.inside.set(limb,t);this.through.push(t);continue}
   had.to=tick;if(now.low>had.low)Object.assign(had,now,{at:tick})
  }
 }
}

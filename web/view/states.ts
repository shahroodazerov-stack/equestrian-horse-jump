// What the lens behind him tells of a ride without a word. The quiet canter in follow.ts is the
// place it always comes back to. From there it leaves for six moments, and each of them can be
// named from one still: he gallops and the ground rushes under a low, near, wide lens; he turns
// and one sees his inside shoulder; he comes to a big fence and it holds its breath, low and close
// and beside him, until the rails stand against the sky; he flies away from it, and it goes after
// him; he lands and it breathes out, higher and further back, with the way to the next fence open
// before him; he walks, and a longer lens at the height of his eyes looks him in the neck.
// All of it follows from his place, his pace and the next fence, so a replay may seek anywhere,
// and each part has a spring, so nothing begins or ends at once.
import type {Course} from '../../content/courses'
import {clip} from '../mesh'
import {Spring} from '../pursuit'
export type State={high:number,back:number,wide:number,sky:number}
// What each of them adds to the canter: metres higher and further back, degrees wider, and shares
// of the height of the picture by which the horizon goes down in it.
export const states={
 gallop:{high:-.62,back:-.68,wide:7.5,sky:-.02} as State,
 // Across country nothing holds his helmet in the picture (over-fences.ts), and a lens so near to the grass would go up and down with every fold in it.
 open:{high:.03,back:-.45,wide:3,sky:.04} as State,
 turn:{high:0,back:.1,wide:4,sky:0} as State,
 hold:{high:-.78,back:-.345,wide:7.4,sky:.16} as State,
 fly:{high:0,back:.08,wide:6.4,sky:0} as State,
 land:{high:0,back:.17,wide:4,sky:-.055} as State,
 walk:{high:.42,back:.53,wide:-5.6,sky:.03} as State
}
export type Mood=keyof typeof states
export const moods={
 gallop:[6.25,7.1],       // metres a second between which the canter becomes a gallop. In a ring nobody rides faster than eight
 country:[8,11.5],        // and across country, where every canter is as fast as that
 turn:[.15,.68],          // radians a second between which a bend becomes a turn
 // Metres that the middle of the horse is past the first rail: from where to where each of them comes, and from where to where it goes.
 hold:[-14,-3.2,-2,2.4],  // the last three strides
 low:[-14,-1.5,4,11],     // and so long it stays down for it. What it needs to pass over the rail is in over-fences.ts
 fly:[-2.2,.9,2.5,8],
 land:[-.6,2.2,4.5,9.5],   // to the canter within a stride and a half
 // He goes up through a fifth of the picture in a third of a second, and a lens that tilted after him would throw the horizon about.
 // So it looks up before he is there, as slowly as it comes down, and lowers its look only when he is down.
 look:[-13,-2.8,1.2,10],
 near:[-14,-10,0,2],      // where he stands before a fence, and the lens stays as it is in a canter also when he walks
 tall:[.55,1.5],          // the height of the rail between which it holds its breath, from not at all to altogether
 rise:[.3,1.25],          // and between which it looks up
 line:[.5,3.5],           // metres beside the lane of a fence at which it is no longer his
 heavy:{gallop:2.4,turn:3.6,place:9,stop:3} // how quickly each of them answers. Lower is heavier
}
// low is the height of hold for itself, look what it looks up for it, side the turn with its side: to the right is more than nought.
export type Moods=Record<Mood,number>&{low:number,look:number,side:number}
export const calm:Moods={gallop:0,open:0,turn:0,hold:0,fly:0,land:0,walk:0,low:0,look:0,side:0}
const step=(t:number)=>{t=clip(t);return t*t*t*(t*(t*6-15)+10)}
const there=(at:number,[a,b,c,d]:readonly number[],deep:number)=>step((at-a)/(b-a))*(1-step((at-deep-c)/(d-c)))
export function feels(){
 const fast=new Spring(),bend=new Spring(),held=new Spring(),down=new Spring(),eyes=new Spring(),flown=new Spring(),landed=new Spring(),faced=new Spring(),going=new Spring()
 let last=-1,came=-1
 return (course:Course,s:Float32Array,cut:boolean,walk=0):Moods=>{
  const time=s[0]/120,gone=time-last,dt=cut||last<0||gone<0||gone>.55?0:gone;last=time
  const country=course.mode===2,[slow,quick]=country?moods.country:moods.gallop
  let near=0,hold=0,low=0,look=0,fly=0,land=0
  const dx=Math.sin(s[3]),dv=Math.cos(s[3]),goes=going.track(step((s[4]-.7)/1.9),dt,moods.heavy.stop)
  // How far he is past the first rail of a fence, and how much he is on his way over it.
  const place=(i:number)=>{
   const g=course.g[i],x=s[1]-g.p[0],v=s[2]-g.p[1],off=Math.abs(x*g.d[1]-v*g.d[0]),[a,b]=moods.line
   return {g,at:x*g.d[0]+v*g.d[1],lane:(1-step((off-g.w/2-a)/b))*step((dx*g.d[0]+dv*g.d[1]-.78)/.18)}
  }
  // Who walks or stands before a fence sees him and the whole of it, and not his neck alone.
  if(walk>.01)for(let i=0;i<course.g.length;i++)if(course.g[i].k){const {g,at,lane}=place(i);near=Math.max(near,lane*there(at,moods.near,g.l))}
  // The fence before him, and the one that he has just jumped. In open country the crane of over-fences.ts tells it.
  // Who stands before a fence or steps back from it holds no breath.
  // Who refuses inside a combination is sent back to its first fence at once. He still stands before the other one.
  if(cut||dt===0||s[24]>=came||came-s[24]>3)came=s[24]
  if(!country&&s[24]>=0)for(const i of came>s[24]?[s[24]-1,s[24],came]:[s[24]-1,s[24]]){
   if(!course.g[i]?.k)continue
   const {g,at,lane}=place(i),his=lane*goes;if(!his)continue
   const share=([a,b]:readonly number[])=>clip((Math.max(g.h,g.k===2?.9:0)-a)/(b-a)),tall=share(moods.tall)
   hold=Math.max(hold,his*tall*there(at,moods.hold,g.l));low=Math.max(low,his*tall*there(at,moods.low,g.l));look=Math.max(look,his*share(moods.rise)*there(at,moods.look,g.l))
   // The flight over water is so long that both have come altogether before he lands, and he was a seventh smaller there than over a rail.
   // Over a low rail he does not come up far, so there it goes away from him a little less as well.
   const lets=g.k===2?.62:1,up=lets*(.86+.14*share([1.05,1.4]))
   fly=Math.max(fly,his*up*there(at,moods.fly,g.l));land=Math.max(land,his*lets*there(at,moods.land,g.l))
  }
  const h=held.track(hold,dt,moods.heavy.place),deep=down.track(low,dt,moods.heavy.place),up=eyes.track(look,dt,moods.heavy.place),f=flown.track(fly,dt,moods.heavy.place),l=landed.track(land*(1-hold),dt,moods.heavy.place)
  // Signed, right is more than nought. A correction of the rider is no turn.
  const w=Math.abs(s[32]),side=bend.track(Math.sign(s[32])*step((w-moods.turn[0])/(moods.turn[1]-moods.turn[0])),dt,moods.heavy.turn),turn=Math.abs(side)
  // One thing is told at a time: before a fence and over it nobody gallops and nobody turns.
  const free=(1-clip(h))*(1-clip(f)),g=fast.track(step((s[4]-slow)/(quick-slow)),dt,moods.heavy.gallop)*free*(1-clip(l))*(1-.5*turn)
  return {gallop:country?0:g,open:country?g:0,turn:turn*free,hold:h*(1-clip(f)),fly:f,land:l*(1-clip(f)),walk:walk*(1-clip(faced.track(near,dt,moods.heavy.turn))),low:deep,look:up,side:side*free}
 }
}
// What all of them together add to one number of the canter.
export const told=(m:Moods,k:keyof State)=>{let sum=0;for(const q in states)sum+=(q!=='hold'?m[q as Mood]:k==='high'?m.low:k==='sky'?m.look:m.hold)*states[q as Mood][k];return sum}

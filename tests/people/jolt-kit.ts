// A ride made by hand, for looking at the rider when something goes wrong and for testing
// it: a canter that goes on for ever, or a horse that has stopped, with one event at second
// nought and the state that the core would have. The clay sheets use it too.
import {readFileSync} from 'node:fs'
import {mare} from '../rig-canvas'
import {Run} from '../../web/run'
import {schooling} from '../../content/courses'
import {Happens as H,St,stateSize} from '../../content/ride-events'
import {follow} from '../../web/horse/life'
import type {Told} from '../../web/horse/reactions'
const {pair}=await import('../../web/pair'),{lookOf}=await import('../../web/wardrobe')
export type Scene={type:number,value?:number,side?:number,limb?:number,also?:Partial<Told>[],speed?:number,still?:boolean,seat?:number,lean?:number,irons?:number,turn?:number}
export const zero=1200 // the tick of the event
const dips:Record<number,(a:number)=>number[]>={[H.Stumble]:a=>[-.15*a,-.19*a,.34+.5*a],[H.Slip]:a=>[-.06*a,.05*a,.42],[H.Buck]:a=>[.07*a,-.20*a,.5]}
// own: the body and the coat of this rider on the first horse. Without it the number is that of the pair.
export async function stage(low=true,who=0,mode=0,own=false,version=22){
 const actor=pair(await mare(low),own?0:who,mode,low,schooling,false,own?{...lookOf(0),who}:undefined)
 const ride=JSON.parse(readFileSync('public/rounds.json','utf8')).find((r:{id:string})=>r.id==='balanced');ride.c=schooling;ride.version=14
 const run=new Run(new WebAssembly.Module(readFileSync('public/ride.wasm')),schooling,0,ride.help,0,0,ride)
 const kept=new Map<number,{s:Float32Array,p:number,l:number,k:{head:number,eye:number},h:number[]}>()
 const canter=(tick:number)=>{
  if(!kept.has(tick)){run.seek(tick);kept.set(tick,{s:Float32Array.from(run.s),p:run.prepared,l:run.leanAt(),k:run.lookAt(),h:run.shoesAt()})}
  return kept.get(tick)!
 }
 // Seconds from the event. Everything is worked out from them alone, as in the game.
 function show(scene:Scene,t:number){
  const tick=zero+Math.round(t*120),n=tick-zero,fallen=scene.type===H.RiderFall
  const m=canter(scene.still&&n>=0||scene.still&&scene.speed===0?0:432+((n%75)+75)%75),s=new Float32Array(stateSize);s.set(m.s)
  const v=scene.speed??m.s[4]
  // Without a rider he slows down as in ride(). After a stop he stands.
  const far=scene.still?(n<0?v*t:0):fallen&&t>0?v*(t-.09*t*t):v*t
  s[0]=tick;s[1]=-10+far;s[2]=0;s[3]=Math.PI/2;s[4]=scene.still&&n>=0?0:v;s[33]=0;s[St.Tank]=1;s[St.Heat]=.2;s[St.Hand]=.3
  s[St.LookAt]=-1;s[St.Seat]=1
  const events:Told[]=[{tick:zero,...scene},...scene.also??[]].map(e=>({tick:zero,...e} as Told)).sort((a,b)=>a.tick-b.tick)
  for(const e of events){
   const u=(tick-e.tick)/120
   if(e.type===H.RiderFall)e.approach=[-10,0,Math.PI/2,scene.still?0:v,0,0,1]
   if(u<0)continue
   const [up,tilt,span]=dips[e.type]?.(e.value??0)??[0,0,1],h=u<span?Math.sin(Math.PI*u/span)**2:0;s[16]+=up*h;s[18]+=tilt*h
   if(e.type===H.Unseated){const a=(e.value??0)/1.7;s[St.Seat]=1-(1-Math.max(0,s[St.Seat]-a))*Math.exp(-.52*u);s[St.Lean]=Math.max(-1,Math.min(1,s[St.Lean]+(e.side??1)*a*1.7))*Math.exp(-.9*u)}
   if(e.type===H.StirrupLost)s[St.Irons]=Number(s[St.Irons])|(e.side===1?2:1)
   if(e.type===H.StirrupFound)s[St.Irons]=Number(s[St.Irons])&~(e.side===1?2:1)
   if(e.type===H.RiderFall){s[St.Down]=u+1/120;s[St.DownSide]=e.side??1}
  }
  if(scene.seat!==undefined)s[St.Seat]=scene.seat
  if(scene.lean!==undefined)s[St.Lean]=scene.lean
  if(scene.irons!==undefined)s[St.Irons]=scene.irons
  follow(actor.way,{events,c:schooling,version},s)
  actor.pose(s,s[0]/120,0,Infinity,false,m.p,scene.turn??m.l,m.k,version,m.h);actor.root.updateMatrixWorld(true)
  return s
 }
 return {actor,show}
}

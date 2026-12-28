// One round by a scripted rider, written down the way a trainer would.
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {Core,type Ground,type Tack} from '../../web/ride/core'
import {Happens,St,causeOf,packAssists,type Assists,type Cause,type Jump} from '../../content/ride-events'
import {neutral,traitNames as bred} from '../../content/horse'
import type {Ridden as Traits} from '../../web/ride/core'
const traitNames=[...bred,'trust'] as const
import {coursesAt,stops,tracks} from '../../content/circuit'
import {raised} from '../../content/classes'
import type {Course,Gate} from '../../content/courses'
import {corners,floorOf} from '../../content/small'
import {Rider,type Skill} from './players'
import {coreFile,newest} from '../../web/riding-core'

const root=fileURLToPath(new URL('../../',import.meta.url))
export const wasmPath=()=>process.env.RIDE22??root+'public/'+coreFile(newest(0))
let compiled:WebAssembly.Module|undefined
export const wasm=()=>compiled??=new WebAssembly.Module(readFileSync(wasmPath()))

// TUNE=name:value,name:value before any of these scripts turns knobs for a trial.
export const knobs=(t:string)=>Object.fromEntries(t.split(',').filter(Boolean).map(a=>{const [k,v]=a.split(':');return [k,Number(v)]})) as Record<string,number>
const trial=process.env.TUNE?knobs(process.env.TUNE):undefined

export type Fence={
 i:number,g:Gate,tries:number
 jump?:Jump                 // from the last take-off
 first?:Jump                // and from the first: somebody who has lost his way may jump it again
 aim:number                 // what the marks said four strides out: metres too close or too far
 look:number                // how hard he looked at it
 heat:number,tank:number,trust:number,seat:number
 can:number,need:number     // metres a second upwards that he had and that it took
 speed:number
 rail:boolean,rub:boolean,wet:boolean,stop:Cause|''
 more:string                // stumble, lost stirrup, buck and so on
}
export type Round={
 course:Course,faults:number,time:number,limit:number,status:number
 rails:number,stops:number,runouts:number,falls:number,clock:number,efforts:number
 fences:Fence[]
}
export type Horse=Partial<Traits>
export type Ask={traits?:Horse,start?:number,seed?:number,fatigue?:number,tune?:Record<string,number>,ground?:Ground,tack?:Tack,nature?:0|1,taught?:number[],known?:number[],fast?:number,help?:Assists,act?:(s:Float32Array,m:number[],sim:Core)=>void,slip?:Rider['slip']}
export const clear=(r:Round)=>r.status===1&&!r.faults
export function round(c:Course,skill:Skill,a:Ask={}):Round{
 const sim=new Core(wasm(),c,{traits:{...neutral,...a.traits},fatigue:a.fatigue??0,start:a.start??3,ground:a.ground??{grip:1,deep:0},seed:a.seed??1,tack:a.tack,nature:a.nature??1,taught:a.taught,known:a.known,things:corners(floorOf(c))})
 if(trial||a.tune)sim.tune({...trial,...a.tune})
 const s=sim.state,who=new Rider(c,a.help?{...skill,help:a.help}:skill,a.seed??1,a.fast);who.slip=a.slip
 const fences:Fence[]=c.g.map((g,i)=>({i,g,tries:0,aim:0,look:0,heat:0,tank:1,trust:0,seat:1,can:0,need:0,speed:0,rail:false,rub:false,wet:false,stop:'',more:''}))
 const out:Round={course:c,faults:0,time:0,limit:c.limit,status:0,rails:0,stops:0,runouts:0,falls:0,clock:0,efforts:0,fences:[]}
 const note=(i:number,t:string)=>{const f=fences[i>=0?i:Math.max(0,s[24]-1)];if(f&&!f.more.includes(t))f.more+=(f.more?', ':'')+t}
 while(!s[29]&&s[0]<120*c.limit*2.4){
  const m=who.ride(s),i=s[24],f=fences[i]
  a.act?.(s,m,sim)
  if(f){
   if(s[St.Left]>=3.5&&s[20]===i)f.aim=s[St.Miss]
   if(s[St.LookAt]===i)f.look=Math.max(f.look,s[St.LookHow])
  }
  sim.step(m,e=>{
   const g=fences[e.index]
   switch(e.type){
    case Happens.TakeOff:g.tries++;g.jump=e.jump;if(g.tries===1)g.first=g.jump;g.heat=s[St.Heat];g.tank=s[St.Tank];g.trust=s[St.Trust];g.seat=s[St.Seat];g.can=s[146];g.need=s[147];g.speed=s[4];break
    case Happens.Jumped:g.jump=e.jump??g.jump;if(g.tries===1)g.first=g.jump;break
    case Happens.Rattle:g.rub=true;break
    case Happens.Rail:g.rail=true;out.rails++;break
    case Happens.Water:g.wet=true;out.rails++;break
    case Happens.Refusal:out.stops++;if(e.side)out.runouts++;if(g)g.stop=causeOf(e);break
    case Happens.TimeFaults:out.clock+=e.value;break
    case Happens.Solid:out.falls++;note(e.index,'horse falls');break
    case Happens.RiderFall:out.falls++;note(-1,'rider falls');break
    case Happens.Stumble:note(-1,'stumble '+e.value.toFixed(1));break
    case Happens.StirrupLost:note(-1,'stirrup lost');break
    case Happens.Unseated:note(-1,'thrown about '+e.value.toFixed(1));break
    case Happens.Slip:note(-1,'slip '+e.value.toFixed(1));break
    case Happens.Buck:note(-1,'buck');break
    case Happens.Spook:note(-1,'spook');break
   }
  })
 }
 return {...out,faults:s[27],time:s[26],status:s[29],efforts:s[30],fences:fences.filter((f,i)=>i&&i<c.g.length-1)}
}

// A horse that is entitled to the class: strong enough for the height, plain
// in everything else. Nobody brings a 1.20 m horse to a five-star Grand Prix.
export const entitled=(tall:number):Traits=>{
 const p=Math.round(50+Math.max(0,tall-110)*.6),q=Math.round(50+Math.max(0,tall-110)*.36)
 return {power:p,scope:p,care:q,courage:q,temper:50,stamina:q,stride:50,trust:q}
}
export const topHorse:Traits={power:92,scope:88,care:80,courage:74,temper:55,stamina:80,stride:55,trust:80}

// Grands Prix and classics of all venues, the courses that a career rides at
// these heights, both ways round. The first n of them, spread over the world.
export type Entry={course:Course,seed:number}
export function rounds(tall:number,n=264):Entry[]{
 const plans:Course[]=[];for(const k of [0,2])stops.forEach((_,i)=>plans.push(coursesAt(i)[k]))
 plans.push(tracks[0],tracks[1])
 const all:Entry[]=[]
 for(let seed=1;all.length<n;seed++)for(const p of plans)if(all.length<n)all.push({course:raised(p,tall,seed%2===0),seed})
 return all
}
export const short=(t:Traits)=>traitNames.map(k=>k[0]+t[k]).join(' ')
export {packAssists}

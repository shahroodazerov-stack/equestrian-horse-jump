// A whole Grand Prix for the commentary to be tried on: forty riders of the
// world list over the course of a venue, a board that develops, and a jump-off
// for the clear rounds. The same numbers always give the same class.
import {stops,visit} from '../../content/circuit'
import {fieldCourses} from '../field-courses'
import {raised} from '../../content/classes'
import {dice,nations} from '../../content/people'
import {placeAt} from '../../content/season-plan'
import type {Course} from '../../content/courses'
import {found,ranks} from '../../web/career'
import {ability} from '../../web/rivals'
import {empty} from '../../web/sim'
import type {Ride} from '../../web/vault'
import {comment,Commentary,fresh,type Memory,type Tongue} from '../../web/show/commentary'
import {logOf,ranking} from '../../web/show/facts'
import {read,type Reader} from '../../web/show/moments'
import type {Situation,Weather,Went} from '../../web/show/situation'
import {again,ride} from './rides'

export type Entry={rider:Situation['rider'],horse:Situation['horse'],build:number,able:number}
export type Round={entry:Entry,sit:Situation,course:Course,ride:Ride,reader:Reader,talk:Commentary,before:Memory,seed:number}
// `made` when the rides were changed afterwards and cannot be ridden again.
export type Class={name:string,show:Situation['show'],rounds:Round[],opening:Commentary,board:Went[],off:Went[],made?:true}
// Seconds of talk after a round. The end of the class gets more.
export const rest=(s:Situation)=>s.start.pos===s.start.of?22:12
export type Plan={site:number,seed:number,tall?:number,count?:number,light?:'day'|'evening'|'night',weather?:Weather,tight?:number}
const colours=['Dark bay','Black','Chestnut','Dapple grey','Buckskin','Seal brown · white socks']

function field(p:Plan,nation:string){
 const r=dice('gp',p.seed),c=found({name:'You There',team:'CAN',rider:0,look:0,horse:'Ash',hard:1,seed:p.seed}),place=new Map(ranks(c).map(q=>[q.id,q.place])),cities=stops.map(s=>s.city)
 const list=c.state!.world.riders.map(q=>({q,z:place.get(q.id)!*(.55+r())*(q.t===nation?.45:1)})).sort((a,b)=>a.z-b.z).slice(0,p.count??40)
 // The draw, with the strongest a little later.
 const drawn=list.map(o=>({...o,d:r()-.25*Number(o.z<20)})).sort((a,b)=>b.d*-1-a.d*-1)
 const holder=Math.floor(r()*drawn.length)
 return drawn.map(({q},i):Entry=>{
  const [horse,age,quality]=q.h[0],faults=[0,0,0,4,4,4,8,8,12,16][Math.floor(r()*10)],out=r()<.05,k=Math.floor(r()*6)
  return {able:ability(q,q.h[0],!stops[p.site].sand,true)+(quality-60)/900,build:k%3,
   rider:{name:q.n,nation:q.t,country:nations[q.t].country,rank:place.get(q.id)!,age:q.b,form:q.f||Math.round((r()-.5)*18),quick:q.q,grass:q.g,champion:i===holder,...(i===holder||r()<.05?{wins:1+Math.floor(r()*2)}:{})},
   horse:{name:horse,age,sex:(['mare','gelding','stallion','gelding','mare'] as const)[Math.floor(r()*5)],colour:colours[k],...(r()<.8?{last:{city:cities[Math.floor(r()*cities.length)],faults,out,...(faults<8&&!out?{place:1+Math.floor(r()*(faults?20:9))}:{})}}:{})}}
 })
}
export function grandPrix(tongue:Tongue,p:Plan):Class{
 const stop=stops[p.site],at=placeAt(p.site),tall=p.tall??160,[grand,sprint]=fieldCourses(p.site),build=(q:Course)=>{const c=raised(q,tall);return {...visit(c,p.site,0,stop.sand),limit:Math.round(c.limit*(p.tight??1))}}
 const show:Situation['show']={venue:stop.name,city:stop.city,country:nations[at.flag]?.country,nation:at.flag,level:5,indoor:at.indoor,sand:stop.sand,light:p.light??(stop.scene==='crescent'?'night':'day'),...(p.weather?{weather:p.weather}:{})}
 const first=build(grand),short=build(sprint),entries=field(p,at.flag),memory=fresh(),rounds:Round[]=[],board:Went[]=[],off:Went[]=[],falls:Record<number,number>={},r=dice('ride',p.seed)
 let opening:Commentary|undefined
 const go=(e:Entry,c:Course,stage:'first'|'jumpoff',pos:number,of:number,went:Went[],down:Record<number,number>)=>{
  const a=Math.max(.4,Math.min(1,e.able)),push=stage==='jumpoff'?.14+.2*r()+.02*(e.rider.quick??0):0
  const pace=[.1,-.12,.24][e.build]+.34*r()+.012*(e.rider.quick??0)+push,seed=p.seed*1000+rounds.length
  const run=ride(c,e.build,{eye:.2-.13*a,hand:.2-.1*a,pace,nerve:.05+.2*(1-a)},seed),reader=read(again(run),empty)
  const mine=board.find(q=>q.name===e.rider.name),sit:Situation={show,class:{name:c.name.replace(/^.* · /,''),kind:'grandprix',tall,stage,purse:500000},start:{pos,of},went:went.slice(),falls:{...down},rider:e.rider,horse:e.horse,...(stage==='jumpoff'&&mine?{first:{time:mine.time,limit:first.limit}}:{})}
  if(!opening){opening=new Commentary(tongue,c,sit,p.seed,memory);opening.open(34)}
  const before=structuredClone(memory),talk=comment(tongue,c,sit,p.seed,reader.moments,memory,14,rest(sit))
  rounds.push({entry:e,sit,course:c,ride:run,reader,talk,before,seed:p.seed})
  const res=run.result,out=res.status!==1;went.push({name:e.rider.name,horse:e.horse.name,nation:e.rider.nation,faults:res.score,time:Math.round(res.time*100)/100,...(out?{out}:{}),...logOf(reader)})
  for(const j of reader.jumps)if(j.down||j.wet)down[j.gate]=(down[j.gate]??0)+1
 }
 entries.forEach((e,i)=>go(e,first,'first',i+1,entries.length,board,falls))
 const through=entries.filter(e=>board.some(q=>q.name===e.rider.name&&!q.out&&!q.faults)),again_:Record<number,number>={}
 if(through.length>1)through.forEach((e,i)=>go(e,short,'jumpoff',i+1,through.length,off,again_))
 return {name:stop.city+' · '+rounds[0].sit.class.name,show,rounds,opening:opening!,board:ranking(board),off:ranking(off)}
}

// What lies round a show and is heard over the stands: the harbour of New York, the bells
// of Rome, a goods train beyond the ring in Calgary. Plain numbers like air.ts, worked out
// from the course and the second of the ride. nature.ts plays it from public/sound/world.mp3.
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {atHome} from '../../content/home'
import {landOf} from '../../content/country'
import {mix} from './takes'
import {placeOf,talk} from './place'
import type {Bed,Bird,Layer} from './air'
export type Around='harbour'|'city'|'nave'|'masts'|'cowbells'|'crickets'
export type Event='ferry'|'ship'|'copter'|'siren'|'bells'|'train'|'plane'|'wings'|'buoy'
// How loud one event is over the empty ground. A stand that talks has about -41.
const loudness:Record<Event,number>={ferry:-37,ship:-38,copter:-42,siren:-45,bells:-41,train:-40,plane:-43,wings:-39,buoy:-43}
// `greet` is what one hears first of a place, every time one arrives. An event comes round
// after about so many seconds, always from the same side: the harbour does not move.
export type World={greet?:Event|Bird,beds?:readonly [Bed,number,number?][],events?:readonly [Event,number,number][]}
export const worlds:Record<string,World>={
 athens:{greet:'plane',events:[['plane',88,-.4]]},
 aachen:{greet:'bells',events:[['bells',97,.6]]},
 calgary:{greet:'train',events:[['train',83,-.7]]},
 dublin:{greet:'gull',beds:[['city',-56]],events:[['bells',118,.5],['plane',131,-.3]]},
 rome:{greet:'bells',beds:[['city',-56]],events:[['bells',71,-.6]]},
 monaco:{greet:'ship',beds:[['masts',-50,.45],['harbour',-55,.45]],events:[['ship',93,.6],['copter',127,.3]]},
 doha:{greet:'plane',beds:[['city',-57]],events:[['plane',79,.4]]},
 london:{greet:'bells',beds:[['city',-54]],events:[['plane',74,.3],['bells',109,-.6]]},
 hickstead:{greet:'skylark',events:[['plane',101,.2]]},
 versailles:{greet:'bells',beds:[['stream',-55,-.5]],events:[['bells',113,-.5]]},
 chantilly:{greet:'bells',events:[['bells',103,.7]]},
 labaule:{greet:'buoy',beds:[['surf',-57,-.6]],events:[['buoy',61,-.6]]},
 hamburg:{greet:'ship',events:[['ship',76,-.7]]},
 stockholm:{greet:'ship',beds:[['city',-58]],events:[['ship',95,.7],['bells',127,-.5]]},
 stgallen:{greet:'cuckoo',beds:[['cowbells',-52,.6]],events:[['bells',89,-.6]]},
 rotterdam:{greet:'ship',beds:[['city',-58]],events:[['ship',69,.6]]},
 falsterbo:{greet:'buoy',beds:[['surf',-55,.6]],events:[['buoy',53,.7],['ship',131,.5]]},
 wellington:{greet:'plane',events:[['plane',91,-.2]]},
 miami:{greet:'ship',beds:[['surf',-50,.6]],events:[['copter',83,.4],['siren',119,-.7],['ship',149,.7]]},
 newyork:{greet:'ferry',beds:[['harbour',-52,.5],['city',-54,-.3]],events:[['ferry',67,.6],['copter',89,.2],['siren',103,-.6],['buoy',47,.7],['ship',151,.7]]},
 mexico:{greet:'bells',beds:[['city',-53]],events:[['bells',107,.5],['plane',83,-.3]]},
 rio:{greet:'copter',beds:[['city',-56],['insects',-56,.5]],events:[['copter',94,.4]]},
 shanghai:{greet:'ship',beds:[['city',-52]],events:[['ship',86,-.7]]},
 tokyo:{greet:'copter',beds:[['city',-52]],events:[['copter',109,-.4],['plane',127,.4]]},
 sydney:{greet:'ferry',beds:[['harbour',-57,-.5]],events:[['ferry',97,-.6],['plane',121,.3]]},
 alula:{greet:'hoopoe',beds:[['leaves',-55,.2]]},
 ramatuelle:{greet:'bells',events:[['bells',109,.7]]},
 cascais:{greet:'buoy',beds:[['surf',-54,-.6],['masts',-57,-.5]],events:[['buoy',57,-.6],['ship',133,-.6]]},
 vejer:{greet:'bells',events:[['bells',99,-.7]]},
 barcelona:{greet:'bells',beds:[['city',-55]],events:[['bells',92,.6],['ship',139,-.6]]}
}
// Under a roof one hears the town through the glass, and what has flown in.
export const halls:Record<string,World>={
 Paris:{greet:'wings',beds:[['nave',-58]],events:[['wings',43,.35],['bells',137,-.5]]},
 // No birds and no bells: a closed box in the middle of the city.
 bercy:{beds:[['nave',-61]]},
 // The runway of the airport is on the other side of the road.
 palexpo:{greet:'plane',beds:[['nave',-61]],events:[['plane',163,-.5]]},
 Geneva:{greet:'plane',beds:[['nave',-60]],events:[['plane',73,.4]]}
}
// Far from any town. What is there of people is far away too.
export const lands:Record<string,World>={
 alps:{greet:'bells',beds:[['cowbells',-44,.55]],events:[['bells',109,-.6]]},
 jungle:{greet:'piha'},
 shore:{greet:'gull',events:[['buoy',41,.7],['ship',127,.6]]},
 autumn:{greet:'rook',events:[['bells',113,.6]]},
 blossom:{greet:'warbler'},
 lavender:{greet:'hoopoe',events:[['bells',97,-.6]]},
 heather:{greet:'curlew'},
 bluegrass:{greet:'cardinal',events:[['train',91,.7]]}
}
export function worldOf(c:Course):World|undefined{
 if(atHome(c)||c.mode===1)return
 const land=landOf(c)?.id;if(land)return lands[land]
 const stop=stops[c.circuit?.site??0];return worlds[stop.place??'']??halls[stop.hall??stop.city]
}
export const isEvent=(k:string):k is Event=>k in loudness
export function aroundOf(c:Course,small=0,rain=0):Layer[]{
 const w=worldOf(c),hall=placeOf(c).hall,out:Layer[]=(w?.beds??[]).filter(([bed])=>!(c.night&&(bed==='cowbells'||bed==='insects'))).map(([bed,db,pan=0])=>({bed,db:db+(hall?0:small),pan}))
 // A warm night. In the rain they stop.
 if(c.night&&!hall&&!atHome(c)&&rain<.12)out.push({bed:'crickets',db:-56+small,pan:-.2})
 return out
}
export type Sound={at:number,sound:string,take:number,db:number,pan:number,near:number,
 // It is in the hall with him, and the hall answers.
 inside:boolean}
export function greeting(c:Course):Sound|undefined{
 const w=worldOf(c);if(!w?.greet)return
 const {hall}=placeOf(c),event=isEvent(w.greet),night=c.night&&!event
 // The birds of the place sleep by then. Its crickets do not.
 if(night)return
 return {at:0,sound:w.greet,take:0,db:event?loudness[w.greet as Event]+4:-34,pan:w.events?.find(e=>e[0]===w.greet)?.[2]??.4,near:hall&&w.greet!=='wings'?-.28:.8,inside:hall&&w.greet==='wings'}
}
// The events from one second to another. The first belongs to the greeting.
// A round of six fences is over after forty seconds, and whoever rides it rides it again and
// again. There the town speaks sooner, and at another moment in every `turn`.
const brief=(c:Course)=>c.mode!==2&&c.g.filter(g=>g.k&&!g.alt&&(g.part??0)<2).length<=7
export function eventsOf(c:Course,from:number,to:number,turn=0):Sound[]{
 const out:Sound[]=[],w=worldOf(c),{hall}=placeOf(c),short=brief(c),soon=short?.4:1,quiet=short?7:14,since=short?0:from
 for(const [n,[sound,often,pan]] of (w?.events??[]).entries()){
  const every=often*soon
  for(let k=Math.max(0,Math.floor(since/every)-1);k*every<to;k++){
   const h=mix(k*7349+n*977+c.g.length*131+(short?turn*4211:0)),at=(k+.3+.6*((h>>>8)%256)/256)*every
   if(at>=since&&at<to&&at>quiet)out.push({at,sound,take:h%12,db:loudness[sound]-5*((h>>>16)%64)/63,pan:Math.max(-.9,Math.min(.9,pan+.2*(((h>>>22)%64)/63-.5))),near:hall&&sound!=='wings'?-.28:.45,inside:hall&&sound==='wings'})
  }
 }
 if(!short)return out
 // New York has so much going on that it would all come at once: one thing after the other.
 let last=-Infinity
 return out.sort((a,b)=>a.at-b.at).filter(q=>q.at-last>=6&&(last=q.at,true)).filter(q=>q.at>=from)
}
// When nobody dares to say a word, nothing else speaks either.
export const holds=(s:Float32Array,c:Course)=>c.mode!==2&&c.mode!==1&&s[27]<=4&&s[24]>c.g.length*.6&&talk(s,c)<.12

// A round of a scripted rider on the riding of today, without a browser, for clay.ts and
// for the tests of the horse. The same rider and seed as rider=good,1 of quick.mjs.
import {readFileSync} from 'node:fs'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {Rider,skills} from '../riding/players'
import {schooling} from '../../content/courses'
import {tracks} from '../../content/circuit'
import {traitsOf} from '../../content/horses'
import {trails} from '../../content/country'
import {packAssists,presets} from '../../content/ride-events'
import {neutral} from '../../content/horse'
// "paces" is no round but the riding school: from the halt through walk and trot into the
// canter, a circle to the right, a change of lead, a circle to the left, down to the halt
// from the canter, a rein-back, and off again. No fence is asked for.
const school:[number,number,number,number][]=[ // from second, bend, buttons once, buttons all the time
 [0,0,0,0],[.5,0,1,0],[3,0,1,0],[6,0,1,0],[8,.55,0,0],[11,0,0,0],[12,0,16,0],[13,-.55,0,0],[16,0,0,0],[17,0,4,0],[22,0,0,64],[25,0,0,0],[26,0,1,0],[27,0,1,0],[28,0,1,0],[31,0,2,0],[34,0,2,0],[37,0,2,0],[39,0,0,0]
]
export type Ask={rider?:string,seed?:number|string,ring?:number,land?:number,most?:number}
export function ridden({rider='good',seed='1',ring,land,most=1e9}:Ask){
 if(rider==='paces')return paces()
 const c=land!==undefined?trails[land-200]:ring===undefined?schooling:tracks[ring],skill=skills[rider as 'good'],wasm=new WebAssembly.Module(readFileSync('public/ride22.wasm'))
 const r=new Run(wasm,c,0,packAssists(skill.help),0,3,undefined,{version:22,mount:{...neutral,...traitsOf(0)}}),man=new Rider(c,skill,String(seed))
 while(!r.finished&&r.s[0]<Math.min(most,120*c.limit*1.8))r.step(man.ride(r.s))
 const d=structuredClone(r.finish(r.finished?0:6));d.c=c
 return new Run(wasm,c,0,d.help,0,3,d)
}
// A tick, or [number of the event, which one of them].
export function moment(run:Run,at:number|[number,number]=0){
 if(typeof at==='number')return at
 const e=run.rec.events.filter(e=>e.type===at[0])[at[1]];if(!e)throw Error('That happens '+run.rec.events.filter(e=>e.type===at[0]).length+' times in this ride')
 return e.tick
}
function paces(){
 const wasm=new WebAssembly.Module(readFileSync('public/ride22.wasm')),c={...schooling,spawn:[-30,-52] as [number,number],yaw:0,limit:999,g:[schooling.g[0],schooling.g[schooling.g.length-1]]}
 const r=new Run(wasm,c,0,packAssists(presets.expert),0,0,undefined,{version:22,mount:{...neutral,...traitsOf(0)}})
 for(let i=0;i<120*39&&!r.finished;i++){const t=i/120,k=school.findLastIndex(q=>q[0]<=t),q=school[k],m=empty();m[0]=q[1];m[1]=.25;m[5]=(Math.abs(t-q[0])<.004?q[2]:0)+q[3];m[6]=packAssists(presets.expert);r.step(m)}
 const d=structuredClone(r.finish(r.finished?0:6));d.c=c;return new Run(wasm,c,0,d.help,0,0,d)
}

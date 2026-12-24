// A round of a scripted rider on the riding of today, without a browser, for clay.ts and
// for the tests of the horse. The same rider and seed as rider=good,1 of quick.mjs.
import {readFileSync} from 'node:fs'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {Rider,skills} from '../riding/players'
import {schooling,xc} from '../../content/courses'
import {tracks} from '../../content/circuit'
import {traitsOf} from '../../content/horses'
import {trails} from '../../content/country'
import {trailsBefore} from '../../content/country-before'
import {packAssists} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {help,place,teach} from './school'
// "guided" with "land" is the guided gallop over a track of the country on the riding that the
// country still has (21), or over Attica with "land":11, tick for tick the one of quick.mjs without rider=.
// "paces" is no round but the riding school (school.ts).
// "before" takes the guided gallop over the fences as they stood until version 23, for a test
// that looks at fixed moments of that ride.
export type Ask={rider?:string,seed?:number|string,ring?:number,land?:number,before?:boolean,most?:number}
export function ridden({rider='good',seed='1',ring,land,before,most=1e9}:Ask){
 if(rider==='paces')return paces()
 if(rider==='guided')return guided(land??202,before)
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
 const wasm=new WebAssembly.Module(readFileSync('public/ride22.wasm')),c=place(),d=teach(new Run(wasm,c,0,help,0,0,undefined,{version:22,mount:{...neutral,...traitsOf(0)}}))
 d.c=c;return new Run(wasm,c,0,d.help,0,0,d)
}
function guided(land:number,before=false){
 const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm')),c=land===11?xc:(before?trailsBefore:trails)[land-200],r=new Run(wasm,c,0,0)
 while(!r.finished&&r.s[0]<120*c.limit*1.8){const m=empty();m[6]=0;if(r.s[0]<4)m[5]=1;m[1]=.12;r.step(m)}
 const d=structuredClone(r.rec);d.c=c;d.ticks=r.s[0];return new Run(wasm,c,0,0,0,0,d)
}

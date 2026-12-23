// A round of a scripted rider on the riding of today, without a browser, for clay.ts and
// for the tests of the horse. The same rider and seed as rider=good,1 of quick.mjs.
import {readFileSync} from 'node:fs'
import {Run} from '../../web/run'
import {Rider,skills} from '../riding/players'
import {schooling} from '../../content/courses'
import {tracks} from '../../content/circuit'
import {traitsOf} from '../../content/horses'
import {trails} from '../../content/country'
import {packAssists} from '../../content/ride-events'
import {neutral} from '../../content/horse'
export type Ask={rider?:string,seed?:number|string,ring?:number,land?:number,most?:number}
export function ridden({rider='good',seed='1',ring,land,most=1e9}:Ask){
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

// Rides over the eight courses of the country, as the two at the microphone see them.
// A scripted rider of tools/riding rides them, and the reader hears them tick by tick.
import {trails} from '../../content/country'
import type {Course} from '../../content/courses'
import {lap,longer} from '../../tools/riding/designs'
import {module,neutral,type Traits} from '../../tools/riding/physics/lib'
import {skills} from '../../tools/riding/physics/field'
import {Reader} from '../../web/show/moments'

const wasm=await module()
const bold:Traits={power:75,scope:75,care:55,courage:85,temper:60,stamina:85,stride:60,trust:75}
export type Trail={c:Course,reader:Reader,status:number}
// `wide` rides the longer way wherever there is one. That rider has a course of his own, so
// his fences get back the numbers they have in the game.
export function trail(land:string,who:keyof typeof skills,wide:boolean,seed:number,horse:'bold'|'plain'='bold'):Trail{
 const base=trails.find(t=>t.land===land)!,c=wide?longer(base):base,place=wide?base.g.flatMap((_,i)=>base.g[i+1]?.alt?[]:[i]):base.g.map((_,i)=>i)
 const states:Float32Array[]=[],{s,events}=lap(wasm,c,skills[who],horse==='bold'?bold:neutral,seed,undefined as never,(q:Float32Array)=>{const o=q.slice(0,128);for(const i of [20,24])if(o[i]>=0)o[i]=place[o[i]]??o[i];states.push(o)})
 for(const e of events)if(e.index>=0)e.index=place[e.index]??e.index
 const reader=new Reader(base);let k=0
 for(const q of states){while(k<events.length&&events[k].tick<=q[0])reader.event(events[k++],q);reader.step(q)}
 while(k<events.length)reader.event(events[k++],s)
 return {c:base,reader,status:s[29]}
}

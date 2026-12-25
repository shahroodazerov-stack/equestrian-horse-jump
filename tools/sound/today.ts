// A ride for the sound to be tried on. The hands are those of tools/riding/physics, and they
// know the aids up to version 25. For the newest riding see tools/shoot/scripted.ts.
import {readFileSync} from 'node:fs'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {coursesAt,stops,visit} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {neutral} from '../../content/horse'
import {rider,type Hand} from '../riding/physics/lib'
import {Rider,skills} from '../riding/players'
import type {Ride} from '../../web/vault'
export const hands={good:{fill:true,mend:true},idle:{ask:null},slack:{pace:-.6,ask:.2},rush:{pace:1,ask:.35}} satisfies Record<string,Hand>
const version=25,wasm=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url)))
export function today(site:number,course:number,hand:keyof typeof hands,seed=1):Ride{
 return ridden(visit(coursesAt(site)[course],site,0,stops[site].sand),hand,seed)
}
export function ridden(c:Course,hand:keyof typeof hands,seed=1):Ride{
 const run=new Run(wasm,c,1,0,0,0,undefined,{version,mount:neutral,ground:{grip:1,deep:0,seed}}),h=rider(c,hands[hand])
 // The horse stands before the start until somebody asks him for a canter.
 while(!run.finished&&run.s[0]<120*400){const m=h(run.s);if(run.s[5]<3&&run.s[0]%8===0)m[5]|=1;run.step(m)}
 run.finish(run.finished?0:6)
 return run.rec
}
// A whole round in the newest riding, by one of the riders of tools/riding/players.ts. They find their way on every course.
export function round(site:number,course:number,skill:keyof typeof skills,seed=1):Ride{
 const c=visit(coursesAt(site)[course],site,0,stops[site].sand),version=newest(c.mode),core=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url)))
 const run=new Run(core,c,0,0,0,0,undefined,{version,mount:neutral,ground:{grip:1,deep:0,seed}}),man=new Rider(c,skills[skill],seed)
 while(!run.finished&&run.s[0]<120*400)run.step(man.ride(run.s))
 run.finish(run.finished?0:6);return run.rec
}
// The same ride again, for a reader that needs every tick.
export const afresh=(r:Ride)=>new Run(wasm,r.c,r.horse,r.help,r.fatigue,r.start,r)

// What a horse has taken on from his riders, as the saddle hears it: the four numbers of habit.ts, for the ride itself
// (`taught` in web/run.ts, `Taught` in sim/ride35.cpp). A trace of a habit is none, so the rider of one odd round
// feels nothing yet, and from about a third on he does.
import {habits,type Hand} from './habit'
const trace=.15
export const taughtBy=(h?:Hand):number[]|undefined=>{
 const all=h?habits.map(k=>Math.sign(h[k])*Math.max(0,Math.abs(h[k])-trace)/(1-trace)):[]
 return all.some(v=>v)?all:undefined
}

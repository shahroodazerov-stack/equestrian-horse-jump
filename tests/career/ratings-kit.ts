// Your own horses and those of the market in real rounds, for ratings-jump.test.ts and
// ratings-hand.test.ts: a higher value wins more of exactly the thing it is named after.
import {strict as ok} from 'node:assert'
import {neutral,recordOf,type Mount as Body} from '../../content/horse'
import * as R from '../../web/career/ratings'
import {measured} from '../../web/career/riding'

// On the riding of the career. A round on the horse of 26 takes five times as long to ride as
// one on 25, so there are 22 of each and no longer 66, on the same courses with the same dice
// for both sides. ROUNDS=66 rides them all.
process.env.RIDE22=`public/ride${measured}.wasm`
const {round:real,rounds,entitled}=await import('../../tools/riding/round' as string),{skills}=await import('../../tools/riding/players' as string),tall=140,n=+(process.env.ROUNDS??22)
export const go=(t:Partial<Body>,of=n)=>{const s={rails:0,late:0,looks:0,heat:0};for(const q of rounds(tall,of)){const r=real(q.course,skills.good,{seed:q.seed,traits:{...neutral,...entitled(tall),...t}}),f=r.fences as {rail:boolean,look:number,heat:number}[];s.rails+=r.rails;s.late+=f.filter((x,i)=>i>f.length*.6&&x.rail).length;s.looks+=f.filter(x=>x.look>.1).length;s.heat+=f.reduce((a,x)=>a+x.heat,0)/f.length/of}return s}
export const rate=(t:Partial<Body>)=>{const m={...neutral,...entitled(tall),...t},r=recordOf({id:1,name:'A',look:0,sex:0,age:9});for(const k of ['power','scope','care','courage','temper','stamina','stride'] as const)r.traits[k]=m[k];return R.horseOf(r)}
export const base={...neutral,...entitled(tall)} as Body
type Counted='rails'|'late'|'looks'
export function wins(k:'power'|'care'|'courage'|'stamina',what:Counted,of=n){
 const a={[k]:base[k]-22},b={[k]:base[k]+22},[x,y]=[go(a,of),go(b,of)];ok.ok(rate(b)[k]>rate(a)[k]&&y[what]<x[what],`${k}: ${what} ${x[what]} and ${y[what]}`);console.log(k,what,x[what],y[what])
}

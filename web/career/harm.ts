// Falls, injuries, a horse that never jumps again, and the horse that somebody
// lends you then. The rules, called by web/career.ts. What a page shows about it
// is in setback.ts.
//
// Two things always hold. There is a horse in the yard that you may ride or that
// will be ready again, and there is something to do in every week. Nobody has to
// load an older save because of anything in here.
import {dice} from '../../content/people'
import {bones,hurts,type Bone,type Hurt} from '../../content/season-setback'
import {closing,opening} from '../../content/season-plan'
import type {Mount} from '../../content/horse'
import type {State,Horse} from '../career'

// `until` is the first week in which it can start again, in weeks since the first
// of the game. `over` if it will not.
export type Hurting={k:Hurt,until:number,over?:1}
export type Off={k:Bone,until:number}
type Dice=()=>number
// The week on the calendar in which it is over. What ends in the winter is over in
// the first week of the new season.
export const back=(until:number)=>{const w=until%52;return w>closing||w<opening?opening:w}
const pick=<K extends string>(r:Dice,list:readonly (readonly [K,number])[])=>{let n=r()*list.reduce((a,q)=>a+q[1],0);return (list.find(q=>(n-=q[1])<=0)??list[0])[0]}
const between=(r:Dice,a:number,b:number)=>a+Math.floor(r()*(b-a+1))
// Read as a search result, Egenvall and others 2013, Preventive Veterinary
// Medicine: 263 show jumpers of the top sport lost 6.0 % of 39,028 days, and 126 of
// them lost any. Here a sound horse that is not started tired loses about 3 1/2 %.
export const rate={week:.0125,tired:3,old:1.5,legs:2.5,grass:2,
 // After a fall of the rider, and after an accident with a fence.
 fall:{horse:.08,rider:.2},crash:{horse:.16,rider:.1},
 // Of those with a tendon: how many never jump again.
 over:.12,overOld:.45,overLegs:.35}
const lasts={knock:[1,2],strain:[3,6],tendon:[10,16]} as const
const heals:Record<Bone,[number,number]>={head:[2,2],rib:[3,4],wrist:[4,5],collarbone:[5,6]}
// The vet, once for each: decided, inside what ARAG and Allianz report for visits.
export const bill:Record<Hurt,number>={knock:140,strain:380,tendon:1100,rest:0}

export const weak=(h:Horse)=>h.flaw?.k==='legs'&&!!h.flaw.out
export function wound(r:Dice,h:Horse,now:number,hard=false):Hurting{
 const legs=weak(h)?1-(h.flaw!.ease??0):0,k=pick(r,[['knock',hard?.35:.5],['strain',.4],['tendon',.1+.12*legs]] as const),[a,b]=lasts[k],worst=k==='tendon'&&r()<(h.age>14?rate.overOld:legs?rate.overLegs*legs:rate.over)
 return {k,until:now+between(r,a,b)+1,...(worst?{over:1 as const}:{})}
}
// One week of one horse. `ground` is what it jumped on, if it was away.
export function strained(y:State,h:Horse,season:number,now:number,worn:boolean,ground?:'grass'|'sand'):Hurting|undefined{
 if(h.hurt)return
 const r=dice(y.seed,'harm',season,y.week,h.id),legs=weak(h)?1+(rate.legs*(ground==='grass'?rate.grass:ground==='sand'?.6:1)-1)*(1-(h.flaw!.ease??0)):1
 if(r()<rate.week*(worn?rate.tired:1)*(h.age>14?rate.old:1)*Math.max(.8,legs))return wound(r,h,now)
}
// A ride that ended on the ground.
export function fallen(y:State,h:Horse,season:number,now:number,round:number,crash:boolean):{horse?:Hurting,rider?:Off}{
 const r=dice(y.seed,'fall',season,y.week,h.id,round),p=crash?rate.crash:rate.fall,horse=r()<p.horse?wound(r,h,now,true):undefined,rider=r()<p.rider?pick(r,[['head',.25],['rib',.3],['wrist',.25],['collarbone',.2]] as const):undefined
 return {...(horse?{horse}:{}),...(rider?{rider:{k:rider,until:now+between(r,...heals[rider])+1}}:{})}
}
// A horse that has fallen looks twice, until it has finished one round well.
export const shaken=(m:Mount):Mount=>({...m,courage:Math.max(0,m.courage-9),trust:Math.max(0,m.trust-9)})
// What a horse on loan is like: good enough for the classes you were in or the one
// below, and hardly any room above that.
export function lent(y:State,season:number,top:number):{age:number,grade:number,scope:number,name:string,look:number,sex:number}{
 const r=dice(y.seed,'loan',season,y.week),names=['Ferryman','Winter Coat','Second Post','Tin Whistle','Late Train','Copper Lane'].filter(n=>![...y.horses,...y.gone].some(h=>h.name===n)),grade=Math.max(115,Math.min(145,Math.round((top-5*Math.floor(r()*3))/5)*5))
 return {age:between(r,8,11),grade,scope:Math.min(150,grade+5*Math.floor(r()*3)),name:names[Math.floor(r()*names.length)]??'Night Ferry',look:Math.floor(r()*6),sex:Math.floor(r()*2)}
}
// --- What can be done about a horse with something wrong ----------------------------
export const cures={legs:{sum:650,weeks:4,ease:.6,luck:1},wind:{sum:3200,weeks:6,ease:.85,luck:.75}} as const
export const curable=(h:Horse):'legs'|'wind'|undefined=>h.flaw&&(h.flaw.out||h.flaw.known)&&!h.flaw.done&&(h.flaw.k==='legs'||h.flaw.k==='wind')?h.flaw.k:undefined
// Finished rounds make a hot horse quieter and a shy one braver, a little each.
export function worked(h:Horse){const f=h.flaw;if(f?.out&&(f.k==='hot'||f.k==='shy'))f.ease=Math.min(.75,Math.round(((f.ease??0)+.05)*100)/100)}
const num=(n:unknown,a:number,b:number)=>typeof n==='number'&&Number.isFinite(n)&&n>=a&&n<=b
export const checkedHurt=(h:Hurting)=>!!h&&hurts.includes(h.k)&&num(h.until,0,1e5)&&(h.over===undefined||h.over===1)
export const checkedOff=(h:Off)=>!!h&&bones.includes(h.k)&&num(h.until,0,1e5)

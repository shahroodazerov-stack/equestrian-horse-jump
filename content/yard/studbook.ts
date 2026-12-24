// The stud book: what a stallion passes on, how many foals stand behind that, and
// what may come of the cross. No number here looks surer than it is.
import {counted,say,tr} from '../text'
import type {Colour} from '../../web/yard/genes'
import type {CoatId} from '../coats'

export type Asked='strength'|'stamina'|'supple'|'rideable'|'technique'|'courage'|'calm'|'bold'|'careful'|'quick'
export const asked:readonly Asked[]=['strength','stamina','supple','rideable','technique','courage','calm','bold','careful','quick']
export const qualities:Record<Asked,()=>string>={
 strength:()=>tr`Strength`,stamina:()=>tr`Stamina`,supple:()=>tr`Suppleness`,rideable:()=>tr`Rideability`,technique:()=>tr`Technique`,courage:()=>tr`Courage`,
 calm:()=>tr`Calm`,bold:()=>tr`Boldness`,careful:()=>tr`Carefulness`,quick:()=>tr`Quickness`
}
// What his foals have of it, from plenty to the opposite.
export const does:readonly (()=>string)[]=[()=>tr`much better`,()=>tr`better`,()=>tr`average`,()=>tr`weaker`,()=>tr`much weaker`]
// How far these figures can be trusted.
export const rests:readonly (()=>string)[]=[()=>tr`Over 100 foals, oldest jumping`,()=>tr`Some dozens of foals, oldest under saddle`,()=>tr`First foals only`,()=>tr`No foals yet, papers only`]
export const passes=(list:string)=>tr`Strong: ${list}.`,takes=(list:string)=>tr`Weak: ${list}.`
export const plain=()=>tr`Average in everything.`
// What the two tests say. A carrier is healthy, and a foal with two copies dies.
export const status={wffs:()=>tr`WFFS carrier`,frame:()=>tr`Frame carrier`,free:()=>tr`WFFS free`,open:()=>tr`Not tested`}
const m=(cm:number)=>(cm/100).toFixed(2)
export const comes={
 range:(low:number,high:number)=>low===high?tr`7 of 10 foals about ${m(low)} m.`:tr`7 of 10 foals ${m(low)} to ${m(high)} m.`,
 high:(one:number)=>one<2?tr`Every second one above 1.50 m.`:tr`1 in ${one} above 1.50 m.`,
 none:()=>tr`Hardly any above 1.50 m.`
}
export const chance=(of10:number)=>tr`In foal: ${Math.max(1,of10)} of 10 tries.`
export const share=(p:number)=>p>.97?tr`always`:p<.04?tr`seldom`:([[1,2],[1,3],[2,3],[1,4],[3,4],[1,8],[3,8],[5,8],[7,8],[1,16]] as const).map(([a,b])=>[Math.abs(a/b-p),tr`${a} in ${b}`] as const).sort((a,b)=>a[0]-b[0])[0][1]
export const painted:Record<Colour,CoatId>={bay:'bright',black:'black',chestnut:'chestnut','smoky black':'black',palomino:'palomino',buckskin:'buckskin',cream:'cremello',dun:'dun',roan:'bayroan',coloured:'skewbald',silver:'liver',grey:'dapple'}
export const colour=(c:string)=>say(c)
export const warns={
 kin:(name:string,sire:string,dam:string)=>tr`${name} on both sides, ${sire} × ${dam}.`,
 untested:(who:string)=>tr`${who} is a carrier. Test the mare first: a foal with two copies dies.`,
 both:()=>tr`Both are carriers, one foal in four dies.`
}
export const roads:Record<'natural'|'chilled'|'frozen',()=>string>={natural:()=>tr`Natural`,chilled:()=>tr`Chilled`,frozen:()=>tr`Frozen`}
// From the second spring on: what stands in the field already.
const list=(k:readonly Asked[])=>k.slice(0,2).map(k=>qualities[k]().toLowerCase()).join(', ')
export const again=(n:number,name:string,gave:readonly Asked[],not:readonly Asked[])=>[n>1?tr`${n} foals by him.`:name?tr`${name} is by him.`:tr`One foal by him.`,gave.length?tr`Better: ${list(gave)}.`:'',not.length?tr`Still weak: ${list(not)}.`:'',gave.length||not.length?'':tr`Too young to judge.`].filter(Boolean).join(' ')
// What happens when. The months are those of the calendar.
export const steps={
 scan:(when:string)=>tr`${when}: scan`,
 stays:(when:string)=>tr`${when}: no more shows`,
 goes:()=>tr`Recipient mare carries the foal, shows allowed`,
 foal:(when:string)=>tr`${when}: foal due`,
 rides:(year:number)=>tr`Season ${year}: can be backed`
}
export const age=(n:number)=>counted(n,'year')
export const proofless=()=>tr`Foal colours: mare not tested.`

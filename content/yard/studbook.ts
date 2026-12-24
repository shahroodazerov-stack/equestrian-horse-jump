// The stud book as it is read at the kitchen table: what a stallion gives a mare
// that she lacks, what stands behind it, and what may come of it. No number here
// looks surer than it is. Where nobody can know, it is said that nobody knows.
import {counted,say,tr} from '../text'
import type {Colour} from '../../web/yard/genes'
import type {CoatId} from '../coats'

export type Asked='strength'|'stamina'|'supple'|'rideable'|'technique'|'courage'|'calm'|'bold'|'careful'|'quick'
export const asked:readonly Asked[]=['strength','stamina','supple','rideable','technique','courage','calm','bold','careful','quick']
export const qualities:Record<Asked,()=>string>={
 strength:()=>tr`Strength`,stamina:()=>tr`Wind`,supple:()=>tr`Suppleness`,rideable:()=>tr`Obedience`,technique:()=>tr`Jump`,courage:()=>tr`Heart`,
 calm:()=>tr`Calm`,bold:()=>tr`Boldness`,careful:()=>tr`Care`,quick:()=>tr`Quickness`
}
// What the mare has of it, seen from outside: little, much.
export const seen:Record<Asked,[()=>string,()=>string]>={
 strength:[()=>tr`she jumps with her back and not from behind`,()=>tr`she pushes off like a spring`],
 stamina:[()=>tr`the last line is always long for her`,()=>tr`she breathes like nothing has happened`],
 supple:[()=>tr`she is stiff where she should bend`,()=>tr`she bends round your leg`],
 rideable:[()=>tr`she hears you and thinks about it`,()=>tr`half an aid is enough`],
 technique:[()=>tr`the knees come late`,()=>tr`the knees come up by themselves`],
 courage:[()=>tr`she asks before she goes`,()=>tr`she goes and asks afterwards`],
 calm:[()=>tr`the kettle is always on`,()=>tr`nothing upsets her`],
 bold:[()=>tr`she looks at everything twice`,()=>tr`she walks up to everything`],
 careful:[()=>tr`a pole is only a pole to her`,()=>tr`she would rather fly than touch`],
 quick:[()=>tr`she needs to hear it four times`,()=>tr`she knows it before you have said it`]
}
// What he does about it, from plenty to the opposite. First as it is said of a
// stallion whose foals have grown up, then of one with his first foals, then of
// one who has only papers.
export const does:readonly (readonly (()=>string)[])[]=[
 [()=>tr`He gives plenty of it.`,()=>tr`He gives some.`,()=>tr`He leaves it as it is.`,()=>tr`He takes a little away.`,()=>tr`He takes it away.`],
 [()=>tr`His first foals have plenty of it.`,()=>tr`His first foals have a little more.`,()=>tr`His first foals are no different.`,()=>tr`His first foals have rather less.`,()=>tr`His first foals have none of it.`],
 [()=>tr`His papers promise plenty.`,()=>tr`His papers promise a little.`,()=>tr`His papers say nothing about it.`,()=>tr`His papers rather warn of it.`,()=>tr`His papers warn of it.`]
]
export const rests:readonly (()=>string)[]=[
 ()=>tr`This rests on well over a hundred foals, and the oldest have grown up and jump.`,
 ()=>tr`This rests on some dozens of foals. The oldest are under saddle.`,
 ()=>tr`This rests on his first foals. A good part of it is still hope.`,
 ()=>tr`This rests on his papers and his own test. No foal of his is old enough to say anything.`
]
export const passes=(list:string)=>tr`Passes on: ${list}.`,takes=(list:string)=>tr`Costs: ${list}.`
export const plain=()=>tr`Passes on a little of everything and nothing in particular.`
const m=(cm:number)=>(cm/100).toFixed(2)
export const comes={
 range:(low:number,high:number)=>low===high?tr`Most foals of these two would jump about ${m(low)} m one day.`:tr`Seven foals in ten of these two would end between ${m(low)} and ${m(high)} m.`,
 high:(one:number)=>one<2?tr`Every second one would go beyond 1.50 m.`:tr`One in ${one} would go beyond 1.50 m.`,
 none:()=>tr`One beyond 1.50 m would be a miracle, and miracles are not in the book.`,
 years:()=>tr`Seven years from now you will know.`
}
export const chance=(of10:number)=>of10<1?tr`It takes in fewer than one try in ten.`:of10===1?tr`It takes in one try out of ten.`:tr`It takes in about ${of10} tries out of ten.`
export const share=(p:number)=>p>.97?tr`always`:p<.04?tr`seldom`:([[1,2],[1,3],[2,3],[1,4],[3,4],[1,8],[3,8],[5,8],[7,8],[1,16]] as const).map(([a,b])=>[Math.abs(a/b-p),tr`${a} in ${b}`] as const).sort((a,b)=>a[0]-b[0])[0][1]
export const painted:Record<Colour,CoatId>={bay:'bright',black:'black',chestnut:'chestnut','smoky black':'black',palomino:'palomino',buckskin:'buckskin',cream:'cremello',dun:'dun',roan:'bayroan',coloured:'skewbald',silver:'liver',grey:'dapple'}
export const colour=(c:string)=>say(c)
export const warns={
 kin:(name:string,sire:string,dam:string)=>tr`${name} stands on both sides, ${sire} × ${dam}.`,
 untested:(who:string)=>tr`${who} carries a gene of which one copy does nothing and two are the end of a foal. She has not been tested. Ask the laboratory first.`,
 both:()=>tr`Both carry the same bad gene. One foal in four would not live. Take another stallion.`,
 clear:(who:string)=>tr`${who} carries a bad gene, and she does not. Nothing can happen, and half of the foals will carry it on.`
}
export const roads:Record<'natural'|'chilled'|'frozen',()=>string>={natural:()=>tr`She goes to him`,chilled:()=>tr`Fresh, by parcel`,frozen:()=>tr`Frozen, from the tank`}
// From the second spring on: what stands in the field already, and what follows
// from it. One line, beside what he gives her.
const two=(k:readonly Asked[])=>k.slice(0,2).map(k=>qualities[k]().toLowerCase()),list=(k:readonly Asked[])=>{const v=two(k);return v.length<2?v.join(''):tr`${v[0]} and ${v[1]}`}
const count=(n:number)=>n===2?tr`two`:n===3?tr`three`:n===4?tr`four`:String(n)
export const roadWords={
 again:(who:string,n:number,name:string,gave:readonly Asked[],not:readonly Asked[])=>
  n>1?gave.length>not.length?tr`You have ${count(n)} by him, and they have what she lacks: ${list(gave)}. One can also stop while it is going well.`:tr`You have ${count(n)} by him. Try the other road.`
  :gave.length&&gave.length>=not.length?name?tr`${name} is by him and has what she lacks: ${list(gave)}. Again would be no mistake, and no surprise.`:tr`Her foal by him has what she lacks: ${list(gave)}.`
  :not.length?name?tr`${name} is by him and is its mother all over again: ${list(not)}. He has had his turn.`:tr`Her foal by him is its mother all over again: ${list(not)}.`
  :name?tr`${name} is by him and too young to say anything. A second one would be the same guess.`:tr`She has one by him, too young to say anything.`,
 fresh:(before:string,gives:readonly Asked[])=>before?tr`Not ${before} this time. Nobody here has seen what he does with her ${list(gives)}.`:tr`She has never been to him. He might do something about her ${list(gives)}.`
}
// What happens when. The months are those of the calendar.
export const steps={
 scan:(when:string)=>tr`${when}: the vet looks. Until then nobody knows.`,
 stays:(when:string)=>tr`${when}: from now on she stays at home. Field, hedges, no shows.`,
 goes:(when:string)=>tr`${when}: another mare carries it. Yours has never stopped jumping.`,
 foal:(when:string)=>tr`${when}: a night in the box with the lamp low.`,
 rides:(year:number)=>tr`Season ${year}: somebody sits on it for the first time.`
}
export const age=(n:number)=>counted(n,'year')
export const proofless=()=>tr`Which colour, nobody can say before she has been tested.`

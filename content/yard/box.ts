// What stands on the slate beside a box, and what is said about the three
// things that hang there. A groom writes down what the next groom has to know:
// a plain word, and the number for those who want it.
import {counted,say,tr} from '../text'
import {doneThis} from '../../web/yard/care'
import {ageOf,heat,knows,tempers,temper,type Life,type Moment} from '../../web/yard/life'
import {sayLine,type Register} from '../../web/yard/pedigree'
import {nameThing,natureOf,standingOf} from './words'

export type Hung='groom'|'feed'|'lead'
export const hung:readonly Hung[]=['groom','feed','lead']
export const nameOfHung=(k:Hung)=>({groom:tr`Groom`,feed:tr`Feed`,lead:tr`Lead out`})[k]
const sex=(n:number)=>[tr`Mare`,tr`Gelding`,tr`Stallion`][n]
const scoops=(l:Life)=>tr`Hay ${l.feed[0]}, oats ${l.feed[1]}, balancer ${l.feed[2]}`
// One honest line for each, before anything is pressed.
export function besideLine(k:Hung,l:Life,at:Moment,n:string):string{
 if(k==='groom')return doneThis(l,at,'groom')?tr`${n} was groomed this week.`:l.body.dirt>36?tr`${n} has rolled, and it shows.`:l.body.dirt>16?tr`There is dust in the coat.`:tr`${n} is clean. Go on, for the pleasure of it.`
 if(k==='feed')return heat(l)>7?tr`${scoops(l)}. That is a lot of oats for this work.`:l.body.weight<40?tr`${scoops(l)}. ${n} is getting light.`:l.body.weight>62?tr`${scoops(l)}. ${n} is getting round.`:tr`${scoops(l)}.`
 return doneThis(l,at,'lead')?tr`${n} was out this week.`:l.sour>28?tr`${n} has looked at this wall for too long.`:l.field===2?tr`${n} lives out and comes in for work.`:l.field?tr`${n} goes out by day.`:tr`${n} has not been out.`
}
const grade=(n:number,steps:readonly [number,string][])=>say(steps.find(([to])=>n<to)![1])
const upper=(t:string)=>t.charAt(0).toUpperCase()+t.slice(1)
const list=(all:string[],more:boolean)=>!all.length?tr`Not known yet`:upper(all.join(', '))+(more?', …':'')
export type Slate={name:string,about:string,blood:string,rows:[label:string,text:string,number:string][],found:[label:string,text:string][],standing:string,trust:number}
export function slateOf(h:{name:string,sex:number,age?:number},l:Life,at:Moment,papers:Register={}):Slate{
 const b=l.body,shoes=Math.max(0,at-b.shod),loves=l.likes.filter((_,i)=>knows(l,i)).map(nameThing),fears=l.fears.filter((_,i)=>knows(l,3+i)).map(nameThing),own=tempers.filter((_,i)=>knows(l,6+i)).map(k=>natureOf(k,temper(l,k))),whole=Math.round
 return {
  name:h.name,about:tr`${sex(h.sex)}, ${counted(h.age??ageOf(l,at),'year')}, ${whole(l.size)} cm`,blood:say(sayLine(l.sire,l.dam,papers)),
  rows:[
   [tr`Feed`,scoops(l),''],
   [tr`Weight`,b.hurt?.[0]&&b.weight<30?tr`Ribs show`:grade(b.weight,[[30,tr`The ribs show`],[42,tr`A little light`],[58.1,tr`Right`],[70,tr`A little round`],[101,tr`Too heavy`]]),String(whole(b.weight))],
   [tr`Legs`,b.hurt&&b.hurt[1]>at?tr`Rest, ${counted(b.hurt[1]-at,'week')}`:grade(b.legs,[[35,tr`Lame`],[60,tr`Warm`],[82,tr`A little filled`],[101,tr`Cold and tight`]]),String(whole(b.legs))],
   [tr`Coat`,grade(b.shine,[[35,tr`Dull`],[60,tr`Healthy`],[80,tr`Good bloom`],[101,tr`Like polished wood`]]),String(whole(b.shine))],
   [tr`Shoes`,shoes>=7?tr`Farrier is due`:shoes?tr`${counted(shoes,'week')} old`:tr`New this week`,String(shoes)],
   [tr`Field`,[tr`Stays in`,tr`Out by day`,tr`Lives out`][l.field]??'','']
  ],
  found:[[tr`Loves`,list(loves,loves.length>0&&loves.length<3)],[tr`Fears`,list(fears,fears.length>0&&fears.length<3)],[tr`Nature`,list(own,own.length>0&&own.length<5)]],
  standing:standingOf(l.trust,h.name),trust:whole(l.trust)
 }
}
// What was found out in this visit.
const natural=new Set<string>(tempers)
export const foundLine=(k:string,l:Life,n:string)=>natural.has(k)?tr`You know something new about ${n}: ${natureOf(k,temper(l,k as 'calm'))}.`:l.likes.includes(k)?tr`Now you know. ${n} loves ${nameThing(k)}.`:tr`Now you know. ${n} fears ${nameThing(k)}.`
// How to begin, for a hand that has not done it before. It goes with the first
// stroke, scoop or step.
export const begin:Record<Hung,Record<'mouse'|'touch'|'keys'|'pad',()=>string>>={
 groom:{mouse:()=>tr`Hold the button and draw the brush the way the hair lies.`,touch:()=>tr`Draw the brush with your finger, the way the hair lies.`,keys:()=>tr`The arrows move the brush. Space presses it to the coat.`,pad:()=>tr`The stick moves the brush. The right trigger presses it to the coat.`},
 feed:{mouse:()=>tr`Pick up hay, carry it to the manger and let go.`,touch:()=>tr`Pick up hay, carry it to the manger and let go.`,keys:()=>tr`The arrows move your hand. Hold Space to carry, and let go over the manger.`,pad:()=>tr`The stick moves your hand. Hold the right trigger to carry, and let go over the manger.`},
 lead:{mouse:()=>tr`Hold the button to walk. Higher in the picture is faster.`,touch:()=>tr`Hold your finger down to walk. Higher is faster.`,keys:()=>tr`Hold Space to walk. Up is faster, down is slower.`,pad:()=>tr`Hold the right trigger to walk. The stick sets the pace.`}
}

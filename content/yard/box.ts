// What stands on the slate beside a box, and beside the three things that hang
// there. A groom writes down what the next groom has to know: a word and a number.
import {counted,say,tr} from '../text'
import {doneThis} from '../../web/yard/care'
import {habitOf} from '../../web/yard/evening'
import {tallOf} from '../../web/yard/hole'
import {hooks} from '../../web/yard/hooks'
import {ageOf,heat,knows,tempers,temper,type Life,type Moment} from '../../web/yard/life'
import {sayLine,type Register} from '../../web/yard/pedigree'
import {habitLine} from './evening'
import {ills,troubleOf} from './health'
import {leg} from './diary'
import {metres} from './hole'
import {nameThing,natureOf,standingOf} from './words'

export type Hung='groom'|'feed'|'lead'
export const hung:readonly Hung[]=['groom','feed','lead']
export const nameOfHung=(k:Hung)=>({groom:tr`Groom`,feed:tr`Feed`,lead:tr`Lead out`})[k]
const sex=(n:number)=>[tr`Mare`,tr`Gelding`,tr`Stallion`][n]
export const ofIts=(h:{sex:number,age?:number},l:Life,at:Moment)=>tr`${sex(h.sex)}, ${counted(h.age??ageOf(l,at),'year')}, ${Math.round(l.size)} cm`
const scoops=(l:Life)=>tr`Hay ${l.feed[0]}, oats ${l.feed[1]}, balancer ${l.feed[2]}`
// The state of the thing before anything is pressed. Nothing is said when there
// is nothing to do.
export function besideLine(k:Hung,l:Life,at:Moment,_name=''):string{
 if(k==='groom')return doneThis(l,at,'groom')?tr`Done this week`:l.body.dirt>36?tr`Muddy`:l.body.dirt>16?tr`Dusty`:''
 if(k==='feed')return heat(l)>7?tr`${scoops(l)}. Too many oats`:l.body.weight<40?tr`${scoops(l)}. Losing weight`:l.body.weight>62?tr`${scoops(l)}. Gaining weight`:scoops(l)
 return l.field===2?tr`Out day and night`:l.field?tr`Out by day`:l.sour>28?tr`In all week. Needs to go out`:doneThis(l,at,'lead')?tr`Done this week`:tr`In all week`
}
// The first thing somebody has to know who comes to this box: a finding that
// waits for an answer, days off, or the farrier. Most weeks there is none.
export function noteOn(l:Life,at:Moment):string{
 const sign=(l.signs??[]).find(s=>s[3]===undefined),b=l.body
 if(sign)return troubleOf(sign[0])?.sign('',leg(sign[2]))??''
 if(b.hurt&&b.hurt[1]>at)return tr`${ills[b.hurt[0]]?.('',leg(b.hurt[2]??0))??''} ${counted(b.hurt[1]-at,'week')} more.`
 return at-b.shod>=7?tr`Farrier due.`:''
}
const grade=(n:number,steps:readonly [number,string][])=>say(steps.find(([to])=>n<to)![1])
const upper=(t:string)=>t.charAt(0).toUpperCase()+t.slice(1)
const list=(all:string[])=>upper(all.join(', '))
export type Slate={name:string,about:string,blood:string,rows:[label:string,text:string,number:string][],found:[label:string,text:string][],standing:string,trust:number}
export function slateOf(h:{name:string,sex:number,age?:number},l:Life,at:Moment,papers:Register={}):Slate{
 const b=l.body,shoes=Math.max(0,at-b.shod),loves=l.likes.filter((_,i)=>knows(l,i)).map(nameThing),fears=l.fears.filter((_,i)=>knows(l,3+i)).map(nameThing),own=tempers.filter((_,i)=>knows(l,6+i)).map(k=>natureOf(k,temper(l,k))),whole=Math.round,show=hooks.show?.(h as {id?:number},l),hot=hooks.leg?.(h as {id?:number}),tall=tallOf(l)
 return {
  name:h.name,about:ofIts(h,l,at),blood:say(sayLine(l.sire,l.dam,papers)),
  rows:[
   // Only in the week after a show.
   ...(show?[[...show,''] as [string,string,string]]:[]),
   // The highest that stayed up at home, for whoever has put it up hole by hole.
   ...(tall?[[tr`At home`,metres(tall[0]),''] as [string,string,string]]:[]),
   [tr`Feed`,scoops(l),''],
   [tr`Weight`,grade(b.weight,[[30,tr`Ribs show`],[42,tr`Light`],[58.1,tr`Good`],[70,tr`Heavy`],[101,tr`Too heavy`]]),String(whole(b.weight))],
   [tr`Legs`,b.hurt&&b.hurt[1]>at?tr`Rest, ${counted(b.hurt[1]-at,'week')}`:hot!==undefined?tr`Warm ${leg(hot)}`:grade(b.legs,[[35,tr`Lame`],[60,tr`Warm`],[82,tr`Filled`],[101,tr`Cold`]]),String(whole(b.legs))],
   [tr`Coat`,grade(b.shine,[[35,tr`Dull`],[60,tr`Fair`],[80,tr`Good`],[101,tr`Very good`]]),String(whole(b.shine))],
   [tr`Shoes`,shoes>=7?tr`Farrier due`:shoes?tr`${counted(shoes,'week')} old`:tr`New`,''],
   [tr`Field`,[tr`In`,tr`By day`,tr`Day and night`][l.field]??'','']
  ],
  // What has not been found out has no line.
  found:([[tr`Likes`,list(loves)],[tr`Shies at`,list(fears)],[tr`Temper`,list(own)],
   // What only this one does, for somebody who was in the show stable in the evening.
   [tr`Evenings`,l.eve?.[5]?habitLine[habitOf(l)]():'']] as [string,string][]).filter(q=>q[1]).slice(0,3),
  standing:standingOf(),trust:whole(l.trust)
 }
}
// What was found out in this visit. It stands on the slate from now on.
const natural=new Set<string>(tempers)
export const foundLine=(k:string,l:Life,_name='')=>natural.has(k)?tr`Temper: ${natureOf(k,temper(l,k as 'calm'))}`:l.likes.includes(k)?tr`Likes ${nameThing(k)}`:tr`Shies at ${nameThing(k)}`
// How to begin, for a hand that has not done it before. The page shows it once.
export const begin:Record<Hung,Record<'mouse'|'touch'|'keys'|'pad',()=>string>>={
 groom:{mouse:()=>tr`Hold and brush with the hair`,touch:()=>tr`Brush with your finger, with the hair`,keys:()=>tr`Arrows move, Space brushes`,pad:()=>tr`Stick moves, right trigger brushes`},
 feed:{mouse:()=>tr`Drag hay to the manger`,touch:()=>tr`Drag hay to the manger`,keys:()=>tr`Arrows move, hold Space to carry hay`,pad:()=>tr`Stick moves, hold right trigger to carry hay`},
 lead:{mouse:()=>tr`Hold to walk, higher is faster`,touch:()=>tr`Hold to walk, higher is faster`,keys:()=>tr`Hold Space to walk, Up is faster`,pad:()=>tr`Hold right trigger to walk, stick for pace`}
}

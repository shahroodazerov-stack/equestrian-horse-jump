// Somebody whom you know has just ridden against you at home and gets off. What they show
// then, which seconds of it are seen, from where and in which light, and what they say. All of
// it comes from what has been between the two of you, so it is the same whenever it is asked.
//
//   feels(memory,duel,outcome,line)   nothing for a neighbour: nobody has seen their face
//
// The seconds are those of the loop in web/people/afoot.ts. Before 0 lies the way down from the saddle.
import {riderOf} from '../../people/ride-rivals'
import {DOWN} from '../../people/afoot-down'
import type {Placed} from '../../show/honour/when'
import {reading} from '../../show/reading'
import type {FactOf,Memory} from '../facts'
import type {Duel,Outcome} from './weeks'
const {abs,max,min}=Math

// hurt: you were ahead. joy: they were. warm: the same time. worry: you did not get home.
export type Mien='hurt'|'joy'|'warm'|'worry'
// Where the lens stands, see spot.ts.
export type Lens='off'|'board'|'near'|'front'|'side'
export type Light='side'|'rim'|'front'
export type Cut={from:number,to:number,lens:Lens}
export type Feels={name:string,look:Mien,
 // Never like this before. Only then one sees them get off as well.
 first:boolean
 cuts:readonly Cut[],light:Light
 // Less than half a second between you: the lens stands nearer.
 tight:boolean
 line:string,says:{from:number,seconds:number}}

type Take={cuts:readonly Cut[],says:number}
const down:Cut={from:.4-DOWN,to:-.05,lens:'off'}
// They speak when they have looked at you, a third of a second later. The first take is for the first
// time. After it the others come in turn. One of them has the board in it, and that one is taken when it was close.
const takes:Record<Mien,{first?:Take,then:readonly Take[],board?:number}>={
 hurt:{first:{cuts:[down,{from:4.9,to:6.7,lens:'board'},{from:12.2,to:17.6,lens:'near'}],says:13.6},board:1,then:[
  {cuts:[{from:9.7,to:17.9,lens:'near'}],says:13.6},
  {cuts:[{from:4.7,to:7.5,lens:'side'},{from:12.7,to:18.2,lens:'front'}],says:13.6},
  {cuts:[{from:7.6,to:9.5,lens:'front'},{from:12.4,to:18.2,lens:'side'}],says:13.6}]},
 joy:{first:{cuts:[down,{from:8.4,to:15.4,lens:'near'}],says:12},board:2,then:[
  {cuts:[{from:0,to:7.8,lens:'near'}],says:.5},
  {cuts:[{from:18.4,to:26.4,lens:'side'}],says:22},
  {cuts:[{from:7.9,to:10.5,lens:'side'},{from:11.3,to:16.9,lens:'front'}],says:12}]},
 warm:{then:[{cuts:[{from:.4,to:8,lens:'near'}],says:3},{cuts:[{from:9.8,to:18,lens:'front'}],says:13}]},
 worry:{then:[{cuts:[{from:4,to:11.2,lens:'near'}],says:7.4},{cuts:[{from:14.6,to:22,lens:'front'}],says:18.6}]}
}
const lights:Light[]=['rim','front','side']

type Met=FactOf<'ring'>
const outOf=(f:Met)=>f.mine?.[0]===99
const mienOf=(won:0|1|2|undefined,out:boolean):Mien=>out?'worry':won===1?'hurt':won===0?'joy':'warm'
const closely=(mine:readonly number[]|undefined,theirs:readonly number[]|undefined)=>!!mine&&!!theirs&&mine[0]===theirs[0]&&abs(mine[1]-theirs[1])<.5
// Which of the later takes they were, one after the other, out of whether each of these times was a close
// one: the one with the board after a close one, or else the one that was seen least, and never the
// one of the time before.
export function turns(close:readonly boolean[],many:number,board=-1):number[]{
 const list:number[]=[],often=Array<number>(many).fill(0);let was=-1
 for(const c of close){
  if(c&&board>=0&&board!==was)was=board
  else{const free=often.map((n,i)=>({i,n,far:(i-was-1+many)%many})).filter(q=>q.i!==was||many<2);free.sort((a,b)=>a.n-b.n||a.far-b.far);was=free[0].i}
  often[was]++;list.push(was)
 }
 return list
}
export function feels(m:Memory,d:Pick<Duel,'who'>,o:Outcome,line:string):Feels|undefined{
 if(!line||!riderOf(d.who.n))return
 const look=mienOf(o.won,o.out),{first,then,board}=takes[look],close=closely(o.mine,o.theirs)
 // The last one is the ride that has just ended: it is written down before anybody reads it.
 const met=m.facts.filter((f):f is Met=>f.k==='ring'&&f.what==='guest'&&f.who===d.who.id).slice(0,-1),same=met.filter(f=>mienOf(f.won,outOf(f))===look).map(f=>closely(f.mine,f.theirs))
 // The same seconds a second time have the light from elsewhere, and a third time from elsewhere again.
 const opens=!!first&&!same.length,all=turns([...first?same.slice(1):same,close],then.length,board),n=all.pop()!,take=opens?first:then[n],light:Light=opens?'side':lights[(n+all.filter(i=>i===n).length)%lights.length]
 // Whoever reads it has to come to the end of it. They look at you for five seconds at least.
 const cuts=take.cuts.map((c,i)=>i===take.cuts.length-1?{...c,to:min(c.to+1.2,max(c.to,take.says+.25+reading(line)))}:c)
 return {name:d.who.n,look,first:opens,cuts,light,tight:close,line,says:{from:take.says,seconds:max(1.1,line.length/16)}}
}
export const lasts=(f:Pick<Feels,'cuts'>)=>f.cuts.reduce((t,c)=>t+c.to-c.from,0)
// Which cut is on after so many seconds, and the second of the loop.
export function at(f:Pick<Feels,'cuts'>,t:number):{i:number,cut:Cut,loop:number}{
 let i=0;for(;i<f.cuts.length-1&&t>=f.cuts[i].to-f.cuts[i].from;i++)t-=f.cuts[i].to-f.cuts[i].from
 const cut=f.cuts[i];return {i,cut,loop:min(cut.to,cut.from+t)}
}
// Whether it is shown at all. It costs a second horse and a second rider, and it moves by itself.
export const able=(m:{reduced:boolean,software:boolean,low:boolean,scene:boolean})=>m.scene&&!m.reduced&&!m.software&&!m.low
// Laid down when the ride has ended and taken up by the page after it, see turn.ts.
export type Stays={f:Feels,who:Placed,taken:string[],o:Outcome,d:Duel}
export const stays:{now?:Stays}={}

// Every show has one Grand Prix a year, and every Grand Prix has its board of winners: the
// year, the rider, the nation and the horse.
//
//   winners(c,show)      the last fifteen, the newest first
//   lastYear(c,show,cls) who won that class here a year ago
//   rings(c)             the rings with your name on a board
//
// A national show has two winners a year on its board: the second line is the Small Grand
// Prix over 1.20 m, and that is where somebody in a first season gets a name on one.
//
// What was won since the year before the first season is written down by finish() in
// web/career.ts, your own wins stand in the log as well, and an older save has them from
// there. What was before is thrown with the dice of the career, out of the riders of its
// world as they were in those years, so the same career has always had the same past.
import {bell,dice,horseNames,nations,pickOf} from '../../content/people'
import {calendar,places,type Show} from '../../content/season-plan'
import {nine,past,rows,yearOf} from '../../content/season-walls'
import type {Slat} from './arrival/board'
import type {Career,Rec,State} from '../career'
import {classes,type Class} from '../contest'
import {people,travelled,type Mount,type Rival} from '../rivals'

export type Won={s:number,n:string,t:string,h:string,you?:1,small?:1}
export type Kept=[season:number,name:string,team:string,horse:string,you?:0|1,small?:1]
export type Walls=Record<string,Kept[]>
// The class whose winner goes on the board. A derby and the classes of the week have none.
export const onBoard=(k:Pick<Class,'kind'|'upto'>)=>k.kind==='grandprix'||k.kind==='final'||k.kind==='championship'||k.kind==='ride'||k.kind==='combined'||!!k.upto
// Both classes of a small show, seven years of them.
const most=(s:Show)=>s.level?rows:14
// The board stands where the show stands: a championship that moves has none of its own.
export const has=(s:Show)=>!s.legs.includes('championship')
// Written when the week is over. More than the board holds is not kept.
export function write(y:State,show:Show,w:Won){
 const all=y.walls??={},list=(all[show.id]??=[]).filter(q=>q[0]!==w.s||!!q[5]!==!!w.small);list.push([w.s,w.n,w.t,w.h,...(w.small?[w.you??0,1]:w.you?[1]:[])] as Kept);all[show.id]=list.slice(-most(show))
}
const clean=(s:unknown,max:number)=>typeof s==='string'&&s.length>0&&s.length<=max&&!/[<>&"\0]/.test(s)
// Out of a save: what cannot be read is left out and costs nothing else.
export function checkedWalls(v:unknown):Walls|undefined{
 if(!v||typeof v!=='object'||Array.isArray(v))return
 const known=new Set(calendar(1).map(s=>s.id)),out:Walls={}
 for(const [id,list] of Object.entries(v as Record<string,unknown>))if(known.has(id)&&Array.isArray(list)){
  const good=(list as unknown[]).filter((q):q is Kept=>Array.isArray(q)&&Number.isInteger(q[0])&&q[0]>=0&&q[0]<1000&&clean(q[1],60)&&nations[q[2] as string]!==undefined&&clean(q[3],60)&&(q[4]===undefined||q[4]===0||q[4]===1)&&(q[5]===undefined||q[5]===1));if(good.length)out[id]=good.slice(-rows)
 }
 return Object.keys(out).length?out:undefined
}

// --- Before the career -----------------------------------------------------------------
// The world as it was founded, with those who had stopped by then.
type Old=Rival&{until:number}
type Then={riders:Rival[],old:Old[],taken:Set<string>,his:Map<string,number>}
let world:{key:string,then:Then}|undefined
function then(y:State):Then{
 // What he won in the last year before the first season is written down already, and counts.
 const lately=Object.entries(y.walls??{}).flatMap(([id,l])=>l.some(q=>q[0]===0&&q[3]===nine.horse)?[id]:[]),key=[y.seed,y.name,...lately].join('/');if(world?.key===key)return world.then
 const w=people(y.seed,[y.name]),riders=w.riders.filter(q=>!q.cast),names=new Set([y.name,...w.riders.map(q=>q.n)]),taken=new Set(w.riders.flatMap(q=>q.h.map(h=>h[0]))),r=dice(y.seed,'old guard'),old:Old[]=[]
 const seats=Object.entries(nations).flatMap(([t,{size}])=>Array.from({length:size},()=>t))
 for(let i=0;i<70;i++){
  const t=pickOf(r,seats),{first,last}=nations[t];let n='';for(let k=0;k<80&&(!n||names.has(n));k++)n=pickOf(r,first.split(' '))+' '+pickOf(r,last.split(' '))
  names.add(n);old.push({id:-1-i,n,t,b:50,s:Math.max(24,Math.min(97,Math.round(66+bell(r)*20))),q:0,k:0,g:0,f:0,h:[],w:0,m:[0,0,0],p:[],until:-1-Math.floor(r()**1.3*11)})
 }
 // Halvard and Nattergal: nine countries, one ring in each, and a year for it.
 const his=new Map<string,number>(),d=dice(y.seed,'nine'),big=calendar(1).filter(s=>has(s)&&s.level>2&&!s.legs.some(l=>l.endsWith('Final')||l==='championship')&&!places[s.place].land&&places[s.place].flag!==nine.t),lands=new Set(calendar(1).flatMap(s=>lately.includes(s.id)?[places[s.place].flag]:[]))
 for(const s of big.map(s=>({s,z:d()+(s.level===5?.35:0)+(places[s.place].lon<-30||places[s.place].lon>60?-.45:0)})).sort((a,b)=>b.z-a.z).map(q=>q.s)){
  const {flag}=places[s.place];if(lands.size>=nine.countries)break
  if(!lands.has(flag)){lands.add(flag);his.set(s.id,nine.from+Math.floor(d()*(nine.to-nine.from+1)))}
 }
 return (world={key,then:{riders,old,taken,his}}).then
}
// How good somebody was in that season, and on what horse.
const skill=(q:Rival,s:number)=>{const age=q.b+s;return q.s-(q.b<30?-s*1.9:age<30?(30-age)*1.9:0)+(q.b>46?Math.min(-s,q.b-46)*1.1:0)}
function horseOf(y:State,q:Rival,s:number,level:number,taken:Set<string>):string{
 const least=level>3?9:level?8:7,top:Mount|undefined=q.h[0];if(top&&top[1]+s>=least)return top[0]
 // The ones before it, each for five years.
 const gone=top?least-top[1]-s:-s,r=dice(y.seed,'his horse',q.n,Math.floor((gone+4)/5));let n=pickOf(r,horseNames);for(let i=0;i<60&&taken.has(n);i++)n=pickOf(r,horseNames);return n
}
const wanted=[33,45,57,68,79,90],region=(lon:number)=>lon<-30?0:lon>60?2:1
function before(y:State,show:Show,s:number,small=false):Won{
 const fixed=past[show.id]?.find(q=>q.s===s&&!small);if(fixed)return {...fixed}
 const w=then(y);if(!small&&w.his.get(show.id)===s)return {s,n:nine.who,t:nine.t,h:nine.horse}
 // Somebody on a second horse, or somebody who is not as far: the small one is won by others.
 const r=small?dice(y.seed,'board',show.id,s,'small'):dice(y.seed,'board',show.id,s),at=places[show.place],{level}=show,field=show.legs.includes('ride')||show.legs.includes('combined')
 const all=[...w.riders.filter(q=>q.b+s>20&&(!field||q.x)),...w.old.filter(q=>s<=q.until&&q.s>wanted[level]-22)].map(q=>{
  const z=skill(q,s),far=(z-wanted[level]+(small?9:0))/(level===5?8:9),home=nations[q.t].home
  return {q,z:Math.exp(-.5*(level===5?Math.min(0,far):far)**2)*(level===5&&far>0?1+far:1)*(q.t===at.flag?1.6:1)*(region(home[1])===region(at.lon)?1:level===5?.55:level===4?.3:.07)*(level<2?(1+travelled(home,show.place)/500)**-1.7*60:1)}
 }),sum=all.reduce((n,p)=>n+p.z,0)
 let a=r()*sum;const {q}=all.find(p=>(a-=p.z)<=0)??all.at(-1)!
 return small?{s,n:q.n,t:q.t,h:q.h[1]&&q.h[1][1]+s>4?q.h[1][0]:horseOf(y,q,s-9,level,w.taken),small:1}:{s,n:q.n,t:q.t,h:horseOf(y,q,s,level,w.taken)}
}

// --- The board ---------------------------------------------------------------------------
// The Small Grand Prix in the log of a career. In an older one it has no mark, and in weeks
// with an odd number another class of the same kind and height was ridden.
const small=(q:Rec)=>!!q.small||q.k==='jumpoff'&&!q.l&&q.h===120&&q.w%2===0
const counts=(q:Rec)=>q.n===1&&(small(q)||onBoard({kind:q.k}))
// Your own wins, out of the log: a class of the board has one winner a year.
const own=(y:State,show:Show):Won[]=>y.log.flatMap(q=>counts(q)&&q.w===show.week&&q.p===show.place?[{s:q.s,n:y.name,t:y.team,h:q.o,you:1 as const,...(small(q)?{small:1 as const}:{})}]:[])
export function winners(c:Career,show:Show,n=most(show)):Won[]{
 const y=c.state!,by=new Map<string,Won>(),put=(w:Won)=>by.set(w.s+(w.small?'b':'a'),w);if(!has(show))return []
 for(const [s,n,t,h,you,small] of y.walls?.[show.id]??[])put({s,n,t,h,...(you?{you}:{}),...(small?{small}:{})})
 // From before there were boards: the last one that the lists of the career still know.
 const last=y.honours[show.id];if(last&&!by.has(last[3]+'a'))put({s:last[3],n:last[0],t:last[1],h:last[2]})
 for(const w of own(y,show))put(w)
 // This year's has a line once it has been ridden.
 const out:Won[]=[],two=!show.level&&classes(show).some(k=>k.upto)
 for(let s=c.season;out.length<n;s--)for(const k of two?['a','b']:['a']){
  const w=by.get(s+k)??(s<c.season?before(y,show,s,k==='b'):undefined);if(w&&out.length<n)out.push(w)
 }
 const oldest=past[show.id]?.find(q=>q.s<out.at(-1)!.s);if(oldest&&n===most(show))out[out.length-1]={...oldest}
 return out
}
// What hangs on the board on arrival or on the evening of the last class: the slat of this
// year first, with a name only if it is yours, and then the years before it.
export function slats(c:Career,show:Show):Slat[]{
 const list=winners(c,show),two=!show.level&&classes(show).some(k=>k.upto),of=(w:Won):Slat=>({year:yearOf(w.s),name:w.n,team:w.t,horse:w.h,...(w.you?{you:true}:{}),...(w.small?{small:true}:{})}),now=list.filter(w=>w.s===c.season),had=list.filter(w=>w.s<c.season)
 const own=(small:boolean):Slat=>{const w=now.find(w=>!!w.small===small);return w?of(w):{year:yearOf(c.season),...(small?{small:true}:{})}}
 return [own(false),...(two?[own(true)]:[]),...had.map(of)].slice(0,16)
}
export const lastYear=(c:Career,show:Show,cls:Pick<Class,'kind'|'upto'>={kind:'grandprix'}):Won|undefined=>has(show)&&onBoard(cls)?winners(c,show,4).find(w=>w.s===c.season-1&&!!w.small===!!cls.upto):undefined
// The rings where your name stands on a board, in the order in which they were won.
export function rings(c:Career):string[]{
 const out=new Set<string>();for(const q of c.state!.log)if(counts(q)&&q.k!=='championship'&&places[q.p]?.site!==undefined)out.add(q.p)
 return [...out]
}
export const allRings=Object.values(places).filter(p=>p.site!==undefined).length

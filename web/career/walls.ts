// Every show has one Grand Prix a year, and every Grand Prix has its board of winners: the
// year, the rider, the nation and the horse.
//
//   winners(c,show)      the last fifteen, the newest first
//   lastYear(c,show)     who won here a year ago
//   rings(c)             the rings with your name on a board
//
// What was won since the year before the first season is written down by finish() in
// web/career.ts, your own wins stand in the log as well, and an older save has them from
// there. What was before is thrown with the dice of the career, out of the riders of its
// world as they were in those years, so the same career has always had the same past.
import {bell,dice,horseNames,nations,pickOf} from '../../content/people'
import {calendar,places,showOf,type Show} from '../../content/season-plan'
import {nine,past,rows} from '../../content/season-walls'
import type {Career,State} from '../career'
import type {Kind} from '../contest'
import {people,travelled,type Mount,type Rival} from '../rivals'

export type Won={s:number,n:string,t:string,h:string,you?:1}
export type Kept=[season:number,name:string,team:string,horse:string,you?:1]
export type Walls=Record<string,Kept[]>
// The class whose winner goes on the board. A derby and the small classes have none.
export const onBoard=(k:Kind)=>k==='grandprix'||k==='final'||k==='championship'||k==='ride'||k==='combined'
// The board stands where the show stands: a championship that moves has none of its own.
export const has=(s:Show)=>!s.legs.includes('championship')
// Written when the week is over. More than the board holds is not kept.
export function write(y:State,show:Show,w:Won){
 const all=y.walls??={},list=(all[show.id]??=[]).filter(q=>q[0]!==w.s);list.push([w.s,w.n,w.t,w.h,...(w.you?[1 as const]:[])] as Kept);all[show.id]=list.slice(-rows)
}
const clean=(s:unknown,max:number)=>typeof s==='string'&&s.length>0&&s.length<=max&&!/[<>&"\0]/.test(s)
// Out of a save: what cannot be read is left out and costs nothing else.
export function checkedWalls(v:unknown):Walls|undefined{
 if(!v||typeof v!=='object'||Array.isArray(v))return
 const known=new Set(calendar(1).map(s=>s.id)),out:Walls={}
 for(const [id,list] of Object.entries(v as Record<string,unknown>))if(known.has(id)&&Array.isArray(list)){
  const good=(list as unknown[]).filter((q):q is Kept=>Array.isArray(q)&&Number.isInteger(q[0])&&q[0]>=0&&q[0]<1000&&clean(q[1],60)&&nations[q[2] as string]!==undefined&&clean(q[3],60)&&(q[4]===undefined||q[4]===1));if(good.length)out[id]=good.slice(-rows)
 }
 return Object.keys(out).length?out:undefined
}

// --- Before the career -----------------------------------------------------------------
// The world as it was founded, with those who had stopped by then.
type Old=Rival&{until:number}
type Then={riders:Rival[],old:Old[],taken:Set<string>,his:Map<string,number>}
let world:{key:string,then:Then}|undefined
function then(y:State):Then{
 const key=y.seed+'/'+y.name;if(world?.key===key)return world.then
 const w=people(y.seed,[y.name]),riders=w.riders.filter(q=>!q.cast),names=new Set([y.name,...w.riders.map(q=>q.n)]),taken=new Set(w.riders.flatMap(q=>q.h.map(h=>h[0]))),r=dice(y.seed,'old guard'),old:Old[]=[]
 const seats=Object.entries(nations).flatMap(([t,{size}])=>Array.from({length:size},()=>t))
 for(let i=0;i<70;i++){
  const t=pickOf(r,seats),{first,last}=nations[t];let n='';for(let k=0;k<80&&(!n||names.has(n));k++)n=pickOf(r,first.split(' '))+' '+pickOf(r,last.split(' '))
  names.add(n);old.push({id:-1-i,n,t,b:50,s:Math.max(24,Math.min(97,Math.round(66+bell(r)*20))),q:0,k:0,g:0,f:0,h:[],w:0,m:[0,0,0],p:[],until:-1-Math.floor(r()**1.3*11)})
 }
 // Halvard and Nattergal: nine countries, one ring in each, and a year for it.
 const his=new Map<string,number>(),d=dice(y.seed,'nine'),big=calendar(1).filter(s=>has(s)&&s.level>2&&!s.legs.some(l=>l.endsWith('Final')||l==='championship')&&!places[s.place].land&&places[s.place].flag!==nine.t),lands=new Set<string>()
 for(const s of big.map(s=>({s,z:d()+(s.level===5?.35:0)+(places[s.place].lon<-30||places[s.place].lon>60?-.45:0)})).sort((a,b)=>b.z-a.z).map(q=>q.s)){
  const {flag}=places[s.place];if(lands.has(flag))continue
  lands.add(flag);his.set(s.id,nine.from+Math.floor(d()*(nine.to-nine.from+1)));if(lands.size===nine.countries)break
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
function before(y:State,show:Show,s:number):Won{
 const fixed=past[show.id]?.find(q=>q.s===s);if(fixed)return {...fixed}
 const w=then(y);if(w.his.get(show.id)===s)return {s,n:nine.who,t:nine.t,h:nine.horse}
 const r=dice(y.seed,'board',show.id,s),at=places[show.place],{level}=show,field=show.legs.includes('ride')||show.legs.includes('combined')
 const all=[...w.riders.filter(q=>q.b+s>20&&(!field||q.x)),...w.old.filter(q=>s<=q.until&&q.s>wanted[level]-22)].map(q=>{
  const z=skill(q,s),far=(z-wanted[level])/(level===5?8:9),home=nations[q.t].home
  return {q,z:Math.exp(-.5*(level===5?Math.min(0,far):far)**2)*(level===5&&far>0?1+far:1)*(q.t===at.flag?1.6:1)*(region(home[1])===region(at.lon)?1:level===5?.55:level===4?.3:.07)*(level<2?(1+travelled(home,show.place)/500)**-1.7*60:1)}
 }),sum=all.reduce((n,p)=>n+p.z,0)
 let a=r()*sum;const {q}=all.find(p=>(a-=p.z)<=0)??all.at(-1)!
 return {s,n:q.n,t:q.t,h:horseOf(y,q,s,level,w.taken)}
}

// --- The board ---------------------------------------------------------------------------
// Your own wins, out of the log: the class of the board has one winner a year.
const own=(y:State,show:Show):Won[]=>y.log.flatMap(q=>q.n===1&&q.w===show.week&&q.p===show.place&&onBoard(q.k)?[{s:q.s,n:y.name,t:y.team,h:q.o,you:1 as const}]:[])
export function winners(c:Career,show:Show,most=rows):Won[]{
 const y=c.state!,by=new Map<number,Won>();if(!has(show))return []
 for(const [s,n,t,h,you] of y.walls?.[show.id]??[])by.set(s,{s,n,t,h,...(you?{you}:{})})
 // From before there were boards: the last one that the lists of the career still know.
 const last=y.honours[show.id];if(last&&!by.has(last[3]))by.set(last[3],{s:last[3],n:last[0],t:last[1],h:last[2]})
 for(const w of own(y,show))by.set(w.s,w)
 // This year's has a line once it has been ridden.
 const top=by.has(c.season)?c.season:c.season-1,out:Won[]=[]
 for(let s=top;out.length<most;s--)out.push(by.get(s)??before(y,show,s))
 const oldest=past[show.id]?.find(q=>q.s<out.at(-1)!.s);if(oldest&&most===rows)out[out.length-1]={...oldest}
 return out
}
export const lastYear=(c:Career,show:Show):Won|undefined=>has(show)?winners(c,show,2).find(w=>w.s===c.season-1):undefined
// The rings where your name stands on a board, in the order in which they were won.
export function rings(c:Career):string[]{
 const out=new Set<string>();for(const q of c.state!.log)if(q.n===1&&onBoard(q.k)&&q.k!=='championship'&&places[q.p]?.site!==undefined)out.add(q.p)
 return [...out]
}
export const allRings=Object.values(places).filter(p=>p.site!==undefined).length
export {showOf}

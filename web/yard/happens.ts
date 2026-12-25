// A week at home without a show has one thing in it that is seen and not told: a
// horse that has opened its bolt, a winter coat that comes off, the first snow. The
// first weeks of a career have one each, later every third week or so. Whoever does
// not look in on that day loses nothing: the groom has done it, and it stands in the
// diary. Which one it is follows from the season, from who the horses are and from
// what there has been, and no pair of weeks brings the same.
import {drawn,feeling,moment,remember,temper,weekOf,write,type Life,type Moment} from './life'
import {dice} from '../../content/people'
import {trusted} from './care'
import {homeFrom} from './monday'
import {lifeOf} from './record'
import {stillShows} from '../horse/shorn'
import type {Career} from '../career'

export const kinds=['clip','loose','snow'] as const
export type Kind=(typeof kinds)[number]
// What a horse has met: which, when, and how it went. 0 is without you.
export type Met=[kind:Kind,at:Moment,how:number]
export type Clip=[style:number,at:Moment]
export const clips=['none','blanket','hunter','trace'] as const

// Weeks of the year in which it can be, and after how many it can be again: for this
// horse, and for anybody in the yard.
type Rule={when:(week:number)=>boolean,own:number,yard:number}
const winter=(from:number,to:number)=>(w:number)=>w<=to||w>=from
const rules:Record<Kind,Rule>={
 clip:{when:winter(43,9),own:26,yard:0},
 loose:{when:()=>true,own:44,yard:14},
 snow:{when:winter(49,8),own:26,yard:26}
}
export type Here={id:number,life:Life}
const lastOf=(l:Life,k?:Kind)=>Math.max(-1e6,...(l.met??[]).filter(m=>!k||m[0]===k).map(m=>m[1]))
export type Now={kind:Kind,id:number,done:boolean}
// `quiet` is a week at home that has nothing of its own. The Monday after a show
// belongs to that show.
export function happening(seed:number,all:readonly Here[],at:Moment,quiet:boolean):Now|undefined{
 for(const {id,life} of all){const m=life.met?.find(q=>q[1]===at);if(m)return {kind:m[0],id,done:true}}
 if(!quiet||!all.length)return
 const past=(k?:Kind)=>Math.max(...all.map(h=>lastOf(h.life,k))),week=weekOf(at),r=dice(seed,'this week',at)
 const open=kinds.filter(k=>rules[k].when(week)&&at-past(k)>=rules[k].yard&&all.some(h=>fits(h.life,k,at))),fresh=open.filter(k=>past(k)<0)
 // What nobody in this yard has ever seen comes first and for certain. After that a
 // week with something is followed by two without.
 if(!fresh.length&&(at-past()<3||r()>.45))return
 const list=(fresh.length?fresh:open).filter(k=>k!==latest(all));const kind=list[Math.floor(r()*list.length)];if(!kind)return
 const who=all.filter(h=>fits(h.life,kind,at)).map(h=>({id:h.id,by:odds(h.life,kind)*(.6+.8*drawn(h.life,'this week',at)())})).sort((a,b)=>b.by-a.by)[0]
 return {kind,id:who.id,done:false}
}
// The same for a career as it stands: a week without a show, and not the one after it.
export function thisWeek(c:Career|undefined):Now|undefined{
 const y=c?.state;if(!c||!y||y.visit)return
 const at=moment(c.season,y.week),all=y.horses.map(h=>({id:h.id,life:lifeOf(y,h,at)}))
 return happening(y.seed,all,at,!y.horses.some((h,i)=>homeFrom(c,h,all[i].life)))
}
const latest=(all:readonly Here[])=>all.flatMap(h=>h.life.met??[]).sort((a,b)=>b[1]-a[1])[0]?.[0]
// Nobody clips a foal or a horse that is ill, and only one that is on its feet walks about at night.
const fits=(l:Life,k:Kind,at:Moment)=>at-lastOf(l,k)>=rules[k].own&&(k==='snow'||!(l.body.hurt&&l.body.hurt[1]>at)&&at-l.born>=3*52)
// The clever and the curious open bolts.
const odds=(l:Life,k:Kind)=>k==='loose'?.3+temper(l,'quick')/60+temper(l,'bold')/90:1

const book=(l:Life,k:Kind,at:Moment,how:number)=>{l.met=[...(l.met??[]).filter(m=>m[0]!==k||m[1]===at),[k,at,how] as Met].slice(-6);return l}
// It was there. `how` is from .1 to 1 and says how well it went, whatever that means for it.
export function did(was:Life,k:Kind,at:Moment,how:number,style=1):Life{
 if(was.met?.some(m=>m[1]===at))return was
 const l=structuredClone(was),well=Math.min(1,Math.max(.1,how));book(l,k,at,well)
 if(k==='clip'){l.clip=[style,at];if(l.fears.includes('clippers')||feeling(l,'clippers',at)<0)remember(l,'clippers',Math.round(24*well),at)}
 trusted(l,k==='loose'?.4+.8*well:k==='clip'?.3+.6*well:.4)
 write(l,at,k,k==='clip'?style:Math.round(well*10));return l
}
// The week is over and you were not there. The groom clips a plain blanket, and puts a chain on the bolt.
export function without(l:Life,k:Kind,at:Moment):Life{
 if(l.met?.some(m=>m[1]===at))return l
 book(l,k,at,0);if(k==='clip'){l.clip=[1,at];write(l,at,'clip',1)}else if(k==='loose')write(l,at,'seen','quick',1,0)
 return l
}
// How much of a clip still shows: the winter coat has grown over the line after some ten weeks.
export const clipped=(l:Life,at:Moment):[style:number,shows:number]=>stillShows(l.clip,at)
// From the week after somebody has opened his bolt there is a chain on it.
export const chained=(l:Life,at:Moment)=>!!l.met?.some(m=>m[0]==='loose'&&m[1]<at)

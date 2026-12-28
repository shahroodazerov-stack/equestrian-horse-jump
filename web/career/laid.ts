// When a venue gets courses of its own, a career that has already been there keeps the old
// ones for everything that was ridden before: the times of the others and the fences in the
// album. For each venue this says from where on the new ones count: the week of a show, the
// first class of it that has them, and how many rounds of that class were ridden before.
import {groundsAt,stops} from '../../content/circuit'
import {places,showOf} from '../../content/season-plan'
import {levelOf} from '../../content/strength'
import type {Career,State} from '../career'
import {classes,opened,sheets} from '../contest'
import {older} from './riding'
// Three numbers for each time that the courses of a venue changed, the oldest change first.
export type Laid=Record<number,number[]>
const venues=[...new Set(Object.values(places).flatMap(p=>p.site===undefined||p.land?[]:[p.site]))]
// Those with courses of their own, and those that begin more kindly than before.
const changes=(site:number)=>groundsAt(site).length-1,drawn=()=>venues.filter(changes)
// A new career finds them there from the first day.
export const laidNew=():Laid=>Object.fromEntries(drawn().map(site=>[site,Array(3*changes(site)).fill(0)]))
// The changes that a save knows.
const noted=(q:unknown,most:number):number[]=>Array.isArray(q)&&!(q.length%3)&&q.length<=3*most&&q.every(n=>Number.isInteger(n)&&n>=0)?q:[]
// A show that has moved goes on with what was noted for the place where it was.
const said=(y:State,site:number):unknown=>y.laid?.[site]??y.laid?.[stops[site].was??site]
const knows=(y:State,site:number)=>noted(said(y,site),changes(site)).length===3*changes(site)
// What the save says, and for a change that it does not know yet the day on which it is opened.
export function laidFor(c:Career):Laid{
 const y=c.state!,now=c.season*52+y.week
 return Object.fromEntries(drawn().map((site):[number,number[]]=>{
  const had=noted(said(y,site),changes(site)),here=(v:State['visit'])=>{const s=v&&showOf(v.season,v.show);return v&&s&&places[s.place].site===site?v.season*52+s.week:undefined}
  const on=here(y.visit),v=y.visit,next=on!==undefined&&v?v.live?[on,v.live.i,v.live.me.length]:[on,v.next,0]:[Math.max(now,(here(y.past)??-1)+1),0,0]
  const all=[...had];while(all.length<3*changes(site))all.push(...next);return [site,all]
 }))
}
// A career as it comes out of a save. If a class is under way at a venue that has just got its
// courses, the rounds to come go over the new ones. So the others ride those rounds anew, with
// the same horses, the same dice and in the same order. What was ridden stays as it is.
export function opens(c:Career):State{
 const y=c.state!,laid=laidFor(c),v=y.visit,l=v?.live,s=v&&showOf(v.season,v.show),site=s&&places[s.place].site
 if(!v||!l||!s||site===undefined||!laid[site]||knows(y,site))return {...y,laid}
 const was=opened.laid,h=y.horses.find(q=>q.id===l.horse);opened.laid=()=>laid
 try{
  const next=sheets(y.world,s,v.season,classes(s)[l.i],l.i,v.line,y.seed,(l.v===undefined||l.v===older)&&h?h.look%3:0,levelOf(y),l.rows.map(q=>q.id)),by=new Map(next.rows.map(q=>[q.id,q.r])),n=l.me.length
  const rows=l.rows.map(q=>{const r=by.get(q.id),kept=q.r.slice(0,n);return r?{...q,r:q.r.length<n?kept:[...kept,...r.slice(n)]}:q})
  return {...y,laid,visit:{...v,live:{...l,rows,falls:[...l.falls.slice(0,n),...next.falls.slice(n)]}}}
 }finally{opened.laid=was}
}

// From the last lesson into the first class. The lessons end on seven fences of
// up to one metre with the line on the ground. A Grand Prix is twenty of 1.40 m without
// it: a beginner of the tests never gets round. So the first class is a small
// one, and the line stays in the ring until three courses have been ridden clear
// at a show. Nothing here knows the page.
import {coursesAt,groundsAt,hourOf,stops,visit} from '../../content/circuit'
import {raised} from '../../content/classes'
import {nightAt} from '../../content/drawn'
import type {Course} from '../../content/courses'
import {cut,shortened} from '../../content/jumpoff'
import {field} from '../show.ts'
import type {Disk} from '../vault'
import type {Aids} from './aids'
// London: sand, eleven efforts, no water. The class for all has a course of its own now, with three doubles.
// The first one stays on the course it was picked for, which every save still knows.
const site=9,tall=110
export const firstClass=():Course=>visit(raised(groundsAt(site)[1][2],tall),site,0,stops[site].sand)
// The first night: straight after the first jump, before any other lesson, a small Grand
// Prix at 1.20 m, in the hall with the most to look at. It has a course of its own: eight
// fences, a kind first one, and the widest last, so that nothing is over early. Twenty start, and
// the others were picked so that a clear round is in the jump-off and one rail is fourth.
const hall=32,low=120
export const firstNight=():Course=>visit(raised(nightAt(hall)!,low),hall,0,stops[hall].sand)
// The last ones are what it was called before: first without a course of its own, then with the first drawing of it.
// Whoever has ridden one of them has had this evening. A new name of the course has to leave the old one here.
// Up to version 34 the evening was in the Grand Palais.
const nights=[raised(nightAt(hall)!,low).id,raised(cut(nightAt(hall)!),low).id,'masters5h120','gp5sh120','night105h120','night105jh120']
// The leg is the rider's, as in the first lesson. Everything else is still helped.
export const nightAids:Aids={line:true,eye:2,takeOff:false,balance:true,seat:true,turn:true,marks:2}
// Its round and its jump-off.
export const isFirstNight=(c:Course)=>!c.entry&&[hall,stops[hall].was].includes(c.circuit?.site)&&nights.includes(c.id)
// Three of them go clear. In the jump-off they are riders of his own strength: the quickest needs
// what his own first round (`mine`, in seconds) lets one expect of him there and half a second to a
// second less, so that the first time he is second by a little and one bold turn makes him first. The time to beat is told before the start and stays the same as
// often as he rides it.
const keen=1.02,expected=.654,sooner=2.6,most=4.5,cents=(t:number)=>Math.round(t*100)/100
export function others(level:number,mine?:number,season=75220){
 const all=field(firstNight(),0,season,jumpOffOf(firstNight()),level).slice(-19),best=Math.min(...all.flatMap(q=>q.off?[q.off.time/keen]:[])),later=mine===undefined?0:Math.max(-sooner,Math.min(most,expected*mine-best))
 return all.map(q=>({...q,time:cents(q.time/keen),...(q.off?{off:{...q.off,time:cents(q.off.time/keen+later)}}:{})}))
}
// The jump-off of a Grand Prix is built to its height, over fences of the round before.
export function jumpOffOf(c:Course):Course{
 const {site,mount,sand}=c.circuit!,tall=/h(\d{3})x?$/.exec(c.id),[grand,sprint]=coursesAt(site)
 const own=c.id.startsWith('night')?nightAt(site):c.id.replace(/h\d{3}x?$/,'')===grand.id&&shortened(grand)?grand:undefined
 const off=own?raised(cut(own),tall?+tall[1]:heightOf(own)):tall?raised(sprint,+tall[1]):sprint
 return visit(off,site,mount,sand,hourOf(c.circuit!),false,c.conditions)
}
// In steps of five centimetres, as a class is written out.
const heightOf=(c:Course)=>Math.round(Math.max(...c.g.filter(g=>g.k===1).map(g=>g.h))*20)*5
export const isFirstClass=(c:Course)=>c.id===firstClass().id&&c.circuit?.site===site
// A class of twelve. The best of the list do not start in one as small as this.
// Who falls where is drawn from the number at the end, as in every class. This
// one was picked, because it lets a round with one rail be placed fourth.
export const starters=(level:number,season=19)=>field(firstClass(),0,season,undefined,level).slice(-11)
export const atShow=(c:Course)=>!c.home&&!!(c.circuit||c.entry)&&(c.mode===0||c.mode===3)
// Clear rounds at a show, each course once. A best result keeps ten thousand for
// each fault, and its name begins with that of the course.
const shows=/^(masters|gp|bars)\d/
export const ofNight=(k:string)=>nights.some(n=>k.startsWith(n+'-'))
export const clears=(disk:Pick<Disk,'best'>)=>new Set(Object.entries(disk.best).filter(([k,v])=>shows.test(k)&&!ofNight(k)&&v>=0&&v<10000).map(([k])=>k.slice(0,k.indexOf('-')))).size
export const enough=3
export const neverAtShow=(disk:Pick<Disk,'rides'|'best'>)=>!disk.rides.some(r=>atShow(r.c)&&!isFirstNight(r.c))&&!Object.keys(disk.best).some(k=>shows.test(k)&&!ofNight(k))
// `help` as in the settings: whoever has chosen Expert rides without the line.
export const lineLies=(c:Course,disk:Pick<Disk,'best'>,cfg:{cues:boolean,help:number})=>atShow(c)&&cfg.cues&&cfg.help<2&&clears(disk)<enough

// The standings at a fence, upper left, for three seconds after the landing (`stays`, in ticks): what the round would
// be worth if it ended here. Everybody who has ridden before you is there with faults and time as
// they were at this fence. It stays away where the next fence comes at once, and in the first half of the course:
// twenty riders lie within half a second there, so a place says nothing, and the gap to the leader is enough.
import './at-fence.css'
import {tr} from '../../content/text'
import {len,type Course} from '../../content/courses'
import {Happens} from '../../content/ride-events'
import {onRide} from '../app/ride/listen'
import {app} from '../app/state'
import {clocked,entrant,teamFlag} from '../app/format'
import type {Run} from '../run'
import type {RideEvent} from '../sim'
import {el} from '../ui'
import {sofar,type Rode} from './gap'
import {surname} from './names'
import {shows} from './shown'
import {splitsOf} from './splits'

export const fenceHtml=`<div id="atfence" hidden aria-hidden="true"></div>`
export type Standing={name:string,team:string,faults:number,time:number,you?:boolean}
const stays=360,room=25,rows=5
const noise=(text:string)=>{let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return ((h^h>>>16)>>>0)/4294967296}
// Where a rider had the rails down: the sheet has only how many. It is the same fence each time one
// looks, and more often one late in the course or in a combination, as it is in the sport.
export function railsOf(c:Course,q:{name:string,faults:number,time:number}):number[]{
 const n=Math.floor(q.faults/4+1e-6),list=c.g.map((g,i)=>({i,v:g.k&&!g.alt?noise(`${q.name}/${c.id}/${q.time.toFixed(2)}/${i}`)*(.7+.5*i/c.g.length+(g.part>1?.25:0)):-1})).filter(r=>r.v>=0)
 return list.sort((a,b)=>b.v-a.v).slice(0,n).map(r=>r.i)
}
export function standingsAt(c:Course,gate:number,field:readonly Rode[],me:Standing):Standing[]{
 return [...field.map((q):Standing=>({name:q.name,team:q.team,faults:4*railsOf(c,q).filter(i=>i<=gate).length,time:splitsOf(c,q).find(p=>p.gate===gate)?.at??0})),me]
  .sort((a,b)=>a.faults-b.faults||a.time-b.time||Number(!!a.you)-Number(!!b.you))
}
// The first of all, and you between those just before and just behind you.
export function around(n:number,me:number,most=rows){
 if(n<=most||me<most-1)return Array.from({length:Math.min(n,most)},(_,i)=>i)
 const from=Math.min(me-2,n-most+1);return [0,...Array.from({length:most-1},(_,i)=>from+i)]
}
export const tells=(c:Course,gate:number)=>{const list=c.g.flatMap((g,i)=>g.k&&!g.alt?[i]:[]);return list.filter(i=>i<=gate).length>list.length/2}
let until=0,place=0,taken=-1
function hide(){until=0;const e=el('atfence');if(e)e.hidden=true;el('hud')?.classList.remove('standing')}
function show(run:Run,gate:number){
 const e=el('atfence'),c=run.course,g=c.g[gate],next=c.g.findIndex((q,i)=>i>gate&&!!q.k&&!q.alt);if(!e||!g||!shows('gap',app.cfg)||!tells(c,gate))return
 const {list,of}=sofar();if(list.length<2)return
 const p=entrant(),all=standingsAt(c,gate,list,{name:p.name,team:p.team,faults:+run.s[27].toFixed(1),time:taken,you:true}),me=all.findIndex(q=>q.you),was=place;place=me+1
 // The last one has the finish behind it, and there the result counts.
 if(next<0||len(g.p,c.g[next].p)<room)return
 const change=was&&was!==place?was>place?' up':' down':''
 e.innerHTML=`<p><b>${tr`At fence ${g.num}`}</b><span>${tr`${list.length+1} of ${of}`}</span></p><ol>${around(all.length,me).map(i=>{const q=all[i];return `<li class="${q.you?'mine'+change:''}"><i>${i+1}</i>${teamFlag(q.team)||'<u></u>'}<b>${surname(q.name)}</b><em>${q.faults}</em><span>${q.time.toFixed(2)}</span></li>`}).join('')}</ol>`
 e.hidden=false;until=run.s[0]+stays;el('hud')?.classList.add('standing')
}
const counts=(run:Run)=>!run.replaying&&!run.judge&&!run.from&&(run.course.mode===0||run.course.mode===3)&&app.lessonAt<0&&!clocked()
onRide({
 begin(){hide();place=0;taken=-1},
 event(e:RideEvent,run:Run,live){
  if(!live||!counts(run))return
  if(e.type===Happens.TakeOff){taken=run.s[26];hide()}
  // A combination is one fence: it is read behind its last part.
  else if(e.type===Happens.Landing&&taken>=0&&run.s[25]>=0){const c=run.course,after=c.g[e.index+1];if(c.g[e.index]?.k&&after?.num!==c.g[e.index].num)show(run,first(c,e.index))}
 },
 step(run){if(until&&run.s[0]>until)hide()},
 leave:hide
})
const first=(c:Course,i:number)=>c.g.findIndex(g=>g.num===c.g[i].num&&!g.alt)

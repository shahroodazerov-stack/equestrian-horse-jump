// Television after the round. The picture stays with the pair: they cross the
// line once more, slowly, and beside them stand the time, the faults and what
// both of them mean. In a class or a championship five lines of the standings
// follow, and your own slides into its place. One press at any moment goes on
// to the report. Every number is the one the report shows: the same rows, the
// same order.
import {order,placeOf} from '../competition'
import {ranked} from '../show'
import {coreOf} from '../riding-core'
import {Run} from '../run'
import {announce,ui} from '../ui'
import {page} from '../app/flow'
import {entrant,entryName,ordinal,teamFlag,time} from '../app/format'
import {career} from '../app/pages/career'
import {onScreen} from '../app/screens'
import {on} from '../app/actions'
import {app} from '../app/state'
import {covers,report} from './report'
import {tr} from '../../content/text'
import {boardOf,meaning,type Row,type Standing} from './finish-words'
import {rider,seconds,timeOf} from './names'
import {free} from './lens'
import './finish.css'

const beat={result:2900,board:5600}
let began=0,part:''|'result'|'board'='',board:Standing|undefined
export const finishing=()=>part!==''
// The standings of this ride, wherever it counts. The career hands out its own
// table, and what stands in it is read off it.
function standing():Standing|undefined{
 const out=app.outcome,q=app.round
 if(out){
  const last=(r:(typeof out.rows)[number])=>r.off??r,rows=ranked(out.rows)
  return {waiting:out.waiting,open:false,rows:rows.map((r,i):Row=>({place:r.out?0:i+1,team:r.team,name:r.name,horse:r.horse,faults:r.out||last(r).faults===99?undefined:last(r).faults,time:r.out||last(r).faults===99?undefined:last(r).time,off:!!r.off,you:r.you}))}
 }
 if(q){
  const all=order(q),name=entryName(app.course,app.horse)
  return {open:!q.ended,points:true,rows:all.map((r):Row=>({place:placeOf(q,all,r),team:r.team,name:r.name,horse:r.player?name:'',...(r.out?{}:{faults:+r.total.toFixed(2),time:r.results.at(-1)?.time}),you:r.player}))}
 }
 if(app.course.entry)return ownStanding(career.after())
}
// The table the career shows on its own page. Two columns count: the faults of
// the last round somebody rode with the time beside them, or the total. The
// page shows seven riders at most, so nobody says how many there were.
export function ownStanding(q:{body:string,actions:string}):Standing|undefined{
 const box=document.createElement('template');box.innerHTML=q.body+q.actions
 const heads=[...box.content.querySelectorAll('.leaders:not(.squads) th')].map(h=>(h.textContent??'').replace(/^>/,'')),lines=[...box.content.querySelector('.leaders:not(.squads) tbody')?.children??[]]
 const t=heads.lastIndexOf(tr`Time`),sum=heads.lastIndexOf(tr`Total`);if(sum<0&&t<4||lines.length<2)return
 const next=box.content.querySelector('[data-act="c-next"]'),rows=lines.map((l):Row=>{
  const c=[...l.children],text=(i:number)=>c[i]?.textContent?.trim()??'',img=c[1]?.querySelector('img,svg')
  let f=sum<0?text(t-1):text(sum);const clock=sum<0?text(t):'',at=/^(?:(\d+):)?(\d+[.,]\d+)$/.exec(clock),more=t>4&&sum<0
  // Not in the jump-off: the first round stands.
  if(sum<0&&!f&&!clock)for(let i=t-2;i>2&&!f;i--)f=/^\d/.test(text(i))?text(i):''
  return {place:+text(0)||0,flag:img?img.outerHTML:'',name:text(1),horse:text(2),...(/^\d/.test(f)?{faults:+f}:{}),clock:at?clock:'',...(at?{time:60*+(at[1]??0)+ +at[2].replace(',','.')}:{}),off:more&&!!at,you:l.classList.contains('me')}
 })
 return {open:!!next,waiting:next?.textContent===tr`To the jump-off`,points:sum>=0,cut:rows.length>6,rows}
}
const clock=(r:Row)=>r.clock??(r.time===undefined?'':time(r.time))
function line(r:Row,slot:number){
 return `<div class="tvrow${r.you?' me':''}" style="--slot:${slot}"><span class="flag">${r.flag??teamFlag(r.team??'')}</span><b>${rider(r.name)}</b><span class="tvhorse">${r.horse}</span><span class="n">${r.faults??tr`EL`}</span><span class="t">${clock(r)}</span></div>`
}
function result(){
 const r=app.lastResult.result,p=entrant(),said=meaning({score:r.score,time:r.time,limit:app.course.limit,standing:board})
 const place=board&&!board.waiting?board.rows.find(q=>q.you)?.place:0
 return {said,html:`<div class="tvresult"><div class="tvwho">${teamFlag(p.team)}<i>${p.team}</i><b>${rider(p.name)}</b><span>${entryName(app.course,app.horse)}</span></div>
 <div class="tvsum"><strong class="tvtime">${timeOf(app.course,r.time)}</strong><span class="tvfaults${r.score?' some':''}"><b>${+r.score.toFixed(2)}</b><small>${r.score===1?tr`fault`:tr`faults`}</small></span>${place?`<span class="tvplace"><b>${ordinal(place)}</b><small>${board!.open?tr`so far`:tr`place`}</small></span>`:''}</div>${said?`<p>${said}</p>`:''}</div>`}
}
// Called at the finish in place of the report. Whatever is no ordinary finish
// goes straight on: a lesson, a round that ended early, a test in the dressage.
export function finish(){
 page('results','verdict');began=performance.now();part='result';board=standing()
 const {said,html}=result()
 ui.innerHTML=`<div class="tele"><button class="tvnext" data-act="verdict" data-first aria-label="${tr`To the report`}"></button>${html}</div>`
 announce(tr`${time(app.lastResult.result.time)}. ${said}`)
 roll();requestAnimationFrame(turn)
}
// In a ring the horse canters on after the line, the stand claps and the voices
// speak. The same picture stands over it, and `away` says when the page comes.
export function verdict(){
 const host=document.getElementById('verdict');if(!host)return
 began=performance.now();part='result';board=standing()
 const {said,html}=result()
 host.className='tele';host.innerHTML=html
 announce(tr`${time(app.lastResult.result.time)}. ${said}`)
 requestAnimationFrame(turn)
}
// The part of the picture that the plates leave free. Measured once for each
// plate and each window: the pair stands there, web/interface/lens.ts.
let room=free({w:1,h:1}),measured=''
export function beside(){
 const all=[...document.querySelectorAll('.tvresult,.tvboard')].filter(e=>(e as HTMLElement).offsetWidth),is=innerWidth+'x'+innerHeight+all.map(e=>e.className).join()
 if(is!==measured){
  measured=is
  const at=all.map(e=>({r:(e as HTMLElement).offsetLeft+(e as HTMLElement).offsetWidth,t:(e as HTMLElement).offsetTop})),win={w:innerWidth,h:innerHeight}
  room=free(win,at.length?{r:Math.max(...at.map(q=>q.r))+.012*win.w,t:Math.min(...at.map(q=>q.t))}:undefined)
 }
 return room
}
export const televised=()=>app.lessonAt<0&&app.course.mode!==1&&app.lastResult.result.status===1&&app.lastResult.steps.length>0
// They cross the line once more, then the fence that decided, or the last one.
function roll(){
 const r=app.lastResult;if(app.view.software||app.cfg.reduced)return
 const lift=r.events.filter(e=>e.type===3),bad=r.events.find(e=>[6,7,8,14].includes(e.type)),chosen=bad?.tick??lift.at(-1)?.tick
 app.reel={run:new Run(coreOf(r.version),app.course,app.horse,r.help,r.fatigue,r.start,r),ticks:[Math.max(90,r.ticks-62),...(chosen?[chosen]:[]),...(lift[0]&&lift[0].tick!==chosen?[lift[0].tick]:[])],i:0,at:0}
 const q=app.reel;q.at=Math.max(1,q.ticks[0]-85);q.run.seek(q.at);app.view.reset();app.view.land.clear()
}
function turn(){
 if(!part||!['results','away'].includes(app.screen)||!document.querySelector('.tele')){part='';return}
 const age=performance.now()-began,here=app.screen==='away'
 if(!here){const q=beside();covers(2*q.x-1,1-2*q.y)}
 if(part==='result'&&age>beat.result){if(board&&board.rows.length>1){part='board';began=performance.now();list()}else if(!here){show();return}}
 else if(part==='board'){
  if(age>beat.board&&!here){show();return}
  if(age>420)document.querySelector('.tvboard')?.classList.add('placed')
 }
 requestAnimationFrame(turn)
}
// Five lines around you. The places stand still, the names move.
function list(){
 const {shown,mine}=boardOf(board!.rows),me=shown[mine],rest=shown.filter(r=>!r.you)
 const box=document.createElement('div');box.className='tvboard';box.style.setProperty('--rows',String(shown.length))
 const title=board!.waiting?tr`Through to the jump-off`:board!.open?tr`After this round`:tr`Standings`
 box.innerHTML=`<div class="tvhead"><span>${title}</span><span>${board!.points?tr`Total`:tr`Faults`}</span><span>${tr`Time`}</span></div><div class="tvrows">${shown.map((r,i)=>`<i class="tvno" style="--slot:${i}">${board!.waiting?'':r.place||''}</i>`).join('')}${rest.map((r,i)=>line(r,i).replace('style="',`data-to="${i<mine?i:i+1}" style="`)).join('')}${line(me,shown.length-1).replace('style="',`data-to="${mine}" style="`)}</div>`
 for(const e of box.querySelectorAll<HTMLElement>('[data-to]'))e.style.setProperty('--to',e.dataset.to!)
 // The line of the pair says what the large plate said, so that one goes.
 document.querySelector('.tvresult')?.replaceWith(box)
}
function show(){
 if(!part)return
 part='';app.backPage=app.course.entry?'career':'home';report()
 ui.querySelector('.report .sheet')?.classList.add('late')
}
window.addEventListener('keydown',e=>{
 if(!part||app.screen!=='results'||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
 if(['Shift','Control','Alt','Tab'].includes(e.key))return
 // Hands that still steer mean the horse and not the page.
 const reins=e.key.startsWith('Arrow')||/^Key[WASDQE]$/.test(e.code);if(reins&&performance.now()-began<1200&&part==='result'){e.preventDefault();e.stopImmediatePropagation();return}
 if(e.code==='KeyR'){part='';return}
 e.preventDefault();e.stopImmediatePropagation();app.byHand=true;show()
},true)
on('verdict',show)
onScreen('verdict',{open:show})

// The report, one step behind the page after a ride and on the same stage: the
// line that was ridden, large on the shade over the arena, and one fence at a
// time. Along the lower edge stand all fences with what each cost. A press on one
// shows how it was ridden. The standings, the sectors of a ride across country and
// the marks of a dressage test have the same place.
import {on} from '../app/actions'
import {prepareRide,quality} from '../app/apply'
import {page} from '../app/flow'
import {arrive} from '../app/pages/brief'
import {career} from '../app/pages/career'
import {standings} from '../app/pages/championships'
import {fieldReport,leaders,marks} from '../app/pages/results'
import {onRide} from '../app/ride/listen'
import {onScreen} from '../app/screens'
import {app} from '../app/state'
import {current,take} from '../focus'
import {loadCore} from '../riding-core'
import {announce,legend,ui} from '../ui'
import type {Ride} from '../vault'
import type {Account,Jump,Section} from './account'
import {after,behind,whereHtml,whereOf,wrong} from './after'
import {kindOf,sizeOf} from './ahead'
import {mayFence} from './fence-again-page'
import {standing} from './finish'
import {minutes} from './names'
import {measured,ridden} from './ridden'
import {sentence,sheetOf,table as lay,type Sheet} from './sheet'
import {splitsIn,splitsOf} from './splits'
import {posts} from '../show/both/lead'
import {cm,perMinute} from './trainer'
import {wildTable} from './wild-page'
import {instead,near,phrase,words as called} from './verdict'
import {counted,say,tr} from '../../content/text'
import './report.css'
let open=false,at=-1,view:'fences'|'board'|'marks'='fences',filed=false
// Whether it lies open. Whoever comes back from the replay finds it as it was.
export const reporting=()=>open
const plus=(n:number)=>Math.abs(n)<.005?'':(n<0?'−':'+')+Math.abs(n).toFixed(2)
const paceOf=(line:Parameters<typeof measured>[0],asked:number)=>{const q=measured(line,asked);return q.own?tr`Your pace ${perMinute(q.pace)} m/min`:tr`Asked ${perMinute(q.pace)} m/min`}
// Seconds from the fence before, against the one in front or the own best round.
type Leg={seconds:number,against?:number,from:string}
function legs(q:Sheet):Map<number,Leg>&{who?:string}{
 const out:Map<number,Leg>&{who?:string}=new Map(),rows=standing()?.rows,me=rows?.find(r=>r.you),lead=rows?.find(r=>r.place===1&&!r.you)??rows?.find(r=>!r.you&&r.place),mine=splitsIn(q.ride)
 const theirs=lead?.time!==undefined&&me&&!!me.off===!!lead.off?posts(q.ride.c,{name:lead.name,time:lead.time})??splitsOf(q.ride.c,{name:lead.name,time:lead.time}):undefined,best=q.account.sections
 mine.forEach((p,i)=>{
  if(p.num===Infinity)return
  const own=best.find((s:Section)=>s.to===String(p.num))?.best,other=theirs?.find(t=>t.num===p.num)?.section??own
  out.set(p.num,{seconds:p.section,from:i?String(mine[i-1].num):'',...(other===undefined?{}:{against:p.section-other})})
 })
 out.who=theirs?lead!.name:best.some(s=>s.best!==undefined)?tr`your best`:undefined
 return out
}
const distance=(j:Jump)=>j.off===undefined?'':Math.abs(j.off)<near?tr`Right`:j.off<0?tr`${cm(j.off)} too close`:tr`${cm(j.off)} too far off`
const spare=(v:number|undefined)=>v===undefined?'':v<0?tr`Touched`:cm(v)
// What one fence was, how it was met and what it cost.
function facts(a:Account,j:Jump,leg:Leg|undefined,who:string|undefined){
 const g=app.course.g[j.index],call=j.word==='right'||j.word==='deep'||j.word==='long'?'':say(called[j.word])
 const list:[string,string,string?][]=[
  [kindOf(g),sizeOf(g)],
  ...(distance(j)?[[tr`Distance`,distance(j)] as [string,string]]:[]),
  ...(j.pace===undefined?[]:[[tr`Pace`,tr`${perMinute(j.pace)} m/min`] as [string,string]]),
  ...(j.fore===undefined&&j.hind===undefined?[]:[[tr`To spare`,j.word==='rail'?tr`Rail down`:j.word==='log'?tr`Log gave way`:[spare(j.fore)&&tr`${spare(j.fore)} in front`,spare(j.hind)&&tr`${spare(j.hind)} behind`].filter(Boolean).join(', '),j.word==='rail'||j.word==='log'?'bad':''] as [string,string,string]]),
  ...(leg&&leg.from?[[tr`From ${leg.from}`,app.course.mode===2?minutes(leg.seconds):tr`${leg.seconds.toFixed(2)} s`+(leg.against===undefined||!plus(leg.against)?'':`<em class="${leg.against>.004?'behind':'ahead'}">${plus(leg.against)}</em>`)] as [string,string]]:[])]
 const why=j.why==='none'?'':[call,phrase(j.why),instead(j.why)].filter(Boolean).map(t=>t.replace(/\.$/,'')).join('. ')+'.'
 return `<h1 class="large">${tr`Fence ${j.fence}`}</h1><dl>${list.map(([k,v,c])=>`<div${c?` class="${c}"`:''}><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p class="why">${why||(j.faults?say(called[j.word])+'.':'')}</p>${who&&leg?.against!==undefined?`<p class="note">${tr`Times against ${who}`}</p>`:''}`
}
// All fences in one line: the number, and below it the faults or the seconds that
// went on the way there.
function strip(a:Account,times:ReturnType<typeof legs>){
 return `<ol class="fencerow${a.jumps.length>18?' many':''}" data-main>${a.jumps.map((j,i)=>{
  const g=app.course.g[j.index],leg=g.part<2?times.get(g.num):undefined,late=leg?.against,cost=j.faults?counted(+j.faults.toFixed(1),'fault'):wrong(j)?say(called[j.word]):late===undefined||app.course.mode===2?'':plus(late)
  return `<li><button class="fence${wrong(j)?' bad':''}${i===at?' at':''}" data-act="${wrong(j)?'inspect':'moment'}${Math.max(0,(j.lift?.tick??j.tick)-(wrong(j)?125:160))}" data-fence="${i}"${i===at?' data-first':''} aria-label="${tr`Fence ${j.fence}`}"><b>${j.fence}</b><span class="${j.faults||wrong(j)?'cost':late!==undefined&&late>.25?'behind':''}">${cost}</span></button></li>`}).join('')}</ol>`
}
// A table of the page before, without the plates that the old pages had.
function board(q:Sheet){
 const session=app.round,out=app.outcome,own=app.course.entry?career.after():undefined
 return [session?standings(session):out?leaders(out):own?.body??(q.filed?'':wildTable(q.ride)),app.course.mode===2?fieldReport(q.ride):''].filter(Boolean).join('')
}
export function report(){
 const ride=app.lastResult,q=lay(sheetOf(ride)),a=q.account,c=app.course;if(filed)q.filed=true
 open=true
 const hasFences=c.mode!==1&&a.jumps.length>0,hasMarks=ride.marks.length>0,table=board(q)
 if(view==='fences'&&!hasFences)view=hasMarks?'marks':'board'
 if(at<0||at>=a.jumps.length){const bad=a.jumps.findIndex(wrong),odd=a.jumps.findIndex(j=>!j.good);at=Math.max(0,bad>=0?bad:odd)}
 app.backPage=filed?'archive':'after'
 const start=ride.events.find(e=>e.type===2)?.tick??0,line=a.line.filter(p=>p.tick>=start),bad=new Set(a.jumps.filter(wrong).map(j=>j.index)),times=legs(q),j=a.jumps[at],more=mayFence(ride)
 const tab=(id:string,name:string,on:boolean)=>`<button class="secondary${on?' active':''}" data-act="${id}" aria-pressed="${on}">${name}</button>`
 const tabs=[hasFences&&(table||hasMarks)?tab('view0',tr`Fences`,view==='fences'):'',hasMarks&&table?tab('view2',tr`Marks`,view==='marks'):'',table&&(hasFences||hasMarks)?tab('view1',tr`Standings`,view==='board'):''].join('')
 const said=sentence(q,standing())?.text??''
 ui.innerHTML=`<div class="cover stage panel over after report by-${view}"><div class="body">${whereHtml(q)}${view==='fences'?`<div class="one">${facts(a,j,times.get(c.g[j.index].num),times.who)}</div>${line.length>2?`<figure class="line${c.mode===2?' wild':''}">${ridden(c,line,a.asked,bad,j.index)}<figcaption><i class="slower">${tr`Slow`}</i><i class="faster">${tr`Fast`}</i>${paceOf(line,a.asked)}</figcaption></figure>`:''}`:`<h1 class="large">${view==='marks'?tr`Marks`:tr`Standings`}</h1><div class="full">${view==='marks'?marks(ride):table}</div>`}</div>
 ${view==='fences'?strip(a,times):''}<footer class="bar"><div class="actions">${view==='fences'?`<button class="primary" data-act="watch">${tr`Watch fence ${j.fence}`}</button>${more?`<button class="secondary" data-act="fence${at}">${tr`Ride it again`}</button>`:''}`:''}${tabs}${ride.steps.length?`<button class="secondary" data-act="last">${tr`Whole replay`}</button>`:''}</div><div class="legend"><span>${legend.more}</span><button class="crumb" data-act="${filed?'back':'whole'}"><i>${legend.back}</i>${filed?tr`Replays`:tr`Result`}</button></div></footer></div>`
 announce([whereOf(q),said].filter(Boolean).join('. '))
 const row=ui.querySelector<HTMLElement>('.fencerow'),here=row?.querySelector<HTMLElement>('.at');if(row&&here)row.scrollLeft=here.offsetLeft-(row.clientWidth-here.offsetWidth)/2
 // The table opens at your own line.
 const leaf=ui.querySelector<HTMLElement>('.report .full'),mine=leaf?.querySelector<HTMLElement>('tr.me');if(leaf&&mine)leaf.scrollTop+=mine.getBoundingClientRect().top-leaf.getBoundingClientRect().top-leaf.clientHeight/2
 behind(q)
}
// The fence on which the cursor lies is the one that is told about.
function choose(i:number){
 if(i===at||app.screen!=='results'||view!=='fences')return
 const q=sheetOf(app.lastResult),a=q.account,j=a.jumps[i],root=ui.querySelector<HTMLElement>('.report');if(!j||!root)return
 at=i;const times=legs(q)
 root.querySelector('.one')!.innerHTML=facts(a,j,times.get(app.course.g[j.index].num),times.who)
 root.querySelectorAll('.gate.at,.fencerow .at').forEach(e=>e.classList.remove('at'))
 const gate=root.querySelector(`.gate[data-gate="${j.index}"]`);gate?.classList.add('at');gate?.parentElement?.append(gate)
 root.querySelector(`[data-fence="${i}"]`)?.classList.add('at')
 const w=root.querySelector('[data-act=watch]'),r=root.querySelector<HTMLElement>('.bar [data-act^=fence]')
 if(w)w.textContent=tr`Watch fence ${j.fence}`;if(r)r.dataset.act='fence'+i
}
ui.addEventListener('laid',e=>{const i=(e as CustomEvent<HTMLElement>).detail.dataset.fence;if(i!==undefined)choose(+i)})
ui.addEventListener('pointerover',e=>{
 const g=(e.target as Element).closest?.<SVGElement>('.report .gate')?.dataset.gate;if(g===undefined)return
 const i=sheetOf(app.lastResult).account.jumps.findIndex(j=>j.index===+g);if(i>=0)take(ui.querySelector<HTMLElement>(`[data-fence="${i}"]`),false)
})
ui.addEventListener('click',e=>{if((e.target as Element).closest('.report .gate'))ui.querySelector<HTMLElement>(`[data-fence="${at}"]`)?.click()})
const first=()=>take(ui.querySelector<HTMLElement>(open?'.report .fencerow .at':'.after [data-act=whole]')??ui.querySelector<HTMLElement>('.after .primary,.after .secondary'))
on('watch',()=>ui.querySelector<HTMLElement>(`[data-fence="${at}"]`)?.click())
on('whole',()=>{const was=!!current();open=!open;at=-1;view='fences';if(open)report();else{app.backPage=app.course.entry?'career':'home';after()}if(was)first()})
on('view*',n=>{view=(['fences','board','marks'] as const)[n];report();take(ui.querySelector<HTMLElement>(`[data-act=view${n}]`))})
// Esc on the report goes back to the page before it.
onScreen('after',{open(){open=false;page('results',app.course.entry?'career':'home');after()}})
// A new ride begins with its own page.
const fold=()=>{open=filed=false;at=-1;view='fences'}
onRide({begin:fold})
// A ride out of the archive. It brings its own course and horse, and stands
// outside every class.
export async function reportOf(ride:Ride){
 await loadCore(ride.version)
 arrive(ride.c,()=>{
  Object.assign(app,{lastResult:ride,course:ride.c,horse:ride.horse,outcome:undefined,round:undefined,lessonAt:-1,earned:[],grandPrix:undefined})
  quality();prepareRide(ride.c,ride.horse);app.view.reset()
  page('results','archive');fold();filed=true;lay({...sheetOf(ride),filed:true});report()
 })
}
on('report*',id=>{const r=app.disk.rides[id];if(r)void reportOf(r)})

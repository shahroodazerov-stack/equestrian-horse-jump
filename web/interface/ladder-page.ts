// The way from the helps to none, on the pages: the list in the training, one line before
// the ride with what is the rider's now, and what comes after it. The switch is turned for
// the ride at home and stays off when that went well. Otherwise it goes back.
import {schooling,type Course} from '../../content/courses'
import {coursesAt,stops,visit} from '../../content/circuit'
import {raised} from '../../content/classes'
import {tr} from '../../content/text'
import {on} from '../app/actions'
import {settings} from '../app/apply'
import {pick} from '../app/pages/brief'
import {onRide} from '../app/ride/listen'
import {app} from '../app/state'
import type {Settings} from '../controls'
import type {Ride} from '../vault'
import {aidLine} from './aids-page'
import {aidsOf,helpFor,setAids,type Aids} from './aids'
import {helped,nextStep,passes,settled,way,without,type Step} from './ladder'
import type {Line} from './leaf'
import type {Offer} from './offer'
let open:{q?:Step,was:Pick<Settings,'help'|'cues'|'aids'>,mine:Aids,keep:(c:Course)=>boolean}|undefined,done:{ride:Ride,q:Step}|undefined
const same=(a:Aids,b:Aids)=>(Object.keys(a) as (keyof Aids)[]).every(k=>a[k]===b[k])
const nameOf=(q:Step)=>q.k==='eye'&&q.to?tr`Eye, half`:aidLine(q.k).name
export const steps=():Line[]=>{const a=aidsOf(app.cfg),next=nextStep(a);return way.map((q,i)=>({act:'less'+i,name:nameOf(q),note:helped(a,q)?'':tr`Off`,first:q===next}))}
export const stepSays=(i:number)=>aidLine(way[i].k).yours
// Whoever leaves without having got home has the help again.
export function giveBack(){
 if(!open)return
 const {was,mine}=open;open=undefined
 if(same(aidsOf(app.cfg),mine)){Object.assign(app.cfg,was);settings()}
}
// Other helps for one ride and what belongs to it.
export function lend(mine:Aids,keep:(c:Course)=>boolean,q?:Step){
 giveBack();const {help,cues,aids}=app.cfg,was={help,cues,aids}
 setAids(app.cfg,mine);open={q,was,mine:aidsOf(app.cfg),keep}
}
function ride(q:Step|undefined){
 if(!q)return
 giveBack();lend(without(aidsOf(app.cfg),q),c=>c===schooling,q);pick(schooling,'train',true)
}
// The ride that comes is another one: what was lent for the last one goes back before it starts.
export const lentFor=(c:Course)=>{if(open&&!open.keep(c))giveBack();return !!open}
const here=()=>open?.q&&open.keep(app.course)?{...open,q:open.q}:undefined
// Before the ride: which help is off, and what the rider does in its place.
export const task=()=>{const o=here();if(!o)return '';const {keys,yours}=aidLine(o.q.k);return `<h4>${tr`${nameOf(o.q)}: off`}</h4><p>${o.q.k==='eye'&&o.q.to?tr`The horse makes up half a metre before a fence, no more.`:keys+' '+yours}</p>`}
onRide({
 begin(run,course){if(open&&(!open.keep(course)||run.from))giveBack()},
 end(rec){
  const o=here();done=undefined
  if(!o||!passes(rec.result)||!same(aidsOf(app.cfg),o.mine)||rec.help!==helpFor(app.cfg,rec.version)||!o.mine.line&&rec.follow)return
  done={ride:rec,q:o.q};open=undefined;settings()
 }
})
const small=()=>visit(raised(coursesAt(9)[2],100),9,0,stops[9].sand)
// After it: the help stays off, and the next one waits.
export const stays=(rec:Ride)=>done?.ride===rec?tr`${nameOf(done.q)}: off from now on.`:''
export function onward(rec:Ride):[Offer,...Offer[]]|undefined{
 if(done?.ride!==rec)return
 const q=nextStep(aidsOf(app.cfg)),show:Offer={act:'less-show',text:tr`London, 1.00 m`}
 return q?[{act:'less-next',text:tr`Next, ${nameOf(q)}`},show]:[show,{act:'start',text:tr`Ride again`}]
}
// After a clear round at a show with the same helps as another one before it.
export function lessHelp(rec:Ride,clear:boolean):Offer|undefined{
 const q=nextStep(aidsOf(app.cfg));if(!q||!clear||rec.version<26||app.course.entry)return
 return settled(app.disk.rides.filter(r=>r.version===rec.version),rec.help)?{act:'less-next',text:tr`Less help, ${nameOf(q)}`}:undefined
}
on('less*',i=>ride(way[i]))
on('less-next',()=>ride(nextStep(aidsOf(app.cfg))))
on('less-show',()=>pick(small(),'home'))

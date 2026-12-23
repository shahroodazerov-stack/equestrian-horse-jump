// A round, fence by fence, to be read as a rider would read it.
// npx tsx tools/riding/story.ts [player] [height] [course number] [seed] [horse]
import {pathToFileURL} from 'node:url'
import {horseNamed} from '../../content/horses'
import {named,title,walk} from './walk'
import {skills} from './players'
import {clear,entitled,round,rounds,topHorse,type Round} from './round'

const cm=(x?:number)=>x===undefined||!isFinite(x)?'  – ':(x*100).toFixed(0).padStart(4)
const pc=(x?:number)=>x===undefined?' –':(x*100).toFixed(0).padStart(3)
export const head='fence          m    from  pace fill bal  aim→miss  aid    fore hind up/s call  result'
export function story(r:Round){
 const w=walk(r.course),out=[head]
 for(const f of r.fences){
  const {g,jump:j}=f,q=w.stops[f.i],from=(q.bend<25?q.gap.toFixed(1):'turn').padStart(5)
  const what=(title(g)+' '+named(g)).padEnd(11)+(g.k===1?g.h.toFixed(2)+(g.l?'×'+g.l.toFixed(1):''):g.l.toFixed(1)).padEnd(9)
  const end=[f.rail?'RAIL':f.wet?'FOOT IN THE WATER':f.rub?'rub':'',f.stop?'STOP ('+f.stop+')':'',j&&j.cause!=='none'?j.cause:'',j?.saved?'saved by the horse':'',f.look>.25?'looked '+f.look.toFixed(1):'',f.more].filter(Boolean).join(', ')
  if(!j){if(f.stop)out.push(what+from+'  '.padEnd(48)+end);continue}
  out.push(what+from+j.forward.toFixed(1).padStart(6)+pc(j.impulsion)+' '+pc(j.balance)+'  '+cm(f.aim)+'→'+cm(j.off)+' '+(j.aid===null?'  own':(j.aid>=0?'+':'')+j.aid.toFixed(2)).padStart(6)+'  '+cm(j.fore)+' '+cm(j.hind)+' '+j.up.toFixed(2)+' '+j.call.padEnd(5)+' '+end)
 }
 const status=['still riding','home','eliminated','wrong fence','out of time','horse fell','','','rider fell'][r.status]??r.status
 out.push((clear(r)?'CLEAR':r.faults+' faults')+', '+status+', '+r.time.toFixed(1)+' s of '+r.limit+(r.clock?', '+r.clock+' for time':''))
 return out.join('\n')
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const [who='good',tall='140',n='0',seed='1',horse='']=process.argv.slice(2),entry=rounds(+tall)[+n]
 const traits=horse==='top'?topHorse:horse?horseNamed(horse)?.traits:entitled(+tall)
 const r=round(entry.course,skills[who as 'good'],{seed:+seed,traits})
 console.log(r.course.name+', '+(+tall/100).toFixed(2)+' m, '+skills[who as 'good'].name+(horse?' on '+horse:'')+'\n'+story(r))
}

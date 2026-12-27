// A player who sells a good horse at each new plan. The horses that were sold: who took them, how often one meets them again, and who was in front.
//   node_modules/.bin/tsx tools/career/again.ts [weak|fair|strong] [seeds 4] [seasons 4] [from 1]
import {olds} from '../../web/career/again/rules'
import {before} from '../../web/career/again/words'
import * as K from '../../web/career'
import {play,type Level} from './play'
const [level='fair',n='4',seasons='4',from='1']=process.argv.slice(2)
for(let seed=+from;seed<+from+ +n;seed++){
 let shows=0,seen=0,classes_=0;const lines:string[]=[]
 const {career}=play({seed,level:level as Level,seasons:+seasons,on:{plan(_,at){const y=at.career.state!,h=[...y.horses].filter(h=>!h.owner&&!h.call&&!h.lent).sort((a,b)=>K.valueOf(b)-K.valueOf(a))[at.career.season%2];if(h&&y.week>9&&!y.visit&&K.sell(at.career,h.id)){const g=y.gone.at(-1)!,q=y.world.riders.find(q=>q.id===g.away?.to);lines.push(`${at.career.season}/${y.week} sold ${h.name} ${h.grade}/${h.scope} to ${q?`${q.n} ${q.s}, now on ${q.h.map(h=>h[0]+' '+h[2]).join(', ')}`:'nobody'}`)}},arrive(at){shows++;if(at.career.state!.visit?.line.again)seen++},
  gate(at,t){const y=at.career.state!,l=y.visit!.live!;if(t.stage)return;const q=before(y,l.rows,t.show,at.career.season);if(q){classes_++;lines.push(`${at.career.season}/${y.week} ${q}`)}}}})
 const y=career.state!,sold=y.gone.filter(g=>g.why==='Sold')
 console.log(`seed ${seed}: ${sold.length} sold, ${sold.filter(g=>g.away).length} to a rider, ${olds(y).length} still ridden; at ${seen} of ${shows} shows, in ${classes_} classes`,sold.map(g=>g.away?`${g.name} ${g.away.lot.join(':')}`:g.name+' -').join(', '))
 for(const l of lines.slice(0,16))console.log('  '+l)
}

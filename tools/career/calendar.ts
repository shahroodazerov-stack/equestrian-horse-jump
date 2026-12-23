// The plan of a year in words, as the trainer would put it on the table.
//   npx tsx tools/career/calendar.ts [weak|fair|strong] [seed] [seasons ridden before] [de]
import {dates,levels,places,showOf} from '../../content/season-plan'
import {aimText,because,chapterAt,chapters,type Lang} from '../../content/season-shape'
import {outlook,propose,rests,type Plan} from '../../web/career/plan'
import type {Career} from '../../web/career'
import type {Memory} from '../../web/career/facts'
import {play,type Level} from './play'

export function planText(c:Career,m:Memory,p:Plan,l:Lang='en'):string{
 const names={horse:(id:number)=>c.state!.horses.find(h=>h.id===id)?.name??m.horses[id]?.name??'?',place:(id:string)=>places[id]?.city??id},look=outlook(c,p.stops),out:string[]=[]
 for(const ch of chapters){
  const aim=p.aims.find(a=>a.chapter===ch.id);if(!aim)continue
  out.push('',ch.name[l]+'. '+aimText(aim,names,l)+'.')
  for(const s of p.stops.filter(s=>chapterAt(s.week).id===ch.id)){
   const show=showOf(c.season,s.show)!,leg=look.legs.find(q=>q.show===s.show)!,rest=rests(p).find(r=>r.before===s.show)
   out.push(`  ${dates(s.week).padEnd(17)}${(places[show.place].city+' '+levels[show.level]+(s.or?' or '+places[showOf(c.season,s.or)!.place].city:'')).padEnd(34)}${Object.entries(leg.fresh).map(([h,f])=>names.horse(+h)+' '+f).join(', ').padEnd(16)} €${String(leg.cost).padEnd(6)} ${s.why.slice(0,2).map(w=>because(w,names,l)).join(' ')}${rest?` (${rest.to-rest.from+1} weeks at home before it)`:''}`)
  }
 }
 return out.join('\n')+`\n\n${p.stops.length} shows. Account at the end about €${look.cash} without better results than before, lowest €${look.least}.`
}
if(process.argv[1]?.endsWith('calendar.ts')){
 const [level='fair',seed='7',before='0',l='en']=process.argv.slice(2),{career,memory}=play({level:level as Level,seed:+seed,seasons:+before})
 const began=performance.now(),p=propose(career,memory);console.log(planText(career,memory,p,l as Lang)+` (${Math.round(performance.now()-began)} ms)`)
}

// Tomek's notebooks and the years of a rider, as they stand at the end of a
// career that a script has played.
//
//   npx tsx tools/career/book.ts [weak|fair|strong] [seed] [seasons] [en|de] [facts]
import {dateOf} from '../../content/season-plan'
import type {Lang} from '../../content/story/text'
import {seasonOf,weekOf} from '../../web/career/memory'
import {cover,pages,year} from '../../web/career/notebook'
import {telling} from './tell'
import {tell as factLine,type Level} from './play'

const [level='fair',seed='7',seasons='3',lang='en',facts]=process.argv.slice(2) as [Level,string,string,Lang,string?]
const run=telling({level,seed:+seed,seasons:+seasons}),m=run.memory
const day=(at:number)=>{const d=dateOf(weekOf(at),6);return `${d.day}.${d.month+1}.`.padStart(6)}
for(const h of Object.keys(m.horses).map(Number).filter(h=>h>0)){
 const c=cover(m,h,+seed,lang),list=pages(m,h,lang);console.log(`\n=== ${c.name}${c.means?' ('+c.means+')':''} · ${c.horse} · ${list.length}`)
 let y=0;for(const p of list){if(seasonOf(p.at)!==y)console.log(`--- ${y=seasonOf(p.at)}: ${list.filter(q=>seasonOf(q.at)===year).length}`);console.log(day(p.at)+'  '+(typeof p.line==='string'?p.line:'['+p.line.see+']')+(facts?`   · ${p.key}#${p.take} · ${p.facts.map(f=>factLine(f,m)).join(' | ')}`:''))}
}
for(let s=1;s<=+seasons;s++){const p=year(m,s,lang);if(!p)continue;console.log(`\n=== ${s} · ${p.head} · ${p.thread}`);for(const l of p.lines)console.log('  '+l.line+(facts?`   · ${l.key}#${l.take}`:''))}

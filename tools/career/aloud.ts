// Read a stretch of a career aloud as it stands on the pages: the scenes, the
// sentence at the rail after every round, and the page of the first three, in
// the order in which they come.
//
//   npx tsx tools/career/aloud.ts [weak|fair|strong] [seed] [season] [from week] [to week] [en|de]
import {pathToFileURL} from 'node:url'
import {shortcut} from '../../content/jumpoff'
import {places} from '../../content/season-plan'
import type {Lang,Line} from '../../content/story/text'
import {courseOf} from '../../web/contest'
import type {Fact,Memory} from '../../web/career/facts'
import {classOf,resultOf,seasonOf,showOf,weekOf} from '../../web/career/memory'
import {podium} from '../../web/career/podium'
import {said,words,type Heard} from '../../web/career/rail'
import type {Moment} from '../../web/career/story'
import * as K from '../../web/career'
import {read} from '../../web/career/story'
import {names,telling} from './tell'
import {tell as factLine,type Level} from './play'

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [level='fair',seed='7',season='1',from='1',to='52',lang='en']=process.argv.slice(2) as [Level,string,string,string,string,Lang]
 const run=telling({level,seed:+seed,seasons:+season}),facts=run.memory.facts,heard:string[]=[],y=run.career.state!,say=(who:string|undefined,l:Line)=>console.log(typeof l==='string'?`   ${who}: ${l}`:`   ~ ${l.see}`)
 facts.forEach((f:Fact,i)=>{
  const m:Memory={...run.memory,facts:facts.slice(0,i+1)},loud=seasonOf(f.at)===+season&&weekOf(f.at)>=+from&&weekOf(f.at)<=+to
  const head=(s:string)=>loud&&console.log(`\n[${weekOf(f.at)}${'place' in f&&f.place?' '+places[f.place].city:''}] ${s}`)
  if(f.k==='said'){
   const s=run.said.find(s=>s.at===f.at&&s.told.scene===f.scene);if(!s||!loud)return
   const r=read(s.memory,s.told,lang);head(`${names[f.who]}, ${s.where} (${f.scene}/${f.take})`);r.lines.forEach(l=>say(names[f.who],l));const a=s.answer===undefined?undefined:r.answers[s.answer];if(a){console.log('   > '+a.say);a.reply.forEach(l=>say(names[f.who],l))}
  }
  if(f.k==='round'){
   const next=facts.slice(i+1,i+4).find(q=>q.k==='round'&&q.at===f.at&&q.h===f.h&&q.cls===f.cls&&q.tall===f.tall&&q.stage===f.stage+1),result=next?undefined:resultOf({...m,facts:facts.slice(0,i+4)},f),s=showOf(f),c=s&&classOf(s,f.cls,f.tall)
   const turn=next&&s&&c&&['grandprix','jumpoff'].includes(f.cls)?(()=>{const a=courseOf(s,seasonOf(f.at),c,f.stage),b=courseOf(s,seasonOf(f.at),c,f.stage+1),t=shortcut(a,b);return t&&{...t,nums:[...new Set(b.g.filter(g=>g.k).map(g=>g.num))]}})():undefined
   const q:Heard={round:f,again:!!next,land:!!places[f.place].land,...(result?{result}:{}),...(turn?{off:turn}:{}),...(result?.with?{who:K.nameOf(y,result.with.id)}:{})},o={where:'after',at:f.at,day:f.day,seed:+seed,h:f.h,horses:[]} as unknown as Moment,t=said(m,q,o,heard)
   head(factLine(f,m));if(t&&loud)words(m,q,o,t,lang).forEach(l=>say(names[t.who],l))
  }
  if(f.k==='result'){const p=podium(m,f,{at:f.at,seed:+seed,names:id=>K.nameOf(y,id)},heard,lang);if(p&&loud){head(`THE FIRST THREE (${p.key})`);console.log('   “'+p.call+'”');say(undefined,{see:p.see});if(p.line&&p.who)say(names[p.who],p.line);if(p.late)say(undefined,{see:p.late})}}
 })
}

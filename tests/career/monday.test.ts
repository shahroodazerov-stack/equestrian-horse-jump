// The first page at home after a show: who has read the results, whether it is true, and
// what stands beside each horse. Run: npx tsx tests/career/monday.test.ts -v
import {strict as ok} from 'node:assert'
import {places} from '../../content/season-plan'
import {monday,sunday,weekend} from '../../web/career/monday'
import {results,rounds} from '../../web/career/memory'
import {trim} from '../../web/career/meet'
import {stamp} from '../../web/rivals'
import {play,type At} from '../../tools/career/play'

const show=process.argv.includes('-v'),count={mondays:0,loud:0,said:0,wins:0,falls:0,philippa:0,other:0,home:0,beside:0},told:string[]=[]
for(const [seed,level,hers] of [[3,'fair',false],[6,'strong',true],[8,'weak',false]] as const){
 let last=''
 play({seed,level,seasons:3,on:{...(hers?{theirs:()=>true}:{}),week(_,at:At){
  const c=at.career,m=at.memory,y=c.state!;y.heard??=[];for(const w of ['halvard','luana','valentin'])if(!y.heard.includes('met.'+w))y.heard.push('met.'+w)
  const when=weekend(c);if(when===undefined){ok.equal(monday(c,m),undefined,'Only after a show');ok.equal(sunday(c,m).size,0);return}
  ok.equal(when,stamp(c.season,y.week-1));count.mondays++
  const own=rounds(m,{from:when,to:when}),res=results(m,{from:when,to:when}),won=res.some(q=>q.pos===1&&q.tall===Math.max(...own.map(r=>r.tall))),any=res.some(q=>q.pos===1),fell=own.some(r=>r.fell||r.end===8)
  // Beside the horse stands the best place it had, and only of a horse that was there.
  for(const [h,s] of sunday(c,m)){const mine=res.filter(q=>q.h===h&&q.pos);if(s.pos)ok.equal(s.pos,Math.min(...mine.map(q=>q.pos)));else ok.ok(!mine.length&&s.how);ok.ok(y.past!.horses.includes(h))}
  const used=y.heard!.filter(k=>k.startsWith('mon/')).length,t=monday(c,m),again=monday(c,m);ok.deepEqual(again,t,'The page is drawn again, or the game opened again, and says the same')
  if(!t){ok.ok(!own.length||!(won||fell)||used>4||!hers&&![0,1,2].some(i=>!y.past!.line.riders.includes(m.ids[(['halvard','luana','valentin'] as const)[i]]!)),'A win or a fall is not passed over');return}
  count.said++;if(won||fell)count.loud++;if(won)count.wins++;if(fell)count.falls++;if(t.who==='philippa')count.philippa++;else count.other++
  ok.ok(!/[{}]|undefined|NaN|\bno faults/.test(t.text),t.text);ok.notEqual(t.text,last,'Never the same words twice running');last=t.text;told.push(`${c.season}/${y.week} ${t.who}: ${t.text}`)
  if(t.who==='halvard'||t.who==='luana'||t.who==='valentin'){
   // Who was there has not read it in a list. They speak of the class you both rode.
   if(y.past!.line.riders.includes(m.ids[t.who]!)){ok.ok(res.some(q=>q.cast?.some(c=>c.who===t.who&&c.pos)),t.text);ok.ok(!/\b(list|read|phone)\b/.test(t.text),t.text);count.beside++}}
  if(t.who==='hanneke'||t.who==='tomek')count.home++
  if(/\bwon\b/.test(t.text)&&!/week off/.test(t.text))ok.ok(any,t.text)
  if(/your fall|you fell|came off/.test(t.text))ok.ok(fell,t.text)
  const city=/(?:in|from|after|to) ([A-Z][^.,!?]*?)(?: |,|\.|!|\?|$)/.exec(t.text)?.[1];if(city&&own.length)ok.ok(places[own[0].place].city.startsWith(city)||t.text.includes(places[own[0].place].city),t.text+' / '+own[0].place)
 }}})
}
if(show)console.log(told.join('\n'))
ok.ok(count.mondays>60,JSON.stringify(count));ok.ok(count.said>count.mondays*.3&&count.said<count.mondays*.85,'Somebody speaks on some Mondays and not on all: '+JSON.stringify(count))
ok.ok(count.wins>3&&count.falls>0&&count.philippa>5&&count.other>10,JSON.stringify(count));ok.ok(new Set(told.map(t=>t.replace(/^\S+ /,''))).size>told.length*.8,'Hardly a sentence comes back')
// What was said is kept in a list that does not grow.
{const heard=Array.from({length:400},(_,i)=>'mon/x/'+i);trim(heard);ok.ok(heard.length<=160)}
console.log('Monday:',JSON.stringify(count))

// Against the clock: at every fence where the display shows the gap to the leader the caller says
// the same number, on the right side of him, and only while the round is clear.
import {strict as assert} from 'node:assert'
import {empty} from '../../web/sim'
import {points} from '../../web/interface/splits'
import {field} from '../../web/show'
import {family} from '../../web/show/facts'
import {comment,fresh} from '../../web/show/commentary'
import {fromSingle} from '../../web/show/from-single'
import {en} from '../../web/show/lines/en'
import {say} from '../../web/show/lines/en/words'
import {read} from '../../web/show/moments'
import {dice} from '../../content/people'
import {again,klass} from './rides'

const wrong:string[]=[],ok=(good:boolean,what:string)=>{if(!good)wrong.push(what)},used=new Set<string>()
let shown=0,told=0,said=0,foes=0
for(const site of [0,4,6,8,10,12,14,16,20])for(const [i,r] of klass(site,site%2+1,3,site+5).entries()){
 const stage=(['first','only','jumpoff'] as const)[i%3],at=points(r.c),x=dice('split',site,i),reader=read(again(r),empty);let by=(x()-.5)*1.6
 const went=reader.moments.filter(m=>(m.kind==='clear'||m.kind==='land')&&at.includes(m.gate)); const you={name:'Shahrad Test',team:'CAN',horse:'Thalia'},rows=field(r.c,0,1),one=fromSingle(r.c,0,you,rows,stage)!,sit=stage==='jumpoff'?{...one,went:fromSingle(r.c,0,you,rows,'only')!.went}:one,order=sit.went.filter(q=>!q.out).sort((a,b)=>a.faults-b.faults||a.time-b.time)
 // As web/interface/gap.ts tells it: the leader while it is clear, and after a pole somebody new.
 let had=0,now=order.find(q=>!q.faults)
 for(const m of reader.moments)if((m.kind==='clear'||m.kind==='land')){
  if(m.faults!==had){had=m.faults;now=order.find(q=>q.faults===had);const who=now??order.find(q=>q.faults>had);if(who)m.against={name:who.name,faults:who.faults,level:!!now,turned:true}}
  else if(now&&went.includes(m)){by+=(x()-.5)*.9;m.against={name:now.name,faults:now.faults,level:true,by:Math.round(by*100)/100}}
 }
 const talk=comment(en,r.c,sit,site+i,reader.moments,fresh(),9,8).said,list=talk.filter(s=>s.group==='split'),where=`${r.c.name} ${stage}`
 if(process.env.SAY){console.log('\n== '+where);for(const s of talk)console.log((s.at/120).toFixed(1).padStart(7),s.group==='split'?'*':' ',s.voice==='caller'?'F':'  I',s.text+(s.cut?' ...':''),`[${s.id}]`)}
 if(stage==='first'){ok(!list.some(s=>!went.filter(m=>m.tick<=s.at).at(-1)!.faults),`${where}: a gap where the time decides nothing`)}
 // With a fence in the next three seconds there is no time for it, and a pole that rattled comes first.
 if(stage!=='first')for(const m of went)if(m.against?.by!==undefined&&!m.jump?.touched&&(reader.moments.find(q=>q.kind==='takeoff'&&q.tick>m.tick)?.tick??Infinity)-m.tick>360){
  shown++;if(list.some(s=>s.at>=m.tick&&s.at-m.tick<240))told++
 }
 for(const s of talk.filter(s=>s.group==='foe')){
  foes++;const m=reader.moments.filter(m=>m.against?.turned&&m.tick<=s.at).at(-1),to=m?.against
  ok(!!to&&s.text.includes(family(to.name))&&(/Same|beat now|From here/.test(s.text)?to.level:!to.level)&&s.at-m!.tick<14*120,`${where}: ${s.text} for ${to?.name} ${to?.faults}`)
 }
 for(const s of list){
  said++;used.add(s.id.slice(7));const m=went.filter(m=>m.tick<=s.at).at(-1)!,v=Math.round(m.against!.by!*10)/10,line=`${where}: ${s.text} for ${m.against!.by}`
  ok(s.at-m.tick<240,line+' too late')
  if(!v)ok(/level|Not a tenth/.test(s.text),line)
  else{
   ok(s.text.toLowerCase().includes(say(v<0?'up':'down',Math.abs(v),'gap',false,{}).toLowerCase().replace('one seconds','one second')),line)
   ok(v<0?!/down on|behind|quicker to here|Closing|slipping/i.test(s.text):!/\bup\b|ahead|Quicker than|in front|More again|left\./i.test(s.text),line)
  }
 }
}
// Against the clock: who of the two was first over the line, a rail counted as four seconds.
const ends=new Set<string>()
for(const site of [3,4,5,8,1,21])for(const [i,r] of klass(site,site%2+1,3,site+9).entries())for(const d of [-3.1,-.2,0,.3,2.2]){
 const reader=read(again(r),empty),m=reader.moments.at(-1)!,one=fromSingle(r.c,0,{name:'Shahrad Test',team:'CAN',horse:'Thalia'},field(r.c,0,1),'only')!
 if(m.kind!=='finish'||m.stops)continue
 const time=Math.round((Math.round(m.clock*100)/100+m.faults!-d)*100)/100,said=comment(en,r.c,{...one,timed:true,beside:{name:'Ana Lane',time}},site+i,reader.moments,fresh(),9,8).said.filter(q=>q.group==='end'||q.group==='sum')
 for(const s of said)if(/m\d+$/.test(s.id)){
  ends.add(s.id);const line=`${s.text} [${s.id}] with ${d} and ${m.faults}`
  if(/Home ahead|beats Lane|is beaten|Test gets|still ahead|just went|win those|nobody gives up|ride against|look across/.test(s.text))ok(d<0,line)
  if(/had it|Lane gets|Lane was quicker|other way round|once more|never waits|hurts|straight back|other one turns|time to find/.test(s.text))ok(d>0,line)
  if(/rail|One down|one pole/.test(s.text))ok(m.faults===4,line)
  if(/Clear|beats/.test(s.text))ok(!m.faults,line)
  ok(!/Nothing between/.test(s.text)||!d,line)
 }
}
assert.ok(ends.size>=10,`${ends.size} words about the one beside him: ${[...ends].join(' ')}`)
assert.ok(foes>=3,`${foes} times somebody to beat after a pole`)
console.log([...used].sort().join(' '));assert.deepEqual(wrong,[]);assert.ok(shown>=8&&told>=shown*.9&&said>=12&&used.size>=8,`${told} of ${shown} with time for it, ${said} in all, ${used.size} different`)
console.log(`split ok, ${told} of ${shown} gaps with time for it were said, ${said} in all`)

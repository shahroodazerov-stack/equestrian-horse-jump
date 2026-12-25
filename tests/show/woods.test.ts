// The commentary across the country, checked against the rides and not against the
// conditions of the lines: fences by their names, the clock, what is behind and what is
// left, and nobody talks in the air.
import {strict as assert} from 'node:assert'
import {trails,jumpName,narrow} from '../../content/country'
import {label} from '../../content/courses'
import {field} from '../../web/show'
import {Commentary,comment} from '../../web/show/commentary'
import {fromTrail} from '../../web/show/from-trail'
import {en} from '../../web/show/lines/en'
import {number} from '../../web/show/lines/en/words'
import {trail} from './trails'

// The horns for a winner begin with this word of the caller, see home() in web/show/feature.ts.
assert.ok(en.woods!.some(l=>l.group==='board'&&l.when.leads===true&&/ wins it/.test(l.text)))
const wrong:string[]=[],ok=(good:boolean,what:string)=>{if(!good)wrong.push(what)}
const num=(w:string)=>+(number(w)??w),W="([A-Z][a-z-]+|\\d+)",used=new Set<string>(),shares:number[]=[]
let rounds=0,lines=0,home=0
// When the loudspeakers have named him, the first word is another one. It still knows that he has not ridden.
for(const c of trails)for(let q=0;q<60;q++){
 const t=new Commentary(en,c,fromTrail(c,0,{name:'Elena Vardis',team:'ITA',horse:'Thalia'},field(c,0,1))!,q);t.enter(4.4,0,true)
 for(const s of t.said)assert.ok(!/everybody home|wins it|the winner is/.test(s.text),s.text)
}
for(const [k,course] of trails.entries())for(const [who,wide,horse] of [['good',false,'bold'],['good',true,'bold'],['good',true,'plain'],['beginner',false,'plain'],['beginner',true,'bold']] as const)for(const seed of [1,2]){
 const {c,reader}=trail(course.land!,who,wide,seed+k*10,horse),sit=fromTrail(c,k%3,{name:'Elena Vardis',team:'ITA',horse:k%2?'Thalia':'Orion'},field(c,k%3,1))!
 const said=comment(en,c,sit,seed*977+k,reader.moments,undefined,5,10).said,end=reader.moments.at(-1)!,first=reader.moments[0].tick,where=`${c.land} ${who} ${horse}${wide?' wide':''} ${seed}`,efforts=c.g.filter(g=>g.k&&!g.alt).length
 const name=(i:number)=>'the '+jumpName(c,c.g[i]).replace(/^The /,''),names=[...new Set(c.g.flatMap((g,i)=>g.k?[name(i)]:[]))].sort((a,b)=>b.length-a.length)
 rounds++;lines+=said.length;let before=-Infinity,talk=0
 ok(said[0]?.group==='who',`${where}: nobody is introduced`)
 ok(end.kind!=='finish'&&end.kind!=='out'||said.some(s=>s.group==='end'||s.group==='out'),`${where}: ends in silence`)
 if(end.kind==='finish')home++
 for(const s of said){
  used.add(s.id.split('/')[0]);const t=s.text,at=`${where}, ${(s.at/120).toFixed(1)} s: ${t} [${s.id}]`
  ok(!/[{}]|undefined|NaN|wide\*|•/.test(t),at);ok(s.at>=before,'two at once, '+at);before=s.until;if(s.at>=first&&s.at<end.tick)talk+=s.until-s.at
  const done=reader.jumps.filter(j=>j.land&&j.land<=s.at),last=done.at(-1),jumps=[...new Set(done.map(j=>c.g[j.gate].alt?j.gate-1:j.gate))],over=s.at>=end.tick
  if(s.at>=first&&!over)for(const j of reader.jumps)ok(s.until<=j.lift-24||s.at>=(j.land||j.lift+90),'over a fence, '+at)
  // A name is the fence just jumped, or the one in front of him.
  // Whoever stops inside a combination begins it again, so its first part comes next.
  const halt=[...reader.moments].reverse().find(q=>q.kind==='stop'&&q.tick<=s.at&&q.tick>(last?.land??0)),next=halt?c.g.findIndex(g=>g.num===c.g[halt.gate!].num):c.g.findIndex((g,i)=>!!g.k&&!g.alt&&i>(last?.gate??0)),low=t[0].toLowerCase()+t.slice(1),named=names.filter(n=>low.includes(n)),coming=/^(turn|next|stop|back)$/.test(s.group)
  // After a stop at the third part he takes the first one again, and may stop there.
  const refused=s.group==='stop'?[...reader.moments].reverse().find(q=>q.kind==='stop'&&q.tick<=s.at)?.gate:undefined
  if(named.length&&s.group!=='course'){const g=refused??(/^Then comes/.test(t)?c.g.findIndex((q,i)=>i>next&&!q.alt):coming?next:last?.gate??-1);ok(g>0&&low.includes(name(g)),`another fence, ${g>0?name(g):'none'}: `+at)}
  if(/everybody home|wins it|the winner is/.test(t))ok(over,'he has not ridden yet, '+at)
  const label_=last&&label({...c.g[last.gate],alt:0}),x=(r:RegExp)=>r.exec(t)
  if(/^\d+[A-C]?, done/.test(t))ok(t.startsWith(label_+','),at)
  let m=x(/^Number (\d+),/);if(m)ok(+m[1]===c.g[next].num,at)
  m=x(/that’s number (\d+)/);if(m)ok(+m[1]===c.g[last!.gate].num,at)
  m=x(new RegExp(`^${W} jumped, ${W.replace('A-Z','a-z')} to go`));if(m)ok(num(m[1])===jumps.length&&num(m[2])===efforts-jumps.length,at)
  m=x(new RegExp(`^Jumps so far, ${W.replace('A-Z','a-z')}\\.`));if(m)ok(num(m[1])===jumps.length,at)
  m=x(new RegExp(`^${W} fences to go\\.`));if(m)ok(num(m[1])===efforts-jumps.length,at)
  if(/^(Two|One) left\./.test(t))ok(efforts-jumps.length===(t[0]==='T'?2:1),at)
  const near=[...reader.moments].reverse().find(q=>q.tick<=s.at)??reader.moments[0],clock=near.clock+(near.kind==='finish'?0:(s.at-near.tick)/120)
  m=x(new RegExp(`^${W} minutes? gone`));if(m)ok(Math.floor(clock/60)===num(m[1])&&clock%60<8,`${clock}: `+at)
  m=x(new RegExp(`^${W} seconds up on the clock`));if(m)ok(Math.round(-near.pace)===num(m[1]),at)
  m=x(new RegExp(`^${W} seconds behind the time`));if(m)ok(Math.ceil(near.pace)===num(m[1]),at)
  if(/[Hh]alfway/.test(t))ok(jumps.length/efforts>.44&&jumps.length/efforts<.58,at)
  // What there is to see.
  const g=last&&c.g[last.gate],n=c.g[next]
  if(s.group==='neat'||s.group==='jump'){
   if(/longer way|sensible way|Long way round|Round to the right/.test(t))ok(!!g!.alt,at)
   if(/Straight through\.|short way|straight on|Straight on/.test(t)&&!/straight over/.test(t))ok(!g!.alt&&!!c.g[last!.gate+1]?.alt,at)
   if(/ditch/i.test(t))ok(g!.k===6,at);if(/narrow|metres wide/.test(t))ok(narrow(g!),at);if(/tables/.test(t))ok(g!.k===4,at);if(/water|splash/i.test(t)&&!/The water/.test(t))ok(!!c.fords?.includes(g!.num),at)
   if(/both of them|out\.$/.test(t)&&/In,|both|three/.test(t))ok(!!g!.part&&!c.g.some((q,i)=>i>last!.gate&&q.num===g!.num&&!q.alt&&q.part>g!.part),at)
  }
  if(s.group==='next'){
   const second=c.g.findIndex((q,i)=>i>next&&!q.alt)
   if(/narrow/i.test(t)&&!/rail, a ditch/.test(t))ok(narrow(c.g[second]),at);if(/water/i.test(t))ok(!!c.fords?.includes(n.num),at);if(/choice|to the right|straight way/.test(t))ok(!!c.g[second+1]?.alt,at)
   if(/^Last|left to jump/.test(t))ok(jumps.length===efforts-1,at);if(/Two parts/.test(t))ok(c.g.filter(q=>q.num===n.num&&!q.alt).length===2,at);if(/Three parts|rail, a ditch/.test(t))ok(c.g.filter(q=>q.num===n.num&&!q.alt).length===3,at)
   if(/rail, a ditch/.test(t))ok(c.g.some(q=>q.num===n.num&&q.k===6),at)
  }
  // How it ended.
  if(s.group==='end'||s.group==='sum'){
   if(/[Cc]lear/.test(t)&&!/slow clear/.test(t))ok(!end.faults,at);if(/inside the time/.test(t))ok(end.clock<c.limit+.01,at)
   m=x(new RegExp(`and ${W.replace('A-Z','a-z')} seconds over`));if(m)ok(num(m[1])===Math.ceil(end.clock-c.limit)&&!end.stops,at)
   m=x(new RegExp(`^${W} minutes, ${W.replace('A-Z','a-z')},`));if(m)ok(num(m[1])*60+num(m[2])===Math.floor(end.clock),`${end.clock}: `+at)
   if(/one stop|one stop,/.test(t))ok(end.stops===1,at);if(/two stops/i.test(t))ok(end.stops===2,at)
   const place=1+sit.went.filter(q=>!q.out&&(q.faults<end.faults||q.faults===end.faults&&q.time<end.clock)).length
   if(/into the lead/.test(t))ok(place===1,at)
  }
 }
 ok(new Set(said.map(s=>s.id)).size===said.length,`${where}: a line twice`);if(end.kind==='finish')shares.push(talk/(end.tick-first))
}
for(const w of wrong.slice(0,40))console.log('wrong:',w)
const own=en.woods!.filter(l=>/\.[ce]w/.test(l.id)),mean=shares.reduce((a,b)=>a+b,0)/shares.length
console.log(`woods: ${rounds} rounds, ${home} home, ${lines} lines, speech ${Math.round(mean*100)}% (${Math.round(100*Math.min(...shares))} to ${Math.round(100*Math.max(...shares))}), ${own.filter(l=>used.has(l.id)).length} of ${own.length} lines came up`)
if(process.env.SAY)console.log('never:',own.filter(l=>!used.has(l.id)).map(l=>l.id).join(' '))
assert.equal(wrong.length,0,wrong.length+' lines do not hold');assert.ok(mean>.18&&mean<.4&&Math.min(...shares)>.1,'share of speech')

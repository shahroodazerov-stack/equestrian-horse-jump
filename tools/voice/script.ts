// The script for the studio: everything that has to be recorded, with the name of
// its file, when it comes, how it is said and how often it is needed.
//   npx --no-install tsx tools/voice/script.ts OUT.json [classes for each venue] [BEFORE.json]
// It lets the two talk through many classes in which the player rides, and writes
// down of what each sentence was made. tools/voice/script.py makes the workbook.
import {readFileSync,writeFileSync} from 'node:fs'
import {comment,fill,nextClass,seconds,type Line,type Memory,type Tongue} from '../../web/show/commentary'
import {en} from '../../web/show/lines/en'
import {bare,crumbs,from,isValue,pieces,to} from '../../web/show/voice/pieces'
import {nth,number} from '../../web/show/lines/en/words'
import {nations,horseNames} from '../../content/people'
import {coursesAt,stops} from '../../content/circuit'
import {jumpName,lands,trails} from '../../content/country'
import {grandPrix,rest} from '../../tests/show/gp'
import {trail} from '../../tests/show/trails'
import {upset} from '../../tests/show/upset'
import {fromTrail} from '../../web/show/from-trail'
import type {Situation} from '../../web/show/situation'
import {inWeek} from '../../content/season-plan'
import {create,pairs} from '../../web/competition'
import {evening} from '../show/program'
import {xc} from '../../content/courses'
import {classes} from '../../web/contest'
import {field,roster} from '../../web/show'
import {nattergal} from '../../web/rivals'
import {people as story} from '../../content/story/people'
import {horses} from '../../content/horses'
import {classOf} from '../../web/show/ring/classes'
import {lines as ring,type Call} from '../../web/show/ring/lines'
import type {Voice} from '../../web/show/voice/shelf'
import {script as trainer} from '../../web/show/trainer/words'
import {script as court,textOf,voiceOf} from '../../web/show/court/words'
import {calls,fileOf,moments,people,plain,rail} from './studio'

export type Row={file:string,voice:Voice,kind:'line'|'phrase'|'number'|'name',group:string,text:string,read:string,when:string,how:string,energy:number,room:number,n:number,after?:string,
 // A piece of a sentence: what is spoken before it, the piece, and what follows.
 say?:[before:string,piece:string,after:string]}
const [out,times='2',before]=process.argv.slice(2),turn=(l:Line,i:number):Voice=>i%2?l.voice==='caller'?'expert':'caller':l.voice
const heard:Record<Voice,Map<string,number>>={caller:new Map(),expert:new Map(),ring:new Map(),trainer:new Map()}
const tongue:Tongue={...en,spoken:(_,p)=>seconds(p.join(' '),en.pace)}
let sentences=0,rides=0
const count=(said:readonly {voice:'caller'|'expert',text:string,pieces?:readonly string[]}[])=>{rides++;for(const s of said){sentences++;for(const p of s.pieces??[s.text])heard[s.voice].set(p,(heard[s.voice].get(p)??0)+1)}}
// Now and then a round that is placed later: a team, a final, one phase after the other.
const later=[['nations',1],['phases',1],['final',2],['championship',1],['championship',2],['bars',2],['nations',2],['final',1],['championship',3]] as const
// Counting takes a quarter of an hour. An earlier script can lend its numbers.
if(before){const b=JSON.parse(readFileSync(before,'utf8')) as {rides:number,sentences:number,rows:Row[]};rides=b.rides;sentences=b.sentences;for(const r of b.rows)if(r.n)heard[r.voice].set(r.text,r.n)}
for(const [k,site] of [...stops.keys()].entries())for(let q=0;q<+times;q++){
 const c=grandPrix(en,{site,seed:300+k+100*q,tall:[120,140,160][(k+q)%3],count:12,light:(['day','evening','night'] as const)[k%3]});let memory:Memory|undefined
 for(const cls of [c,upset(en,c,site+q,.3)]){
  memory=nextClass(memory)
  for(const [i,r] of cls.rounds.entries()){
   if(i%3===0)memory=nextClass(memory)
   const [kind,part]=later[(i+k)%later.length],stage=r.sit.class.stage==='jumpoff'?'jumpoff':i%6===4?'second':i%2?'only':'first',sit:Situation={...r.sit,class:{...r.sit.class,stage,...(stage==='second'?{kind,part,placed:false as const}:{})},rider:{...r.sit.rider,name:pairs[i%3].name,you:true,pronoun:'they'},horse:{...r.sit.horse,name:pairs[i%3].horse,sex:i%2?'mare':'gelding'}}
   count(comment(tongue,r.course,sit,i*1000+r.seed,r.reader.moments,memory,9,rest(sit)).said)
  }
 }
}
// Across the country everybody rides alone, now the short way and now the long one.
for(let q=0;q<+times*3;q++){let memory:Memory|undefined;for(const [k,c] of trails.entries()){
 const {reader}=trail(c.land!,(q+k)%4?'good':'beginner',!!(q%2),q*31+k,(q+k)%3?'bold':'plain'),you=pairs[(q+k)%3];memory=nextClass(memory)
 count(comment(tongue,c,fromTrail(c,k%3,{name:you.name,team:you.team,horse:you.horse},field(c,k%3,1))!,q*977+k,reader.moments,memory,5,10).said)
}}
// And the championships of the main menu.
if(!before)for(const id of ['jump','team','short','event'])for(let q=0;q<2;q++)for(const t of evening(id,q%2?'near':'keyboard',q))count(t.said)
const rows:Row[]=[],told=new Set<string>(),names=new Set<string>()
const add=(voice:Voice,kind:Row['kind'],group:string,file:string,text:string,read=text,after?:string,say?:Row['say'],[when,how,energy]=moments[group]??['','',2])=>{
 if(told.has(voice+text))return
 let name=file,n=2;while(names.has(name))name=file+'_'+n++
 told.add(voice+text);names.add(name)
 rows.push({file:name,voice,kind,group,text,read,when,how,energy,room:Math.round(seconds(text.replace(/…/g,''),en.pace)*10)/10,n:heard[voice].get(text)??0,...(after?{after}:{}),...(say?{say}:{})})
}
// How a phrase is read: with a name or a number in its place, which is cut off
// again.
const like:Record<string,string>={rider:'Elena Vardis',last:'Vardis',horse:'Thalia',leader:'Heller',prev:'Delcourt',country:'Italy',city:'Aachen',lastCity:'Rome',venue:'Hickstead',cls:'the Olive Crown',metres:'1.60 m',time:'68.42',leadT:'41.07',firstT:'70.15',limit:'82',rank:'12th',place:'4th',nshape:'oxer',tshape:'double'}
const example=(t:string)=>bare(t).replace(/#(\w+?)(?:_(\w+))?(?![A-Za-z_])/g,(_,k:string,form?:string)=>like[k]??(form==='th'?'5th':form==='gap'?'1.4 seconds':/^(at|nat|railat|downat|worst|worst2|closelabel|water)$/i.test(k)?'7A':/^ats$/i.test(k)?'4, 7A and 9':'5'))
// Sentences and phrases, in the order of the table.
const table=new Set(en.lines.map(l=>l.id))
for(const l of [...en.lines,...en.woods!.filter(l=>!table.has(l.id))]){
 // Whatever is said of a stallion is never said of a mare.
 const kind=l.when.sex as string|string[]|undefined,only=kind===undefined?undefined:[kind].flat().includes('mare')?'mare':'gelding' as const
 const parts=l.text.split(' | ')
 for(const [i,t] of parts.entries()){
  const voice=turn(l,i),sexes=/\{(he|him|his|himself|he'\w+)\}/i.test(t)?only&&!Array.isArray(kind)?[only]:(['gelding','mare'] as const).filter(s=>s!=='mare'||only!=='gelding'):['gelding'] as const,sides=/\{(hand|nhand|side|rein)\}/i.test(t)?['left','right']:['']
  for(const sex of sexes)for(const side of sides){
   const say={...en.rider.they,...en.horse(sex)}
   // Left and right belong to their phrase. Every other slot is #its-name.
   const text=en.before!(t,say).replace(/\{([^}:]+)(?::(\w+))?\}/g,(m,k:string,form?:string)=>{const low=k[0].toLowerCase()+k.slice(1);return low in say?m:en.inside!.has(low)?side:`${from}#${low}${form?'_'+form:''}${to}`})
   const full=fill(text,{},say,en);if(!full)throw Error(l.id+': '+text)
   const all=pieces(full),phrases=all.filter(p=>p[0]!=='#'),before=i?parts[i-1].replace(/\{[^}]+\}/g,'…'):undefined
   for(const [n,p] of phrases.entries()){
    const k=all.indexOf(p),next=p.endsWith('…')?example(all[k+1]).slice(0,-1):p.startsWith('…')?example(all[k-1]).slice(0,-1):''
    add(voice,p.includes('…')?'phrase':'line',l.group,fileOf(voice,l.id+(i?'/2':''),...(phrases.length>1?[String(n+1)]:[]),...(sexes.length>1&&/\b(he|him|his|himself|he[’\w]+|she|her|hers|herself|she[’\w]+)\b/i.test(p)?[sex]:[]),...(side&&p.includes(side)?[side]:[])),p,all.length>1?example(full):p,before,p.endsWith('…')?['',p.slice(0,-2),' '+next+'.']:next?[next,p.slice(1),'']:undefined)
   }
  }
 }
}
// The dressage tests have sentences of their own, all of them whole.
for(const line of court()){const voice=voiceOf(line),text=textOf(line);heard[voice].set(text,10);add(voice,'line','court',`${people[voice]}_court_${plain(text).split('-').slice(0,7).join('-')}`,text)}
// The short lists: everything on them is read twice in a row, once with the voice up
// and once with the voice down. A number is there whether or not it came up, a name
// only if this voice says names of that kind at all.
const known=[...pairs,...roster,...(['halvard','luana','valentin'] as const).map(k=>story[k])].map(p=>p.name),words=(t:string)=>t.split(' '),unique=(l:string[])=>[...new Set(l)],land=Object.values(nations)
// Every horse: yours, those of the riders who come to every single class, the one of Halvard Nesset, and the others.
const stud=unique([...horses.map(h=>h.name),...roster.map(q=>q.horse),nattergal,...horseNames])
// The classes of a career, but not the rides across the country: those go by their town.
const career=[0,1,2,3].flatMap(y=>[...Array(53).keys()].flatMap(w=>inWeek(y,w))).flatMap(s=>classes(s)).filter(k=>k.kind!=='ride'&&k.kind!=='combined').map(k=>k.name)
const lists:[title:string,kind:Row['kind'],values:string[]][]=[
 ['number','number',[...Array(101).keys(),200,300,400,500,600].map(String)],
 ['fence','number',[...Array(15).keys()].flatMap(i=>['A','B','C'].map(x=>i+1+x))],
 ['place','number',[...Array(40).keys()].map(i=>nth(i+1)).map(w=>number(w)??w)],
 ['part of a second','number',['A few hundredths','A tenth','Two tenths','Three tenths','Four tenths','Half a second','Six tenths','Seven tenths','Eight tenths','Nine tenths']],
 // By how much one was in front. Said as a whole, and at the end of a round it is all there is.
 ['margin','number',[...['A few hundredths','A tenth','Two tenths','Three tenths','Four tenths','Six tenths','Seven tenths','Eight tenths','Nine tenths'].map(q=>q+' of a second'),'One second',...['Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'].map(q=>q+' seconds')]],
 ['hundredths','number',[...Array(100).keys()].map(i=>'.'+String(i).padStart(2,'0'))],
 ['tenths','number',[...Array(10).keys()].map(i=>`.${i} seconds`)],
 ['family name','name',unique([...known.flatMap(n=>words(n).slice(1)),...create('event',0).field.map(q=>words(q.name)[1]),...land.flatMap(n=>words(n.last))])],
 ['first name','name',pairs.map(p=>words(p.name)[0])],
 ['horse','name',unique(stud.flatMap(words))],
 ['country','name',land.map(n=>n.country)],
 ['town','name',unique([...stops,...lands].map(s=>s.city))],
 ['venue','name',unique([...stops,...lands].map(s=>s.name))],
 ['fence in the country','name',unique([...trails,xc].flatMap(c=>c.g.flatMap(g=>g.k?['the '+jumpName(c,g).replace(/^The /,'')]:[])))],
 ['class','name',unique([...stops.flatMap((_,i)=>coursesAt(i).map(c=>c.name)),...career].flatMap(n=>classOf(n)??[]))],
 ['kind of fence','name',['vertical','oxer','double','treble','water','wall']]]
const parts=['100 and …','200 and …','300 and …','400 and …','500 and …','600 and …','And …','0 …','… of a second,','… of a second.','… centimetres,','… centimetres.','… metres,','… metres.']
const whole=(p:string)=>p.endsWith('…')?p.replace('…','7.'):p.startsWith('…')?(/second/.test(p)?'Two tenths':/centimetre\b/.test(p)?'1':'5')+p.slice(1):p
const say=(v:string)=>v[0].toUpperCase()+v.slice(1),both=(v:string)=>[say(v)+',',say(v)+'.'],listed=new Set([...parts,...lists.flatMap(l=>l[2].flatMap(both))])
for(const voice of ['caller','expert'] as const){
 const all=heard[voice],made=new Map<string,number>(),put=(p:string,n:number)=>made.set(p,(made.get(p)??0)+n)
 // What the few words made of a line, and what a number or a name is made of.
 for(const [p,n] of all)if(!told.has(voice+p)){
  const c=listed.has(p)?[p]:crumbs(p)
  if(c?.every(q=>listed.has(q)))for(const q of c)put(q,n)
  else add(voice,p.includes('…')?'phrase':'line','more',`${people[voice]}_more_${plain(p)}`,p,whole(p))
 }
 for(const [p,n] of made)all.set(p,n)
 for(const p of parts)if(made.has(p))add(voice,'phrase','part',`${people[voice]}_part_${plain(p)}${p.endsWith('.')?'_down':p.endsWith(',')?'_up':''}`,p,whole(p),undefined,p.endsWith('…')?['',p.slice(0,-2),' 7.']:p.startsWith('…')?[/second/.test(p)?'Two tenths':'5',p.slice(1,-1),p.endsWith(',')?', then.':'.']:['4 ',p,' 7.'])
 for(const [title,kind,values] of lists)if(values.some(v=>both(v).some(p=>made.has(p))))
  for(const v of values)for(const [j,p] of both(v).entries())add(voice,kind,title,`${people[voice]}_${title==='horse'?'horse':kind}_${plain(v.replace(/^\./,'point '))}_${j?'down':'up'}`,p,p,undefined,[/^\./.test(v)?(j?'It is 68':'68'):j?kind==='name'?'This is ':'It is ':'',v,j?'.':', then.'])
}
// The man at the loudspeakers. What he needs follows from his lines: every name on every
// place where one can stand, with the voice up or down as that place wants it.
const drop=(e:string)=>e==='.'?'down':'up',span=(a:number,b:number)=>[...Array(b-a+1).keys()].map(i=>String(a+i))
const riders=[...known,...land.flatMap(n=>[...words(n.first).map(f=>f+' Heller'),...words(n.last).map(l=>'Clara '+l)])]
const every:Record<string,[title:string,values:string[],before:string]>={
 country:['country',land.map(n=>n.country),'In third place, for'],rider:['',riders,'For Italy,'],horse:['horse',stud,'Riding'],
 city:['town',unique(stops.map(s=>s.city)),'Welcome to'],cls:['class',lists.find(l=>l[0]==='class')![2],'The winner of'],
 time:['number',[...span(20,120).map(n=>n+'.00'),...span(0,99).map(h=>'68.'+h.padStart(2,'0'))],'The time,'],faults:['number',span(2,60),''],efforts:['number',span(6,20),'It is'],limit:['number',span(40,120),'It is']}
const wanted=new Map<string,number>(),low=(t:string)=>t[0].toLowerCase()+t.slice(1)
for(const [call,forms] of Object.entries(ring) as [Call,readonly string[]][])for(const f of forms){
 const all=pieces(f.replace(/\{(\w+)\}/g,`${from}#$1${to}`)),shown=(p:string)=>p.replace(/#(\w+)/,(_,k:string)=>every[k][1][k==='rider'?riders.indexOf('Clara Heller'):k==='time'?142:3]).replace(/^… | …$/,'')
 const often=/third|second|winner/.test(call)?60:30
 for(const [i,p] of all.entries()){
  if(/^#/.test(p)){const k=p.slice(1);wanted.set(k,Math.max(often,wanted.get(k)??0));continue}
  const before=all.slice(0,i).map((q,j)=>all[j+1].startsWith('…')?shown(q).slice(0,-1):j&&!/\.$/.test(all[j-1])&&!/^#/.test(q)?low(shown(q)):shown(q)).join(' ').replace(/ (The|A) /g,(m,w:string)=>` ${w.toLowerCase()} `),after=p.endsWith('…')?' '+shown(all[i+1]).slice(0,-1)+'.':'',mine=before&&!/\.$/.test(before)?low(p):p
  heard.ring.set(p,Math.max(often,heard.ring.get(p)??0))
  add('ring',p.includes('…')?'phrase':'line',call,`${people.ring}_${plain(p)}`,p,[before,shown(mine)+after].join(' ').trim(),undefined,p.includes('…')?[before&&before+' ',shown(mine),after]:undefined,calls[call])
 }
}
for(const [k,often] of wanted){
 const end=k.at(-1)!,[title,values,before]=every[k.slice(0,-1)]
 for(const v of values){
  const whole=say(v)+end,apart=title&&!/^(number|horse)$/.test(title)?[whole]:crumbs(whole)??[whole]
  for(const [i,q] of apart.entries()){
   const name=q.slice(0,-1).trim(),last=i===apart.length-1;if(q.endsWith('…')){add('ring','phrase','part',`${people.ring}_part_${plain(q)}`,q,q.replace('…','7.'),undefined,['',q.slice(0,-2),' 7.']);continue}
   const kind=title==='number'?'number':'name',group=title==='number'?/^\./.test(name)?'hundredths':'number':title||(i?'family name':'first name')
   const lead=[before,...apart.slice(0,i).map(x=>x.slice(0,-1))].join(' ').trim(),next=last?end==='.'?'.':title==='number'?' faults.':', then.':/^\./.test(apart[i+1])?', then.':' '+apart[i+1].slice(0,-1)+'.'
   heard.ring.set(q,Math.max(often/2,heard.ring.get(q)??0))
   add('ring',kind,group,`${people.ring}_${title==='horse'?'horse':kind}_${plain(name.replace(/^\./,'point '))}_${drop(q.at(-1)!)}`,q,q,undefined,[lead&&lead+(/^\./.test(name)?'':' '),lead&&/^The /.test(name)?low(name):name,next])
  }
 }
}
// The trainer has whole sentences only. A first career hears nearly all of them.
for(const {text,on,now} of trainer()){
 const kind=now?'now':/^[a-z-]+\d*$/.test(on)?'after':'ride';heard.trainer.set(text,kind==='after'?10:30)
 add('trainer','line',kind,`${people.trainer}_${kind}_${plain(text).split('-').slice(0,7).join('-')}`,text,text,undefined,undefined,rail[on.startsWith('lane ')?'lane':kind])
}
writeFileSync(out,JSON.stringify({rides,sentences,rows})+'\n')
const some=(v:Voice,k:Row['kind'])=>rows.filter(r=>r.voice===v&&r.kind===k)
for(const v of ['caller','expert','ring','trainer'] as const)console.error(people[v],(['line','phrase','number','name'] as const).map(k=>`${some(v,k).length} ${k}s (${some(v,k).filter(r=>r.n).length} heard)`).join(', '))

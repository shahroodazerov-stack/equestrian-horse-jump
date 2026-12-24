// The script for the studio: everything that has to be recorded, with the name of
// its file, when it comes, how it is said and how often it is needed.
//   npx --no-install tsx tools/voice/script.ts OUT.json [classes for each venue]
// It lets the two talk through many classes in which the player rides, and writes
// down of what each sentence was made. tools/voice/script.py makes the workbook.
import {writeFileSync} from 'node:fs'
import {comment,fill,nextClass,seconds,type Line,type Memory,type Tongue,type Voice} from '../../web/show/commentary'
import {en} from '../../web/show/lines/en'
import {bare,crumbs,from,isValue,pieces,to} from '../../web/show/voice/pieces'
import {nth,number} from '../../web/show/lines/en/words'
import {nations,horseNames} from '../../content/people'
import {coursesAt,stops} from '../../content/circuit'
import {grandPrix,rest} from '../../tests/show/gp'
import {upset} from '../../tests/show/upset'
import type {Situation} from '../../web/show/situation'
import {pairs} from '../../web/competition'
import {roster} from '../../web/show'
import {people as story} from '../../content/story/people'
import {horses} from '../../content/horses'
import {fileOf,moments,people,plain} from './studio'

export type Row={file:string,voice:Voice,kind:'line'|'phrase'|'number'|'name',group:string,text:string,read:string,when:string,how:string,energy:number,room:number,n:number,after?:string,
 // A piece of a sentence: what is spoken before it, the piece, and what follows.
 say?:[before:string,piece:string,after:string]}
const [out,times='2']=process.argv.slice(2),turn=(l:Line,i:number):Voice=>i%2?l.voice==='caller'?'expert':'caller':l.voice
const heard:Record<Voice,Map<string,number>>={caller:new Map(),expert:new Map()}
const tongue:Tongue={...en,spoken:(_,p)=>seconds(p.join(' '),en.pace)}
let sentences=0,rides=0
for(const [k,site] of [...stops.keys()].entries())for(let q=0;q<+times;q++){
 const c=grandPrix(en,{site,seed:300+k+100*q,tall:[120,140,160][(k+q)%3],count:12,light:(['day','evening','night'] as const)[k%3]});let memory:Memory|undefined
 for(const cls of [c,upset(en,c,site+q,.3)]){
  memory=nextClass(memory)
  for(const [i,r] of cls.rounds.entries()){
   if(i%3===0)memory=nextClass(memory)
   const stage=r.sit.class.stage==='jumpoff'?'jumpoff':i%2?'only':'first',sit:Situation={...r.sit,class:{...r.sit.class,stage},rider:{...r.sit.rider,name:pairs[i%3].name,you:true,pronoun:'they'},horse:{...r.sit.horse,name:pairs[i%3].horse,sex:i%2?'mare':'gelding'}}
   rides++;for(const s of comment(tongue,r.course,sit,i*1000+r.seed,r.reader.moments,memory,9,rest(sit)).said){sentences++;for(const p of s.pieces??[s.text])heard[s.voice].set(p,(heard[s.voice].get(p)??0)+1)}
  }
 }
}
const rows:Row[]=[],told=new Set<string>(),names=new Set<string>()
const add=(voice:Voice,kind:Row['kind'],group:string,file:string,text:string,read=text,after?:string,say?:Row['say'])=>{
 if(told.has(voice+text))return
 let name=file,n=2;while(names.has(name))name=file+'_'+n++
 told.add(voice+text);names.add(name);const [when,how,energy]=moments[group]??['','',2]
 rows.push({file:name,voice,kind,group,text,read,when,how,energy,room:Math.round(seconds(read.replace(/…/g,''),en.pace)*10)/10,n:heard[voice].get(text)??0,...(after?{after}:{}),...(say?{say}:{})})
}
// How a phrase is read: with a name or a number in its place, which is cut off
// again.
const like:Record<string,string>={rider:'Elena Vardis',last:'Vardis',horse:'Thalia',leader:'Heller',prev:'Delcourt',country:'Italy',city:'Aachen',lastCity:'Rome',venue:'Hickstead',cls:'the Olive Crown',metres:'1.60 m',time:'68.42',leadT:'41.07',firstT:'70.15',limit:'82',rank:'12th',place:'4th',nshape:'oxer',tshape:'double'}
const example=(t:string)=>bare(t).replace(/#(\w+?)(?:_(\w+))?(?![A-Za-z_])/g,(_,k:string,form?:string)=>like[k]??(form==='th'?'5th':form==='gap'?'1.4 seconds':/^(at|nat|railat|downat|worst|worst2|closelabel|water)$/i.test(k)?'7A':/^ats$/i.test(k)?'4, 7A and 9':'5'))
// Sentences and phrases, in the order of the table.
for(const l of en.lines){
 const parts=l.text.split(' | ')
 for(const [i,t] of parts.entries()){
  const voice=turn(l,i),sexes=/\{(he|him|his|himself|he'\w+)\}/i.test(t)?['gelding','mare'] as const:['gelding'] as const,sides=/\{(hand|nhand|side|rein)\}/i.test(t)?['left','right']:['']
  for(const sex of sexes)for(const side of sides){
   const say={...en.rider.they,...en.horse(sex)}
   // Left and right belong to their phrase. Every other slot is #its-name.
   const text=en.before!(t,say).replace(/\{([^}:]+)(?::(\w+))?\}/g,(m,k:string,form?:string)=>{const low=k[0].toLowerCase()+k.slice(1);return low in say?m:en.inside!.has(low)?side:`${from}#${low}${form?'_'+form:''}${to}`})
   const full=fill(text,{},say,en);if(!full)throw Error(l.id+': '+text)
   const all=pieces(full),phrases=all.filter(p=>p[0]!=='#'),before=i?parts[i-1].replace(/\{[^}]+\}/g,'…'):undefined
   for(const [n,p] of phrases.entries()){
    const k=all.indexOf(p),next=p.endsWith('…')?example(all[k+1]).slice(0,-1):p.startsWith('…')?example(all[k-1]).slice(0,-1):''
    add(voice,p.includes('…')?'phrase':'line',l.group,fileOf(voice,l.id+(i?'/2':''),...(phrases.length>1?[String(n+1)]:[]),...(sexes.length>1&&/\b(he|him|his|himself|he[’\w]+|she|her|hers|herself|she[’\w]+)\b/i.test(p)?[sex]:[]),...(side&&p.includes(side)?[side]:[])),p,p.includes('…')?example(full):p,before,p.endsWith('…')?['',p.slice(0,-2),' '+next+'.']:next?[next,p.slice(1),'']:undefined)
   }
  }
 }
}
// The short lists: everything on them is read twice in a row, once with the voice up
// and once with the voice down. A number is there whether or not it came up, a name
// only if this voice says names of that kind at all.
const known=[...pairs,...roster,...(['halvard','luana','valentin'] as const).map(k=>story[k])].map(p=>p.name),words=(t:string)=>t.split(' '),unique=(l:string[])=>[...new Set(l)],land=Object.values(nations)
const lists:[title:string,kind:Row['kind'],values:string[]][]=[
 ['number','number',[...Array(101).keys(),200,300,400,500,600].map(String)],
 ['fence','number',[...Array(14).keys()].flatMap(i=>['A','B','C'].map(x=>i+1+x))],
 ['place','number',[...Array(40).keys()].map(i=>nth(i+1)).map(w=>number(w)??w)],
 ['part of a second','number',['A tenth','Two tenths','Three tenths','Four tenths','Half a second','Six tenths','Seven tenths','Eight tenths','Nine tenths']],
 ['hundredths','number',[...Array(100).keys()].map(i=>'.'+String(i).padStart(2,'0'))],
 ['tenths','number',[...Array(10).keys()].map(i=>`.${i} seconds`)],
 ['family name','name',unique([...known.flatMap(n=>words(n).slice(1)),...land.flatMap(n=>words(n.last))])],
 ['first name','name',pairs.map(p=>words(p.name)[0])],
 ['horse','name',unique([...horses.map(h=>h.name),...horseNames].flatMap(words))],
 ['country','name',land.map(n=>n.country)],
 ['town','name',unique(stops.map(s=>s.city))],
 ['venue','name',unique(stops.map(s=>s.name))],
 ['class','name',unique(stops.flatMap((_,i)=>coursesAt(i).map(c=>/^the /i.test(c.name)?c.name:'the '+c.name)))],
 ['kind of fence','name',['vertical','oxer','double','treble','water','wall']]]
const parts=['100 and …','200 and …','300 and …','400 and …','500 and …','600 and …','And …','0 …','… of a second,','… of a second.','… centimetres,','… centimetres.','… metres,','… metres.']
const say=(v:string)=>v[0].toUpperCase()+v.slice(1),both=(v:string)=>[say(v)+',',say(v)+'.'],listed=new Set([...parts,...lists.flatMap(l=>l[2].flatMap(both))])
for(const voice of ['caller','expert'] as const){
 const all=heard[voice],made=new Map<string,number>(),put=(p:string,n:number)=>made.set(p,(made.get(p)??0)+n)
 // What the few words made of a line, and what a number or a name is made of.
 for(const [p,n] of all)if(!told.has(voice+p)){
  const c=listed.has(p)?[p]:crumbs(p)
  if(c?.every(q=>listed.has(q)))for(const q of c)put(q,n)
  else add(voice,p.includes('…')?'phrase':'line','more',`${people[voice]}_more_${plain(p)}`,p)
 }
 for(const [p,n] of made)all.set(p,n)
 for(const p of parts)if(made.has(p))add(voice,'phrase','part',`${people[voice]}_part_${plain(p)}${p.endsWith('.')?'_down':p.endsWith(',')?'_up':''}`,p,/^\d+ and/.test(p)?p.replace('…','7.'):p,undefined,p.endsWith('…')?['',p.slice(0,-2),' 7.']:p.startsWith('…')?[/second/.test(p)?'Two tenths':'5',p.slice(1,-1),p.endsWith(',')?', then.':'.']:['4 ',p,' 7.'])
 for(const [title,kind,values] of lists)if(values.some(v=>both(v).some(p=>made.has(p))))
  for(const v of values)for(const [j,p] of both(v).entries())add(voice,kind,title,`${people[voice]}_${title==='horse'?'horse':kind}_${plain(v.replace(/^\./,'point '))}_${j?'down':'up'}`,p,p,undefined,[/^\./.test(v)?(j?'It is 68':'68'):j?kind==='name'?'This is ':'It is ':'',v,j?'.':', then.'])
}
writeFileSync(out,JSON.stringify({rides,sentences,rows})+'\n')
const count=(v:Voice,k:Row['kind'])=>rows.filter(r=>r.voice===v&&r.kind===k)
for(const v of ['caller','expert'] as const)console.error(people[v],(['line','phrase','number','name'] as const).map(k=>`${count(v,k).length} ${k}s (${count(v,k).filter(r=>r.n).length} heard)`).join(', '))

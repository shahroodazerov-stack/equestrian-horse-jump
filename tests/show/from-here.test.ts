// A round that has gone wrong, ridden by the player: after the third pole three fences in a row
// are asked for, and nobody says that it has worked before it has. Nobody tells him to pull up.
import {strict as assert} from 'node:assert'
import {comment,fresh} from '../../web/show/commentary'
import {en} from '../../web/show/lines/en'
import {grandPrix,rest} from './gp'
import {upset} from './upset'

const p={site:3,seed:5,count:24},gp=grandPrix(en,p),wrong:string[]=[],ok=(good:boolean,what:string)=>{if(!good)wrong.push(what)}
let bad=0,asked=0,done=0,ended=0
for(const r of [.9,.5,.4,.4,.5].flatMap((wild,k)=>upset(en,gp,p.seed+k,wild).rounds)){
 const said=comment(en,r.course,{...r.sit,rider:{...r.sit.rider,you:true}},r.seed,r.reader.moments,fresh(),14,rest(r.sit)).said,end=r.reader.moments.at(-1)!.tick
 // Standing or down, in the order of the landings, up to a tick.
 const fences=(to:number)=>r.reader.jumps.filter(j=>j.land&&j.land<=to),lost=(j:{down:boolean,wet:boolean})=>j.down||j.wet
 const dare=said.filter(s=>s.group==='dare'),won=said.filter(s=>s.group==='dared'),last=said.find(s=>/^sum\.eh[12]$/.test(s.id)&&/nothing (down|fell) after/.test(s.text)),name=r.sit.rider.name
 if(process.env.SAY)console.log(name,fences(end).map(j=>lost(j)?'x':'.').join(''),[...dare,...won,...last?[last]:[]].map(s=>s.text).join(' / '))
 const list=fences(end),third=list.findIndex((j,k)=>j.down&&list.slice(0,k).filter(q=>q.down).length===2)
 if(third>=0&&list.length-1-third>=6)bad++
 ok(dare.length<2&&won.length<2,`${name}: asked twice`)
 for(const s of dare){asked++;ok(fences(s.at).filter(j=>j.down).length>=3,`${name}: ${s.text} too early`)}
 for(const s of won){done++;ok(!!dare[0]&&dare[0].at<s.at,`${name}: ${s.text} without a word before`);const three=fences(s.at).slice(-3);ok(three.length===3&&!three.some(lost)&&three.every(j=>j.land>dare[0].at),`${name}: ${s.text} is not true`)}
 if(last){ended++;const list=fences(end),k=list.findLastIndex(j=>j.down);ok(list.length-1-k>=4&&last.text.includes(list[k].label)&&!list.slice(k).some(j=>j.wet),`${name}: ${last.text}`)}
 ok(!said.some(s=>/pull up here|Not much fun|put a hand up|had enough, I think/.test(s.text)),`${name} is told to go home`)
}
// In more than half of the bad rounds there is time for the word. Three single fences at the start leave less of it than a double did.
assert.deepEqual(wrong,[]);assert.ok(asked>bad*.5&&done>=2&&ended>=1,`${bad} bad rounds, asked in ${asked}, ${done} times three in a row, ${ended} good ends`)
console.log(`from here ok, ${bad} bad rounds, asked in ${asked}, ${done} times three in a row, ${ended} good ends`)

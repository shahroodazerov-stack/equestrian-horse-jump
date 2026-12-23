// Prints the commentary of a class as a script, to be read by somebody who has
// spent a life at shows.
//   npx tsx tests/show/print-class.ts [site] [seed] [out.txt] [rounds]
import {writeFileSync} from 'node:fs'
import {en} from '../../web/show/lines/en'
import type {Said} from '../../web/show/commentary'
import type {Moment} from '../../web/show/moments'
import {grandPrix,type Class,type Round} from './gp'

const clock=(t:number)=>(t<0?'-':'')+Math.abs(t).toFixed(1)
export const share=(r:Round)=>{const m=r.reader.moments,a=m[0]?.tick??0,b=m.at(-1)?.tick??0;return r.talk.said.reduce((n,s)=>n+Math.max(0,Math.min(b,s.until)-Math.max(a,s.at)),0)/Math.max(1,b-a)}
export function script(r:Round,ids=false){
 const start=r.reader.moments[0]?.tick??0,{rider,horse}=r.sit,at=(t:number)=>clock((t-start)/120).padStart(7),res=r.ride.result,out:string[]=[]
 out.push(`${r.sit.class.stage==='jumpoff'?'JUMP-OFF ':''}${r.sit.start.pos}/${r.sit.start.of}  ${rider.name} (${rider.nation}, ${rider.rank})  ${horse.name}, ${horse.sex} ${horse.age}   ${res.status===1?res.score+' faults '+res.time.toFixed(2):'out'}   speech ${Math.round(share(r)*100)}%`)
 const items:[number,number,string][]=[]
 for(const m of r.reader.moments){const s=moment(m);if(s)items.push([m.tick,0,at(m.tick)+'  · '+s])}
 for(const s of r.talk.said)items.push([s.at,1,at(s.at)+'  '+(s.voice==='caller'?'CALLER  ':'EXPERT  ')+s.text+(s.cut?' ...':'')+(ids?'   ['+s.id+']':'')])
 items.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);out.push(...items.map(i=>i[2]));return out.join('\n')
}
const moment=(m:Moment)=>{
 const j=m.jump
 switch(m.kind){
  case 'start':return 'start';case 'takeoff':return `${j!.label} ${j!.kind}`+(j!.related?`  ${j!.strides} strides, walked ${j!.walked}`:j!.turn&&Math.abs(j!.turn)>40?`  after ${Math.abs(Math.round(j!.turn))}° ${j!.turn<0?'left':'right'}, r ${j!.radius.toFixed(0)}`:'')
  case 'rub':return `rub ${j!.label}`;case 'rail':return `RAIL ${j?.label}${j?.kind==='oxer'?j.plane?' back':' front':''}  ${m.faults} faults`;case 'splash':return 'WATER';case 'stop':return 'STOP '+(m.why??'');case 'clock':return 'behind the clock';case 'finish':return `finish  ${m.faults} faults ${m.clock.toFixed(2)}`;case 'out':return 'out'
 }
}
export const whole=(c:Class,ids=false)=>[`${c.name}, ${c.show.light}. ${en.voices.caller} calls, ${en.voices.expert} beside him.`,'',...c.opening.said.map((s:Said)=>'         '+(s.voice==='caller'?'CALLER  ':'EXPERT  ')+s.text+(ids?'   ['+s.id+']':'')),'',...c.rounds.flatMap(r=>[script(r,ids),'']),'JUMP-OFF',...c.off.map((q,i)=>`${i+1}  ${q.name}  ${q.horse}  ${q.out?'out':q.faults+'  '+q.time.toFixed(2)}`)].join('\n')
if(process.argv[1]?.includes('print-class')){
 const [site=1,seed=11]=process.argv.slice(2,4).map(Number),file=process.argv[4],n=Number(process.argv[5]??0),c=grandPrix(en,{site,seed})
 const rounds=n?c.rounds.slice(0,n):c.rounds,text=whole({...c,rounds},!!process.env.IDS)
 if(file&&file!=='-')writeFileSync(file,text);else console.log(text)
 const share_=c.rounds.map(share).map(v=>Math.round(v*100));console.error('share',share_.join(' '),'used',new Set(c.rounds.flatMap(r=>r.talk.said.map(s=>s.id.split('/')[0]))).size,'of',en.lines.length)
}

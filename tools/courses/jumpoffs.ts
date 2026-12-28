// Works out which fences of a course stay for its jump-off, and rides each one
// before it is accepted. Writes content/jumpoffs.json. Two minutes on three cores.
//   npx tsx tools/courses/jumpoffs.ts [picture.svg]
import {spawn} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {raised} from '../../content/classes'
import {build,groups,shortWays} from '../../content/jumpoff'
import {asLaid} from '../../content/small'
import type {Course} from '../../content/courses'
import {drawnFor,floorOf,standing} from '../../content/small'
import {packAssists} from '../../content/ride-events'
import {aboard} from '../../web/career/watch/aboard'
import {measured} from '../../web/career/riding'
import {coreFile} from '../../web/riding-core'
import {empty} from '../../web/sim'
import {Run} from '../../web/run'
import {skills} from '../riding/players'
import {packAssists,presets} from '../../content/ride-events'
import {coreFile,newest} from '../../web/riding-core'
import {Rider,skills} from '../riding/players'
import {round} from '../riding/round'
import {sampleGround} from '../riding/sample'

const wasm=new WebAssembly.Module(readFileSync(new URL('../../public/ride.wasm',import.meta.url)))
// In its own ring, which ends where the real one does.
const there=(c:Course)=>{const site=Number(/\d+/.exec(c.id)![0])%100;return drawnFor(c.id)?visit(c,site,0,stops[site].sand):c}
// One round without touching the pace, and one that asks for more all the way. In a ring hardly
// wider than a hall both take the horse together in the turns: who does not has no balance left after half of the course.
// Every ring ended 59 m above its middle for that first riding. A lawn that goes on beyond is ridden as the game rides it now, by somebody who can.
let today:WebAssembly.Module|undefined
const inLong=(c:Course)=>{
 const version=newest(0),help=packAssists(presets.guided,version);today??=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url)));let calm=0,quick=0,time=0
 // At 1.20 m, for a good amateur drops a pole of 1.45 m now and then, and here only the way counts. One pole is his own.
 const low=there(raised(c,120));for(let i=0;i<6;i++){const brisk=i%2>0,run=new Run(today,low,i>>1,help,0,0,undefined,{version,ground:sampleGround(low)}),man=new Rider(low,skills[brisk?'near':'good'],String(i));run.follow=true;run.gives=true;while(!run.finished&&run.s[0]<low.limit*170)run.step(man.ride(run.s));const r=run.finish().result,ok=r.status===1&&r.score<=4;if(brisk){quick+=Number(ok);time+=r.time/3}else if(ok)calm++;else break}
 return {calm,quick,time}
}
export function rides(c:Course):{calm:number,quick:number,time:number}{

 if(floorOf(c).north>59&&c.g.some(g=>g.p[1]>52))return if(drawnFor(c.id)?.outline)return ridden(c)
 inLong(c)
 let calm=0,quick=0,time=0;const held=drawnFor(c.id)?.tight?.4:0
 for(const horse of [0,1,2])for(const push of [false,true]){
  const run=new Run(wasm,c,horse,0)
  for(let i=0;i<c.limit*170&&!run.finished;i++){const cmd=empty();cmd[6]=0;if(i<3)cmd[5]=1;if(push&&horse!==1&&Math.abs(run.s[32])<.25)cmd[2]=1;if(held&&Math.abs(run.s[32])>.32)cmd[3]=held;run.step(cmd)}
  const r=run.finish().result,ok=r.status===1&&!r.score;if(push){quick+=Number(ok);time+=r.time/3}else calm+=Number(ok)
 }
 return {calm,quick,time}
}
// The horse of that ride knows a field of 88 by 118 m and stops at its rail. A ring in its real size is ridden on
// the horse of the career, by the rider who rides for the starting lists there (web/career/watch/find.ts).
const career=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(measured),import.meta.url)))
export function ridden(plan:Course):{calm:number,quick:number,time:number}{
 const site=Number(/\d+/.exec(plan.id)![0])%100,c:Course={...plan,circuit:plan.circuit??{site,mount:0,sand:false}};let calm=0,quick=0,time=0
 for(const n of [0,1,2])for(const push of [false,true]){
  const run=new Run(career,c,0,packAssists(skills.near.help,measured),0,0,undefined,{version:measured}),rider=aboard(c,skills.near,7919*n+17,push?1.1:-.4)
  while(!run.finished&&run.s[0]<c.limit*170&&!run.s[28])run.step(rider.ride(run.s))
  const r=run.finish().result,ok=r.status===1&&!r.score;if(push){quick+=Number(ok);time+=r.time/3}else calm+=Number(ok)
 }
 return {calm,quick,time}
}
// Somebody who is good but no more has to come home as well: four times out of four, and on a quay of forty metres three times.
const better=(j:Course)=>[1,2,3,4].filter(seed=>{const r=round(there(raised(j,110)),skills.near,{seed});return r.status===1&&(!r.stops||j.g.some(g=>g.k===2))}).length>=(drawnFor(j.id)?.tight?3:4)
// Nothing for a ground plan that leaves no good way round: the sprint of the
// venue takes its place.
export function choose(c:Course):number[]|undefined{
 // The small course of a Sunday may keep five fences: in a ring of its real size the ways between them are long.
 const small=/^masters3\d\ds/.test(c.id)?1:0,all=groups(c),n=all.length,list:{z:number,keep:number[]}[]=[]
 const look=(keep:number[],efforts:number)=>{
  if(efforts>=6-small&&keep.length>4-small){
   const gates=keep.flatMap(i=>all[i].g),turns=keep.filter((k,i)=>i&&k>keep[i-1]+1).length,linked=gates.filter(g=>g.part===1).length,last=gates.at(-1)!
   list.push({keep,z:-Math.abs(efforts-7)*1.1+Math.min(turns,3)*1.6+(linked===1?2.2:linked===2?.6:0)+(keep.at(-1)===n-1?1:0)+(last.l&&last.k===1?.7:0)-(gates.some(g=>g.k===2)?.8:0)})
  }
  if(efforts<8)for(let j=keep.at(-1)!+1;j<n&&j<keep.at(-1)!+5;j++)if(efforts+all[j].g.length<10)look([...keep,j],efforts+all[j].g.length)
 }
 look([0],all[0].g.length)
 // Two thirds of the first round, turns that were not there before, and one of them that can be cut by who dares.
 // Not through a bandstand that stands in the ring all year.
 const around=drawnFor(c.id)?standing[Number(/\d+/.exec(c.id)![0])%100]??[]:[],free=(j:Course)=>around.every(([x,z,r])=>j.route.every(p=>Math.hypot(p[0]-x,p[1]+z)>r+1.4))
 const good=list.flatMap(q=>{const j=build(c,q.keep,all);return j&&free(j)&&shortWays(c,j).some(w=>w.metres>3)&&j.len<c.len*.80?[{keep:q.keep,j,z:q.z-Math.abs(j.len/c.len-.63)*14}]:[]}).sort((a,b)=>b.z-a.z)
 // On the small course of a Sunday in a large ring there may be none that is so much shorter.
 const less=good.filter(q=>q.j.len<c.len*.81),built=less.length?less:good
 let spare:typeof built[number]|undefined
  // On the large grass that rider has a rail down now and then on any course.
  const slip=drawnFor(c.id)?.isles||(drawnFor(c.id)?.half??0)>=50?1:0
 // In a hall laid as it really was nobody goes clear without riding: there the one counts where most of them do.
 let most=-1
 for(const q of built.slice(0,asLaid(c.id)?36:120)){const r=/^[a-z]+3\d\d/.test(c.id)?better(q.j)?{calm:3,quick:3}:{calm:0,quick:0}:rides(q.j);const dare=!drawnFor(c.id)?.tight&&floorOf(c).north<=59||shortWays(c,q.j).some(w=>w.metres>3);if(r.calm>=3-slip&&r.quick>=2-slip&&dare)return q.keep;if(asLaid(c.id)?r.calm*2+r.quick>most:r.calm>=3-slip&&!spare){spare=q;most=r.calm*2+r.quick}}
 return spare?.keep
}
const self=process.argv[1]?.endsWith('jumpoffs.ts'),part=process.env.PART
if(self&&part!==undefined){for(const site of stops.keys())if(site%3===+part)for(const k of [0,2]){const c=coursesAt(site)[k];const keep=choose(c);if(keep)console.log(JSON.stringify([c.id,keep]))}}
else if(self){
 const parts=await Promise.all([0,1,2].map(PART=>new Promise<string>((done,no)=>{let text='';const p=spawn('npx',['tsx',process.argv[1]],{env:{...process.env,PART:String(PART)},stdio:['ignore','pipe','inherit']});p.stdout.on('data',d=>text+=d);p.on('exit',code=>code?no(Error('Part '+PART)):done(text))})))
 const found=Object.fromEntries(parts.flatMap(t=>t.trim().split('\n').map(l=>JSON.parse(l) as [string,number[]]))),out:Record<string,number[]>={},svg:string[]=[]
 for(const site of stops.keys())for(const k of [0,2]){
  const c=coursesAt(site)[k],keep=found[c.id],j=keep&&build(c,keep),d=(r:Course['route'])=>r.map(p=>p[0].toFixed(1)+' '+(-p[1]).toFixed(1)).join('L')
  if(!j){console.log(c.id+' has none');continue}
  out[c.id]=keep
  console.log(c.id.padEnd(10),j.g.length-2,Math.round(j.len)+' m of '+Math.round(c.len),j.question)
  svg.push(`<g transform="translate(${svg.length%11*96+48},${Math.floor(svg.length/11)*126+63})"><path d="M${d(c.route)}" fill="none" stroke="#bbb" stroke-width=".7"/><path d="M${d(j.route)}" fill="none" stroke="#c22"/>${c.g.filter(g=>g.k).map(g=>`<path d="M${g.p[0]-g.d[1]*g.w/2} ${-g.p[1]-g.d[0]*g.w/2}L${g.p[0]+g.d[1]*g.w/2} ${-g.p[1]+g.d[0]*g.w/2}" stroke="${j.g.includes(g)?'#000':'#aaa'}" stroke-width="1.6"/><text x="${g.p[0]+3}" y="${-g.p[1]}" font-size="4">${g.num}</text>`).join('')}<text x="-43" y="58" font-size="5">${c.id}</text></g>`)
 }
 writeFileSync(new URL('../../content/jumpoffs.json',import.meta.url),'{\n'+Object.entries(out).map(([k,v])=>` "${k}":[${v}]`).join(',\n')+'\n}\n')
 if(process.argv[2])writeFileSync(process.argv[2],`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1060 ${126*Math.ceil(svg.length/11)}" width="2120"><rect width="100%" height="100%" fill="#fff"/>${svg.join('')}</svg>`)
}

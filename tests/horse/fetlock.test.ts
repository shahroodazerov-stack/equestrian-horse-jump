// The fetlock is a spring (web/horse/fetlock.ts): the hoof stays flat where the core has it,
// the pastern lies down over it under the load of that foot and comes up again.
import assert from 'node:assert/strict'
import {Quaternion,Vector3} from 'three'
import {mare} from '../rig-canvas'
import {landmarks} from '../../web/anatomy'
import {coffin,givesBy,sprung} from '../../web/horse/fetlock'
import {follow} from '../../web/horse/life'
import {abovehoof} from '../../web/horse/rig-bend'
import {ridden} from '../../tools/shoot/scripted'
import {Happens} from '../../content/ride-events'
import type {Run} from '../../web/run'

const {pair}=await import('../../web/pair'),deg=180/Math.PI,legs=['LH','LF','RH','RF']
// ---- The spring ----------------------------------------------------------------
for(const [walk,blow] of [[0,false],[1,false],[0,true]] as const){
 let most=0,at=0;for(let u=0;u<=1;u+=.01){const y=sprung(u,walk,blow);if(y>most){most=y;at=u}}
 assert(Math.abs(most-1)<.02,`the top of the spring is ${most}`);assert(at>.36&&at<.56,`it is lowest at ${at} of the stance`)
 assert(sprung(0,walk,blow)===0&&Math.abs(sprung(.01,walk,blow))<.02&&Math.abs(sprung(2,walk,blow))<.03)
}
assert(givesBy(0)===0&&givesBy(-1)===0);for(let f=.1;f<4;f+=.1)assert(givesBy(f+.1)>givesBy(f)&&givesBy(f)<.90)
assert(abovehoof(.72,.07)===0&&abovehoof(.62,.12)===1&&abovehoof(-.70,.06)===0&&abovehoof(-.78,.12)===1)

// ---- On the horse --------------------------------------------------------------
type Leg={on:boolean,x:number,drop:number,pastern:number,fold:number}
async function horse(run:Run){
 const actor=pair(await mare(true),0,run.course.mode,true,run.course),bone=(n:string)=>actor.horse.skeleton.getBoneByName(n)!,version=run.rec.version
 const marks=[0,1,2,3].map(i=>({C:landmarks(i)[3],K:coffin(i%2>0).setZ(landmarks(i)[3].z)})),v=new Vector3(),w=new Vector3(),q=new Quaternion(),r=new Quaternion()
 return (tick:number):Leg[]=>{
  run.seek(tick);const s=run.s;follow(actor.way,{events:run.rec.events,c:run.course,version,steps:run.rec.steps,start:run.rec.start},s,s[0]/120,run.leanAt())
  actor.pose(s,tick/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),version,run.shoesAt())
  return legs.map((l,i)=>{
   const hoof=bone(l+'Foot').matrix,pastern=bone(l+'Pastern').matrix;v.copy(marks[i].C).applyMatrix4(pastern);w.copy(marks[i].K).applyMatrix4(hoof)
   // The two are joined in the coffin joint, whatever they do.
   assert(marks[i].K.clone().applyMatrix4(pastern).distanceTo(w)<1e-6)
   // The hoof is where the shoe is: nothing sinks into the ground or lifts off it.
   const shoe=actor.feet[i].matrix.elements,e=marks[i].C.clone().set(i%2?.699:-.71,0,marks[i].C.z).applyMatrix4(hoof)
   assert(Math.hypot(e.x-shoe[12],e.y-shoe[13],e.z-shoe[14])<1e-6,l+' hoof and shoe part')
   return {on:!!(s[15]&1<<i),x:s[48+4*i],drop:100*(.178-(v.y-s[49+4*i])),pastern:Math.atan2(v.y-w.y,w.x-v.x)*deg,fold:q.setFromRotationMatrix(hoof).angleTo(r.setFromRotationMatrix(pastern))*deg}
  })
 }
}
// Every contact between two ticks: the lowest the fetlock came, and what was the fastest turn on the hoof.
async function contacts(run:Run,from:number,to:number){
 const at=await horse(run),list:{i:number,lead:boolean,tick:number,ticks:number,drop:number,pastern:number,when:number}[]=[],open:(typeof list[0]|undefined)[]=[,,,,];let last:Leg[]|undefined,fast=0
 for(let t=from;t<to;t++){const now=at(t);now.forEach((l,i)=>{
  if(last)fast=Math.max(fast,Math.abs(l.fold-last[i].fold))
  if(l.on){const o=open[i]??={i,lead:(i<2?-1:1)*run.s[8]>0,tick:t,ticks:0,drop:-9,pastern:180,when:0};o.ticks++;if(l.drop>o.drop){o.drop=l.drop;o.when=o.ticks}o.pastern=Math.min(o.pastern,l.pastern)}
  else if(open[i]){if(open[i]!.tick>from&&open[i]!.ticks>6)list.push(open[i]!);open[i]=undefined}
 });last=now}
 return {list,fast,at}
}
const mean=(a:number[])=>a.reduce((n,x)=>n+x,0)/a.length,f1=(x:number)=>x.toFixed(1)
const paces=ridden({rider:'paces',version:23}),school=await contacts(paces,60,2300)
const say=(name:string,a:{drop:number,pastern:number,when:number,ticks:number}[])=>{const r={drop:mean(a.map(x=>x.drop)),pastern:mean(a.map(x=>x.pastern)),when:mean(a.map(x=>x.when/x.ticks))};console.log(name.padEnd(34),`${a.length} times, ${f1(r.drop)} cm, pastern ${r.pastern.toFixed(0)}° to the ground, lowest at ${r.when.toFixed(2)}`);return r}
// He stands as he was built.
{const at=school.at;let still=0;for(let t=4;t<4000&&!still;t+=7){paces.seek(t);if(paces.s[4]<.01&&paces.s[6]===0)still=t}
 if(still)for(const l of at(still))assert(l.fold<1e-3,'the pastern moves in a horse that stands')}
const gaits:Record<number,typeof school.list>={1:[],2:[],3:[]};for(const c of school.list){paces.seek(c.tick+Math.round(c.ticks/2));if(paces.landingAt()>.6||!Number.isFinite(paces.landingAt()))gaits[paces.s[6]]?.push(c)}
const walk=say('walk',gaits[1]),trot=say('trot, fore',gaits[2].filter(c=>c.i%2)),trail=say('canter, trailing fore',gaits[3].filter(c=>c.i%2&&!c.lead)),lead=say('canter, leading fore',gaits[3].filter(c=>c.i%2&&c.lead)),hind=say('canter, hind',gaits[3].filter(c=>c.i%2===0))
// Peak extension from walk to trot +16, to the leading fore of a canter +12, to the trailing one +22 degrees (docs/gaits.md).
assert(walk.drop>.4&&walk.drop<2.2);assert(trot.drop>2.2&&trot.drop<5);assert(trail.drop>4.2&&trail.drop<7.5&&trail.drop>lead.drop+.8);assert(lead.drop>2.5&&hind.drop>2.5)
for(const g of [walk,trot,trail,lead,hind])assert(g.when>.36&&g.when<.66)
// ---- Landings from three heights -----------------------------------------------
const drops:number[]=[]
for(const h of [1.0,1.3,1.5]){
 const run=ridden({rider:'good',version:26,rails:h,most:2000}),lands=run.rec.events.filter(e=>e.type===Happens.Landing);assert(lands.length>1,'nobody jumped '+h)
 const first:typeof school.list=[],second:typeof school.list=[],behind:typeof school.list=[];let fast=0
 for(const e of lands){const c=await contacts(run,e.tick-3,e.tick+75),fore=c.list.filter(x=>x.i%2&&x.tick<e.tick+10).sort((a,b)=>a.tick-b.tick),back=c.list.filter(x=>x.i%2===0&&x.tick<e.tick+50);fast=Math.max(fast,c.fast)
  assert(fore.length===2&&fore[0].tick<fore[1].tick);first.push(fore[0]);second.push(fore[1]);behind.push(...back)}
 const a=say(`${h} m, first forefoot`,first),b=say(`${h} m, second forefoot`,second),c=say(`${h} m, hind feet`,behind);console.log('  fastest turn on the hoof',f1(fast),'° a tick')
 assert(a.drop>b.drop&&a.drop>c.drop,'the first forefoot takes most');assert(a.pastern<24&&a.pastern>4);assert(b.drop>trail.drop-.6);assert(fast<16);drops.push(a.drop)
}
assert(drops[0]<drops[1]&&drops[1]<drops[2]&&drops[2]<11,'a higher fence, a deeper fetlock '+drops)
// The hind foot that lands late in a change of lead is the fastest.
assert(school.fast<11.5,'a pastern turns by '+school.fast+' degrees in one tick')
// ---- A step back shows the same horse ------------------------------------------
{const at=school.at,ticks=[850,858,866];for(let t=840;t<870;t++)at(t);const there=ticks.map(at);at(1500);for(let t=840;t<870;t++)at(t);ticks.reverse().forEach((t,k)=>at(t).forEach((l,i)=>assert(Math.abs(l.drop-there[2-k][i].drop)<1e-3)))}

// Rides the real simulation, poses the real pair and measures the horse the way
// a gait laboratory would: from the joints and the skin, not from our own state.
//   npx tsx tools/gaits.ts              every gait and one jump
//   npx tsx tools/gaits.ts canter jump  only these
//   JSON=out.json                       the numbers and the curves as well
//   RIDE22=public/ride25.wasm           the ride from version 22 on, or a trial build of it
// docs/gaits.md explains each line and holds the sources of the published ranges.
import {readFileSync,writeFileSync} from 'node:fs'
import * as T from 'three'
import {mare} from '../tests/rig-canvas'
import {Sim,empty} from '../web/sim'
import {newest} from '../web/riding-core'
import {Run} from '../web/run'
import {Core} from '../web/ride/core'
import {schooling,xc,terrain} from '../content/courses'
import {landmarks} from '../web/anatomy'
const {pair}=await import('../web/pair')

const later=process.env.RIDE22,wasm=new WebAssembly.Module(readFileSync(later??'public/ride.wasm')),revision=later?newest(0):undefined,deg=180/Math.PI
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),top=V(.41,1.545)
const LEGS=['LH','LF','RH','RF'],FEET=['left hind','left fore','right hind','right fore']
const actors=[pair(await mare(true),0,0,true),pair(await mare(true),0,2,true,xc)]
const binds=[0,1,2,3].map(landmarks)
type Actor=typeof actors[0]
// Skinned vertices under each hoof: toe, heel, inside and outside edge.
const under=(a:Actor)=>{
 const {position:p,skinIndex:j,skinWeight:w}=a.horse.geometry.attributes
 return LEGS.map((leg,i)=>{
  const id=a.horse.skeleton.bones.findIndex(b=>b.name===leg+'Foot'),all:number[]=[]
  for(let k=0;k<p.count;k++)if(j.getX(k)===id&&w.getX(k)>.98&&p.getY(k)<.02)all.push(k)
  const z=binds[i][0].z,pick=(f:(k:number)=>number)=>all.reduce((a,b)=>f(b)>f(a)?b:a)
  return [pick(k=>p.getX(k)),pick(k=>-p.getX(k)),pick(k=>p.getZ(k)-z),pick(k=>z-p.getZ(k))]
 })
}
// Skin on the middle line of the back where the studies glue their markers.
const TOPLINE=[.30,-.05,-.33,-.42,-.56,-.78]
const over=(a:Actor)=>{
 const {position:p}=a.horse.geometry.attributes
 return TOPLINE.map(x=>{let best=0,d=9;for(let k=0;k<p.count;k++){if(p.getY(k)<1.45)continue;const e=Math.hypot(p.getX(k)-x,2*p.getZ(k));if(e<d){d=e;best=k}}return best})
}
const soles=new Map(actors.map(a=>[a,under(a)])),spots=new Map(actors.map(a=>[a,over(a)]))
// Another pair for the laboratory, for whoever rides it himself (tools/gait/round.ts).
export const known=(a:Actor)=>{soles.set(a,under(a));spots.set(a,over(a));return a}
// Level ground inside the cross-country field: a point where the hill has no slope.
const level=[60,70];for(let i=0;i<4000;i++){const [u,v]=level,h=.05;level[0]+=40*(terrain(u+h,v)-terrain(u-h,v));level[1]+=40*(terrain(u,v+h)-terrain(u,v-h))}

export type Sample={tick:number,phase:number,speed:number,lead:number,air:number,mask:number,joints:number[][],reach:number[],sole:T.Vector3[][],trunk:number,pelvis:number,neck:number,face:number,withers:number,croup:number,middle:number,head:number,far:number,rear:{roll:number,yaw:number,bend:number,whole:number,swing:number,ribs:number,loin:number,croup:number,withers:number,hips:number[],hocks:number[],toes:number[]}}
// Signed turn from one bone to the next, seen from the right side with the
// nose to the right. Positive is a turn of the lower bone towards the nose.
const turn=(a:T.Vector3,b:T.Vector3)=>Math.atan2(a.x*b.y-a.y*b.x,a.x*b.x+a.y*b.y)*deg
const pitchOf=(m:T.Matrix4)=>Math.atan2(m.elements[1],m.elements[0])*deg
export const JOINTS=[['hip','stifle','hock','hind fetlock'],['shoulder','elbow','knee','fore fetlock']]
export function measure(actor:Actor,s:Float32Array,far:number):Sample{
 const {root,horse}=actor,bone=(n:string)=>horse.skeleton.getBoneByName(n)!.matrix
 root.position.setScalar(0);root.rotation.set(0,0,0);root.updateMatrixWorld(true)
 const joints:number[][]=[],reach:number[]=[],spine=bone('Spine'),back=spine.clone().invert()
 LEGS.forEach((leg,i)=>{
  const fore=i%2,[H,A,B,C,D]=binds[i],at=(n:string,p:T.Vector3)=>p.clone().applyMatrix4(bone(leg+n))
  const p=[at('Upper',H),at('Upper',A),at('Lower',B),at('Cannon',C),at('Foot',D)],seg=p.slice(1).map((q,k)=>q.clone().sub(p[k]))
  // The blade above the shoulder, or an upright through the hip fixed to the pelvis.
  const above=fore?H.clone().sub(V(top.x,top.y,H.z)).transformDirection(bone(leg+'Blade')):V(0,-1).transformDirection(bone('Pelvis'))
  const [a,b,c,d]=[turn(above,seg[0]),turn(seg[0],seg[1]),turn(seg[1],seg[2]),turn(seg[2],seg[3])]
  // Angles as they are printed: hip as the swing of the thigh, the others as
  // the angle between the bones, the fetlock as its bend beyond a straight line.
  joints.push(fore?[180+a,180-b,180+c,d]:[a,180+b,180-c,d])
  const q=p[4].clone().applyMatrix4(back),h=p[0].clone().applyMatrix4(back)
  reach.push(Math.atan2(q.x-h.x,h.y-q.y)*deg)
 })
 const sole=soles.get(actor)!.map(four=>four.map(k=>{const p=horse.getVertexPosition(k,V());p.x+=far;return p}))
 const y=(n:string,x:number,h:number)=>V(x,h).applyMatrix4(bone(n)).y
 // Seen from above and from behind. Points on the skin of the topline: withers, the
 // fifteenth rib, the third lumbar, the joint before the croup and the croup.
 const on=(n:string,x:number,h:number,z=0)=>V(x,h,z).applyMatrix4(bone(n)),[W,R,L3,L,S]=spots.get(actor)!.map(k=>horse.getVertexPosition(k,V()))
 const way=(a:T.Vector3,b:T.Vector3)=>Math.atan2(-(a.z-b.z),a.x-b.x)*deg,P=bone('Pelvis').elements,F=bone('Chest').elements,line=way(W,L)
 const rear={roll:-Math.asin(P[9])*deg,yaw:Math.atan2(-P[2],P[0])*deg-line,bend:way(R,L)-way(W,R),whole:Math.atan2(-P[2],P[0])*deg-Math.atan2(-F[2],F[0])*deg,swing:-line,ribs:R.z-(W.z+L.z)/2,loin:L3.z-S.z,croup:S.z,withers:W.z,
  hips:[-1,1].map(q=>on('Pelvis',-.50,1.50,.26*q).y),hocks:[0,2].map(i=>V().copy(binds[i][2]).applyMatrix4(bone(LEGS[i]+'Lower')).z),toes:[0,2].map(i=>s[50+4*i])}
 return {rear,tick:s[0],phase:s[7],speed:s[4],lead:s[8],air:s[19],mask:s[15],joints,reach,sole,trunk:pitchOf(spine),pelvis:pitchOf(bone('Pelvis')),neck:pitchOf(bone('Neck')),face:pitchOf(bone('Poll')),
  withers:y('Spine',.2605,1.6344),croup:y('Pelvis',-.5402,1.6208),middle:y('Spine',.05,1.22),head:y('Poll',1.2594,1.8473),far}
}

// A long straight line without fences, at a steady pace on level ground.
export function flat(gait:number,pace:number){
 const field=gait===4,c=field?xc:schooling,actor=actors[Number(field)],out:Sample[]=[]
 const open={...c,g:c.g.map(g=>({...g,p:[g.p[0]+400,g.p[1]] as [number,number]})),spawn:[0,-28] as [number,number],yaw:0}
 const sim=later?new Core(wasm,open,{start:0}):new Sim(wasm,open,0),s=sim.state
 let far=0
 for(let i=0;i<1060;i++){
  const cmd=empty();if(i<gait)cmd[5]=1
  cmd[1]=pace;sim.step(cmd,()=>{});far+=s[4]/120
  if(i<700)continue
  const f=s.slice()
  if(field){
   for(let l=48;l<64;l+=4)f[l+1]-=terrain(s[1]+Math.sin(s[3])*f[l]+Math.cos(s[3])*f[l+2],s[2]+Math.cos(s[3])*f[l]-Math.sin(s[3])*f[l+2])-s[33]
   f[1]=level[0];f[2]=level[1];f[33]=terrain(level[0],level[1])
  }
  actor.pose(f,s[0]/120,0,Infinity,false,0,0,undefined,revision);out.push(measure(actor,f,far))
 }
 return out
}

// One fence of the schooling round, from three strides before to two after.
export function jump(index=3){
 const run=new Run(wasm,schooling,0,0,0,0,undefined,{version:revision??21}),s=run.s,out:Sample[]=[],actor=actors[0];let far=0,launch=0
 const all:{f:Float32Array,far:number,land:number,prep:number,lean:number,look:{eye:number,head:number},shoes:number[]}[]=[]
 for(let i=0;i<7000&&!run.finished;i++){
  const cmd=empty();cmd[6]=0;if(i<3)cmd[5]=1
  run.step(cmd,e=>{if(e.type===3&&e.index===index)launch=s[0]})
  far+=s[4]/120;all.push({f:s.slice(),far,land:run.landingAt(),prep:run.prepared,lean:run.leanAt(),look:run.lookAt(),shoes:run.shoesAt()})
  if(launch&&s[0]>launch+230)break
 }
 for(const q of all.filter(q=>q.f[0]>launch-170)){
  actor.pose(q.f,q.f[0]/120,0,q.land,false,q.prep,q.lean,q.look,run.rec.version,q.shoes);out.push(measure(actor,q.f,q.far))
 }
 const g=schooling.g[index],q=all.find(q=>q.f[0]===launch)!.f
 // Distance along the ride at which the front rail stands.
 const rail=all.find(q=>q.f[0]===launch)!.far+Math.hypot(g.p[0]-q[1],g.p[1]-q[2])
 return {out,launch,rail,height:g.h,spread:g.l}
}

// What has been measured on real horses: [low, high, source]. The letters are the
// list of sources in docs/gaits.md, where it says what of each paper was read.
// A mean with its deviation stands here as mean - deviation to mean + deviation.
type Known=[number,number,string]
export const REAL:Record<string,Record<string,Known>>={
 walk:{roll:[8.5,10.5,'G'],yaw:[7.7,9.7,'G'],bend:[10.5,13.5,'G'],pelvisTip:[6,8,'G'],loinAcross:[30,33,'O'],time:[1.2,1.4,'C'],foreDuty:[62,68,'C'],air:[0,0,'C'],trunk:[4,8,'A'],neckTurn:[10,18,'A'],headTurn:[4,10,'A'],neck:[7,13,'A'],face:[5,13,'A'],withers:[3.3,8,'A C'],croup:[7.9,12,'A C'],head:[8,16,'A C'],foreFetlock:[53,63,'D'],hindFetlock:[54,67,'D']},
 trot:{roll:[5.9,12.9,'N'],yaw:[3.1,6.6,'N'],bend:[6,8.6,'G N'],pelvisTip:[5,10.5,'N'],loinAcross:[20,24,'O'],time:[.74,.82,'C'],foreDuty:[46,52,'C'],hindDuty:[37,43,'C'],air:[0,10,'C'],trunk:[1,3,'A'],neckTurn:[3,7,'A'],neck:[2,6,'A'],face:[3,7,'A'],withers:[8,10,'A C'],croup:[8,10,'A C'],head:[7,11,'A C'],foreFetlock:[76,89,'D'],hindFetlock:[84,94,'D']},
 canter:{roll:[7,9.5,'G'],yaw:[5.2,7.2,'G'],bend:[8,10.6,'G'],swing:[5.5,8,'G'],time:[.55,.61,'B E'],foreDuty:[38,43,'B E'],hindDuty:[38,43,'B E'],trunk:[7,9,'A'],pelvis:[15,16,'G'],neckTurn:[8,16,'A'],headTurn:[8,14,'A'],neck:[5,11,'A'],face:[6,14,'A'],withers:[13,23,'A'],croup:[16,24,'A'],head:[18,28,'A'],knee:[80,96,'F']},
 'fast canter':{time:[.53,.56,'E'],foreDuty:[30,32,'E'],hindDuty:[30,32,'E'],trunk:[9,12,'I'],back:[7,9,'H'],withers:[17,20,'I']},
 gallop:{time:[.49,.52,'E'],foreDuty:[25,28,'E'],hindDuty:[26,29,'E'],trunk:[12,15,'I'],withers:[14,18,'I']}
}
const range=(v:number[])=>Math.max(...v)-Math.min(...v),mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length
export type Result={speed:number,rate:number,stride:number,time:number,lead:number,order:{foot:string,at:number,contact:number,duty:number,slip:number,sink:number,float:number}[],air:number,split:number,joints:Record<string,{low:number,high:number,range:number,at:number}[]>,trunk:number,trunkUp:number,pelvis:number,back:number,neck:number,neckTurn:number,face:number,headTurn:number,withers:number,croup:number,head:number,headLow:number,withersLow:number,reach:number[][],rear:Record<string,number>,jerk:{joint:string,deg:number,tick:number}}
// Whole strides from the footfalls of the first foot that lands after the suspension.
export function study(all:Sample[]):Result{
 const n=all.length,starts:number[][]=LEGS.map((_,i)=>all.flatMap((q,k)=>k&&q.mask>>i&1&&!(all[k-1].mask>>i&1)?[k]:[]))
 const canter=all[0].speed>4.4,first=canter?all[0].lead>0?0:2:0
 const from=starts[first][0],to=starts[first].at(-1)!,strides=starts[first].length-1,one=(to-from)/strides,cut=all.slice(from,to)
 const time=one/120,speed=mean(cut.map(q=>q.speed))
 const order=LEGS.map((_,i)=>{
  const k=starts[i].find(k=>k>=from)!;let end=k;while(end<n&&all[end].mask>>i&1)end++
  const stand=all.slice(k,end)
  // The sole may roll over the toe, so follow the edge that is lowest at the time.
  let slip=0
  for(const e of [0,1,2,3]){const f=stand.filter(q=>q.sole[i][e].y<.012);if(f.length>1)slip=Math.max(slip,range(f.map(q=>q.sole[i][e].x)),range(f.map(q=>q.sole[i][e].z)))}
  const low=stand.map(q=>Math.min(...q.sole[i].map(p=>p.y)))
  return {foot:FEET[i],i,at:((k-from)/one)%1,contact:stand.length/120,duty:stand.length/one,slip,sink:Math.min(...low),float:Math.max(...low)}
 }).sort((a,b)=>a.at-b.at)
 const joints:Result['joints']={}
 LEGS.forEach((_,i)=>JOINTS[i%2].forEach((name,j)=>{
  const v=cut.map(q=>q.joints[i][j]),low=Math.min(...v),high=Math.max(...v)
  ;(joints[name]??=[]).push({low,high,range:high-low,at:cut[v.indexOf(high)].tick-cut[0].tick})
 }))
 let jerk={joint:'',deg:0,tick:0}
 for(let k=from+2;k<to;k++)LEGS.forEach((leg,i)=>all[k].joints[i].forEach((v,j)=>{const d=Math.abs(v-all[k-2].joints[i][j]);if(d>jerk.deg)jerk={joint:leg+' '+JOINTS[i%2][j],deg:d,tick:all[k].tick}}))
 const air=cut.filter(q=>!q.mask).length/cut.length,at=(f:(q:Sample)=>number,low=false)=>{const v=cut.slice(0,Math.round(one)).map(f);return v.indexOf(low?Math.min(...v):Math.max(...v))/one}
 const g=(f:(q:Sample)=>number)=>range(cut.map(f))
 return {speed,rate:1/time,stride:speed*time,time,lead:all[0].lead,order,air,split:canter?0:Math.max(...[[0,3],[1,2]].map(p=>{const [a,b]=p.map(i=>order.find(o=>o.i===i)!.at);return Math.abs(a-b)})),joints,trunk:g(q=>q.trunk),trunkUp:at(q=>q.trunk),pelvis:g(q=>q.pelvis),back:g(q=>q.pelvis-q.trunk),neck:g(q=>q.neck),neckTurn:g(q=>q.neck-q.trunk),face:g(q=>q.face),headTurn:g(q=>q.face-q.neck),withers:g(q=>q.withers),croup:g(q=>q.croup),head:g(q=>q.head),
  headLow:at(q=>q.head,true),withersLow:at(q=>q.withers,true),reach:LEGS.map((_,i)=>[Math.min(...cut.map(q=>q.reach[i])),Math.max(...cut.map(q=>q.reach[i]))]),jerk,
  // Hip points: how far the left one stands above the right one, there and back.
  rear:{roll:g(q=>q.rear.roll),rollRight:at(q=>q.rear.roll),yaw:g(q=>q.rear.yaw),bend:g(q=>q.rear.bend),whole:g(q=>q.rear.whole),swing:g(q=>q.rear.swing),ribs:g(q=>q.rear.ribs)*1000,loinAcross:g(q=>q.rear.loin)*1000,croupAcross:g(q=>q.rear.croup)*1000,hips:g(q=>q.rear.hips[0]-q.rear.hips[1])*1000,
   hocks:mean(cut.map(q=>q.rear.hocks[1]-q.rear.hocks[0]))*1000,toes:mean(cut.map(q=>q.rear.toes[1]-q.rear.toes[0]))*1000}}
}

// What a jump looks like from the outside: distances from the rail, times and
// the fold of the legs. The rail stands where the simulation put the fence.
export function leap(j:ReturnType<typeof jump>){
 const {out,launch,rail,height,spread}=j,k0=out.findIndex(q=>q.tick>=launch),n=out.length
 // On the ground means that the skin of the hoof is there, whatever the state says.
 const low=(q:Sample,i:number)=>Math.min(...q.sole[i].map(p=>p.y))<.018
 // The second hind foot comes down up to a tenth of a second after the first.
 const off=LEGS.map((_,i)=>{let k=k0;if(i%2===0)while(k<k0+14&&!low(out[k],i))k++;while(k<n&&low(out[k],i))k++;return k})
 const on=LEGS.map((_,i)=>{let k=Math.max(off[i],k0+40);while(k<n&&!low(out[k],i))k++;return k})
 const leave=Math.max(off[0],off[2]),land=Math.min(on[1],on[3]),fly=out.slice(leave,land)
 const toe=(k:number,i:number)=>out[k].sole[i][0].x,over=(i:number)=>{const v=out.slice(leave,land),q=v.reduce((a,b)=>Math.abs(b.sole[i][0].x-rail)<Math.abs(a.sole[i][0].x-rail)?b:a);return Math.min(...q.sole[i].map(p=>p.y))-height}
 const stands=[0,2].map(i=>{let a=off[i];while(a>0&&low(out[a-1],i))a--;return (off[i]-a)/120})
 const f=(name:string,at:(q:Sample)=>number)=>({name,low:Math.min(...fly.map(at)),high:Math.max(...fly.map(at))})
 const speed=(k:number,g:(q:Sample)=>number)=>(g(out[k+1])-g(out[k-1]))*60
 const top=fly.reduce((a,b)=>b.withers>a.withers?b:a)
 let jerk={joint:'',deg:0,tick:0}
 for(let k=2;k<n;k++)LEGS.forEach((leg,i)=>out[k].joints[i].forEach((v,q)=>{const d=Math.abs(v-out[k-2].joints[i][q]);if(d>jerk.deg)jerk={joint:leg+' '+JOINTS[i%2][q],deg:d,tick:out[k].tick-launch}}))
 return {height,spread,flight:(land-leave)/120,all:(land-k0)/120,push:stands,takeOff:rail-Math.max(toe(leave-1,0),toe(leave-1,2)),landing:Math.min(toe(land,1),toe(land,3))-rail-spread,
  forward:speed(leave,q=>q.far),up:speed(leave,q=>q.middle),peak:(top.far-rail),trunkUp:Math.max(...out.slice(k0-20,land).map(q=>q.trunk)),trunkDown:Math.min(...out.slice(k0,land+20).map(q=>q.trunk)),
  order:LEGS.map((_,i)=>({foot:FEET[i],at:(on[i]-land)/120})).sort((a,b)=>a.at-b.at),over:LEGS.map((_,i)=>({foot:FEET[i],clear:over(i)})),
  bend:[f('knee, left',q=>q.joints[1][2]),f('knee, right',q=>q.joints[3][2]),f('elbow, left',q=>q.joints[1][1]),f('elbow, right',q=>q.joints[3][1]),f('hock, left',q=>q.joints[0][2]),f('hock, right',q=>q.joints[2][2]),f('stifle, left',q=>q.joints[0][1]),f('back',q=>q.pelvis-q.trunk),f('neck',q=>q.neck-q.trunk)],jerk}
}

// The gaits that are measured, with the pace that the rider asks for.
export const RIDES:Record<string,[number,number]>={walk:[1,0],trot:[2,0],canter:[3,-.127],'fast canter':[3,.76],gallop:[4,0]}
const STRAIGHT=162 // the knee of the standing horse in our skeleton
const f1=(x:number)=>x.toFixed(1),f2=(x:number)=>x.toFixed(2)
// One line: ours, the real range, and how far outside of it we are.
export function line(name:string,key:string,value:number,unit:string,digits=1,note=''){
 const known=REAL[name]?.[key],[a,b]=known??[0,0],over=known?value<a?value-a:value>b?value-b:0:0,show=(x:number)=>x.toFixed(digits)
 return `${show(value).padStart(7)} ${unit.padEnd(3)}${known?` real ${a===b?show(a):show(a)+' to '+show(b)}`.padEnd(20)+` ${known[2].padEnd(4)}${Math.abs(over)<.5*10**-digits?'ok':(over>0?'+':'')+show(over)}`:''}${note?'   '+note:''}`
}
export function print(name:string,r:Result){
 const put=(label:string,key:string,value:number,unit:string,digits=1,note='')=>console.log('  '+label.padEnd(26)+line(name,key,value,unit,digits,note))
 const legs=(fore:number)=>r.order.filter(o=>o.i%2===fore),most=(v:{range:number}[])=>Math.max(...v.map(q=>q.range))
 console.log(`\n${name.toUpperCase()}  ${f2(r.speed)} m/s = ${Math.round(r.speed*60)} m/min   stride ${f2(r.stride)} m${r.speed>4.4?'   lead '+(r.lead>0?'right':'left'):''}`)
 console.log(`  ${r.order.map(o=>`${o.foot} ${f2(o.at)}`).join('   ')}   slips at most ${f1(Math.max(...r.order.map(o=>o.slip))*1000)} mm   soles ${f1(Math.min(...r.order.map(o=>o.sink))*1000)} to ${f1(Math.max(...r.order.map(o=>o.float))*1000)} mm up`)
 put('stride','time',r.time,'s',2)
 put('forefoot stands','foreDuty',100*mean(legs(1).map(o=>o.duty)),'%',0,Math.round(1000*mean(legs(1).map(o=>o.contact)))+' ms')
 put('hind foot stands','hindDuty',100*mean(legs(0).map(o=>o.duty)),'%',0,Math.round(1000*mean(legs(0).map(o=>o.contact)))+' ms')
 put('all four in the air','air',100*r.air,'%',0)
 put('trunk tilts','trunk',r.trunk,'°',1,'highest in front at '+f2(r.trunkUp))
 put('pelvis tilts','pelvis',r.pelvis,'°')
 put('pelvis against trunk','back',r.back,'°')
 put('neck against trunk','neckTurn',r.neckTurn,'°')
 put('neck tilts','neck',r.neck,'°')
 put('head against neck','headTurn',r.headTurn,'°')
 put('head tilts','face',r.face,'°')
 put('withers up and down','withers',r.withers*100,'cm',1,'lowest at '+f2(r.withersLow))
 put('croup up and down','croup',r.croup*100,'cm')
 put('poll up and down','head',r.head*100,'cm',1,'lowest at '+f2(r.headLow))
 put('pelvis rolls','roll',r.rear.roll,'°',1,'right side lowest at '+f2(r.rear.rollRight)+', hip points '+Math.round(r.rear.hips)+' mm up and down against each other')
 put('pelvis turns','yaw',r.rear.yaw,'°')
 put('pelvis tips on the trunk','pelvisTip',r.back,'°')
 put('back bends sideways','bend',r.rear.bend,'°',1,'ribs '+Math.round(r.rear.ribs)+' mm out and back, '+r.rear.whole.toFixed(1)+' ° from the shoulders to the pelvis')
 put('body swings','swing',r.rear.swing,'°',1,'croup '+Math.round(r.rear.croupAcross)+' mm across')
 put('loin against croup','loinAcross',r.rear.loinAcross,'mm',0,'hocks '+Math.round(r.rear.hocks)+' mm apart, hind feet '+Math.round(r.rear.toes)+' mm')
 put('fore fetlock moves','foreFetlock',most(r.joints['fore fetlock']),'°',0)
 put('hind fetlock moves','hindFetlock',most(r.joints['hind fetlock']),'°',0)
 // A straight foreleg reads STRAIGHT in our skeleton, 180 in the laboratory.
 put('knee folds by','knee',STRAIGHT-Math.min(...r.joints.knee.map(q=>q.low)),'°',0)
 for(const [j,v] of Object.entries(r.joints))console.log(`  ${j.padEnd(13)} ${v.map(q=>`${Math.round(q.low)} to ${Math.round(q.high)}, range ${Math.round(q.range)}`).join('   |   ')}`)
 console.log(`  biggest turn of a joint in 1/60 s: ${f1(r.jerk.deg)}° ${r.jerk.joint}`)
}

if(process.argv[1]?.endsWith('gaits.ts')){
 const want=process.argv.slice(2),t0=Date.now(),out:Record<string,unknown>={}
 for(const [name,[g,p]] of Object.entries(RIDES))if(!want.length||want.includes(name)){const all=flat(g,p),r=study(all);print(name,r);out[name]={result:r,curve:all}}
 for(const [name,i] of [['jump',3],['oxer',2]] as const)if(!want.length||want.includes(name)){
  const j=jump(i),r=leap(j);out[name]={result:r,curve:j.out}
  console.log(`\n${name.toUpperCase()}  ${f2(r.height)} m high, ${f2(r.spread)} m wide   leaves ${f2(r.takeOff)} m before the rail, lands ${f2(r.landing)} m behind it`)
  console.log(`  hind feet push ${r.push.map(t=>Math.round(t*1000)).join(' and ')} ms   in the air ${f2(r.flight)} s   ${f1(r.forward)} m/s forward, ${f1(r.up)} m/s up   highest ${f2(r.peak)} m behind the rail`)
  console.log(`  trunk from ${f1(r.trunkUp)}° up to ${f1(-r.trunkDown)}° down   lands ${r.order.map(o=>`${o.foot} ${Math.round(o.at*1000)}`).join(', ')} ms`)
  console.log(`  over the rail: ${r.over.map(o=>`${o.foot} ${Math.round(o.clear*100)}`).join(', ')} cm`)
  console.log(`  in the air: ${r.bend.map(b=>`${b.name} ${Math.round(b.low)} to ${Math.round(b.high)}`).join('   ')}`)
  console.log(`  biggest turn of a joint in 1/60 s: ${f1(r.jerk.deg)}° ${r.jerk.joint}, tick ${r.jerk.tick}`)
 }
 console.log(`\n${((Date.now()-t0)/1000).toFixed(1)} s`)
 if(process.env.JSON)writeFileSync(process.env.JSON,JSON.stringify(out))
}

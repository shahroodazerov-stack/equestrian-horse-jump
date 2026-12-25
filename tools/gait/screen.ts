// What of the horse moves in the picture itself. A round is ridden, the lens of the game (Follow) goes with it, and each point of him is
// counted where it stands on a screen of 1920 by 1080: how high croup, dock, poll and helmet stand on a long stride, on a short one, in a
// turn and before a fence, and how far they go in one stride. A form of twenty degrees that is five lines here is not there for a player.
//   npx tsx tools/gait/screen.ts '{"site":12,"seed":3,"horse":3}'
// tall is the height of his course, off:true leaves out what is his own of the pace (study in pace-change.ts), fence:1 adds the way to a fence.
import * as T from 'three'
import {mare} from '../../tests/rig-canvas'
import {follow} from '../../web/horse/life'
import {pointAt} from '../../web/horse/rig-points'
import {study} from '../../web/horse/pace-change'
import {styles} from '../../web/horse/style-table'
import {empty} from '../../web/sim'
import {cameraman,type Take} from '../../web/view/cameras'
import {ridden} from '../shoot/scripted'
const {pair}=await import('../../web/pair'),o={site:12,seed:3,horse:3,tall:140,off:false,...JSON.parse(process.argv[2]??'{}')}
study.off=o.off
const run=ridden({rider:'good',...o}),actor=pair(await mare(true),0,run.course.mode,true,run.course),end=run.rec.ticks-10;actor.way.manner=styles[o.horse]
const eye=new T.PerspectiveCamera(47,16/9,.05,2000),crew=cameraman(eye,()=>({blur:1,shake:.6,speed:1,depth:1,side:0}))
type Look={p:Record<string,[number,number]>,v:number,turn:number,left:number,land:number,phase:number,lead:number}
const looks:Look[]=[],at=new T.Vector3(),names=['croup','dock','hipL','hipR','poll','withers','hindHoofL','hindHoofR'] as const
let land=-999;run.seek(600)
for(let t=600;t<end;t++){
 if(run.s[0]!==t)t-run.s[0]===1?run.step(empty()):run.seek(t)
 const s=run.s,look=run.lookAt()
 follow(actor.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps,start:run.rec.start},s,s[0]/120,run.leanAt())
 if(s[19]>=0)land=t
 actor.pose(s,t/120,0,run.landingAt(),false,run.prepared,run.leanAt(),look,run.rec.version,run.shoesAt())
 const {pos,target,fov,lens}=crew.frame(run.course,actor,{s,dt:1/120,time:t/120,cam:0,comfort:false,dist:6.1,fov:47,bottomInset:0,touchdown:run.sinceTouchdown(),hindLens:false,turn:s[32],look} as Take)
 if(t%3)continue
 eye.position.copy(pos);eye.lookAt(target);eye.rotateZ(lens.roll);eye.fov=fov;eye.updateProjectionMatrix();eye.updateMatrixWorld();actor.root.updateMatrixWorld(true)
 const on=(v:T.Vector3):[number,number]=>{v.project(eye);return [960*(1+v.x),540*(1+v.y)]},p:Look['p']={}
 for(const n of names)p[n]=on(pointAt(actor.horse.skeleton,n,at))
 p.helmet=on(at.copy(actor.face.position).applyMatrix4(actor.root.matrixWorld))
 if(s[19]<0&&s[6]>=3)looks.push({p,v:s[4],turn:s[32],left:s[24]>=0?s[136]:-1,land:(t-land)/120,phase:s[7],lead:s[8]})
}
// Whole strides.
const strides:Look[][]=[];let one:Look[]=[]
for(const q of looks){if(one.length&&q.phase<one.at(-1)!.phase-.4){if(one.length>14&&one[0].phase<.12&&one.at(-1)!.phase>.88)strides.push(one);one=[]}one.push(q)}
const mean=(l:readonly number[])=>l.reduce((a,b)=>a+b,0)/l.length,of=(l:Look[],f:(q:Look)=>number)=>mean(l.map(f)),span=(l:Look[],f:(q:Look)=>number)=>{const v=l.map(f),on=(v.at(-1)!-v[0])/(v.length-1),w=v.map((x,i)=>x-on*i);return Math.max(...w)-Math.min(...w)}
const v=(l:Look[])=>of(l,q=>q.v),turn=(l:Look[])=>of(l,q=>q.turn),free=(l:Look[])=>l.every(q=>(q.left<0||q.left>2.2)&&q.land>1),tilt=(q:Look)=>Math.atan2(q.p.hipL[1]-q.p.hipR[1],q.p.hipR[0]-q.p.hipL[0])*180/Math.PI
const kinds:Record<string,(l:Look[])=>boolean>={
 'long':l=>free(l)&&Math.abs(turn(l))<.2&&v(l)>6.2,'middle':l=>free(l)&&Math.abs(turn(l))<.2&&v(l)<=6.2&&v(l)>=5.5,'short':l=>free(l)&&Math.abs(turn(l))<.2&&v(l)<5.5,
 'turn left':l=>free(l)&&turn(l)<-.45,'turn right':l=>free(l)&&turn(l)>.45,
 'two strides before':l=>l[0].left>=1.2&&l[0].left<2.2,'last stride':l=>l[0].left>=0&&l[0].left<1.2,'first stride after':l=>l[0].land<.3
}
console.log('Lines of 1080, up from the lower edge. Where it stands / how far it goes in one stride'.padEnd(20))
console.log('                     n    '+['croup','dock','poll','helmet','withers'].map(n=>n.padStart(13)).join('')+'  poll over croup   croup, sideways   hips tilt, mean and swing')
for(const [name,is] of Object.entries(kinds)){
 const l=strides.filter(is);if(!l.length)continue
 console.log(name.padEnd(20),String(l.length).padStart(3),'  '+['croup','dock','poll','helmet','withers'].map(n=>(mean(l.map(q=>of(q,x=>x.p[n][1]))).toFixed(0)+' / '+mean(l.map(q=>span(q,x=>x.p[n][1]))).toFixed(0)).padStart(13)).join(''),
  mean(l.map(q=>of(q,x=>x.p.poll[1]-x.p.croup[1]))).toFixed(0).padStart(10),(mean(l.map(q=>of(q,x=>x.p.croup[0]))).toFixed(0)+' / '+mean(l.map(q=>span(q,x=>x.p.croup[0]))).toFixed(0)).padStart(20),(mean(l.map(q=>of(q,tilt))).toFixed(1)+'° / '+mean(l.map(q=>span(q,tilt))).toFixed(1)+'°').padStart(20))
}
// The way to the fence, by how many strides are left until the take-off.
if(o.fence){
 const near=looks.filter(q=>q.left>=0&&q.left<2.6&&q.land>.6)
 for(const n of ['croup','withers','poll','helmet'])console.log(n.padEnd(9),Array.from({length:26},(_,i)=>{const l=near.filter(q=>Math.floor(q.left*10)===25-i);return l.length?of(l,q=>q.p[n][1]).toFixed(0).padStart(5):'    .'}).join(''))
}

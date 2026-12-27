// The view from the saddle with the real pose of horse and rider: what he sees of hands,
// neck and horizon in each stride, over a fence, at the landing and when a rail is touched.
import assert from 'node:assert/strict'
import {saddle} from '../../web/view/saddle'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {visit,tracks} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {packAssists} from '../../content/ride-events'
import {Run} from '../../web/run'
import {balance} from '../../web/equitation'
import type {Blow} from '../../web/feel'
import {coreFile,newest} from '../../web/riding-core'
import type {RideEvent} from '../../web/sim'
import {cameraman,type Take} from '../../web/view/cameras'
import {headless} from '../../web/saddle-view'
import {Rider,skills} from '../../tools/riding/players'
import {sampleGround} from '../../tools/riding/sample'
const {pair}=await import('../../web/pair')
const course=visit(tracks[3],5,0,false),version=newest(course.mode),skill=skills.good
const run=new Run(new WebAssembly.Module(readFileSync('public/'+coreFile(version))),course,0,packAssists(skill.help),0,3,undefined,{version,mount:neutral,ground:sampleGround(course)}),rider=new Rider(course,skill,1)
const actor=pair(await mare(true),0,course.mode,true,course),events:RideEvent[]=[]
type Moment={s:Float32Array,down:number,turn:number,look:{head:number,eye:number},face:T.Vector3,hands:T.Vector3[],arms:T.Vector3[],cloth:T.Vector3[],poll:T.Vector3}
const ride:Moment[]=[];actor.root.userData.eyes=true
// The front edge of the saddle cloth where it lies over the withers.
const cloth=actor.root.getObjectByName('Tack cloth') as T.SkinnedMesh,on=cloth.geometry.attributes.position,edge=Array.from({length:on.count},(_,i)=>i).filter(i=>on.getX(i)>.395&&Math.abs(on.getZ(i))<.09).filter((_,i,l)=>!(i%Math.ceil(l.length/16)))
const rim=()=>(actor.root.updateMatrixWorld(true),edge).map(i=>{const v=new T.Vector3();cloth.getVertexPosition(i,v);return actor.root.worldToLocal(cloth.localToWorld(v))})
// Until he has touched a rail, which this rider does sooner or later.
while(!run.finished&&(run.s[0]<2700||!events.some(e=>e.type===5&&e.tick<run.s[0]-240))){
 run.step(rider.ride(run.s),e=>events.push(e))
 const s=run.s,down=run.sinceTouchdown(),turn=run.leanAt(s),look=run.lookAt(s)
 // The hands he sees are made for his own eyes, as the game asks for it with this lens (web/scene.ts).
 actor.root.userData.eyes=1
 actor.pose(s,s[0]/120,0,down,false,run.prepared,turn,look,version,run.shoesAt(s))
 ride.push({s:s.slice(),down,turn,look,face:actor.face.position.clone(),hands:actor.limbs.map(l=>l.hand.position.clone()),arms:actor.limbs.map(l=>l.arm.position.clone()),cloth:rim(),poll:new T.Vector3(1.08,1.969,0).applyMatrix4(actor.head.matrix)})
}
// Places in the picture from the top, in percent of its height.
// ends: how far a shoulder, where a sleeve is closed, stands inside from the lower edge.
type Shot={t:number,cloth:number,ends:number,eye:number,back:number,hand:number,poll:number,sky:number,roll:number}
function film(o:{shake?:number,knocks?:readonly Blow[],comfort?:boolean,with?:Record<number,number>}={}):Shot[]{
 const camera=new T.PerspectiveCamera(47,16/9,.05,2000),crew=cameraman(camera,()=>({blur:1,shake:o.shake??.6,speed:1,depth:1,side:0})),root=new T.Object3D()
 return ride.map(m=>{
  const s=m.s.slice();for(const k in o.with)s[k]=o.with[k]
  root.position.set(s[1],s[33],-s[2]);root.rotation.y=Math.PI/2-s[3];root.updateMatrixWorld()
  const {pos,target,fov,lens}=crew.frame(course,{face:{position:m.face},limbs:m.hands.map((position,i)=>({hand:{position},arm:{position:m.arms[i]}})),root,way:{told:{events:o.knocks??events}}} as any,{s,dt:1/120,time:s[0]/120,cam:2,comfort:!!o.comfort,dist:6.1,fov:47,bottomInset:0,touchdown:m.down,hindLens:false,turn:m.turn,look:m.look} as Take)
  const e=camera.clone();e.position.copy(pos);e.lookAt(target);e.rotateZ(lens.roll);e.fov=fov;e.updateProjectionMatrix();e.updateMatrixWorld()
  const ends=Math.max(0,...m.arms.map(a=>{const q=a.clone().applyMatrix4(root.matrixWorld),ahead=q.clone().applyMatrix4(e.matrixWorldInverse).z<0;q.project(e);return ahead&&Math.abs(q.x)<1?50+50*q.y:0}))
  const y=(p:T.Vector3)=>50-50*p.applyMatrix4(root.matrixWorld).project(e).y
  return {t:s[0],ends,cloth:Math.min(...m.cloth.map(c=>y(c.clone()))),eye:pos.y-s[33],back:-root.worldToLocal(pos.clone()).x,hand:Math.max(...m.hands.map(h=>y(h.clone()))),poll:y(m.poll.clone()),sky:50-50*new T.Vector3(pos.x+1e5*Math.sin(s[3]),pos.y,pos.z-1e5*Math.cos(s[3])).project(e).y,roll:lens.roll*180/Math.PI}
 })
}
// He sits as close over the withers as the eyes in films from a helmet: the neck grows out of the lower edge and the head of the horse
// stands in the upper half of the picture. (Until 25 December the front of the saddle cloth had to be seen in it. In no film it is, and for
// it the eyes were so far back that the neck was a post.) How wide the neck is, saddle-neck.test.ts measures. However low the
// hands go and however high the neck comes up, no sleeve is seen to end: both are closed at the shoulder, behind him it would show.
for(const comfort of [false,true]){
 const shots=film({comfort}),share=(f:(q:Shot)=>boolean)=>shots.filter(f).length/shots.length,ends=Math.max(...shots.map(q=>q.ends))
 console.log((comfort?'reduced motion: ':'')+'the cloth is in the picture for',(100*share(q=>q.cloth<100)).toFixed(1)+'% of the round, the end of a sleeve for',(100*share(q=>q.ends>0)).toFixed(1)+'%, at most',ends.toFixed(1)+'% high; the lens is at most',Math.max(...shots.map(q=>q.back)).toFixed(2),'m behind the middle of the horse')
 console.log('the poll stands from',...[.02,.5,.98].map(k=>shots.map(q=>q.poll).sort((a,b)=>a-b)[Math.floor(k*(shots.length-1))].toFixed(0)),'% from the top');assert(share(q=>q.poll>8&&q.poll<68)>.95&&Math.max(...shots.map(q=>q.back))<.15,'one sits on somebody');assert(share(q=>q.ends>0)<.01&&ends<8,'no sleeve ends in the picture')
}
const now=film(),span=(l:number[])=>Math.max(...l)-Math.min(...l)
// Straight canter away from the fences, stride by stride.
const calm:number[][]=[];for(let i=0,from=-1;i<ride.length;i++){
 const {s,down}=ride[i],fine=s[6]>=3&&s[19]<0&&down>.8&&Math.abs(s[32])<.35&&!(s[20]>=0&&s[21]<7)
 if(!fine)from=-1;else if(i&&s[7]<ride[i-1].s[7]){if(from>=0)calm.push([from,i]);from=i}
}
assert(calm.length>4,'strides to look at: '+calm.length)
const mean=(shots:Shot[],k:keyof Shot)=>calm.reduce((a,[f,t])=>a+span(shots.slice(f,t).map(q=>q[k])),0)/calm.length
console.log('a stride: the eyes',(100*mean(now,'eye')).toFixed(1),'cm up and down, the neck',mean(now,'poll').toFixed(1),'% of the picture, the horizon',mean(now,'sky').toFixed(1),'%, tilt',mean(now,'roll').toFixed(2),'degrees, in',calm.length,'strides')
// Which strides are quiet depends on the ride: straight on they are 9 to 10 cm, after a turn up to 12, on 25 and on 26 alike.
assert(mean(now,'eye')>.04&&mean(now,'eye')<.125);assert(mean(now,'poll')>3.5*mean(now,'sky'),'the neck works in front of a quiet horizon');assert(mean(now,'roll')<1)
// He comes down on the outside hind foot and is highest when the last foreleg has left the ground.
let top=0,low=0;for(const [f,t] of calm){const l=now.slice(f,t).map(q=>q.eye);top+=ride[f+l.indexOf(Math.max(...l))].s[7]/calm.length;low+=ride[f+l.indexOf(Math.min(...l))].s[7]/calm.length}
console.log('highest at',top.toFixed(2),'of the stride, lowest at',low.toFixed(2));assert(top>.68&&top<1&&low>.1&&low<.45)
// A landing goes through the knees, and the hands stay in the picture.
let jumps=0
for(const e of events.filter(e=>e.type===12)){
 const i=ride.findIndex(m=>m.s[0]===e.tick);if(i<0||i+90>ride.length)continue;jumps++
 const shots=now.slice(i-45,i+72),lowest=Math.max(...shots.map(q=>q.hand)),after=now.slice(i,i+72).map(q=>q.eye),at=after.indexOf(Math.min(...after))
 console.log('landing',e.tick+': the hands are at most',lowest.toFixed(0)+'% down, the eyes are lowest after',(at/120).toFixed(2),'s at',Math.min(...after).toFixed(2),'m and come up to',Math.max(...after.slice(at)).toFixed(2))
 assert(lowest<102,'the fists stay in the picture, a fist is eight percent high');assert(at>14&&at<50&&Math.max(...after.slice(at))-after[at]>.08,'down and up again')
}
assert(jumps>=4)
// As he lands the height of the horse is counted anew, and in a combination the knees still give from one landing when he takes
// off again. Both once stopped the eyes for a picture in the middle of coming down: 1.2 cm more or less from one tick to the
// next. What the horse does to them is a quarter of that.
const kick=now.map((q,i)=>i>1?Math.abs(q.eye-2*now[i-1].eye+now[i-2].eye):0),worst=kick.indexOf(Math.max(...kick))
console.log('the hardest push of the eyes',(100*kick[worst]).toFixed(2),'cm in a tick, at',now[worst].t);assert(kick[worst]<.0055)
// A hoof on a rail: a tenth of a second, then nothing, and the same again in a replay.
// The good rider clears every rail on riding 30. Then a hoof is laid on one at the top of his last jump.
const top_=events.filter(e=>e.type===12).at(-1)!.tick-30,touched:readonly Blow[]=events.some(e=>e.type===5)?events.filter(e=>e.type===5):[{type:5,tick:top_,value:.03,limb:1}]
const quiet=film({knocks:[]}),hit=film({knocks:touched}),felt=hit.filter((q,i)=>q.eye!==quiet[i].eye||q.roll!==quiet[i].roll).map(q=>q.t)
console.log('touched at',touched.map(e=>e.tick).join(),'felt from',felt[0],'to',felt.at(-1))
assert(touched.length&&felt.length&&felt.every(t=>touched.some(e=>t>=e.tick&&t<e.tick+13)))
film({knocks:touched}).forEach((q,i)=>assert.deepEqual(q,hit[i]))
// In a turn the horizon takes a third of his lean at most, and leans with him. Below six degrees he may already be upright again while the lens still follows.
let most=0;now.forEach((q,i)=>{const {s}=ride[i],lean=balance(s[4],s[32],0,s[19]<0?0:1,s[13]).roll*180/Math.PI;if(Math.abs(lean)>6)most=Math.max(most,Math.abs(q.roll/lean))});console.log('largest share of the lean',most.toFixed(2));assert(most<.45)
// What newer riding tells of the pair. His weight, the forehand, a horse that pulls.
const eye=(o:Record<number,number>)=>film({with:o}),far=(a:Shot[],k:keyof Shot)=>Math.max(...calm.flatMap(([f,t])=>a.slice(f,t).map((q,i)=>Math.abs(q[k]-now[f+i][k]))))
assert(far(eye({160:1}),'eye')>.03&&far(eye({162:1}),'sky')>.8&&far(eye({164:1}),'poll')>.5&&far(eye({163:1}),'eye')<1e-9)
// The setting takes the stride out of the picture, and reduced motion everything.
const none=film({shake:0}),some=film({shake:.3}),still=film({comfort:true})
console.log('eyes up and down with the setting at none, a little, all:',[none,some,film({shake:1})].map(f=>(100*mean(f,'eye')).toFixed(1)).join(', '),'cm')
assert(mean(none,'eye')<.4*mean(now,'eye')&&mean(some,'eye')<.85*mean(now,'eye')&&none.every(q=>Math.abs(q.roll)<1e-9)&&mean(still,'eye')<.002&&still.every(q=>q.roll===0))
// In a turn the horse leans and his head goes half a metre inwards with it. The lens goes there too, within half a
// second and without a jerk: beside his head one looked across his arms and the neck stood at the edge of the picture.
for(const comfort of [false,true]){
 const sit=saddle(),side:number[]=[],{s}=ride[300]
 for(let i=0;i<240;i++){const q=s.slice();q[0]=i;side.push(sit(new T.Vector3(.1,2.4,.5*Math.min(1,i/40)),{s:q,turn:0,gaze:0,near:0,down:9,arc:-1,shake:0,speed:1,comfort,cut:!i}).side)}
 const step=Math.max(...side.slice(2).map((v,i)=>Math.abs(v-2*side[i+1]+side[i])));assert(side[100]>(comfort?.42:.48)&&side[239]>.49&&step<.0008,'he sits on the horse in a turn: '+side[100].toFixed(2)+' '+step.toFixed(5))
}
// The fleece ends under the head of the saddle and stays in his own picture. The single hairs of the net and the knot do
// not: the lens is behind the head, and they hung before the neck of the horse like a grey glass.
const fleece=actor.root.getObjectByName('Tack fleece')!,hairs=actor.rider.getObjectByName('Rider single hairs') as T.Mesh|undefined,drawn=()=>!hairs||(hairs.material as T.Material).colorWrite
headless(actor.rider,true);assert(fleece.visible);assert(!hairs||!drawn(),'no hair hangs before his eyes');headless(actor.rider,false);assert(fleece.visible&&drawn())
console.log('seat: ok')

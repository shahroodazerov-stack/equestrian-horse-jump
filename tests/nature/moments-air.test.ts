// The two moments in the air: the knots of Norfolk and the nine jets over Pratoni. The same ride shows the same, also
// after a jump into the middle of it, nobody comes too near to the rider or under the ground, and they cost what was agreed.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails} from '../../content/country'
import {tide} from '../../content/country'
import {relief} from '../../web/wild-relief'
import {wayOf} from '../../web/nature/progress'
import {murmuration,roost,flightLine,flockSize,formAt,place} from '../../web/nature/moments/murmuration'
import {tricolour,wedge} from '../../web/nature/moments/tricolour'
import type {Moment} from '../../web/nature/moments/cue'

const stage=(land:string,low:boolean)=>{
 const r=relief(trails.find(c=>c.land===land)!)!,root=new T.Group(),way=wayOf(r),clock={value:0},plan=land==='shore'?murmuration:tricolour
 const moment=plan.raise({root,r,way,sun:new T.Vector3(-.5,.6,.4).normalize(),key:new T.Vector3(3,3,3),sky:1,clock,low})!,s=new Float32Array(64),p:[number,number,number]=[0,0,0],eye=new T.Vector3()
 const ride=(m:number,t:number)=>{way.point(m,0,p);s[0]=t*120;s[1]=p[0];s[2]=p[1];s[3]=Math.PI/2-p[2];s[4]=10.5;clock.value=t;way.follow(s);moment.step(t,s);const x=p[0]-6*Math.cos(p[2]),v=p[1]-6*Math.sin(p[2]);moment.roam!(eye.set(x,r.height(x,v)+3,-v));return p}
 const cost=()=>{let tris=0,calls=0;const see=(o:T.Object3D)=>{if(!o.visible)return;if(o instanceof T.Mesh){const g=o.geometry as T.BufferGeometry,n=(g as T.InstancedBufferGeometry).isInstancedBufferGeometry?(g as T.InstancedBufferGeometry).instanceCount:o instanceof T.InstancedMesh?o.count:1;if(n){calls++;tris+=g.index!.count/3*n}}o.children.forEach(see)};root.children.forEach(see);return {tris,calls}}
 return {r,root,way,moment,ride,cost,eye}
}
// The pace by which the frame counts back after a jump.
const pace=10.5,told=(m:Moment)=>[m.level,...m.at.toArray()]
for(const land of ['shore','lavender'])for(const low of [false,true]){
 const {ride,moment,cost,way}=stage(land,low),long=way.metres[way.metres.length-1],known=new Map<number,number[]>();let most=0,calls=0,loud=0
 for(let m=0;m<long-5;m+=2){
  ride(m,m/pace);const c=cost();most=Math.max(most,c.tris);calls=Math.max(calls,c.calls);loud=Math.max(loud,moment.level)
  assert.ok(moment.level>=0&&moment.level<=1);if(m>10&&(m<moment.from||m>moment.to)){assert.equal(c.calls,0,`${land}: nothing is drawn at ${m} m`);assert.equal(moment.level,0)}
  if(m%60===0)known.set(m,told(moment))
 }
 assert.ok(loud>.8,'it is heard: '+loud);assert.ok(most>500&&most<=(low?15000:60000),`${land} ${low?'low ':''}triangles ${most}`);assert.ok(calls<=4,'calls '+calls)
 // Into the middle of it, in any order.
 for(const m of [...known.keys()].reverse()){ride(0,1000);ride(m,m/pace);told(moment).forEach((v,i)=>assert.ok(Math.abs(v-known.get(m)![i])<.6,`${land}: a jump to ${m} m shows ${v} and not ${known.get(m)![i]}`))}
 console.log(land,low?'low':'high','most triangles',most,'calls',calls)
}
{// Every bird, twice a second, at a slow, a common and a fast gallop.
 const r=relief(trails.find(c=>c.land==='shore')!)!,way=wayOf(r),at=flightLine(),all=roost(r,flockSize(false)),o=new T.Vector3(),p:[number,number,number]=[0,0,0];assert.ok(all.length>=3000&&all.length<=6000&&flockSize(true)<=750)
 assert.deepEqual(roost(r,flockSize(false)),all);let nearest=1e9,lowest=1e9
 for(const v of [8,10.4,12])for(let t=-4;t<70;t+=.5){const f=formAt(t);way.point(703+v*t,0,p);const y=r.height(p[0],p[1])+2.7;for(let i=0;i<all.length;i+=5){place(at,all[i],f,o);const g=Math.max(tide-.1,r.height(o.x,-o.z));lowest=Math.min(lowest,o.y-g);nearest=Math.min(nearest,Math.hypot(o.x-p[0],o.y-y,o.z+p[1]))}}
 assert.ok(lowest>-.15,'under the ground: '+lowest);assert.ok(nearest>4,'too near to his head: '+nearest);console.log('nearest bird',nearest.toFixed(1),'m, lowest',lowest.toFixed(2))
}
{// The jets: clear of the rider and the hills, and clear of each other.
 const {ride,root,moment,r}=stage('lavender',false);let high=1e9,apart=1e9,over=1e9;const M=new T.Matrix4()
 for(let m=1150;m<1500;m+=2){const p=ride(m,m/pace);let mesh:T.InstancedMesh|undefined;root.traverse(o=>{if(o.name==='Jet trainers')mesh=o as T.InstancedMesh});if(!mesh!.visible||!moment.level)continue
  const at=wedge.map((_,k)=>{mesh!.getMatrixAt(k,M);return new T.Vector3().setFromMatrixPosition(M)})
  at.forEach((a,i)=>{high=Math.min(high,a.y-r.height(a.x,-a.z));over=Math.min(over,Math.hypot(a.x-p[0],a.z+p[1]));at.forEach((b,j)=>{if(j>i)apart=Math.min(apart,a.distanceTo(b))})})}
 assert.ok(high>28,'over the ground: '+high);assert.ok(apart>11.5,'from middle to middle: '+apart);assert.ok(over<45,'they come over his head: '+over);console.log('jets',high.toFixed(0),'m over the ground,',apart.toFixed(1),'m apart, pass',over.toFixed(0),'m beside him')
}

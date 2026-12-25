// The macaws of Deodoro: nobody comes too near to the rider at any pace, nobody flies into the ground, a tree or another,
// nobody hides a fence in its last forty metres, the same ride shows the same also after a jump, and all of it is counted.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails} from '../../content/country'
import {relief} from '../../web/wild-relief'
import {wayOf} from '../../web/nature/progress'
import {settle} from '../../web/wild-homes'
import {woods} from '../../web/wild'
import {begun,birdAt,flights,ipe,macaws,pace as usual,seen,timeOf} from '../../web/nature/moments/macaws'
import type {Keep,Tree} from '../../web/nature/moments/cue'
console.warn=()=>{}
const wrong=new Set<string>(),ok=(good:boolean,text:string)=>{if(!good)wrong.add(text)},sun=new T.Vector3(.553,.788,-.270),p:[number,number,number]=[0,0,0]
for(const low of [false,true]){
 const c=trails.find(t=>t.land==='jungle')!,r=relief(c)!,way=wayOf(r),root=new T.Group(),homes=settle(root,r,sun,low),keep=homes.keep as Keep[],trees=homes.trees as Tree[];macaws.claim!(r,keep,trees,low)
 const plan=woods(r,keep as never,trees as never,low),wood=plan.filter(t=>t.kind!=='scrub'&&t.h>5),clock={value:0},known=new Set(root.children)
 way.point(ipe.at,ipe.off,p);ok(wood.some(t=>Math.hypot(t.x-p[0],-t.z-p[1])<.5),'the golden tree was not planted');ok(r.near(p[0],p[1])>12,'the golden tree stands in the ride')
 const own=wood.filter(t=>Math.hypot(t.x-p[0],-t.z-p[1])>.5),all=flights(r,low),jumps=c.g.map(g=>({m:way.nearest(g.p[0],g.p[1]),x:g.p[0],v:g.p[1],w:g.w}))
 let nearest=1e9,tight=1e9,lowest=1e9,fastest=0,steep=0,trunk=1e9,who='',pair='',hid='',log=''
 for(const pace of [6,7,8.5,10,11,12])for(let t=-1;t<300/pace;t+=1/20){
  const at=begun+pace*t;if(at>seen[1])break;const u=(timeOf(t,{at})-begun)/usual,now=all.map(o=>birdAt(o,u));way.point(at,0,p);const ground=r.height(p[0],p[1]),h=p[2],eye=[p[0]-5.3*Math.cos(h),p[1]-5.3*Math.sin(h),ground+3.2]
  // The fence he rides at, if it is less than forty metres away.
  const next=jumps.find(j=>j.m>at+1&&j.m<at+40)
  now.forEach((b,i)=>{
   for(const y of [1.0,2.3]){const d=Math.hypot(b.x-p[0],b.v-p[1],b.y-ground-y);if(d<nearest){nearest=d;who=`bird ${i} at ${at.toFixed(0)} m, pace ${pace}`}}
   lowest=Math.min(lowest,b.y-r.height(b.x,b.v));fastest=Math.max(fastest,Math.hypot(b.vx,b.vv,b.vy));steep=Math.max(steep,Math.abs(b.roll))
   for(let j=0;j<i;j++){const o=now[j],d=Math.hypot(b.x-o.x,b.v-o.v,(b.y-o.y)*2);if(b.fly>.9&&o.fly>.9&&d<tight){tight=d;pair=`${i} and ${j}, ${u.toFixed(1)} s`}}
   // Trunks, and the crowns of the smaller ones.
   if(b.fly>.9&&u>all[i].go+1.5)for(const w of own){const d=Math.hypot(b.x-w.x,b.v+w.z);if(b.y<w.y+w.h&&d<trunk){trunk=d;log=`bird ${i} and ${w.name??w.kind} of ${w.h.toFixed(0)} m, ${u.toFixed(1)} s, metre ${way.nearest(w.x,-w.z).toFixed(0)}, ${b.y.toFixed(0)}`}}
   if(next){const a=Math.atan2(next.v-eye[1],next.x-eye[0]),e=Math.atan2(b.v-eye[1],b.x-eye[0]),far=Math.hypot(next.x-eye[0],next.v-eye[1]),d=Math.hypot(b.x-eye[0],b.v-eye[1]),side=Math.abs(Math.atan2(Math.sin(e-a),Math.cos(e-a)))
    // Its poles are two metres high at the most.
    const top=Math.atan2(r.height(next.x,next.v)+2-eye[2],far),up=Math.atan2(b.y-.5-eye[2],d);if(d<far+5&&side<Math.atan2(next.w/2,far)&&up<top&&Math.cos(e-a)>0)hid=`bird ${i} hides a fence at ${at.toFixed(0)} m, pace ${pace}`}})}
 console.log(low?'Performance':'full',all.length,'birds · nearest to him',nearest.toFixed(1),who,'· to each other',tight.toFixed(2),pair,'· over the ground',lowest.toFixed(1),'· to a trunk',trunk.toFixed(1),log,'· fastest',fastest.toFixed(1),'· bank',(steep*57.3).toFixed(0))
 ok(nearest>=5,`one comes to ${nearest.toFixed(1)} m of him: ${who}`);ok(tight>1.0,`two fly ${tight.toFixed(2)} m from each other: ${pair}`);ok(lowest>1.4,`one is ${lowest.toFixed(1)} m over the ground`);ok(trunk>1.1,`one is ${trunk.toFixed(1)} m from a trunk: ${log}`);ok(fastest<24,`one flies ${fastest.toFixed(0)} m a second`);ok(!hid,hid)
 // The moment itself: level, place, triangles, and the same after a jump.
 const moment=macaws.raise({root,r,way,sun,key:new T.Vector3(3,3,3),sky:1.2,clock,low})!,mine=root.children.filter(o=>!known.has(o)),s=new Float32Array(64),told=()=>[moment.level,...moment.at.toArray()]
 const ride=(m:number,t:number)=>{way.point(m,0,p);s[0]=Math.round(t*120);s[1]=p[0];s[2]=p[1];s[3]=Math.PI/2-p[2];s[4]=10.5;clock.value=t;way.follow(s);moment.step(s[0]/120,s);moment.roam?.(new T.Vector3(p[0]-5*Math.cos(p[2]),r.height(p[0],p[1])+3.2,-p[1]+5*Math.sin(p[2])))}
 const cost=()=>{let tris=0,calls=0;for(const g of mine)if(g.visible)for(const o of g.children as T.InstancedMesh[])if(o.visible&&o.count){calls+=o.castShadow?2:1;tris+=o.count*(o.userData.own+(o.castShadow?o.userData.shade:0))}return {tris,calls}}
 for(let i=0;i<4;i++)ride(1,.1*i)
 let most=0,calls=0,loud=0;const seen_=new Map<number,number[]>()
 for(let m=600;m<1060;m+=1.5){ride(m,m/10.5);const k=cost();most=Math.max(most,k.tris);calls=Math.max(calls,k.calls);loud=Math.max(loud,moment.level);ok(moment.level>=0&&moment.level<=1,'level');if(m<begun-1)ok(moment.level===0,'heard before they fly');if(m<seen[0]||m>seen[1])ok(!k.calls,`drawn at ${m}`);if(m>begun&&Math.abs(m%30)<1.4)seen_.set(m,told())}
 console.log(low?'Performance':'full','most triangles with shadows',most,'draws with shadows',calls,'loudest',loud.toFixed(2));ok(most<=(low?11000:45000),`${most} triangles`);ok(calls<=4,`${calls} draws`);ok(loud>.8,'not heard')
 for(const m of [...seen_.keys()].reverse()){ride(0,2000);ride(m,m/10.5);told().forEach((v,i)=>ok(Math.abs(v-seen_.get(m)![i])<(i?1.5:.08),`a jump to ${m.toFixed(0)} m shows ${v.toFixed(2)} and not ${seen_.get(m)![i].toFixed(2)}`))}
}
assert.deepEqual([...wrong],[])

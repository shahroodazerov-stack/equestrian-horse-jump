// The way in, the lane at the gate and the prize-giving, staged in the page of quick.mjs with
// the pairs and the lenses of the game but without its pages. tools/shoot/paris-way.mjs asks for them.
// The lenses of the prize-giving are those of frame() in web/show/honour/stage.ts, copied by
// hand: when a shot changes there, change it here.
import * as T from 'three'
import {coursesAt,stops,visit} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {Stage} from '../../web/career/arrival/stage'
import {coatOf,friend,ready,type Friend} from '../../web/show/honour/company'
import {Marcher,bare,gap,standing} from '../../web/show/honour/march'
import {along,beside,eyeAt,fullest,lane,parade,post,wide} from '../../web/show/honour/place'
import {cleared,emptied} from '../../web/show/honour/crew'
import {carry} from '../../web/show/honour/carry'
import {rosette} from '../../web/show/honour/rosette'
import {rug} from '../../web/show/honour/rug'
import {RideIn,porch} from '../../web/show/ride-in'
import {coreOf,newest,openCores} from '../../web/riding-core'
import {travel} from '../../web/travel'
import * as places from '../../web/light/places'
import {again,honourLight,looks} from '../../web/light/palace'
import {onVenue} from '../../web/venue/parts'
import {nearSettled} from '../../web/near-trees'
import {presets} from '../../web/view/presets'
import {hang,lookOf} from '../../web/wardrobe'
import {wayOut} from '../../web/show/way-out'
import {longPicture} from '../../web/show/finish/rider'
import {shoulder} from '../../web/show/honour/lap'
type At=[number,number,number]
const {sin,cos,min,max,hypot,PI}=Math
let sun:T.DirectionalLight|undefined,scene:T.Scene|undefined,centre:(()=>void)|undefined
onVenue('paris way',p=>{sun=p.sun;scene=p.scene;return {update:()=>centre?.()}})
const people=[{place:1,name:'Robin Sample',team:'FRA',horse:'Paperboat',you:true as const},{place:2,name:'Marit Solheim',team:'NOR',horse:'Kestrel'},{place:3,name:'Jonas Reuter',team:'GER',horse:'Calluna'}]
// `mine` is the place of the player in the prize-giving, 0 for the winner.
export type Step={name:string,scene:'arrival'|'gate'|'honour'|'follow'|'hall'|'finish',mine?:number,metres?:number,eye?:[At,At,number],at?:number,shot?:string,does?:'walks'|'looks',turn?:number,side?:1|-1}
export async function way(steps:Step[],o:{k?:number,mount?:number,yard?:unknown,fresh?:boolean,conditions?:Course['conditions'],code?:(m:unknown)=>void,tries?:[string,(k:any)=>void][]}={}){
 const view=(window as any).view,canvas=view.r.domElement as HTMLCanvasElement,out:Record<string,string>={},n=5,list=coursesAt(n),k=o.k??2,mount=o.mount??0
 await openCores();await ready()
 if(o.yard)hang(o.yard)
 const c:Course={...visit(list[k],n,mount,stops[n].sand,false,false),...(o.conditions?{conditions:o.conditions}:{})},key=[k,mount,JSON.stringify(o.conditions),String(o.code??''),JSON.stringify(o.yard)].join()
 const v=newest(0),wasm=coreOf(v)
 if(o.fresh||(window as any).wayKey!==key||(window as any).wayScene!==scene||!scene){
  o.code?.({...places,looks});await travel(c);view.prepare(c,mount%3,false,true,false,presets.cinematic);(window as any).wayKey=key;(window as any).wayScene=scene
 }
 view.resize(1);view.optics.still=true
 const shot=async(name:string,draw:()=>void)=>{view.reset();draw();await nearSettled();await new Promise(requestAnimationFrame);for(let i=0;i<Number((window as any).wayFrames??3);i++)draw();out[name]=canvas.toDataURL('image/jpeg',.95).split(',')[1]}
 // `tries` are other rows for the same picture: each changes the tables, and the next one finds them as they were.
 const finish=async(name:string,draw:()=>void)=>{
  if(!o.tries?.length)return shot(name,draw)
  const kept=JSON.stringify(looks),put=()=>{for(const [k,v] of Object.entries(JSON.parse(kept)))for(const [q,w] of Object.entries(v as object))(looks as any)[k][q]=w}
  for(const [label,code] of o.tries){code({looks,scene,sun,mood:scene!.userData.mood,T});again(scene!);code({looks,scene,sun,mood:scene!.userData.mood,T});await shot(name+'~'+label,draw);put()}
  again(scene!)
 }
 const eye=new T.PerspectiveCamera(30,1,.04,1800),through=(at:At,to:At,fov:number)=>{eye.aspect=innerWidth/innerHeight;eye.fov=fov;eye.position.set(...at);eye.lookAt(...to);eye.updateProjectionMatrix();eye.updateMatrixWorld()}
 for(const q of steps){
  if(q.scene==='arrival'){
   const stage=new Stage(view,c,{wasm,horse:mount%3,version:v},{does:q.does??'looks',side:q.side??1,turn:q.turn??0,cuts:[{kind:'place',seconds:3.4},{kind:'ring',seconds:4.2},{kind:'head',seconds:3.8}]})
   while(stage.at<q.at!-1e-6)stage.step(min(1/60,q.at!-stage.at),(e,s)=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
   await finish(q.name,()=>stage.draw(1/60,{calm:false,depth:1,aspect:innerWidth/innerHeight}));stage.end()
  }
  // He stands nine metres before a fence, seen as in the round. Good enough to judge light.
  if(q.scene==='follow'||q.scene==='hall'){
   const g=c.g[q.at!],yaw=Math.atan2(g.d[0],g.d[1]),s=standing(wasm,c,mount%3,v,{at:[g.p[0]-9*g.d[0],g.p[1]-9*g.d[1]],yaw});s[24]=q.at!
   // A lens of the television, for the glass and the stands.
   if(q.eye){through(...q.eye);view.lend(eye,{focus:hypot(s[1]-q.eye[0][0],-s[2]-q.eye[0][2]),aperture:.006,travel:undefined})}
   await finish(q.name,()=>view.draw(s,1/60,3,0,true,6.1,47,0,0,Infinity,false,false,1,0,{head:0,eye:0},v,0))
   if(q.eye)view.lend()
  }
  // The first picture after the finish, from the long lens of web/show/finish/rider.ts, so many metres behind the line.
  if(q.scene==='finish'){
   const f=c.g.at(-1)!,out_=wayOut(c,f.p[0],f.p[1],Math.atan2(f.d[0],f.d[1])),m=new Marcher(wasm,bare(c),mount%3,v,0,{way:out_.path,side:1,room:2},q.metres??11,7),s=m.run.s
   if(!out_.long)throw Error('There is no lens for the finish of this course.')
   const e=longPicture(out_.long,s[1]+.3*sin(s[3]),-s[2]-.3*cos(s[3]),s[33],false);through(e.at,e.to,e.fov);view.lend(eye,{focus:e.away,aperture:e.open,travel:undefined})
   s[24]=c.g.length-1;await finish(q.name,()=>view.draw(s,1/60,s[0]/120,5,true,6.1,47,0,0,2.5,false,false,1,m.run.leanAt(s),m.run.lookAt(s),v,m.run.travelAt(s),m.run.shoesAt(s)));view.lend()
  }
  if(q.scene==='gate'){
   const w=new RideIn(wasm,c,mount%3,v),lens=porch(c);for(let i=0;i<q.at!*120;i++)w.tick(()=>{})
   const s=w.sample(1),to:At=[s[1]+.35*sin(s[3]),1.38,-s[2]-.35*cos(s[3])],away=hypot(to[0]-lens[0],to[1]-lens[1],to[2]-lens[2]),t=min(1,q.at!/7),half=2.35-.55*t*t*(3-2*t)
   through(lens,to,min(40,2*Math.atan(half/away)*180/PI));view.lend(eye,{focus:away,aperture:.02,travel:undefined})
   await finish(q.name,()=>view.draw(s,1/60,s[0]/120,0,false,6.1,47,0,0,Infinity,false,false,1,w.run.leanAt(s),w.run.lookAt(s),v,w.run.travelAt(s),w.run.shoesAt(s)));view.lend()
  }
  if(q.scene==='honour'){
   const seats=scene!.getObjectByName('Seated public') as T.Mesh|undefined,side=seats?fullest((seats.geometry.getAttribute('place') as T.InstancedBufferAttribute).array):1,ground=parade(c,side,3),crew=q.mine!==undefined?emptied(c,side):undefined,l=crew?.lane??lane(c,side),tripod=post(c,l,26,56),moving=['post','lead','shoulder','ride'].includes(q.shot!),mine=q.mine??0,taken=[lookOf(mount).horse.coat]
   const ones=people.map(({you:_,...who}:any,i)=>i===mine?{...who,you:true as const}:who as typeof people[number]).map((who,i)=>({who,s:standing(wasm,bare(c),mount%3,v,ground.slots[i]),run:moving?new Marcher(wasm,bare(c),(mount+i)%3,v,0,l,crew?37-10.5*i:16+(2-i)*gap,i*23):undefined,friend:undefined as Friend|undefined,ribbon:undefined as ReturnType<typeof rosette>|undefined}))
   const loose:(()=>void)[]=[honourLight(scene!)]
   if(crew)loose.push(carry(scene!,cleared(c,crew,ground.slots[0])))
   for(const o of ones){
    if(!('you' in o.who)){const m=view.models();o.friend=friend(scene!,m.light??m.full,c,o.who,taken,view.land.indirect);taken.push(coatOf(o.who,taken))}
    const actor=o.friend?.actor??view.actor;o.ribbon=rosette(actor,o.who.place);{const {hang}=o.ribbon;actor.hangs.push(hang);loose.push(()=>actor.hangs.splice(actor.hangs.indexOf(hang),1))}
    if(o.who.place===1){const r=rug(actor.horse,'Grand Prix','Paris',5);if(r){actor.root.add(r.root);actor.hangs.push(r.fly);loose.push(()=>{actor.hangs.splice(actor.hangs.indexOf(r.fly),1);r.drop()})}}
   }
   if(moving)for(let i=0;i<q.at!*120;i++)for(const [i,o] of ones.entries())o.run!.tick(i?ones[i-1].run!.at:undefined,e=>{if(e.type===1)view.land.step(e.u,e.v,o.run!.run.s[3],e.tick,e.limb,e.value,e.impression)})
   if(moving)for(const o of ones)o.s=o.run!.run.s
   const {slots}=ground,s=ones[mine].s,aspect=innerWidth/innerHeight,lens=(at:At,to:At,tall:number,half:number)=>2*Math.atan(max(tall,half/aspect)/hypot(at[0]-to[0],at[1]-to[1],at[2]-to[2]))*180/PI
   let at:At,to:At,fov:number,open:number,bow=0
   if(q.shot==='line'){at=eyeAt(slots[0],wide[0]-.45,wide[1]-1.1,wide[2]);to=eyeAt(slots[0],-.9,-1.05,.98);fov=lens(at,to,2.05,4.9);open=.012}
   else if(q.shot==='you'){const w=slots[0],aim=eyeAt(w,.56,-.02,1.9);at=eyeAt(w,3.42,2.55,1.67);const k=.42*1.05/hypot(at[0]-aim[0],at[2]-aim[2]);to=[aim[0]+k*(aim[2]-at[2]),aim[1],aim[2]-k*(aim[0]-at[0])];fov=lens(at,to,.80,1.05);open=.022}
   else if(q.shot==='salute'){at=eyeAt(slots[0],6.2,-2.85,1.5);to=eyeAt(slots[0],-.75,.25,1.42);fov=lens(at,to,1.75,3.7);open=.016;bow=1}
   else if(q.shot==='post'){const x=sin(s[3]),z=-cos(s[3]);to=[s[1]-x*1.8,1.35,-s[2]-z*1.8];at=tripod.at;fov=min(44,lens(at,to,2.2,5.2));open=.02}
   else if(q.shot==='lead'){const d=ones[mine].run!.at,w=along(l.way,d+5.05),p=beside(w.p,w.yaw,0,min(1.7,max(.5,l.room-.9)));at=[p[0],.82,-p[1]];to=[s[1]+sin(s[3])*.35,1.52,-s[2]-cos(s[3])*.35];fov=lens(at,to,1.42,2.2);open=.02}
   else if(q.shot==='ride'){const e=shoulder()(s,1/60,true,false);({at,to,fov,open}=e)}
   else{const d=ones[mine].run!.at,w=along(l.way,d-2.15),p=beside(w.p,w.yaw,0,min(1.15,max(.5,l.room-.8))),a=beside([s[1],s[2]],s[3],12,-7.5);at=[p[0],2.62,-p[1]];to=[a[0],2.95,-a[1]];fov=48;open=.008}
   centre=()=>{
    if(!sun)return
    const x=ones.reduce((a,o)=>a+o.s[1],0)/3-s[1]-5*sin(s[3]),z=-ones.reduce((a,o)=>a+o.s[2],0)/3+s[2]+5*cos(s[3])
    sun.target.position.x+=x;sun.target.position.z+=z;sun.position.x+=x;sun.position.z+=z;sun.target.updateMatrixWorld()
   }
   through(at,to,fov);view.lend(eye,{focus:hypot(at[0]-to[0],at[1]-to[1],at[2]-to[2]),aperture:open,travel:undefined})
   s[24]=c.g.length-1
   await finish(q.name,()=>{
    for(const [i,o] of ones.entries()){const a=o.friend?.actor,r=o.run?.run;if(a){a.pose(o.s,3+i*1.7,bow,Infinity,false,1,r?.leanAt(o.s)??0,r?.lookAt(o.s)??{head:0,eye:0},v,r?.shoesAt(o.s));a.root.updateMatrixWorld(true)}}
    const r=ones[mine].run?.run;view.draw(s,1/60,3,5,true,6.1,47,bow,0,2.5,false,false,1,r?.leanAt(s)??0,r?.lookAt(s)??{head:0,eye:0},v,r?.travelAt(s)??0,r?.shoesAt(s))
   })
   view.lend();centre=undefined;for(const f of loose)f();for(const o of ones){o.ribbon?.drop();o.friend?.drop()}
  }
 }
 return out
}

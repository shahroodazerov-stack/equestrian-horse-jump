// The first snow. It fell in the night, the sun has just come over the wood, and nobody has
// set a foot on the field yet. They stand at the gate and look at it. You open, one is off
// at once, yours stops at the edge and puts his nose into it, and then he has to roll.
// After that he comes when you call, with the snow still on his back.
import * as T from 'three'
import {V,clip,mix,withDetail} from '../../mesh'
import {subject} from '../../broadcast'
import {thrifty} from '../../lite'
import {ease,loose} from '../loose'
import {long as rolled} from '../homecoming/rolling'
import {clipOf} from '../../horse/shorn'
import {animal,type Sheep} from './herd'
import type {Hand} from './input'
import {field,meadow} from './meadow-set'
import type {Grazer} from './out'
import {openHand} from './palm'
import {powder} from './powder'
import {seasons,wrap} from './seasons'
import {fleece,type Fleece} from './shear'
import {snowed} from './snowed'
import {snowGround} from './snow-ground'
import type {Models} from './stage'
import {loadThings} from './things'
import {loadOwnHands} from '../../people/hand-own'

const {PI,sin,cos,exp,max,min,abs}=Math,gx=field.gate,gz=field.z1
// Where they stand before it is open, yours first, and where you do.
const waits:[number,number,number][]=[[gx+.62,gz+2.0,.04],[gx-1.02,gz+2.2,-.06],[gx-2.75,gz+3.5,-.34]]
export const snowAt={hour:10.2,opens:2.1,eye:1.62}
export type SnowSay='open'|'nose'|'rolls'|'may'|'comes'|'stays'|'here'
export type FirstSnow=Awaited<ReturnType<typeof firstSnow>>
export async function firstSnow(r:T.WebGLRenderer,models:Models,quality:{low:boolean,rich:boolean,software:boolean},o:{herd:Grazer[],week:number,seed:number,calm?:boolean,say?:(k:SnowSay)=>void,hears?:(k:'hoof'|'blow'|'nicker'|'gate'|'latch'|'shake'|'down',loud:number,pan:number)=>void}){
 const {low}=quality,place=await meadow(r,quality,{at:snowAt.hour,wet:0},o.week,o.seed),year=await seasons(place),{world,camera,outside:out}=place,rig=out.sky.rig
 year.set({cold:1,green:0,gold:1,snow:1},.10);world.userData.exposure*=.95
 const root=world.children.find(c=>c.name==='Field')!
 // The turf and its blades lie under it. What is tall enough still looks out.
 for(const c of root.children)if(!['Trees of the field','Post and rail','Gate','Trough','Water'].includes(c.name)&&(c.name==='Ground'||c instanceof T.Mesh&&(c.material as T.Material).customProgramCacheKey?.().startsWith('yard-field-')))c.visible=false
 for(const m of place.blades?.meshes??[])m.visible=false
 root.traverse(q=>{if(q instanceof T.Mesh&&(q.material as T.Material).customProgramCacheKey?.().startsWith('yard-field-'))q.visible=false})
 const winter=bare(root)
 // Over snow the air is blue, and the mist in front of the wood takes its colour.
 const chill=(c:T.Color)=>{const v=c.r*.3+c.g*.6+c.b*.1;c.lerp(new T.Color(v*.90,v*1.0,v*1.20),.62)};chill((world.fog as T.FogExp2).color)
 world.traverse(q=>{const a=q instanceof T.Mesh&&q.material instanceof T.ShaderMaterial&&/^(Mist on the field|Land behind the field)$/.test(q.name)?q.material.uniforms.air:undefined;if(a){a.value=(world.fog as T.FogExp2).color}})
 const snow=snowGround(root,place.ground,out.sun,{x:gx-7,z:gz-10.5},low),dust=powder(world,(world.fog as T.FogExp2).color,out.sun,V(...rig.tint).multiplyScalar(rig.sun),snow.high,low),palm=await Promise.all([loadThings(),loadOwnHands()]).then(()=>openHand(world,'quilt'))
 const s={t:0,since:-1,open:0,turned:0,phase:'gate' as 'gate'|'out'|'may'|'called'|'here'|'done',may:0,blew:0,hollow:0,own:0,shed:0,called:-1,shine:1},herd:Sheep[]=[],coats=new Map<Sheep,ReturnType<typeof snowed>>(),lungs=new Map<Sheep,number>()
 const pan=(at:T.Vector3)=>{const d=at.clone().sub(camera.position),far=d.length();return {far,side:clip(d.normalize().dot(V(1,0,0).applyQuaternion(camera.quaternion))*.9,-1,1)}}
 const hear=(k:Parameters<NonNullable<typeof o.hears>>[0],loud:number,at:T.Vector3)=>{const {far,side}=pan(at),l=loud/(1+(far/8)**2);if(l>.012)o.hears?.(k,l,side)}
 const around={ground:place.ground,near:()=>9,box:{x0:field.x0,x1:field.x1,z0:field.z0,z1:field.z1},trough:place.trough,wind:0,deep:.085,gate:gx,still:false,wet:0,cold:1,others:()=>herd,
  say:(k:string,id:number)=>{if(k==='rolls'&&id===herd[0]?.g.id)o.say?.('rolls');if(k==='greets'){s.phase='here';o.say?.('here')}},
  hears:(k:string,loud:number,at:T.Vector3)=>{if(k==='blow'){const a=herd.find(h=>h.nose.distanceTo(at)<.05);if(a)puff(a,1.2)}if(k!=='tear')hear(k as 'hoof',loud*(k==='hoof'?.55:1),at)},
  // Each hoof leaves its hole, and a fast one takes some of the snow along.
  print:(at:T.Vector3,yaw:number,speed:number,limb:number)=>{snow.print(at.x,at.z,yaw,speed);if(speed>1.9)dust.throw(at.clone().setY(at.y+.08),V(cos(yaw),0,-sin(yaw)).multiplyScalar(speed),clip((speed-1.7)/3.6)*(limb%2?.8:1.1),.07)}}
 const list=o.herd.slice(0,3)
 list.forEach((g,i)=>{
  const light=low||i>0&&!quality.rich,h=withDetail(light,()=>loose(light&&models.light?models.light:models.full,{look:{...g.look,mane:'long',bonnet:'none',marks:'none'},who:g.who,low:light,body:g.body}));thrifty(h.root);subject(h.root);world.add(h.root)
  const [x,z,turn]=waits[i],a=animal(g,h,{x,z,heading:PI/2+turn,doing:'wait'},around);a.s.long=2+2.5*i;herd.push(a);lungs.set(a,-.7*i);coats.set(a,snowed(h))
 })
 const mine=herd[0]
 // It is January: his coat is long, but for what has been clipped.
 let wool:Fleece|undefined;if(!low&&mine){const style=Math.floor(clipOf(mine.g.look.clip));wool=fleece(mine.horse,style||1);wool.winter.value.y=0;if(style)wool.finish(style);wool.send()}
 for(const a of herd)for(const f of a.run.feet)snow.print(f.at.x,f.at.z,f.yaw,0)
 // They have come here from the yard, and one sees which way.
 for(const [i,a] of herd.entries()){const h=a.run.state.heading;for(let n=1;n<(i===2?13:16);n++){const d=.42*n,side=(n%2?1:-1)*.12,x=a.run.state.x-(d+.6)*cos(h)+side*sin(h)+.5*sin(d*.4)*(i-1),z=a.run.state.z+(d+.6)*sin(h)+side*cos(h);snow.print(x,z,h,1.2);if(n%3)snow.print(x+.16*cos(h),z-.16*sin(h),h,1.1)}}
 const way=V(),lens={from:V(gx+3.5,0,gz+4.9),to:V(gx-1.4,1.05,gz-1.2),fov:42,focus:6},goal={from:lens.from.clone(),to:lens.to.clone(),fov:42},stand=V(),hold=V();lens.from.y=goal.from.y=place.ground(lens.from.x,lens.from.z)+snowAt.eye
 let cut=true,wide=1.6
 function puff(a:Sheep,strong:number){way.copy(a.nose).sub(a.face).normalize().multiplyScalar(.75).add(V(0,-.12,0)).normalize();dust.breath(a.nose.clone().addScaledVector(way,.03),way,strong)}
 function go(){
  s.since=0;s.phase='out';o.say?.('open')
  const [me,one,two]=herd
  // Out of the snow by the edge, round to the left, down for the roll with the feet this way.
  const later=()=>me.along([[gx-2.5,gz-3.9,1.25],[gx-5.3,gz-5.4,1.35],[gx-5.4,gz-7.4,1.15],[gx-3.0,gz-7.5,1.0]],'roll',1e9)
  if(!one)me.along([[gx+.3,gz-1.0,1.05]],'nose',4.6,()=>me.along([[gx-3,gz-6,2.6],[gx-11,gz-13,5.2,true],[gx-19,gz-13,5.4],[gx-19,gz-5.5,4.4,true],[gx-12,gz-3.6,2.8],[gx-7.6,gz-6.6,1.5],[gx-3.2,gz-7.5,1.0]],'roll',1e9))
  else{
   setTimeout_(2.5,()=>me.along([[gx+.35,gz-1.0,1.05]],'nose',5.2,later))
   one.along([[gx-.75,gz-.8,1.7],[gx-1.6,gz-4.5,3.2],[gx-6,gz-11,4.9],[gx-13,gz-15.5,5.6,true],[gx-21,gz-14,5.6],[gx-24,gz-20,5.6,true],[gx-16,gz-26,5.8],[gx-4,gz-23,5.6,true],[gx+5,gz-18,5.0],[gx+3,gz-13,3.2],[gx-1,gz-13,1.6]],'graze',1e9)
   if(two)setTimeout_(.7,()=>two.along([[gx-1.3,gz+1.1,1.6],[gx-.9,gz-1.2,1.7],[gx-1.9,gz-4.4,2.6],[gx-9,gz-8.5,3.2],[gx-14,gz-7.4,1.6]],'nose',5,()=>two.go('graze',1e9)))
  }
 }
 const due:[number,()=>void][]=[],setTimeout_=(sec:number,f:()=>void)=>{due.push([sec,f])}
 function step(dt:number,h:Hand){
  s.t+=dt;if(Math.floor(s.t*2)!==Math.floor((s.t-dt)*2))winter()
  // Hold, and it opens. Let go, and it stays where it is.
  if(s.phase==='gate'){
   const was=s.open;if(h.down)s.open=min(1,s.open+dt/snowAt.opens);if(was===0&&s.open>0){hear('latch',1,V(gx+1.7,1,gz));for(let i=0;i<9;i++)dust.throw(V(gx-1.6+3.2*i/8,snow.high(gx,gz)+1.08,gz),V(0,0,-.4),.35,.05)}
   if(floor_(was*5)!==floor_(s.open*5))hear('gate',.5+.3*s.open,V(gx,1,gz));if(s.open>.86)go()
  }else s.open=min(1,s.open+dt*.5)
  s.turned+=(ease(s.open)*1.66-s.turned)*min(1,dt*6);place.gate.rotation.y=s.turned
  if(s.since>=0){s.since+=dt;for(let i=due.length-1;i>=0;i--)if(s.since>=due[i][0])due.splice(i,1)[0][1]()}
  for(const a of herd){
   a.watch(camera.position);a.tick(dt)
   // Breath: slow while they stand, one with each stride at the gallop.
   const l=(lungs.get(a)??0)+dt*(a.run.state.speed>3?1.9:a.run.state.speed>1?.55:.34);if(l>=1)puff(a,.35+.13*a.run.state.speed);lungs.set(a,l%1)
  }
  if(!mine)return
  const m=mine.s,p=mine.here,c=coats.get(mine)!
  if(m.doing==='nose'&&m.t>.9){const at=mine.nose,yaw=mine.run.state.heading,u=clip((m.t-1.3)/.8);if(at.y<snow.high(at.x,at.z)+.10){snow.nose(at.x+.05*cos(yaw),at.z-.05*sin(yaw),yaw,u);c.z=1}
   if(m.blow<.10&&s.blew<=0&&m.t>1.5){s.blew=1;dust.throw(at.clone(),V(cos(yaw),.5,-sin(yaw)).multiplyScalar(1.3),2.2,.10);o.say?.('nose')}}
  s.blew=max(0,s.blew-dt)
  if(m.doing==='roll'){
   if(m.t<2.2&&m.t>.8&&sin((m.t-.7)*4.2)>.9&&s.blew<=0){s.blew=.8;const f=mine.run.feet[1].at,yaw=mine.run.state.heading;snow.nose(f.x+.1*cos(yaw),f.z-.1*sin(yaw),yaw,.6);dust.throw(f.clone(),V(-cos(yaw),.2,sin(yaw)).multiplyScalar(1.4),.9,.08)}
   if(m.down>.45){
    const was=s.hollow;s.hollow=max(s.hollow,clip((m.down-.45)/.55)*mix(.62,1,clip((m.t-4)/6)));if(s.hollow-was>.02||s.hollow===1&&was<1)snow.hollow(p.x,p.z,mine.run.state.heading,s.hollow)
    if(was<=.02&&s.hollow>.02)hear('down',1,p)
    // It flies most when he throws himself from one side to the other.
    const wild=abs(m.heave);s.own+=dt*(3+26*wild);while(s.own>1){s.own-=1;const a=s.t*7.3+s.own*40,yaw=mine.run.state.heading,q=(sin(a*3.1)),side=sin(a*1.7);dust.throw(V(p.x+q*1.0*cos(yaw)+side*.7*sin(yaw),snow.high(p.x,p.z)+.02,p.z-q*1.0*sin(yaw)+side*.7*cos(yaw)),V(side*sin(yaw),.35,side*cos(yaw)).multiplyScalar(1.2),.35+1.1*wild,.12)}
    c.x=min(1,c.x+dt*.22);c.y=min(1,c.y+dt*.24)
   }
  }
  // Up again, and it goes everywhere.
  if(m.shake<1.05&&m.t>2.2+rolled){if(s.shed===0){s.shed=1;hear('shake',1,p)}const k=sin(PI*clip(m.shake));c.x=max(.50,c.x-dt*.42*k);c.y=max(.34,c.y-dt*.75*k);const yaw=mine.run.state.heading;for(let i=0;i<(low?1:3);i++){const a=(s.t*61+i*.37)%1.7-.9,side=sin(s.t*52+i)>0?1:-1;dust.throw(V(p.x+a*cos(yaw)+side*.25*sin(yaw),p.y+1.30+.2*sin(a*4),p.z-a*sin(yaw)+side*.25*cos(yaw)),V(side*sin(yaw)*2.2,.5,side*cos(yaw)*2.2),.75*k,.08)}}
  if(s.phase==='out'&&s.shed&&m.doing==='stand'){s.phase='may';o.say?.('may')}
  if(s.phase==='may')s.may+=dt;if(s.phase==='called'||s.phase==='here'){s.called+=dt;if(s.phase==='here'&&m.doing!=='hand')s.phase='done';if(s.phase==='called'&&!['come','hand'].includes(m.doing)&&s.called>3){s.phase='done'}}
  dust.step(dt)
 }
 const floor_=Math.floor
 // The eye goes where something happens, slowly, and narrows on what is far away.
 function aim(dt:number,w:number,h:number){
  const a=w/h,up=clip((1.15-a)/.6),one=herd[1],t=s.since
  if(s.phase!=='gate'){const u=ease((t-2.2)/5);goal.from.set(mix(gx+3.5,gx+1.35,u),0,mix(gz+4.9,gz+1.9,u))}else if(up>0)goal.from.set(gx+2.9,0,gz+6.2)
  if(mine&&s.phase!=='gate'){
   const m=mine.s,watch=one&&t>.4&&(m.doing==='path'&&t>7||t<2.4)&&one.s.doing==='path',who=watch?one:mine,p=who.here,far=lens.from.distanceTo(p),lies=m.doing==='roll'&&!watch
   goal.to.copy(p).setY(p.y+(lies?mix(1.0,.62,m.down):1.12));if(!watch&&m.doing==='nose')goal.to.lerp(mine.nose,.45);if(!watch&&t<4.5)goal.to.lerp(V(gx-1.4,1.05,gz-1.6),1-ease(t/4.5))
   // As wide as a horse and a half, and twice as wide where one of them runs.
   goal.fov=clip(2*Math.atan((watch?4.6:lies?2.5:2.35)/max(3.4,far))*180/PI*(1+.45*up),watch?17:19,46)
  }
  goal.from.y=place.ground(goal.from.x,goal.from.z)+snowAt.eye;if(!cut)wide=mix(wide,1,0)
  const reach=s.called>=0&&mine&&['come','hand'].includes(mine.s.doing)?ease(s.called/1.2):0
  if(reach>0){goal.from.copy(stand);goal.to.copy(mine.face).lerp(hold,.52).lerp(mine.here.add(V(0,1.15,0)),clip((mine.face.distanceTo(stand)-1.8)/3));goal.fov=mix(goal.fov,44,clip((6-mine.face.distanceTo(stand))/3))}
  if(cut){lens.from.copy(goal.from);lens.to.copy(goal.to);lens.fov=goal.fov*(1+.12*up)}
  else{const k=1-exp(-dt*1.5),e=1-exp(-dt*2.6);lens.from.lerp(goal.from,k);lens.to.lerp(goal.to,e);lens.fov=mix(lens.fov,goal.fov*(1+.12*up),1-exp(-dt*1.7))}
  camera.position.copy(lens.from);if(!o.calm)camera.position.add(V(.006*sin(s.t*.71),.005*sin(s.t*1.13+1)+.014*sin(s.t*7)*clip(goal.from.distanceTo(lens.from)/2),.006*sin(s.t*.57+2)))
  camera.fov=lens.fov;camera.aspect=a;camera.lookAt(lens.to);camera.updateProjectionMatrix();camera.updateMatrixWorld()
  s.shine+=((1+.55*reach*clip((3.2-(mine?.face.distanceTo(stand)??9))/1.8))-s.shine)*min(1,dt*2)
  palm.hold(hold,s.called<0||!mine?0:clip((s.called-.1)/.7)*(s.phase==='done'?0:1),camera);lens.focus=camera.position.distanceTo(lens.to)
 }
 return {
  world,herd,place,snow,dust,get state(){return {...s,doing:mine?.s.doing??'',near:mine?mine.face.distanceTo(camera.position):99,sunk:snow.sunk}},get lens(){return lens},get live(){return s},
  // Hold out a hand. Whoever trusts you comes out of the snow to it.
  call(){
   if(!mine||s.phase!=='may')return false
   s.phase='called';s.called=0;stand.copy(lens.from);const p=mine.here,d=V(p.x-stand.x,0,p.z-stand.z).normalize();hold.copy(stand).addScaledVector(d,.88).setY(place.ground(stand.x,stand.z)+1.14)
   const yes=mine.call(stand,hold,V(stand.x,0,stand.z).addScaledVector(d,.88+1.78*mine.k));o.say?.(yes?'comes':'stays');return yes
  },
  // How it went: whoever has called and had him at the hand has had the most of it.
  how(){return s.phase==='here'||s.phase==='done'?(s.shed?1:.6):s.shed?.7:s.since>0?.4:.1},
  step(dt:number,h:Hand,w:number,H:number){for(let left=min(dt,.25);left>1e-5;left-=1/60)step(min(left,1/60),h);aim(min(dt,.25),w,H);place.step(s.t,mine&&s.since>9?mine.here.lerp(V(gx-3,0,gz-4),.35):V(gx-2,0,gz-1),0)},
  draw(){snow.send();place.draw({focus:lens.focus,exposure:s.shine,aperture:low?0:.010+.012*clip((8-lens.focus)/4),...(mine?{pair:mine.horse.root}:{}),...(cut?{cut:true}:{})});cut=false},
  ready:()=>place.ready(),
  dispose(){wool?.dispose();palm.dispose();dust.dispose();snow.dispose();year.dispose();for(const a of herd.splice(0)){world.remove(a.horse.root);a.horse.dispose()}place.dispose()}
 }
}
// An oak in January: most of the leaves are down. What still hangs is brown and in tatters,
// and one sees the sky through the crown.
// The trees near the lens are built a while later, so the returned function is asked again and again.
function bare(root:T.Object3D){
 const seen=new Set<T.Material>()
 const all=()=>root.traverse(q=>{
  if(!(q instanceof T.Mesh)||q.userData.species===undefined&&!q.name.startsWith('Leaves'))return
  for(const m of [q.material].flat() as T.Material[]){
   if(seen.has(m)||m instanceof T.ShaderMaterial)continue;seen.add(m)
   wrap(m,'-bare',s=>{const at=['#include <lights_lambert_fragment>','#include <lights_physical_fragment>','#include <lights_phong_fragment>'].find(k=>s.fragmentShader.includes(k));if(!at)return
    s.fragmentShader=`float bareH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
     float bareN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(bareH(i),bareH(i+vec3(1,0,0)),f.x),mix(bareH(i+vec3(0,1,0)),bareH(i+vec3(1,1,0)),f.x),f.y),mix(mix(bareH(i+vec3(0,0,1)),bareH(i+vec3(1,0,1)),f.x),mix(bareH(i+vec3(0,1,1)),bareH(i+1.),f.x),f.y),f.z);}
    `+s.fragmentShader.replace(at,`{vec3 w_=(inverse(viewMatrix)*vec4(-vViewPosition,1.)).xyz,c_=diffuseColor.rgb;float l_=dot(c_,vec3(.3,.6,.1)),leaf_=smoothstep(-.02,.10,(c_.g-c_.b)/max(c_.g,1e-4)-.10),n_=bareN(w_*.75)*.40+bareN(w_*2.6)*.34+bareN(w_*9.)*.26;
     if(leaf_>.3&&n_>.30)discard;diffuseColor.rgb=mix(c_,l_*vec3(1.55,.95,.55)+vec3(.012,.007,.004),leaf_);}\n`+at)
    // Near by each spray is a card of its own, and four of five have fallen.
    s.vertexShader=s.vertexShader.replace('wide*=smoothstep(0.,1.,(shown','wide*=step(.80,fract(own*1.37+.13));wide*=smoothstep(0.,1.,(shown')})
  }
 })
 all();return all
}

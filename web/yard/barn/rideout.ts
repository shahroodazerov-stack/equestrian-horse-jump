// Riding out of the barn. Two cuts: the girth goes up one hole, and then the
// yard as a lens on the helmet sees it, from the dark aisle through the door
// into the morning. Nothing in here knows where the ride goes.
import * as T from 'three'
import {V,clip,mix,rand,withDetail} from '../../mesh'
import {pair} from '../../pair'
import {subject} from '../../broadcast'
import {thrifty} from '../../lite'
import {headless} from '../../saddle-view'
import {bearingToe} from '../../hoof'
import {paneRadius} from '../../sun-shadow'
import {ease} from '../loose'
import type {Look} from '../../wardrobe'
import type {Build as Frame} from '../../horse/build'
import {calm} from '../../horse/reactions'
import {rigPoints} from '../../horse/rig-points'
import {gait,track,walk} from './gait'
import {beats,girth} from './girth'
import {gate,type Gate} from './gate'
import {daylight,type Hour} from './hour'
import {outside} from './meadow-set'
import {loadMorning,morning,sunAt} from './morning'
import {moods} from '../../light/moods'
import type {Lens,Stage,Models} from './stage'

const {PI,sin,cos,tan}=Math
export type Mount={look:Look,body?:Readonly<Frame>,seed:number,lively?:number}
export type RideOut=Awaited<ReturnType<typeof rideOut>>
// Seconds: the girth, and the way out. Whoever has seen it twice gets the second one only.
export const film={girth:1.3,out:2.9,short:2.1,pace:1.72}
const helmet={
 at:[-.16,2.49],fov:[66,84],         // metres from the middle of the horse, degrees wide and upright
 down:[.37,.30],                    // it looks down at the hands first and then up through the door
 rise:.013,side:.021,roll:.017,nod:.011,turn:.016   // what the walk does to it: metres, radians
}
const {pace}=film,last=.62              // metres a second, and how far the helmet is out of the door when it ends
const side=1                            // which way a neck bends towards the rider who stands beside it
// The lens is set for the dark at first, this many times more open than outside.
// `was` is what the numbers of the barn below were made for.
const eye={dark:7.5,door:4.6,was:1.3}
export async function rideOut(set:Stage,models:Models,idle:Float32Array,o:{horse:Mount,hour:Hour,week:number,seed?:number}){
 const d=daylight(o.hour,o.week),{wet}=o.hour,there=outside(o.hour,o.week,o.seed),{rig}=there.sky,open=rig.exposure*moods[there.sky.mood].open/1.06,dim=eye.was/(eye.dark*open),{world,sun}=set
 // Outside is lit in the units of the ring. Beside it the barn is dark.
 const dark_=()=>set.shine({...d,tone:d.tone.map(x=>x*.10*dim) as never,pane:d.pane.map(x=>x*.9*dim) as never,around:d.around.map(x=>x*.40*dim) as never,lamp:0})
 await loadMorning(there);const hour_=[sun.color.clone(),sun.position.clone(),sun.target.position.clone(),sun.intensity,sun.shadow.radius] as const
 const g=await gate(set,(u,v)=>sunAt(there,u,v)),{u,v,middle,toSun}=g,out_=await morning(set.r,set.world,there,{u,v,middle,...g.size},set.low),actor=withDetail(set.low,()=>pair(set.low&&models.light?models.light:models.full,o.horse.look.mount,0,set.low,undefined,false,{...o.horse.look,work:true,...(o.horse.body?{build:o.horse.body}:{})}))
 thrifty(actor.root);subject(actor.root);set.world.add(actor.root)
 // What shines in the air is drawn after the barn and before the horse.
 actor.root.traverse(q=>{const m=(q as T.Mesh).material as T.Material|undefined;if(m&&!m.transparent)q.renderOrder=1})
 const belt=girth(actor.saddle,set.world,o.horse.look.horse.leather,o.horse.body)
 // Until it begins none of it is seen, so that the box can stand there meanwhile.
 const {gateAt,beamAt}=set.way,opened=gateAt.value.clone(),beam_=beamAt.value.clone();beam_.w=rig.disc?1.9*rig.sun*1.7:0;gateAt.value.set(opened.x,0,0,0);beamAt.value.w=0
 const {way:mind}=actor;delete mind.follow;const walking={...calm,neck:.10,head:-.04,ears:[.75,.75] as [number,number],nod:-.25},minds=clip(o.horse.lively??.4)
 mind.mood=walking
 const from=(a:number,c:number)=>middle.clone().addScaledVector(u,a).addScaledVector(v,c),lies=-.12
 const way=track([[-14,lies],[0,lies],[12,lies]].map(([a,c])=>{const p=from(a,c);return [p.x,p.z] as [number,number]}))
 const s=idle.slice(),lens:Lens={from:V(),to:V(),fov:63,open:.0035,bright:1}
 const probe=world.children.find(q=>q instanceof T.LightProbe) as T.LightProbe,mark=world.children.find(q=>q instanceof T.PointLight&&!q.name) as T.PointLight
 const taken=()=>({sky:world.environmentIntensity,soft:probe.intensity,mark:mark.intensity,colour:mark.color.clone(),at:mark.position.clone(),near:set.camera.near,far:set.camera.far,exposure:world.userData.exposure as number,ambient:world.userData.ambient as number,around:world.environment,sh:probe.sh.coefficients.map(c=>c.clone())})
 let was=taken(),begun=false;const hidden:T.Object3D[]=[],floors:T.Mesh[]=[],mine=()=>[actor.root,g.root,out_.root,out_.dome,gable,veil,...air.parts,...belt.hand]
 for(const q of [belt.root,...belt.hand])q.traverse(m=>{m.renderOrder=1})
 const rests=[0,1].map(()=>new T.Group()),grip=rigPoints().gripR.at
 // --- What keeps the sun out ---
 // The gable throws its shadow, so the light comes over the ears first and then
 // down the mane, as far as the sun looks in.
 const {wide,high}=g.size,dark=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false,depthWrite:false}),gable=new T.Group()
 for(const [x0,x1,y0,y1] of [[-7,-wide,-1,8],[wide,7,-1,8],[-wide,wide,high,8]]){const m=new T.Mesh(new T.PlaneGeometry(x1-x0,y1-y0),dark);m.position.set((x0+x1)/2,(y0+y1)/2,0);m.castShadow=true;gable.add(m)}
 gable.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(v,V(0,1,0),u.clone().negate()));gable.position.copy(middle);world.add(gable)
 const air=beam(set,g,rig.disc?rig.sun*(.42+.4*there.mist):.05,rig.tint)
 const gold=new T.Color(...rig.tint)
 // A small lens with the sun before it: light runs over the edges of what is dark.
 const flood=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{light:{value:V(...rig.tint).multiplyScalar(rig.disc?.30:.16).add(V(out_.air.r,out_.air.g,out_.air.b).multiplyScalar(.12))},much:{value:0},from_:{value:new T.Vector2()}},
  vertexShader:'varying vec2 at;void main(){at=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 at;uniform vec3 light;uniform vec2 from_;uniform float much;void main(){vec2 d=(at-from_)*vec2(1.,.62);gl_FragColor=vec4(light*much*(.22+.78*exp(-dot(d,d)*1.5)),0.);}'})
 const veil=new T.Mesh(new T.PlaneGeometry(2,2),flood);veil.frustumCulled=false;veil.renderOrder=99;veil.name='Veil';world.add(veil)
 for(const q of mine())q.visible=false
 // Whatever hangs and stands in the barn makes room.
 function begin(){
  if(begun)return
  begun=true;const own=new Set<T.Object3D>(mine());for(const q of world.children)if(q.visible&&q.name!=='Barn'&&!own.has(q)&&!(q instanceof T.Light)){q.visible=false;hidden.push(q)}
  for(const q of own)q.visible=true
  dark_();was=taken();set.camera.far=260;gateAt.value.copy(opened);beamAt.value.copy(beam_)
  // The floor has its patch of sun by arithmetic and does not ask the shadow.
  world.traverse(q=>{const m=(q as T.Mesh).material as T.ShaderMaterial|undefined;if(m?.uniforms?.underAt&&q.receiveShadow){floors.push(q as T.Mesh);q.receiveShadow=false}})
 }
 function state(at:number,speed:number,time:number){
  const w=walk(way,at,clip(speed/.75),speed?0:1),h=w.heading,c=cos(h),n=sin(h),place=w.place
  s.fill(0,48,64);s[0]=time*120;s[1]=place.x;s[2]=-place.z;s[33]=0;s[3]=PI/2-h;s[4]=speed;s[5]=1;s[6]=1;s[7]=((at/gait.stride)%1+1)%1;s[8]=1;s[10]=speed/gait.stride;s[16]=s[17]=s[18]=0;s[19]=-1;s[20]=-1;s[32]=0;s[35]=s[36]=0
  w.feet.forEach((f,i)=>{const dx=f.at.x-place.x,dz=f.at.z-place.z,l=48+4*i;s[l]=dx*c-dz*n-bearingToe;s[l+1]=f.at.y;s[l+2]=dx*n+dz*c;s[l+3]=f.flex})
 }
 const local=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(actor.root.matrixWorld)
 return {
  actor,gate:g,way,lens,
  begin,
  // Where the way out begins, in metres, and whether a foot comes down on the floor of the barn.
  start:14+last-helmet.at[0]-pace*film.out,
  inside:(time:number,fore:boolean)=>last-helmet.at[0]-pace*(film.out-time)+(fore?.75:-.65)<0,
  at(time:number,where:'girth'|'out',w=16,h=9){
   begin()
   const out=where==='out',tall=clip((1.2-w/h)/.6),long=film.out,speed=out?pace:0
   // The helmet ends just outside, whatever the length of the film.
   const at=out?14+last-helmet.at[0]-pace*(long-time):14-5.4,a=at-14+helmet.at[0]
   state(at,speed,time+3);actor.pose(s,time+3);actor.root.updateMatrixWorld()
   headless(actor.rider,out);actor.rider.visible=out;actor.root.traverse(q=>{if(q.name==='Leather')q.visible=out})
   const e=actor.root.matrixWorld.elements,p=V(e[12],0,e[14])
   sun.target.position.set(p.x,1.5,p.z).addScaledVector(u,.55);sun.position.copy(sun.target.position).addScaledVector(toSun,10.5);sun.target.updateMatrixWorld();sun.shadow.radius=paneRadius(rig.disc?.02:.12);sun.color.copy(gold)
   // Inside, the open door is the lamp. It is cold beside the sun. Then the sky
   // of the ring takes over from the light of the barn.
   const k=ease((a+1.9)/2.1),door=from(1.2,0).setY(2.6);sun.intensity=rig.sun
   mark.position.copy(door);mark.color.copy(out_.air).multiplyScalar(1/Math.max(.05,out_.air.g));mark.intensity=dim*mix(46,0,ease((a+2.6)/1.9))
   probe.intensity=1;probe.sh.coefficients.forEach((c,i)=>c.copy(was.sh[i]).multiplyScalar(was.soft*mix(.9,2.2,ease((a+5)/4))*(1-k)).addScaledVector(out_.sh[i],k))
   world.environment=k>.5?out_.around:was.around;world.environmentIntensity=k>.5?k:mix(was.sky*1.6,1,(2*k)**2);world.userData.ambient=mix(was.ambient,rig.sky/PI,k)
   if(out){
    mind.mood=walking;    const f=2*PI*at/gait.stride,u_=ease((time-.15)/1.3),down=mix(helmet.down[0],helmet.down[1],u_)+helmet.nod*sin(2*f+.6)+.05*tall,turn=helmet.turn*sin(f+1.1)-.02*(1-u_)
    const x=helmet.at[0]+.010*sin(2*f+2),y=helmet.at[1]+helmet.rise*sin(2*f),z=helmet.side*sin(f+.4)
    lens.from.copy(local(x,y,z));lens.to.copy(local(x+10*cos(turn),y-10*tan(down),z+10*sin(turn)));lens.fov=mix(helmet.fov[0],helmet.fov[1],tall);lens.focus=1.6;lens.open=.0035
    // The eye is late: first the door is white, then all of it, and then there is a sky.
    lens.bright=open*Math.exp(mix(mix(Math.log(eye.dark),Math.log(eye.door),ease((a+3.6)/3.2)),0,ease((a+.32)/1.05)*.94))
    flood.uniforms.much.value=mix(.012,.36,ease((a+2.5)/2.3))*(1-.72*ease((a+.1)/.8));flood.uniforms.from_.value.set(toSun.dot(v)*.7,1.0)
    actor.root.userData.lean=helmet.roll*sin(f+.2)
   }else{
    // The rider bends down to it, and the horse has an opinion.
    const b=ease(time/film.girth),r=ease((time-beats.hold-.06)/.35)*(1-.6*ease((time-beats.drop)/.45)),one=ease((time-beats.hold)/.22)
    mind.mood={...calm,neck:.06+.05*r*minds,ears:[mix(.5,-.55-.4*minds,one*(minds>.35?1:.9)),mix(.6,minds>.35?-.5-.45*minds:.45,ease((time-beats.hold-.10)/.25))],bend:side*.34*r*minds,face:side*.30*r*(.25+minds),swish:minds>.35?1.1*sin(PI*clip((time-.55)/.6))*minds:0}
    actor.pose(s,time+3);actor.root.updateMatrixWorld()
    // You bend down to the buckles: leather, steel and hand are the picture, and the door is a light beside them.
    const eye=[mix(-.30,-.24,b),mix(1.40,1.35,b),mix(-1.06,-.99,b)+.005*sin(time*5)];lens.from.copy(local(eye[0],eye[1],eye[2]));lens.to.copy(local(eye[0]+.78,eye[1]+mix(-.17,-.23,b),eye[2]+mix(.72,.76,b)));lens.fov=mix(52,74,tall);lens.focus=.90;lens.open=.009;lens.bright=1.8/dim
    // Nobody holds the reins. They lie on the neck in front of the saddle.
    rests.forEach((g,j)=>{g.position.set(grip[0]+.05-.02*j,grip[1]-.085,(j?1:-1)*.082);g.quaternion.copy(actor.limbs[j].hand.quaternion)})
    actor.reins.forEach((two,j)=>two.forEach(q=>q.set(q.first.clone(),rests[j].position,.045,(j?1:-1)*.115)));actor.spare?.pose(rests[0],rests[1],time,0,0)
    // A window over the aisle, on the side where one stands.
    mark.position.copy(local(.75,2.5,-1.9));mark.intensity=11*dim;world.environment=was.around;world.environmentIntensity=was.sky*.5;probe.sh.coefficients.forEach((c,i)=>c.copy(was.sh[i]).multiplyScalar(was.soft*.5));world.userData.ambient=was.ambient;sun.intensity=0;mark.color.setRGB(1,.97,.92);belt.step(time,lens.from,lens.to);actor.root.userData.lean=.05-.03*b
   }
   belt.show(!out);veil.visible=out
   world.userData.exposure=was.exposure;out_.step(lens.from);air.step(time+(out?0:20),a,out?1:.35)
   return lens
  },
  draw(w:number,h:number,cut=false){set.camera.up.set(0,1,0).applyAxisAngle(V().subVectors(lens.to,lens.from).normalize(),actor.root.userData.lean??0);try{set.draw(lens,w,h,cut)}finally{set.camera.up.set(0,1,0)}},
  dispose(){
   for(const q of floors)q.receiveShadow=true;for(const q of hidden)q.visible=true;air.dispose();belt.dispose();veil.geometry.dispose();flood.dispose();world.remove(gable,veil);set.release(actor);gable.traverse(q=>{if(q instanceof T.Mesh)q.geometry.dispose()});dark.dispose()
   out_.dispose();g.dispose()
   // The page that comes next lights the barn for itself. This is for one that does not.
   sun.color.copy(hour_[0]);sun.position.copy(hour_[1]);sun.target.position.copy(hour_[2]);sun.intensity=hour_[3];sun.shadow.radius=hour_[4]
   if(begun){world.environmentIntensity=was.sky;world.environment=was.around;probe.sh.coefficients.forEach((c,i)=>c.copy(was.sh[i]));probe.intensity=was.soft;world.userData.ambient=was.ambient;set.camera.far=was.far;mark.intensity=was.mark;mark.color.copy(was.colour);mark.position.copy(was.at)}
  }
 }
}
// The morning in the air of the barn: a shaft from the door, and specks that are
// only there while they are in it. Hay and hooves keep it full of dust.
function beam(set:Stage,g:Gate,strong:number,tint:readonly number[],count=1500){
 const {u,v,middle,toSun,size:{wide,high}}=g,d=V(toSun.dot(u),toSun.y,toSun.dot(v)),shared={mid:{value:middle.clone()},u_:{value:u.clone()},v_:{value:v.clone()},sun_:{value:d},open_:{value:new T.Vector2(wide,high)},time:{value:0},much:{value:V(...tint as [number,number,number]).multiplyScalar(strong*.05)}}
 // In metres of the door: a towards the field, b along the wall. Whatever sees the sun through the door is lit.
 const inside=`uniform vec3 mid,u_,v_,sun_;uniform vec2 open_;uniform float time;uniform vec3 much;
  float lit_(vec3 p){float t=max(0.,-p.x)/max(sun_.x,.05),b=p.z+t*sun_.z,y=p.y+t*sun_.y,e=.04+.05*t;return smoothstep(-e,e,open_.x-abs(b))*smoothstep(-e,e,open_.y-y)*smoothstep(-e,e,y);}
  vec3 own_(vec3 w){vec3 q=w-mid;return vec3(dot(q,u_),w.y,dot(q,v_));}`
 const noise=`float h_(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  float n_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h_(i),h_(i+vec3(1,0,0)),f.x),mix(h_(i+vec3(0,1,0)),h_(i+vec3(1,1,0)),f.x),f.y),mix(mix(h_(i+vec3(0,0,1)),h_(i+vec3(1,0,1)),f.x),mix(h_(i+vec3(0,1,1)),h_(i+vec3(1,1,1)),f.x),f.y),f.z);}`
 const add={blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,depthWrite:false} as const
 // The shaft is drawn behind the horse, before anything that is alive.
 const haze=new T.ShaderMaterial({...add,uniforms:shared,depthTest:false,side:T.DoubleSide,
  vertexShader:'varying vec3 at;void main(){vec4 p=modelMatrix*vec4(position,1.);at=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`varying vec3 at;${inside}${noise}
   void main(){
    vec3 eye=own_(cameraPosition),end=own_(at),d=end-eye;float far=length(d);d/=far;
    // Down to the floor and no farther.
    if(d.y<0.)far=min(far,eye.y/-d.y);
    float sum=0.,ds=far/18.,turn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    for(int i=0;i<18;i++){vec3 p=eye+d*(float(i)+turn)*ds;if(p.x>0.)continue;float thick=.25+1.1*n_(p*vec3(1.1,1.7,1.1)+vec3(0.,-time*.05,time*.04))*(.4+1.2*n_(p*vec3(2.6,4.1,2.6)+vec3(time*.07,0.,3.)));sum+=lit_(p)*thick*ds*smoothstep(-7.5,-1.,p.x);}
    // Dust throws the light on, away from the sun.
    float c=dot(d,sun_),phase=.25+1.6*pow(max(0.,.5+.5*c),6.);
    gl_FragColor=vec4(much*sum*phase,0.);
   }`})
 const wall=new T.Mesh(new T.PlaneGeometry(13,9),haze);wall.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(v,V(0,1,0),u.clone().negate()));wall.position.copy(middle).addScaledVector(u,-.03).setY(1.5);wall.renderOrder=.5;wall.frustumCulled=false;wall.name='Shaft';set.world.add(wall)
 const r=rand(4711),pos=new Float32Array(3*count),info=new Float32Array(3*count),geo=new T.BufferGeometry()
 for(let i=0;i<count;i++){pos.set([-5.2*r()**1.2,.15+2.9*r(),3.4*(r()-.5)],3*i);info.set([r(),r(),r()],3*i)}
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('info',new T.BufferAttribute(info,3))
 const specks=new T.ShaderMaterial({...add,uniforms:shared,transparent:true,
  vertexShader:`attribute vec3 info;varying float a_;${inside}
   void main(){
    // It sinks slowly and goes with the air that comes in at the door.
    vec3 p=position;p.y=.1+mod(p.y-.1-time*(.02+.05*info.y),2.9);p.x-=.10*time*info.z;p+=.05*vec3(sin(time*.9+info.x*40.),sin(time*.7+info.y*40.),sin(time*1.1+info.z*40.));
    vec3 w=mid+u_*p.x+v_*p.z;w.y=p.y;vec4 q=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*q;
    float big=mix(.0007,.0026,info.x*info.x*info.x),px=big*projectionMatrix[1][1]*540./max(.2,-q.z);gl_PointSize=clamp(px*2.4,1.6,8.);
    // They turn and flash.
    a_=lit_(p)*min(1.,px*px*1.4)*(.35+.65*pow(.5+.5*sin(time*(2.+6.*info.y)+info.z*50.),3.))*smoothstep(.25,.7,-q.z)*step(p.x,0.);
   }`,
  fragmentShader:`varying float a_;uniform vec3 much;void main(){float d=length(gl_PointCoord-.5)*2.,k=a_*pow(max(0.,1.-d*d),1.5);if(k<.004)discard;gl_FragColor=vec4(much*k*6.,0.);}`})
 const points=new T.Points(geo,specks);points.frustumCulled=false;points.name='Specks';set.world.add(points)
 const full=shared.much.value.clone()
 return {parts:[wall,points] as T.Object3D[],step(time:number,a:number,share:number){shared.time.value=time;shared.much.value.copy(full).multiplyScalar(share);wall.visible=a<-.05},dispose(){set.world.remove(wall,points);wall.geometry.dispose();haze.dispose();geo.dispose();specks.dispose()}}
}

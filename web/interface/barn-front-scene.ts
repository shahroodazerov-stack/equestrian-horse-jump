// The barn behind the first page: one box, one horse, the first sun of the day
// from the side, and dust in it. The barn, the box and the horse are those of
// the yard. New here are only the light, the lens and what the horse minds.
import * as T from 'three'
import {V,mix,rand} from '../mesh'
import {coat} from '../../content/coats'
import type {Horse} from '../../content/wardrobe'
import type {Slate} from '../../content/yard/box'
import {box} from '../yard/barn/door'
import {settle} from '../yard/barn/settle'
import {stage,type Lens,type Models} from '../yard/barn/stage'
import {gate} from '../yard/barn/gate'
import {row} from '../yard/barn/row'
import {cat,loadCat,type Cat} from '../yard/barn/cat'
import {hang} from '../yard/barn/hung'
import {loadThings,restThings,thing} from '../yard/barn/things'
import {chance,ease,type Temper,type Wish} from '../yard/loose'
import {openDoor} from './barn-front-morning'
import {rosettes} from './rosette'

// Each menu has a place in the barn, and the player walks from one to the next:
// to the door of the box, a step back into the aisle, along it to the light, and
// close to what hangs on the wall. Two pictures are framed at each, one wide and
// one tall. Every window shows a part of one of them, cut out the way a style
// sheet covers a page with a photograph: so the still and the living picture lie
// on each other in any window. `aim` is a point in the barn and `head` where it
// stands in the picture, in heights of it from the middle: right of the flap of
// leather, however wide that is. It is sharp there, or `sharp` times as far away.
export type Three=[number,number,number]
export type Frame={from:Three,aim:Three,head:[number,number],fov:number,open:number,bright?:number,sharp?:number}
export type Spot='face'|'aisle'|'light'|'wall'
const face:Three=[-.04,1.67,.42]
export const sheet={wide:{wide:2.4,anchor:.5},tall:{wide:.5625,anchor:0}}
export const frames:Record<Spot,Record<'wide'|'tall',Frame>>={
 face:{wide:{from:[-1.02,1.61,2.62],aim:face,head:[.302,.02],fov:25,open:.020},tall:{from:[-.95,1.60,2.80],aim:face,head:[0,.215],fov:40,open:.018}},
 aisle:{wide:{from:[-3.55,1.62,5.7],aim:face,head:[.17,.03],fov:28,open:.024,bright:1.55},tall:{from:[-2.4,1.66,5.4],aim:face,head:[-.12,.18],fov:46,open:.018}},
 light:{wide:{from:[1.25,1.58,2.95],aim:[7.50,1.50,-3.50],head:[.60,.085],fov:29.5,open:.022,bright:1.36,sharp:1.7},tall:{from:[1.6,1.60,2.6],aim:[7.5,1.5,-3.5],head:[0,.24],fov:50,open:.018,bright:1.5}},
 wall:{wide:{from:[.32,1.49,2.55],aim:[1.00,1.60,.06],head:[.64,.03],fov:26,open:.016},tall:{from:[.6,1.5,1.9],aim:[1.0,1.60,.06],head:[0,.2],fov:40,open:.014}}
}
// The barn door stands in the end wall, where the first box of the row would be:
// how far along that wall its middle is.
export const door={along:.9}
// Metres right of the middle of the door, above the ground and out of the box.
export const light={from:[4.2,2.7,2.0] as [number,number,number],colour:[1.12,.87,.60] as [number,number,number],sun:26,sky:.14,bright:1.7,motes:1.6,haze:.0032,shade:[.50,.66,1.0] as [number,number,number],cool:.7}
export const place={right:-.07,behind:.90,turn:.10}

// `slate` is what is written beside his door, and `won` the places of his last ribbons.
export type Guest={look:Horse,who:Temper,slate?:Slate,won?:number[]}
// --- The walk -------------------------------------------------------------------
// Where the lens is, where it looks, and how it is set. A walk changes all of it
// at once with a soft start and a soft stop. Whoever presses again on the way goes
// on from where he is, at the speed he has: the way is planned anew from there.
type State=number[]                                            // place, bearing, height angle, field of view, sharp at, opening, light
const settle_=(p:number,v:number,a:number,to:number,T:number,t:number):[number,number,number]=>{
 // The one curve of the fifth degree that leaves as it is and arrives at rest.
 const u=t/T,V=v*T,A=a*T*T,d=to-p,c3=10*d-6*V-1.5*A,c4=-15*d+8*V+1.5*A,c5=6*d-3*V-.5*A
 return [p+u*(V+u*(A/2+u*(c3+u*(c4+u*c5)))),(V+u*(A+u*(3*c3+u*(4*c4+u*5*c5))))/T,(A+u*(6*c3+u*(12*c4+u*20*c5)))/(T*T)]
}
export function walker(){
 let at:State|undefined,goal:State=[],v:State=[],a:State=[],from:[State,State,State]=[[],[],[]],T=0,t=0
 return {
  // Somewhere else, in so many seconds. With none one stands there.
  to(q:State,seconds:number){
   goal=q;if(!at||seconds<=0){at=q.slice();v=q.map(()=>0);a=v.slice();T=t=0;return}
   from=[at.slice(),v.slice(),a.slice()];T=seconds;t=0
  },
  // The goal itself has moved a little, with the window.
  nudge(q:State){goal=q;if(t>=T&&at)at=q.slice()},
  step(dt:number){
   if(t>=T||!at)return
   t+=dt;if(t>=T){at=goal.slice();v=goal.map(()=>0);a=v.slice();return}
   at.forEach((_,i)=>{[at![i],v[i],a[i]]=settle_(from[0][i],from[1][i],from[2][i],goal[i],T,t)})
  },
  get at(){return at!},get walking(){return t<T}
 }
}
export type BarnScene=Awaited<ReturnType<typeof barnScene>>
export async function barnScene(r:T.WebGLRenderer,models:Models,idle:Float32Array,quality:{low:boolean,rich:boolean,software:boolean},guest:Guest){
 const [set]=await Promise.all([stage(r,models,idle,quality),loadThings()])
 const b=box(set),horse=set.add(guest.look,guest.who);b.shade(horse)
 const leather=guest.look.leather==='black'?'black':'oak',collar=thing('collar',leather);horse.head.add(collar)
 const hung=hang(b,false,leather);if(guest.slate)hung.write(guest.slate)
 const prizes=rosettes(guest.won??[],b.root)
 // Across the aisle: one box, whose door no page can see into, so nobody is built
 // for it. Where the other would be the barn stands open to the field.
 const others=row(set),out=await gate(set);others.root.children[0].visible=false;others.face(b)
 const dawn=openDoor(set,b,out,door.along)
 // The cat sits in the light of the open door. It comes when everything else is
 // there, and brings its own patch of sun from a window that is not open here.
 let puss:Cat|undefined,over=false
 if(quality.rich||!quality.low)void loadCat().then(async m=>{if(over)return;const c=puss=cat(set,m);c.face(b);c.light([1,1,1],0);await set.ready().catch(()=>{});if(!over)c.shown()}).catch(()=>{})
 const dust=motes(set.world),air=shaft(set.world),calm=settle(4.2,10),camera=set.camera
 // The stage sets the lens. Which part of its picture is shown is said here.
 camera.clearViewOffset=()=>camera
 // What the sun leaves in the shade takes a little of the blue of the sky.
 const sky=new T.HemisphereLight(0xffffff,0x000000,0);set.world.add(sky)
 const you=V(),ask=V(),at=V(),aside=[V(),V(),V()],ray=new T.Vector3()
 // The light is measured for a bay. On black it lies as grey dust, on a grey it
 // burns out, so for both the sun is lower.
 const tone=coat(guest.look.coat).coat[0],gentle=tone<.06?mix(.55,1,Math.max(0,tone-.01)/.05):Math.max(.5,1-Math.max(0,tone-.2)*1.3)
 // The still was taken at this second. The living picture begins there.
 let time=20,heard=-9,asked=0,cut=true
 function sun(){
  const s=b.at(...light.from),o=b.at(0,1.4,.3);set.sun.position.copy(s).sub(o).setLength(9).add(o);set.sun.target.position.copy(o);set.sun.target.updateMatrixWorld()
  set.sun.color.setRGB(...light.colour);set.sun.intensity=light.sun*gentle;set.world.environmentIntensity=light.sky
  sky.color.setRGB(...light.shade);sky.groundColor.setRGB(...light.shade).multiplyScalar(.35);sky.intensity=light.cool;sky.position.copy(b.at(-3,3,3)).normalize()
  air.lay(s,o,b)
  aside[0].copy(b.at(-3.6,1.2,2.4));aside[1].copy(b.at(3.2,1.5,3.4));aside[2].copy(b.at(-1.2,1.0,4))
 }
 const shape=(w:number,h:number)=>w<h*1.1?'tall':'wide' as const
 // How the lens is set at a place: the point that it is about goes where the page
 // has room for it.
 function stand(spot:Spot,w:number,h:number):State{
  const f=frames[spot][shape(w,h)],from=b.at(...f.from),aim=b.at(...f.aim),far=from.distanceTo(aim)
  const ahead=aim.clone().sub(from).normalize(),right=ahead.clone().cross(V(0,1,0)).normalize(),up=right.clone().cross(ahead),k=far*Math.tan(f.fov*Math.PI/360)
  const d=aim.addScaledVector(right,-2*k*f.head[0]).addScaledVector(up,-2*k*f.head[1]).sub(from).normalize()
  return [...from.toArray(),Math.atan2(d.x,d.z),Math.asin(d.y),f.fov,far*(f.sharp??1),f.open,f.bright??light.bright]
 }
 const walk=walker();let spot:Spot='face',size=''
 function lens(w:number,h:number):Lens{
  if(size!==shape(w,h)){size=shape(w,h);walk.to(stand(spot,w,h),0)}
  const q=sheet[shape(w,h)],a=w/h,W=a<q.wide?h*q.wide:w,H=W/q.wide
  camera.setViewOffset(W,H,(W-w)/2,(H-h)*q.anchor,w,h)
  const [x,y,z,turn,rise,fov,far,open,bright]=walk.at,from=V(x,y,z)
  return {from,to:from.clone().add(V(Math.sin(turn)*Math.cos(rise),Math.sin(rise),Math.cos(turn)*Math.cos(rise)).multiplyScalar(far)),fov,open,bright}
 }
 let now=lens(16,9);sun()
 // He looks at whoever stands there. When something moves on the page, first
 // an ear goes there, then the eyes, and the head only a little. Now and then
 // there is something else in the yard.
 function mind(dt:number):Wish{
  time+=dt;asked=Math.max(0,asked-dt)
  const spell=9.5,n=Math.floor(time/spell),age=time-n*spell,away=chance(n,guest.who.seed+4.4)>.45?ease((age-4)/.7)*(1-ease((age-6.6)/.9)):0
  const side=aside[Math.floor(chance(n,guest.who.seed+8.1)*3)],minds=asked>0?ease(asked/.5)*ease((1.9-asked)/.22):0
  you.copy(now.from).add(V(0,-.04,0))
  // One who walks on he follows with neck and nose, further than the eye needs it.
  const p=b.root.worldToLocal(you.clone()),far=Math.hypot(p.x,p.z-face[2]),turn=Math.atan2(p.x,p.z-face[2])-Math.atan2(frames.face.wide.from[0]-face[0],frames.face.wide.from[2]-face[2]),more=turn<0?turn*2.1:0,k=Math.atan2(p.x,p.z-face[2])+more
  if(size==='wide'){p.x=Math.sin(k)*far;p.z=face[2]+Math.cos(k)*far;you.copy(b.root.localToWorld(p))}
  at.copy(you).lerp(side,.55*away*(1-minds)).lerp(ask,.34*minds)
  return {place:b.at(place.right,0,-place.behind),heading:b.heading+place.turn,look:at.clone(),heed:mix(.66,.50,away),eye:minds>.05?ask.clone():away>.4?side.clone():now.from.clone(),watch:mix(1,.7,away),
   level:.30+.10*Math.sin(time*.13),reach:b.at(.10+(size==='wide'?(turn<0?.42*Math.max(-.6,more+turn):.2*turn):0),1.46+.012*Math.sin(time*.9),.92),near:.5,
   hark:[minds>.1?ask.clone():away>.2?side.clone():you.clone(),away>.5?undefined:you.clone()],flare:.12+.1*Math.max(0,Math.sin(time*.31)),still:1}
 }
 return {
  set,box:b,
  // For the tools: he, and where one stands.
  horse,get from(){return now.from},
  // Over to another place. The bearing goes the short way round.
  go(to:Spot,seconds=0){
   if(to===spot&&size)return
   spot=to;const [w,h]=[innerWidth,innerHeight];if(!size)return
   const q=stand(to,w,h),was=walk.at[3];q[3]=was+Math.atan2(Math.sin(q[3]-was),Math.cos(q[3]-was));walk.to(q,seconds)
  },
  retune(){walk.to(stand(spot,innerWidth,innerHeight),0)},
  get spot(){return spot},get walking(){return walk.walking},
  // Something moved on the page, at this share of its width and height.
  notice(x:number,y:number){
   if(time-heard<.25)return;heard=time;asked=1.9
   ray.set(2*x-1,1-2*y,.5).unproject(camera).sub(camera.position).normalize();ask.copy(camera.position).addScaledVector(ray,1.35)
  },
  step(dt:number,w:number,h:number){
   sun();walk.step(Math.min(dt,.1));now=lens(w,h)
   let left=Math.min(dt,.25);do{const d=Math.min(left,1/30);set.ground(horse,horse.pose(time,calm(d,mind(d))));left-=d}while(left>1e-4)
   dust.step(Math.min(dt,.25),time,b.at,light.motes);air.step(time);dawn.step(time);prizes.step(time);puss?.step(dt,now.from,b.at(.05,1.5,.7),walk.walking)
  },
  ready:()=>set.ready(),
  // The canvas goes to somebody else for a while, and comes back.
  sleep(){set.sleep()},wake(){set.wake();cut=true},
  draw(w:number,h:number){const f=sheet[shape(w,h)],a=w/h,W=a<f.wide?h*f.wide:w;set.draw(now,W,W/f.wide,cut);cut=false},
  dispose(){over=true;puss?.dispose();horse.head.remove(collar);hung.dispose();prizes.dispose();dawn.dispose();others.dispose();dust.dispose();air.dispose();b.dispose();set.dispose();restThings()}
 }
}
// The sun comes in over the door and lights the air of the box. Thin sheets, one
// behind the other, each with the light of the opening moved on by the way that
// the sun takes: so the horse stands in it and hides what is behind him.
function shaft(world:T.Object3D,sheets=15){
 const root=new T.Group(),g=new T.PlaneGeometry(4.0,2.5),own:T.ShaderMaterial[]=[],tick={value:0},amount={value:0},slant={value:new T.Vector2()}
 for(let i=0;i<sheets;i++){
  const deep=.10+2.5*(i+.5)/sheets,m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tick,amount,slant,deep:{value:deep}},
   vertexShader:'varying vec2 at;void main(){at=position.xy+vec2(0.,1.25);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 at;uniform float tick,amount,deep;uniform vec2 slant;
    float h_(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
    float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1,0)),f.x),mix(h_(i+vec2(0,1)),h_(i+vec2(1,1)),f.x),f.y);}
    void main(){
     // Where this bit of air looks back out through the opening over the door.
     vec2 q=at+slant*deep;float e=.05+.10*deep;
     float k=smoothstep(-.60-e,-.60+e,q.x)*smoothstep(.60+e,.60-e,q.x)*smoothstep(1.24-e,1.24+e,q.y)*smoothstep(2.32+e,2.32-e,q.y);
     // Leaves and rafters outside cut it into rays that run along the light.
     float rays=smoothstep(.25,.80,.62*n_(q*vec2(6.,7.)+tick*.012)+.38*n_(q*vec2(17.,15.)-tick*.02)),smoke=(.12+1.9*rays)*(.7+.6*n_(at*2.3+vec2(tick*.03+deep*2.7,-tick*.02)));
     gl_FragColor=vec4(vec3(1.,.80,.54)*k*smoke*amount*exp(-.35*deep),1.);
    }`})
  const s=new T.Mesh(g,m);s.position.set(0,1.25,-deep);s.renderOrder=10-i*.1;own.push(m);root.add(s)
 }
 root.name='Shaft';world.add(root)
 return {
  lay(from:T.Vector3,to:T.Vector3,b:ReturnType<typeof box>){
   root.position.copy(b.root.position);root.quaternion.copy(b.root.quaternion);const a=b.root.worldToLocal(from.clone()),c=b.root.worldToLocal(to.clone()),d=a.sub(c)
   slant.value.set(d.x/d.z,d.y/d.z);amount.value=light.haze
  },
  step(t:number){tick.value=t},
  dispose(){world.remove(root);g.dispose();for(const m of own)m.dispose()}
 }
}
// Dust that hangs in the sun. It drifts and sinks and rises again, and shows
// only in the beam that falls past the post of the door.
function motes(world:T.Object3D,count=210){
 const r=rand(417),seed=new Float32Array(4*count),pos=new Float32Array(3*count);for(let i=0;i<4*count;i++)seed[i]=r()
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('seed',new T.BufferAttribute(seed,4));g.boundingSphere=new T.Sphere(V(),50)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tall:{value:720},amount:{value:1},tick:{value:0}},
  vertexShader:`attribute vec4 seed;varying float a_;varying float soft_;uniform float tall,amount,tick;
   void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
    // Close to the lens a speck is a pale disc, far off it is a point.
    // None comes close enough to the lens to lie on his face as a disc.
    float far=-p.z,near=.35*smoothstep(1.7,.9,far),size=mix(.0022,.0055,seed.x*seed.x)+.014*near;
    float px=min(size*projectionMatrix[1][1]*tall*.5/far,tall*.022);gl_PointSize=max(1.6,px);soft_=near;
    // Each turns in the light and flashes for a moment.
    float turn=.45+.55*pow(.5+.5*sin(tick*(.5+1.3*seed.y)+40.*seed.z),3.);
    a_=amount*turn*mix(1.1,.11,near)*min(1.,px/1.6);}`,
  fragmentShader:`varying float a_,soft_;void main(){float d=length(gl_PointCoord-.5)*2.,k=a_*mix(pow(max(0.,1.-d),1.5),smoothstep(1.,.8,d)*(.7+.3*d),soft_);if(k<.002)discard;gl_FragColor=vec4(vec3(1.9,1.45,.92)*k,k);}`})
 const points=new T.Points(g,m);points.frustumCulled=false;points.name='Morning';world.add(points)
 const wrap=(v:number)=>v-Math.floor(v)
 return {
  step(_dt:number,t:number,at:(x:number,y:number,z:number)=>T.Vector3,amount:number){
   m.uniforms.tick.value=t;m.uniforms.amount.value=amount;m.uniforms.tall.value=innerHeight
   for(let i=0;i<count;i++){
    const [a,b,c,d]=[seed[4*i],seed[4*i+1],seed[4*i+2],seed[4*i+3]],x=wrap(b*7.3+t*.006*(a-.35)+.02*Math.sin(t*.21+9*c)),y=wrap(c*5.7+t*.004*(d-.6)+.015*Math.sin(t*.17+7*a)),z=wrap(d*3.1+t*.003*(b-.5))
    at(-1.9+3.5*x,.85+1.55*y,.10+1.15*z).toArray(pos,3*i)
   }
   g.attributes.position.needsUpdate=true
  },
  dispose(){world.remove(points);g.dispose();m.dispose()}
 }
}

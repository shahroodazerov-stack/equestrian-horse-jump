// On some mornings Tomek sweeps the aisle, across the way and well behind the box.
// A few strokes, then he stands and leans on the broom. When a horse puts its head
// out he stops and looks at it, and when you come in he looks up, not every time.
// He is seen from six metres, and that is how near he may be.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {chance,ease} from '../loose'
import type {Box} from './door'
import {leader} from './leader'
import type {Stage} from './stage'

const {PI,sin,cos,atan2}=Math
// Where he stands in the frame of the box, and where he faces: along the aisle and half to you.
const place=[4.02,-1.12] as const,faces=-1.02
export const pace=1.12                       // seconds for a stroke there and back again
// Between six and ten in the morning, on about every other day that one comes in.
export const sweeps=(at:number,week:number)=>at>=5.5&&at<10.2&&chance(week*3.7+1,41.3)<.6
export type Sweeper=ReturnType<typeof sweeper>
export function sweeper(set:Stage,seed:number,stroke:(pan:number,nth:number)=>void){
 const him=leader(set.world,set.low,true),broom=besom(),up=V(0,1,0),at=V(),high=V(),low=V(),head=V(),top=V(),way=V(),face=V(),q=new T.Quaternion();set.world.add(broom.root);him.show(false);broom.root.visible=false
 let box:Box|undefined,t=0,phase=0,work=1,busy=true,until=5+3*chance(seed,2),n=0,look=0,lift=-.25,seen=0,side=0
 return {
  root:him.mesh,face(b:Box){box=b},show(on:boolean){him.show(on);broom.root.visible=on},get state(){return {busy,work,look,phase,n}},
  // `you` is where one stands, `other` the head of a horse that looks out over there.
  step(dt:number,you:T.Vector3,other?:T.Vector3){
   if(!box)return
   t+=dt;until-=dt;at.copy(box.at(place[0],0,place[1]));const turn=box.heading+PI/2+faces
   if(until<0){busy=!busy;n++;const r=chance(seed+n,7.7);until=busy?mix(5.5,9.5,r):mix(1.8,3.6,r)}
   // Somebody comes in: he looks up once, on two days out of three.
   const greets=t>1.3&&t<3.4&&chance(seed,17.3)<.67,meets=!!other&&t>4
   const goes=busy&&!greets&&!meets;work=clip(work+(goes?dt/.55:-dt/.45));const w=ease(work),was=phase;phase+=dt/pace*(goes||(phase%.5)>.06?w:0)
   side=sin(phase*2*PI);
   for(let k=Math.floor(was*2)+1;k<=Math.floor(phase*2);k++)stroke(clip(head.copy(at).project(set.camera).x*.7,-1,1),k)
   // The broom in his own frame: far ahead of the feet, a little lifted where it turns round.
   const s=side*w;head.set(mix(.40,.74,w)-.09*s*s,.035+.055*w*Math.max(0,cos(phase*4*PI+.5))**2,mix(.20,.03,w)+.40*s);top.set(mix(.31,.20,w),mix(1.20,1.10,w),mix(-.02,-.10,w)-.10*s)
   way.copy(head).sub(top).normalize();high.copy(top).addScaledVector(way,.06);low.copy(top).addScaledVector(way,mix(.20,.47,w))
   // What he looks at: you, the horse, or the floor he sweeps.
   const goal=meets?other!:greets?you:undefined;let yaw=.35*s*w,tilt=mix(-.16,-.42,w)
   if(goal){const x=goal.x-at.x,z=goal.z-at.z,ahead=x*sin(turn)+z*cos(turn),right=-x*cos(turn)+z*sin(turn);yaw=clip(atan2(right,ahead),-1.15,1.15);tilt=atan2(goal.y-1.62,Math.hypot(x,z))}
   const by=Math.min(1,dt*(goal?4.2:3.4));look+=(yaw-look)*by;lift+=(tilt-lift)*by;seen=set.camera.position.distanceTo(at)
   him.sweep(at,turn,s,w,look,lift,high,low,seen);him.face(greets||meets?.45:.15,t)
   const out=(p:T.Vector3)=>face.set(p.x*sin(turn)-p.z*cos(turn),p.y,p.x*cos(turn)+p.z*sin(turn)).add(at)
   broom.root.position.copy(out(head));way.copy(top).sub(head).normalize();const v=V(way.x*sin(turn)-way.z*cos(turn),way.y,way.x*cos(turn)+way.z*sin(turn));q.setFromUnitVectors(up,v);broom.root.quaternion.copy(q);broom.bend(-cos(phase*2*PI)*w)
  },
  dispose(){him.dispose();set.world.remove(broom.root);broom.dispose()}
 }
}
// A besom of twigs, bound twice, on a hazel stick. `bend`: the twigs lag behind the stroke.
function besom(){
 const root=new T.Group(),stick=new T.CylinderGeometry(.0135,.0155,1.30,7).translate(0,.80,0),r=rand(77),p:number[]=[],c:number[]=[],i:number[]=[],m=new T.MeshStandardMaterial({color:0x6b4c30,roughness:.8}),lag={value:0}
 const add=(a:T.Vector3,b:T.Vector3,w:number,tone:number)=>{const d=b.clone().sub(a).normalize(),s=V(d.z,0,-d.x).normalize(),u=V().crossVectors(d,s),k=p.length/3;for(const [v,g] of [[a,1],[b,.35]] as const)for(let j=0;j<3;j++){const e=j*2*PI/3;p.push(v.x+(s.x*cos(e)+u.x*sin(e))*w*g,v.y+(s.y*cos(e)+u.y*sin(e))*w*g,v.z+(s.z*cos(e)+u.z*sin(e))*w*g);c.push(.20*tone,.125*tone,.070*tone)}for(let j=0;j<3;j++){const l=(j+1)%3;i.push(k+j,k+l,k+3+j,k+l,k+3+l,k+3+j)}}
 for(let k=0;k<130;k++){const e=r()*2*PI,f=Math.sqrt(r()),wide=.055+.10*f;add(V(.028*f*cos(e),.50-.05*r(),.028*f*sin(e)),V(wide*cos(e)*(.7+.6*r()),-.01+.06*r(),wide*sin(e)*(.7+.6*r())),.0032,.6+.8*r())}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(i);g.computeVertexNormals()
 const n=new T.MeshStandardMaterial({vertexColors:true,roughness:.85});n.onBeforeCompile=s=>{s.uniforms.lag=lag;s.vertexShader='uniform float lag;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float d_=max(0.,.42-position.y);transformed.x+=lag*d_*d_*.55;}')};n.customProgramCacheKey=()=>'besom'
 const tie=new T.TorusGeometry(.031,.004,5,14).rotateX(PI/2),wire=new T.MeshStandardMaterial({color:0x8a7a5c,roughness:.6}),twigs=new T.Mesh(g,n)
 root.add(new T.Mesh(stick,m),twigs);for(const y of [.44,.36]){const o=new T.Mesh(tie,wire);o.position.y=y;o.scale.setScalar(1+(.44-y)*2.5);root.add(o)}
 root.traverse(o=>{o.castShadow=true;o.receiveShadow=true});root.name='broom'
 return {root,bend(k:number){lag.value=k},dispose(){for(const q of [stick,g,tie])q.dispose();for(const q of [m,n,wire])q.dispose()}}
}

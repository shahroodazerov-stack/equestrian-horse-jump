// Your two hands on the horse: what is in the right one, how it lies on the
// coat, and the left one, that lies on him too, as everybody's does.
import * as T from 'three'
import {V,clip} from '../../mesh'
import type {Loose} from '../loose'
import {arm,chestAt,shoulderAt,type Shapes} from './arm'
import {contact,type Lies} from './contact'
import {thing,type Thing} from './things'
import type {Hit} from './touch'
export {cuffAt,cuffTo,sleeve} from "./old-grip"

export type Tool='dandy'|'body'|'pick'|'hand'|'clip'
type Held={palm:readonly [number,number,number],turn:number,lift:number,shapes:Shapes,what:Lies['what']}
// Where the palm is on each thing, how far the fingers are turned across it, how
// high the thing stands over the coat, and what the fingers do.
const held:Record<Tool,Held>={
 dandy:{palm:[.004,.030,-.004],turn:.20,lift:.046,shapes:{brush:{by:1,round:.030}},what:'brush'},
 body:{palm:[.004,.024,-.006],turn:.14,lift:.020,shapes:{brush:{by:1,round:.045}},what:'body'},
 pick:{palm:[.124,.026,0],turn:.10,lift:.004,shapes:{pick:{by:1,round:.012}},what:'fist'},
 hand:{palm:[0,.001,0],turn:0,lift:0,shapes:{flat:1},what:'flat'},
 clip:{palm:[0,.05,-.10],turn:0,lift:0,shapes:{clip:{by:1,round:.026}},what:'fist'}
}
const soft=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
export type Grip=ReturnType<typeof grip>
export function grip(world:T.Object3D,camera:T.PerspectiveCamera,l?:Loose,{few=false}:{few?:boolean}={}){
 const root=new T.Group(),right=arm(world,1,{few}),left=arm(world,-1,{few}),felt=l&&contact(l),tools=new Map<Tool,T.Group>();root.name='Hand';root.matrixAutoUpdate=false;world.add(root)
 for(const t of ['dandy','body','pick'] as const){const g=thing(t as Thing);g.visible=false;root.add(g);tools.set(t,g)}
 let tool:Tool='dandy',clock=0,shapes:Shapes|undefined,what:Lies['what']|undefined
 const x=V(),y=V(),z=V(),m=new T.Matrix4(),q=new T.Quaternion(),at=V(),to=V(),out=V(),was=V(),drag=V(),shoulder=V(),body=V(),pole=V();let fresh=true
 const other={on:0,held:V(),goal:V(),u:1,from:V(),normal:V(0,0,1),want:V(),to:V(),lift:0,hoof:0}
 function take(t:Tool){
  tool=t;for(const [k,g] of tools)g.visible=k===t
  // The tip of the hook is where the pointer is. The handle lies beside it, a
  // little towards the elbow.
  if(t==='pick'){const g=tools.get(t)!;q.setFromAxisAngle(V(0,1,0),.55);g.quaternion.setFromRotationMatrix(m.makeBasis(V(0,-1,0),V(-1,0,0),V(0,0,-1))).premultiply(q);g.position.set(.124,.037,0).applyQuaternion(q)}
 }
 take(tool)
 return {
  root,right,left,felt,take,get tool(){return tool},
  // Another way to hold it, for instance round a leg.
  shape(s?:Shapes,as?:Lies['what']){shapes=s;what=as},
  show(on:boolean){root.visible=on;right.show(on);if(!on){felt?.lay(0);fresh=true}},
  // Laid on the coat at a point, pressed a little into it. `run` is the way the
  // fingers point, if not away from the elbow.
  lay(p:T.Vector3,normal:T.Vector3,press:number,{tilt=0,hit,dt=1/60,run,from}:{tilt?:number,hit?:Hit,dt?:number,run?:T.Vector3,from?:T.Vector3}={}){
   const h=held[tool];clock+=dt;y.copy(normal)
   shoulderAt(camera,1,p,shoulder);if(from)shoulder.copy(from)
   // The fingers point away from the elbow, and trail a little behind the hand.
   if(fresh){was.copy(p);drag.set(0,0,0)}drag.lerp(at.subVectors(p,was).divideScalar(Math.max(dt,1e-3)).clampLength(0,1.2),Math.min(1,dt*7));was.copy(p)
   if(run)z.copy(run);else z.subVectors(p,shoulder).addScaledVector(V(0,1,0),.34);z.addScaledVector(drag,-.10);z.addScaledVector(y,-z.dot(y)).normalize();x.crossVectors(y,z)
   if(tilt){q.setFromAxisAngle(x,tilt);y.applyQuaternion(q);z.applyQuaternion(q)}
   m.makeBasis(x,y,z).setPosition(at.copy(p).addScaledVector(normal,h.lift+.016*(1-press)-.003*press));root.matrix.copy(m);root.matrixWorldNeedsUpdate=true
   const turn=h.turn;at.set(...h.palm);if(tool==='pick')at.applyAxisAngle(V(0,1,0),.55);at.applyMatrix4(m)
   to.set(Math.sin(turn+(tool==='pick'?.55:0)),0,Math.cos(turn+(tool==='pick'?.55:0))).transformDirection(m);out.copy(y)
   right.lay({at,to,out,shoulder,body:chestAt(camera,1,body),pole:pole.set(0,-1,0).addScaledVector(x,-.42),shapes:shapes??h.shapes,press,seconds:clock})
   felt?.lay(0,{at,to,out,elbow:right.elbow,side:1,press,what:what??h.what,hit});felt?.step(dt);fresh=false
  },
  // Time goes on without a hand on him: the hair stands up again.
  rest(dt:number){felt?.lay(0);felt?.step(dt)},
  // The left hand beside the right one, flat on him. It stays where it is and is
  // set down again farther along when the work has gone too far away. `cast` asks
  // the horse what is under a point of the picture.
  second(near:T.Vector3|undefined,cast:(p:T.Vector3)=>Hit|undefined,{dt=1/60,aside=.33,low=.10}:{dt?:number,aside?:number,low?:number}={}){
   const o=other,e=camera.matrixWorld.elements;if(near)o.want.copy(near).add(at.set(-e[0],-e[1],-e[2]).multiplyScalar(aside)).add(at.set(-e[4],-e[5],-e[6]).multiplyScalar(low))
   const wanted=near?cast(o.want):undefined,ok=!!wanted&&wanted.region!=='face'&&wanted.normal.dot(at.subVectors(camera.position,wanted.at).normalize())>.35
   if(ok&&(o.on<.02||o.u>=1&&o.held.distanceTo(wanted.at)>.23)){o.from.copy(o.on<.02?wanted.at:o.held);o.goal.copy(wanted.at);o.u=o.on<.02?1:0;o.held.copy(o.from)}
   if(o.u<1){o.u=Math.min(1,o.u+dt/.62);o.held.lerpVectors(o.from,o.goal,soft(o.u))}
   const lies=o.on>.02||ok?cast(o.held):undefined,stays=!!lies&&lies.region!=='face'&&(!near||o.held.distanceTo(near)<.62)&&lies.normal.dot(at.subVectors(camera.position,lies.at).normalize())>.2;o.on=clip(o.on+(stays&&near?dt/.45:-dt/.35))
   if(o.on<=.02||!lies){left.show(false);felt?.lay(1);o.on=lies?o.on:0;return}
   const up=Math.sin(Math.PI*clip(o.u)),away=1-soft(o.on);o.normal.lerp(lies.normal,o.on<.1?1:Math.min(1,dt*8)).normalize();y.copy(o.normal)
   shoulderAt(camera,-1,lies.at,shoulder);z.subVectors(lies.at,shoulder).addScaledVector(V(0,1,0),.12).addScaledVector(at.set(e[0],e[1],e[2]),.10);z.addScaledVector(y,-z.dot(y)).normalize();x.crossVectors(y,z)
   at.copy(lies.at).addScaledVector(y,.001+.045*up+.10*away).add(to.set(0,-.30*away,0));to.copy(z);if(up>.01)to.addScaledVector(y,.25*up).normalize();out.copy(y).addScaledVector(z,-.25*up).normalize()
   const press=(1-up)*(1-away)*.55;left.show(true);left.lay({at,to,out,shoulder,body:chestAt(camera,-1,body),pole:pole.set(0,-1,0).addScaledVector(x,.35),shapes:{flat:1-.6*up,rest:.6*up},press,seconds:clock})
   felt?.lay(1,{at,to,out,elbow:left.elbow,side:-1,press:press*1.7,what:'flat',hit:up<.1&&away<.1?lies:undefined})
  },
  // The left hand round the front of a hoof, from below. `inner` is the way to
  // the middle of the horse.
  hold(hoof?:T.Matrix4,inner=1){
   if(!hoof){if(other.hoof){other.hoof=0;left.show(false);other.on=0}return}
   other.hoof=1;at.set(.078,.016,-.004*inner).applyMatrix4(hoof);to.set(0,.10,inner).normalize().transformDirection(hoof);out.set(1,.05,0).normalize().transformDirection(hoof)
   left.show(true);left.lay({at,to,out,shoulder:shoulderAt(camera,-1,at,shoulder),body:chestAt(camera,-1,body),shapes:{under:{by:1,round:.055}},press:.8,seconds:clock});felt?.lay(1)
  },
  dispose(){world.remove(root);right.dispose();left.dispose();felt?.dispose()}
 }
}

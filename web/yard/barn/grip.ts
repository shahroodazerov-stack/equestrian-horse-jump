// Your two hands on the horse: what is in the right one, how it lies on the
// coat, and the left one, that lies on him too, as everybody's does.
import * as T from 'three'
import {V,clip} from '../../mesh'
import type {Loose} from '../loose'
import {arm,chestAt,shoulderAt,type Shapes} from './arm'
import {contact,type Lies} from './contact'
import {thing,type Thing} from './things'
import type {Cloth} from './sleeve'
import type {Hit} from './touch'

export type Tool='dandy'|'body'|'pick'|'hand'|'clip'
type Held={palm:readonly [number,number,number],turn:number,pitch?:number,lift:number,shapes:Shapes,what:Lies['what']}
// Where the palm is on each thing, how far the fingers are turned across it, how
// high the thing stands over the coat, and what the fingers do.
const held:Record<Tool,Held>={
 dandy:{palm:[-.012,.030,-.006],turn:.20,lift:.046,shapes:{brush:{by:1,round:.030}},what:'brush'},
 body:{palm:[.004,.0235,-.030],turn:0,lift:.020,shapes:{flat:.72,brush:{by:.28,round:.05}},what:'body'},
 pick:{palm:[.124,.026,0],turn:.10,lift:.004,shapes:{pick:{by:1,round:.012}},what:'fist'},
 hand:{palm:[0,.001,0],turn:0,lift:0,shapes:{flat:1},what:'flat'},
 clip:{palm:[0,.066,-.122],turn:0,pitch:.19,lift:0,shapes:{clip:{by:1,round:.026}},what:'fist'}
}
const soft=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
// How thick the leg is where the hand meets it. Above the knee it is too thick to
// be held, and there the hand lies flat.
export const roundLeg=(h:Hit|undefined,press:number)=>{if(!h||press<.02||h.region!=='legs'||h.rest.y>.62)return 0;const y=h.rest.y;return y<.12?.045:y<.24?.040:y<.46?.034:.050}
export type Grip=ReturnType<typeof grip>
export function grip(world:T.Object3D,camera:T.PerspectiveCamera,l?:Loose,{few=false,cloth}:{few?:boolean,cloth?:Cloth}={}){
 const root=new T.Group(),right=arm(world,1,{few,cloth}),left=arm(world,-1,{few,cloth}),felt=l&&contact(l),tools=new Map<Tool,T.Group>();root.name='Hand';root.matrixAutoUpdate=false;world.add(root)
 for(const t of ['dandy','body','pick'] as const){const g=thing(t as Thing);g.visible=false;if(t==='body')g.rotation.y=Math.PI/2+.08 // the hand goes in under the strap from the end
  root.add(g);tools.set(t,g)}
 let tool:Tool='dandy',clock=0,shapes:Shapes|undefined,what:Lies['what']|undefined
 const x=V(),y=V(),z=V(),m=new T.Matrix4(),q=new T.Quaternion(),at=V(),to=V(),out=V(),was=V(),drag=V(),shoulder=V(),body=V(),pole=V();let fresh=true,alone=9
 const other={on:0,held:V(),goal:V(),u:1,from:V(),normal:V(0,0,1),want:V(),to:V(),side:1e9,seek:0,hoof:0}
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
  // The first touch after a while makes his skin shiver once, as for a fly.
  lay(p:T.Vector3,normal:T.Vector3,press:number,{tilt=0,hit,dt=1/60,run,around=0}:{tilt?:number,hit?:Hit,dt?:number,run?:T.Vector3,around?:number}={}){
   const h=held[tool];clock+=dt;y.copy(normal);if(press>.45){if(alone>4&&hit&&!around)felt?.shiver(hit.rest);alone=0}else alone+=dt
   shoulderAt(camera,1,p,shoulder)
   // The fingers point away from the elbow, and trail a little behind the hand.
   if(fresh){was.copy(p);drag.set(0,0,0)}drag.lerp(at.subVectors(p,was).divideScalar(Math.max(dt,1e-3)).clampLength(0,1.2),Math.min(1,dt*7));was.copy(p)
   if(run)z.copy(run);else z.subVectors(p,shoulder).addScaledVector(V(0,1,0),.34);z.addScaledVector(drag,-.10);z.addScaledVector(y,-z.dot(y)).normalize();x.crossVectors(y,z)
   if(tilt){q.setFromAxisAngle(x,tilt);y.applyQuaternion(q);z.applyQuaternion(q)}
   m.makeBasis(x,y,z).setPosition(at.copy(p).addScaledVector(normal,h.lift+.016*(1-press)-.003*press));root.matrix.copy(m);root.matrixWorldNeedsUpdate=true
   if(around){
    // Round a leg: the palm at the side of it, the fingers behind the tendon and
    // the thumb in front.
    const e=camera.matrixWorld.elements;z.subVectors(camera.position,p).setY(0).normalize();out.set(e[0],0,e[2]).normalize().addScaledVector(z,.42).normalize();to.copy(z).negate().addScaledVector(V(0,1,0),.10);to.addScaledVector(out,-to.dot(out)).normalize()
    at.copy(p).addScaledVector(normal,-around).addScaledVector(out,around+.012*(1-press));right.lay({at,to,out,shoulder,body:chestAt(camera,1,body),shapes:shapes??{wrap:{by:1,round:around}},press,seconds:clock})
    felt?.lay(0,{at,to,out,elbow:right.elbow,side:1,press,what:'wrap'});felt?.step(dt);fresh=false;return
   }
   const turn=h.turn;at.set(...h.palm);if(tool==='pick')at.applyAxisAngle(V(0,1,0),.55);at.applyMatrix4(m)
   to.set(Math.sin(turn+(tool==='pick'?.55:0)),-Math.sin(h.pitch??0),Math.cos(turn+(tool==='pick'?.55:0))*Math.cos(h.pitch??0)).transformDirection(m);out.copy(y);if(h.pitch)out.addScaledVector(z,Math.tan(h.pitch)).normalize()
   right.lay({at,to,out,shoulder,body:chestAt(camera,1,body),pole:pole.set(0,-1,0).addScaledVector(x,-.42),shapes:shapes??h.shapes,press,seconds:clock})
   felt?.lay(0,{at,to,out,elbow:right.elbow,side:1,press,what:what??h.what,hit});felt?.step(dt);fresh=false
  },
  // Time goes on without a hand on him: the hair stands up again.
  rest(dt:number){alone+=dt;felt?.lay(0);felt?.step(dt)},
  // The left hand beside the right one, flat on him. It stays where it is and is
  // set down again farther along when the work has gone too far away. `cast` asks
  // the horse what is under a point of the picture.
  second(near:T.Vector3|undefined,cast:(p:T.Vector3)=>Hit|undefined,{dt=1/60,aside=.33,low=.10}:{dt?:number,aside?:number,low?:number}={}){
   const o=other,e=camera.matrixWorld.elements;let wanted:Hit|undefined
   // Beside the other one if he is there, and else lower down.
   o.seek-=dt
   if(near){
    // Out of the way of the strokes: he counts from the place where the other one last turned round.
    const x=near.x*e[0]+near.y*e[1]+near.z*e[2];o.side=o.on<.02&&o.side===1e9?x:Math.min(o.side+dt*.10,x);const over=x-o.side
    // The whole hand must find room there, not only the middle of the palm.
    const holds=(h:Hit)=>[[0,.105],[-.045,.06],[.045,.07]].every(([a,b])=>{o.to.copy(h.at).add(at.set(e[0],e[1],e[2]).multiplyScalar(a)).add(at.set(e[4],e[5],e[6]).multiplyScalar(b));const q=cast(o.to);return !!q&&q.region!=='face'&&q.at.distanceTo(o.to)<.07})
    if(o.seek<=0&&o.u>=1){o.seek=.14;for(const [a,b] of [[aside,low],[aside*.8,low+.13],[aside*.42,low+.24],[aside*.95,low-.14],[aside*.62,low+.05]]){
    const hit=cast(o.want.copy(near).add(at.set(-e[0],-e[1],-e[2]).multiplyScalar(a+over)).add(at.set(-e[4],-e[5],-e[6]).multiplyScalar(b)))
    if(hit&&hit.at.distanceTo(shoulderAt(camera,-1,hit.at,shoulder))<.60&&hit.region!=='face'&&hit.region!=='poll'&&hit.region!=='legs'&&hit.rest.y>.86&&hit.at.distanceTo(o.want)<.30&&hit.normal.dot(at.subVectors(camera.position,hit.at).normalize())>.55&&holds(hit)){wanted=hit;break}
    }}
   }else o.side=1e9
   const ok=!!wanted
   if(wanted&&(o.on<.02||o.u>=1&&o.held.distanceTo(wanted.at)>.23)){o.from.copy(o.on<.02?wanted.at:o.held);o.goal.copy(wanted.at);o.u=o.on<.02?1:0;o.held.copy(o.from)}
   if(o.u<1){o.u=Math.min(1,o.u+dt/.62);o.held.lerpVectors(o.from,o.goal,soft(o.u))}
   const lies=o.on>.02||ok?cast(o.held):undefined,stays=!!lies&&lies.region!=='face'&&(!near||o.held.distanceTo(near)<.56)&&lies.normal.dot(at.subVectors(camera.position,lies.at).normalize())>.2;o.on=clip(o.on+(stays&&near?dt/.45:-dt/.35))
   if(o.on<=.02||!lies){left.show(false);felt?.lay(1);o.on=lies?o.on:0;return}
   const up=Math.sin(Math.PI*clip(o.u)),away=1-soft(o.on);o.normal.lerp(lies.normal,o.on<.1?1:Math.min(1,dt*8)).normalize();y.copy(o.normal)
   shoulderAt(camera,-1,lies.at,shoulder);z.subVectors(lies.at,shoulder).addScaledVector(V(0,1,0),.20).addScaledVector(at.set(e[0],e[1],e[2]),.10);z.addScaledVector(y,-z.dot(y)).normalize();x.crossVectors(y,z)
   at.copy(lies.at).addScaledVector(y,.001+.045*up+.10*away).add(to.set(0,-.30*away,0));to.copy(z);if(up>.01)to.addScaledVector(y,.25*up).normalize();out.copy(y).addScaledVector(z,-.25*up).normalize()
   const press=(1-up)*(1-away)*.55;left.show(true);left.lay({at,to,out,shoulder,body:chestAt(camera,-1,body),pole:pole.set(0,-1,0).addScaledVector(x,.35),shapes:{flat:1-.6*up,rest:.6*up},press,seconds:clock})
   felt?.lay(1,{at,to,out,elbow:left.elbow,side:-1,press:press*1.7,what:'flat',hit:up<.1&&away<.1?lies:undefined})
  },
  // The left hand round the front of a hoof, from below.
  hold(hoof?:T.Matrix4){
   if(!hoof){if(other.hoof){other.hoof=0;left.show(false);other.on=0}return}
   other.hoof=1;// It comes from the left, whichever foot it is, and the fingers go round the toe to the right.
   const e=camera.matrixWorld.elements,way=(e[0]*hoof.elements[8]+e[1]*hoof.elements[9]+e[2]*hoof.elements[10])<0?-1:1
   at.set(.070,.014,-.022*way).applyMatrix4(hoof);to.set(.18,.06,way).normalize().transformDirection(hoof);out.set(1,.05,-.18*way).normalize().transformDirection(hoof)
   left.show(true);left.lay({at,to,out,shoulder:shoulderAt(camera,-1,at,shoulder),body:chestAt(camera,-1,body),shapes:{under:{by:1,round:.055}},press:.8,seconds:clock});felt?.lay(1)
  },
  dispose(){world.remove(root);right.dispose();left.dispose();felt?.dispose()}
 }
}

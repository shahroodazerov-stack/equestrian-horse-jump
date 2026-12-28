// A person of the story who walks, reaches and touches. The figures at the rail are blended
// from poses; whoever comes to a horse needs feet that stay where they are put down
// and a hand that ends at a place in the world. So the pose is worked out here from the ends:
// the feet from a list of steps, the hands from what they hold, the trunk between them.
//
// Everything is a function of the seconds one asks for, without memory. The frame is X ahead,
// Y up, Z to the right, and an angle about Y turns to the left when it grows. Somebody at angle
// a looks along (cos a, -sin a) in x and z.
import * as T from 'three'
import {body,packOf,lit} from './cast-body'
import {bones,carrier} from './crowd-pack'
import {recorded,signals} from './crowd-restless'

const {PI,sin,cos,min,max,abs,sqrt,hypot,floor,exp}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),tau=2*PI
export const clip=(x:number,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a:number,b:number,k:number)=>a+(b-a)*k,ease=(x:number)=>{const k=clip(x);return k*k*(3-2*k)}
// Up at the start, down at the end, within so many seconds.
export const swell=(t:number,long:number,rise:number,fall:number)=>t<=0||t>=long?0:ease(t/rise)*ease((long-t)/fall)
export const near=(a:number)=>a-tau*Math.round(a/tau)
export const ahead=(a:number)=>V(cos(a),0,-sin(a)),toward=(x:number,z:number)=>Math.atan2(-z,x)
const no=(n:string)=>bones.indexOf(n),Y=V(0,1,0)

// ---- Steps ------------------------------------------------------------------------------
// Where somebody is meant to be at a second, and which way they face there.
export type Place={x:number,z:number,turn:number}
export type Path=(t:number)=>Place
// Places with the second at which they are reached and left. Between two of them one goes at an even
// pace that begins and ends softly.
export type Stop={at:number,go?:number,x:number,z:number,turn:number,soft?:number,back?:boolean}
export function path(stops:readonly Stop[]):Path{
 return t=>{
  let i=0;while(i<stops.length-1&&t>=stops[i+1].at)i++
  const a=stops[i],b=stops[i+1],go=a.go??a.at;if(!b||t<=go){
   // Before the first place they come from further away, at the pace of the first walk.
   if(i===0&&t<go&&b){const v=1/((b.at-go)*(1-min(.45,(b.soft??.45)/(b.at-go))/2));return {x:a.x+(b.x-a.x)*v*(t-go),z:a.z+(b.z-a.z)*v*(t-go),turn:a.turn}}
   return a}
  const long=b.at-go,u=(t-go)/long,s=min(.45,(b.soft??.45)/long),first=i===0&&a.go===undefined
  // Speed rises over `s` of the time and falls over `s` at the end.
  const run=(q:number)=>{const f=first?0:s;let d=0;const top=1/(1-f/2-s/2);d=q<f?top*q*q/(2*f):q<1-s?top*(q-f/2):1-top*(1-q)**2/(2*s);return d}
  const k=run(u),w=near(b.turn-a.turn),dx=b.x-a.x,dz=b.z-a.z,along=hypot(dx,dz)
  // Whoever goes further than a step or two looks where they go, and turns at the end.
  let turn=a.turn+w*ease((u-.08)/.84);if(along>1&&!b.back){const d=a.turn+near(toward(dx,dz)-a.turn);turn=d+near(b.turn-d)*ease((along*(k-1)+.75)/.75);if(!first)turn=a.turn+near(turn-a.turn)*ease(along*k/.6)}
  return {x:mix(a.x,b.x,k),z:mix(a.z,b.z,k),turn}
 }
}
type Plant={x:number,z:number,turn:number,on:number,off:number}
export type Steps=[Plant[],Plant[]]
// No two steps are alike: this one a finger's breadth longer, that one a little further out, and each foot turned as it comes.
const uneven=(n:number,j:number,go:number)=>{const k=clip((go-.12)/.3),h=(a:number)=>{const x=sin(n*12.99+j*37.7+a)*4375.85;return 2*(x-floor(x))-1};return [k*.020*h(1),k*.009*h(2),k*.045*h(3)]}
// Feet for a path: left and right in turn, each set down where the hips will be over it in the middle of
// its time on the ground. Where that is where it stands already, it stays.
export function steps(way:Path,from:number,to:number,pace=.54,wide=.085,first=0):Steps{
 const out:Steps=[[],[]],round=2*pace,stance=round*.62
 for(const j of [0,1]){
  const side=j?1:-1;let last:Plant|undefined
  for(let on=from+(j^first?pace:0)-round;on<to;on+=round){
   const p=way(on+stance*.5),v=hypot(way(on+stance).x-way(on).x,way(on+stance).z-way(on).z),apart=wide+(v<.12?.018:0),[on_,out_,turn_]=uneven(Math.round((on-from)/pace),j,v),toe=p.turn-side*(v<.12?.19:.10)+turn_,c=cos(p.turn),s=sin(p.turn),x=p.x+side*(apart+out_)*s+on_*c,z=p.z+side*(apart+out_)*c-on_*s
   if(last&&hypot(last.x-x,last.z-z)<.055&&abs(near(toe-last.turn))<.16){last.off=on+stance;continue}
   if(last)last.off=min(last.off,on-round*.36)
   last={x,z,turn:last?last.turn+near(toe-last.turn):toe,on,off:on+stance};out[j].push(last)
  }
  if(last)last.off=1e9
 }
 return out
}
// The same for somebody who breaks into a run or comes out of one: how long a step takes, and for how much of the time
// until its next one a foot is on the ground. Below a half there are moments without any.
export function strides(way:Path,from:number,to:number,pace:(t:number)=>number,share:(t:number)=>number,wide=.085,first=0):Steps{
 const out:Steps=[[],[]],at=[from];while(at.at(-1)!<to)at.push(at.at(-1)!+pace(at.at(-1)!))
 for(let k=0;k<at.length-2;k++){
  const j=(k+first)%2,side=j?1:-1,on=at[k],stance=(at[k+2]-on)*share(on),p=way(on+stance*.46),v=hypot(way(on+stance).x-way(on).x,way(on+stance).z-way(on).z)/stance,apart=wide*(v>2.4?.55:1)+(v<.15?.018:0),[on_,out_,turn_]=uneven(k,j,v*stance),toe=p.turn-side*(v<.15?.19:v>2.4?.03:.10)+turn_,c=cos(p.turn),s=sin(p.turn),x=p.x+side*(apart+out_)*s+on_*c,z=p.z+side*(apart+out_)*c-on_*s,last=out[j].at(-1)
  if(last&&hypot(last.x-x,last.z-z)<.055&&abs(near(toe-last.turn))<.16){last.off=on+stance;continue}
  out[j].push({x,z,turn:last?last.turn+near(toe-last.turn):toe,on,off:on+stance})
 }
 for(const l of out)if(l.length)l.at(-1)!.off=1e9
 return out
}
export type Foot={x:number,z:number,turn:number,up:number,roll:number,held:number,lands:number}
// One foot at a second. `roll` above 0 is the heel up, below 0 the toes. `held` is how much it carries, `lands` how
// much of his weight is just coming down on it.
export function footAt(list:readonly Plant[],t:number):Foot{
 let i=list.length-1;while(i>0&&list[i].on>t)i--
 const a=list[i],b=list[i+1],size=(p?:Plant,q?:Plant)=>p&&q?clip(hypot(p.x-q.x,p.z-q.z)/.62):0,came=size(list[i-1],a),goes=size(a,b)
 if(!b||t<=a.off){
  // The heel comes first, the foot rolls down, and before it leaves the heel goes up.
  // The weight comes over with it: all at once, the hips jumped two centimetres to the side at every step.
  const down=came*(1-ease((t-a.on)/.13)),up=b?ease((t-a.off+.24)/.24):0
  return {x:a.x,z:a.z,turn:a.turn,up:0,roll:-.26*down+up*(.12+.50*goes),held:(1-up)*(came?ease((t-a.on)/.13):1),lands:came*ease((t-a.on)/.10)*(1-ease((t-a.on-.10)/.24))}
 }
 const u=clip((t-a.off)/(b.on-a.off)),k=ease(u*.94+.03),high=sin(PI*u)
 return {x:mix(a.x,b.x,k),z:mix(a.z,b.z,k),turn:mix(a.turn,b.turn,k),up:(.028+.052*goes)*high**.8,roll:(.12+.50*goes)*(1-ease(u/.55))*(1+.3*high)-.26*goes*ease((u-.55)/.45),held:0,lands:0}
}

// ---- Hands ------------------------------------------------------------------------------
// `at` is what the hand is at: a point `reach` metres from the wrist along the fingers and `off`
// metres out of the palm. `to` is where the fingers point, `palm` where the palm looks, `curl` how far the
// fingers close (1 is a fist), `thumb` how far the thumb comes over, `pinch` how far its tip lies in front of the fingers, to hold something flat, `open` how far
// the fingers of an open hand stand apart (1 is wide), `out` where the elbow goes.
export type Hold={at:T.Vector3,to:T.Vector3,palm:T.Vector3,reach?:number,off?:number,curl?:number,thumb?:number,pinch?:number,open?:number,out?:T.Vector3}
// A hold for a second. Several in turn, each with the second at which the hand sets out for it and how long it takes.
export type Turn=readonly [at:number,long:number,hold:(t:number,me:Rig)=>Hold|undefined]
export type Look=readonly [at:number,long:number,what:(t:number,me:Rig)=>T.Vector3]
export type Doing={
 path:Path,steps:Steps,left?:readonly Turn[],right?:readonly Turn[],looks:readonly Look[]
 lean?:number,side?:number,twist?:number,low?:number,toes?:number,sway?:number,chin?:number,tilt?:number,nod?:number
 // `toes`: how far the heels are off the ground, in radians, for whoever has to reach up.
 face?:(f:Float32Array)=>void,heed?:number,arms?:number // how far the arms swing at the walk
}
// `tuck`: how far the seat goes under. The young man's body was made with a hollow back, and at the walk his jacket stood out behind.
export type Person={who:string,heel?:number,ball:number,wide?:number,belly?:number,apart?:number,slack?:number,beat:number,tuck?:number}
const basis=new T.Matrix4()
const framed=(x:T.Vector3,z:T.Vector3)=>{const a=x.clone().normalize(),c=z.clone().addScaledVector(a,-a.dot(z)).normalize();return new T.Quaternion().setFromRotationMatrix(basis.makeBasis(a,V().crossVectors(c,a),c))}
// Along a bow round the shoulder, never through it.
const bow=(p:T.Vector3,q:T.Vector3,k:number,front:T.Vector3)=>{
 const l=mix(p.length(),q.length(),k),a=p.clone().normalize(),b=q.clone().normalize(),far=.5-.5*a.dot(b),m=a.clone().add(b).addScaledVector(front,2.0*far*far).normalize(),turned=(u:T.Vector3,v:T.Vector3,k:number)=>{const w=Math.acos(clip(u.dot(v),-1,1)),d=sin(w);return d<1e-4?u.clone():u.clone().multiplyScalar(sin((1-k)*w)/d).addScaledVector(v,sin(k*w)/d)}
 return turned(turned(a,m,k),turned(m,b,k),k).setLength(l)}
const wide=64
export type Rig=ReturnType<typeof rig>
export function rig(world:T.Object3D,me:Person,low:boolean){
 const {frame,names}=packOf(me.who)!,J=Array.from({length:26},(_,b)=>V(frame.joints[3*b],frame.joints[3*b+1],frame.joints[3*b+2])),Q=J.map(()=>new T.Quaternion()),A=J.map(()=>V()),high=-frame.floor
 const watch=max(0,names.indexOf('watch')),local=(b:number)=>new T.Quaternion().fromArray(frame.turns,(watch*26+b)*4),rest=J.map((_,b)=>local(b))
 const data=new Float32Array(wide*4),stage={value:new T.DataTexture(data,wide,1,T.RGBAFormat,T.FloatType)}
 const calm={nearTo:{value:new T.Vector4()},nearEdge:{value:new T.Vector2(0,1)},grain:{value:0},seatGlow:{value:V()},ringGlow:{value:V()},beamed:{value:1},ringed:{value:1}}
 const him=body(me.who,stage,lit.live??calm,low,{x:0,y:0,z:0});world.add(him.mesh)
 const eyes=V(J[5].x+.075,J[5].y+.075,0),q=new T.Quaternion(),put=(t:number,x:number,y:number,z:number,w:number)=>{data.set([x,y,z,w],t*4)}
 // What each arm and each leg is made of, and the frames of the hands at rest.
 const arm=['_l','_r'].map((s,j)=>{
  const [c,u,l,h,f,t,th]=['clavicle','upperarm','lowerarm','hand','fingers','tips','thumb'].map(n=>no(n+s)),a=J[l].clone().sub(J[u]),b=J[h].clone().sub(J[l]),m=V().crossVectors(a,b).normalize();if(m.z<0)m.negate()
  const along=J[f].clone().sub(J[h]).normalize(),thumb=J[th].clone().sub(J[h]);thumb.addScaledVector(along,-thumb.dot(along)).normalize();const palm=V().crossVectors(along,thumb).multiplyScalar(j?-1:1)
  return {c,u,l,h,f,t,th,upper:a.length(),fore:b.length(),Ru:framed(a,m),Rl:framed(b,m),b:b.clone().normalize(),along,palm,thumb,Rh:framed(along,palm),close:V().crossVectors(along,palm),over:new T.Quaternion().setFromUnitVectors(V().addScaledVector(along,5.1).addScaledVector(palm,4.7).addScaledVector(thumb,5.6).normalize(),V().addScaledVector(along,6.9).addScaledVector(palm,4.8).addScaledVector(thumb,-1.6).normalize()),knuckle:J[f].distanceTo(J[h]),length:a.length()+b.length()}
 })
 const leg=['_l','_r'].map(s=>{const [u,l,f]=['thigh','calf','foot'].map(n=>no(n+s)),a=J[l].clone().sub(J[u]),b=J[f].clone().sub(J[l]);return {u,l,f,thigh:a.length(),shin:b.length(),Ru:framed(a,V(0,0,1)),Rl:framed(b,V(0,0,1))}})
 const sole=J[leg[0].f].y-frame.floor
 // Two bones from `a` towards `b`, bent to the side of `pole`. Gives the joint between and moves an end that is too far.
 const between=(a:T.Vector3,b:T.Vector3,u:number,l:number,pole:T.Vector3)=>{const d=b.clone().sub(a),far=min(d.length(),(u+l)*.992),n=d.normalize();b.copy(a).addScaledVector(n,far);const x=(u*u-l*l+far*far)/(2*far),h=sqrt(max(0,u*u-x*x)),out=pole.clone().addScaledVector(n,-pole.dot(n)).normalize();return {joint:a.clone().addScaledVector(n,x).addScaledVector(out,h),out,n}}
 const real=new Float32Array(signals)
 const self={
  who:me.who,mesh:him.mesh,wears:him.wears,dyes:him.dyes,face:him.face,high,person:me,stage:data,body:him,
  // Of the last pose, in the frame of the world: where the hands, the eyes and a place on the trunk are.
  hands:[V(),V()],elbows:[V(),V()],wrists:[V(),V()],short:[0,0],eye:V(),turns:[new T.Quaternion(),new T.Quaternion()],root:{x:0,z:0,turn:0} as Place,feet:[] as Foot[],
  // From the frame of the person into the world and back.
  out(p:T.Vector3){const {x,z,turn}=self.root,c=cos(turn),s=sin(turn);return V(x+c*p.x+s*p.z,p.y,z-s*p.x+c*p.z)},
  own(p:T.Vector3){const {x,z,turn}=self.root,c=cos(turn),s=sin(turn),X=p.x-x,Z=p.z-z;return V(c*X-s*Z,p.y,s*X+c*Z)},
  outward(d:T.Vector3){const {turn}=self.root;return d.clone().applyAxisAngle(Y,turn)},
  inward(d:T.Vector3){return d.clone().applyAxisAngle(Y,-self.root.turn)},
  // What a hand holds: `reach` along the fingers and `off` out of the palm. Y is where the fingers point, Z where the palm looks.
  held(j:number,reach=.165,off=.013){const R=self.turns[j],a=arm[j],y=a.along.clone().applyQuaternion(R),z=a.palm.clone().applyQuaternion(R),x=V().crossVectors(y,z);return new T.Matrix4().makeBasis(x,y,z).setPosition(self.wrists[j].clone().addScaledVector(y,reach).addScaledVector(z,off))},
  // A place that goes with the breastbone, in the frame of the person at rest and from the ground.
  chest(x:number,y:number,z:number){return V(x,y-high,z).sub(J[3]).applyQuaternion(Q[3]).add(A[3])},
  // The same with the head, from the joint that carries it, and a way that goes with it: for whatever is held to an ear.
  skull(x:number,y:number,z:number){return V(x,y,z).applyQuaternion(Q[5]).add(A[5])},
  // The same place at rest, but it stays with the trunk: what lies round the neck does not turn with the head.
  nape(x:number,y:number,z:number){return V(x,y,z).add(J[5]).sub(J[3]).applyQuaternion(Q[3]).add(A[3])},
  skullward(x:number,y:number,z:number){return V(x,y,z).applyQuaternion(Q[5])},
  // `hand` is where the hand is in its swing: it hangs from the wrist and comes after the arm.
  hang(j:number,swing=0,hand=swing):Hold{
   const s=j?1:-1,a=arm[j],sh=A[a.u],k=.965*a.length,wideOut=(me.apart??.10)
   return {at:sh.clone().add(V(.045+.36*swing*k,-k*cos(.30*swing)-.10+.05*max(0,swing),s*wideOut)),to:V(.16+.55*max(0,swing)+.55*(hand-swing),-1,.02*s),palm:V(.10,.0,-s),reach:.10,curl:.34,thumb:.35,out:V(-1,-.05,s*.35)}
  },
  pose(t:number,d:Doing,place:{x:number,z:number,turn:number},far:number,shade=1,dark=0){
   const p=d.path(t),{beat}=me;self.root=p
   const feet=d.steps.map(l=>footAt(l,t)),lie=(me.heel??0);self.feet=feet
   // ---- The hips: over the feet, towards the one that carries, as high as the straighter leg allows.
   const mine=feet.map(f=>self.own(V(f.x,0,f.z))),c0=feet[0].held+.02,c1=feet[1].held+.02,over=(c1-c0)/(c0+c1),walking=clip(hypot(d.path(t+.15).x-d.path(t-.15).x,d.path(t+.15).z-d.path(t-.15).z)/.3)
   // What a real one does while he stands there, as in the stands, but these know that they are looked at.
   recorded(real,t,beat,false);const free_=(1-walking)*(d.sway??1),own_=(k:number,much:number,most:number)=>most*Math.tanh(much*real[k]/most)*free_
   const slow=sin(t*.37+beat*5)+.5*sin(t*.61+beat*9),shift=mix((d.side??0)+.006*slow*(d.sway??1)+own_(0,.6,.022),.024*over,walking),mid=(mine[0].x+mine[1].x)/2,hip=V(mix(mid*.75,.012,walking),0,mix((mine[0].z+mine[1].z)/2+shift,shift,walking))
   const swing=(feet[0].x-feet[1].x)*cos(p.turn)-(feet[0].z-feet[1].z)*sin(p.turn),stride=clip(swing/.62,-1,1)
   // A body has weight. Whoever sets off falls forward into the first step, whoever stops sits back, and in a bend one leans in.
   const h_=.2,was_=d.path(t-h_),will=d.path(t+h_),ax=(was_.x+will.x-2*p.x)/h_/h_,az=(was_.z+will.z-2*p.z)/h_/h_,ct=cos(p.turn),st=sin(p.turn),gives=(a:number,most:number)=>most*Math.tanh(.75*a/9.81/most)
   const lean=(d.lean??0)+own_(1,.4,.03)+gives(ct*ax-st*az,.12),tip=-1.35*shift*(1-.4*walking),bends=gives(st*ax+ct*az,.07)
   // The hips go with the feet. The shoulders come a little after them, then the arms, and the hands last of all.
   const later=(late:number)=>{const [l,r]=d.steps.map(q=>footAt(q,t-late));return {swing:clip(((l.x-r.x)*ct-(l.z-r.z)*st)/.62,-1,1),lands:l.lands+r.lands}},shoulders=later(.05),arms_=later(.08),hands_=later(.15)
   const breath=sin(t*(1.25+.3*sin(beat*7))+beat*7)
   Q[0].setFromAxisAngle(Y,-.10*stride*walking).multiply(q.setFromAxisAngle(V(1,0,0),tip+.5*bends)).multiply(q.setFromAxisAngle(V(0,0,1),-.35*lean+(me.tuck??0)))
   const ankles=feet.map((f,j)=>{
    const roll=(lie&&f.roll<0?f.roll*.2:f.roll)+lie+(d.toes??0)*(1-clip(f.up*20)),a=near(f.turn-p.turn),c=ahead(a),ball=max(.05,me.ball),pivot=roll>=0?ball:-.045,sx=-pivot,sy=sole,r=roll
    // About the ball while the heel is up, about the heel while the toes are.
    const x=pivot+sx*cos(r)+sy*sin(r),y=-sx*sin(r)+sy*cos(r);return {at:V(mine[j].x+c.x*x,y+f.up,mine[j].z+c.z*x),turn:a,roll:r}
   }),hips=leg.map(l=>J[l.u].clone().applyQuaternion(Q[0]).add(hip))
   const room=leg.map((l,j)=>{const g=ankles[j].at,w=(l.thigh+l.shin)*(1-.006-(me.slack??.004)-.010*(1-feet[j].held)-.012*walking-.017*feet[j].lands);return g.y+sqrt(max(.04,w*w-(g.x-hips[j].x)**2-(g.z-hips[j].z)**2))-hips[j].y}),soft=.010
   hip.y=-soft*Math.log(exp(-room[0]/soft)+exp(-room[1]/soft))-(d.low??0);for(const h of hips)h.y+=hip.y
   A[0].copy(J[0]).applyQuaternion(Q[0]).add(hip)
   for(const [j,l] of leg.entries()){
    const g=ankles[j],fwd=ahead(g.turn*.62),{joint,out,n}=between(hips[j],g.at,l.thigh,l.shin,fwd),side=V().crossVectors(out,n.clone().negate())
    Q[l.u].copy(framed(joint.clone().sub(hips[j]),side)).multiply(l.Ru.clone().invert());Q[l.l].copy(framed(g.at.clone().sub(joint),side)).multiply(l.Rl.clone().invert());Q[l.f].setFromAxisAngle(Y,g.turn).multiply(q.setFromAxisAngle(V(0,0,1),-g.roll));A[l.u].copy(hips[j]);A[l.l].copy(joint);A[l.f].copy(g.at)
   }
   // ---- The trunk. The shoulders go against the hips, and a little after the head.
   const goal=self.goal(t,d.looks,.0),slowly=self.goal(t-.10,d.looks,.55),/* What is straight behind turns nobody's head. */eye0=V(hip.x+.05,high+eyes.y-(d.low??0),hip.z),aim=(g:T.Vector3)=>{const v=self.own(g).sub(eye0);const y=Math.atan2(-v.z,v.x),behind=ease((PI-abs(y))/1.1);return [y*behind,Math.atan2(v.y,hypot(v.x,v.z))*behind]},[ya,pi]=aim(slowly),turned=.95*Math.tanh(ya/1.25),twist=(d.twist??0)+own_(3,.4,.07)+.30*turned+.16*shoulders.swing*walking
   for(const b of [1,2,3]){
    const u=carrier[b],k=[0,.30,.35,.35][b];Q[b].copy(Q[u]).multiply(q.setFromAxisAngle(Y,k*twist+(b===1?.10*shoulders.swing*walking:0))).multiply(q.setFromAxisAngle(V(1,0,0),-[0,.5,.55,.5][b]*tip*.95+.25*bends)).multiply(q.setFromAxisAngle(V(0,0,1),-[0,.25,.40,.35][b]*lean-[0,.45,.45,.10][b]*(me.tuck??0)+(b===3?.010*breath:0)));A[b].subVectors(J[b],J[u]).applyQuaternion(Q[u]).add(A[u])
   }
   // ---- The head: a third in the neck.
   const chest=Math.atan2(-V(1).applyQuaternion(Q[3]).z,V(1).applyQuaternion(Q[3]).x),yaw=chest+1.10*Math.tanh((near(ya)-chest)/1.15)+own_(4,.10,.07),pitch=.62*Math.tanh(pi/.66)*.86+(d.chin??0)+(d.nod??0)+own_(5,.16,.04)-.022*shoulders.lands
   const head=new T.Quaternion().setFromAxisAngle(Y,yaw).multiply(q.setFromAxisAngle(V(0,0,1),pitch)).multiply(q.setFromAxisAngle(V(1,0,0),(d.tilt??0)+own_(6,.35,.06)))
   Q[4].copy(Q[3]).slerp(head,.42);A[4].subVectors(J[4],J[3]).applyQuaternion(Q[3]).add(A[3]);Q[5].copy(head);A[5].subVectors(J[5],J[4]).applyQuaternion(Q[4]).add(A[4])
   self.eye.copy(self.out(eyes.clone().sub(J[5]).applyQuaternion(Q[5]).add(A[5])))
   // ---- Arms and hands.
   for(const [j,a] of arm.entries()){
    const s=j?1:-1,list=(j?d.right:d.left)??[]
    // The collar bone goes up and forward with a hand that reaches far.
    const base=(lift:number,push:number)=>{Q[a.c].copy(Q[3]).multiply(q.setFromAxisAngle(V(1,0,0),-s*lift)).multiply(q.setFromAxisAngle(Y,s*push));A[a.c].subVectors(J[a.c],J[3]).applyQuaternion(Q[3]).add(A[3]);A[a.u].subVectors(J[a.u],J[a.c]).applyQuaternion(Q[a.c]).add(A[a.c])}
    base(.012*breath,0)
    const free=(j?1.05:-.95)*walking*(d.arms??1)*.8,relaxed=()=>self.hang(j,arms_.swing*free+.03*breath,hands_.swing*free+.03*breath)
    const wristOf=(h:Hold)=>{const turn=framed(h.to,h.palm),R=turn.clone().multiply(a.Rh.clone().invert()),to=h.to.clone().normalize(),palm=h.palm.clone().addScaledVector(to,-to.dot(h.palm)).normalize();return {R,w:h.at.clone().addScaledVector(to,-(h.reach??.10)).addScaledVector(palm,-(h.off??.012)),curl:h.curl??.3,thumb:h.thumb??.3,pinch:h.pinch??0,open:h.open??.4,out:(h.out??V(-.5,-1,s*.35)).clone().normalize()}}
    const inside=(h?:Hold)=>h?wristOf(h):wristOf(relaxed())
    let i=list.length-1;while(i>=0&&list[i][0]>t)i--
    let now=inside(i>=0?list[i][2](t,self as Rig):undefined)
    if(i>=0){const k=ease((t-list[i][0])/list[i][1]);if(k<1){const was=inside(i>0?list[i-1][2](t,self as Rig):undefined),sh=A[a.u];now={R:was.R.clone().slerp(now.R,k),w:bow(was.w.clone().sub(sh),now.w.clone().sub(sh),k,V(1,-.1,s*.2).normalize()).add(sh),curl:mix(was.curl,now.curl,k),thumb:mix(was.thumb,now.thumb,k),pinch:mix(was.pinch,now.pinch,k),open:mix(was.open,now.open,k),out:was.out.clone().lerp(now.out,k).normalize()}}}
    const v=now.w.clone().sub(A[a.u]),far_=v.length()/a.length;base(.012*breath+.30*clip((v.y/a.length+.15)/.9)*clip((far_-.55)/.4),.34*clip((v.x/a.length-.35)/.6)*clip((far_-.75)/.25))
    const end=now.w.clone(),{joint,out,n}=between(A[a.u],end,a.upper,a.fore,now.out);self.short[j]=end.distanceTo(now.w);const hinge=V().crossVectors(out,n)
    Q[a.u].copy(framed(joint.clone().sub(A[a.u]),hinge)).multiply(a.Ru.clone().invert());A[a.l].copy(joint);Q[a.l].copy(framed(end.clone().sub(joint),hinge)).multiply(a.Rl.clone().invert());A[a.h].copy(end)
    // Half of the turn of a hand is made by the forearm.
    const rel=Q[a.l].clone().invert().multiply(now.R),dot=rel.x*a.b.x+rel.y*a.b.y+rel.z*a.b.z;let tw=2*Math.atan2(dot,rel.w);tw=near(tw);Q[a.l].multiply(q.setFromAxisAngle(a.b,.5*clip(tw,-2.2,2.2)))
    Q[a.h].copy(now.R)
    Q[a.f].copy(now.R).multiply(q.setFromAxisAngle(a.close,.95*now.curl));Q[a.t].copy(Q[a.f]).multiply(q.setFromAxisAngle(a.close,1.75*now.curl));Q[a.th].copy(now.R).multiply(q.setFromAxisAngle(a.along,(j?-1:1)*.75*now.thumb)).multiply(q.setFromAxisAngle(a.close,.30*now.thumb)).slerp(q.copy(now.R).multiply(a.over),now.pinch)
    for(const b of [a.f,a.th])A[b].subVectors(J[b],J[a.h]).applyQuaternion(Q[a.h]).add(A[a.h]);A[a.t].subVectors(J[a.t],J[a.f]).applyQuaternion(Q[a.f]).add(A[a.f])
    // No hand has four fingers in one line, unless it holds something flat.
    him.hand(j,(1-.85*now.pinch)*(.55+.9*clip(now.curl)*(1-.55*clip(now.curl))),clip(.75-1.6*now.curl)*(1-now.pinch)*.9*now.open);self.wrists[j].copy(self.out(end.clone()));self.elbows[j].copy(self.out(joint.clone()));self.hands[j].copy(self.out(a.along.clone().multiplyScalar(.10).addScaledVector(a.palm,.02).applyQuaternion(now.R).add(end)));self.turns[j].setFromAxisAngle(Y,p.turn).multiply(now.R)
   }
   // ---- What the shader reads.
   // One turn can be written in two ways. Where a bone is written the other way round than the one that carries it, the skin between
   // them would turn through nothing: black and orange splinters at the finger tips.
   for(let b=1;b<26;b++)if(Q[b].dot(Q[carrier[b]])<0){const o=Q[b];o.set(-o.x,-o.y,-o.z,-o.w)}
   const v=V();for(let b=0;b<26;b++){const t_=v.copy(J[b]).applyQuaternion(Q[b]).negate().add(A[b]),{x,y,z,w}=Q[b];put(2*b,x,y,z,w);put(2*b+1,.5*(t_.x*w+t_.y*z-t_.z*y),.5*(t_.y*w+t_.z*x-t_.x*z),.5*(t_.z*w+t_.x*y-t_.y*x),-.5*(t_.x*x+t_.y*y+t_.z*z))}
   const c=cos(place.turn),s=sin(place.turn),wx=place.x+c*p.x+s*p.z,wz=place.z-s*p.x+c*p.z
   put(52,wx,0,wz,PI/2+place.turn+p.turn);put(53,.62,.62,.62,1);put(54,dark,shade,.9,0);put(55,1,0,0,0);put(56,0,0,0,0);put(57,J[13].x,J[13].y,J[13].z,0)
   for(const [t_,b] of [[58,10],[59,12],[60,11],[61,13]])put(t_,A[b].x,A[b].y,A[b].z,0);put(62,A[5].x,A[5].y+.09,A[5].z,0);put(63,J[5].x,J[5].y,J[5].z,0)
   // How the sleeves are pulled about (sewn in cast-body.ts): the arm against the breastbone, the forearm against the arm.
   for(const [j,a] of arm.entries()){const up=V().subVectors(A[a.l],A[a.u]).normalize(),fore=V().subVectors(A[a.h],A[a.l]).normalize(),own=up.clone().applyQuaternion(q.copy(Q[3]).invert());him.sleeve(j,ease((Math.acos(clip(-own.y,-1,1))-.80)/1.15),ease((Math.acos(clip(up.dot(fore),-1,1))-.45)/1.35),ease((own.x*.8-(j?1:-1)*own.z*.6-.15)/.8))}
   stage.value.needsUpdate=true;him.at(0,far,wx,0,wz)
   const e=goal,ex=place.x+c*e.x+s*e.z,ez=place.z-s*e.x+c*e.z;him.watch(ex,e.y,ez,d.heed??1);him.mesh.visible=true
   // ---- The face. A blink with each turn of the eyes, and some between.
   him.face.fill(0);d.face?.(him.face);const every=3.1+beat,n=floor(t/every+beat*3),b_=t-(n-beat*3)*every-.9*(.5+.5*sin(n*12.9)),turnsNow=max(0,...d.looks.map(l=>swell(t-l[0]-.02,.20,.07,.11)));him.face[5]=max(him.face[5],swell(b_,.18,.06,.10),.9*turnsNow)
   return self
  },
  // What the eyes are on, `late` seconds behind and softer for the head.
  goal(t:number,looks:readonly Look[],soft:number){
   let i=looks.length-1;while(i>0&&looks[i][0]>t)i--
   const g=looks[i][2](t,self as Rig);if(i===0)return g
   const k=ease((t-looks[i][0])/(soft?max(soft,looks[i][1]):.12));return k>=1?g:looks[i-1][2](t,self as Rig).clone().lerp(g,k)
  },
  show(yes:boolean){him.mesh.visible=yes},
  drop(){world.remove(him.mesh);him.mesh.geometry.dispose();(him.mesh.material as T.Material).dispose();stage.value.dispose()}
 }
 return self
}
// Hands that clap: the lower one waits, the upper one comes down on it. No two claps are alike.
export function clap(t:number,rate:number,j:number,me:Rig,high=1.36,strong=1):Hold{
 const n=floor(t*rate),u=t*rate-n,open=(.075+.055*(.5+.5*sin(n*2.4+me.person.beat*9)))*strong,gap=u<.30?open*(1-ease((u+.12)/.42))/(1-ease(.12/.42)):open*ease((u-.34)/.60),s=j?1:-1,x=.315+(me.person.belly??0),drift=.012*sin(t*1.9+me.person.beat*6)
 return {at:me.chest(x,me.high*high+drift+(j?.012+gap*.55:-.004-gap*.25),s*.002+(j?gap*.55:-gap*.45)),to:V(.80,.52,-s*.42),palm:V(-s*.02,j?-.55:.55,-s*.85),reach:.095,off:.012,curl:.10,thumb:.15,out:V(-.35,-1,s*.42)}
}
// Two soft shadows that hold the shoes to the ground.
let spot:T.Texture|undefined
export function tread(world:T.Object3D){
 if(!spot){const n=64,d=new Uint8Array(n*n*4);for(let i=0;i<n*n;i++){const x=(i%n+.5)/n*2-1,y=(floor(i/n)+.5)/n*2-1,r=clip(1-hypot(x,y));d[i*4+3]=255*ease(r)}spot=new T.DataTexture(d,n,n);spot.needsUpdate=true}
 const g=new T.PlaneGeometry(1,1).rotateX(-PI/2),m=[0,1].map(()=>{const o=new T.Mesh(g,new T.MeshBasicMaterial({map:spot,color:0,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));o.renderOrder=1;world.add(o);return o})
 return {
  set(feet:readonly Foot[],place:Place,ball:number,ground=.006){feet.forEach((f,j)=>{const o=m[j],c=cos(place.turn),s=sin(place.turn),a=f.turn+place.turn,x=f.x+cos(f.turn)*ball*.35,z=f.z-sin(f.turn)*ball*.35;o.position.set(place.x+c*x+s*z,ground,place.z-s*x+c*z);o.rotation.y=a;o.scale.set(.42+f.up*2,1,.22+f.up*2);(o.material as T.MeshBasicMaterial).opacity=.50*(1-clip(f.up*7))})},
  show(yes:boolean){for(const o of m)o.visible=yes},
  drop(){for(const o of m){world.remove(o);o.material.dispose()}g.dispose()}}
}

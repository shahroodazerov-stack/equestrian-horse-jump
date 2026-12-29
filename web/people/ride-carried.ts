// The rider on a horse who looks for his feet (horse/falls.ts). What such a rider does, a hand into the mane, eyes down for the horse, is
// drawn in ride-jolt.ts. What is done to them is worked out here: the body with weight that also falls (engine/fall/person.h) sits in
// the saddle and holds on as strongly as somebody can, with seat, knees, irons and reins, and its muscles want the ordinary seat. The
// back goes from under it as it does, stops, tips and comes up again, and the body is late for all of that.
// He may want no more than the light seat: behind a fence the drawn one folds him down to where the neck of a horse would be who lands as he should.
//   Only how far the trunk is off its ordinary place is taken from it. Arms and legs find hands and irons from there, as always.
import {Euler,Quaternion,Vector3,type Matrix4} from 'three'
import {clip,mix} from '../mesh'
import {Bend,Part,parts,size,type Grips,type Heavy} from '../engine/person'
import {partsOf} from './ride-fall-weight'
import type {Body,Frame,Seated} from './ride-fall'
import type {Goes} from './ride-fall-horse'
const TICK=1/120,V=(x=0,y=0,z=0)=>new Vector3(x,y,z),between=(a:Quaternion,b:Quaternion)=>a.clone().invert().multiply(b),{max,min,round}=Math
// The ordinary seat in this picture. seat: the middle between his hips on the standing horse. pelvis, chest: how far each leans ahead, in radians.
// much: how much of what comes back is shown. bits: where the reins begin, in the place of the horse. mane: how much each hand holds on there.
// ready: he knows what is coming, as after a fence that he has ridden to. Then he opens a little before the ground and holds his trunk up with hips and back.
export type Seat={home:Matrix4,spine:Matrix4,neck:Matrix4,seat:Vector3,pelvis:number,chest:number,much:number,bits:readonly Vector3[],mane:readonly number[],clock:number,ready?:boolean}
const most={pelvis:.95,chest:1.20},hardest=30 // and metres a second in a second: three times his weight
// pelvis and chest are where they are, the others how far off.
export type Off={ahead:number,lift:number,across:number,pelvis:number,chest:number,tip:number,bend:number,nod:number}
// What he comes down on when the horse stops: the neck, on the standing horse.
const NECK=[[.52,1.42,0],[.98,1.84,0]] as const
type Place={p:Vector3,q:Quaternion}
const placeOf=(m:Matrix4):Place=>{const p=V(),q=new Quaternion();m.decompose(p,q,V());return {p,q}}
const lean=(q:Quaternion)=>new Euler().setFromQuaternion(q)
// No farther than that, and slower and slower on the way there.
const within=(x:number,a:number,b:number)=>{const m=(a+b)/2,h=(b-a)/2,u=Math.abs((x-m)/h);return u<.6?x:m+Math.sign(x-m)*h*(.6+.4*Math.tanh((u-.6)/.4))}
export class Carried{
 private was?:{clock:number,tick:number,back:Place,limbs:Place[],reins:number[],pelvis:Quaternion,chest:Quaternion,at:Vector3,goes?:Vector3,neck?:Matrix4,runs:boolean}
 private origin=V()
 private since=-9
 private gave={tip:0,bend:0}
 constructor(private he:Heavy,private b:Frame){}
 off(){this.was=undefined;this.gave={tip:0,bend:0}}
 // How fast each piece of him goes and turns in the world, as he was last shown. Nothing if that is long ago.
 goes(clock:number):Goes[]|undefined{
  const w=this.was;if(!w?.goes||clock<w.clock||clock-w.clock>.12)return
  return Array.from({length:parts},(_,i)=>{const s=this.he.part.subarray(i*size);return {goes:V(s[7],s[8],s[9]),turns:V(s[10],s[11],s[12])}})
 }
 // from: how the last picture had him, and then: how the back of the horse lay in it, both in the place of the horse. That place moves by half a
 // metre when the horse gets a body of his own, so only what lies between him and the back is taken from there.
 // After a jump to the middle of it there is no last picture. Then this one is drawn, he bends no farther than he will in the next, and that one begins.
 to(o:Seat,from:Seated|undefined,then:Matrix4):Off{
  const hips_=min(o.pelvis,most.pelvis),ribs_=min(o.chest,most.chest),drawn_:Off={ahead:0,lift:0,across:0,pelvis:hips_,chest:ribs_,tip:0,bend:0,nod:0}
  if(!from){this.off();return drawn_}
  // How he leans to the side is as the last picture drew him, without what was done to him.
  const roll=lean(from.turn).x-this.gave.tip,ribs=lean(from.turn.clone().multiply(from.chest)).x-this.gave.tip-this.gave.bend
  this.gave={tip:0,bend:0}
  const {he,b}=this,home=placeOf(o.home),back=placeOf(o.home.clone().multiply(o.spine)),old=this.was,dt=old?o.clock-old.clock:0,follows=!!old&&dt>=0&&dt<.12
  if(!follows)this.origin.copy(home.p)
  back.p.sub(this.origin);home.p.sub(this.origin)
  const world=(v:Vector3)=>v.clone().applyQuaternion(home.q).add(home.p),pelvis=home.q.clone().multiply(new Quaternion().setFromEuler(new Euler(roll,0,-hips_))),chest=home.q.clone().multiply(new Quaternion().setFromEuler(new Euler(ribs,0,-ribs_)))
  // Where everything of him is on the back of the horse, seen from there.
  const lay=placeOf(then),un=lay.q.clone().invert(),d:Body={...from,hips:[-1,1].map(s=>V(0,0,b.hip*s).applyQuaternion(from.turn).add(from.hip))}
  const limbs=partsOf(b,d).map(({p,q}):Place=>({p:p.sub(lay.p).applyQuaternion(un),q:un.clone().multiply(q)})),bits=o.bits.map(v=>world(v)),reins=bits.map((v,j)=>v.distanceTo(limbs[Part.hand[j]].p.clone().applyQuaternion(back.q).add(back.p))+.01),at=o.seat.clone().applyQuaternion(back.q).add(back.p)
  const now:NonNullable<typeof this.was>={clock:o.clock,tick:Math.floor(o.clock/TICK+.001),back,limbs,reins,pelvis,chest,at,runs:follows&&(old!.runs||dt>0)}
  this.was=now
  if(!follows||!now.runs)return drawn_
  const n=now.tick-old!.tick
  // The second picture says how fast it all goes. He begins as he was drawn, with the speed of the back under him.
  if(!old!.runs){
   const h=max(1e-3,dt),q_=back.q.clone().multiply(old!.back.q.clone().invert()),s=(q_.w<0?-2:2)/h,spin=[q_.x*s,q_.y*s,q_.z*s]
   old!.limbs.forEach((l,i)=>{const p=l.p.clone().applyQuaternion(old!.back.q).add(old!.back.p),q=old!.back.q.clone().multiply(l.q),v=l.p.clone().applyQuaternion(back.q).add(back.p).sub(p).divideScalar(h);he.part.set([p.x,p.y,p.z,q.x,q.y,q.z,q.w,v.x,v.y,v.z,...spin],i*size)})
   he.bars([]);he.brace(0);he.begin();this.since=o.much>.3?old!.clock:-9
  }
  // The body is worked out in whole steps, and most pictures of a fast screen lie between two of them. It stood still in one and went twice as far in the next: for as long as he was
  // held by his weight he shook by 17 mm in every picture. So the steps are taken when their time has come, and in between he goes on as he was going.
  if(!n){old!.runs=true;this.was=old}
  // How fast the back goes there. The drawn seat can change its place on it at once, for another moment of the ride, and that is no blow to him.
  const goes=o.seat.clone().applyQuaternion(back.q).add(back.p).sub(o.seat.clone().applyQuaternion(old!.back.q).add(old!.back.p)).divideScalar(max(1e-3,dt)),p_=V(),q_=new Quaternion(),of=(l:Place,u:number,on:Vector3)=>p_.copy(on).applyQuaternion(l.q).add(l.p).applyQuaternion(q_.slerpQuaternions(old!.back.q,back.q,u)).add(V().lerpVectors(old!.back.p,back.p,u)).clone()
  // For a tenth of a second the picture goes over from the drawn horse to the one with a body, and there the back leaps by up to twenty times its
  // weight. No back does that. What is beyond the strongest that one can do takes all of him along, and he does not feel it.
  const felt=old!.goes?goes.clone().sub(old!.goes):V(),beyond=felt.length()-hardest*dt;now.goes=goes;old!.goes??=goes
  if(n&&beyond>0){felt.setLength(beyond);for(let i=0;i<parts;i++){const q=he.part.subarray(i*size+7);q[0]+=felt.x;q[1]+=felt.y;q[2]+=felt.z}he.begin()}
  {const m=o.home.clone().multiply(o.neck),was=old!.neck??m,end=(m:Matrix4,p:readonly number[])=>V(p[0],p[1],p[2]).applyMatrix4(m).sub(this.origin),a=end(was,NECK[0]),c=end(was,NECK[1]),va=end(m,NECK[0]).sub(a).divideScalar(max(1e-3,dt)),vc=end(m,NECK[1]).sub(c).divideScalar(max(1e-3,dt)),way=c.clone().sub(a);now.neck=m
   he.bars([{from:a.toArray(),to:c.toArray(),r:.10,goes:va.clone().lerp(vc,.5).toArray(),spins:way.clone().cross(vc.clone().sub(va)).divideScalar(way.lengthSq()).toArray()}])}
  he.on([0,at.y-3,0],[0,1,0]);const L=old!.limbs
  const joint=(k:number,a:number,c:number,tone:number)=>he.want(k,between(L[a].q,L[c].q),tone)
  he.want(Bend.back,between(pelvis,chest),.75);joint(Bend.neck,Part.chest,Part.head,.8)
  for(const j of [0,1]){joint(Bend.shoulder[j],Part.chest,Part.arm[j],.35);joint(Bend.elbow[j],Part.arm[j],Part.fore[j],.35);joint(Bend.wrist[j],Part.fore[j],Part.hand[j],1);joint(Bend.hip[j],Part.pelvis,Part.thigh[j],.6);joint(Bend.knee[j],Part.thigh[j],Part.shin[j],.7);joint(Bend.ankle[j],Part.shin[j],Part.foot[j],1)}
  // To keep upright he has his balance, and that is less than his weight can do with him.
  // Whoever has seen the ground coming has more: without it every landing threw his trunk to 66 degrees from upright. He gives by 15 degrees and comes up again.
  const opened=(q:Quaternion)=>o.ready?q.clone().multiply(new Quaternion().setFromAxisAngle(V(0,0,1),.08)):q
  he.help(0,opened(pelvis),o.ready?700:260);he.help(1,opened(chest),o.ready?330:110)
  if(n)for(let k=1;k<=n;k++){
   const u=((old!.tick+k-1)*TICK-old!.clock)/dt,w=u+TICK/dt,v=(a:Vector3,c:Vector3)=>c.clone().sub(a).divideScalar(TICK).toArray(),none=V(),seat=V().lerpVectors(old!.at,at,u),grips:Grips[]=[{part:Part.pelvis,on:[0,0,0],to:seat.toArray(),goes:goes.toArray(),stiff:2.2e4,damp:1100,most:2600,lifts:.2}]
   for(const j of [0,1]){
    const knee=V(0,-b.thigh/2,0),t=L[Part.thigh[j]],f=L[Part.foot[j]],h=L[Part.hand[j]],a=of(t,u,knee),c=of(f,u,none),e=of(h,u,none)
    grips.push({part:Part.thigh[j],on:knee.toArray(),to:a.toArray(),goes:v(a,of(t,w,knee)),stiff:1.3e4,damp:600,most:900},{part:Part.foot[j],on:[0,0,0],to:c.toArray(),goes:v(c,of(f,w,none)),stiff:1.4e4,damp:420,most:1300,lifts:.05})
    // The hand goes with the mouth and no farther from it than the rein is long. In the mane it props him.
    grips.push(o.mane[j]>.3?{part:Part.hand[j],on:[0,0,0],to:e.toArray(),goes:v(e,of(h,w,none)),stiff:5e3,damp:160,most:330*clip(o.mane[j])}:{part:Part.hand[j],on:[0,0,0],to:bits[j].toArray(),goes:[0,0,0],stiff:4e3,damp:90,most:160,rope:old!.reins[j]})
   }
   he.grips(grips);he.step()
  }
  const ahead=o.clock-now.tick*TICK,turned=V(),P=(i:number)=>he.part.subarray(i*size,i*size+size),Q=(i:number)=>{const s=P(i);turned.set(s[10]*ahead,s[11]*ahead,s[12]*ahead);const by=turned.length();return home.q.clone().invert().multiply(by>1e-9?new Quaternion().setFromAxisAngle(turned.divideScalar(by),by):new Quaternion()).multiply(new Quaternion(s[3],s[4],s[5],s[6]))}
  const s=P(0),off=V(s[0]+s[7]*ahead,s[1]+s[8]*ahead,s[2]+s[9]*ahead).sub(at).applyQuaternion(back.q.clone().invert()),hips=lean(Q(0)),chest_=lean(Q(1)),head=lean(Q(2)),drawn=lean(home.q.clone().invert().multiply(chest.clone().multiply(between(L[1].q,L[2].q))))
  const tip=within(hips.x-roll,-.40,.40),bend=within(chest_.x-ribs-tip,-.26,.26)
  const now_:Off={ahead:within(off.x,-.17,.20),lift:within(off.y,-.12,.24),across:within(off.z,-.14,.14),pelvis:within(-hips.z,-.5,1.35),chest:within(-chest_.z,-.7,1.75),tip,bend,nod:within(.6*(head.z-drawn.z-(chest_.z+ribs_)),-.45,.45)}
  // Somebody who has jumped to the middle of it sees all of him at once, and then what lies between him and the drawing comes little by little.
  const fresh=clip((o.clock-this.since)/.2);if(fresh<1)for(const k of Object.keys(now_) as (keyof Off)[])now_[k]=mix(drawn_[k],now_[k],fresh*fresh*(3-2*fresh))
  this.gave={tip:o.much*now_.tip,bend:o.much*now_.bend};return now_
 }
}

// The tails of the dressage coat. Each hangs on seven joints, 8 cm from one to the next, that go
// on where the coat ends at the small of the back. Nothing is remembered from tick to tick: the
// line is laid anew every time, from the seam down until it meets the saddle, over the cantle and
// along the horse behind it, and what the stride does to it is a wave that runs down that line.
// Lead in the hem holds it down: it comes up slowly and falls back fast.
import {Matrix4,Vector3} from 'three'
import {clip,mix} from '../mesh'
import {engineTails,type EngineTails,type Seams} from '../engine/tails'
const {sin,cos,PI,floor,max,min}=Math,WIDE=2*PI
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
export const JOINTS=7
export type Cut={step:number,joints:number,sides:{at:[number,number,number],way:[number,number,number],pull:[number,number][]}[]}
// What the ride does to them. saddle: its frame. lift: how far they come up, left and right, 0 to 1.
// wind: how far they trail when nothing lies under them. swing: over to the right. beat: where the
// flutter is.
export type Flying={saddle?:Matrix4,croup?:readonly number[],lift:readonly [number,number],wind:number,swing:number,beat:number,
 // The saddle in the world and the second of the ride: from picture to picture they go by their own weight, in the engine.
 flies?:{home:Matrix4,t:number,wind?:readonly [number,number]}}
// What the engine knows of the tails of one rider. The first picture has them as drawn, the next ones go on from there.
export type Hung={made?:EngineTails,tried:boolean,clock:number,runs:boolean,world:Matrix4,seams?:Seams,at:Vector3[][]}
export const hangsUp=():Hung=>({tried:false,clock:-9,runs:false,world:new Matrix4(),at:[[],[]]})

// Height of seat, cantle and back of the horse behind it, metres in the frame of the saddle, from
// 10 cm in front of the hip backwards. Behind the cantle cloth falls in only half way.
const FROM=.10,STEP=.04,over=[1.659,1.654,1.654,1.655,1.661,1.669,1.679,1.690,1.706,1.722,1.692,1.665,1.645,1.635,1.631,1.629,1.626,1.621,1.614,1.603,1.591,1.579,1.563,1.543,1.512,1.465,1.41]
export function under(x:number,croup:readonly number[]=[0,0]){
 const u=clip((FROM-x)/STEP,0,over.length-1.001),i=floor(u),t=u-i,a=over[max(0,i-1)],b=over[i],c=over[i+1],d=over[min(over.length-1,i+2)]
 // The croup goes up and down behind the saddle: croup says how much, 48 and 72 cm behind the hip.
 return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))+smooth((-.34-x)/.12)*(croup[0]+(croup[1]-croup[0])*(-.48-x)/.24)
}
// Up over three fifths of the stride, down in a fifth, and once more a little where it slaps.
export function flap(phase:number){
 const u=phase/WIDE-floor(phase/WIDE)
 return u<.58?smooth(u/.58):u<.78?1-smooth((u-.58)/.20):.22*sin(PI*(u-.78)/.22)**2
}
export function layTails(cut:Cut,bones:readonly {matrix:Matrix4,matrixWorldNeedsUpdate:boolean}[],first:number,f:Flying,hung?:Hung){
 const inverse=f.saddle?.clone().invert(),m=new Matrix4(),home=new Matrix4(),p=new Vector3(),q=new Vector3(),x=new Vector3(),y=new Vector3(),z=new Vector3()
 const lines=cut.sides.map((s,side)=>{
  // The seam goes with the coat: the mean of the joints that pull at it.
  const k=side?1:-1,at=first+side*JOINTS,e=home.elements.fill(0)
  for(const [b,w] of s.pull){const g=bones[b].matrix.elements;for(let i=0;i<16;i++)e[i]+=w*g[i]}
  const way=new Vector3(...s.way),rest=new Vector3(...s.at),wide=new Vector3(0,0,1),now=rest.clone().applyMatrix4(home),down=way.clone().transformDirection(home),flat=wide.clone().transformDirection(home)
  if(inverse){now.applyMatrix4(inverse);down.transformDirection(inverse);flat.transformDirection(inverse)}
  // Angles in the plane of the saddle: 0 hangs plumb, a quarter lies flat to the back.
  const angles:number[]=[],points=[now.clone()];let turn=Math.atan2(-down.x,-down.y)
  // p goes along the line on which they lie. What the stride throws up, r, comes on top of it.
  const r=now.clone();p.copy(now)
  for(let i=0;i<JOINTS;i++){
   const share=(i+.5)/JOINTS,hangs=.10+f.wind*(.55+.45*share)
   // Wool bends, but not like silk: from one joint to the next it gives half a radian.
   let a=max(hangs,turn-(i?.52:.30));a=min(a,max(turn+.85,hangs))
   if(f.saddle){
    const clear=(a:number)=>p.y-cut.step*cos(a)-under(p.x-cut.step*sin(a),f.croup)-.016
    if(clear(a)<0){let lo=a,hi=a;while(hi<3&&clear(hi)<0){lo=hi;hi+=.14}for(let n=0;n<8;n++){const mid=.5*(lo+hi);if(clear(mid)<0)lo=mid;else hi=mid}a=hi}
   }
   turn=a
   // The wave. It is small at the seam, arrives late at the hem and is held down by the lead there.
   const wave=1.25*f.lift[side]/(1+f.lift[side])*(.10+.62*smooth(share*1.5))*(1-.35*smooth((share-.6)/.4))+.035*sin(f.beat-3.2*share+side*1.7)*(.3+f.lift[side])
   p.x-=cut.step*sin(a);p.y-=cut.step*cos(a)
   a=min(a+max(0,wave),2.6);angles.push(a);r.x-=cut.step*sin(a);r.y-=cut.step*cos(a);points.push(r.clone())
  }
  return {home:home.clone(),now,down,flat,way,rest,wide,angles,points,at,k}
 })
 const real=weighs(cut,f,hung,lines)
 cut.sides.forEach((s,side)=>{
  const {home,now,flat,way,rest,wide,angles,points,at,k}=lines[side]
  if(real)for(let i=0;i<JOINTS;i++){const a=points[i],b=points[i+1];angles[i]=Math.atan2(a.x-b.x,a.y-b.y)}
  for(let i=0;i<JOINTS;i++){
   const b=bones[at+i];b.matrixWorldNeedsUpdate=true
   if(!i){b.matrix.copy(home);continue}
   const share=i/JOINTS,a=mix(angles[i-1],angles[i],.5),lies=smooth(share*2.5)*(1-.7*f.lift[side])
   // Beside the middle the back of the horse falls away. The tails lie a little apart and swing across.
   y.set(-sin(a),-cos(a),0);const roll=k*.10*lies+.25*f.swing*share
   z.set(0,-sin(roll)*sin(a),cos(roll)).lerp(flat,1-smooth(share*1.6)).normalize();x.crossVectors(y,z).normalize();z.crossVectors(x,y)
   q.copy(points[i]);q.z=mix(now.z,k*(Math.abs(s.at[2])+.004+.012*share),smooth(share*1.4))+(real?points[i].z-now.z-k*(.006+.003*i)*(i?1:0):f.swing*.09*share*share)+.006*share*sin(f.beat*.8+2.4*share+side*2.6)
   b.matrix.makeBasis(x,y,z).setPosition(q);if(f.saddle)b.matrix.premultiply(f.saddle)
   // From where the joint is in the model: straight down the cloth.
   x.crossVectors(way,wide);m.makeBasis(x,way,wide).setPosition(p.copy(rest).addScaledVector(way,i*cut.step)).invert();b.matrix.multiply(m)
  }
 })
}
// Puts the places where the engine has them. Says whether it did.
function weighs(cut:Cut,f:Flying,h:Hung|undefined,lines:{now:Vector3,down:Vector3,points:Vector3[]}[]){
 if(!h||!f.saddle||!f.flies){if(h)h.runs=false,h.clock=-9;return false}
 if(!h.tried){h.tried=true;h.made=engineTails(cut.step,FROM,STEP,over)}
 const {made}=h,{t,home}=f.flies;if(!made)return false
 const dt=t-h.clock,world=home.clone().multiply(f.saddle),seams:Seams={at:lines.map(l=>l.now),way:lines.map(l=>l.down),croup:f.croup??[0,0]}
 let real=h.runs
 if(dt>0&&dt<.12&&h.seams){
  made.saddle(0,h.world,h.seams);made.saddle(1,world,seams)
  if(!h.runs){made.begin(h.at,dt);h.runs=true}
  made.step(dt,t,f.flies.wind);real=true
 }else if(dt)h.runs=real=false
 if(real)lines.forEach((l,s)=>made.show(s,l.points))
 h.at=lines.map(l=>l.points.map(p=>p.clone()));h.world.copy(world);h.seams={at:seams.at.map(v=>v.clone()),way:seams.way.map(v=>v.clone()),croup:[...seams.croup]};h.clock=t
 return real
}

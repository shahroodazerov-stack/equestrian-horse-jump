// The coat over a shoulder whose arm goes up. Skinned to the bones it folded through itself in front of the joint, with ragged
// teeth, and in the close-up after a clear round a pale patch flickered there. Cloth evens itself out: while an arm is above the
// chest the places round the joint are drawn towards their neighbours, and what stood out from them at rest stands out again.
// This runs on the processor, for two to three thousand places, a millisecond a frame, and only for as long as the arm is up. It writes the places and normals of the
// suit before the bones move them, so shadows and all shaders follow. The evening out itself is done once: a place that is the mean of
// its neighbours is a sum over the same few bones, so what is left for a frame is one small sum for each place.
import * as T from 'three'
import {derived,type Numbers,type Plain} from '../engine/kept'
import type {Suit,Piece} from '../people/suit'
import {pieces} from '../people/suit'
import {lateOf} from '../engine/engine'
import {coatEngine,type CoatEngine} from '../engine/coat'
const cloth:readonly Piece[]=['wool','jersey','collar','linen','badge','stand']
const IRON=400
const REACH=[.10,.175] as const,ROUNDS=25,PULL=.9,UP=[-.45,.0] as const // metres round the joint, how often, how much, and how far up the arm is then: 0 level, 1 straight up
// not: the shoulder of the same arm. What it moves belongs to it, and the elbow leaves that alone.
// A place is where one or more corners lie. The first `free` of them move, the others only hold the edge.
export type Side={
 free:number,much:Float32Array,at:Int32Array                 // how freely it moves, and one of its corners
 corners:Int32Array,to:Int32Array,sign:Int8Array             // the corners that are written, their places, and which way they look beside the place
 first:Int32Array,bone:Uint8Array,part:Float32Array          // the evened place: for each bone of it a place in that bone, times its weight
 away:Float32Array,faces:Uint32Array,runs:[number,number][],cut?:Float32Array // how far it stands out at rest, the triangles round it, the stretches of the buffer
}
const known=new WeakMap<Suit,Map<string,Side>>()
const ramp=(x:number,a:number,b:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
export function around(suit:Suit,names:readonly Piece[],o:readonly number[],reach:readonly [number,number]=REACH,calm?:(x:number,y:number,z:number)=>number,not?:readonly number[]):Side{
 let had=known.get(suit);if(!had)known.set(suit,had=new Map());const worn=cloth.filter(n=>names.includes(n)),key=worn.join()+o.join();let s=had.get(key);if(!s)had.set(key,s=calm?measured(suit,worn,o,reach,calm,not):derived('raised',[clothOf(suit,worn),o,reach,not],()=>measured(suit,worn,o,reach,calm,not)));return s
}
// All that this file and elbow.ts read of a coat, for a name that is good for these numbers only.
export const clothOf=({buffers:b,lists}:Suit,names:readonly Piece[]):Plain=>[[b.position,b.normal,b._rest,b.color,b.skinIndex,b.skinWeight].map(a=>a.array as Numbers),names,names.map(n=>lists.full.get(n) as Plain)]
function measured(suit:Suit,worn:readonly Piece[],o:readonly number[],REACH_:readonly [number,number],calm?:(x:number,y:number,z:number)=>number,not?:readonly number[]):Side{
 const {position:p,normal:q,_rest:r,color:tint,skinIndex:j,skinWeight:w}=suit.buffers,lie=new Map<string,number>(),of=new Int32Array(p.count).fill(-1),one:number[]=[],own:number[]=[]
 // Pieces do not hold on to each other: a collar lies on a coat and is not sewn to it here.
 const place=(i:number)=>{
  if(of[i]!==-1)return of[i];const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(z*o[2]<0||Math.hypot(x-o[0],y-o[1],z-o[2])>REACH_[1]+.03)return of[i]=-2
  const key=`${Math.round(r.getW(i)*32.767)},${Math.round(x*2e4)},${Math.round(y*2e4)},${Math.round(z*2e4)}`;let k=lie.get(key);if(k===undefined){lie.set(key,k=one.length);one.push(i)}
  own.push(i);return of[i]=k
 }
 const list:number[]=[],beside:Set<number>[]=[]
 for(const [name,l] of suit.lists.full)if(worn.includes(name))for(let f=0;f<l.length;f+=3){
  const a=place(l[f]),b=place(l[f+1]),c=place(l[f+2]);if(a<0||b<0||c<0)continue
  for(const [k,m,n] of [[a,b,c],[b,c,a],[c,a,b]]){const s=beside[k]??=new Set();if(m!==k)s.add(m);if(n!==k)s.add(n)}
  if(a!==b&&b!==c&&a!==c)list.push(a,b,c)
 }
 // Those that move come first.
 const far=(i:number,o:readonly number[])=>Math.hypot(p.getX(i)-o[0],p.getY(i)-o[1],p.getZ(i)-o[2]),loose=one.map((i,k)=>beside[k]?.size?(1-ramp(far(i,o),REACH_[0],REACH_[1]))*(not?ramp(far(i,not),REACH[1],REACH[1]+.03):1):0),free=loose.filter(x=>x>0).length
 const order=one.map((_,k)=>k).sort((a,b)=>+(loose[b]>0)-+(loose[a]>0)||a-b),now=new Int32Array(one.length);order.forEach((k,n)=>{now[k]=n})
 const m=one.length,at=Int32Array.from(order,k=>one[k]),much=Float32Array.from(order.slice(0,free),k=>loose[k]),start=new Int32Array(free+1),near:number[]=[]
 for(let n=0;n<free;n++){for(const k of beside[order[n]])near.push(now[k]);start[n+1]=near.length}
 // The mean of the neighbours, round after round, of whatever travels with a place.
 const even=(v:Float32Array,s:number)=>{const was=new Float32Array(v.length);for(let n=0;n<ROUNDS;n++){was.set(v);for(let k=0;k<free;k++){const a=start[k],b=start[k+1],t=much[k]*PULL,c=t/(b-a);for(let e=0;e<s;e++){let x=0;for(let f=a;f<b;f++)x+=was[near[f]*s+e];v[k*s+e]=(1-t)*was[k*s+e]+c*x}}}return v}
 const rest=new Float32Array(3*m);for(let k=0;k<m;k++)rest.set([p.getX(at[k]),p.getY(at[k]),p.getZ(at[k])],3*k)
 const still=even(rest.slice(),3),away=new Float32Array(3*free);for(let i=0;i<3*free;i++)away[i]=rest[i]-still[i]
 // Cloth that was sewn in crumples there is ironed first: each round draws the places together and then pushes them apart again
 // nearly as far, so that what is short goes and the width of the sleeve stays. calm says how much of that a place gets.
 let cut:Float32Array|undefined
 if(calm){
  // Together with the place all that the cloth knows of it: where it was sewn, how far down the arm it is, how much light gets there.
  const v=new Float32Array(8*m),was=new Float32Array(8*m);cut=new Float32Array(5*free)
  for(let k=0;k<m;k++){const i=at[k];v.set([rest[3*k],rest[3*k+1],rest[3*k+2],r.getX(i),r.getY(i),r.getZ(i),tint.getY(i),tint.getZ(i)],8*k)}
  const first_=v.slice()
  const list_=Int32Array.from(near),pull=Float32Array.from({length:free},(_,k)=>much[k]/(start[k+1]-start[k]))
  for(let n=0;n<IRON;n++){
   was.set(v);const t=n%2?-.725:.70
   for(let k=0;k<free;k++){
    let a=0,b=0,c=0,d=0,f=0,g=0,h=0,l=0;for(let q=start[k],to=start[k+1];q<to;q++){const o=8*list_[q];a+=was[o];b+=was[o+1];c+=was[o+2];d+=was[o+3];f+=was[o+4];g+=was[o+5];h+=was[o+6];l+=was[o+7]}
    const o=8*k,x=t*pull[k],y=1-t*much[k];v[o]=y*was[o]+x*a;v[o+1]=y*was[o+1]+x*b;v[o+2]=y*was[o+2]+x*c;v[o+3]=y*was[o+3]+x*d;v[o+4]=y*was[o+4]+x*f;v[o+5]=y*was[o+5]+x*g;v[o+6]=y*was[o+6]+x*h;v[o+7]=y*was[o+7]+x*l
   }
  }
  for(let k=0;k<free;k++){const f=calm(rest[3*k],rest[3*k+1],rest[3*k+2]);for(let e=0;e<8;e++){const d=f*(v[8*k+e]-first_[8*k+e]);if(e<3)away[3*k+e]+=d;else cut[5*k+e-3]=first_[8*k+e]+d}}
 }
 const bones=new Set<number>();for(let k=0;k<m;k++)for(let c=0;c<4;c++)if(w.getComponent(at[k],c)>0)bones.add(j.getComponent(at[k],c))
 const parts=[...bones].map(b=>{const v=new Float32Array(4*m);for(let k=0;k<m;k++)for(let c=0;c<4;c++)if(j.getComponent(at[k],c)===b){const s=w.getComponent(at[k],c);v[4*k]+=s*rest[3*k];v[4*k+1]+=s*rest[3*k+1];v[4*k+2]+=s*rest[3*k+2];v[4*k+3]+=s}return [b,even(v,4)] as const})
 const first=new Int32Array(free+1),bone:number[]=[],part:number[]=[]
 for(let k=0;k<free;k++){const has=parts.filter(([,v])=>v[4*k+3]>.004),all=has.reduce((s,[,v])=>s+v[4*k+3],0);for(const [b,v] of has){bone.push(b);for(let e=0;e<4;e++)part.push(v[4*k+e]/all)}first[k+1]=bone.length}
 const faces:number[]=[];for(let f=0;f<list.length;f+=3){const a=now[list[f]],b=now[list[f+1]],c=now[list[f+2]];if(a<free||b<free||c<free)faces.push(a,b,c)}
 const corners=own.filter(i=>now[of[i]]<free).sort((a,b)=>a-b),to=Int32Array.from(corners,i=>now[of[i]]),s:Side={free,much,at,corners:Int32Array.from(corners),to,sign:new Int8Array(corners.length),first,bone:Uint8Array.from(bone),part:Float32Array.from(part),away,faces:Uint32Array.from(faces),runs:[]}
 for(const i of corners){const l=s.runs.at(-1);if(l&&i-l[1]<900)l[1]=i;else s.runs.push([i,i])}
 if(cut)s.cut=cut
 // A corner that looks another way than its place, at a hem, keeps its own normal. Ironed cloth has none: there the whole panel says which way it looks.
 const up=normals(s,rest),looks=corners.map((i,e)=>{const k=3*to[e];return up[k]*q.getX(i)+up[k+1]*q.getY(i)+up[k+2]*q.getZ(i)})
 if(calm){
  const of_=Int32Array.from({length:m},(_,k)=>k),top=(k:number)=>{while(of_[k]!==k)k=of_[k]=of_[of_[k]];return k},vote=new Float32Array(m)
  for(let f=0;f<faces.length;f+=3){const a=top(faces[f]);of_[top(faces[f+1])]=a;of_[top(faces[f+2])]=a}
  looks.forEach((d,e)=>{vote[top(to[e])]+=d});looks.forEach((_,e)=>{s.sign[e]=vote[top(to[e])]<0?-1:1})
 }else looks.forEach((d,e)=>{s.sign[e]=d>.8?1:d<-.8?-1:0})
 return s
}
const spare:{now:Float32Array,up:Float32Array,by:Float32Array}={now:new Float32Array(0),up:new Float32Array(0),by:new Float32Array(0)}
function normals({faces,at:{length:m}}:Side,at:Float32Array){
 if(spare.up.length<3*m)spare.up=new Float32Array(3*m);const out=spare.up.fill(0,0,3*m)
 for(let f=0;f<faces.length;f+=3){
  const a=3*faces[f],b=3*faces[f+1],c=3*faces[f+2],x=at[b]-at[a],y=at[b+1]-at[a+1],z=at[b+2]-at[a+2],u=at[c]-at[a],v=at[c+1]-at[a+1],w=at[c+2]-at[a+2],nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
  out[a]+=nx;out[a+1]+=ny;out[a+2]+=nz;out[b]+=nx;out[b+1]+=ny;out[b+2]+=nz;out[c]+=nx;out[c+1]+=ny;out[c+2]+=nz
 }
 for(let k=0;k<3*m;k+=3){const l=Math.hypot(out[k],out[k+1],out[k+2])||1;out[k]/=l;out[k+1]/=l;out[k+2]/=l}
 return out
}
// The places and normals of one joint, evened and brought back to where the bones find them. `after` may still move the evened places, for a fold.
export function lay(suit:Suit,s:Side,bones:readonly {matrix:T.Matrix4}[],much:number,A:Float32Array,N:Int8Array,after?:(now:Float32Array,up:Float32Array)=>void){
 const {position:p,normal:q,skinIndex:j,skinWeight:w}=suit.buffers,{free,corners,to,away,sign,first,bone,part}=s,m=s.at.length
 if(spare.now.length<3*m){spare.now=new Float32Array(3*m);spare.by=new Float32Array(12*m)}
 const {now,by}=spare,W=w.array,J=j.array,P=p.array,full=1/255
 for(let k=0;k<m;k++){
  // Where the bones carry this place, and the matrix that did it.
  const i=s.at[k],b=12*k,a=3*k;for(let r=0;r<12;r++)by[b+r]=0
  for(let c=0;c<4;c++){const share=W[4*i+c]*full;if(!share)continue;const e=bones[J[4*i+c]].matrix.elements;for(let v=0;v<4;v++)for(let r=0;r<3;r++)by[b+3*v+r]+=share*e[4*v+r]}
  const x=P[3*i],y=P[3*i+1],z=P[3*i+2];for(let r=0;r<3;r++)now[a+r]=by[b+r]*x+by[b+3+r]*y+by[b+6+r]*z+by[b+9+r]
  if(k>=free)continue
  // The evened place, and on it what stood out at rest, as long as it was.
  let X=0,Y=0,Z=0;for(let n=first[k];n<first[k+1];n++){const e=bones[bone[n]].matrix.elements,u=part[4*n],v=part[4*n+1],t=part[4*n+2],o=part[4*n+3];X+=e[0]*u+e[4]*v+e[8]*t+e[12]*o;Y+=e[1]*u+e[5]*v+e[9]*t+e[13]*o;Z+=e[2]*u+e[6]*v+e[10]*t+e[14]*o}
  const g=away[a],h=away[a+1],l=away[a+2],U=by[b]*g+by[b+3]*h+by[b+6]*l,V=by[b+1]*g+by[b+4]*h+by[b+7]*l,Q=by[b+2]*g+by[b+5]*h+by[b+8]*l,long=Math.hypot(g,h,l)/(Math.hypot(U,V,Q)||1),f=much*Math.min(1,s.much[k]*2)
  now[a]+=f*(X+U*long-now[a]);now[a+1]+=f*(Y+V*long-now[a+1]);now[a+2]+=f*(Z+Q*long-now[a+2])
 }
 after?.(now,normals(s,now))
 const look=normals(s,now)
 for(let o=0;o<corners.length;o++){
  // Back to where the bones will carry it to that place: the inverse of the matrix, by hand.
  const i=corners[o],k=to[o],b=12*k,a=3*k,c0=by[b],c1=by[b+1],c2=by[b+2],d0=by[b+3],d1=by[b+4],d2=by[b+5],e0=by[b+6],e1=by[b+7],e2=by[b+8]
  const u0=d1*e2-d2*e1,u1=d2*e0-d0*e2,u2=d0*e1-d1*e0,D=1/(c0*u0+c1*u1+c2*u2),v0=e1*c2-e2*c1,v1=e2*c0-e0*c2,v2=e0*c1-e1*c0,w0=c1*d2-c2*d1,w1=c2*d0-c0*d2,w2=c0*d1-c1*d0
  const x=(now[a]-by[b+9])*D,y=(now[a+1]-by[b+10])*D,z=(now[a+2]-by[b+11])*D
  A[3*i]=u0*x+u1*y+u2*z;A[3*i+1]=v0*x+v1*y+v2*z;A[3*i+2]=w0*x+w1*y+w2*z
  if(!sign[o])continue
  const n0=look[a]*D,n1=look[a+1]*D,n2=look[a+2]*D,nx=u0*n0+u1*n1+u2*n2,ny=v0*n0+v1*n1+v2*n2,nz=w0*n0+w1*n1+w2*n2,t=much*Math.min(1,s.much[k]*2),l=t*sign[o]/(Math.hypot(nx,ny,nz)||1)
  const gx=nx*l+(1-t)*q.getX(i),gy=ny*l+(1-t)*q.getY(i),gz=nz*l+(1-t)*q.getZ(i),r=127/(Math.hypot(gx,gy,gz)||1);N[4*i]=Math.round(gx*r);N[4*i+1]=Math.round(gy*r);N[4*i+2]=Math.round(gz*r)
 }
}
// Riders who wear the same share one coat. `apart` gives this one a geometry of his own, the first time he needs it, and here are its places and normals.
export type Own=ReturnType<typeof ownCoat>
export function ownCoat(suit:Suit,apart:()=>T.BufferGeometry){
 const {position:p,normal:q,_rest:r,color:c}=suit.buffers;let engine:CoatEngine|undefined
 let had:{at:T.BufferAttribute,up:T.BufferAttribute}|undefined,rest:T.BufferAttribute|undefined,tint:T.BufferAttribute|undefined,mine:T.BufferGeometry|undefined
 return {
  get has(){return !!had},
  // The compiled one, if it is there. Its arrays are then those of the coat (web/engine/coat.ts).
  get engine(){return engine??=coatEngine(suit,()=>{if(had){had.at.array=engine!.at;had.up.array=engine!.up}})},
  get coat(){if(!had){const g=mine=apart(),fast=this.engine,at=fast?new T.BufferAttribute(fast.at,3):p.clone(),up=fast?new T.BufferAttribute(fast.up,4,true):q.clone();g.setAttribute('position',at);g.setAttribute('normal',up);at.usage=up.usage=T.DynamicDrawUsage;had={at,up};if(fast)for(const a of [at,up])lateOf(a,'array',fast.errand)}return had},
  // When all bones are set: whatever has been asked for and not begun yet.
  rest(bones:readonly T.Bone[]){if(had)this.engine?.rest(bones)},
  // What an ironed place knows of itself. Finer than it was stored: steps of three millimetres along the arm showed as triangles in its creases.
  cut({corners,to,cut}:Side){
   this.coat;if(!cut)return;if(!rest||!tint){rest=r.clone();tint=new T.BufferAttribute(new Uint16Array(c.array),4,true);for(let i=0;i<tint.array.length;i++)tint.array[i]*=257;mine!.setAttribute('_rest',rest).setAttribute('color',tint)}
   corners.forEach((i,e)=>{const k=5*to[e];rest!.setXYZ(i,cut[k],cut[k+1],cut[k+2]);tint!.setY(i,Math.min(1,Math.max(0,cut[k+3])));tint!.setZ(i,Math.min(1,Math.max(0,cut[k+4])))});rest.needsUpdate=tint.needsUpdate=true
  },
  sent({runs}:Pick<Side,'runs'>){const {at,up}=this.coat;for(const [a,b] of runs){at.addUpdateRange(3*a,3*(b-a+1));up.addUpdateRange(4*a,4*(b-a+1))}at.needsUpdate=up.needsUpdate=true}
 }
}
export function raising(suit:Suit,names:readonly Piece[],joints:readonly (readonly number[])[],bones:readonly T.Bone[],own:Own){
 // Measuring a shoulder takes a twentieth of a second, and that should not fall into the gesture.
 if(typeof requestIdleCallback!=='undefined')for(const o of joints)requestIdleCallback(()=>around(suit,names,o),{timeout:8000})
 const was=[0,0]
 return (side:number,high:number)=>{
  const much=ramp(high,UP[0],UP[1]);if(!much&&!was[side])return
  was[side]=much;const {position:p,normal:q}=suit.buffers,{at,up}=own.coat,s=around(suit,names,joints[side])
  if(!much)for(const i of s.corners){at.setXYZ(i,p.getX(i),p.getY(i),p.getZ(i));up.setXYZ(i,q.getX(i),q.getY(i),q.getZ(i))}
  else if(own.engine)own.engine.sleeve(s,much)
  else lay(suit,s,bones,much,at.array as Float32Array,up.array as Int8Array)
  own.sent(s)
 }
}

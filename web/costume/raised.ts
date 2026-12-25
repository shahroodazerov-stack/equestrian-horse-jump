// The coat over a shoulder whose arm goes up. Skinned to the bones it folded through itself in front of the joint, with ragged
// teeth, and in the close-up after a clear round a pale patch flickered there. Cloth evens itself out: while an arm is above the
// chest the places round the joint are drawn towards their neighbours, and what stood out from them at rest stands out again.
// This runs on the processor, for a few hundred places and only for as long as the arm is up. It writes the places and normals of the
// suit before the bones move them, so shadows and all shaders follow.
import * as T from 'three'
import type {Suit,Piece} from '../people/suit'
import {pieces} from '../people/suit'
const cloth:readonly Piece[]=['wool','jersey','collar','linen','badge','stand']
const REACH=[.10,.175] as const,ROUNDS=36,PULL=.62,UP=[-.45,.0] as const // metres round the joint, how often, how much, and how far up the arm is then: 0 level, 1 straight up
type Side={own:Int32Array,to:Int32Array,free:Float32Array,first:Int32Array,near:Int32Array,faces:Int32Array,away:Float32Array,sign:Int8Array,from:number,till:number}
const known=new WeakMap<Suit,Side[]>()
const ramp=(x:number,a:number,b:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// The places round each joint: which corners lie in one, who its neighbours are, and how far it stands out from them.
export function around(suit:Suit,joints:readonly (readonly number[])[]):Side[]{
 const had=known.get(suit);if(had)return had
 const {position:p,normal:q,_rest:r}=suit.buffers,ids=new Set(cloth.map(n=>pieces.indexOf(n))),n=p.count
 const out=joints.map(o=>{
  const kind=(i:number)=>Math.round(r.getW(i)*32.767),place=new Map<string,number>(),of=new Int32Array(n).fill(-1),own:number[]=[],to:number[]=[],at:number[]=[]
  for(let i=0;i<n;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(z*o[2]<0||Math.hypot(x-o[0],y-o[1],z-o[2])>REACH[1]+.03||!ids.has(kind(i)))continue
   const key=`${kind(i)},${Math.round(x*2e4)},${Math.round(y*2e4)},${Math.round(z*2e4)}`;let k=place.get(key);if(k===undefined){place.set(key,k=at.length/3);at.push(x,y,z)}
   of[i]=k;own.push(i);to.push(k)
  }
  const m=at.length/3,beside=Array.from({length:m},()=>new Set<number>()),faces:number[]=[]
  for(const [name,list] of suit.lists.full)if(cloth.includes(name))for(let f=0;f<list.length;f+=3){
   const a=of[list[f]],b=of[list[f+1]],c=of[list[f+2]];if(a<0||b<0||c<0)continue
   beside[a].add(b).add(c);beside[b].add(a).add(c);beside[c].add(a).add(b);if(a!==b&&b!==c&&a!==c)faces.push(a,b,c)
  }
  const first=new Int32Array(m+1),near:number[]=[];beside.forEach((s,k)=>{s.delete(k);near.push(...s);first[k+1]=near.length})
  const free=Float32Array.from({length:m},(_,k)=>beside[k].size?1-ramp(Math.hypot(at[3*k]-o[0],at[3*k+1]-o[1],at[3*k+2]-o[2]),REACH[0],REACH[1]):0)
  const side:Side={own:Int32Array.from(own),to:Int32Array.from(to),free,first,near:Int32Array.from(near),faces:Int32Array.from(faces),away:new Float32Array(3*m),sign:new Int8Array(own.length),from:own.reduce((a,b)=>Math.min(a,b),n),till:own.reduce((a,b)=>Math.max(a,b),0)}
  const still=Float32Array.from(at);even(side,still);for(let i=0;i<3*m;i++)side.away[i]=at[i]-still[i]
  // A corner that looks another way than its place, at a hem, keeps its own normal.
  const up=normals(side,Float32Array.from(at));own.forEach((i,e)=>{const k=3*to[e],d=up[k]*q.getX(i)+up[k+1]*q.getY(i)+up[k+2]*q.getZ(i);side.sign[e]=d>.8?1:d<-.8?-1:0})
  return side
 })
 known.set(suit,out);return out
}
const spare:{a:Float32Array,b:Float32Array}={a:new Float32Array(0),b:new Float32Array(0)}
function even({free,first,near}:Side,at:Float32Array){
 const m=free.length;if(spare.a.length<3*m)spare.a=new Float32Array(3*m);const was=spare.a
 for(let r=0;r<ROUNDS;r++){
  was.set(at)
  for(let k=0;k<m;k++){const s=free[k]*PULL;if(!s)continue;let x=0,y=0,z=0;const a=first[k],b=first[k+1];for(let e=a;e<b;e++){const j=3*near[e];x+=was[j];y+=was[j+1];z+=was[j+2]}const c=s/(b-a),j=3*k;at[j]+=c*x-s*was[j];at[j+1]+=c*y-s*was[j+1];at[j+2]+=c*z-s*was[j+2]}
 }
}
function normals({faces,free}:Side,at:Float32Array){
 const out=new Float32Array(3*free.length)
 for(let f=0;f<faces.length;f+=3){
  const a=3*faces[f],b=3*faces[f+1],c=3*faces[f+2],x=at[b]-at[a],y=at[b+1]-at[a+1],z=at[b+2]-at[a+2],u=at[c]-at[a],v=at[c+1]-at[a+1],w=at[c+2]-at[a+2],nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
  for(const k of [a,b,c]){out[k]+=nx;out[k+1]+=ny;out[k+2]+=nz}
 }
 for(let k=0;k<out.length;k+=3){const l=Math.hypot(out[k],out[k+1],out[k+2])||1;out[k]/=l;out[k+1]/=l;out[k+2]/=l}
 return out
}
// `apart` gives this rider a geometry of his own, the first time he raises an arm.
export function raising(suit:Suit,joints:readonly (readonly number[])[],bones:readonly T.Bone[],apart:()=>T.BufferGeometry){
 const was=[0,0],e=new Float32Array(16),I=new T.Matrix4(),v=new T.Vector3();let at:T.BufferAttribute|undefined,up:T.BufferAttribute|undefined
 return (side:number,high:number)=>{
  const much=ramp(high,UP[0],UP[1]);if(!much&&!was[side])return
  was[side]=much;const p=suit.buffers.position,q=suit.buffers.normal,{skinIndex:j,skinWeight:w}=suit.buffers
  if(!at||!up){const g=apart();at=p.clone();up=q.clone();g.setAttribute('position',at);g.setAttribute('normal',up);at.usage=up.usage=T.DynamicDrawUsage}
  const s=around(suit,joints)[side],{own,to,free,away,sign}=s,m=free.length
  if(!much){for(const i of own){at.setXYZ(i,p.getX(i),p.getY(i),p.getZ(i));up.setXYZ(i,q.getX(i),q.getY(i),q.getZ(i))}}
  else{
   // Where the bones carry each place, and the matrix that did it.
   const now=new Float32Array(3*m),by=new Float32Array(12*m),done=new Uint8Array(m)
   for(let o=0;o<own.length;o++){
    const k=to[o];if(done[k])continue;done[k]=1;const i=own[o];e.fill(0)
    for(let c=0;c<4;c++){const share=w.getComponent(i,c);if(!share)continue;const b=bones[j.getComponent(i,c)].matrix.elements;for(let r=0;r<16;r++)e[r]+=share*b[r]}
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);for(let r=0;r<3;r++){now[3*k+r]=e[r]*x+e[4+r]*y+e[8+r]*z+e[12+r];for(let c=0;c<4;c++)by[12*k+3*c+r]=e[4*c+r]}
   }
   const flat=Float32Array.from(now);even(s,flat)
   for(let k=0;k<m;k++)if(free[k]){
    const b=12*k,a=3*k,x=away[a],y=away[a+1],z=away[a+2],long=Math.hypot(x,y,z),f=much*Math.min(1,free[k]*2)
    let X=by[b]*x+by[b+3]*y+by[b+6]*z,Y=by[b+1]*x+by[b+4]*y+by[b+7]*z,Z=by[b+2]*x+by[b+5]*y+by[b+8]*z;const l=long/(Math.hypot(X,Y,Z)||1);X*=l;Y*=l;Z*=l
    now[a]+=f*(flat[a]+X-now[a]);now[a+1]+=f*(flat[a+1]+Y-now[a+1]);now[a+2]+=f*(flat[a+2]+Z-now[a+2])
   }
   const look=normals(s,now)
   for(let o=0;o<own.length;o++){
    const k=to[o];if(!free[k])continue;const i=own[o],b=12*k
    I.set(by[b],by[b+3],by[b+6],by[b+9],by[b+1],by[b+4],by[b+7],by[b+10],by[b+2],by[b+5],by[b+8],by[b+11],0,0,0,1).invert()
    v.set(now[3*k],now[3*k+1],now[3*k+2]).applyMatrix4(I);at.setXYZ(i,v.x,v.y,v.z)
    if(sign[o]){const t=much*Math.min(1,free[k]*2)*sign[o];v.set(look[3*k],look[3*k+1],look[3*k+2]).transformDirection(I);v.multiplyScalar(t);v.x+=(1-Math.abs(t))*q.getX(i);v.y+=(1-Math.abs(t))*q.getY(i);v.z+=(1-Math.abs(t))*q.getZ(i);v.normalize();up.setXYZ(i,v.x,v.y,v.z)}
   }
  }
  at.addUpdateRange(3*s.from,3*(s.till-s.from+1));up.addUpdateRange(4*s.from,4*(s.till-s.from+1));at.needsUpdate=up.needsUpdate=true
 }
}

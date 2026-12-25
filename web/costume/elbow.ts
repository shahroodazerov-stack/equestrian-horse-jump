// The sleeve in the crook of the elbow. In the saddle an arm is bent by a right angle all day, and there the coat of the model is a
// crumpled knot of triangles a centimetre long, in every close-up. Here it is ironed, its shape and all that it knows of itself
// (web/costume/raised.ts), and then lies in a few folds that run out of the crook round the arm, deeper the more it is bent.
// How the sleeve looks depends on one number only, the bend. So it is worked out once for five bends, and a frame goes between
// two of them: a twentieth of a millisecond, and only when the arm has moved. Whoever is far away keeps the coat as it was made.
import * as T from 'three'
import type {Suit,Piece} from '../people/suit'
import {around,lay,type Own,type Side} from './raised'
const REACH=[.075,.125] as const,DEG=Math.PI/180,BENDS=[30,60,85,110,135] as const // metres from the joint; how far an arm is bent, 0 is straight
// The folds: where along the arm in metres from the joint, towards the hand above nought, how high and how wide. No two are alike.
const FOLDS=[[-.046,.0040,.0105],[-.019,.0075,.0095],[.007,.0065,.0080],[.031,.0055,.0100],[.055,.0025,.0110]] as const
const ramp=(x:number,a:number,b:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
export type Joint={shoulder:readonly number[],elbow:readonly number[],wrist:readonly number[]}
type Shapes={side:Side,places:Float32Array[],normals:Int8Array[]}
const known=new WeakMap<Suit,Map<string,Shapes>>()
export function crook(suit:Suit,names:readonly Piece[],{shoulder,elbow,wrist}:Joint,bones:readonly string[]):Shapes{
 let had=known.get(suit);if(!had)known.set(suit,had=new Map());const key=names.join()+elbow.join();const old=had.get(key);if(old)return old
 const v=(a:readonly number[])=>new T.Vector3(a[0],a[1],a[2]),at=v(elbow),down=v(elbow).sub(v(shoulder)).normalize(),out=v(wrist).sub(at).normalize()
 const rest=down.angleTo(out),axis=new T.Vector3().crossVectors(down,out).normalize(),S=elbow[2]<0?'L':'R',p=suit.buffers.position,k=S==='L'?1:-1,q=new T.Vector3()
 // Every place in the measure of the arm: how far along it from the joint, and where round it, 1 in the crook and -1 on the point of the elbow.
 const along=down.clone().add(out).normalize(),inner=out.clone().sub(down).normalize()
 const round=(x:number,y:number,z:number)=>{q.set(x,y,z).sub(at);const s=q.dot(along),bone=s<0?down:out;q.addScaledVector(bone,-q.dot(bone)).normalize();return s}
 const side=around(suit,names,elbow,REACH,(x,y,z)=>{round(x,y,z);return ramp(q.dot(inner),-.8,.1)},shoulder),high=new Float32Array(side.free)
 for(let i=0;i<side.free;i++){
  const j=side.at[i],s=round(p.getX(j),p.getY(j),p.getZ(j)),c=q.dot(inner),over=q.dot(axis)*k
  // Out of the crook they fan out round the arm, and run a little askew.
  const x=(s+.012*over)/(1+.85*(1-c)),seen=ramp(c,-.60,.30)*side.much[i]
  let h=-.0022;for(const [m,a,w] of FOLDS){const d=(x-m-.004*over)/w;h+=a*Math.exp(-d*d)*(1+.25*over*Math.sign(m))}
  high[i]=h*seen
 }
 const places:Float32Array[]=[],normals:Int8Array[]=[],N=suit.buffers.normal.array as Int8Array,whole=[new Float32Array(3*p.count),new Int8Array(4*p.count)] as const
 for(const bend of BENDS){
  // The arm as it is, and the forearm turned about the joint. The bone in between goes half of the way.
  const turn=(a:number)=>new T.Matrix4().makeTranslation(at).multiply(new T.Matrix4().makeRotationAxis(axis,a)).multiply(new T.Matrix4().makeTranslation(at.clone().negate())),by=bend*DEG-rest,[full,half,none]=[turn(by),turn(by/2),turn(0)]
  const pose=bones.map(b=>({matrix:b==='Elbow'+S?half:b==='Fore'+S||b==='Twist'+S||b==='Hand'+S?full:none})),much=ramp(bend,20,95)
  whole[0].set(p.array);whole[1].set(N)
  lay(suit,side,pose,1,whole[0],whole[1],(now,up)=>{for(let i=0;i<side.free;i++){const h=high[i]*much;now[3*i]+=h*up[3*i];now[3*i+1]+=h*up[3*i+1];now[3*i+2]+=h*up[3*i+2]}})
  const a=new Float32Array(3*side.corners.length),b=new Int8Array(3*side.corners.length);side.corners.forEach((i,e)=>{for(let c=0;c<3;c++){a[3*e+c]=whole[0][3*i+c];b[3*e+c]=whole[1][4*i+c]}});places.push(a);normals.push(b)
 }
 const made={side,places,normals};had.set(key,made);return made
}
// near: whether anybody sees it from close by. never: for riders who are only ever drawn small.
export function bending(suit:Suit,names:readonly Piece[],joints:readonly Joint[],bones:readonly T.Bone[],own:Own,near:()=>boolean,never=false){
 if(never)return ()=>{}
 const list=bones.map(b=>b.name),was=[NaN,NaN],ready=[false,false],u=new T.Vector3(),v=new T.Vector3()
 if(typeof requestIdleCallback!=='undefined')joints.forEach((o,i)=>requestIdleCallback(()=>{crook(suit,names,o,list);ready[i]=true},{timeout:4000+500*i}));else ready.fill(true)
 return (i:number,shoulder:T.Vector3,elbow:T.Vector3,wrist:T.Vector3)=>{
  if(!ready[i]||!own.has&&!near())return
  const bend=u.subVectors(elbow,shoulder).angleTo(v.subVectors(wrist,elbow))/DEG;if(Math.abs(bend-was[i])<.7)return
  const {side,places,normals}=crook(suit,names,joints[i],list);if(Number.isNaN(was[i]))own.cut(side);was[i]=bend
  const {at,up}=own.coat,P=at.array as Float32Array,N=up.array as Int8Array
  let k=0;while(k<BENDS.length-2&&bend>BENDS[k+1])k++
  const t=Math.min(1,Math.max(0,(bend-BENDS[k])/(BENDS[k+1]-BENDS[k]))),a=places[k],b=places[k+1],c=normals[k],d=normals[k+1],{corners}=side
  for(let e=0;e<corners.length;e++){const o=corners[e];for(let x=0;x<3;x++){P[3*o+x]=a[3*e+x]+t*(b[3*e+x]-a[3*e+x]);N[4*o+x]=c[3*e+x]+t*(d[3*e+x]-c[3*e+x])}}
  own.sent(side)
 }
}

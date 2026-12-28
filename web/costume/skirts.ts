// The skirts of the coat on the seat. Over a fence the rider folds at the hip and the seat of the breeches comes up from under the coat.
// The skirts hung from the bones and knew nothing of it: the breeches came through them along the hem, and what was left of the coat were
// torn strips with white between them. A lens that follows the horse looks at just that place all day.
// So the skirts are laid on. Round the hips lies a net, by the angle round the body and by the height. In it stands how far out the breeches
// reach at this moment and how far in the coat lies, and where the first is more than the second the coat is lifted, evened out like cloth.
// This runs on the processor, about a millisecond a frame, for whoever is seen from close by (web/costume/raised.ts has the coat).
import * as T from 'three'
import type {Suit,Piece} from '../people/suit'
import {pieces} from '../people/suit'
import type {Own} from './raised'
// The axis and the net, in metres and radians, in the frame of the pelvis as it was when the coat was made. Nought is the middle of the back.
const AXIS=.03,ROUND=2.2,LOW=-.12,HIGH=.075,AIR=.0065,MOST=.05,COLS=72,ROWS=26,cells=COLS*ROWS
const STEP=2*ROUND/(COLS-1),UP=(HIGH-LOW)/(ROWS-1)
const ramp=(x:number,a:number,b:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
export type Skirts={coat:Int32Array,legs:Int32Array,first:number,faces:[Int32Array,Int32Array],free:Float32Array,runs:[number,number][]}
const known=new WeakMap<Suit,Skirts>()
// Which corners hang round the hips, and the breeches under them. They are asked once for every coat.
export function hung(suit:Suit):Skirts{
 const old=known.get(suit);if(old)return old
 const {position:p,_rest:r,color:c}=suit.buffers,wool=pieces.indexOf('wool'),kind=(i:number)=>Math.round(r.getW(i)*32.767),skirt=(i:number)=>kind(i)===wool&&(c.getY(i)-.2)*.8<.03&&r.getY(i)*2<.05
 const take=(name:Piece,fits:(i:number)=>boolean)=>{
  const l=suit.lists.full.get(name)??new Uint32Array(0),short=suit.lists.lite?.get(name)??l,to=new Map<number,number>(),own:number[]=[],faces:number[]=[],at=(i:number)=>{let k=to.get(i);if(k===undefined){to.set(i,k=own.length);own.push(i)}return k}
  // The net is wide, so the coarser list of triangles fills it. Every corner of the coat has to move, of the breeches only those that are asked.
  for(let f=0;f<short.length;f+=3)if(fits(short[f])&&fits(short[f+1])&&fits(short[f+2]))faces.push(at(short[f]),at(short[f+1]),at(short[f+2]))
  if(name==='wool')for(const i of l)if(fits(i))at(i)
  return [Int32Array.from(own),Int32Array.from(faces)] as const
 }
 const [coat,cloth]=take('wool',skirt),[legs,twill]=take('twill',i=>p.getX(i)<.19&&p.getY(i)>-.19)
 // In front it lies on the lap, where out is not the way, and at the waist it is held.
 const free=Float32Array.from(coat,i=>(1-ramp(p.getX(i),.05,.13))*(1-ramp(r.getY(i)*2,.0,.05))),s:Skirts={coat,legs,first:coat.length,faces:[cloth,twill],free,runs:[]}
 for(const i of [...coat].sort((a,b)=>a-b)){const l=s.runs.at(-1);if(l&&i-l[1]<900)l[1]=i;else s.runs.push([i,i])}
 known.set(suit,s);return s
}
const out=new Float32Array(cells),into=new Float32Array(cells),lift=new Float32Array(cells),was=new Float32Array(cells),seen=new Uint8Array(cells)
let around=new Float32Array(0)
// Every triangle into the net: the furthest out of the breeches, the furthest in of the coat.
function draw(faces:Int32Array,from:number,net:Float32Array,sign:number){
 const g=around
 for(let f=0;f<faces.length;f+=3){
  const a=3*(faces[f]+from),b=3*(faces[f+1]+from),c=3*(faces[f+2]+from),ax=g[a],ay=g[a+1],bx=g[b],by=g[b+1],cx=g[c],cy=g[c+1]
  const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(COLS-1,Math.floor(Math.max(ax,bx,cx))),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(ROWS-1,Math.floor(Math.max(ay,by,cy)))
  if(x1<x0||y1<y0||x1-x0>COLS/2)continue
  const D=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(Math.abs(D)<1e-7)continue
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const s=((x-ax)*(cy-ay)-(cx-ax)*(y-ay))/D,t=((bx-ax)*(y-ay)-(x-ax)*(by-ay))/D;if(s<-.001||t<-.001||s+t>1.001)continue
   const d=sign*(g[a+2]*(1-s-t)+g[b+2]*s+g[c+2]*t),k=y*COLS+x;if(d>net[k])net[k]=d
  }
 }
}
export function laid(suit:Suit,names:readonly Piece[],bones:readonly T.Bone[],own:Own,near:()=>boolean,never=false){
 if(never||!names.includes('wool')||!names.includes('twill'))return ()=>{}
 const home=new T.Matrix4(),pelvis=bones[0],rel:Float32Array[]=[],m=new T.Matrix4(),by=new Float32Array(12);let had=false
 // Gives the highest lift, in metres.
 return (stood=0)=>{
  if(stood>0||!own.has&&!near()){if(!had)return 0;had=false;const {coat,runs}=hung(suit),{position:p,normal:q}=suit.buffers,{at,up}=own.coat;for(const i of coat){at.setXYZ(i,p.getX(i),p.getY(i),p.getZ(i));up.setXYZ(i,q.getX(i),q.getY(i),q.getZ(i))}own.sent({runs});return 0}
  const s=hung(suit);if(own.engine){const most=own.engine.skirts(s,bones,had);if(most<0)return 0;had=most>0;own.coat;own.sent(s);return most}
  const {coat,legs,first,faces,free}=s,{position:p,normal:q,skinIndex:j,skinWeight:w}=suit.buffers,P=p.array,J=j.array,W=w.array,all=first+legs.length,full=1/255
  if(around.length<3*all)around=new Float32Array(3*all);const g=around
  home.copy(pelvis.matrix).invert();bones.forEach((b,i)=>{m.multiplyMatrices(home,b.matrix);(rel[i]??=new Float32Array(16)).set(m.elements)})
  for(let k=0;k<all;k++){
   const i=k<first?coat[k]:legs[k-first],x=P[3*i],y=P[3*i+1],z=P[3*i+2];let X=0,Y=0,Z=0
   for(let c=0;c<4;c++){const f=W[4*i+c]*full;if(!f)continue;const e=rel[J[4*i+c]];X+=f*(e[0]*x+e[4]*y+e[8]*z+e[12]);Y+=f*(e[1]*x+e[5]*y+e[9]*z+e[13]);Z+=f*(e[2]*x+e[6]*y+e[10]*z+e[14])}
   X-=AXIS;g[3*k]=(Math.atan2(Z,-X)+ROUND)/STEP;g[3*k+1]=(Y-LOW)/UP;g[3*k+2]=Math.hypot(X,Z)
  }
  out.fill(-9);into.fill(-9);draw(faces[1],first,out,1);draw(faces[0],0,into,-1)
  let most=0
  for(let k=0;k<cells;k++){const both=out[k]>-9&&into[k]>-9;seen[k]=+both;lift[k]=both?Math.min(MOST,Math.max(0,out[k]+AIR+into[k])):0;if(lift[k]>most)most=lift[k]}
  if(!most){if(!had)return 0}
  had=most>0
  // Cloth has no steps. First every cell takes the most of those round it, then the mean, three times.
  for(let n=0;n<4;n++){
   was.set(lift)
   for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
    let sum=0,top=0,c=0;for(let v=Math.max(0,y-1);v<=Math.min(ROWS-1,y+1);v++)for(let u=Math.max(0,x-1);u<=Math.min(COLS-1,x+1);u++){const d=was[v*COLS+u];sum+=d;c++;if(d>top)top=d}
    lift[y*COLS+x]=n?sum/c:top
   }
  }
  const {at,up}=own.coat,A=at.array as Float32Array,N=up.array as Int8Array,Q=q.array
  for(let k=0;k<first;k++){
   const i=coat[k],u=Math.min(COLS-1.001,Math.max(0,g[3*k])),v=Math.min(ROWS-1.001,Math.max(0,g[3*k+1])),r=g[3*k+2],x=Math.floor(u),y=Math.floor(v),s=u-x,t=v-y,o=y*COLS+x,a=lift[o],b=lift[o+1],c=lift[o+COLS],d=lift[o+COLS+1]
   const h=free[k]*((a*(1-s)+b*s)*(1-t)+(c*(1-s)+d*s)*t);if(h<1e-5){for(let e=0;e<3;e++){A[3*i+e]=P[3*i+e];N[4*i+e]=Q[4*i+e]}continue}
   // Out from the axis, and how the lift grows round the body and upwards: that turns the cloth.
   const th=g[3*k]*STEP-ROUND,ox=-Math.cos(th),oz=Math.sin(th),ge=free[k]*((b-a)*(1-t)+(d-c)*t)/(STEP*Math.max(.05,r)),gu=free[k]*((c-a)*(1-s)+(d-b)*s)/UP
   by.fill(0);for(let c=0;c<4;c++){const f=W[4*i+c]*full;if(!f)continue;const e=rel[J[4*i+c]];for(let v=0;v<3;v++)for(let r=0;r<3;r++)by[3*v+r]+=f*e[4*v+r]}
   const [c0,c1,c2,d0,d1,d2,e0,e1,e2]=by,u0=d1*e2-d2*e1,u1=d2*e0-d0*e2,u2=d0*e1-d1*e0,D=1/(c0*u0+c1*u1+c2*u2),v0=e1*c2-e2*c1,v2=e0*c1-e1*c0,w0=c1*d2-c2*d1,w2=c0*d1-c1*d0
   const hx=ox*h*D,hz=oz*h*D;A[3*i]=P[3*i]+u0*hx+u2*hz;A[3*i+1]=P[3*i+1]+v0*hx+v2*hz;A[3*i+2]=P[3*i+2]+w0*hx+w2*hz
   const nx=Q[4*i],ny=Q[4*i+1],nz=Q[4*i+2],X=c0*nx+d0*ny+e0*nz,Y=c1*nx+d1*ny+e1*nz,Z=c2*nx+d2*ny+e2*nz,face=X*ox+Z*oz
   // Round the body is the way (sin, 0, cos) from the back towards the right.
   const gx=X-face*ge*Math.sin(th),gy=Y-face*gu,gz=Z-face*ge*Math.cos(th),bx=c0*gx+c1*gy+c2*gz,b1=d0*gx+d1*gy+d2*gz,bz=e0*gx+e1*gy+e2*gz,l=127/(Math.hypot(bx,b1,bz)||1)
   N[4*i]=Math.round(bx*l);N[4*i+1]=Math.round(b1*l);N[4*i+2]=Math.round(bz*l)
  }
  own.sent(s);return most
 }
}
// The two skirts hang from two bones that draw them up when he folds. In the middle of the back each of them had its half, and the pelvis kept
// a quarter that was nobody's: there the cloth stayed down, and a tab hung out of the hem. Now the two share the middle between them.
export function shared({buffers:{_rest:r,skinIndex:j,skinWeight:w}}:Suit,left:number,right:number){
 const J=j.array,W=w.array,wool=pieces.indexOf('wool')
 for(let i=0;i<r.count;i++){
  if(Math.round(r.getW(i)*32.767)!==wool)continue;let a=-1,b=-1,rest=0
  for(let c=4*i;c<4*i+4;c++)if(W[c]){if(J[c]===left)a=c;else if(J[c]===right)b=c;else rest+=W[c]}
  if(a<0||b<0||!rest)continue
  // The right one was given its share of what the left one had left.
  const all=rest+W[a]+W[b],R=W[b]/all,L=Math.min(1-R,W[a]/all/(1-R)),keep=(1-L-R)*all/rest;let sum=0;for(let c=4*i;c<4*i+4;c++){W[c]=Math.round(c===a?L*all:c===b?W[c]:W[c]*keep);sum+=W[c]}
  W[a]+=all-sum
 }
}
// Where the coat breaks over the lap, and at the two corners in front, the cloth of the model was a crumpled knot: folds a centimetre wide that
// cut through each other, and the pocket lay in one of them. It is pressed once, when the coat is made: every round draws the places together
// and pushes them apart again nearly as far, so short folds go and the cut stays. The edge is only evened along itself.
const PRESS=90
export function pressed({lists,buffers:{position:p,normal:q,_rest:r,color:c,skinIndex:j,skinWeight:w}}:Suit){
 const list=lists.full.get('wool');if(!list)return
 const P=p.array as Float32Array,Q=q.array as Int8Array,C=c.array as Uint8Array,lie=new Map<string,number>(),one:number[]=[],of=new Map<number,number>(),share=(i:number)=>{const x=r.getX(i)*2,y=r.getY(i)*2;return (c.getY(i)-.2)*.8>.03?0:ramp(x,.0,.045)*ramp(y,-.128,-.10)*(1-ramp(y,.075,.11))}
 const place=(i:number)=>{let k=of.get(i);if(k===undefined){const key=[0,1,2].map(e=>Math.round(P[3*i+e]*2e4)).join();k=lie.get(key);if(k===undefined){lie.set(key,k=one.length);one.push(i)}of.set(i,k)}return k}
 // The cloth itself. The turned edge and the flaps lie on it and go where it goes.
 const cloth:number[]=[],loose=new Set<number>(),ends=new Map<number,number>()
 for(let f=0;f<list.length;f+=3){
  const t=[list[f],list[f+1],list[f+2]];if(!t.some(i=>r.getY(i)<.08&&(c.getY(i)-.2)*.8<.05))continue
  if(t.some(i=>C[4*i+3]>60)){t.forEach(i=>loose.add(i));continue}
  const k=t.map(place);if(k[0]===k[1]||k[1]===k[2]||k[0]===k[2])continue;cloth.push(...k)
  for(let e=0;e<3;e++){const a=k[e],b=k[(e+1)%3],key=Math.min(a,b)*1e6+Math.max(a,b);ends.set(key,(ends.get(key)??0)+1)}
 }
 const m=one.length,rim=new Uint8Array(m),near:number[][]=Array.from({length:m},()=>[])
 for(const [key,n] of ends)if(n===1){rim[Math.floor(key/1e6)]=1;rim[key%1e6]=1}
 for(const [key,n] of ends){const a=Math.floor(key/1e6),b=key%1e6;if(!rim[a]||n===1)near[a].push(b);if(!rim[b]||n===1)near[b].push(a)}
 const v=new Float32Array(4*m),much=Float32Array.from(one,share);one.forEach((i,k)=>v.set([P[3*i],P[3*i+1],P[3*i+2],C[4*i+2]],4*k));const first=v.slice(),was=v.slice()
 for(let n=0;n<PRESS;n++){was.set(v);const t=n%2?-.63:.60;for(let k=0;k<m;k++){const l=near[k];if(!much[k]||l.length<2)continue;for(let e=0;e<4;e++){let s=0;for(const o of l)s+=was[4*o+e];v[4*k+e]+=t*much[k]*(s/l.length-was[4*k+e])}}}
 const up=(at:Float32Array)=>{const n=new Float32Array(3*m);for(let f=0;f<cloth.length;f+=3){const [a,b,c]=[4*cloth[f],4*cloth[f+1],4*cloth[f+2]],x=at[b]-at[a],y=at[b+1]-at[a+1],z=at[b+2]-at[a+2],u=at[c]-at[a],h=at[c+1]-at[a+1],w=at[c+2]-at[a+2],N=[y*w-z*h,z*u-x*w,x*h-y*u];for(const k of [cloth[f],cloth[f+1],cloth[f+2]])for(let e=0;e<3;e++)n[3*k+e]+=N[e]}for(let k=0;k<3*m;k+=3){const l=Math.hypot(n[k],n[k+1],n[k+2])||1;for(let e=0;e<3;e++)n[k+e]/=l}return n}
 const old=up(first),now=up(v),a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3(),turn=new T.Quaternion(),write=(i:number)=>{Q[4*i]=Math.round(n.x*127);Q[4*i+1]=Math.round(n.y*127);Q[4*i+2]=Math.round(n.z*127)}
 // The edge and the flaps first, while the cloth still lies where it lay: each is bound to the nearest point of it, the turned edge a little
 // behind and a flap a little in front, so that neither cuts through a fold.
 // It hangs from the bones as that point does. It had those of the hem beside it, and when the thigh went down it came through the cloth.
 const at_:number[][]=Array.from({length:m},()=>[]);for(let f=0;f<cloth.length;f+=3)for(let e=0;e<3;e++)at_[cloth[f+e]].push(f)
 const A=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3(),here=new T.Vector3(),hit=new T.Vector3(),best=new T.Vector3(),bary=new T.Vector3(),tri=new T.Triangle()
 for(const i of loose){
  here.fromArray(P,3*i);let d=9,face=-1;const some=new Set<number>()
  for(let o=0;o<m;o++)if((here.x-first[4*o])**2+(here.y-first[4*o+1])**2+(here.z-first[4*o+2])**2<.016**2)for(const f of at_[o])some.add(f)
  for(const f of some){tri.set(A.fromArray(first,4*cloth[f]),B.fromArray(first,4*cloth[f+1]),D.fromArray(first,4*cloth[f+2]));tri.closestPointToPoint(here,hit);const e=hit.distanceTo(here);if(e<d){d=e;face=f;best.copy(hit)}}
  if(face<0)continue
  tri.set(A.fromArray(first,4*cloth[face]),B.fromArray(first,4*cloth[face+1]),D.fromArray(first,4*cloth[face+2]));if(!tri.getBarycoord(best,bary))continue
  a.set(0,0,0);b.set(0,0,0);n.set(0,0,0);for(let e=0;e<3;e++){const k=cloth[face+e],s=bary.getComponent(e);for(let g=0;g<3;g++){a.setComponent(g,a.getComponent(g)+s*old[3*k+g]);b.setComponent(g,b.getComponent(g)+s*now[3*k+g]);n.setComponent(g,n.getComponent(g)+s*v[4*k+g])}}
  a.normalize();b.normalize();let h=here.sub(best).dot(a);if(d>.0004)h=C[4*i+3]>190?Math.min(h,-.0036):Math.max(h,.0014)
  const pull=new Map<number,number>();for(let e=0;e<3;e++){const o=one[cloth[face+e]],s=Math.max(0,bary.getComponent(e));for(let g=0;g<4;g++){const x=s*w.getComponent(o,g);if(x>0){const k=j.getComponent(o,g);pull.set(k,(pull.get(k)??0)+x)}}}
  const most=[...pull].sort((x,y)=>y[1]-x[1]).slice(0,4),whole=most.reduce((s,x)=>s+x[1],0);let left=255;for(let g=3;g>=0;g--){const [k,x]=most[g]??[0,0],s=g?Math.round(x/whole*255):left;(j.array as Uint8Array)[4*i+g]=k;(w.array as Uint8Array)[4*i+g]=s;left-=s}
  turn.setFromUnitVectors(a,b);n.addScaledVector(b,h);P[3*i]=n.x;P[3*i+1]=n.y;P[3*i+2]=n.z;n.fromBufferAttribute(q,i).applyQuaternion(turn);write(i)
 }
 for(const [i,k] of of){
  if(!much[k])continue;for(let e=0;e<3;e++)P[3*i+e]=v[4*k+e];C[4*i+2]=Math.max(0,Math.min(255,Math.round(v[4*k+3])))
  a.fromArray(now,3*k);b.fromArray(old,3*k);n.fromBufferAttribute(q,i);const side=n.dot(b)<0?-1:1;n.lerp(a.multiplyScalar(side),Math.min(1,2*much[k])).normalize();write(i)
 }
}

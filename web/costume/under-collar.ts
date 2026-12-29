// The shirt under the collar of the coat goes with that collar. In the model it hangs on neck and head there, and the collar on the
// shoulder: whoever looked far round to the next fence turned the one out through the other, by up to a centimetre. It is laid inside the
// collar first, because at the nape the model has it half way through. What lies right under the cloth is held by it, and two fingers above
// its edge the shirt is the neck's again.
import * as T from 'three'
import type {Build} from '../rider'

const WAYS=120,ROWS=100,STEP=.002,LOW=.12,OVER=7 // three degrees by two millimetres, from so far below the foot of the neck; and rows above the edge
const HELD=.007,FREE=.027,WIDE=.012,REACH=FREE+WIDE // metres from the collar: held altogether, and not at all; and over how much of the collar one asks
const ease=(a:number,b:number,v:number)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
export function underCollar(g:T.BufferGeometry,collar:T.BufferGeometry,fit:Pick<Build,'neck'|'skull'>){
 const foot=new T.Vector3(...fit.neck),up=new T.Vector3(...fit.skull).sub(foot).normalize(),v=new T.Vector3(),near=(g:T.BufferGeometry,i:number,wide:number)=>{v.fromBufferAttribute(g.attributes.position,i).sub(foot);const h=v.dot(up);return h>-.12&&h<.08&&v.addScaledVector(up,-h).length()<wide}
 const {position:P,skinIndex:J,skinWeight:W}=collar.attributes,whole:number[]=[];for(let i=0;i<P.count;i++)if(near(collar,i,.17))whole.push(i)
 // One of them in every four millimetres is enough to ask.
 const seen=new Set<number>(),own=whole.filter(i=>{const k=((Math.round(P.getX(i)*250)+512)*1024+Math.round(P.getY(i)*250)+512)*1024+Math.round(P.getZ(i)*250)+512;return !seen.has(k)&&!!seen.add(k)})
 const at=Float32Array.from(own.flatMap(i=>[P.getX(i),P.getY(i),P.getZ(i)])),far=new Float32Array(own.length),hangs=Uint16Array.from(own.flatMap(i=>[0,1,2,3].map(c=>J.getComponent(i,c)))),pulls=Float32Array.from(own.flatMap(i=>[0,1,2,3].map(c=>W.getComponent(i,c)))),joints=1+Math.max(...hangs,(()=>{const j=g.attributes.skinIndex;let m=0;for(let i=0;i<j.count;i++)for(let c=0;c<4;c++)m=Math.max(m,j.getComponent(i,c));return m})()),got=new Float32Array(joints)
 // In boxes as wide as anything reaches, and each box knows what lies in it and round it.
 const box=(x:number,y:number,z:number)=>((Math.floor(x/REACH)+64)*128+Math.floor(y/REACH)+64)*128+Math.floor(z/REACH)+64,round=new Map<number,number[]>(),none:number[]=[],about=(x:number,y:number,z:number)=>round.get(box(x,y,z))??none
 own.forEach((_,k)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++){const n=box(at[3*k]+a*REACH,at[3*k+1]+b*REACH,at[3*k+2]+c*REACH),l=round.get(n);if(l)l.push(k);else round.set(n,[k])}})
 // How far from the middle of the neck the collar begins, by the way round and the height.
 const ahead=new T.Vector3(1,0,0).addScaledVector(up,-up.x).normalize(),side=ahead.clone().cross(up),q=new T.Vector3(),inner=new Float32Array(WAYS*ROWS).fill(9),list=collar.index!,cell=(x:T.Vector3):[number,number,number]=>{q.copy(x).sub(foot);const a=q.dot(ahead),b=q.dot(side);return [(Math.round(Math.atan2(b,a)/Math.PI/2*WAYS)+WAYS)%WAYS,Math.round((q.dot(up)+LOW)/STEP),Math.hypot(a,b)]}
 const [A,B,C]=[0,1,2].map(()=>new T.Vector3()),edge=new Set(whole)
 for(let f=0;f<list.count;f+=3){
  if(![0,1,2].some(k=>edge.has(list.getX(f+k))))continue
  A.fromBufferAttribute(P,list.getX(f));B.fromBufferAttribute(P,list.getX(f+1)).sub(A);C.fromBufferAttribute(P,list.getX(f+2)).sub(A)
  const n=Math.max(1,Math.ceil(Math.max(B.length(),C.length())/.0018));for(let a=0;a<=n;a++)for(let b=0;b<=n-a;b++){const [w,r,d]=cell(v.copy(A).addScaledVector(B,a/n).addScaledVector(C,b/n));if(r>=0&&r<ROWS)inner[r*WAYS+w]=Math.min(inner[r*WAYS+w],d)}
 }
 // A little above its edge the shirt still bends in to it.
 const lays=(w:number,r:number)=>{for(let k=0;k<OVER;k++){const d=r-k>=0&&r-k<ROWS?inner[(r-k)*WAYS+w]:9;if(d<9)return [d,1-ease(0,OVER,k)]}return [9,0]}
 const {position:p,skinIndex:j,skinWeight:w}=g.attributes,joint=new Uint16Array(4*p.count),share=new Uint8Array(4*p.count),place=new Float32Array(3*p.count)
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).toArray(place,3*i);for(let k=0;k<4;k++){joint[4*i+k]=j.getComponent(i,k);share[4*i+k]=Math.round(255*w.getComponent(i,k))}}
 for(let i=0;i<p.count;i++){
  if(!near(g,i,.15))continue
  const [way,row,wide]=cell(v.fromBufferAttribute(p,i)),[d_,by]=lays(way,row),over=(wide-d_+.0015)*by*ease(.10,.16,Math.min(way,WAYS-way)/WAYS)
  if(over>0){q.copy(v).sub(foot);q.addScaledVector(up,-q.dot(up)).normalize();v.addScaledVector(q,-Math.min(.02,over));v.toArray(place,3*i)}
  const x=place[3*i],y=place[3*i+1],z=place[3*i+2],list=about(x,y,z);let d=9;for(let k=0;k<list.length;k++){const o=3*list[k],a=at[o]-x,b=at[o+1]-y,c=at[o+2]-z,e=a*a+b*b+c*c;far[k]=e;if(e<d)d=e}
  d=Math.sqrt(d);const much=1-ease(HELD,FREE,d);if(much<.004)continue
  const to=(d+WIDE)**2,mine=4*i;let sum=0;got.fill(0)
  for(let k=0;k<list.length;k++)if(far[k]<to){const r=1-far[k]/to,u=r*r,o=4*list[k];sum+=u;for(let c=o;c<o+4;c++)got[hangs[c]]+=pulls[c]*u}
  for(let c=0;c<got.length;c++)got[c]*=much/sum
  for(let c=mine;c<mine+4;c++)got[joint[c]]+=share[c]/255*(1-much)
  const all:[number,number][]=[];for(let k=0;k<joints;k++)if(got[k]>0)all.push([k,got[k]])
  // There is room for four. What a fifth would have is taken from each, so that none comes or goes with a jerk.
  const most=all.sort((a,b)=>b[1]-a[1]),less=most[4]?.[1]??0,four=most.slice(0,4),rest=four.reduce((s,q)=>s+q[1]-less,0)
  let left=255;for(let c=3;c>=0;c--){joint[4*i+c]=four[c]?.[0]??0;const u=c?four[c]?Math.round(255*(four[c][1]-less)/rest):0:left;share[4*i+c]=u;left-=u}
 }
 g.setAttribute('position',new T.BufferAttribute(place,3));g.setAttribute('skinIndex',new T.BufferAttribute(joint,4));g.setAttribute('skinWeight',new T.BufferAttribute(share,4,true))
}

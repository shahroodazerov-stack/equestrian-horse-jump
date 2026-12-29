// A wall that was put up for one week. It is made of boards on a frame, four feet wide and eight high, and no two of them left the
// painter's yard with the same coat: each has its own tone, they stand a hair before or behind each other, and one sees the joint.
// u0 to u1 and v0 to v1 on the face. cap: an angle of metal along the top. foot: a skirting. strip: laths over the joints.
import * as T from 'three'
import {membrane,type Face} from '../joinery'
import {paint,type Finish} from '../surfaces'
import {lot} from './garden'

const {PI,sin,cos,max,round,ceil,exp,abs}=Math
const ink=new T.Color()
export const tone=(colour:number,k:number)=>ink.set(colour).multiplyScalar(k).getHex()
export function boarded(f:Face,kind:Finish,colour:number,u0:number,u1:number,v0:number,v1:number,o:{low?:boolean,out?:number,wide?:number,high?:number,cap?:number,foot?:number,strip?:number,even?:number}={}){
 const out=o.out??0,W=o.wide??1.22,H=o.high??2.44
 if(o.low)f.sheet(paint(kind,colour),u0,v0,u1,v1,out)
 else{
  const n=max(1,ceil((u1-u0)/W-.08)),m=max(1,ceil((v1-v0)/H-.12)),e=o.even??.05,q=f.x*3.1+f.z*1.7+u0;f.sheet(paint(kind,tone(colour,.34)),u0,v0,u1,v1,out-.022)
  // The last one at each end was sawn to fit.
  const cut=(i:number,n_:number,a:number,c:number,w:number)=>i===0?a:i===n_?c:a+w*i-(n_*w-(c-a))/2*(n_>1?1:0)
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=cut(i,n,u0,u1,W),c=cut(i+1,n,u0,u1,W),d=j?v0+H*j:v0,t=j===m-1?v1:v0+H*(j+1);if(c-a<.03||t-d<.03)continue
   f.box(paint(kind,tone(colour,1+e*round((lot(i,j,q)-.5)*6)/3)),a+.006,c-.006,d+(j?.005:0),t-(j<m-1?.005:0),out-.02,out+.005*(lot(i,j,q+5)-.5),'kb')}
  if(o.strip!==undefined)for(let i=1;i<n;i++){const u=cut(i,n,u0,u1,W);f.box(paint('timber',o.strip),u-.022,u+.022,v0,v1,out,out+.014,'ktb')}
 }
 if(o.foot!==undefined)f.box(paint('timber',o.foot),u0,u1,v0,v0+.13,out,out+.02,'kb');if(o.cap!==undefined)f.box(paint('steel',o.cap),u0-.02,u1+.02,v1-.05,v1+.02,out-.06,out+.03,'k')
}
// A side of a tent that has been drawn together for the day and tied to its post: full at the head, pulled in where the cord goes round it,
// and loose again down to the floor. u: where it hangs, tie: how high the cord sits, as a part of its length.
export function tied(f:Face,m:T.Material,u:number,v0:number,v1:number,out:number,o:{low?:boolean,wide?:number,tie?:number,lean?:number}={}){
 const w=o.wide??.42,s=o.tie??.52,h=v1-v0,q=u*2.3+f.x+f.z*.7,k=o.lean??.12,n=9+round(3*lot(u,3,f.x))
 // Half its width at a height, 0 the floor and 1 the head.
 const half=(t:number)=>t>s?.10+(w-.10)*((t-s)/(1-s))**1.35:.10+(w*.5-.10)*(1-exp(-(s-t)*4.2))
 membrane(f.b,m,(a,t)=>{const c=2*PI*a,r=half(t),fold=1+(abs(t-s)<.03?.05:.17)*sin(c*n+q+t*1.3),mid=k*w*(t>s?((t-s)/(1-s))**1.2:0);return f.at(u+mid+r*cos(c)*fold,v0+h*t,out+(.09+r*.32)*sin(c)*fold)},o.low?8:n*4,o.low?4:12)
 if(!o.low){const y=v0+h*s;f.b.pipe(paint('fibre',0x2d6a4f),Array.from({length:9},(_,i)=>f.at(u+.118*cos(PI*i/4),y,out+.142*sin(PI*i/4))),.012,4)}
}

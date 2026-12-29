// Cloth that hangs from a rail: folds of uneven width with round shoulders, shallow where they are tied and deeper at
// the foot. The shading turns with the fold, so that a black wall of it shows as cloth and not as planks.
import type * as T from 'three'
import type {Body,P3} from '../body'
import {rand} from '../../mesh'

const {hypot,max,min,round,sin,cos,PI}=Math
type P2=readonly [number,number]
export type Hang={pitch?:number,deep?:number,seed?:number,low?:boolean,steps?:number}
// From a to c on the ground plan, between two heights. pitch is how wide a fold is on average, deep how far it stands out.
export function hang(b:Body,m:T.Material,a:P2,c:P2,y0:number,y1:number,o:Hang={}){
 const {pitch=.45,deep=.09,low=false}=o,r=rand(o.seed??round(abs1(a[0]*31+a[1]*17+c[0]*7+c[1]*3))+5),L=hypot(c[0]-a[0],c[1]-a[1]);if(L<.01)return
 const t:P2=[(c[0]-a[0])/L,(c[1]-a[1])/L],n:P2=[-t[1],t[0]],steps=low?1:o.steps??4
 // Where every fold begins, how deep it is, and how far it leans to one side.
 const cuts=[0];while(cuts.at(-1)!<L-pitch*.4)cuts.push(min(L,cuts.at(-1)!+pitch*(low?6:.55+.95*r())));cuts[cuts.length-1]=L
 const p=(u:number,f:number,y:number):P3=>[a[0]+t[0]*u+n[0]*f,y,a[1]+t[1]*u+n[1]*f]
 let last:{u:number,f:number,g:number}|undefined
 for(let i=1;i<cuts.length;i++){
  const u0=cuts[i-1],w=max(.02,cuts[i]-u0),d=low?0:deep*(.45+.85*r())
  for(let k=last?1:0;k<=steps;k++){
   const s=k/steps,now={u:u0+w*s,f:d*(.5-.5*cos(2*PI*s)),g:d*PI*sin(2*PI*s)/w}
   if(last){
    const N=(q:{g:number},k:number):P3=>{const g=q.g*k,l=hypot(1,g);return [(n[0]-t[0]*g)/l,0,(n[1]-t[1]*g)/l]},A=last,B=now,top=.45
    const a0=p(A.u,A.f,y0),b0=p(B.u,B.f,y0),b1=p(B.u,B.f*top,y1),a1=p(A.u,A.f*top,y1),na=N(A,1),nb=N(B,1),ma=N(A,top),mb=N(B,top),back=(q:P3):P3=>[-q[0],0,-q[2]],lay:P3=[0,1,0]
    // Seen from behind, and from the side the folds stand out to.
    b.tri(m,b0,a0,a1,lay,back(nb),back(na),back(ma));b.tri(m,b0,a1,b1,lay,back(nb),back(ma),back(mb))
    b.tri(m,a0,b0,b1,lay,na,nb,mb);b.tri(m,a0,b1,a1,lay,na,mb,ma)
   }
   last=now
  }
 }
}
const abs1=(x:number)=>Math.abs(x)%9973

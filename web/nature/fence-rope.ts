// Rope as it comes from the walk: three strands, wound round a trunk and its post, tied off in front with two ends left.
import {type C,type P} from '../wild-houses'
import {H,form,solidOf} from './crafted'
import type {Bench} from './fence-bench'
const {sin,cos,PI,hypot}=Math
const hemp:C=[.36,.27,.145]
// `at` is the way it takes, `long` how long that is, `R` how thick it is.
export function cord(b:Bench,at:(v:number)=>P,long:number,R:number,nu:number,nv:number,c:C=hemp){
 const {k}=b,from=k.p.length/3
 form(k,nu,nv,(u,v)=>{
  const p=at(v),a=at(Math.max(0,v-.004)),e=at(Math.min(1,v+.004)),d=[e[0]-a[0],e[1]-a[1],e[2]-a[2]],s=hypot(...d)||1,t=d.map(q=>q/s),o=Math.abs(t[0])>.8?[0,1,0]:[1,0,0],x=[t[1]*o[2]-t[2]*o[1],t[2]*o[0]-t[0]*o[2],t[0]*o[1]-t[1]*o[0]],l=hypot(...x)||1,X=x.map(q=>q/l),Y=[t[1]*X[2]-t[2]*X[1],t[2]*X[0]-t[0]*X[2],t[0]*X[1]-t[1]*X[0]],A=-2*PI*u
  return [p[0]+R*(X[0]*cos(A)+Y[0]*sin(A)),p[1]+R*(X[1]*cos(A)+Y[1]*sin(A)),p[2]+R*(X[2]*cos(A)+Y[2]*sin(A))]
 },H.rope,c)
 const s=solidOf(k);for(let i=from;i<k.p.length/3;i++){s[i*3]=k.m[i*3]/3;s[i*3+1]=k.m[i*3+1]/3*long;s[i*3+2]=.52/R}
}
// Round a trunk that lies along x with its middle at y and z.
export function lashed(b:Bench,x:number,y:number,z:number,trunk:number,turns:number){
 const {r}=b,R=.0125,o=trunk+R*.55,lean=.5+r(),wild=r()*9,all=2*PI*turns
 cord(b,v=>{const a=v*all+.7;return [x+R*2.15*(v*turns)+.007*sin(a*.5+wild),y+o*cos(a),z+o*sin(a)]},all*o,R,6,turns*18)
 // The hitch, and what is left over.
 const X=x+R*turns*1.1,K=(a:number):P=>[X,y+(o+R)*cos(a),z+(o+R)*sin(a)],q=1.9,[,ky,kz]=K(q)
 cord(b,v=>{const a=v*2*PI;return [X+.031*cos(a)*(1+.25*sin(a)),ky+.017*sin(a)+.004*cos(3*a),kz+.010+.007*sin(2*a+1)]},.19,R*.95,6,12)
 for(const s of [-1,1]){const l=.11+.09*r();cord(b,v=>[X+s*(.022+.030*v*lean)+.010*sin(v*4+wild),ky-l*v*v-.012*v,kz+.012+.016*sin(v*PI)-.012*v],l,R*(s>0?.95:.9),6,6)}
}

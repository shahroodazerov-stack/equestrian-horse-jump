// A stretch tent over a stand, as it is hired by the day on the Riviera: one white cloth pulled up on a row of leaning
// masts in front and a lower row behind. Between two masts its edge hangs back and down in a deep curve with a dark
// hem, and from below one sees the sun on the other side of the cloth.
import type {P3} from '../body'
import {Face,membrane} from '../joinery'
import {lot} from '../lived'
import type {Work} from '../parts'
import {paint} from '../surfaces'

const {sin,PI,min,floor}=Math
export type Sails={u0:number,u1:number,n:number,
 // Where the tips of both rows of masts stand, out from the face and up, and where the front masts have their foot.
 front:readonly [o:number,h:number],back:readonly [o:number,h:number],foot:number,v?:number,
 // How far the edge hangs down and back between two masts.
 dip?:number,bite?:number,cloth?:number,inner?:number,hem?:number,mast?:number,seed:number}
export function sails(k:Work,f:Face,p:Sails){
 const {b,low}=k,{u0,u1,n,front:[of,hf],back:[ob,hb],foot,v=0,dip=1.35,bite=1.15,seed}=p,W=u1-u0,A=paint('canvas',p.cloth??0xf3f3ef),B=paint('canvas',p.inner??0xe3e4e2),N=paint('canvas',p.hem??0x1b2745),M=paint('steel',p.mast??0x23262b),R=paint('fibre',0xdcdcd6)
 const r=(i:number,j:number)=>lot([seed,i,j]),up=(i:number)=>hf+.35*(r(i,1)-.5),out=(i:number)=>of+.25*(r(i,2)-.5),low_=(i:number)=>hb+.25*(r(i,3)-.5)
 const P=(e:number)=>(x:number,t:number):P3=>{
  const s=x*n,i=min(n-1,floor(s)),q=s-i,w=sin(PI*q)**.86,mix=(a:number,c:number)=>a+(c-a)*(q*q*(3-2*q)*.5+q*.5),g=1-.12*r(i,5)
  const h0=mix(up(i),up(i+1))-dip*g*w,o0=mix(out(i),out(i+1))-bite*g*w,h1=mix(low_(i),low_(i+1))-.45*w,o1=ob+.45*w
  // From the front to the back it sags like any cloth, and most between the masts.
  const a=1-t,h=h0*a+h1*t-(.42+.30*w)*sin(PI*t)+.5*(1-w)*sin(PI*min(1,t*1.6))*a,o=o0*a+o1*t
  return f.at(u0+W*x,h-e,o)}
 const nu=n*(low?4:10),nv=low?3:8,shade=b.hue
 membrane(b,A,(x,t)=>P(0)(x,t),nu,nv);membrane(b,B,(x,t)=>P(.035)(1-x,t),nu,nv);b.hue=shade
 // The hem, a hand wide, with its rope.
 const m=nu;for(let i=0;i<m;i++){const a=P(-.01)(i/m,0),c=P(-.01)((i+1)/m,0),d=P(.13)(i/m,.012),e=P(.13)((i+1)/m,.012);b.leaf(N,d,e,c,a,f.way(0,1));{const g=P(.05)(i/m,0),h=P(.05)((i+1)/m,0),v_=P(.05)(i/m,.042),w=P(.05)((i+1)/m,.042);b.leaf(N,g,h,w,v_,f.way(0,-1))}if(!low&&i%2===0)b.pipe(R,[a,P(-.01)(min(1,(i+2)/m),0)],.016,3)}
 for(let i=0;i<=n;i++){const u=u0+W*i/n,tip=f.at(u,up(i)+.55,out(i)+.22),top=f.at(u,up(i),out(i)),l=.45*(r(i,7)-.5)
  b.pipe(M,[f.at(u+l*.4,v,foot),tip],.055,low?5:8,.04,true);b.pipe(R,[f.at(u,up(i)+.42,out(i)+.17),top],.012,3)
  // Two guys in front of each mast, and the low masts behind with theirs.
  if(!low)for(const e of [-1,1])b.pipe(R,[tip,f.at(u+e*(.55+.3*r(i,8)),v,foot+1.0)],.011,3)
  const q=f.at(u,low_(i)+.1,ob);b.pipe(M,[f.at(u,0,ob-.35),q],.05,low?4:7);if(!low)b.pipe(R,[q,f.at(u+.4*(r(i,9)-.5),0,ob-2.1)],.011,3)}
}

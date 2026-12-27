// What the isles of isles-f share: lanterns that light what hangs near them, rugs with a
// pattern, a man in a long robe, ropes under load, sand that the wind has pushed against a foot.
import {gilt,lamp,M,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {loft} from './gate-things'
import type {G} from './planters'
import {aged,blend,clip,noise,rough,step,strap} from './isles-a-kit'
const {PI,sin,cos,min,max,abs,round,hypot,floor,sqrt}=Math
export type Spark=readonly [x:number,y:number,z:number,power:number]
export const brass=M('brass',0xb98540,{rough:.34,metal:.9,wear:.5}),old=M('brass',0x7d5a30,{rough:.5,metal:.8,wear:.9})
// Light of a flame on what stands round it: a colour that grows towards the lamp.
export const lit=(at:readonly Spark[],tone:(p:P3,n:P3)=>P3=()=>[1,1,1])=>(p:P3,n:P3):P3=>{
 const t=tone(p,n);let s=0;for(const [x,y,z,w] of at){const a=x-p[0],b=y-p[1],c=z-p[2],d=hypot(a,b,c)||1;s+=w*max(0,.22+.78*(a*n[0]+b*n[1]+c*n[2])/d)/(1+2.2*d*d)}
 s=3.6*s/(1+.55*s);return [t[0]*(1+1.25*s),t[1]*(1+.72*s),t[2]*(1+.26*s)]
}
// The whole piece turned on its spot after it is drawn, so that `aged` still sees it straight.
export const swung=({k,l}:G,a:number,fn:()=>void)=>{
 const i0=k.pos.length,j0=l.pos.length;fn();const c=cos(a),s=sin(a);for(const [f,n] of [[k.pos,i0],[k.nor,i0],[l.pos,j0],[l.nor,j0]] as const)for(let i=n;i<f.length;i+=3){const x=f[i],z=f[i+2];f[i]=x*c+z*s;f[i+2]=-x*s+z*c}
}
// Eight panes under a small dome, on a ring. `on` is how bright the flame is, 0 when it has gone out.
export const lantern=(k:Craft,x:number,y:number,z:number,s:number,on=1,m:Mat=brass)=>k.in(x,y,z,()=>{
 const n=k.low?6:8,g=on>0?lamp(on>.6?0xffb45a:0xff9a40,.9+2.1*on,{wear:0}):M('glaze',0x3c3a30,{rough:.2});k.turn(g,[[.092,-.40],[.112,-.27],[.092,-.13]],0,0,0,{n})
 k.turn(m,[[0,-.47],[.05,-.46],[.115,-.42],[.115,-.395],[.09,-.39]],0,0,0,{n});k.turn(m,[[.09,-.135],[.13,-.13],[.12,-.105],[.095,-.07],[.045,-.035],[.03,-.02],[.036,-.01],[0,.0]],0,0,0,{n});if(k.low)return
 for(let i=0;i<n;i++){const a=2*PI*i/n;strap(k,m,[[.10*cos(a),-.40,.10*sin(a)],[.119*cos(a),-.27,.119*sin(a)],[.10*cos(a),-.13,.10*sin(a)]],.0065,4)}k.turn(m,[[.118,-.278],[.122,-.27],[.118,-.262]],0,0,0,{n:16})
 for(let i=0;i<6;i++){const a=2*PI*i/6,b=a+PI/3;k.rod(m,[.022*cos(a),.022+.022*sin(a),0],[.022*cos(b),.022+.022*sin(b),0],.005,.005,4)}k.turn(m,[[0,-.53],[.014,-.50],[.008,-.47]],0,0,0,{n:7})
},{s,ry:x*3+z})
// A rope between two points that hangs by its own weight, and where it is at t.
export const sag=(a:P3,b:P3,drop:number)=>(t:number):P3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*drop*t*(1-t),a[2]+(b[2]-a[2])*t]
export const rope=(k:Craft,m:Mat,f:(t:number)=>P3,r:number,n=16)=>{if(k.low)n=max(3,round(n*.4));strap(k,m,Array.from({length:n+1},(_,i)=>f(i/n)),r*(k.low?1.4:1),k.low?3:5)}
// A woven rug over any surface: ground, two borders, a row of lozenges, fringe at both ends. `at` runs along it in u.
export const rug=(k:Craft,at:(u:number,v:number)=>P3,L:number,W:number,c:readonly [number,number,number,number],o:{n?:number,rows?:number}={})=>{
 const n=o.n??18,cl=(q:number)=>M('canvas',q,{rough:1,wear:.35}),lift=(e:number)=>(u:number,v:number):P3=>{const d=.01,p=at(u,v),a=at(min(1,u+d),v),b=at(max(0,u-d),v),x=at(u,min(1,v+d)),y=at(u,max(0,v-d)),q=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],w=[x[0]-y[0],x[1]-y[1],x[2]-y[2]],N=[q[1]*w[2]-q[2]*w[1],q[2]*w[0]-q[0]*w[2],q[0]*w[1]-q[1]*w[0]],l=hypot(...N)||1;return [p[0]+N[0]/l*e,p[1]+N[1]/l*e,p[2]+N[2]/l*e]}
 const piece=(m:Mat,u0:number,u1:number,v0:number,v1:number,e:number,nu:number,nv=1)=>{const f=lift(e);k.skin(m,max(1,round(nu)),nv,(u,v)=>f(u0+(u1-u0)*u,v0+(v1-v0)*v),{t:.001,back:false,scale:[L*(u1-u0),W*(v1-v0)]})}
 k.skin(cl(c[0]),n,k.low?1:4,at,{t:.012,scale:[L,W]});if(k.low){piece(cl(c[1]),.12,.88,.25,.75,.010,n*.6);return}
 for(const [a,b,q] of [[.05,.10,1],[.12,.145,2],[.17,.185,3]] as const)for(const s of [0,1]){piece(cl(c[q]),.02,.98,s?1-b:a,s?1-a:b,.008,n);piece(cl(c[q]),s?1-b*W/L*1.3:a*W/L*1.3,s?1-a*W/L*1.3:b*W/L*1.3,a,1-a,.009,1,4)}
 const rows=o.rows??round(L/W*2.2),f=lift(.0095);for(let i=0;i<rows;i++)for(const [r,q,e] of [[.27,1,0],[.19,3,.002],[.10,2,.004]] as const){const cu=.14+.72*(i+.5)/rows,ru=r*.72/rows/.30*.5*(W<L?1:1),g=lift(.0095+e);k.skin(cl(c[q]),2,2,(u,v)=>{const a=2*u-1,b=2*v-1;return g(cu+(a+b)/2*ru*1.6,.5+(a-b)/2*r*1.1)},{t:.001,back:false,scale:[.3,.3]})}void f
 for(const s of [0,1])for(let i=0,m=round(W/.05);i<m;i++){const v=(i+.5)/m,a=at(s,v),b=at(s?1-.02:.02,v),l=hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])||1,h=.055*(.7+.6*noise(i*3,s,L));k.rod(cl(0xcdbf9f),a,[a[0]+(a[0]-b[0])/l*h,a[1]+(a[1]-b[1])/l*h-.01,a[2]+(a[2]-b[2])/l*h],.007,.005,3)}
}
// Cushion: a box that somebody has leaned on.
export const cushion=(k:Craft,x:number,y:number,z:number,w:number,h:number,d:number,c:number,o:{rx?:number,ry?:number,rz?:number}={})=>k.in(x,y,z,()=>k.skin(M('canvas',c,{rough:.95,wear:.25}),k.low?6:14,k.low?4:8,(u,v)=>{const a=2*PI*u,b=PI*(v-.5),p=(q:number)=>Math.sign(q)*abs(q)**.42;return [-w/2*p(cos(a))*abs(cos(b))**.42,h/2*Math.sign(sin(b))*abs(sin(b))**.7*(1-.18*(1-abs(cos(a)))),d/2*p(sin(a))*abs(cos(b))**.42]},{t:.001,back:false}),o)
// A man in a long robe. Sitting he has one knee up; standing he folds his arms in his sleeves. +z is where he looks.
export const robed=(k:Craft,x:number,y:number,z:number,ry:number,o:{robe:number,head:number,sit?:boolean,skin?:number,band?:number,beard?:number,turn?:number,s?:number,cloak?:number})=>k.in(x,y,z,()=>{
 const R=M('canvas',o.robe,{rough:.95,wear:.12}),H=M('canvas',o.head,{rough:.95,wear:.08}),S=M('plaster',o.skin??0x9c6a48,{rough:.7,wear:0}),B=M('canvas',o.band??0x15120f,{rough:.9,wear:0}),n=k.low?6:14,sit=!!o.sit,h=sit?-.60:0,folds=(a:number,v:number)=>k.low?0:.018*sin(a*7+v*2)*(1-v)+.010*sin(a*13+1)
 // The robe: a cone with folds, wider at the hem, the chest over it.
 if(sit){k.skin(R,k.low?8:26,k.low?3:9,(u,v)=>{const a=-2*PI*u,r=(.44-.24*v**.8)*(1+.22*max(0,sin(a+.3))*(1-v))+folds(a,v)*1.6;return [r*cos(a)*1.12,.02+.42*v**1.25,r*sin(a)+.10*(1-v)]},{t:.001,back:false});loft(k,R,[[.10,.10,.20,.09,.09],[.17,.33,.33,.085,.085],[.19,.47,.36,.075,.075],[.19,.30,.42,.075,.08],[.18,.06,.46,.085,.06]],n,3)}
 else k.skin(R,k.low?8:26,k.low?4:12,(u,v)=>{const a=-2*PI*u,r=(.275-.13*v**.7+.03*sin(PI*v))+folds(a,v);return [r*cos(a)*1.10,.03+1.02*v,r*sin(a)*.86]},{t:.001,back:false})
 loft(k,R,[[0,.92+h,0,.165,.13],[0,1.10+h,-.01,.185,.135],[0,1.30+h,-.015,.215,.130],[0,1.41+h,-.01,.205,.10],[0,1.49+h,.0,.075,.065],[0,1.53+h,.0,.055,.055]],n,3)
 for(const s of [-1,1]){const e:P3=sit?(s>0?[.24,.62,.24]:[-.30,.55,.12]):[s*.285,1.10,.06],w:P3=sit?(s>0?[.18,.55,.36]:[-.16,.42,.32]):[s*-.06,1.06+.05*s,.24];loft(k,R,[[s*.19,1.41+h,-.01,.062,.066],[s*.245,1.31+h,0,.072,.078],[...e,.066,.070],[(e[0]+w[0])/2,(e[1]+w[1])/2-.02,(e[2]+w[2])/2,.074,.076],[...w,.070,.074]],k.low?5:10,3);k.ball(S,w[0]*.92,w[1]-.005,w[2]+.055,[.036,.028,.055],k.low?5:9)}
 k.in(0,1.60+h,.015,()=>{k.ball(S,0,.02,.012,[.078,.112,.094],k.low?6:14);if(!k.low){k.ball(S,0,.005,.105,[.014,.026,.018],7);for(const s of [-1,1]){k.ball(M('glaze',0x120d0a,{rough:.2,wear:0}),s*.030,.034,.094,[.011,.006,.007],6);k.box(M('canvas',0x1d1512,{wear:0}),s*.031,.054,.094,.032,.007,.012,{rz:-s*.12})}if(o.beard!==undefined){k.ball(M('canvas',o.beard,{rough:1,wear:0}),0,-.062,.050,[.060,.052,.052],10);k.box(M('canvas',o.beard,{rough:1,wear:0}),0,-.022,.104,.052,.011,.014)}}
  // The cloth lies over the crown, frames the face and falls on the shoulders.
  k.skin(H,k.low?8:24,k.low?4:10,(u,v)=>{const a=-PI/2+(2*u-1)*(PI-.82),open=1-v,q=v<.45?sin(PI/2*(v/.45)):1,down=max(0,v-.45)/.55,r=.096*q+down*(.055+.07*abs(cos(a)))+.008*sin(a*9)*down;return [r*cos(a)*(1+.10*down),.142-.115*(v<.45?1-cos(PI/2*v/.45):1)-.235*down-.0*open,r*sin(a)*1.02-.006]},{t:.006});k.turn(B,[[.106,-.010],[.112,0],[.106,.010]],0,.066,-.004,{n:k.low?7:16,rx:-.10,s:[1,1,1.05]});if(!k.low)k.turn(B,[[.104,-.010],[.110,0],[.104,.010]],0,.086,-.006,{n:16,rx:-.13,s:[1,1,1.05]})
 },{ry:o.turn??0,rx:.06})
 if(o.cloak!==undefined)k.skin(M('canvas',o.cloak,{rough:.95,wear:.1}),k.low?7:20,k.low?3:9,(u,v)=>{const a=PI+PI*u*1.0-.0,q=.225+.085*v+(k.low?0:.014*sin(a*8)*v),y=1.46-(sit?1.0:1.34)*v;return [-q*cos(a)*1.10,y+h*(sit?1:1)+(sit?.0:0),q*sin(a)*(.80+.25*v)-.02]},{t:.008})
},{ry,s:o.s??1})
// Somebody at work or at rest, in cloth of the country. Hands and feet go where they are told; +z is where he looks.
export type Pose={coat:number,trousers:number,boots:number,skin?:number,hat?:'straw'|'felt'|'cap'|'none',hatc?:number,hands:readonly [P3,P3],feet?:readonly [P3,P3],lean?:number,hip?:number,turn?:number,nod?:number,hair?:number,skirt?:number,belt?:number,scarf?:number,s?:number}
export const figure=(k:Craft,x:number,y:number,z:number,ry:number,o:Pose)=>k.in(x,y,z,()=>{
 const cl=(c:number)=>M('canvas',c,{rough:.95,wear:.2}),J=cl(o.coat),L=cl(o.trousers),B=M('glaze',o.boots,{rough:.5,wear:.5}),S=M('plaster',o.skin??0xb98866,{rough:.7,wear:0}),n=k.low?5:11,hip=o.hip??.90,le=o.lean??0,top=(h:number):P3=>[0,hip+h*cos(le),h*sin(le)]
 for(const [i,s] of [1,-1].entries()){const f=o.feet?.[i]??[s*.12,0,s*.05] as P3,H:P3=[s*.09,hip,0],d=hypot(f[0]-H[0],f[1]+.08-H[1],f[2]-H[2]),b=sqrt(max(0,.215-(d*d)/4)),K:P3=[(H[0]+f[0])/2+s*.03*b,(H[1]+f[1]+.08)/2+(d<.6?b*.6:0),(H[2]+f[2])/2+b*(d<.6?.8:1)]
  loft(k,L,[[H[0],H[1]+.03,H[2],.090,.10],[(H[0]*2+K[0])/3,(H[1]*2+K[1])/3,(H[2]*2+K[2])/3,.088,.098],[...K,.062,.068],[(f[0]*2+K[0])/3,((f[1]+.08)*2+K[1])/3,(f[2]*2+K[2])/3,.058,.062],[f[0],f[1]+.10,f[2],.050,.054]],n,3)
  k.in(f[0],f[1],f[2],()=>{k.ball(B,0,.045,.055,[.046,.045,.125],n);k.ball(B,0,.10,-.02,[.054,.075,.060],n)},{ry:s*.18})}
 const c0=top(-.04),c1=top(.14),c2=top(.34),c3=top(.50),c4=top(.58);loft(k,J,[[...c0,.150,.115],[...c1,.142,.108],[...c2,.182,.122],[...c3,.165,.095],[...c4,.055,.055]],n+2,3)
 if(o.skirt)k.skin(J,k.low?7:18,2,(u,v)=>{const a=-2*PI*u,q=1+.28*v;return [.150*q*cos(a),hip-.02-o.skirt!*v,.118*q*sin(a)]},{t:.008});if(o.belt!==undefined)k.turn(M('glaze',o.belt,{rough:.5,wear:.4}),[[.150,-.022],[.156,0],[.150,.022]],...top(.05),{n:k.low?7:16,s:[1,1,.78]});if(o.scarf!==undefined)k.turn(cl(o.scarf),[[.075,-.03],[.092,0],[.070,.035]],...top(.57),{n:k.low?6:12})
 for(const [i,s] of [1,-1].entries()){const h=o.hands[i],A:P3=[s*.205,c3[1]-.02,c3[2]],d=hypot(h[0]-A[0],h[1]-A[1],h[2]-A[2]),b=sqrt(max(0,.082-(d*d)/4)),E:P3=[(A[0]+h[0])/2+s*b*.75,(A[1]+h[1])/2-b*.8,(A[2]+h[2])/2-b*.25],w=(t:number):P3=>[E[0]+(h[0]-E[0])*t,E[1]+(h[1]-E[1])*t,E[2]+(h[2]-E[2])*t]
  loft(k,J,[[s*.15,c3[1],c3[2],.055,.058],[...A,.060,.062],[(A[0]+E[0])/2,(A[1]+E[1])/2,(A[2]+E[2])/2,.054,.056],[...E,.048,.050],[...w(.82),.038,.040]],n,3);k.ball(S,...w(.98),[.036,.036,.040],k.low?5:8)}
 k.in(...top(.70),()=>{loft(k,S,[[0,-.14,0,.050,.052],[0,-.06,.0,.050,.054]],k.low?5:9,1);k.ball(S,0,.04,.010,[.076,.108,.092],k.low?6:14);k.ball(cl(o.hair??0x2a1f18),0,.066,-.018,[.081,.098,.090],k.low?6:12);if(!k.low){k.ball(S,0,.022,.102,[.013,.024,.018],7);for(const s of [-1,1]){k.ball(M('glaze',0x120d0a,{rough:.2,wear:0}),s*.029,.050,.091,[.010,.006,.007],6);k.ball(S,s*.077,.030,-.004,[.012,.026,.017],6)}}
  const hc=cl(o.hatc??0xc9b27a),N=k.low?8:24;if(o.hat==='straw')k.turn(M('wicker',o.hatc??0xd0b878,{wear:.3}),[[.30,.060],[.305,.068],[.12,.155],[.03,.205],[0,.21]],0,0,0,{n:N,rx:-.08});if(o.hat==='felt'){k.skin(hc,N,k.low?2:5,(u,v)=>{const a=-2*PI*u,q=.085+.125*v;return [q*cos(a),.108+.040*v**2*cos(a)**2-.018*v*sin(a)**2,q*1.12*sin(a)+.004]},{t:.008});k.turn(hc,[[.092,.10],[.086,.17],[.070,.205],[.030,.196],[0,.19]],0,0,.004,{n:N,s:[1,1,1.12]});k.turn(cl(0x2a211b),[[.094,.106],[.091,.128]],0,0,.004,{n:N,s:[1,1,1.12]})}if(o.hat==='cap'){k.ball(hc,0,.095,-.004,[.093,.062,.105],N/2);k.ball(hc,0,.086,.095,[.060,.010,.055],8)}
 },{ry:o.turn??0,rx:(o.nod??0)+le*.6})
},{ry,s:o.s??1})
// Sand that has come over a floor and stopped: a skirt round a foot, higher in the lee.
export const drifted=(k:Craft,m:Mat,at:(a:number)=>{r0:number,r1:number,h:number},x=0,z=0,rz=1,n=44,tone?:(p:P3,n:P3)=>P3)=>aged(k,()=>k.skin(m,k.low?16:n,k.low?2:6,(u,v)=>{const a=2*PI*u,o=at(a),q=o.r0+(o.r1-o.r0)*v,y=o.h*(1-v)**1.7*(1+.18*sin(a*23+v*9)*(1-v)*v*3);return [x+q*cos(a),-.012+y+.014*(1-v),z+q*sin(a)*rz]},{t:.001,back:false,scale:[2*PI*3,1.6]}),tone??(([a,b,c])=>{const s=.86+.30*rough(a*1.2,b,c*1.2);return [s,s*.99,s*.96]}))
export {aged,blend,clip,noise,rough,step,strap,gilt,floor,sqrt}
export type {P2,P3,G}

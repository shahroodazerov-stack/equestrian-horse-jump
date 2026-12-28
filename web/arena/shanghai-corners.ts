// The four corners of the ring in Shanghai: the wall with the big screen over the place of the prize-giving, a small screen
// opposite, two round towers of glass, and the way in for the horses under the seats of the gate end.
import {group} from '../mesh'
import {along,Body,type P3} from './body'
import {clear} from './parts'
import type {Stage,Wall} from './real/stage'
import {black} from './real/tiers'
import {middle,cheek,clay,dark,deck,dim,pale,rail,wall} from './shanghai-bowl'
import {podium,strip,type Boards} from './shanghai-boards'
import {paint,settle} from './surfaces'

const {PI,sin,cos,max,round,hypot}=Math
type Glass=ReturnType<typeof group>
// A wall that faces into the ring from a corner: x runs along it, z towards the sand.
const corner=(x:number,z:number,yaw:number)=>{const c=cos(yaw),s=sin(yaw);return (u:number,v:number,d=0):P3=>[x+u*c+d*s,v,z-u*s+d*c]}
const world=(p:P3):P3=>[p[0],p[1],p[2]+middle]
export function corners(s:Stage,q:Boards,panes:Glass,rooms:Glass):Wall[]{
 const {low}=s,b=new Body(),root=group(s.root,0,0,middle);root.name='Corners';const paper=(at:ReturnType<typeof corner>,x0:number,x1:number,y0:number,y1:number,d:number,f:number[])=>q.print.quad(...([at(x0,y0,d),at(x1,y0,d),at(x1,y1,d),at(x0,y1,d)].map(world) as [P3,P3,P3,P3]),f)
 const plane=(m:Parameters<Body['quad']>[0],at:ReturnType<typeof corner>,x0:number,x1:number,y0:number,y1:number,d=0)=>b.quad(m,at(x0,y0,d),at(x1,y0,d),at(x1,y1,d),at(x0,y1,d))
 const ledge=(at:ReturnType<typeof corner>,x0:number,x1:number,y:number,out:number)=>{b.quad(deck(),at(x0,y,out),at(x1,y,out),at(x1,y,0),at(x0,y,0));plane(wall(),at,x0,x1,y-.5,y,out);b.quad(dim(),at(x1,y-.5,out),at(x0,y-.5,out),at(x0,y-.5,0),at(x1,y-.5,0));for(const h of [.55,1.05])b.pipe(rail(),[at(x0,y+h,out-.08),at(x1,y+h,out-.08)],.02,low?3:5);const n=max(1,round((x1-x0)/1.5));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;b.pipe(rail(),[at(x,y,out-.08),at(x,y+1.05,out-.08)],.017,low?3:4)}}
 // ---- the big screen. The wall under it stands open to the yard behind; there the winners get their rugs.
 const yaw=.55,A=corner(-29.2,-46.3,yaw)
 plane(wall(),A,-8.4,8.2,5.6,14.3);plane(clay(),A,-8.4,8.2,3.3,3.75,.02);plane(wall(),A,-8.4,8.2,3.75,5.6);plane(dark(),A,-8.4,8.2,0,3.3,-4.5);b.quad(dim(),A(8.2,3.3,0),A(-8.4,3.3,0),A(-8.4,3.3,-4.5),A(8.2,3.3,-4.5));b.quad(deck(),A(-8.4,.03,.6),A(8.2,.03,.6),A(8.2,.03,-4.5),A(-8.4,.03,-4.5))
 for(const [x,k] of [[-8.4,-1],[8.2,1]] as const){const Q=[A(x,0,0),A(x,0,-12),A(x,14.3,-12),A(x,14.3,0)];k>0?b.quad(cheek(),Q[0],Q[1],Q[2],Q[3]):b.quad(cheek(),Q[1],Q[0],Q[3],Q[2]);b.quad(cheek(),...(k>0?[Q[1],Q[0],Q[3],Q[2]]:[Q[0],Q[1],Q[2],Q[3]]) as [P3,P3,P3,P3])}
 for(const [x0,x1,y0,y1] of [[-6.75,6.75,12.62,12.85],[-6.75,6.75,7.2,7.42],[-6.75,-6.5,7.4,12.65],[6.5,6.75,7.4,12.65]])plane(paint('steel',0x1c1e22),A,x0,x1,y0,y1,.42)
 for(const k of [-1,1]){const x=k*6.75,Q=[A(x,7.2,.42),A(x,7.2,0),A(x,12.85,0),A(x,12.85,.42)];k>0?b.quad(paint('steel',0x1c1e22),Q[0],Q[1],Q[2],Q[3]):b.quad(paint('steel',0x1c1e22),Q[1],Q[0],Q[3],Q[2])}
 ledge(A,-7.4,6.6,5.75,1.5);paper(A,-4.9,5.1,3.9,5.3,1.54,q.one('strip0',700,98,strip(0)))
 {const P=corner(-27.2,-43,yaw);b.quad(paint('fibre',0x1f315f),P(-5.4,.5,1.7),P(5.4,.5,1.7),P(5.4,.5,-.2),P(-5.4,.5,-.2));plane(paint('fibre',0x1b2a55),P,-5.4,5.4,0,.5,1.7);paper(P,-4.7,4.7,.5,3.75,0,q.one('podium',560,194,podium));plane(dim(),P,-4.7,4.7,.5,3.75,-.12);b.quad(dim(),P(4.7,.5,-.12),P(-4.7,.5,-.12),P(-4.7,3.75,-.12),P(4.7,3.75,-.12));for(const x of [-3.6,0,3.6])b.bar(black(),P(x,0,-1.7),P(x,3.4,-.14),.05,.05)
  // The steps for one, two and three, white, and flowers in tubs.
  for(const [x,h] of [[-1.5,.42],[0,.66],[1.5,.3]]){const c=P(x,.5+h/2,.75);b.bar(paint('fibre',0xe9ebee),P(x-.72,.5+h/2,.75),P(x+.72,.5+h/2,.75),.8,h);void c}}
 // Left and right of it the walk behind the seats goes on to the wall: a parapet with a rail, a line of clay red under it, a second
 // floor of clay below, a pier where walk and wall meet. Behind both one sees out to the park and to the street.
 for(const [u0,u1,k] of [[-15.6,-8.4,-1],[8.2,14.6,1]] as const){
  plane(wall(),A,u0,u1,6.9,8.55,-1.9);b.quad(pale(),A(u0,8.55,-1.9),A(u1,8.55,-1.9),A(u1,8.55,-2.2),A(u0,8.55,-2.2));plane(clay(),A,u0,u1,6.35,6.9,-1.86);b.quad(deck(),A(u0,7.4,-2.2),A(u1,7.4,-2.2),A(u1,7.4,-7.2),A(u0,7.4,-7.2));b.quad(dim(),A(u1,6.35,-1.9),A(u0,6.35,-1.9),A(u0,6.35,-7.2),A(u1,6.35,-7.2))
  plane(wall(),A,u0,u1,12.4,14.5,-2.1);b.quad(dim(),A(u1,12.4,-2.1),A(u0,12.4,-2.1),A(u0,12.4,-7.2),A(u1,12.4,-7.2));plane(clay(),A,u0,u1,3.3,4.1,-7);plane(dark(),A,u0,u1,4.1,6.35,-7.15);for(const h of [.42,.84])b.pipe(rail(),[A(u0,8.55+h,-2),A(u1,8.55+h,-2)],.02,low?3:5);for(let i=0;i<=5;i++){const u=u0+(u1-u0)*i/5;b.pipe(rail(),[A(u,8.5,-2),A(u,9.39,-2)],.017,low?3:4)}
  const e=k<0?u0:u1-1.5;plane(dark(),A,e,e+1.5,6.9,14.5,-1.2);b.bar(wall(),A(k<0?-9.1:8.9,3.3,-1.6),A(k<0?-9.1:8.9,14.4,-1.6),1.3,1.1)}
 // ---- the small screen over the corner by the guests
 const yawB=-2.85,B=corner(28.9,55,yawB)
 plane(wall(),B,-7,5.7,5.3,14.3);plane(clay(),B,-7,5.7,4.2,4.55,.02);plane(wall(),B,-7,5.7,4.55,5.3);plane(dark(),B,-7,5.7,0,4.2,-5);b.quad(dim(),B(5.7,4.2,0),B(-7,4.2,0),B(-7,4.2,-5),B(5.7,4.2,-5));b.quad(deck(),B(-7,.03,.6),B(5.7,.03,.6),B(5.7,.03,-5),B(-7,.03,-5))
 for(const [x,k] of [[-7,-1],[5.7,1]] as const){const Q=[B(x,0,0),B(x,0,-9),B(x,14.3,-9),B(x,14.3,0)];b.quad(cheek(),...(k>0?[Q[0],Q[1],Q[2],Q[3]]:[Q[1],Q[0],Q[3],Q[2]]) as [P3,P3,P3,P3]);b.quad(cheek(),...(k>0?[Q[1],Q[0],Q[3],Q[2]]:[Q[0],Q[1],Q[2],Q[3]]) as [P3,P3,P3,P3])}
 for(const [x0,x1,y0,y1] of [[-5.5,5.5,12.55,12.8],[-5.5,5.5,7.05,7.3],[-5.5,-5.25,7.3,12.55],[5.25,5.5,7.3,12.55]])plane(paint('steel',0x1c1e22),B,x0,x1,y0,y1,.2);ledge(B,-5.6,4.4,5.35,2.6)
 paper(B,-3.9,2.9,4.55,5.25,2.64,q.one('strip1',700,98,strip(1)))
 // ---- the two round towers: floors of glass between bands, each pane flat
 const tower=(x:number,z:number,r:number,y0:number,floors:readonly number[],from:number,to:number)=>{
  const n=max(6,round(r*(to-from)/(low?3:1.7))),p=(a:number,k=r):[number,number]=>[x+k*sin(a),z+k*cos(a)],chord=(t:number):[number,number]=>{const [fx,fz]=p(from),[gx,gz]=p(to);return [fx+(gx-fx)*t,fz+(gz-fz)*t]}
  for(let i=0;i<n;i++){const a=from+(to-from)*i/n,c=from+(to-from)*(i+1)/n,[ax,az]=p(a),[cx,cz]=p(c),m=(a+c)/2,w=hypot(cx-ax,cz-az)
   let y=y0;for(const h of floors){const [gx,gz]=p(m,r*cos((c-a)/2)-.09);clear(panes,gx,y+h/2+.18,gz+middle,w,h-.36,m);{const up=y>y0+.1,k=.93+.12*((i*7)%5)/5;b.hue=[k,k,k];b.quad(paint('sheet',up?0x7f8486:0x55595d),[ax,y-(up?.42:.18),az],[cx,y-(up?.42:.18),cz],[cx,y+(up?.72:.18),cz],[ax,y+(up?.72:.18),az]);b.hue=undefined}b.bar(rail(),[ax,y+.1,az],[ax,y+h,az],.07,.12,false);if(!low&&(i*5+round(y))%4)b.bar(rail(),[ax,y+h*.72,az],[cx,y+h*.72,cz],.05,.07,false);
    // Inside: a floor, a ceiling, a wall far back. Somebody stands at the glass.
    const [bx,bz]=chord((i)/n),[ex,ez]=chord((i+1)/n);b.quad(paint('timber',0x6a5b4c),[ax,y+.12,az],[cx,y+.12,cz],[ex,y+.12,ez],[bx,y+.12,bz]);b.quad(paint('render',0x6f6b66),[cx,y+h-.2,cz],[ax,y+h-.2,az],[bx,y+h-.2,bz],[ex,y+h-.2,ez]);b.quad(paint('render',i%4===1?0x303235:i%4===2?0x5d5a56:0x494b4e),[bx,y,bz],[ex,y,ez],[ex,y+h,ez],[bx,y+h,bz]);if(!low&&i%3===1){const [qx,qz]=p(m,r*.62);b.slab(paint('render',0x9a948a),qx,y+.55,qz,.7,.8,.7,'b');b.slab(paint('fibre',0x3a3f47),qx+.9,y+.6,qz+.2,.5,.95,.5,'b')}y+=h}
   b.quad(paint('render',0x55595d),[ax,y-.2,az],[cx,y-.2,cz],[cx,y+.7,cz],[ax,y+.7,az])}
 }
 tower(31.5,-54.5,7.6,5.35,[3.9,3.7],-1.75,.75);tower(-38.6,43.4,8.4,.35,[4.6,4.4,4.1],1.05,3.5);void rooms
 // Right of the far one a bare wall closes the ring as high as the walk over the tables. A door in it, two lamps, a hose reel.
 {const W=corner((36.7+44.6)/2,(-48.9-37.9)/2,Math.atan2(-48.9+37.9,-(36.7-44.6))-0),l=hypot(44.6-36.7,48.9-37.9)/2;plane(wall(),W,-l,l,0,13.6);for(let u=-l+1.7;u<l;u+=2.4)plane(dim(),W,u,u+.03,0,13.6,.012);plane(paint('render',0x44474a),W,-.6,.6,0,2.2,.03);for(const u of [-1.7,2.6])b.bar(paint('render',0xc9ccce),W(u,3.1,.08),W(u+.35,3.1,.08),.12,.16);plane(paint('render',0xa03128),W,1.4,2.05,.7,1.5,.05)}
 // The same between the tables and the small screen: a wall that turns the corner, and beside the screen a passage under it.
 {const turn=[[44.6,37.9],[36.9,48.6],[35.4,53.2]] as const;turn.slice(1).forEach(([x1,z1],i)=>{const [x0,z0]=turn[i],l=hypot(x1-x0,z1-z0)/2,W=corner((x0+x1)/2,(z0+z1)/2,Math.atan2(z0-z1,x1-x0)),y=i?3.75:0;plane(wall(),W,-l,l,y,10.5);for(let u=-l+1.7;u<l;u+=2.4)plane(dim(),W,u,u+.03,y,10.5,.012)
  plane(clay(),W,-l,l,3.75,4.1,.02);if(i){plane(dark(),W,-l,l,0,3.75,-6);b.quad(dim(),W(l,3.75,0),W(-l,3.75,0),W(-l,3.75,-6),W(l,3.75,-6));b.quad(deck(),W(-l,.03,.4),W(l,.03,.4),W(l,.03,-6),W(-l,.03,-6))}else{plane(paint('render',0x44474a),W,-1.9,-.8,0,2.2,.03);b.bar(paint('render',0xc9ccce),W(-1.6,3.1,.08),W(-1.25,3.1,.08),.12,.16)}})}
 // Under the far one a way out to the yard, with a blue strip over it.
 {const C=corner(28.6,-46.6,-.5);plane(wall(),C,-4.6,5.2,3.75,5.35);paper(C,-4.2,4.6,3.95,5.15,.04,q.one('strip1',700,98,strip(1)));b.quad(dim(),C(5.2,3.75,0),C(-4.6,3.75,0),C(-4.6,3.75,-9),C(5.2,3.75,-9));b.quad(deck(),C(-4.6,.03,.4),C(5.2,.03,.4),C(5.2,.03,-14),C(-4.6,.03,-14));for(const [x,k] of [[-4.6,1],[5.2,-1]] as const){const Q=[C(x,0,0),C(x,0,-9),C(x,5.3,-9),C(x,5.3,0)];b.quad(wall(),...(k<0?[Q[1],Q[0],Q[3],Q[2]]:[Q[0],Q[1],Q[2],Q[3]]) as [P3,P3,P3,P3])}plane(dark(),C,-4.6,-1.4,0,3.75,-6);plane(dark(),C,2.6,5.2,0,3.75,-6)}
 // ---- the way in: a low broad opening under the upper seats of the gate end, a beam over it with a line of clay under it
 {const G=corner(-20.2,45,PI);const x0=-8.2,x1=8.8,z0=-4.6
  b.slab(wall(),-20.5,4.55,45-z0+.35,17,1.15,.9,'');b.slab(clay(),-20.5,3.85,45-z0+.4,17,.2,.7,'');b.quad(dim(),G(x1,3.75,z0),G(x0,3.75,z0),G(x0,3.75,z0-11),G(x1,3.75,z0-11));b.quad(deck(),G(x0,.03,.3),G(x1,.03,.3),G(x1,.03,z0-14),G(x0,.03,z0-14));plane(dark(),G,x0,-2.9,0,3.75,z0-7);plane(dark(),G,2.7,x1,0,3.75,z0-7);plane(paint('render',0x2b2e31),G,-2.9,2.7,2.9,3.75,z0-7)
  for(const [x,k] of [[x0,1],[x1,-1]] as const){const Q=[G(x,0,.2),G(x,0,z0-11),G(x,4.4,z0-11),G(x,1.78,.2)];b.quad(wall(),...(k<0?[Q[1],Q[0],Q[3],Q[2]]:[Q[0],Q[1],Q[2],Q[3]]) as [P3,P3,P3,P3])}
  // The arch the riders come through: a bow of navy cloth over a frame, the name of the city on its face.
  const navy=paint('canvas',0x1a2a56),edge=paint('canvas',0x223a78),n=low?8:18,W=3.75,H=4.75,w=2.75,h=3.95,D=.75,o=(t:number,a:number,c:number)=>[-cos(t)*a,Math.pow(sin(t),.72)*c] as const
  const N=corner(-19.4,46.4,PI-.06)
  for(let i=0;i<n;i++){const t=PI*i/n,u=PI*(i+1)/n,[a,b0]=o(t,W,H),[c,d]=o(u,W,H),[e,f]=o(t,w,h),[g,k]=o(u,w,h);b.quad(navy,N(e,f,D),N(g,k,D),N(c,d,D),N(a,b0,D));b.quad(navy,N(g,k,-D),N(e,f,-D),N(a,b0,-D),N(c,d,-D));b.quad(edge,N(a,b0,D),N(c,d,D),N(c,d,-D),N(a,b0,-D));b.quad(navy,N(g,k,D),N(e,f,D),N(e,f,-D),N(g,k,-D))}
  for(const [d,flip] of [[D+.02,1],[-D-.02,-1]] as const){const f=q.one('arch',300,48,(c,w,h)=>{c.fillStyle='#1a2a56';c.fillRect(0,0,w,h);c.fillStyle='#e9edf4';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${h*.84}px "Barlow Condensed",sans-serif`;(c as unknown as {letterSpacing:string}).letterSpacing='6px';c.fillText('SHANGHAI',w/2,h*.55)});q.print.quad(...([N(-1.7*flip,4.05,d),N(1.7*flip,4.05,d),N(1.7*flip,4.55,d),N(-1.7*flip,4.55,d)].map(world) as [P3,P3,P3,P3]),f)}
 }
 b.into(root);settle(root,{cell:70});void along
 const face=(at:ReturnType<typeof corner>,y:number,d:number,yaw:number,w:number,h:number):Wall=>{const [x,,z]=at(0,y,d);return {x,y,z:z+middle,yaw,w,h}}
 return [face(A,10.02,.44,yaw,13,5.2),face(B,9.92,.22,yawB,10.5,5.2)]
}

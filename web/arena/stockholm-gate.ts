// The marathon gate, through which the runners of 1912 came in: an arch of dark brick, stairs that fall away on both sides of it, five
// round openings at the back, the gutter of the roof with its words, and over the roof a block with battlements, a wild vine and ten flags.
// Heights are counted in bricks and steps on photographs 0070, 0106, 0503 and 0869. Stockholm, arenas/real/stockholm/venue.md.
import * as T from 'three'
import type {P3} from './body'
import {Face} from './joinery'
import {lot} from './lived'
import {flying} from './real/bits'
import {Leaves} from './planters-leaves'
import type {Wall} from './real/stage'
import type {Works} from './real/works'
import {G,at,deep,gang,lower,middle,roof,start,under,upper} from './stockholm-plan'
import {brick,face,gate,inside,rail} from './stockholm-stands'
import {frame,week,welcome} from './stockholm-signs'
import {paint} from './surfaces'

const {PI,sin,cos,max,round,ceil,abs}=Math
const vineTint=new T.Color()
const Z=start-deep,arch={half:2.75,spring:2.0,crown:4.6},land=5.3,side=3.6
const dark=()=>paint('stone',0x7d7369),cap=()=>paint('precast',0xa3958a),flag=()=>paint('stone',0x9d958a)
// The line of the stairs over the front of the gate, from the middle outwards.
const line=[[0,land],[2.5,land],[4.7,side],[6.7,side],[11.4,0]] as const
const top=(u:number)=>{const a=abs(u);for(let i=0;i+1<line.length;i++){const [x0,y0]=line[i],[x1,y1]=line[i+1];if(a<=x1)return y0+(y1-y0)*(a-x0)/(x1-x0)}return 0}
export function marathon(k:Works){
 const {b,low}=k,f=new Face(b,0,G,Z,0),B=brick(),F=-2.2,n=low?10:20,round_=(i:number,r=0):readonly [number,number]=>{const a=PI*i/n;return [-(arch.half+r)*cos(a),arch.spring+(arch.crown-arch.spring+r)*sin(a)]},Q=(u0:number,v0:number,u1:number,v1:number,o:number,m=B)=>b.quad(m,f.at(u0,v0,o),f.at(u1,v0,o),f.at(u1,v1,o),f.at(u0,v1,o),f.way(1,0))
 // The front: left and right of the opening up to the stairs, then the pieces over the arch.
 for(const e of [-1,1]){const U=[arch.half,3.6,4.7,5.7,6.7,7.9,9.1,10.3,11.4];for(let i=0;i+1<U.length;i++){const a=e*U[i],c=e*U[i+1],[x0,x1]=e>0?[a,c]:[c,a],t=.92+.14*lot([i,e,3]);b.hue=[t,t*.98,t*.96];b.quad(B,f.at(x0,-.2,F),f.at(x1,-.2,F),f.at(x1,top(x1)+.02,F),f.at(x0,top(x0)+.02,F),f.way(1,0))}}
 b.hue=undefined
 for(let i=0;i<n;i++){const [x0,y0]=round_(i),[x1,y1]=round_(i+1);b.quad(B,f.at(x0,y0,F),f.at(x1,y1,F),f.at(x1,top(x1)+.02,F),f.at(x0,top(x0)+.02,F),f.way(1,0))
  // Three rings of brick on edge, and the vault behind them.
  for(const [r0,r1,o] of low?[[0,.72,.05]]:[[0,.24,.10],[.24,.48,.06],[.48,.72,.03]]){const p=round_(i,r0),q=round_(i+1,r0),s=round_(i+1,r1),t=round_(i,r1),h=.82+.36*lot([i,r0,7]);b.hue=[h,h*.96,h*.92];b.quad(B,f.at(...p,F+o),f.at(...q,F+o),f.at(...s,F+o),f.at(...t,F+o),f.way(0,1));b.hue=undefined;if(r0===0)b.quad(B,f.at(...q,F+o),f.at(...p,F+o),f.at(...p,F-.02),f.at(...q,F-.02),f.way(1,0))}
  b.quad(B,f.at(x1,y1,F),f.at(x0,y0,F),f.at(x0,y0,-19),f.at(x1,y1,-19),f.way(1,0))}
 for(const e of [-1,1]){const u=e*arch.half;e<0?b.quad(B,f.at(u,-.2,-19),f.at(u,-.2,F),f.at(u,arch.spring,F),f.at(u,arch.spring,-19)):b.quad(B,f.at(u,-.2,F),f.at(u,-.2,-19),f.at(u,arch.spring,-19),f.at(u,arch.spring,F))}
 b.quad(paint('concrete',0x8f8b84),f.at(-arch.half,.012,F),f.at(arch.half,.012,F),f.at(arch.half,.012,-34),f.at(-arch.half,.012,-34))
 // Stairs. The front ones lie behind a parapet of brick with a dark coping; one sees people on them down to the knee.
 const flight=(u0:number,v0:number,u1:number,v1:number,o0:number,o1:number)=>{const m=max(2,round(abs(v1-v0)/.18)),s=low?ceil(m/2):m;for(let i=0;i<s;i++){const a=u0+(u1-u0)*i/s,c=u0+(u1-u0)*(i+1)/s,y=v0+(v1-v0)*(i+(v1<v0?0:1))/s,h=abs(v1-v0)/s,[x0,x1]=a<c?[a,c]:[c,a],t=.86+.2*lot([i,u0,1]);b.hue=[t,t*.99,t*.97];f.box(flag(),x0,x1,y-h,y,o0,o1,'bk')}b.hue=undefined}
 for(const e of [-1,1]){flight(e*2.5,land,e*4.7,side,-4.6,F-.3);flight(e*6.7,side,e*11.4,0,-4.6,F-.3);f.box(flag(),e>0?4.7:-6.7,e>0?6.7:-4.7,side-.2,side,-6.6,F-.3,'b');flight(e*3.3,land,e*6.5,land+2.2,-8.2,-6.6)}
 f.box(flag(),-3.3,3.3,land-.2,land,-8.6,F-.3,'b');for(const e of [-1,1])f.box(flag(),e>0?2.95:-6.7,e>0?6.7:-2.95,side-.1,side,-8.4,-4.6,'b')
 // The parapet: a rail on posts that cross, over the brick. It follows the stairs.
 const D=dark(),run=(u0:number,v0:number,u1:number,v1:number,o:number)=>{const m=max(1,round(abs(u1-u0)/(low?1.1:.55))),P=(t:number,h:number)=>f.at(u0+(u1-u0)*t,v0+(v1-v0)*t+h,o);b.bar(D,P(0,.10),P(1,.10),.24,.16);b.bar(D,P(0,.98),P(1,.98),.30,.17);for(let i=0;i<=m;i++)b.bar(D,P(i/m,.12),P(i/m,.94),.13,.13,false);if(!low)for(let i=0;i<m;i++){b.bar(D,P(i/m,.18),P((i+1)/m,.90),.07,.07,false);b.bar(D,P((i+1)/m,.18),P(i/m,.90),.07,.07,false)}}
 run(-2.4,land,2.4,land,F);for(const e of [-1,1]){run(e*2.5,land,e*4.7,side,F);run(e*4.8,side,e*6.2,side,F);run(e*7.2,side-.38,e*11.3,.1,F);run(e*3.3,land,e*6.4,land+2.1,-6.6)}
 const pier=(u:number,h:number,o:number,w=.9)=>{f.box(B,u-w/2,u+w/2,-.2,h,o-w/2,o+w/2,'b');f.box(cap(),u-w/2-.09,u+w/2+.09,h,h+.17,o-w/2-.09,o+w/2+.09,'');f.box(cap(),u-w*.3,u+w*.3,h+.17,h+.30,o-w*.3,o+w*.3,'b')}
 for(const e of [-1,1]){pier(e*6.7,side+1.45,F);pier(e*11.6,1.35,F,.7);pier(e*2.5,land+1.18,F,.42)}
 // The wall at the back with its five openings, dark behind.
 const W=-8.6,v0=land,v1=under(8.6)-G+.25,c=[-3.6,-1.8,0,1.8,3.6],r=.62,spring=land+1.15,m=low?6:10;Q(-7.6,side-.2,-c[4]-r,v1,W);Q(c[4]+r,side-.2,7.6,v1,W);for(let i=0;i<4;i++)Q(c[i]+r,v0,c[i+1]-r,v1,W)
 for(const x of c){for(let i=0;i<m;i++){const a=PI*i/m,g=PI*(i+1)/m,p=[x-r*cos(a),spring+r*sin(a)] as const,q=[x-r*cos(g),spring+r*sin(g)] as const;b.quad(B,f.at(...p,W),f.at(...q,W),f.at(q[0],v1,W),f.at(p[0],v1,W),f.way(1,0));if(!low){const t=.80+.4*lot([i,x,5]);b.hue=[t,t*.95,t*.9];b.quad(B,f.at(...p,W+.05),f.at(...q,W+.05),f.at(x-(r+.24)*cos(g),spring+(r+.24)*sin(g),W+.05),f.at(x-(r+.24)*cos(a),spring+(r+.24)*sin(a),W+.05),f.way(0,1));b.hue=undefined}}
  Q(x-r,v0,x+r,spring+r,W-1.6,paint('render',0x1a1613));for(const e of [-1,1])b.leaf(B,f.at(x+e*r,v0,W-1.6),f.at(x+e*r,v0,W),f.at(x+e*r,spring,W),f.at(x+e*r,spring,W-1.6))}
 // On both sides the stands begin again: the end of the low bank in brick, and a terrace of brick under the way.
 for(const e of [-1,1]){const s=middle+e*gate,p=(d:number,y:number)=>at(s,d,y),L=lower,P:[number,number][]=[[0,G-.2],[L.d+L.rows*L.back,G-.2],[L.d+L.rows*L.back,gang+.02],[L.d+L.rows*L.back-.8,gang-.1],[L.d,L.y+.22],[0,L.y]];for(let i=1;i<5;i++)e>0?b.tri(B,p(...P[0]),p(...P[i+1]),p(...P[i]),[0,1,0]):b.tri(B,p(...P[0]),p(...P[i]),p(...P[i+1]),[0,1,0])
  for(let i=1;i<5;i++)e<0?b.tri(B,p(...P[0]),p(...P[i+1]),p(...P[i]),[0,1,0]):b.tri(B,p(...P[0]),p(...P[i]),p(...P[i+1]),[0,1,0])
  const g=middle+e*inside,U=upper,E=U.d+U.rows*U.back,R:[number,number][]=[[U.d,gang],[E,gang],[E,U.y+U.rows*U.up+.9],[U.d,U.y+U.up+.9]],h=(j:number)=>at(g,...R[j]);b.leaf(B,h(0),h(1),h(2),h(3),[0,1,0])}
 rail(k,middle-gate,middle-inside,6.4,gang,1.02,2,[]);rail(k,middle+inside,middle+gate,6.4,gang,1.02,2,[])
 // Whoever has the right pass stands on the landing.
 for(let i=0;i<(low?4:11);i++){const u=-4.2+8.4*lot([i,1,71]),o=-3.0-1.2*lot([i,2,71]);if(abs(u)<2.3)k.person(...f.at(u,land,o),false,(lot([i,3,71])-.5)*.9);else if(abs(u)>4.8)k.person(...f.at(u,side,o),false,0)}
}
// The forecourt behind the gate, as far as one sees through the arch: stalls under white roofs, whoever has come for a coffee, the
// bicycles against the rail (0106, 0503, 1061).
export function forecourt(k:Works){
 const {b,low}=k,W=paint('canvas',0xe4e2da),S=paint('steel',0x9ea3a4),y=.02
 for(const [x,z,w,c] of [[-5.2,-50,4,0x2f5d86],[4.6,-54.5,4,0xb0402f],[-1.2,-63,5,0x3b6b4c]] as const){const h=w/2,q=(a:number,v:number,e:number):P3=>[x+a,v,z+e];for(const a of [-h,h])for(const e of [-h,h])b.pipe(S,[q(a,y,e),q(a,2.3,e)],.03,4)
  const N=low?2:5,P=(t:number)=>[h*(1-t),2.45+1.55*t**1.9] as const;for(let i=0;i<N;i++){const [a,v]=P(i/N),[d,u]=P((i+1)/N);b.quad(W,q(-a,v,a),q(a,v,a),q(d,u,d),q(-d,u,d));b.quad(W,q(a,v,-a),q(-a,v,-a),q(-d,u,-d),q(d,u,-d));b.quad(W,q(a,v,a),q(a,v,-a),q(d,u,-d),q(d,u,d));b.quad(W,q(-a,v,-a),q(-a,v,a),q(-d,u,d),q(-d,u,-d))}
  for(const [p,q_] of [[[-h,h],[h,h]],[[h,h],[h,-h]],[[-h,-h],[-h,h]]] as const)b.quad(W,q(p[0],2.12,p[1]),q(q_[0],2.12,q_[1]),q(q_[0],2.47,q_[1]),q(p[0],2.47,p[1]))
  b.slab(paint('canvas',c),x,.55,z+h-.5,w*.8,1.1,.6);if(!low)for(let i=0;i<4;i++)b.slab(paint('fibre',[0xd9d2c2,0x7d3b2c,0x2f3a44,0xd8b24a][i]),x-1.2+i*.75,1.18+.05*lot([i,x,1]),z+h-.5,.3,.18+.14*lot([i,x,2]),.3)}
 for(let i=0;i<(low?5:12);i++){const t=lot([i,1,91]),z=-39-22*t,x=(lot([i,2,91])-.5)*(4+7*t);k.person(x,y,z,false,6.3*lot([i,3,91]))}
}
// The words on the gutter. They stand there all year, letters as long as an arm, exactly as wide as the block above them.
export function words(k:Works){const n=k.low?6:11,h=face.up+face.down,f=k.print.face('welcome',k.low?1000:2040,k.low?44:90,welcome),a=middle-9.6,c=middle+9.6;for(let i=0;i<n;i++){const s=a+(c-a)*i/n,t=a+(c-a)*(i+1)/n,d=roof.d0-.012,y=roof.y0-face.down;k.print.quad(at(s,d,y+.02),at(t,d,y+.02),at(t,d,y+h-.02),at(s,d,y+h-.02),f,[i/n,(i+1)/n])}}
// The gate house as one sees it from the ring: a wall between two towers with eight sides, broad merlons with narrow gaps, and a wild
// vine that has climbed over the right tower and half of the wall. Ten masts stand on it, close together at both ends; the two in the
// middle carry the blue of the week. Photographs 0106, 0070 and 0503 from the sand, 0264, 0302 and 1348 from the street, 1061 from the air.
export function battlements(k:Works):T.Object3D{
 const {b,low}=k,B=brick(),C=cap(),foot=9,wall=14.35,tower=14.75,f=new Face(b,0,0,-30.8,0)
 const merlon=(g:Face,u0:number,u1:number,y:number,o=0)=>{const t=.90+.2*lot(g.at(u0,y,o),4);b.hue=[t,t*.98,t*.95];g.box(B,u0,u1,y,y+.60,o-.44,o,'b');b.hue=undefined;g.box(C,u0-.04,u1+.04,y+.60,y+.68,o-.49,o+.05,'b')}
 // Courses of brick from another oven, so no two stretches have one colour.
 const clad=(g:Face,u0:number,u1:number,y:number,o=0)=>{const n=low?1:4,m=low?1:max(1,round((u1-u0)/1.6));for(let i=0;i<n;i++)for(let j=0;j<m;j++){const v=foot+(y-foot)*i/n,t=.88+.22*lot(g.at(j,i,o),5),h=.03*(lot(g.at(j,i,o),6)-.5);b.hue=[t*(1+h),t*.98,t*(.96-h)];g.sheet(B,u0+(u1-u0)*j/m,v,u0+(u1-u0)*(j+1)/m,foot+(y-foot)*(i+1)/n,o)}b.hue=undefined}
 clad(f,-5.4,5.4,wall);for(let i=0;i<6;i++){const u=-5.3+i*1.78;merlon(f,u,u+1.30,wall)}b.quad(paint('zinc',0x6d6f70),f.at(-5.4,wall-.2,-.3),f.at(5.4,wall-.2,-.3),f.at(5.4,wall-.2,-5),f.at(-5.4,wall-.2,-5))
 for(const e of [-1,1]){const [x,,z]=f.at(e*8.05,0,-2.4),R=2.95,w=R*Math.tan(PI/8)
  for(let i=0;i<8;i++){const a=i*PI/4,g=new Face(b,x+R*sin(a),0,z+R*cos(a),a);if(cos(a)>-.3){clad(g,-w,w,tower);if(!low&&e<0){g.box(C,-.16,.16,tower-1.35,tower-1.05,0,.26,'k');g.box(C,-.13,.13,tower-1.05,tower-.95,0,.18,'k')}}for(const s of [-1,1])merlon(g,s<0?-w:.27,s<0?-.27:w,tower)}
  b.quad(paint('zinc',0x6d6f70),[x-R,tower-.2,z+R*.8],[x+R,tower-.2,z+R*.8],[x+R,tower-.2,z-R],[x-R,tower-.2,z-R])}
 // The vine. On the tower it lies thick and hangs over the merlons, on the wall it runs out in tongues. Leaves of its own that the wind turns.
 const l=new Leaves(low,1912),r=l.r,size=low?.62:.40,shade=paint('canvas',0x1d2813),leaf=(g:Face,yaw:number,u:number,v:number,o:number,ao:number)=>{const [x,y,z]=g.at(u,v,o),t=(.62+.62*r())*(.7+.5*ao);vineTint.setRGB(2.25*t,2.05*t*(1+.12*r()),.92*t);l.card(r()<.7?'vine':'ivy',x,y-size/2,z,size*(.8+.5*r()),size*(.8+.5*r()),{yaw:yaw+(r()-.5)*1.1,pitch:-.55*r(),roll:1.6*(r()-.5),tint:vineTint,ao,sway:1.3,n:[sin(yaw)*.8,.45,cos(yaw)*.8]})}
 {const [x,,z]=f.at(8.05,0,-2.4),R=2.95,w=R*Math.tan(PI/8)
  for(let i=0;i<8;i++){const a=i*PI/4;if(cos(a)<-.3)continue;const g=new Face(b,x+R*sin(a),0,z+R*cos(a),a);g.sheet(shade,-w,tower-3.4,w,tower+.05,.035);for(const [u0,u1] of [[-w,-.27],[.27,w]] as const)g.sheet(shade,u0,tower,u1,tower+.62,.035)
   for(let n=round((low?1.9:5.2)*2*w*4.1/size**2),k=0;k<n;k++){const v=tower+.78-4.1*r(),deep=r();leaf(g,a,(r()-.5)*2.3*w,v,.05+.30*deep,.50+.5*deep)}
   for(let k=0,n=low?6:34;k<n;k++)leaf(g,a,(r()-.5)*2.3*w,tower+.62+.34*r()*r(),-.45*r(),.95)}}
 for(let n=low?80:680,k=0;k<n;k++){const t=r()**1.25,u=5.4-7.2*t,edge=sin(u*2.1)*.5+sin(u*5.3+1)*.3,v=wall+.72-(3.0-2.5*t+edge*.7)*r();if(v<wall-3.2)continue;const gap=(((u+5.3)%1.78)+1.78)%1.78;if(v>wall+.05&&gap>1.36&&r()<.8)continue;const deep=r();leaf(f,0,u,v,.04+.24*deep,.52+.48*deep)}
 // The roof keeps the wind off them: on 0061 and 0834 most hang down along their masts and only two or three are half open.
 for(const [i,x] of [-10.6,-8.9,-6.35,-3.8,-1.15,1.3,4.05,6.6,9.05,10.4].entries()){const a=2.6+.7*(lot([i,4,1])-.5),l=[.004*(lot([i,1,1])-.5),.004*(lot([i,2,1])-.5)] as const,own=i===4||i===5,h=12.6+.35*sin(i*3.7),z=-33.2-.6*lot([i,8,1]);flying(k,own?'week':'SWE',x,tower-.2,z,h,[cos(a),sin(a)],3.1,l,.17+.36*lot([i,6,2])**2,own?week:undefined)}
 const vine=l.build();vine.name='Wild vine on the gate';return vine
}
// Two pictures of light panels stand in blue frames before the seats beside the gate, turned a little to the middle.
export function pictures(k:Works):Wall[]{
 const {b,low}=k,out:Wall[]=[],w=3.2,h=2.0,y=5.7,N=paint('canvas',0x15296a),S=paint('steel',0x23272c)
 for(const e of [-1,1]){const f=new Face(b,e*10.6,G,Z+1.5,-e*.17),v=y-G;f.box(S,-w-.05,w+.05,v-h-.05,v+h+.05,-.55,.02,'');for(const [v0,v1] of [[v+h+.05,v+h+.78],[v-h-.78,v-h-.05]] as const){f.box(N,-w-.42,w+.42,v0,v1,-.7,.10,'');k.print.quad(f.at(-w,v0+.04,.125),f.at(w,v0+.04,.125),f.at(w,v1-.04,.125),f.at(-w,v1-.04,.125),k.print.face('frame',low?420:840,low?34:68,frame))}
  for(const u of [-1,1])f.box(N,u>0?w+.05:-w-.42,u>0?w+.42:-w-.05,v-h-.78,v+h+.78,-.7,.10,'tb')
  // Its scaffold, and the bags of sand that hold it.
  for(const u of [-2.8,-.95,.95,2.8]){for(const o of [-.75,-2.6])b.pipe(S,[f.at(u,0,o),f.at(u,o<-1?v:v+h,o)],.028,low?3:5);for(let i=0;i<(low?1:3);i++){b.pipe(S,[f.at(u,.3+i*1.5,-.75),f.at(u,1.8+i*1.5,-2.6)],.022,3);b.pipe(S,[f.at(u,1.8+i*1.5,-.75),f.at(u,1.8+i*1.5,-2.6)],.022,3)}}for(const g of [.25,1.75])b.pipe(S,[f.at(-2.9,g,-.75),f.at(2.9,g,-.75)],.024,3)
  if(!low)for(let i=0;i<6;i++){const p=f.at(-2.8+i*1.12,.10,-2.3-.3*lot([i,e,1]));b.slab(paint('canvas',i%2?0xc4b48f:0x2b2d30),p[0],p[1],p[2],.55,.2,.36,'b')}
  const p=f.at(0,v,.05);out.push({x:p[0],y,z:p[2],yaw:f.yaw,w:w*2,h:h*2})}
 return out
}

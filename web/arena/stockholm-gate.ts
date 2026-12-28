// The marathon gate, through which the runners of 1912 came in: an arch of dark brick, stairs that fall away on both sides of it, five
// round openings at the back, the gutter of the roof with its words, and over the roof a block with battlements, ivy and nine flags.
// Heights are counted in bricks and steps on photographs 0070, 0106, 0503 and 0869. Stockholm, arenas/real/stockholm/venue.md.
import type {P3} from './body'
import {Face} from './joinery'
import {lot} from './lived'
import {flying,leafy} from './real/bits'
import type {Wall} from './real/stage'
import type {Works} from './real/works'
import {G,at,deep,gang,lower,middle,roof,start,under,upper} from './stockholm-plan'
import {brick,gate,inside,rail} from './stockholm-stands'
import {frame,welcome} from './stockholm-signs'
import {paint} from './surfaces'

const {PI,sin,cos,max,round,ceil,abs}=Math
const Z=start-deep,arch={half:2.75,spring:2.0,crown:4.6},land=5.3,side=3.6
const dark=()=>paint('stone',0x57504a),cap=()=>paint('precast',0xa3958a),flag=()=>paint('stone',0x9d958a)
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
 f.box(flag(),-3.3,3.3,land-.2,land,-8.6,F-.3,'b');f.box(flag(),-6.7,6.7,side-.1,side,-8.4,-4.6,'b')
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
// The words on the gutter. They stand there all year.
export function words(k:Works){const n=k.low?6:11,f=k.print.face('welcome',k.low?1000:2040,k.low?26:52,welcome),a=middle-13.8,c=middle+13.8;for(let i=0;i<n;i++){const s=a+(c-a)*i/n,t=a+(c-a)*(i+1)/n,d=roof.d0-.045;k.print.quad(at(s,d,roof.y0-.55),at(t,d,roof.y0-.55),at(t,d,roof.y0-.02),at(s,d,roof.y0-.02),f,[i/n,(i+1)/n])}}
// The block over the street side of the gate: it looks over the roof by less than a man's height, with a lower stretch in the middle and
// ivy that has climbed over the right half. The nine flags stand behind it, on masts of thirty metres.
export function battlements(k:Works){
 const {b,low}=k,B=brick(),f=new Face(b,0,0,-25.7,0),w=12.6,parts=[[-w,-7.9,12.5],[-7.9,-6.1,12.0],[-6.1,-2.2,12.3],[-2.2,4.6,11.9],[4.6,6.4,12.3],[6.4,w,12.6]] as const
 for(const [i,[u0,u1,y]] of parts.entries()){const t=.94+.1*lot([i,3,1]);b.hue=[t,t*.98,t*.96];f.box(B,u0,u1,9.2,y,-8.6,0,'b');b.hue=undefined;const n=Math.max(1,round((u1-u0)/(low?3.4:1.9)));for(let j=0;j<n;j++){const a=u0+(u1-u0)*j/n+.14,c=u0+(u1-u0)*(j+1)/n-.14;f.box(B,a,c,y,y+.62,-.46,0,'b');f.box(cap(),a-.05,c+.05,y+.62,y+.70,-.52,.05,'b')}}
 for(let i=0;i<(low?12:44);i++){const u=1.0+11.2*lot([i,1,5]),o=-.2-3.4*lot([i,2,5]);leafy(b,f.at(u,12.2+.55*lot([i,3,5]),o),.55+.5*lot([i,4,5]),.45+.4*lot([i,5,5]),[i,7,3],true)}
 // The roof keeps the wind off them: on 0061 and 0834 most hang down along their masts and only two or three are half open.
 for(let i=0;i<9;i++){const a=2.6+.7*(lot([i,4,1])-.5);flying(k,'SWE',-15.4+i*3.85,0,-39.5+.5*sin(i*2.1),29.4+.5*sin(i*3.7),[Math.cos(a),Math.sin(a)],3.1,[.004*(lot([i,1,1])-.5),.004*(lot([i,2,1])-.5)],.17+.36*lot([i,6,2])**2)}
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

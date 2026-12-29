// What stands at the open end of the horseshoe: the clock tower and its brother with the houses that lean on them, the wall with
// twenty arches behind the terraces, the picture in its middle, the flags along it, and the two masts of lamps over the bow.
// Heights from photograph 0056, everything on the walls from 0084, 0137, 0799 and 0982. Stockholm, arenas/real/stockholm/venue.md.
import type {P3} from './body'
import {Face} from './joinery'
import {lot} from './lived'
import {flying} from './real/bits'
import {masts} from './real/masts'
import type {Stage,Wall} from './real/stage'
import {level,type Works} from './real/works'
import {G} from './stockholm-plan'
import {brick} from './stockholm-stands'
import {paint} from './surfaces'

const {PI,sin,cos,hypot,atan2}=Math
const stone=()=>paint('stone',0x9d8763),cap=()=>paint('precast',0xa3958a),copper=()=>paint('render',0x7fb09c),hole=()=>paint('render',0x191512),tiles=()=>paint('tile',0xb8603c)
// A window with a round head, dark, with a sill and two cross bars. u is its middle, v its sill.
const window_=(f:Face,u:number,v:number,w:number,h:number,o:number,low:boolean,rim=true)=>{const {b}=f,D=hole(),r=w/2,n=low?4:7,s=v+h-r,q=(a:number,e=0):P3=>f.at(u-(r+e)*cos(a),s+(r+e)*sin(a),o);f.sheet(paint('glass',0x3a474c),u-r,v,u+r,s,o);for(let i=0;i<n;i++)b.tri(D,f.at(u,s,o),q(PI*(i+1)/n),q(PI*i/n))
 if(!low){if(rim)for(let i=0;i<n;i++){const t=.8+.35*lot([i,u,v]);b.hue=[t,t*.95,t*.9];b.quad(brick(),q(PI*(i+1)/n),q(PI*i/n),f.at(u-(r+.2)*cos(PI*i/n),s+(r+.2)*sin(PI*i/n),o+.02),f.at(u-(r+.2)*cos(PI*(i+1)/n),s+(r+.2)*sin(PI*(i+1)/n),o+.02))}b.hue=undefined;const W=paint('steel',0x8d9a93);f.box(W,u-.03,u+.03,v,v+h-.03,o,o+.05,'b');f.box(W,u-r,u+r,v+h*.42,v+h*.42+.05,o,o+.05,'');f.box(cap(),u-r-.12,u+r+.12,v-.12,v,o,o+.12,'')}}
const pit=(f:Face,u:number,v:number,low:boolean)=>{if(!low)f.box(stone(),u-.17,u+.17,v,v+.34,0,.30,'k')}
export function towers(k:Works,s:Stage):Wall[]{
 const {b,low}=k,B=brick(),out:Wall[]=[]
 for(const [x,z,w,d,clock] of [[-56,146.4,7.9,7.4,true],[56.4,146.4,9.2,7.8,false]] as const){
  const H=30.6-G,f=new Face(b,x,G,z,PI),D=d/2,W=w/2
  // Brick from the ground to the battlements. It leans in by a hand, as the old builders had it.
  for(const [yaw,hw,hd] of [[PI,W,D],[PI/2,D,W],[0,W,D],[-PI/2,D,W]] as const){const g=new Face(b,x,G,z,yaw);for(let i=0;i<3;i++){const t=1.14+.10*lot([i,yaw,x]);b.hue=[t,t*1.02,t*.86];g.sheet(B,-hw,i*H/3,hw,(i+1)*H/3-(i===2?.9:0),hd)}b.hue=undefined
   // Four broad battlements with a slot between, its edges of pale stone. The lamps stand in a row on a rail along one side only, over the lawn.
   const gap=.5,m=(2*hw-3*gap)/4;for(let i=0;i<4;i++){const u=-hw+i*(m+gap),t=1.08+.10*lot([i,yaw,x+3]);b.hue=[t,t*1.02,t*.86];g.box(B,u,u+m,H-.9,H,hd-.5,hd+.02,'b');b.hue=undefined;if(!low){g.box(cap(),u-.02,u+m+.02,H,H+.05,hd-.52,hd+.04,'b');if(i)g.box(cap(),u,u+.11,H-1.3,H,hd+.02,hd+.05,'k');if(i<3)g.box(cap(),u+m-.11,u+m,H-1.3,H,hd+.02,hd+.05,'k')}}
   // Stones the scaffold once hung from, and the few small windows of the stair.
   const q=new Face(b,...g.at(0,0,hd),yaw),lawn=yaw===(clock?PI/2:-PI/2);for(const e of [-.73,.73])for(const v of [3.65,5.9])pit(q,e*hw,H-v,low)
   if(lawn)window_(q,-.2,H-17.8,.95,1.6,.05,low);else if(yaw!==PI||!clock)for(let i=0;i<(low?2:4);i++)window_(q,(i%2?.38:-.38)*hw,8.6+i*3.1,.72,1.35,.05,low)
   if(lawn){const R=paint('steel',0x55544f);g.box(R,-hw-.1,hw+.1,H-.62,H-.48,hd,hd+.72,'');if(!low)for(let i=0;i<9;i++){const u=-hw+.3+i*(2*hw-.6)/8;b.bar(R,g.at(u,H-1.05,hd+.03),g.at(u,H-.6,hd+.62),.09,.09,false)}
    const C=paint('zinc',0x8f9290),L=paint('fibre',0xe6e0cb),N=low?5:9;for(let i=0;i<(low?6:11);i++){const u=-hw+.35+i*(2*hw-.7)/(low?5:10),c=g.at(u,H-.20,hd+.62),e=g.at(u,H-.08,hd+.18);b.pipe(C,[e,c],.13,N,.27);for(let j=0;j<N;j++){const r=(k:number)=>g.at(u+.26*cos(2*PI*k/N),H-.20+.25*sin(2*PI*k/N),hd+.63);b.tri(L,g.at(u,H-.20,hd+.64),r(j),r(j+1))}}}}
  level(k,paint('concrete',0x6d6963),[[x-W,z-D],[x-W,z+D],[x+W,z+D],[x+W,z-D]],G+H-1.0)
  const front=new Face(b,x,G,z-D,PI)
  if(clock){
   // The clock: a wheel of green copper, open, so that the brick is its face. Its hands stand where the shadow of the roof on the sand puts them: thirteen minutes to six.
   const v=H-4.6,R=1.95,C=paint('render',0x93c3a8),P=(r:number,a:number,o=.22):P3=>front.at(-r*sin(a),v+r*cos(a),o),n=low?2:6,wave=(t:number)=>R*(.86+.14*Math.abs(2*t-1)**1.7)
   // Twelve bows that meet in a point at every hour, a thinner ring inside them and a loop at each point.
   for(let i=0;i<12;i++)for(let j=0;j<n;j++){const a=2*PI*(i+j/n)/12,c=2*PI*(i+(j+1)/n)/12;b.bar(C,P(wave(j/n),a),P(wave((j+1)/n),c),.13,.10,false);if(!low||!j)b.bar(C,P(R*.79,a),P(R*.79,low?a+2*PI/12:c),.07,.06,false)}
   for(let i=0;i<12;i++){const a=2*PI*i/12;b.bar(C,P(R*.78,a,.26),P(R*.99,a,.26),.10,.05)}const h=(5+47/60)/12*2*PI,m=47/60*2*PI,K=paint('steel',0x2f2c26);b.bar(K,P(-.25,h,.32),P(R*.50,h,.32),.17,.05);b.bar(K,P(-.3,m,.36),P(R*.74,m,.36),.11,.05)
   // Under it two narrow lights with a sill of copper, between two figures of stone that have looked down on the ring since 1912.
   for(const e of [-.36,.36])window_(front,e,H-9.3,.50,1.65,.05,low);front.box(C,-1.05,1.05,H-9.55,H-9.36,0,.34,'k')
   const y=H-8.85;for(const e of [-1,1]){const S=stone(),u=e*1.65,t=(r0:number,v0:number,r1:number,v1:number)=>{const p=front.at(u,0,.26);b.turn(S,p[0],p[2],[[r0,G+v0],[r1,G+v1]],low?6:9)};t(.10,y-1.0,.30,y-.4);t(.32,y-.4,.32,y-.3);t(.24,y-.3,.27,y+.5);t(.27,y+.5,.34,y+1.35);t(.34,y+1.35,.14,y+1.62);t(.17,y+1.62,.20,y+1.82);t(.20,y+1.82,.10,y+2.1);t(.24,y+2.1,.24,y+2.2)}
   for(let i=0;i<4;i++)pit(front,-1.65+i*1.1,H-11.6,low)
   // The balcony towards the lawn, no wider than a man, on a long wedge of brick, and the flag that leans out of it.
   const g=new Face(b,x+W,G,z,PI/2),by=H-5.4,w=.64,T0=g.at(0,by-2.2,.02);b.hue=[1.05,1.02,.86];b.tri(B,T0,g.at(w,by,.95),g.at(-w,by,.95),g.way(1,0));b.tri(B,T0,g.at(w,by,0),g.at(w,by,.95),g.way(1,0));b.tri(B,T0,g.at(-w,by,.95),g.at(-w,by,0),g.way(1,0));b.hue=undefined;g.box(stone(),-.16,.16,by-2.5,by-1.95,0,.24,'k')
   g.box(stone(),-.74,.74,by,by+.12,0,1.04,'k');if(!low){for(let i=0;i<6;i++)g.box(stone(),-.66+i*.24,-.54+i*.24,by+.12,by+.80,.88,1.0,'b');for(const e of [-1,1])for(let i=0;i<3;i++)g.box(stone(),e*.66-.06,e*.66+.06,by+.12,by+.80,.12+i*.27,.24+i*.27,'b')}g.box(stone(),-.74,.74,by+.80,by+.92,.84,1.04,'k');for(const e of [-1,1])g.box(stone(),e*.66-.08,e*.66+.08,by+.80,by+.92,0,.84,'k');window_(g,0,by+.12,.9,1.9,.04,low)
   const p0=g.at(-.2,by+1.0,.9),p1=g.at(-1.4,by+2.6,6.3);b.pipe(paint('steel',0xd9dcd8),[p0,p1],.05,low?4:6,.035);k.fly?.({at:[p1[0]-.1,p1[1]-.05,p1[2]],w:3.4,h:2.1,team:'SWE',dir:atan2(.51,-.86),force:.22})
  }else for(const e of [-.45,0,.45])window_(front,e*W,H*.80,.85,1.7,.05,low)
  // The rack of lamps on the roof.
  const S=paint('steel',0x8b8f90);for(const e of [-1,1])b.pipe(S,[[x+e*.9,G+H-1,z],[x+e*.9,G+H+3.1,z]],.07,low?4:6);for(let j=0;j<4;j++){const y=G+H+1.0+j*.72;b.bar(S,[x-2.1,y,z],[x+2.1,y,z],.07,.07,false);for(let i=0;i<(low?4:7);i++){const u=x-2+i*4/(low?3:6);b.slab(S,u,y+.2,z,.34,.30,.26,'');b.quad(paint('fibre',0xdfe3e2),[u+.14,y+.07,z-.14],[u-.14,y+.07,z-.14],[u-.14,y+.33,z-.14],[u+.14,y+.33,z-.14])}}
  // The house that leans on the tower: brick, small windows with round heads, a hipped roof of red tiles, a stack.
  const e=x<0?-1:1,hx=x-e*1.0,hz=z+D+7.4,h=12.6,hw=6.2,hd=7.4;for(const [yaw,a,o] of [[PI,hw,hd],[PI/2,hd,hw],[0,hw,hd],[-PI/2,hd,hw]] as const){const g=new Face(b,hx,G,hz,yaw);g.sheet(B,-a,0,a,h,o);const q=new Face(b,...g.at(0,0,o),yaw);if(yaw!==0)for(let j=0;j<(low?2:3);j++)for(let i=0;i<4;i++)window_(q,-a+a/4+i*a/2,2.3+j*3.3,.85,1.55,.05,low);g.box(cap(),-a-.25,a+.25,h,h+.18,o-.3,o+.28,'k')}
  const T=tiles(),r=h+4.1,P=(i:number,j:number,y:number):P3=>[hx+i,G+y,hz+j],hq=hw+.35,dq=hd+.35,rg=dq-hq*.9;b.quad(T,P(-hq,dq,h+.16),P(hq,dq,h+.16),P(0,rg,r),P(0,rg,r-.001));b.quad(T,P(hq,-dq,h+.16),P(-hq,-dq,h+.16),P(0,-rg,r),P(0,-rg,r-.001));b.quad(T,P(hq,dq,h+.16),P(hq,-dq,h+.16),P(0,-rg,r),P(0,rg,r));b.quad(T,P(-hq,-dq,h+.16),P(-hq,dq,h+.16),P(0,rg,r),P(0,-rg,r));b.slab(B,hx+e*1.6,G+r+.1,hz+2,1.1,2.2,1.1,'b')
 }
 // The terraces of stone and the wall with its arches, in a flat bow. y counts from the terraces, whose rows one hardly sees over the tent.
 const bow=(x:number)=>180.2-7.4*(x/52)**2,foot=4.9,topp=10.9,N=low?16:40,C=paint('concrete',0xa9a499);for(let i=0;i<N;i++){const a=-52+104*i/N,c=-52+104*(i+1)/N,rows=low?3:9;for(let j=0;j<rows;j++){const u=j/rows,v=(j+1)/rows,Z=(x:number,t:number)=>bow(x)-1.2-15.5*(1-t),y=(t:number)=>G+.5+(foot-.5)*t,t=.90+.18*lot([i,j,17]);b.hue=[t,t*.99,t*.96];b.quad(C,[c,y(u),Z(c,u)],[a,y(u),Z(a,u)],[a,y(v),Z(a,u)],[c,y(v),Z(c,u)],[1,0,0]);b.quad(C,[c,y(v),Z(c,u)],[a,y(v),Z(a,u)],[a,y(v),Z(a,v)],[c,y(v),Z(c,v)],[1,0,0])}}
 b.hue=undefined
 const part=(x0:number,x1:number)=>{const L=hypot(x1-x0,bow(x1)-bow(x0));return {f:new Face(b,(x0+x1)/2,G,(bow(x0)+bow(x1))/2,PI-atan2(bow(x1)-bow(x0),x1-x0)),L}}
 for(const e of [-1,1])for(let i=0;i<10;i++){
  const x0=e*(7.9+i*4.42),x1=e*(7.9+(i+1)*4.42),{f,L}=part(Math.min(x0,x1),Math.max(x0,x1)),r=.98,w=L/2+.01,v0=foot+.55,s=v0+2.5,t=.92+.14*lot([i,e,23]),n=low?5:9;b.hue=[t,t*.98,t*.96];f.sheet(B,-w,foot-.6,-r,topp,0);f.sheet(B,r,foot-.6,w,topp,0);f.sheet(B,-r,foot-.6,r,v0,0)
  for(let j=0;j<n;j++){const a=PI*j/n,c=PI*(j+1)/n,p=(g:number,q=r,o=0)=>f.at(-q*cos(g),s+q*1.25*sin(g),o);b.quad(B,p(a),p(c),f.at(-r*cos(c),topp,0),f.at(-r*cos(a),topp,0));b.quad(B,p(c),p(a),p(a,r,-1.3),p(c,r,-1.3));b.hue=[t*1.12,t*1.06,t];if(!low)b.quad(B,p(a),p(a,r+.24,.03),p(c,r+.24,.03),p(c));b.hue=[t,t*.98,t*.96]}
  for(const u of [-r,r])b.leaf(B,f.at(u,v0,-1.3),f.at(u,v0,0),f.at(u,s,0),f.at(u,s,-1.3));b.hue=undefined;f.sheet(paint('render',0x2a2320),-w,v0-.1,w,topp-.4,-3.2);f.box(cap(),-w,w,topp,topp+.16,-.5,.10,'');if(!low){const p=f.at(w-.3,topp+.45,.12);b.slab(paint('steel',0x3a3d3f),p[0],p[1],p[2],.34,.26,.24)}
  if(i<9){const p=f.at(0,topp,-.9);flying(k,'SWE',p[0],p[1],p[2],6.6,[-.86,.51],1.6)}
 }
 {const f=new Face(b,0,G,bow(0)-.55,PI);f.box(B,-7.9,7.9,foot-.6,15.3,-5.5,0,'b');f.box(cap(),-8.0,8.0,15.3,15.46,-5.6,.10,'b');f.box(paint('steel',0x24302a),-5.65,5.65,8.3,14.35,0,.14,'k');const p=f.at(0,11.33,.18);out.push({x:p[0],y:p[1],z:p[2],yaw:PI,w:10.9,h:5.7})}
 // The two masts over the bow, as they stand on photographs 0061 and 0584.
 masts(s.root,[{x:-64.5,z:-22,h:41,ground:-1,pole:'lattice',bulk:1.7,foot:.80,neck:.52,colour:0xa9aeb0,lamps:{cols:6,rows:6,gap:[1.0,.95],size:.62},aim:[0,45],plain:true},{x:66,z:-20,h:41,ground:-1,pole:'lattice',bulk:1.7,foot:.80,neck:.52,colour:0xa9aeb0,lamps:{cols:6,rows:6,gap:[1.0,.95],size:.62},aim:[0,45],plain:true}],{low,lit:s.night||s.evening,spread:s.night?.6:.42})
 // Somebody rents them out to the telephone companies: white boxes at two heights, a cable tray between them.
 for(const [x,z] of [[-64.5,-22],[66,-20]] as const){b.bar(paint('steel',0x55595c),[x+.5,0,z+1.0],[x+.5,27,z+1.0],.34,.10,false);for(let i=0;i<(low?5:13);i++){const q=lot([i,x,2]),a=i*2.4+q,r=1.25+.25*q,y=(i%5<3?25.2:18.6)+1.1*lot([i,x,3]);b.slab(paint('render',q<.7?0xdfe1e0:0xb9bdbe),x+r*cos(a),y,z+r*sin(a),.36,1.5+.9*lot([i,x,4]),.30,'b')}}
 return out
}

// The grandstand of the racecourse at Chantilly, half a kilometre off across the grass, as one sees it from the ring over the boards:
// a hundred and nine metres of steps under a long white roof on iron columns, a glazed gallery behind them, a second flight of dark steps
// between two square towers of cut stone with zinc hats, and at the far end a third tower with an arched window beside the
// weighing room and its balconies. The ground plan is the survey's (OpenStreetMap, ODbL), the heights are measured on photographs.
import type {Body,P3} from './body'
import {Face} from './joinery'
import {paint} from './surfaces'

const {PI,cos,sin}=Math
// What of the survey stands here in full: metres of the ring.
export const stands=(x:number,z:number)=>x>300&&x<420&&z>205&&z<560
// Nothing grows on the lawn before it.
export const apron=(x:number,z:number)=>x>262&&x<326&&z>288&&z<440
export function tribune(b:Body,low:boolean){
 const f=new Face(b,317.05,6,367.8,-1.431),stone=paint('render',0xfdf0d2),band=paint('render',0xfff6e2),pale=paint('render',0xdedad0),white=paint('fibre',0xffffff),step=paint('concrete',0xb4b3ae),plank=paint('fibre',0xd3dae0),dark=paint('concrete',0x4c4e54),slate=paint('sheet',0x39434d),zinc=paint('sheet',0x555f68),glass=paint('glass',0x5d727b),frame=paint('fibre',0xe9e9e4),under=paint('render',0xbfae8a),foot=paint('render',0xe2d3b0),wood=paint('timber',0x6b5b4c),panes=[0x5d727b,0x7e939b,0x98a9ad,0x46565e].map(c=>paint('glass',c)),iron=paint('steel',0xdfe2e2)
 const W=54.5
 // A hat of zinc with wide dark eaves and a mast on it.
 const hat=(u:number,o:number,w:number,d:number,y:number,rise:number,over:number,mast:number)=>{const P=(s:number,t:number,v:number):P3=>f.at(u+s*(w/2+over),v,o+t*(d/2+over)),T=f.at(u,y+rise,o)
  f.box(slate,u-w/2-over,u+w/2+over,y-.12,y+.26,o-d/2-over,o+d/2+over,'');const c=[P(-1,1,y+.27),P(1,1,y+.27),P(1,-1,y+.27),P(-1,-1,y+.27)];for(let i=0;i<4;i++)b.tri(zinc,c[i],c[(i+1)%4],T)
  if(mast)b.bar(iron,f.at(u,y+rise-.3,o),f.at(u,y+rise+mast,o),.12,.12)}
 const rail=(u0:number,v0:number,o0:number,u1:number,v1:number,o1:number,n:number)=>{for(const h of low?[1.0]:[.35,.68,1.02])b.bar(iron,f.at(u0,v0+h,o0),f.at(u1,v1+h,o1),.07,.07);if(!low)for(let i=0;i<=n;i++){const t=i/n;b.bar(iron,f.at(u0+(u1-u0)*t,v0+(v1-v0)*t,o0+(o1-o0)*t),f.at(u0+(u1-u0)*t,v0+(v1-v0)*t+1.02,o0+(o1-o0)*t),.06,.06)}}
 // ---- the lower steps, eleven rows of pale benches in blocks with stairs between them
 const N=low?4:11,O=(t:number)=>3.4-9*t,Y=(t:number)=>1.3+5.4*t
 f.box(foot,-W,W,-2,1.3,-5.6,3.4,'kbt')
 for(let i=0;i<N;i++){const a=i/N,c=(i+1)/N;b.quad(step,f.at(-W,Y(a),O(a)),f.at(W,Y(a),O(a)),f.at(W,Y(a),O(c)),f.at(-W,Y(a),O(c)));b.quad(step,f.at(-W,Y(a),O(c)),f.at(W,Y(a),O(c)),f.at(W,Y(c),O(c)),f.at(-W,Y(c),O(c)))
  for(let j=0;j<11;j++){const u0=-W+1.4+j*9.78,o=O(a)-.30,seat=i<(low?1:3)&&j%4!==1?wood:plank;b.quad(seat,f.at(u0,Y(a)+.02,o),f.at(u0+8.3,Y(a)+.02,o),f.at(u0+8.3,Y(a)+.46,o-.04),f.at(u0,Y(a)+.46,o-.04));if(!low)b.quad(seat,f.at(u0,Y(a)+.46,o-.04),f.at(u0+8.3,Y(a)+.46,o-.04),f.at(u0+8.3,Y(a)+.47,o-.40),f.at(u0,Y(a)+.47,o-.40))}}
 for(const u of [-W+.7,-15.4,4.2,W-.7])rail(u,Y(0),O(0),u,Y(1),O(1),8)
 // The way through to the bars under the steps, in shade all day.
 f.box(dark,-9,9,-.6,2.5,3.0,3.8,'kb');f.box(pale,-9.6,9.6,2.5,3.0,1.6,3.9,'k')
 // ---- the gallery: glass from end to end under the roof, white columns with brackets like the arms of a candlestick
 f.box(stone,-W,W,-2,12.6,-20,-5.7,'bf');f.box(pale,-W,W,6.7,7.7,-5.75,-5.6,'kb')
 {const n=low?9:27,w=2*W/n;for(let i=0;i<n;i++){const u=-W+w*(i+.5);b.quad(panes[(i*7+(i>>2))%4],f.at(u-w/2,7.7,-5.68),f.at(u+w/2,7.7,-5.68),f.at(u+w/2,12.4,-5.68),f.at(u-w/2,12.4,-5.68));for(const q of low||i%3?[-.5]:[-.5,.06])f.box(frame,u+q*w-.05,u+q*w+.05,7.7,12.4,-5.68,-5.40,'kbt')}
  if(!low)f.box(frame,-W,W,10.85,11.0,-5.68,-5.40,'k');
  // Close under the roof the wall lies in its deepest shade, and behind the glass one sees the far side of the room.
  f.box(slate,-W,W,11.9,12.55,-5.68,-5.2,'k')}
 for(let i=0,n=low?9:19;i<n;i++){const u=-W+.6+(2*W-1.2)*i/(n-1),t=.52;b.bar(white,f.at(u,Y(t),O(t)),f.at(u,12.5,O(t)),.24,.24);if(!low)for(const s of [-1,1])for(const [d,h] of [[.7,10.9],[1.5,11.7]] as const)b.bar(white,f.at(u,h-1.0,O(t)),f.at(u+s*d,12.45,O(t)),.13,.13)}
 // The roof, a white board of a metre along its edge, runs past the walls at both ends.
 b.quad(white,f.at(-W-3.4,12.95,1.6),f.at(W+3.4,12.95,1.6),f.at(W+3.4,13.55,1.7),f.at(-W-3.4,13.55,1.7));b.quad(paint('render',0xb9b2a4),f.at(-W-3.4,12.5,-6.4),f.at(W+3.4,12.5,-6.4),f.at(W+3.4,12.95,1.6),f.at(-W-3.4,12.95,1.6));b.quad(zinc,f.at(-W-3.4,13.55,1.7),f.at(W+3.4,13.55,1.7),f.at(W+3.4,13.75,-20.4),f.at(-W-3.4,13.75,-20.4))
 for(const s of [-1,1]){const u=s*(W+3.4),q=[f.at(u,12.95,1.6),f.at(u,12.5,-6.4),f.at(u,13.7,-6.4),f.at(u,13.55,1.7)] as const;b.leaf(white,...q)}
 // ---- both ends: a wedge of stone under a stair, with an arched window in it; behind it three floors of glass with a balcony and a hat of its own
 for(const s of [-1,1]){const u=s*W,e=f.turned(u,0,0,s*PI/2),k=(o:number)=>-s*o
  const at=(o:number,v:number,q=0)=>e.at(k(o),v,q);b.leaf(stone,at(3.4,-2),at(-9.4,-2),at(-9.4,6.7),at(-5.6,6.7));b.leaf(stone,at(3.4,-2),at(-5.6,6.7),at(3.4,1.3),at(3.4,-1))
  const arch=(o:number,y:number,w:number,h:number,q:number,m:typeof glass)=>{const n=low?5:10,c=at(o,y+h*.55,q),P=(i:number)=>{const a=PI*i/n;return at(o+w/2*cos(a),y+h-w/2+w/2*sin(a),q)};let last=at(o+w/2,y,q);for(let i=0;i<=n;i++){const p=P(i);b.leaf(m,c,last,p,p);last=p}b.leaf(m,c,last,at(o-w/2,y,q),at(o-w/2,y,q));b.leaf(m,c,at(o-w/2,y,q),at(o+w/2,y,q),at(o+w/2,y,q))}
  arch(-4.4,-.2,4.9,4.7,.2,frame);arch(-4.4,0,4.3,4.4,.42,glass);if(!low)for(const d of [-1.05,0,1.05])b.bar(frame,at(-4.4+d,0,.6),at(-4.4+d,4.1-.5*Math.abs(d),.6),.18,.2)
  // The stair up to the gallery lies outside against the stone.
  for(let i=0,n=low?4:12;i<n;i++){const t0=i/n,t1=(i+1)/n;b.quad(white,at(4.6-10*t0,.4+6.3*t0,0),at(4.6-10*t0,.4+6.3*t0,1.7),at(4.6-10*t1,.4+6.3*t1,1.7),at(4.6-10*t1,.4+6.3*t1,0));b.leaf(pale,at(4.6-10*t0,.4+6.3*t0,1.7),at(4.6-10*t1,.4+6.3*t1,1.7),at(4.6-10*t1,-.5+6.3*t1,1.7),at(4.6-10*t0,-.5+6.3*t0,1.7))}
  {const rl=(q:number)=>{for(const h of low?[1]:[.4,.7,1])b.bar(iron,at(4.6,.4+h,q),at(-5.4,6.7+h,q),.07,.07)};rl(1.7)}
  const U0=s<0?-W-5.2:W,U1=s<0?-W:W+5.2;f.box(glass,U0+.2,U1-.2,-1,12,-19.4,-10.2,'kbt');for(const y of [3.4,6.3,9.6])f.box(white,U0-.9,U1+.9,y,y+.34,-20,-9.2,'');f.box(pale,U0,U0+.8,-2,12,-10.6,-9.9,'k');f.box(pale,U1-.8,U1,-2,12,-10.6,-9.9,'k');f.box(slate,U0-.3,U1+.3,11.0,14.6,-20,-9.7,'b');for(const o of [-9.2])rail(U0-.9,6.6,o,U1+.9,6.6,o,6);rail(s<0?U0-.9:U1+.9,6.6,-20,s<0?U0-.9:U1+.9,6.6,-9.2,8)
  hat((U0+U1)/2+s*-1.4,-14.8,8.2,9.4,14.6,2.1,.7,0)}
 // ---- the upper steps between the towers: dark, steep, white rails along their foot and up every stair
 {const U=18.9,n=low?3:9,o=(t:number)=>-7.6-11.6*t,y=(t:number)=>14.6+5.9*t;f.box(slate,-U-3,U+3,13.4,14.6,-8.2,-7.5,'kb')
  for(let i=0;i<n;i++){const a=i/n,c=(i+1)/n;b.quad(dark,f.at(-U,y(a),o(a)),f.at(U,y(a),o(a)),f.at(U,y(a),o(c)),f.at(-U,y(a),o(c)));b.quad(dark,f.at(-U,y(a),o(c)),f.at(U,y(a),o(c)),f.at(U,y(c),o(c)),f.at(-U,y(c),o(c)))}
  for(const s of [-1,1])b.leaf(slate,f.at(s*U,13.4,o(0)),f.at(s*U,13.4,o(1)),f.at(s*U,y(1),o(1)),f.at(s*U,y(0),o(0)));f.box(slate,-U,U,13.4,21.3,-19.6,-19.2,'b')
  rail(-U-3,14.6,-7.6,U+3,14.6,-7.6,24);for(const u of [-U,-6.6,-5.2,5.2,6.6,U])rail(u,y(0),o(0),u,y(1),o(1),low?2:8);if(!low)for(const u of [-U+.8,U-.8])rail(u,y(0),o(0),u,y(1),o(1),8)}
 // ---- the two towers: cut stone, a band half way, three tall windows to the sides, a room of glass with a balcony round the corner to the track
 const tower=(u:number,o:number,w:number,d:number,H:number,s:number)=>{
  f.box(stone,u-w/2,u+w/2,-1,H,o-d/2,o+d/2,'bt');f.box(under,u-w/2-.05,u+w/2+.05,H-.95,H-.1,o-d/2-.05,o+d/2+.05,'bt');for(const y of [H-7.4])f.box(band,u-w/2-.12,u+w/2+.12,y,y+.32,o-d/2-.12,o+d/2+.12,'')
  for(const q of [-1,1]){const e=f.turned(u+q*w/2,0,o,q*PI/2);for(let i=0;i<3;i++){const c=(i-1)*2.15-q*1.4;e.box(glass,c-.72,c+.72,H-5.1,H-1.6,0,.18,'kblrt');e.box(frame,c-.9,c-.72,H-5.3,H-1.45,0,.5,'kb');e.box(frame,c+.72,c+.9,H-5.3,H-1.45,0,.5,'kb');e.box(frame,c-.72,c+.72,H-5.3,H-5.1,0,.5,'k');e.box(frame,c-.72,c+.72,H-1.6,H-1.45,0,.5,'k');e.box(frame,c-.72,c+.72,H-3.5,H-3.28,0,.5,'k');if(!low)e.box(frame,c-.07,c+.07,H-5.1,H-1.6,.18,.46,'kbt')}}
  f.box(glass,u-w/2+.9,u+w/2-.9,H-5.6,H-.7,o+d/2,o+d/2+.2,'kblrt');for(let i=0;i<=(low?2:5);i++){const c=u-w/2+.9+(w-1.8)*i/(low?2:5);f.box(frame,c-.07,c+.07,H-5.6,H-.7,o+d/2+.2,o+d/2+.5,'kbt')}
  const x0=u-w/2-1.5,x1=u+w/2+1.5;f.box(white,x0,x1,H-3.35,H-3.05,o+d/2-2.6,o+d/2+1.7,'');rail(x0,H-3.05,o+d/2+1.7,x1,H-3.05,o+d/2+1.7,8);for(const x of [x0,x1])rail(x,H-3.05,o+d/2-2.6,x,H-3.05,o+d/2+1.7,4)
  f.box(stone,u-s*w*.42-.4,u-s*w*.42+.4,H,H+2.6,o-d*.3-.4,o-d*.3+.4,'b');hat(u,o,w,d,H,2.9,1.7,9)}
 tower(-24,-14.4,10,9.5,25,-1);tower(23.4,-14.1,10.3,9.6,25,1)
 // ---- the third tower and the weighing room with three rows of balconies
 {const u=72.4,o=-11.5,w=5.6,d=7.8,H=22;f.box(stone,u-w/2,u+w/2,-1,H,o-d/2,o+d/2,'bt');f.box(band,u-w/2-.1,u+w/2+.1,H-10,H-9.7,o-d/2-.1,o+d/2+.1,'')
  for(const e of [f.turned(u-w/2,0,o,-PI/2),f.turned(u,0,o+d/2,0)]){for(const q of [-1,-.05,.9])e.box(frame,q-.06,q+.16,H-6.6,H-3.2,0,.5,'kb');e.box(frame,-1,1,H-6.6,H-6.4,0,.5,'k');e.box(frame,-1,1,H-4.9,H-4.75,0,.5,'k');e.box(glass,-.95,.95,H-6.4,H-3.2,0,.2,'kbt');for(let i=0,n=low?3:7;i<n;i++){const a=PI*i/n,c=PI*(i+1)/n;b.tri(glass,e.at(0,H-3.2,.2),e.at(.95*cos(a),H-3.2+.95*sin(a),.2),e.at(.95*cos(c),H-3.2+.95*sin(c),.2))}}
  hat(u,o,w,d,H,2.2,1.1,5);f.box(glass,u+w/2,u+w/2+2.4,3,H-3,o-2,o+2.4,'kb');f.box(white,u+w/2-.4,u+w/2+3.2,H-3,H-2.7,o-2.6,o+3,'')
  f.box(stone,61,82,-1,12.4,-20,-6,'b');for(const y of [4.1,8.3,12.4]){f.box(white,60,83.4,y,y+.3,-20,-3.2,'');rail(60,y+.3,-3.2,83.4,y+.3,-3.2,12);rail(60,y+.3,-14,60,y+.3,-3.2,6)}
  for(let i=0;i<(low?4:8);i++){const c=62.6+(low?5.6:2.55)*i;for(const y of [.2,4.5,8.7])f.box(glass,c-.55,c+.55,y,y+2.7,-6,-5.75,'kb');b.bar(white,f.at(c+1.2,-1,-3.5),f.at(c+1.2,12.4,-3.5),.16,.16)}}

}

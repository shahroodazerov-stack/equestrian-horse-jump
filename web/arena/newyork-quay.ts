// What stands at the water of New York beside the ring: a square-rigged ship from the days when the
// street behind her was a forest of masts, and the two gates of steel that lifted freight cars off
// the barges. Both are older than anybody in the stands and nobody has painted them for a while.
import * as T from 'three'
import {lamp} from '../bulbs'
import {along,Body,type P3} from './body'
import {Face} from './joinery'
import {lot,washed} from './lived'
import {P,type Work} from './parts'
import {paint} from './surfaces'

const {sin,cos,PI,abs,round,max,min,hypot,atan2}=Math
export const steel=()=>paint('steel',0x3d4a47),black=()=>paint('steel',0x24282a)

// A beam of plates and angles with a row of stiffeners and rivets.
export function girder(b:Body,m:T.Material,a:P3,c:P3,h:number,low:boolean,every=1.3){
 const l=hypot(c[0]-a[0],c[2]-a[2]),dx=(c[0]-a[0])/l,dz=(c[2]-a[2])/l,f=new Face(b,a[0],a[1],a[2],atan2(-dz,dx)),n=round(l/every)
 f.box(m,0,l,0,h,-.03,.03,'lr');for(const v of [0,h-.05])f.box(m,0,l,v,v+.05,-.2,.2,'');for(let i=0;i<=n;i++)f.box(m,i*l/n-.035,i*l/n+.035,.05,h-.05,-.15,.15,'tb')
 if(!low)for(let i=0;i<l/.3;i++)for(const s of [-1,1])for(const v of [.1,h-.1])f.box(m,.15+i*.3-.022,.15+i*.3+.022,v-.022,v+.022,s>0?.03:-.05,s>0?.05:-.03,s>0?'k':'f')
}
// Four angles laced together: the leg of a viaduct.
export function leg(b:Body,m:T.Material,x:number,z:number,y0:number,y1:number,w:number,low:boolean){
 b.slab(paint('concrete',0xaaa598),x,y0+.3,z,w+.6,.6,w+.6,'b');for(const s of [-1,1])for(const t of [-1,1])b.slab(m,x+s*w/2,(y0+.6+y1)/2,z+t*w/2,.13,y1-y0-.6,.13,'tb')
 const n=round((y1-y0-.6)/(w*1.05)),h=(y1-y0-.6)/n;for(let i=0;i<n;i++){const y=y0+.6+i*h;for(const s of [-1,1]){const u=i%2?1:-1;b.bar(m,[x+s*w/2,y,z-u*w/2],[x+s*w/2,y+h,z+u*w/2],.03,.08,false);b.bar(m,[x-u*w/2,y,z+s*w/2],[x+u*w/2,y+h,z+s*w/2],.08,.03,false)}if(!low&&i%2===0)b.slab(m,x,y+.02,z,w+.16,.24,w+.16)}
}
// ---------------------------------------------------------------- the ship
// A bark of 1885, sixty metres on deck, sails furled. u runs from the stern to the bow, w to her left.
export function bark(k:Work,x:number,z:number,yaw:number,low:boolean){
 const {b}=k,c=cos(yaw),s=sin(yaw),at=(u:number,y:number,w:number):P3=>[x+u*c+w*s,y,z-u*s+w*c],sea=-1.1,L=28,B=5.1
 const iron=paint('steel',0x1c2022),white=paint('steel',0xd9d6ca),boot=paint('steel',0x6f2c22),teak=paint('timber',0x8a6a48),deck=paint('timber',0x9a8466),buff=paint('timber',0xb78a52),spar=paint('timber',0x9c6f42),cloth=paint('canvas',0xcfc4a8),rope=paint('steel',0x2b2622),n=low?9:20
 // Half her breadth and the height of her rail along the keel: full to the bow, a fine run aft, a sheer like a smile.
 const wide=(t:number)=>B*(t>0?(1-t**3.4)**.75:(1-abs(t)**3)**.62*.98+.02),rail=(t:number)=>sea+5.3+1.9*max(0,t)**2+1.3*min(0,t)**2,rake=(v:number)=>3.2*v**1.7
 const hull=(i:number,v:number,e:number):P3=>{const t=-1+2*i/n,w=wide(t)*(.66+.34*min(1,v*1.7)**.6)*(v>.85?.985:1);return at(t*L+(t>.55?rake(v)*((t-.55)/.45)**1.5:t<-.7?-1.7*v**1.5*((-t-.7)/.3):0),sea-.3+(rail(t)-sea+.3)*v,e*w)}
 for(let i=0;i<n;i++)for(const e of [-1,1])for(const [v0,v1,m] of [[0,.14,boot],[.14,.48,iron],[.48,.66,white],[.66,.88,iron],[.88,1,teak]] as const){
  const q:P3[]=[hull(i,v0,e),hull(i+1,v0,e),hull(i+1,v1,e),hull(i,v1,e)],t=.82+.3*lot([i,v0,e])
  washed(b,m===white?[t,t*.97,t*.9]:[t,t,t],()=>b.quad(m,...(e>0?q:[q[1],q[0],q[3],q[2]]) as [P3,P3,P3,P3]))
  // Ports painted on, to frighten pirates. And rust below every hole.
  if(m===white&&!low&&i>1&&i<n-2){const p=along(hull(i,.51,e),hull(i+1,.51,e),.5),r=along(hull(i,.63,e),hull(i+1,.63,e),.5),o=.03*e,[a,g]=[-.5,.5].map(d=>[p[0]+d*c+o*s,p[1],p[2]-d*s+o*c] as P3),up=r[1]-p[1],ta=[a[0],a[1]+up,a[2]] as P3,tg=[g[0],g[1]+up,g[2]] as P3;b.leaf(iron,a,g,tg,ta);if(lot([i,3,e])<.5){const d=1+1.6*lot([i,5,e]),f=(v:P3,y:number):P3=>[v[0]+.02*e*s,v[1]-y,v[2]+.02*e*c];washed(b,[1.5,.62,.42],()=>b.leaf(teak,f(along(a,g,.3),d),f(along(a,g,.55),d),f(along(a,g,.7),0),f(along(a,g,.2),0)))}}
 }
 for(let i=0;i<n;i++)b.quad(deck,hull(i,.84,1),hull(i+1,.84,1),hull(i+1,.84,-1),hull(i,.84,-1))
 const box=(m:T.Material,u:number,w:number,y0:number,y1:number,l:number,d:number)=>{const q=(i:number,j:number,y:number)=>at(u+i*l/2,y,w+j*d/2);for(const [i,j,e,f] of [[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]])b.quad(m,q(i,j,y0),q(e,f,y0),q(e,f,y1),q(i,j,y1));b.quad(m,q(-1,1,y1),q(1,1,y1),q(1,-1,y1),q(-1,-1,y1))}
 const d0=sea+4.5;box(white,6,0,d0,d0+2.3,8,4.2);box(teak,6,0,d0+2.3,d0+2.45,8.5,4.7);box(white,-9,0,d0,d0+2.1,5,3.6);box(teak,-9,0,d0+2.1,d0+2.25,5.5,4.1);box(teak,-22,0,d0+.6,d0+2.6,7,5);box(paint('glass',0x4a5a60),-22,0,d0+2.6,d0+3.1,3,2)
 for(const e of [-1,1]){const q=(t:number,y:number,r:number):P3=>at(6+3.1*t,d0+3+y,e*1.5+r);for(let i=0;i<6;i++){const [a,g]=[i,i+1].map(v=>-1+v/3),r=(t:number)=>.85*(1-t*t)**.6;for(const h of [-1,1])b.leaf(white,q(a,0,h*r(a)*.4),q(g,0,h*r(g)*.4),q(g,.95,h*r(g)),q(a,.95,h*r(a)))}}
 // A steel spike with a furled sail on it: the bowsprit goes out over the street.
 const nose=at(L+1.5,sea+6.7,0),tip=at(L+15.5,sea+11.6,0);b.pipe(spar,[nose,tip],.36,low?6:10,.14);b.pipe(rope,[at(L+.6,sea+2.4,0),at(L+8.6,sea+4.8,0),tip],.04,3);b.pipe(rope,[at(L+8.6,sea+4.8,0),at(L+8.8,sea+9.2,0)],.06,3)
 // On Performance a rope thinner than a pixel breaks into dots: only the thick ones, and thicker.
 const line=(p:P3,q:P3,r=.028)=>{if(!low)b.pipe(rope,[p,q],r,3);else if(r>.026)b.pipe(rope,[p,q],.1,3)}
 const masts:[number,number,number][]=[[15.5,37,1],[-1.5,40,1],[-17.5,31,0]]
 for(const [m,[u,H,square]] of masts.entries()){
  const aft=(y:number)=>-(y-d0)*.035,M=(y:number,o=0):P3=>at(u+aft(y)+o,y,0),y1=d0+H*.42,y2=d0+H*.72,y3=d0+H
  b.pipe(buff,[M(d0),M(y1+2.2)],.40,low?6:10,.33);b.pipe(spar,[M(y1-.4,.62),M(y2+1.4,.52)],.25,low?5:8,.19);b.pipe(spar,[M(y2-.3,.88),M(y3,.66)],.16,low?4:7,.05);b.turn(white,...(([p,,q])=>[p,q] as const)(M(y3,.66)),[[0,y3-.1],[.2,y3],[.2,y3+.12],[0,y3+.2]],6)
  // The top: a platform with a hole for those who are afraid.
  const T0=M(y1-.2,.4);b.slab(teak,T0[0],T0[1],T0[2],3,.12,3);const T1=M(y2-.1,.6);b.slab(teak,T1[0],T1[1],T1[2],1.5,.08,1.5)
  const brace=.42,yard=(y:number,h:number,r:number,sail:boolean)=>{const o=.75,E=(v:number,dy=0):P3=>at(u+aft(y)+o+v*h*sin(brace),y+dy+.05*h*.1*v,v*h*cos(brace));b.pipe(spar,[E(-1),E(-.4),E(.4),E(1)],r,low?5:7,r*.7)
   if(sail){const g=low?6:14;b.pipe(cloth,Array.from({length:g+1},(_,i)=>{const v=-.9+1.8*i/g;return E(v,r+.14+.05*sin(i*2.4+y)-.10*v*v)}),.24+.02*h*.6,low?5:7);if(!low)for(let i=1;i<g;i+=1){const p=E(-.9+1.8*i/g,.1);b.turn(rope,p[0],p[2],[[r+.05,p[1]-.2],[r+.09,p[1]+.55]],5)}}
   // The lines that hold the yard: lifts to the mast, a foot rope below.
   const cap=M(min(y3-.4,y+h*.42),.6);for(const v of [-.97,.97])line(E(v),cap,.022);if(!low)b.pipe(rope,[E(-.95),E(-.5,-.75),E(0,-.55),E(.5,-.75),E(.95)],.02,3)}
  if(square)for(const [t,h,r,sail] of [[.36,11.6,.27,1],[.50,10.2,.22,1],[.59,9.2,.2,1],[.73,7.4,.16,m?1:1],[.85,5.6,.13,1]] as const)yard(d0+H*t,h,r,!!sail&&!(m===1&&t===.73))
  else{b.pipe(spar,[M(d0+2.6,-.4),at(u-12.5,d0+3.6,0)],.2,6,.13);b.pipe(spar,[M(y1-1.6,-.4),at(u-9.5,y1+3.4,0)],.16,6,.1);b.pipe(cloth,[M(d0+3.1,-.7),at(u-6,d0+3.75,.05),at(u-11.6,d0+4.1,0)],.34,7,.2);line(at(u-12.3,d0+3.6,0),M(y2,-.2));line(at(u-9.4,y1+3.4,0),M(y2+.4,-.2))
   // An ensign at the peak, too heavy for the breeze.
   const q=(i:number,j:number):P3=>at(u-9.5-i*.62,y1+2.9-j*2-.16*i-.05*i*i*.5+.1*sin(i*1.7),.32*sin(i*1.5+j*.8));for(let i=0;i<5;i++){b.leaf(paint('canvas',i<2?0x2a3a5e:0xa03438),q(i,0),q(i+1,0),q(i+1,.5),q(i,.5));b.leaf(paint('canvas',0xa03438),q(i,.5),q(i+1,.5),q(i+1,1),q(i,1))}}
  // Shrouds and the ladders of rope in them.
  for(const e of [-1,1]){const foot=(i:number):P3=>at(u-.6-i*.95,rail((u-i)/L)-.1,e*(wide((u-i)/L)+.25)),head=(i:number)=>M(y1-.4,.25-.05*i),N=low?3:6;for(let i=0;i<N;i++)line(foot(i*5/(N-1)),head(i),.032)
   if(!low)for(let v=1;v<17;v++){const t=v/17.5,p=along(foot(0),head(0),t),q=along(foot(5),head(5),t);line(p,q,.014)}
   for(let i=0;i<(low?1:3);i++)line(at(u+.7-i*.8,y1,e*1.45),M(y2-.5,.6),.024);if(!low)for(let v=1;v<9;v++){const t=v/10;line(along(at(u+.7,y1,e*1.45),M(y2-.5,.6),t),along(at(u-.9,y1,e*1.45),M(y2-.5,.6),t),.012)}
   for(const y of [y2,y3-1.5])line(at(u-6.4,rail((u-6)/L)-.1,e*(wide((u-6)/L)+.2)),M(y,.5),.026)}
  // Stays run forward, each to the foot of the next mast or out along the bowsprit.
  const before=masts[m-1],to=(i:number):P3=>before?at(before[0]-.5,d0+[1,before[1]*.42,before[1]*.7][i],0):along(nose,tip,[.12,.62,.97][i]);[y1,y2,y3-1].forEach((y,i)=>{line(M(y,.5),to(i),.034);if(!m&&i<2){const p=to(i),q=M(y,.5);b.pipe(cloth,[along(p,q,.03),along(p,q,.1),along(p,q,.19)],.27,6,.12)}})
  // Bulbs go up over the mast heads for the week of the show.
  const next=masts[m+1],a:P3=M(y3+.1,.66),g:P3=next?at(next[0]+.66-(next[1])*.035,d0+next[1]+.1,0):at(-L-1,sea+7.2,0);const row=(p:P3,q:P3,n:number,drop:number)=>{for(let i=0;i<n;i++){const t=(i+.5)/n,v=along(p,q,t);lamp(k.glass,v[0],v[1]-drop*4*t*(1-t),v[2],.13,.15,.13)}};row(a,g,low?7:15,1.4);if(!m)row(tip,a,low?10:24,1.6)
 }
 // Lines to the quay, a gangway and fenders. She has lain here for forty years.
 for(const [u,w,p] of [[L-2,-B*.6,[x-6.5,.4,z+L+3]],[L-3,B*.5,[x+7,.3,z+L+7]],[-L+2,-B*.8,[x-6.4,.4,z-L-4]]] as [number,number,P3][]){const a=at(u,sea+5.4,w);b.pipe(rope,Array.from({length:7},(_,i)=>{const t=i/6,q=along(a,p,t);return [q[0],q[1]-1.5*4*t*(1-t)*.5,q[2]] as P3}),.06,4)}
}
// ---------------------------------------------------------------- the gates of the float bridges
// Freight came over the harbour on barges. These lifted the end of the rails up and down with the tide.
// Riveted legs, a house of ribbed iron for the winches on top, wheels, weights and a name in letters of a man's height.
export function transfer(k:Work,x:number,z:number,low:boolean){
 const {b}=k,M=paint('steel',0x2f3533),R=paint('steel',0x5d3a2c),S=paint('sheet',0x5a605c),Z=paint('sheet',0x6d4a3a),C=paint('concrete',0x9a9486),W=17.4
 b.slab(C,x+3,.35,z,13,.7,2*W+9,'b')
 for(const [j,o] of [[0,-W/2-1.6],[1,W/2+1.2]] as const){
  const h=j?22.6:24.2,zc=z+o,half=6.6,name=j?'TRANSFER No. 4':'EAST HARBOR R.R.';
  for(const t of [-1,1]){for(const d of [0,6.4])leg(b,M,x+d,zc+t*half,.7,h-6,1.15,low);for(let i=0;i<4;i++){const y=1.6+i*(h-8)/4,g=(h-8)/4;b.bar(M,[x,y,zc+t*half],[x+6.4,y+g,zc+t*half],.09,.2,false);b.bar(M,[x+6.4,y,zc+t*half],[x,y+g,zc+t*half],.09,.2,false);b.bar(M,[x,y+g,zc+t*half],[x+6.4,y+g,zc+t*half],.14,.26,false)}
   // The weight that balances the bridge hangs between the legs, as high as the tide is low.
   b.slab(C,x+3.2,7.6+j*3.1,zc+t*half,2.6,5.4,1.5);for(const e of [-.5,.5])b.pipe(black(),[[x+3.2+e,10.3+j*3.1,zc+t*half],[x+3.2+e,h-5.6,zc+t*half]],.05,4)}
  for(const d of [0,6.4]){girder(b,M,[x+d,h-7.7,zc-half],[x+d,h-7.7,zc+half],1.7,low,1.5);for(const t of [-1,1])b.bar(M,[x+d,h-12,zc+t*half],[x+d,h-7.7,zc+t*(half-4.2)],.16,.28,false)}
  // The house. Its iron was grey once, on the side of the weather it has gone brown.
  const f=new Face(b,x-.9,h-6,zc,-PI/2),w=half+1.7,H=4.7,rib=(g:Face,a:number,c:number,y1:number)=>{const n=low?6:round((c-a)/.5);for(let i=0;i<n;i++){const u=a+i*(c-a)/n,v=a+(i+1)*(c-a)/n,t=lot([u,j,c]),q=.72+.42*t;washed(b,t<.24?[q*1.15,q*.86,q*.72]:[q,q,q],()=>g.box(t<.16?Z:S,u,v,0,y1,-.1,i%2?.05:0,'k'))}}
  rib(f,-w,w,H);rib(new Face(b,x+3.2,h-6,zc-w,PI),-4.1,4.1,H);rib(new Face(b,x+3.2,h-6,zc+w,0),-4.1,4.1,H);rib(new Face(b,x+7.3,h-6,zc,PI/2),-w,w,H)
  // A stepped gable. A storm took the top step of one of them, and nobody sent for a man with a ladder.
  const top=j?0:1.2;f.box(S,-w*.62,w*.62,H,H+1.5,-.3,.05,'');if(top)f.box(S,-w*.26,w*.26,H+1.5,H+2.7,-.3,.05,'');else for(let i=0;i<7;i++)f.box(M,-w*.26+i*w*.0867-.05,-w*.26+i*w*.0867+.05,H+1.5,H+1.7+1.1*lot([i,j,31])**.6,-.2,-.1,'b');for(const [u0,u1,y] of [[-w-.2,-w*.62,H],[-w*.62-.1,-w*.26,H+1.5],[-w*.26-.1,w*.26+.1,H+1.5+top],[w*.26,w*.62+.1,H+1.5],[w*.62,w+.2,H]])f.box(R,u0,u1,y,y+.2,-.5,.28,'');b.quad(S,[x-.9,h-6+H,zc+w],[x+7.3,h-6+H,zc+w],[x+7.3,h-6+H,zc-w],[x-.9,h-6+H,zc-w])
  const p=k.print.face('gate'+j,900,150,(c2,cw,ch)=>{c2.fillStyle='#262b2a';c2.fillRect(0,0,cw,ch);c2.fillStyle='#d8cfb6';c2.textAlign='center';c2.textBaseline='middle';c2.font='800 128px "Barlow Condensed",sans-serif';c2.fillText(name,cw/2,ch*.54,cw-36);for(let i=0;i<1500;i++){const a=lot([i,1,j]),e=lot([i,2,j]);c2.fillStyle=`rgba(${i%3?'38,43,42':'96,58,40'},${.25+.6*lot([i,3,j])})`;c2.fillRect(a*cw,e*ch,2+7*lot([i,4,j]),1+3*lot([i,5,j]))}for(let i=0;i<26;i++){c2.fillStyle='rgba(92,54,36,.35)';c2.fillRect(lot([i,7,j])*cw,0,2+4*lot([i,8,j]),ch*(.3+.7*lot([i,9,j])))}})
  k.print.quad(f.at(-w+.5,1.3,.08),f.at(w-.5,1.3,.08),f.at(w-.5,3.95,.08),f.at(-w+.5,3.95,.08),p)
  // Windows of the winch man: one broken, one boarded up.
  if(!low)for(const [u,q] of [[-3.4,0],[3.6,1]]){f.box(black(),u-.7,u+.7,H+.25,H+1.25,.05,.09,'k');f.box(q?paint('timber',0x8a7558):paint('glass',0x39454a),u-.6,u+.6,H+.33,H+1.17,.09,.12,'k')}
  // Wheels under the house, and the cables that went down to the bridge.
  for(const t of [-1,1])for(const e of [-1.5,1.5]){const wy=h-6.9,wz=zc+t*(half-1.9)+e*.55,n=low?8:16;for(let i=0;i<n;i++){const [a0,a1]=[i,i+1].map(v=>v*2*PI/n),q=(a:number,r:number,d:number):P3=>[x-1.5+d,wy+r*sin(a),wz+r*cos(a)];b.leaf(R,q(a0,1.0,0),q(a1,1.0,0),q(a1,1.2,0),q(a0,1.2,0));b.quad(R,q(a0,1.2,-.12),q(a1,1.2,-.12),q(a1,1.2,.12),q(a0,1.2,.12));if(i%4===0)b.bar(R,q(a0,0,0),q(a0,1.05,0),.1,.1,false)}b.pipe(black(),[[x-1.5,wy,wz+1.15],[x-1.5,3.2,wz+1.15]],.045,4)}
  // A gallery round the house, a ladder up one leg, lamps in green tin shades.
  f.balustrade(M,-w-.9,w+.9,-.1,1.35,1,low,.45,2.2);f.box(paint('timber',0x6d5c48),-w-.9,w+.9,-.2,-.1,.02,1.45,'');for(let i=0;i<(low?14:40);i++)b.slab(M,x-.75,1.2+i*(h-7.6)/(low?14:40),zc-half-.05,.05,.04,.5,'b');for(const e of [-.25,.25])b.pipe(M,[[x-.75,.7,zc-half+e],[x-.75,h-5,zc-half+e]],.03,4)
  for(const t of [-.62,0,.62]){const q=f.at(w*t,H-.35,1.1);b.pipe(M,[f.at(w*t,H-.15,.1),f.at(w*t,H,.7),[q[0],q[1]+.2,q[2]]],.03,4);b.turn(paint('sheet',0x2d4a3f),q[0],q[2],[[.34,q[1]-.02],[.1,q[1]+.2],[0,q[1]+.22]],8);lamp(k.glass,q[0],q[1]-.05,q[2],.2,.16,.2)}
  lamp(k.glass,...f.at(j?-w*.55:0,H+1.85+(j?0:1.2),-.1),.18,.22,.18)
  // Weeds in the rust, gulls on the gable.
  if(!low)for(let i=0;i<5;i++){const u=(lot([i,j,8])-.5)*w*1.1,y=abs(u)<w*.26?H+1.7+top:abs(u)<w*.62?H+1.7:H+.2,q=f.at(u,y,-.1);b.turn(P.white(),q[0],q[2],[[0,q[1]],[.09,q[1]+.12],[.12,q[1]+.24],[.05,q[1]+.36],[.07,q[1]+.42],[0,q[1]+.5]],6)}
 }
}

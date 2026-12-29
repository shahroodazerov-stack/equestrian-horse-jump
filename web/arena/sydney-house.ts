// The house behind the stand at Horsley Park: bar and offices, a low building of the same split blocks as the stand under a flat
// roof of white sheet. Photograph 0009 looks over the seats at it: roller doors on the left, piers, a long hatch with dark shutters,
// a white cold store on the right, a small raised roof on top, and beside it a red container with its flap up. The map has the outline.
import type {Body,P3} from './body'
import {paint} from './surfaces'
import {roadAt} from './sydney-bank'

const {round,sin,floor,max}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
// It stands with its front to the ring, x from the ring outwards.
const X=82.1,DEEP=21.4,Z0=-5.6,LONG=11,H=3.55
export function house(b:Body,low:boolean){
 const Y=roadAt(90),stone=paint('stone',0xc3ad86),pier=paint('stone',0xd2bd95),cap=paint('concrete',0x8d877b),white=paint('sheet',0xdcdedb),trim=paint('steel',0xc9ccc9),dark=paint('render',0x17191b),grey=paint('steel',0x6d7476),zinc=paint('zinc',0xa9aeae),black=paint('steel',0x25282a)
 // A wall from p to q with its outer side on the left, laid block by block round what is let into it.
 type Hole=readonly [a:number,b:number,y0:number,y1:number]
 const wall=(p:readonly [number,number],q:readonly [number,number],holes:readonly Hole[],seed:number)=>{
  const l=Math.hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[-d[1],d[0]],at=(u:number,y:number,o=0):P3=>[p[0]+d[0]*u+n[0]*o,Y+y,p[1]+d[1]*u+n[1]*o]
  const course=low?H/3:.2,m=round(H/course),w=low?l:.8
  b.quad(paint('render',0x8c7c62),at(0,-.4,-.012),at(l,-.4,-.012),at(l,H,-.012),at(0,H,-.012))
  for(let j=0;j<m;j++){const y0=j*course,y1=y0+course,cut=holes.filter(h=>h[2]<y1-.02&&h[3]>y0+.02).sort((a,c)=>a[0]-c[0]);let u=0
   const lay=(a:number,c:number)=>{if(c-a<.03)return;const k=max(1,round((c-a)/w));for(let i=0;i<k;i++){const e=.82+.26*hash(i*3.1+j*7.7,seed+a),g=low?0:.007,r=low?0:.012*hash(i+j*1.7,seed),foot=j<2?.80:j>m-3?.93:1;b.hue=[e*foot,e*foot*(.985+.03*hash(j,i)),e*foot*.98];const x0=a+(c-a)*i/k+g,x1=a+(c-a)*(i+1)/k-g;b.quad(stone,at(x0,y0+g,r),at(x1,y0+g,r),at(x1,y1-g,r),at(x0,y1-g,r),[d[0],0,d[1]])}b.hue=undefined}
   for(const h of cut){lay(u,h[0]);u=max(u,h[1])}lay(u,l)}
  for(const [a,c,y0,y1] of holes){const r=.22;b.quad(dark,at(a,y0,-r),at(c,y0,-r),at(c,y1,-r),at(a,y1,-r));b.quad(cap,at(a,y0,-r),at(a,y0,0),at(a,y1,0),at(a,y1,-r));b.quad(cap,at(c,y0,0),at(c,y0,-r),at(c,y1,-r),at(c,y1,0));b.quad(cap,at(a,y1,0),at(c,y1,0),at(c,y1,-r),at(a,y1,-r));if(y0>.3)b.bar(cap,at(a-.05,y0-.04,.03),at(c+.05,y0-.04,.03),.09,.12)}
  return {at,l}
 }
 const shut=(at:(u:number,y:number,o?:number)=>P3,a:number,c:number,y0:number,y1:number,colour:number,o=-.12)=>{const m=paint('sheet',colour),n=low?1:round((y1-y0)/.1);for(let i=0;i<n;i++){const v=y0+(y1-y0)*i/n,e=y0+(y1-y0)*(i+1)/n,k=.94+.1*hash(i,a);b.hue=[k,k,k];b.quad(m,at(a,v,o),at(c,v,o),at(c,e,o+.022),at(a,e,o+.022),[1,0,0])}b.hue=undefined;if(!low){for(const u of [a,c])b.bar(grey,at(u,y0,o+.03),at(u,y1,o+.03),.05,.07,false);b.bar(grey,at(a,y1-.02,o+.05),at(c,y1-.02,o+.05),.20,.16)}}
 // The front to the ring: the middle stands out two metres before the wings.
 const left=wall([X+1.7,Z0],[X+1.7,Z0+1.1],[],3),mid=wall([X,Z0+1],[X,Z0+LONG-1.2],[[1.0,2.0,0,2.12],[2.65,6.75,1.0,2.62],[7.35,8.3,0,2.12]],5),right=wall([X+1.4,Z0+LONG-1.2],[X+1.4,Z0+LONG],[],7)
 wall([X+1.7,Z0+1.1],[X,Z0+1],[],8);wall([X,Z0+LONG-1.2],[X+1.4,Z0+LONG-1.2],[],9)
 const far=wall([X+DEEP,Z0],[X+1.7,Z0],[[3,4,0,2.12],[6,8.4,1.1,2.3],[12.2,15.4,0,2.75],[16.2,19.1,0,2.75]],11),near=wall([X+1.4,Z0+LONG],[X+DEEP,Z0+LONG],[[2,3.6,1.2,2.3],[5,6,0,2.12],[8.5,12.5,1.2,2.3],[15,16,0,2.12]],13);wall([X+DEEP,Z0+LONG],[X+DEEP,Z0],[[2,5,1.2,2.3]],15)
 void left;void right
 // Hatch of the bar: two shutters, the one on the right half up, a counter of steel and what stands behind it.
 const f=mid.at;shut(f,2.65,4.62,1.0,2.62,0x4b5358);shut(f,4.78,6.75,1.75,2.62,0x4b5358);b.bar(grey,f(4.7,1,-.1),f(4.7,2.62,-.1),.12,.12,false);b.bar(zinc,f(2.55,1.0,.16),f(6.85,1.0,.16),.05,.5)
 if(!low){for(let i=0;i<9;i++)b.slab(paint('render',[0xc9c4b6,0x7a2a22,0x2f4a63,0xd9b65a][i%4]),...f(4.95+.19*i,1.16+.03*hash(i,2),-.17),.07,.24+.07*hash(i,4),.09);b.slab(paint('fibre',0xf2efe2),...f(5.8,1.66,-.16),.05,.12,1.5)
  // A price board, a lamp over the hatch, cable, tap with a hose.
  b.slab(black,...f(6.98,1.75,.02),.04,.9,.36);for(let i=0;i<7;i++)b.slab(paint('render',0xe8e6dc),...f(6.98-.03*hash(i,1),2.08-.1*i,.043),.006,.022,.18+.1*hash(i,6))
  for(const u of [2.3,7.05]){b.bar(black,f(u,2.86,.02),f(u,2.90,.26),.03,.03);b.pipe(black,[f(u,2.92,.26),f(u,2.80,.28)],.05,7,.11)}b.pipe(grey,[f(.45,H,.05),f(.45,2.4,.05),f(.45,2.4,.05)],.018,4);b.slab(paint('steel',0xbfc2bf),...f(.45,2.2,.09),.14,.42,.30)}
 for(const [a,c,k] of [[1,2,0x37505a],[7.35,8.3,0x37505a]] as const){b.quad(paint('steel',k),f(a+.05,.02,-.14),f(c-.05,.02,-.14),f(c-.05,2.07,-.14),f(a+.05,2.07,-.14));for(const u of [a,c])b.bar(trim,f(u,0,-.08),f(u,2.12,-.08),.07,.1,false);b.bar(trim,f(a,2.12,-.08),f(c,2.12,-.08),.07,.1);b.slab(zinc,...f(c-.14,1.03,-.10),.05,.14,.05);if(!low){b.quad(paint('glass',0x2a3438),f(a+.22,1.3,-.135),f(c-.3,1.3,-.135),f(c-.3,1.86,-.135),f(a+.22,1.86,-.135));b.quad(paint('render',0xe9e7de),f(a+.3,.98,-.133),f(a+.62,.98,-.133),f(a+.62,1.2,-.133),f(a+.3,1.2,-.133))}}
 // Piers stand before the wall between the openings.
 for(const u of [.2,2.32,7.02,8.6]){const o=.17,p=f(u,0,o/2);for(let j=0,m=low?1:17;j<m;j++){const k=.86+.22*hash(j,u);b.hue=[k,k,k*.98];b.slab(pier,p[0],Y+H*(j+.5)/m,p[2],o+.02,H/m-(low?0:.012),.40,'tb')}b.hue=undefined}
 // Windows and roller doors round the sides: panes with a frame, some with a blind.
 const panes=(at:(u:number,y:number,o?:number)=>P3,a:number,c:number,y0:number,y1:number,seed:number)=>{const n=max(1,round((c-a)/.95));b.quad(paint('glass',0x26302f),at(a,y0,-.16),at(c,y0,-.16),at(c,y1,-.16),at(a,y1,-.16));for(let i=0;i<=n;i++)b.bar(trim,at(a+(c-a)*i/n,y0,-.13),at(a+(c-a)*i/n,y1,-.13),.05,.06,false);for(const y of [y0,y1])b.bar(trim,at(a,y,-.13),at(c,y,-.13),.05,.06);if(!low)for(let i=0;i<n;i++){const k=hash(i,seed);if(k<.6)b.quad(paint('canvas',0xcfc7b2),at(a+(c-a)*i/n+.04,y1-(y1-y0)*(.25+.6*k),-.15),at(a+(c-a)*(i+1)/n-.04,y1-(y1-y0)*(.25+.6*k),-.15),at(a+(c-a)*(i+1)/n-.04,y1,-.15),at(a+(c-a)*i/n+.04,y1,-.15))}}
 panes(far.at,6,8.4,1.1,2.3,1);shut(far.at,12.2,15.4,0,2.75,0xb9bdbb);shut(far.at,16.2,19.1,0,2.75,0xaeb3b1);panes(near.at,2,3.6,1.2,2.3,2);panes(near.at,8.5,12.5,1.2,2.3,3)
 for(const [w,a] of [[far.at,3],[near.at,5],[near.at,15]] as const){b.quad(paint('steel',0x37505a),w(a+.04,.02,-.14),w(a+.96,.02,-.14),w(a+.96,2.08,-.14),w(a+.04,2.08,-.14));b.slab(zinc,...w(a+.84,1.03,-.11),.06,.14,.06)}
 // The roof: ribbed sheet with a fall to the back, a deep white edge, gutters, pipes down.
 const e=.55,A=X-.75,B=X+DEEP+e,C=Z0-e,D=Z0+LONG+e,y=Y+H,rib=low?0:44
 b.quad(paint('render',0xbdbab0),[A,y+.02,C],[B,y+.02,C],[B,y+.02,D],[A,y+.02,D],[1,0,0])
 b.quad(white,[A,y+.42,D],[B,y+.20,D],[B,y+.20,C],[A,y+.42,C],[1,0,0]);for(let i=0;i<=rib;i++){const z=C+(D-C)*i/max(1,rib);if(rib)b.bar(white,[A+.06,y+.435,z],[B-.06,y+.215,z],.03,.045,false)}
 b.bar(trim,[A,y+.22,C],[A,y+.22,D],.46,.05);b.bar(zinc,[A-.07,y+.33,C-.02],[A-.07,y+.33,D+.02],.13,.13);for(const z of [C,D])b.quad(trim,...(z===C?[[B,y,z],[A,y,z],[A,y+.45,z],[B,y+.23,z]]:[[A,y,z],[B,y,z],[B,y+.23,z],[A,y+.45,z]]) as [P3,P3,P3,P3]);b.quad(trim,[B,y,D],[B,y,C],[B,y+.23,C],[B,y+.23,D])
 if(!low)for(const z of [Z0+1.15,Z0+LONG-1.35])b.pipe(paint('steel',0xcfd1cc),[[A-.07,y+.27,z],[A-.07,y+.1,z],[X-.07,y-.25,z],[X-.07,Y+.1,z]],.045,6)
 // The raised roof over the hall behind, tilted to the ring, a strip of glass under it; machines, vents, a dish, the mast.
 const u0=Z0+2.0,u1=Z0+6.0,P=X+3.2,Q=X+9.4;b.quad(paint('glass',0x394a50),[P,y+.36,u0],[P,y+.36,u1],[P,y+.92,u1],[P,y+.92,u0]);for(let i=0;i<=4;i++){const z=u0+(u1-u0)*i/4;b.bar(trim,[P-.02,y+.36,z],[P-.02,y+.92,z],.06,.06,false)}
 for(const [z,k] of [[u0,0],[u1,1]] as const)b.quad(white,...(k?[[P,y+.3,z],[Q,y+.2,z],[Q,y+.45,z],[P,y+.94,z]]:[[Q,y+.2,z],[P,y+.3,z],[P,y+.94,z],[Q,y+.45,z]]) as [P3,P3,P3,P3])
 b.quad(paint('sheet',0x8b9294),[P-.55,y+1.03,u1+.35],[Q+.2,y+.48,u1+.35],[Q+.2,y+.48,u0-.35],[P-.55,y+1.03,u0-.35],[1,0,0]);b.quad(paint('render',0xc9c7be),[P-.55,y+.98,u0-.35],[Q+.2,y+.43,u0-.35],[Q+.2,y+.43,u1+.35],[P-.55,y+.98,u1+.35],[1,0,0]);b.bar(trim,[P-.55,y+1.0,u0-.35],[P-.55,y+1.0,u1+.35],.11,.04)
 for(const [x,z,w,h,l] of [[X+5.2,Z0+8.3,1.0,.95,1.5],[X+7.4,Z0+8.5,.85,.75,.85],[X+13.5,Z0+3.2,1.5,1.1,1.5]] as const){const g=y+.36-.01*(x-X);b.slab(zinc,x,g+.1+h/2,z,w,h,l);for(const s of [-1,1])b.bar(black,[x+s*w*.38,g+.03,z-l*.6],[x+s*w*.38,g+.03,z+l*.6],.08,.08);if(!low){for(let i=0;i<7;i++)b.slab(grey,x-w/2-.01,g+.2+(h-.2)*i/7,z,.02,.03,l*.86,'r');b.pipe(black,[[x,g+.1+h,z],[x,g+.17+h,z]],w*.34,10,w*.34,true);b.pipe(paint('steel',0xd9d9d2),[[x+w*.5,g+.3,z],[x+w*.5+.6,g+.2,z],[x+w*.5+.6,g-.05,z]],.04,5)}}
 if(!low){for(const [x,z] of [[X+1.2,Z0+9.6],[X+10.8,Z0+7.4],[X+16,Z0+6]] as const){b.pipe(zinc,[[x,y+.2,z],[x,y+.85,z]],.08,7);b.pipe(zinc,[[x,y+.85,z],[x,y+.93,z],[x,y+1.05,z]],.17,7,.03)}b.pipe(paint('sheet',0xe1e2de),[[X+2,y+1.0,Z0+10.2],[X+1.92,y+1.06,Z0+10.1],[X+1.75,y+1.18,Z0+9.95]],.08,11,.42);b.pipe(zinc,[[X+2.05,y+.3,Z0+10.25],[X+2.05,y+1.0,Z0+10.22]],.03,5)}
 {const x=X+11.8,z=Z0+1.4;b.pipe(zinc,[[x,y+.2,z],[x,y+4.4,z]],.035,low?3:6,.025);if(!low){b.bar(zinc,[x,y+3.9,z-.6],[x,y+3.9,z+.6],.025,.025);for(let i=0;i<6;i++)b.bar(zinc,[x-.28+.02*i,y+3.9,z-.5+.2*i],[x+.28-.02*i,y+3.9,z-.5+.2*i],.012,.012)}}
 // ---- at its corners: the white cold store, the red container with its flap up, bins, tables, stacked chairs
 const box=(x0:number,x1:number,z0:number,z1:number,h:number,colour:number,rust:number)=>{const m=paint('steel',colour),n=low?1:round((z1-z0)/.28),y0=Y+.16;b.slab(m,(x0+x1)/2,y0+h/2,(z0+z1)/2,x1-x0-.06,h,z1-z0-.06,'b');if(!low){for(let i=0;i<n;i++){const z=z0+.1+(z1-z0-.2)*(i+.5)/n,k=.9+.16*hash(i,rust);b.hue=[k,k,k];b.slab(m,x0,y0+h/2,z,.05,h-.26,(z1-z0)/n*.55,'tb');b.hue=undefined}const k=round((x1-x0)/.28);for(const z of [z0,z1])for(let i=0;i<k;i++)b.slab(m,x0+.1+(x1-x0-.2)*(i+.5)/k,y0+h/2,z,(x1-x0)/k*.55,h-.26,.05,'tb')}
  for(const x of [x0,x1])for(const z of [z0,z1])b.slab(m,x,y0+h/2,z,.13,h,.13,'b');for(const v of [y0+.07,y0+h-.05]){for(const x of [x0,x1])b.bar(m,[x,v,z0],[x,v,z1],.13,.09);for(const z of [z0,z1])b.bar(m,[x0,v,z],[x1,v,z],.13,.09)}}
 box(X+.1,X+1.35,Z0+LONG-1.05,Z0+LONG+.9,2.25,0xd3d7d8,.4);if(!low){const x=X+.06,z=Z0+LONG-.1;b.quad(paint('steel',0xe2e5e5),[x,Y+.3,z-.55],[x,Y+.3,z+.55],[x,Y+2.2,z+.55],[x,Y+2.2,z-.55]);b.bar(zinc,[x-.04,Y+1.1,z+.42],[x-.04,Y+1.5,z+.42],.04,.05)}
 {const x=X+2.6,z0=Z0-6.7,z1=Z0-.7,red=paint('steel',0x9e3226),y0=Y+.16;box(x,x+2.44,z0,z1,2.59,0x9e3226,.7);const a=z0+1.1,c=z1-1.5;b.quad(dark,[x-.04,y0+1.02,a],[x-.04,y0+1.02,c],[x-.04,y0+2.2,c],[x-.04,y0+2.2,a]);b.quad(red,[x-1.15,y0+2.42,c],[x-.03,y0+2.22,c],[x-.03,y0+2.22,a],[x-1.15,y0+2.42,a],[0,0,1]);b.quad(red,[x-1.15,y0+2.39,a],[x-.03,y0+2.19,a],[x-.03,y0+2.19,c],[x-1.15,y0+2.39,c],[0,0,1]);b.bar(zinc,[x-.17,y0+1.0,a],[x-.17,y0+1.0,c],.04,.36)
  for(const z of [a+.06,c-.06])b.pipe(zinc,[[x-.04,y0+1.5,z],[x-.95,y0+2.36,z]],.018,4);if(!low){for(let i=0;i<4;i++)b.slab(paint('render',[0xd8d2c0,0x39424a,0xb98d3a,0xe5e3da][i]),x-.12,y0+1.14,a+.35+.8*i,.22,.22+.1*hash(i,1),.3,'b');b.slab(paint('render',0xf0eee6),x-.02,y0+1.6,c+.55,.03,.95,.62);for(let i=0;i<8;i++)b.slab(dark,x-.04,y0+1.98-.1*i,c+.5+.04*hash(i,3),.01,.024,.26+.2*hash(i,9))}}
 for(const [z,k] of [[Z0+1.6,0x2c5b3c],[Z0+2.2,0x9c2f2a],[Z0+9.5,0x3a3f41]] as const){b.slab(paint('fibre',k),X-.55,Y+.5,z,.56,.94,.52,'b');b.slab(paint('fibre',0xc9a332),X-.55,Y+1.0,z,.62,.07,.58,'');if(!low)for(const s of [-1,1])b.pipe(black,[[X-.3,Y+.1,z+s*.2],[X-.3,Y+.1,z+s*.27]],.1,8,.1,true)}
}

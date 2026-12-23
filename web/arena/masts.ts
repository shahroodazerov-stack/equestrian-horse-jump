// The lamps of the show grounds: twelve kinds, named in identity.ts. A mast is
// built once, facing +z, and set down as often as needed. All masts of a venue
// take two draw calls, one for the steel and one for the glass.
//
//   for(const [x,z] of masts(site))mast(tower,site,x,z,{lit:c.night,low})
import * as T from 'three'
import {group} from '../mesh'
import {identity,type Mast} from './identity'
import {Body,along,type P3} from './body'
import {paint,settle,structure} from './surfaces'

const {sin,cos,PI,round,max,min,hypot,atan2}=Math
type Kind=Exclude<Mast,'none'>
// ---------------------------------------------------------------- glass
// Lamp faces: a bright heart, a rim that stays below white, so the lens blooms and the form survives.
class Glass{
 p:number[]=[];n:number[]=[];c:number[]=[]
 disc(o:P3,n:P3,r:number,tint:P3=[1,1,1],sides=12,squash=1){
  const l=hypot(...n),N=n.map(v=>v/l) as unknown as P3,h=hypot(N[0],N[2])||1,U:P3=[N[2]/h,0,-N[0]/h],V:P3=[N[1]*U[2]-N[2]*U[1],N[2]*U[0]-N[0]*U[2],N[0]*U[1]-N[1]*U[0]]
  const at=(a:number,k:number):P3=>[0,1,2].map(i=>o[i]+r*k*(cos(a)*U[i]+squash*sin(a)*V[i])-(1-k)*.1*r*N[i]) as unknown as P3,push=(q:P3,k:number)=>{this.p.push(...q);this.n.push(...N);this.c.push(...tint.map(v=>v*k))}
  for(let i=0;i<sides;i++){const a=2*PI*i/sides,b=2*PI*(i+1)/sides,A=at(a,.55),B=at(b,.55),C=at(a,1),D=at(b,1);push(at(0,0),1);push(A,.42);push(B,.42);push(A,.42);push(C,.07);push(D,.07);push(A,.42);push(D,.07);push(B,.42)}
 }
 ball(o:P3,r:number,tint:P3=[1,1,1],n=14,m=9,tall=1){
  const q=(i:number,j:number):P3=>{const a=2*PI*i/n,e=PI*j/m-PI/2;return [cos(e)*sin(a),sin(e),cos(e)*cos(a)]}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++)for(const [a,b] of [[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]]){const v=q(a,b);this.p.push(o[0]+r*v[0],o[1]+r*tall*v[1],o[2]+r*v[2]);this.n.push(...v);this.c.push(...tint.map(k=>k*.3))}
 }
 pane(a:P3,b:P3,c:P3,d:P3,tint:P3=[1,1,1],k=.3){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1;for(const q of [a,b,c,a,c,d]){this.p.push(...q);this.n.push(n[0]/l,n[1]/l,n[2]/l);this.c.push(...tint.map(w=>w*k))}}
}
function lampGlass(lit:boolean){
 // By day a lamp is a dark dish that catches the sky. Lit it is far brighter than paper.
 const m=new T.MeshStandardMaterial({color:lit?0x8d8a80:0xbac4c8,vertexColors:false,roughness:.16,metalness:.1,emissive:0xffffff})
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 heart;varying vec3 vHeart;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHeart=heart;')
  s.fragmentShader='varying vec3 vHeart;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',lit?'totalEmissiveRadiance=vHeart*vHeart*22.+vHeart*2.2;':'diffuseColor.rgb*=.35+.65*min(vec3(1.),vHeart*2.4);totalEmissiveRadiance=vec3(0.);')
 }
 m.customProgramCacheKey=()=>'mast-glass'+lit;return m
}

// ---------------------------------------------------------------- parts
const white=()=>paint('steel',0xf1f0ea),zinc=()=>paint('zinc',0xc2c9cc),iron=()=>paint('steel',0x1b1f20),dark=()=>paint('steel',0x363d42)
// A frame of flood lamps, leaning towards the ring. y is its middle.
function rack(b:Body,g:Glass,y:number,z:number,cols:number,rows:number,o:{w?:number,h?:number,lean?:number,r?:number,steel?:T.MeshStandardMaterial,low:boolean,tint?:P3}){
 const w=o.w??.92,h=o.h??.86,a=o.lean??.42,r=o.r??.34,s=o.steel??zinc(),at=(u:number,v:number,d=0):P3=>[u,y+v*cos(a)-d*sin(a),z+v*sin(a)+d*cos(a)],W=cols*w/2,H=rows*h/2,n:P3=[0,-sin(a),cos(a)]
 for(let j=0;j<rows;j++)b.bar(s,at(-W,(j-(rows-1)/2)*h,-.2),at(W,(j-(rows-1)/2)*h,-.2),.09,.09)
 for(const u of [-W*.62,W*.62,...(cols>5?[0]:[])])b.bar(s,at(u,-H-.1,-.3),at(u,H+.05,-.3),.11,.11)
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const u=(i-(cols-1)/2)*w,v=(j-(rows-1)/2)*h
  // A drum with cooling ribs behind the glass, a hood above it.
  if(o.low)b.bar(dark(),at(u,v,-.2),at(u,v,.06),r*1.7,r*1.7);else{b.pipe(dark(),[at(u,v,-.22),at(u,v,-.12),at(u,v,.07)],r*.72,10,r*1.04,true);b.bar(dark(),at(u-r*.9,v+r*1.02,.2),at(u+r*.9,v+r*1.02,.2),.34,.02);b.bar(s,at(u,v-r-.04,-.05),at(u,v-r-.1,-.2),.05,.05)}
  g.disc(at(u,v,.085),n,r,o.tint,o.low?8:14)
 }
 return {W,H,at}
}
// The maintenance deck behind a rack.
function deck(b:Body,y:number,z:number,w:number,d:number,low:boolean){
 b.slab(zinc(),0,y,z,w,.06,d);if(low)return
 for(const [x0,z0,x1,z1] of [[-w/2,z-d/2,w/2,z-d/2],[-w/2,z-d/2,-w/2,z+d/2],[w/2,z-d/2,w/2,z+d/2]]){for(const h of [.55,1.05])b.pipe(zinc(),[[x0,y+h,z0],[x1,y+h,z1]],.02,5);const n=max(1,round(hypot(x1-x0,z1-z0)/1.4));for(let i=0;i<=n;i++){const p=along([x0,y,z0],[x1,y,z1],i/n);b.pipe(zinc(),[p,[p[0],p[1]+1.05,p[2]]],.02,5)}}
}
function ladder(b:Body,r:(y:number)=>number,y0:number,y1:number,low:boolean){
 if(low)return
 for(const s of [-1,1])b.pipe(zinc(),[[s*.2,y0,-r(y0)-.16],[s*.2,y1,-r(y1)-.16]],.018,4)
 for(let y=y0;y<y1;y+=.6)b.bar(zinc(),[-.2,y,-r(y)-.16],[.2,y,-r(y)-.16],.025,.025,false)
 for(let y=y0;y<y1;y+=4)b.slab(zinc(),0,y,-r(y)-.08,.46,.05,.16)
}
const plinth=(b:Body,w:number,h:number)=>{b.slab(paint('concrete',0xbeb9ad),0,h/2,0,w,h,w,'b');b.slab(zinc(),0,h+.02,0,w*.62,.04,w*.62,'b')}
// Four legs that lean together, with a lattice on every side.
function tower(b:Body,y0:number,y1:number,w0:number,w1:number,n:number,m:T.MeshStandardMaterial,t:number,low:boolean,round_=true){
 const w=(y:number)=>w0+(w1-w0)*(y-y0)/(y1-y0),q=(i:number,y:number):P3=>{const s=w(y)/2,[a,c]=[[-1,-1],[1,-1],[1,1],[-1,1]][i%4];return [a*s,y,c*s]},ys=Array.from({length:n+1},(_,i)=>y0+(y1-y0)*(1-Math.pow(1-i/n,1.25))),leg=(a:P3,c:P3,r:number)=>round_?b.pipe(m,[a,c],r,low?4:7):b.bar(m,a,c,r*2,r*2,false)
 for(let i=0;i<4;i++){leg(q(i,y0),q(i,y1),t);for(let k=0;k<n;k++){const a=q(i,ys[k]),c=q(i+1,ys[k]),d=q(i,ys[k+1]),e=q(i+1,ys[k+1]);leg(d,e,t*.5);if(low)leg(a,e,t*.45);else{leg(a,e,t*.42);leg(c,d,t*.42)}}}
 return w
}
type Make=(b:Body,g:Glass,low:boolean,ink:number[])=>void
const kinds:Record<Kind,Make>={
 // Athens: a galvanised lattice, a wide bank of lamps, a deck to reach them.
 lattice(b,g,low){plinth(b,2.6,.4);tower(b,.4,24,2,.95,low?7:12,zinc(),.085,low);const k=rack(b,g,26.2,.55,6,4,{low});deck(b,24.05,-.35,5.2,1.3,low);for(const s of [-1,1]){b.pipe(zinc(),[[s*.45,24,-.4],k.at(s*1.7,.9,-.3)],.06,6);b.pipe(zinc(),[[s*.45,24,.4],k.at(s*1.7,-1.2,-.3)],.06,6)}ladder(b,y=>1-.021*y,1,24,low)},
 // Aachen: one pale blue tube, higher than every roof, darker towards the ground.
 tube(b,g,low){
  const H=38,r=(y:number)=>.52-.2*y/H,c=new T.Color(),a=new T.Color(0x7fb2dc),d=new T.Color(0xe6eef1);plinth(b,2.4,.5)
  b.turn(paint('steel',0xffffff),0,0,Array.from({length:low?9:30},(_,i,)=>{const y=.5+(H-.5)*i/((low?9:30)-1);return [r(y),y]}),low?10:22,[0,1,0],(_a,y)=>c.copy(a).lerp(d,min(1,max(0,(y-4)/30))**.8).toArray())
  for(const y of [.55,13,25.5,37.7])b.turn(paint('steel',0xdfe8ec),0,0,[[r(y),y-.16],[r(y)+.07,y-.14],[r(y)+.07,y+.14],[r(y),y+.16]],low?10:22)
  b.slab(paint('steel',0x9ec3e0),0,1.9,.46,.62,1.5,.1,'k');ladder(b,r,3,H-.4,low)
  const k=rack(b,g,H+2.3,.25,5,4,{low,w:1,h:1,r:.38,lean:.5,steel:white()});deck(b,H+.05,-.45,4.6,1.4,low);for(const s of [-1,1])b.pipe(white(),[[0,H-1.6,0],k.at(s*1.5,-1.5,-.3)],.09,6);b.pipe(white(),[[0,H,0],k.at(0,.6,-.34)],.16,8);b.pipe(iron(),[[0,H+4.4,-.7],[0,H+6.2,-.7]],.03,5)
 },
 // Calgary, Sydney: a round trunk, braces and iron shoes, a lantern box under a small roof.
 timber(b,g,low){
  const oak=paint('timber',0x8a6242),y=11;b.slab(paint('stone',0xb3a68f),0,.35,0,1.1,.7,1.1,'b');b.slab(iron(),0,.95,0,.5,.55,.5);b.bar(oak,[0,.7,0],[0,y+1.6,0],.36,.36)
  for(const s of [-1,1]){b.bar(oak,[0,y,0],[s*2.1,y,0],.2,.26);b.bar(oak,[0,y-1.7,0],[s*1.5,y-.1,0],.16,.16);b.slab(iron(),s*2.12,y,0,.05,.32,.26)
   const x=s*1.75;b.pipe(iron(),[[x,y-.1,0],[x,y-.5,0]],.025,5);b.turn(iron(),x,0,[[.05,y-.45],[.46,y-.72],[.46,y-.78]],low?6:4);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;b.pipe(iron(),[[x+.4*sin(a),y-.76,.4*cos(a)],[x+.3*sin(a),y-1.55,.3*cos(a)]],.022,4)}b.slab(iron(),x,y-1.58,0,.48,.05,.48);g.ball([x,y-1.16,0],.21,[1,.82,.55],low?8:12,low?5:8,1.3)}
  for(const s of [-1,1])b.quad(paint('timber',0x5e4634),...(s>0?[[-1.0,y+1.5,.8],[1.0,y+1.5,.8],[1.0,y+2.2,0],[-1.0,y+2.2,0]]:[[1.0,y+1.5,-.8],[-1.0,y+1.5,-.8],[-1.0,y+2.2,0],[1.0,y+2.2,0]]) as [P3,P3,P3,P3])
 },
 // Dublin: a slim black column with five globes, like the streets outside.
 globe(b,g,low){
  const m=iron();b.turn(m,0,0,[[.3,0],[.3,.12],[.24,.2],[.2,.55],[.24,.62],[.13,.75],[.085,1.2],[.065,3.5],[.1,3.55],[.1,3.66],[.05,3.75],[.05,4.25],[.09,4.3],[.02,4.4]],low?8:16)
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4,q=(r:number,y:number):P3=>[r*sin(a),y,r*cos(a)];b.pipe(m,[q(.05,3.4),q(.24,3.3),q(.44,3.42),q(.5,3.62),q(.5,3.75)],.026,low?4:7);b.turn(m,.5*sin(a),.5*cos(a),[[.03,3.72],[.1,3.78],[.1,3.82],[.04,3.84]],low?6:10);g.ball([.5*sin(a),4,.5*cos(a)],.175,[1,.88,.68],low?8:14,low?5:9)}
  g.ball([0,4.6,0],.22,[1,.88,.68],low?8:14,low?5:9)
 },
 // Monaco: a ship's mast with yard, crosstrees and stays, lamps along the yard.
 yard(b,g,low){
  const m=white(),wood=paint('timber',0xa9713d);plinth(b,1.6,.3);b.pipe(m,[[0,.3,0],[0,12,0],[0,20,0]],.2,low?8:14,.11);b.pipe(wood,[[0,19.4,0],[0,24,0]],.09,8,.03);b.turn(paint('steel',0xd9b45c),0,0,[[0,23.95],[.1,24.02],[.1,24.12],[0,24.2]],8)
  for(const [y,w] of [[17.2,3.2],[11,1.6]])b.pipe(y>15?wood:m,[[-w,y,.05],[w,y,.05]],.07,8)
  for(const s of [-1,1]){b.pipe(iron(),[[s*3.1,17.2,.05],[0,22.8,0]],.012,4);b.pipe(iron(),[[0,19.4,0],[s*1.55,11,.05],[s*2.4,.2,-.5]],.014,4);b.pipe(iron(),[[0,19.6,0],[s*2.4,.2,-1.6]],.012,4);b.slab(m,s*2.4,.14,-1.05,.3,.28,1.6,'b')}
  for(const u of [-2.7,-1.6,1.6,2.7]){b.pipe(dark(),[[u,16.95,-.06],[u,16.72,.2],[u,16.62,.32]],.2,low?6:10,.3,true);g.disc([u,16.61,.335],[0,-.42,.9],.29,[1,.95,.85],low?8:14)}
  b.pipe(m,[[-.7,8.2,.02],[.7,8.2,.02]],.03,5)
 },
 // Wellington: tall and white, a double cross-arm.
 white(b,g,low){plinth(b,2,.45);const r=(y:number)=>.36-.0085*y;b.turn(white(),0,0,[[r(0)+.02,.45],[r(9),9],[r(18),18],[r(26),26]],low?8:16);for(const y of [9,18])b.turn(white(),0,0,[[r(y),y-.12],[r(y)+.05,y-.1],[r(y)+.05,y+.1],[r(y),y+.12]],low?8:16);rack(b,g,26.4,.4,6,2,{low,steel:white(),h:1});rack(b,g,23.6,.4,4,1,{low,steel:white()});deck(b,24.55,-.3,4.4,1.1,low);ladder(b,r,3,24.5,low)},
 // New York: riveted angles, painted like a bridge.
 pylon(b,g,low){
  const m=paint('steel',0x5b6a63);b.slab(paint('stone',0x9c968a),0,.6,0,3.4,1.2,3.4,'b');const w=tower(b,1.2,21,2.8,1.2,low?6:9,m,.11,low,false)
  if(!low)for(let i=0;i<4;i++)for(let y=1.6;y<20.5;y+=1.15){const s=w(y)/2,[a,c]=[[-1,-1],[1,-1],[1,1],[-1,1]][i];b.slab(m,a*s,y,c*s,.3,.42,.3,'tb');for(const v of [-.12,.12])b.slab(paint('steel',0x74837b),a*s,y+v,c*(s+.155),.05,.05,.02);}
  b.slab(m,0,21.1,0,2.2,.24,2.2);rack(b,g,22.9,.5,5,3,{low,steel:m});for(const s of [-1,1])b.bar(m,[s*.6,21.2,-.5],[s*1.2,22.6,.1],.12,.12);deck(b,21.25,-.5,4,1.4,low)
 },
 // Tokyo: a needle with four small lamps, one above the other.
 slim(b,g,low){b.slab(paint('concrete',0xd2cfc6),0,.12,0,.9,.24,.9,'b');b.pipe(white(),[[0,.2,0],[0,9,0],[0,18,0]],.11,low?6:12,.05);for(let i=0;i<4;i++){const y=17.3-i*.72;b.bar(white(),[0,y,0],[0,y-.04,.55],.05,.05);b.slab(white(),0,y-.09,.62,.46,.07,.3);g.disc([0,y-.13,.63],[0,-1,.25],.17,[1,.96,.88],low?8:12)}},
 // La Baule: a flagpole in blue and white bands, a brass ball, a lamp in a hood.
 banded(b,g,low,ink){
  const n=9,H=11;b.slab(paint('render',0xf4f1e8),0,.35,0,.95,.7,.95,'b');for(let i=0;i<n;i++)b.pipe(paint('steel',i%2?ink[0]:0xf7f5ee),[[0,.7+(H-.7)*i/n,0],[0,.7+(H-.7)*(i+1)/n,0]],.12-.007*i,low?7:14,.12-.007*(i+1));b.turn(paint('steel',0xd9b45c),0,0,[[0,H],[.13,H+.08],[.17,H+.2],[.1,H+.33],[0,H+.37]],low?6:12)
  b.pipe(white(),[[0,H-1.6,0],[0,H-1.3,.4],[0,H-1.35,.75]],.03,6);b.turn(white(),0,.75,[[.07,H-1.35],[.3,H-1.55],[.3,H-1.6]],low?7:14);b.turn(white(),0,.75,[[.3,H-1.6],[.02,H-1.42]],low?7:14);g.ball([0,H-1.62,.75],.13,[1,.86,.62],low?8:12,low?5:8)
 },
 // Rotterdam: an orange streamer on a tapering pole, lamps in the crook.
 pennant(b,g,low,ink){
  b.slab(zinc(),0,.06,0,.6,.12,.6,'b');b.pipe(white(),[[0,.1,0],[0,6,0],[0,10.5,0]],.09,low?6:12,.035);const N=low?4:9,cloth=paint('canvas',ink[2]);for(let i=0;i<N;i++){const t0=i/N,t1=(i+1)/N,z=(t:number)=>.16*sin(t*7)*t,h=(t:number)=>.55*(1-t*.86),y=(t:number)=>9.8-.32*t*t;b.leaf(cloth,[.05+3*t0,y(t0)-h(t0),z(t0)],[.05+3*t1,y(t1)-h(t1),z(t1)],[.05+3*t1,y(t1)+h(t1),z(t1)],[.05+3*t0,y(t0)+h(t0),z(t0)],[1,0,0])}
  b.pipe(white(),[[0,5,0],[0,5.3,.35],[0,5.15,.72]],.028,6);b.turn(white(),0,.75,[[.05,5.2],[.26,5.02],[.26,4.97]],low?7:14);g.disc([0,4.98,.75],[0,-1,.02],.24,[1,.9,.7],low?8:14)
 },
 // Barcelona, London: wrought iron, a crown of leaves, four glazed lanterns.
 'iron-lamp'(b,g,low){
  const m=iron();b.turn(paint('stone',0xb7ad9b),0,0,[[.5,0],[.5,.3],[.42,.4],[.42,.75],[.34,.85],[.1,.86]],low?6:8);b.turn(m,0,0,[[.2,.85],[.22,1],[.12,1.15],[.1,1.5],[.14,1.6],[.09,1.7],[.065,3.9],[.12,4],[.12,4.1],[.05,4.2],[.04,5.2],[.02,5.6]],low?8:14)
  for(let i=0;i<4;i++){const a=i*PI/2,q=(r:number,y:number):P3=>[r*sin(a),y,r*cos(a)],x=.72*sin(a),z=.72*cos(a);b.pipe(m,[q(.05,3.6),q(.3,3.55),q(.55,3.75),q(.72,4.1)],.028,low?4:7);b.pipe(m,[q(.4,3.62),q(.52,3.4),q(.4,3.26),q(.3,3.36),q(.37,3.45)],.016,low?4:6);b.turn(m,x,z,[[.02,4.05],[.13,4.12],[.13,4.16]],6);b.turn(m,x,z,[[.23,4.62],[.25,4.66],[.06,4.84],[.03,4.92],[0,4.98]],6);for(let k=0;k<6;k++){const e=k*PI/3,s=(r:number,y:number,o=0):P3=>[x+r*sin(e+o),y,z+r*cos(e+o)];b.pipe(m,[s(.13,4.15),s(.22,4.64)],.01,4);g.pane(s(.125,4.16),s(.125,4.16,PI/3),s(.212,4.63,PI/3),s(.212,4.63),[1,.80,.52],.24)}g.ball([x,4.36,z],.06,[1,.85,.6],7,5,1.5)}
 },
 // A plain post with one lantern on a hook, for paths and small rings.
 lantern(b,g,low,ink){
  const m=paint('steel',ink[0]);b.slab(m,0,.05,0,.42,.1,.42,'b');b.bar(m,[0,.1,0],[0,3.9,0],.11,.11);b.pipe(iron(),[[0,3.75,0],[0,3.98,.22],[0,3.92,.5],[0,3.8,.55]],.02,low?4:7);b.pipe(iron(),[[0,3.3,.02],[0,3.72,.3]],.014,4)
  b.slab(iron(),0,3.74,.55,.3,.03,.3);b.turn(iron(),0,.55,[[.2,3.75],[.04,3.9],[0,3.92]],4);b.slab(iron(),0,3.32,.55,.26,.03,.26);for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])b.slab(iron(),u*.12,3.53,.55+v*.12,.018,.42,.018,'tb');for(let i=0;i<4;i++){const a=i*PI/2,q=(s:number,y:number):P3=>[.112*sin(a)+s*.105*cos(a),y,.55+.112*cos(a)-s*.105*sin(a)];g.pane(q(-1,3.345),q(1,3.345),q(1,3.72),q(-1,3.72),[1,.78,.48],.26)}g.ball([0,3.5,.55],.05,[1,.84,.6],7,5,1.6)
 }
}

// ---------------------------------------------------------------- places
// Tall masts stand behind the corners of the stands, small ones along the rail.
const corners=(x:number,z:number)=>[-1,1].flatMap(s=>[-1,1].map(e=>[s*x,e*z]))
const rail=(every:number,x=47.35)=>[-1,1].flatMap(s=>Array.from({length:Math.floor(104/every)+1},(_,i)=>[s*x,(i-Math.floor(104/every)/2)*every]))
const place:Record<Kind,()=>number[][]>={lattice:()=>corners(53,65),tube:()=>corners(64,73),timber:()=>corners(51,63.5),globe:()=>rail(20.8),yard:()=>corners(51,63.5),white:()=>corners(53,65),pylon:()=>corners(54,66),slim:()=>corners(50,63),banded:()=>[...corners(50,63),[-50,0],[50,0]],pennant:()=>corners(50,63),'iron-lamp':()=>rail(26),lantern:()=>rail(17.3)}
export const masts=(site:number)=>{const k=identity(site).mast;return k==='none'?[]:place[k]()}
// Height of the middle of the lamps, for whoever lights the ring from them.
export const lampHeight:Record<Kind,number>={lattice:26.2,tube:40.3,timber:9.8,globe:4.1,yard:16.6,white:25.4,pylon:22.9,slim:16.2,banded:9.4,pennant:5,'iron-lamp':4.4,lantern:3.5}

type Pair={steel:T.InstancedMesh,glass:T.InstancedMesh}
const room=32
function pair(parent:T.Object3D,site:number,kind:Kind,lit:boolean,low:boolean):Pair{
 const key=kind+site+lit+low,kept=(parent.userData.masts??={}) as Record<string,Pair>
 if(kept[key])return kept[key]
 const b=new Body(),g=new Glass(),hold=group(new T.Group());kinds[kind](b,g,low,identity(site).paint);b.into(hold);settle(hold)
 const steel=new T.InstancedMesh((hold.children[0] as T.Mesh).geometry,structure(low),room),f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(g.p,3));f.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));f.setAttribute('heart',new T.Float32BufferAttribute(g.c,3))
 const glass=new T.InstancedMesh(f,lampGlass(lit),room);steel.name='Masts';glass.name='Mast lamps';steel.count=glass.count=0;steel.castShadow=steel.receiveShadow=true;glass.castShadow=false
 parent.add(steel,glass);return kept[key]={steel,glass}
}
const to=new T.Matrix4()
export function mast(parent:T.Object3D,site:number,x:number,z:number,{lit=false,low=false,kind,yaw=atan2(-x,-z)}:{lit?:boolean,low?:boolean,kind?:Kind,yaw?:number}={}){
 const k=kind??identity(site).mast;if(k==='none')return
 const {steel,glass}=pair(parent,site,k,lit,low);if(steel.count===room)return
 to.makeRotationY(yaw).setPosition(x,0,z);for(const m of [steel,glass]){m.setMatrixAt(m.count++,to);m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()}
}
// All twelve in a row, for the bench.
export function demo(root:T.Object3D,{low}:{low:boolean},lit=false,only?:Kind[]){
 const list=only??Object.keys(kinds) as Kind[];const sites:Partial<Record<Kind,number>>={banded:13,pennant:17,lantern:5}
 list.forEach((k,i)=>mast(root,sites[k]??1,(i-(list.length-1)/2)*(only?7:7.5),0,{kind:k,lit,low,yaw:.35}))
}

// The roof of the centre in Shanghai: a ribbon of silver sheet that comes in from the park, runs round three sides of the sand and
// leaves again to the road, and a second roof like a lens over the guests. Their edge is a band of bronze sheet. By day it is one
// smooth line. In the evening twenty-one flaps of it open and the floods stand up in the gaps.
import {group} from '../mesh'
import {Body,along,type P3} from './body'
import {masts} from './real/masts'
import type {Stage} from './real/stage'
import {middle} from './shanghai-bowl'
import {paint,settle} from './surfaces'

const {sin,hypot,max,min,round,floor,atan2}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
const bronze=()=>paint('steel',0x55483b),tube=()=>paint('steel',0x8f8982),thin=()=>paint('steel',0x978f87),lid=()=>paint('steel',0x2f2d2b),panel=()=>paint('steel',0x6b655e),joint=()=>paint('steel',0x3b3733),silver=()=>paint('sheet',0xaab1b6),box=()=>paint('steel',0x20242b),black=()=>paint('steel',0x15171a)
// Where the edge stands over the sand, where the walls behind the seats meet the roof, where it ends outside: [x, z, height] in
// metres from the middle of the ring, the gate end on the side of plus.
type Rib={edge:P3,back:P3,out:P3}
const rib=(e:readonly number[],b:readonly number[],o:readonly number[]):Rib=>({edge:[e[0],e[2],e[1]],back:[b[0],b[2],b[1]],out:[o[0],o[2],o[1]]})
const ribbon:Rib[]=[
 rib([38,58,17],[30,67,14.2],[22,75,15]),rib([31.5,46.3,17.8],[26,59,14.2],[16,74,15.2]),rib([24,42.3,17.8],[22,57.8,14.2],[8,72,15.4]),rib([12,41.7,17.8],[12,57.5,14.2],[0,69.5,15.6]),rib([0,41.5,17.8],[0,57.5,14.2],[-14,66.5,15.6]),
 rib([-8,40.6,17.9],[-13,57,14.2],[-27,61,15.6]),rib([-14.5,38.3,18],[-25,53,14.2],[-38,54,15.6]),rib([-19.5,34,18.2],[-34,46,14.2],[-47,43.5,15.6]),rib([-23,28,18.4],[-40,36,14.2],[-54,31,15.6]),rib([-25,18,18.6],[-43,22,14.2],[-59.5,14,15.6]),
 rib([-25.2,4,18.7],[-43.8,5,14.2],[-61.8,-2,15.6]),rib([-24.8,-10,18.7],[-43.5,-12,14.2],[-61,-17,15.6]),rib([-23.5,-22.5,18.6],[-41,-27,14.2],[-56,-33,15.6]),rib([-20.5,-31,18.4],[-35.5,-41,14.2],[-49,-45,15.6]),rib([-16,-37.3,18.2],[-27,-51,14.2],[-40,-55,15.6]),
 rib([-9.5,-41.2,17.9],[-16,-56,14.2],[-29,-63,15.6]),rib([0,-42.5,17.8],[-2,-57.5,14.2],[-15,-70,15.6]),rib([12,-42.5,17.8],[11,-57.6,14.2],[1,-74,15.6]),rib([23,-42,17.8],[23,-58,14.2],[14,-75.5,15.4]),rib([31,-43.5,17.9],[31,-60,14.2],[26,-75,15.2]),rib([39,-48,17.8],[36,-64,14.2],[34,-76,15]),rib([45,-58,17],[40,-70,14.2],[40,-78,15])]
// Its outer edge stands as high as the wall below it, so that daylight comes in behind the glass (photos 416 and 605). Its two tips
// reach out over the bends of the terraces (533 and 535).
const lens:Rib[]=[
 rib([36.8,-59,12.2],[38.4,-56.4,10.1],[43.5,-60.5,11.3]),rib([32.5,-53,13.4],[39.2,-51.8,10.3],[49,-54.5,11.6]),rib([28.9,-46,14.6],[43,-44.2,10.8],[56.5,-46.5,11.9]),rib([26.3,-37,15.6],[45.1,-37,11.5],[62.5,-37,12.2]),
 rib([23.2,-25,16.4],[45.2,-23,12.6],[68.6,-18,13.1]),rib([21.1,-13,16.8],[45.2,-13,13],[70.4,-8,13.5]),rib([20.3,0,16.9],[45.2,0,13.1],[70.6,2,13.6]),rib([21.1,13,16.8],[45.2,13,13],[68.6,13,13.5]),rib([23.2,25,16.4],[45.2,23,12.6],[65.4,24,13.1]),
 rib([26.3,37,15.6],[45.1,37,11.5],[60,38,12.2]),rib([28.9,46,14.6],[43,44.2,10.8],[54,46.5,11.9]),rib([32.5,53,13.4],[39.2,51.8,10.3],[47,54,11.6]),rib([36.8,59,12.2],[38.4,56.4,10.1],[42.5,60.5,11.3])]
const spline=(a:number,b:number,c:number,d:number,t:number)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)
// The list as a smooth way, by the length of its edge.
function smooth(list:readonly Rib[]){
 const at=(u:number):Rib=>{const i=min(list.length-2,max(0,floor(u))),t=u-i,q=(k:'edge'|'back'|'out')=>[0,1,2].map(j=>spline(list[max(0,i-1)][k][j],list[i][k][j],list[i+1][k][j],list[min(list.length-1,i+2)][k][j],t)) as unknown as P3;return {edge:q('edge'),back:q('back'),out:q('out')}}
 const n=(list.length-1)*12,sum=[0];let was=at(0).edge;for(let i=1;i<=n;i++){const e=at(i/12).edge;sum.push(sum[i-1]+hypot(e[0]-was[0],e[2]-was[2]));was=e}
 const long=sum[n];return {long,on(s:number){let i=1;while(i<n&&sum[i]<s)i++;return at((i-1+(s-sum[i-1])/(sum[i]-sum[i-1]||1))/12)},find(x:number,z:number){let best=0,d=1e9;for(let i=0;i<=n;i++){const e=at(i/12).edge,k=hypot(e[0]-x,e[2]-z);if(k<d){d=k;best=sum[i]}}return best}}
}
// Feet of the floods, a metre and a half behind the edge (the seven of the lens from photograph 535).
export const floods:readonly (readonly [number,number])[]=[[25.9,-29.5],[23.8,-19.3],[22.5,-9.9],[21.9,-.2],[22.4,9.5],[23.7,19.3],[25.9,29.5],[21.8,44.2],[9.9,43.9],[-2,43.6],[-16.4,40.8],[-26,31],[-29.4,17.1],[-29.1,4.5],[-28.8,-7.5],[-28.2,-20],[-24.2,-33.6],[-13.5,-43.6],[-.2,-45.4],[12.8,-45],[24.8,-44.8]]
const lower=(p:P3,d:number):P3=>[p[0],p[1]-d,p[2]]
// Small floods in a row under the bars of every field: where they hang, and the way they look.
type Spot={at:P3,to:readonly [number,number]}
function canopy(b:Body,list:readonly Rib[],o:{low:boolean,up:boolean,fold:number,step:number,deep:number,feet:readonly (readonly [number,number])[],tail?:boolean,bare?:number,through?:(r:Rib)=>boolean,spots:Spot[]}){
 const {low}=o,w=smooth(list),gaps=o.up?o.feet.map(([x,z])=>w.find(x,z)):[],band=.98
 const lamps=o.feet.map(([x,z])=>w.find(x,z))
 // ---- the band along the edge, in sheets that are folded across: every second triangle takes the light differently
 {const n=2*round(w.long/(low?3.2:1.5));let a=w.on(0).edge
  for(let i=0;i<n;i++){const s=w.long*(i+.5)/n,c=w.on(w.long*(i+1)/n).edge;if(!gaps.some(g=>Math.abs(g-s)<1.7)){const A=lower(a,band),C=lower(c,band),k=.94+.12*hash(i,3),q=.87+.12*hash(i,8);b.hue=[k,k,k];i%2?b.tri(bronze(),A,C,c,[1,0,0]):b.tri(bronze(),A,C,a,[1,0,0]);b.hue=[q,q,q];i%2?b.tri(bronze(),A,c,a,[1,0,0]):b.tri(bronze(),C,c,a,[1,0,0]);b.hue=undefined;if(!low)b.bar(joint(),i%2?A:a,i%2?c:C,.035,.02,false)
   // Back of the band and the lip under it.
   const B=along(A,w.on(s).back,.028),D=along(C,w.on(s).back,.028);b.quad(lid(),C,A,B,D,[1,0,0])}a=c}}
 // ---- the skin on top: silver, with standing seams
 {const n=round(w.long/(low?7:3.2)),rows:[number,number][]=low?[[0,0],[.4,1.5],[1,0]]:[[0,0],[.16,.75],[.42,1.55],[.72,1.2],[1,0]]
  const top=(r:Rib,k:readonly [number,number]):P3=>{const p=along(r.edge,r.out,k[0]);return [p[0],p[1]+k[1],p[2]]}
  let R=w.on(0);for(let i=0;i<n;i++){const s=w.long*(i+.5)/n,Q=w.on(w.long*(i+1)/n),cut=gaps.some(g=>Math.abs(g-s)<1.7);for(let j=1;j<rows.length;j++){const from=cut&&j===1?[.13,.5] as [number,number]:rows[j-1];b.quad(silver(),top(R,from),top(Q,from),top(Q,rows[j]),top(R,rows[j]),[0,0,1])}
   // The outer edge falls a metre and a half.
   const e=rows[rows.length-1],drop=o.tail?.5:1.3;b.quad(silver(),top(R,e),top(Q,e),lower(top(Q,e),drop),lower(top(R,e),drop),[0,1,0])
   if(o.tail)b.quad(paint('sheet',0xc9ccce),lower(Q.back,.5),lower(R.back,.5),lower(top(R,e),drop),lower(top(Q,e),drop),[0,0,1]);R=Q}}
 // Over the middle of the long side the folds run back to the wall (535), elsewhere a ceiling hides them there (531 and 533).
 // ---- the underside: broad fields of ribs, wide at the edge and narrower at the back, and between two of them a fold that starts in
 // one point behind the edge and hangs lower and broader the further it runs. Its ribs stand like the bones of a fish.
 const n=round(w.long/o.fold),unit=w.long/n,S=Array.from({length:n+1},(_,i)=>w.on(w.long*i/n)),sides=low?3:6,far=(r:Rib)=>o.through?.(r)?.93:o.deep,rim=(r:Rib,k:number,d=0):P3=>{const p=along(r.edge,r.back,k);return [p[0],r.back[1]+.12-d+(r.edge[1]-band-r.back[1])*(1-k/far(r)*.9),p[2]]}
 // The wall behind the walk stands two and a half metres behind the last beam.
 const wallOf=(r:Rib,d=0):P3=>{const l=hypot(r.back[0]-r.edge[0],r.back[2]-r.edge[2]),p=along(r.edge,r.back,1+(2.6+d)/l);return [p[0],r.back[1]+.02,p[2]]}
 const F=S.map(r=>{const p=along(r.edge,r.back,.05);return [p[0],r.edge[1]-band+.02,p[2]] as P3}),K=S.map(r=>rim(r,far(r),o.tail?.35:.8)),B=S.map(r=>[r.back[0],r.back[1]+.02,r.back[2]] as P3),up=(p:P3,d:number):P3=>[p[0],p[1]+d,p[2]]
 const ribs=(a:P3,c:P3,d:P3,e:P3,m:number,from=0,on=0)=>{for(let i=1;i<m;i++){const t=i/m;if(t<from)continue;const p=along(a,d,t),q=along(c,e,min(1,t+on));if(hypot(p[0]-q[0],p[2]-q[2])<.5)continue;const h=.74+.34*hash(i*3.1+p[0],p[2]);b.hue=[h,h*.99,h*.97];b.bar(thin(),p,q,.17,.09,false);b.hue=undefined}}
 for(let i=0;i<n;i++){
  const f=F[i],g=F[i+1],s=unit*i,P=rim(w.on(s+unit*.39),far(w.on(s+unit*.39))),Q=rim(w.on(s+unit*.61),far(w.on(s+unit*.61))),k=K[i],l=K[i+1],m=low?4:max(6,round(hypot(f[0]-P[0],f[2]-P[2])/o.step)),W=w.on(s+unit*.5).back,X:P3=[W[0],W[1]+.02,W[2]]
  // Near its two ends the ribbon is closed from below with bent sheet, brown as its edge, a seam every metre.
  if(o.bare&&(s+unit*.5<o.bare||w.long-s-unit*.5<o.bare)){const N=low?3:6,line=(a:P3,c:P3,t:number):P3=>{const p=along(a,c,t);return [p[0],p[1]-1.5*Math.sin(3.1416*t)*(1-t),p[2]]};for(let j=0;j<N;j++){const t=j/N,u=(j+1)/N,h=.86+.14*hash(i,j+20);b.hue=[h,h,h];b.quad(panel(),line(g,B[i+1],t),line(f,B[i],t),line(f,B[i],u),line(g,B[i+1],u),[1,0,0]);b.hue=undefined}
   if(!low)for(let e=1;e<6;e++){const a=along(f,g,e/6),c=along(B[i],B[i+1],e/6);for(let j=0;j<N;j++)b.bar(joint(),lower(line(a,c,j/N),.015),lower(line(a,c,(j+1)/N),.015),.03,.02,false)}
   // Where the first open field begins the sheet has a cheek, or one would look out under the deck.
   for(const [q,w_] of [[f,B[i]],[g,B[i+1]]] as const){const Q:P3[]=[up(q,.4),up(w_,.6),lower(w_,.05)];for(let j=N-1;j>=0;j--)Q.push(line(q,w_,j/N));for(let j=1;j<Q.length-1;j++){b.tri(panel(),Q[0],Q[j],Q[j+1]);b.tri(panel(),Q[0],Q[j+1],Q[j])}}
   continue}
  // From the ceiling down to the wall behind the last row a dark sheet closes the roof.
  if(!o.tail){const p=wallOf(w.on(s),.1),q=wallOf(w.on(s+unit),.1);b.quad(lid(),[p[0],13.3,p[2]],[q[0],13.3,q[2]],up(q,.6),up(p,.6));b.quad(lid(),[q[0],13.3,q[2]],[p[0],13.3,p[2]],up(p,.6),up(q,.6))}
  // The dark deck lies half a metre over the bars. One looks up between them and sees nothing but its ribs.
  b.quad(lid(),up(g,.42),up(f,.42),up(B[i],.62),up(B[i+1],.62),[1,0,0])
  b.pipe(tube(),[f,P],.115,sides);b.pipe(tube(),[g,Q],.115,sides);b.pipe(tube(),[P,Q],.10,sides);if(i)b.pipe(tube(),[f,k],.10,sides)
  // The first metre behind the edge stays open: there hang the floods of the day.
  {const a=along(f,P,.62),c=along(g,Q,.62),M:P3=[(a[0]+c[0])/2,(a[1]+c[1])/2-.34,(a[2]+c[2])/2];o.spots.push({at:M,to:[M[0]*.3,M[2]*.3]})}
  // Over the guests the folds run through to the glass, their rungs lie two paces apart, and short posts carry the deck.
  if(o.tail&&!low)for(const [p,q] of [[f,P],[g,Q],...(i?[[f,k]]:[])] as [P3,P3][])for(let e=2;e<m;e+=2){const c=along(p,q,e/m),h=.6+.25*hash(i,e);b.hue=[h,h*.98,h*.95];b.bar(thin(),c,[c[0],f[1]+(B[i][1]-f[1])*e/m+.5,c[2]],.09,.09,false);b.hue=undefined}
  ribs(f,g,P,Q,m,.16);if(i)ribs(k,P,f,f,m,0,.12);if(i<n-1)ribs(l,Q,g,g,m,0,.12);b.bar(tube(),k,P,.16,.16);b.bar(tube(),l,Q,.16,.16)
  if(!o.tail&&far(w.on(s+unit*.5))===o.deep){
   // Over the last rows hangs a flat ceiling of pierced sheet in triangles of two and a half metres, a disc where six of them meet (533).
   const L=unit/3,first=o.deep-.12,ks=[0,1,2,3,4,5],N=(j:number,c:number):P3=>{const r=w.on(min(w.long,max(0,s+L*(c+(j%2?.5:0))))),e=wallOf(r),p=along(along(r.edge,r.back,first),e,ks[j]/5);return [p[0],r.back[1]-.30,p[2]]}
   for(let j=0;j<5;j++)for(let c=0;c<3;c++){const a=N(j,c),e=N(j,c+1),f=N(j+1,c),g=N(j+1,c+1),T:[P3,P3,P3][]=j%2?[[f,g,a],[a,g,e]]:[[e,a,f],[f,g,e]];T.forEach((t,q)=>{const h=.93+.12*hash(i*3+c,j*2+q+4);b.hue=[h,h,h];b.tri(paint('sheet',0x8f887f),...t,[1,0,0]);b.hue=undefined})
    if(!low){for(const [u,v] of j%2?[[a,e],[a,f],[a,g]]:[[a,f],[e,f]])b.bar(joint(),lower(u as P3,.01),lower(v as P3,.01),.07,.02,false);b.turn(paint('steel',0x9d968d),a[0],a[2],[[0,a[1]-.05],[.33,a[1]-.04],[.35,a[1]+.02]],10)}}
   // Its edge towards the sand.
   for(let c=0;c<3;c++){const a=N(0,c),e=N(0,c+1);b.quad(joint(),a,e,[e[0],e[1]+.75,e[2]],[a[0],a[1]+.75,a[2]],[1,0,0])}
  }else  {
   // Over the guests hangs a ceiling of pierced sheet in large triangles, a disc where six of them meet.
   ([[B[i],X,P],[P,X,Q],[X,B[i+1],Q],[B[i],P,k],[B[i+1],l,Q]] as [P3,P3,P3][]).forEach((t,j)=>{const h=.92+.13*hash(i,j+4);b.hue=[h,h,h];b.tri(panel(),...t,[1,0,0]);b.hue=undefined})
   if(!low){for(const [a,c] of [[P,B[i]],[P,X],[Q,X],[Q,B[i+1]]] as const)b.bar(joint(),lower(a,.02),lower(c,.02),.09,.03,false);for(const c of [along(P,X,.5),along(Q,X,.5)])b.turn(paint('steel',0x948e85),c[0],c[2],[[0,c[1]-.07],[.42,c[1]-.05],[.42,c[1]+.02]],10)}
  }
 }
 // ---- along the edge: a bay of floods in every second fold by day, a gap for the tall box in the evening
 for(const s of lamps){const r=w.on(s),a=w.on(max(0,s-1.55)),c=w.on(min(w.long,s+1.55)),y=r.edge[1]
  if(o.up){for(const [q,k] of [[a,-1],[c,1]] as const){const p=along(q.edge,q.back,.24),e=q.edge,Q:P3[]=[lower(e,band),lower(p,band),[p[0],e[1]+.35,p[2]],e];k<0?b.quad(bronze(),Q[0],Q[1],Q[2],Q[3]):b.quad(bronze(),Q[1],Q[0],Q[3],Q[2])}
   const A=along(a.edge,a.back,.24),C=along(c.edge,c.back,.24);b.quad(bronze(),lower([A[0],y,A[2]],band),lower([C[0],y,C[2]],band),[C[0],y+.4,C[2]],[A[0],y+.4,A[2]],[1,0,0])}
  else if(!low){const q=(t:number,k:Rib):P3=>{const p=along(k.edge,k.back,t);return [p[0],y-band-.1,p[2]]};b.quad(black(),q(.05,c),q(.05,a),q(.2,a),q(.2,c),[1,0,0]);for(let i=0;i<6;i++){const p=along(along(q(.085,a),q(.085,c),.2+.3*(i%3)),along(q(.17,a),q(.17,c),.2+.3*(i%3)),i<3?0:1);b.slab(paint('steel',0x6f7273),p[0],p[1]-.12,p[2],.62,.14,.62,'t');b.slab(black(),p[0],p[1]-.03,p[2],.72,.12,.72,'t')}}}
 return w
}
// The box of a flood: dark lattice between two slim cheeks, broader at its head, leaning away from the sand; nine lamps in the upper half.
const tall=8.6
function boxes(b:Body,low:boolean){
 for(const [x,z] of floods){const l=hypot(x,z),yaw=atan2(-x,-z),c=Math.cos(yaw),s=sin(yaw),y0=edgeAt(x,z),at=(u:number,v:number,d:number):P3=>[x+u*c+(d-v*.17)*s,y0+v,z-u*s+(d-v*.17)*c],w=(v:number)=>1.05+1.02*v/tall
  for(const e of [-1,1]){b.bar(box(),at(e*w(0),0,0),at(e*w(tall),tall,0),.16,.95);b.bar(box(),at(e*w(0)*.34,0,-.1),at(e*w(tall)*.34,tall,-.1),.09,.5)}
  b.quad(box(),at(-w(0),0,-.42),at(w(0),0,-.42),at(w(tall),tall,-.42),at(-w(tall),tall,-.42),[0,1,0]);b.quad(box(),at(w(0),0,-.46),at(-w(0),0,-.46),at(-w(tall),tall,-.46),at(w(tall),tall,-.46),[0,1,0])
  if(!low)for(let i=0;i<8;i++){const v=tall*(i+.4)/8.4;b.bar(box(),at(-w(v),v,.1),at(w(v),v+(i%2?.5:-.0),.1),.07,.12,false);if(i<4)b.bar(box(),at((i%2?-1:1)*w(v),v,.05),at((i%2?1:-1)*w(v+1),v+1.02,.05),.06,.08,false)}
  b.bar(paint('steel',0xd9dcdc),at(-w(tall)-.1,tall+.1,0),at(w(tall)+.1,tall+.1,0),1.15,.34);void l}
}
let ways:{r:ReturnType<typeof smooth>,l:ReturnType<typeof smooth>}|undefined
const both=()=>ways??={r:smooth(ribbon),l:smooth(lens)}
// Height of the roof where the box stands on it.
export function edgeAt(x:number,z:number){const k=x>19&&Math.abs(z)<40?both().l:both().r;return k.on(k.find(x,z)).edge[1]-.2}
export function roof(s:Stage){
 const {low,night,evening}=s,up=night||evening,root=group(s.root,0,0,middle),b=new Body();root.name='Roof';const spots:Spot[]=[]
 canopy(b,ribbon,{low,up,fold:7.4,step:.68,deep:.56,feet:floods.slice(7),bare:27,through:r=>r.edge[0]<-19&&r.edge[2]>-11&&r.edge[2]<24,spots});canopy(b,lens,{low,up,fold:6.4,step:1.35,deep:.86,feet:floods.slice(0,7),tail:true,spots})
 // The ribbon goes over the lens where they cross: a wall of the same sheet closes the step between them.
 for(const k of [-1,1]){const p=both().r,e=[0,3.2,6.4,9.6,12.8,16].map(d=>p.on(k>0?p.long*.0+d:p.long-d));for(let i=1;i<e.length;i++){const A=e[i-1].edge,C=e[i].edge,Q:P3[]=[[A[0],13.4,A[2]],[C[0],13.4,C[2]],lower(C,.9),lower(A,.9)];b.hue=[.8,.8,.8];k>0?b.quad(bronze(),...Q as [P3,P3,P3,P3],[1,0,0]):b.quad(bronze(),Q[1],Q[0],Q[3],Q[2],[1,0,0]);b.hue=undefined}}
 // What hangs under it: clusters of loudspeakers, two trusses with show lights before the corners.
 const hung:[number,number,number][]=[[-21.8,20,15.4],[-22.4,-4,15.6],[-18,-31,15.2],[4,-38.6,15],[20,-38.4,15],[25,-20,14.1],[23.4,5,14.5],[26,27.6,13.7],[12.5,42.2,15.2],[-6.5,42,15.2]]
 for(const [x,z,y] of hung){const yaw=atan2(-x,-z),c=Math.cos(yaw),n=sin(yaw),at=(u:number,v:number,d:number):P3=>[x+u*c+d*n,y+v,z-u*n+d*c];b.pipe(black(),[at(0,0,0),at(0,1.6,0)],.03,4);for(let i=0;i<3;i++)b.bar(black(),at(-.5,-.2-.44*i,.05-.1*i),at(.5,-.2-.44*i,.05-.1*i),.72,.42)}
 if(!low)for(const [p,q] of [[[-20.6,14.4,26.5],[-24,14.4,8]],[[-20.4,14.4,-26],[-23.6,14.4,-9]]] as [P3,P3][]){for(const [u,v] of [[0,0],[0,.5]])b.pipe(black(),[[p[0]+u,p[1]+v,p[2]],[q[0]+u,q[1]+v,q[2]]],.03,4);const n=15;for(let i=0;i<=n;i++){const o=along(p,q,i/n);if(i<n)b.pipe(black(),[[o[0],o[1]+(i%2?.5:0),o[2]],(()=>{const e=along(p,q,(i+1)/n);return [e[0],e[1]+(i%2?0:.5),e[2]] as P3})()],.016,3);if(i%2)b.slab(black(),o[0],o[1]-.36,o[2],.3,.46,.34)}for(const t of [.1,.9]){const o=along(p,q,t);b.pipe(black(),[[o[0],o[1]+.5,o[2]],[o[0],o[1]+2.6,o[2]]],.012,3)}}
 if(up)boxes(b,low)
 // By day the small floods are pale plates that look down at the sand, four to a field, one missing here and there.
 if(!up&&!low)spots.forEach(({at:[x,y,z]},i)=>{const n=hash(i,5)<.3?3:4,yaw=atan2(-x,-z),c=Math.cos(yaw),q=sin(yaw),gap=.62+.2*hash(i,2);for(let j=0;j<n;j++){const u=(j-(n-1)/2)*gap,A:P3=[x+u*c-.12*q,y+.1,z-u*q-.12*c],C:P3=[x+u*c+.12*q,y-.08,z-u*q+.12*c];b.bar(paint('steel',0xc4c8c8),A,C,.4,.05)}})
 b.into(root);settle(root,{cell:64})
 const row=spots.map(({at:[x,y,z],to},i)=>({x,z,h:y,pole:'none' as const,plain:true,colour:0x1d1f22,neck:.1,lamps:{cols:hash(i,5)<.3?3:4,rows:1,form:'led' as const,size:.34,gap:[.62+.2*hash(i,2),.5] as const},aim:to}))
 if(up){masts(root,floods.map(([x,z])=>{const l=hypot(x,z),y=edgeAt(x,z)+6.3,k=1+(1.05-.4)/l;return {x:x*k,z:z*k,h:y,pole:'none' as const,plain:true,colour:0x2a2e35,neck:.2,lamps:{cols:4,rows:3,form:'led' as const,size:.66,gap:[.86,1.25] as const},aim:[x*-.25,z*-.25] as const}}),{lit:true,low,level:night?1:.25});masts(root,row,{lit:true,low,level:night?.22:.14})}
}

// The roof of the centre in Shanghai: a ribbon of silver sheet that comes in from the park, runs round three sides of the sand and
// leaves again to the road, and a second roof like a lens over the guests. Their edge is a band of bronze sheet. By day it is one
// smooth line. In the evening twenty-one flaps of it open: the edge breaks into pieces of seven metres with gaps between them, and
// six metres behind every gap a black frame with seven floods stands up (531 and 535 by day, 287, 369, 505 and 974 at night).
import {pieces} from './real/pieces'
import {group} from '../mesh'
import {Body,along,type P3} from './body'
import {masts} from './real/masts'
import type {Stage} from './real/stage'
import {middle} from './shanghai-bowl'
import {paint,settle} from './surfaces'

const {sin,hypot,max,min,round,floor,atan2}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
// By day a camera set for the sand sees them brown and dark, in the evening the lamps below lift them (605 beside 505).
let late=false
const bronze=()=>paint('steel',late?0xa18f7b:0x5e492f),tube=()=>paint('steel',late?0x9c9790:0x988b7a),thin=()=>paint('steel',late?0xa29d95:0x8f8474),lid=()=>paint('steel',late?0x28282a:0x2e2a26),panel=()=>paint('steel',late?0x6b655e:0x4d453d),joint=()=>paint('steel',0x3b3733),silver=()=>paint('sheet',0xaab1b6),box=()=>paint('steel',0x20242b),black=()=>paint('steel',0x15171a)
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
// The middles of the gaps, by the length of the edge: on the ribbon from its gate end (531 and 505), over the guests from the middle (535 and 974).
const gapsR=[25.5,37.2,49,60.7,72.4,84.2,95.9,106.9,117.6,129,141.6,153.8,165.7,177.5],gapsL=[-3,-2,-1,0,1,2,3].map(i=>i*11.4),gap={edge:2.12,back:1.5,deep:2.8,feet:6.4}
const lower=(p:P3,d:number):P3=>[p[0],p[1]-d,p[2]]
// Small floods in a row under the bars of every field: where they hang, and the way they look.
type Spot={at:P3,to:readonly [number,number],one?:boolean}
function canopy(b:Body,list:readonly Rib[],o:{low:boolean,up:boolean,fold:number,step:number,deep:number,gaps:readonly number[],tail?:boolean,bare?:readonly [number,number],through?:(r:Rib)=>boolean,spots:Spot[]}){
 const {low,gaps:lamps}=o,w=smooth(list),gaps=o.up?lamps:[],band=1.35,into=(r:Rib,m:number):P3=>along(r.edge,r.back,m/hypot(r.back[0]-r.edge[0],r.back[2]-r.edge[2]))
 // Pieces of the edge between the gaps.
 const pieces:[number,number][]=[];{let a=0;for(const g of gaps){pieces.push([a,g-gap.edge]);a=g+gap.edge}pieces.push([a,w.long])}
 // ---- the band along the edge, in sheets that are folded across: every second triangle takes the light differently
 for(const [s0,s1] of pieces){const long=s1-s0,n=2*max(1,round(long/(low?3.4:1.7)));let a=w.on(s0).edge
  for(let i=0;i<n;i++){const s=s0+long*(i+.5)/n,c=w.on(s0+long*(i+1)/n).edge,A=lower(a,band),C=lower(c,band),lit=o.up?1.35:1,k=(.94+.12*hash(i,3+s0))*lit,q=(.87+.12*hash(i,8+s0))*lit;b.hue=[k,k,k];i%2?b.tri(bronze(),A,C,c,[1,0,0]):b.tri(bronze(),A,C,a,[1,0,0]);b.hue=[q,q,q];i%2?b.tri(bronze(),A,c,a,[1,0,0]):b.tri(bronze(),C,c,a,[1,0,0]);b.hue=undefined;if(!low)b.bar(joint(),i%2?A:a,i%2?c:C,.035,.02,false)
   // Back of the band and the lip under it.
   const rA=w.on(s0+long*i/n),rC=w.on(s0+long*(i+1)/n),B=along(A,rA.back,.028),D=along(C,rC.back,.028);b.quad(lid(),C,A,B,D,[1,0,0])
   // The deck below runs straight from fold to fold while the edge bends. A dark strip just over it closes what stays open between the two.
   const under=(e:P3,q:Rib,t:number):P3=>{const p=along(e,q.back,t);return [p[0],p[1]+.56,p[2]]};b.quad(lid(),under(C,rC,.01),under(A,rA,.01),under(A,rA,.17),under(C,rC,.17),[1,0,0]);a=c}}
 // Where a flap stands open: two cheeks of the silver sheet that run in to a light ledge, dark under it.
 for(const g of gaps){const A=w.on(g-gap.edge).edge,C=w.on(g+gap.edge).edge,a=into(w.on(g-gap.back),gap.deep),c=into(w.on(g+gap.back),gap.deep)
  for(const [e,q] of [[A,a],[C,c]] as const){const Q:[P3,P3,P3,P3]=[lower(e,band),[q[0],e[1]-.55,q[2]],[q[0],e[1]+.35,q[2]],e];if(o.up)b.hue=[.66,.68,.70];b.quad(silver(),...Q);b.quad(silver(),Q[1],Q[0],Q[3],Q[2]);b.hue=undefined;if(!low){const m=along(Q[0],Q[1],.5),t=along(Q[3],Q[2],.5);b.bar(joint(),m,t,.03,.02,false)}}
  const y=w.on(g).edge[1];b.quad(paint('sheet',0xc6cacc),[a[0],y+.02,a[2]],[c[0],y+.02,c[2]],[c[0],y+.35,c[2]],[a[0],y+.35,a[2]]);b.quad(lid(),[a[0],y-.56,a[2]],[c[0],y-.56,c[2]],[c[0],y+.02,c[2]],[a[0],y+.02,a[2]])}
 // ---- the skin on top: silver, with standing seams
 {const deep=gap.deep/34,rows:[number,number][]=low?[[0,0],[deep,.35],[.4,1.5],[1,0]]:[[0,0],[deep,.35],[.16,.75],[.42,1.55],[.72,1.2],[1,0]]
  const top=(r:Rib,k:readonly [number,number]):P3=>{const p=along(r.edge,r.out,k[0]);return [p[0],p[1]+k[1],p[2]]}
  // Lines from the edge to the back: evenly over a piece, narrower over a gap.
  const lines:[number,number,boolean][]=[];pieces.forEach(([s0,s1],i)=>{const n=max(1,round((s1-s0)/(low?7:3.2)));for(let j=0;j<=n;j++){const s=s0+(s1-s0)*j/n,back=j===0&&i?s0-gap.edge+gap.back:j===n&&i<pieces.length-1?s1+gap.edge-gap.back:s;lines.push([s,back,j===n])}})
  for(let i=1;i<lines.length;i++){const [a,A,cut]=lines[i-1],[c,C]=lines[i],R=w.on(A),Q=w.on(C);for(let j=1;j<rows.length;j++){if(j===1&&cut)continue;const f=j===1?[w.on(a),w.on(c)]:[R,Q];b.quad(silver(),top(f[0],rows[j-1]),top(f[1],rows[j-1]),top(Q,rows[j]),top(R,rows[j]),[0,0,1])}
   // The outer edge falls a metre and a half.
   const e=rows[rows.length-1],drop=o.tail?.5:1.3;b.quad(silver(),top(R,e),top(Q,e),lower(top(Q,e),drop),lower(top(R,e),drop),[0,1,0])
   if(o.tail)b.quad(paint('sheet',0xc9ccce),lower(Q.back,.5),lower(R.back,.5),lower(top(R,e),drop),lower(top(Q,e),drop),[0,0,1])}}
 // Over the middle of the long side the folds run back to the wall (535), elsewhere a ceiling hides them there (531 and 533).
 // ---- the underside: broad fields of ribs, wide at the edge and narrower at the back, and between two of them a fold that starts in
 // one point behind the edge and hangs lower and broader the further it runs. Its ribs stand like the bones of a fish.
 const at_:number[]=[];{const h=2.85,first=lamps[0]-h,last=lamps[lamps.length-1]+h,k=round(first/o.fold),m=round((w.long-last)/o.fold);for(let i=0;i<k;i++)at_.push(first*i/k);for(const g of lamps)at_.push(g-h,g+h);for(let i=1;i<=m;i++)at_.push(last+(w.long-last)*i/m)}
 const n=at_.length-1,S=at_.map(s=>w.on(s)),sides=low?3:6,far=(r:Rib)=>o.through?.(r)?.93:o.deep,rim=(r:Rib,k:number,d=0):P3=>{const p=along(r.edge,r.back,k);return [p[0],r.back[1]+.12-d+(r.edge[1]-band-r.back[1])*(1-k/far(r)*.9),p[2]]}
 // The wall behind the walk stands two and a half metres behind the last beam.
 const wallOf=(r:Rib,d=0):P3=>{const l=hypot(r.back[0]-r.edge[0],r.back[2]-r.edge[2]),p=along(r.edge,r.back,1+(2.6+d)/l);return [p[0],r.back[1]+.02,p[2]]}
 const F=S.map(r=>{const p=along(r.edge,r.back,.05);return [p[0],r.edge[1]-band+.02,p[2]] as P3}),K=S.map(r=>rim(r,far(r),o.tail?.35:.8)),B=S.map(r=>[r.back[0],r.back[1]+.02,r.back[2]] as P3),up=(p:P3,d:number):P3=>[p[0],p[1]+d,p[2]]
 const ribs=(a:P3,c:P3,d:P3,e:P3,m:number,from=0,on=0,skin=thin())=>{for(let i=1;i<m;i++){const t=i/m;if(t<from)continue;const p=along(a,d,t),q=along(c,e,min(1,t+on));if(hypot(p[0]-q[0],p[2]-q[2])<.5)continue;const h=(.74+.34*hash(i*3.1+p[0],p[2]))*(o.up?3.3:1);b.hue=[h,h*.99,h*.97];low?b.bar(skin,p,q,.17,.09,false):b.pipe(skin,[p,q],.078,5);b.hue=undefined}}
 for(let i=0;i<n;i++){
  const f=F[i],g=F[i+1],s=at_[i],unit=at_[i+1]-s,hole=gaps.find(q=>q>s&&q<s+unit),P=rim(w.on(s+unit*.39),far(w.on(s+unit*.39))),Q=rim(w.on(s+unit*.61),far(w.on(s+unit*.61))),k=K[i],l=K[i+1],m=low?4:max(6,round(hypot(f[0]-P[0],f[2]-P[2])/o.step)),W=w.on(s+unit*.5).back,X:P3=[W[0],W[1]+.02,W[2]]
  // Near its two ends the ribbon is closed from below with bent sheet, brown as its edge, a seam every metre.
  if(o.bare&&(s+unit*.5<o.bare[0]||w.long-s-unit*.5<o.bare[1])){const N=low?3:6,line=(a:P3,c:P3,t:number):P3=>{const p=along(a,c,t);return [p[0],p[1]-1.5*Math.sin(3.1416*t)*(1-t),p[2]]};for(let j=0;j<N;j++){const t=j/N,u=(j+1)/N,h=.86+.14*hash(i,j+20);b.hue=[h,h,h];b.quad(panel(),line(g,B[i+1],t),line(f,B[i],t),line(f,B[i],u),line(g,B[i+1],u),[1,0,0]);b.hue=undefined}
   if(!low)for(let e=1;e<6;e++){const a=along(f,g,e/6),c=along(B[i],B[i+1],e/6);for(let j=0;j<N;j++)b.bar(joint(),lower(line(a,c,j/N),.015),lower(line(a,c,(j+1)/N),.015),.03,.02,false)}
   // Where the first open field begins the sheet has a cheek, or one would look out under the deck.
   for(const [q,w_] of [[f,B[i]],[g,B[i+1]]] as const){const Q:P3[]=[up(q,.4),up(w_,.6),lower(w_,.05)];for(let j=N-1;j>=0;j--)Q.push(line(q,w_,j/N));for(let j=1;j<Q.length-1;j++){b.tri(panel(),Q[0],Q[j],Q[j+1]);b.tri(panel(),Q[0],Q[j+1],Q[j])}}
   continue}
  // From the ceiling down to the wall behind the last row a dark sheet closes the roof.
  if(!o.tail){const p=wallOf(w.on(s),.1),q=wallOf(w.on(s+unit),.1);b.quad(lid(),[p[0],13.3,p[2]],[q[0],13.3,q[2]],up(q,.6),up(p,.6));b.quad(lid(),[q[0],13.3,q[2]],[p[0],13.3,p[2]],up(p,.6),up(q,.6))}
  // The dark deck lies half a metre over the bars. One looks up between them and sees nothing but its ribs.
  if(hole===undefined)b.quad(lid(),up(g,.42),up(f,.42),up(B[i],.62),up(B[i+1],.62),[1,0,0])
  else{const y=f[1]+.42,flat_=(p:P3):P3=>[p[0],y,p[2]],a=flat_(w.on(hole-gap.edge).edge),A=flat_(into(w.on(hole-gap.back),gap.deep)),c=flat_(w.on(hole+gap.edge).edge),C=flat_(into(w.on(hole+gap.back),gap.deep)),l=flat_(into(S[i],gap.deep)),r_=flat_(into(S[i+1],gap.deep));b.quad(lid(),a,flat_(f),l,A,[1,0,0]);b.quad(lid(),flat_(g),c,C,r_,[1,0,0]);b.quad(lid(),r_,l,up(B[i],.62),up(B[i+1],.62),[1,0,0])}
  // Under the deck run its purlins, a pace apart, from the edge to the back (505 and 974).
  if(!low&&o.up){const l=hypot(B[i][0]-f[0],B[i][2]-f[2]),k=round(l/1.05);for(let e=1;e<k;e++){const t=e/k,d=t*l;if(d<gap.deep+.2&&hole!==undefined)continue;const p=along(up(f,.36),up(B[i],.56),t),q=along(up(g,.36),up(B[i+1],.56),t);b.bar(lid(),p,q,.12,.14,false)}}
  // Over the guests every fold is a leaf: from its tip at the edge two tubes bow apart, are widest two thirds of the way in and close again
  // where the lamps hang (974). Round the sand the tubes run straight.
  const bowed=o.tail&&!low;b.hue=o.up?[2,2,2.03]:undefined
  if(!bowed){b.pipe(tube(),[f,P],.15,sides);b.pipe(tube(),[g,Q],.15,sides)}
  b.pipe(tube(),[P,Q],.12,sides);if(i)b.pipe(tube(),[f,k],bowed?.14:.12,sides);b.hue=undefined
  if(bowed)for(const [tip,end,wide] of [...(i?[[f,k,P]]:[]),...(i<n-1?[[g,l,Q]]:[])] as [P3,P3,P3][]){
   const at=(t:number):P3=>{const p=along(tip,end,t),q=1.16*sin(Math.PI*t**2);return [p[0]+(wide[0]-end[0])*q,p[1]+(wide[1]-end[1])*q+.38*q,p[2]+(wide[2]-end[2])*q]},N=round(hypot(end[0]-tip[0],end[2]-tip[2])/.92)
   b.hue=o.up?[2,2,2.03]:undefined;b.pipe(tube(),Array.from({length:10},(_,j)=>at(j/9)),.10,5)
   for(let e=1;e<N;e++){const t=e/N,p=along(tip,end,t),q=at(max(.03,t-.12));if(hypot(p[0]-q[0],p[2]-q[2])<.35)continue;const h=(.74+.34*hash(i*3.1+e,tip[2]))*(o.up?3.3:1);b.hue=[h,h*.99,h*.97];b.pipe(thin(),[p,q],.055,5)
    if(e%3===1){b.hue=[.7,.69,.67];b.bar(thin(),q,[q[0],f[1]+(B[i][1]-f[1])*t+.5,q[2]],.07,.07,false)}}
   b.hue=undefined}
  // By day and by night small floods hang under the low end of every field, over the guests in a row down every fold (505 and 974).
  if(!o.up){const a=along(f,P,.62),c=along(g,Q,.62),M:P3=[(a[0]+c[0])/2,(a[1]+c[1])/2-.34,(a[2]+c[2])/2];o.spots.push({at:M,to:[M[0]*.3,M[2]*.3]})}
  else if(o.tail){if(i>1&&i<n-1)for(let e=0;e<4;e++)if(e||hash(i,31)<.6){const M=along(f,k,.70+.055*e);o.spots.push({at:[M[0],M[1]-.42,M[2]],to:[M[0]*.2,M[2]*.6],one:true})}}
  else{const a=along(f,P,.93),c=along(g,Q,.93),M:P3=[(a[0]+c[0])/2,(a[1]+c[1])/2-.30,(a[2]+c[2])/2];o.spots.push({at:M,to:[M[0]*.3,M[2]*.3]})}
  // Over the guests the folds run through to the glass, their rungs lie two paces apart, and short posts carry the deck.
  if(bowed&&i)for(const [p,q] of [[f,k]] as [P3,P3][])for(let e=2;e<m;e+=2){const c=along(p,q,e/m),h=.6+.25*hash(i,e);b.hue=[h,h*.98,h*.95];b.bar(thin(),c,[c[0],f[1]+(B[i][1]-f[1])*e/m+.5,c[2]],.09,.09,false);b.hue=undefined}
  ribs(f,g,P,Q,m,hole===undefined?.06:(gap.deep+.3)/hypot(P[0]-f[0],P[2]-f[2]),0,o.tail?lid():thin());if(!bowed){if(i)ribs(k,P,f,f,m,0,.12);if(i<n-1)ribs(l,Q,g,g,m,0,.12)}b.bar(tube(),k,P,.16,.16);b.bar(tube(),l,Q,.16,.16)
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
  if(!o.up&&!low){const q=(t:number,k:Rib):P3=>{const p=along(k.edge,k.back,t);return [p[0],y-band-.1,p[2]]};b.quad(black(),q(.05,c),q(.05,a),q(.2,a),q(.2,c),[1,0,0]);for(let i=0;i<6;i++){const p=along(along(q(.085,a),q(.085,c),.2+.3*(i%3)),along(q(.17,a),q(.17,c),.2+.3*(i%3)),i<3?0:1);b.slab(paint('steel',0x6f7273),p[0],p[1]-.12,p[2],.62,.14,.62,'t');b.slab(black(),p[0],p[1]-.03,p[2],.72,.12,.72,'t')}}}
 return w
}
// The frame of a flood: black lattice between two slim cheeks, slender at its foot, a cap of light sheet on its head. It nods to the sand.
const tall=6.7
type Foot={x:number,z:number,y:number,yaw:number,guests:boolean}
export function feet():Foot[]{
 const {r,l}=both(),mid=l.find(20.3,0),put=(w:typeof r,s:number,guests:boolean):Foot=>{const q=w.on(s),d=hypot(q.back[0]-q.edge[0],q.back[2]-q.edge[2]),p=along(q.edge,q.back,gap.feet/d);return {x:p[0],z:p[2],y:q.edge[1]+.55,yaw:atan2(q.edge[0]-q.back[0],q.edge[2]-q.back[2]),guests}}
 return [...gapsL.map(s=>put(l,mid+s,true)),...gapsR.map(s=>put(r,s,false))]
}
const nod=.2
function boxes(b:Body,low:boolean){
 for(const {x,z,y,yaw} of feet()){const c=Math.cos(yaw),s=sin(yaw),at=(u:number,v:number,d:number):P3=>[x+u*c+(d+v*nod)*s,y+v,z-u*s+(d+v*nod)*c],w=(v:number)=>.66+1.12*v/tall,B=black()
  // The lamps light their own frame: grey blue lattice on a dark back, not a black hole (974).
  b.hue=[7,8,9.2];for(const e of [-1,1]){b.bar(B,at(e*w(0),-.6,-.25),at(e*w(tall),tall,-.25),.12,.62);b.bar(B,at(e*w(0)*.3,-.6,-.3),at(e*w(tall)*.3,tall,-.3),.08,.4)}
  b.hue=[3.2,3.7,4.3];b.quad(B,at(-w(0),0,-.52),at(w(0),0,-.52),at(w(tall),tall,-.52),at(-w(tall),tall,-.52),[0,1,0]);b.quad(B,at(w(0),0,-.56),at(-w(0),0,-.56),at(-w(tall),tall,-.56),at(w(tall),tall,-.56),[0,1,0])
  b.hue=[7,8,9.2];if(!low)for(let i=0;i<7;i++){const v=tall*(i+.3)/7.6;b.bar(B,at(-w(v),v,.02),at(w(v),v,.02),.06,.1,false);if(i<4)b.bar(B,at((i%2?-1:1)*w(v),v,0),at((i%2?1:-1)*w(v+.9),v+.9,0),.05,.07,false)}
  b.hue=undefined;const cap=paint('steel',0x4c545c),h=tall-.32;b.quad(cap,at(-w(h)-.04,h,.12),at(w(h)+.04,h,.12),at(w(tall)+.04,tall,.12),at(-w(tall)-.04,tall,.12));b.quad(cap,at(-w(tall)-.04,tall,.12),at(w(tall)+.04,tall,.12),at(w(tall)+.04,tall,-.6),at(-w(tall)-.04,tall,-.6),[1,0,0])}
}
let ways:{r:ReturnType<typeof smooth>,l:ReturnType<typeof smooth>}|undefined
const both=()=>ways??={r:smooth(ribbon),l:smooth(lens)}
export function roof(s:Stage){
 const {low,night,evening}=s,up=night||evening,root=group(s.root,0,0,middle),b=new Body();root.name='Roof';const spots:Spot[]=[]
 late=up
 const mid=both().l.find(20.3,0);canopy(b,ribbon,{low,up,fold:5.9,step:.85,deep:.56,gaps:gapsR,bare:[22.7,30],through:r=>r.edge[0]<-19&&r.edge[2]>-11&&r.edge[2]<24,spots});canopy(b,lens,{low,up,fold:5.7,step:1.35,deep:.86,gaps:gapsL.map(s=>mid+s),tail:true,spots})
 // The ribbon goes over the lens where they cross: a wall of the same sheet closes the step between them.
 for(const k of [-1,1]){const p=both().r,e=[0,3.2,6.4,9.6,12.8,16].map(d=>p.on(k>0?p.long*.0+d:p.long-d));for(let i=1;i<e.length;i++){const A=e[i-1].edge,C=e[i].edge,Q:P3[]=[[A[0],13.4,A[2]],[C[0],13.4,C[2]],lower(C,.9),lower(A,.9)];b.hue=[.8,.8,.8];k>0?b.quad(bronze(),...Q as [P3,P3,P3,P3],[1,0,0]):b.quad(bronze(),Q[1],Q[0],Q[3],Q[2],[1,0,0]);b.hue=undefined}}
 // What hangs under it: clusters of loudspeakers, two trusses with show lights before the corners.
 const hung:[number,number,number][]=[[-21.8,20,15.4],[-22.4,-4,15.6],[-18,-31,15.2],[4,-38.6,15],[20,-38.4,15],[25,-20,14.1],[23.4,5,14.5],[26,27.6,13.7],[12.5,42.2,15.2],[-6.5,42,15.2]]
 for(const [x,z,y] of hung){const yaw=atan2(-x,-z),c=Math.cos(yaw),n=sin(yaw),at=(u:number,v:number,d:number):P3=>[x+u*c+d*n,y+v,z-u*n+d*c];b.pipe(black(),[at(0,0,0),at(0,1.6,0)],.03,4);for(let i=0;i<3;i++)b.bar(black(),at(-.5,-.2-.44*i,.05-.1*i),at(.5,-.2-.44*i,.05-.1*i),.72,.42)}
 if(!low)for(const [p,q] of [[[-20.6,14.4,26.5],[-24,14.4,8]],[[-20.4,14.4,-26],[-23.6,14.4,-9]]] as [P3,P3][]){for(const [u,v] of [[0,0],[0,.5]])b.pipe(black(),[[p[0]+u,p[1]+v,p[2]],[q[0]+u,q[1]+v,q[2]]],.03,4);const n=15;for(let i=0;i<=n;i++){const o=along(p,q,i/n);if(i<n)b.pipe(black(),[[o[0],o[1]+(i%2?.5:0),o[2]],(()=>{const e=along(p,q,(i+1)/n);return [e[0],e[1]+(i%2?0:.5),e[2]] as P3})()],.016,3);if(i%2)b.slab(black(),o[0],o[1]-.36,o[2],.3,.46,.34)}for(const t of [.1,.9]){const o=along(p,q,t);b.pipe(black(),[[o[0],o[1]+.5,o[2]],[o[0],o[1]+2.6,o[2]]],.012,3)}}
 if(up)boxes(b,low)
 // By day the small floods are pale plates that look down at the sand, four to a field, one missing here and there.
 // Black heads of floods, each in a yoke under the bars. One in six has pale glass (photograph 535).
 if(!up&&!low)spots.forEach(({at:[x,y,z]},i)=>{const n=hash(i,5)<.3?3:4,yaw=atan2(-x,-z),c=Math.cos(yaw),q=sin(yaw),gap=.78+.2*hash(i,2),iron=paint('steel',0x1b1d20)
  for(let j=0;j<n;j++){const h=hash(i,j+11),u=(j-(n-1)/2)*gap+.16*(h-.5),nod=.10+.12*hash(j,i),P=(a:number,d:number,e:number):P3=>[x+(u+a)*c+e*q,y+d,z-(u+a)*q+e*c]
   b.bar(iron,P(0,.09+nod,-.15),P(0,.09-nod,.15),.38,.12);b.bar(paint('steel',h<.17?0xb9b8a8:0x3a4046),P(0,.02+nod,-.13),P(0,.02-nod,.13),.33,.03)
   for(const e of [-.23,.23])b.bar(iron,P(e,.07,0),P(e*.8,.36,0),.045,.02,false);b.bar(iron,P(-.19,.36,0),P(.19,.36,0),.045,.02,false)}})
 b.into(root);pieces(settle(root,{cell:64}))

 const row=spots.map(({at:[x,y,z],to,one},i)=>({x,z,h:y,pole:'none' as const,plain:true,colour:0x1d1f22,neck:.1,lamps:{cols:one?1:3,rows:1,form:'bars' as const,size:.42,gap:[.72+.2*hash(i,2),.5] as const},aim:to}))
 // Seven floods to a frame: four over three above the guests, two columns of three on the ribbon, here and there an eighth between them or one less.
 if(up){const big=feet().flatMap(({x,z,y,yaw,guests},i)=>{const put=(v:number,cols:number,rows:number,gx:number)=>{const d=v*nod+.05;return {x:x+d*sin(yaw),z:z+d*Math.cos(yaw),h:y+v,pole:'none' as const,plain:true,colour:0x15171a,neck:.1,lamps:{cols,rows,form:'bars' as const,size:.62,gap:[gx,.86] as const,body:0x15171a},aim:[x+40*sin(yaw),z+40*Math.cos(yaw)] as const}};return guests?[put(5.25,4,1,.86),put(4.38,3,1,.86)]:[put(hash(i,3)<.3?4.85:4.45,2,hash(i,3)<.3?2:3,1.72),...(hash(i,6)<.35?[put(5.3,1,1,.86)]:[])]})
  masts(root,big,{lit:true,low,level:night?1:.25});masts(root,row,{lit:true,low,level:night?.30:.16})}
}

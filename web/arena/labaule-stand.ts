// The two stands of La Baule. The big one on the south side is of white concrete with fifteen rows, and over it lies a
// roof that looks up at the sky: nineteen beams of glued timber, laths across them and a skin the daylight comes
// through. The far one stands on the ground floor of a flat house, with planks along its back and white tents on its roof.
import type {Body,P3} from './body'
import type {Cloths} from './labaule-cloth'
import {east,stand} from './labaule-plan'
import {Face} from './joinery'
import {lot} from './lived'
import type {Print} from './parts'
import {flagpoles} from './real/poles'
import type {Stage} from './real/stage'
import {curtain,frame,pagoda} from './real/tent'
import {Tiers,alu,black,every,galv} from './real/tiers'
import {paint} from './surfaces'

const {PI,abs,floor,max,min,round,sin}=Math
const WHITE=0xf6f5f0,GREY=0x8b9196,BEAM=0xb68458,LATH=0x9a744b
const white=()=>paint('fibre',WHITE),tube=()=>paint('fibre',0xf0f0ec)
// Where things stand along the big stand, in metres from its left end as the lawn sees it. The rows are walked up on broad
// flights of steps. High mouths open half way up between two white walls, each with a landing in front of it, and low ones
// at the foot of the rows beside a tall wall; `side` says on which hand the wall or the flight of steps lies. Left and
// right of the press box all of it is turned about.
const flights=[16.75,33.3,40.2,49.95,66.15,82.55] as const
const high=[[2.9,-1],[19.1,-1],[37.8,1],[47.6,1],[63.8,1],[80.2,1],[96.7,1]] as const
const low_=[[15.1,-1],[30.9,-1],[51.9,1],[67.5,1],[84.2,1]] as const
// The breeze of a morning in June, off the marsh and out to the sea, for all flags of the ring.
export const WIND=-.6
export function big(stage:Stage,cloth:Cloths){
 const mid=(stand.z0+stand.z1)/2,half=(stand.z1-stand.z0)/2,t=new Tiers(stage,{x:stand.x,z:mid,yaw:-PI/2},17),{b,low,r}=t,{rows,tread,rise,y:Y}=stand
 const X=(u:number)=>u-half,at=(j:number)=>Y+rise*j,top=at(rows-1),back=-rows*tread,w=white(),floor_=paint('concrete',0xb9b5ab),grey=paint('concrete',0xc9c7c1),deep=paint('render',0x191a1b),tint=(k:number)=>{k*=2.7;b.hue=[k*.985,k,k*1.045]}
 const edges=[-half,...flights.map(X),half],cuts=[...high.map(([u])=>({x0:X(u)-1.35,x1:X(u)+1.35,from:2,to:8})),...low_.flatMap(([u,s])=>{const q=[X(u)+s*.3,X(u)+s*2.3].sort((a,c)=>a-c),e=[X(u)-s*2.2,X(u)+s*.3].sort((a,c)=>a-c);return [{x0:q[0],x1:q[1],from:0,to:4},{x0:e[0],x1:e[1],from:2,to:4}]})]
 t.rows({edges,aisle:1.5,gap:low?1.02:.485,steps:0xffffff,tier:{z:0,y:Y,rows,tread,rise},cuts,colour:(x,j)=>(floor(x*2.1)*7+j*13)%17===0?0x9aa0a3:GREY,shell:true,whole:4,full:(x,j)=>j>12&&abs(x-X(36))<7?.80:.99,hoops:0,ends:true,deck:0xbab6ad})
 // A white wall that lies across the stand, z along it: its two faces, its coping and its front edge.
 const across=(x:number,thick:number,line:[number,number][],foot:number)=>{
  const u=x-thick/2,v=x+thick/2;for(let i=1;i<line.length;i++){const [z0,y0]=line[i-1],[z1,y1]=line[i];tint(.92+.10*r());b.quad(w,[v,foot,z0],[v,foot,z1],[v,y1,z1],[v,y0,z0]);b.quad(w,[u,foot,z1],[u,foot,z0],[u,y0,z0],[u,y1,z1]);tint(1.02);b.quad(w,[u,y0,z0],[v,y0,z0],[v,y1,z1],[u,y1,z1])}
  const [z,y]=line[0];b.quad(w,[u,foot,z],[v,foot,z],[v,y,z],[u,y,z]);const [q,h]=line[line.length-1];b.quad(w,[v,foot,q],[u,foot,q],[u,h,q],[v,h,q]);b.hue=undefined}
 // Rails of white tube, three or four of them, with a post every two metres.
 const rails=(p:P3,q:P3,h=1.0,n=3)=>{for(let k=0;k<n;k++){const y=h*(k+1)/n;if(low&&k%2!==(n-1)%2)continue;b.pipe(tube(),[[p[0],p[1]+y,p[2]],[q[0],q[1]+y,q[2]]],k===n-1?.026:.017,low?3:5)}const m=max(1,round(Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])/2));for(let i=0;i<=m;i++){const o:P3=[p[0]+(q[0]-p[0])*i/m,p[1]+(q[1]-p[1])*i/m,p[2]+(q[2]-p[2])*i/m];b.pipe(tube(),[o,[o[0],o[1]+h,o[2]]],.024,low?3:5)}}
 // In front of the rows: a white wall a man high with a rail on it, and at its foot three steps of concrete where one may stand.
 // The wall is open where a low mouth lets people in, and steps forward beside it, with a blue arrow for wheels and prams.
 const parts:[number,number][]=[];{let a=-half;for(const [u,s] of low_){const q=[X(u)+s*.3,X(u)+s*2.2].sort((p,c)=>p-c);parts.push([a,q[0]]);a=q[1]}parts.push([a,half])}
 for(const [p,q] of parts){
  const n=max(1,round((q-p)/4.05));for(let i=0;i<n;i++){const u=p+(q-p)*i/n,v=p+(q-p)*(i+1)/n;tint(.93+.09*r());b.quad(w,[u,.2,.16],[v,.2,.16],[v,Y+.10,.16],[u,Y+.10,.16],[1,0,0])}b.hue=undefined
  b.quad(w,[p,Y+.10,.16],[q,Y+.10,.16],[q,Y+.10,-.06],[p,Y+.10,-.06],[1,0,0]);rails([p,Y+.08,.05],[q,Y+.08,.05],.95)
 }
 for(let j=0;j<3;j++){const z=3.05-j*.92,y=.06+j*.16;for(const [p,q] of parts){tint(.94+.06*r());b.quad(floor_,[p,y,z],[q,y,z],[q,y,z-.92],[p,y,z-.92],[1,0,0]);b.quad(floor_,[p,y-.16,z],[q,y-.16,z],[q,y,z],[p,y,z],[1,0,0]);b.hue=undefined
  for(let x=p+.4;x<q-.3;x+=(low?1.25:.53)*(.85+.4*r()))if(r()<(j?.93:.86))t.person(x,y,z-.45,r()<(j===2?.72:.94))}}
 for(const [k,[u,s]] of low_.entries()){
  const g=X(u)+s*.3,e=X(u)+s*2.3,f=X(u)-s*2.2,z=-5*tread,l=min(g,e),m=max(g,e),y5=at(5),wall=(a:number,c:number,v0:number,v1:number,q:number,mat=w)=>b.quad(mat,[min(a,c),v0,q],[max(a,c),v0,q],[max(a,c),v1,q],[min(a,c),v1,q],[1,0,0])
  // The way in at the level of the ground, the tall wall that climbs beside it, and the back with the passage under the rows.
  b.quad(grey,[l,.05,.2],[m,.05,.2],[m,.05,z],[l,.05,z],[1,0,0]);across(e,.22,[[.18,Y+.95],[z,y5+.95]],.05);across(g,.18,[[.1,Y+.1],[-2*tread,at(2)+.1],[z,at(2)+.1]],.05)
  tint(.94);wall(g,e,2.25,y5+.06,z);wall(g,g+s*.35,.05,2.25,z);wall(e-s*.3,e,.05,2.25,z);b.hue=undefined;wall(g,e,.05,2.3,z-1.6,deep);for(let i=0;i<2;i++)t.person(g+s*(.6+.9*r()),.05,-1-2.4*r(),false)
  // The landing on the other side of it, a white wall behind it with a rail where the rows go on.
  b.quad(grey,[min(g,f),at(2)+.01,-2*tread],[max(g,f),at(2)+.01,-2*tread],[max(g,f),at(2)+.01,z],[min(g,f),at(2)+.01,z],[1,0,0]);tint(.96+.05*r());wall(g,f,at(2),y5+.06,z+.02);b.hue=undefined;rails([min(e,f),y5+.04,z-.05],[max(e,f),y5+.04,z-.05]);across(f,.14,[[-2*tread,at(2)+.9],[z,y5+.75]],at(2))
  for(let i=0;i<(low?2:6);i++)t.person(f+s*(.5+1.8*r()),at(2)+.01,-1.9-1.8*r(),r()<.3)
  // The piece of wall that steps forward.
  const a=g-s*5.2,F=1.0,H=Y+.42;tint(.98+.05*r());b.slab(w,(a+g)/2,H/2,F-.09,abs(g-a),H,.18,'b');for(const o of [a+s*.09,g-s*.09])b.slab(w,o,H/2,F/2,.18,H,F-.2,'b');b.hue=undefined;b.quad(floor_,[min(a,g),Y-.1,F],[max(a,g),Y-.1,F],[max(a,g),Y-.1,0],[min(a,g),Y-.1,0],[1,0,0]);rails([min(a,g),H,F-.09],[max(a,g),H,F-.09],.62,2)
  const p=(q:number,v:number)=>t.world([q,v,F+.012]),c=g-s*.75;cloth.quad(p(c-.34,1.62),p(c+.34,1.62),p(c+.34,2.18),p(c-.34,2.18),'ramp');for(let i=0;i<(low?2:6);i++)t.person(min(a,g)+.5+(abs(g-a)-1)*r(),Y-.1,.45,false);void k
 }
 for(const [k,[u,s]] of high.entries()){
  // Landing, two walls that climb with the rows, the door at the end between them, and over it the rail of the row above.
  const x=X(u),F=at(2)+.01,z0=-2*tread,z1=-3.9*tread,z2=-9*tread,l=x-1.35,e=x+1.35;b.quad(grey,[l,F,z0],[e,F,z0],[e,F,z2],[l,F,z2],[1,0,0]);tint(.9);b.quad(w,[l,at(1),z0],[e,at(1),z0],[e,F,z0],[l,F,z0],[1,0,0]);b.hue=undefined
  for(const q of [l,e])across(q,.20,[[z1,at(3.9)+.95],[(z1+z2)/2,at(6.45)+.95],[z2,at(9)+.95]],F-.3);tint(.93);b.quad(w,[l,F+2.05,z2+.03],[e,F+2.05,z2+.03],[e,at(9)+.1,z2+.03],[l,at(9)+.1,z2+.03],[1,0,0]);b.quad(w,[l,F,z2+.03],[l+.55,F,z2+.03],[l+.55,F+2.05,z2+.03],[l,F+2.05,z2+.03],[1,0,0]);b.quad(w,[e-.55,F,z2+.03],[e,F,z2+.03],[e,F+2.05,z2+.03],[e-.55,F+2.05,z2+.03],[1,0,0]);b.hue=undefined
  b.quad(deep,[l+.5,F,z2-.5],[e-.5,F,z2-.5],[e-.5,F+2.1,z2-.5],[l+.5,F+2.1,z2-.5],[1,0,0]);rails([l,at(9)+.08,z2],[e,at(9)+.08,z2]);rails([l,F,z0-.03],[e,F,z0-.03],1.32)
  if(k!==2){const g=(q:number,v:number):P3=>t.world([x+q,v,z0+.03]);cloth.quad(g(-1.42,F+.60),g(1.42,F+.60),g(1.42,F+1.30),g(-1.42,F+1.30),'sign')}
  for(let i=0;i<(low?2:5);i++)t.person(l+.4+(e-l-.8)*r(),F,z0-.4-1.0*r(),false);if(r()<.7)t.person(x+s*.3,F,-5.4,false,r()*2)
 }
 // Before the middle the wall comes forward as a block, a head higher, for those who are announced.
 {const a=X(36.6),e=X(44.6),F=1.25,H=Y+1.02;for(let i=0;i<2;i++){tint(.97+.06*r());b.slab(w,a+(e-a)*(i+.5)/2,H/2,F-.09,(e-a)/2-.012,H,.18,'b')}tint(.95);for(const o of [a+.09,e-.09])b.slab(w,o,H/2,F/2,.18,H,F-.2,'b');b.hue=undefined;b.quad(floor_,[a,Y,F],[e,Y,F],[e,Y,0],[a,Y,0],[1,0,0]);rails([a,H,F-.09],[e,H,F-.09],.35,1);for(let i=0;i<(low?4:13);i++)t.person(a+.5+(e-a-1)*r(),Y,.3+.5*r(),false)}
 // The walk along the top lies a metre over the last row, behind a white wall with a rail. Where the steps end, five more lead up.
 const WALK=top+.95,W0=back,W1=back-2.6,N=18,step=2*half/N;b.quad(floor_,[-half,WALK,W0],[half,WALK,W0],[half,WALK,W1],[-half,WALK,W1],[1,0,0])
 {let a=-half+1.5;for(const x of [...edges.slice(1,-1),half-.75]){const q=x-.8;if(q-a>.4){const n=max(1,round((q-a)/4));for(let i=0;i<n;i++){tint(.94+.08*r());b.quad(w,[a+(q-a)*i/n,top,W0+.02],[a+(q-a)*(i+1)/n,top,W0+.02],[a+(q-a)*(i+1)/n,WALK+.06,W0+.02],[a+(q-a)*i/n,WALK+.06,W0+.02],[1,0,0])}b.hue=undefined;rails([a,WALK,W0-.05],[q,WALK,W0-.05],1.05,4)}a=x+.8
   for(let i=0;i<5;i++)b.slab(grey,x,top+.95*(i+.5)/5,W0-.12-.28*i,1.5,.95/5+.01,.30,'b')}}
 // The wall at the back, bay after bay: cloth against the wind with a clear pane in it, a black rail, and over that ribbed
 // sheets that let the daylight through.
 const rib=paint('canvas',0xb4bdc6),net=paint('canvas',0xb9b8b0),iron=paint('steel',0x33373a);b.quad(w,[-half,WALK,W1],[half,WALK,W1],[half,WALK+.5,W1],[-half,WALK+.5,W1],[1,0,0])
 for(let i=0;i<N;i++){
  const a=-half+i*step+.34,c=a+step-.68,k=r(),n_=.62+.12*r();b.hue=[n_,n_*.985,n_*.94];const cloth_=(p:number,q:number,v0:number,v1:number)=>b.quad(net,[p,WALK+v0,W1-.03],[q,WALK+v0,W1-.03],[q,WALK+v1,W1-.03],[p,WALK+v1,W1-.03],[1,0,0])
  // One sees the sky and the pines through the pane, so it is a hole in the cloth.
  if(k<.8){const l=a+(c-a)*(k<.4?.06:.30),e=l+(c-a)*(k<.4?.58:.62);cloth_(a,l,.5,2.3);cloth_(e,c,.5,2.3);cloth_(l,e,.5,.95);cloth_(l,e,2.12,2.3)}else cloth_(a,c,.5,2.3)
  b.hue=undefined
  b.slab(iron,(a+c)/2,WALK+2.36,W1-.02,c-a,.13,.10,'lr')
  const n=low?2:8;for(let j=0;j<n;j++){const p=a+(c-a)*j/n,q=a+(c-a)*(j+1)/n;{const q=.98+.16*r();b.hue=[q,q,q*1.01]}b.quad(rib,[p,WALK+2.42,W1-.06],[q,WALK+2.42,W1-.06],[q,WALK+3.85,W1-.06],[p,WALK+3.85,W1-.06],[0,1,0]);b.hue=undefined;if(j&&!low)b.quad(iron,[p-.025,WALK+2.42,W1-.045],[p+.025,WALK+2.42,W1-.045],[p+.025,WALK+3.85,W1-.045],[p-.025,WALK+3.85,W1-.045],[0,1,0])}
 }
 for(let i=0;i<(low?9:27);i++)t.person(-half+1.6+(2*half-3.2)*r(),WALK,W0-.4-1.5*r()*r(),r()<.35)
 // The roof. Nineteen beams of glued timber: each stands on a post behind the walk, is held once more by a strut from the
 // edge of the walk, and runs out over the first row, thinner as it goes.
 const z0=W1-.75,front=.35,lean=(z:number)=>WALK+4.35+(15.75-WALK-4.35)*(z-z0)/(front-z0),BEAM_=paint('timber',BEAM),lath=paint('timber',LATH)
 for(let i=0;i<=N;i++){
  const x=-half+.12+(2*half-.24)*i/N,k=.84+.22*r(),dark=[k*.62,k*.60,k*.58] as P3;b.hue=[k,k*.985,k*.96]
  const cut=low?[0,.5,1]:[0,.3,.62,.84,1],deep_=(q:number)=>1.30-.80*max(0,(q-.12)/.88)**1.15;for(let j=1;j<cut.length;j++){const q0=cut[j-1],q1=cut[j],P=(q:number,d:number,s:number):P3=>{const z=z0+(front-z0)*q;return [x+s*.12,lean(z)-d,z]};for(const s of [-1,1]){const g:[P3,P3,P3,P3]=[P(q0,deep_(q0),s),P(q1,deep_(q1),s),P(q1,.05,s),P(q0,.05,s)];s<0?b.quad(BEAM_,g[0],g[1],g[2],g[3]):b.quad(BEAM_,g[1],g[0],g[3],g[2])}b.quad(BEAM_,P(q0,deep_(q0),-1),P(q0,deep_(q0),1),P(q1,deep_(q1),1),P(q1,deep_(q1),-1))}
  // The post, straight up to the beam, with a short haunch where the two are bolted.
  const K=(s:number,l:[number,number][]):P3[]=>l.map(([y,z])=>[x+s*.13,y,z]),l:[number,number][]=[[WALK-.05,W1-.62],[WALK-.05,W1+.10],[lean(W1)-1.42,W1+.10],[lean(W1+.5)-1.22,W1+.5],[lean(W1-.62)-.9,W1-.62]],p=K(-1,l),q=K(1,l);for(let j=2;j<5;j++){b.tri(BEAM_,p[0],p[j-1],p[j]);b.tri(BEAM_,q[0],q[j],q[j-1])}for(let j=1;j<3;j++)b.quad(BEAM_,p[j],q[j],q[j+1],p[j+1])
  b.hue=dark;b.bar(BEAM_,[x,WALK+.02,W0-.16],[x,lean(-7.9)-.85,-7.9],.17,.19,false);b.hue=undefined
  if(!low){b.slab(galv(),x,WALK+.12,W0-.18,.26,.26,.3,'b');b.bar(iron,[x,lean(-7.75)-1.28,-8.12],[x,lean(-7.9)-.62,-7.72],.05,.30,false);b.slab(galv(),x,lean(front)-.33,front+.02,.28,.46,.05,'k')}
 }
 // Eleven laths on edge over the beams, and one light bar down the middle of every bay.
 const purlins=11;for(let j=0;j<=purlins;j++){const z=z0+.75+(front-.45-z0-.75)*j/purlins,n=low?3:N;for(let i=0;i<n;i++){const k=.84+.26*r();b.hue=[k,k*.985,k*.96];b.slab(lath,-half+2*half*(i+.5)/n,lean(z)-.03-(j?0:.10),z,2*half/n,j?.27:.46,.12,'tlr',[1,0,0])}b.hue=undefined}
 if(!low)for(let i=0;i<N;i++){for(const t of [.26,.5,.74]){const x=-half+step*(i+t)+.05*(r()-.5);b.hue=[.86,.85,.84];b.bar(lath,[x,lean(z0+1)-.02,z0+1],[x,lean(front-.5)-.02,front-.5],.045,.10,false)}
  if(i%4===1||i===N-2){const p=-half+step*i+.2,q=p+step-.4,m=z0+(front-z0)*.52;b.hue=[.72,.70,.68];for(const [a,c,u,v] of [[p,q,z0+2.2,m],[q,p,z0+2.2,m],[p,q,m,front-1.2],[q,p,m,front-1.2]] as const)b.bar(lath,[a,lean(u)-.30,u],[c,lean(v)-.30,v],.05,.05,false)}}b.hue=undefined
 // The skin in sheets, some of them greener than others after ten winters under the cypresses.
 const skin=paint('canvas',0xbcc2c8);for(let i=0;i<(low?9:54);i++){const n=low?9:54,a=-half-.35+(2*half+.7)*i/n,c=a+(2*half+.7)/n,k=.92+.12*r();b.hue=[k*.99,k,k*.96];b.leaf(skin,[a+.015,lean(front+.35)+.15,front+.35],[c-.015,lean(front+.35)+.15,front+.35],[c-.015,lean(z0-.5)+.15,z0-.5],[a+.015,lean(z0-.5)+.15,z0-.5],[0,0,1])}b.hue=undefined
 // A gutter of grey sheet along the front edge, and the same at both ends.
 const gutter=paint('zinc',0x9fabb1);b.slab(gutter,0,lean(front)+.05,front+.42,2*half+.8,.36,.16,'',[1,0,0]);for(const s of [-1,1])b.bar(gutter,[s*(half+.38),lean(front+.4)+.05,front+.4],[s*(half+.38),lean(z0-.5)+.05,z0-.5],.07,.34)
 // Both ends: a white wall that falls with the rows, with its coping, and a sheet of pale cloth between the last post and its strut.
 for(const s of [-1,1]){
  const x=s*(half+.16),n=low?3:9,e:[number,number][]=[[.4,Y+.35]];for(let i=0;i<=n;i++){const z=-1.2+(back+.6)*i/n;e.push([z,at(-z/tread)+1.0])}e.push([W1,WALK+1.05]);across(x,.34,e,0)
  const o=s*(half-.05),f=(y:number,z:number):P3=>[o,y,z];b.leaf(net,f(WALK+1.0,W0-.1),f(WALK+.5,W1),f(lean(W1)-1.3,W1),f(lean(-8.4)-1.0,-8.4))
 }
 // Outside, the same wall is hung with slabs of white concrete, course over course with open joints. Up under the walk is a room with a pane as tall as
 // a man and a rail before it, on the ground a shutter of grey sheet with red letters beside it and a door of glass (photograph 0086).
 for(const s of [-1,1]){
  const X_=s*(half+.345),zs=[.4,-1.2,back-.6,W1],ys=[Y+.35,at(1.2/tread)+1.0,at(-(back-.6)/tread)+1.0,WALK+1.05],crown=(z:number)=>{for(let i=1;i<4;i++)if(z>=zs[i])return ys[i-1]+(ys[i]-ys[i-1])*(zs[i-1]-z)/(zs[i-1]-zs[i]);return ys[3]}
  const face=(m:Parameters<typeof b.quad>[0],z0:number,z1:number,y0:number,y1:number,o=0)=>{const P=(z:number,y:number):P3=>[X_+s*o,y,z],[p,q]=s>0?[max(z0,z1),min(z0,z1)]:[min(z0,z1),max(z0,z1)];b.quad(m,P(p,y0),P(q,y0),P(q,y1),P(p,y1),[0,0,1])}
  const reach=(y:number)=>{let z=.4;while(z>W1&&crown(z)<y)z-=.1;return z},slab_=1.16,wide=2.42,joint=paint('concrete',0x8f908c)
  for(let i=0,y=0;y<WALK+.9;i++,y+=slab_){
   const e=reach(y+slab_*.5);if(e-W1<.6)break
   for(let z=W1,j=0;z<e;j++){const q=min(e,z+(j?wide:i%2?wide*.5:wide));if(!low){tint(.90+.12*lot([i,j,s],5));face(w,z+.008,q-.008,y+.008,min(y+slab_,crown(q))-.008,.012);b.hue=undefined}z=q}
   face(joint,W1,e,y-.006,y+.006,.006)
  }
  const frame_=paint('steel',0xd9dbd9),glass_=paint('glass',0x55666d),zc=W1+2.6,yw=WALK-1.9;face(glass_,zc-1.25,zc+1.25,yw,yw+2.2,.02);for(const z of [-1.25,-.42,.42,1.25])face(frame_,zc+z-.04,zc+z+.04,yw-.04,yw+2.24,.05);for(const y of [-.04,2.2])face(frame_,zc-1.29,zc+1.29,yw+y-.04,yw+y+.04,.05)
  if(!low){for(let i=0;i<=22;i++)face(galv(),zc-1.65+3.3*i/22-.012,zc-1.65+3.3*i/22+.012,yw-.25,yw+.85,.34);face(galv(),zc-1.68,zc+1.68,yw+.83,yw+.89,.35);face(galv(),zc-1.68,zc+1.68,yw-.28,yw-.20,.35);for(const z of [-1.66,1.66])b.bar(galv(),[X_,yw-.24,zc+z],[X_+s*.35,yw-.24,zc+z],.05,.05,false)}
  const sheet_=paint('sheet',0xa9afb1);face(sheet_,W1+.5,W1+4.1,.05,2.25,.03);if(!low)for(let i=0;i<=18;i++)face(paint('sheet',0x8b9193),W1+.5+3.6*i/18-.012,W1+.5+3.6*i/18+.012,.05,2.25,.036)
  face(glass_,W1+4.4,W1+6.3,.05,2.3,.03);for(const z of [4.4,5.35,6.3])face(frame_,W1+z-.05,W1+z+.05,.05,2.34,.05);face(paint('steel',0xb0322c),W1+4.45,W1+6.25,1.75,2.0,.045)
 }
 // The press sits in a white box that hangs under three bays of the roof over the last rows: a sill, a front of glass with the name of the show on it, and a white band up to the laths.
 {
  const c=-half+6.5*step,a=c-1.5*step+.1,e=c+1.5*step-.1,z=-4.7,zb=W1+.1,y=WALK+1.55,g0=y+.46,g1=g0+2.25,h=lean(z)-.55;tint(1)
  for(let i=0;i<3;i++){const p=a+(e-a)*i/3+.006,q=a+(e-a)*(i+1)/3-.006;tint(.97+.05*r());b.quad(w,[p,y,z],[q,y,z],[q,g0,z],[p,g0,z],[1,0,0]);b.quad(w,[p,g1,z+.10],[q,g1,z+.10],[q,h,z+.10],[p,h,z+.10],[1,0,0])}
  tint(.92);b.quad(w,[a,y,zb],[e,y,zb],[e,y,z],[a,y,z],[1,0,0]);b.quad(w,[a,g1,z+.1],[a,g1,z],[e,g1,z],[e,g1,z+.1],[1,0,0]);b.quad(w,[a,g0,z],[e,g0,z],[e,g0,z-.1],[a,g0,z-.1],[1,0,0]);for(const s of [-1,1]){const o=s<0?a:e;s<0?b.quad(w,[o,y,zb],[o,y,z],[o,h,z],[o,h,zb]):b.quad(w,[o,y,z],[o,y,zb],[o,h,zb],[o,h,z])}b.hue=undefined
  cloth.quad(t.world([a+.02,g0,z-.06]),t.world([e-.02,g0,z-.06]),t.world([e-.02,g1,z-.06]),t.world([a+.02,g1,z-.06]),'booth')
  // What carries it, the steps up to its door, three pipes beside it, and the wall with the doors under it.
  for(let i=0;i<4;i++){const x=a+.4+(e-a-.8)*i/3;b.bar(iron,[x,WALK-.3,W0-.1],[x,y,-7.6],.2,.22,false)}
  t.stair([a-4.1,WALK,W0-1.0],[a-.2,y+.1,W0-1.0],1.0);b.slab(galv(),a-.55,y+.06,W0-1.0,1.1,.08,1.3,'');for(let i=0;i<3;i++)b.pipe(paint('zinc',0xd9dad6),[[e+.55+.62*i,WALK,W1+.6],[e+.55+.62*i,lean(W1)-.5,W1+.6]],.17,low?6:10)
  tint(.95);b.slab(w,a+4.9,WALK+(y-WALK)/2,W1+1.0,3.4,y-WALK,.2,'tb');b.hue=undefined;for(let i=0;i<(low?4:12);i++)t.person(a+1+(e-a-2)*r(),WALK,W0-.5-.8*r(),r()<.3)
  b.slab(paint('fibre',0xe4e6e5),c+1.8,WALK+.95,W0-.5,5.4,.06,.7,'');for(let i=0;i<5;i++)b.slab(black(),c-.4+1.1*i,WALK+1.18,W0-.55,.5,.34,.05,'')
 }
 // Lamps hang under every second beam.
 for(let i=1;i<N;i+=2){const x=-half+.12+(2*half-.24)*i/N;b.slab(paint('fibre',0xdfe2e0),x-.9,lean(-1.2)-.36,-1.2,.42,.10,.34,'')}
 // Under the stand its back is a wall with doors, which nobody of the ring ever sees whole.
 b.quad(w,[half,0,W1-.04],[-half,0,W1-.04],[-half,WALK+.5,W1-.04],[half,WALK+.5,W1-.04],[0,1,0])
 t.shells();t.end((x,y,z,_nx,ny)=>{void ny;void x;const inside=z<-.2&&z>W1-.1&&y>Y-.5;return y>WALK+3.9?.9:inside?min(1,.80+.26*max(0,1+z/12)):y<Y&&z<.3?.94:1})
}
// The far stand, its planks, the band over them and the tents on the roof.
export function far(stage:Stage,cloth:Cloths,print:Print,world:Body){
 const mid=(east.x0+east.x1)/2,half=(east.x1-east.x0)/2,t=new Tiers(stage,{x:mid,z:east.z,yaw:0},23),{b,low,r}=t,{rows,tread,rise,y:Y}=east,back=-rows*tread,top=Y+rise*(rows-1),D=5.75,B=back-9.2,look={low,r}
 const edges=every(-half,2*half/5,5);t.rows({edges,aisle:1.1,gap:low?1.0:.50,tier:{z:0,y:Y,rows,tread,rise},colour:()=>0x9da2a4,shell:true,whole:3,full:.975,hoops:1,ends:true,deck:0x77736b})
 b.quad(paint('concrete',0xa39d92),[-half,0,.02],[half,0,.02],[half,Y,.02],[-half,Y,.02],[1,0,0])
 for(const s of [-1,1])for(let j=0;j<rows;j++)t.guard([s*half,Y+rise*j,-tread*j+.02],[s*half,Y+rise*j,-tread*(j+1)],1.05,{bars:low?9:.14,every:.77})
 for(const s of [-1,1])b.quad(paint('render',0xd9d3c4),...(s>0?[[half,0,0],[half,0,B],[half,top,B],[half,Y,0]]:[[-half,0,B],[-half,0,0],[-half,Y,0],[-half,top,B]]) as [P3,P3,P3,P3])
 // Brown planks from the last row to the roof, between posts of steel, no two of them the same brown.
 const bay=2*half/14;for(let i=0;i<14;i++){const a=-half+bay*i,n=low?3:9,y0=top+.05,h=(D-y0-.06)/n;for(let j=0;j<n;j++){const k=.72+.5*r();b.hue=[k,k*.97,k*.93];b.quad(paint('timber',0x9a6b41),[a,y0+h*j+.012,back-.1],[a+bay,y0+h*j+.012,back-.1],[a+bay,y0+h*(j+1)-.012,back-.1],[a,y0+h*(j+1)-.012,back-.1],[1,0,0])}b.hue=undefined
  b.quad(paint('render',0x1e1a17),[a,y0,back-.14],[a+bay,y0,back-.14],[a+bay,D,back-.14],[a,D,back-.14])
  b.slab(galv(),a,(top+D)/2+.5,back-.02,.12,D-top+1.2,.12,'b')
  // The band: sheets of cloth on frames, a hand of air between them.
  cloth.quad(t.world([a+.10,D+.02,back+.10]),t.world([a+bay-.10,D+.02,back+.10]),t.world([a+bay-.10,D+1.26,back+.10]),t.world([a+.10,D+1.26,back+.10]),'band',i*bay*1.02+(i>8?3:0));b.quad(alu(),[a+bay-.1,D,back+.06],[a+.1,D,back+.06],[a+.1,D+1.26,back+.06],[a+bay-.1,D+1.26,back+.06])}
 b.slab(galv(),0,D+1.3,back+.05,2*half,.05,.06,'',[1,0,0]);b.slab(paint('concrete',0xb3aea4),0,D-.1,(back+B)/2,2*half,.2,back-B,'',[1,0,0]);b.quad(paint('render',0xddd6c6),[half,0,B],[-half,0,B],[-half,D-.1,B],[half,D-.1,B],[0,1,0])
 // White on the roof: a peak at the canal end, a closed bay, and then eight open ones with their curtains tied to the posts.
 {
  const z=back-4.9,w=7.4,x0=-half+7.4,x1=half;pagoda(b,-half+4.6,D,z,0,5.4,{...look,walls:'flk',h:2.75,peak:.85})
  const f=frame(b,(x0+x1)/2,D,z,0,x1-x0,w,{...look,h:2.75,rise:1.5,bay:5.05,wall:0xe9e9e4}),l=(x1-x0)/2,n=round(2*l/5.05)
  b.quad(paint('render',0x3a3a3b),[x0,D+2.7,z+w/2-.4],[x1,D+2.7,z+w/2-.4],[x1,D+3.9,z],[x0,D+3.9,z],[1,0,0]);b.leaf(paint('canvas',0xf0f0ec),f.at(-l,0,w/2),f.at(-l+2*l/n,0,w/2),f.at(-l+2*l/n,2.7,w/2),f.at(-l,2.7,w/2))
  for(const s of [-1,1])b.leaf(paint('canvas',0xececE6),[s>0?x1:x0,D,z-w/2],[s>0?x1:x0,D,z+w/2],[s>0?x1:x0,D+2.75,z+w/2],[s>0?x1:x0,D+2.75,z-w/2]),b.tri(paint('canvas',0xf0f0ec),...(s>0?[[x1,D+2.75,z+w/2],[x1,D+2.75,z-w/2],[x1,D+4.2,z]]:[[x0,D+2.75,z-w/2],[x0,D+2.75,z+w/2],[x0,D+4.2,z]]) as [P3,P3,P3])
  for(let i=1;i<=n;i++){const x=x0+(x1-x0)*i/n-(i===n?.2:0);curtain(b,x-.2,D,D+2.65,z+w/2-.05,look,2.3);if(!low&&i<n)curtain(b,x+.22,D,D+2.65,z+w/2-.05,look,1.9)}
  for(let i=0;i<(low?18:88);i++){const x=x0+5.3+(x1-x0-6)*r(),d=r();t.person(x,D,z+w/2-.2+(d<.6?.75*r():-5.5*r()),d>.75)}
  for(let i=0;i<(low?5:13);i++){const x=x0+6+(x1-x0-7)*(i+.5)/(low?5:13),c=z-1.6+2.6*(r()-.5);b.turn(paint('canvas',0xf1efe8),x,c,[[.8,D+.05],[.77,D+.74],[0,D+.75]],low?6:12)}
 }
 // Steps of steel at either end, up to the roof.
 for(const s of [-1,1]){const x=s*(half+.95);t.stair([x,0,back+7.4],[x,D*.52,back+3.2],1.3);b.slab(alu(),x,D*.52-.03,back+2.6,1.3,.06,1.2,'');t.stair([x,D*.52,back+2.0],[x,D,back-2.2],1.3);t.scaffold([x-.6,back+2.6],[x-.6,back-2.6],q=>D*(.5+.5*q),{bay:1.7});t.guard([x-s*.6,D,back-2.2],[x-s*.6,D,back-4.4],1.1,{bars:low?9:.14})}
 // Red posts and a white chain keep the way in front of the first row free.
 for(let i=0,n=low?15:29;i<=n;i++){const x=-half+2*half*i/n;b.pipe(paint('fibre',0xb3352b),[[x,0,.62],[x,.92,.62]],.032,low?4:6);b.turn(paint('fibre',0xb3352b),x,.62,[[.17,0],[.16,.04],[.03,.07]],low?5:9);if(!low&&i<n)for(let k=0;k<4;k++){const u=(q:number):P3=>[x+2*half/n*q,.86-.22*sin(PI*q),.62];b.pipe(paint('fibre',0xe9e8e4),[u(k/4),u((k+1)/4)],.014,3)}}
 for(let i=0;i<(low?14:66);i++)t.person(-half+2*half*r(),0,1.0+2.3*r(),false)
 t.shells();t.end((x,y,z)=>z<back-1.2&&y>D?.8:1)
 // Flags of the nations on white poles, in front of the tents.
 const at:P3[]=[];for(let i=0;i<12;i++)at.push([east.x0+3.4+(2*half-6)*i/11+.4*(r()-.5),D-.1,east.z+back-.62]);flagpoles(world,print,at,{...look,h:7.6,w:1.9,turn:WIND,force:.62,flown:stage.flown,first:2})
 // Three more at the corner, where the two stands leave the way in to the trees.
 flagpoles(world,print,[[45.4,0,-71],[46.9,0,-71.6],[52.6,0,-66]],{...look,h:8.5,w:1.9,turn:WIND,force:.62,flown:stage.flown,teams:['GRE','USA','COL']})
}

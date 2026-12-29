// What stands in the ring of Al Shaqab between the fences: the clock on its pyramid, pools that lie on mats of grass, a small
// bridge of oak over one of them, tubs in a row, and the white posts of the timing with their cells on tripods.
import * as T from 'three'
import {iron,M,painted,type Craft,type P2} from './fences-craft'
import type {Leaves} from './planters-leaves'
import {print,type Forms} from './real/forms'
import {bowl,crate,green,low_,white} from './shaqab-pots'
import {watch} from './shaqab-watch'

const {PI,sin,cos,hypot}=Math
const milk=[new T.Color(1.02,1.0,.94),new T.Color(.95,.96,.86)],chalk=painted(0xf3f1ec,{wear:.35}),black=painted(0x17181b,{rough:.5,wear:.1})
const grey=M('plaster',0x55595d,{size:.6,rough:.8,wear:.2}),terra=M('clay',0xa9583a,{rough:.8}),pile=M('hedge',0x3d6b1e,{size:.4,rough:1,wear:0}),sheet=painted(0x174f7c,{rough:.30,wear:0}),oak=M('oak',0x8a5a34,{size:.9,rough:.7,wear:.3})
// A mat of long plastic grass cut out by hand, ten centimetres thick at its edge, and its fringe.
function mat(k:Craft,l:Leaves,o:readonly P2[],hole?:readonly P2[]){
 const flat=(m:ReturnType<typeof M>,q:readonly P2[],y:number,d:number,holes?:P2[][])=>k.in(0,y,0,()=>k.cut(m,q.map(([x,z]):P2=>[x,-z]),0,d,{b:.012,holes}),{rx:-PI/2})
 flat(pile,o,.045,.09,hole?[hole.map(([x,z]):P2=>[x,-z]).reverse()]:undefined);if(hole)flat(sheet,hole.map(([x,z]):P2=>[x*1.02,z*1.02]),.056,.012)
 const r=l.r,fringe=(q:readonly P2[],step:number,out:number)=>{for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],w=hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(w/step));for(let j=0;j<n;j++){const t=(j+r())/n,yaw=Math.atan2(b[1]-a[1],-(b[0]-a[0]))+(out<0?PI:0)
  l.card('grass',a[0]+(b[0]-a[0])*t,.052,a[1]+(b[1]-a[1])*t,.20+.06*r(),.085+.03*r(),{yaw:yaw+.4*(r()-.5),pitch:.75+.5*r(),tint:turf[(r()*3)|0],ao:.8,sway:0})}}}
 fringe(o,l.low?.22:.075,1);if(hole)fringe(hole,l.low?.3:.11,-1)
 // The pile leans every way, so the top is a little lighter here and darker there.
 const xs=o.map(p=>p[0]),zs=o.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),area=(x1-x0)*(z1-z0),n=(l.low?9:110)*area/3
 for(let i=0;i<n;i++){const x=x0+(x1-x0)*r(),z=z0+(z1-z0)*r();if(!inside(o,x,z)||hole&&inside(hole,x,z))continue;l.card('grass',x,.082,z,.15,.040+.02*r(),{yaw:r()*6.3,pitch:.9*(r()-.2),tint:turf[(r()*3)|0],ao:.92,sway:0})}
}
const turf=[new T.Color(.26,.40,.20),new T.Color(.21,.34,.17),new T.Color(.33,.46,.24)]
function inside(o:readonly P2[],x:number,z:number){let c=false;for(let i=0,j=o.length-1;i<o.length;j=i++){const [a,b]=o[i],[d,e]=o[j];if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c}
// An outline that somebody has cut with a knife along a garden hose.
const blot=(rx:number,rz:number,seed:number,n=22):P2[]=>Array.from({length:n},(_,i)=>{const a=i*2*PI/n,q=1+.16*sin(2*a+seed)+.10*sin(3*a+seed*2.3)+.04*sin(5*a+seed);return [rx*q*cos(a),rz*q*sin(a)]})
const reeds=(k:Craft,l:Leaves,x:number,z:number,h:number)=>{const r=l.r;crate(k,grey,x,z,.40,.30,.3*(r()-.5));for(let i=0,n=l.low?4:11;i<n;i++){const a=i*2.4,q=.03+.12*r(),f=.7+.4*r();l.card(i%4?'sedge':'reed',x+q*cos(a),.24,z+q*sin(a),.46+.2*r(),h*(.62+.45*r()),{yaw:r()*6.3,pitch:.16*(r()-.5),roll:.22*(r()-.5),tint:new T.Color(.40*f,.50*f,.40*f),ao:.75,sway:.5,bend:.14*r()})}}
const violas=(l:Leaves,x:number,z:number,w:number,d:number,y:number)=>{const r=l.r,n=l.low?7:34;for(let i=0;i<n;i++)l.dome(i%3?'petunias':'broad',[x+(r()-.5)*w,y+.02*r(),z+(r()-.5)*d],[.09,.06+.03*r(),.09],l.low?2:4,.075,{shade:.7,tint:i%3?milk[i&1]:green})}
export const set:Forms['set']={
 // The clock on a pyramid of navy board, twice as high as a man, violas round its foot.
 clock(k,l,site,low){
  const ink=painted(0x14284f,{wear:.12,rough:.36}),r=l.r,S=.62,h=1.10
  for(let q=0;q<4;q++)k.in(0,0,0,()=>k.raw(print(site,'plain',[.1,.72,.9,1]),[-S,.12,S,S,.12,S,.09,h,.09,-.09,h,.09],[0,.5,.86,0,.5,.86,0,.5,.86,0,.5,.86],[0,1,2,0,2,3],[0,0,0,0,0,0,0,0]),{ry:q*PI/2})
  k.box(ink,0,.06,0,2*S+.06,.12,2*S+.06,{b:.01});k.rod(ink,[0,h-.05,0],[0,1.86,0],.07,.07,low?6:12);k.box(ink,0,2.34,0,.94,1.24,.16,{b:.02});for(const b of [1,-1])k.in(0,2.44,b*.082,()=>watch(k,site,0,0,0,.40,low),{ry:b<0?PI:0})
  for(let i=0,m=low?8:22;i<m;i++){const a=i*2*PI/m,q=.98+.10*r();l.dome(i%3?'petunias':'broad',[q*cos(a)*.92,.05,q*sin(a)*.92],[.15,.11+.04*r(),.15],low?3:8,.09,{shade:.7,tint:i%3?milk[i&1]:green})}
 },
 pond(k,l){
  mat(k,l,blot(1.62,.86,1.3),blot(.98,.40,2.2,18));reeds(k,l,-1.12,.10,1.15);reeds(k,l,-.80,-.38,.92);bowl(k,grey,.98,-.46,.26,.32);low_(k,l,.98,-.46,1.15);bowl(k,terra,1.34,.18,.20,.28);white(l,1.34,.30,.18,.95)
 },
 // Three planks wide, arched like the one in every garden centre, with a rail of rope posts.
 brook(k,l,_site,low){
  mat(k,l,blot(2.25,.98,.4,26),blot(1.65,.42,4.1,20));const R=2.6,n=low?6:13,y=(u:number)=>.10+Math.sqrt(R*R-u*u)-Math.sqrt(R*R-1),slope=(u:number)=>-Math.asin(u/R)
  for(let i=0;i<n;i++){const u=-1+2*(i+.5)/n;k.in(u,y(u)+.10,0,()=>k.box(oak,0,0,0,2.02/n-.012,.032,1.02,{b:.004}),{rz:slope(u)})}
  for(const z of [-.46,.46]){for(let i=0;i<n;i++){const a=-1+2*i/n,b=-1+2*(i+1)/n;k.beam(oak,[a,y(a)+.03],[b,y(b)+.03],z,.11,.05);k.beam(oak,[a,y(a)+.62],[b,y(b)+.62],z,.045,.05)}for(const u of [-.92,-.46,0,.46,.92])k.box(oak,u,y(u)+.34,z,.05,.62,.05,{b:.004})}
  reeds(k,l,-1.62,-.34,1.05);bowl(k,grey,1.55,.42,.27,.32);low_(k,l,1.55,.42,1.2);crate(k,terra,1.86,-.24,.36,.28,.2);white(l,1.86,.31,-.24,1.0);low_(k,l,-1.55,.52,.9)
 },
 // Tubs of dark plastic in a row on a strip of grass, violas over the rims.
 tubs(k,l){const r=l.r;mat(k,l,[[-.92,-.30],[.90,-.34],[.94,.30],[-.88,.33]]);for(let i=0;i<3;i++){const x=-.58+.58*i+.04*(r()-.5),z=.05*(r()-.5);k.in(x,.08,z,()=>{for(let j=0;j<4;j++)k.in(0,0,0,()=>k.raw(grey,[-.20,0,.20,.20,0,.20,.26,.40,.26,-.26,.40,.26],[0,-.15,1,0,-.15,1,0,-.15,1,0,-.15,1],[0,1,2,0,2,3],[0,0,1,0,1,1,0,1]),{ry:j*PI/2});k.box(grey,0,.40,0,.56,.045,.56,{b:.006});k.box(M('soil',0x3f3227),0,.425,0,.48,.01,.48,{b:0})},{ry:.2*(r()-.5)});violas(l,x,z,.42,.42,.52)}}
}
// One end of the line: a white board with a pointed head on two feet, the word at the top of it, the cell on a black tripod, a low
// trough with leaves.
export const line:NonNullable<Forms['line']>=(k,l,x,side,end,site)=>{
 const X=x+side*.10,h=1.46;k.cut(chalk,[[-.17,.05],[.17,.05],[.17,h-.16],[.09,h-.10],[0,h],[-.09,h-.10],[-.17,h-.16]].map(([u,v]):P2=>[X+u,v]),0,.045,{b:.004})
 for(const b of [1,-1])k.in(X,.92,b*.0235,()=>k.face(print(site,end?'finish':'start'),0,0,0,.29,.638),{ry:b<0?PI:0});for(const u of [-.13,.13])k.box(chalk,X+u,.035,0,.07,.07,.62,{b:.008})
 const u=X+side*.42,v=.14,top=1.18;for(let i=0;i<3;i++){const a=i*2.09+.5;k.rod(black,[u+.36*cos(a),0,v+.36*sin(a)],[u+.02*cos(a),top-.30,v+.02*sin(a)],.011,.016,5)}k.rod(black,[u,top-.42,v],[u,top,v],.013,.013,6);k.box(black,u,top+.05,v,.075,.12,.10,{b:.004});k.rod(iron(0x2a2d31),[u-side*.04,top+.06,v],[u-side*.07,top+.06,v],.022,.024,8)
 k.box(grey,u+side*.42,.075,v+.10,.62,.15,.24,{b:.01});violas(l,u+side*.42,v+.10,.54,.18,.17)
}

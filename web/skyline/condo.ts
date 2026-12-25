// Flats with a view of the sea: a slab of concrete to every floor that runs out over the glass, and
// a balcony on it for everybody who could pay. Some of the owners have closed theirs in.
import {luck,part,type Site} from './kit'
import {coolers,eight,fringe,ring} from './roofs'
import {stained,type Look} from './towers'

const {sin,cos,abs,max,min,round,floor,sign,hypot,PI}=Math
type XZ=[number,number]
const box4=(a:number,d:number,n:number,e:number):XZ[]=>Array.from({length:n},(_,i)=>{const t=-2*PI*(i+.5)/n+PI/2,c=cos(t),s=sin(t);return [a*sign(c)*abs(c)**e,d*sign(s)*abs(s)**e]})
// way: 0 the balconies roll like water, 1 a long house with round ends, 2 corners of glass, 3 a sail that is cut on a slant.
export function condo(s:Site,o:Look&{way:0|1|2|3}){
 const {W,D,H,low,seed,way}=o,k=s.k,r=(n:number)=>luck(seed,n),a=W/2,d=D/2,S=3.25,wall=o.wall??0xece6d8,N=max(4,floor((H-9)/S)),y0=9,top=y0+N*S,p=part.plain
 const f=k.skin({form:2,wall:stained(wall,.9),trim:stained(wall,.6),glass:o.glass??0x46707c,shine:.2,storey:S,bay:3.6,wide:3.3,tall:2.5,sill:.25,reveal:.2,foot:y0,seed:r(7),use:1,lit:o.lit??.34,warm:3.1+.5*r(4),power:1,blinds:.55,aged:.35,away:o.away??0})
 const n=low?10:way===0?20:16,plan=way===2?eight(a,d,min(a,d)*.42):way===1?box4(a,d,n,.55):way===3?box4(a,d,n,.7):box4(a,d,n,.62),m=plan.length,cut=(i:number)=>way===3?H*(.80+.20*(.5+.5*plan[i][0]/a)):top
 const near=!o.far&&!(low&&way!==1)
 if(way===3){for(let i=0;i<m;i++){const j=(i+1)%m,[A,B]=[plan[i],plan[j]];k.wall([s.at(A[0],0,A[1]),s.at(B[0],0,B[1]),s.at(B[0],cut(j),B[1]),s.at(A[0],cut(i),A[1])],f)}}else s.tube(plan,plan,0,top,f);s.solid(ring(a*.95,d*.9),0,way===3?H*.88:top,f)
 // Garages under everything, behind a screen that is meant to look like coral.
 const g=k.skin({form:5,wall:stained(wall,.95),storey:3,bay:4,wide:3,tall:1.6,aged:.6,away:o.away??0});s.box(-a-3,a+3,-d-2,d+3,0,y0-1,g);if(!low)for(let i=0;i<5;i++){const u=-a+1+i*(W-2)/4+1.4*(r(50+i)-.5);s.round(u,d+1.6,[[.8,y0-1],[2,y0+.6],[1.3,y0+2.2],[.05,y0+2.7]],6,f,[0x47603a,0x566b3c,0x3f5836][i%3],part.leaf)}
 if(near)for(let j=0;j<=N;j++){
  const y=y0+j*S,out=(i:number)=>{const [u,w]=plan[i],t=Math.atan2(u/a,w/d);return way===0?.7+1.25*(.5+.5*sin(t*3+j*.42+seed))+.5*(.5+.5*sin(t*2-j*.23)):way===2?(abs(u)>a*.5&&w>-d*.2?2:.5):way===1?(w>0?1.8:.35):1.5}
  const q=plan.map(([u,w],i):XZ=>{const l=hypot(u/a,w/d)||1,e=out(i);return [u+e*(u/a/l)*.95,w+e*(w/d/l)]}),t=stained(wall,.94+.1*luck(seed,j,2))
  for(let i=0;i<m;i++){const h=(i+1)%m;if(y>min(cut(i),cut(h))+.5)continue;const A=q[i],B=q[h],E=plan[i],F=plan[h]
   k.wall([s.at(A[0],y-.34,A[1]),s.at(B[0],y-.34,B[1]),s.at(B[0],y,B[1]),s.at(A[0],y,A[1])],f,p,t)
   if(!low)k.wall([s.at(E[0],y-.34,E[1]),s.at(F[0],y-.34,F[1]),s.at(B[0],y-.34,B[1]),s.at(A[0],y-.34,A[1])],f,p,stained(wall,.50))
   if(j===N)continue
   // Glass before most of it, a wall where somebody wanted a room instead, now and then a towel.
   const who=luck(seed,i,j);if(who<.06&&!low)k.wall([s.at(A[0],y,A[1]),s.at(B[0],y,B[1]),s.at(B[0],y+S-.34,B[1]),s.at(A[0],y+S-.34,A[1])],f,p,stained(0x8fa4a6,.8+.3*who*16));else if(!low||i%2)k.wall([s.at(A[0],y,A[1]),s.at(B[0],y,B[1]),s.at(B[0],y+1.1,B[1]),s.at(A[0],y+1.1,A[1])],f,way===1&&r(8)<.6?p:part.pane,way===1&&r(8)<.6?stained(wall,1.03):0xa9c2c4)
   if(!low&&who>.94){const e=.3+.4*luck(who,3),X:XZ=[A[0]+(B[0]-A[0])*e,A[1]+(B[1]-A[1])*e],V=[(B[0]-A[0])*.18,(B[1]-A[1])*.18];k.wall([s.at(X[0]*1.004,y+.1,X[1]*1.004),s.at((X[0]+V[0])*1.004,y+.1,(X[1]+V[1])*1.004),s.at((X[0]+V[0])*1.004,y+1.2,(X[1]+V[1])*1.004),s.at(X[0]*1.004,y+1.2,X[1]*1.004)],f,p,[0xd8584a,0xe9c04a,0x3f8fb0,0xf0ede2][floor(who*400)%4])}
  }}
 // Walls between the flats stand out to the rail.
 if(near&&!low&&way===1)for(let i=1,c=round(W/11);i<c;i++){const u=-a+i*W/c;s.lump(u-.18,u+.18,d*.7,d+1.6,y0,top,f,stained(wall,1.02))}
 // On top a pool, the plant behind louvres, and the lamps for the aeroplanes.
 const Y=way===3?H*.84:top;s.lump(-a*.5,a*.36,-d*.6,d*.42,Y-1,Y+4.4+2*r(9),f,stained(wall,.93));s.lump(-a*.3,a*.1,-d*.4,d*.2,Y+4,Y+8+2*r(10),f,stained(wall,.99));if(!low){coolers(s,a*.62,-d*.1,Y,2,f);fringe(s,W*.8,D*.7,Y+.2,f,seed,false,'glass')}
 const L=[-a*.8,a*.8];for(const u of L)s.lamp(u,Y+2,d*.5,0xff2a14,2.4,1);if(!low&&r(11)<.6)for(let i=0;i<4;i++)s.lamp(-a*.6+i*a*.4,Y+1.2,d*.8,0xffd9a8,.7,0,.7)
}
export type Condo=Look&{way:0|1|2|3}

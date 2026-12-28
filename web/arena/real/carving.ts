// Figures in stone that stand out of a wall: a skin over many strokes of the chisel, thick in the middle of each and
// gone at its edge, so that folds, manes and leaves run into each other as they do in weathered limestone.
//   carved(b,g,m,[...horse(0,0,1,1)],{u,v,o,step:.12})
import type * as T from 'three'
import type {Body,P3} from '../body'
import type {Face} from '../joinery'

const {abs,cos,floor,hypot,max,min,PI,sin,sqrt}=Math
type Q=readonly [number,number]
// A line of points with a width at its beginning and at its end; z is how far it stands before the others.
export type Cut={p:readonly Q[],a:number,b?:number,z?:number}
const cut=(p:readonly Q[],a:number,b=a,z=0):Cut=>({p,a,b,z})
export function carved(b:Body,g:Face,m:T.Material,list:readonly Cut[],at:{u:number,v:number,o:number,s?:number,flip?:number,step:number,deep?:number,rough?:number}){
 const hue=b.hue??[1,1,1],s=at.s??1,F=at.flip??1,deep=at.deep??.8,rough=at.rough??.035
 const L=list.map(k=>({...k,p:k.p.map(([x,y])=>[F*x*s,y*s] as Q),a:k.a*s,b:(k.b??k.a)*s,z:(k.z??0)*s}));let x0=99,x1=-99,y0=99,y1=-99
 for(const k of L)for(const [x,y] of k.p){const r=max(k.a,k.b);x0=min(x0,x-r);x1=max(x1,x+r);y0=min(y0,y-r);y1=max(y1,y+r)}
 // Inside a stroke how far the stone stands out, outside of all of them how far away the next one is, with a minus.
 const h=(x:number,y:number)=>{let best=-9,off=-9;for(const k of L){const n=k.p.length;for(let i=0;i<max(1,n-1);i++){const [ax,ay]=k.p[i],[cx,cy]=k.p[min(n-1,i+1)],dx=cx-ax,dy=cy-ay,l=dx*dx+dy*dy,t=l?max(0,min(1,((x-ax)*dx+(y-ay)*dy)/l)):0,q=(i+t)/max(1,n-1),r=k.a+(k.b-k.a)*q,d=hypot(x-ax-t*dx,y-ay-t*dy);off=max(off,r-d);if(d<r){const v=sqrt(1-(d/r)**2)*r*deep+k.z;if(v>best)best=v}}}return [off,best<-8?0:best+rough*s*sin(x*23/s+3*sin(y*9/s))*sin(y*29/s+2*sin(x*13/s))] as const}
 const e=at.step*s,nx=max(2,Math.ceil((x1-x0)/e)+1),ny=max(2,Math.ceil((y1-y0)/e)+1),dx=(x1-x0)/(nx-1),dy=(y1-y0)/(ny-1),S:number[]=[],H:number[]=[];x0-=dx/2;y0-=dy/2;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const [a,c]=h(x0+i*dx,y0+j*dy);S.push(a);H.push(a>0?max(0,c):0)}
 type V={x:number,y:number,z:number,n:P3}
 const id=(i:number,j:number)=>max(0,min(ny,j))*(nx+1)+max(0,min(nx,i)),O=g.at(0,0,0),turn=(a:number,c:number,l=hypot(a,c,1)):P3=>{const B=g.at(a/l,c/l,1/l);return [B[0]-O[0],B[1]-O[1],B[2]-O[2]]}
 const node=(i:number,j:number):V=>({x:x0+i*dx,y:y0+j*dy,z:H[id(i,j)],n:turn((H[id(i-1,j)]-H[id(i+1,j)])/(2*dx),(H[id(i,j-1)]-H[id(i,j+1)])/(2*dy))}),P=(v:V):P3=>g.at(at.u+v.x,at.v+v.y,at.o+v.z)
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const c=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]] as const,q=c.map(([a,d])=>S[id(a,d)]);if(max(...q)<=0)continue
  // The outline runs where the strokes end, not along the squares.
  const poly:V[]=[];for(let k=0;k<4;k++){const a=node(...c[k]),d=node(...c[(k+1)%4]),u=q[k],v=q[(k+1)%4];if(u>0)poly.push(a);if(u>0!==v>0){const t=u/(u-v),f=(m:number,w:number)=>m+(w-m)*t;poly.push({x:f(a.x,d.x),y:f(a.y,d.y),z:-.02*s,n:u>0?a.n:d.n})}}
  const far=.45*deep*s,dark=(v:V):P3=>{const e=.50+.52*min(1,max(0,v.z)/far)**.7;return [e*hue[0],e*hue[1]*1.01,e*hue[2]*(1.05-.05*e)]};for(let k=1;k<poly.length-1;k++)b.tri(m,P(poly[0]),P(poly[k]),P(poly[k+1]),undefined,poly[0].n,poly[k].n,poly[k+1].n,[dark(poly[0]),dark(poly[k]),dark(poly[k+1])])
 }
}
const arc=(x:number,y:number,r:number,a:number,e:number,n=6):Q[]=>Array.from({length:n+1},(_,i)=>{const t=a+(e-a)*i/n;return [x+r*cos(t),y+r*sin(t)]})
// A horse of about three metres that turns its head, seen from the side. It looks to +x.
export const horse=(rear=0):Cut[]=>{const up=rear*.35;return [cut([[-.95,.0],[-.2,-.02],[.75,.08+up]],.42,.40),cut([[-.98,.04],[-.98,-.02]],.52),cut([[.72,.04+up],[.95,.40+up],[1.22,1.02+up],[1.42,1.32+up]],.38,.17),cut([[1.42,1.34+up],[1.78,1.10+up],[1.96,.90+up]],.19,.10,.04),cut([[1.38,1.42+up],[1.36,1.62+up]],.07,.02),
 cut([[.78,-.12+up],[1.32,-.12+up*1.6],[1.28,-.66+up],[1.44,-.82+up]],.18,.07,.05),cut([[.62,-.18+up],[.72,-.86+up*.5],[.66,-1.38+up*.5]],.17,.07,-.05),cut([[-1.10,-.18],[-.82,-.72],[-1.22,-1.08],[-1.06,-1.46]],.27,.075,.05),cut([[-.86,-.2],[-1.36,-.70],[-1.72,-1.02],[-1.62,-1.42]],.22,.07,-.06),
 cut([[-1.42,.22],[-1.78,.12],[-1.98,-.34],[-1.90,-.8]],.13,.06),...Array.from({length:6},(_,i)=>{const t=i/5;return cut([[1.34-.52*t,1.42-1.0*t+up],[1.12-.52*t,1.36-1.0*t+up]],.085,.03,.10)})]}
// Lion that lies with its head up, and drapery and leaves behind it: the groups over the cornice.
export const hunt=():Cut[]=>[cut([[-1.5,-.55],[-.6,-.45],[.3,-.40]],.40,.36),cut([[-1.5,-.35],[-1.72,-.1]],.36,.30),cut([[-1.78,.02],[-1.98,-.12]],.24,.14,.10),...arc(-1.66,-.02,.34,.6,5.2,8).map(p=>cut([p,[p[0]*1.05-.02,p[1]*1.1]],.13,.09,.06)),cut([[-1.3,-.78],[-1.9,-.86]],.13,.09,.1),cut([[.2,-.7],[-.4,-.86]],.15,.09,.1),
 cut([[.55,-.3],[1.35,-.25]],.38,.40),cut([[1.35,-.1],[1.5,.42],[1.36,.72]],.30,.17),cut([[1.36,.74],[1.08,.56]],.17,.10,.08),cut([[.62,-.5],[.44,-.95]],.14,.08,.06),cut([[1.4,-.5],[1.5,-.98]],.16,.09,.06),cut([[.95,-.55],[.9,-.98]],.13,.08),
 cut([[-.35,-.1],[-.25,.6],[.05,1.15],[-.1,1.5]],.34,.10,-.08),...[-.75,-.45,-.15,.15,.45,.72].map((x,i)=>cut([[x*.6,.25+.1*i%.3],[x,.72+.12*sin(i*2.1)],[x*1.5,.88+.2*cos(i*1.7)]],.17,.04,.02*i))]
// Two winged figures that hold a shield. Without the crown, that stands free over them.
export const herald=():Cut[]=>[cut([[0,.1],[0,.62]],.98,.92,-.30),cut(arc(0,.36,.80,0,2*PI,20),.10,.10,.42),cut(arc(0,.36,.60,0,2*PI,16),.055,.055,.50),...arc(0,.36,.36,0,2*PI,7).map((p,i)=>cut([p,[p[0]*.4,.36+(p[1]-.36)*.4]],.13,.06,.44+.02*(i%2))),cut([[-.35,1.35],[0,1.55],[.35,1.35]],.24,.24,.12),
 ...[-1,1].flatMap(s=>[cut([[s*2.05,-.75],[s*1.72,.0],[s*1.62,.72]],.44,.30),cut([[s*1.60,.98],[s*1.58,1.10]],.22,.21,.14),cut([[s*1.55,.72],[s*1.12,.92],[s*.72,1.20]],.17,.10,.16),cut([[s*1.86,.62],[s*2.14,.20],[s*1.72,-.10]],.16,.10,.14),cut([[s*1.9,-.6],[s*1.42,-.92],[s*1.02,-1.12]],.27,.12,.08),cut([[s*2.2,-.7],[s*2.0,-1.2],[s*1.6,-1.42]],.26,.12,.02),
  ...[0,1,2,3,4].map(i=>cut([[s*(1.52+.13*i),.55-.12*i],[s*(1.62+.16*i),-.2-.14*i],[s*(1.38+.27*i),-.95-.12*i]],.075,.05,.26-.03*i)),...[0,1,2].map(i=>cut([[s*(2.5+.42*i),-1.0-.36*i],[s*(2.92+.42*i),-.80-.40*i],[s*(2.86+.45*i),-1.20-.42*i]],.36-.04*i,.16)),
  ...[0,1,2,3].map(i=>cut([[s*(.35+.4*i),-.62-.05*i*i],[s*(.6+.4*i),-.86-.07*i*i]],.22,.08,.12))])]
// The wing by itself: these are of lead, dark against the stone.
export const wing=():Cut[]=>[0,1,2,3,4].map(i=>cut([[.0,.0],[.42-.03*i,.42-.14*i],[.92-.10*i,.30-.36*i]],.17-.012*i,.05,.02*i))
// Drapery, a mask and fruit on a string: over and under a round window.
export const garland=(w=1):Cut[]=>[cut([[0,.25],[0,.55]],.36,.28,.12),cut([[-.14,.42],[-.05,.46]],.07,.05,.44),cut([[.14,.42],[.05,.46]],.07,.05,.44),...[-1,1].flatMap(s=>[cut([[s*.2,.5],[s*.62*w,.42],[s*.98*w,.02],[s*1.12*w,-.45]],.26,.10),cut([[s*.3,.72],[s*.7*w,.78],[s*.95*w,.52]],.19,.06,.08),cut([[s*.2,.2],[s*.55*w,.12],[s*.80*w,-.28]],.17,.06,.10),cut([[s*1.05*w,-.2],[s*1.26*w,-.52],[s*1.10*w,-.74]],.14,.05)]),...[0,1,2,3,4,5,6].map(i=>cut([[(i-3)*.17,.86+.06*cos(i*2)],[(i-3)*.21,1.06+.08*sin(i*1.9)]],.11,.05,.05))]
// What lies along the foot of a relief: rocks, waves and weed.
export const shore=(w:number,n:number):Cut[]=>Array.from({length:n},(_,i)=>{const t=(i+.5)/n*2-1,q=sin(i*12.9898)*43758.5453,r=q-floor(q);return cut([[t*w-.35,.06*r],[t*w,.20+.42*r*(1-.5*abs(t))],[t*w+.4,.04]],.16+.12*r,.07,.05*r)})

// What stands round the show ground in Ballsbridge and looks over its trees: the three curved blocks of flats on
// Herbert Park Lane, cream limestone with stacks of black iron balconies and a glazed floor set back on top, and the
// offices beyond the road behind the clock tower, whose lower wing is pink granite with tall windows in it.
import type {Corner} from '../../../content/small'
import type {P3} from '../body'
import {Face} from '../joinery'
import {lot} from '../lived'
import {paint} from '../surfaces'
import {day,pierced,type Hole} from './pierced'
import type {Works} from './works'

const {round,max,hypot,atan2,PI,sin}=Math
// The walls of a house on the map that look at the ring, each as a face, left to right as one sees them.
const sides=(b:Works['b'],pts:readonly Corner[],y:number,all=false)=>{let area=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];area+=p[0]*q[1]-q[0]*p[1]});const P=area<0?[...pts]:[...pts].reverse(),out:{f:Face,L:number,i:number}[]=[]
 P.forEach((p,i)=>{const q=P[(i+1)%P.length],L=hypot(q[0]-p[0],q[1]-p[1]);if(L<.6)return;const yaw=atan2(-(q[1]-p[1]),q[0]-p[0]),m:Corner=[(p[0]+q[0])/2,(p[1]+q[1])/2],f=new Face(b,m[0],y,m[1],yaw),o=f.way(0,0,1);if(all||o[0]*(0-m[0])+o[2]*(-40-m[1])>-.25*hypot(m[0],m[1]+40))out.push({f,L,i})});return {list:out,P}}
const inset=(P:readonly Corner[],d:number):Corner[]=>P.map((p,i)=>{const a=P[(i+P.length-1)%P.length],c=P[(i+1)%P.length],n=(u:Corner,v:Corner):Corner=>{const l=hypot(v[0]-u[0],v[1]-u[1])||1;return [(v[1]-u[1])/l,-(v[0]-u[0])/l]},s=n(a,p),t=n(p,c),k=1+s[0]*t[0]+s[1]*t[1];return [p[0]+(s[0]+t[0])/max(.5,k)*d,p[1]+(s[1]+t[1])/max(.5,k)*d]})
// A flat lid over a plan with bends in it: a fan from the middle of its long line would leave the plan, so it is a ring of quads to an inner line.
const lid=(b:Works['b'],m:ReturnType<typeof paint>,P:readonly Corner[],y:number,d:number)=>{const Q=inset(P,d);P.forEach((p,i)=>{const j=(i+1)%P.length,q=P[j];b.quad(m,[p[0],y,p[1]],[q[0],y,q[1]],[Q[j][0],y+.02,Q[j][1]],[Q[i][0],y+.02,Q[i][1]],[1,0,0])})}
const flats:readonly {at:Corner[],y:number,seed:number}[]=[
 {at:[[124.5,-282.8],[121.6,-280.6],[115.2,-277.8],[104.8,-274.5],[97.8,-273.6],[81.3,-274.8],[78.7,-260.4],[91.2,-258.9],[109.9,-260.0],[117.9,-262.1],[129.9,-267.2],[132.6,-268.6]],y:2.5,seed:1},
 {at:[[23.3,-250.3],[36.9,-259.1],[46.9,-261.3],[54.2,-261.9],[68.9,-260.5],[74.6,-278.2],[64.7,-280.1],[45.7,-281.2],[34.9,-278.5],[22.7,-273.1],[11.1,-265.2],[.7,-254.6],[-3.6,-248.7],[-7.1,-242.4],[-11.1,-232.9],[6.7,-227.6],[11.5,-236.5],[15.4,-242.3],[19.3,-246.8]],y:2,seed:2},
 {at:[[132.6,-268.6],[143.2,-275.8],[149.2,-281.9],[159.1,-295.8],[165.4,-312.2],[149.2,-316.1],[146.7,-307.7],[142.1,-299.7],[135,-290.9],[124.5,-282.8]],y:1.2,seed:3}]
export const onHerbertPark=(x:number,z:number)=>flats.some(q=>{const m=q.at.reduce((a,p)=>[a[0]+p[0]/q.at.length,a[1]+p[1]/q.at.length],[0,0]);return hypot(x-m[0],z-m[1])<6})
export function herbertPark(k:Works){
 const {b,low}=k,lime=paint('stone',0xeedcb4),pale=paint('stone',0xf4e9d0),iron=paint('steel',0x24272a),white=paint('timber',0xefece4),dark=paint('sheet',0x3a3f43),panes=day(),floors=6,S=3.12,top=floors*S+.35
 for(const q of flats){const {list,P}=sides(b,q.at,q.y)
  for(const {f,L,i} of list){const n=max(1,round(L/(low?6.4:3.25))),w=L/n,holes:Hole[]=[],stacks:number[]=[]
   for(let j=0;j<n;j++){const u=-L/2+(j+.5)*w,t=(j+i*2+q.seed)%5;for(let e=0;e<floors;e++){const v=.35+e*S;if(t===1){holes.push({u,v:v+.12,w:2.1,h:2.3,kind:'casement',nx:3,deep:.16,sill:false});if(!e)stacks.push(u)}else if(t===3&&w>2.8)holes.push({u,v:v+.2,w:1.15,h:S-.5,kind:'grid',nx:1,ny:2,deep:.14,sill:false});else holes.push({u,v:v+.95,w:1.5,h:1.5,kind:'casement',nx:2,deep:.14})}}
   pierced(f,lime,-L/2,L/2,0,top,holes,{low,panes,frame:white,sill:pale,shade:.5,tone:(u,v)=>{const t=.95+.10*lot([round(u*.8),round(v*1.6),i],3);return [t,t,t*.99]}})
   // Bands, a cornice, the rail of the terrace on top.
   f.box(pale,-L/2-.02,L/2+.02,S+.18,S+.42,0,.07,'k');f.box(pale,-L/2-.02,L/2+.02,top-S-.02,top-S+.16,0,.05,'k');f.box(pale,-L/2-.12,L/2+.12,top-.10,top+.16,-.4,.30,'k');f.box(pale,-L/2-.18,L/2+.18,top+.16,top+.32,-.4,.42,'')
   f.box(iron,-L/2,L/2,top+1.24,top+1.29,-.5,-.45,'');for(let e=0,m=round(L/(low?3:1.1));e<=m;e++)f.box(iron,-L/2+e*L/m-.02,-L/2+e*L/m+.02,top+.3,top+1.25,-.49,-.46,'tb')
   for(const u of stacks)for(let e=1;e<floors;e++){const v=.35+e*S;f.box(pale,u-1.3,u+1.3,v-.06,v+.10,0,.95,'k');for(const [a,c,o0,o1] of [[-1.28,1.28,.88,.92],[-1.28,-1.24,.02,.9],[1.24,1.28,.02,.9]] as const){f.box(iron,u+a,u+c,v+1.08,v+1.14,o0,o1,'');f.box(iron,u+a,u+c,v+.18,v+.22,o0,o1,'')}for(let j=0,m=low?6:17;j<=m;j++){const x=u-1.26+j*2.52/m;f.box(iron,x-.012,x+.012,v+.2,v+1.1,.89,.91,'tb')}
    if(lot([round(u),e,i],5)<.4)f.box(paint('timber',[0x4e6b3a,0x5c7a44,0x7d5a40][(e+i)%3]),u-.9,u+.2+lot([e,i,1],2),v+.1,v+.55,.55,.85,'b')}
   // Every few walls a strip of dark steel and glass where the stairs go up.
   if(i%4===2&&L>7){const u=-L/2+.9;for(let e=0;e<floors*2;e++)f.sheet(panes[e%4],u-.55,.5+e*S/2,u+.55,.42+(e+1)*S/2,.03);for(const x of [-.6,0,.6])f.box(iron,u+x-.04,u+x+.04,.3,top,0,.09,'k');for(let e=0;e<=floors*2;e++)f.box(iron,u-.6,u+.6,.38+e*S/2,.5+e*S/2,0,.08,'k')}}
  // The floor on top steps back two metres: glass between thin posts under a dark lid that reaches out again.
  const Q=inset(P,2.0),up=sides(b,Q,q.y+top+.2);for(const {f,L} of up.list){const m=max(1,round(L/(low?4:1.7)));for(let e=0;e<m;e++){const a=-L/2+e*L/m;f.sheet(panes[(e*3+q.seed)%4],a+.04,.1,a+L/m-.04,2.75,0);f.box(dark,a-.035,a+.035,0,2.8,0,.08,'k')}f.box(lime,-L/2,L/2,-.2,.12,-.2,.05,'k')}
  const E=inset(P,.9);for(const {f,L} of sides(b,E,q.y+top+3.0).list)f.box(dark,-L/2-.05,L/2+.05,0,.26,-.6,0,'');lid(b,dark,E,q.y+top+3.26,5);lid(b,pale,P,q.y+top+.17,2.4)
  for(let e=0;e<4;e++){const p=Q[(e*5+1)%Q.length],c=q.at.reduce((a,p)=>[a[0]+p[0]/q.at.length,a[1]+p[1]/q.at.length],[0,0]);b.slab(paint('sheet',0x9a9c9b),p[0]+(c[0]-p[0])*.35,q.y+top+3.9,p[1]+(c[1]-p[1])*.35,2.2+sin(e),1.3,2.0,'b')}}
}
// The wing of pink granite: three rows of tall windows, two and two, white bands, a floor of glass set back above.
export function graniteWing(k:Works,pts:readonly Corner[],y:number){
 const {b,low}=k,pink=paint('stone',0xb28d7e),grey=paint('stone',0xb9b1a6),bronze=paint('steel',0x3b3836),panes=[0x2e363a,0x38434a,0x27302f,0x46545a].map(c=>paint('mirror',c)),S=3.7,n=3,top=n*S+.6,{list,P}=sides(b,pts,y)
 for(const {f,L,i} of list){const m=max(1,round(L/(low?5.2:2.6))),w=L/m,holes:Hole[]=[];for(let j=0;j<m;j++)for(let e=0;e<n;e++)holes.push({u:-L/2+(j+.5)*w,v:.7+e*S,w:1.32,h:2.75,kind:'grid',nx:1,ny:2,deep:.30,frame:bronze,sill:false})
  pierced(f,pink,-L/2,L/2,0,top,holes,{low,panes,shade:.5,tone:(u,v)=>{const t=.93+.14*lot([round(u*1.3),round(v*1.1),i],3);return [t,t*.985,t*.975]}})
  for(let e=0;e<=n;e++)f.box(grey,-L/2-.02,L/2+.02,.22+e*S,.46+e*S,0,.06,'k');for(let j=0;j<=m;j++)f.box(pink,-L/2+j*w-.24,-L/2+j*w+.24,.46,top-.2,0,.10,'kb')
  f.box(grey,-L/2-.1,L/2+.1,top,top+.34,-.5,.26,'')
  for(let j=0;j<=m*2;j++){const u=-L/2+j*L/m/2;f.box(bronze,u-.02,u+.02,top+.34,top+1.3,-.32,-.28,'tb')}f.box(bronze,-L/2,L/2,top+1.28,top+1.34,-.33,-.27,'')}
 const Q=inset(P,2.2);for(const {f,L} of sides(b,Q,y+top+.2).list){const m=max(1,round(L/(low?4:1.5)));for(let e=0;e<m;e++){const a=-L/2+e*L/m;f.sheet([0x9db8b0,0x86a39d,0xa9c2b8].map(c=>paint('mirror',c))[(e*2)%3],a+.03,.1,a+L/m-.03,3.2,0);f.box(bronze,a-.03,a+.03,0,3.3,0,.14,'k')}f.box(grey,-L/2-.5,L/2+.5,3.3,3.6,-.6,.9,'')}
 lid(b,paint('sheet',0x8f9390),Q,y+top+3.82,4.5);lid(b,grey,P,y+top+.35,2.5);void PI;const at:P3=[Q[0][0],0,Q[0][1]];void at
}

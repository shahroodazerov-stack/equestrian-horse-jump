// Anglesea Road, behind the far end of the ring in Dublin: pairs of red brick houses from about 1900 that look over the
// road and the wall of the society at the judges' stand. Two builders worked here. One gave every house a bay of two
// floors with a slate hat of its own, the other three floors with a gable, the top one in grey dash, and a flat bay
// beside the door. Granite over the windows, quoins, black iron pipes, red ridge tiles, a row of pots on every stack.
import type * as T from 'three'
import type {Corner} from '../../../content/small'
import type {P3} from '../body'
import {courses,Face,hip} from '../joinery'
import {lot} from '../lived'
import {paint} from '../surfaces'
import {garden} from './hedge'
import {day,oculus,pierced,type Hole} from './pierced'
import type {Stage} from './stage'
import {works,type Works} from './works'

const {round,max,min,sin,hypot,atan2,PI,floor}=Math
type M=T.Material
type Pair={/* the two ends of the front, left to right as one sees it from the road */a:Corner,c:Corner,kind:'bays'|'gables',brick:number,/* a second paint for the right half */other?:number,dash?:number,doors:readonly [number,number],deep?:number,eave?:number,seed:number}
const pairs:readonly Pair[]=[
 {a:[-19.4,-170.5],c:[-3.4,-175.8],kind:'bays',brick:0xb9704c,doors:[0x1d2b3a,0x7a2620],eave:6.6,deep:9.6,seed:1},
 {a:[-33.4,-165.5],c:[-21.7,-169.4],kind:'bays',brick:0xb06544,doors:[0x5f9c93,0x22262a],seed:2},
 {a:[-46.6,-161.0],c:[-35.3,-165.0],kind:'gables',brick:0xbd7048,dash:0x9c9384,doors:[0x2c4f63,0x8f2a22],seed:3},
 {a:[-61.4,-151.9],c:[-48.7,-159.7],kind:'bays',brick:0xb66c48,other:0xcdd3bb,doors:[0x1f3b30,0xe4dfd0],seed:4},
 {a:[-75.3,-144.3],c:[-63.5,-152.2],kind:'gables',brick:0xb26545,dash:0xd8d3c4,doors:[0x7f1f22,0x23262b],seed:5},
 {a:[-91.2,-131.5],c:[-79.4,-140.0],kind:'bays',brick:0xad6446,doors:[0x24425c,0x33452f],seed:6},
 {a:[-103.8,-122.0],c:[-92.8,-130.3],kind:'bays',brick:0xba734f,doors:[0x202428,0x6d2a24],seed:7},
 {a:[-116.3,-111.1],c:[-105.0,-120.3],kind:'gables',brick:0xb06a4a,dash:0xa79f90,doors:[0x36584e,0x1f2937],seed:8}]
export const onAngleseaRoad=(x:number,z:number)=>pairs.some(p=>{const m:Corner=[(p.a[0]+p.c[0])/2,(p.a[1]+p.c[1])/2],l=hypot(p.c[0]-p.a[0],p.c[1]-p.a[1]),n:Corner=[(p.a[1]-p.c[1])/l,(p.c[0]-p.a[0])/l],q=[x-m[0],z-m[1]],out=q[0]*n[0]+q[1]*n[1],side=(q[0]*(p.c[0]-p.a[0])+q[1]*(p.c[1]-p.a[1]))/l;return out<4&&out>-24&&Math.abs(side)<l/2+1.6})
// A stack: courses that step out under its head, a cap of cement, a row of pots, no two quite alike.
function stack(f:Face,m:M,u:number,o:number,w:number,d:number,v0:number,v1:number,pots:number,low:boolean){
 const {b}=f,clay=[0xb5653f,0xc07a4e,0xa85a3c,0xcfae84].map(c=>paint('render',c));f.box(m,u-w/2,u+w/2,v0,v1,o-d/2,o+d/2,'b');for(const [v,e] of [[v1-.62,.05],[v1-.26,.06],[v1-.14,.12]] as const)f.box(m,u-w/2-e,u+w/2+e,v,v+.13,o-d/2-e,o+d/2+e,'');f.box(paint('precast',0x9b968a),u-w/2-.03,u+w/2+.03,v1,v1+.07,o-d/2-.03,o+d/2+.03,'b')
 const along=d>w;for(let i=0;i<pots;i++){const t=(i+.5)/pots-.5,p=f.at(u+(along?0:t*(w-.15)),v1+.05,o+(along?t*(d-.15):0)),h=.52+.34*lot([i,round(u*9),round(v1*7)],2),r=.105+.02*lot([i,1,round(o*9)],4);b.turn(clay[floor(lot([i,round(u*5),round(f.x)],6)*4)]!,p[0],p[2],[[r*1.12,p[1]],[r,p[1]+h*.8],[r*1.25,p[1]+h*.82],[r*1.2,p[1]+h],[r*.7,p[1]+h]],low?5:9)}
}
function pipeOf(f:Face,m:M,u:number,v:number,o:number,low:boolean){const {b}=f;f.box(m,u-.13,u+.13,v-.62,v-.34,o,o+.2,'k');b.pipe(m,[f.at(u,v-.02,o+.36),f.at(u,v-.3,o+.10),f.at(u,.08,o+.10)],.042,low?4:6);for(let y=1;y<v-1;y+=1.8)f.box(m,u-.085,u+.085,y,y+.05,o,o+.15,'k')}
function pair(k:Works,p:Pair){
 const {b,low}=k,W=hypot(p.c[0]-p.a[0],p.c[1]-p.a[1]),hw=W/2,three=p.kind==='gables',D=p.deep??9.8,E=p.eave??(three?8.9:6.95),f=new Face(b,(p.a[0]+p.c[0])/2,0,(p.a[1]+p.c[1])/2,atan2(-(p.c[1]-p.a[1]),p.c[0]-p.a[0]))
 const brick=paint('brick',p.brick),burnt=paint('brick',0x9a5638),granite=paint('stone',0xb3afa4),dash=paint('render',p.dash??0x9b9182),rough=paint('render',0xa0968a),slate=[0x4f545c,0x5a5f68,0x474b53].map(c=>paint('slate',c)),iron=paint('steel',0x1e2022),lead=paint('zinc',0x7d838a),ridge=paint('render',0xa85c3e),white=paint('timber',0xf1efe8),panes=day(),r=(i:number)=>lot([p.seed,i,3],7),rise=three?2.9:3.3
 // Walls: brick to the road, dash on the ends, one or two small windows there.
 f.box(rough,-hw,hw,0,E,-D,-.02,'bft');for(const e of [-1,1]){const g=f.turned(e*hw,0,-D/2,e*PI/2);for(const [u,v,w,h] of [[-1.2+r(e)*2,4.4,.8,1.5],[2.6,1.5,.7,1.1]] as const){g.box(white,u-w/2,u+w/2,v,v+h,0,.05,'k');b.quad(panes[0],g.at(u-w/2+.07,v+.08,.055),g.at(u+w/2-.07,v+.08,.055),g.at(u+w/2-.07,v+h-.07,.055),g.at(u-w/2+.07,v+h-.07,.055));g.box(granite,u-w/2-.1,u+w/2+.1,v-.12,v,0,.1,'k')}}
 for(const e of [-1,1] as const){
  const wall=e>0&&p.other?paint('render',p.other):brick,painted=wall!==brick,bay=e*(hw-(three?2.35:2.15)),half=three?1.62:1.55,front=.92,out=three?.85:.95,door=e*1.42,i=e>0?1:0,u0=e<0?-hw:0,u1=e<0?0:hw,top=three?6.15:E-.42,soft=painted?undefined:(u:number,v:number):P3=>{const t=.90+.2*lot([round(u*2.1),round(v*1.7),p.seed],3);return [t,t*(.96+.05*lot([round(u),round(v*2),5],2)),t*.97]}
  const holes:Hole[]=[{u:door,v:.42,w:1.5,h:2.62,kind:'door',leaf:paint('timber',p.doors[i]),deep:.42,sill:granite}]
  if(three){for(const u of [door,bay])holes.push({u,v:3.75,w:.98,h:1.95})}else holes.push({u:door,v:4.0,w:1.0,h:1.85})
  if(hw>7.4){const u=e*(door*e+.75+hw-3.7)/2;holes.push({u,v:.95,w:1.0,h:2.0},{u,v:4.0,w:1.0,h:1.85})}
  pierced(f,wall,u0,u1,0,top,holes,{low,panes,shade:.55,lintel:granite,sill:granite,frame:white,tone:soft})
  if(three)pierced(f,dash,u0,u1,top+.28,E,[door,bay].map(u=>({u,v:6.75,w:.92,h:1.45})),{low,panes,shade:.55,lintel:granite,sill:granite,frame:white})
  // Bands: a plinth of granite, two courses that step out between the floors, a cornice of brick teeth.
  f.box(granite,u0,u1,0,.42,0,.055,'k');f.box(painted?white:burnt,u0,u1,3.28,3.36,0,.04,'k');f.box(painted?white:burnt,u0,u1,3.36,3.46,0,.075,'k')
  const teeth=(v:number,m:M)=>{f.box(m,u0,u1,v,v+.09,0,.05,'k');if(!low)for(let j=0,n=round((u1-u0)/.24);j<n;j++){const u=u0+(j+.5)*(u1-u0)/n;f.box(m,u-.055,u+.055,v+.09,v+.19,0,.10,'k')}f.box(m,u0,u1,v+.19,v+.28,0,.13,'k')}
  teeth(three?top:E-.42,painted?white:burnt);if(!three)f.box(painted?wall:brick,u0,u1,E-.14,E+.05,0,.05,'k')
  // Quoins at the outer corner, long and short.
  if(three||r(4)>.5)for(let j=0,v=.42;v<E-.5;j++,v+=.36){const w=j%2?.62:.40;f.box(granite,e<0?-hw-.03:hw-w,e<0?-hw+w:hw+.03,v+.012,v+.348,-.45,.045,'k')}
  // A step before the door, and the granite arch round it.
  f.box(granite,door-1.0,door+1.0,0,.18,0,1.0,'k');f.box(granite,door-.85,door+.85,.18,.36,0,.55,'k');if(three)f.fan(door,2.55,.75,{frame:white,stone:granite,out:-.02,rise:.62,n:low?6:12,bars:3,wide:.34})
  // The bay: three faces, each with its window.
  const L=hypot(half-front,out),by=atan2(out,half-front),high=three?3.42:E-.42,roofline=three?3.42:E
  for(const [g,w] of [[f.turned(bay,0,out,0),front*2],[f.turned(bay-(half+front)/2,0,out/2,-by),L],[f.turned(bay+(half+front)/2,0,out/2,by),L]] as const){
   const m=w>1.5?1.22:.66,rows:Hole[]=[{u:0,v:.86,w:m,h:2.08}];if(!three)rows.push({u:0,v:4.02,w:m,h:1.9});pierced(g,wall,-w/2,w/2,0,high,rows,{low,panes,shade:.55,lintel:granite,sill:granite,frame:white,tone:soft})
   g.box(granite,-w/2,w/2,0,.42,0,.05,'k');if(!three){g.box(painted?white:burnt,-w/2,w/2,3.36,3.46,0,.07,'k')}
   for(const [v,h,o] of three?[[3.02,.10,.05],[3.12,.10,.10],[3.22,.20,.15]] as const:[[E-.42,.12,.05],[E-.30,.12,.10],[E-.18,.23,.05]] as const)g.box(three?granite:painted?white:burnt,-w/2-.05,w/2+.05,v,v+h,-.03,o,'k')}
  if(three){// A flat of lead with a rolled edge.
   const q=(s:number,v:number):P3[]=>[f.at(bay-half-s,v,.0),f.at(bay-front-s*.6,v,out+s),f.at(bay+front+s*.6,v,out+s),f.at(bay+half+s,v,.0)];const [A,B,C,Z]=q(.22,3.44),t=f.at(bay,3.66,.0);for(const [x,y] of [[A,B],[B,C],[C,Z]])b.tri(lead,x,y,t);const lo=q(.22,3.34);for(const j of [0,1,2])b.quad(lead,lo[j],lo[j+1],[A,B,C,Z][j+1],[A,B,C,Z][j])
  }else{
   const s=.26,A=f.at(bay-half-s,roofline,-.05),B=f.at(bay-front-s*.7,roofline,out+s),C=f.at(bay+front+s*.7,roofline,out+s),Z=f.at(bay+half+s,roofline,-.05),t=f.at(bay,roofline+2.05,.05),back=f.at(bay,roofline+2.05,-3.0),st=low?.9:.36
   courses(b,slate,B,C,t,t,st,undefined,.02);courses(b,slate,A,B,t,t,st,undefined,.02);courses(b,slate,C,Z,t,t,st,undefined,.02);courses(b,slate,f.at(bay-half-s,roofline,-3.0),A,t,back,st,undefined,.02);courses(b,slate,Z,f.at(bay+half+s,roofline,-3.0),back,t,st,undefined,.02)
   for(const c of [A,B,C,Z])b.bar(ridge,[c[0],c[1]+.03,c[2]],[t[0],t[1]+.03,t[2]],.13,.07,false);b.bar(ridge,[t[0],t[1]+.04,t[2]],[back[0],back[1]+.04,back[2]],.2,.10);b.turn(ridge,t[0],t[2],[[.09,t[1]],[.05,t[1]+.16],[.10,t[1]+.28],[.02,t[1]+.52]],low?5:8)
   for(const [x,y] of [[A,B],[B,C],[C,Z]])b.bar(iron,[x[0],x[1]-.05,x[2]],[y[0],y[1]-.05,y[2]],.10,.10,false)}
  // What somebody screwed to the wall later: an alarm, a lamp by the door, a dish.
  f.box(paint('fibre',i?0xe8e6df:0xc9a93a),door+e*.95-.12,door+e*.95+.12,E-(three?3.2:1.35),E-(three?2.95:1.1),0,.09,'k');f.box(iron,door-e*.98-.06,door-e*.98+.06,2.1,2.36,0,.14,'k')
  if(three){// The gable: dash under a brick verge, a painted flower in a ring of brick.
   const mid=(u0+u1)/2,h=(u1-u0)/2,y=E+rise;b.tri(dash,f.at(u0,E,0),f.at(u1,E,0),f.at(mid,y,0),f.way(1,0));oculus(f,mid,E+rise*.42,.42,brick,paint('render',0x3f6a78),low);teeth(E-.28,burnt)
   for(const x of [u0,u1]){const c=f.at(x,E-.02,.10),q=f.at(mid,y+.02,.10);b.bar(burnt,c,q,.22,.20);b.bar(brick,[c[0],c[1]+.14,c[2]],[q[0],q[1]+.14,q[2]],.30,.09)}
   const st=low?.9:.42;courses(b,slate,f.at(u0-.02,E,-D),f.at(u0-.02,E,.0),f.at(mid,y,.0),f.at(mid,y,-D),st,undefined,.02);courses(b,slate,f.at(u1+.02,E,.0),f.at(u1+.02,E,-D),f.at(mid,y,-D),f.at(mid,y,.0),st,undefined,.02);b.bar(ridge,f.at(mid,y+.06,.05),f.at(mid,y+.06,-D),.22,.12);b.tri(rough,f.at(u1,E,-D),f.at(u0,E,-D),f.at(mid,y,-D))}
  pipeOf(f,iron,e*(hw-.36),three?E-.1:E,0,low)
 }
 pipeOf(f,iron,.0,three?E-.1:E,0,low)
 if(!three){hip(f,{u0:-hw-.32,u1:hw+.32,o0:-D-.32,o1:.32,v:E,rise,tiles:slate,trim:iron,under:white,step:low?1:.42,thick:.02,flat:.05});const q=(min(W,D)/2+.32)*.95;b.bar(ridge,f.at(-hw+q-.35,E+rise+.07,-D/2),f.at(hw-q+.35,E+rise+.07,-D/2),.24,.12)
  // A flat dormer some later owner put in, or two panes let into the slates.
  if(r(9)>.45){const u=-hw*.42,o=-2.5,v=E+.9;f.box(lead,u-1.6,u+1.6,v,v+1.62,o-2.6,o-.02,'bf');pierced(f.turned(0,0,o,0),white,u-1.6,u+1.6,v,v+1.45,[-1,0,1].map(j=>({u:u+j*1.02,v:v+.28,w:.88,h:.98,kind:'casement' as const,nx:1})),{low,panes,frame:white,deep:.06});f.box(lead,u-1.72,u+1.72,v+1.45,v+1.66,o-2.7,o+.14,'')}
  else for(const u of [-hw*.5,hw*.46]){const s=rise/(D/2+.32),at=(x:number,t:number):P3=>f.at(x,E+s*t+.09,.32-t),lift=(q:P3):P3=>[q[0],q[1]+.02,q[2]];b.quad(iron,at(u-.45,1.5),at(u+.45,1.5),at(u+.45,2.8),at(u-.45,2.8));b.quad(panes[1],lift(at(u-.38,1.58)),lift(at(u+.38,1.58)),lift(at(u+.38,2.72)),lift(at(u-.38,2.72)))}}
 // Stacks: one on the wall between the two, one at each end.
 stack(f,brick,0,-D*.36,.78,2.3,E-.6,E+rise+1.25,low?3:6,low);for(const e of [-1,1])stack(f,r(e+20)>.5?brick:rough,e*(hw-.42),-D*(three?.30:.52),.74,1.5,E-1.5,E+rise*(three?.9:1)+.95,low?2:4,low)
 if(!low){const a=f.at(.2,E+rise+1.2,-D*.36),m=P_;b.pipe(m(),[a,[a[0],a[1]+2.1,a[2]]],.02,4);for(let i=0;i<6;i++)b.pipe(m(),[f.at(-.35+.2-.0,E+rise+2.9+.0,-D*.36-.5+i*.2),f.at(.55-.0,E+rise+2.9,-D*.36-.5+i*.2)],.009,3);b.pipe(m(),[f.at(.2,E+rise+2.9,-D*.36-.55),f.at(.2,E+rise+2.9,-D*.36+.55)],.014,4)}
 // The part behind that every one of them has: two floors, lower, with a roof of its own.
 {const g=f.turned(0,0,-D,0),w=min(3.2,hw*.52);g.box(rough,-w,w,0,5.5,-7.2,.1,'bf');hip(g,{u0:-w-.25,u1:w+.25,o0:-7.45,o1:.9,v:5.5,rise:1.7,tiles:slate,trim:iron,under:white,step:low?1.2:.7,thick:.02})}
}
const P_=()=>paint('zinc',0x9aa0a4)
export function angleseaRoad(s:Stage){
 const {k,end}=works(s,131,[256,256]),{b,low}=k,g=garden(s.site,low,31)
 for(const p of pairs){pair(k,p)
  // Before each pair a strip of garden: a wall with a coping of granite on the road, piers, hedges between the paths.
  const W=hypot(p.c[0]-p.a[0],p.c[1]-p.a[1]),f=new Face(b,(p.a[0]+p.c[0])/2,0,(p.a[1]+p.c[1])/2,atan2(-(p.c[1]-p.a[1]),p.c[0]-p.a[0])),brick=paint('brick',p.brick),cope=paint('stone',0xb0aca0),hw=W/2+.5,iron=paint('steel',0x1e2022),X=(u:number,o:number):Corner=>{const q=f.at(u,0,o);return [q[0],q[2]]}
  for(const [a,c] of [[-hw,-3.4],[-1.5,1.5],[3.4,hw]] as const){f.box(brick,a,c,0,.62,6.85,7.1,'b');f.box(cope,a-.03,c+.03,.62,.72,6.8,7.15,'b');if(!low&&p.seed%2)for(let u=a+.2;u<c;u+=.16)f.box(iron,u-.011,u+.011,.72,1.35,6.96,6.98,'tb');if(!low&&p.seed%2)f.box(iron,a,c,1.28,1.31,6.95,6.99,'')}
  for(const u of [-3.4,-1.5,1.5,3.4]){f.box(brick,u-.2,u+.2,0,1.25,6.77,7.17,'b');f.box(cope,u-.26,u+.26,1.25,1.38,6.71,7.23,'b')}
  const clipped=(a:Corner,c:Corner,w:number,h:number)=>g.bank([[...a,0,w,h],[(a[0]+c[0])/2,(a[1]+c[1])/2,0,w*1.05,h*1.03],[...c,0,w,h*.98]],{gap:3.2,loose:.4,soft:.2})
  clipped(X(-hw+.2,6.2),X(-3.7,6.2),.9,1.25+.4*sin(p.seed*2.1)**2);clipped(X(3.7,6.2),X(hw-.2,6.2),.9,1.2+.5*sin(p.seed*1.3)**2);if(p.seed%3)clipped(X(0,1.6),X(0,6.3),.65,1.15)
  if(!low){g.shrub(...f.at(-hw+1.2,0,3.4),.8,1.5,'rhodo');g.shrub(...f.at(hw-1.4,0,3.0),.7,1.3,p.seed%2?'olive':'rose');g.dome(...X(-hw+2.6,4.6),.5,.8,{gap:3});g.dome(...X(hw-2.4,4.4),.55,.95,{gap:3})}}
 // The society's own wall along the road, two metres and a half of grey rubble, mended often, ivy over the top here and there.
 {const pts:Corner[]=[[-120,-88],[-92,-110],[-66,-131],[-48,-142],[-30,-149.5],[4,-159.5],[30,-167.5],[52,-174]],stone=[0x8d877b,0x7f796e,0x99927f].map(c=>paint('stone',c)),cap=paint('precast',0x9b9586);let n=0
  for(let i=1;i<pts.length;i++){const [a,c]=[pts[i-1],pts[i]],L=hypot(c[0]-a[0],c[1]-a[1]),m=max(1,round(L/(low?9:3.4)));for(let j=0;j<m;j++,n++){const at=(t:number):Corner=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t],p=at(j/m),q=at((j+1)/m),f=new Face(b,(p[0]+q[0])/2,0,(p[1]+q[1])/2,atan2(-(q[1]-p[1]),q[0]-p[0])),w=hypot(q[0]-p[0],q[1]-p[1])/2,t=.86+.22*lot([n,2,5],3),h=2.35+.10*sin(n*1.7);b.hue=[t,t*.99,t*.96];f.box(stone[n%3],-w-.01,w+.01,0,h,-.45,0,'lr');b.hue=undefined;f.box(cap,-w-.01,w+.01,h,h+.13,-.50,.05,'')
   if(!low&&lot([n,7,1],4)<.24){const u=f.at(-w*.8,0,-.12),v=f.at(w*.7,0,-.12);g.bank([[u[0],u[2],h-.8,.8,1.0],[(u[0]+v[0])/2,(u[2]+v[2])/2,h-1.2,.95,1.62],[v[0],v[2],h-.6,.75,.85]],{gap:2.8,loose:1.6})}}}}
 void PI;void min
 g.end(s.root);end('Anglesea Road')
}

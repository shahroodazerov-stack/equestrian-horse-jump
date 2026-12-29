// The stand of Markopoulo: thirty-two rows of concrete with shells of plastic in two blues, orange terraces in the middle, a red house for
// the judges and the press on top of them, and a roof on twenty-five trusses that stand on one line of columns and lean back on struts.
import {pieces} from './real/pieces'
import type * as T from 'three'
import {glazing,pane} from '../glazing'
import {group} from '../mesh'
import {bent,degrees,ends,facing,front,hash} from './athens-plan'
import type {Signs} from './athens-signs'
import {boards,onTerrace,shadeOf,terraces,terracesOf} from './athens-tables'
import {Body,type P3} from './body'
import type {Stage} from './real/stage'
import {foldedSeats,type Place} from './real/tiers'
import {paint,settle} from './surfaces'

const {PI,sin,cos,max,min,abs,round,floor,hypot,atan2}=Math
const bays=24,[e0,e1]=ends,middle=(e0+e1)/2,at=(i:number)=>e0+(e1-e0)*i/bays
// First tread, number of rows, depth and height of one.
const lower={r:274.8,y:1.5,rows:8,tread:.95,rise:.41},upper={r:285.2,y:6,rows:24,tread:.77,rise:.374}
type Tier=typeof lower
const floorOf=(t:Tier,j:number)=>t.y+j*t.rise,edge=(t:Tier,j:number)=>t.r+j*t.tread
const walk=4.42,head=upper.y+(upper.rows-1)*upper.rise,column=304.4,back=306.7
// The ways out: a door under the upper rows and a flight of steps beside it. The steps between the blocks of the lower rows meet them.
const doors=[-9.35,-6.95,-4.6,-2.45,.1,2.9,5.5,8.1,10.36,12.5],deep=4,half=1.45
const stairs=[-10.97,-8.4,-5.7,-3.56,-1.62,.04,2.95,4.62,6.54,8.9,11.3,13.4]
// The house on the upper rows.
const house={a0:-2.84,a1:5.84,r:296.9,y0:11.85,y1:18.3}
const roofLine=(r:number)=>25.3-(r-271.8)*.0779
export const roofEdge={r:273,y:roofLine(273)}
const inHouse=(a:number,r:number)=>a>house.a0-.75&&a<house.a1+.75&&r>house.r-.5

function concrete(b:Body,low:boolean){
 const slab=paint('concrete',0xa1a09a),riser=paint('concrete',0x8d8e89),wall=paint('concrete',0xcdd0ce),step=paint('concrete',0xaeaea6),foot=paint('render',0xe2e4e3),n=low?1:2
 const strip=(m:Parameters<Body['quad']>[0],a0:number,a1:number,r0:number,y0:number,r1:number,y1:number,shade=1)=>{const i0=max(1,round((a1-a0)/(e1-e0)*bays*n));for(let i=0;i<i0;i++){const p=a0+(a1-a0)*i/i0,q=a0+(a1-a0)*(i+1)/i0,t=low?shade:shade*(.93+.13*hash(i+a0,r0+y0));b.hue=[t,t*.995,t*.98];b.quad(m,bent(p,y0,r0),bent(q,y0,r0),bent(q,y1,r1),bent(p,y1,r1),[0,0,1])}b.hue=undefined}
 // ---- the wall at the foot, white once; dust and rain have drawn on it
 strip(foot,e0,e1,front,-.15,front,1.92);strip(wall,e0,e1,front,1.92,front+.22,1.92);strip(slab,e0,e1,front+.22,1.5,lower.r,1.5)
 for(const t of [lower,upper] as const)for(let j=0;j<t.rows;j++){
  const y=floorOf(t,j),r=edge(t,j),cuts:[number,number][]=t===upper?[...j<deep?doors.map(a=>[a-degrees(half,r),a+degrees(half,r)] as [number,number]):[],...r>house.r-.6?[[house.a0,house.a1] as [number,number]]:terraces.flatMap(k=>r+t.tread*.5>k.r0?k.blocks.map(([p,q])=>[p+.03,q-.03] as [number,number]):[])]:[]
  let part:[number,number][]=[[e0,e1]];for(const [p,q] of cuts)part=part.flatMap(([a,c])=>q<=a||p>=c?[[a,c]]:([[a,p],[q,c]] as [number,number][]).filter(([m,k])=>k-m>.02))
  for(const [p,q] of part){strip(slab,p,q,r,y,r+t.tread,y,1.04-.1*(j%3===1?1:0));if(j||t===upper)strip(riser,p,q,r,y-t.rise,r,y)}
 }
 // ---- the way along between the tiers, and the parapet of the upper one
 strip(slab,e0,e1,edge(lower,8),walk,upper.r-.3,walk,1.05)
 for(let i=0;i<=doors.length;i++){const p=i?doors[i-1]+degrees(half,upper.r):e0,q=i<doors.length?doors[i]-degrees(half,upper.r):e1;strip(wall,p,q,upper.r-.3,walk,upper.r-.3,6.55);strip(wall,p,q,upper.r-.3,6.55,upper.r-.08,6.55);strip(wall,q,p,upper.r-.08,6.55,upper.r-.08,5.9)}
 const dark=paint('render',0x1d1e20),line=paint('zinc',0xc2c6c6)
 for(const [i,a] of doors.entries()){
  // Seen from the lawn: on the left a door into the dark, on the right eight steps up to the fourth row, a wall on both sides.
  const w=(m:number)=>degrees(m,upper.r),r0=upper.r-.3,r1=edge(upper,deep),top=floorOf(upper,deep-1)+.95,k=i%2?-1:1,p=a-w(half),q=a+w(half),mid=a-k*w(.1)
  for(const [x,o] of [[p,1],[q,-1],[mid,k]] as const){const A=bent(x,walk,r0),B=bent(x,walk,r1),up=(v:P3,y:number):P3=>[v[0],y,v[2]],t0=x===mid?walk+1:6.55,t1=x===mid?top-.35:top;o>0?b.quad(wall,B,A,up(A,t0),up(B,t1),[1,0,0]):b.quad(wall,A,B,up(B,t1),up(A,t0),[1,0,0]);if(x===mid)o<0?b.quad(wall,B,A,up(A,t0),up(B,t1),[1,0,0]):b.quad(wall,A,B,up(B,t1),up(A,t0),[1,0,0])
   // A tube on the wall, and one lower down.
   if(x!==mid||!low){b.pipe(line,[up(A,t0),up(A,t0+.62),up(B,t1+.55),up(B,t1)],.028,low?3:5);if(!low)b.pipe(line,[up(A,t0+.32),up(B,t1+.28)],.02,4)}}
  const [d0,d1,s0,s1]=k>0?[p,mid,mid,q]:[mid,q,p,mid]
  b.quad(slab,bent(d0,walk+.003,r0),bent(d1,walk+.003,r0),bent(d1,walk+.003,r1),bent(d0,walk+.003,r1));b.quad(dark,bent(d0,walk,r1-.5),bent(d1,walk,r1-.5),bent(d1,walk+2.25,r1-.5),bent(d0,walk+2.25,r1-.5));b.quad(wall,bent(d0,walk+2.25,r1-.5),bent(d1,walk+2.25,r1-.5),bent(d1,top,r1-.5),bent(d0,top,r1-.5));b.quad(slab,bent(d0,top,r1-.5),bent(d1,top,r1-.5),bent(d1,top,r1),bent(d0,top,r1))
  b.pipe(line,[bent(p,top+.55,r1-.45),bent(q,top+.55,r1-.45)],.028,low?3:5)
  const m=low?4:9,rise=floorOf(upper,deep-1)-walk;for(let j=0;j<m;j++){const y=walk+rise*(j+1)/m,r=r0+.15+(r1-r0-.15)*j/m,e=r0+.15+(r1-r0-.15)*(j+1)/m;b.quad(step,bent(s0,y-rise/m,r),bent(s1,y-rise/m,r),bent(s1,y,r),bent(s0,y,r));b.quad(step,bent(s0,y,r),bent(s1,y,r),bent(s1,y,e),bent(s0,y,e))}
 }
 // ---- steps between the blocks: half a riser each, the edge painted yellow long ago
 for(const [t,list] of [[lower,doors],[upper,stairs]] as const)for(const a of list)for(let j=0;j<t.rows;j++){const y=floorOf(t,j),r=edge(t,j),w=degrees(.62,r);if(t===upper&&inHouse(a,r+.6)&&a>house.a0&&a<house.a1)continue
  for(const [h,o,l] of j<t.rows-1?[[.015,0,.5],[t.rise*.5,.5,.5]] as const:[[.015,0,.5]] as const){const R=r+o*t.tread,E=R+l*t.tread;b.quad(step,bent(a-w,y+h,R),bent(a+w,y+h,R),bent(a+w,y+h,E),bent(a-w,y+h,E),[0,0,1]);if(o)b.quad(step,bent(a-w,y,R),bent(a+w,y,R),bent(a+w,y+h,R),bent(a-w,y+h,R),[0,0,1])}
  if(!low&&j%2===0&&j<t.rows-2){const R=r+.2,p:P3=bent(a,y,R),q=bent(a,y+2*t.rise,R+1.4*t.tread);b.pipe(line,[p,[p[0],p[1]+.95,p[2]],[q[0],q[1]+.95,q[2]],q],.022,4)}
 }
 // ---- the way behind the last row, the wall at its back, and the columns that carry the roof
 strip(slab,e0,e1,edge(upper,24),head,back,head);strip(wall,e0,e1,back,head,back,head+1.05);strip(wall,e0,e1,back,head+1.05,back+.25,head+1.05);strip(wall,e1,e0,back+.25,head+1.05,back+.25,low?6:-.4)
 const post=paint('concrete',0xa7a9a6);for(let i=0;i<=bays;i++){const a=at(i),w=degrees(.36,column),p=(o:number,y:number,r:number)=>bent(a+o*w,y,r),y1=18.7;for(const [A,B] of [[[-1,column-.5],[1,column-.5]],[[1,column-.5],[1,column+.5]],[[1,column+.5],[-1,column+.5]],[[-1,column+.5],[-1,column-.5]]] as const)b.quad(post,p(A[0],head,A[1]),p(B[0],head,B[1]),p(B[0],y1,B[1]),p(A[0],y1,A[1]),[0,1,0])
  // Behind, where nobody sits, the same frame goes on down to the ground.
  if(i%2===0||!low){const v=(o:number,y:number,r:number)=>bent(a+o*w,y,r);b.quad(post,v(1,-.6,back+.3),v(1,-.6,back+1.6),v(1,head,back+1.1),v(1,head,back+.3));b.quad(post,v(-1,-.6,back+1.6),v(-1,-.6,back+.3),v(-1,head,back+.3),v(-1,head,back+1.1));b.quad(post,v(1,-.6,back+1.6),v(-1,-.6,back+1.6),v(-1,head,back+1.1),v(1,head,back+1.1))}}
 // ---- both ends: a thick wall that climbs with the rows, a tall opening for lorries in it
 for(const [a,o] of [[e0,-1],[e1,1]] as const){
  const out=degrees(.75,290)*o,top=(r:number)=>r<lower.r?1.95:r<edge(lower,8)?2.55+(r-lower.r)*.4316:r<upper.r?6.1+(r-edge(lower,8))*.36:r<edge(upper,24)?6.95+(r-upper.r)*.4857:head+1.1
  const rs=[front,lower.r,edge(lower,8),upper.r,291.8,298.8,edge(upper,24),back+.25],face=(x:number,s:number,u:number,v:number,y0:number,y1:number,y2:number,y3:number)=>s>0?b.quad(wall,bent(x,y0,v),bent(x,y1,u),bent(x,y2,u),bent(x,y3,v),[1,0,0]):b.quad(wall,bent(x,y1,u),bent(x,y0,v),bent(x,y3,v),bent(x,y2,u),[1,0,0])
  for(let i=1;i<rs.length;i++){const u=rs[i-1],v=rs[i];face(a+out,o,u,v,i===5?6.6:-.6,i===5?4:-.6,top(u),top(v));face(a,-o,u,v,-.2,-.2,top(u),top(v));const T=[bent(a,top(u),u),bent(a+out,top(u),u),bent(a+out,top(v),v),bent(a,top(v),v)] as const;o>0?b.quad(wall,T[0],T[1],T[2],T[3],[1,0,0]):b.quad(wall,T[1],T[0],T[3],T[2],[1,0,0])}
  const f=[bent(a,-.3,front),bent(a+out,-.3,front),bent(a+out,1.95,front),bent(a,1.95,front)] as const;o>0?b.quad(wall,f[0],f[1],f[2],f[3]):b.quad(wall,f[1],f[0],f[3],f[2])
  const D=[bent(a+out*.6,-.6,298.8),bent(a+out*.6,-.6,291.8),bent(a+out*.6,6.6,291.8),bent(a+out*.6,6.6,298.8)] as const;o>0?b.quad(dark,D[0],D[1],D[2],D[3]):b.quad(dark,D[1],D[0],D[3],D[2])
 }
}
// Three tubes on posts along an arc.
function guard(b:Body,a0:number,a1:number,r:number,y:number,h:number,low:boolean,rows=3){
 const m=paint('zinc',0xc3c7c7),n=max(1,round((a1-a0)/(e1-e0)*bays*(low?.5:1))),k=max(1,round((a1-a0)*PI/180*r/1.9)),p=(t:number,v:number)=>bent(a0+(a1-a0)*t,y+v,r)
 for(let j=0;j<rows;j++)b.pipe(m,Array.from({length:n+1},(_,i)=>p(i/n,h*(rows-j)/rows)),j?.018:.030,low?3:4);if(!low||k<9)for(let i=0;i<=k;i++)b.pipe(m,[p(i/k,0),p(i/k,h)],.022,low?3:4)
}
function judges(b:Body,low:boolean,rooms:T.Group){
 const red=paint('render',0xd25c08),frame=paint('steel',0xdadcd8),dark=paint('render',0x27191a),{a0,a1,r,y0,y1}=house,n=low?6:14
 const slot=[-1.75,4.75],w=degrees(.95,r),P=(a:number,y:number,o=0)=>bent(a,y,r-o)
 // The front, window band and all, in pieces between the two doors.
 const piece=(p:number,q:number,panes:number,g0:number,g1:number)=>{const k=max(1,round(n*(q-p)/(a1-a0)));for(let i=0;i<k;i++){const u=p+(q-p)*i/k,v=p+(q-p)*(i+1)/k,t=.95+.1*hash(i+p,3);b.hue=[t,t,t];b.quad(red,P(u,y0),P(v,y0),P(v,y1),P(u,y1),[0,0,1])}b.hue=undefined
  for(let i=0;i<panes;i++){const u=g0+(g1-g0)*i/panes,v=g0+(g1-g0)*(i+1)/panes,e=degrees(.05,r),m=(u+v)/2,[gx,gy,gz]=P(m,16,.05);b.quad(dark,P(u,15.35,.02),P(v,15.35,.02),P(v,16.65,.02),P(u,16.65,.02));pane(rooms,[0x3d4a50,0x55646a,0x2f3a40,0x6a767a][floor(4*hash(i,p))],gx,gy,gz,(v-u-2*e)*PI/180*r,1.16,.02);rooms.children[rooms.children.length-1].rotation.y=facing(m)+(hash(i+p,9)-.5)*.02;if(!low)b.bar(frame,P(v,15.35,.05),P(v,16.65,.05),.07,.06,false)}
  for(const h of [15.36,16.64])for(let i=0;i<panes;i+=3)b.bar(frame,P(g0+(g1-g0)*i/panes,h,.05),P(g0+(g1-g0)*min(panes,i+3)/panes,h,.05),.08,.07,false);b.bar(frame,P(g0,15.35,.05),P(g0,16.65,.05),.07,.06,false)}
 piece(a0,slot[0]-w,2,a0+.05,slot[0]-w-.02);piece(slot[0]+w,slot[1]-w,low?9:18,slot[0]+w+.06,slot[1]-w-.06);piece(slot[1]+w,a1,2,slot[1]+w+.02,a1-.05)
 // A recess with a gap at the back where the day shows (photograph 0993).
 for(const s of slot){b.quad(red,P(s-w,y0,-1.55),P(s+w*.3,y0,-1.55),P(s+w*.3,16.9,-1.55),P(s-w,16.9,-1.55),[0,0,1]);b.quad(red,P(s+w*.3,y0,-1.55),P(s+w,y0,-1.55),P(s+w,14.5,-1.55),P(s+w*.3,13.9,-1.55),[0,0,1]);b.quad(red,P(s-w,16.9),P(s+w,16.9),P(s+w,y1),P(s-w,y1),[0,0,1]);for(const [x,o] of [[s-w,1],[s+w,-1]] as const){const A=P(x,y0),B=P(x,y0,-1.55),C=P(x,16.9,-1.55),D=P(x,16.9);o<0?b.quad(red,B,A,D,C,[0,1,0]):b.quad(red,A,B,C,D,[0,1,0])}}
 // Its ends run back to the columns, and lean out a little more the higher they get.
 for(const [a,o] of [[a0,-1],[a1,1]] as const){const A=P(a,y0),D=P(a,y1),B=bent(a+o*.95,y0+2.2,column+1.5),C=bent(a+o*1.25,y1,column+1.5);o<0?b.quad(red,B,A,D,C,[0,1,0]):b.quad(red,A,B,C,D,[0,1,0])}
 b.quad(paint('render',0x8f8a80),P(a0,y1),P(a1,y1),bent(a1+1.25,y1,column+2),bent(a0-1.25,y1,column+2));b.quad(red,bent(a1+.75,-.4,back+6),bent(a0-.75,-.4,back+6),bent(a0-.75,y1-3,back+6),bent(a1+.75,y1-3,back+6),[0,0,1])
}
// ---------------------------------------------------------------- the roof
function roof(b:Body,low:boolean){
 // Beside photograph 167 the deck seen from below is a third as light as white sheet would be, and warm.
 const steel=paint('steel',0xb39d7c),tip=paint('steel',0xf0efe8),sheet=paint('sheet',0xf1f2ef),under=paint('sheet',0x8f8470),grate=paint('zinc',0x7f8687),tail=319.3,node=18.95,n=low?3:5
 const top=(a:number,r:number)=>bent(a,roofLine(r),r),foot=(r:number)=>r<column?roofLine(271.8)-.3+(node-roofLine(271.8)+.3)*(r-271.8)/(column-271.8):node+(roofLine(tail)-node)*(r-column)/(tail-column)
 const low_=(a:number,r:number)=>bent(a,foot(r),r),lines=[276,281.6,287.2,292.8,298.4,column,309,314]
 const double=[5,10,14,19],list:number[]=[];for(let i=0;i<=bays;i++){const a=at(i);double.includes(i)?list.push(a-degrees(.42,300),a+degrees(.42,300)):list.push(a)}
 for(const a of list){
  // The upper one is a plate girder as deep as a man's leg, thinner at its tip. The lower one is a tube.
  const deep=(r:number)=>bent(a,roofLine(r)-.16,r);b.bar(steel,bent(a,roofLine(271.8)-.02,271.8),bent(a,roofLine(274.6)-.09,274.6),.26,.42,true);b.bar(steel,deep(274.4),deep(tail),.26,.64,false);b.pipe(steel,[low_(a,272.2),low_(a,column),low_(a,tail-.3)],.15,low?4:7)
  if(!low)for(const q of lines.slice(0,-1)){const w=degrees(.02,q),y=foot(q),g=(o:number,u:number,v:number)=>bent(a+o*w,y+v,q+u);for(const o of [1,-1])o>0?b.quad(steel,g(o,-.42,-.2),g(o,.42,-.2),g(o,.26,.42),g(o,-.26,.42)):b.quad(steel,g(o,.42,-.2),g(o,-.42,-.2),g(o,-.26,.42),g(o,.26,.42))}
  // Uprights and slanting bars between the two, five fields in front of the column and two behind it.
  for(let i=1;i<lines.length;i++){const p=lines[i-1],q=lines[i];if(i<5)b.pipe(steel,[top(a,q),low_(a,q)],.085,n);if(!low||i>2)b.pipe(steel,i<6?[top(a,q),low_(a,p)]:[top(a,q),low_(a,i===6?column:q-3)],.095,n)}
  // White plates close the ends of the tubes.
  const e=degrees(.3,271.8),y=roofLine(271.8);b.quad(tip,bent(a-e,y-.36,271.6),bent(a+e,y-.36,271.6),bent(a+e,y+.24,271.6),bent(a-e,y+.24,271.6));if(!low){b.quad(tip,bent(a-e,y+.24,271.6),bent(a+e,y+.24,271.6),bent(a+e,y+.2,272.5),bent(a-e,y+.2,272.5));b.quad(tip,bent(a+e,y-.36,271.6),bent(a+e,y-.36,272.5),bent(a+e,y+.2,272.5),bent(a+e,y+.24,271.6));b.quad(tip,bent(a-e,y-.36,272.5),bent(a-e,y-.36,271.6),bent(a-e,y+.24,271.6),bent(a-e,y+.2,272.5))}
  // The strut behind, from a block of concrete in the square up to the tail.
  b.pipe(steel,[bent(a,.7,321.2),bent(a,roofLine(tail)-.15,317.6)],.19,low?4:7);const w=degrees(.55,321),h=paint('concrete',0xd8d5cc),v=(o:number,y:number,r:number)=>bent(a+o*w,y,r);b.quad(h,v(1,-.6,322.6),v(-1,-.6,322.6),v(-1,.9,321.7),v(1,.9,321.7));b.quad(h,v(-1,-.6,320.2),v(1,-.6,320.2),v(1,.9,320.7),v(-1,.9,320.7));b.quad(h,v(1,-.6,320.2),v(1,-.6,322.6),v(1,.9,321.7),v(1,.9,320.7));b.quad(h,v(-1,-.6,322.6),v(-1,-.6,320.2),v(-1,.9,320.7),v(-1,.9,321.7));b.quad(h,v(-1,.9,320.7),v(1,.9,320.7),v(1,.9,321.7),v(-1,.9,321.7))
 }
 for(let i=0;i<bays;i++){const p=at(i),q=at(i+1),m=(p+q)/2
  // Rods from the head of each column to the middle of the next field: from the lawn they look like the ribs of a fan.
  for(const [c,r] of low?[[p,298.4]] as const:[[p,298.4],[q,298.4],[p,309],[q,309],[p,293.6],[q,293.6]] as const)b.pipe(steel,[bent(c,node,column),bent(m,roofLine(r)-.1,r)],.095,n)
  // Purlins: a deep one over every joint of the girders, lighter ones between, and a rod across every other field.
  for(const [j,r] of lines.entries()){b.bar(steel,top(p,r),top(q,r),.12,.26,false);if(!low&&j<lines.length-1){const h=(r+lines[j+1])/2;b.bar(steel,bent(p,roofLine(h)+.03,h),bent(q,roofLine(h)+.03,h),.08,.18,false)}}
  if(!low&&i%4<2)for(let j=0;j<5;j++)b.pipe(steel,[bent(j%2===i%2?p:q,roofLine(lines[j])-.12,lines[j]),bent(j%2===i%2?q:p,roofLine(lines[j+1])-.12,lines[j+1])],.028,3)
  // Crosses stand upright between two girders, and a man can walk along under the sheet to the lamps.
  if(!low){for(const [r,k] of [[281.6,1],[292.8,1],[298.4,i%3===0?1:0]] as const)if(k){b.pipe(steel,[bent(p,roofLine(r)-.4,r),low_(q,r)],.055,4);b.pipe(steel,[low_(p,r),bent(q,roofLine(r)-.4,r)],.055,4);b.pipe(steel,[low_(p,r),low_(q,r)],.07,4)}
   const w=(r:number,y:number)=>[bent(p,roofLine(r)+y,r),bent(q,roofLine(r)+y,r)] as const,[A,B]=w(289.6,-1.5),[C,D]=w(290.5,-1.5);b.leaf(grate,A,B,D,C);for(const r of [289.6,290.5])for(const y of [-.55,-1])b.pipe(grate,[...w(r,y)],.02,3);for(const a of [p,m])for(const r of [289.6,290.5])b.pipe(grate,[bent(a,roofLine(r)-1.5,r),bent(a,roofLine(r)-.1,r)],.02,3)}
  // Sheet on top, its lining below, cut off without a gutter: only the white heads of the trusses stand out in front. The end field stands over by a metre.
  const a=i?p:p-degrees(1.1,290),c=i<bays-1?q:q+degrees(1.1,290),s=.96+.07*hash(i,4);b.hue=[s,s,s];b.quad(sheet,bent(a,roofLine(273.4)+.2,273.4),bent(c,roofLine(273.4)+.2,273.4),bent(c,roofLine(309.5)+.2,309.5),bent(a,roofLine(309.5)+.2,309.5),[cos(m*PI/180),0,sin(m*PI/180)]);const d=.9+.16*hash(i,8);b.hue=[d,d,d*.98];b.quad(under,bent(c,roofLine(273.4)+.14,273.4),bent(a,roofLine(273.4)+.14,273.4),bent(a,roofLine(309.5)+.14,309.5),bent(c,roofLine(309.5)+.14,309.5),[cos(m*PI/180),0,sin(m*PI/180)]);b.hue=undefined
  b.bar(under,bent(a,roofLine(273.4)+.15,273.35),bent(c,roofLine(273.4)+.15,273.35),.05,.12,false)
  if(i%2===0||!low){b.leaf(grate,bent(p,roofLine(313.2)+.16,313.2),bent(q,roofLine(313.2)+.16,313.2),bent(q,roofLine(tail)+.16,tail),bent(p,roofLine(tail)+.16,tail))}
 }
 for(const [a,o] of [[e0,-1],[e1,1]] as const){const x=a+o*degrees(1.1,290);b.bar(paint('sheet',0xe5e4dc),bent(x,roofLine(273.4)+.15,273.4),bent(x,roofLine(309.5)+.15,309.5),.12,.26,false)}
 // Loudspeakers in black clusters hang from the trusses.
 for(const i of [2,4,7,10,12,15,18,20,22]){const a=at(i)+.12,[x,y,z]=bent(a,roofLine(279)-1.3,279);b.pipe(paint('steel',0x3a3c3e),[[x,y+.3,z],[x,y+1.2,z]],.03,3);for(const [dx,dz,h] of [[-.35,-.5,0],[-.2,.45,-.1],[.4,0,.05]] as const)b.slab(paint('steel',0x17191b),x+dx,y+h,z+dz,.5,.62,.55,'')}
}
// ---------------------------------------------------------------- who has come
// Twenty summers have taken half the colour out of the lower rows.
const blues=[0x78a5c9,0x6e9bc2,0x86b0d0,0x6694ba],deepBlues=[0x5b7db2,0x5274a8,0x6688ba,0x5577a4]
// Where the plates of the press were screwed on in 2004 the rows are bare concrete, and one sits on that.
const bare=(t:Tier,j:number,i:number,a:number)=>t===lower?hash(i*7+3,floor(j/2))<.30:j<8&&(a>-1.6&&a<2.95&&j<4||a>-1.6&&a<.04||a>2.95&&a<4.62||hash(i*5+1,floor(j/2)+9)<.22)
function public_(s:Stage){
 const {low}=s,list:Place[]=[];let seed=1;const r=()=>hash(seed++,17)
 for(const t of [lower,upper] as const){const steps=t===lower?doors:stairs,marks=[e0+.12,...steps,e1-.12]
  for(let j=0;j<t.rows;j++){const y=floorOf(t,j),R=edge(t,j)+(t===lower?.5:.42),gap=degrees(.5,R)
   for(let i=1;i<marks.length;i++){const p=marks[i-1]+(i>1?degrees(.75,R):0),q=marks[i]-(i<marks.length-1?degrees(.75,R):0),n=floor((q-p)/gap+.05);let left=0,here=false
    for(let k=0;k<n;k++){const a=(p+q)/2+(k-(n-1)/2)*gap;if(t===upper&&(j<deep&&doors.some(d=>abs(a-d)<degrees(half+.25,R))||R>house.r-1.2&&a>house.a0-.3-.14*max(0,R-house.r)&&a<house.a1+.3+.14*max(0,R-house.r)||onTerrace(a,R)))continue
     // They sit where the shade and the middle are, in families and in clubs, with whole rows free between them, and leave the ends to nobody.
     const off=abs(a-middle)/13.8,full=t===lower?.90*(1-off*off*.45)-.012*abs(j-4):max(0,.86-.50*off)*(j>deep?.92:.62)*(1-.30*j/t.rows);if(--left<0){const lump=.30+1.25*hash(floor((k+j*1.7)/6)+i*31,floor(j/3)+(t===lower?0:40));left=floor(r()*r()*9);here=r()<full*lump}
     const [x,,z]=bent(a,y,R),turn=facing(a),near=t===lower||j<8&&a>-3.6&&a<6.6,c=(near?blues:deepBlues)[floor(r()*4)]
     if(here&&(t===lower||!bare(t,j,i,a)))s.guests.push({x,y,z,yaw:turn+(r()-.5)*.3-(a-middle)*.012,size:.92+.14*r(),width:.86+.2*r(),kind:floor(r()*8),shirt:floor(r()*3),phase:r()*6.283,lean:0,shade:shadeOf(s,(t===upper?.96-.012*j:1.06))-.15*r(),row:0,seated:true})
     if((!here||!low)&&!bare(t,j,i,a))list.push([x+cos(a*PI/180)*.12,y,z+sin(a*PI/180)*.12,turn,c,(here?.5:t===upper?.8:.95)*(s.night?1:s.evening?.80:.50)])}}}}
 // A few lean on the rail of the walk or come out of a door.
 for(let i=0;i<34;i++){const a=e0+1+(e1-e0-2)*r(),[x,,z]=bent(a,walk,282.9+1.6*r());s.guests.push({x,y:walk,z,yaw:facing(a)+(r()-.5)*(r()<.5?.6:4),size:.93+.13*r(),width:.92,kind:floor(r()*8),shirt:floor(r()*3),phase:r()*6.28,lean:0,shade:shadeOf(s,1.02),row:0,seated:false})}
 // In the middle of the walk they stand along the rail, shoulder to shoulder in places.
 for(let i=0;i<46;i++){const a=-3.4+9.8*(i+.8*r())/46;if(r()<.22)continue;const [x,,z]=bent(a,walk,282.85+(r()<.75?.12*r():1.1*r()));s.guests.push({x,y:walk,z,yaw:facing(a)+(r()-.5)*(r()<.6?.5:3.4),size:.93+.13*r(),width:.9+.12*r(),kind:floor(r()*8),shirt:floor(r()*3),phase:r()*6.28,lean:0,shade:shadeOf(s,1.02),row:0,seated:false})}
 foldedSeats(s.root,list,low)
}
export function stand(s:Stage,q:Signs){
 const {low}=s,b=new Body(),root=group(s.root);root.name='Stand of Markopoulo'
 const rooms=group(root),panes=group(root)
 concrete(b,low);judges(b,low,rooms);roof(b,low);terracesOf(s,b,panes,q);boards(b,q);public_(s)
 glazing(s.sc,rooms,s.night,false,'Windows of the judges',false,.10,{line:.92,far:[.10,.10,.095]});rooms.removeFromParent()
 glazing(s.sc,panes,s.night,false,'Glass of the terraces',true,0,{line:.94,through:.88,far:[.10,.10,.09]});panes.removeFromParent()
 for(const [i,a] of [e0,...doors].entries()){const c=i<doors.length?doors[i]:e1,w=degrees(.75,front);guard(b,a+(i?w:.1),c-(i<doors.length?w:.1),front+.1,1.92,1.0,low,4);guard(b,a+(i?w:.1),c-(i<doors.length?w:.1),edge(lower,8)-.05,walk,1.05,low)
  const o=degrees(half,upper.r);guard(b,a+(i?o:.1),c-(i<doors.length?o:.1),upper.r-.2,6.55,.5,low,2)}
 for(const [p,c] of [[e0,house.a0-1.3],[house.a1+1.3,e1]] as const)guard(b,p,c,back+.1,head+1.05,.35,low,1)
 b.into(root);pieces(settle(root,{cell:58,open:(x,y,z,_nx,ny)=>{const r=hypot(x+217,z+9.2),a=atan2(z+9.2,x+217)*180/PI;if(a<e0||a>e1||r<272||r>309||y>roofLine(r)+.17)return 1;const deepIn=(r-272)/34;return (y>18.6?.13:ny<-.3?.17:(ny>.5?.43:.40)-.15*min(1,deepIn*1.2))*(s.night?1.7:s.evening?1.2:.76)}}))
}

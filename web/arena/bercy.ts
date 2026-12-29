// The hall in Bercy, Paris, as it stood for the Horse Grand Prix of 2 December 2026.
//
// Measured in one photo of that evening, with the camera worked out from the fences, and checked against the
// seating plan: arenas/real/paris/venue.md. Everything below is written the way it was measured, X to the right and
// W ahead for somebody who looks from the far end to the gate, from the middle of the ring. at() turns that into
// metres of the game. The ring does not lie in the middle of the hall: that is 3.7 m further to the right.
import {floorAt} from '../../content/small'
import * as T from 'three'
import type {LampOf} from '../engine/render/lamps'
import {group,rand} from '../mesh'
import {Body,type P3} from './body'
import {ledSheet} from './real/led'
import {array,lit,truss,type Burning} from './real/rig'
import {hallScreen} from './real/screen'
import {chair} from './real/bits'
import {cable,gear,press,ramp,remote,speaker,steward,tv,type Put} from './real/ringside'
import type {Built,Stage} from './real/stage'
import {tribune,type Block,type P2} from './real/tribune'
import {atHome,yard} from './real/yard'
import type {Work} from './parts'
import {arrows,banner,board,cloth,crest,letters,ribbon} from './bercy-signs'
import {paint,settle} from './surfaces'

const {PI,sin,cos,hypot,abs,round,max}=Math
const mid=22.5,axis=3.7,at=(X:number,W:number):P2=>[-X,W+mid],up=(X:number,y:number,W:number):P3=>[-X,y,W+mid]
// The passage behind the last row, and the edge of the balcony over it.
const landing=10.04,edge=12.3
const black=()=>paint('canvas',0x08090a),steel=()=>paint('steel',0x0b0c0e),drape=0x0c0c0e
// The octagon at a distance from the ring: right side, left side, both ends and the sum of X and W on the slant.
const back={right:40.2,left:-32.8,end:53.4,far:75.7,near:68.3}
const ring8=(o:{right:number,left:number,end:number,r:number,l:number}):[number,number][]=>[[o.right,-(o.r-o.right)],[o.right,o.r-o.right],[o.r-o.end,o.end],[-(o.l-o.end),o.end],[o.left,o.l+o.left],[o.left,-(o.l+o.left)],[-(o.l-o.end),-o.end],[o.r-o.end,-o.end]]
const last=ring8({right:back.right,left:back.left,end:back.end,r:back.far,l:back.near}).map(([X,W],i):[number,number]=>i===5?[X,W-3.9]:i===6?[X-3.9,W]:[X,W]),wall=ring8({right:52,left:-44.6,end:66,r:92.7,l:85.3})

export const bercy={fair:null,whole:function*(asked:Stage):Generator<undefined,Built,undefined>{
 const s=atHome(asked,32)
 const {root,low,rich}=s,b=new Body(),hall=group(root),r=rand(7121)
 hall.name='Hall in Bercy'
 // ---- The stands
 // Nine seats in ten are taken, as in the photographs from the ring: friends beside friends, and gaps in the last rows.
 const clear=(t:number,row:number)=>{const q=sin(t*61+row*.71)*sin(t*23-row*.53+1.7);return (q>-.6?.98:.74)-(row>19?.12:0)-.42*max(0,(.20-t)/.20)}
 const corner=(fx:P2,fy:P2,bx:P2,by:P2,rows:number,o:Partial<Block>={}):Block=>({front:[fx,fy],back:[bx,by],y:landing-rows*.37,rows,rise:.37,stairs:[.06,.36,.64,.94],full:(t,row)=>(row>rows-3?.72:.94)*(sin(t*17+row*.9)>-.8?1:.62),wall:drape,rail:'bars',shade:.62,...o})
 const L=last.map(([X,W])=>at(X,W))
 const blocks:Block[]=[
  // The long side opposite the camera of the photo: 22 rows from the boards to the passage.
  {front:[at(21.4,-35.1),at(21.4,35.1)],back:[L[0],L[1]],y:landing-22*.37,rows:22,rise:.37,stairs:[.035,.142,.252,.358,.470,.578,.690,.800,.905],full:clear,wall:drape,rail:'glass',shade:(t,row)=>.92-.012*row},
  // The corner over the gate, and the one with the officials before it.
  corner(at(21.4,35.1),at(16,40.5),L[1],L[2],15,{holes:[{from:.40,to:.60,row:8,last:12}]}),
  corner(at(16.4,-42.2),at(21.4,-35.1),L[7],L[0],14,{holes:[{from:.45,to:.55,row:9,last:12}],stairs:[.02,.35,.65,.98],y:3.9,rise:.44,wall:drape,full:.95,shade:.6,cheeks:[true,true]}),
  // The end with the stage for the prizes.
  {front:[at(16,40.5),at(-13,40.5)],back:[L[2],L[3]],y:landing-15*.37,rows:15,rise:.37,stairs:[.03,.31,.69,.97],full:(t,row)=>(row>12?.74:.95)*(sin(t*41+row*.7)>-.85?1:.62),wall:drape,rail:'bars',shade:.66},
  corner(at(-13,40.5),at(-21.3,32.2),L[3],L[4],14,{holes:[{from:.42,to:.58,row:7,last:11}]}),
  // The end of the camera: its first rows are let down to the ring.
  {front:[at(-6.2,-42.9),at(15.2,-42.9)],back:[L[6],L[7]],y:4.7,rows:12,cheeks:[true,true],rise:.43,stairs:[.03,.31,.69,.97],full:.93,shade:.6},
  corner(at(-18.6,-25.7),at(-5.6,-40.6),L[5],L[6],23,{y:.42,rise:.375,wall:undefined,rail:false,full:.86}),
  // The near side: nine rows right behind the rail, and the boxes over them.
  {front:[at(-19.3,31.6),at(-18.9,-25.6)],back:[at(-28.8,33.6),at(-28.8,-31.6)],y:.62,rows:11,rise:.37,stairs:[.05,.18,.32,.45,.58,.71,.84,.95],full:.97,shade:.62}
 ]
 tribune(s,b,blocks,{seat:0x17181b,step:0x141416,riser:0x101012,stair:0x1b1818,nose:0x3a3535,cheek:0x08080a})
 yield
 // ---- What stands round the ring: the passage with its rail, behind which the near side sits
 const dark=paint('concrete',0x151517),flat=(m:T.Material,p:readonly P2[],y:number)=>{for(let i=1;i<p.length-1;i++){const [a,c,e]=[p[0],p[i],p[i+1]],cw=(c[0]-a[0])*(e[1]-a[1])-(c[1]-a[1])*(e[0]-a[0])>0;b.tri(m,[a[0],y,a[1]],cw?[e[0],y,e[1]]:[c[0],y,c[1]],cw?[c[0],y,c[1]]:[e[0],y,e[1]],[1,0,0])}}
 const o=floorAt(s.site).outline!,line=(i:number,j:number)=>o.slice(i,j+1).map(([x,z]):P2=>[x,z])
 // The bare floor of the hall under all of it.
 flat(dark,wall.map(([X,W])=>at(X,W)),-.05)
 flat(dark,[at(-17.8,30),at(-19.4,31.6),at(-19,-25.6),at(-17,-24.2)],.3);flat(dark,[at(-17,-24.2),at(-19.3,-26.6),at(-6.6,-41.8),at(-4,-38.8)],.3)
 flat(dark,[at(-17.8,30),at(-15.2,34.4),at(-13,40.5),at(-21.4,32.2),at(-19.4,31.6)],.3)
 const fence=(p:readonly P2[],y:number,h=1.12)=>{for(let i=1;i<p.length;i++){
  const [a,c]=[p[i-1],p[i]],l=hypot(c[0]-a[0],c[1]-a[1]),n=max(1,round(l/2.1)),A:P3=[a[0],y,a[1]],C:P3=[c[0],y,c[1]],g=(t:number,v:number):P3=>[A[0]+(C[0]-A[0])*t,y+v,A[2]+(C[2]-A[2])*t]
  for(const v of low?[h]:[h,h*.72,h*.44,h*.16])b.bar(steel(),g(0,v),g(1,v),v===h?.06:.035,v===h?.05:.035,false)
  for(let k=0;k<=n;k++)b.bar(steel(),g(k/n,-y+.02),g(k/n,h),.05,.05,false)
 }}
 // The rail along the near side and round the end of the camera.
 const rail=line(9,16)
 fence(rail,.02,1.24)
 for(let i=1;i<rail.length;i++){const [a,c]=[rail[i-1],rail[i]];b.quad(paint('canvas',drape),[a[0],0,a[1]],[c[0],0,c[1]],[c[0],.24,c[1]],[a[0],.24,a[1]])}
 officials(s,b)
 // ---- The gate in the corner: a frame of light over a black passage that runs in under the seats
 const gate=gateway(b)
 // Grooms and riders stand in its mouth, along both drapes, and watch the round. The middle stays free for the horse.
 {const r=rand(4417);for(const [x,z,turn] of [[-15.55,60.95,.25],[-15.35,61.7,.5],[-15.6,62.6,.35],[-15.45,64.0,.8],[-11.25,61.2,-.3],[-11.4,62.1,-.55],[-11.2,63.3,-.2]] as const)s.guests.push({x:x+.12*(r()-.5),y:.02,z:z+.2*(r()-.5),yaw:PI-turn+.3*(r()-.5),size:1,width:1,kind:0,shirt:0,phase:r()*6.28,lean:0,shade:.95,row:0,seated:false} as Stage['guests'][number])}
 stage(b)
 // ---- Behind the last row: the passage, the edge of the balcony, its steps in the dark, the wall
 const n=last.length
 for(let i=0;i<n;i++){
  const [a,c]=[last[i],last[(i+1)%n]],[d,e]=[wall[i],wall[(i+1)%n]],lerp=(p:readonly number[],q:readonly number[],t:number)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t] as const
  const p=(t:number,y:number,k:number):P3=>{const q=lerp(lerp(a,d,k),lerp(c,e,k),t);return up(q[0],y,q[1])},depth=hypot((a[0]+c[0]-d[0]-e[0])/2,(a[1]+c[1]-d[1]-e[1])/2)
  const m=paint('canvas',0x0c0c0e),w=black(),q=(M:T.Material,A:P3,B:P3,C:P3,D:P3)=>b.leaf(M,A,B,C,D)
  const k=6.4/depth;q(m,p(0,landing,0),p(1,landing,0),p(1,landing,k),p(0,landing,k))
  if(i%2){
   // No balcony in the corners. A dark wall folded out of large plates goes up there, between the ends of the balconies.
   const f=paint('canvas',0x050506),A=p(0,landing,k),B=p(1,landing,k),M=p(i===1||i===5?.38:.62,16.8,k*.74),U=p(.5,20.5,.62),D=p(0,24.6,.86),E=p(1,24.6,.86),
    // One face only, turned to the ring: the light from above must not find a second one behind it.
    tri=(a:P3,b_:P3,c:P3)=>{const u=b_.map((v,i)=>v-a[i]),v=c.map((q,i)=>q-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],into=n[0]*(-axis-a[0])+n[1]*(9-a[1])+n[2]*(mid-a[2])>0,l=hypot(n[0],n[2])||1,g=into?1:-1,
     // The upper plates lean away from the ring. Under a closed roof nothing falls on them from above.
     N:P3=[.5*g*n[0]/l,-.86,.5*g*n[2]/l];into?b.tri(f,a,b_,c,undefined,N,N,N):b.tri(f,a,c,b_,undefined,N,N,N)}
   tri(A,B,M);tri(A,M,D);tri(B,E,M);tri(M,E,U);tri(M,U,D);tri(U,E,D);continue
  }
  q(w,p(0,landing,k),p(1,landing,k),p(1,edge,k),p(0,edge,k))
  // What closes the balcony at its two ends.
  for(const t of [0,1]){const f=paint('steel',0x0f1114),P=[p(t,edge,-.05),p(t,edge+1.32,-.05),p(t,edge+5.9,.82),p(t,edge,.82)];b.leaf(f,P[0],P[1],P[2],P[3])}
  q(w,p(0,edge,-.05),p(1,edge,-.05),p(1,edge,k),p(0,edge,k));q(w,p(0,edge,-.05),p(1,edge,-.05),p(1,edge+1.32,-.05),p(0,edge+1.32,-.05))
  for(let j=0;j<10;j++){const u=j/10*.82,v=(j+1)/10*.82,y=edge+.95+j*.52;q(m,p(0,y,u),p(1,y,u),p(1,y,v),p(0,y,v));if(j)q(paint('canvas',0x101012),p(0,y-.52,u),p(1,y-.52,u),p(1,y,u),p(0,y,u))}
  q(w,p(0,edge+5.6,.82),p(1,edge+5.6,.82),p(1,24.6,.82),p(0,24.6,.82))
  const rows=low?[1.1]:[1.1,.6];for(const v of rows)b.bar(steel(),p(0,edge+1.32+v-.35,-.03),p(1,edge+1.32+v-.35,-.03),.045,.045,false)
 }
 yield
 boxes(s,b)
 towers(b,low)
 roof(b,low)
 cage(b)
 b.into(hall);settle(hall,{cell:low?0:46})
 // The one shadow belongs to the pair and the fences. The roof would put the whole ring into it.
 hall.traverse(o=>{o.castShadow=false})
 yield
 // ---- Who works here: the camera at the end of the ring with everything that hangs on it, the small ones on the boards
 const side=yard(s,9),G:Put[]=[];atWork(side.k,G);side.end();gear(s,G)
 yield
 // ---- The boards, the ribbon and what else is made of light
 const led=ledSheet([board,arrows,ribbon,letters,banner,cloth],{metres:10.4,gain:.78})
 const far=[...line(16,19),[gate.x1,60.02] as P2]
 led.strip(line(1,4),{y:.06,h:.96,row:0,turn:[1,31,5]})
 led.strip(far,{y:.06,h:.96,row:0,from:4.1,turn:[1,31,5]})
 // The last three metres up to the gate show red arrows the whole evening.
 led.strip([[gate.x0,60.02],...line(0,1)],{y:.06,h:.96,row:1,from:.35,gain:.7})
 const face=(X0:number,W0:number,X1:number,W1:number,q:Parameters<typeof led.strip>[1])=>led.strip([at(X0,W0),at(X1,W1)],q)
 // Along the edge of the balcony: both long sides and both ends, not in the corners.
 face(39.5,29.1,39.5,-34.5,{y:edge+.02,h:1.26,row:2,metres:20.8,gain:.9});face(-32.1,-34,-32.1,30,{y:edge+.02,h:1.26,row:2,metres:20.8,gain:.9,from:7})
 face(axis-10.9,52.65,axis+10.9,52.65,{y:edge+.02,h:1.26,row:2,metres:20.8,gain:.9,from:20.8*.5});face(axis+10.9,-52.65,axis-10.9,-52.65,{y:edge+.02,h:1.26,row:2,metres:20.8,gain:.9,from:20.8*.5})
 // The name of the hall on the black wall over both ends, left and right of the tower.
 for(const [w,q] of [[60.6,1],[-60.6,-1]] as const)for(const k of [-1,1])face(axis+(k*9.4-3.3)*q,w,axis+(k*9.4+3.3)*q,w,{y:17.2,h:1.65,row:3,metres:10.4,gain:.85})
 // And once more over each screen of the cube.
 for(const q of cube()){const c=cos(q.yaw),z=sin(q.yaw),k=q.w/2;led.strip([[q.x-c*k,q.z+z*k],[q.x+c*k,q.z-z*k]],{y:18.62,h:1.2,row:3,metres:10.4*.8,from:-(q.w-6.55*.8)/2,gain:.85})}
 // The frame of the gate and the cloth behind the prizes.
 for(const g of gate.faces)led.strip(g.line,{y:g.y,h:g.h,row:4,metres:g.metres,from:g.from,gain:.8})
 // The cloth behind the prizes and the interviews: printed, not lit, so it only gives back what falls on it.
 led.strip([at(axis-4.9,39.36),at(axis+4.6,39.36)],{y:1.26,h:3.3,row:5,metres:10.4,gain:.16})
 const mesh=led.build();s.sc.add(mesh)
 const {burning,lamps}=lights()
 lit(s.sc,burning)
 return {
  screens:cube(),board:hallScreen({aspect:2,side:.20,bright:2.3,dark:'#131728',colour:'#e8391f',title:'Grand Prix de Paris',crest}),
  step:q=>led.tick(q[0]/120),
  show:{
   lamps,ground:1.36,ring:[17,36],
   key:{from:[7,40,9],power:3.45,colour:0xfff5e6,shadow:.92,ring:[17.6,14.4,59.4]},
   fill:{sky:0x3e5068,ground:0x6f6a66,power:.34},mirror:.07,exposure:1.22,most:1.65,fog:{colour:0x141b28,density:.0075},black:.017
  }
 }
}}
// ---------------------------------------------------------------- the pieces
// The table of the officials in the corner: a platform, desks along the ring, and the desk of the television behind it.
function officials(s:Stage,b:Body){
 const deck=paint('timber',0x232326),cloth=paint('canvas',0x101113),top=paint('canvas',0x15161a),glow=paint('glass',0x8fb4d6),r=rand(611),chairs:[number,number,number,number][]=[]
 const inner:[number,number][]=[[-3.9,-38.6],[0,-38.1],[4.3,-37.6],[8.5,-37.6],[13.4,-37.4],[16.3,-36.1]],outer:[number,number][]=[[-3.9,-42.3],[0,-41.9],[4.3,-41.6],[8.5,-41.6],[14.8,-41.3],[19.2,-38.8]]
 for(let i=0;i<inner.length-1;i++){
  const [a,c,d,e]=[inner[i],inner[i+1],outer[i+1],outer[i]],A=up(a[0],.72,a[1]),C=up(c[0],.72,c[1]),D=up(d[0],.72,d[1]),E=up(e[0],.72,e[1])
  b.leaf(deck,A,C,D,E);b.leaf(cloth,[A[0],0,A[2]],[C[0],0,C[2]],[C[0],1.02,C[2]],[A[0],1.02,A[2]])
  // The desk itself, three quarters of a metre deep, and who sits at it.
  const f=(t:number,k:number,y:number):P3=>{const p=[A[0]+(C[0]-A[0])*t,A[2]+(C[2]-A[2])*t],q=[E[0]+(D[0]-E[0])*t,E[2]+(D[2]-E[2])*t];return [p[0]+(q[0]-p[0])*k,y,p[1]+(q[1]-p[1])*k]}
  b.leaf(top,f(0,.03,1.46),f(1,.03,1.46),f(1,.22,1.46),f(0,.22,1.46));b.leaf(cloth,f(0,.03,.72),f(1,.03,.72),f(1,.03,1.46),f(0,.03,1.46))
  const n=round(hypot(C[0]-A[0],C[2]-A[2])/.95),yaw=Math.atan2(A[0]-E[0]+C[0]-D[0],A[2]-E[2]+C[2]-D[2])
  for(let k=0;k<n;k++){
   const t=(k+.5)/n,p=f(t,.36,.72);const here=r()<.86,turned=yaw+.3*(r()-.5)*+here;chairs.push([p[0],p[1],p[2],turned]);if(here)s.guests.push({x:p[0],y:p[1],z:p[2],yaw:turned,size:1,width:1,kind:0,shirt:0,phase:r()*6.28,lean:0,shade:.8,row:0,seated:true} as Stage['guests'][number])
   // Screens, papers, a box of the timing: nobody's desk looks like the next one.
   const q=[...f(t+.1*(r()-.5),.13,1.46)];for(let e=r()<.6?2:1;e--;q[0]+=.42*cos(yaw),q[2]-=.42*sin(yaw)){const w=.32+.2*r(),h=.2+.12*r(),c=cos(yaw),z=sin(yaw);b.leaf(r()<.45?glow:paint('steel',0x141619),[q[0]-c*w/2,q[1]+.03,q[2]+z*w/2],[q[0]+c*w/2,q[1]+.03,q[2]-z*w/2],[q[0]+c*w/2+z*.05,q[1]+.03+h,q[2]-z*w/2+c*.05],[q[0]-c*w/2+z*.05,q[1]+.03+h,q[2]+z*w/2+c*.05])}
   for(let e=0;e<3;e++)if(r()<.62){const e2=f(t+(r()-.5)*.9/n,.08+.12*r(),1.47),flat_=r()<.6;b.slab(paint('steel',[0xd8d8d2,0x202225,0xb9bcb6,0x5a5f63,0x9c2a20][Math.floor(5*r())]),e2[0],e2[1]+(flat_?.006:.05),e2[2],flat_?.21:.08,flat_?.012:.10,flat_?.30:.08,'b')}
   if(!s.low&&r()<.7){const m=f(t,.62,.72),turned=yaw+.5*(r()-.5),seated=r()<.7;if(seated)chairs.push([m[0],m[1],m[2],turned]);s.guests.push({x:m[0],y:m[1],z:m[2],yaw:turned,size:1,width:1,kind:0,shirt:0,phase:r()*6.28,lean:0,shade:.62,row:1,seated} as Stage['guests'][number])}
  }
 }
 chair(s,chairs,0x1d1e22)
}
// The television stands where the photographer of that evening had it before him: behind the rail at the open end,
// a second one on legs beside the gate. In between only what fits on a board.
function atWork(k:Work,G:Put[]){
 tv(k,G,10.1,-12.8,-.73,3,{kind:'camera'});tv(k,G,-15.6,61.4,PI-.3,8,{kind:'tripod',alone:true})
 for(const [x,z,yaw] of [[-18.55,14.2,PI/2],[-18.55,42.5,PI/2],[17.35,33.4,-PI/2],[17.2,8.2,-PI/2]] as const)remote(k,x,z,yaw,1.04,x+z)
 press(k,G,14.4,-7.6,-.8,2,4);steward(k,G,-7.4,61.5,PI+.2,7)
 speaker(k,G,-5.4,-17.2,-.4,1.35);speaker(k,G,18.6,51.5,-PI/2-.3,1.6)
 cable(k,[[10.6,-13.6],[6.9,-16.4],[2.2,-18.6],[-3.6,-18.4]],{seed:4});cable(k,[[10.9,-13.3],[15.4,-8.2],[18.3,-3.2],[18.4,20],[18.5,48]],{seed:6});ramp(k,18.2,1.2,PI/2,2)
}
// Where the horses come in. In the hall the frame stands on the slant of the corner. The game has its gate side
// straight, so it is turned by half of that and its feet stand on the rail.
function gateway(b:Body){
 const w=.74,x0=-16.7,x1=-10.1,z=60.1,h=4.35,m=steel(),k=paint('canvas',0x0a0a0b)
 for(const x of [x0+w/2,x1-w/2])b.slab(m,x,h/2-.4,z+.32,w,h-.8,.5)
 b.slab(m,(x0+x1)/2,h-.36,z+.32,x1-x0,.8,.5)
 // The passage: drapes left and right, a low black ceiling, and sand underfoot.
 for(const x of [x0+w,x1-w])b.leaf(k,[x,0,z+.5],[x,0,z+19],[x,3.4,z+19],[x,3.4,z+.5])
 b.leaf(k,[x0+w,3.4,z+.5],[x1-w,3.4,z+.5],[x1-w,3.4,z+19],[x0+w,3.4,z+19]);b.leaf(paint('render',0x040405),[x0+w,0,z+19],[x1-w,0,z+19],[x1-w,3.4,z+19],[x0+w,3.4,z+19])
 b.quad(paint('concrete',0x3a3631),[x0+w,.012,z+19],[x1-w,.012,z+19],[x1-w,.012,z-.1],[x0+w,.012,z-.1])
 const f=z+.05
 return {x0,x1,faces:[
  {line:[[x1,f],[x0,f]] as P2[],y:h-.74,h:.74,metres:20.8,from:0},
  {line:[[x1,f],[x1-w,f]] as P2[],y:.02,h:h-.78,metres:20.8,from:20.8*.5},{line:[[x0+w,f],[x0,f]] as P2[],y:.02,h:h-.78,metres:20.8,from:20.8*.5}]}
}
// The stage at the end, with a cloth full of marks behind it. The small screen beside it faces the riders.
function stage(b:Body){
 const k=paint('timber',0x0e0e10),X0=axis-4.9,X1=axis+4.6,W=39.4
 b.slab(k,-(X0+X1)/2,.62,W-1.4+mid,X1-X0,1.24,2.8,'b')
 for(const X of [X0,X1])b.bar(steel(),up(X,1.24,W-.05),up(X,4.7,W-.05),.09,.09)
}
// The boxes over the near side: a glazed front on two floors, light behind some of it, and people at the rail.
function boxes(s:Stage,b:Body){
 const r=rand(94),warm=paint('glass',0x4a3212),dim=paint('render',0x060505),slab=paint('concrete',0x1f1f21),X=-28.8
 for(const [y,h] of [[4.33,2.9],[7.3,2.6]] as const){
  b.leaf(slab,up(X,y,33.6),up(X,y,-33.6),up(X-4,y,-35.5),up(X-4,y,35.5));b.leaf(slab,up(X-.02,y-.42,33.6),up(X-.02,y-.42,-33.6),up(X-.02,y+.02,-33.6),up(X-.02,y+.02,33.6))
  for(const v of [1.05,.6])b.bar(steel(),up(X-.06,y+v,33.4),up(X-.06,y+v,-33.4),.05,.05,false)
  for(let i=0;i<20;i++){const W0=33-i*3.3,q=r();b.leaf(q<.16?warm:dim,up(X-2.4,y+.02,W0-.1),up(X-2.4,y+.02,W0-3.1),up(X-2.4,y+h-.3,W0-3.1),up(X-2.4,y+h-.3,W0-.1));b.slab(black(),-(X-2.2),y+h/2,W0+mid,.4,h,.16)
   for(let j=0;j<5;j++)if(r()<.62){const W=W0-.5-j*.55;s.guests.push({x:-(X-.75-.4*r()),y,z:W+mid,yaw:-PI/2+.4*(r()-.5),size:1,width:1,kind:0,shirt:0,phase:r()*6.28,lean:0,shade:.55,row:0,seated:r()<.75} as Stage['guests'][number])}}
 }
 // Under the balcony of the other side one bar is open.
 const y=landing,lamp=paint('glass',0xc99a48)
 for(const [W0,W1] of [[-25,-19.7],[6,9],[21,22.4]] as const)b.leaf(lamp,up(46.4,y+.95,W0),up(46.4,y+.95,W1),up(46.4,y+2.15,W1),up(46.4,y+2.15,W0))
}
// At the middle of each end one of the four round towers of concrete that carry the roof comes through the hall.
function towers(b:Body,low:boolean){
 const m=paint('concrete',0x5f564c),n=low?20:44
 for(const q of [1,-1])b.turn(m,-axis,q*59.4+mid,[[4.35,landing],[4.35,24.4]],n,[0,1,0],(a)=>{const k=.86+.14*cos(a*n);return [.050*k,.043*k,.038*k]})
}
// Box girders on the slant, both ways, under a black ceiling.
function roof(b:Body,low:boolean){
 // Dull black paint: on bare steel the light of the ring broke up into a hundred white dashes.
 const m=paint('canvas',0x0d1016),y=23.4,cx=axis,half=48.4,end=59,cut=83
 const inside=(u:number,w:number)=>abs(u)<=half&&abs(w)<=end&&abs(u)+abs(w)<=cut
 for(const k of [1,-1])for(let c=-78;c<=78;c+=13){
  // The part of the line u = c + k w that lies over the hall.
  let from=NaN,to=NaN;for(let w=-end;w<=end;w+=.5)if(inside(c+k*w,w)){if(Number.isNaN(from))from=w;to=w}
  if(Number.isNaN(from)||to-from<8)continue
  truss(b,m,up(cx+c+k*from,y+(k>0?.12:0),from),up(cx+c+k*to,y+(k>0?.12:0),to),1.7,{h:2.3,bay:3.25,tube:.16,low})
 }
 const o=ring8({right:52,left:-44.6,end:66,r:92.7,l:85.3}).map(([X,W])=>at(X,W)),lid=paint('canvas',0x050506);for(let i=1;i<o.length-1;i++)b.leaf(lid,[o[0][0],25.4,o[0][1]],[o[i][0],25.4,o[i][1]],[o[i+1][0],25.4,o[i+1][1]],[o[i+1][0],25.4,o[i+1][1]])
 // The hall is closed: nothing of the day comes in behind the stands or over the walls, and the floor runs through.
 o.forEach((p,i)=>{const q=o[(i+1)%o.length];b.leaf(lid,[p[0],-.4,p[1]],[q[0],-.4,q[1]],[q[0],25.4,q[1]],[p[0],25.4,p[1]])})
 // The rig of the show: a frame over the ring and one bridge across each end.
 const t=paint('steel',0x15181c),Y=16.6
 for(const X of [-11.3,11.3])truss(b,t,up(X,Y,-37),up(X,Y,34),.52,{tube:.05,low})
 for(const W of [-29.8,29.8])truss(b,t,up(-29,Y+.55,W),up(30,Y+.55,W),.52,{tube:.05,low})
 const blue=paint('steel',0x232c4a);for(const [X,W] of [[.9,-24],[5.6,-17],[-6,15],[3,24]])truss(b,blue,up(X-4,17.9,W),up(X+4,17.9,W),.6,{tube:.05,low})
 if(low)return
 for(const X of [-11.3,11.3])for(let W=-34;W<=34;W+=11.3)b.bar(steel(),up(X,Y+.2,W),up(X,22.4,W),.018,.018,false)
 for(const W of [-29.8,29.8])for(const X of [-26,-8,8,26])b.bar(steel(),up(X,Y+.8,W),up(X,22.4,W),.018,.018,false)
 // The loudspeakers hang in curved rows beside the cube.
 for(const [X,W,q] of [[-1.3,-.8,-1],[15.6,-2,1],[-7.5,17,-1],[15,18,1]] as const)array(b,-X,18.7,W+mid,q>0?-PI/2-.15:PI/2+.15,10)
}
// The cube in the middle of the hall: four screens that meet at the corners, in a black case with the name over them.
const box={X:3.4,W:0,a:5,c:3.7,y0:14,h:4.5}
function cube(){
 const {X,W,a,c,y0,h}=box
 return [{x:0,z:-c-.06,yaw:PI,w:2*a},{x:0,z:c+.06,yaw:0,w:2*a},{x:-a-.06,z:0,yaw:-PI/2,w:2*c},{x:a+.06,z:0,yaw:PI/2,w:2*c}].map(q=>({x:q.x-X,y:y0+h/2,z:q.z+W+mid,yaw:q.yaw,w:q.w,h}))
}
// Its case: black sheet, open underneath, with the frame that carries the screens.
function cage(b:Body){
 const k=paint('render',0x08090a),s=paint('steel',0x15171a),{X,W,a,c:c_}=box,y0=box.y0-.1,y1=19.9,x0=-X,z0=W+mid
 const p=(i:number,j:number,y:number,o=0):P3=>[x0+i*(a-o),y,z0+j*(c_-o)],c=[[-1,-1],[1,-1],[1,1],[-1,1]] as const
 c.forEach(([i,j],n)=>{const [u,v]=c[(n+1)%4];b.leaf(k,p(i,j,y0),p(u,v,y0),p(u,v,y1),p(i,j,y1));b.leaf(k,p(i,j,y0),p(u,v,y0),p(u,v,y0,.7),p(i,j,y0,.7));b.leaf(k,p(i,j,y0,.7),p(u,v,y0,.7),p(u,v,y1,.7),p(i,j,y1,.7));b.bar(s,p(i,j,y1),[x0+i*3.6,23,z0+j*2.6],.05,.05,false)})
 b.leaf(k,p(-1,-1,y1),p(1,-1,y1),p(1,1,y1),p(-1,1,y1))
 for(const z of [-1.7,0,1.7])truss(b,s,[x0-a+.8,y0+.5,z0+z],[x0+a-.8,y0+.5,z0+z],.42,{tube:.05})
}
// Which lamps burn. White ones all over the roof for the sand, red ones on the rig for the stands.
function lights(){
 const burning:Burning[]=[],lamps:LampOf[]=[],r=rand(3307)
 // The floods of the hall hang in the girders, two and two, and not all of them are on.
 for(let i=-4;i<=4;i++)for(let j=-5;j<=5;j++){
  const X=axis+i*9.6+(j%2)*4.8+1.4*(r()-.5),W=j*9.7+1.4*(r()-.5);if(abs(X-axis)>44||abs(X-axis)+abs(W)>76)continue
  const over=abs(X)<24&&abs(W)<40,aim=up(2+X*.58,0,2+W*.62)
  if(over||r()<.45)burning.push({at:up(X,21.6,W),aim:up(X*.8+9*(r()-.5),0,W*.85+9*(r()-.5)),size:over?.12+.26*r()**2.2:.07+.07*r(),colour:r()<.55?[.84,.95,1]:[1,.94,.80],halo:over?1.5:.9,power:(over?1.1:.5)*(.35+.9*r()),sliver:true})
  // The middle of the ring is brightest. It falls off to the long side of the camera and to the near end.
  if(over)lamps.push({at:up(X,21.6,W),aim,power:1.18*Math.exp(-.5*((X-3)/12)**2-.5*((W-6)/22)**2),beam:42,field:64,spill:.0012,kelvin:4900,size:.6})
 }
 // Over the ring, and turned away from it: what makes the public red.
 const pink:[number,number,number]=[1,.085,.09]
 const wash=(X:number,W:number,tx:number,tw:number,power:number)=>{burning.push({at:up(X,16.2,W),aim:up(tx,5,tw),size:.17,colour:[1,.02,.03],halo:6.2,power:1.35});lamps.push({at:up(X,16.2,W),aim:up(tx,5,tw),power:power*.50,beam:34,field:64,spill:.006,tint:pink,size:.3})}
 // They hang where the photo of the evening has them, five to nine metres apart, and one end of the bridge stays dark.
 for(const W of [-35.4,-26.3,-17.2,-8.8,.4,9.2,18.1,27])wash(-11.3,W,-29,W+3,3.6)
 for(const W of [-33,-23.6,-14.8,-5.9,3.2,12,21,29.6])wash(11.3,W,30.6,W+3,W<-30?4.4:W<-20?6.2:7)
 for(const X of [-1.4,4.6,10.5,16.3,22.2,27.3]){wash(X,-29.8,X*1.05,-50,4);wash(5-X,29.8,5-X*1.05,50,3.6)}
 // The corner of the officials has a head of its own.
 wash(9.5,-36.6,25,-47,4.6)
 // The rows next to the ring are the only ones the white light reaches. It is a pale rose there, not white: the red of the bridge lies in it as well.
 for(const W of [-24,-14.5,-5,5,14,23.5])lamps.push({at:up(12.4,21,W),aim:up(25.6,3,W+1.5),power:W<-20?.35:W<0?1.4:.8,beam:22,field:46,spill:.004,tint:[1,.52,.47],size:.4})
 // One white lamp for the mouth of the gate, so that the camera sees who comes.
 lamps.push({at:[-12.6,12.5,46],aim:[-13.4,1.1,61.6],power:.62,beam:15,field:26,spill:0,kelvin:5300,size:.4})
 // Two follow spots that wait, and the work light of the tower.
 burning.push({at:up(axis-2,20.2,57),aim:up(0,0,0),size:.13,colour:[1,1,1],halo:1.5,power:1.5,glare:3},{at:up(47,18.4,-32),aim:up(0,1,0),size:.11,colour:[.85,.92,1],halo:1.5,power:1.3,glare:2.8})
 // What the boards throw on the sand before them.
 for(const [X,W,l] of [[18.2,12,16],[18.2,-14,12],[0,37.1,9]] as const)lamps.push({at:up(X,.6,W),tube:X>1?[0,0,l]:[l,0,0],power:.012,tint:[1,.35,.25],reach:9,soft:true})
 return {burning,lamps}
}

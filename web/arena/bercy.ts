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
import {strolls} from './real/passing'
import {array,lit,truss,type Burning} from './real/rig'
import {hallScreen} from './real/screen'
import {gateBoard} from './bercy-gate'
import {hang} from './real/drapes'
import {chair} from './real/bits'
import {cable,gear,press,ramp,remote,speaker,steward,tv,type Put} from './real/ringside'
import type {Built,Stage} from './real/stage'
import {tribune,type Block,type P2} from './real/tribune'
import {atHome,yard} from './real/yard'
import {Craft,M} from './fences-craft'
import {print} from './real/forms'
import {Leaves} from './planters-leaves'
import {finish} from './planters'
import type {Work} from './parts'
import {arrows,board,cloth,crest,letters,ribbon,rooms,scores} from './bercy-signs'
import {paint,settle} from './surfaces'

const {PI,sin,cos,hypot,abs,round,max}=Math
const mid=22.5,axis=3.7,at=(X:number,W:number):P2=>[-X,W+mid],up=(X:number,y:number,W:number):P3=>[-X,y,W+mid]
// The passage behind the last row, and the edge of the balcony over it.
const landing=10.04,edge=12.3
const black=()=>paint('canvas',0x08090a),steel=()=>paint('steel',0x0b0c0e),drape=0x080809
// The octagon at a distance from the ring: right side, left side, both ends and the sum of X and W on the slant.
const back={right:40.2,left:-32.8,end:53.4,far:75.7,near:68.3}
const ring8=(o:{right:number,left:number,end:number,r:number,l:number}):[number,number][]=>[[o.right,-(o.r-o.right)],[o.right,o.r-o.right],[o.r-o.end,o.end],[-(o.l-o.end),o.end],[o.left,o.l+o.left],[o.left,-(o.l+o.left)],[-(o.l-o.end),-o.end],[o.r-o.end,-o.end]]
const last=ring8({right:back.right,left:back.left,end:back.end,r:back.far,l:back.near}).map(([X,W],i):[number,number]=>i===5?[X,W-3.9]:i===6?[X-3.9,W]:[X,W]),wall=ring8({right:52,left:-44.6,end:66,r:92.7,l:85.3})

export const bercy={fair:null,whole:function*(asked:Stage):Generator<undefined,Built,undefined>{
 const s=atHome(asked,32)
 const {root,low,rich}=s,b=new Body(),over=new Body(),hall=group(root),r=rand(7121)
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
  corner(at(16.4,-42.2),at(21.4,-35.1),L[7],L[0],14,{holes:[{from:.45,to:.55,row:9,last:12}],stairs:[.02,.35,.65,.98],y:3.9,rise:.44,wall:drape,full:(t,row)=>row<3?.30:row<8?.12:.34,shade:.5,cheeks:[true,true]}),
  // The end with the stage for the prizes.
  {front:[at(16,40.5),at(-13,40.5)],back:[L[2],L[3]],y:landing-15*.37,rows:15,rise:.37,stairs:[.03,.31,.69,.97],full:(t,row)=>(row>12?.74:.95)*(sin(t*41+row*.7)>-.85?1:.62),wall:drape,rail:'bars',shade:.66},
  corner(at(-13,40.5),at(-21.3,32.2),L[3],L[4],14,{holes:[{from:.42,to:.58,row:7,last:11}]}),
  // The end of the camera: its rows come down to the desks of the officials, and the lower ones are kept free behind them.
  {front:[at(-6.2,-43.5),at(15.2,-43.5)],back:[L[6],L[7]],y:1.96,rows:19,cheeks:[true,true],rise:.425,stairs:[.03,.31,.69,.97],full:(t,row)=>row<9?.16+.3*max(0,sin(t*9+row)):.62,shade:(t,row)=>.30+.012*row,wall:drape},
  corner(at(-18.6,-25.7),at(-5.6,-40.6),L[5],L[6],23,{y:.42,rise:.375,wall:undefined,rail:false,full:.86}),
  // The near side: nine rows right behind the rail, and the boxes over them.
  {front:[at(-19.3,31.6),at(-18.9,-25.6)],back:[at(-28.8,33.6),at(-28.8,-31.6)],y:.62,rows:11,rise:.37,stairs:[.05,.18,.32,.45,.58,.71,.84,.95],full:.97,shade:.62}
 ]
 tribune(s,b,blocks,{seat:0x17181b,step:0x0b0b0d,riser:0x0b0b0d,stair:0x161313,nose:0x3a3535,cheek:0x08080a,whole:40})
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
 const gate=gateway(b,low)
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
 roof(b,over,low)
 under(b,low)
 cage(b)
 b.into(hall);settle(hall,{cell:low?0:46})
 // Nothing shines on the steel in the roof but what the sand throws back up. With the light of the lamps on the upper side
 // of every tube the girders broke up into rows of white dashes.
 {const g=group(root);g.name='Steel under the roof of Bercy';over.into(g);settle(g,{cell:0});g.traverse(o=>{const n=(o as T.Mesh).geometry?.getAttribute('normal');if(n)for(let i=0;i<n.count;i++)n.setXYZ(i,0,-1,0);o.castShadow=false})}
 // The one shadow belongs to the pair and the fences. The roof would put the whole ring into it.
 hall.traverse(o=>{o.castShadow=false})
 yield
 // ---- Who works here: the camera at the end of the ring with everything that hangs on it, the small ones on the boards
 const side=yard(s,9),G:Put[]=[];atWork(side.k,G);side.end();gear(s,G)
 flowers(s)
 yield
 // ---- The boards, the ribbon and what else is made of light
 const led=ledSheet([board,arrows,ribbon,letters,cloth,scores,rooms],{metres:10.4,gain:.78})
 const far=[...line(16,19),[gate.x1,60.02] as P2]
 led.strip(line(1,4),{y:.06,h:.96,row:0,turn:[1,27,4]})
 led.strip(far,{y:.06,h:.96,row:0,from:4.1,turn:[1,33,4]})
 // The last three metres up to the gate show red arrows the whole evening, and they run towards it.
 led.strip([[gate.x0,60.02],...line(0,1)],{y:.06,h:.96,row:1,from:.35,gain:.7,pace:.55})
 const face=(X0:number,W0:number,X1:number,W1:number,q:Parameters<typeof led.strip>[1])=>led.strip([at(X0,W0),at(X1,W1)],q)
 // Along the edge of the balcony: both long sides and both ends, not in the corners.
 face(39.5,29.1,39.5,12.4,{y:edge+.02,h:1.26,row:2,metres:20.8,pace:-.28,gain:.9});face(39.5,12.4,39.5,-6.2,{y:edge+.02,h:1.26,row:5,metres:20.8,gain:.9});face(39.5,-6.2,39.5,-34.5,{y:edge+.02,h:1.26,row:2,metres:20.8,pace:-.28,gain:.9,from:8.2});face(-32.1,-34,-32.1,30,{y:edge+.02,h:1.26,row:2,metres:20.8,pace:-.28,gain:.9,from:7})
 face(axis-10.9,52.65,axis+10.9,52.65,{y:edge+.02,h:1.26,row:2,metres:20.8,pace:-.28,gain:.9,from:20.8*.5});face(axis+10.9,-52.65,axis-10.9,-52.65,{y:edge+.02,h:1.26,row:2,metres:20.8,pace:-.28,gain:.9,from:20.8*.5})
 // Behind the last row somebody is always on the way to a seat, to the bar or back.
 strolls(s.sc,[{way:[at(42.5,-33),at(42.2,0),at(42.6,33)],y:landing+.012,n:11,wide:1.5},{way:[at(15.5,55.4),at(2,55.2),at(-11,55.5)],y:landing+.012,n:6,wide:1.2},{way:[at(-34.8,-27),at(-35,27)],y:landing+.012,n:7,wide:1}],{low,seed:75})
 // The name of the hall on the black wall over both ends, left and right of the tower.
 for(const [w,q] of [[60.6,1],[-60.6,-1]] as const)for(const k of [-1,1])face(axis+(k*10.6-4.9)*q,w,axis+(k*10.6+4.9)*q,w,{y:17.2,h:1.7,row:3,metres:10.4*1.46,from:-.12,gain:.85})
 // And once more over each screen of the cube.
 for(const q of cube()){const c=cos(q.yaw),z=sin(q.yaw),k=q.w/2;led.strip([[q.x-c*k,q.z+z*k],[q.x+c*k,q.z-z*k]],{y:18.55,h:1.3,row:3,metres:10.4*1.42,from:-(q.w-6.55*1.42)/2,gain:.85})}
 // The frame of the gate says who comes in.
 const portal=gateBoard({x0:gate.x0,x1:gate.x1,z:gate.face,h:gate.h,foot:gate.w,gain:.62});s.sc.add(portal.mesh)
 // The cloth behind the prizes and the interviews: printed, not lit, so it only gives back what falls on it.
 led.strip([at(podium.X0,39.82),at(podium.X1,39.82)],{y:1.26,h:3.3,row:4,metres:podium.X1-podium.X0,gain:.20})
 // Lit rooms behind the last row, the studio of the television between the stage and the gate, and what glows in the passage.
 for(const [X0,W0,X1,W1,y,h,from,gain] of glowing)led.strip([at(X0,W0),at(X1,W1)],{y,h,row:6,metres:20.8,from,gain})
 // Boards with arrows stand before its curtain.
 led.strip([[gate.x1-gate.w-.1,gate.face+2.62],[gate.x0+gate.w+.1,gate.face+2.62]],{y:.06,h:.96,row:1,gain:.7,pace:.55});led.strip([[gate.x0+.80,66.4],[gate.x0+.80,61.6]],{y:.75,h:.96,row:0,from:.2,gain:.5});led.strip([[gate.x1-.80,63.2],[gate.x1-.80,68]],{y:.75,h:.96,row:0,from:.2,gain:.5})
 const mesh=led.build();s.sc.add(mesh)
 const {burning,lamps}=lights()
 lit(s.sc,burning)
 const screens=hallScreen({aspect:2,side:.20,bright:3.3,dark:'#131728',colour:'#e8391f',title:'Grand Prix de Paris',crest})
 return {
  screens:cube(),board:{...screens,draw:(...a:Parameters<typeof screens.draw>)=>{screens.draw(...a);portal.draw(a[0],a[1],a[2])}},
  step:q=>led.tick(q[0]/120),
  show:{
   lamps,ground:2.0,ring:[17,36],
   key:{from:[7,40,9],power:3.9,colour:0xfff5e6,shadow:1,soft:.06,ring:[17.6,14.4,59.4]},
   fill:{sky:0x3e5068,ground:0x6f6a66,power:.34},mirror:.07,exposure:2.0,most:1.4,fog:{colour:0x0d1420,density:.0080},black:.014
  }
 }
}}
// ---------------------------------------------------------------- the pieces
// The table of the officials in the corner: a platform, desks along the ring, and the desk of the television behind it.
function officials(s:Stage,b:Body){
 const deck=paint('timber',0x060607),cloth=paint('canvas',0x101113),top=paint('canvas',0x15161a),glow=paint('glass',0x8fb4d6),r=rand(611),chairs:[number,number,number,number][]=[]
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
 chair(s,chairs,0x141518)
 // Behind them the desks of the television: racks on wheels, screens in rows, all of it black, all of it cabled.
 const rack=paint('steel',0x0e0f11),lit_=[paint('glass',0x9fc3dc),paint('glass',0xc9d3d6),paint('glass',0x6f97b5)]
 for(const [X,W,n,turn] of [[3.2,-40.9,3,.05],[7.9,-40.7,4,0],[12.6,-40.6,3,-.05],[16.6,-39.2,2,-.55]] as const){const [x,,z]=up(X,0,W),q=(u:number,o:number,y:number):P3=>[x+u*cos(turn)+o*sin(turn),y,z-u*sin(turn)+o*cos(turn)],w=n*.62
  b.bar(rack,q(-w/2-.1,0,1.42),q(w/2+.1,0,1.42),.62,.05);for(const e of [-1,1])b.bar(rack,q(e*w/2,0,.72),q(e*w/2,0,1.42),.05,.5)
  for(let i=0;i<n;i++){const u=(i-(n-1)/2)*.62,h=.32+.05*(i%2),y=1.52;b.leaf(rack,q(u-.28,.10,y-.02),q(u+.28,.10,y-.02),q(u+.28,.07,y+h+.02),q(u-.28,.07,y+h+.02));b.leaf(lit_[(i+n)%3],q(u+.26,.085,y),q(u-.26,.085,y),q(u-.26,.055,y+h),q(u+.26,.055,y+h));b.leaf(lit_[(i+1)%3],q(u-.26,.115,y),q(u+.26,.115,y),q(u+.26,.085,y+h),q(u-.26,.085,y+h))}
  if(!s.low)for(let i=0;i<3;i++)b.pipe(paint('fibre',0x0c0c0e),[q(-w/2+.3*i,.2,1.40),q(-w/2+.3*i+.1,.42,1.0),q(-w/2+.35*i,.38,.74),q(w/2-.2*i,.55,.735)],.014,4)}
}
// The television stands where the photographer of that evening had it before him: behind the rail at the open end,
// a second one on legs beside the gate. In between only what fits on a board.
function atWork(k:Work,G:Put[]){
 tv(k,G,10.1,-12.8,-.73,3,{kind:'camera'});tv(k,G,-15.6,61.4,PI-.3,8,{kind:'tripod',alone:true})
 for(const [x,z,yaw] of [[-18.55,14.2,PI/2],[-18.55,42.5,PI/2],[17.35,33.4,-PI/2],[17.2,8.2,-PI/2]] as const)remote(k,x,z,yaw,1.04,x+z)
 // On the stage somebody tries the microphone, two wait below the cloth, a camera on legs stands at its end. In the studio they talk.
 {const on=(X:number,W:number,y:number,sit:boolean,yaw:number,role?:'staff'|'tv')=>{const [x,,z]=up(X,0,W);k.person(x,y,z,sit,yaw,role)};on(3.35,38.7,1.24,false,PI+.3,'staff');on(-2.6,39.1,1.24,false,PI-.5,'staff');on(-3.1,38.6,1.24,false,PI+.9)
  on(7.2,39.3,.32,false,PI+.25);on(8.05,39.35,.32,false,PI-.1,'staff');on(8.7,39.25,.32,false,PI-.5);const [x,,z]=up(5.45,0,38.4);tv(k,G,x,z,PI-.35,12,{kind:'tripod',alone:true})}
 // Whoever has a pass comes to the gate when the next one goes in: grooms, somebody with a radio, two who film with the phone.
 for(const [x,z,yaw,role] of [[-9.15,60.75,PI-.5,'staff'],[-8.45,60.95,PI-.3],[-7.55,60.8,PI-.1],[-6.75,61.0,PI+.2],[-17.75,60.95,PI+.5,'staff'],[-18.35,60.6,PI+.7],[-12.2,63.6,PI+.15],[-14.9,64.1,PI-.2,'staff'],[-11.7,65.2,PI+.4]] as const)k.person(x,.02,z,false,yaw,role)
 press(k,G,14.4,-7.6,-.8,2,4);steward(k,G,-7.4,61.5,PI+.2,7)
 speaker(k,G,-5.4,-17.2,-.4,1.35);speaker(k,G,18.6,51.5,-PI/2-.3,1.6)
 cable(k,[[10.6,-13.6],[6.9,-16.4],[2.2,-18.6],[-3.6,-18.4]],{seed:4});cable(k,[[10.9,-13.3],[15.4,-8.2],[18.3,-3.2],[18.4,20],[18.5,48]],{seed:6});ramp(k,18.2,1.2,PI/2,2)
}
// Geraniums in black pots along the front of the stage, dark red and as dense as a cushion, some heads past their best. With them
// what is printed there: the desk of the speaker and the numbers on the steps.
function flowers(s:Stage){
 const root=group(s.root),k=new Craft(s.low,8*13+1932),l=new Leaves(s.low,8*17+1932),r=rand(5521),tub=M('glaze',0x222327,{rough:.62}),red=()=>{const t=.72+.5*r();return new T.Color(r()<.12?.34*t:.62*t,.018*t,.030*t)};root.name='Flowers of the stage'
 for(const [X,h] of [[-3.35,1.06],[-1.55,.98],[2.78,1.0],[4.42,1.08]] as const){const [x,,z]=up(X+.1*(r()-.5),0,podium.W0+.42),y=1.24,q=.29+.04*r()
  k.turn(tub,[[.15,0],[.17,.015],[.215,.31],[.24,.315],[.245,.37],[.225,.375],[.21,.345]],x,y,z,{n:s.low?8:18})
  l.dome('geranium',[x,y+h*.52,z],[q,.24,q],s.low?8:34,.25,{from:-.55,shade:.35,tint:new T.Color(.30,.42,.24)});l.dome('broad',[x,y+h*.44,z],[q*1.02,.15,q*1.02],s.low?3:14,.17,{from:-.6,shade:.4,tint:new T.Color(.36,.46,.28)})
  for(let i=0,n=s.low?9:27;i<n;i++){const t=(i+.5)/n,a=i*2.39996+.5*(r()-.5),v=.98-1.02*t,c=Math.sqrt(1-Math.min(1,v*v)),d=.95+.16*r(),n_:[number,number,number]=[c*sin(a),v+.12,c*cos(a)];l.pelargonium(x+q*1.02*d*n_[0],y+h*.60+.27*d*v,z+q*1.02*d*n_[2],.066+.018*r(),n_,{tint:red(),ao:.62+.38*(1-t)})}
 }
 const sheet=print(32,'desk'),n=(c:string,X:number,y:number)=>{const [x,,z]=up(X,0,podium.W1-.951);k.face(print(32,c),x,y,z-.004,.30,.30,{ry:PI})}
 {const [x,,z]=up(3.9,0,podium.W0+.75);k.face(sheet,x,1.24+.60,z-.236,.61,1.19,{ry:PI})}n('first',.5,1.24+.34);n('second',-.95,1.24+.21);n('third',1.95,1.24+.15)
 finish(root,32,k,l,s.low,false)
}
// Where the horses come in. In the hall the frame stands on the slant of the corner. The game has its gate side
// straight, so it is turned by half of that and its feet stand on the rail.
function gateway(b:Body,low:boolean){
 const w=.74,x0=-16.7,x1=-10.1,z=60.1,h=4.35,m=steel(),k=paint('canvas',0x0a0a0b)
 for(const x of [x0+w/2,x1-w/2])b.slab(m,x,h/2-.4,z+.32,w,h-.8,.5)
 b.slab(m,(x0+x1)/2,h-.36,z+.32,x1-x0,.8,.5)
 // Seven bars of red lamps lie along its head and three more stand beside its foot.
 for(let i=0;i<7;i++)b.slab(m,x0+.62+i*.90,h+.16,z+.30,.78,.16,.22);for(let i=0;i<3;i++)b.slab(m,x0-.34,1.55+i*.98,z+.34,.13,.84,.14)
 // The passage: drapes left and right, a low black ceiling, and sand underfoot.
 for(const [x,e] of [[x0+w,-1],[x1-w,1]] as const)hang(b,paint('canvas',0x121214),e>0?[x,z+.5]:[x,z+19],e>0?[x,z+19]:[x,z+.5],0,3.4,{pitch:.55,deep:.10,seed:e+31,low})
 b.leaf(k,[x0+w,3.4,z+.5],[x1-w,3.4,z+.5],[x1-w,3.4,z+19],[x0+w,3.4,z+19]);b.leaf(paint('render',0x040405),[x0+w,0,z+19],[x1-w,0,z+19],[x1-w,3.4,z+19],[x0+w,3.4,z+19])
 // Three metres in hangs the curtain that keeps the light of the yard out.
 hang(b,paint('canvas',0x1a1a1d),[x1-w+.05,z+2.85],[x0+w-.05,z+2.85],0,3.6,{pitch:.46,deep:.13,seed:77,low})
 b.quad(paint('concrete',0x3a3631),[x0+w,.012,z+19],[x1-w,.012,z+19],[x1-w,.012,z-.1],[x0+w,.012,z-.1])
 return {x0,x1,w,h,face:z+.05}
}
// The stage at the end, behind the boards, with a cloth full of marks on it. Between it and the gate stands the studio of
// the television: a black box with a red line round it, open to the ring.
const podium={X0:-3.7,X1:4.7,W0:37.85,W1:39.95},studio={X0:6.2,X1:9.5,W:39.9,h:3.4}
function stage(b:Body){
 const k=paint('timber',0x0e0e10),j=paint('canvas',0x0b0b0d),{X0,X1,W0,W1}=podium,m=(W0+W1)/2,D=W1-W0
 b.slab(k,-(X0+X1)/2,.62,m+mid,X1-X0+.5,1.24,D,'b')
 for(const X of [X0,X1])b.bar(steel(),up(X,1.24,W1-.05),up(X,4.7,W1-.05),.09,.09)
 // The steps for the first three, pushed back against the cloth when nobody needs them, and the cube with the microphone.
 for(const [X,h,w] of [[.5,.62,1.5],[-.95,.42,1.4],[1.95,.30,1.4]] as const)b.slab(j,-X,1.24+h/2,W1-.55+mid,w,h,.8,'b')
 b.slab(paint('render',0x141417),-3.9,1.24+.60,W0+.75+mid,.64,1.22,.46,'b');b.pipe(steel(),[up(3.9,2.44,W0+.8),up(3.86,2.62,W0+.62)],.012,5)
 // Two stairs at its ends, and the scaffold of the lamps for the pictures.
 for(const [X,q] of [[X0-.55,-1],[X1+.55,1]] as const){for(let i=0;i<4;i++)b.slab(k,-(X+q*.28*(3-i)*.9-q*.3),.155+.31*i/2*1,m+mid,.27,.31*(i+1),1,'b')}
 const S=studio,r=paint('render',0x08080a);b.slab(r,-(S.X0+S.X1)/2,S.h/2+.1,S.W+.25+mid,S.X1-S.X0+.3,S.h+.3,.4,'b')
 b.slab(j,-(S.X0+S.X1)/2,.16,S.W-1.05+mid,S.X1-S.X0+.3,.32,2.1,'b');b.slab(paint('render',0x17181c),-(S.X0+S.X1)/2,.84,S.W-1.25+mid,1.9,1.04,.55,'b');b.slab(paint('render',0xc02a1c),-(S.X0+S.X1)/2,1.32,S.W-1.54+mid,1.94,.06,.02,'')
}
// What gives light behind and beside the stands, as strips of the sheet of rooms: from X, W to X, W, foot, height, which part, how bright.
const glowing:readonly (readonly [number,number,number,number,number,number,number,number])[]=[
 // One bar is open under the balcony of the long side, with bottles before a yellow wall.
 [46.4,-17.9,46.4,-26.7,landing+.92,1.32,0,.62],
 // Doors that somebody left open to the lit walk round the hall.
 [46.45,3.1,46.45,1.9,landing,2.06,10,.26],[46.45,27.4,46.45,26.2,landing,2.06,10,.20],[46.45,-33,46.45,-34,landing,2.06,10,.16],
 // Glass doors beside the towers, over the ribbon.
 [axis-6.9,60.5,axis-5.2,60.5,14.3,2.1,10,.22],[axis+5.2,60.5,axis+6.9,60.5,14.3,2.1,10,.22],[axis+6.9,-60.5,axis+5.2,-60.5,14.3,2.1,10,.18],[axis-5.2,-60.5,axis-6.9,-60.5,14.3,2.1,10,.18],
 // The green signs over the ways out.
 [axis-7.6,59.4,axis-7.05,59.4,landing+2.02,.20,12.05,.8],[axis+7.05,59.4,axis+7.6,59.4,landing+2.02,.20,12.05,.8],[46.3,8.9,46.3,8.35,landing+2.0,.20,12.05,.7],[46.3,-12.6,46.3,-13.15,landing+2.0,.20,12.05,.7],[46.3,20.6,46.3,20.05,landing+2.0,.20,12.05,.7],
 // The studio.
 [studio.X0,studio.W-.02,studio.X1,studio.W-.02,.32,studio.h-.2,13.1,.55]
]
// Pillars of the passage behind the last row, before the dark: they carry the edge of the balcony.
function under(b:Body,low:boolean){
 const m=paint('concrete',0x35302b),h=edge-landing,c=(X:number,W:number)=>b.slab(m,-X,landing+h/2,W+mid,.46,h,.46,'tb')
 for(let i=0;i<(low?6:11);i++)c(41.1,-33+i*(low?13.2:6.6));for(const q of [-1,1])for(const X of [-9.4,-5.6,5.6,9.4])c(axis+X,q*54.3)
 // The rail behind the last seats, with a shelf on it where people stand and eat.
 b.bar(steel(),up(40.5,landing+1.06,-34),up(40.5,landing+1.06,34),.30,.04,false);for(let W=-33;W<34;W+=low?6.6:2.2)b.bar(steel(),up(40.5,landing,W),up(40.5,landing+1.05,W),.04,.04,false)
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
}
// At the middle of each end one of the four round towers of concrete that carry the roof comes through the hall.
function towers(b:Body,low:boolean){
 const m=paint('concrete',0x5a5751),n=20
 if(low){for(const q of [1,-1])b.turn(m,-axis,q*59.4+mid,[[4.35,landing],[4.35,24.4]],n,[0,1,0],()=>[.046,.040,.035]);return}
 // The concrete was cast against boards that left ribs, a hand and a half apart, from the floor to the roof. Only the half that looks into the hall is there.
 const ribs=43,R=4.35,deep=.055
 for(const q of [1,-1])for(let i=0;i<ribs;i++){
  const a=(t:number)=>(q>0?PI/2:-PI/2)+PI*(i+t)/ribs,v=(r:number,t:number,y:number):P3=>[-axis+r*sin(a(t)),y,q*59.4+mid+r*cos(a(t))]
  for(const [r0,t0,r1,t1] of [[R-deep,0,R,.16],[R,.16,R,.70],[R,.70,R-deep,.86],[R-deep,.86,R-deep,1]])b.quad(m,v(r0,t0,landing),v(r1,t1,landing),v(r1,t1,24.4),v(r0,t0,24.4),[0,1,0])
 }
}
// Box girders on the slant, both ways, under a black ceiling.
function roof(b:Body,over:Body,low:boolean){
 // Dull black paint: on bare steel the light of the ring broke up into a hundred white dashes.
 const m=paint('canvas',0x12161d),y=23.4,cx=axis,half=49.6,end=63.6,cut=90
 const inside=(u:number,w:number)=>abs(u)<=half&&abs(w)<=end&&abs(u)+abs(w)<=cut
 for(const k of [1,-1])for(let c=-78;c<=78;c+=13){
  // The part of the line u = c + k w that lies over the hall.
  let from=NaN,to=NaN;for(let w=-end;w<=end;w+=.5)if(inside(c+k*w,w)){if(Number.isNaN(from))from=w;to=w}
  if(Number.isNaN(from)||to-from<8)continue
  truss(over,m,up(cx+c+k*from,y+(k>0?.12:0),from),up(cx+c+k*to,y+(k>0?.12:0),to),1.7,{h:2.3,bay:3.25,tube:.105,low})
 }
 const o=ring8({right:52,left:-44.6,end:66,r:92.7,l:85.3}).map(([X,W])=>at(X,W)),lid=paint('canvas',0x050506);for(let i=1;i<o.length-1;i++)b.leaf(lid,[o[0][0],25.4,o[0][1]],[o[i][0],25.4,o[i][1]],[o[i+1][0],25.4,o[i+1][1]],[o[i+1][0],25.4,o[i+1][1]])
 // The hall is closed: nothing of the day comes in behind the stands or over the walls, and the floor runs through.
 o.forEach((p,i)=>{const q=o[(i+1)%o.length];b.leaf(lid,[p[0],-.4,p[1]],[q[0],-.4,q[1]],[q[0],25.4,q[1]],[p[0],25.4,p[1]])})
 // The rig of the show: a frame over the ring and one bridge across each end.
 const t=paint('canvas',0x1f2126),Y=16.6
 for(const X of [-11.3,11.3])truss(over,t,up(X,Y,-37),up(X,Y,34),.52,{tube:.05,low})
 for(const W of [-29.8,29.8])truss(over,t,up(-29,Y+.55,W),up(30,Y+.55,W),.52,{tube:.05,low})
 const blue=paint('canvas',0x343a66);for(const [X,W] of [[.9,-24],[5.6,-17],[-6,15],[3,24]])truss(over,blue,up(X-4,17.9,W),up(X+4,17.9,W),.6,{tube:.05,low})
 if(low)return
 // Every truss hangs on motors: a yellow or black body on a chain, and over it two slings that spread to the girders. Between
 // them the cables of the lamps run in thick bundles, tied up here and let down there.
 const q=rand(881),wire=paint('canvas',0x262932),motor=paint('canvas',0x17181b),cord=paint('canvas',0x1a1b20)
 const hang=(X:number,W:number,Y:number,way:number)=>{const v=.5+1.1*q(),K=up(X,Y+2.0+1.4*q(),W),wide=1.1+1.3*q();over.bar(wire,up(X,Y,W),K,.022,.022,false);over.slab(motor,-X,Y+v+.6,W+mid,.20,.46,.24,'');for(const e of [-1,1])over.bar(wire,K,way?up(X,22.5,W+e*wide):up(X+e*wide,22.5,W),.018,.018,false)}
 for(const X of [-11.3,11.3])for(let W=-34;W<=34;W+=8.5)hang(X+.2*(q()-.5),W+1.2*(q()-.5),Y+.25,1);for(const W of [-29.8,29.8])for(const X of [-26,-17,-5,6,17,27])hang(X+1.2*(q()-.5),W,Y+.8,0);for(const [X,W] of [[.9,-24],[5.6,-17],[-6,15],[3,24]] as const)for(const e of [-3.4,3.4])hang(X+e,W,18.2,0)
 const sag=(A:P3,B:P3,d:number,w:number)=>over.pipe(cord,Array.from({length:8},(_,i):P3=>{const t=i/7;return [A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-d*4*t*(1-t),A[2]+(B[2]-A[2])*t]}),w,4)
 for(const X of [-11.3,11.3])for(let W=-36;W<33;W+=4.2+2*q())sag(up(X-.3,Y+.32,W),up(X+.3*(q()-.5),Y+.32,W+4+1.5*q()),.25+.55*q(),.03+.02*q())
 for(let i=0;i<9;i++){const X=axis+(q()-.5)*56,W=(q()-.5)*70,e=q()*6.3;sag(up(X,22.4,W),up(X+7*sin(e),22.3,W+7*cos(e)),.6+1.6*q(),.028)}
 for(const [X,W] of [[-11.3,-20],[-11.3,12],[11.3,-10],[11.3,24],[-4,-29.8],[17,-29.8],[9,29.8],[-15,29.8]] as const)sag(up(X,Y+.3,W),up(X+3*(q()-.5),22.4,W+4*(q()-.5)),-.5-1.2*q(),.05)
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
  const X=axis+i*9.6+(j%2)*4.8+2.4*(r()-.5),W=j*9.7+2.6*(r()-.5);if(abs(X-axis)>44||abs(X-axis)+abs(W)>76)continue
  const over=abs(X)<24&&abs(W)<40,aim=up(3+X*.58,0,W*.66-4)
  if(over||r()<.45)burning.push({at:up(X,21.6,W),aim:up(X*.8+9*(r()-.5),0,W*.85+9*(r()-.5)),size:over?.12+.26*r()**2.2:.07+.07*r(),colour:r()<.55?[.84,.95,1]:[1,.94,.80],halo:over?1.5:.9,power:(over?1.1:.5)*(.35+.9*r()),sliver:true})
  // The middle of the ring is brightest. It falls off to the long side of the camera and to the near end.
  if(over)lamps.push({at:up(X,21.6,W),aim,power:1.72*Math.exp(-.5*((X-4)/12)**2-.5*((W+11)/27)**2),beam:42,field:64,spill:.0012,kelvin:5150,size:.6})
 }
 // Over the ring, and turned away from it: what makes the public red.
 const pink:[number,number,number]=[1,.115,.17]
 const wash=(X:number,W:number,tx:number,tw:number,power:number)=>{burning.push({at:up(X,16.2,W),aim:up(tx,5,tw),size:.17,colour:[1,.02,.03],halo:8.4,power:1.2});lamps.push({at:up(X,16.2,W),aim:up(tx,5,tw),power:power*.55,beam:34,field:64,spill:.006,tint:pink,size:.3})}
 // They hang where the photo of the evening has them, five to nine metres apart, and one end of the bridge stays dark.
 for(const W of [-35.4,-26.3,-17.2,-8.8,.4,9.2,18.1,27])wash(-11.3,W,-29,W+3,3.6)
 for(const W of [-33,-23.6,-14.8,-5.9,3.2,12,21,29.6])wash(11.3,W,30.6,W+3,W<-30?4.4:W<-20?6.2:7)
 for(const X of [-1.4,4.6,10.5,16.3,22.2,27.3]){wash(X,-29.8,X*1.05,-50,2.2);wash(5-X,29.8,5-X*1.05,50,.36)}
 // The corner of the officials has a head of its own.
 wash(9.5,-36.6,25,-47,1.5)
 // The rows next to the ring are the only ones the white light reaches. It is a pale rose there, not white: the red of the bridge lies in it as well.
 for(const W of [-33,-24,-14.5,-5,5,14,23.5])lamps.push({at:up(12.4,21,W),aim:up(25.6,W<-20?5:3,W+1.5),power:W<-30?2.6:W<-20?4.4:W<0?6.6:4.4,beam:22,field:46,spill:.004,tint:[1,.60,.62],size:.4})
 // Over the stage and the gate the red heads are nearly out: the rows there have the light of the hall with a little rose in it while somebody rides, and black winter coats stay black in it.
 for(const [X,W,power] of [[-6,18,1.7],[4,19,2.2],[13,18,3.6]] as const)lamps.push({at:up(X,21,W),aim:up(X*1.25,6.4,46),power:power*2.7,beam:26,field:50,spill:.003,tint:[1,.66,.74],size:.4})
 // Whoever sits in the corner beside the officials has a tenth of that.
 lamps.push({at:up(9,21,-33),aim:up(28,6,-47),power:4.6,beam:24,field:48,spill:.003,tint:[1,.64,.72],size:.4})
 // The towers catch the last of a lamp that hangs before their head.
 for(const q of [1,-1])lamps.push({at:up(axis+1.5,20.8,q*47.5),aim:up(axis,18.5,q*59),power:.95,beam:46,field:80,spill:.01,kelvin:5200,size:.5})
 // The stage and the desk of the television have small lamps of their own from the front: whoever is filmed there has a face.
 lamps.push({at:up(.5,13.5,24),aim:up(.5,2.4,39.2),power:2.7,beam:15,field:25,spill:.002,kelvin:5000,size:.5},{at:up(7.6,4.6,36.2),aim:up(7.9,1.3,39.4),power:.05,beam:60,field:95,spill:.01,kelvin:4800,size:.6,reach:9})
 // The passage behind the gate is lit red, and deep in it somebody stands before a panel.
 lamps.push({at:[-13.4,3.2,67.5],aim:[-13.4,.2,62.5],power:.32,beam:70,field:110,spill:.05,tint:[1,.10,.06],size:.3,reach:12} as LampOf)
 // Small lamps under the edge of the balcony, one here and one there, and the row over the way in.
 for(const [X,W] of [[41.6,-29.6],[41.6,-15.2],[41.6,-2.1],[41.6,11.7],[41.6,17.6],[41.6,30.3]] as const)burning.push({at:up(X,edge-.12,W),size:.055,colour:[1,.90,.74],halo:1.4,power:.42,disc:true});for(let i=0;i<5;i++)burning.push({at:up(axis-6.0-1.25*i,16.6-.02*i,58.9),size:.07,colour:[.92,.96,1],halo:1.2,power:.5})
 // One white lamp for the mouth of the gate, so that the camera sees who comes.
 lamps.push({at:[-12.6,12.5,46],aim:[-13.4,1.1,61.6],power:.62,beam:15,field:26,spill:0,kelvin:5300,size:.4})
 // The bars of red lamps on the gate: seven that lie, three that stand.
 for(let i=0;i<7;i++)for(let e=0;e<6;e++)burning.push({at:[-16.08+i*.90+(e-2.5)*.118,4.51,60.28],size:.034,colour:[1,.05,.05],halo:1.1,power:.13,disc:true});for(let i=0;i<3;i++)for(let e=0;e<7;e++)burning.push({at:[-17.04,1.55+i*.98+(e-3)*.112,60.32],size:.032,colour:[1,.05,.05],halo:1.1,power:.14,disc:true})
 // Two follow spots that wait, and the work light of the tower.
 burning.push({at:up(axis-7.6,19.4,55.6),aim:up(-7,3,-44),size:.075,colour:[1,.98,.95],halo:2.4,power:.8},{at:up(44,18.4,-14),aim:up(-10,6,-40),size:.07,colour:[.85,.92,1],halo:2.2,power:.8})
 // What the boards throw on the sand before them.
 for(const [X,W,l] of [[18.2,12,16],[18.2,-14,12],[0,37.1,9]] as const)lamps.push({at:up(X,.6,W),tube:X>1?[0,0,l]:[l,0,0],power:.012,tint:[1,.35,.25],reach:9,soft:true})
 return {burning,lamps}
}

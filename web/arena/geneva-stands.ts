// The steel bowl of Geneva: hired for the week, bolted together in four nights and painted
// black. Lower rows, a gangway with doors that stand open on lit corridors, and thirteen
// steep rows above them. Corners are bent, so a row runs on from one side to the next.
import * as T from 'three'
import {group} from '../mesh'
import {glazing} from '../glazing'
import type {Making} from '../tribunes'
import {Body,type P3} from './body'
import {bowl,distance,gangway,lower,onSide,ring,upper} from './geneva-form'
import type {Glow} from './geneva-light'
import {lot,thrown} from './lived'
import {bank,bend,dice,Print,seats,words,type Seat,type Work} from './parts'
import {paint,settle} from './surfaces'

const {sin,cos,PI,abs,floor,max,min,round,hypot}=Math
const deck=()=>paint('timber',0x3d3934),cloth=()=>paint('canvas',0x1a1e23),black=()=>paint('steel',0x15181b),tube=()=>paint('zinc',0x767d83)
const coal=0x2a2e35,blue=0x33507f,navy=0x22304e,slate=0x4a525c,red=0x8c2029
// One stand came from another firm, one block was sold to a sponsor, and rows were made up with what was left.
type Run={u0:number,u1:number,blocks:number,seat:readonly number[],full:number,odd?:readonly [block:number,row:number,to:number,colour:number][]}
const lows:Record<number,Run[]>={
 0:[{u0:-26,u1:-14.4,blocks:2,seat:[coal,navy],full:.93},{u0:12.2,u1:26,blocks:2,seat:[red,red],full:.88}],
 1:[{u0:-60,u1:-11.5,blocks:5,seat:[blue,blue,blue,coal,blue],full:.95,odd:[[3,6,8,slate]]},{u0:-10.3,u1:32,blocks:4,seat:[blue,blue,navy,blue],full:.94,odd:[[1,2,3,coal]]}],
 3:[{u0:-32,u1:2.2,blocks:3,seat:[blue,red,red],full:.93,odd:[[0,8,9,slate]]},{u0:3.4,u1:60,blocks:6,seat:[blue,blue,coal,blue,blue,navy],full:.95,odd:[[4,0,1,coal]]}]
}
const highs:Record<number,Run[]>={
 1:[{u0:-60,u1:32,blocks:9,seat:[blue,coal,blue,blue,blue,blue,navy,blue,blue],full:.93,odd:[[2,9,12,slate],[6,4,5,coal]]}],
 2:[{u0:-26,u1:26,blocks:5,seat:[coal,coal,blue,blue,coal],full:.89}],
 3:[{u0:-32,u1:60,blocks:9,seat:[blue,blue,navy,blue,blue,coal,blue,blue,blue],full:.94,odd:[[5,10,12,slate]]}]
}
// Doors in the wall of the gangway, u along the side. The people of a block come from below.
export const doors:Record<number,readonly number[]>={1:[-52.4,-37.1,-20.6,-3.2,16.9,26.2],2:[-20.8,3.6,19.4],3:[-24.7,-9.6,6.1,24.8,38.3,53.6]}
const door=1.7,head=gangway+2.02

type Hall={m:Making,root:T.Group,b:Body,print:Print,seats:Seat[],glass:T.Group,r:()=>number,glow:Glow}
// A stand draws in its own frame. What it writes on the common sheet and the seats are turned here.
function sideWork(h:Hall,side:number,dim:number):Work&{done:()=>void}{
 const a=side*PI/2,s=sin(a),c=cos(a),d=distance(side),to=(p:P3):P3=>[c*p[0]+s*(p[2]-d),p[1],-s*p[0]+c*(p[2]-d)],b=new Body(),g=group(h.root,-s*d,0,-c*d),list:Seat[]=[];g.rotation.y=a
 const glass=group(g),rooms=new T.Group(),own=h.print
 const quad=(p:P3,q:P3,u:P3,v:P3,f:number[],part?:[number,number])=>own.quad(to(p),to(q),to(u),to(v),f,part),print={face:own.face.bind(own),quad,board(x:number,y:number,z:number,w:number,v:number,f:number[]){quad([x-w/2,y-v/2,z],[x+w/2,y-v/2,z],[x+w/2,y+v/2,z],[x-w/2,y+v/2,z],f)}} as unknown as Print
 const person=(x:number,y:number,z:number,sit:boolean,turn=0)=>{const p=to([x,y,z]);sitter(h,p,a+turn,sit,dim)}
 return {b,glass,rooms,print,low:h.m.low,r:h.r,open:()=>dim,seats:list,person,done(){const f=group(g);b.into(f);for(const [x,y,z,turn,colour,open] of list)h.seats.push([...to([x,y,z]),turn+a,colour,open])}}
}
// People in the dark: the light of the ring reaches the first rows and little beyond.
function sitter(h:Hall,[x,y,z]:P3,yaw:number,sit:boolean,dim:number){
 const {r,m}=h,p={x,y,z,yaw:yaw+(r()-.5)*(sit?.26:.8),size:.92+.14*r(),width:.86+.2*r(),kind:floor(r()*8),shirt:floor(r()*3),phase:r()*6.283,lean:0,shade:(1.04-.3*r())*(.45+.55*dim),row:0,seated:sit}
 if(m.bays&&sit&&p.phase*97%1<.011){if(!m.bays.length)m.bays.push({x:0,z:0,people:[]});m.bays[0].people.push({...p,team:[5,5,5,5,0,1][floor(p.phase*31)%6]})}else m.guests?.push(p)
}
const colour=(o:Run,x:number,row:number)=>{const i=min(o.blocks-1,max(0,floor((x-o.u0)/(o.u1-o.u0)*o.blocks)));return o.odd?.find(([b,from,to])=>b===i&&row>=from&&row<=to)?.[3]??o.seat[i]}

export function bowlStands(m:Making,glow:Glow):T.Group{
 const {low}=m,root=group(m.sc);root.name='Grandstand frame'
 const h:Hall={m,root,b:new Body(),print:new Print(1024,1024),seats:[],glass:group(root),r:dice(8108),glow}
 const step=deck(),wall=cloth()
 for(const side of [0,1,2,3]){
  const k=sideWork(h,side,.62),K=sideWork(h,side,.34)
  for(const o of lows[side]??[]){
   const rows=side?lower.rows:6
   bank(k,{x0:o.u0,x1:o.u1,y:lower.y,z:-lower.o-lower.back/2,rows,up:lower.up,back:lower.back,blocks:o.blocks,aisle:1.15,pitch:.53,seat:(x,j)=>colour(o,x,j),full:o.full,step,wall})
   ends(k.b,o.u0,o.u1,lower,rows,.3,wall);aisles(glow,side,o,lower,rows,low)
   if(!side)back_(k.b,o.u0,o.u1,lower,rows)
  }
  for(const o of highs[side]??[]){
   bank(K,{x0:o.u0,x1:o.u1,y:upper.y,z:-upper.o-upper.back/2,rows:upper.rows,up:upper.up,back:upper.back,blocks:o.blocks,aisle:1.15,pitch:.53,seat:(x,j)=>colour(o,x,j),full:o.full,step,wall,foot:upper.y-.62})
   aisles(glow,side,o,upper,upper.rows,low)
   gallery(K,h,side,o.u0,o.u1);guard(K.b,o.u0,o.u1,low)
   glow.ribbon(onSide(side,o.u0,0,upper.o-.34),onSide(side,o.u1,0,upper.o-.34),ribbonAt(side,o.u0),ribbonAt(side,o.u1))
  }
  k.done();K.done()
 }
 corner(h,ring.x,ring.near,PI/2,PI,true);corner(h,-ring.x,ring.near,PI,1.5*PI,true)
 corner(h,ring.x,ring.far,PI/2-.72,PI/2,false);corner(h,-ring.x,ring.far,1.5*PI,1.5*PI+.62,false)
 const f=group(root);h.b.into(f)
 settle(root,{open:(x,y,z)=>y>gangway+.4||hypot(max(0,abs(x)-ring.x),max(0,z-ring.near,ring.far-z))>12.4?.30-.16*min(1,max(0,(y-8)/7)):.62-.03*max(0,y-1.5)})
 glazing(m.sc as T.Scene,h.glass,false,false,'Wind screens',true)
 // Whoever sits on a seat hides it. In the dark rows above, two of three empty ones are not missed either.
 const taken=new Set(low?m.guests?.filter(p=>p.seated).map(p=>round(p.x*4)+','+round(p.z*4)):[])
 seats(root,low?h.seats.filter(([x,y,z,turn])=>(y<upper.y-.1||lot([x,y,z],7)<.34)&&!taken.has(round((x+.04*sin(turn))*4)+','+round((z+.04*cos(turn))*4))):h.seats,low,200)
 h.print.into(root)
 return root
}
type Tier=typeof lower
// Black cloth over the sides, down to the floor.
function ends(b:Body,u0:number,u1:number,t:Tier,rows:number,foot:number,m:T.Material){
 for(const [u,s] of [[u0,-1],[u1,1]] as const){const x=u+s*.05,A:P3=[x,0,-t.o],B:P3=[x,0,-t.o-rows*t.back],C:P3=[x,t.y+rows*t.up+.7,-t.o-rows*t.back],D:P3=[x,t.y+foot+.5,-t.o];s<0?b.quad(m,B,A,D,C,[0,1,0]):b.quad(m,A,B,C,D,[0,1,0])}
}
function back_(b:Body,u0:number,u1:number,t:Tier,rows:number){const z=-t.o-rows*t.back-.04,y=t.y+rows*t.up+.75;b.leaf(cloth(),[u0,0,z],[u1,0,z],[u1,y,z],[u0,y,z],[0,1,0]);b.pipe(tube(),[[u0,y,z],[u1,y,z]],.03,5)}
// Lamps no larger than a coin in every second step.
function aisles(glow:Glow,side:number,o:Run,t:Tier,rows:number,low:boolean){
 if(low)return
 for(let i=1;i<o.blocks;i++){const u=o.u0+i*(o.u1-o.u0)/o.blocks;for(let j=1;j<rows;j+=2){const q=lot([u,j,side]);if(q<.05)continue;const y=t.y+j*t.up-.13,z=t.o+j*t.back-.012,w=.045;for(const s of [-1,1])glow.quad(onSide(side,u+s*.44-w,y,z),onSide(side,u+s*.44+w,y,z),onSide(side,u+s*.44+w,y+.022,z),onSide(side,u+s*.44-w,y+.022,z),[1.0,.72,.42],0,0,1.3)}}
}
// The gangway behind the lower rows and the wall with its doors. u is x of the side.
function gallery(k:Work,h:Hall,side:number,u0:number,u1:number){
 const {b,low}=k,at=doors[side]??[],zw=-upper.o+.06,zf=-lower.o-lower.rows*lower.back,wall=cloth()
 b.quad(deck(),[u0,gangway,zf],[u1,gangway,zf],[u1,gangway,zw-3.2],[u0,gangway,zw-3.2],[1,0,0])
 b.quad(black(),[u0,gangway-.5,zf],[u1,gangway-.5,zf],[u1,gangway,zf],[u0,gangway,zf],[1,0,0])
 let from=u0;for(const u of [...at,NaN]){const to=isNaN(u)?u1:u-door/2;if(to>from)for(let i=0,n=max(1,round((to-from)/3.05)),w=(to-from)/n;i<n;i++){const g=.86+.3*lot([from+i,side,2]);b.hue=[g,g,g];b.quad(wall,[from+i*w+.012,gangway,zw],[from+(i+1)*w-.012,gangway,zw],[from+(i+1)*w-.012,upper.y-.4,zw],[from+i*w+.012,upper.y-.4,zw],[0,1,0]);b.hue=undefined};from=u+door/2}
 for(const [i,u] of at.entries()){
  const l=u-door/2,r=u+door/2,D=3.1,warm=lot([u,side,1]),f=[l,r] as const
  b.quad(wall,[l,head,zw],[r,head,zw],[r,upper.y-.4,zw],[l,upper.y-.4,zw],[0,1,0])
  for(const x of f)b.slab(black(),x,(gangway+head)/2,zw+.03,.09,head-gangway,.14,'b');b.slab(black(),u,head+.04,zw+.03,door+.09,.09,.14)
  // The corridor behind: plywood in lamplight. The wall is what one sees, so that is what shines.
  const tone:P3=warm<.5?[1.0,.80,.56]:[.86,.92,1.0],Q=(x:number,y:number,z:number)=>onSide(side,x,y,-z)
  h.glow.quad(Q(l,gangway,zw-D),Q(r,gangway,zw-D),Q(r,head,zw-D),Q(l,head,zw-D),tone,0,0,.20+.12*warm)
  h.glow.quad(Q(l,gangway,zw),Q(l,gangway,zw-D),Q(l,head,zw-D),Q(l,head,zw),tone,0,0,.10);h.glow.quad(Q(r,gangway,zw-D),Q(r,gangway,zw),Q(r,head,zw),Q(r,head,zw-D),tone,0,0,.13);h.glow.quad(Q(u-.5,head-.16,zw-D+.1),Q(u+.5,head-.16,zw-D+.1),Q(u+.5,head-.09,zw-D+.1),Q(u-.5,head-.09,zw-D+.1),tone,0,0,1.5)
  // It falls out over the gangway.
  h.glow.quad(Q(l-.1,gangway+.012,zw+1.3),Q(r+.2,gangway+.012,zw+1.3),Q(r,gangway+.012,zw-D),Q(l,gangway+.012,zw-D),tone,0,0,.09)
  // The sign over it, and who is just coming in.
  b.slab(black(),u,head+.26,zw+.06,.66,.25,.07);h.glow.sign(Q(u-.30,head+.15,zw+.105),Q(u+.30,head+.15,zw+.105),Q(u+.30,head+.37,zw+.105),Q(u-.30,head+.37,zw+.105))
  if(!low||i%2){const n=1+floor(2.6*warm);for(let q=0;q<n;q++)k.person(u+(q-.5)*.55-.1,gangway,zw-.5-.9*lot([u,q,side],5),false,.3*(q-.5))}
  const F=k.print.face('gate'+side+i,96,96,words('ABCDEFGHJKLMNPQ'[side*5+i-5]??'S','#d8d6ce','#14171a','700',.86));k.print.board(r+.62,gangway+1.62,zw+.012,.62,.62,F)
 }
 // Elbows on the rail behind the last lower row.
 b.pipe(tube(),[[u0,gangway+1.02,zf+.06],[u1,gangway+1.02,zf+.06]],.026,5);if(!low)for(let u=u0+.6;u<u1;u+=1.94)b.pipe(tube(),[[u,gangway-.1,zf+.06],[u,gangway+1.02,zf+.06]],.02,4)
 if(!low)for(let u=u0+3;u<u1-2;u+=4.1+5*lot([u,side,3]))if(!at.some(d=>abs(d-u)<1.8)){k.person(u,gangway,zf-.34,false,.2);if(lot([u,side,4])<.6)k.person(u+.62,gangway,zf-.36,false,-.3)}
 if(!low)for(let i=0;i<5;i++){const t=lot([i,side,9]),u=u0+(i+.2+.6*t)*(u1-u0)/5;thrown(b,u,gangway+1.0,zf+.06,.22+.12*t,[0x34506e,0x8d2f2f,0x4c5157,0x3d5a43,0xb9b2a4][i],t)}
}
// Behind the last row: a guard, black cloth to the floor, and the bracing one sees from the corridor.
function guard(b:Body,u0:number,u1:number,low:boolean){
 const z=-bowl.o-.05,y=bowl.top+.75;b.leaf(cloth(),[u0,0,z-.4],[u1,0,z-.4],[u1,y-.3,z-.4],[u0,y-.3,z-.4],[0,1,0])
 for(const v of [.35,.7,1.05])b.pipe(tube(),[[u0,bowl.top-upper.up+v,z],[u1,bowl.top-upper.up+v,z]],.022,4);if(!low)for(let u=u0+.4;u<u1;u+=2.02)b.pipe(tube(),[[u,bowl.top-upper.up,z],[u,bowl.top+.55,z]],.02,4)
}
// The rows turn round the corner of the ring. At the gate a whole quarter, at the stage less.
function corner(h:Hall,cx:number,cz:number,from:number,to:number,gate:boolean){
 const {b,m,glow}=h,{low}=m,make=(dim:number):Work=>({b,glass:h.glass,rooms:h.glass,print:h.print,low,r:h.r,open:()=>dim,seats:h.seats,person:(x,y,z,sit,turn=0)=>sitter(h,[x,y,z],turn,sit,dim)}),span=to-from
 const P=(r:number,a:number,y:number):P3=>[cx+r*sin(a),y,cz-r*cos(a)],n=low?6:12
 // Beside the rooms at the gate the lower rows stop where those begin.
 const l0=gate&&cx>0?from:gate?to-.95:from,l1=gate&&cx>0?from+.95:to
 // Without the first row: whoever walks behind the boards needs the room to turn.
 bend(make(.58),{cx,cz,r0:lower.o+lower.back,from:l0,to:l1,y:lower.y+lower.up,rows:lower.rows-1,up:lower.up,back:lower.back,blocks:gate?2:1,seat:j=>j<2?coal:blue,full:.9,step:deck(),wall:cloth()})
 bend(make(.32),{cx,cz,r0:upper.o,from,to,y:upper.y,rows:upper.rows,up:upper.up,back:upper.back,blocks:gate?4:2,seat:()=>gate?coal:blue,full:.9,step:deck(),wall:cloth()})
 const ro=upper.o-.27,ri=lower.o+lower.rows*lower.back
 for(let i=0;i<n;i++){const a=from+span*i/n,c=from+span*(i+1)/n,L:P3=[cos(a),0,sin(a)];b.quad(cloth(),P(ro,a,0),P(ro,c,0),P(ro,c,upper.y-.3),P(ro,a,upper.y-.3),[0,1,0]);const e=(a+c)/2;if(e>l0&&e<l1)b.quad(deck(),P(ri,a,gangway),P(ri,c,gangway),P(ro+.1,c,gangway),P(ro+.1,a,gangway),L);b.leaf(cloth(),P(bowl.o+.4,a,0),P(bowl.o+.4,c,0),P(bowl.o+.4,c,bowl.top+.45),P(bowl.o+.4,a,bowl.top+.45),[0,1,0])
  b.pipe(tube(),[P(bowl.o,a,bowl.top+.5),P(bowl.o,c,bowl.top+.5)],.022,4);glow.ribbon(P(upper.o-.34,a,0),P(upper.o-.34,c,0),along_(cx,cz,a),along_(cx,cz,c))}
 // The cheeks where the bowl ends, in black cloth like everything else.
 for(const [a,s] of [[from,-1],[to,1]] as const)for(const [t,rows,foot] of [[lower,lower.rows,0],[upper,upper.rows,0]] as const){if(gate&&t===upper)continue
  const e=t===lower?s<0?l0:l1:a,q:[P3,P3,P3,P3]=[P(t.o,e,foot),P(t.o+rows*t.back,e,foot),P(t.o+rows*t.back,e,t.y+rows*t.up+.7),P(t.o,e,t.y+.9)];b.leaf(cloth(),...q,[0,1,0])}
}
// Metres along the ribbon, so that a light runs round a corner without a jump. It begins at
// the far end of the right side and goes round by the gate.
const arc=upper.o*PI/2,long=ring.near-ring.far,wide=2*ring.x
const along_=(cx:number,cz:number,a:number)=>cx>0?cz>0?long+arc*(a/(PI/2)-1):arc*(a/(PI/2)-1):cz>0?long+arc+wide+arc*(a/(PI/2)-2):2*(long+arc)+wide+arc*(a/(PI/2)-3)
export const ribbonAt=(side:number,u:number)=>side===3?u-ring.far:side===2?long+arc+u+ring.x:long+2*arc+wide+u+ring.near

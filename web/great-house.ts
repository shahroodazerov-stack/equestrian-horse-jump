// The great house of Burghley, our own in the manner of the great houses of Elizabeth's time: three storeys of pale
// limestone between four towers, bays that stand forward, tall windows of stone mullions with leaded panes, a pierced
// parapet, chimneys built as columns, and a gate with a turret at each corner.
// Built in three forms: near, from about two hundred metres, and the plain body that throws the shadow.
import {Kit,L,type C,type P} from './wild-houses'

const {sin,cos,PI,min,max,abs,hypot,round,floor}=Math
export type Form=0|1|2
// Limestone laid in courses, and old glass. The part after the point carries how much rain has run down here.
// The same as L.ashlar and L.leaded, which are not there yet when this file is read (tests/nature/carved-wood.test.ts).
const ashlar=36,leaded=37
const stone:C=[.520,.418,.262],dressed:C=[.585,.485,.320],lead:C=[.150,.170,.178],gilt:C=[.50,.34,.085],oak:C=[.095,.062,.038],gravel:C=[.335,.285,.200],yew:C=[.034,.068,.022]
// Floor over the lawn, the three storeys over the floor, the ledges between them.
const F=.9,H=15.5+F,storeys=[[1.15,3.25],[6.0,3.85],[11.35,2.95]].map(([y,h])=>[y+F,h] as const),ledges=[5.05+F,10.5+F]
type Hole={u:number,y:number,w:number,h:number}
// A front that looks along (nx,nz) from the point (ox,oz). u runs to the right for whoever stands before it.
type Front={ox:number,oz:number,nx:number,nz:number}
const front=(ox:number,oz:number,side:number):Front=>({ox,oz,nx:[0,1,0,-1][side],nz:[1,0,-1,0][side]})
const at=(f:Front,u:number,y:number,out:number):P=>[f.ox+f.nz*u+f.nx*out,y,f.oz-f.nx*u+f.nz*out]
const chance=(a:number,b:number)=>{const v=sin(a*12.9898+b*78.233)*43758.5453;return v-floor(v)}
export function greatHouse(k:Kit,form:Form){
 const near=form===0,shade=form===2
 // The back and the far side are never seen from near by: they get what the distant form gets.
 const seen=(f:Front)=>near&&f.nz>-.5&&(f.nx>-.5||f.oz>19)
 // Four corners anticlockwise, light and wear at each, and where the courses run.
 const quad=(q:readonly [P,P,P,P],l:number,t:C,s:readonly number[]=[1,1,1,1],uv?:readonly (readonly [number,number])[],wear:readonly number[]=[0,0,0,0],smooth?:readonly P[])=>{
  const [a,b,,d]=q,c=q[2],u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],v=[d[0]-b[0],d[1]-b[1],d[2]-b[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],m=hypot(...n)||1,w=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]),map=uv??[[0,.03],[w,.03],[w,.03+h],[0,.03+h]]
  for(const i of [0,1,2,0,2,3]){k.p.push(...q[i]);if(smooth)k.n.push(...smooth[i]);else k.n.push(n[0]/m,n[1]/m,n[2]/m);k.m.push(map[i][0],map[i][1],l+.4*wear[i]);k.c.push(t[0]*s[i],t[1]*s[i],t[2]*s[i])}
 }
 // A length of moulding along a front: its face, its weathered top, its dark underside, its ends.
 const bar=(f:Front,u0:number,u1:number,y0:number,y1:number,o0:number,o1:number,t:C=dressed,l=ashlar,low=.50,ends=near)=>{
  quad([at(f,u0,y0,o1),at(f,u1,y0,o1),at(f,u1,y1,o1),at(f,u0,y1,o1)],l,t,[.92,.92,1,1],undefined,[.5,.5,.1,.1]);quad([at(f,u0,y1,o1),at(f,u1,y1,o1),at(f,u1,y1,o0),at(f,u0,y1,o0)],l,t,[.92,.92,.74,.74]);if(shade)return
  quad([at(f,u0,y0,o0),at(f,u1,y0,o0),at(f,u1,y0,o1),at(f,u0,y0,o1)],l,t,[low*.7,low*.7,low,low]);if(!ends)return
  quad([at(f,u1,y0,o1),at(f,u1,y0,o0),at(f,u1,y1,o0),at(f,u1,y1,o1)],l,t,[.9,.7,.7,.9]);quad([at(f,u0,y0,o0),at(f,u0,y0,o1),at(f,u0,y1,o1),at(f,u0,y1,o0)],l,t,[.7,.9,.9,.7])
 }
 const block=(x:number,y0:number,y1:number,z:number,w:number,d:number,l:number,t:C)=>{for(let s=0;s<4;s++){const f=front(x+[0,w/2,0,-w/2][s],z+[d/2,0,-d/2,0][s],s),e=(s%2?d:w)/2;quad([at(f,-e,y0,0),at(f,e,y0,0),at(f,e,y1,0),at(f,-e,y1,0)],l,t,[.86,.86,1,1])}quad([[x-w/2,y1,z+d/2],[x+w/2,y1,z+d/2],[x+w/2,y1,z-d/2],[x-w/2,y1,z-d/2]],l,t)}
 // What came off a lathe or was built like it: smooth round, with its own shade at every ring. rows: radius, height, light.
 const turned=(x:number,z:number,rows:readonly (readonly [number,number,number?])[],n:number,l:number,t:C,from=0,flat=false)=>{
  for(let j=1;j<rows.length;j++){const [r0,y0,s0=1]=rows[j-1],[r1,y1,s1=1]=rows[j],m=hypot(r1-r0,y1-y0)||1,up=(r0-r1)/m,o=(y1-y0)/m
   for(let i=0;i<n;i++){const a=from+i/n*2*PI,b=from+(i+1)/n*2*PI,p=(r:number,y:number,w:number):P=>[x+r*sin(w),y,z+r*cos(w)],q=(w:number):P=>[sin(w)*o,up,cos(w)*o],R=max(r0,r1)
    quad([p(r0,y0,a),p(r0,y0,b),p(r1,y1,b),p(r1,y1,a)],l,t,[s0,s0,s1,s1],[[a*R,y0],[b*R,y0],[b*R,y1],[a*R,y1]],undefined,flat?undefined:[q(a),q(b),q(b),q(a)])}}
 }
 // A wall with its openings cut out. Under each ledge and each sill the rain has run down.
 const wall=(f:Front,u0:number,u1:number,y0:number,y1:number,holes:readonly Hole[],under:readonly number[]=[])=>{
  if(shade){quad([at(f,u0,y0,0),at(f,u1,y0,0),at(f,u1,y1,0),at(f,u0,y1,0)],L.plain,stone);return}
  // From afar the windows lie on the wall.
  if(!near)holes=holes.filter(h=>h.w>3.6&&h.h>4.5);
  const tops=[...under,y1],reach=1.5,cuts=[y0,y1,...holes.flatMap(h=>[h.y,h.y+h.h,...(near?[h.y-.8]:[])]),...tops.flatMap(y=>[y,...(near?[y-.55,y-reach]:[])])].filter(y=>y>=y0&&y<=y1).sort((a,b)=>a-b).filter((y,i,a)=>!i||y-a[i-1]>.02)
  const wet=(y:number,lower:boolean)=>{let w=0;for(const e of tops)if(e>=y-(lower?.001:-.001))w=max(w,1-(e-y)/reach);return max(0,w)}
  for(let j=1;j<cuts.length;j++){
   const a=cuts[j-1],b=cuts[j],open=holes.filter(h=>h.y<b-.01&&h.y+h.h>a+.01),sills=near?holes.filter(h=>abs(h.y-b)<.02):[],marks=[u0,u1,...open.flatMap(h=>[h.u-h.w/2,h.u+h.w/2]),...sills.flatMap(h=>[h.u-h.w/2-.1,h.u+h.w/2+.1])].filter(u=>u>=u0&&u<=u1).sort((p,q)=>p-q)
   for(let i=1;i<marks.length;i++){const p=marks[i-1],q=marks[i],m=(p+q)/2;if(q-p<.01||open.some(h=>abs(m-h.u)<h.w/2))continue
    const sill=sills.some(h=>abs(m-h.u)<h.w/2+.1),lo=wet(a,true),hi=sill?1:wet(b-.002,false),s0=1-.16*lo,s1=1-(sill?.10:.30)*hi
    quad([at(f,p,a,0),at(f,q,a,0),at(f,q,b,0),at(f,p,b,0)],ashlar,stone,[s0,s0,s1,s1],[[p+f.ox,a],[q+f.ox,a],[q+f.ox,b],[p+f.ox,b]],[lo*.8,lo*.8,hi,hi])}}
 }
 // A window: a deep opening, upright and cross bars of stone in it, leaded glass behind them, a frame and a sill outside.
 const window=(f:Front,{u,y,w,h}:Hole,lights=max(2,round(w/.78)),tiers=h>3.5?3:2)=>{
  if(shade)return;const near=seen(f),deep=.34,a=u-w/2,b=u+w/2,c=y+h,id=chance(u*3.1+f.ox+f.nx*7,y*1.7+f.oz),t:C=[w/10,h/10,id],g=near?0:1
  if(form){quad([at(f,a,y,.07),at(f,b,y,.07),at(f,b,c,.07),at(f,a,c,.07)],leaded,t,undefined,[[0,0],[w,0],[w,h],[0,h]],[1,1,1,1]);return}
  quad([at(f,a,y,-deep),at(f,b,y,-deep),at(f,b,c,-deep),at(f,a,c,-deep)],leaded,t,undefined,[[0,0],[w,0],[w,h],[0,h]],[g,g,g,g])
  quad([at(f,a,y,-deep),at(f,a,y,0),at(f,a,c,0),at(f,a,c,-deep)].reverse() as [P,P,P,P],ashlar,dressed,[.40,.72,.80,.50])
  quad([at(f,b,y,0),at(f,b,y,-deep),at(f,b,c,-deep),at(f,b,c,0)].reverse() as [P,P,P,P],ashlar,dressed,[.72,.40,.50,.80])
  quad([at(f,a,c,-deep),at(f,b,c,-deep),at(f,b,c,0),at(f,a,c,0)].reverse() as [P,P,P,P],ashlar,dressed,[.52,.52,.30,.30]);quad([at(f,a,y,0),at(f,b,y,0),at(f,b,y,-deep),at(f,a,y,-deep)],ashlar,dressed,[.95,.95,.62,.62])
  if(!near)return
  const e=.062,o0=-deep+.005,o1=-.085
  const post=(p:number)=>{quad([at(f,p-e,y,o1),at(f,p+e,y,o1),at(f,p+e,c,o1),at(f,p-e,c,o1)],ashlar,dressed,[.86,.86,.72,.72]);quad([at(f,p+e,y,o1),at(f,p+e,y,o0),at(f,p+e,c,o0),at(f,p+e,c,o1)],ashlar,dressed,[.62,.34,.30,.55]);quad([at(f,p-e,y,o0),at(f,p-e,y,o1),at(f,p-e,c,o1),at(f,p-e,c,o0)],ashlar,dressed,[.34,.62,.55,.30])}
  for(let i=1;i<lights;i++)post(a+w*i/lights)
  for(let j=1;j<tiers;j++){const p=y+h*(tiers===3?[.40,.72][j-1]:.60),q=o1-.012;quad([at(f,a,p-e,q),at(f,b,p-e,q),at(f,b,p+e,q),at(f,a,p+e,q)],ashlar,dressed,[.80,.80,.84,.84]);quad([at(f,a,p+e,q),at(f,b,p+e,q),at(f,b,p+e,o0),at(f,a,p+e,o0)],ashlar,dressed,[.86,.86,.5,.5]);quad([at(f,a,p-e,o0),at(f,b,p-e,o0),at(f,b,p-e,q),at(f,a,p-e,q)],ashlar,dressed,[.25,.25,.45,.45])}
  // The frame stands a hand's breadth before the wall, with a drip mould over it.
  bar(f,a-.20,a,y,c,0,.075,dressed,ashlar,.6);bar(f,b,b+.20,y,c,0,.075,dressed,ashlar,.6);bar(f,a-.20,b+.20,c,c+.20,0,.085);bar(f,a-.32,b+.32,c+.20,c+.33,0,.19);bar(f,a-.28,b+.28,y-.19,y,-.02,.17)
 }
 // A front from corner to corner: wall, windows, ledges, the great cornice.
 const face=(f:Front,u0:number,u1:number,holes:readonly Hole[],top=H,more:readonly number[]=[],from=-4)=>{
  const near=seen(f),all=[...ledges,...more].filter(y=>y<top-.6);wall(f,u0,u1,from,top-.75,holes,all);for(const h of holes)window(f,h)
  for(const y of shade?[]:all){if(near)bar(f,u0-.02,u1+.02,y,y+.17,-.02,.13);bar(f,u0-.10,u1+.10,y+.17,y+.36,-.02,.27,dressed,ashlar,.38,near)}
  // Architrave, frieze and a cornice that stands well out.
  if(shade){bar(f,u0-.5,u1+.5,top-.75,top,-.02,.4);return}
  if(near)bar(f,u0-.05,u1+.05,top-.75,top-.55,-.02,.12);quad([at(f,u0,top-(near?.55:.75),.04),at(f,u1,top-(near?.55:.75),.04),at(f,u1,top-.36,.04),at(f,u0,top-.36,.04)],ashlar,dressed,[.9,.9,.55,.55])
  if(near)bar(f,u0-.34,u1+.34,top-.36,top-.20,-.02,.34,dressed,ashlar,.30);bar(f,u0-.50,u1+.50,top-.20,top,-.02,.50,dressed,ashlar,.34)
  if(near)for(let n=round((u1-u0)/.95),i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;bar(f,u-.11,u+.11,top-.56,top-.36,.05,.30,dressed,ashlar,.4)}
  if(from<-1)bar(f,u0-.10,u1+.10,from,F+.55,-.02,.16,stone)
 }
 // Openwork along the edge of the roof: turned stones between piers, each pier with its own finial.
 const parapet=(f:Front,u0:number,u1:number,y:number,o=.12,tall=1.15,step=2.6)=>{
  const near=seen(f),long=u1-u0,n=max(1,round(long/step));if(!shade)bar(f,u0,u1,y,y+.18,o-.30,o);bar(f,u0,u1,y+tall-.18,y+tall,o-.32,o+.02,dressed,ashlar,.45);if(shade)return
  const back=front(f.ox+f.nx*(o-.30),f.oz+f.nz*(o-.30),(f.nz>.5?2:f.nx>.5?3:f.nz<-.5?0:1));quad([at(back,-u1,y+tall-.18,.02),at(back,-u0,y+tall-.18,.02),at(back,-u0,y+tall,.02),at(back,-u1,y+tall,.02)],ashlar,dressed)
  for(let i=0;i<=n;i++){const u=u0+long*i/n,[x,,z]=at(f,u,0,o-.15);if(near)block(x,y,y+tall+.10,z,.46,.46,ashlar,dressed)
   if(near)turned(x,z,[[.21,y+tall+.10,.8],[.08,y+tall+.22,.7],[.20,y+tall+.42],[.17,y+tall+.60],[.03,y+tall+.76],[0,y+tall+1.10]],5,ashlar,dressed);else if(i%2===0)turned(x,z,[[.30,y],[.26,y+tall+.5],[0,y+tall+1.04]],4,ashlar,dressed,PI/4)
   if(i===n)break;const m=near?max(2,round((long/n-.46)/.47)):1;for(let j=0;j<m;j++){const v=u+.23+(long/n-.46)*(j+.5)/m,[a,,b]=at(f,v,0,o-.15);if(near)turned(a,b,[[.07,y+.18,.55],[.125,y+.42,.85],[.07,y+tall-.18,.65]],4,ashlar,dressed,PI/4);else quad([at(f,v-.55,y+.18,o-.12),at(f,v+.55,y+.18,o-.12),at(f,v+.55,y+tall-.18,o-.12),at(f,v-.55,y+tall-.18,o-.12)],ashlar,dressed)}}
 }
 // A cap of lead in the shape of a bell, seams along it, a gilded vane on top that has turned with the wind.
 const cap=(x:number,z:number,y:number,r:number,h:number)=>{
  const n=near?16:shade?4:7,rows:[number,number,number?][]=!near&&!shade?[[r*1.14,y,.7],[r*1.03,y+h*.10,.8],[r*1.03,y+h*.24],[r*.70,y+h*.52],[r*.26,y+h*.74],[r*.13,y+h*.93],[.05,y+h]]:shade?[[r,y],[r*.95,y+h*.4],[r*.28,y+h*.72],[.05,y+h]]:[[r*1.14,y,.6],[r*1.14,y+.16],[r*.98,y+.24,.55],[r*1.035,y+h*.13],[r*1.03,y+h*.24],[r*.93,y+h*.38],[r*.70,y+h*.52],[r*.44,y+h*.63],[r*.26,y+h*.74],[r*.16,y+h*.86],[r*.13,y+h*.93],[.05,y+h]]
  turned(x,z,rows,n,L.plain,lead);if(shade)return
  if(near)for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;for(let j=3;j<rows.length-2;j++){const p=(m:number,e:number):P=>{const [r,y]=rows[m];return [x+(r*1.012+.03)*sin(a)+e*cos(a),y,z+(r*1.012+.03)*cos(a)-e*sin(a)]};quad([p(j,-.045),p(j,.045),p(j+1,.045),p(j+1,-.045)],L.plain,[.215,.235,.24])}}
  turned(x,z,near?[[.05,y+h-.05],[.16,y+h+.10],[.16,y+h+.22],[.03,y+h+.36],[.025,y+h+1.8]]:[[.13,y+h],[.03,y+h+1.8]],near?7:3,L.plain,gilt)
  const a=.7+.25*chance(x,z),c=cos(a),s=sin(a);for(const o of [0,PI]){const p=(u:number,v:number):P=>[x+u*c,y+h+v,z-u*s],q=[p(.05,1.05),p(.85,1.02),p(.72,1.55),p(.05,1.45)] as [P,P,P,P];quad(o?[q[1],q[0],q[3],q[2]]:q,L.plain,gilt);if(near)quad(o?[p(-.04,1.2),p(-.5,1.12),p(-.5,1.36),p(-.04,1.28)]:[p(-.5,1.12),p(-.04,1.2),p(-.04,1.28),p(-.5,1.36)],L.plain,gilt)}
 }
 const three=(u:number,w:number,plan=storeys)=>plan.map(([y,h])=>({u,y,w,h})),W=74,D=46,x1=W/2-1-4.2,zf=D/2
 // Behind the walls it is dark: no daylight through the seams between stones.
 const heart=(x0:number,x1:number,y1:number,z0:number,z1:number)=>{if(near)block((x0+x1)/2,-3,y1,(z0+z1)/2,x1-x0-1,z1-z0-1,L.plain,[.05,.045,.036])}
 heart(-W/2,W/2,H-.1,-zf,zf);for(const a of [-1,1]){heart(a*19.1-3.2,a*19.1+3.2,H+2.4,zf-3,zf+2.7);for(const b of [-1,1])heart(a*(W/2-1)-4.2,a*(W/2-1)+4.2,20.8+F,b*(D/2-1)-4.2,b*(D/2-1)+4.2)}heart(-6.5,6.5,20.5+F,zf-.4,zf+3.9)
 // The wings: two pairs of windows, and between them a bay like a tower, higher than the roof.
 for(const s of [-1,1])for(const back of [false,true]){
  const f=front(0,back?-zf:zf,back?2:0),lo=6.3,hi=x1,m=19.1*s,bw=6.4,bd=back?1.4:2.7,put=(a:number,b:number,us:number[])=>face(f,s>0?a:-b,s>0?b:-a,us.flatMap(u=>three(u*s,2.35)))
  if(back){put(0,hi,[3,8,13,19,24.5,29.5]);continue}
  put(lo,19.1-bw/2,[9.0,13.3]);put(19.1+bw/2,hi,[24.8,29.1])
  const b=front(m,zf+bd,0),top=H+2.6;face(b,-bw/2,bw/2,three(0,4.7),top,[H-.35]);for(const e of [1,3]){const g=front(m+(e===1?bw/2:-bw/2),zf+bd/2,e);face(g,-bd/2,bd/2,three(0,1.35),top,[H-.35])}
  for(const e of [1,3])wall(front(m+(e===1?bw/2:-bw/2),zf-1.5,e),-1.5,1.5,H-1,top,[]);wall(front(m,zf-3,2),-bw/2,bw/2,H-1,top,[]);quad([[m-bw/2,top-.05,zf+bd],[m+bw/2,top-.05,zf+bd],[m+bw/2,top-.05,zf-3],[m-bw/2,top-.05,zf-3]],L.plain,lead)
  for(let e=0;e<4;e++)parapet(front(m+[0,bw/2,0,-bw/2][e],zf+[bd,(bd-3)/2,-3,(bd-3)/2][e],e),e%2?-(bd+3)/2:-bw/2,e%2?(bd+3)/2:bw/2,top,.12,1.05,2.1)
  // Corners of longer stones, bound into the wall.
  if(near)for(const e of [-1,1])for(let y=F+.7,i=0;y<top-1;y+=.68,i++)if(![...ledges,H-.35].some(l=>y>l-.60&&y<l+.36))bar(b,e<0?-bw/2-.03:bw/2-(i%2?.62:.42),e<0?-bw/2+(i%2?.62:.42):bw/2+.03,y,y+.60,-.02,.045,dressed,ashlar,.8)
 }
 // The two sides, with a broad bay in the middle.
 for(const s of [1,3]){
  const x=s===1?W/2:-W/2,f=front(x,0,s),e=zf-1-4.2,bw=9.6,bd=2.4;face(f,-e,-bw/2,[-14.6,-10.9,-7.2].flatMap(u=>three(u,2.2)));face(f,bw/2,e,[7.2,10.9,14.6].flatMap(u=>three(u,2.2)))
  const n=s===1?1:-1,b=front(x+n*bd,0,s);face(b,-bw/2,bw/2,[...three(-2.35,3.4),...three(2.35,3.4)]);for(const q of [0,2])face(front(x+n*bd/2,q?-bw/2:bw/2,q),-bd/2,bd/2,three(0,1.2))
  parapet(b,-bw/2,bw/2,H);for(const q of [0,2])parapet(front(x+n*bd/2,q?-bw/2:bw/2,q),-bd/2,bd/2,H);quad([[x,H,bw/2],[x+n*bd,H,bw/2],[x+n*bd,H,-bw/2],[x,H,-bw/2]],L.plain,lead)
  parapet(f,-e,-bw/2,H);parapet(f,bw/2,e,H)
 }
 quad([[-W/2,H,zf],[W/2,H,zf],[W/2,H,-zf],[-W/2,H,-zf]],L.plain,lead)
 for(const s of [-1,1]){const f=front(0,zf,0);parapet(f,s>0?6.3:-15.9,s>0?15.9:-6.3,H);parapet(f,s>0?22.3:-x1,s>0?x1:-22.3,H)}parapet(front(0,-zf,2),-x1,x1,H)
 // The corner towers.
 for(const a of [-1,1])for(const b of [-1,1]){
  const w=8.4,top=20.9+F,x=a*(W/2-1),z=b*(D/2-1);for(let s=0;s<4;s++){const f=front(x+[0,w/2,0,-w/2][s],z+[w/2,0,-w/2,0][s],s),inner=s===(b>0?2:0)||s===(a>0?3:1);face(f,-w/2,w/2,inner?[{u:0,y:16.7+F,w:3.1,h:2.55}]:[...three(0,3.9),{u:0,y:16.7+F,w:3.1,h:2.55}],top,[H-.35]);parapet(f,-w/2,w/2,top,.12,1.1,2.1)
   if(seen(f)&&!inner)for(const e of [-1,1])for(let y=F+.7,i=0;y<top-1;y+=.68,i++)if(![...ledges,H-.35].some(l=>y>l-.60&&y<l+.36))bar(f,e<0?-w/2-.03:w/2-(i%2?.70:.46),e<0?-w/2+(i%2?.70:.46):w/2+.03,y,y+.60,-.02,.045,dressed,ashlar,.8)}
  quad([[x-w/2,top,z+w/2],[x+w/2,top,z+w/2],[x+w/2,top,z-w/2],[x-w/2,top,z-w/2]],L.plain,lead)
  turned(x,z,[[3.15,top-.1,.6],[3.15,top+1.5]],near?16:8,ashlar,stone);cap(x,z,top+1.5,3.15,7.0)
 }
 // The gatehouse.
 {const w=13,d=5.2,top=20.6+F,z=zf+d/2-.4,f=front(0,z+d/2,0),upper=[[7.2+F,3.3],[12.0+F,2.6],[16.6+F,2.6]] as const
  const arch={u:0,y:F,w:3.7,h:5.0};wall(f,-w/2,w/2,-4,top-.75,shade?[]:[arch,...three(-4.05,1.75,upper as never),...three(4.05,1.75,upper as never)],[6.1+F,...[10.95+F,15.35+F]]);for(const h of [...three(-4.05,1.75,upper as never),...three(4.05,1.75,upper as never)])window(f,h)
  for(const s of [1,3])face(front(s===1?w/2:-w/2,z,s),-d/2,d/2,[],top,[H-.35]);wall(front(0,z-d/2,2),-w/2,w/2,H-2,top,[])
  for(const y of [6.1+F,10.95+F,15.35+F])bar(f,-w/2,w/2,y,y+.40,-.02,.26);bar(f,-w/2,w/2,top-.75,top-.4,-.02,.16);bar(f,-w/2-.3,w/2+.3,top-.4,top,-.02,.48,dressed,ashlar,.32);for(let s=0;s<4;s++)parapet(front([0,w/2,0,-w/2][s],z+[d/2,0,-d/2,0][s],s),s%2?-d/2+1.2:-w/2+1.2,s%2?d/2-1.2:w/2-1.2,top,.1,1.2,2.2);quad([[-w/2,top,z+d/2],[w/2,top,z+d/2],[w/2,top,z-d/2],[-w/2,top,z-d/2]],L.plain,lead)
  bar(f,-w/2,w/2,-4,F+.55,-.02,.16,stone)
  // The oriel over the gate leans out on its corbel.
  {const o=1.25,b=2.05,y0=6.5+F,y1=15.35+F,g=front(0,z+d/2+o,0),L2=hypot(1.1,o),m=[[7.2+F,3.4],[11.95+F,2.8]] as const,mid=m.map(([y,h])=>({u:0,y,w:3.35,h}));wall(g,-b,b,y0,y1,mid,[10.95+F]);for(const h of mid)window(g,h)
   for(const s of [-1,1]){const p=(q:number,y:number,out=0):P=>[s*(b+1.1*q)+s*out*.7,y,z+d/2+o*(1-q)+out*.7],lay=(y0:number,y1:number,l:number,t:C,sh:number[],out=0,wear=0)=>{const q:[P,P,P,P]=s>0?[p(0,y0,out),p(1,y0,out),p(1,y1,out),p(0,y1,out)]:[p(1,y0,out),p(0,y0,out),p(0,y1,out),p(1,y1,out)];quad(q,l,t,sh,l===leaded?[[0,0],[1.1,0],[1.1,y1-y0],[0,y1-y0]]:[[0,y0],[L2,y0],[L2,y1],[0,y1]],[wear,wear,wear,wear])};if(shade){lay(y0,y1,L.plain,stone,[1,1,1,1]);continue}
    let last=y0;for(const [y,h] of m){lay(last,y,ashlar,stone,[1,1,.9,.9]);lay(y,y+h,leaded,[.11,h/10,chance(y,s)],[1,1,1,1],-.16,1);for(const q of [.06,.94]){const u=q*1.1/1.1,a=p(max(0,u-.08),y),c=p(min(1,u+.08),y);k.beam([(a[0]+c[0])/2,y,(a[2]+c[2])/2],[(a[0]+c[0])/2,y+h,(a[2]+c[2])/2],.2,ashlar,dressed)}last=y+h}lay(last,y1,ashlar,stone,[.9,.9,.7,.7])
    for(const y of [y0,10.95+F,y1-.3])k.beam(p(-.04,y+.15,.1),p(1,y+.15,.1),.3,ashlar,dressed,.3)}
   for(const y of [y0,10.95+F,y1-.3])bar(g,-b-.1,b+.1,y,y+.32,-.02,.18)
   const c=(r:number):P[]=>[[-b-1.1*r,0,z+d/2],[-b*r,0,z+d/2+o*r],[b*r,0,z+d/2+o*r],[b+1.1*r,0,z+d/2]];for(const [r0,h0,r1,h1,s] of [[.35,y0-1.0,.75,y0-.45,.5],[.75,y0-.45,1,y0+.02,.6]] as const){const A=c(r0),B=c(r1);for(let i=0;i<3;i++)quad([[A[i][0],h0,A[i][2]],[A[i+1][0],h0,A[i+1][2]],[B[i+1][0],h1,B[i+1][2]],[B[i][0],h1,B[i][2]]],ashlar,dressed,[s,s,s*1.3,s*1.3])}
   const R=c(1);quad([[R[0][0],y1,R[0][2]],[R[1][0],y1,R[1][2]],[R[2][0],y1,R[2][2]],[R[3][0],y1,R[3][2]]],L.plain,lead);parapet(g,-b,b,y1,.05,.9,2)}
  if(!shade){// The arch: round head cut out of the front, a deep vault, oak doors with a lattice of studs.
   const r=1.85,spring=F+3.15,n=near?14:6,deep=1.15,c=(i:number):[number,number]=>{const a=PI*(1-i/n);return [r*cos(a),spring+r*sin(a)*.99]}
   for(let i=0;i<n;i++){const [u0,v0]=c(i),[u1,v1]=c(i+1),t=F+5.0;quad([at(f,u0,v0,0),at(f,u1,v1,0),at(f,u1,t,0),at(f,u0,t,0)],ashlar,stone,[.9,.9,.85,.85],[[u0,v0],[u1,v1],[u1,t],[u0,t]]);quad([at(f,u0,v0,-deep),at(f,u1,v1,-deep),at(f,u1,v1,0),at(f,u0,v0,0)].reverse() as [P,P,P,P],ashlar,dressed,[.6,.6,.24,.24])
    quad([at(f,u0,v0,-.55),at(f,u1,v1,-.55),at(f,u1,F+.1,-.55),at(f,u0,F+.1,-.55)].reverse() as [P,P,P,P],L.boards,oak,[.75,.75,.62,.62])
    if(near){const o=(q:number,u:number,v:number)=>at(f,u*q,spring+(v-spring)*q,.12);quad([o(1,u0,v0),o(1,u1,v1),o(1.17,u1,v1),o(1.17,u0,v0)],ashlar,dressed,i===6||i===7?[1.08,1.08,1.08,1.08]:[.9,.9,1,1]);quad([o(1.17,u0,v0),o(1.17,u1,v1),at(f,u1*1.17,spring+(v1-spring)*1.17,0),at(f,u0*1.17,spring+(v0-spring)*1.17,0)],ashlar,dressed,[1,1,.7,.7])}}
   for(const s of [-1,1])quad((s<0?[at(f,-r,F,-deep),at(f,-r,F,0),at(f,-r,spring,0),at(f,-r,spring,-deep)]:[at(f,r,F,0),at(f,r,F,-deep),at(f,r,spring,-deep),at(f,r,spring,0)]).reverse() as [P,P,P,P],ashlar,dressed,[.4,.7,.7,.4])
   quad([at(f,-r,F+.02,.9),at(f,r,F+.02,.9),at(f,r,F+.02,-deep),at(f,-r,F+.02,-deep)],ashlar,dressed,[1,1,.5,.5])
   if(near){for(const u of [-1.72,-.88,-.06,.06,.88,1.72])bar(f,u-.05,u+.05,F+.1,F+3.1,-.55,-.47,oak,L.boards,.6);for(const y of [.35,1.25,2.15,3.05])bar(f,-1.8,1.8,F+y,F+y+.11,-.55,-.475,oak,L.boards,.6);for(const s of [-1,1])turned(s*.22,z+d/2-.44,[[0,F+1.42],[.07,F+1.45],[.07,F+1.55],[0,F+1.58]],8,L.plain,gilt)}
   // Paired columns on tall feet carry an entablature over it.
   for(const u of [-3.45,-2.55,2.55,3.45]){const [x,,q]=at(f,u,0,.55);block(x,F-.9,F+1.0,q,.72,.72,ashlar,dressed);turned(x,q,near?[[.34,F+1.0,.6],[.36,F+1.08],[.27,F+1.17,.7],[.265,F+1.3],[.27,F+2.4],[.225,F+4.55],[.23,F+4.62,.7],[.32,F+4.74],[.32,F+4.82,.6]]:[[.27,F+1],[.225,F+4.8]],near?14:6,ashlar,dressed)}
   bar(f,-4.0,4.0,F+4.82,F+5.25,-.02,.92);bar(f,-3.9,3.9,F+5.25,F+5.62,-.02,.86,stone);bar(f,-4.25,4.25,F+5.62,F+5.92,-.02,1.18,dressed,ashlar,.3)
   if(near)for(const u of [-3.9,-3.0,3.0,3.9]){const [x,,q]=at(f,u,0,.62);turned(x,q,[[.24,F+5.92,.7],[.20,F+6.1],[.05,F+7.5],[0,F+7.6]],4,ashlar,dressed,PI/4,true)}}
  for(const s of [-1,1])for(const e of [0,1]){const x=s*(w/2-.1),q=z+d/2-.1-e*(d-.5),r=1.4,rows:[number,number,number?][]=!near?[[r,-4],[r,top+2.5],[r+.24,top+2.6],[r+.24,top+2.8]].slice(0,shade?2:4) as [number,number][]:[[r+.16,-4],[r+.16,F+.55],[r,F+.7,.9],...[6.1+F,10.95+F,15.35+F,top-.4].flatMap(y=>[[r,y,.62],[r+.20,y+.10,.8],[r+.20,y+.32],[r,y+.42,.8]] as [number,number,number][]),[r,top+2.2,.6],[r+.24,top+2.5],[r+.24,top+2.8]];turned(x,q,rows,near?14:shade?4:7,ashlar,stone)
   if(!shade&&!e)for(const y of [2.2,8.4,13.0,17.6])for(const a of near?[0,s*.95]:[0]){const c=cos(a),n=sin(a),R=r+.012,p=(u:number,v:number,o=0):P=>[x+(R+o)*n+u*c,F+y+v,q+(R+o)*c-u*n];quad([p(-.20,0),p(.20,0),p(.20,1.5),p(-.20,1.5)],L.plain,[.020,.022,.026]);if(near)for(const [u0,u1,v0,v1] of [[-.32,-.19,-.1,1.62],[.19,.32,-.1,1.62],[-.32,.32,1.5,1.66],[-.36,.36,-.14,0]] as const)quad([p(u0,v0,.05),p(u1,v0,.05),p(u1,v1,.05),p(u0,v1,.05)],ashlar,dressed)}
   cap(x,q,top+2.8,1.42,4.2)}
 }
 // Chimneys: columns in pairs and threes, each group under one beam.
 for(let j=0;j<9;j++)for(const b of [-1,1]){const x=-W/2+7+(W-14)*j/8,z=b*(D/2-7-2.5*(j%2)),m=j%3===1?3:2,g=1.22,y=H+(j%2?1.4:.6);if(b>0&&j===4)continue
  if(!shade)block(x,H-.2,y+1.5,z,m*g+.5,1.6,ashlar,stone);for(let i=0;i<m;i++){const c=x+(i-(m-1)/2)*g;turned(c,z,near?[[.50,y+1.5,.7],[.50,y+1.68],[.42,y+1.78,.75],[.41,y+3.2],[.355,y+5.95,.8],[.47,y+6.1],[.47,y+6.2]]:[[.43,shade?H:y+1.5],[.36,y+6.2]],near?9:shade?3:5,ashlar,dressed)}
  if(near)block(x,y+6.2,y+6.62,z,m*g+.08,1.12,ashlar,dressed);block(x,y+(near?6.62:6.2),y+6.84,z,m*g+.42,1.42,ashlar,dressed);if(near)for(let i=0;i<m;i++)turned(x+(i-(m-1)/2)*g,z,[[.24,y+6.84],[.20,y+7.4],[.10,y+7.4,.2]],6,L.plain,[.22,.105,.062])}
 // The clock tower over the court with its spire.
 {const y=H+7;for(let s=0;s<4;s++){const f=front([0,3,0,-3][s],[3,0,-3,0][s],s);wall(f,-3,3,H-1,y,[],[H+3.2]);if(shade)continue;bar(f,-3.1,3.1,H+3.2,H+3.5,-.02,.22);bar(f,-3.3,3.3,y-.35,y,-.02,.42,dressed,ashlar,.35);const c=at(f,0,H+5.1,.06);for(let i=0;i<(near?20:10);i++){const n=near?20:10,a=i/n*2*PI,b=(i+1)/n*2*PI,p=(r:number,w:number,o=0):P=>{const q=at(f,r*sin(w),H+5.1+r*cos(w),.06+o);return q};k.tri(c,p(1.15,b),p(1.15,a),L.plain,[.020,.045,.110]);quad([p(1.15,a),p(1.15,b),p(1.32,b),p(1.32,a)].reverse() as [P,P,P,P],L.plain,gilt)}
   if(near)for(const [a,r] of [[.62,.62],[2.75,.95]]){const p=(q:number,w:number):P=>at(f,q*sin(a)+w*cos(a),H+5.1+q*cos(a)-w*sin(a),.10);quad([p(-.12,.05),p(-.12,-.05),p(r,-.02),p(r,.02)].reverse() as [P,P,P,P],L.plain,gilt)}}
  turned(0,0,[[4.6,y,.8],[4.6,y+.25],[3.5,y+.5,.7],[3.35,y+1.1],[.14,y+11]],4,ashlar,dressed,PI/4,true);for(const a of [-1,1])for(const b of [-1,1])turned(a*2.9,b*2.9,[[.42,y+.2],[.34,y+.7],[.05,y+3.1],[0,y+3.2]],4,ashlar,dressed,PI/4,true);if(!shade)turned(0,0,[[.05,y+10.9],[.24,y+11.15],[.24,y+11.35],[.03,y+11.6],[.03,y+13]],near?8:4,L.plain,gilt)}
 // Before the front a court of gravel on a low wall, a balustrade with urns, steps down to the park, and clipped yews.
 {const y=F-.14,z1=29.6,half=26,f=front(0,z1,0),gate=3.1;quad([[-half,y,zf],[half,y,zf],[half,y,z1],[-half,y,z1]],L.plain,gravel,[.82,.82,1,1])
  if(shade)return
  for(const s of [-1,1]){const a=s<0?-half:gate,b=s<0?-gate:half;wall(f,a,b,-3.6,y,[]);bar(f,a,b,y-.22,y+.06,-.4,.10);parapet(f,a+.25,b-.25,y+.06,.0,.92,3.8);const g=front(s*half,(zf+4+z1)/2,s>0?1:3),e=(z1-zf-4)/2;wall(front(s*half,(zf+z1)/2,s>0?1:3),-(z1-zf)/2,(z1-zf)/2,-3.6,y,[]);parapet(g,-e,e,y+.06,0,.92,3)
   for(let i=0;i<3;i++){const x=s*[10.3,14.1,24.6][i],q=[25.2,25.2,25.6][i];turned(x,q,near?[[.10,y],[.70,y+.12,.5],[.82,y+.45,.8],[.72,y+1.1],[.52,y+1.9],[.30,y+2.6],[.10,y+3.05],[0,y+3.1]]:[[.75,y],[.80,y+.5],[.1,y+3.1]],near?12:6,L.hedge,yew)}
   if(near)for(const x of [gate-.02,gate+4.5]){const [p,,q]=at(f,s*(x+.35),0,-.15),t=y+1.1;block(p,y,t,q,.62,.62,ashlar,dressed);turned(p,q,[[.22,t,.7],[.12,t+.12],[.14,t+.2],[.34,t+.42],[.40,t+.72],[.42,t+.80],[.36,t+.82,.4],[0,t+.72,.2]],12,ashlar,dressed)}}
  // Flights of steps between cheeks of stone.
  const n=near?15:5,drop=2.55;for(let i=0;i<n;i++){const h=y-drop*(i+1)/n,z=z1+4.6*i/n;bar(front(0,z,0),-gate,gate,h-.4,h+drop/n-.0,-.05,.0,dressed,ashlar,.6,false);quad([[-gate,h,z+4.6/n],[gate,h,z+4.6/n],[gate,h,z],[-gate,h,z]],ashlar,dressed,[1,1,.8,.8])}
  for(const s of [-1,1]){const x=s*(gate+.25);for(const e of [1,3]){const o=x+(e===1?.25:-.25),q:[P,P,P,P]=e===1?[[o,-3.4,z1+4.9],[o,-3.4,z1],[o,y+.25,z1],[o,y-drop+.25,z1+4.9]]:[[o,-3.4,z1],[o,-3.4,z1+4.9],[o,y-drop+.25,z1+4.9],[o,y+.25,z1]];quad(q,ashlar,stone)}quad([[x-.32,y-drop+.25,z1+4.9],[x+.32,y-drop+.25,z1+4.9],[x+.32,y+.25,z1],[x-.32,y+.25,z1]],ashlar,dressed);block(x,-3.4,y-drop+.75,z1+5.1,.7,.7,ashlar,dressed);if(near)turned(x,z1+5.1,[[.12,y-drop+.75],[.16,y-drop+.85],[.36,y-drop+1.15],[.34,y-drop+1.4],[0,y-drop+1.62]],10,ashlar,dressed)}
 }
}

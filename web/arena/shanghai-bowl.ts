// The bowl of the centre in Shanghai: grey concrete on three sides with ways out cut into it, terraces with laid tables on the
// fourth, a walk behind glass on top of it all. Measures from photographs and an aerial picture (arenas/real/shanghai/venue.md).
import {group} from '../mesh'
import {along,type P3} from './body'
import {clear} from './parts'
import type {Stage} from './real/stage'
import {Tiers} from './real/tiers'
import {four,front,long as over,rear,run,type Boards} from './shanghai-boards'
import {paint} from './surfaces'

const {PI,sin,floor,max,min,round}=Math
const hash=(a:number,b=0,c=0)=>{const s=sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return s-floor(s)}
// The middle of the sand lies here: the ring is 60 by 90 m and its gate end stands where every ring has it.
export const middle=15
export const tread=.83,rise=.485,rows=15,foot=1.3
export const deck=()=>paint('concrete',0x90979d),riser=()=>paint('concrete',0x9ca3aa),pale=()=>paint('concrete',0xacb2b7),cheek=()=>paint('concrete',0xa0a5a9),wall=()=>paint('steel',0x7b8088),dim=()=>paint('steel',0x5b5d5f),dark=()=>paint('render',0x17181a),rail=()=>paint('steel',0x23262a),clay=()=>paint('render',0x9a4a34)
// A way out: its middle, its width and the rows it takes.
export type Way={x:number,w:number,from:number,to:number,open?:boolean,n?:number}
export type Block={
 // Ends, middles of the steps between the seats, ways out. `short` lets the lower rows begin later on one side: [x, row].
 // `lean` moves the two ends by so much a row, `bare` leaves the cheek away where two blocks meet.
 x0:number,x1:number,steps:readonly number[],ways:readonly Way[],short?:readonly [number,number],cut?:Way,lean?:readonly [number,number],bare?:-1|1,
 full:(x:number,row:number)=>number,side:number
}
const at=(j:number)=>({y:foot+j*rise,z:-.34-j*tread})
export const top={y:foot+rows*rise,z:-.34-rows*tread}
// The front of a side: a dark foot that lies back, a thick grey band over it, a rail of black tube.
export function face(t:Tiers,q:Boards,x0:number,x1:number,o:{side:number,rail?:boolean,wave?:boolean}){
 const {b,low}=t;b.quad(dim(),[x0,0,-.16],[x1,0,-.16],[x1,.5,-.16],[x0,.5,-.16],[1,0,0])
 b.quad(wall(),[x0,.5,0],[x1,.5,0],[x1,1.78,0],[x0,1.78,0],[1,0,0]);b.quad(wall(),[x1,.5,0],[x0,.5,0],[x0,.5,-.16],[x1,.5,-.16],[1,0,0]);b.quad(pale(),[x0,1.78,0],[x1,1.78,0],[x1,1.78,-.2],[x0,1.78,-.2],[1,0,0]);b.quad(wall(),[x1,foot,-.2],[x0,foot,-.2],[x0,1.78,-.2],[x1,1.78,-.2],[1,0,0])
 for(const s of [-1,1]){const x=s<0?x0:x1,Q:P3[]=[[x,0,0],[x,0,-.6],[x,1.78,-.6],[x,1.78,0]];s>0?b.quad(wall(),Q[0],Q[1],Q[2],Q[3]):b.quad(wall(),Q[1],Q[0],Q[3],Q[2])}
 if(o.rail!==false){const n=max(1,round((x1-x0)/1.9));for(const y of [2.05,2.34])b.pipe(rail(),[[x0,y,-.1],[x1,y,-.1]],.019,low?3:5);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;b.pipe(rail(),[[x,1.78,-.1],[x,2.34,-.1]],.017,low?3:4)}}
 front(t,q,x0+.05,x1-.05,o.side,!!o.wave)
}
export function seats(t:Tiers,q:Boards,o:Block){
 const {b,low,r}=t,{x0,x1,steps,ways}=o,wide=1.24,pitch=.53,gaps=o.cut?[...ways,o.cut]:ways
 const [l0,l1]=o.lean??[0,0],from=(j:number)=>o.short&&j<o.short[1]&&o.short[0]<0?-o.short[0]:x0+j*l0,to=(j:number)=>o.short&&j<o.short[1]&&o.short[0]>0?o.short[0]:x1+j*l1
 for(let j=0;j<rows;j++){
  const {y,z}=at(j);let part:[number,number][]=[[from(j),to(j)]];for(const c of gaps)if(j>=c.from&&j<=c.to)part=part.flatMap(([p,e])=>c.x+c.w/2<=p||c.x-c.w/2>=e?[[p,e]]:[[p,c.x-c.w/2],[c.x+c.w/2,e]].filter(([m,k])=>k-m>.05) as [number,number][])
  for(const [p,e] of part){const m=low?1:max(1,round((e-p)/9));for(let i=0;i<m;i++){const a=p+(e-p)*i/m,c=p+(e-p)*(i+1)/m,k=.9+.2*hash(a,j,o.side);if(!low)b.hue=[k,k,k];b.quad(deck(),[a,y,z],[c,y,z],[c,y,z-tread],[a,y,z-tread],[1,0,0]);b.quad(riser(),[a,y-rise,z],[c,y-rise,z],[c,y,z],[a,y,z],[1,0,0])}b.hue=undefined}
  // Steps: half a riser between two rows, paler than the rest from all the feet, a dark strip at the edge.
  for(const x of steps){if(x<from(j)||x>to(j)||gaps.some(c=>j>=c.from&&j<=c.to&&Math.abs(x-c.x)<c.w/2+.2))continue
   b.quad(pale(),[x-wide/2,y+.012,z+.01],[x+wide/2,y+.012,z+.01],[x+wide/2,y+.012,z-tread/2],[x-wide/2,y+.012,z-tread/2],[1,0,0]);b.slab(pale(),x,y+rise/4,z-tread*.75,wide,rise/2,tread/2,'bk',[1,0,0]);b.quad(pale(),[x-wide/2,y-rise/2,z+.012],[x+wide/2,y-rise/2,z+.012],[x+wide/2,y+.012,z+.012],[x-wide/2,y+.012,z+.012],[1,0,0])
   if(!low)for(const [Y,Z] of [[y+.018,z],[y+rise/2+.006,z-tread/2]])b.quad(rail(),[x-wide/2,Y,Z],[x+wide/2,Y,Z],[x+wide/2,Y,Z-.05],[x-wide/2,Y,Z-.05],[1,0,0])}
  // Seats: free ones stand folded up, and a party never fills a row to the end.
  const cut=[...steps.flatMap(x=>[x-wide/2,x+wide/2]),from(j)+.12,to(j)-.12].filter(x=>x>=from(j)&&x<=to(j)).sort((a,c)=>a-c)
  for(let i=1;i<cut.length;i++){const l=cut[i-1],e=cut[i];if(steps.some(x=>Math.abs((l+e)/2-x)<.1)||e-l<.6)continue
   const n=floor((e-l)/pitch),c=(l+e)/2;let here=r()<o.full(c,j),left=1+floor(r()*3)
   for(let s=0;s<n;s++){const x=c+(s-(n-1)/2)*pitch;if(gaps.some(c=>j>=c.from-(c===o.cut?0:1)&&j<=c.to&&Math.abs(x-c.x)<c.w/2+.42))continue
    if(--left<0){left=floor(r()*3.6);here=r()<o.full(x,j)}
    const own=.94+.1*hash(x,j),tint=(round(0x98*own)<<16)|(round(0xa1*own)<<8)|round(0xaa*own)
    if(here){t.person(x,y,z-.42,true);if(!low)t.seat(x,y,z-.58,tint,.55)}else t.seat(x,y,z-.52,tint,.86+.14*j/rows)}}
 }
 for(const c of ways)way(t,q,c)
 // The ends: a cheek of concrete that climbs with the seats.
 for(const s of [-1,1] as const){if(o.bare===s)continue
  const j0=o.short&&o.short[0]*s>0?o.short[1]:0,x=s<0?from(j0):to(j0),X=s<0?from(rows):to(rows),a=at(j0),Q:P3[]=[[x,a.y-(j0?1.2:1.3),a.z+.3],[X,a.y-(j0?1.2:1.3),top.z],[X,top.y+.55,top.z],[x,a.y+.55,a.z+.3]],w=s*.22;
  s>0?b.quad(cheek(),...shift(Q,w)):b.quad(cheek(),...flip(shift(Q,w)));s>0?b.quad(cheek(),...flip(shift(Q,0))):b.quad(cheek(),...shift(Q,0));b.quad(pale(),...(s>0?[[x,a.y+.55,a.z+.3],[x+w,a.y+.55,a.z+.3],[X+w,top.y+.55,top.z],[X,top.y+.55,top.z]]:[[x+w,a.y+.55,a.z+.3],[x,a.y+.55,a.z+.3],[X,top.y+.55,top.z],[X+w,top.y+.55,top.z]]) as [P3,P3,P3,P3])
  b.pipe(rail(),[[x+w/2,a.y+1.05,a.z+.2],[X+w/2,top.y+1.05,top.z+.1]],.02,low?3:5);for(let i=0;i<=6;i++){const p=along([x+w/2,a.y+.5,a.z+.2],[X+w/2,top.y+.5,top.z+.1],i/6);b.pipe(rail(),[p,[p[0],p[1]+.55,p[2]]],.017,low?3:4)}}
}
const shift=(q:P3[],d:number)=>q.map(p=>[p[0]+d,p[1],p[2]]) as unknown as [P3,P3,P3,P3],flip=(q:readonly P3[])=>[q[1],q[0],q[3],q[2]] as [P3,P3,P3,P3]
const inner=()=>paint('concrete',0x6d7175)
// Two cheeks that sink into the seats, a wall at the back with a door in it, over the door the number on white.
function way(t:Tiers,q:Boards,c:Way){
 const {b,low}=t,a=at(c.from),e=at(c.to+1),l=c.x-c.w/2,r=c.x+c.w/2,y=a.y-.02,z0=a.z+.1,z1=e.z,H=e.y+.45,d=c.w>2.6?1.7:c.w-.3
 b.quad(deck(),[l,y,z0],[r,y,z0],[r,y,z1-3],[l,y,z1-3],[1,0,0])
 for(const s of [-1,1]){const x=s<0?l:r,w=s*.2,Q:P3[]=[[x,y,z0],[x,y,z1],[x,H,z1],[x,a.y+.2,z0]];s<0?b.quad(inner(),...shift(Q,0)):b.quad(inner(),...flip(shift(Q,0)));s<0?b.quad(cheek(),...flip(shift(Q,w))):b.quad(cheek(),...shift(Q,w))
  b.quad(pale(),...(s>0?[[x,a.y+.2,z0],[x+w,a.y+.2,z0],[x+w,H,z1],[x,H,z1]]:[[x+w,a.y+.2,z0],[x,a.y+.2,z0],[x,H,z1],[x+w,H,z1]]) as [P3,P3,P3,P3]);b.quad(cheek(),...(s>0?[[x,y,z0],[x+w,y,z0],[x+w,a.y+.2,z0],[x,a.y+.2,z0]]:[[x+w,y,z0],[x,y,z0],[x,a.y+.2,z0],[x+w,a.y+.2,z0]]) as [P3,P3,P3,P3])
  {const X=x+w/2,f=(v:number):P3[]=>[[X,a.y+.2+v,z0-.05],[X,H+v,z1]];b.pipe(rail(),f(.85),.02,low?3:5);for(let i=0;i<=3;i++){const p=along(f(0)[0],f(0)[1],i/3);b.pipe(rail(),[p,[p[0],p[1]+.85,p[2]]],.018,low?3:4)}}}
 for(const v of [.45,.9])b.pipe(rail(),[[l,H+v,z1-.1],[r,H+v,z1-.1]],.02,low?3:5);b.pipe(rail(),[[c.x,H,z1-.1],[c.x,H+.9,z1-.1]],.018,low?3:4)
 // Through the narrow ones one looks into the daylight behind the building.
 const h=min(2.25,H-y-.5);for(const [p,k] of [[l,c.x-d/2],[c.x+d/2,r]])b.quad(wall(),[p,y,z1],[k,y,z1],[k,H,z1],[p,H,z1]);b.quad(wall(),[c.x-d/2,y+h,z1],[c.x+d/2,y+h,z1],[c.x+d/2,H,z1],[c.x-d/2,H,z1])
 b.quad(pale(),[l,H,z1],[r,H,z1],[r,H,z1-.25],[l,H,z1-.25],[1,0,0]);if(!c.open)b.quad(dark(),[c.x-d/2,y,z1-2.6],[c.x+d/2,y,z1-2.6],[c.x+d/2,y+h,z1-2.6],[c.x-d/2,y+h,z1-2.6])
 for(const s of [-1,1]){const x=c.x+s*d/2,Q:P3[]=[[x,y,z1],[x,y,z1-2.6],[x,y+h,z1-2.6],[x,y+h,z1]];s<0?b.quad(dim(),Q[0],Q[1],Q[2],Q[3]):b.quad(dim(),Q[1],Q[0],Q[3],Q[2])}
 if(c.n!==undefined){const w=1.35,k=.62,Y=y+h+.12;q.print.quad(...([[c.x-w/2,Y,z1+.03],[c.x+w/2,Y,z1+.03],[c.x+w/2,Y+k,z1+.03],[c.x-w/2,Y+k,z1+.03]] as P3[]).map(p=>t.world(p)) as [P3,P3,P3,P3],q.tag(c.n))}
}
// The walk behind the last row and the wall at its back: glass between thin posts over a parapet, piers and hung cloths in between,
// the open park behind.
export type Bay={x0:number,x1:number,kind:'glass'|'pier'|'cloth'|'open'|'room'|'lounge'|'terrace',h?:number}
export function walk(t:Tiers,q:Boards,x0:number,x1:number,bays:readonly Bay[],o:{z?:number,y?:number,head?:number,h?:number,deep?:number,wide?:boolean}={}){
 const {b,low}=t,deep=o.deep??2.5,z=(o.z??top.z)-deep,y=o.y??top.y,head=o.head??14.1,h=o.h??1.3,Y=y+h
 b.quad(deck(),[x0,y,z+deep],[x1,y,z+deep],[x1,y,z],[x0,y,z],[1,0,0]);b.quad(riser(),[x0,y-rise,z+deep],[x1,y-rise,z+deep],[x1,y,z+deep],[x0,y,z+deep],[1,0,0])
 b.quad(wall(),[x0,y-.6,z],[x1,y-.6,z],[x1,Y,z],[x0,Y,z],[1,0,0]);b.quad(pale(),[x0,Y,z],[x1,Y,z],[x1,Y,z-.3],[x0,Y,z-.3],[1,0,0]);b.quad(deck(),[x0,y,z-.3],[x1,y,z-.3],[x1,y,z-5.6],[x0,y,z-5.6],[1,0,0]);b.quad(wall(),[x1,y,z-.3],[x0,y,z-.3],[x0,Y,z-.3],[x1,Y,z-.3],[1,0,0])
 // The ceiling over the walk is pale, and thin lamps lie in it.
 b.quad(paint('render',0x9a948b),[x1,head,z],[x0,head,z],[x0,head,z-5.6],[x1,head,z-5.6],[1,0,0])
 const glass=group(t.root),panes=group(t.root),j0=x0+x1
 for(const {x0:p,x1:e,kind,h:own} of bays){const m=(p+e)/2,w=e-p,Z=z-.14
  // Here the parapet goes up higher than along the rest.
  if(own){b.quad(wall(),[p,Y,z],[e,Y,z],[e,y+own,z],[p,y+own,z],[1,0,0]);b.quad(pale(),[p,y+own,z],[e,y+own,z],[e,y+own,z-.3],[p,y+own,z-.3],[1,0,0]);for(const s of [-1,1]){const x=s<0?p:e,Q:P3[]=[[x,Y,z],[x,Y,z-.3],[x,y+own,z-.3],[x,y+own,z]];s>0?b.quad(wall(),Q[0],Q[1],Q[2],Q[3]):b.quad(wall(),Q[1],Q[0],Q[3],Q[2])}}
  if(kind==='pier'){b.slab(wall(),m,(y+head)/2,Z,w,head-y,.8,'tbk');continue}
  if(kind==='cloth'){b.quad(dim(),[p,Y,Z-.1],[e,Y,Z-.1],[e,head,Z-.1],[p,head,Z-.1]);rear(t,q,p,e,Y-.1,head-.15,Z,o.wide);continue}
  // A room under the roof: by day nothing is seen of it but the frames, a strip of lamps and whoever stands near the glass.
  if(kind==='room'){const B=Z-4.2;const back=paint('render',0x726b61);b.quad(back,[p,y,B],[e,y,B],[e,head,B],[p,head,B]);b.quad(dark(),[p,y,B],[p,y,Z],[p,head,Z],[p,head,B]);b.quad(dark(),[e,y,Z],[e,y,B],[e,head,B],[e,head,Z]);b.quad(dark(),[e,head-.02,Z],[p,head-.02,Z],[p,head-.02,B],[e,head-.02,B],[1,0,0])
   if(!low)for(let x=p+1.4;x<e-1;x+=2.6+2*hash(x,j0)){const k=hash(x,3);if(k<.45)b.slab(paint('render',0x55524d),x,y+1.1,B+.12,.95,2.2,.1,'');else if(k<.7)b.slab(paint('timber',0x4a3a2c),x,y+.95,B+.5,1.7,1.05,.6,'b');if(k>.3)t.person(x+.8,y,Z-1.2-1.6*k,false);
    // Posters on the wall, a pot with a tall plant before every third pane, a strip of daylight tubes under the ceiling.
    if(k>.55)b.quad(paint('render',[0xc8ccd0,0x8fa3ba,0xb8a68c][floor(k*29)%3]),[x-1.2,y+1.0,B+.03],[x+.1,y+1.0,B+.03],[x+.1,y+2.6,B+.03],[x-1.2,y+2.6,B+.03],[1,0,0])}
   if(!low&&!q.evening){b.hue=[5,5.1,5.2];for(let x=p+1.1;x<e-1.6;x+=2.9)b.quad(paint('render',0xf4f4f0),[x+1.5,head-.09,Z-1.6],[x,head-.09,Z-1.6],[x,head-.09,Z-1.74],[x+1.5,head-.09,Z-1.74],[1,0,0]);b.hue=undefined}}
  // A terrace: a low pane on the parapet, the glass of the house set back behind it.
  if(kind==='terrace'){b.quad(paint('glass',0x232b31),[p,Y-.6,Z-4.4],[e,Y-.6,Z-4.4],[e,head,Z-4.4],[p,head,Z-4.4]);b.slab(rail(),m,Y+1.05,Z,w,.05,.07,'');clear(panes,m,Y+.52,Z,w,.96);if(q.evening)q.glow.lamps(t.world([p,head-.10,Z-1.3]),t.world([e,head-.10,Z-1.3]),2.6,1.6);continue}
  if(q.evening&&kind!=='open'){const guests=o.y!==undefined,B=kind==='room'?Z-4.1:Z-3.4,k=guests?.42:kind==='room'?1.4:kind==='lounge'?2.3:.7;q.glow.wall(t.world([p,Y-.7,B]),t.world([e,Y-.7,B]),head-Y+.6,k,{dark:guests?.12:.4});q.glow.lamps(t.world([p,head-.10,Z-1.3]),t.world([e,head-.10,Z-1.3]),1.9);if(guests){q.glow.lamps(t.world([p,head-.12,Z-2.6]),t.world([e,head-.12,Z-2.6]),2.3);if(w>20)for(const [u,k] of [[-6.2,.7],[1.1,1.6],[2.3,1.3],[8.4,.6]])mirrored(t,q,m+u,Y+.62,Z+.08,k)}}
  const n=max(1,round(w/(low?3.6:1.45)))
  for(let i=0;i<=n;i++)b.slab(rail(),p+w*i/n,(Y+head)/2-.3,Z,.055,head-Y+.7,.12,'tb')
  b.slab(rail(),m,head-.62,Z,w,.09,.1,'');if(kind==='glass'||kind==='lounge')clear(panes,m,(Y+head)/2-.3,Z,w,head-Y-.4)
   }
 // Whoever walks behind the last row or leans on the parapet.
 for(let i=0;i<(x1-x0)/4.5;i++){const x=x0+1+(x1-x0-2)*hash(i,x0,3);if(hash(i,x1)<.6)t.person(x,y,z+.5+max(0,deep-1.2)*hash(i,7),false)}
 return {glass,panes}
}
// A frame of floods in a pane: seven lamps, each half as large as it is, since the light has twice the way. A little askew, as no pane hangs true.
function mirrored(t:Tiers,q:Boards,x:number,y:number,z:number,k:number){for(let i=0;i<7;i++){const row=i<4?1:0,u=x+(row?i-1.5:i-5)*.40,v=y+row*.40+.02*(hash(x,i)-.5)+.03*(u-x);q.glow.spark(t.world([u-.13,v,z]),t.world([u+.13,v,z]),.27,k*(2.6+2.6*hash(x,i)))}}
// The lounge over the way in: a room of glass that stands on the twelfth row. Under it a line of clay, a parapet with a cloth, over it the pale
// ceiling of the roof. In its glass one sees the lamps of the other side (505).
export function lounge(t:Tiers,q:Boards,x0:number,x1:number){
 const {b,low}=t,a=at(11),z=a.z-tread-1.0,y=a.y,Y=9.9,head=13.35,B=top.z-2.6,w=x1-x0,m=(x0+x1)/2,panes=group(t.root),f=9.0
 b.quad(deck(),[x0,y,a.z-tread],[x1,y,a.z-tread],[x1,y,z-2],[x0,y,z-2],[1,0,0]);b.quad(dark(),[x0,y,z-1.4],[x1,y,z-1.4],[x1,8,z-1.4],[x0,8,z-1.4]);b.quad(dim(),[x1,7.8,z],[x0,7.8,z],[x0,7.8,z-2],[x1,7.8,z-2],[1,0,0])
 b.quad(clay(),[x0,7.8,z],[x1,7.8,z],[x1,8.12,z],[x0,8.12,z],[1,0,0]);b.quad(cheek(),[x0,8.12,z],[x1,8.12,z],[x1,Y,z],[x0,Y,z],[1,0,0]);b.quad(pale(),[x0,Y,z],[x1,Y,z],[x1,Y,z-.3],[x0,Y,z-.3],[1,0,0]);q.print.quad(...four(t,x0+.12,x1-.12,8.24,Y-.06,z+.04),q.one('long',1100,62,over))
 b.quad(wall(),[x0,head,z],[x1,head,z],[x1,14.4,z],[x0,14.4,z],[1,0,0]);b.quad(paint('render',0x9a948b),[x1,head,z],[x0,head,z],[x0,head,B],[x1,head,B],[1,0,0]);b.quad(paint('timber',0x5f5347),[x0,f,z],[x1,f,z],[x1,f,B],[x0,f,B],[1,0,0]);b.quad(paint('render',0x4b4c50),[x0,f,B],[x1,f,B],[x1,head,B],[x0,head,B],[1,0,0])
 for(const s of [-1,1]){const x=s<0?x0:x1,Q:P3[]=[[x,y,z],[x,y,top.z-2.4],[x,14.4,top.z-2.4],[x,14.4,z]];s>0?b.quad(cheek(),Q[0],Q[1],Q[2],Q[3]):b.quad(cheek(),Q[1],Q[0],Q[3],Q[2]);s>0?b.quad(dark(),Q[1],Q[0],Q[3],Q[2]):b.quad(dark(),Q[0],Q[1],Q[2],Q[3])}
 const n=max(1,round(w/(low?3.6:1.45)));for(let i=0;i<=n;i++)b.slab(rail(),x0+w*i/n,(Y+head)/2,z-.12,.055,head-Y,.12,'');clear(panes,m,(Y+head)/2,z-.12,w,head-Y-.05)
 // Low tables, a counter at the back, whoever has come up for a drink.
 if(!low)for(let x=x0+1.2;x<x1-1;x+=1.7+1.6*hash(x,7)){const k=hash(x,3);if(k<.4)b.slab(paint('timber',0x3d3028),x,f+.55,B+.6,1.9,1.1,.6,'b');else if(k<.7)b.slab(paint('canvas',0xa9adb4),x,f+.37,z-1.9,.8,.74,.8,'b');if(k>.25)t.person(x+.5,f,z-.7-2.2*hash(x,11),false)}
 if(q.evening){q.glow.wall(t.world([x0,f,B+.1]),t.world([x1,f,B+.1]),head-f,.34,{room:4.4,dark:.15,foot:.5,tone:[.25,.24,.235]});for(const d of [1,2.2,3.4])q.glow.lamps(t.world([x0,head-.08,z-d]),t.world([x1,head-.08,z-d]),2.1,2.1)
  for(const [u,k] of [[-3.1,.8],[.9,1.7],[1.9,1.4],[7.7,1.2],[14.2,.6]])mirrored(t,q,u,10.62,z-.02,k)}
}
// The guest side: eight broad terraces. Before each a pane of glass with a printed film, white covers over the backs of the chairs
// behind it, a row of laid tables, guests on the far side of them (photo 416). The front runs straight for 69 m and then bends into
// the ring at both ends, where only six terraces go round (photos 531, 533, 535 and 605, solved together).
export const terrace={tread:1.7,rise:.93,rows:8,foot:1.42}
const long=34.3,depth=(j:number)=>.34+j*terrace.tread,level=(j:number)=>terrace.foot+j*terrace.rise
// The bend: its middle, the way from there to the front, three straight pieces.
const bend={x:17.3,r:12.7,turn:.82,parts:3,rows:6},step=bend.turn/bend.parts,flat=bend.r*Math.cos(step/2),half=(d:number)=>(flat+d)*Math.tan(step/2)
// Stairs: middle, width, first and last terrace they climb from. The two high ways in lie behind a stair of their own and between
// two narrow ones.
type Stair={x:number,w:number,from:number,to:number}
const high=[-14.7,14.7],stairs:readonly Stair[]=[...[-33.5,-.4,33.5].map(x=>({x,w:1.3,from:0,to:7})),...high.flatMap(x=>[{x,w:2,from:0,to:3},{x:x-1.9,w:1.1,from:4,to:7},{x:x+1.9,w:1.1,from:4,to:7}])]
// What is left of a terrace for tables, between x0 and x1.
const between=(x0:number,x1:number,cut:readonly (readonly [number,number])[])=>{let part:[number,number][]=[[x0,x1]];for(const [a,c] of cut)part=part.flatMap(([p,e])=>c<=p||a>=e?[[p,e]]:[[p,a],[c,e]] as [number,number][]);return part.filter(([p,e])=>e-p>1.9)}
const stretches=(j:number)=>between(-long+.4,long-.4,[...stairs.filter(s=>j>=s.from&&j<=s.to).map(s=>[s.x-s.w/2-.25,s.x+s.w/2+.25] as const),...(j>3?high.map(x=>[x-1.35,x+1.35] as const):[])])
const round_=(i:number,j:number,k:number):[number,number][]=>{const h=half(depth(j));return i?between(-h+(i===2&&k<0?1.4:.2),h-(i===2&&k>0?1.4:.2),[]):j>3?between(-h+.25,h-.25,[]):[]}
const frame=(i:number,k:number)=>{const a=(i+.5)*step;return {x:bend.x+flat*Math.cos(a),z:middle+k*(long+flat*sin(a)),yaw:-PI/2-k*a}}
// How high they hang: by day under the head of the low glass, in the evening under that of the tall one.
export const rim_=(evening:boolean)=>evening?.62:.34
// White boxes with flowers hang on the rail of the glass, by twos and threes and not before every table. In the frame of the bank.
const hung=(j:number,l:number,e:number,up=.34):P3[]=>{const out:P3[]=[];if(j)for(let x=l+1.2+3*hash(j,l);x<e-(e-l<8?1:2.6);x+=4.0+5*hash(x,j)){const n=1+floor(.35+hash(j,x)*2.4);for(let i=0;i<n;i++)if(x+i*1.02<e-.5)out.push([x+i*1.02,level(j)+up+.012*(hash(x,i)-.5),.10-depth(j)])}return out}
// All of them in the world, and which way they lie, for the flowers.
export function boxes(up:number){
 const out:(readonly [number,number,number,number])[]=[],put=(f:{x:number,z:number,yaw:number},[u,y,v]:P3)=>{const c=Math.cos(f.yaw),s=sin(f.yaw);out.push([f.x+c*u+s*v,f.z-s*u+c*v,y,f.yaw+PI])}
 for(let j=1;j<terrace.rows;j++){for(const [l,e] of stretches(j))for(const p of hung(j,l,e,up))put({x:30,z:middle,yaw:-PI/2},p);for(const k of [-1,1])for(let i=0;i<(j<bend.rows?3:1);i++)for(const [l,e] of round_(i,j,k))for(const p of hung(j,l,e,up))put(frame(i,k),p)}
 return out
}
// A chair under a white cover that hangs to the floor: a round back, a seat. side 1 looks at the ring, -1 stands with its back to it.
function covered(b:Tiers['b'],m:ReturnType<typeof paint>,x:number,y:number,z:number,side:1|-1,low:boolean){
 const w=.215,h=y+.80,k=.93+.12*hash(x,z),P=(u:number,v:number,o:number):P3=>[x+u,v,z+side*o];b.hue=[k,k,k*1.01]
 const arc:readonly (readonly [number,number])[]=low?[[w,h+.06],[0,h+.22],[-w,h+.06]]:[[w,h],[w*.86,h+.13],[w*.48,h+.205],[0,h+.225],[-w*.48,h+.205],[-w*.86,h+.13],[-w,h]]
 for(const [o,f] of [[.03,1],[-.03,-1]] as const){const q=f*side>0;q?b.quad(m,P(-w*1.08,y,o),P(w*1.08,y,o),P(w,h,o),P(-w,h,o)):b.quad(m,P(w*1.08,y,o),P(-w*1.08,y,o),P(-w,h,o),P(w,h,o));for(let i=0;i<arc.length-1;i+=2){const [c,d,e]=[arc[i],arc[i+1],arc[i+2]??arc[i+1]],mid=P(0,h,o);q?b.quad(m,mid,P(...c,o),P(...d,o),P(...e,o)):b.quad(m,mid,P(...e,o),P(...d,o),P(...c,o))}}
 for(let i=1;i<arc.length;i++){const [c,d]=[arc[i-1],arc[i]];side>0?b.quad(m,P(...c,.03),P(...c,-.03),P(...d,-.03),P(...d,.03)):b.quad(m,P(...c,-.03),P(...c,.03),P(...d,.03),P(...d,-.03))}
 for(const e of [-1,1]){const r=(e*side>0);r?b.quad(m,P(e*w*1.04,y,.03),P(e*w*1.04,y,-.03),P(e*w,h,-.03),P(e*w,h,.03)):b.quad(m,P(e*w*1.04,y,-.03),P(e*w*1.04,y,.03),P(e*w,h,.03),P(e*w,h,-.03))}
 b.slab(m,x,y+.24,z+side*.22,.42,.48,.38,'b');b.hue=undefined
}
const slab_=()=>paint('concrete',0x92989e),tread_=()=>paint('concrete',0x9ba1a6),navy=()=>paint('render',0x1b2746)
// The glass, the tables and whoever sits there, on one terrace from l to e.
function laid(t:Tiers,q:Boards,j:number,l:number,e:number){
 const {b,low,r}=t,T=terrace.tread,y=level(j),z=-depth(j),cover=paint('canvas',q.evening?0x4a5160:0xb9c0ca),cloths=q.evening?[paint('canvas',0x4c5f8e),paint('canvas',0xc9cfd8),paint('canvas',0xb4bfd0)]:[paint('canvas',0x3f5078),paint('canvas',0xa3aec0),paint('canvas',0x7f8fae)],ware=paint('render',0xe6e7e6),steel=rail()
 // The glass stands a hand's breadth behind the edge, only as high as the seat of a chair by day (605) and as high as the table in the evening classes (974), a dark tube along its head.
 if(j){const g=z-.07,h=y+(q.evening?.86:.60);for(let a=l;a<e-.01;){const u=((a-l+7.9*j+11*hash(l,j))%run)/run,c=min(e,a+(1-u)*run);q.print.quad(...four(t,a,c,y+.03,h,g),q.film(),[u,u+(c-a)/run]);a=c}
  b.pipe(steel,[[l,h+.02,g],[e,h+.02,g]],.019,low?3:5);for(let i=0,n=max(1,round((e-l)/(low?3:1.5)));i<=n;i++)b.bar(steel,[l+(e-l)*i/n,y,g-.03],[l+(e-l)*i/n,h,g-.03],.03,.012,false)
  for(const x of [l,e]){b.pipe(steel,[[x,h+.02,g],[x,h+.02,g-T+.5]],.017,3);b.pipe(steel,[[x,y,g-T*.45],[x,h,g-T*.45]],.017,3)}}
 const n=max(1,floor((e-l)/2.55)),w=(e-l)/n
 for(let k=0;k<n;k++){const m=l+(k+.5)*w,H=.75,own=hash(m,j),Z=z-.79,cl=cloths[floor(hash(m,j,2)*2.99)]
  b.slab(cl,m,y+H/2,Z,w-.74,H,.50,'');
  if(!low){
   // Laid for six and half eaten: plates, glasses, a cooler, a bottle, a folded programme.
   for(let g=0;g<4;g++){const X=m-w*.32+g*w*.21+.06*(hash(g,m,j)-.5);b.slab(ware,X,y+H+.012,Z-.10+.05*hash(m,g),.23,.02,.22,'b');b.turn(paint('glass',0xc9d2d6),X+.16,Z+.02+.08*hash(g,j,m),[[.032,y+H],[.008,y+H+.02],[.008,y+H+.09],[.036,y+H+.13],[.034,y+H+.20]],5)}
   if(own<.5)b.turn(paint('zinc',0xb4bac0),m+.3*w*(own-.3),Z+.08,[[.07,y+H],[.10,y+H+.21],[.092,y+H+.21],[.06,y+H+.05]],7);if(own>.3)b.turn(paint('fibre',own<.6?0x1d2b22:0x2b1a18),m-.3*w*(own-.5),Z+.12,[[.036,y+H],[.036,y+H+.19],[.013,y+H+.26],[.013,y+H+.31]],6)}
  for(let c=0;c<3;c++){const x=m+(c-1)*min(.70,w*.3)+(hash(c,m,j)-.5)*.18
   // Somebody has got up and stands at the glass now and then. Elsewhere the back of a chair is there.
   const by=hash(m,c,j+9);if(by<(q.evening?.60:.22))covered(b,cover,x+.16*(hash(c,j,m)-.5),y,z-.20,-1,low);else if(by>.93)t.person(x,y,z-.34,false)
   covered(b,cover,x,y,z-1.52,1,low);if(r()<.80)t.person(x,y,z-1.27,true)}
 }
 if(hash(l,j,5)<.35)t.person(l+.4,y,z-1.35,false,PI/2,'waiter')
 for(const [x,Y,Z] of hung(j,l,e,rim_(q.evening)))b.slab(paint('fibre',0xe3e4e2),x,Y+.085,Z,.94,.17,.20,'',[1,0,0])
}
// One terrace of concrete from x0 to x1, X0 to X1 at its back. Cast in lengths of six metres, no two of the same grey, a joint between.
function cast(t:Tiers,j:number,x0:number,x1:number,X0=x0,X1=x1,T=terrace.tread){
 const {b,low}=t,y=level(j),z=-depth(j),R=terrace.rise,m=low?1:max(1,round((x1-x0)/6))
 for(let i=0;i<m;i++){const a=x0+(x1-x0)*i/m,c=x0+(x1-x0)*(i+1)/m,A=X0+(X1-X0)*i/m,C=X0+(X1-X0)*(i+1)/m,k=.88+.2*hash(a,j);if(!low)b.hue=[k,k,k*1.01];b.quad(deck(),[a,y,z],[c,y,z],[C,y,z-T],[A,y,z-T],[1,0,0]);b.quad(slab_(),[a,y-R,z],[c,y-R,z],[c,y,z],[a,y,z],[1,0,0]);b.hue=undefined
  if(!low&&i)b.quad(dark(),[a-.006,y-R,z+.003],[a+.006,y-R,z+.003],[a+.006,y,z+.003],[a-.006,y,z+.003])}
}
const flight=(t:Tiers,x:number,w:number,j:number)=>{const y=level(j),z=-depth(j),{rise:R,tread:T}=terrace;for(let i=0;i<3;i++)t.b.slab(tread_(),x,y+R*(i+.5)/3,z-T+.28*(3-i)-.14,w,R*(i+1)/3-(i?R*i/3-.02:0),.3,'bk',[1,0,0])}
const both=(b:Tiers['b'],m:ReturnType<typeof paint>,a:P3,c:P3,d:P3,e:P3)=>{b.quad(m,a,c,d,e);b.quad(m,c,a,e,d)}
// A way in between two cheeks that climb with the terraces, from z0 back to z1, its floor at y, a pale beam over the dark.
function mouth(t:Tiers,c:number,w:number,y:number,z0:number,z1:number,h0:number,H:number,beam:number,inside:ReturnType<typeof paint>,q?:Boards){
 const {b,low}=t,l=c-w/2,r=c+w/2;b.quad(dim(),[l,y,z0],[r,y,z0],[r,y,z1-3.4],[l,y,z1-3.4],[1,0,0]);b.quad(dark(),[l,y,z1-3.4],[r,y,z1-3.4],[r,H-beam,z1-3.4],[l,H-beam,z1-3.4])
 // Where stairs go down behind it one looks up at the grey slab over them, and below its edge at the first lamp of the passage (974).
 if(q){const under=y+1.15,slab=paint('concrete',0x8b8f94);b.quad(slab,[l,under,z1-3.3],[r,under,z1-3.3],[r,H-beam,z1-.05],[l,H-beam,z1-.05]);if(!low)for(const u of [.34,.67])b.quad(dim(),...([[-.012,0],[.012,0],[.012,1],[-.012,1]].map(([o,v]):P3=>[l+w*u+o,under+(H-beam-under)*v+.006,z1-3.3+3.25*v+.006]) as [P3,P3,P3,P3]))
  const at=(x:number):P3=>t.world([x,under-.22,z1-3.36]);q.glow.spark(at(l+w*.30),at(r-w*.04),.13,q.evening?1.5:.9)
  // No lamp of the ring reaches the slab, what the lit stand throws back does.
  if(q.evening)q.glow.spark(t.world([l,under-.27,z1-.06]),t.world([r,under-.27,z1-.06]),H-beam-under+.27,.062,[.93,.97,1.06])}
 b.quad(pale(),[l,H-beam,z1+.02],[r,H-beam,z1+.02],[r,H,z1+.02],[l,H,z1+.02]);b.quad(pale(),[l,H,z1+.02],[r,H,z1+.02],[r,H,z1-.3],[l,H,z1-.3],[1,0,0]);b.quad(dim(),[r,H-beam,z1],[l,H-beam,z1],[l,H-beam,z1-2],[r,H-beam,z1-2])
 for(const s of [-1,1]){const x=s<0?l:r,o=s*.18,Q=(X:number):[P3,P3,P3,P3]=>[[X,y,z0],[X,y,z1],[X,H,z1],[X,h0,z0]];both(b,inside,...Q(x));both(b,cheek(),...Q(x+o));both(b,inside,[x,y,z1],[x,y,z1-3.4],[x,H-beam,z1-3.4],[x,H-beam,z1])
  const top_:[P3,P3,P3,P3]=[[x,h0,z0],[x+o,h0,z0],[x+o,H,z1],[x,H,z1]];both(b,pale(),...top_);both(b,cheek(),[x,y-.4,z0],[x+o,y-.4,z0],[x+o,h0,z0],[x,h0,z0]);if(!low)b.pipe(rail(),[[x-s*.1,h0+.05,z0],[x-s*.1,H-.1,z1+.2]],.02,5)}
}
export function tables(t:Tiers,q:Boards){
 const {b,low}=t
 for(let j=0;j<terrace.rows;j++){
  for(const [p,e] of between(-long,long,j>3?high.map(x=>[x-1.1,x+1.1] as const):[]))cast(t,j,p,e)
  for(const s of stairs)if(j>=s.from&&j<=s.to)flight(t,s.x,s.w+.2,j)
  for(const [l,e] of stretches(j))laid(t,q,j,l,e)
 }
 for(const x of high)mouth(t,x,2.2,level(4),-depth(4)+.05,-depth(7)+.1,level(4)+1,level(8)+.15,1.1,cheek(),q)
 for(const s of stairs)for(const e of [-1,1]){const X=s.x+e*(s.w/2+.12);b.pipe(rail(),[[X,level(s.from)+.95,-depth(s.from)-.06],[X,level(s.to)+.95,-depth(s.to)]],.02,low?3:5);for(let j=s.from;j<=s.to;j++)b.pipe(rail(),[[X,level(j),-depth(j)-.06],[X,level(j)+.95,-depth(j)-.06]],.017,low?3:4)}
}
// The bend at one end, k -1 at the far one and 1 at the gate: the low way in lies in its first piece, a stair and a cheek of concrete
// close the last. Behind the sixth terrace a bare walk, and one wall goes round behind all of it.
export function wing(s:Stage,q:Boards,k:-1|1){
 for(let i=0;i<bend.parts;i++){
  const f=frame(i,k),t=bank(s,f.x,f.z,f.yaw,20+i+3*k,'Guest wing'),{b,low}=t,h=(d:number)=>half(d),n=i?bend.rows:terrace.rows,back=depth(8)+.4,last=i===bend.parts-1
  face(t,q,-h(0)-.03,h(0)+.03,{side:3,rail:false,wave:true})
  for(let j=0;j<n;j++){const a=h(depth(j)),c=h(depth(j+1));if(!i&&j<4){cast(t,j,-a,-1.3,-c,-1.3);cast(t,j,1.3,a,1.3,c)}else cast(t,j,-a,a,-c,c);for(const [l,e] of round_(i,j,k))laid(t,q,j,l,e)}
  // Low and dark, navy cloth on its cheeks.
  if(!i)mouth(t,0,2.6,.35,-.2,-depth(4)+.1,level(0)+.95,level(4)+.35,1.5,navy())
  {const y=level(n),d=depth(n),a=h(d),c=h(back+5.2),e=h(back),wide=back-d,top_=9.71,z=-back;b.quad(deck(),[-a,y,-d],[a,y,-d],[e,y,z],[-e,y,z],[1,0,0]);b.quad(slab_(),[-a,y-terrace.rise,-d],[a,y-terrace.rise,-d],[a,y,-d],[-a,y,-d],[1,0,0])
   b.quad(wall(),[-e,y-.4,z],[e,y-.4,z],[e,top_,z],[-e,top_,z],[1,0,0]);b.quad(pale(),[-e,top_,z],[e,top_,z],[h(back+.3),top_,z-.3],[-h(back+.3),top_,z-.3],[1,0,0]);b.quad(deck(),[-e,level(8),z-.3],[e,level(8),z-.3],[c,level(8),z-5.2],[-c,level(8),z-5.2],[1,0,0])
   if(!low)for(let x=-e+1.1;x<e;x+=2.4)b.quad(dim(),[x,y,z+.012],[x+.025,y,z+.012],[x+.025,top_,z+.012],[x,top_,z+.012],[1,0,0])
   // The daylight between the wall and the roof grows thin towards the end.
   const roof_=[11.5,11,10.5][i],glass=group(t.root),m=max(1,round(2*e/(low?3.4:1.45)));for(let u=0;u<=m;u++)b.slab(rail(),-e+2*e*u/m,(top_+roof_)/2,z-.14,.055,roof_-top_+.3,.12,'tb');clear(glass,0,(top_+roof_)/2,z-.14,2*e,roof_-top_)
   if(i)for(let u=0;u<4;u++)if(hash(u,i,k)<.55)t.person(-a+2*a*hash(i,u,k+2),y,-d-.5-(wide-1.2)*hash(u,k+3,i),false)}
  if(!last){t.end();continue}
  // The stair at the end, its rail, and the cheek beside it.
  const at=(d:number,y:number,o=0):P3=>[k*(h(d)+o*Math.cos(step/2)),y,-d+o*sin(step/2)],rise=(d:number)=>max(1.97,min(7.55,1.97+(d-.34)*.547)),w=.24
  for(let j=0;j<n;j++){flight(t,k*(h(depth(j)+1.2)-.68),1.15,j)}
  b.pipe(rail(),[at(depth(0),level(0)+.95,-1.32),at(depth(5),level(5)+.95,-1.32)],.02,low?3:5);for(let j=0;j<n;j++)b.pipe(rail(),[at(depth(j),level(j),-1.32),at(depth(j),level(j)+.95,-1.32)],.017,low?3:4)
  const D=[0,.34,depth(6),back],m=cheek();for(let u=1;u<D.length;u++){const p=D[u-1],e=D[u];for(const o of [0,w])both(b,m,at(p,0,o),at(e,0,o),at(e,rise(e),o),at(p,rise(p),o));both(b,pale(),at(p,rise(p),0),at(p,rise(p),w),at(e,rise(e),w),at(e,rise(e),0))}
  both(b,m,at(0,0,0),at(0,0,w),at(0,rise(0),w),at(0,rise(0),0));if(!low)for(const d of [3.4,6.8,10.2,12.6])both(b,dim(),at(d,0,w+.012),at(d+.025,0,w+.012),at(d+.025,rise(d),w+.012),at(d,rise(d),w+.012))
  for(const v of [.32,.62])b.pipe(rail(),[at(.5,rise(.5)+v,w/2),at(depth(6),rise(depth(6))+v,w/2),at(back-.1,7.55+v,w/2)],.02,low?3:5);for(let u=0;u<=9;u++){const d=.5+(back-.6)*u/9;b.pipe(rail(),[at(d,rise(d)-.02,w/2),at(d,rise(d)+.62,w/2)],.017,low?3:4)}
  t.end()
 }
}
export const bank=(s:Stage,x:number,z:number,yaw:number,seed:number,name:string)=>{const t=new Tiers(s,{x,z,yaw},seed);t.root.name=name;return t}

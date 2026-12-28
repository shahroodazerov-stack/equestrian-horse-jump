// The bowl of the centre in Shanghai: grey concrete on three sides with ways out cut into it, terraces with laid tables on the
// fourth, a walk behind glass on top of it all. Measures from photographs and an aerial picture (arenas/real/shanghai/venue.md).
import {group} from '../mesh'
import {along,type P3} from './body'
import {clear} from './parts'
import type {Stage} from './real/stage'
import {Tiers} from './real/tiers'
import {four,front,rear,run,type Boards} from './shanghai-boards'
import {paint} from './surfaces'

const {PI,sin,floor,max,min,round}=Math
const hash=(a:number,b=0,c=0)=>{const s=sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return s-floor(s)}
// The middle of the sand lies here: the ring is 60 by 90 m and its gate end stands where every ring has it.
export const middle=15
export const tread=.83,rise=.485,rows=15,foot=1.3
export const deck=()=>paint('concrete',0x90979d),riser=()=>paint('concrete',0x9ca3aa),pale=()=>paint('concrete',0xacb2b7),cheek=()=>paint('concrete',0xa0a5a9),wall=()=>paint('steel',0x7b8088),dim=()=>paint('steel',0x5b5d5f),dark=()=>paint('render',0x17181a),rail=()=>paint('steel',0x23262a),clay=()=>paint('render',0xc4603a)
// A way out: its middle, its width and the rows it takes.
export type Way={x:number,w:number,from:number,to:number,open?:boolean,n?:number}
export type Block={
 // Ends, middles of the steps between the seats, ways out. `short` lets the lower rows begin later on one side: [x, row].
 x0:number,x1:number,steps:readonly number[],ways:readonly Way[],short?:readonly [number,number],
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
 const {b,low,r}=t,{x0,x1,steps,ways}=o,wide=1.24,pitch=.53
 const from=(j:number)=>o.short&&j<o.short[1]&&o.short[0]<0?-o.short[0]:x0,to=(j:number)=>o.short&&j<o.short[1]&&o.short[0]>0?o.short[0]:x1
 for(let j=0;j<rows;j++){
  const {y,z}=at(j);let part:[number,number][]=[[from(j),to(j)]];for(const c of ways)if(j>=c.from&&j<=c.to)part=part.flatMap(([p,e])=>c.x+c.w/2<=p||c.x-c.w/2>=e?[[p,e]]:[[p,c.x-c.w/2],[c.x+c.w/2,e]].filter(([m,k])=>k-m>.05) as [number,number][])
  for(const [p,e] of part){const m=low?1:max(1,round((e-p)/9));for(let i=0;i<m;i++){const a=p+(e-p)*i/m,c=p+(e-p)*(i+1)/m,k=.9+.2*hash(a,j,o.side);if(!low)b.hue=[k,k,k];b.quad(deck(),[a,y,z],[c,y,z],[c,y,z-tread],[a,y,z-tread],[1,0,0]);b.quad(riser(),[a,y-rise,z],[c,y-rise,z],[c,y,z],[a,y,z],[1,0,0])}b.hue=undefined}
  // Steps: half a riser between two rows, paler than the rest from all the feet, a dark strip at the edge.
  for(const x of steps){if(x<from(j)||x>to(j)||ways.some(c=>j>=c.from&&j<=c.to&&Math.abs(x-c.x)<c.w/2+.2))continue
   b.quad(pale(),[x-wide/2,y+.012,z+.01],[x+wide/2,y+.012,z+.01],[x+wide/2,y+.012,z-tread/2],[x-wide/2,y+.012,z-tread/2],[1,0,0]);b.slab(pale(),x,y+rise/4,z-tread*.75,wide,rise/2,tread/2,'bk',[1,0,0]);b.quad(pale(),[x-wide/2,y-rise/2,z+.012],[x+wide/2,y-rise/2,z+.012],[x+wide/2,y+.012,z+.012],[x-wide/2,y+.012,z+.012],[1,0,0])
   if(!low)for(const [Y,Z] of [[y+.018,z],[y+rise/2+.006,z-tread/2]])b.quad(rail(),[x-wide/2,Y,Z],[x+wide/2,Y,Z],[x+wide/2,Y,Z-.05],[x-wide/2,Y,Z-.05],[1,0,0])}
  // Seats: free ones stand folded up, and a party never fills a row to the end.
  const cut=[...steps.flatMap(x=>[x-wide/2,x+wide/2]),from(j)+.12,to(j)-.12].filter(x=>x>=from(j)&&x<=to(j)).sort((a,c)=>a-c)
  for(let i=1;i<cut.length;i++){const l=cut[i-1],e=cut[i];if(steps.some(x=>Math.abs((l+e)/2-x)<.1)||e-l<.6)continue
   const n=floor((e-l)/pitch),c=(l+e)/2;let here=r()<o.full(c,j),left=1+floor(r()*3)
   for(let s=0;s<n;s++){const x=c+(s-(n-1)/2)*pitch;if(ways.some(c=>j>=c.from-1&&j<=c.to&&Math.abs(x-c.x)<c.w/2+.42))continue
    if(--left<0){left=floor(r()*3.6);here=r()<o.full(x,j)}
    const own=.94+.1*hash(x,j),tint=(round(0x98*own)<<16)|(round(0xa1*own)<<8)|round(0xaa*own)
    if(here){t.person(x,y,z-.42,true);if(!low)t.seat(x,y,z-.58,tint,.55)}else t.seat(x,y,z-.52,tint,.86+.14*j/rows)}}
 }
 for(const c of ways)way(t,q,c)
 // The ends: a cheek of concrete that climbs with the seats.
 for(const s of [-1,1]){const x=s<0?x0:x1,j0=o.short&&o.short[0]*s>0?o.short[1]:0,a=at(j0),Q:P3[]=[[x,a.y-(j0?1.2:1.3),a.z+.3],[x,a.y-(j0?1.2:1.3),top.z],[x,top.y+.55,top.z],[x,a.y+.55,a.z+.3]],w=s*.22;
  s>0?b.quad(cheek(),...shift(Q,w)):b.quad(cheek(),...flip(shift(Q,w)));s>0?b.quad(cheek(),...flip(shift(Q,0))):b.quad(cheek(),...shift(Q,0));b.quad(pale(),...(s>0?[[x,a.y+.55,a.z+.3],[x+w,a.y+.55,a.z+.3],[x+w,top.y+.55,top.z],[x,top.y+.55,top.z]]:[[x+w,a.y+.55,a.z+.3],[x,a.y+.55,a.z+.3],[x,top.y+.55,top.z],[x+w,top.y+.55,top.z]]) as [P3,P3,P3,P3])
  b.pipe(rail(),[[x+w/2,a.y+1.05,a.z+.2],[x+w/2,top.y+1.05,top.z+.1]],.02,low?3:5);for(let i=0;i<=6;i++){const p=along([x+w/2,a.y+.5,a.z+.2],[x+w/2,top.y+.5,top.z+.1],i/6);b.pipe(rail(),[p,[p[0],p[1]+.55,p[2]]],.017,low?3:4)}}
}
const shift=(q:P3[],d:number)=>q.map(p=>[p[0]+d,p[1],p[2]]) as unknown as [P3,P3,P3,P3],flip=(q:readonly P3[])=>[q[1],q[0],q[3],q[2]] as [P3,P3,P3,P3]
// Two cheeks that sink into the seats, a wall at the back with a door in it, over the door the number on white.
function way(t:Tiers,q:Boards,c:Way){
 const {b,low}=t,a=at(c.from),e=at(c.to+1),l=c.x-c.w/2,r=c.x+c.w/2,y=a.y-.02,z0=a.z+.1,z1=e.z,H=e.y+.95,d=c.w>2.6?1.7:c.w-.3
 b.quad(deck(),[l,y,z0],[r,y,z0],[r,y,z1-3],[l,y,z1-3],[1,0,0])
 for(const s of [-1,1]){const x=s<0?l:r,w=s*.2,Q:P3[]=[[x,y,z0],[x,y,z1],[x,H,z1],[x,a.y+.62,z0]];s<0?b.quad(cheek(),...shift(Q,0)):b.quad(cheek(),...flip(shift(Q,0)));s<0?b.quad(cheek(),...flip(shift(Q,w))):b.quad(cheek(),...shift(Q,w))
  b.quad(pale(),...(s>0?[[x,a.y+.62,z0],[x+w,a.y+.62,z0],[x+w,H,z1],[x,H,z1]]:[[x+w,a.y+.62,z0],[x,a.y+.62,z0],[x,H,z1],[x+w,H,z1]]) as [P3,P3,P3,P3]);b.quad(cheek(),...(s>0?[[x,y,z0],[x+w,y,z0],[x+w,a.y+.62,z0],[x,a.y+.62,z0]]:[[x+w,y,z0],[x,y,z0],[x,a.y+.62,z0],[x+w,a.y+.62,z0]]) as [P3,P3,P3,P3])
  if(!low)b.pipe(rail(),[[x-s*.12,y+.95,z0],[x-s*.12,y+.95,z1+.1]],.018,5)}
 // Through the narrow ones one looks into the daylight behind the building.
 const h=min(2.25,H-y-.5);for(const [p,k] of [[l,c.x-d/2],[c.x+d/2,r]])b.quad(wall(),[p,y,z1],[k,y,z1],[k,H,z1],[p,H,z1]);b.quad(wall(),[c.x-d/2,y+h,z1],[c.x+d/2,y+h,z1],[c.x+d/2,H,z1],[c.x-d/2,H,z1])
 b.quad(pale(),[l,H,z1],[r,H,z1],[r,H,z1-.25],[l,H,z1-.25],[1,0,0]);if(!c.open)b.quad(dark(),[c.x-d/2,y,z1-2.6],[c.x+d/2,y,z1-2.6],[c.x+d/2,y+h,z1-2.6],[c.x-d/2,y+h,z1-2.6])
 for(const s of [-1,1]){const x=c.x+s*d/2,Q:P3[]=[[x,y,z1],[x,y,z1-2.6],[x,y+h,z1-2.6],[x,y+h,z1]];s<0?b.quad(dim(),Q[0],Q[1],Q[2],Q[3]):b.quad(dim(),Q[1],Q[0],Q[3],Q[2])}
 if(c.n!==undefined){const w=1.35,k=.62,Y=y+h+.12;q.print.quad(...([[c.x-w/2,Y,z1+.03],[c.x+w/2,Y,z1+.03],[c.x+w/2,Y+k,z1+.03],[c.x-w/2,Y+k,z1+.03]] as P3[]).map(p=>t.world(p)) as [P3,P3,P3,P3],q.tag(c.n))}
}
// The walk behind the last row and the wall at its back: glass between thin posts over a parapet, piers and hung cloths in between,
// the open park behind.
export type Bay={x0:number,x1:number,kind:'glass'|'pier'|'cloth'|'open'|'room',h?:number}
export function walk(t:Tiers,q:Boards,x0:number,x1:number,bays:readonly Bay[],o:{z?:number,y?:number,head?:number,h?:number,deep?:number}={}){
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
  if(kind==='cloth'){b.quad(dim(),[p,Y,Z-.1],[e,Y,Z-.1],[e,head,Z-.1],[p,head,Z-.1]);rear(t,q,p,e,Y-.1,head-.15,Z);continue}
  // A room under the roof: by day nothing is seen of it but the frames, a strip of lamps and whoever stands near the glass.
  if(kind==='room'){const B=Z-4.2;const back=paint('render',0x34373a);b.quad(back,[p,y,B],[e,y,B],[e,head,B],[p,head,B]);b.quad(dark(),[p,y,B],[p,y,Z],[p,head,Z],[p,head,B]);b.quad(dark(),[e,y,Z],[e,y,B],[e,head,B],[e,head,Z]);b.quad(dark(),[e,head-.02,Z],[p,head-.02,Z],[p,head-.02,B],[e,head-.02,B],[1,0,0])
   if(!low)for(let x=p+1.4;x<e-1;x+=2.6+2*hash(x,j0)){const k=hash(x,3);if(k<.45)b.slab(paint('render',0x55524d),x,y+1.1,B+.12,.95,2.2,.1,'');else if(k<.7)b.slab(paint('timber',0x4a3a2c),x,y+.95,B+.5,1.7,1.05,.6,'b');if(k>.3)t.person(x+.8,y,Z-1.2-1.6*k,false)}}
  const n=max(1,round(w/(low?3.6:1.45)))
  for(let i=0;i<=n;i++)b.slab(rail(),p+w*i/n,(Y+head)/2-.3,Z,.055,head-Y+.7,.12,'tb')
  b.slab(rail(),m,head-.62,Z,w,.09,.1,'');if(kind==='glass')clear(panes,m,(Y+head)/2-.3,Z,w,head-Y-.4)
   }
 // Whoever walks behind the last row or leans on the parapet.
 for(let i=0;i<(x1-x0)/4.5;i++){const x=x0+1+(x1-x0-2)*hash(i,x0,3);if(hash(i,x1)<.6)t.person(x,y,z+.5+max(0,deep-1.2)*hash(i,7),false)}
 return {glass,panes}
}
// The guest side: eight broad terraces. Before each a pane of glass with a printed film, white covers over the backs of the chairs
// behind it, a row of laid tables, guests on the far side of them (photo 416).
export const terrace={tread:1.7,rise:.93,rows:8,foot:1.42}
// Steps go up on both sides of the first way in and before the second one.
const stairs_=[-31.4,-13.5,-8.1,12.7,34],slots_=[-10.8,15.4],x0_=-37.6,x1_=38.6
// The stretches between steps and ways in, row by row.
const stretches=(j:number)=>{const cut=[...stairs_.flatMap(x=>[x-.95,x+.95]),...(j<4?slots_.flatMap(x=>[x-1.75,x+1.75]):[]),x0_+.4,x1_-.4].sort((a,c)=>a-c),out:[number,number][]=[];for(let i=1;i<cut.length;i++){const l=cut[i-1],e=cut[i];if(e-l<2.2||stairs_.some(x=>x>l&&x<e)||j<4&&slots_.some(x=>x>l&&x<e))continue;out.push([l,e])}return out}
// White boxes with flowers hang on the rail of the glass, by twos and threes and not before every table: x, z in the world, height.
export function boxes(){
 const out:(readonly [number,number,number])[]=[],put=(x:number,y:number,z:number)=>out.push([30-z,middle+x,y])
 for(let j=1;j<terrace.rows;j++)for(const [l,e] of stretches(j)){const y=terrace.foot+j*terrace.rise+.70,z=-.34-j*terrace.tread+.10;for(let x=l+1.2+3*hash(j,l);x<e-2.6;x+=4.6+5*hash(x,j)){const n=1+floor(hash(j,x)*2.99);for(let i=0;i<n;i++)if(x+i*1.02<e-.5)put(x+i*1.02,y+.012*(hash(x,i)-.5),z)}}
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
export function tables(t:Tiers,q:Boards){
 const {b,low,r}=t,{tread:T,rise:R,rows:N,foot:F}=terrace,cover=paint('canvas',0xb9bec6),front_=paint('concrete',0x92989e),step=paint('concrete',0x9ba1a6),cloths=[paint('canvas',0x4c5f8e),paint('canvas',0xa9b0ba),paint('canvas',0x7485a6)],ware=paint('render',0xe6e7e6),steel=rail(),x0=x0_,x1=x1_,stairs=stairs_,slots=slots_
 for(let j=0;j<N;j++){
  const y=F+j*R,z=-.34-j*T;let part:[number,number][]=[[x0,x1]];if(j<4)for(const s of slots)part=part.flatMap(([p,e])=>s+1.5<=p||s-1.5>=e?[[p,e]]:[[p,s-1.5],[s+1.5,e]] as [number,number][])
  // Cast in lengths of six metres, no two of the same grey, a run of rain below every second joint.
  for(const [p,e] of part){const m=low?1:max(1,round((e-p)/6));for(let i=0;i<m;i++){const a=p+(e-p)*i/m,c=p+(e-p)*(i+1)/m,k=.88+.2*hash(a,j);if(!low)b.hue=[k,k,k*1.01];b.quad(deck(),[a,y,z],[c,y,z],[c,y,z-T],[a,y,z-T],[1,0,0]);b.quad(front_,[a,y-R,z],[c,y-R,z],[c,y,z],[a,y,z],[1,0,0]);if(!low&&i){b.hue=undefined;b.quad(dark(),[a-.006,y-R,z+.003],[a+.006,y-R,z+.003],[a+.006,y,z+.003],[a-.006,y,z+.003])}}b.hue=undefined}
  for(const x of stairs)for(let i=0;i<3;i++)b.slab(step,x,y+R*(i+.5)/3,z-T+.28*(3-i)-.14,1.5,R*(i+1)/3-(i?R*i/3-.02:0),.3,'bk',[1,0,0])
  for(const [l,e] of stretches(j)){
   // The glass stands a hand's breadth behind the edge, in panes of a metre and a half, a dark tube along its head.
   if(j){const g=z-.07,h=y+.94;for(let a=l;a<e-.01;){const u=((a-l)%run)/run,c=min(e,a+(1-u)*run);q.print.quad(...four(t,a,c,y+.03,h,g),q.film(),[u,u+(c-a)/run]);a=c}
    b.pipe(steel,[[l,h+.02,g],[e,h+.02,g]],.019,low?3:5);for(let i=0,n=round((e-l)/(low?3:1.5));i<=n;i++)b.bar(steel,[l+(e-l)*i/n,y,g-.03],[l+(e-l)*i/n,h,g-.03],.03,.012,false)
    for(const x of [l,e]){b.pipe(steel,[[x,h+.02,g],[x,h+.02,g-T+.5]],.017,3);b.pipe(steel,[[x,y,g-T*.45],[x,h,g-T*.45]],.017,3)}}
   const n=max(1,floor((e-l)/2.55)),w=(e-l)/n
   for(let k=0;k<n;k++){const m=l+(k+.5)*w,H=.75,own=hash(m,j),Z=z-.79,cl=cloths[floor(hash(m,j,2)*2.99)]
    b.slab(cl,m,y+H/2,Z,w-.74,H,.50,'');
    if(!low){
     // Laid for six and half eaten: plates, glasses, a cooler, a bottle, a folded programme.
     for(let g=0;g<4;g++){const X=m-w*.32+g*w*.21+.06*(hash(g,m,j)-.5);b.slab(ware,X,y+H+.012,Z-.10+.05*hash(m,g),.23,.02,.22,'b');b.turn(paint('glass',0xc9d2d6),X+.16,Z+.02+.08*hash(g,j,m),[[.032,y+H],[.008,y+H+.02],[.008,y+H+.09],[.036,y+H+.13],[.034,y+H+.20]],5)}
     if(own<.5)b.turn(paint('zinc',0xb4bac0),m+.3*w*(own-.3),Z+.08,[[.07,y+H],[.10,y+H+.21],[.092,y+H+.21],[.06,y+H+.05]],7);if(own>.3)b.turn(paint('fibre',own<.6?0x1d2b22:0x2b1a18),m-.3*w*(own-.5),Z+.12,[[.036,y+H],[.036,y+H+.19],[.013,y+H+.26],[.013,y+H+.31]],6)}
    for(let c=0;c<3;c++){const x=m+(c-1)*.70+(hash(c,m,j)-.5)*.18
     // Somebody has got up and stands at the glass now and then. Elsewhere the back of a chair is there.
     const by=hash(m,c,j+9);if(by<.60)covered(b,cover,x+.16*(hash(c,j,m)-.5),y,z-.20,-1,low);else if(by>.93)t.person(x,y,z-.34,false)
     covered(b,cover,x,y,z-1.52,1,low);if(r()<.80)t.person(x,y,z-1.27,true)}
   }
   if(hash(l,j,5)<.35)t.person(l+.4,y,z-1.35,false,PI/2,'waiter')}
 }
 const box=paint('fibre',0xe3e4e2);for(const [X,Z,Y] of boxes())b.slab(box,Z-middle,Y+.085,30-X,.94,.17,.20,'',[1,0,0])
 // Dark ways in between tall cheeks, a rail beside every stair.
 for(const s of slots){const l=s-1.5,e=s+1.5,y=.35,z1=-.34-4*T,H=F+4*R+.7;b.quad(dim(),[l,y,-.1],[e,y,-.1],[e,y,z1],[l,y,z1],[1,0,0]);b.quad(dark(),[l,y,z1],[e,y,z1],[e,H-.6,z1],[l,H-.6,z1]);b.quad(paint('render',0x18294f),[l,H-1.9,z1+.03],[e,H-1.9,z1+.03],[e,H,z1+.03],[l,H,z1+.03])
  for(const q of [-1,1]){const x=q<0?l:e,Q:P3[]=[[x,y,.0],[x,y,z1],[x,H,z1],[x,F+.95,.0]],w=q*.2;q<0?b.quad(paint('render',0x1b2746),...shift(Q,0)):b.quad(paint('render',0x1b2746),...flip(shift(Q,0)));q<0?b.quad(cheek(),...flip(shift(Q,w))):b.quad(cheek(),...shift(Q,w));b.quad(pale(),...(q>0?[[x,F+.95,0],[x+w,F+.95,0],[x+w,H,z1],[x,H,z1]]:[[x+w,F+.95,0],[x,F+.95,0],[x,H,z1],[x+w,H,z1]]) as [P3,P3,P3,P3])}}
 for(const x of stairs)for(const s of [-1,1]){const X=x+s*.8;b.pipe(rail(),[[X,F+.95,-.4],[X,F+(N-1)*R+.95,-.34-(N-1)*T]],.02,low?3:5);for(let j=0;j<N;j++)b.pipe(rail(),[[X,F+j*R,-.4-j*T],[X,F+j*R+.95,-.4-j*T]],.017,low?3:4)}
}
export const bank=(s:Stage,x:number,z:number,yaw:number,seed:number,name:string)=>{const t=new Tiers(s,{x,z,yaw},seed);t.root.name=name;return t}

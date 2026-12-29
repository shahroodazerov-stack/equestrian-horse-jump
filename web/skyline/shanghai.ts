// What stands round the centre in the Expo Culture Park: the flats of Houtan on the left, the white tower of a hundred thousand
// chequers behind them, two offices with rounded backs and one of grey stone straight ahead. Footprints come from OpenStreetMap,
// heights and faces from photographs. No tower of the postcards can be seen from this ring, so none stands here.
import type {Plan} from './city'
import {Kit,luck,part,Site} from './kit'

const {PI,hypot,round,atan2,floor,max,min}=Math
type XZ=[number,number]
// Metres of the world, the gate on the side of plus.
const cylinder:XZ[]=[[-32.9,-237.9],[-39.1,-233.5],[-46.7,-230.3],[-52.1,-229],[-59,-227.7],[-68.7,-227.3],[-75.7,-228.6],[-78.5,-239.7],[-84.6,-248],[-81.6,-251],[-68.7,-258],[-57.4,-261.1],[-43.7,-261.6],[-32.9,-260],[-36.2,-249.8]]
const lowerOne:XZ[]=[[-13.9,-381.9],[-25.6,-362.2],[-41.7,-347.7],[-64.2,-338.6],[-62.2,-348],[-75.5,-343.4],[-68.3,-362.1],[-52.8,-378.4],[-39.5,-384.6],[-25.5,-388.2],[-28.5,-375.1]]
const chequered:XZ[]=[[-158.1,-412.2],[-184.2,-433],[-215.2,-394.9],[-184.8,-374.1],[-151.8,-379.1]]
const grey:XZ[]=[[39.3,-323.6],[-7.6,-314.8],[-3.4,-322],[3.7,-331.1],[17,-338.3],[36.7,-342],[48.6,-339.4],[47.7,-333.1]]
// Middle, long side, short side, bearing of the long side, height. Heights of the first and of the round office from two photographs of the ring (0540, 0605).
const homes:readonly (readonly [number,number,number,number,number,number])[]=[
 [-101.7,-149.1,28.7,13,121.4,88],[-167.7,-139.2,39.8,14.9,125.7,94],[-163.4,-68.8,54.7,12.9,123.7,92],[-196.3,-21.4,27.9,14.9,132.2,85],[-246.5,-4.2,44.4,14.8,167.3,86],[-275.3,-73.6,32.1,16.1,126,88],[-236.4,-119.1,39,16.2,124.5,88],
 [-313.9,-242.2,39.1,18.7,124.1,90],[-335.9,-321.7,33.6,15.7,125.1,90],[-362.1,-194.1,42.3,13.3,127.3,86],[-422.2,-284.7,54.8,10.8,123.5,80],[-450.1,-222.3,40.3,13.4,126.8,80]]
const right=(p:XZ[])=>{let a=0;for(let i=0;i<p.length;i++){const [x,z]=p[i],[u,v]=p[(i+1)%p.length];a+=x*v-u*z}return a>0?[...p].reverse():p}
// Walls round a plan. The windows run on round the corners; `step` moves them along by that much every second storey.
function shaft(k:Kit,plan:XZ[],y0:number,y1:number,skin:number,o:{storey?:number,step?:number,kind?:number,tint?:number,name?:string}={}){
 const q=right(plan),n=q.length,long=q.reduce((s,p,i)=>s+hypot(q[(i+1)%n][0]-p[0],q[(i+1)%n][1]-p[1]),0),lift=o.step?o.storey!:y1-y0
 for(let y=y0,j=0;y<y1-.01;y+=lift,j++){let u=0;const t=Math.min(y1,y+lift);for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n];k.wall([[a[0],y,a[1]],[b[0],y,b[1]],[b[0],t,b[1]],[a[0],t,a[1]]],skin,o.kind??part.face,o.tint??0xffffff,0,u+(j%2?o.step??0:0),o.step?long+2*o.step:long);u+=hypot(b[0]-a[0],b[1]-a[1])}}
 if(o.name){const c:XZ=[q.reduce((s,p)=>s+p[0],0)/n,q.reduce((s,p)=>s+p[1],0)/n];k.solids.push({c:q.map(p=>[p[0],0,p[1]]),y0,y1,skin,name:o.name});k.feet.push({name:o.name,c:q.map(p=>[p[0],p[1]])});void c}
}
const drawn=(p:XZ[],by:number)=>{const n=p.length,x=p.reduce((s,q)=>s+q[0],0)/n,z=p.reduce((s,q)=>s+q[1],0)/n;return p.map(([a,b]):XZ=>{const d=hypot(a-x,b-z),t=1-by/d;return [x+(a-x)*t,z+(b-z)*t]})}
// Offices of pale stone with narrow windows, two and two between slim piers, and a floor of brown louvres half way up; on top a rail that one
// sees the sky through, with a screen of slats half as high behind it.
function round_(k:Kit,plan:XZ[],H:number,machines:number,seed:number,name:string){
 const low=k.low,wall=0xa1a8ac,storey=4.2,own={form:0 as const,wall,trim:wall,storey,bay:1.8,wide:1.24,tall:3,sill:.65,reveal:.25,seed,use:0 as const,lit:.035,warm:4.1,power:.9,blinds:.03,aged:.05}
 const f=k.skin({...own,glass:0x55727f,shine:.10}),vents=k.skin({...own,tall:3.1,sill:.4,glass:0x37322f,shine:.02,lit:0,blinds:0}),side=k.skin({form:3,wall:0x74949c,trim:0x86a2a9,glass:0x5c828d,shine:.14,storey,bay:1.5,wide:1.36,tall:3.6,sill:.3,use:0,lit:.03,aged:.03}),slats=k.skin({form:5,wall:0x7c8180,storey:4.2,bay:2.45,wide:1.6,tall:3.4,use:3,lit:0})
 const m=storey*round(machines/storey),top=storey*round((H-9)/storey)+.9
 // A row of windows that ends at the edge of its wall is left out, so the floor of the machines hangs a hand's breadth before the others.
 shaft(k,plan,0,top,f,{name});if(machines)shaft(k,drawn(plan,-.25),m,m+storey,vents)
 // The piers stand out a hand's breadth, so that the sun draws them. Seen from the ring nothing else breaks the wall.
 if(!low){const q=right(plan),n=q.length;for(let i=0;i<n;i++){
  const a=q[i],b=q[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1]),c=round(l/3.6),s=new Site(k,a[0],a[1],atan2(a[1]-b[1],b[0]-a[0]))
  // Where the drum ends a narrow side of glass goes up between it and the back.
  if(machines&&l>10&&a[1]+b[1]>-490)s.lump(.3,l-.3,-.1,.2,3,top,side,0x86a8b1)
  else for(let j=0;j<=c;j++){const u=l*j/max(1,c);s.lump(u-.24,u+.24,-.05,.42,3,top,f,0xacb0b2)}}}
 shaft(k,drawn(plan,-.3),top-.9,top+.5,f,{kind:part.plain,tint:0xb4b2ac});shaft(k,drawn(plan,3.2),top+.4,top+(H-top)*.34,slats);shaft(k,drawn(plan,.5),H-.6,H-.2,slats,{kind:part.plain,tint:0x4b5356});shaft(k,drawn(plan,.5),top+(H-top)*.5,top+(H-top)*.5+.25,slats,{kind:part.plain,tint:0x474f52})
 // The rail leans in a cross from post to post.
 {const q=drawn(right(plan),.5);q.forEach((a,i)=>{const b=q[(i+1)%q.length],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/(low?6:2.4))),s=new Site(k,a[0],a[1],atan2(a[1]-b[1],b[0]-a[0]));for(let j=0;j<n;j++){s.lump(l*j/n-.11,l*j/n+.11,-.22,0,top,H-.3,slats,0x4b5356);if(!low)s.strut([l*j/n,j%2?top:H-.4,-.1],[l*(j+1)/n,j%2?H-.4:top,-.1],.07,slats,0x454d50)}})}
}
// Flats of twenty-eight floors in the colour of sand. The middle stands out: a strip of glass, three of brown louvres and one of glass
// again, two floors to a pane. Beside it four windows to a floor, then a loggia in the shade and the corner. Three floors under the top
// the wings step back and are all glass; above them goes a frame of beams that holds nothing but sky.
function home(k:Kit,[x,z,W,D,deg,H]:readonly [number,number,number,number,number,number],i:number){
 // Its long side looks half to the ring. u runs to the right of someone who stands there.
 const low=k.low,a=deg*PI/180,ux=Math.cos(a),uz=Math.sin(a),way=ux*z-uz*x>0?-1:1,s=new Site(k,x,z,atan2(-uz*way,ux*way),`flats ${i}`),h=W/2,d=D/2,storey=3,seed=luck(i,4),wall=[0xc2bfb9,0xc8c4bc,0xbcb8b1][i%3]
 const night={use:1 as const,lit:.15+.10*luck(i,1),warm:2.9+.5*luck(i,2),power:.9,blinds:.35,seed},foot=5,own={form:0 as const,wall,trim:0xd6cdbc,foot,aged:.03}
 const ends=k.skin({...own,...night,glass:0x343a42,shine:.10,storey,bay:2.0,wide:1.05,tall:1.95,sill:.55,reveal:.12}),
  f=k.skin({...own,...night,glass:0x2c323a,shine:.10,storey,bay:1.15,wide:.93,tall:2.2,sill:.45,reveal:.12}),
  pane=k.skin({...own,form:3,...night,glass:0x93a3a8,shine:.06,storey:6,bay:1.2,wide:1.04,tall:5.06,sill:.42,reveal:.12}),
  dim=k.skin({...own,...night,lit:.14,glass:0x202226,shine:.05,storey:6,bay:2.2,wide:2.04,tall:5.1,sill:.4,reveal:.3}),
  crown=k.skin({...own,...night,glass:0x31363c,shine:.11,storey,bay:1.12,wide:.95,tall:2.62,sill:.16,reveal:.1})
 const Y=foot+storey*floor((H-foot-14)/storey),T=Y+storey*3+.8,ledge=0xd2ccc0,in_=h-3.1
 // Shares of the front, from the middle to the corner: middle, pier, wing, gap, loggia, corner.
 const big=W>33,mid=big?4.4:3.25,pier=mid+1.5,log=h-1.45-2.05,wing=log-.85
 s.foot([[-h,d],[h,d],[h,-d],[-h,-d]]);s.box(-h,h,-d,d,0,Y,ends);s.box(-in_,in_,-d+.7,d-.7,Y,T,ends)
 for(const v of [-1,1]){
  // out: metres before the wall of this side.
  const box=(u0:number,u1:number,out:number,y0:number,y1:number,skin:number,plain?:number)=>{const e=v>0?[d-.4,d+out]:[-d-out,-d+.4];plain===undefined?s.box(u0,u1,e[0],e[1],y0,y1,skin):s.lump(u0,u1,e[0],e[1],y0,y1,skin,plain)}
  box(-h,h,.16,0,Y,f,wall);box(-in_,in_,-.5,Y,T,f,wall)
  for(const u of [-1,1]){
   const at=(a:number,b:number):[number,number]=>u>0?[a,b]:[-b,-a]
   box(...at(pier,wing),.32,0,Y,f);box(...at(pier,min(wing,in_-.9)),-.32,Y,T,crown);box(...at(log,log+2.05),.32,0,Y-.6,dim);box(...at(mid-1.2,mid),.95,0,T-.4,pane)
   // Rails of the loggias, on every floor, one in five hung with a mat or boxed in.
   if(!low)for(let y=foot+.4,j=0;y<Y-3;y+=storey,j++)box(...at(log-.02,log+2.07),.48,y,y+(luck(i,j,u)<.2?1.9:.95),f,[0x5b5d60,0x6d6e6e,0x57524c][floor(3*luck(i,j,u+3))])
   if(!low)for(const q of [pier,wing,log+2.05])box(...at(q-.02,q+.36),.5,0,q>in_?Y:Y+.2,f,ledge)}
  // The middle and its beams.
  box(-pier,pier,.75,4,T+6.9,f,wall);for(const u of [-1,0,1])box(u*(mid*.36)-mid*.135,u*(mid*.36)+mid*.135,.95,0,T-.4,f,0x3b3d43);for(let y=foot+5.6;y<T-1;y+=6)if(!low)box(-mid,mid,1.12,y,y+.72,f,ledge)
  if(!low)for(let j=0;j<9;j++)box(-pier+.7,pier-.7,.95,T+1.2+.58*j,T+1.45+.58*j,f,0xcfc6b5)
  box(-pier-.1,pier+.1,1.05,T+6.8,T+7.2,f,ledge);box(-h-.35,h+.35,.62,Y-.2,Y+.4,f,ledge);box(-h,h,.45,Y-6.3,Y-5.9,f,ledge);box(-in_-.3,in_+.3,-.35,T-.3,T+.25,f,ledge)
  // The frame over the wings: three posts, two beams, the sky between them.
  for(const u of [-1,1]){const at=(a:number,b:number):[number,number]=>u>0?[a,b]:[-b,-a],n=low?2:max(3,round((in_-pier)/1.9));for(let j=0;j<=n;j++){const q=pier+(in_-pier)*j/n;box(...at(q-.24,q+.24),-.6,T,T+4.6,f,0xddd4c3)}for(const y of [1.4,2.8,4.4])box(...at(pier,in_+.2),-.5,T+y,T+y+.45,f,0xe0d7c6)}
 }
 for(const u of [-1,1])for(let j=0;j<=3;j++){const w=(-d+1)+(D-2)*j/3;s.lump(u*in_-.24,u*in_+.24,w-.24,w+.24,T,T+4.6,f,0xd8cfbe)}
 s.lump(-pier,pier,-d*.6,d*.6,T,T+6.8,f,0xd2c9b8);s.lump(pier*.2,pier*.9,-d*.4,d*.3,T+6.8,T+8.6,f,0xcbc2b1)
}
// Grey stone in courses, almost without windows: two slots from top to bottom left of a field of balconies, one right of it, and rounded
// balconies at the left corner. The wall goes on for a floor and a half above all of them and ends in a plain edge.
function stone(k:Kit,H:number){
 const low=k.low,storey=3.78,wall=0x8c9592,own={form:0 as const,wall:0x7f8a8b,trim:0x8b9596,storey,seed:.37,aged:.04}
 const bare=k.skin({form:4,wall,storey:1.23,bay:1.5,wide:1,tall:1,use:3,lit:0,aged:.36}),
  big=k.skin({...own,glass:0x3b494e,shine:.06,bay:1.1,wide:.98,tall:2.25,sill:.62,reveal:.3,use:1,lit:.3,warm:3.1,power:.9,blinds:.2}),small=k.skin({...own,glass:0x36444a,shine:.05,bay:2.3,wide:1.15,tall:1.15,sill:1.35,reveal:.2,use:1,lit:.2,warm:3.1,power:.9,blinds:.2})
 shaft(k,grey,0,H,bare,{name:'grey stone'});const s=new Site(k,(39.3-7.6)/2,(-323.6-314.8)/2,atan2(8.8,46.9)),h=23.8,rows=floor((H-7)/storey),y0=H-6-storey*rows
 // Windows are counted from the ground up, the floors from the top down: the boxes start where a floor does.
 const col=(a:number,b:number,skin:number,out=.3)=>s.box(a,b,-.6,out,0,storey*(rows+1)+.7,skin)
 for(const u of [-13.1,-6.8,18.4])s.lump(u-.42,u+.42,-.6,.55,4,H-6,bare,0x455358);col(-3,1.5,big);col(1.5,8.9,small);col(8.9,14.1,big)
 for(let j=0;j<=rows;j++){const y=storey*(j+1);if(y>H-5.6)break
  // Slab, shade under it, white front of the balcony. A few are full of washing or glazed in.
  s.lump(-3.2,14.3,0,1.35,y-.26,y+.02,bare,0xaab3b1);s.lump(-3.2,14.3,0,1.2,y-.5,y-.26,bare,0x3b4244);s.lump(-3.2,14.3,1.2,1.35,y+.02,y+.95,bare,0x7e8987);if(!low)s.lump(-3.2,14.3,1.18,1.38,y+.95,y+1.04,bare,0xb4bcba)
  if(!low)for(const [a,b] of [[-3.1,1.4],[9,14.2]])if(luck(j,a)<.45){const u=a+.4+luck(j,b)*(b-a-2.2);s.lump(u,u+1.2+luck(j,a+b),1.0,1.1,y+.7,y+1.7+.3*luck(j,u),bare,[0xd8d9d6,0x8b9aa5,0xb9a898,0xcfd5d8][floor(4*luck(j,b+1))])}
  // The corner: three steps make the round of it.
  for(const [o,p] of [[1.7,3.2],[2.2,2.4],[2.45,1.4]] as const){s.lump(-h-o,-h+3.6-(3.2-p),-6,p-1.9,y-.24,y+1.3,bare,luck(j,3)<.3?0x99a3a0:0xaab3b0)}s.lump(-h-1.0,-h+3.4,-6,.9,y+1.3,y+storey-.3,bare,0x5a6467)}
 // Round the corner towards the river the wall is narrow: a slot, and loggias as deep as a chair.
 {const e=new Site(k,39.3,-323.6,atan2(9.5,8.4));for(let j=0;j<=rows;j++){const y=storey*(j+1);if(y>H-5.6)break;e.lump(1.6,4.6,-.2,.55,y-.24,y+.02,bare,0xb9c1be);e.lump(1.6,4.6,.42,.55,y+.02,y+.95,bare,0x8d9896);e.lump(1.7,4.5,-.2,.08,y+.95,y+storey-.3,bare,0x343b3d)}e.lump(7.2,8.1,-.2,.08,4,H-6,bare,0x46545a)}
 for(const u of [-h+.1,-12.35,h-.3])s.lump(u-.12,u+.12,0,.3,4,H-.1,bare,0xb6bebb);s.lump(-h-.15,h+.15,-.3,.4,H-.35,H+.1,bare,0xbdc5c2)
}
// The red lamps on their roofs, web/arena/real/passing.ts: at the corners of the offices, one on each block of flats.
export const warned:readonly {at:readonly [number,number,number],every:number}[]=[
 ...[0,5,8,12].map(i=>({at:[cylinder[i][0],125,cylinder[i][1]] as const,every:2.4})),...[0,3,5].map(i=>({at:[lowerOne[i][0],86,lowerOne[i][1]] as const,every:2.9})),...chequered.map(([x,z])=>({at:[x,267.6,z] as const,every:3.2})),...[0,1,6].map(i=>({at:[grey[i][0],103,grey[i][1]] as const,every:0})),
 ...homes.map(([x,z,,,,H],i)=>({at:[x,H+1.2,z] as const,every:i%3?0:2.7}))]
export const plan:Plan=low=>{
 const k=new Kit(low);k.plain=true;k.mist=.5;k.shade=1.25;k.town=.50;k.air=[.14,.85,1.55];k.ice=.11
 // Far things first.
 {const s=new Site(k,152,-906,-.15,'far office'),f=k.skin({form:3,wall:0x8a979f,trim:0x9aa7ae,glass:0x5b7180,shine:.2,storey:4,bay:1.6,wide:1.4,tall:2.8,use:0,lit:.08,warm:4.2,away:40});s.foot([[-14,12],[14,12],[14,-12],[-14,-12]]);s.box(-14,14,-12,12,0,147,f);s.lump(-10,10,-8,8,147,154,f,0x7d8a92)}
 // The white one: two hundred and seventy-six metres, its windows shifted by half a bay from floor to floor.
 {const f=k.skin({form:0,wall:0xbcd2e4,trim:0xd6e3ee,glass:0x35506e,shine:.10,storey:4.3,bay:3.4,wide:2.8,tall:2.35,sill:.95,reveal:.5,seed:.13,use:0,lit:.004,warm:4.4,power:.13,blinds:.05,aged:.02});shaft(k,chequered,0,4.3*62,f,{storey:4.3,step:1.7,name:'white tower'});shaft(k,drawn(chequered,3),4.3*62,276,f,{kind:part.plain,tint:0xe2e8ea})
  // In the evening it is dark but for one corner, where a chain of white strokes goes up from floor to floor (287).
  const g=k.skin({form:3,wall:0xe2e8ea,trim:0xe2e8ea,glass:0x9fb0ba,shine:.05,storey:4.3,bay:.8,wide:.34,tall:3.3,sill:.4,use:2,lit:1,warm:6.8,power:.8,blinds:0}),[x,z]=chequered[4];shaft(k,[[x+1.6,z-.8],[x-.6,z-.8],[x-.6,z+1.5],[x+1.6,z+1.5]],0,4.3*62,g)}
 round_(k,lowerOne,85,0,.29,'lower office');stone(k,102);round_(k,cylinder,124,69,.83,'round office')
 ;[...homes.keys()].sort((a,b)=>hypot(homes[b][0],homes[b][1])-hypot(homes[a][0],homes[a][1])).forEach(i=>home(k,homes[i],i))
 return k
}
// What the survey need not put up again: [x, z, radius].
export const built:readonly (readonly [number,number,number])[]=[[-57,-245,20],[-46,-364,25],[-181,-400,20],[22,-329,24],...homes.map(([x,z])=>[x,z,8] as const)]

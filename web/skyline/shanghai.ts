// What stands round the centre in the Expo Culture Park: the flats of Houtan on the left, the white tower of a hundred thousand
// chequers behind them, two offices with rounded backs and one of grey stone straight ahead. Footprints come from OpenStreetMap,
// heights and faces from photographs. No tower of the postcards can be seen from this ring, so none stands here.
import type {Plan} from './city'
import {Kit,luck,part,Site} from './kit'

const {PI,hypot,round,atan2,floor,max}=Math
type XZ=[number,number]
// Metres of the world, the gate on the side of plus.
const cylinder:XZ[]=[[-32.9,-237.9],[-39.1,-233.5],[-46.7,-230.3],[-52.1,-229],[-59,-227.7],[-68.7,-227.3],[-75.7,-228.6],[-78.5,-239.7],[-84.6,-248],[-81.6,-251],[-68.7,-258],[-57.4,-261.1],[-43.7,-261.6],[-32.9,-260],[-36.2,-249.8]]
const lowerOne:XZ[]=[[-13.9,-381.9],[-25.6,-362.2],[-41.7,-347.7],[-64.2,-338.6],[-62.2,-348],[-75.5,-343.4],[-68.3,-362.1],[-52.8,-378.4],[-39.5,-384.6],[-25.5,-388.2],[-28.5,-375.1]]
const chequered:XZ[]=[[-158.1,-412.2],[-184.2,-433],[-215.2,-394.9],[-184.8,-374.1],[-151.8,-379.1]]
const grey:XZ[]=[[39.3,-323.6],[-7.6,-314.8],[-3.4,-322],[3.7,-331.1],[17,-338.3],[36.7,-342],[48.6,-339.4],[47.7,-333.1]]
// Middle, long side, short side, bearing of the long side, height.
const homes:readonly (readonly [number,number,number,number,number,number])[]=[
 [-102.1,-149.7,28.7,13.1,121.3,87],[-167.7,-139.2,39.8,14.9,125.7,88],[-163.4,-68.8,54.7,12.9,123.7,86],[-196.3,-21.4,27.9,14.9,132.2,85],[-246.5,-4.2,44.4,14.8,167.3,86],[-275.3,-73.6,32.1,16.1,126,88],[-236.4,-119.1,39,16.2,124.5,88],
 [-313.9,-242.2,39.1,18.7,124.1,90],[-335.9,-321.7,33.6,15.7,125.1,90],[-362.1,-194.1,42.3,13.3,127.3,86],[-422.2,-284.7,54.8,10.8,123.5,80],[-450.1,-222.3,40.3,13.4,126.8,80]]
const right=(p:XZ[])=>{let a=0;for(let i=0;i<p.length;i++){const [x,z]=p[i],[u,v]=p[(i+1)%p.length];a+=x*v-u*z}return a>0?[...p].reverse():p}
// Walls round a plan. The windows run on round the corners; `step` moves them along by that much every second storey.
function shaft(k:Kit,plan:XZ[],y0:number,y1:number,skin:number,o:{storey?:number,step?:number,kind?:number,tint?:number,name?:string}={}){
 const q=right(plan),n=q.length,long=q.reduce((s,p,i)=>s+hypot(q[(i+1)%n][0]-p[0],q[(i+1)%n][1]-p[1]),0),lift=o.step?o.storey!:y1-y0
 for(let y=y0,j=0;y<y1-.01;y+=lift,j++){let u=0;const t=Math.min(y1,y+lift);for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n];k.wall([[a[0],y,a[1]],[b[0],y,b[1]],[b[0],t,b[1]],[a[0],t,a[1]]],skin,o.kind??part.face,o.tint??0xffffff,0,u+(j%2?o.step??0:0),o.step?long+2*o.step:long);u+=hypot(b[0]-a[0],b[1]-a[1])}}
 if(o.name){const c:XZ=[q.reduce((s,p)=>s+p[0],0)/n,q.reduce((s,p)=>s+p[1],0)/n];k.solids.push({c:q.map(p=>[p[0],0,p[1]]),y0,y1,skin,name:o.name});k.feet.push({name:o.name,c:q.map(p=>[p[0],p[1]])});void c}
}
const drawn=(p:XZ[],by:number)=>{const n=p.length,x=p.reduce((s,q)=>s+q[0],0)/n,z=p.reduce((s,q)=>s+q[1],0)/n;return p.map(([a,b]):XZ=>{const d=hypot(a-x,b-z),t=1-by/d;return [x+(a-x)*t,z+(b-z)*t]})}
// Offices with a pier of pale stone every two and a half metres and a floor of machines half way up; on top a screen of slats under a rail.
function round_(k:Kit,plan:XZ[],H:number,machines:number,seed:number,name:string){
 const low=k.low,wall=0xa9aba9,storey=4.2,own={form:0 as const,wall,trim:0xc4bfb6,storey,bay:1.63,wide:1.02,tall:2.9,sill:.72,reveal:.34,seed,use:0 as const,lit:.24,warm:4.1,power:.9,blinds:.10,aged:.03}
 const f=k.skin({...own,glass:0x2c5f6b,shine:.045}),vents=k.skin({...own,glass:0x2e2721,shine:.012,lit:0,blinds:0}),side=k.skin({form:3,wall:0x5f7f84,trim:0x6d8a8e,glass:0x2c5a63,shine:.11,storey,bay:1.5,wide:1.36,tall:3.6,sill:.3,use:0,lit:.2,aged:.03}),dark=k.skin({form:5,wall:0x3d3a37,storey:4.2,bay:2.45,wide:1.6,tall:3.4,use:3,lit:0})
 const m=storey*round(machines/storey),top=storey*round((H-9)/storey)+.9
 shaft(k,plan,0,machines?m:top,f,{name});if(machines){shaft(k,plan,m,m+storey,vents);shaft(k,plan,m+storey,top,f)}
 // The piers stand out a hand's breadth, so that the sun draws them, and so does the band of white stone at every floor.
 if(!low){const q=right(plan),n=q.length;for(let i=0;i<n;i++){
  const a=q[i],b=q[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1]),c=round(l/4.9),s=new Site(k,a[0],a[1],atan2(a[1]-b[1],b[0]-a[0]))
  // Where the drum ends a narrow side of glass goes up between it and the back.
  if(machines&&l>10&&a[1]+b[1]>-490)s.lump(.3,l-.3,-.1,.2,3,top,side,0x5f7f84)
  else for(let j=0;j<=c;j++){const u=l*j/max(1,c);s.lump(u-.26,u+.26,-.05,.40,3,top,f,0xc0bbb2)}
  for(let y=storey;y<top-1;y+=storey)s.lump(0,l,-.05,.22,y-.34,y+.30,f,0xc9c5bd)}}
 shaft(k,drawn(plan,-.3),top-.9,top+.5,f,{kind:part.plain,tint:0xb9b5ac});shaft(k,drawn(plan,3.2),top+.4,H-2.6,dark);shaft(k,drawn(plan,.5),H-.75,H-.2,dark,{kind:part.plain,tint:0xc3c7c6});shaft(k,drawn(plan,.5),top+3.4,top+3.75,dark,{kind:part.plain,tint:0xb3b8b7})
 {const q=drawn(right(plan),.5);q.forEach((a,i)=>{const b=q[(i+1)%q.length],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/(low?6:2.4))),s=new Site(k,a[0],a[1],atan2(a[1]-b[1],b[0]-a[0]));for(let j=0;j<n;j++)s.lump(l*j/n-.13,l*j/n+.13,-.26,0,top,H-.6,dark,0xc6cac9)})}
}
// Flats of twenty-eight floors in the colour of sand: a middle that stands out, wings that end two floors lower, a lattice on top.
function home(k:Kit,[x,z,W,D,deg,H]:readonly [number,number,number,number,number,number],i:number){
 // Its long side looks half to the ring. u runs to the right of someone who stands there.
 const low=k.low,a=deg*PI/180,ux=Math.cos(a),uz=Math.sin(a),way=ux*z-uz*x>0?-1:1,s=new Site(k,x,z,atan2(-uz*way,ux*way),`flats ${i}`),h=W/2,d=D/2,storey=3,seed=luck(i,4),wall=[0xe6ddcb,0xebe2d0,0xe0d8c6][i%3]
 const night={use:1 as const,lit:.27+.12*luck(i,1),warm:2.9+.5*luck(i,2),power:.9,blinds:.45,seed}
 const f=k.skin({form:0,wall,trim:0xcbc2b1,glass:0x23272d,shine:.045,storey,bay:3.05,wide:1.86,tall:1.86,sill:.72,reveal:.22,foot:5,aged:.35,...night}),g=k.skin({form:1,wall:0xdcd3bf,trim:0x7d7074,glass:0x2a2c34,shine:.045,storey,bay:1.75,wide:1.02,tall:1.9,sill:.65,reveal:.3,foot:5,aged:.3,...night}),e=k.skin({form:5,wall:0x363334,storey,bay:3,wide:2.2,tall:2.3,use:3,lit:0})
 const Y=5+storey*floor((H-5-14)/storey),T=Y+storey*3+.8,ledge=0xcfc8b7
 s.foot([[-h,d],[h,d],[h,-d],[-h,-d]]);s.box(-h,h,-d,d,0,Y,f);s.box(-h*.84,h*.84,-d*.9,d*.9,Y,T,f)
 for(const [y,o,w] of [[Y-.2,.55,1],[Y-storey*5,.28,1],[T-.1,.5,.84],[14,.4,1]] as const)s.lump(-h*w-o,h*w+o,-d-o,d+o,y,y+.55,f,ledge)
 for(const v of [-1,1]){
  // The bay in the middle with its row of brown panels, two darker slots for the machines beside it.
  const w0=v>0?d-.4:-d-1.1,w1=v>0?d+1.1:-d+.4;s.box(-h*.17,h*.17,w0,w1,4,T+2.6,g);s.lump(-h*.17-.3,h*.17+.3,w0-.3,w1+.3,T+2.5,T+3.1,f,ledge)
  for(const u of [-.6,.6])s.box(u*h-1.1,u*h+1.1,v>0?d-.4:-d-.12,v>0?d+.12:-d+.4,6,Y-3,e)
  if(!low){for(const u of [-1,-.8,-.4,-.21,.21,.4,.8,1])s.lump(u*h-.42,u*h+.42,v>0?d-.1:-d-.42,v>0?d+.42:-d+.1,4,Math.abs(u)>.85?Y:T,f,0xc7bead)
   // Balconies: a slab and a rail of grey glass, two stacks, not one like the other.
   for(let y=8,j=0;y<Y-2;y+=storey,j++)for(const u of [-.3,.3]){s.lump(u*h-1.7,u*h+1.7,v>0?d-.1:-d-1.05,v>0?d+1.05:-d+.1,y-.16,y+.04,f,0xb2ab9b);s.lump(u*h-1.7,u*h+1.7,v>0?d+.96:-d-1.04,v>0?d+1.04:-d-.96,y+.04,y+1.02,f,luck(i,j,u)<.3?0x85878b:0xa3a6a8)}}
 }
 // The lattice: posts with the sky between them.
 const n=low?5:round(W*.84/2.1);for(const v of [-1,1])for(let j=0;j<=n;j++){const u=-h*.84+W*.84*j/n;s.lump(u-.28,u+.28,v*d*.9-.28,v*d*.9+.28,T+.4,T+3.3,f,0xc6bdac)}for(const y of [T+1.8,T+3.2])for(const v of [-1,1])s.lump(-h*.84-.3,h*.84+.3,v*d*.9-.24,v*d*.9+.24,y,y+.45,f,0xc6bdac)
 for(const u of [-h*.84,h*.84])for(let j=0;j<=2;j++)s.lump(u-.28,u+.28,-d*.9+D*.9*j/2-.28,-d*.9+D*.9*j/2+.28,T+.4,T+3.3,f,0xc6bdac);s.lump(-h*.4,h*.36,-d*.5,d*.45,T,T+3.9,f,0xb7b0a0);s.lump(h*.05,h*.3,-d*.4,d*.3,T+3.9,T+6.2,f,0xb1aa98)
}
// Grey stone, almost without windows but for one field of balconies in the middle and more of them on its left corner.
function stone(k:Kit,H:number){
 const low=k.low,storey=3.12,wall=0x909a9c,b=k.skin({form:0,wall,trim:0x9aa3a6,glass:0x4d5b60,storey:3.12,bay:9,wide:.6,tall:2.2,sill:.5,reveal:.2,seed:.37,use:0,lit:.1,warm:3.6,aged:.45}),bare=k.skin({form:4,wall,storey:1.56,bay:1.5,wide:1,tall:1,use:3,lit:0,aged:.5}),deep=k.skin({form:0,wall:0x677173,trim:0x848c8f,glass:0x27343a,shine:.05,storey,bay:4.3,wide:3.4,tall:2.3,sill:.1,reveal:.5,seed:.71,use:1,lit:.3,warm:3.1,power:.9,blinds:.4})
 shaft(k,grey,0,H,bare,{name:'grey stone'});const s=new Site(k,(39.3-7.6)/2,(-323.6-314.8)/2,atan2(8.8,46.9)),h=23.8
 // Two fields of narrow windows left and right, the balconies between them.
 for(const [a,c] of [[-13.6,-10.2],[13.2,15.4]])s.box(a,c,-.6,.14,8,H-7.5,b);s.box(-7.6,9.4,-.6,.1,8,H-6,deep)
 for(let y=H-6-storey,j=0;y>12;y-=storey,j++){const q=luck(j,3);s.lump(-7.7,9.5,0,1.3,y-.18,y+.06,bare,0x9fa8aa);s.lump(-7.7,9.5,1.18,1.3,y+.06,y+(low?.95:.2),bare,low?0x7d8789:0x9fa8aa);if(!low){s.lump(-7.7,9.5,1.18,1.26,y+.9,y+1.02,bare,0xb1babb);for(let u=-7.7;u<9.4;u+=1.42)s.lump(u,u+.1,1.18,1.28,y+.1,y+.95,bare,0x99a2a3)}
  // The slabs at the corner stand out over the edge.
  s.lump(-h-1.7,-h+3.4,-7,.9,y-.22,y+.85,bare,q<.4?0x848d90:0x969fa1)}
 for(const u of [-h+4.4,-9.2,11.4,h-5.2])s.lump(u-.25,u+.25,0,.35,4,H-.5,bare,0x7c8588);s.lump(-h-.2,h+.2,-.3,.5,H-.7,H+.1,bare,0xa1aaac);s.lump(-10,12,-13,-4,H,H+3.4,bare,0x838c8f)
}
export const plan:Plan=low=>{
 const k=new Kit(low);k.plain=true;k.mist=.5
 // Far things first.
 {const s=new Site(k,137,-906,-.15,'far office'),f=k.skin({form:3,wall:0x8a979f,trim:0x9aa7ae,glass:0x5b7180,shine:.2,storey:4,bay:1.6,wide:1.4,tall:2.8,use:0,lit:.3,warm:4.2,away:40});s.foot([[-14,12],[14,12],[14,-12],[-14,-12]]);s.box(-14,14,-12,12,0,120,f);s.lump(-10,10,-8,8,120,127,f,0x7d8a92)}
 // The white one: two hundred and seventy-six metres, its windows shifted by half a bay from floor to floor.
 {const f=k.skin({form:0,wall:0xd3d9dc,trim:0xdde2e4,glass:0x3b5265,shine:.06,storey:4.3,bay:3.4,wide:2.1,tall:2.3,sill:1,reveal:.3,seed:.13,use:0,lit:.3,warm:4.4,power:1,blinds:.10,aged:.02});shaft(k,chequered,0,4.3*62,f,{storey:4.3,step:1.7,name:'white tower'});shaft(k,drawn(chequered,3),4.3*62,276,f,{kind:part.plain,tint:0xd2d8da})}
 round_(k,lowerOne,85,0,.29,'lower office');stone(k,99);round_(k,cylinder,130,69,.83,'round office')
 ;[...homes.keys()].sort((a,b)=>hypot(homes[b][0],homes[b][1])-hypot(homes[a][0],homes[a][1])).forEach(i=>home(k,homes[i],i))
 return k
}
// What the survey need not put up again: [x, z, radius].
export const built:readonly (readonly [number,number,number])[]=[[-57,-245,20],[-46,-364,25],[-181,-400,20],[22,-329,24],...homes.map(([x,z])=>[x,z,8] as const)]

// What stands behind the main stand of Baji Koen: the two white slabs of the housing estate in Kamiyoga with their stair towers,
// the long brown one and the beige one on the left, on the right the science building of the university of agriculture and the
// old people's home before it. Footprints come from OpenStreetMap where it has them, heights and faces from photographs.
import type {Plan} from './city'
import {Kit,luck,part,Site} from './kit'

const {PI,atan2,floor,hypot,round}=Math
type End=readonly [number,number]
type Slab={
 // Ends of the axis: the far one, then the one with the gable that is seen. Depth, floors, foot over the sand.
 a:End,b:End,deep:number,floors:number,foot:number,wall:number,gable:number,rail:number,tower?:readonly [along:number,off:number,size:number,high:number],/* colour of the stair tower where it is not the gable's */head?:number,seed:number
 // Height of a floor where it is not 2.85 m, and whether every balcony is closed by the same sheet.
 storey?:number,shut?:true
}
const slabs:readonly Slab[]=[
 {a:[-22,-169],b:[17,-139.5],deep:8,floors:10,foot:2.9,wall:0x8b8982,gable:0xfbfaf7,rail:0xfbfaf8,tower:[-2.1,-11.7,5.1,7.4],seed:3},
 {a:[35,-191],b:[66,-167.5],deep:9,floors:10,foot:3.4,wall:0x8b8982,gable:0xf9f8f5,rail:0xf9f8f6,tower:[-38.4,-9,4.7,6.8],seed:8},
 {a:[-203.5,-224.6],b:[-131.1,-206.6],deep:16.5,floors:9,foot:4.8,wall:0x7d746d,gable:0x8a7d80,rail:0xe3dcd2,tower:[-13,-13,5.4,9.6],head:0xe9e3d3,seed:5},
 {a:[-190,-300.5],b:[-114,-280.5],deep:15,floors:11,foot:2.3,wall:0x82796f,gable:0xb9aea2,rail:0xdcd1c4,tower:[-18.9,-3,3.4,8.2],seed:11},
 // Beyond the left end of the east stand, from the wide photograph of a dressage evening: dark flats behind panes of grey glass, their
 // first bays a floor lower, and before them a yellow house with red balconies and a white stair.
 {a:[191.8,-163.8],b:[197.6,-159.8],deep:12,floors:7,foot:.4,storey:3.1,wall:0x3b3733,gable:0xb59f84,rail:0x82918b,seed:21,shut:true},
 {a:[197.6,-159.8],b:[228.4,-138.6],deep:12,floors:8,foot:.4,storey:3.1,wall:0x3b3733,gable:0xb59f84,rail:0x82918b,seed:23,shut:true},
 {a:[169.4,-120.4],b:[185.9,-109.1],deep:12,floors:5,foot:2.1,storey:3.1,wall:0xcfc7a0,gable:0xe2dcae,rail:0xa22a2a,tower:[-15.6,-8.6,5,4.7],seed:27,shut:true}]
function flats(k:Kit,o:Slab,i:number){
 const low=k.low,[ax,az]=o.a,[bx,bz]=o.b,L=hypot(bx-ax,bz-az),D=o.deep,S=o.storey??2.85,s=new Site(k,(ax+bx)/2,(az+bz)/2,atan2(az-bz,bx-ax),`flats ${i}`),h=L/2,d=D/2,y0=o.foot,H=y0+o.floors*S
 const pairs=i===2;const night={use:1 as const,lit:.13,warm:3.1+.6*luck(i,2),power:.8,blinds:.55,seed:luck(o.seed,1)},aged=i<2?.2:.6
 const f=k.skin({form:0,wall:o.wall,trim:0x8b877f,glass:0x2a3034,shine:i<2?.05:.022,storey:S,bay:3.1,wide:2.55,tall:2.15,sill:.1,reveal:.2,aged,...night}),g=k.skin({form:0,wall:o.gable,trim:pairs?0xd9d2c8:o.gable,glass:pairs?0x8d8a86:0x2a3034,shine:pairs?.10:.05,storey:S,bay:D/(pairs?2.02:1.02),wide:pairs?1.7:1.1,tall:pairs?.8:1.1,sill:1,reveal:.1,aged:.12,...night}),bare=k.skin({form:4,wall:o.gable,storey:S,bay:3,wide:1,tall:1,use:3,lit:0,aged:aged/2})
 s.foot([[-h,d],[h,d],[h,-d],[-h,-d]]);s.box(-h,h-.3,-d,d,0,H,f);s.box(h-.35,h,-d-.1,d+.1,0,H+.5,g)
 s.box(-h,-h+.35,-d-.1,d+.1,0,H+.5,g);s.lump(-h-.2,h+.2,-d-.4,d+1.7,H,H+.38,bare,o.rail)
 // A walk before every flat: its slab, then a wall to lean on here, a rail of thin bars there, and a wing between two neighbours.
 for(let j=1;j<o.floors;j++){const y=y0+j*S;s.lump(-h,h-.4,d-.1,d+1.45,y-.18,y+.02,bare,o.rail)
  const bay=6.2,n=round((L-.4)/bay),w=(L-.4)/n;for(let q=0;q<n;q++){const u=-h+q*w,own=luck(o.seed,j,q)
   // Two in three have a wall to lean on, white and washed by the rain, the rest a rail of thin bars.
   if(o.shut||(q+j*(i&1))%3!==1)s.lump(u+.05,u+w-.05,d+1.33,d+1.45,y,y+1.12,bare,o.rail);else if(low)s.lump(u,u+w,d+1.36,d+1.42,y+.3,y+1.1,bare,0x8d8c88);else{s.lump(u,u+w,d+1.36,d+1.43,y+1.04,y+1.12,bare,0xc9c8c3);s.lump(u,u+w,d+1.36,d+1.43,y+.1,y+.17,bare,0xc9c8c3);for(let r=0;r<w;r+=.42)s.lump(u+r,u+r+.05,d+1.37,d+1.42,y+.1,y+1.1,bare,0xbdbcb7)}
   if(!low){s.lump(u-.05,u+.05,d,d+1.4,y,y+S-.3,bare,0xc9c5bd);if(own<.42)s.lump(u+1.2+own*4,u+2.1+own*4,d+.3,d+.65,y,y+.75,bare,0xa9a9a5);if(own>.86)s.lump(u+.8,u+2.6,d+.9,d+.96,y+1.25,y+1.8,bare,[0xd8dde0,0x6f86a0,0xc9b7a2,0xb06a5c][floor(own*97)%4])}}}
 // On the roof: vents, tanks, a rail.
 if(!low){for(let q=0;q<9;q++){const u=-h+L*(q+.3+.5*luck(o.seed,q))/9;s.lump(u,u+.5+luck(q,i),-1-2*luck(q,2),.4,H+.4,H+1+.5*luck(q,3),bare,0xb5b3ac)}}
 if(o.tower){const [u,w,q,up]=o.tower,x=h+u,T=H+up,own=o.head??o.gable,stair=o.head?k.skin({form:4,wall:own,storey:S,bay:3,wide:1,tall:1,use:3,lit:0,aged:.12}):bare;s.box(x-q/2,x+q/2,w-q/2,w+q/2,0,T,stair);s.solid([[x-q/2,w+q/2],[x+q/2,w+q/2],[x+q/2,w-q/2],[x-q/2,w-q/2]],0,T,stair)
  // Its windows look along the gable, one to a floor. On top a cage of pale tubes round the head of the lift.
  const dark=k.skin({form:0,wall:own,trim:own,glass:0x2c3236,shine:.05,storey:S,bay:q,wide:.8,tall:.95,sill:1,reveal:.2,seed:.4,use:3,lit:0,aged:.1});s.box(x+q/2-.2,x+q/2+.06,w-q/2+.6,w+q/2-.6,y0,T-2,dark);if(!low)s.lump(x-.08,x+.08,w+q/2,w+q/2+.08,4,T,bare,0xd5d2cb)
  const r=q*.27;s.lump(x-r*.7,x+r*.7,w-r*.7,w+r*.7,T,T+1.5,bare,0xc9c3b8);if(!low){for(let j=0;j<4;j++)for(const e of [-1,1])s.lump(x-r+j*r*.66-.06,x-r+j*r*.66+.06,w+e*r-.06,w+e*r+.06,T,T+2.1,bare,0xc8b9a8);for(const y of [1.1,2])s.lump(x-r-.08,x+r+.08,w-r-.08,w+r+.08,T+y,T+y+.1,bare,0xcfc3b4);s.lump(x+r*.6,x+r*.6+.07,w,w+.07,T+2,T+4.6,bare,0xb9b6b0)}}
}
// A quarter of an hour after sunset, from photograph 1063: grey light on every wall, more on those towards the north-west.
export const lastLight=[3.0,3.05,3.45,-.50,-.60] as const
// The town is drawn with the light that ends outside the masts (web/light/air.ts), a sixtieth of it that far out. The flats have a shader of their own.
const flatLight=[lastLight[0]*.017,lastLight[1]*.017,lastLight[2]*.017,lastLight[3],lastLight[4]] as const
export const plan:Plan=low=>{
 const k=new Kit(low);k.plain=true;k.mist=.8;k.shade=1.4;k.late=.12;k.last=flatLight;k.town=.10;k.hides=.42
 // The science building: brown panels between bands of glass, a glass storey set back on top.
 {const s=new Site(k,88,-334,.66,'science building'),f=k.skin({form:2,wall:0xa39184,trim:0xc6bbb0,glass:0x33434a,shine:.07,storey:4.1,bay:3.4,wide:2.7,tall:2.2,sill:1,reveal:.35,use:0,lit:.3,warm:4.2,aged:.3}),g=k.skin({form:3,wall:0x6a7c80,trim:0x9aa7a9,glass:0x7ba1a1,shine:.14,storey:4.6,bay:1.9,wide:1.75,tall:4.1,use:0,lit:.3,warm:4.4}),q=k.skin({form:4,wall:0xc4bfb5,storey:4,bay:4,wide:1,tall:1,use:3,lit:0})
  s.foot([[-56,20],[50,20],[50,-20],[-56,-20]]);s.box(-56,50,-20,20,0,38,f);s.lump(-57,51,-21,21.4,37.6,38.3,q,0xc9c5bb);s.box(-38,46,-17,17,38.3,44.4,g);s.lump(-39.5,47.5,-18,18.5,44.2,44.9,q,0xb8bbb8);if(!low)for(const u of [-24,-8,14,34])s.lump(u,u+5,-9,2,44.9,46.6,q,0x9b9d9a)}
 // Offices on the ring road: dark glass and pale bands by turns, two floors set back under a flat brim.
 {const s=new Site(k,194,-344,.72,'offices of the ring road'),f=k.skin({form:2,wall:0xb7b6b4,trim:0x6f6664,glass:0x2c363c,shine:.07,storey:4.3,bay:3,wide:2.7,tall:2.5,sill:.9,reveal:.3,use:0,lit:.3,warm:4,aged:.12}),t=k.skin({form:3,wall:0x4a4c50,trim:0x5a5c60,glass:0x3a464c,shine:.10,storey:4,bay:2.4,wide:2.2,tall:3.3,use:0,lit:.2,warm:4});s.foot([[-30,18],[30,18],[30,-18],[-30,-18]]);s.box(-30,30,-18,18,0,40,f);s.lump(-31,31,-19,19.4,39.6,40.5,f,0xc6c4c1);s.box(-26,26,-15,15,40.5,48.6,t);s.lump(-28.5,28.5,-17,17.6,48.4,49.2,f,0x8d8b8c);if(!low)s.lump(-12,6,-7,5,49.2,51,f,0x77787a)}
 // Low and long before it, behind the trees: the home.
 {const s=new Site(k,60,-129,-.33,'home'),f=k.skin({form:0,wall:0xb9ab9b,trim:0xcfc8bd,glass:0x2f373b,shine:.05,storey:3.1,bay:3.6,wide:1.9,tall:1.7,sill:.6,reveal:.25,use:1,lit:.4,warm:3,blinds:.5,aged:.35});s.foot([[-30,10],[30,10],[30,-10],[-30,-10]]);s.box(-30,30,-10,10,0,12.6,f);s.box(-16,30,-9,8,12.6,15.6,f);s.lump(-30.4,30.4,-10.4,10.5,12.5,12.95,f,0xd3cdc2);s.lump(-16.4,30.4,-9.4,8.5,15.5,15.9,f,0xcfc9be)}
 ;[...slabs.keys()].reverse().forEach(i=>flats(k,slabs[i],i));void part;void PI
 return k
}
// What the survey need not put up again: [x, z, radius].
export const built:readonly (readonly [number,number,number])[]=[[14,-156,30],[-172,-218,20],[-151,-291,20],[83,-340,25],[203,-343,22],[61,-129,20],[20,-141,9],[26,-140,9],[228,-161,20],[193,-125,8],[188,-172,6],[172,-113,13],[182,-106,8]]

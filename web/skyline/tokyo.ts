// What stands behind the main stand of Baji Koen: the two white slabs of the housing estate in Kamiyoga with their stair towers,
// the long brown one and the beige one on the left, on the right the science building of the university of agriculture and the
// old people's home before it. Footprints come from OpenStreetMap where it has them, heights and faces from photographs.
import type {Plan} from './city'
import {Kit,luck,part,Site} from './kit'

const {PI,atan2,floor,hypot,round}=Math
type End=readonly [number,number]
type Slab={
 // Ends of the axis: the far one, then the one with the gable that is seen. Depth, floors, foot over the sand.
 a:End,b:End,deep:number,floors:number,foot:number,wall:number,gable:number,rail:number,tower?:readonly [along:number,off:number,size:number,high:number],seed:number
}
const slabs:readonly Slab[]=[
 {a:[-20.5,-171],b:[18.5,-141.5],deep:13,floors:10,foot:1,wall:0xdfdedb,gable:0xefeeeb,rail:0xf0efec,tower:[3.4,-1,6.2,8.6],seed:3},
 {a:[35,-191],b:[66,-167.5],deep:12.5,floors:10,foot:1,wall:0xdcdbd7,gable:0xecebe8,rail:0xeeedea,tower:[-43,-2,6,8.2],seed:8},
 {a:[-209,-226],b:[-136.5,-208],deep:17,floors:11,foot:3.5,wall:0x8a8078,gable:0x6b4f49,rail:0xc8c3b9,tower:[-30,-3,7,7.5],seed:5},
 {a:[-190,-300.5],b:[-114,-280.5],deep:15,floors:11,foot:1.6,wall:0xa9a196,gable:0xa79f94,rail:0xc4beb3,tower:[-22,-3,6,6],seed:11}]
function flats(k:Kit,o:Slab,i:number){
 const low=k.low,[ax,az]=o.a,[bx,bz]=o.b,L=hypot(bx-ax,bz-az),D=o.deep,S=2.85,s=new Site(k,(ax+bx)/2,(az+bz)/2,atan2(az-bz,bx-ax),`flats ${i}`),h=L/2,d=D/2,y0=o.foot,H=y0+o.floors*S
 const night={use:1 as const,lit:.34,warm:3.1+.6*luck(i,2),power:.8,blinds:.55,seed:luck(o.seed,1)}
 const f=k.skin({form:0,wall:o.wall,trim:0x8b877f,glass:0x2a3034,shine:.05,storey:S,bay:3.1,wide:2.3,tall:2,sill:.15,reveal:.2,aged:.6,...night}),g=k.skin({form:0,wall:o.gable,trim:o.gable,glass:0x2a3034,shine:.05,storey:S,bay:D/1.02,wide:1.1,tall:1.1,sill:1,reveal:.2,aged:.3,...night}),bare=k.skin({form:4,wall:o.gable,storey:S,bay:3,wide:1,tall:1,use:3,lit:0,aged:.3})
 s.foot([[-h,d],[h,d],[h,-d],[-h,-d]]);s.box(-h,h-.3,-d,d,0,H,f);s.box(h-.35,h,-d-.1,d+.1,0,H+.5,g)
 s.box(-h,-h+.35,-d-.1,d+.1,0,H+.5,g);s.lump(-h-.2,h+.2,-d-.4,d+1.7,H,H+.38,bare,o.rail)
 // A walk before every flat: its slab, then a wall to lean on here, a rail of thin bars there, and a wing between two neighbours.
 for(let j=1;j<o.floors;j++){const y=y0+j*S;s.lump(-h,h-.4,d-.1,d+1.45,y-.18,y+.02,bare,o.rail)
  const bay=6.2,n=round((L-.4)/bay),w=(L-.4)/n;for(let q=0;q<n;q++){const u=-h+q*w,own=luck(o.seed,j,q)
   if(q%2===(i&1))s.lump(u+.05,u+w-.05,d+1.33,d+1.45,y,y+1.12,bare,own<.2?0xb9b6ae:o.rail);else if(low)s.lump(u,u+w,d+1.36,d+1.42,y+.3,y+1.1,bare,0x8d8c88);else{s.lump(u,u+w,d+1.36,d+1.43,y+1.04,y+1.12,bare,0xc9c8c3);s.lump(u,u+w,d+1.36,d+1.43,y+.1,y+.17,bare,0xc9c8c3);for(let r=0;r<w;r+=.42)s.lump(u+r,u+r+.05,d+1.37,d+1.42,y+.1,y+1.1,bare,0xbdbcb7)}
   if(!low){s.lump(u-.05,u+.05,d,d+1.4,y,y+S-.3,bare,o.rail);if(own<.42)s.lump(u+1.2+own*4,u+2.1+own*4,d+.3,d+.65,y,y+.75,bare,0xc4c4c0);if(own>.62)s.lump(u+.8,u+.8+2.4*own,d+1.0,d+1.06,y+1.15,y+1.75,bare,[0xd8dde0,0x6f86a0,0xc9b7a2,0xb06a5c][floor(own*97)%4])}}}
 // On the roof: vents, tanks, a rail.
 if(!low){for(let q=0;q<9;q++){const u=-h+L*(q+.3+.5*luck(o.seed,q))/9;s.lump(u,u+.5+luck(q,i),-1-2*luck(q,2),.4,H+.4,H+1+.5*luck(q,3),bare,0xb5b3ac)}}
 if(o.tower){const [u,w,q,up]=o.tower,x=h+u,T=H+up;s.box(x-q/2,x+q/2,w-q/2,w+q/2,0,T,bare);s.solid([[x-q/2,w+q/2],[x+q/2,w+q/2],[x+q/2,w-q/2],[x-q/2,w-q/2]],0,T,bare)
  const dark=k.skin({form:0,wall:o.gable,trim:o.gable,glass:0x2c3236,shine:.05,storey:S,bay:q,wide:.9,tall:1,sill:1,reveal:.2,seed:.4,use:3,lit:0,aged:.5});s.box(x-q/2+.6,x+q/2-.6,w+q/2,w+q/2+.05,4,T-1.5,dark)
  s.lump(x-1.7,x+1.7,w-1.5,w+1.5,T,T+1.5,bare,0xb9b4aa);if(!low)for(let j=0;j<5;j++)s.lump(x-1.6+j*.7,x-1.4+j*.7,w+1.4,w+1.6,T+1.5,T+2.6,bare,0xa7836e)}
}
export const plan:Plan=low=>{
 const k=new Kit(low);k.plain=true;k.mist=.25
 // The science building: brown panels between bands of glass, a glass storey set back on top.
 {const s=new Site(k,88,-334,.66,'science building'),f=k.skin({form:2,wall:0x7d5f55,trim:0xb9b2a8,glass:0x33434a,shine:.07,storey:4.1,bay:3.4,wide:2.7,tall:2.2,sill:1,reveal:.35,use:0,lit:.3,warm:4.2,aged:.3}),g=k.skin({form:3,wall:0x5a6a70,trim:0x8a979b,glass:0x4d6a70,shine:.14,storey:4.6,bay:1.9,wide:1.75,tall:4.1,use:0,lit:.3,warm:4.4}),q=k.skin({form:4,wall:0xc4bfb5,storey:4,bay:4,wide:1,tall:1,use:3,lit:0})
  s.foot([[-56,20],[56,20],[56,-20],[-56,-20]]);s.box(-56,56,-20,20,0,28,f);s.lump(-57,57,-21,21.4,27.6,28.3,q,0xc9c5bb);s.box(-38,20,-14,15,28.3,35.6,g);s.lump(-39.5,21.5,-15,16.5,35.4,36,q,0xb8bbb8);if(!low)for(const u of [-24,-8,14])s.lump(u,u+5,-9,2,36,38,q,0x9b9d9a)}
 {const s=new Site(k,203,-347,.72,'offices of the ring road'),f=k.skin({form:2,wall:0xb3b2ac,trim:0x8f918e,glass:0x36454c,shine:.07,storey:3.9,bay:3,wide:2.6,tall:2.1,sill:.9,reveal:.3,use:0,lit:.3,warm:4,aged:.3});s.foot([[-30,18],[30,18],[30,-18],[-30,-18]]);s.box(-30,30,-18,18,0,38,f);s.box(-24,20,-12,12,38,45,f);s.lump(-31,31,-19,19,37.8,38.4,f,0xa9a9a4)}
 // Low and long before it, behind the trees: the home.
 {const s=new Site(k,60,-129,-.33,'home'),f=k.skin({form:0,wall:0xb9ab9b,trim:0xcfc8bd,glass:0x2f373b,shine:.05,storey:3.1,bay:3.6,wide:1.9,tall:1.7,sill:.6,reveal:.25,use:1,lit:.4,warm:3,blinds:.5,aged:.35});s.foot([[-30,10],[30,10],[30,-10],[-30,-10]]);s.box(-30,30,-10,10,0,12.6,f);s.box(-16,30,-9,8,12.6,15.6,f);s.lump(-30.4,30.4,-10.4,10.5,12.5,12.95,f,0xd3cdc2);s.lump(-16.4,30.4,-9.4,8.5,15.5,15.9,f,0xcfc9be)}
 ;[...slabs.keys()].reverse().forEach(i=>flats(k,slabs[i],i));void part;void PI
 return k
}
// What the survey need not put up again: [x, z, radius].
export const built:readonly (readonly [number,number,number])[]=[[14,-156,30],[-172,-218,20],[-151,-291,20],[83,-340,25],[203,-343,22],[61,-129,20],[20,-141,9],[26,-140,9]]

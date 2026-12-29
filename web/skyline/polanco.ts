// The hotels and towers of Campos Elíseos, which stand over the trees behind the north end of Campo Marte: their footprints lie
// where an air picture has them, the heights are read off a photograph that was taken in the ring at the southern rail. The rest
// of the town comes from the map (tools/assets/places/skyline.py); most of it hides behind the wood.
import type {Plan} from './city'
import {Kit,luck,part,Site} from './kit'
import plan_ from './mexico.json'
import {raised,type Row} from './real'
import {clutter} from './roofs'
import {stained} from './towers'

const {PI,sin,cos,floor,min}=Math
type XZ=[number,number]
// Slabs of balconies along a front, a rail before them, and here and there somebody's awning or plants.
const decks=(s:Site,u0:number,u1:number,w:number,out:number,y0:number,y1:number,step:number,skin:number,slab:number,rail:number,low:boolean)=>{for(let y=y0,i=0;y<y1;y+=step,i++){s.lump(u0,u1,w-.1,w+out,y-.28,y,skin,slab);if(!low){s.box(u0+.06,u1-.06,w,w+out-.06,y,y+.95,skin,part.plain,rail);if(luck(i,u0)<.22){const u=u0+(u1-u0)*luck(i,2);s.lump(u,min(u+2.4,u1-.2),w+.1,w+out-.2,y+.95,y+1.5+.5*luck(i,3),skin,stained(0x5d6b45,.8+.3*luck(i,4)))}}}}
export const plan:Plan=low=>{
 const k=new Kit(low);k.plain=true;k.ahead=-112;k.back=[-112,-112];k.clear=.9;k.tone=.90;k.shade=1.30;k.smog=.9
 // Two houses on the east have been replaced by higher ones since the map was drawn, see below.
 raised(k,(plan_ as Row[]).filter(q=>q[6]!==5&&q[6]!==8),low)
 const bare=k.skin({form:4,wall:0xb8b2a6,storey:3.2,bay:5,wide:3,tall:2,aged:.5}),even=k.skin({form:4,wall:0xb8b2a6,storey:3.2,bay:5,wide:3,tall:2,aged:.06})
 // Flats in grey concrete, twenty-seven floors on a lot of sixteen metres: fins and ledges to the west, balconies over the whole
 // width to the avenue, and at the top three floors of frames without anything in them.
 {const s=new Site(k,100.2,-205.6,.203,'Tower on Reforma'),H=84,S=3.12,c=0xaeaca5,w=k.skin({form:2,wall:0x96958f,trim:0xb0afa9,glass:0x2f3e4c,shine:.17,storey:S,bay:6.2,wide:5.8,tall:2.42,sill:.40,reveal:.5,foot:9,use:1,lit:.3,blinds:.16,aged:.25})
  s.box(-8,8,-37.5,0,0,H,w);decks(s,-8.3,8.3,0,1.9,10,H,S,w,0xb9b8b3,0x8c9ea8,low)
  for(let y=10;y<H;y+=low?S*2:S){s.lump(-8.75,-8,-37.8,.2,y-.10,y+.08,w,c);if(!low)s.lump(-8.6,-8,-37.8,.2,y-.52,y-.36,w,0x9f9e98)};for(let i=0;i<=6;i++)s.lump(-9,-8,-37.4+i*6.2-.22,-37.4+i*6.2+.22,6,H+[0,1.5,3,4.5,6,6,6][i],w,0xbcbab3)
  for(let i=3;i<=6;i++){s.lump(8,8.6,-37.4+i*6.2-.22,-37.4+i*6.2+.22,H-8,H+6,w,0xa8a69f);s.lump(-9,8.6,-37.4+i*6.2-.22,-37.4+i*6.2+.22,H+5.5,H+6,w,c)}
  s.lump(-9,-8.6,-19,.2,H+5.5,H+6,w,0xbcbab3);s.lump(8.2,8.6,-19,.2,H+5.5,H+6,w,c);s.lump(-9,8.6,-.2,.2,H+2.6,H+3,w,c);s.lump(-5,5,-34,-16,H,H+3.4,w,0x8f8d87)}
 // Its neighbour in orange plaster with a hood of red tiles.
 {const s=new Site(k,118,-210.9,.224,'Orange house'),H=62,w=k.skin({form:0,wall:0xbd9482,trim:0xc6a191,glass:0x3d4a56,shine:.16,storey:3.45,bay:5.6,wide:4.7,tall:1.55,sill:.95,reveal:.35,foot:7,use:1,lit:.25,blinds:.16,aged:.18})
  s.box(-8.8,8.8,-27,0,0,H,w);const q=(e:number):XZ[]=>[[-8.8-e,e],[8.8+e,e],[8.8+e,-27-e],[-8.8-e,-27-e]];s.tube(q(.7),q(-3),H,H+3.4,w,part.plain,0x9a5544);s.lump(-4,3,-20,-12,H+3,H+6,w,0xa58173);for(let y=8;y<H;y+=6.9)s.lump(-9,9,-.2,.35,y,y+.3,w,0x8f695b)}
 // Behind it green glass with a round top, and a beige tower that carries a pyramid of slate.
 {const s=new Site(k,144.4,-216.6,.217,'Green glass'),w=k.skin({form:3,wall:0x9dcfd2,trim:0xaedadc,glass:0xa9e6e8,shine:.34,storey:3.5,bay:3.7,wide:3.62,tall:3.3,sill:.12,reveal:.04,foot:5,lit:.3,blinds:.05,aged:0}),H=60.5
  s.box(-7.4,7.4,-9,0,0,H,w);const n=low?5:10,A=(i:number,w_:number):[number,number,number]=>s.at(-7.4*cos(PI*i/n),H+6.8*sin(PI*i/n),w_);for(let i=0;i<n;i++){k.wall([A(i,.05),A(i+1,.05),A(i+1,-9),A(i,-9)],w,part.plain,0x9fccce,0,0,undefined,true);k.wall([s.at(-7.4*cos(PI*i/n),H-.1,.05),s.at(-7.4*cos(PI*(i+1)/n),H-.1,.05),A(i+1,.05),A(i,.05)],w,part.plain,stained(0xa6d4d6,.95+.1*luck(i)))}
  s.box(-1.5,1.5,0,.35,4,H+5,k.skin({form:3,wall:0x3f7884,trim:0x4d8792,glass:0x5fa4b4,shine:.24,storey:3.5,bay:1.5,wide:1.44,tall:3.3,sill:.12,reveal:.04,lit:.2,blinds:0,aged:0}));for(const u of [-1.5,1.5])s.lump(u-.12,u+.12,.3,.6,4,H+5,w,0xa9cdd0)}
 {const s=new Site(k,140.6,-226,.18,'Slate pyramid'),w=k.skin({form:0,wall:0xa7a196,trim:0xb7b1a6,glass:0x44505a,shine:.14,storey:3.5,bay:3.6,wide:2.4,tall:1.75,sill:.85,reveal:.3,foot:8,lit:.2,blinds:.2,aged:.25});s.box(-7.4,7.4,-16,0,0,68,w);s.lump(-8.4,8.4,-17,1,68,69,w,0xc3bcab)
  const q=(e:number):XZ[]=>[[-8.4*e,-8+9*e],[8.4*e,-8+9*e],[8.4*e,-8-9*e],[-8.4*e,-8-9*e]];s.tube(q(1),q(.03),69,78.6,w,part.plain,0x6d6c6b);s.strut([0,78,-8],[0,82.5,-8],.12,w,0x8d8d8a)}
 // White flats before the grey hotel.
 {const s=new Site(k,188,-255,.15,'White flats'),H=61,w=k.skin({form:0,wall:0xcfcfca,trim:0xdcdcd7,glass:0x52626f,shine:.17,storey:3.3,bay:4.6,wide:4,tall:1.9,sill:.7,reveal:.4,foot:6,use:1,lit:.25,blinds:.24,aged:.22});s.box(-11,12,-12,0,0,H,w);decks(s,-11,-3.4,0,1.3,8,H-6,3.3,w,0xf0eee7,0xd9d7cf,low);s.lump(-7,5,-10,-3,H,H+4.6,w,0xe6e3da);s.lump(-4,1,-8,-4,H+4.6,H+7.4,w,0xd9d6cd);if(!low)clutter(s,18,8,H,w,7,3)}
 {const s=new Site(k,179,-268,.15,'Grey hotel'),H=90,w=k.skin({form:0,wall:0xa6a29a,trim:0xb6b2aa,glass:0x4a5661,shine:.14,storey:3.3,bay:3.7,wide:2.1,tall:1.7,sill:.85,reveal:.3,foot:12,lit:.3,blinds:.2,aged:.2}),dark=k.skin({form:2,wall:0x6b625b,trim:0x7b7169,glass:0x2a2b2c,shine:.1,storey:3.3,bay:4,wide:3.7,tall:1.9,reveal:.2,foot:12,lit:.3,aged:.2});s.box(-13,7,-15,0,0,H,w);s.box(7,13,-15,-1.4,0,H-5,dark);s.lump(-10,1,-13,-4,H,H+3.6,w,0xbab1a2)}
 // Pink stone with a square hole in it as high as eleven floors: a blank wing to the left, a bridge of six floors over the gap,
 // roofs in steps, and to the right a sheet of grey glass.
 {const s=new Site(k,238.5,-256.6,-.25,'Hotel with the opening'),c=0xaa9b92,w=k.skin({form:0,wall:c,trim:0xb5a69d,glass:0x74879a,shine:.27,storey:3.25,bay:3.2,wide:2.12,tall:2.1,sill:.62,reveal:.28,foot:12,lit:.35,blinds:.10,aged:.14}),g=k.skin({form:3,wall:0xb9c6cd,trim:0xc6d1d7,glass:0xb6cbd8,shine:.36,storey:1.62,bay:1.62,wide:1.54,tall:1.36,sill:.06,reveal:.03,foot:10,lit:.3,blinds:0,aged:0})
  s.box(-37.5,-11,-8,10,0,69,even,part.plain,stained(c,1.02));s.lump(-37.7,-10.8,-8.2,10.2,69,70.2,bare,0xbea69c);for(const y of [18,35,52])s.lump(-37.7,-10.8,9.9,10.1,y,y+.12,bare,0x9d857b)
  for(const [u0,u1,h] of [[-37.5,-33,73],[-33,-28.6,77],[-28.6,-24,81],[-24,-19,85]] as const){s.box(u0,u1,-24,-8.1,60,h,w);if(!low)s.lump(u0+.4,u1-.4,-10.5,-8.6,h,h+1.4,w,0x59683f)}
  s.box(-19,8.7,-24,-8.1,0,92,w);s.box(-11,8.7,-8.1,5,55,72,w);s.lump(-11,8.7,-8,5,54.2,55,bare,0x6f5d56)
  s.box(8.7,24,-26,7,0,92,w);s.box(24,38.4,-27,5,0,92,g);s.lump(8.7,29,-24,-6,92,99,bare,stained(c,.97));s.lump(12,22,-20,-10,99,101.6,bare,0x9b8f86);s.lump(23.7,24.3,5,7.2,0,93,bare,0xbea69c);if(!low)clutter(s,26,12,92,w,31,3)}
 // The slab of forty-two floors, and beyond it the one with round ends, as smooth as a pebble from here.
 {const s=new Site(k,348.6,-274.7,-.18,'Beige slab'),H=101,w=k.skin({form:0,wall:0x9d958a,trim:0xaaa297,glass:0x7f8f9c,shine:.24,storey:3.05,bay:4.1,wide:3.1,tall:1.38,sill:.85,reveal:.3,foot:14,lit:.4,blinds:.12,aged:.14});s.box(-25,25,-19,0,0,H,w);s.lump(-25.2,-24,-19.2,.3,10,H+.6,bare,0xa39b90);s.lump(24,25.2,-19.2,.3,10,H+.6,bare,0xa39b90);s.lump(-22,17,-17,-1.6,H,H+12.4,bare,0x9a9287);s.lump(-22.2,17.2,-17.2,-1.4,H+11.6,H+12.8,bare,0xaaa297)}
 {const s=new Site(k,424,-291,-.72,'Round ends'),H=127,n=low?6:14,r=11.4,q:XZ[]=[...Array.from({length:n+1},(_,i):XZ=>[-r*cos(PI*i/n),-r+r*sin(PI*i/n)]),...Array.from({length:n+1},(_,i):XZ=>[r*cos(PI*i/n),-58-r*sin(PI*i/n)])],w=k.skin({form:0,wall:0xa29a8e,trim:0xafa79b,glass:0x64737e,shine:.2,storey:3.05,bay:3.4,wide:2.3,tall:1.6,sill:.8,reveal:.3,foot:14,lit:.35,blinds:.14,aged:.14})
  for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],flat=Math.abs(a[0]-b[0])<.01;k.wall([s.at(a[0],0,a[1]),s.at(b[0],0,b[1]),s.at(b[0],H,b[1]),s.at(a[0],H,a[1])],flat?w:even,flat?part.face:part.plain,stained(0xb0a89c,.985+.02*luck(floor(i/3))))}
  s.solid(q,0,H,w);s.lump(-3.2,-2.4,-.9,.5,6,H+.2,bare,0x857d73);s.lump(-7,7,-50,-16,H,H+4,bare,0x948c81)}
 // Lower houses in Polanco that one sees between the trees on the left.
 {const s=new Site(k,96,-576,-.14,'Far flats'),w=k.skin({form:0,wall:0xb5a890,storey:3.3,bay:3.4,wide:2.1,tall:1.4,reveal:.3,aged:.5});s.box(-14,13,-14,0,0,60,w);s.lump(-6,4,-10,-4,60,64,w,0xa59880);const g=new Site(k,125,-560,-.16,'Far glass');g.box(-13,12,-14,0,0,41,k.skin({form:3,wall:0x7b8f96,glass:0x637a84,storey:3.6,bay:1.6,wide:1.5,tall:2.9,reveal:.05,aged:.1}));g.strut([-10,41,-4],[-10,57,-4],.3,w,0xa8a49c)
  const h=new Site(k,-146,-633,.19,'Far tower');h.box(-9,9,-14,0,0,70,k.skin({form:2,wall:0xc5bda9,glass:0x4b5558,storey:3.4,bay:5,wide:4.6,tall:1.7,reveal:.3,aged:.4}))}
 // The concert hall on the other side of the drive: walls of concrete ribs, and towards the field one tall curved front of pale panels that
 // rises quickly at its left end, stands highest at a third and runs down to the right.
 {const c=[277,-14] as const,q:XZ[]=[[226,-52],[226,34],[263,40],[305,40],[306,33],[339,33],[341,-18],[342,-107],[226,-71]].map(([x,z]):XZ=>[x-c[0],z-c[1]]),s=new Site(k,c[0],c[1],0,'Concert hall'),w=k.skin({form:1,wall:0xc4c2b8,trim:0xd3d1c8,glass:0x7f8a8c,storey:6,bay:5,wide:2.2,tall:5,reveal:.8,aged:.4})
  s.tube(q,q,0,19,w);s.solid(q,0,19.2,w)
  const n=k.low?16:40,Z=(t:number)=>-52.3+90.3*t-c[1],X=(t:number)=>212+11*((t-.35)/.65)**2-c[0],top=(t:number)=>t<.31?28.9+3.7*sin(t/.31*PI/2):32.6-10*((t-.31)/.69)**1.18,P=(t:number,h:number,o=0)=>s.at(X(t)-o,h,Z(t)),pane=stained(0xdadfdb,1),joint=stained(0xa9b1ac,1)
  for(let i=0;i<n;i++){const a=i/n,e=(i+1)/n;k.wall([P(a,0),P(e,0),P(e,top(e)),P(a,top(a))],even,part.plain,pane);k.wall([P(a,top(a)),P(e,top(e)),s.at(X(e)+70,20,Z(e)),s.at(X(a)+70,20,Z(a))],even,part.plain,stained(0xc4c9c4,1))
   // The joints of the panels, ruled both ways.
   if(!k.low){k.wall([P(a,9,.2),P(a+.0016,9,.2),P(a+.0016,top(a),.2),P(a,top(a),.2)],even,part.plain,joint);for(let y=9.6;y<min(top(a),top(e))-.4;y+=1.6)k.wall([P(a,y,.18),P(e,y,.18),P(e,y+.13,.18),P(a,y+.13,.18)],even,part.plain,joint)}}
  k.wall([s.at(X(0)+70,0,Z(0)),P(0,0),P(0,top(0)),s.at(X(0)+70,20,Z(0))],even,part.plain,stained(0xb9bdb0,1))
  // A white shed farther down the drive looks over the tents beside the mast of the flag.
  const d=new Site(k,212,121,0,'White shed');d.box(-6,14,-13.5,14,0,23.6,k.skin({form:4,wall:0xdbe2ea,storey:3.2,bay:5,wide:3,tall:2,aged:.2}))}
 // Over the trees north of the hall: the pair of flats, one ruled in white over blue glass, the other grey with deep balconies, a frame
 // of steel on both roofs, and nearer a house of dark glass behind a pale one.
 {const s=new Site(k,690,-304,0,'New flats'),a=k.skin({form:2,wall:0xb7bec4,trim:0xa9b2b9,glass:0x3f5261,shine:.05,storey:3.5,bay:6,wide:5.7,tall:2.9,sill:.25,reveal:.4,foot:0,aged:.1}),b=k.skin({form:2,wall:0x8b8a89,trim:0x7c7a78,glass:0x3b454c,shine:.05,storey:3.5,bay:5,wide:4.6,tall:2.2,sill:.4,reveal:.5,foot:0,aged:.2})
  s.box(0,26,-36.4,2.8,0,109.5,a);s.box(4,28,2.8,35.9,0,106,b);if(!k.low){for(let y=6;y<105;y+=3.5){s.lump(-1.7,0,-22,-8,y-.3,y,a,0xc6ccd1);s.lump(1.6,4,8,35.2,y-.34,y,b,0xa09c98);if(y<95)s.lump(-.7,4,24,36.6,y-.34,y+.9,b,0x96938f)}for(const w of [-30,-17,-4])s.lump(-.5,.2,w-.6,w+.6,0,110.4,a,0xc9d0d5)}
  s.lump(2,20,-28,-6,109.5,113,a,0xbfc0ba);s.lump(3,3.6,-34,2,112.6,113.3,a,0xc9c9c3);s.lump(8,24,8,24,106,111,b,0x8f877e);for(const w of [6,18,30])s.strut([5,106,w],[5,111.6,w],.3,b,0x9b948b);s.strut([5,111.6,5],[5,111.6,31],.3,b,0x9b948b)
  const t=new Site(k,590,-207,0,'Dark glass');t.box(8,30,-18.6,18.7,0,81,k.skin({form:3,wall:0x4e575b,trim:0x5e676b,glass:0x39444a,shine:.05,storey:3.9,bay:1.6,wide:1.5,tall:3,reveal:.05,aged:.1}));t.box(-6,8,-21.2,11,0,69,k.skin({form:0,wall:0xb9bab2,storey:3.6,bay:3.4,wide:2.2,tall:1.6,reveal:.3,foot:0,aged:.3}));t.lump(12,26,-10,8,81,84,a,0x7b8386)}
 return k
}

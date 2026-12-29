// The hotels and towers of Campos Elíseos, which stand over the trees behind the north end of Campo Marte: their footprints lie
// where an air picture has them, the heights are read off a photograph that was taken in the ring at the southern rail. The rest
// of the town comes from the map (tools/assets/places/skyline.py); most of it hides behind the wood.
import type {Plan} from './city'
import {Kit,luck,part,Site} from './kit'
import plan_ from './mexico.json'
import {raised,type Row} from './real'
import {clutter,fringe} from './roofs'
import {stained} from './towers'

const {PI,sin,cos,floor,max,min}=Math
type XZ=[number,number]
// Slabs of balconies along a front, a rail before them, and here and there somebody's awning or plants.
const decks=(s:Site,u0:number,u1:number,w:number,out:number,y0:number,y1:number,step:number,skin:number,slab:number,rail:number,low:boolean,thick=.28)=>{for(let y=y0,i=0;y<y1;y+=step,i++){s.lump(u0,u1,w-.1,w+out,y-thick,y,skin,slab);if(!low){s.box(u0+.06,u1-.06,w,w+out-.06,y,y+.95,skin,part.plain,rail);if(luck(i,u0)<.22){const u=u0+(u1-u0)*luck(i,2);{const l=.5+.8*luck(i,5);s.lump(u,min(u+l,u1-.2),w+out-.75,w+out-.2,y+.6,y+1.15+.5*luck(i,3),skin,stained(0x363f27,.7+.5*luck(i,4)))}}}}}
export const plan:Plan=low=>{
 const k=new Kit(low);k.plain=true;k.ahead=-112;k.back=[-112,-112];k.clear=.6;k.tone=1.02;k.shade=1.16;k.smog=.24;k.cloudy=.78
 // Two houses on the east have been replaced by higher ones since the map was drawn, see below.
 raised(k,(plan_ as Row[]).filter(q=>q[6]!==5&&q[6]!==7&&q[6]!==8),low)
 const bare=k.skin({form:4,wall:0xb8b2a6,storey:3.2,bay:5,wide:3,tall:2,aged:.5}),even=k.skin({form:4,wall:0xb8b2a6,storey:3.2,bay:5,wide:3,tall:2,aged:.06})
 // What stands on every roof and on no drawing: aerials in threes, huts, pipes, a tank.
 const roof=(s:Site,u:number,w:number,W:number,D:number,y:number,skin:number,seed:number)=>{const p=s.at(u,0,w);fringe(new Site(k,p[0],p[2],s.yaw,'roof'),W,D,y,skin,seed,low)}
 // Flats in grey concrete, twenty-seven floors on a lot of sixteen metres. What one sees is dark glass ruled by two thin ledges on every
 // floor and by slender posts that go up in pairs. To the avenue lie balconies in deep shade, and on the roof stand three empty frames.
 {const s=new Site(k,100.2,-205.6,.203,'Tower on Reforma'),H=84,S=3.12,c=0xb9b7af,w=k.skin({form:2,wall:0x625f59,trim:0x45433f,glass:0x171d21,shine:.035,storey:S,bay:6.2,wide:5.9,tall:2.66,sill:.24,reveal:.35,foot:9,use:1,lit:.12,blinds:.10,aged:.25})
  s.box(-8,8,-37.5,0,0,H,w);decks(s,-8.3,8.3,0,1.9,10,H,S,w,0xdedbd2,0x4d565b,low,.46)
  for(let y=10;y<H+.2;y+=low?S*2:S){s.lump(-8.6,-8,-37.8,.2,y-.17,y+.14,w,0xc9c7bf);if(!low)s.lump(-8.5,-8,-37.8,.2,y-.88,y-.66,w,0xbebcb4)}
  for(let i=0;i<=6;i++)for(const v of low?[0]:[-.5,.5]){const z=-37.2+i*6.15+v;s.lump(-9,-8,z-.19,z+.19,6,H+[2.4,2.4,3.6,3.6,5.2,5.2,5.2][i],w,0xc6c4bc)}
  for(const [i,j,h,u] of [[0,1,2.4,-2],[2,3,3.6,3],[4,6,5.2,8.6]] as const){const z0=-37.9+i*6.15,z1=-36.5+j*6.15;for(const x of [-9,u-.34])s.lump(x,x+.34,z0,z1,H+h-.34,H+h,w,c);for(const z of [z0,z1-.34]){s.lump(-9,u,z,z+.34,H+h-.34,H+h,w,c);s.lump(u-.34,u,z,z+.34,H,H+h,w,0xa8a69f)}}
  s.lump(-6,4,-34,-20,H,H+2.6,w,0x7f7d78);s.lump(1,6,-16,-7,H,H+2.2,w,0x8f8d87)}
 // Its neighbour in orange plaster with a hood of red tiles.
 {const s=new Site(k,118,-210.9,.224,'Orange house'),H=62,w=k.skin({form:0,wall:0xf0bb8e,trim:0xf2c6a0,glass:0x272a2d,shine:.055,storey:3.45,bay:5.6,wide:4.1,tall:1.62,sill:.9,reveal:.45,foot:7,use:1,lit:.25,blinds:.34,aged:.18})
  s.box(-8.8,8.8,-27,0,0,H,w);const q=(e:number):XZ[]=>[[-8.8-e,e],[8.8+e,e],[8.8+e,-27-e],[-8.8-e,-27-e]];s.tube(q(.8),q(-3.4),H-1.2,H+3.6,w,part.plain,0xa9482f);s.lump(-4,3,-20,-12,H+3,H+6.4,w,0xd09566);s.tube(q(.86),q(.86),H-1.5,H-1.2,w,part.plain,0xf2cba8);if(!low)for(const u of [-3,2.7])s.lump(u-.10,u+.10,-.1,.15,8,H-1.5,w,0xe0a77c)}
 // Behind it a sheet of mint green panes, ruled as fine as squared paper, with two dark seams up the middle and a barrel of green copper on
 // its right shoulder. And a beige tower that carries a pyramid of slate.
 {const s=new Site(k,144.4,-216.6,.217,'Green glass'),w=k.skin({form:3,wall:0x86bda6,trim:0x74ab95,glass:0x7cc7a6,shine:.24,storey:1.75,bay:1.24,wide:1.17,tall:1.66,sill:.05,reveal:.02,foot:5,lit:.3,blinds:.05,aged:0}),H=59.5,R=5.3,U=1.3,n=low?6:14,A=(i:number,w_:number,r=R):[number,number,number]=>s.at(U-r*cos(PI*i/n),H+r*1.12*sin(PI*i/n),w_)
  s.box(-7.4,7.4,-9,0,0,H,w);for(let i=0;i<n;i++){const e=i+1,x=(j:number)=>U-R*cos(PI*j/n);k.wall([A(i,.5),A(e,.5),A(e,-9),A(i,-9)],w,part.plain,stained(0x2f6e5c,.9+.2*luck(i,3)),0,0,undefined,true);k.wall([s.at(x(i),H-.1,.05),s.at(x(e),H-.1,.05),A(e,.05),A(i,.05)],w,part.plain,stained(0x5b9a83,.94+.12*luck(i)));k.wall([A(i,.5,R-.9),A(e,.5,R-.9),A(e,.5),A(i,.5)],w,part.plain,0x285d4e)}
  const seam=k.skin({form:3,wall:0x1f5a4c,trim:0x2b6b5a,glass:0x1d5547,shine:.12,storey:3.5,bay:.9,wide:.84,tall:3.3,sill:.12,reveal:.04,lit:.2,blinds:0,aged:0});for(const u of [-2.5,.1])s.box(u,u+1.05,0,.35,4,H+(u>0?R*.9:0),seam);s.lump(-7.5,U-R,-9.1,.12,H-.1,H+.7,w,0x3b7a67);s.lump(U+R,7.5,-9.1,.12,H-.1,H+.5,w,0x3b7a67);s.lump(-6.6,-4.6,-7,-3,H,H+2.2,w,0x9a978e)}
 {const s=new Site(k,140.6,-226,.18,'Slate pyramid'),w=k.skin({form:0,wall:0xb3a690,trim:0xc2b6a2,glass:0x2a2c2e,shine:.06,storey:3.5,bay:3.6,wide:2.4,tall:1.75,sill:.85,reveal:.3,foot:8,lit:.2,blinds:.2,aged:.25});s.box(-7.4,7.4,-16,0,0,68,w);s.lump(-8.4,8.4,-17,1,68,69,w,0xc3bcab)
  const q=(e:number):XZ[]=>[[-8.4*e,-8+9*e],[8.4*e,-8+9*e],[8.4*e,-8-9*e],[-8.4*e,-8-9*e]];s.tube(q(1),q(.03),69,78.6,k.skin({form:3,wall:0x5d5a57,trim:0x6d6a66,glass:0x55565a,shine:.05,storey:1.5,bay:1.5,wide:1.38,tall:1.38,sill:.06,reveal:.02,foot:0,lit:0,blinds:0,aged:.1}));s.strut([0,78,-8],[0,82.5,-8],.12,w,0x8d8d8a)}
 // White flats before the grey hotel.
 {const s=new Site(k,188,-255,.15,'White flats'),H=61,w=k.skin({form:0,wall:0xd9d6cc,trim:0xe3e0d7,glass:0x2b3034,shine:.06,storey:3.3,bay:3.8,wide:2.9,tall:1.7,sill:.8,reveal:.5,foot:6,use:1,lit:.25,blinds:.34,aged:.22});s.box(-11,12,-12,0,0,H,w);decks(s,-11,-3.4,0,1.3,8,H-6,3.3,w,0xf0eee7,0xe4e1d8,low);decks(s,-1,11.6,0,1.1,8,H-9,3.3,w,0xf0eee7,0xe4e1d8,low);s.box(-9,10,-11.4,-1.6,H,H+3.2,w);s.lump(-7,5,-10,-3,H+3.2,H+5.6,w,0xe6e3da);s.lump(-4,1,-8,-4,H+4.6,H+7.4,w,0xd9d6cd);if(!low)clutter(s,18,8,H,w,7,3)}
 {const s=new Site(k,179,-268,.15,'Grey hotel'),H=90,w=k.skin({form:0,wall:0xb0a594,trim:0xbfb5a5,glass:0x2d2f31,shine:.06,storey:3.3,bay:4.4,wide:1.5,tall:1.6,sill:.85,reveal:.3,foot:12,lit:.3,blinds:.2,aged:.2}),dark=k.skin({form:2,wall:0x6b625b,trim:0x7b7169,glass:0x2a2b2c,shine:.1,storey:3.3,bay:4,wide:3.7,tall:1.9,reveal:.2,foot:12,lit:.3,aged:.2});s.box(-13,7,-15,0,0,H,w);s.box(7,13,-15,-1.4,0,H-5,dark);s.lump(-10,1,-13,-4,H,H+3.6,w,0xbab1a2);roof(s,-3,-7.5,20,15,H,w,3)}
 // Pink stone with a square hole in it as high as eleven floors: a blank wing to the left, a bridge of six floors over the gap,
 // roofs in steps, and to the right a sheet of grey glass.
 {const s=new Site(k,238.5,-256.6,-.25,'Hotel with the opening'),c=0xb39b8b,w=k.skin({form:0,wall:c,trim:0xc4ae9f,glass:0x231f1d,shine:.045,storey:3.25,bay:3.2,wide:2.2,tall:2.16,sill:.58,reveal:.6,foot:12,lit:.35,blinds:.62,aged:.14}),g=k.skin({form:3,wall:0x8f9891,trim:0x7d867f,glass:0x98a59c,shine:.10,storey:1.62,bay:1.62,wide:1.52,tall:1.52,sill:.05,reveal:.02,foot:10,lit:.3,blinds:0,aged:0})
  s.box(-37.5,-11,-8,10,0,69,k.skin({form:4,wall:0xb69e8e,storey:3.25,bay:5,wide:3,tall:2,aged:.16}));s.lump(-37.9,-10.6,-8.2,10.6,68.8,70.2,bare,0xbea69c);for(const y of [18,35,52])s.lump(-37.7,-10.8,9.9,10.5,y,y+.12,bare,0x9d857b)
  for(const [u0,u1,h] of low?[[-37.5,-33,73],[-33,-28.6,77],[-28.6,-24,81],[-24,-19,85]] as const:Array.from({length:8},(_,i)=>[-37.5+i*2.32,-35.18+i*2.32,71.2+i*2.36] as const)){s.box(u0,u1,-24,-8.1,60,h,w);if(!low){s.lump(u0+.3,u1-.3,-11.5,-8.5,h,h+.9+.9*luck(u0,h),w,stained(0x4e5c37,.8+.5*luck(h,3)));s.lump(u0-.05,u0+.3,-24,-8,h-.4,h+.6,w,0xc2ab9b)}}
  s.box(-19,8.7,-24,-8.1,0,92,w);s.box(-11,8.7,-8.1,5,55,72,w);s.lump(-11,8.7,-8,5,54.2,55,bare,0x6f5d56)
  s.box(8.7,24,-26,7,0,92,w);s.box(24,38.4,-27,5,0,92,g);for(const [u0,u1,z] of [[-19,8.8,-8.02],[8.6,24,7.08]] as const)s.lump(u0,u1,z-.3,z+.75,84.5,92,even,c);s.lump(-19.1,8.7,-24.2,-7.7,91.7,92.5,even,0xbfa898);s.lump(8.5,24.2,-26.2,7.4,91.7,92.5,even,0xbfa898);for(const u of [-19,-9.7,-.4])s.lump(u-.2,u+.2,-8.3,-7.7,72,92,even,0xa48c7d);s.lump(8.7,29,-24,-6,92,99,bare,stained(c,.94));s.lump(9.4,9.7,-6.1,-5.9,93,98,bare,0x4a413b);s.lump(20,28.4,-6.2,-5.85,94.6,96,bare,0xd9d2c6);s.lump(12,22,-20,-10,99,101.6,bare,0x9b8f86);s.lump(23.7,24.3,5,7.2,0,93,bare,0xbea69c);if(!low)clutter(s,26,12,92,w,31,3);roof(s,31,-10,13,28,92,bare,6)}
 // The slab of forty-two floors, and beyond it the one with round ends, as smooth as a pebble from here.
 {const s=new Site(k,348.6,-274.7,-.18,'Beige slab'),H=101,w=k.skin({form:0,wall:0x9c8a78,trim:0xaf9e8c,glass:0x1b1a18,shine:.035,storey:3.05,bay:4.1,wide:3.36,tall:1.62,sill:.78,reveal:.85,foot:14,lit:.4,blinds:.22,aged:.2});s.box(-25,25,-19,0,0,H,w);s.lump(-25.3,-24,-19.2,.3,10,H+.6,bare,0x9a8876);s.lump(24,25.2,-19.2,.3,10,H+.6,bare,0xa08e7c);s.lump(-25.3,25.2,-.2,.35,H-1.1,H+.6,bare,0xa69482);s.lump(-22,17,-17,-1.6,H,H+12.4,bare,0x958372);s.lump(-22.1,-3,-10,-1.5,H+.6,H+3.6,bare,0x2b2622);s.lump(-22.3,-3,-6,-1.0,H+3.6,H+4.1,bare,0x5b5047);s.lump(-22.2,17.2,-17.2,-1.4,H+11.6,H+12.8,bare,0xa79584);for(const u of [-12.5,.5,8])s.lump(u-.08,u+.08,-1.7,-1.52,H+4.2,H+11.6,bare,0x7d6d5e);for(const [u,h] of [[-6,5],[9,9],[12,3]] as const)s.strut([u,H+12.8,-9],[u,H+12.8+h,-9],.13,bare,0x6d655c);roof(s,-2.5,-9.3,38,15,H+12.8,bare,12)}
 {const s=new Site(k,424,-291,-.72,'Round ends'),H=127,n=low?6:26,r=11.4,q:XZ[]=[...Array.from({length:n+1},(_,i):XZ=>[-r*cos(PI*i/n),-r+r*sin(PI*i/n)]),...Array.from({length:n+1},(_,i):XZ=>[r*cos(PI*i/n),-58-r*sin(PI*i/n)])],w=k.skin({form:0,wall:0x9d8b78,trim:0xae9d8b,glass:0x2a2c2d,shine:.08,storey:3.05,bay:3.4,wide:2.3,tall:1.6,sill:.8,reveal:.3,foot:14,lit:.35,blinds:.14,aged:.14})
  for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],flat=Math.abs(a[0]-b[0])<.01;k.wall([s.at(a[0],0,a[1]),s.at(b[0],0,b[1]),s.at(b[0],H,b[1]),s.at(a[0],H,a[1])],flat?w:even,flat?part.face:part.plain,0xa8947f)
   // Cast floor by floor, and no two floors dried to the same grey.
   if(!flat&&!low){const o=(p:XZ):XZ=>{const m=i<=n?-r:-58,l=1+.22/r;return [p[0]*l,m+(p[1]-m)*l]},A=o(a),B=o(b);for(let y=8,j=0;y<H-1;y+=3.05,j++){const v=y+(j%3?.13:.24);k.wall([s.at(A[0],y,A[1]),s.at(B[0],y,B[1]),s.at(B[0],v,B[1]),s.at(A[0],v,A[1])],even,part.plain,stained(0x8a7866,.92+.2*luck(j,7)))}}}
  s.solid(q,0,H,w);s.lump(-3.2,-2.4,-.9,.5,6,H+.2,bare,0x5e5247);s.lump(-7,7,-50,-16,H,H+4,bare,0x8c7b6a);roof(s,0,-29,20,52,H,bare,23)}
 // Lower houses in Polanco that one sees between the trees on the left.
 {const s=new Site(k,96,-576,-.14,'Far flats'),w=k.skin({form:0,wall:0xb5a890,storey:3.3,bay:3.4,wide:2.1,tall:1.4,reveal:.3,aged:.5});s.box(-14,13,-14,0,0,60,w);s.lump(-6,4,-10,-4,60,64,w,0xa59880);const g=new Site(k,125,-560,-.16,'Far glass');g.box(-13,12,-14,0,0,41,k.skin({form:3,wall:0x7b8f96,glass:0x637a84,storey:3.6,bay:1.6,wide:1.5,tall:2.9,reveal:.05,aged:.1}));g.strut([-10,41,-4],[-10,57,-4],.3,w,0xa8a49c)
  const h=new Site(k,-146,-633,.19,'Far tower');h.box(-9,9,-14,0,0,70,k.skin({form:2,wall:0xc5bda9,glass:0x4b5558,storey:3.4,bay:5,wide:4.6,tall:1.7,reveal:.3,aged:.4}))}
 // The concert hall on the other side of the drive: walls of concrete ribs, and towards the field one tall curved front of pale panels that
 // rises quickly at its left end, stands highest at a third and runs down to the right.
 {const c=[277,-14] as const,q:XZ[]=[[226,-52],[226,34],[263,40],[305,40],[306,33],[339,33],[341,-18],[342,-107],[226,-71]].map(([x,z]):XZ=>[x-c[0],z-c[1]]),s=new Site(k,c[0],c[1],0,'Concert hall'),w=k.skin({form:1,wall:0xc4c2b8,trim:0xd3d1c8,glass:0x7f8a8c,storey:6,bay:5,wide:2.2,tall:5,reveal:.8,aged:.4})
  s.tube(q,q,0,19,w);s.solid(q,0,19.2,w)
  const n=k.low?16:40,Z=(t:number)=>-52.3+90.3*t-c[1],X=(t:number)=>212+11*((t-.35)/.65)**2-c[0],top=(t:number)=>t<.31?28.9+3.7*sin(t/.31*PI/2):32.6-10*((t-.31)/.69)**1.18,P=(t:number,h:number,o=0)=>s.at(X(t)-o,h,Z(t)),pane=stained(0xe6ede5,1),joint=stained(0xc3ccc5,1)
  for(let i=0;i<n;i++){const a=i/n,e=(i+1)/n;if(k.low)k.wall([P(a,0),P(e,0),P(e,top(e)),P(a,top(a))],even,part.plain,pane);
   // Sheets of brushed metal, no two washed alike by the rain, and lighter towards the top, where they see more of the sky.
   else for(let y=8,j=0;;y+=1.6,j++){const u=y+1.6>=max(top(a),top(e))-.01,t=[min(y+1.6,top(a)),min(y+1.6,top(e))];k.wall([P(a,min(y,top(a))),P(e,min(y,top(e))),P(e,u?top(e):t[1]),P(a,u?top(a):t[0])],even,part.plain,stained(0xeaf1e8,1.02+.045*luck(i,j,3)+.0045*j+.02*sin(i*.9)));if(u)break}
   k.wall([P(a,top(a)),P(e,top(e)),s.at(X(e)+70,20,Z(e)),s.at(X(a)+70,20,Z(a))],even,part.plain,stained(0xc4c9c4,1))
   // The joints of the panels, ruled both ways.
   if(!k.low){k.wall([P(a,9,.2),P(a+.0011,9,.2),P(a+.0011,top(a),.2),P(a,top(a),.2)],even,part.plain,joint);for(let y=9.6;y<min(top(a),top(e))-.4;y+=1.6)k.wall([P(a,y,.18),P(e,y,.18),P(e,y+.09,.18),P(a,y+.09,.18)],even,part.plain,joint)}}
  k.wall([s.at(X(0)+70,0,Z(0)),P(0,0),P(0,top(0)),s.at(X(0)+70,20,Z(0))],even,part.plain,stained(0xb9bdb0,1))
  // A white shed farther down the drive looks over the tents beside the mast of the flag.
  const d=new Site(k,212,121,0,'White shed');d.box(-6,14,-13.5,14,0,23.6,k.skin({form:4,wall:0xdbe2ea,storey:3.2,bay:5,wide:3,tall:2,aged:.2}))}
 // Over the trees north of the hall: the pair of flats, one ruled in white over blue glass, the other grey with deep balconies, a frame
 // of steel on both roofs, and nearer a house of dark glass behind a pale one.
 {const s=new Site(k,690,-304,0,'New flats'),a=k.skin({form:2,wall:0xb7bec4,trim:0xa9b2b9,glass:0x3f5261,shine:.05,storey:3.5,bay:6,wide:5.7,tall:2.9,sill:.25,reveal:.4,foot:0,aged:.1}),b=k.skin({form:2,wall:0x8b8a89,trim:0x7c7a78,glass:0x3b454c,shine:.05,storey:3.5,bay:5,wide:4.6,tall:2.2,sill:.4,reveal:.5,foot:0,aged:.2})
  s.box(0,26,-36.4,2.8,0,109.5,a);s.box(4,28,2.8,35.9,0,106,b);if(!k.low){for(let y=6;y<105;y+=3.5){s.lump(-1.7,0,-22,-8,y-.3,y,a,0xc6ccd1);s.lump(1.6,4,8,35.2,y-.34,y,b,0xa09c98);if(y<95)s.lump(-.7,4,24,36.6,y-.34,y+.9,b,0x96938f)}for(const w of [-30,-17,-4])s.lump(-.5,.2,w-.6,w+.6,0,110.4,a,0xc9d0d5)}
  s.lump(2,20,-28,-6,109.5,113,a,0xbfc0ba);s.lump(3,3.6,-34,2,112.6,113.3,a,0xc9c9c3);s.lump(8,24,8,24,106,111,b,0x8f877e);for(const w of [6,18,30])s.strut([5,106,w],[5,111.6,w],.3,b,0x9b948b);s.strut([5,111.6,5],[5,111.6,31],.3,b,0x9b948b)
  const t=new Site(k,590,-207,0,'Dark glass');t.box(8,30,-18.6,18.7,0,81,k.skin({form:3,wall:0x4e575b,trim:0x5e676b,glass:0x39444a,shine:.05,storey:3.9,bay:1.6,wide:1.5,tall:3,reveal:.05,aged:.1}));t.box(-6,8,-21.2,11,0,69,k.skin({form:0,wall:0xb9bab2,storey:3.6,bay:3.4,wide:2.2,tall:1.6,reveal:.3,foot:0,aged:.3}));t.lump(12,26,-10,8,81,84,a,0x7b8386)}
 // Over the red roofs of the west side: twenty-eight floors of blue glass that grow wider towards the top, because an old filling station under
 // the north end had to stay. Its end leans out by thirty metres. A pale rib runs up between every two panes and stands a forearm before the
 // glass, and the short side to the south is two shells of white concrete with a slit of glass between them.
 {const s=new Site(k,-574.3,112.2,2.017,'Torre Virreyes'),H=127,u0=50.5,u1=81.5,D=-14,N=33,B=u1/N,edge=(y:number)=>u0+(u1-u0)*y/H
  // Its glass is nearly black against the light, with the white ribs before it; with the haze of its distance on it the whole house was one grey card.
  const g=k.skin({form:3,wall:0x33525f,trim:0x27424e,glass:0x21424f,shine:.034,storey:4.3,bay:B,wide:B-.06,tall:4.16,sill:.07,reveal:.05,foot:0,lit:.22,blinds:.16,aged:0,away:-400}),top=k.skin({form:3,wall:0x5d808a,trim:0x7c9ca3,glass:0x4f7884,shine:.05,storey:4.3,bay:B,wide:B-.08,tall:4.15,sill:.07,reveal:.02,foot:0,lit:0,blinds:0,aged:0,away:-400}),c=0xd9d4c8
  const side=(w:number,y0:number,y1:number,skin:number)=>k.wall([s.at(0,y0,w),s.at(edge(y0),y0,w),s.at(edge(y1),y1,w),s.at(0,y1,w)],skin,part.face,0xffffff,0,0,u1)
  side(0,0,H-4.3,g);side(.02,H-4.3,H,top)
  // The end that leans, seen from below and nearly edge on, and the back.
  k.wall([s.at(u0,0,0),s.at(u0,0,D),s.at(u1,H,D),s.at(u1,H,0)],g,part.plain,0x33444c);s.tube([[u0-6,D],[u0-6,-48],[4,-48]],[[u1-6,D],[u1-6,-48],[4,-48]],0,H-5,g)
  for(let i=0;i<=N;i+=low?2:1){const u=max(.3,i*B),y=max(0,(u-u0)/(u1-u0)*H+.6);if(y>H-2)break;s.lump(u-.17,u+.17,0,.62,y,H+.3,bare,stained(0xd6d2c6,.94+.1*luck(i,5)))}
  if(!low)s.strut([u0,0,.3],[u1,H,.3],.28,bare,0xb9bcb8);s.lump(0,u1,-.3,.1,H,H+.35,bare,0xb4bdbd)
  // The south side.
  const slab=k.skin({form:1,wall:c,trim:0xc9c3b6,glass:0x8f8d86,storey:4.3,bay:1.5,wide:.34,tall:4.1,sill:.1,reveal:.5,foot:0,lit:0,blinds:0,aged:.2,away:-200}),slit=k.skin({form:3,wall:0x35566a,trim:0x2f4d5f,glass:0x20465a,shine:.04,storey:4.3,bay:1.5,wide:1.44,tall:4.1,sill:.1,reveal:.04,foot:0,lit:.2,blinds:.1,aged:0,away:-400})
  const south=(w0:number,w1:number,u:number,y1:number,skin:number)=>k.wall([s.at(u,0,w0),s.at(u,0,w1),s.at(u,y1,w1),s.at(u,y1,w0)],skin,part.face)
  south(-14,-.9,0,H-6,slab);south(-31,-14,3,H-5,slit);south(-48,-31,.6,H-11,slab)
  s.lump(-.12,3,-14,-.9,H-6,H+.2,bare,0xddd8cc);s.lump(.5,4,-48,-31,H-11,H-5,bare,0xddd8cc);s.lump(0,3.2,-14.3,-14,0,H,bare,0xcfcabd);s.lump(.5,3.2,-31.3,-31,0,H-5,bare,0xe6e2d8)
  // The white edge at the corner, broken twice.
  for(const [y0,y1] of [[0,H-61],[H-57,H-33],[H-28.5,H+.2]] as const)s.lump(-.5,.15,-.95,.7,y0,y1,bare,0xeae6dd)
  s.solid([[0,0],[u0,0],[u0-6,-48],[0,-48]],0,H,bare)}
 return k
}

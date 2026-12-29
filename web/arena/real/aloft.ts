// What moves far off over the real places: airliners on their way down, helicopters along the shore, a small plane in the circuit
// of its club, large birds that turn in warm air, and a ferry where one sees the harbour. Everything flies at its real height, at its
// real speed and in its real size, so that it goes past the towers and the hills when one rides past, as it does out there.
// All of a place is one draw, and nothing here is counted again from one picture to the next: the card knows the ways.
//
//   const air=aloft(s,'newyork');   then with every picture   air(q[0])
import * as T from 'three'
import {borrowed,heavens} from '../../skyline/facade'
import type {Stage} from './stage'

const {PI,abs,cos,hypot,max,min,sin}=Math
type P3=[number,number,number]
type Body='jet'|'trail'|'prop'|'heli'|'vulture'|'frigate'|'ferry'
export type Flight={
 is:Body
 // From here to there in metres of the ring, y up, once in every `every` seconds. How long it is on its way follows from its speed.
 from?:P3,to?:P3,every?:number,
 // Or round a point: middle, radius, and how far the middle wanders.
 round?:[x:number,y:number,z:number,r:number],
 // Metres in a second. Below nought it turns the other way round.
 speed:number,
 // Where in its way it is when the day begins, 0 to 1.
 phase:number,
 // A town that is drawn at a part of its size and distance (shrunk, in skyline/real.ts) has what flies before it drawn in the same way.
 as?:number,
 // A bird larger or smaller than the one that is drawn.
 size?:number,
 paint?:number,
 // By day only, and only at night.
 day?:boolean}

// ---- the bodies: x ahead, y up, z to the right, in metres ----
class Shape{
 p:number[]=[];n:number[]=[];c:number[]=[];k:number[]=[]
 hue=new T.Color()
 dye(c:number){this.hue.set(c);return this}
 // part: 1 turns round the mast, 2 round the length, 3 is a wing that gives, 4 a lamp. a: how much of what is behind it one does not see.
 tri(a:P3,b:P3,c:P3,part=0,A=1,B=A,C=A){
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1
  for(const [q,o] of [[a,A],[b,B],[c,C]] as const){this.p.push(...q);this.n.push(n[0]/l,n[1]/l,n[2]/l);this.c.push(this.hue.r,this.hue.g,this.hue.b);this.k.push(part,o,0,0)}
 }
 quad(a:P3,b:P3,c:P3,d:P3,part=0,A=1,B=A,C=A,D=A){this.tri(a,b,c,part,A,B,C);this.tri(a,c,d,part,A,C,D)}
 // A hull along x: place, half width, half height and how high its middle lies. `under` paints what looks down.
 hull(r:readonly (readonly [x:number,w:number,h:number,y:number])[],m:number,top:number,under=top,z=0){
  for(let i=1;i<r.length;i++)for(let j=0;j<m;j++){const at=(q:readonly number[],e:number):P3=>{const a=2*PI*e/m;return [q[0],q[3]+q[2]*sin(a),z+q[1]*cos(a)]};this.dye(sin(2*PI*(j+.5)/m)<-.35?under:top).quad(at(r[i-1],j),at(r[i],j),at(r[i],j+1),at(r[i-1],j+1))}
 }
 both(f:(e:1|-1)=>void){f(1);f(-1)}
 // A lamp: kind 1 burns, 2 flashes white twice, 3 comes and goes in red. size in metres, though never less than a point and a half.
 lamp(p:P3,c:number,kind:number,size:number,seed=0){this.dye(c);for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){this.p.push(...p);this.n.push(x,y,size);this.c.push(this.hue.r,this.hue.g,this.hue.b);this.k.push(4,1,kind,seed)}}
}
const bodies:Record<Body,(s:Shape,paint:number,low:boolean)=>void>={
 // A plane for a hundred and eighty people, from any of the lines that wash their planes white. Wheels and lamps are out where it comes down.
 jet(s,paint,low){
  s.hull([[-19,.2,.3,1.5],[-15.5,1.0,1.15,1.05],[-9,1.9,1.95,.25],[-4,1.98,2.05,0],[11.5,1.98,2.05,0],[15.2,1.72,1.7,-.18],[17.6,1.0,.95,-.5],[18.6,.15,.15,-.7]],low?6:10,0xe9eaea,0xa9adb0)
  s.both(e=>{s.dye(0xa7abae);s.quad([5.2,-1,1.8*e],[-2.6,-1,1.8*e],[-5.6,.35,17.2*e],[-4.0,.35,17.2*e]);s.dye(paint);s.quad([-4.1,.35,17.1*e],[-5.6,.35,17.2*e],[-6.3,2.3,17.7*e],[-5.5,2.3,17.7*e]);s.dye(0xb4b8bb);s.quad([-14,1.5,.8*e],[-17.3,1.5,.6*e],[-18.9,2.0,6.1*e],[-17.6,2.0,6.1*e])
   s.hull([[1.2,.72,.75,-2.35],[2.6,1.05,1.1,-2.35],[4.3,1.0,1.05,-2.35]],low?5:8,0xd7d9da,0x8f9497,5.6*e);s.dye(0x2a2d30);for(const [x,z] of [[-1.4,3.7],[13,.3]] as const)s.quad([x-.5,-3.6,z*e],[x+.5,-3.6,z*e],[x+.2,-1.8,z*e],[x-.2,-1.8,z*e])})
  s.dye(paint);s.quad([-11.8,2.0,0],[-17.2,1.7,0],[-19.2,8.1,0],[-16.9,8.1,0])
  s.lamp([4.6,-1,2.4],0xfff6e2,1,.75);s.lamp([4.6,-1,-2.4],0xfff6e2,1,.75);s.lamp([-5.4,.4,17.4],0xffffff,2,.5,.1);s.lamp([-5.4,.4,-17.4],0xffffff,2,.5,.1);s.lamp([0,-2.2,0],0xff3018,3,.5,.4)
 },
 // What a plane ten kilometres up leaves in the air: nothing right behind it, then two lines that run into one, wider and thinner until it is gone.
 trail(s){
  s.dye(0xffffff);const n=16,at=(i:number)=>-90-15000*(i/n)**1.6,w=(i:number)=>16+120*(i/n)**.8,a=(i:number)=>.55*min(1,i*.55)*(1-i/n)**1.25
  for(let i=0;i<n;i++)for(const e of [-1,1]){const q=(k:number,o:number):P3=>[at(k),o*w(k)*.7,o*w(k)*.4];s.quad(q(i,0),q(i+1,0),q(i+1,e),q(i,e),5,a(i),a(i+1),0,0)}
 },
 prop(s,paint,low){
  s.hull([[-5.4,.06,.12,.25],[-1.6,.5,.55,.1],[-.4,.56,.75,.1],[.9,.55,.62,0],[2.1,.42,.42,-.1],[2.4,.12,.12,-.1]],low?6:9,0xeeeeea,paint)
  s.both(e=>{s.dye(0xf0f0ec);s.quad([.75,.95,0],[-.8,.95,0],[-.7,1.1,5.5*e],[.45,1.1,5.5*e]);s.quad([-4.4,.35,0],[-5.5,.35,0],[-5.5,.35,1.7*e],[-4.8,.35,1.7*e]);s.dye(0x3a3d40);s.quad([.1,-1.25,1.2*e],[.5,-1.25,1.2*e],[.4,-.9,1.15*e],[.2,-.9,1.15*e]);s.quad([.25,-1.0,1.2*e],[.35,-1.0,1.2*e],[.3,-.3,.5*e],[.2,-.3,.5*e])})
  s.dye(paint);s.quad([-4.1,.3,0],[-5.5,.3,0],[-5.9,1.75,0],[-5.2,1.75,0]);s.dye(0x1c1f22);for(const e of [-1,1])s.quad([2.45,0,-.09],[2.45,0,.09],[2.45,.95*e,.06],[2.45,.95*e,-.06],2,.55)
  s.lamp([1.2,.9,2.2],0xfff6e2,1,.3);s.lamp([-5.7,1.8,0],0xff3018,3,.3,.2)
 },
 // Five seats, one engine, skids: what carries people round the harbour and out to the statue.
 heli(s,paint,low){
  s.hull([[-2.1,.32,.38,-.75],[-1.2,.75,.82,-1.05],[.2,.92,.98,-1.25],[1.5,.86,.86,-1.35],[2.6,.42,.42,-1.55],[2.95,.08,.08,-1.62]],low?7:11,paint);s.hull([[-8.3,.11,.12,-.45],[-2.0,.24,.26,-.7]],6,paint);s.dye(0x14191d);s.both(e=>{s.quad([2.5,-1.35,.40*e],[1.2,-.95,.89*e],[-.6,-.95,.88*e],[-.6,-1.5,.90*e]);s.quad([2.5,-1.35,.40*e],[-.6,-1.5,.90*e],[1.4,-1.55,.90*e],[2.55,-1.6,.42*e])})
  s.dye(0xe8e8e4);s.quad([-7.7,-.45,0],[-8.5,-.45,0],[-9.0,.85,0],[-8.4,.85,0]);s.quad([-7.7,-.45,0],[-8.4,-.45,0],[-8.5,-1.2,0],[-8.1,-1.2,0]);s.quad([-6.2,-.5,-1.1],[-6.8,-.5,-1.1],[-6.8,-.5,1.1],[-6.2,-.5,1.1]);s.dye(0x25282b);s.quad([-.25,-.3,0],[.25,-.3,0],[.12,.06,0],[-.12,.06,0]);s.quad([0,-.3,-.25],[0,-.3,.25],[0,.06,.12],[0,.06,-.12])
  s.both(e=>{for(const [a,b] of [[-1.7,1.9]] as const){s.quad([a,-2.75,1.1*e],[b,-2.75,1.1*e],[b,-2.66,1.1*e],[a,-2.66,1.1*e]);for(const x of [-.8,1.0])s.quad([x,-2.7,1.1*e],[x+.09,-2.7,1.1*e],[x+.09,-2.0,.5*e],[x,-2.0,.5*e])}
   // Two blades, and the disc that they are to the eye.
   s.dye(0x191b1d);s.quad([.17,.08,0],[-.17,.08,0],[-.12,.22,5.3*e],[.12,.22,5.3*e],1,.6)})
  s.dye(0x4a4e52);const m=low?10:20;for(let i=0;i<m;i++){const q=(j:number):P3=>[5.3*cos(2*PI*j/m),.16,5.3*sin(2*PI*j/m)];s.tri([0,.1,0],q(i),q(i+1),0,.05,.17,.17)}for(let i=0;i<8;i++){const q=(j:number):P3=>[-8.35+.85*cos(PI*j/4),-.35+.85*sin(PI*j/4),.2];s.tri([-8.35,-.35,.2],q(i),q(i+1),0,.1,.22,.22)}
  s.lamp([2.4,-1.9,0],0xfff6e2,1,.4);s.lamp([-1.4,-.2,0],0xff3018,3,.35,.7);s.lamp([-8.8,.8,0],0xffffff,2,.3,.3)
 },
 // A turkey vulture: a hand under two metres from tip to tip, held in a shallow V that rocks, dark brown, and silver along the back of the wing.
 // With a colour of its own it is another bird on such wings: a griffon, a kite, a stork, pale to the half of the wing and dark behind.
 vulture(s,paint,low){const own=paint!==0xdfe1e1
  s.hull([[-.34,.05,.03,0],[-.12,.10,.08,0],[.12,.09,.08,.01],[.24,.035,.035,.01],[.31,.02,.02,-.01]],low?5:7,own?paint:0x231c17);s.dye(own?0xb9ad9c:0x5a2a22);s.tri([.31,.01,.03],[.31,.01,-.03],[.38,-.02,0])
  s.dye(0x2a221c);s.quad([-.30,0,-.05],[-.30,0,.05],[-.58,-.01,.12],[-.58,-.01,-.12])
  s.both(e=>{const y=(z:number)=>.30*z;s.dye(own?paint:0x261e18);s.quad([.17,y(.08),.08*e],[.0,y(.08),.08*e],[.03,y(.5),.5*e],[.20,y(.5),.5*e],3);s.quad([.20,y(.5),.5*e],[.03,y(.5),.5*e],[-.02,y(.92),.90*e],[.08,y(.95),.93*e],3)
   s.dye(own?0x1d1917:0x86807a);s.quad([.0,y(.08),.08*e],[-.20,y(.08),.08*e],[-.20,y(.5),.5*e],[.03,y(.5),.5*e],3);s.quad([.03,y(.5),.5*e],[-.20,y(.5),.5*e],[-.17,y(.78),.76*e],[.0,y(.8),.80*e],3)
   // Five fingers at the tip, with air between them.
   s.dye(own?0x1d1917:0x4a433d);for(let i=0;i<5;i++){const a=i*.10,x=-.15+.05*i;s.tri([x,y(.76),.74*e],[x+.045,y(.78),.77*e],[x-.05+a*.5,y(.98),(.93-.02*abs(i-3))*e],3)}})
 },
 // A frigatebird: two metres and a quarter of wing on a body that weighs nothing, bent like a bow, and a tail like a pair of scissors.
 frigate(s,paint,low){
  s.hull([[-.36,.03,.03,0],[-.12,.075,.07,0],[.12,.075,.075,.01],[.24,.035,.04,.03],[.32,.03,.03,.04]],low?5:7,0x15151a,paint);s.dye(0x8a8580);s.tri([.31,.05,.012],[.31,.05,-.012],[.45,.02,0])
  s.both(e=>{s.dye(0x141418);s.tri([-.32,0,.0],[-.30,0,.05*e],[-.86,-.01,.15*e]);s.quad([.13,.03,.06*e],[-.10,.03,.06*e],[.02,.13,.46*e],[.21,.14,.44*e],3);s.quad([.21,.14,.44*e],[.02,.13,.46*e],[-.10,.10,.84*e],[-.02,.11,.86*e],3);s.tri([-.02,.11,.86*e],[-.10,.10,.84*e],[-.31,.03,1.13*e],3);s.dye(0x3d3833);s.quad([.09,.045,.10*e],[.03,.045,.10*e],[.12,.142,.44*e],[.16,.144,.44*e],3)})
 },
 // Double-ended, and orange so that one finds it in fog. Ninety-five metres with straight sides and round ends: a hull with a black fender along
 // it, the deck of the cars, two decks of windows, each a little shorter than the one below, a house for the captain over either end, two
 // funnels abreast and rafts in white barrels along the roof.
 ferry(s,paint,low){
  const o=paint,L=47.5,W=10.6,m=low?2:5,round=(l:number,w:number,r:number)=>{const a:[number,number][]=[];for(let i=0;i<=m;i++)a.push([-l+r-r*cos(PI/2*i/m),w*sin(PI/2*i/m)**.75]);for(let i=m;i>=0;i--)a.push([l-r+r*cos(PI/2*i/m),w*sin(PI/2*i/m)**.75]);return a}
  const wall=(y0:number,y1:number,a:[number,number][],c:number,flare=0,rows?:readonly [y0:number,y1:number,l:number,n:number,wide:number])=>{s.dye(c);// The ends are round, so the light goes round them too.
   const out=a.map((_,i)=>{const [x0,z0]=a[max(0,i-1)],[x1,z1]=a[min(a.length-1,i+1)],l=hypot(x1-x0,z1-z0)||1;return i===0?[-1,0]:i===a.length-1?[1,0]:[-(z1-z0)/l,(x1-x0)/l]})
   for(let i=1;i<a.length;i++)if(rows&&i===m+1){
    // The straight side is cut out where a window is. Laid on it they fought with it at a kilometre. None of them is as dark as the next.
    const [v0,v1,l,n,wide]=rows,x0=a[m][0],x1=a[m+1][0],z=a[m][1],q=(e:number,p:number,r:number,b:number,t:number)=>s.quad([p,b,z*e],[r,b,z*e],[r,t,z*e],[p,t,z*e]);
    s.both(e=>{s.dye(c);q(e,x0,x1,y0,v0);q(e,x0,x1,v1,y1);for(let k=0;k<=n;k++)q(e,k?-l+2*l*(k-.5)/n+wide:x0,k<n?-l+2*l*(k+.5)/n-wide:x1,v0,v1);for(let k=0;k<n;k++){const x=-l+2*l*(k+.5)/n;s.dye([0x1d2429,0x272f35,0x1a2025,0x333c42,0x212a30][(k*7+(e>0?3:0))%5]);q(e,x-wide,x+wide,v0,v1)}});s.dye(c)
   }else s.both(e=>{s.quad([a[i-1][0],y0,(a[i-1][1]-flare)*e],[a[i][0],y0,(a[i][1]-flare)*e],[a[i][0],y1,a[i][1]*e],[a[i-1][0],y1,a[i-1][1]*e]);const b=s.n.length-18;[i-1,i,i,i-1,i,i-1].forEach((k,j)=>{s.n[b+j*3]=out[k][0];s.n[b+j*3+1]=0;s.n[b+j*3+2]=out[k][1]*e})})}
  const lid=(y:number,a:[number,number][],c:number)=>{s.dye(c);for(let i=1;i<a.length;i++)s.both(e=>s.tri([0,y,0],[a[i-1][0],y,a[i-1][1]*e],[a[i][0],y,a[i][1]*e]))}
  const A=round(L,W,13),B=round(L-1.2,W-.25,12),C=round(L-3.4,W-.5,11),D=round(L-11,W-1.5,8)
  wall(-.6,3.5,A,o,1.1);wall(3.5,4.2,round(L+.25,W+.25,13),0x1b1c1e);wall(4.2,7.9,B,o,0,low?undefined:[5.4,6.5,L-15,13,.55]);wall(7.9,8.1,round(L-.9,W,12),0x8d4a2c);wall(8.1,11.2,C,o,0,low?[8.9,10.4,L-14.6,1,L-15]:[8.9,10.4,L-14.5,25,.95]);wall(11.2,11.4,round(L-3,W-.2,11),0x8d4a2c);wall(11.4,14.2,D,o,0,low?[12.1,13.5,L-19.1,1,L-20]:[12.1,13.5,L-19.5,19,.95]);lid(11.4,C,0x7b7f80);lid(14.2,D,0xa9aba8);lid(4.2,A,0x4a4b4c)
  // Where the cars drive in, and the doors of the saloon over it.
  s.both(e=>{s.dye(0x15181a);const x=(L-1.2+.3)*e;s.quad([x,4.3,-4.6],[x,4.3,4.6],[x,7.3,4.6],[x,7.3,-4.6]);for(const z of [-4.2,-1.5,1.5,4.2])s.dye(0x20282d).quad([(L-3.1)*e,8.8,z-1],[(L-3.1)*e,8.8,z+1],[(L-3.1)*e,10.5,z+1],[(L-3.1)*e,10.5,z-1])
   // The captain's house: orange below, glass all round, a flat white roof with the radar on it.
   const h=(L-15)*e,box=(x0:number,x1:number,y0:number,y1:number,z:number,c:number)=>{s.dye(c);for(const q of [-z,z])s.quad([x0,y0,q],[x1,y0,q],[x1,y1,q],[x0,y1,q]);for(const q of [x0,x1])s.quad([q,y0,-z],[q,y0,z],[q,y1,z],[q,y1,-z]);s.quad([x0,y1,-z],[x1,y1,-z],[x1,y1,z],[x0,y1,z])}
   box(h-2.4,h+2.4,14.2,15.5,3.6,o);box(h-2.3,h+2.3,15.5,16.7,3.5,0x1d262c);box(h-2.9,h+2.9,16.7,17.0,4.1,0xdedcd4);box(h-.12,h+.12,17,20.4,.12,0xcfd0cc);box(h-.2,h+.2,19.2,19.5,1.5,0xe4e4e0)
   s.lamp([h,20.8,0],0xfff2d8,1,.7)})
  s.both(e=>{s.hull([[-1.5,1.05,2.7,16.6],[1.5,1.05,2.7,16.6]],8,o,0x2a2c2e,4.4*e);s.dye(0x1c1d1f).quad([-1.5,19.1,4.4*e-.9],[1.5,19.1,4.4*e-.9],[1.5,19.1,4.4*e+.9],[-1.5,19.1,4.4*e+.9]);if(!low)for(let i=0;i<9;i++){const x=-17+i*4.25;s.hull([[x-.8,.42,.42,14.9],[x+.8,.42,.42,14.9]],5,0xe8e8e2,0xb8b8b2,(W-2.6)*e)}})
  // The water it pushes aside.
  s.dye(0xe9f1f2);s.both(e=>{s.quad([L+1,-.35,0],[-L*2.2,-.35,(W+2)*e],[-L*2.2,-.35,(W+17)*e],[L-4,-.35,6*e],5,.8,0,0,.5)});s.quad([-L+3,-.3,-4],[-L+3,-.3,4],[-L*4,-.3,9],[-L*4,-.3,-9],5,.75,.75,0,0)
 }
}

// ---- who flies where ----
// New York: the round of the helicopters from the pier at the East River, what climbs out of LaGuardia, and the boat to Staten Island.
// Mexico City: every two minutes something comes down over Polanco for the old airport. Rio: frigatebirds over the lagoon, and the
// machines that fly round the Christ from the pad on its shore. Wellington: vultures from ten in the morning on, and the club at the end of the
// polo fields. Miami Beach: what takes off over the beach, and the patrol along the water.
export const flights:Record<string,readonly Flight[]>={
 newyork:[
  {is:'heli',from:[-2500,330,-1150],to:[500,255,-2050],speed:47,every:197,phase:.62,as:.36,paint:0x1d2b45},{is:'heli',from:[350,190,-1500],to:[-1500,395,-1250],speed:41,every:173,phase:.18,as:.36,paint:0xb9bcbd},{is:'heli',from:[-560,20,-1640],to:[1500,300,-900],speed:36,every:229,phase:.86,as:.36,paint:0x7d1e1c},
  {is:'jet',from:[-9500,1500,-6100],to:[8200,3300,-9800],speed:138,every:311,phase:.38,paint:0x1f3a6b},{is:'jet',from:[7600,1150,-5200],to:[-8800,620,-7400],speed:84,every:419,phase:.08,paint:0x9a2226},{is:'trail',from:[-52000,10600,-26000],to:[36000,10600,-47000],speed:246,every:1130,phase:.46},{is:'jet',from:[-52000,10600,-26000],to:[36000,10600,-47000],speed:246,every:1130,phase:.46,paint:0x33383d},
  {is:'ferry',from:[-1500,-.6,-60],to:[260,-.6,1580],speed:8.2,every:302,phase:.44,paint:0x9a4a26}],
 mexico:[
  {is:'jet',from:[-7400,1390,-1900],to:[6900,640,-3900],speed:76,every:367,phase:.30,paint:0x1b2a4f},{is:'jet',from:[-7400,1390,-1900],to:[6900,640,-3900],speed:74,every:409,phase:.83,paint:0x2f6a4c},{is:'jet',from:[6200,2100,5200],to:[-7600,3600,2600],speed:128,every:383,phase:.55,paint:0xa3282b},
  {is:'heli',from:[1700,330,-1300],to:[-1600,280,-560],speed:42,every:187,phase:.71,paint:0x23282d},{is:'heli',from:[-1300,240,900],to:[1500,360,1300],speed:44,every:239,phase:.25,paint:0xd4d5d2}],
 rio:[
  ...([[-150,96,-70,34],[-120,118,-110,27],[-190,82,10,41],[-60,132,-180,30],[90,104,150,36],[-240,150,-150,46]] as const).map((round,i):Flight=>({is:'frigate',round:[...round],speed:i%4===3?-10.5:9.6+.5*i,phase:(i*.381)%1,day:true,paint:i%3?0x15151a:0xe2ded6})),
  {is:'heli',from:[900,60,700],to:[-1500,640,-520],speed:37,every:163,phase:.35,paint:0xc9ccce},{is:'heli',from:[-1400,610,-900],to:[1100,130,520],speed:41,every:211,phase:.80,paint:0x9c2a22},{is:'jet',from:[7200,1450,5200],to:[-3600,2900,9000],speed:120,every:347,phase:.52,paint:0x25406e}],
 wellington:[
  ...([[-130,92,-90,29],[-142,108,-78,25],[-120,121,-104,33],[70,84,-190,31],[150,140,60,38]] as const).map((round,i):Flight=>({is:'vulture',round:[...round],speed:i<3?9.4+.4*i:-8.8,phase:(i*.413)%1,day:true})),
  {is:'prop',from:[-2600,305,-1150],to:[2700,300,-1500],speed:49,every:139,phase:.44,paint:0x2b4a7d},{is:'prop',from:[1900,250,1500],to:[-2300,270,1000],speed:46,every:207,phase:.12,paint:0x9e2b25},{is:'heli',from:[-1900,210,-700],to:[1500,190,-1300],speed:55,every:283,phase:.74,paint:0x24282c},{is:'jet',from:[9400,1100,-6000],to:[-9000,3500,-8200],speed:142,every:331,phase:.33,paint:0x8c1f24}],
 miami:[
  ...([[60,58,-60,26],[88,74,-40,31],[74,66,120,28]] as const).map((round,i):Flight=>({is:'frigate',round:[...round],speed:i===1?-10:9.8,phase:(i*.381)%1,day:true,paint:i?0x15151a:0xe2ded6})),
  {is:'jet',from:[-9600,1250,-3900],to:[8800,3100,-4700],speed:128,every:281,phase:.57,paint:0xa8242c},{is:'jet',from:[-9600,1400,3700],to:[9400,3400,5600],speed:131,every:397,phase:.20,paint:0x22417c},{is:'heli',from:[430,120,1900],to:[390,115,-1900],speed:43,every:193,phase:.28,paint:0xd7552a}],
 // The heliport of Monaco lies behind the Rock: whoever comes from Menton flies past the mouth of the harbour, every few minutes in summer.
 monaco:[
  {is:'heli',from:[-7200,235,1900],to:[260,95,-1250],speed:58,every:211,phase:.62,paint:0xb3262c},{is:'heli',from:[330,90,-1300],to:[-6900,260,2300],speed:55,every:293,phase:.30,paint:0x24324f},
  {is:'jet',from:[-9800,2100,-5200],to:[9800,1250,-6100],speed:118,every:347,phase:.41,paint:0x2b5b9c},{is:'trail',from:[-6000,9800,14000],to:[15000,9800,-9000],speed:232,every:613,phase:.48,day:true}],
 // Over the beach of Pampelonne: a plane that tows nothing but its own noise from one end of the bay to the other, and helicopters with guests.
 ramatuelle:[
  {is:'prop',from:[-3300,118,-560],to:[3400,112,-640],speed:41,every:263,phase:.55,paint:0xc7a12b},{is:'heli',from:[-5200,190,-2600],to:[1500,70,160],speed:56,every:337,phase:.77,paint:0x2a2d33},{is:'heli',from:[950,85,-100],to:[-5200,230,-2300],speed:54,every:419,phase:.20,paint:0xe6e3da},
  {is:'trail',from:[-9000,10200,12500],to:[12000,10200,-8200],speed:236,every:547,phase:.52,day:true}],
 // Small planes from the field of Tires, and what climbs out of Lisbon towards America.
 cascais:[
  {is:'prop',from:[-3900,290,2300],to:[2500,260,-1350],speed:47,every:241,phase:.35,paint:0x2c6b4a},{is:'jet',from:[-9800,2300,1700],to:[9800,4700,-3300],speed:142,every:181,phase:.44,paint:0x2f7a4d},{is:'jet',from:[-9400,2600,-4400],to:[9800,4900,-6200],speed:146,every:317,phase:.83,paint:0xa32a2f}],
 // The way into Copenhagen goes over the point, and kites turn over the heath.
 falsterbo:[
  ...([[-96,46,-150,24],[118,62,-60,31]] as const).map((round,i):Flight=>({is:'vulture',round:[...round],size:.86,speed:i?-8.6:8.9,phase:.23+.41*i,day:true,paint:0x6b412a})),
  {is:'jet',from:[-9600,1500,-4300],to:[9700,980,2600],speed:112,every:167,phase:.38,paint:0x31507f},{is:'jet',from:[-7000,1750,5200],to:[9800,1080,4400],speed:114,every:271,phase:.71,paint:0xb5312c},{is:'prop',from:[2700,240,-1900],to:[-2900,260,-900],speed:45,every:331,phase:.15,paint:0xd8a928},
  {is:'trail',from:[14000,10400,-9000],to:[-9000,10400,8500],speed:235,every:463,phase:.60,day:true}],
 // They come down along the coast to El Prat, one behind the other, and a helicopter looks at the cars on the Diagonal.
 barcelona:[
  {is:'jet',from:[-9800,1080,-4850],to:[8300,330,-4560],speed:92,every:139,phase:.42,paint:0xc9a227},{is:'jet',from:[-9800,1150,-5100],to:[8300,340,-4600],speed:90,every:223,phase:.86,paint:0xa52d2a},{is:'heli',from:[-2600,270,-1500],to:[2300,240,-700],speed:44,every:307,phase:.66,paint:0x1f2f57}],
 // Griffons from the rocks behind Tarifa, high over the pines when the ground is warm, and storks from the villages lower down.
 vejer:[
  ...([[-150,118,-60,33],[-138,136,-84,29],[-171,127,-30,37],[96,104,-170,31],[-90,66,-190,22]] as const).map((round,i):Flight=>({is:'vulture',round:[...round],size:i===4?1.1:1.38,speed:i===3?-10.2:10.6+.3*i,phase:(i*.413)%1,day:true,paint:i===4?0xd9d4c8:0x4a382a})),
  {is:'trail',from:[-12000,10600,-7000],to:[13000,10600,9000],speed:238,every:521,phase:.47,day:true},{is:'prop',from:[-2500,280,1700],to:[2700,270,1200],speed:46,every:389,phase:.24,paint:0x8d2f2a}]}

export function aloft(s:Pick<Stage,'sc'|'root'|'low'|'night'|'evening'|'sun'>,place:string){
 const all=(flights[place]??[]).filter(f=>!(f.day&&s.night)&&!(s.low&&f.is==='trail'));if(!all.length)return()=>{}
 const parts=all.map(f=>{const q=new Shape();bodies[f.is](q,f.paint??0xdfe1e1,s.low);return q}),n=parts.reduce((a,q)=>a+q.p.length/3,0)
 const P=new Float32Array(3*n),N=new Float32Array(3*n),C=new Float32Array(3*n),K=new Float32Array(4*n),A=new Float32Array(4*n),B=new Float32Array(4*n),D=new Float32Array(3*n);let v=0
 all.forEach((f,i)=>{const q=parts[i],m=q.p.length/3,turn=f.round!==undefined,[x,y,z]=f.round??f.from!,to=f.to??[0,0,0],long=turn?2*PI*f.round![3]/f.speed:hypot(to[0]-x,to[1]-y,to[2]-z)/f.speed
  P.set(f.size?q.p.map(e=>e*f.size!):q.p,3*v);N.set(q.n,3*v);C.set(q.c,3*v);K.set(q.k,4*v)
  for(let j=v;j<v+m;j++){A.set([x,y,z,f.phase],4*j);B.set(turn?[f.round![3],0,0,long]:[to[0]-x,to[1]-y,to[2]-z,long],4*j);D.set([turn?0:max(long,f.every??long),f.as??1,.37*i],3*j)}v+=m})
 const g=new T.BufferGeometry();for(const [name,a,w] of [['position',P,3],['normal',N,3],['dye',C,3],['part',K,4],['from_',A,4],['way_',B,4],['more',D,3]] as const)g.setAttribute(name,new T.BufferAttribute(a,w))
 const b=borrowed({...s,murk:0}),{plate,azimuth,bias,gain,key,fill,air,night,sun,gild}=b.uniforms,time={value:0}
 const m=new T.ShaderMaterial({name:'Aloft',side:T.DoubleSide,transparent:true,depthWrite:true,defines:b.defines,uniforms:{plate,azimuth,bias,gain,key,fill,air,night,sun,gild,time,high:{value:1080}},
  vertexShader:`attribute vec3 dye,more;attribute vec4 part,from_,way_;uniform float time,high;varying vec3 vP,vN,vC;varying vec4 vK;varying float vL;
   // Round a middle that wanders with the warm air, or along a line, with a pause after it.
   vec3 at(float t){
    if(more.x<.5){float a=6.2831853*(from_.w+t/way_.w),r=way_.x*(1.+.16*sin(t*.071+more.z*9.));return from_.xyz+vec3(r*cos(a)+19.*sin(t*.023+more.z*5.),3.4*sin(t*.11+more.z*7.)+1.5*sin(a),r*sin(a)*.9+23.*cos(t*.019+more.z*3.));}
    float k=(t/more.x+from_.w)*more.x/way_.w;return from_.xyz+way_.xyz*k;}
   void main(){
    float t=time;if(more.x>.5)t=mod(t+from_.w*more.x,more.x)-from_.w*more.x;
    vec3 c=at(t),f=normalize(at(t+.08)-c),s=normalize(cross(f,vec3(0.,1.,0.))),u=cross(s,f),p=position,n=normal;
    float turns=step(more.x,.5),b_=turns*(.40*sign(way_.w)+.13*sin(time*.83+more.z*11.)+.06*sin(time*2.1+more.z*5.));
    vec3 s1=s*cos(b_)-u*sin(b_),u1=u*cos(b_)+s*sin(b_);
    if(part.x>.5&&part.x<1.5){float a=time*39.;p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;}
    else if(part.x>1.5&&part.x<2.5){float a=time*61.;p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.yz;}
    // Wings that carry give a little with every lift of the air; now and then two or three slow strokes.
    else if(part.x>2.5&&part.x<3.5){float work=smoothstep(.72,.90,sin(time*.31+more.z*13.)),o=max(0.,abs(p.z)-.06);p.y+=o*(.05*sin(time*1.3+more.z*21.)+.42*work*sin(time*8.6+more.z*4.)*(.4+.6*o));}
    bool lamp=part.x>3.5&&part.x<4.5;
    vec3 w=c+f*p.x+u1*p.y+s1*p.z;w=mix(w,vec3(w.x*more.y,1.7+(w.y-5.3)*more.y,w.z*more.y),step(more.y,.99));
    // The lens sees eighteen hundred metres. What is further away is drawn on the same ray, as much smaller.
    vec3 d=w-cameraPosition;float l=length(d);vL=l/more.y;vP=w;if(l>1500.)w=cameraPosition+d*(1500./l);
    vN=lamp?vec3(0.):f*n.x+u1*n.y+s1*n.z;vC=dye;vK=part;
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
    if(lamp){vec2 px=vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.);float size=max(normal.z*projectionMatrix[1][1]*min(1.,1500./l)*more.y,1.5/high*gl_Position.w*2.);gl_Position.xy+=normal.xy*px*size;vN=vec3(normal.xy,0.);
     float on=part.z<1.5?.35+.65*max(0.,dot(f,-normalize(d))):part.z<2.5?step(fract(time*.9+part.w+more.z),.05)+step(abs(fract(time*.9+part.w+more.z)-.13),.025):pow(.5+.5*sin(time*5.6+part.w*20.+more.z*9.),6.);vK.y=on;}
    // Between two passes there is nothing.
    if(more.x>.5&&(t/more.x+from_.w)*more.x>way_.w)gl_Position=vec4(0.,0.,2.,1.);
   }`,
  fragmentShader:`uniform sampler2D plate;uniform float azimuth,bias,gain,fill,night;uniform vec3 key,air,sun,gild;varying vec3 vP,vN,vC;varying vec4 vK;varying float vL;
   ${heavens}
   void main(){
    vec3 eye=normalize(vP-cameraPosition);
    if(vK.x>3.5&&vK.x<4.5){float r=length(vN.xy);gl_FragColor=vec4(vC*mix(1.6,2.6,night)*vK.y,smoothstep(1.,.35,r)*min(1.,vK.y*1.4)*mix(.85,1.,night)*exp(-vL*3e-5));
     #include <colorspace_fragment>
     return;}
    vec3 n=normalize(vN);if(dot(n,eye)>0.)n=-n;
    vec3 sky=fill*vec3(.80,.96,1.24)*mix(.40,.05,night)*(.56+.44*n.y)+(key*max(0.,sun.y)+fill)*vec3(.050,.052,.046)*(.5-.5*n.y)*(1.-night),lit=key*gild*(vK.x>4.5?.55:max(0.,dot(n,sun)));
    vec3 q=reflect(eye,n);vec3 c=vC*.075*(lit+sky)+min(heavens(normalize(vec3(q.x,abs(q.y)+.05,q.z))),vec3(2.))*.022*(1.-night)*step(vK.x,.5);
    vec3 clear=exp(-vL*vec3(.62,.80,1.10)*(vK.x>4.5?1.4e-5:6.5e-5));
    // The air between is the sky itself: what is far away lets it through.
    gl_FragColor=vec4(c,vK.y*clear.g*(vK.x>4.5?1.-night*.9:1.));
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Aloft';o.frustumCulled=false;o.castShadow=o.receiveShadow=false;o.userData.noShadow=true;o.renderOrder=3
 o.onBeforeRender=r=>{m.uniforms.high.value=r.getDrawingBufferSize(size).y};s.root.add(o)
 return (tick:number)=>{time.value=tick/120}
}
const size=new T.Vector2()

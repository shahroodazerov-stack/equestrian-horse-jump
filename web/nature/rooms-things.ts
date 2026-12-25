// What people have put beside the way, or left there: gates, boats, groynes, rails, a stack of logs. Each is built once,
// where the table of rooms.ts says, and all of a room are one mesh. A thing is built along x, the way he rides, and
// z points away from him; nought is the place that the table names.
import * as T from 'three'
import {Kit,L,houseMaterial,type C,type P} from '../wild-houses'
import {noise,smooth,type Relief} from '../wild-relief'
import {rand} from '../mesh'
import {roster} from '../crowd'
import {ringKeep} from './gneiss'
import {blades,hull,limb,log,mix3,put,stone,tone,turned} from './place-kit'
import {lantern} from './places-far'
import {placeProp} from './props'
import {wayOf} from './progress'
import {bedOf,inStream} from './streams'
import {creekAt,creekTop,grownOf,hides,roomsOf,sightsOf,type Room} from './rooms'

type Q=()=>number
type Lay={k:Kit,q:Q,low:boolean,at:(x:number,z:number)=>number,land:string}
const {sin,cos,PI,abs,min,max}=Math
const grey:C=[.30,.27,.225],silver:C=[.40,.375,.33],weed:C=[.055,.085,.022],tar:C=[.045,.040,.036],red:C=[.56,.085,.030],ink:C=[.030,.027,.025],rust:C=[.17,.075,.035],rope:C=[.36,.29,.18]
// Half the length of the long ones, along the way.
const reach:Record<string,number>={logs:2.9,bales:2.0,peats:2.0,boat:3.0,dinghy:2.6,jetty:1.2,gate:1.9,jizo:2.7,hives:3.0,pots:1.8,pillar:1.9,roller:2.3,trunk:4.2,helicon:1.6,creels:1.5,stack:2.2}
const builds:Record<string,(o:Lay)=>void>={
 // Two rows of oak piles with planks between them, that once held the beach. The sea has taken every third.
 groyne:({k,q,at,low})=>{
  let was:P|undefined;for(let i=0;i<13;i++){const z=.3+i*1.28,h=(1.45-.055*i)*(.55+.7*q()),x=.10*(q()-.5),y=at(x,z);if(q()<.13&&i){was=undefined;continue}
   const top:P=[x+.10*(q()-.5),y+h,z+.05*(q()-.5)];limb(k,[[x,y-.4,z],[x+.02,y+h*.5,z],top],.135+.03*q(),.10+.03*q(),low?5:9,mix3(grey,silver,q()),.16,L.boards,false);k.box(x,y+.10,z,.31,.34,.31,L.plain,weed,q(),.9)
   if(was)for(const f of [.22,.50,.76])if(q()<.72){const e=min(h,was[1]-at(0,was[2]))*f;k.beam([x+.13,at(0,was[2])+e+.05*(q()-.5),was[2]-.1],[x+.13,y+e+.06*(q()-.5),z+.1],.055,L.boards,mix3(grey,weed,f<.3?.6:.1),.24)}was=top}
 },
 // The ribs of a three-master that came ashore in a January nobody remembers. He rides in over her stern and out where the
 // bow has broken away, with her timbers standing on both sides of him: black where the tide reaches, silver above.
 ship:({k,q,at,low})=>{
  const long=31,n=17,side=(u:number)=>5.15+.55*(1-u*u),tall=(u:number)=>3.3+1.5*u*u+.5*noise(u*4.1+9,2),point=(u:number,e:number,v:number):P=>{const x=u*long/2,w=side(u);return [x+.12*sin(v*2.4+u*9),at(x,e*w)-.7+(tall(u)+.7)*v,e*(w+1.55*sin(min(1.25,v)*1.9)*(.75+.25*(1-u*u))-.55*v*v)]}
  for(let i=0;i<=n;i++){const u=i/n*2-1;for(const e of [-1,1]){if(q()<.10)continue;const stay=.52+.50*q()*(.6+.8*noise(i*.33,e*3+5)),m=low?5:9,c=mix3(tar,silver,.25+.6*q()),pts=Array.from({length:m+1},(_,j)=>point(u,e,j/m*stay));limb(k,pts,.215,.125,low?5:9,c,.20,L.boards)
    // Every other one is doubled, as they built them, and green with weed at the foot.
    if(q()<.5)limb(k,pts.slice(0,low?4:7).map(([x,y,z]):P=>[x+.27,y,z]),.19,.12,low?5:8,mix3(tar,grey,q()),.22,L.boards);if(!low)for(let j=0;j<4;j++){const [x,y,z]=point(u,e,.17+.05*j);k.tuft(x-.04+.1*q(),y,z-e*.12,.20+.12*q(),[.050,.075,.018],q()*6,.5)}
    // Iron bolts that held the planks have wept down the wood.
    if(!low)for(const v of [.36,.52,.66])if(v<stay){const [x,y,z]=point(u,e,v);k.beam([x,y,z],[x+.02,y,z-e*.34],.045,L.plain,rust)}}}
  // What is left of her planking lies low along the ribs, and the wale above it on one side.
  for(const e of [-1,1])for(const v of e<0?[.20,.275,.35,.425,.62]:[.20,.275,.35]){let last:P|undefined;for(let i=0;i<=n*2;i++){const u=i/n-1,[x,y,z]=point(u,e,v),p:P=[x,y,z+e*.20],there=noise(i*.21+v*31,e*5)>(v>.6?.42:.40);if(there&&last)k.beam(last,p,.075,L.boards,mix3(tar,grey,.2+.6*q()),v>.6?.34:.27);last=there?p:undefined}}
  // Her sternpost still stands. The stem has come down beside the way.
  limb(k,[[-long/2-.4,at(-long/2,-5.9)-.5,-5.9],[-long/2-.7,at(-long/2,-5.9)+2.2,-6.0],[-long/2-1.2,at(-long/2,-5.9)+4.6,-6.1]],.27,.18,low?6:10,mix3(tar,silver,.5),.16,L.boards);limb(k,[[long/2-3,at(long/2-3,6.9)+.10,6.9],[long/2+.5,at(long/2,7.2)+.35,7.3],[long/2+3.6,at(long/2+3,7.6)+1.15,7.9]],.25,.16,low?6:10,mix3(tar,silver,.6),.18,L.boards)
  for(let i=0;i<7;i++){const e=q()<.5?-1:1,x=(q()-.5)*long,z=e*(7.6+2.5*q());k.beam([x,at(x,z)+.06,z],[x+1.6+q(),at(x+2,z)+.10+.3*q(),z+.9*(q()-.5)],.24,L.boards,mix3(grey,silver,q()),.06)}
 },
 // A fishing boat on the mud: she leans on her bilge until the water comes back.
 boat:({k,q,at,low})=>{const c=([[.030,.10,.17],[.030,.13,.075],[.30,.045,.028]] as C[])[Math.floor(q()*3)];put(k,0,at(0,0)+.10,0,.05,1,o=>{const n=new Kit();hull(n,7.6,2.7,1.15,.62,c,[.40,.36,.28],[.50,.46,.38],low,{stern:.72,strakes:1});
   n.box(.7,1.55,0,1.9,1.05,1.45,L.boards,[.56,.55,.50]);n.box(.7,2.12,0,2.15,.09,1.75,L.boards,c);for(const e of [-1,1]){n.box(.7,1.72,e*.735,1.35,.42,.03,L.plain,[.05,.07,.08])}n.box(1.66,1.72,0,.03,.42,1.0,L.plain,[.05,.07,.08]);limb(n,[[-.6,1.0,0],[-.6,5.2,0]],.055,.03,low?5:8,[.42,.30,.16],.02);n.beam([-.6,2.3,0],[-3.1,2.9,0],.06,L.boards,[.42,.30,.16]);for(const e of [-1,1])n.beam([-.6,5.0,0],[-.2,1.15,e*1.15],.012,L.plain,ink);n.beam([-.6,5.1,0],[3.5,1.75,0],.012,L.plain,ink);n.box(0,.42,0,6.3,.10,.10,L.plain,[.20,.05,.03])
   for(let i=0;i<3;i++)n.box(-2.2+.5*i,1.02+.05*i,.5*(q()-.5),.45,.32,.42,L.wicker,[.24,.17,.09],q())
   for(let i=0;i<n.p.length;i+=3){const t=.20,y=n.p[i+1],z=n.p[i+2];n.p[i+1]=y*cos(t)-z*sin(t);n.p[i+2]=y*sin(t)+z*cos(t);const b=n.n[i+1],d=n.n[i+2];n.n[i+1]=b*cos(t)-d*sin(t);n.n[i+2]=b*sin(t)+d*cos(t)}o.p.push(...n.p);o.n.push(...n.n);o.m.push(...n.m);o.c.push(...n.c)})
  // Her warp runs to an iron ring on a post.
  const y=at(5.6,-1.0);limb(k,[[5.6,y-.4,-1.0],[5.65,y+.95,-1.0]],.10,.085,low?5:8,grey,.1,L.boards,true);let last:P=[3.6,at(3.6,0)+1.5,0];for(let i=1;i<=8;i++){const u=i/8,e:P=[3.6+2.03*u,(at(3.6,0)+1.5)*(1-u)+(y+.75)*u-1.1*u*(1-u),-1.0*u];k.beam(last,e,.022,L.plain,rope);last=e}},
 dinghy:({k,q,at,low})=>{const c=([[.62,.60,.54],[.045,.16,.22],[.40,.28,.12]] as C[])[Math.floor(q()*3)];put(k,0,at(0,0)-.04,0,0,1,o=>{hull(o,3.9,1.55,.58,.26,c,[.36,.25,.13],[.42,.30,.16],low,{stern:.66,strakes:1});for(const x of [-1.0,.15,1.1])o.box(x,.40,0,.26,.045,1.28,L.boards,[.40,.29,.16]);for(const e of [-1,1])o.beam([-1.5,.60,e*.30],[1.4,.64,e*.12],.045,L.boards,[.46,.33,.18])},.09);let last:P=[1.9,at(1.9,0)+.72,0];for(let i=1;i<=6;i++){const u=i/6,x=1.9+2.6*u,z=-.5*u,e:P=[x,max(at(x,z)+.03,last[1]-.2),z];k.beam(last,e,.016,L.plain,rope);last=e}},
 // Lobster pots that dry in a heap, a coil of rope, two buoys.
 pots:({k,q,at,low})=>{for(let i=0;i<(low?4:9);i++){const x=-1.6+(i%4)*.92+.1*q(),z=.35+(i%2)*.62,y=at(x,z)+(i>5?.46:0)+.02;put(k,x,y,z,.3*(q()-.5),1,o=>{o.box(0,.05,0,.80,.05,.50,L.boards,grey);for(let j=0;j<=3;j++){const X=-.38+.253*j;for(let e=0;e<6;e++){const a=e/6*PI,b=(e+1)/6*PI;o.beam([X,.06+.36*sin(a),.24*cos(a)],[X,.06+.36*sin(b),.24*cos(b)],.022,L.plain,[.30,.20,.10])}}for(let e=1;e<6;e++){const a=e/6*PI;o.beam([-.39,.06+.36*sin(a),.24*cos(a)],[.39,.06+.36*sin(a),.24*cos(a)],.016,L.plain,[.05,.12,.16])}})}
  for(const [x,z,c] of [[2.3,.5,[.62,.15,.02]],[2.65,.9,[.62,.60,.54]]] as const){const y=at(x,z);turned(k,x,z,[[.02,y],[.16,y+.10],[.19,y+.26],[.13,y+.42],[.03,y+.50]],low?6:10,L.plain,c as C)}},
 // Planks on piles that run out over the mud to where the boats lie.
 jetty:({k,q,at,low})=>{const Y=at(0,0)+.42;for(let i=0;i<5;i++)for(const e of [-.55,.55]){const z=.3+i*1.45,y=at(e,z);limb(k,[[e,min(y,Y)-.7,z],[e+.03*(q()-.5),Y+(i%2?.12:.75)*(e>0?1:.4),z]],.085,.075,low?5:8,mix3(tar,grey,.6),.1,L.boards,true)}for(let i=0;i<(low?14:27);i++){const w=low?.46:.235;if(q()<.05)continue;k.box(.02*(q()-.5),Y+.012*(q()-.5),.35+i*w,1.32+.07*q(),.045,w*.88,L.boards,mix3(grey,silver,q()),.03*(q()-.5))}for(const e of [-.5,.5])k.beam([e,Y-.09,.2],[e,Y-.09,6.5],.10,L.boards,tar,.12)},
 // Trunks from the last thinning, sawn to one length, with a peg on each side.
 logs:({k,q,at,low})=>{const r=.24,rows=[6,5,4,2],n=low?6:11;let y=at(0,1.4)+r*.75;for(const [j,m] of rows.entries()){for(let i=0;i<m;i++){const z=.35+r+j*r+i*r*2.06,R=r*(.82+.25*q()),x=.18*(q()-.5);log(k,[-2.5+x,y+.01*q(),z],[2.5+x,y+.01*q(),z],R,n,mix3([.20,.145,.095],[.13,.095,.065],q()))}y+=r*1.74}for(const x of [-1.9,1.9])for(const z of [.12,.35+r*12.6]){const g=at(x,z);limb(k,[[x,g-.3,z],[x,g+1.25,z+.04]],.06,.05,low?4:7,grey,.1,L.boards,true)}for(let i=0;i<(low?0:16);i++){const x=-2.6+5.2*q(),z=.2*(q()-.5);k.box(x,at(x,z)+.02,z,.22,.02,.07,L.boards,[.42,.30,.17],q()*3)}},
 // A field gate that somebody has left open. It stands along the way and hangs a little.
 gate:({k,q,at,low})=>{const post=(x:number,z:number,h:number)=>{const y=at(x,z);limb(k,[[x,y-.5,z],[x+.03*(q()-.5),y+h,z]],.12,.11,low?6:9,grey,.12,L.boards,true)};post(-1.7,.35,1.55);const y=at(0,.3)+.16,sag=.10;for(const [i,h] of [.08,.32,.56,.82,1.10].entries())k.beam([-1.55,y+h,.33],[1.5,y+h-sag+.012*i,.42],.032,L.boards,mix3(grey,silver,.7),i===4?.10:.085);for(const [x,s] of [[-1.5,0],[1.45,sag]] as const)k.beam([x,y+.0-s,.37],[x,y+1.18-s,.37],.05,L.boards,grey,.09);k.beam([-1.45,y+.10,.40],[1.4,y+1.05-sag,.44],.028,L.boards,grey,.08);if(!low)for(let i=0;i<8;i++)blades(k,-1.6+3.2*q(),at(0,.35)-.03,.35+.2*(q()-.5),.42,[.14,.20,.05],q,7)},
 lantern:({k,q,at,low})=>{lantern(k,0,at(0,.6),.6,1.0+.15*q(),low);if(!low)for(let j=0;j<6;j++)blades(k,.9*(q()-.5),at(0,.6)-.04,.6+.9*(q()-.5),.34,[.12,.16,.04],q,6)},
 // Six of stone at the edge of the way, who look after travellers and children, each with a red bib that somebody sewed.
 jizo:({k,q,at,low})=>{const c:C=[.27,.275,.255],n=low?7:13;for(let i=0;i<6;i++){const x=-2.35+i*.94+.05*(q()-.5),z=.55+.05*(q()-.5),y=at(x,z),s=.94+.16*q(),g=mix3(c,[.13,.155,.075],.15+.45*q());k.box(x,y+.10,z,.44,.30,.44,L.stucco,tone(g,.86),.06*(q()-.5));turned(k,x,z,[[.02,y+.24],[.175*s,y+.25],[.19*s,y+.42*s+.1],[.165*s,y+.62*s+.1],[.10*s,y+.74*s+.1],[.07*s,y+.77*s+.1]],n,L.stucco,g);turned(k,x,z,[[.05*s,y+.75*s+.1],[.115*s,y+.80*s+.1],[.135*s,y+.90*s+.1],[.115*s,y+1.00*s+.1],[.05*s,y+1.06*s+.1],[.004,y+1.075*s+.1]],n,L.stucco,tone(g,1.05))
   const Y=y+.72*s+.1,R=.185*s,m=low?4:8;for(let j=0;j<m;j++){const a=PI*(1+j/m),b=PI*(1+(j+1)/m),p=(e:number,r:number,d:number):P=>[x+r*cos(e),Y-d*(.5+.5*abs(sin(e))),z+r*sin(e)];k.face(p(a,R*.62,-.02),p(b,R*.62,-.02),p(b,R*1.12,.27*s),p(a,R*1.12,.27*s),L.plain,tone(red,.85+.3*q()))}}
  if(!low)for(let i=0;i<14;i++)blades(k,-2.8+5.6*q(),at(0,.8)-.04,.25+.8*q(),.26,[.11,.15,.04],q,6)},
 // Peats cut in May and stacked to dry, herringbone at the ends, with a lid of turf.
 peats:({k,q,at,low})=>{const rows=low?4:7,c:C=[.070,.046,.030];for(let j=0;j<rows;j++){const u=j/rows,w=1.75-.75*u*u,z0=.45+.30*u,z1=1.95-.36*u,y=at(0,1.1)+.10+j*(low?.25:.145),n=low?5:11;for(const [z,e] of [[z0,-1],[z1,1]] as const)for(let i=0;i<n;i++){const x=-w+2*w*(i+.5)/n+.03*(q()-.5);k.box(x,y,z+e*.03*q(),2*w/n*.94,low?.24:.135,.34,L.rubble,tone(mix3(c,[.12,.085,.055],q()*.7),.8+.5*q()),.12*(q()-.5))}for(const e of [-1,1])for(let i=0;i<(low?2:4);i++)k.box(e*w,y,z0+(z1-z0)*(i+.5)/(low?2:4),.32,low?.24:.135,(z1-z0)/(low?2:4)*.95,L.rubble,tone(c,.9+.6*q()),.1*(q()-.5))}
  const y=at(0,1.1)+.10+rows*(low?.25:.145);k.box(0,y-.05,1.15,2.05,.16,1.15,L.plain,[.055,.060,.026],.02);if(!low)for(let i=0;i<26;i++)blades(k,-1.05+2.1*q(),y+.0,.62+1.06*q(),.20,[.12,.13,.045],q,6)},
 // Two steps of oak over a fence or a wall, and the post one holds on to.
 stile:({k,q,at,low})=>{const y=at(0,.4);k.box(0,y+.36,.35,1.05,.06,.30,L.boards,silver);k.box(0,y+.70,.62,1.05,.06,.28,L.boards,silver);for(const e of [-.40,.40]){k.box(e,y+.14,.35,.10,.46,.22,L.boards,grey);k.box(e,y+.30,.62,.10,.78,.20,L.boards,grey)}limb(k,[[.62,y-.4,.5],[.63,y+1.7,.5]],.075,.06,low?5:8,grey,.1,L.boards,true);void q},
 // Round bales in their nets of straw, two and one.
 bales:({k,q,at,low})=>{const n=low?9:18;for(const [x,z,up] of [[-.95,.9,0],[.95,.95,0],[.02,.95,1]] as const){const R=.78,y=at(x,z)+R*(up?2.62:.96),w=1.15,c:C=[.47,.335,.120],t=.05*(q()-.5);for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,p=(e:number,s:number):P=>[x+R*cos(e),y+R*sin(e),z+s*w/2+t*cos(e)];k.face(p(a,1),p(a,-1),p(b,-1),p(b,1),L.hay,c,.9+.2*q());for(const s of [-1,1])k.tri([x,y,z+s*w/2],s>0?p(a,1):p(b,-1),s>0?p(b,1):p(a,-1),L.hay,tone(c,.86))}}},
 // Beehives in the lavender, painted by whoever had paint.
 hives:({k,q,at,low})=>{for(let i=0;i<(low?3:6);i++){const x=-2.6+i*1.02+.12*q(),z=.45+.3*q(),y=at(x,z),c=([[.42,.50,.50],[.62,.52,.22],[.60,.57,.50],[.30,.40,.44]] as C[])[Math.floor(q()*4)];k.box(x,y+.16,z,.56,.10,.50,L.boards,grey);for(let j=0;j<2+(i%2);j++)k.box(x,y+.36+.28*j,z,.50,.265,.44,L.boards,tone(c,.9+.1*j),.02*(q()-.5));const t=y+.36+.28*(2+(i%2))-.10;k.box(x,t,z,.58,.05,.52,L.plain,[.36,.37,.37]);if(q()<.6)stone(k,x+.05,t+.02,z,.20,.11,.16,[.34,.31,.26],i,q(),0,5)}},
 // The stone roller that went over these fields behind an ox: limestone in a frame of oak, its pole in the grass, a wheel of
 // the hoe beside it. Nobody has moved it since there are tractors, and the grass has grown through.
 roller:({k,q,at,low})=>{const n=low?10:20,R=.37,y=at(-.6,.8)+R-.04,c:C=[.40,.355,.275],ring=(X:number,a:number,s:number):P=>[X,y+R*s*sin(a),.8+R*s*cos(a)];for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;for(let j=0;j<4;j++){const u=-1.25+j*.325,v=u+.325,s=j===0?.955:1,t=j===3?.955:1;k.face(ring(u,a,s),ring(v,a,t),ring(v,b,t),ring(u,b,s),L.stucco,tone(mix3(c,[.17,.18,.10],.45*max(0,sin(a))*q()),.88+.18*q()),.5)}for(const [X,e] of [[-1.25,-1],[.05,1]] as const)k.tri([X,y,.8],ring(X,e>0?b:a,.955),ring(X,e>0?a:b,.955),L.stucco,tone(c,.78))}
  for(const X of [-1.36,.16])k.beam([X,y+.02,.18],[X,y+.05,1.42],.075,L.boards,mix3(grey,silver,.4),.10);for(const Z of [.20,1.40])k.beam([-1.42,y+.04,Z],[.24,y+.04,Z],.07,L.boards,mix3(grey,silver,.7),.09);for(const X of [-1.27,.07])k.box(X,y,.8,.07,.09,.09,L.plain,rust)
  limb(k,[[.2,y+.02,.8],[1.2,at(1.2,.85)+.20,.88],[2.35,at(2.35,.95)+.07,.98]],.055,.045,low?5:8,silver,.10,L.boards,true)
  // An iron wheel leans on it.
  const m=low?10:22,W=.40,wy=at(-1.9,.9)+W*.94;let was:P|undefined;for(let i=0;i<=m;i++){const a=i/m*2*PI,e:P=[-1.86+.20*sin(a),wy+W*sin(a)*.95,.9+W*cos(a)];if(was)k.beam(was,e,.022,L.plain,rust,.045);was=e;if(i%(low?2:3)===0)k.beam([-1.86,wy,.9],e,.013,L.plain,rust)}
  if(!low)for(let i=0;i<34;i++){const x=-2.2+4.2*q();blades(k,x,at(x,.8)-.03,.15+1.4*q(),.30+.22*q(),q()<.5?[.34,.27,.12]:[.17,.19,.06],q,6)}},
 // Two stone posts and what is left of the wall between them; terracotta on one.
 pillar:({k,q,at,low})=>{for(const x of [-1.5,1.5]){const y=at(x,.5);k.box(x,y+.85,.5,.62,2.0,.62,L.rubble,[.42,.34,.23]);k.box(x,y+1.90,.5,.76,.13,.76,L.stucco,[.46,.40,.30]);if(x>0)turned(k,x,.5,[[.16,y+1.96],[.27,y+2.10],[.30,y+2.34],[.22,y+2.52],[.27,y+2.60]],low?7:14,L.stucco,[.42,.17,.075])}void q}
}
// A torii: two trunks that lean in, a lintel that rises at its ends, painted red by the year of each family that gave it.
function torii(k:Kit,way:ReturnType<typeof wayOf>,r:Relief,m:number,no:number,low:boolean){
 const p:[number,number,number]=[0,0,0],q=rand(4100+no*13);way.point(m,0,p);const [cx,cv,t]=p,G=(x:number)=>{const X=cx+x*sin(t),V=cv-x*cos(t);return r.height(X,V)},base=r.height(cx,cv)
 // Local x runs across the way, from his left hand to his right.
 put(k,cx,base,-cv,t-PI/2,1,o=>{
  const n=low?8:16,half=5.95+.12*(q()-.5),old=[.10,.55,.30,.80,.05,.42,.68,.22,.5][no%9],paint=mix3(red,mix3([.40,.115,.06],[.36,.26,.19],smooth(.55,1,old)),old*.9),H=6.55+.35*q(),foot=(x:number)=>G(x)-base,shade=(u:number)=>mix3(paint,[.27,.21,.16],max(0,u))
  for(const e of [-1,1]){const y=foot(e*half),pt=(h:number):P=>[e*(half-.028*h),y+h,0];turned(o,e*half,0,[[.62,y-.4],[.62,y+.16],[.50,y+.26]],n,L.stucco,mix3([.36,.345,.305],[.15,.185,.065],.4+.4*q()),.5);limb(o,[pt(.1),pt(.62)],.345,.34,n,ink,.02,L.boards);limb(o,[pt(.6),pt(1.5),pt(3.4),pt(H-y)],.325,.285,n,shade(.25*old),.03,L.boards)
   turned(o,e*(half-.028*H),0,[[.33,H-.30],[.37,H-.24],[.37,H-.06],[.30,H]],n,L.boards,ink,.4)
   // The names of those who gave it run down the back of each post, cut in and blackened.
   if(!low)for(let i=0;i<9;i++)o.box(e*(half-.06),y+2.05+i*.26,.315,.15,.15,.02,L.plain,ink,0,.8)}
  const y1=5.72,a=half-.028*y1;o.beam([-a-.95,y1,0],[a+.95,y1,0],.23,L.boards,shade(.2*old),.42);for(const e of [-1,1])for(const f of [-1,1])o.box(e*(a+.30*f),y1+.02,0,.10,.30,.34,L.boards,ink)
  const seg=low?8:22,w=half+1.25,curve=(u:number)=>.46*abs(u)**2.6,bar=(y0:number,h:number,d:number,s:number,c:C)=>{for(let i=0;i<seg;i++){const u=i/seg*2-1,v=(i+1)/seg*2-1;o.beam([u*w*s,H+y0+curve(u),0],[v*w*s,H+y0+curve(v),0],d,L.boards,c,h)}};bar(.19,.38,.40,.95,shade(.15*old));bar(.55,.34,.52,1,shade(.05));bar(.78,.13,.74,1.03,ink)
  o.box(0,y1+.62,0,.46,.86,.15,L.boards,ink);o.box(0,y1+.62,-.085,.32,.72,.02,L.plain,[.46,.33,.10]);
  // Moss on the roof beam of the old ones; a rope of straw with paper on the first.
  if(!low&&old>.5)for(let i=0;i<14;i++){const u=q()*2-1;stone(o,u*w*.95,H+.82+curve(u),.12*(q()-.5),.35+.4*q(),.09,.40,[.075,.105,.022],i,q(),0,5)}
  if(!no){let last:P=[-a,y1-.55,.0];for(let i=1;i<=16;i++){const u=i/16*2-1,e:P=[u*a,y1-.55-.0*(1-u*u),-.0];o.beam(last,e,.11,L.plain,[.42,.33,.17],.13);last=e;if(i%3===0)for(let j=0;j<3;j++)o.box(e[0]+(j%2?.06:-.06),e[1]-.18-.13*j,0,.15,.14,.012,L.plain,[.66,.65,.61])}}
 })
}
// Everything of one room as one mesh, but for the props, which have their own.
export function raiseThings(root:T.Object3D,r:Relief,o:Room,no:number,clear:(x:number,v:number)=>number,clock:T.IUniform<number>,low:boolean){
 const way=wayOf(r),k=new Kit(),q=rand(5200+no*71),p:[number,number,number]=[0,0,0],sights=sightsOf(r.c),seen=(x:number,v:number,w:number)=>sights.every(s=>!hides(s,x,v,w))
 for(const [what,m,off,turn=0,size=1] of o.things??[]){
  // The longer way may bend towards it, and a fence may lie behind it: then it moves away from the ride, or it is not there.
  const wide=reach[what]??.6,hand=off<0?-1:1;let far=abs(off),ok=what==='ship';for(;!ok&&far<abs(off)+4.5;far+=.35){way.point(m,hand*far,p);const [x,v,t]=p;ok=[-1,0,1].every(i=>[0,1.1].every(j=>{const a=hand*(i*wide*cos(turn)+j*sin(turn)),b=hand*(j*cos(turn)-i*wide*sin(turn)),X=x+a*cos(t)+b*sin(t),V=v+a*sin(t)-b*cos(t);return clear(X,V)>4.95&&seen(X,V,.25)}));if(ok)break}
  if(!ok)continue;way.point(m,what==='ship'?off:hand*far,p);const [x,v,t]=p,e=off<0?-1:1,ox=sin(t)*e,oz=cos(t)*e,a=Math.atan2(ox,oz)+turn,y=r.height(x,v),c=cos(a),s=sin(a),z=-v
  put(k,x,y,z,a,size,l=>builds[what]({k:l,q,low,land:r.c.land!,at:(X,Z)=>(r.height(x+(X*c+Z*s)*size,-(z+(Z*c-X*s)*size))-y)/size}))
 }
 for(const [i,m] of (o.gates??[]).entries())torii(k,way,r,m,i,low)
 for(const [what,hand,off,a=o.from,b=o.to] of o.line??[]){if(what==='hedge'||what==='dry')continue;for(const side of hand?[hand]:[-1,1])lineOf_(k,r,way,what,side,off,a,b,clear,seen,q,low,no,o)}
 if(o.creek?.steps)bedOf(root,r,o,low);else if(o.creek)creek(root,r,o,no,clock,low)
 if(!k.p.length)return
 const g=k.geometry();g.computeBoundingSphere();const e=new T.Mesh(g,houseMaterial(0));e.name='Things beside the way '+no;e.castShadow=e.receiveShadow=true;e.userData.far=low?130:260;root.add(e)
}
const drowned=(r:Relief,x:number,v:number)=>r.level[Math.min(r.h.length-1,Math.max(0,Math.round((-v-r.z0)/2.5)*r.nx+Math.round((x-r.x0)/2.5)))]>r.height(x,v)-.05
function lineOf_(k:Kit,r:Relief,way:ReturnType<typeof wayOf>,what:string,side:number,off:number,a:number,b:number,clear:(x:number,v:number)=>number,seen:(x:number,v:number,w:number)=>boolean,q:Q,low:boolean,no:number,o:Room){
 const p:[number,number,number]=[0,0,0],at=(m:number,d=0):P|undefined=>{way.point(m,side*(off+d+(what==='rushes'?0:.45*(noise(m*.06,side*3+no)-.5))),p);return clear(p[0],p[1])<4.85||!seen(p[0],p[1],.2)?undefined:[p[0],r.height(p[0],p[1]),-p[1]]}
 if(what==='split'){let was:P|undefined;const gap=2.9;for(let m=a;m<b;m+=gap){const e=at(m);if(e){const t=mix3(grey,silver,q());limb(k,[[e[0],e[1]-.4,e[2]],[e[0]+.05*(q()-.5),e[1]+1.42+.12*q(),e[2]+.05*(q()-.5)]],.105,.09,low?5:8,t,.16,L.boards,true)
   // Split, not sawn: each rail is thick at one end and has a bend of its own. One in ten has come down.
   if(was)for(const h of [.38,.80,1.20]){const down=q()<.06,u=was,c:P[]=[];for(let i=0;i<=3;i++){const s=i/3;c.push([u[0]+(e[0]-u[0])*(s*1.08-.04)+.03*(q()-.5),u[1]+(e[1]-u[1])*s+h*(down?1-.85*s:1)+.035*(q()-.5),u[2]+(e[2]-u[2])*(s*1.08-.04)+.03*(q()-.5)])}limb(k,c,.066+.02*q(),.050+.02*q(),low?4:6,mix3(grey,silver,q()),.22,L.boards,true)}}was=e}}
 // Pales of split chestnut on two wires. The sand has come over them in one place and left them in the next.
 else if(what==='sand'){const step=low?.24:.125;let was:P|undefined;for(let m=a,i=0;m<b;m+=step,i++){const e=at(m);if(!e){was=undefined;continue}const deep=.95*smooth(.42,.72,noise(m*.085+no*3,side*5)),h=1.16-deep+.10*(q()-.5),lean=.34*(noise(m*.11,side*2+7)-.5)+.07*(q()-.5),t=side*Math.sin(p[2]),u=side*Math.cos(p[2]);if(h>.12&&q()>.05){const x=e[0],z=e[2],y=e[1],w=.018+.012*q(),dx=Math.cos(p[2]),dz=-Math.sin(p[2]),c=tone(mix3(silver,grey,q()),1.05),T_=(s:number,d:number,H:number):P=>[x+dx*s+(t*(d+lean*H)),y-.12*(H<.1?1:0)+H,z+dz*s+(u*(d+lean*H))];k.face(T_(-w,-.012,0),T_(w,-.012,0),T_(w*.9,-.012,h),T_(-w*.9,-.012,h),L.boards,c,.8+.4*q());if(!low){k.face(T_(w,-.012,0),T_(w,.014,0),T_(w*.9,.014,h),T_(w*.9,-.012,h),L.boards,c,.6);k.face(T_(w,.014,0),T_(-w,.014,0),T_(-w*.9,.014,h),T_(w*.9,.014,h),L.boards,c,.8)}}
   if(i%Math.round(1.9/step)===0){if(h>.3)limb(k,[[e[0]+t*.05,e[1]-.3,e[2]+u*.05],[e[0]+t*(.05+lean*1.3),e[1]+h+.18,e[2]+u*(.05+lean*1.3)]],.052,.045,low?4:7,grey,.12,L.boards,true);if(was&&h>.3)for(const f of [.30,.82])k.beam([was[0],was[1]+f*h,was[2]],[e[0]+t*lean*f*h,e[1]+f*h,e[2]+u*lean*f*h],.010,L.plain,rust);was=e}}}
 // Living fence of the tropics: green stakes that have taken root and sprouted, three strands of wire, some leaning.
 else if(what==='live'){let was:P|undefined;const bark:C=[.21,.17,.115],moss:C=[.10,.13,.045];for(let m=a;m<b;m+=1.7+.5*q()){const e=at(m);if(!e){was=undefined;continue}const h=1.35+.45*q(),lx=.20*(q()-.5),lz=.20*(q()-.5);limb(k,[[e[0],e[1]-.4,e[2]],[e[0]+lx*.6,e[1]+h*.55,e[2]+lz*.3],[e[0]+lx,e[1]+h,e[2]+lz]],.065+.045*q(),.055+.03*q(),low?5:8,mix3(bark,moss,q()*.8),.20,L.boards,true)
   if(!low&&q()<.75)for(let i=0,n=2+Math.floor(3*q());i<n;i++){const t=q()*6.283,w=.35+.45*q(),y=e[1]+h-.06-.25*q(),end:P=[e[0]+lx+w*.55*cos(t),y+w,e[2]+lz+w*.55*sin(t)];k.beam([e[0]+lx,y,e[2]+lz],end,.010,L.plain,[.16,.19,.06]);for(let j=0;j<7;j++){const s=.35+.65*q(),c=q()*6.283,l=.16+.10*q(),o:P=[e[0]+lx+(end[0]-e[0]-lx)*s,y+w*s,e[2]+lz+(end[2]-e[2]-lz)*s],g=mix3([.055,.13,.022],[.13,.21,.035],q());k.tri(o,[o[0]+l*cos(c)-.045*sin(c),o[1]-.03,o[2]+l*sin(c)+.045*cos(c)],[o[0]+l*cos(c)*1.05+.045*sin(c),o[1]-.05,o[2]+l*sin(c)*1.05-.045*cos(c)],L.plain,g)}}
   if(was)for(const f of [.42,.80,1.16])k.beam([was[0],was[1]+f,was[2]],[e[0]+lx*f*.7,e[1]+f+.02*(q()-.5),e[2]+lz*f*.7],.011,L.plain,rust);was=[e[0],e[1],e[2]]}}
 // Iron estate rail: flat uprights with a foot to each side, five round bars, the top one a little thicker.
 else if(what==='iron'){let was:P|undefined,i=0;const dark:C=[.034,.033,.031];for(let m=a;m<b;m+=1.83,i++){const e=at(m);if(!e){was=undefined;continue}const t=side*Math.sin(p[2]),u=side*Math.cos(p[2]);k.beam([e[0],e[1]-.2,e[2]],[e[0]+.02*(q()-.5),e[1]+1.24,e[2]+.02*(q()-.5)],.022,L.plain,dark,.055);if(i%2===0&&!low)k.beam([e[0]+t*.42,e[1]-.05,e[2]+u*.42],[e[0]+t*.02,e[1]+.86,e[2]+u*.02],.014,L.plain,dark);if(was)for(const [j,f] of [.24,.47,.70,.93,1.18].entries()){const c=mix3(dark,rust,.55*smooth(.5,.8,noise(m*.23,j*3.1)));k.beam([was[0],was[1]+f,was[2]],[e[0],e[1]+f+.012*(q()-.5),e[2]],j===4?.030:.021,L.plain,c)}was=e}}
 // Bamboo tied with black cord: canes stand singly in front of three that lie, as wide apart as a hand can span twice.
 else if(what==='bamboo'){let was:P|undefined,i=0;const fresh:C=[.40,.36,.16],aged:C=[.42,.345,.215];for(let m=a;m<b;m+=.36,i++){const e=at(m);if(!e){was=undefined;continue}const c=mix3(fresh,aged,q()),post=i%6===0,h=post?1.22:(i%2?1.06:.98)+.03*q(),r_=post?.052:.021;if(post)limb(k,[[e[0],e[1]-.3,e[2]],[e[0],e[1]+h,e[2]]],r_,r_*.97,low?5:8,[.13,.10,.07],.05,L.boards,true);else for(let j=0;j<(low?1:3);j++){const y0=e[1]-.02+h*j/(low?1:3),y1=e[1]+h*(j+1)/(low?1:3);k.beam([e[0],y0,e[2]],[e[0]+.006*(q()-.5),y1-.006,e[2]+.006*(q()-.5)],r_,L.plain,tone(c,.86+.28*q()))}
   if(post){if(was)for(const f of [.26,.58,.90]){const y=.012*(q()-.5);k.beam([was[0],was[1]+f,was[2]],[e[0],e[1]+f+y,e[2]],.023,L.plain,mix3(fresh,aged,.3+.7*q()))}was=e}else if(!low&&was)for(const f of [.26,.58,.90])k.box(e[0],e[1]+f-.03,e[2],.055,.045,.055,L.plain,ink)}}
 // Old posts with a rope that nobody has tightened.
 else if(what==='posts'){let was:P|undefined;for(let m=a;m<b;m+=3.4+.5*q()){const e=at(m);if(e){const h=1.0+.25*q();limb(k,[[e[0],e[1]-.4,e[2]],[e[0]+.14*(q()-.5),e[1]+h,e[2]+.14*(q()-.5)]],.075,.065,low?5:8,mix3(grey,silver,q()),.14,L.boards,true);const u:P=[e[0],e[1]+h-.14,e[2]];if(was){let l=was;for(let i=1;i<=6;i++){const s=i/6,d:P=[was[0]+(u[0]-was[0])*s,was[1]+(u[1]-was[1])*s-.9*s*(1-s),was[2]+(u[2]-was[2])*s];k.beam(l,d,.026,L.plain,rope);l=d}}was=u}else was=undefined}}
 // Marram: grey-green blades and the straw of last year out of one root, most of them combed the way the wind blows.
 else if(what==='marram')for(let m=a;m<b;m+=low?2.2:.62){const thick=smooth(.34,.66,noise(m*.085+no*5,side*3+1)),u=q();if(q()>.25+.75*thick)continue;const e=at(m+.5*q(),6.5*u*u),size=(.62+.5*q())*(.7+.4*thick);if(!e||clear(e[0],-e[2])<4.75+.95*size)continue;
  for(let i=0,many=low?9:Math.round(20+16*thick);i<many;i++){const t=q()*6.283,far=.30*Math.sqrt(q())*size,h=size*(.55+.55*q()),x=e[0]+far*Math.cos(t),z=e[2]+far*Math.sin(t),y=e[1]-.05,out_=.22+.5*q(),X=x+h*(out_*.55*Math.cos(t)+.24),Z=z+h*(out_*.55*Math.sin(t)-.10),w=.006+.004*q(),b=q()*6.283,s=[w*Math.cos(b),w*Math.sin(b)],c=mix3([.215,.265,.120],[.47,.395,.215],q()*q()*1.1),mid:P=[x+(X-x)*.34,y+h*.62,z+(Z-z)*.34],v=.62+.6*q()
   k.tri([x-s[0],y,z-s[1]],[x+s[0],y,z+s[1]],mid,L.plain,c,[0,0],[0,0],[0,0],v*.8);k.tri([mid[0]-s[0],mid[1]-.04,mid[2]-s[1]],[mid[0]+s[0],mid[1]-.04,mid[2]+s[1]],[X,y+h*(1-.16*out_),Z],L.plain,c,[0,0],[0,0],[0,0],v)}}
 // Rushes along the edge of the water, in clumps as wide as a door, brown at the tips.
 else for(let m=a;m<b;m+=low?1.5:.5){if(o.creek){const [c,h]=creekAt(o,m);off=c-h-.35}const thick=smooth(.42,.62,noise(m*.12+no,side*3));if(thick<=0)continue;for(let c=0,n=low?1:2;c<n;c++){const e=at(m+.4*q(),.8*(q()-.5));if(!e)continue;for(let i=0,many=Math.round((low?6:12)*thick);i<many;i++){const h=(.65+.65*q())*(.6+.4*thick),b=q()*6.283,l=h*(.10+.30*q()),w=.008+.007*q(),x=e[0]+.5*(q()-.5),z=e[2]+.5*(q()-.5),y=e[1]-.06,X=x+l*Math.cos(b),Z=z+l*Math.sin(b),s=[-w*Math.sin(b),w*Math.cos(b)],t=mix3([.10,.17,.040],[.30,.25,.10],q()*q());k.tri([x-s[0],y,z-s[1]],[x+s[0],y,z+s[1]],[X,y+h,Z],L.plain,t,[0,0],[0,0],[0,0],.6+.7*q());if(q()<.22)k.beam([X-l*.12*Math.cos(b),y+h*.86,Z-l*.12*Math.sin(b)],[X,y+h*1.02,Z],.020,L.plain,[.13,.075,.035])}}}
}
// Nobody of the public stands in the water that a room has brought here.
export function dryFeet(r:Relief){
 // The ring of stones is empty when he comes.
 const ring=ringKeep(r);for(let i=roster.length-1;i>=0;i--)if(ring.some(o=>Math.hypot(roster[i].x-o.x,roster[i].z+o.v)<o.r+9))roster.splice(i,1)
 const way=wayOf(r),wet=roomsOf(r.c).filter(o=>o.creek||o.pond);if(wet.length)for(let i=roster.length-1;i>=0;i--){const p=roster[i],m=way.nearest(p.x,-p.z);if(wet.some(o=>m>o.from-2&&m<o.to+2)&&inStream(r,p.x,-p.z,1.4))roster.splice(i,1)}}
// The water of a creek or a burn, and the stones in its bed.
function creek(root:T.Object3D,r:Relief,o:Room,no:number,clock:T.IUniform<number>,low:boolean){
 const way=wayOf(r),c=o.creek!,p:[number,number,number]=[0,0,0],pos:number[]=[],uv:number[]=[],index:number[]=[],sea=r.c.land==='shore',q=rand(700+no),cols=6;let j=0,run=0
 for(let m=o.from+2;m<o.to-2;m+=1.2,run+=1.2){const [mid,half]=creekAt(o,m),y=creekTop(r.c,way,o,m),end=Math.min(1,(m-o.from)/8,(o.to-m)/8);for(let i=0;i<=cols;i++){const u=i/cols*2-1;way.point(m,c.side*(mid+u*(half+1.5)*Math.max(.05,end)),p);pos.push(p[0],y,-p[1]);uv.push(run,u*(half+1.5))}if(j)for(let i=1;i<=cols;i++){const a=j*(cols+1)+i;index.push(a-cols-2,a-cols-1,a-1,a-1,a-cols-1,a)}j++}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));g.setIndex(index);g.computeBoundingSphere()
 const garden=r.c.land==='blossom',key=sea?'sea':garden?'garden':'burn',mat=new T.MeshStandardMaterial({color:new T.Color().setRGB(...(sea?[.115,.112,.082]:garden?[.020,.034,.026]:[.030,.043,.033]) as [number,number,number]),roughness:sea?.10:.14,metalness:0,envMapIntensity:garden?.30:1,transparent:true,opacity:sea?.90:garden?.84:.66,side:T.DoubleSide,name:'Creek'})
 mat.onBeforeCompile=s=>{s.uniforms.creekClock=clock;s.vertexShader='varying vec2 run_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrun_=uv;')
   s.fragmentShader=`varying vec2 run_;uniform float creekClock;float cn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(0.,1.,57.,58.)+dot(i,vec2(1.,57.)))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
    float wave_(vec2 q){float t=creekClock*${sea?'.25':garden?'.45':'1.7'};return cn(vec2(q.x*${sea?'1.6':'1.3'}+t,q.y*${sea?'2.2':'2.7'}))*.55+cn(vec2(q.x*${sea?'4.7':'3.4'}+t*1.6,q.y*${sea?'5.1':'5.9'}+3.))*.30+cn(q*13.+vec2(t*2.,0.))*.15;}\n`+s.fragmentShader
    .replace('#include <normal_fragment_maps>',`{float e=.06,a=wave_(run_),b=wave_(run_+vec2(e,0.)),c=wave_(run_+vec2(0.,e));vec3 N=normalize(vec3((a-b)/e*${sea?'.030':'.042'},1.,(a-c)/e*${sea?'.030':'.026'}));normal=normalize((viewMatrix*vec4(N,0.)).xyz);}`)
    .replace('#include <map_fragment>',`{float w=wave_(run_*vec2(.7,1.3)+9.);${sea?'':garden?`// Water of a garden: it hardly moves, and what has fallen on it drifts along the edges.
    {vec2 g=(run_+vec2(-creekClock*.10,.35*sin(run_.x*.7)))*13.;vec2 c_=floor(g),o_=fract(g)-.5;float h_=fract(sin(dot(c_,vec2(12.9898,78.233)))*43758.5453),drift_=smoothstep(.42,.70,cn(run_*vec2(.55,1.4)+3.));float leaf_=step(h_,.62*drift_)*step(length(o_+.3*(vec2(h_,fract(h_*7.))-.5)),.24);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.62,.46,.54),vec3(.40,.31,.62),step(.5,fract(h_*13.))),leaf_);diffuseColor.a=max(diffuseColor.a,leaf_);}`:'float foam=smoothstep(.70,.86,w)*smoothstep(.50,.72,cn(vec2(run_.x*.35,run_.y*.9)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.66,.64),foam*.8);diffuseColor.a=max(diffuseColor.a,foam);'}}`)}
 // It lies in the shade of what stands round it, and he looks across it against the sun: a mirror there would be a white road.
 if(garden){const was=mat.onBeforeCompile;mat.onBeforeCompile=(s,g)=>{was.call(mat,s,g);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular=min(reflectedLight.directSpecular*.05,vec3(.10));reflectedLight.indirectSpecular*=.34;')}}
 mat.customProgramCacheKey=()=>'creek '+key
 const e=new T.Mesh(g,mat);e.name='Creek '+no;e.receiveShadow=true;e.renderOrder=1;e.userData.far=low?160:300;root.add(e)
 for(let i=0,n=low?Math.round(c.stones*.4):c.stones;i<n;i++){const m=o.from+5+(o.to-o.from-10)*q(),[mid,half]=creekAt(o,m),d=mid+(q()+q()-1)*(half+1.0),s=.34+.86*q()*q();way.point(m,c.side*d,p);placeProp(root,'boulder',p[0],Math.max(r.height(p[0],p[1]),creekTop(r.c,way,o,m)-.24)-.16*s,-p[1],q()*6.283,{size:[s,s*(.6+.3*q()),s],dye:[.72,1.0,1.18]})}
}

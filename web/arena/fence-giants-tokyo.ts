// Tokyo: a daruma with one eye. Whoever wishes for something paints the one, and whoever has got
// it paints the other: that is done here on Sunday, after the last round. Opposite hangs a drum.
import {iron,M,painted,type P2,type P3} from './fences-craft'
import {cos,max,min,PI,sin,sqrt,type Job} from './fences-parts'
import {carve,lock,lumps,reachOf,rough,soft,type Clay} from './fence-giants-carve'
import {dice} from './fence-giants-stone'
const red=painted(0xa8231b,{rough:.38,wear:.50}),skin=painted(0xe8d3b0,{rough:.55,wear:.35}),ink=painted(0x17130f,{rough:.5,wear:.2}),gold=M('brass',0xd6a440,{rough:.36,metal:1,wear:.5}),white=painted(0xf5f0e2,{rough:.45,wear:.25}),paper=M('canvas',0xd8c7a0,{rough:.95,wear:.5}),lacquer=painted(0x2a1310,{rough:.18,wear:.45}),keyaki=M('oak',0x8a4a24,{rough:.32,wear:.45}),hide=M('plaster',0xe2d3b2,{rough:.7,wear:.7}),black=iron(0x202224,{rough:.5,wear:.7}),cloth=M('canvas',0x4a2f62,{rough:.9,wear:.2}),pine=M('wood',0xc2a273,{rough:.85,wear:.6})
export function daruma(j:Job){
 const {k,H}=j,c=.782,y0=.115,S=min(1.06,(H-.02-y0)/1.66);for(const z of [-.26,.26])k.box(pine,c,.040,z,.86,.08,.10,{b:.006});k.box(lacquer,c,.095,0,.90,.034,.74,{b:.010})
 const g=lumps([{a:[c,.44,0],b:[c,.62,0],r:.440,q:.462,flat:.88},{a:[c,.98,0],b:[c,1.22,0],r:.425,q:.375,k:.16,flat:.92},{a:[c,1.10,.40],r:.150,k:.12,cut:true},{a:[c,1.045,.310],r:.052,q:.05,k:.05},{a:[c-.045,1.02,.300],r:.032,k:.03},{a:[c+.045,1.02,.300],r:.032,k:.03},{a:[c-.125,1.205,.275],b:[c+.125,1.205,.275],r:.060,k:.08}]),
 // Paper pasted over a mould in four layers: it is never quite smooth.
 f:Clay=(x,y,z)=>max(g(x,y,z)+.0028*rough(x*.7,y*.7,z*.7)+.0012*rough(x*2,y*2,z*2),.02-y)
 const face=(x:number,y:number)=>((x-c)/.285)**2+((y-1.095)/.262)**2,on=(x:number,y:number,o=.003):P3=>{const z=reachOf(f,[x,y,0],[0,0,1]);return [x,y,z+o]}
 const n=k.low?14:42
 k.in(0,y0-.02,0,()=>{carve(k,red,f,[c-.48,0,-.46],[c+.48,1.64,.47],.0225,{size:1,part:{m:skin,at:(x,y,z)=>z>.05&&face(x,y)<1},shade:(x,y,z)=>(.94+.06*rough(x*.3,y*.3,z*.3))*(1-.30*soft(.30,.0,y))})
  const path=(p:readonly P2[],r:number,m:typeof red,o=.004)=>{let a=on(...p[0],o);for(let i=1;i<p.length;i++){const b=on(...p[i],o);k.rod(m,a,b,r,r,k.low?4:7);a=b}}
  // The rim of the hood, twice round.
  const oval=(q:number)=>Array.from({length:n+1},(_,i):P2=>[c+.285*q*cos(2*PI*i/n),1.095+.262*q*sin(2*PI*i/n)]);path(oval(1.0),.017,red);path(oval(1.09),.0085,gold)
  // Brows like cranes, a beard like a tortoise: that is how one draws luck. Real hair, stiff with glue.
  for(const s of [-1,1]){const m=k.low?5:26;for(let i=0;i<m;i++){const t=i/m,x=c+s*(.030+.20*t),y=1.235+.055*sin(PI*min(1,t*1.15)),a=on(x,y,.002),b=on(x+s*.030,y+.030+.018*dice(i,s),.024),d=on(x+s*(.070+.03*t),y+.020-.045*t,.026);lock(k,ink,[a,b,d],k.low?.030:.016,{n:4,t:.5,turn:.2})}
   const q=k.low?4:24;for(let i=0;i<q;i++){const t=i/q,x=c+s*(.030+.115*t),y=.985-.012*t,a=on(x,y,.002),b=on(x+s*.035,y-.030-.035*dice(i,s+3),.026),d=on(x+s*(.060+.05*t),y-.075-.05*dice(i,s+5)*(1-t),.018);lock(k,ink,[a,b,d],k.low?.030:.014,{n:4,t:.5,turn:.2})}
   // Eyes. The one to his left is still empty.
   k.in(...on(c+s*.118,1.125,-.020),()=>{k.ball(white,0,0,0,[.088,.088,.034],k.low?10:24);k.bar(ink,Array.from({length:n},(_,i):P2=>[.084*cos(2*PI*i/n),.084*sin(2*PI*i/n)]),.012,.012,.012,true);if(s<0){k.ball(ink,.006,.004,.026,[.050,.052,.014],k.low?8:18);if(!k.low){k.box(ink,.034,-.074,.030,.007,.060,.002,{b:0,rz:.1});k.ball(white,.022,.022,.040,[.010,.011,.003],7)}}},{ry:s*.32,rx:-.06})}
  path([[c-.055,.905],[c-.02,.898],[c+.02,.899],[c+.058,.907]],.011,ink);path([[c-.030,.880],[c+.032,.881]],.006,red)
  // Gold strokes on the belly, laid down with one breath each.
  for(const s of [-1,1])for(const [i,p] of ([[[.10,.74],[.20,.66],[.27,.52],[.29,.36],[.25,.20]],[[.18,.78],[.29,.70],[.355,.56],[.375,.40]],[[.30,.80],[.375,.72],[.415,.62]]] as P2[][]).entries())path(p.map(([x,y])=>[c+s*x,y+.012*dice(i,s)] as P2),.0125-.002*i,gold,.001)
  for(const [p,r] of [[[[0,.70],[0,.24]],.019],[[[-.085,.60],[.085,.60]],.016],[[[-.070,.44],[.070,.44]],.014],[[[-.10,.26],[.10,.255]],.018],[[[-.045,.52],[-.075,.33]],.012],[[[.045,.52],[.078,.33]],.012]] as const)path([0,.33,.66,1].map((t):P2=>[c+p[0][0]+(p[1][0]-p[0][0])*t,p[0][1]+(p[1][1]-p[0][1])*t]),r,gold,.001)
 },{s:[1,S,1]})
 // Wishes that people have tied to it, and a brush in its jar.
 for(let i=0;i<(k.low?2:7);i++)k.in(.36+.13*i,.120,.395-.0*(i%2),()=>k.box(i%3?paper:white,0,-.045,0,.050,.105,.003,{b:0,rz:.16*(dice(i,2)-.5)}));k.turn(M('glaze',0x31424a,{rough:.2}),[[.036,0],[.046,.03],[.040,.085],[.044,.092]],.315,.112,.30,{n:14});k.rod(pine,[.315,.13,.30],[.345,.33,.31],.007,.006,6)
}
export function taiko(j:Job){
 const {k,H}=j,c=.785,y=min(1.21,H-.52),R=.375,D=.235,n=k.low?14:40;void H
 // The barrel is one trunk, hollowed; hide on both ends, nailed with a hundred nails.
 k.in(c,y,0,()=>{k.turn(keyaki,[[R*.93,-D],[R*1.0,-D*.72],[R*1.055,-D*.3],[R*1.065,0],[R*1.055,D*.3],[R*1.0,D*.72],[R*.93,D]],0,0,0,{n,rx:PI/2});for(const s of [-1,1])k.in(0,0,0,()=>{k.turn(hide,[[R*.985,D*.80],[R*.965,D*.93],[R*.925,D+.006],[R*.88,D+.012],[0,D+.004]],0,0,0,{n,rx:PI/2});if(!k.low){for(const [q,m] of [[.80,30],[.90,30]] as const)for(let i=0;i<m;i++){const a=2*PI*(i+(q>.85?.5:0))/m;k.in(0,0,0,()=>k.ball(black,R*(q>.85?.975:.995),0,D*q,[.007,.013,.013],6),{rz:a})}
   // Three commas that chase each other: water, against fire.
   for(let i=0;i<3;i++)k.in(0,0,D+.0125,()=>{const p=[...Array.from({length:13},(_,q):P2=>{const a=-.3+2.2*q/12;return [.205*cos(a),.205*sin(a)]}),...Array.from({length:12},(_,q):P2=>{const t=q/11,a=1.9-2.0*t,r=.192-.085*t**1.2;return [r*cos(a),r*sin(a)]}),...Array.from({length:8},(_,q):P2=>{const a=-.2-PI*q/7;return [.135+.058*cos(a+.2)*1,-.030+.058*sin(a+.2)]})];k.cut(ink,p,0,.0015,{b:0})},{rz:i*2*PI/3})
   k.turn(M('soil',0x8a6f4a,{rough:1}),[[.075,.0045+D],[0,D+.0055]],.02,-.02,0,{n:14,rx:PI/2})}},{ry:s>0?0:PI})
  for(const s of [-1,1])k.in(s*R*1.06,.05,0,()=>{k.ball(black,0,0,0,[.016,.034,.034],8);k.bar(black,Array.from({length:14},(_,i):P2=>[.012*s+.010*s*0+.046*cos(i*PI/7),-.050+.046*sin(i*PI/7)]),0,.011,0,true)})
 },{rz:.05})
 // The stand: lacquer, joined without a nail, red cord where it touches the drum.
 for(const s of [-1,1]){for(const z of [-.18,.18]){k.beam(lacquer,[c+s*.395,.10],[c+s*.315,y-.17],z,.062,.050,.006)}k.box(lacquer,c+s*.38,.055,0,.075,.070,.66,{b:.012});k.box(lacquer,c+s*.345,.50,0,.040,.055,.40,{b:.006});k.skin(lacquer,k.low?3:8,1,(u,v)=>{const a=-PI/2+s*(.35+.75*u);return [c+(R*1.075)*cos(a),y+(R*1.075)*sin(a),(v-.5)*.42]},{t:.034});for(const z of [-.31,.31])k.box(gold,c+s*.38,.060,z*1.075,.080,.050,.008,{b:.002})}
 k.box(lacquer,c,.30,0,.74,.060,.045,{b:.006});k.box(lacquer,c,.055,.0,.70,.045,.060,{b:.006})
 // Two sticks in their loop, a purple cloth with a knot over the top.
 for(const [x,a] of [[c+.10,.10],[c+.17,-.06]] as const)k.in(x,.30,.055,()=>k.turn(pine,[[0,-.20],[.017,-.195],[.020,.19],[0,.20]],0,0,0,{n:10,rz:a}));k.skin(cloth,k.low?6:18,k.low?2:6,(u,v)=>{const a=PI/2+(u-.5)*1.5,r=R*1.075+.006+.006*sin(u*40+v*5);return [c+r*cos(a),y+r*sin(a)-.012*sin(v*PI)*0,(v-.5)*.30+.015*sin(u*17)]},{t:.004});for(const s of [-1,1])k.skin(cloth,k.low?2:6,k.low?3:9,(u,v)=>[c+s*(.265+.045*v+.05*(u-.5)*(1+v)),y+.300-.30*v-.02*u,.11+.075*sin(v*2)+.012*sin(u*9+v*4)],{t:.004});k.ball(cloth,c+.02,y+R*1.09,.02,[.060,.034,.050],9);void sqrt
}

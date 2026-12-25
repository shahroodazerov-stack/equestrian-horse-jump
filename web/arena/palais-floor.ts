// The ground floor behind the rail in Paris, where the stands stop. What a week leaves in a
// corner: poles for tomorrow on two trestles, boards of a sponsor who paid until Friday, the
// chairs that were counted wrong, the woman who sweeps, a door that somebody left open. And
// beside the way in a second house of television, all glass, which came by night.
import type {Side} from './palais-stands'
import {old,plank,ply,tube} from './palais-stands'
import {flight,pool,shine,stool} from './palais-boxes'
import {clear,type Work} from './parts'
import type {P3} from './body'
import {paint} from './surfaces'
import {lot,thrown} from './lived'
const {sin,cos,PI}=Math
const fibre=(c:number)=>paint('fibre',c),steel=(c:number)=>paint('steel',c),black=()=>fibre(0x191c1e)
const turned=(x:number,z:number,t:number)=>(u:number,y:number,o:number):P3=>[x+u*cos(t)+o*sin(t),y,z-u*sin(t)+o*cos(t)]
// Poles of the store, two metres of trestle under each end, the best on top.
function poles({b,low}:Work,x:number,z:number,t:number){
 const p=turned(x,z,t),paints=[[0xf3f0e6,0x1c2f55],[0xf3f0e6,0x7c1f28],[0xf3f0e6,0x25583f],[0xf3f0e6,0xc9a23a]]
 for(const e of [-1,1]){for(const s of [-1,1])b.bar(plank(),p(e*1.15,.02,s*.42),p(e*1.15,.92,s*.10),.07,.05);b.bar(plank(),p(e*1.15,.86,-.52),p(e*1.15,.86,.52),.08,.09);b.bar(plank(),p(e*1.15,.36,-.32),p(e*1.15,.36,.32),.06,.05)}
 let n=0;for(const [row,many] of [[0,8],[1,6],[2,3]])for(let i=0;i<(low?many>>1:many);i++){const o=(i-(many-1)/2)*(low?.23:.115)+.03*(lot([i,row,5])-.5),y=.955+.098*row,[A,B]=paints[(i*3+row*5+n++)%4],off=.35*(lot([i,row,9])-.5),k=low?3:5;for(let j=0;j<k;j++)b.pipe(steel(j%2?B:A),[p(off-1.75+3.5*j/k,y,o),p(off-1.75+3.5*(j+1)/k,y,o)],.05,low?5:7,.05,true)}
}
// Folded chairs on a trolley: flat, one after the other, the last two never pushed in.
function chairs({b,low}:Work,x:number,z:number,t:number,n:number){
 const p=turned(x,z,t);b.bar(old(),p(-.95,.17,0),p(.95,.17,0),.5,.05);for(const s of [-1,1]){b.pipe(tube(),[p(s*.95,.17,-.2),p(s*.95,1.12,-.2),p(s*.95,1.12,.2),p(s*.95,.17,.2)],.017,low?4:6);for(const e of [-1,1])b.turn(black(),p(s*.8,0,e*.2)[0],p(s*.8,0,e*.2)[2],[[.05,0],[.05,.12]],6)}
 for(let i=0;i<n;i++){const u=-.82+.105*i+(i>n-3?.10*(i-n+3):0),a=.10+.05*(lot([i,x,1])-.5)+(i===n-1?.16:0),c=i%7===3?0x7c2b33:0x2c3236;b.bar(steel(c),p(u,.21,0),p(u+a,1.02,0),.42,.028);if(!low){b.bar(fibre(0x15181a),p(u+a*.25-.03,.42,0),p(u+a*.55-.03,.66,0),.36,.035);b.pipe(old(),[p(u-.02,.21,-.2),p(u+a-.02,1.05,-.2)],.010,4)}}
}
// Boards that were taken down: stacked against each other, the last one with its back to us.
function boards({b,low}:Work,x:number,z:number,t:number){
 const p=turned(x,z,t),names=['MAISON TESSIER','LE JOURNAL DU MANÈGE','','BOULANGERIE LACOSTE'],face=[0x7a2430,0xe6dcc2,0x9b815a,0x2a4636]
 for(const [i,n] of names.entries()){const o=-.13*i,tilt=.26+.03*lot([i,3,3]),u=.16*(lot([i,x,2])-.5)*2,a=p(u-1.22,.02,o),c=p(u+1.22,.02,o),d=p(u+1.22,1.0,o-tilt),e=p(u-1.22,1.0,o-tilt);b.leaf(n?steel(face[i]):ply(),a,c,d,e);b.bar(n?old():plank(),e,d,.035,.03);if(!low&&!n)for(const v of [-.8,0,.8])b.bar(plank(),p(u+v,.05,o+.02),p(u+v,.95,o-tilt+.04),.06,.03)}
}
// Her cart: two sacks, a bucket with its press, the broom that is hers and nobody else's.
function cart(k:Work,x:number,z:number,t:number){
 const {b,low}=k,p=turned(x,z,t);b.bar(steel(0xb7bcbb),p(-.42,.16,0),p(.42,.16,0),.46,.03);for(const u of [-.42,.42])for(const o of [-.2,.2]){b.pipe(tube(),[p(u,.16,o),p(u,.98,o)],.012,low?4:5);b.turn(black(),p(u*.9,0,o)[0],p(u*.9,0,o)[2],[[.045,0],[.045,.1]],6)}
 b.pipe(tube(),[p(-.42,.98,-.2),p(-.62,1.02,-.2),p(-.62,1.02,.2),p(-.42,.98,.2)],.012,5);const [X,,Z]=p(.18,0,0);b.turn(fibre(0x24282a),X,Z,[[.15,.20],[.20,.42],[.21,.86],[.24,.92],[.20,.95]],low?6:11);const [u,,v]=p(-.22,0,.02);b.turn(fibre(0xd0a92c),u,v,[[.12,.18],[.155,.46],[.165,.47],[.14,.44]],low?6:11);b.slab(fibre(0x2c5a8c),u,.52,v,.16,.10,.12)
 b.pipe(plank(),[p(.40,.12,.27),p(.30,1.52,.22)],.013,5);b.bar(fibre(0x8c6b34),p(.20,.09,.30),p(.60,.09,.26),.07,.13);if(!low){b.pipe(plank(),[p(-.30,.40,.02),p(-.42,1.46,-.06)],.012,5);thrown(b,p(.42,.98,0)[0],.99,p(.42,.98,0)[2],.26,0xd8cfb8,.4)}
 k.person(p(.95,0,.25)[0],.02,p(.95,0,.25)[2],false,t-1.2)
}
// A door in the wall behind the stand. Behind it burns the light of a passage, and lies on the floor.
function door(s:Side,x:number,z:number,ajar:number){
 const {b}=s.k,w=1.12,h=2.24,F=paint('timber',0x3c4a40);for(const e of [-1,1])b.slab(F,x+e*(w/2+.07),h/2,z+.03,.13,h+.12,.14,'b');b.slab(F,x,h+.08,z+.03,w+.27,.15,.14)
 shine(s,[[x-w/2,.01,z+.012],[x+w/2,.01,z+.012],[x+w/2,h,z+.012],[x-w/2,h,z+.012]],[1.25,.92,.52]);pool(s,[x-.1,.014,z+1.0],[.95,0,.12],[0,0,1.25],[.20,.145,.075])
 const c=cos(ajar),q=sin(ajar),L=(u:number,y:number,o:number):P3=>[x-w/2+u*c+o*q,y,z+.08+u*q-o*c];b.leaf(F,L(0,.02,0),L(w,.02,0),L(w,h-.03,0),L(0,h-.03,0),[0,1,0]);b.bar(paint('zinc',0xc9a14c),L(w-.09,.98,.04),L(w-.09,1.10,.04),.03,.03)
 // The one who holds it open with a foot.
 s.k.person(x+w*.62,.02,z+.75,false,.9)
}
// The second studio. No cabin on legs like the first: a low black stage, posts of truss and glass on three sides
// that leans outwards at the top, a desk like a boomerang, and behind it a wall of light.
function studio(s:Side,x:number){
 const {k}=s,{b,low}=k,z0=-4.1,z1=-9.2,W=6.4,Y=1.5,H=2.75,a=x-W/2,c=x+W/2,D=black(),T=steel(0x2a2e31),A=paint('zinc',0xc3c8ca)
 b.slab(D,x,Y/2,(z0+z1)/2,W+.5,Y,z0-z1+.4,'b');b.slab(fibre(0x34393c),x,Y+.02,(z0+z1)/2,W+.5,.04,z0-z1+.4);b.slab(steel(0xa62a30),x,Y-.10,z0+.215,W+.5,.05,.02);k.print.board(x-1.9,Y*.48,z0+.215,1.9,.42,k.print.face('studio sign',320,70,(q,w,h)=>{q.fillStyle='#17191b';q.fillRect(0,0,w,h);q.fillStyle='#f1efe8';q.font='600 40px "Barlow Condensed",sans-serif';q.textBaseline='middle';q.fillText('STUDIO 2',12,h*.54);q.fillStyle='#a62a30';q.beginPath();q.arc(w-34,h/2,13,0,7);q.fill()}))
 // Posts of flat truss that lean, a roof that is thinner in front, its lamps under a slotted ceiling.
 const lean=.42,post=(u:number,o:number,ox:number,oz:number)=>{const g=(e:number,y:number):P3=>[u+ox*y/H*lean+e,Y+y,o+oz*y/H*lean];for(const e of [-.07,.07])b.bar(A,g(e,0),g(e,H),.035,.035,false);if(!low)for(let i=0;i<8;i++)b.bar(A,g(i%2?.07:-.07,H*i/8),g(i%2?-.07:.07,H*(i+1)/8),.016,.016,false)}
 for(const e of [-1,1]){post(x+e*W/2,z0,e,1);post(x+e*W/2,z1+.2,e,0)}post(x-.9,z0,0,1)
 const R=(e:number,o:number,y:number):P3=>[x+e*(W/2+lean+.25),Y+H+y,o];b.quad(T,R(-1,z0+lean+.3,.05),R(1,z0+lean+.3,.05),R(1,z1,.30),R(-1,z1,.30));b.quad(fibre(0x4a5053),R(-1,z1,-.02),R(1,z1,-.02),R(1,z0+lean+.3,-.02),R(-1,z0+lean+.3,-.02));b.quad(T,R(-1,z0+lean+.3,-.02),R(1,z0+lean+.3,-.02),R(1,z0+lean+.3,.05),R(-1,z0+lean+.3,.05));for(const e of [-1,1])b.leaf(T,R(e,z0+lean+.3,-.02),R(e,z1,-.02),R(e,z1,.30),R(e,z0+lean+.3,.05))
 for(const [u,w] of [[-2.1,1.7],[.3,2.0],[2.4,1.1]])for(const o of [z0-.9,z0-2.7]){b.slab(steel(0xe8e6df),x+u,Y+H-.05,o,w,.05,.12);shine(s,[[x+u-w/2,Y+H-.08,o+.05],[x+u-w/2,Y+H-.08,o-.05],[x+u+w/2,Y+H-.08,o-.05],[x+u+w/2,Y+H-.08,o+.05]],[3.0,2.9,2.7])}
 for(const [u,w] of [[-2.1,2.3],[1.2,4.1]])clear(k.glass,x+u,Y+H/2,z0+.21,w-.06,H-.1);for(const e of [-1,1])clear(k.glass,x+e*(W/2+.21),Y+H/2,(z0+z1)/2,z0-z1-.3,H-.1,PI/2)
 // The wall behind them: a field of dark blue with three bright bands, not a picture anybody could read.
 b.quad(steel(0x2b4672),[a,Y,z1+.12],[c,Y,z1+.12],[c,Y+H,z1+.12],[a,Y+H,z1+.12]);b.quad(ply(),[c+.2,0,z1-.02],[a-.2,0,z1-.02],[a-.2,Y+H+.3,z1-.02],[c+.2,Y+H+.3,z1-.02])
 const band=(u0:number,y0:number,u1:number,y1:number,h:number,q:P3)=>shine(s,[[x+u0,Y+y0,z1+.14],[x+u1,Y+y1,z1+.14],[x+u1,Y+y1+h,z1+.14],[x+u0,Y+y0+h,z1+.14]],q);band(-2.9,.35,2.9,.35,1.85,[.10,.20,.40]);band(-2.9,.8,1.2,1.75,.12,[.75,1.05,1.45]);band(-1.7,.45,2.9,1.55,.06,[1.5,.85,.30]);band(1.3,1.0,2.6,1.0,.72,[.95,1.05,1.12])
 // The desk, two who talk and one who waits for his turn with a cup.
 const top=paint('timber',0x9a7a45);for(const [u,t] of [[-.95,.24],[.95,-.24]] as const){const p=turned(x+u-.4,z0-1.9,t);b.bar(top,p(-1.0,Y+.77,0),p(1.0,Y+.77,0),.72,.05);b.bar(steel(0xe5e2d9),p(-.96,Y+.40,.28),p(.96,Y+.40,.28),.04,.70);if(!low){b.slab(paint('render',0xf5f2e9),p(.1,0,0)[0],Y+.805,p(.1,0,.05)[2],.21,.008,.29,'b');b.turn(fibre(0xe9e3d2),p(.6,0,0)[0],p(.6,0,0)[2],[[.034,Y+.80],[.040,Y+.89]],8)}}
 for(const [u,t] of [[-1.35,.3],[.25,-.12],[1.0,-.4]] as const){stool(b,x+u,Y+.04,z0-2.75,t,low,black(),0x3a4046);k.person(x+u,Y+.07,z0-2.72,true,t)}
 // One camera inside on a column, one light stand; outside the case it came in, and its cables.
 const [X,Z]=[x+2.55,z0-1.0];b.turn(T,X,Z,[[.34,Y+.04],[.30,Y+.10],[.07,Y+.16],[.06,Y+1.15]],low?6:10);b.bar(T,[X+.10,Y+1.33,Z+.16],[X-.16,Y+1.30,Z-.34],.20,.26);b.turn(T,X-.0,Z+.2,[[0,Y+1.2]],3);if(!low)b.bar(T,[X+.16,Y+1.35,Z+.34],[X+.12,Y+1.34,Z+.18],.17,.17);k.person(X+.35,Y+.05,Z+.55,false,2.6)
 flight(b,c+.80,0,-6.4,.9,1.35,.62,.10);flight(b,a-.8,0,-5.0,1.0,.95,.62,-.12,0x33424a);for(let i=0;i<(low?4:7);i++)b.slab(ply(),a-.75,Y*(i+.5)/7,-7.9+.26*i,.95,.05,.28);b.pipe(tube(),[[a-1.2,.02,-8.0],[a-1.2,1.0,-8.0],[a-1.2,Y+1.0,-6.8],[a-1.2,Y,-6.8]],.021,low?4:6)
 for(const o of [0,.05])b.pipe(black(),[[c+.1,Y+.2,z1+.6+o],[c+.45,.03,z1+.9+o],[c+.9,.02,-7.4+o*2],[c+.5,.02,-5.2+o],[c+.7,.02,-3.6]],.013,3)
}
export function groundFloor(s:Side){
 const {k,side}=s,{b,low}=k
 // The corner to the right of the way in was free, and from there one sees who comes and who goes.
 if(side===3){studio(s,64.9);door(s,-50.6,-17.62,.55);flight(b,-53.4,0,-15.9,1.2,1.05,.62,.12);flight(b,-53.5,1.06,-15.9,1.0,.6,.55,-.09,0x5a2a26)}
 if(side===1){
  // Behind the last block and the cabin: what is wanted tomorrow and what nobody wants.
  poles(k,47.0,-13.6,.10);boards(k,51.4,-13.4,-.16);chairs(k,43.7,-14.6,1.35,low?7:14);cart(k,54.4,-13.2,.5);door(s,49.3,-17.62,.9)
  k.person(48.6,.02,-15.6,false,.6)
  // The corner left of the way in belongs to the riggers, and to the ring crew at the end of a class.
  flight(b,-62.4,0,-5.4,1.2,1.05,.62,.2,0x2b3a44);flight(b,-63.9,0,-5.9,.9,1.5,.7,-.12,0x1f2426);flight(b,-62.5,1.06,-5.4,1.1,.6,.55,.09,0x5a2a26);chairs(k,-65.2,-9.0,.25,low?6:11)
  if(!low){for(const [x,z,r] of [[-61.2,-7.3,.34],[-61.0,-8.1,.27]])b.turn(black(),x,z,[[.05,0],[r,.01],[r,.05],[.1,.07],[.1,.28],[r,.30],[r,.34],[.05,.35]],12);for(let i=0;i<4;i++)b.pipe(plank(),[[-60.7+.09*i,.02,-5.2],[-60.5+.10*i,1.55+.05*(i%2),-5.75]],.016,5);b.bar(steel(0x8f979a),[-60.95,.05,-5.12],[-60.15,.05,-5.16],.06,.16)}
  k.person(-63.3,.02,-7.4,false,1.1)
 }
}

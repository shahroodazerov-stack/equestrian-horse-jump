// La Baule. The roundabout that has stood at the end of the beach since 1902, with eight wooden horses. While a
// class runs it stands still: the tarpaulin is only half off, and its owner sits on the step and watches.
// In the far half the last cabins of the beach, in the lee of a pine that the west wind has made.
import {arc,M,painted,type Craft,type P2,type P3} from './fences-craft'
import type {Isle} from './isle'
import {C,dice,earthwork,ease,fallen,fringe,moved,near,pennant,round_,steps,sward,year,type Form} from './isles-b-ground'
import {mount,type Mount} from './isles-b-horse'
import {limb} from './planters-trees'
import {manned} from './ring-life'
const {PI,sin,cos,abs,min,max,sqrt,hypot,round}=Math
const cream=painted(0xefe4c8,{wear:.85,rough:.45}),red=painted(0x9a3d36,{wear:.85,rough:.45}),blue=painted(0x3f647c,{wear:.85,rough:.45}),gilt=M('brass',0xb38b3c,{rough:.40,metal:.85,wear:1}),dull=M('brass',0x7d8a5e,{rough:.7,metal:.35,wear:1}),deckWood=M('oak',0x9c8868,{rough:.85,wear:.95}),brass=M('brass',0xb79045,{rough:.33,metal:.95,wear:.7}),grey=M('wood',0x9a9183,{rough:.95,wear:.9}),rope=M('reed',0xc9b88e,{rough:1,wear:.2}),zinc=M('zinc',0x9aa3a3,{rough:.45,metal:.6,wear:.8})
const lamp=(on:boolean)=>M('glaze',on?0xffe3a6:0xd8d2c0,{rough:.15,glow:on?.55:0,wear:0})
const rim=3.62,N=16
// ---- the pictures on the drum ----
// Every panel has its own: a painter on holiday did them for his board, and the sun has had them since.
const picture=(k:Craft,i:number,w:number,h:number)=>{
 const sky=[0xb9cfd0,0xe0c7a0,0x9fb9c4,0xcdd3bd][i%4],sea=[0x47727a,0x5f8078,0x3d6076,0x6b8a80][i%4],P=(c:number)=>painted(c,{wear:.9,rough:.5}),y=h*(.34+.08*sin(i*2));k.box(P(sky),0,h/2,0,w,h,.02,{b:0});k.box(P(sea),0,y/2,.012,w,y,.01,{b:0});if(k.low)return;for(let j=0;j<4;j++)k.box(P(0xd9dccb),(dice(i,j)-.5)*w*.6,y*(.25+.2*j),.018,w*(.10+.14*dice(i,j+4)),.012,.004,{b:0})
 if(i%4===0){k.cut(P(0x5b3b28),[[-.16,y],[-.12,y-.07],[.12,y-.07],[.18,y]],.022,.008,{b:0});k.cut(P(0xe9dfc6),[[.01,y+.03],[.16,y+.05],[.01,y+.50]],.022,.008,{b:0});k.cut(P(0xb5503c),[[-.02,y+.04],[-.15,y+.06],[-.02,y+.42]],.022,.008,{b:0})}
 else if(i%4===1){k.cut(P(0xe8dfca),[[-.05,y-.02],[.06,y-.02],[.035,y+.46],[-.025,y+.46]],.022,.008,{b:0});k.box(P(0xa83a30),.005,y+.24,.028,.085,.09,.006,{b:0});k.cut(P(0x4f463a),[[-.22,y-.05],[.20,y-.05],[.10,y+.02],[-.12,y+.04]],.024,.008,{b:0});k.turn(P(0xe9a94e),[[.09,0],[0,.004]],-.15,y+.42,.014,{n:14,rx:PI/2})}
 else if(i%4===2){for(const [a,b,s] of [[-.10,.40,1],[.09,.52,.75],[.02,.28,.6]])for(const e of [-1,1])k.cut(P(0xf0ebdc),[[a,y+b],[a+e*.07*s,y+b+.045*s],[a+e*.13*s,y+b+.01*s],[a+e*.07*s,y+b+.025*s]],.022,.006,{b:0});k.cut(P(0xc9ad7c),[[-w/2,0],[w/2,0],[w/2,y*.5],[-w/2,y*.22]],.020,.006,{b:0})}
 else{k.cut(P(0xd9c08e),[[-w/2,0],[w/2,0],[w/2,y*.36],[-w/2,y*.62]],.020,.006,{b:0});k.rod(P(0x7a5a3a),[.02,y*.3,.03],[.06,y+.12,.03],.007,.007,5);k.cut(P(0xb23c34),[[-.12,y+.06],[.20,y+.14],[.15,y+.25],[.04,y+.29],[-.07,y+.20]],.026,.008,{b:0});k.cut(P(0xeee2c6),[[.02,y+.095],[.08,y+.11],[.05,y+.285]],.034,.004,{b:0})}
}
const herd:[Mount,number,number,number][]=[
 [{coat:0xe9e2d2,mane:0xc7a968,cloth:0x9c2f33,trim:0x2f4d6e,neck:.72,tuck:.0,legs:0,plume:0xa8302c},.22,2.72,1.42],
 [{coat:0x5a3524,mane:0x1f1712,cloth:0xd9c79a,trim:0x7d2a26,neck:.55,tuck:.34,legs:1},1.18,2.66,1.18],
 [{coat:0xa9aaa4,mane:0x55585a,cloth:0x355f58,trim:0x8a5a2a,neck:.80,tuck:-.12,legs:2,spots:0xd9a43a},2.30,2.70,1.55],
 [{coat:0x24201e,mane:0xd9ceb4,cloth:0xc08a2e,trim:0xa22f2c,neck:.66,tuck:.12,legs:0},3.45,2.68,1.27],
 [{coat:0xd9b888,mane:0xf0e6cf,cloth:0x3c5a8a,trim:0x5a2a34,neck:.62,tuck:.24,legs:2,plume:0x2f5f86},5.38,2.72,1.48],
 [{coat:0xf0ead9,mane:0x8c8578,cloth:0x5b7f86,trim:0xb98a35,neck:.58,tuck:.05,legs:1},.80,1.62,1.30],
 [{coat:0x7c4628,mane:0xd2a866,cloth:0xe5dcc4,trim:0x33533f,neck:.76,tuck:.18,legs:0,spots:0x4a6da0},2.95,1.62,1.52],
 [{coat:0xbdb5a3,mane:0x3a342e,cloth:0x86383c,trim:0x2a3f58,neck:.64,tuck:-.05,legs:2},4.62,1.60,1.20]
]
const roundabout=near(g=>{
 const {k}=g,deck=.46,eave=3.14,D=.92,at=(a:number,r:number,y:number):P3=>[r*sin(a),y,r*cos(a)]
 // Sand has blown under it for a century: it stands on blocks and on wedges, and no two are the same.
 k.turn(M('soil',0xb9ad92,{rough:1,wear:0}),[[3.72,0],[3.55,.03],[2.6,.07],[0,.07]],0,0,0,{n:k.low?16:34});for(let i=0;i<9;i++){const a=i*.7+.2*dice(i,1);k.in(...at(a,3.0,0),()=>{k.box(grey,0,.11,0,.34,.20,.26,{b:.015,ry:dice(i,2)});k.box(grey,.03,.24,0,.30,.07,.22,{b:.01,ry:.3*dice(i,3)})},{ry:a})}
 // The floor: boards laid ring by ring, grey where feet go and brown under the horses.
 for(const [r0,r1,c,n] of [[D,1.62,0x8c7858,1],[1.62,2.32,0x9d8c6e,2],[2.32,3.32,0xa39378,3]] as const){const m=k.low?N/2:n===3?48:n===2?36:24;for(let i=0;i<m;i++){const a=2*PI*i/m,b=2*PI*(i+1)/m-.012/r1,t=.82+.34*dice(i,n),v=C(c).multiplyScalar(t).getHex();k.raw(M('oak',v,{rough:.88,wear:.95}),[...at(a,r0,deck),...at(a,r1,deck),...at(b,r1,deck),...at(b,r0,deck)],[0,1,0,0,1,0,0,1,0,0,1,0],[0,1,2,0,2,3],[0,a*2,(r1-r0)/1.3,a*2,(r1-r0)/1.3,b*2+.1,0,b*2+.1])}}
 k.turn(M('wood',0x2a221c,{rough:1,wear:0}),[[3.25,deck-.03],[0,deck-.03]],0,0,0,{n:24});k.turn(red,[[3.32,deck-.30],[3.36,deck-.28],[3.36,deck-.03],[3.40,deck-.02],[3.40,deck+.015],[3.32,deck+.02],[3.30,deck]],0,0,0,{n:k.low?16:40})
 if(!k.low)for(let i=0;i<32;i++){const a=2*PI*(i+.5)/32;k.in(...at(a,3.365,deck-.155),()=>{k.box(i%5===3?cream:i%2?blue:cream,0,0,0,.42,.15,.012,{b:.004});k.cut(i%7===2?dull:gilt,[[-.10,0],[0,-.045],[.10,0],[0,.045]],.008,.012,{b:.004})},{ry:a})}
 // Two steps on the side of the gate, hollow in the middle.
 for(const [w,h,z] of [[1.30,.15,3.60],[1.16,.31,3.47]]){k.box(blue,.55,h/2-.02,z-.02,w,h,.22,{b:.012});k.box(deckWood,.55,h,z,w+.06,.04,.28,{b:.012,rz:.008})}
 // ---- the drum ----
 const S=10;for(let i=0;i<S;i++){const a=2*PI*(i+.5)/S,w=2*D*sin(PI/S);k.in(D*cos(PI/S)*sin(a),deck,D*cos(PI/S)*cos(a),()=>{
  k.box(i%2?blue:red,0,.28,0,w,.56,.05,{b:.01});k.box(cream,0,.28,.028,w-.16,.34,.012,{b:.004});if(i%2)picture(k,i>>1,w-.10,1.30);else k.box(M('glaze',0x8ea3a4,{rough:.030,wear:0}),0,1.30,.0,w-.12,1.24,.02,{b:0})
 },{ry:a});if(i%2)k.in(0,0,0,()=>0);k.in(D*cos(PI/S)*sin(a),deck+.62,D*cos(PI/S)*cos(a),()=>{if(i%2)picture(k,(i>>1)+3*(i>>2),w-.09,1.34);k.box(gilt,0,-.025,.03,w,.05,.05,{b:.012});k.box(i===4?dull:gilt,0,1.37,.03,w,.06,.06,{b:.014});for(const s of [-1,1])k.box(dice(i,s+3)<.3?dull:gilt,s*(w/2-.02),.67,.03,.05,1.34,.04,{b:.012});k.box(i%2?red:blue,0,1.62,.02,w,.44,.05,{b:.01});if(!k.low){k.cut(gilt,[[-.18,1.55],[0,1.47],[.18,1.55],[.10,1.66],[0,1.76],[-.10,1.66]],.05,.02,{b:.006});for(let j=0;j<3;j++)k.ball(lamp(dice(i,j)>.12),(j-1)*w*.33,1.43,.075,.026,6)}},{ry:a})}
 // ---- crown and roof ----
 // Sixteen lengths of canvas on as many ribs. Rain has drawn the red out of them.
 const top=5.35,sag=(u:number,v:number)=>-.10*sin(PI*u)*sin(PI*v)-.10*sin(PI*v);for(let i=0;i<N;i++){const a=2*PI*i/N,b=2*PI/N,c=i%2?0xe9dfc6:[0xa8443a,0xb35347,0x9d3f38,0xb0564b][(i>>1)%4],m=M('canvas',c,{rough:.92,wear:.85});k.skin(m,k.low?2:5,k.low?3:7,(u,v)=>{const r=.16+(rim+.16)*v,y=top-(top-eave-.50)*v**.86+sag(u,v);return [r*sin(a+b*u),y,r*cos(a+b*u)]},{t:.006,scale:[1.4,3.9]});k.rod(cream,at(a,.3,top-.16),at(a,rim+.10,eave+.46),.026,.022,k.low?4:6)}
 k.turn(red,[[0,top+.0],[.24,top-.05],[.27,top+.02],[.16,top+.10],[.10,top+.22]],0,0,0,{n:16});k.turn(gilt,[[.10,top+.20],[.13,top+.28],[.05,top+.36],[.11,top+.48],[.06,top+.60],[0,top+.72]],0,0,0,{n:14});k.rod(zinc,[0,top+.6,0],[0,top+1.55,0],.014,.010,6);pennant(k,M('canvas',0xb6483c,{rough:.85,wear:.7}),0,top+1.42,0,.85,.34,-.7,.1);k.rod(cream,[0,deck,0],[0,top,0],.13,.10,10)
 // The boards round the eave, each with a cut edge and a frame. The gilt is green on the sea side.
 const W=2*(rim+.04)*sin(PI/N);for(let i=0;i<N;i++){const a=2*PI*(i+.5)/N,sea=cos(a-3.9)>.35;k.in((rim+.04)*cos(PI/N)*sin(a),eave,(rim+.04)*cos(PI/N)*cos(a),()=>{
  const h=.52,e=k.low?0:.055;k.cut(i%2?cream:i%4?red:blue,[[-W/2,.0],[-W*.36,-e],[-W*.20,.01],[0,-e*2],[W*.20,.01],[W*.36,-e],[W/2,0],[W/2,h],[0,h+e*2],[-W/2,h]],0,.035,{b:k.low?0:.008});k.box(sea?dull:gilt,0,h+.0,.025,W,.045,.05,{b:.012});if(k.low)return;k.box(sea&&i%3===0?dull:gilt,0,.035,.025,W-.02,.028,.03,{b:.008})
  const letter=i===15?'19':i===0?'02':'';if(letter)year(k,gilt,letter,0,.15,.024,.25,.16);else if(i%2)k.turn(sea?dull:gilt,[[.115,0],[.10,.03],[.075,.022],[0,.03]],0,.27,.02,{n:16,rx:PI/2,s:[1.5,1,1]});else k.cut(gilt,[[-.34,.27],[-.16,.20],[0,.26],[.16,.20],[.34,.27],[.16,.33],[0,.29],[-.16,.33]],.024,.014,{b:.005})
  for(let j=0;j<3;j++){const q=dice(i*3+j,8);if(q<.06)continue;k.ball(lamp(q>.16),(j-1)*W*.33,h+.075,.05,.030,6);k.turn(brass,[[.018,-.03],[.018,0]],(j-1)*W*.33,h+.05,.05,{n:6})}
 },{ry:a});if(!k.low)k.in(rim*sin(2*PI*i/N),eave+.24,rim*cos(2*PI*i/N),()=>{k.box(sea?dull:gilt,0,0,.055,.085,.62,.05,{b:.016});k.ball(gilt,0,-.36,.05,.05,9)},{ry:2*PI*i/N})}
 k.turn(M('wood',0x5a4632,{rough:.9,wear:.6}),[[rim-.02,eave+.05],[D+.05,eave+.22],[D+.05,eave+.25],[rim-.02,eave+.08]],0,0,0,{n:k.low?12:28});for(let i=0;i<8;i++){const a=2*PI*(i+.32)/8;k.rod(cream,at(a,D,eave+.02),at(a,rim-.1,eave+.02),.05,.045,6);if(i!==3)k.rod(cream,at(a+.1,rim-.24,deck),at(a+.1,rim-.24,eave+.1),.042,.042,k.low?5:9)}
 // ---- the horses ----
 for(const [i,[m,a,r,y]] of herd.entries()){const [x,,z]=at(a,r,0);k.rod(brass,[x,deck,z],[x,eave+.10,z],.024,.024,k.low?5:10);if(!k.low)for(let j=0;j<22;j++){const p=(t:number):P3=>[x+.024*cos(t*1.5),deck+.05+t*(eave-deck-.05)/22,z+.024*sin(t*1.5)];k.rod(brass,p(j),p(j+1),.008,.008,4)}k.turn(brass,[[.07,deck],[.06,deck+.03],[.03,deck+.06]],x,0,z,{n:10});k.in(x,y,z,()=>k.in(0,0,0,()=>mount(k,m,i),{s:i<5?.98:.86}),{ry:a+PI,rz:.05*sin(i*2.3)})}
 // The sleigh for grandmothers.
 k.in(...at(4.42,2.72,deck),()=>{const q=(z:number)=>k.cut(red,[[-.72,.16],[-.80,.62],[-.62,.98],[-.46,.92],[-.40,.60],[.20,.52],[.46,.74],[.78,.80],[.92,.62],[.80,.46],[.62,.52],[.52,.30],[.36,.14]],z,.045,{b:.012});q(.40);q(-.40);k.box(cream,-.18,.42,0,.62,.06,.76,{b:.02});k.box(blue,-.50,.72,0,.07,.62,.76,{b:.02,rz:.16});k.box(deckWood,.25,.17,0,.80,.05,.76);for(const s of [-1,1]){k.bar(gilt,arc(.68,.62,.10,.14,0,5,14),s*.43,.03,.02);k.bar(gilt,arc(-.58,.74,.08,.115,1,6,12),s*.43,.03,.02);k.rod(dull,[-.7,.05,s*.36],[.7,.05,s*.36],.03,.03,6)}},{ry:4.42+PI})
 // ---- the tarpaulin ----
 // Off on the side of the gate, pulled aside and tied like a curtain; the back stays shut until the last round.
 const tarp=M('canvas',0x6d7566,{rough:.9,wear:.9}),A0=2.15,A1=5.05;k.skin(tarp,k.low?22:104,k.low?4:9,(u,v)=>{const e=ease(.86,1,u),a=A0+(A1-A0)*u,y=eave-.02-(eave-.12)*v,f=(.045+.055*v)*sin(a*21+sin(a*5)*2)+.06*v*sin(a*7+1)-.07*sin(PI*v)*sin(a*8.7+2)**2+.018*sin(v*17+sin(a*13)*2),r=rim+.10+f-.05*sin(PI*v)-e*.34*sin(PI*min(1,v*1.25)),b=a-e*(.42*sin(PI*min(1,v*1.18)));return [r*sin(b),y+.05*sin(a*9)*v-.05*sin(a*8.7+2)**2*(1-v),r*cos(b)]},{t:.010,scale:[10,3],shade:(u,v)=>{const a=A0+(A1-A0)*u;return .74+.20*sin(a*21+sin(a*5)*2)+.10*sin(a*3.1+v*4)-.22*ease(.75,1,v)}});k.in(...at(A1-.47,rim-.20,1.86),()=>k.bar(rope,arc(0,0,.15,.18,0,2*PI,14).slice(0,-1),0,.06,.03,true),{rx:PI/2,rz:.15})
 if(!k.low)for(let i=0;i<13;i++){const a=A0+.08+(A1-A0-.5)*i/12;k.rod(rope,at(a,rim+.12,eave+.0),at(a+.02,rim+.09,eave+.10),.009,.009,4);if(i%3===1){k.rod(rope,at(a,rim+.13,.28),at(a+.05,rim+.02,.02),.009,.009,4)}}
 // What came off already lies in a heap by the step, with its rope, a brush and a pot of gold paint.
 k.in(...at(5.62,3.18,.02),()=>k.skin(tarp,k.low?8:24,k.low?3:8,(u,v)=>{const a=-2*PI*u,r=.50*sin(PI/2*(1-v))*(1+.22*sin(a*3+1)+.12*sin(a*7+v*5));return [r*1.25*cos(a),.30*sin(PI/2*v)*(1+.25*sin(a*4+v*7)),r*.78*sin(a)]},{t:.004,back:false,scale:[2,.6]}),{ry:5.62});if(!k.low){for(let i=0;i<5;i++)k.in(...at(5.98,3.30,.05+.026*i),()=>k.turn(rope,[[.15,-.012],[.172,0],[.15,.012]],0,0,0,{n:14}),{ry:i});k.in(...at(.62,3.05,deck+.02),()=>{k.turn(zinc,[[.05,0],[.055,.09],[.05,.09],[.045,.07],[0,.07]],0,0,0,{n:12});k.turn(gilt,[[.046,.072],[0,.074]],0,0,0,{n:10});k.rod(grey,[.03,.05,.0],[-.10,.17,.02],.008,.006,5)})}
 // The ticket box, a stool, a board with chalk that nobody has wiped since Sunday.
 k.in(...at(1.02,3.28,.03),()=>{k.cut(M('wood',0x3b332b,{rough:.9}),[[-.26,.05],[.26,.05],[.26,.80],[0,.90],[-.26,.80]],0,.03,{b:.006});year(k,M('plaster',0xd8d4c6,{wear:.9}),'2 F',0,.46,.020,.20,.11);year(k,M('plaster',0xd8d4c6,{wear:.9}),'16 H',0,.22,.020,.13,.11);k.rod(grey,[0,.70,-.02],[0,.02,-.32],.014,.014,5)},{ry:1.02,rx:-.13})
 fringe(g,round_(0,0,3.68,3.68,48).filter((_,i)=>i%2===0),{h:.32,tint:0xa3ad98,leaf:'dune',gap:.12,out:-.10,loose:true});fallen(g,'geraniums',26,(a,b)=>[(2.4+1.2*b)*sin(6.3*a),deck+.005,(2.4+.8*b)*cos(6.3*a)],.05,[0xc8b48a,0xb08a5a],true)
})
const open=manned(roundabout,[.62,3.44,.12,31,.12])

// ---- the cabins ----
const sand:Form={xs:steps(-4.5,4.4,26),half:x=>2.35*sqrt(max(.01,1-(abs(x)/4.52)**2.4)),h:(x,z)=>{const q=hypot(x/4.52,z/2.35);return max(0,(.12+.10*sin(x*1.1+z*1.5)+.22*ease(1.6,.3,hypot(x+2.6,(z+.9)*1.2)))*ease(1,.72,q)+.012*sin(x*9+z*14+sin(x*3)*2)*ease(1,.8,q))},bare:()=>1}
type Hut={w:number,d:number,h:number}
const boards=(k:Craft,{w,d,h}:Hut,a:number[],b:number,y0:number,skip:(i:number,s:number)=>boolean)=>{for(let s=0;s<4;s++){const L=s%2?d:w,n=k.low?4:round(L/.125),q=(s%2?w:d)/2;k.in(0,y0,0,()=>{for(let i=0;i<n;i++){if(skip((i+.5)/n,s))continue;const c=C(i%2?b:a[(i>>1)%a.length]).multiplyScalar(.86+.22*dice(i,s)).getHex();k.box(painted(c,{wear:.95,rough:.75}),-L/2+(i+.5)*L/n,h/2-.02*dice(i,s+4),q,L/n-.008,h-.03*dice(i,s+2),.022,{b:k.low?0:.004})}},{ry:s*PI/2})}}
const cabins=near(g=>{
 const {k,l}=g
 earthwork(g,sand,{nz:16,green:0xb9ae93,dry:0xc8bda3,soil:0xc6ba9e})
 // The first: gabled, blue, with a lace board. Its door stands open since the morning swim.
 moved(g,-2.75,.12,-.25,()=>{const H:Hut={w:1.42,d:1.36,h:2.02};for(const x of [-1,1])for(const z of [-1,1])k.box(grey,x*.62,.02,z*.60,.11,.34,.11);k.box(grey,0,.16,0,1.44,.05,1.38);boards(k,H,[0x5b7f98,0x67899f,0x527690],0xe9e3d2,.18,(u,s)=>s===0&&u>.24&&u<.78);const y=2.18;for(const s of [-1,1])k.cut(cream,[[-.71,y],[.71,y],[0,y+.50]],s*.68,.022,{b:0});for(const s of [-1,1])k.in(0,y+.545,0,()=>{for(let i=0;i<(k.low?2:7);i++)k.box(M('wood',[0x7f786c,0x8d8578,0x716a60][i%3],{rough:.95,wear:.9}),(k.low?.44:.075+.128*i),-.004*i%.01,0,k.low?.88:.134,.020,1.62+.03*dice(i,s),{b:0,rz:.03})},{ry:s>0?0:PI,rz:-.605});if(!k.low)for(const s of [-1,1])for(let i=0;i<7;i++){const t=(i+.5)/7;k.cut(painted(0xeee8d8,{wear:.9}),[[-.055,.05],[.055,.05],[.05,-.03],[0,-.085],[-.05,-.03]].map(([a,b])=>[s*(t*.80)+a,y+.50-t*.545+b] as P2),.815,.018,{b:0})}
  k.box(M('wood',0x1d1a17,{rough:1,wear:0}),.02,1.12,.60,.74,1.88,.02,{b:0});for(const [x,w] of [[-.37,.05],[.41,.05]])k.box(cream,x,1.12,.70,w,1.90,.05,{b:.006});k.box(cream,.02,2.08,.70,.84,.06,.05,{b:.006})
  k.in(-.36,.20,.73,()=>{for(let i=0;i<5;i++)k.box(painted([0xe9e3d2,0xddd6c2][i%2],{wear:.95,rough:.7}),.07+i*.142,.92,0,.136,1.80,.024,{b:.004});for(const h of [.35,1.45])k.box(cream,.36,h,.022,.68,.09,.02,{b:.004});k.turn(brass,[[.055,0],[.06,.012],[.045,.016]],.36,1.18,.02,{n:12,rx:PI/2});k.ball(brass,.66,.92,.04,.022,8);
   // Two towels over the door, one still wet.
   for(const [x,w,c,e,L] of [[.20,.34,0xe6dcc4,0xb2483f,.92],[.53,.26,0xd9b24e,0xf0e8d2,.66]] as const)for(let i=0;i<4;i++)k.skin(M('canvas',i%2?e:c,{rough:.98,wear:.3}),2,8,(u,v)=>{const X=x-w/2+w*(i+u)/4;return [X+.02*sin(v*5),1.86-L*v+.03*(v<.08?-v*8:0),.045+.02*sin(X*30)*v]},{t:.012,scale:[w/4,L]})},{ry:-1.02})
  k.box(grey,.05,.10,.95,.9,.05,.34,{b:.01});year(k,painted(0x2d4f6d,{wear:.8}),'14',.02,2.24,.695,.17,.13)
  // Inside: a bathing suit on a hook, a shrimping net, a shelf.
  k.rod(grey,[.30,.2,.55],[.62,1.95,.80],.014,.012,6);k.in(.65,2.06,.82,()=>k.bar(zinc,arc(0,0,.17,.185,0,2*PI,18).slice(0,-1),0,.014,.014,true),{rz:.2,rx:.3});k.skin(M('wicker',0xb9ad92,{rough:1}),k.low?5:10,4,(u,v)=>{const a=-2*PI*u,r=.17*cos(v*PI/2.1);return [.65+r*cos(a),2.06+r*sin(a),.82-.30*v]},{t:.002,scale:[1,.3]})
 },{ry:.24,rz:.018})
 // The second is taller and older: boards laid flat, a barrel roof of tarred canvas, a round window.
 moved(g,-.95,.10,-.85,()=>{const w=1.22,d=1.30,h=2.12,m=[0xd9cba4,0xcfbf94,0xe2d6b4];k.box(grey,0,.14,0,w+.05,.06,d+.05);for(let i=0;i<(k.low?6:16);i++){const q=h/(k.low?6:16),c=C(m[i%3]).multiplyScalar(.86+.2*dice(i,2)).getHex(),p=painted(i%8===5?0xa8483c:c,{wear:.95,rough:.8});for(const s of [-1,1]){k.box(p,0,.18+(i+.5)*q,s*d/2,w,q-.004,.024,{b:0,rx:-s*.05});k.box(p,s*w/2,.18+(i+.5)*q,0,.024,q-.004,d,{b:0,rz:s*.05})}}for(const x of [-1,1])for(const z of [-1,1])k.box(cream,x*w/2,.18+h/2,z*d/2,.075,h,.075,{b:.008})
  k.skin(M('canvas',0x5a5a52,{rough:.95,wear:.8}),k.low?6:14,4,(u,v)=>{const a=PI*(1-u);return [(w/2+.13)*cos(a),.18+h+.36*sin(a)**.8-.02*sin(v*9),(v-.5)*(d+.26)]},{t:.020,scale:[2,1.5]});for(const s of [-1,1])k.cut(cream,steps(0,PI,12).map(a=>[(w/2+.10)*cos(a),.165+h+.36*sin(a)**.8] as P2),s*(d/2-.0),.022,{b:0})
  k.box(M('wood',0x5f7d70,{rough:.85,wear:.9}),.03,1.08,d/2+.02,.66,1.74,.03,{b:.006});for(const y of [.42,1.05,1.74])k.box(painted(0x6f8f80,{wear:.95}),.03,y,d/2+.045,.62,.09,.02,{b:.004});k.turn(brass,[[.13,0],[.14,.02],[.11,.03]],.03,1.48,d/2+.035,{n:16,rx:PI/2});k.turn(M('glaze',0x2c3b3c,{rough:.03,wear:0}),[[.115,.02],[0,.022]],.03,1.48,d/2+.035,{n:14,rx:PI/2});k.rod(zinc,[.28,1.0,d/2+.05],[.28,1.14,d/2+.05],.009,.009,5);year(k,painted(0xa8483c,{wear:.9}),'9',.03,2.10,d/2+.022,.18,.14)
 },{ry:-.16,rz:-.022})
 // The third is no house at all: canvas on four ash poles, as one rents them by the week.
 moved(g,.95,.10,.05,()=>{const w=.80,P:P2[]=[[-w,-.72],[w,-.72],[w*.94,.72],[-w*.94,.72]];for(const [x,z] of P)k.rod(grey,[x,-.1,z],[x*.93,1.92,z*.93],.022,.018,6);k.rod(grey,[0,1.9,-.67],[0,2.62,0],.018,.016,6);const st=(i:number)=>M('canvas',i%2?0xece5d2:[0x9c3f3a,0xa94a42][(i>>1)%2],{rough:.92,wear:.8}),n=k.low?4:8;for(const [a,b] of [[0,1],[1,2],[3,0]] as const)for(let i=0;i<n;i++)k.skin(st(i),2,k.low?2:6,(u,v)=>{const t=(i+u)/n,x=P[a][0]+(P[b][0]-P[a][0])*t,z=P[a][1]+(P[b][1]-P[a][1])*t,s=1-.07*(1-v),out=.07*sin(PI*t)*sin(PI*v);return [x*s+(a===1?out:a===3?-out:0),1.92-1.90*v,z*s-(a===0?out:0)]},{t:.005,scale:[w*2/n,1.9]});for(let e=0;e<4;e++)for(let i=0;i<n;i++)k.skin(st(i),1,3,(u,v)=>{const t=(i+u)/n,A=P[e],B=P[(e+1)%4],x=(A[0]+(B[0]-A[0])*t)*.99*v,z=(A[1]+(B[1]-A[1])*t)*.99*v;return [x,2.62-.70*v**.9-.05*sin(PI*v)*sin(PI*t),z]},{t:.005,scale:[.2,1]});for(let e=0;e<4;e++)k.skin(M('canvas',0xece5d2,{wear:.8}),k.low?4:20,1,(u,v)=>{const A=P[e],B=P[(e+1)%4];return [(A[0]+(B[0]-A[0])*u)*1.0,1.93-(.10+.05*abs(sin(u*PI*5)))*v,(A[1]+(B[1]-A[1])*u)*1.0]},{t:.004,scale:[1.5,.15]})
  // One flap tied back, two chairs inside, a basket.
  k.skin(st(1),4,8,(u,v)=>[-.75+.24*u*(1-.6*sin(PI*min(1,v*1.3))),1.90-1.84*v,.68+.06*sin(u*9)],{t:.006,scale:[.3,1.9]});k.turn(M('wicker',0xb08a58,{wear:.4}),[[.13,0],[.18,.20],[.17,.21],[.12,.03],[0,.03]],.42,.02,.45,{n:14})
 },{ry:-.30,rz:.03})
 // A deck chair with last year's canvas, a line of towels between the pine and the tent.
 moved(g,.10,.16,1.42,()=>{const w=M('oak',0xb08a5c,{rough:.7,wear:.8});for(const s of [-1,1]){k.rod(w,[s*.28,0,.42],[s*.28,.98,-.44],.018,.018,6);k.rod(w,[s*.25,0,-.38],[s*.25,.56,.34],.018,.018,6)}for(const [y,z] of [[.0,.42],[.98,-.44],[.56,.34],[0,-.38]])k.rod(w,[-.29,y,z],[.29,y,z],.016,.016,6);for(let i=0;i<5;i++)k.skin(M('canvas',i%2?0xe9e2cc:0x4f7c8c,{rough:.95,wear:.8}),1,k.low?4:12,(u,v)=>{const x=-.24+.48*(i+u)/5;return [x,.56+(.96-.56)*v-.30*sin(PI*v)**.8,.34-.78*v]},{t:.006,scale:[.1,1.1]})},{ry:.55})
 const a:P3=[1.75,2.02,.40],b:P3=[3.15,1.95,.15],mid=(t:number):P3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-.14*sin(PI*t),a[2]+(b[2]-a[2])*t];for(let i=0;i<6;i++)k.rod(rope,mid(i/6),mid((i+1)/6),.007,.007,4);for(const [t,w,L,c,e] of [[.13,.095,.98,0xd8d2c0,0x4f7690],[.43,.15,.66,0xb0604c,0xb0604c],[.80,.11,.84,0xdccb9c,0x7a9684]] as const)for(let i=0;i<4;i++)k.skin(M('canvas',i%2?e:c,{rough:.98,wear:.4}),2,k.low?2:8,(u,v)=>{const q=t-w+2*w*(i+u)/4,p=mid(q);return [p[0],p[1]-L*v,p[2]+.10*v*sin(q*14+v*2)+.12*v*v]},{t:.010,scale:[.1,L]})
 // ---- the pine ----
 // Fifty winters from the west: the trunk went down first and came up again, the crown is all on one side.
 const px=3.35,pz=-.45,bark=M('bark',0x86705a,{wear:.05}),T=[[px,-.05,pz],[px-.18,1.1,pz+.08],[px-.75,2.3,pz+.16],[px-1.55,3.5,pz+.06],[px-2.35,4.7,pz-.12],[px-3.1,5.5,pz-.25]] as P3[],on=(t:number):P3=>{const s=min(4.999,t*5),i=s|0,f=s-i;return [0,1,2].map(j=>T[i][j]+(T[i+1][j]-T[i][j])*f) as P3};limb(k,bark,T.slice(0,4),.25,.17,k.low?7:12,{roots:.9,dark:.1});limb(k,bark,T.slice(3),.17,.05,k.low?5:9)
 const was=l.casts,B=k.low?10:26;for(let i=0;i<B;i++){const t=.60+.40*(i+.5)/B,o=on(t),s=i%2?1:-1,R=(1.35+.9*dice(i,1))*(1-.35*abs(t-.78)*3),e:P3=[o[0]-.75*R*(.55+.5*dice(i,2)),o[1]+.30+.38*dice(i,3),o[2]+s*R*(.35+.55*dice(i,4))];if(!k.low||i%2)limb(k,bark,[o,[(o[0]+e[0])/2+.1,(o[1]+e[1])/2-.05,(o[2]+e[2])/2],e],.050,.015,k.low?4:6,{dark:.3});l.casts=i%2===0;const n=k.low?2:4;for(let j=0;j<n;j++){const p:P3=[e[0]+(dice(i,j+5)-.62)*1.1,e[1]+.05+.18*dice(i,j+9),e[2]+(dice(i,j+13)-.5)*.95],r=.42+.22*dice(i,j+17),w=k.low?6:14,c=C([0xb9b49a,0xa6a68e,0xcbc2a2][(i+j)%3]).multiplyScalar(.75+.35*dice(i*4+j,6));for(let q=0;q<w;q++){const b=q*2.39996+i,d=(q+.5)/w,x=r*(k.low?.40:.82)*sqrt(d);l.twig('pineT',p[0]+x*cos(b)-.06,p[1]-.06+r*.18*(1-d),p[2]+x*sin(b),[cos(b)*(.22+1.2*d)-.22,.95-.80*d,sin(b)*(.22+1.2*d)],r*(k.low?2.9:1.7)*(.82+.36*dice(q*3+j,i)),b*1.3+q,{wide:1.05,sway:.10,ao:.50+.50*(1-d*.6),n:[cos(b)*.55,.8,sin(b)*.55],tint:c})}}}l.casts=was
 if(!k.low)for(let i=0;i<5;i++){const o=on(.30+.09*i),s=i%2?1:-1;limb(k,M('wood',0x9b9488,{rough:.95}),[o,[o[0]-.25,o[1]+.10,o[2]+s*.35],[o[0]-.55,o[1]+.02,o[2]+s*(.5+.2*dice(i,1))]],.026,.006,5)}
 // Marram where the wind leaves it, a bucket and a spade, a shoe, cones.
 for(let i=0,n=k.low?16:64;i<n;i++){const v=i%3,x=[-3.9,2.6,3.6][v]+(dice(i,1)-.5)*[1.0,1.5,1.2][v],z=[-.9,-1.35,.55][v]+(dice(i,2)-.5)*[1.6,.9,1.1][v];if(abs(z)>sand.half(x)-.05)continue;l.tuft('dune',x,sand.h(x,z)-.03,z,.5,.45+.45*dice(i,3),3,{sway:.8,tint:C(0xa9b49c)})}
 moved(g,1.05,sand.h(1.05,1.75),1.75,()=>{k.turn(painted(0xb8402f,{wear:.7}),[[.075,0],[.10,.17],[.105,.175],[.095,.17],[.07,.02],[0,.02]],0,0,0,{n:14});k.rod(painted(0x3f6f94,{wear:.7}),[.24,.0,.05],[.36,.36,.0],.010,.010,6);k.box(painted(0x3f6f94,{wear:.7}),.22,-.02,.055,.09,.13,.012,{rz:-.32})},{rx:.08});for(let i=0;i<(k.low?0:4);i++)k.ball(M('soil',0xb09c74,{wear:0}),.72+.10*i,sand.h(.8,1.8)+.03,1.92-.05*i*i,[.085,.075-.01*i,.085],8)
 fallen(g,'bracts',24,(a,b)=>{const x=1+3*a,z=-1.4+2.8*b;return [x,sand.h(x,z)+.01,z]},.08,[0x7a5a3a,0x5e4530]);fringe(g,round_(0,0,4.35,2.24,40),{h:.30,gap:.10,tint:0xa3ad98,leaf:'dune',out:-.12,loose:true})
})
export const labaule:readonly Isle[]=[
 {name:'The roundabout of 1902',out:true,feet:[[0,0,3.85,7]],build:open},
 {name:'The cabins and the bent pine',out:true,feet:[[-2.2,-.1,2.7,3],[.6,.1,2.65,3],[2.7,-.1,2.25,3]],build:cabins}
]

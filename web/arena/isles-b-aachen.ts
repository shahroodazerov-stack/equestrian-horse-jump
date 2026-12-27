// Aachen. The lake in the lawn, with stakes that hold its bank, a white footbridge that has been
// painted every spring since the fifties, and a willow that has hung into it for longer.
// In the far half the round glass house of the timekeepers, from the year the stadium was rebuilt.
import {arc,iron,M,painted,type Craft,type P2,type P3} from './fences-craft'
import type {Isle} from './isle'
import {C,dice,ease,fallen,fringe,near,patch,round_,still,sward,willow,type Form,earthwork,steps} from './isles-b-ground'
import {loft} from './gate-things'
import {manned} from './ring-life'
const {PI,sin,cos,abs,min,max,sqrt,hypot,atan2}=Math
const white=painted(0xf1efe6,{wear:.75,rough:.5}),green=painted(0x17503f,{wear:.55,rough:.45}),stake=M('wood',0x7d6f5c,{rough:.95,wear:.9}),steel=M('zinc',0xaab2b5,{rough:.42,metal:.65,wear:.5}),dark=iron(0x22272a,{wear:.5}),granite=M('granite',0x9f9c95,{wear:.6,rough:.9})
// The shore, as seen from the middle: a bay on the left under the tree, a neck where the bridge goes over.
const shore=(a:number)=>{const c=cos(a),s=sin(a),R=1/sqrt((c/5.9)**2+(s/2.35)**2);return R*(1+.05*sin(a*3+.8)+.035*sin(a*5+2)-.10*Math.exp(-(((a%(2*PI)+2*PI)%(2*PI)-1.05)**2)/.10))}
const edge=(a:number,off=0):[number,number]=>{const R=shore(a)+off;return [-.35+R*cos(a),.05+R*sin(a)]}
const banked:Form={xs:steps(-7.1,6.9,30),half:x=>sqrt(max(.04,1-(min(1,abs(x+.1)/7.1))**2.4))*3.22,h(x,z){const u=x+.35,v=z-.05,a=atan2(v,u),q=hypot(u,v)-shore(a);return q<0?-.35*ease(0,-.5,q)+.12:.05+.27*ease(.95,.25,q)*ease(0,.12,q)+.03*sin(x*3+z*4)},bare(x,z){const u=x+.35,v=z-.05,a=atan2(v,u),q=hypot(u,v)-shore(a);return q<-.05?1:.85*ease(.55,.1,q)*ease(.35,.75,patch(x*1.3+2,z*1.3))+.9*ease(.8,.3,hypot(x-5.0,z-1.75))+.7*ease(.8,.3,hypot(x-.15,z-2.2))}}
const duck=(k:Craft,x:number,z:number,ry:number,drake:boolean)=>k.in(x,.13,z,()=>{
 const body=M('canvas',drake?0xb9b6ad:0x8a6f50,{rough:.9,wear:0}),back=M('canvas',drake?0x5b5349:0x6a523a,{rough:.9,wear:0}),breast=M('canvas',drake?0x4c2f24:0x9a7e5c,{rough:.9,wear:0}),head=drake?M('glaze',0x0f4a35,{rough:.3,wear:0}):M('canvas',0x7b6244,{rough:.9,wear:0})
 loft(k,body,[[0,.09,-.30,.01,.01],[0,.075,-.24,.05,.035],[0,.045,-.12,.095,.075],[0,.04,.02,.105,.085],[0,.05,.13,.085,.08],[0,.07,.20,.045,.05],[0,.075,.215,.01,.01]],10);loft(k,back,[[0,.12,-.27,.012,.010],[0,.115,-.15,.075,.030],[0,.115,.02,.080,.030],[0,.12,.10,.03,.012]],8);loft(k,breast,[[0,.05,.11,.078,.076],[0,.065,.18,.055,.06],[0,.08,.215,.02,.02]],8)
 loft(k,head,[[0,.09,.15,.040,.040],[0,.16,.175,.028,.030],[0,.215,.185,.030,.034],[0,.235,.21,.032,.034],[0,.225,.245,.020,.022],[0,.22,.255,.006,.006]],9);if(drake)k.turn(M('plaster',0xf2efe4,{wear:0}),[[.034,-.007],[.036,0],[.034,.007]],0,.155,.173,{n:10,rx:.15});k.box(painted(drake?0xc9a92f:0xb27a3a,{wear:.1}),0,.213,.285,.034,.012,.065,{b:.004});k.box(M('canvas',0x2d4f9a,{wear:0}),0,.105,-.10,.170,.018,.045,{b:.006})
},{ry})
// A cloth as long as three men, hung from a yard. It turns slowly and never quite lies flat.
const long=(k:Craft,x:number,y:number,z:number,w:number,L:number,ry:number,c:number[])=>k.in(x,y,z,()=>{
 const at=(u:number,v:number):P3=>{const e=ease(0,.25,v);return [w*u*(1-.10*e*sin(v*5+1)),-L*v,e*(.17*sin(u*4.2+v*6.5)+.09*sin(u*8+v*3)+.16*sin(v*4.4))]};const cl=(q:number)=>M('canvas',q,{rough:.8,wear:.22,glow:.03});for(const [a,b,q] of [[0,.30,c[0]],[.30,.42,c[2]],[.42,1,c[1]]] as const)k.skin(cl(q),5,22,(u,v)=>at(a+(b-a)*u,1-v),{t:.008,scale:[w*(b-a),L]})
},{ry})
const lake=near(g=>{
 const {k,l}=g
 earthwork(g,banked,{nz:22,green:0x456129,dry:0x69753a,soil:0x5f4f3a});sward(g,banked,1700,{h:.16,tint:0xa3b57e,w:.30,mown:.98})
 const sky=C(0x2c4a4c),deep=C(0x16261d),mud=C(0x3a3a24),t=C(0);still(g,54,7,(a,q)=>{const [x,z]=edge(a,-.02);return [-.35+(x+.35)*q,.150,.05+(z-.05)*q]},(x,z)=>{const u=x+.35,v=z-.05,q=(shore(atan2(v,u))-hypot(u,v));return t.copy(sky).lerp(deep,ease(3.4,.8,hypot(x+3.4,(z+.3)*1.3))).lerp(mud,ease(.55,.05,q)*.7)})
 // Stakes, driven one beside the other where the water eats at the bank; the bay is left to the reeds.
 for(let i=0,n=k.low?34:132;i<n;i++){const a=2*PI*i/n+.012*dice(i,1);if(a>3.45&&a<5.0||dice(i,2)<.05)continue;const [x,z]=edge(a,.02+.03*dice(i,3)),h=.30+.12*dice(i,4)+(dice(i,5)<.07?.16:0),r=(k.low?.10:.047)+.014*dice(i,6);k.rod(stake,[x,0,z],[x+.05*(dice(i,7)-.5),h,z+.05*(dice(i,8)-.5)],r,r*.93,k.low?5:7)}
 // ---- the bridge ----
 k.in(2.65,0,.30,()=>{
  const L=5.0,rise=(x:number)=>.30+.78*(1-(2*x/L)**2),W=1.18,n=k.low?13:31;for(const s of [-1,1])for(let i=0;i<(k.low?6:12);i++){const a=-L/2+i*L/(k.low?6:12),b=a+L/(k.low?6:12);k.beam(green,[a,rise(a)-.16],[b,rise(b)-.16],s*(W/2-.08),.22,.085)}
  for(let i=0;i<n;i++){const x=-L/2+(i+.5)*L/n,d=-(8*.78*x/L/L);k.box(M('oak',0xa39a86,{rough:.9,wear:.95}),x,rise(x)-.022+.006*sin(i*7),.012*sin(i*3),L/n-.012,.042,W+.10,{rz:Math.atan(d),ry:.008*sin(i*5),b:.006})}
  // Rails: posts plumb, the hand rail bent over them, a cross in each bay, one lath renewed.
  const xs=[-2.42,-1.5,-.52,.52,1.5,2.42];for(const s of [-1,1]){const z=s*(W/2+.015);xs.forEach((x,i)=>{k.box(white,x,rise(x)+.42,z,.085,1.22,.085,{b:.012,rz:.012*sin(i*3+s)});k.turn(white,[[.03,0],[.062,.05],[.045,.10],[0,.115]],x,rise(x)+1.02,z,{n:10});if(!i)return;const a=xs[i-1],q=(x:number,h:number):P2=>[x,rise(x)+h];for(let j=0;j<3;j++){const u=a+(x-a)*j/3,v=a+(x-a)*(j+1)/3;k.beam(white,q(u,.90),q(v,.90),z,.062,.082,.01);k.beam(white,q(u,.16),q(v,.16),z,.045,.045)}k.beam(i===4&&s>0?M('wood',0xcab48c,{rough:.8,wear:.1}):white,q(a+.04,.19),q(x-.04,.87),z+.014,.040,.022);k.beam(white,q(a+.04,.87),q(x-.04,.19),z-.014,.040,.022)});for(const e of [-1,1]){const x=e*2.42;k.rod(white,[x,rise(x)-.18,z],[x+e*.05,-.05,z+s*.10],.055,.055,6)}}
  for(const x of [-.95,.95])for(const s of [-1,1])k.rod(stake,[x,0,s*(W/2-.10)],[x,rise(x)-.2,s*(W/2-.10)],.075,.068,8);for(const e of [-1,1])for(let j=0;j<2;j++)k.box(granite,e*(L/2+.16+.30*j),.13-.05*j,0,.32,.20-.06*j,W+.3-.1*j,{b:.025,ry:.02*e})
 },{ry:-.16})
 // ---- the willow ----
 const feet=[[-3.85,0,3.35],[0,0,3.3],[3.85,0,3.35]];willow(g,-4.35,-1.25,11.4,4.15,{lean:[1.6,.75],strands:640,low:(x,z)=>{const e=min(...feet.map(([a,b,r])=>hypot(x-a,z-b)-r));return e<-.15?.34+.5*dice(x*9,z*9)**2:3.2+1.3*max(0,e)}})
 for(const [a,r] of [[2.6,.5],[4.1,.55],[5.4,.5]])k.ball(M('bark',0x6d5f4c,{wear:.05}),-4.35+r*cos(a),.12,-1.25+r*sin(a),[.30,.16,.20],8)
 // Lilies lie in rafts. Where the ducks have their way through nothing lies.
 for(const [cx,cz,R,n] of [[-1.55,.95,.85,20],[.95,-1.15,.75,16],[-4.7,1.0,.55,9],[4.55,.75,.5,7]] as const){for(let i=0;i<(k.low?n/3:n);i++){const a=i*2.4+cx,q=R*sqrt((i+.5)/n),s=.24+.16*dice(i,cx);l.card('pad',cx+q*cos(a),.162+.004*(i%4),cz+.75*q*sin(a),s,s,{pitch:-PI/2+.05*(dice(i,3)-.5),yaw:a*3,sway:0,n:[0,1,0],tint:C(i%7===3?0xe6c890:0xffffff)})}for(let i=0;i<3;i++)l.dome('lotus',[cx+.55*R*cos(i*2.1+cz),.17,cz+.45*R*sin(i*2.1+cz)],[.07,.05,.07],3,.15,{bloom:true,tint:C(i?0xf8f2ea:0xf1c9d2),from:.2})}
 duck(k,-.35,.55,2.0,true);duck(k,-.05,-.10,1.55,false)
 // Their house on its post, with a ladder nobody has seen them use.
 k.in(-2.55,0,-.75,()=>{k.rod(stake,[0,0,0],[0,.66,0],.06,.055,7);const w=M('wood',0x8f7f69,{rough:.9,wear:.8});k.box(w,0,.70,0,.66,.05,.56);for(let i=0;i<4;i++)k.in(0,0,0,()=>{const q=i%2?.56:.46;k.cut(w,i%2?[[-.23,.72],[.23,.72],[.23,1.08],[0,1.27],[-.23,1.08]]:[[-.28,.72],[.28,.72],[.28,1.08],[-.28,1.08]],q/2,.022,i===3?{holes:[[...arc(0,.90,.085,.10,0,PI,8),[-.085,.74],[.085,.74]]],b:0}:{b:0})},{ry:i*PI/2});for(const s of [-1,1])for(let j=0;j<4;j++)k.box(M('shingle',0x8a7a63,{rough:.95}),0,1.075+j*.052,s*(.285-.075*j),.70,.018,.105,{rx:s*.62,rz:.012*sin(j*4+s)});k.box(w,.52,.40,0,.09,.018,.72,{rz:-.9,ry:0})},{ry:.5})
 for(let i=0,n=k.low?16:46;i<n;i++){const a=3.45+1.55*(i+.5)/n,[x,z]=edge(a,-.22+.42*dice(i,9));l.tuft(i%5===2?'strap':'reed',x,.02,z,.6,1.15+.8*dice(i,10),3,{sway:.7,tint:C(0xe4e8c4)})}for(const a of [.35,2.35,2.75,5.75])for(let i=0;i<4;i++){const [x,z]=edge(a+.07*i,.22);l.tuft('strap',x,.12,z,.42,.72+.2*dice(i,a),3,{sway:.5});if(i%2)l.tuft('agapanthus',x,.2,z,.24,.75,2,{bloom:true,tint:C(0xe3c02f),sway:.5})}
 fringe(g,Array.from({length:40},(_,i)=>edge(2*PI*i/39,.20)),{h:.30,y:.24,gap:.13,tint:0xaac27e});fringe(g,steps(-6.9,6.7,20).map(x=>[x,banked.half(x)] as [number,number]).reverse(),{h:.26,tint:0xaac27e,flower:['daisies',0xcfccbd,.12],out:.0});fringe(g,steps(-6.9,6.7,20).map(x=>[x,-banked.half(x)] as [number,number]),{h:.32,tint:0xaac27e,out:0})
 fallen(g,'oliveT',70,(a,b)=>[-6.4+5.2*a,.165,-2.1+3.8*b],.18,[0xc2b45a,0x9aa34a])
 // ---- the mast ----
 k.in(5.75,0,-1.45,()=>{k.turn(granite,[[.40,0],[.40,.24],[.33,.30],[.20,.32]],0,0,0,{n:16});k.turn(green,[[.14,.30],[.14,.62],[.10,.68]],0,0,0,{n:12});k.turn(white,[[.085,.6],[.078,6],[.050,12.4],[.0,12.42]],0,0,0,{n:12});k.ball(M('brass',0xc99a3c,{rough:.3,metal:1,wear:.3}),0,12.5,0,.11,12);k.rod(white,[-.12,12.0,0],[1.36,12.04,0],.028,.022,7);k.rod(dark,[.10,.95,.06],[.07,12.1,.03],.005,.005,3);k.rod(dark,[.09,.95,-.03],[-.05,12.1,-.02],.005,.005,3);k.box(steel,.09,1.05,0,.03,.16,.05);long(k,.12,11.96,.03,1.15,5.6,0,g.paint)},{ry:-.35,rz:.008})
})
// ---- the timekeepers ----
const clockFace=(k:Craft,r:number)=>{k.turn(dark,[[0,-.10],[r+.05,-.10],[r+.075,0],[r+.05,.10],[r,.105]],0,0,0,{n:36,rx:PI/2});k.turn(painted(0xf6f1df,{wear:.12}),[[r,.10],[0,.104]],0,0,0,{n:30,rx:PI/2});const ink=painted(0x1d2426,{wear:0});for(let i=0;i<12;i++)k.in(0,0,0,()=>k.box(ink,0,r*.84,.108,i%3?.028:.055,r*(i%3?.13:.20),.008,{b:0}),{rz:i*PI/6});k.beam(ink,[.03,-.09],[-.22*r,.55*r],.118,.060,.010);k.beam(ink,[-.04,-.10],[.70*r,.40*r],.128,.042,.010);k.beam(painted(0xb8231f,{wear:0}),[.02,.16],[-.06,-.80*r],.138,.014,.008);k.turn(dark,[[.05,.11],[.05,.145],[0,.15]],0,0,0,{n:12,rx:PI/2})}
const glassHouse=near(g=>{
 const {k,l}=g,N=12,R=2.28,terrazzo=M('granite',0xc9c3b6,{wear:.6,rough:.7}),cream=painted(0xf3ecd2,{wear:.45,rough:.4}),mint=painted(0x9fc3ae,{wear:.5,rough:.4}),lemon=painted(0xe5cd62,{wear:.5,rough:.4}),pane=M('glaze',0x4e666b,{rough:.030,wear:0}),newer=M('glaze',0x5f7f74,{rough:.030,wear:0}),at=(i:number,r:number,y:number):P3=>[r*sin(2*PI*i/N),y,r*cos(2*PI*i/N)]
 k.turn(terrazzo,[[2.78,0],[2.78,.13],[2.74,.16],[2.50,.16],[2.50,.30],[2.46,.33],[0,.33]],0,0,0,{n:44});k.turn(painted(0x6f6a5e,{rough:.8}),[[2.40,.335],[0,.335]],0,0,0,{n:28})
 const open=(i:number)=>i===0||i===1||i===11,door=5
 for(let i=0;i<N;i++){const a=2*PI*(i+.5)/N,w=2*R*sin(PI/N);k.rod(white,at(i,R,.33),at(i,R+.30,3.02),.040,.034,8);k.turn(steel,[[.075,0],[.075,.02],[.045,.03]],...at(i,R,.33),{n:10})
  k.in(R*cos(PI/N)*sin(a),.33,R*cos(PI/N)*cos(a),()=>{
   const m=i%4===1?lemon:i%4===3?mint:cream;if(i===door){k.box(mint,0,1.02,.06,w-.14,2.02,.045,{b:.01});k.box(newer,0,1.35,.085,w-.38,1.15,.02,{b:0});k.rod(steel,[.34,.85,.13],[.34,1.25,.13],.014,.014,7);return}
   // Enamel below, ribbed as a radio, then a sill, then glass that leans out with the posts.
   k.box(m,0,.40,.03,w-.06,.76,.035,{b:.006});if(!k.low)for(let j=0;j<7;j++)k.box(m,-w/2+.12+j*(w-.24)/6,.40,.052,.030,.70,.018,{b:.004});k.box(white,0,.82,.10,w+.02,.045,.28,{b:.01});k.box(white,0,2.63,.30,w+.10,.06,.06)
   if(open(i))return;const p=(u:number,v:number):P3=>[u*(w/2-.03+.075*v),.845+1.76*v,.095+.20*v];k.raw(i===8?newer:pane,[...p(-1,0),...p(1,0),...p(1,1),...p(-1,1)],Array.from({length:4},()=>[0,-.11,.99]).flat(),[0,1,2,0,2,3]);k.rod(white,p(-1,.62),p(1,.62),.016,.016,5)
   // Blinds let down to wherever the sun was at three.
   if(i%3!==2){const b=.35+.35*dice(i,3),q=1-b;const P=(u:number,v:number):P3=>{const e=p(u*.94,v);return [e[0],e[1],e[2]+.012]};k.raw(M('canvas',i%2?0xe9dfc4:0xd9cfae,{wear:.3}),[...P(-1,q+.02*sin(i)),...P(1,q-.02*sin(i)),...P(1,1),...P(-1,1)],Array.from({length:4},()=>[0,-.11,.99]).flat(),[0,1,2,0,2,3,0,2,1,0,3,2])}
  },{ry:a})}
 // The roof is thin as a plate and turned up at its rim, with a lamp ring under it.
 k.turn(cream,[[0,3.06],[2.30,3.02],[3.02,3.13],[3.10,3.17]],0,0,0,{n:44});k.turn(white,[[3.10,3.17],[3.12,3.215],[3.09,3.26]],0,0,0,{n:44});k.turn(M('zinc',0x8b979a,{rough:.6,metal:.35,wear:.8}),[[3.09,3.26],[2.35,3.21],[.55,3.40],[.42,3.46]],0,0,0,{n:44});if(!k.low){k.in(0,3.00,0,()=>k.bar(M('glaze',0xfff2cf,{rough:.4,glow:.25,wear:0}),arc(0,0,2.52,2.52,0,2*PI,40).slice(0,-1),0,.03,0,true),{rx:PI/2});for(let i=0;i<12;i++)k.in(0,0,0,()=>k.box(M('zinc',0x808c8f,{rough:.6,metal:.35,wear:.8}),0,3.31,1.45,.022,.028,1.75,{rx:.105}),{ry:i*PI/6+.1})}
 // The mast of the clock: three legs, two faces, a pair of horns for the bell of the start.
 for(let i=0;i<3;i++){const a=i*2.094+.5;k.rod(white,[.40*cos(a),3.42,.40*sin(a)],[.12*cos(a),5.05,.12*sin(a)],.036,.030,7)}for(const y of [3.95,4.5])k.turn(steel,[[.30-.17*(y-3.42),0],[.31-.17*(y-3.42),.02],[.30-.17*(y-3.42),.04]],0,y,0,{n:12});k.rod(white,[0,4.9,0],[0,7.05,0],.035,.018,7);k.ball(lemon,0,7.08,0,.06,8)
 k.in(0,5.72,0,()=>{for(const e of [0,PI])k.in(0,0,0,()=>{k.in(0,0,.06,()=>clockFace(k,.62))},{ry:e})},{ry:.12});for(const s of [-1,1])k.in(s*.13,4.86,.10,()=>k.turn(M('zinc',0x9ba5a3,{rough:.45,metal:.5,wear:.6}),[[.03,0],[.05,.10],[.09,.24],[.20,.36],[.21,.37]],0,0,0,{n:14,rx:PI/2+.12,rz:-s*.55}),{})
 k.rod(dark,[.22,3.40,-.12],[.05,5.1,-.05],.009,.009,4);k.rod(dark,[.22,3.40,-.12],[2.2,3.24,-.9],.009,.009,4)
 // What stands inside: the long table with its lamp, the stop clocks, a fan, a fern that has reached the ceiling.
 k.in(0,.33,.55,()=>{k.box(M('oak',0xb07a48,{rough:.45,wear:.4}),0,.74,.55,2.1,.045,.62,{b:.01});for(const s of [-1,1])k.rod(steel,[s*.95,0,.55],[s*.95,.72,.55],.022,.022,6);k.box(dark,-.52,.86,.55,.46,.20,.24,{b:.02});for(const x of [-.64,-.41])k.turn(painted(0xf6f1df,{wear:0}),[[.075,0],[0,.004]],x,.87,.675,{n:16,rx:PI/2});k.rod(steel,[.62,.76,.55],[.55,1.10,.60],.010,.010,5);k.turn(green,[[.13,0],[.06,.09],[.02,.11]],.50,1.02,.63,{n:14,rz:.3});k.box(M('plaster',0xf4f0e2,{wear:.1}),.05,.768,.60,.30,.006,.22,{b:0,ry:.2});k.box(M('plaster',0xeae2cc,{wear:.1}),.12,.776,.57,.21,.010,.30,{b:0,ry:-.1});k.box(mint,1.15,.55,-1.1,.7,1.1,.4,{b:.02});for(const x of [-.75,.35])k.in(x,0,-.05,()=>{for(const s of [-1,1])for(const e of [-1,1])k.rod(dark,[s*.19,0,e*.18],[s*.17,.44,e*.16],.011,.010,5);k.box(lemon,0,.46,0,.42,.04,.40,{b:.015});k.box(lemon,0,.76,-.21,.40,.22,.025,{b:.01,rx:-.12});for(const s of [-1,1])k.rod(dark,[s*.17,.44,-.17],[s*.17,.86,-.235],.010,.010,5)},{ry:x*.3})})
 for(let i=0;i<9;i++)l.frond('fern',-1.35,.75,-.75,.95,.5,i*2.4,.95-.05*i,1.4,{ao:.6});k.turn(M('clay',0xb9683f,{wear:.5}),[[.15,0],[.20,.36],[.22,.36],[.22,.42],[.18,.42]],-1.35,.33,-.75,{n:14})
 // Geraniums on the sill of the open side, steps of the same terrazzo, a cable that came later, a hose.
 for(const i of [2,3,10,9]){const a=2*PI*(i+.5)/N,x=(R+.20)*sin(a),z=(R+.20)*cos(a);k.in(x,1.17,z,()=>k.box(white,0,.08,0,.86,.17,.20,{b:.01}),{ry:a});for(let j=0;j<4;j++){const u=(j-1.5)*.21,X=x+u*cos(a),Z=z-u*sin(a);l.dome('geranium',[X,1.36,Z],[.15,.14,.15],9,.15,{from:-.3,shade:.45});l.dome('geraniums',[X,1.42,Z],[.17,.16,.17],8,.15,{bloom:true,tints:[C(0xd9b72c),C(0xf3efe2)],from:-.2,shade:.7})}}
 const a=2*PI*(door+.5)/N;for(let j=0;j<2;j++)k.in((2.78+.16+.0*j)*sin(a),0,(2.94)*cos(a),()=>k.box(terrazzo,0,.055,-.1*j,1.15,.11,.34,{b:.015}),{ry:a})
 fringe(g,round_(0,0,2.82,2.82,34),{h:.24,gap:.12,tint:0xaac27e,out:-.1});fallen(g,'geraniums',22,(p,q)=>[2.95*sin(6.3*p),.0,2.95*cos(6.3*p)+.2*q],.07,[0xd9b72c,0xe8e2d0],true)
})
const timed=manned(glassHouse,[-.75,.50,0,29,.33],[.35,.50,.1,30,.33])
export const aachen:readonly Isle[]=[
 {name:'The lake and its willow',feet:[[-3.85,0,3.35,4],[-1.95,0,3.25,4],[0,0,3.3,4],[1.95,0,3.25,4],[3.85,0,3.35,4]],build:lake},
 {name:'The glass house of the timekeepers',out:true,feet:[[0,0,3.15,7]],build:timed}
]

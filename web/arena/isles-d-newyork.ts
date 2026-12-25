// New York. A water tank of cedar on four steel legs, thirteen metres to the point of its hat. It still
// holds the water for the horses. In its shade a cart sells coffee, and the grooms have taken the crates.
// In the far half a piece of the freight line that ended here: columns, one girder, and on it everything
// that the wind has sown since the last train.
import {arc,iron,M,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {curve} from './gate-things'
import type {Isle} from './isle'
import {fallen,over,stone,tuftsAlong} from './isles-a-kit'
import {year} from './isles-b-ground'
import {coil} from './isles-c-kit'
import {aged,blend,C,dice,fine,noise,rough,step} from './isles-d-kit'
import type {G} from './planters'
import {grow,limb} from './planters-trees'
import {manned} from './ring-life'
const {PI,sin,cos,abs,max,hypot,atan2}=Math
const green=0x46564e,steel=M('paint',green,{rough:.6,wear:.9}),zincy=M('zinc',0xb4bbbb,{rough:.4,metal:.6,wear:.3}),black=iron(0x25282a,{rough:.55,wear:.7}),concrete=M('stone',0xa9a498,{wear:.6})
// Paint that lets go of steel: first at the rivets and the edges, then in sheets, then the brown runs down.
const peel=(from:number,o:{much?:number,foot?:number}={})=>{const to=over(from,0x6c452f),dark=over(from,0x43291c);return ([x,y,z]:P3,n:P3):P3=>{const a=rough(x*1.7,y*1.3,z*1.7),s=noise(x*7,y*.55,z*7),f=noise(x*5+3,y*5,z*5),low=step(1.1,.0,y),t=step(.56,.70,.46*a+.30*s+.16*f+(o.foot??.35)*low+(o.much??.06)+.06*max(0,n[1])),k=.84+.30*a;return blend([k,k,k],blend(to,dark,step(.45,.8,f)),t*.94)}}
const rivets=(k:Craft,m:Mat,at:readonly P3[],s=.026)=>{if(!k.low)for(const p of at)k.box(m,p[0],p[1],p[2],s,s,s,{b:0,rx:.6,ry:.6})}
const pigeon=(k:Craft,x:number,y:number,z:number,ry:number,o:{down?:boolean,c?:number}={})=>k.in(x,y,z,()=>{const w=M('plaster',o.c??0x7f8790,{rough:.8,wear:0}),d=M('plaster',0x3f454e,{rough:.7,wear:0}),n=k.low?5:9;k.ball(w,0,.115,0,[.062,.066,.115],n);k.ball(d,0,.128,-.145,[.028,.014,.075],k.low?4:7);const h:P3=o.down?[0,.07,.17]:[0,.235,.085];k.ball(M('plaster',0x4a6a62,{rough:.4,wear:0}),h[0]*.6,(h[1]+.12)/2,(h[2]+.06)/2+.01,[.036,.058,.040],k.low?4:7);k.ball(d,h[0],h[1],h[2],[.028,.028,.034],k.low?4:7);if(k.low)return;k.rod(d,[0,h[1]-.004,h[2]+.03],[0,h[1]-.012,h[2]+.055],.008,.003,4);for(const e of [-1,1]){k.ball(M('plaster',0x99a2aa,{rough:.8,wear:0}),e*.052,.128,-.02,[.018,.044,.092],7);k.rod(M('plaster',0xb4574a,{wear:0}),[e*.024,.06,.01],[e*.026,0,.02],.006,.005,4)}},{ry})
// ---- the tank ----
const tx=-.6,LEG=1.62,H=7.15,R=1.86,tall=3.75
const tank=(g:G)=>{
 const {k,l,r}=g;fine(g,.9)
 // Four footings, each poured in another year.
 aged(k,()=>{for(const [i,[x,z]] of ([[-1,-1],[1,-1],[1,1],[-1,1]] as const).entries())stone(k,concrete,tx+x*LEG*1.06,.17+.03*(i%2),z*LEG*1.06,.86,.40+.06*(i%2),.86,{b:.03,j:.02,ry:.02*sin(i*4),seg:.4})},([x,y,z])=>{const a=.78+.4*rough(x*2,y*2,z*2);return blend([a,a,a],[.55,.42,.32],.5*step(.55,.75,noise(x*5,y,z*5)))})
 const at=(x:number,z:number,y:number):P3=>{const t=y/H,q=LEG*(1.06-.14*t);return [tx+x*q,y,z*q]}
 aged(k,()=>{
  for(const x of [-1,1])for(const z of [-1,1]){
   // Two angles and a lacing: a leg as the bridge builders made them.
   const a=at(x,z,.36),b=at(x,z,H),n=k.low?0:13;for(const [dx,dz] of [[0,0],[-x*.20,0],[0,-z*.20]] as const)k.rod(steel,[a[0]+dx,a[1],a[2]+dz],[b[0]+dx,b[1],b[2]+dz],k.low?.060:.040,k.low?.060:.040,4);for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,p=(t:number,dx:number,dz:number):P3=>[a[0]+(b[0]-a[0])*t+dx,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t+dz];k.rod(steel,p(u,i%2?0:-x*.2,0),p(v,i%2?-x*.2:0,0),.012,.012,3);k.rod(steel,p(u,0,i%2?0:-z*.2),p(v,0,i%2?-z*.2:0),.012,.012,3)}
   k.box(steel,a[0]-x*.08,.42,a[2]-z*.08,.44,.035,.44);if(!k.low){for(const e of [-1,1])for(const f of [-1,1])k.turn(steel,[[.024,0],[.024,.035],[.012,.05],[.012,.09],[0,.09]],a[0]-x*.08+e*.17,.435,a[2]-z*.08+f*.17,{n:6});rivets(k,steel,Array.from({length:12},(_,i)=>{const p=at(x,z,.6+i*.55);return [p[0]+x*.012,p[1],p[2]+z*.040] as P3}))}
  }
  // Girts at two heights, crossed rods between, each with its turnbuckle.
  for(const y of [2.55,4.85])for(let s=0;s<4;s++){const [a,b]=[[[-1,1],[1,1]],[[1,1],[1,-1]],[[1,-1],[-1,-1]],[[-1,-1],[-1,1]]][s].map(([x,z])=>at(x,z,y));k.rod(steel,a,b,.055,.055,4);if(!k.low)k.rod(steel,[a[0],a[1]+.12,a[2]],[b[0],b[1]+.12,b[2]],.026,.026,4)}
  for(const [y0,y1] of [[2.6,4.8],[4.95,7.05]] as const)for(let s=0;s<4;s++){const c=[[[-1,1],[1,1]],[[1,1],[1,-1]],[[1,-1],[-1,-1]],[[-1,-1],[-1,1]]][s];for(const e of [0,1]){const a=at(c[e][0],c[e][1],y0),b=at(c[1-e][0],c[1-e][1],y1);k.rod(steel,a,b,k.low?.030:.017,k.low?.030:.017,k.low?3:5);if(!k.low){const m=(t:number):P3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];k.rod(steel,m(.30),m(.35),.034,.034,6)}}}
  // The platform: two girders, six beams over them, and the timbers that carry the staves.
  for(const z of [-1,1]){k.box(steel,tx,H+.12,z*1.36,3.5,.30,.022);for(const v of [-.03,.27])k.box(steel,tx,H+v,z*1.36,3.5,.022,.20);rivets(k,steel,Array.from({length:12},(_,i)=>[tx-1.6+i*.29,H+.12,z*1.375] as P3))}
  for(let i=0;i<(k.low?3:6);i++)k.box(steel,tx-1.45+i*(k.low?1.45:.58),H+.38,0,.12,.18,3.55)
 },peel(green))
 const plank=(i:number)=>M('wood',[0x7c6a56,0x8a755d,0x6d5d4c][i%3],{wear:.8});for(let i=0,n=k.low?5:11;i<n;i++)k.box(plank(i),tx,H+.55,-1.62+i*3.24/(n-1),3.7-.18*(i%3),.14,.20,{b:.012,ry:.012*sin(i*5)})
 // Staves. The sun has bleached the south, the lee is nearly black, and where it leaks it is green.
 const y0=H+.66,rad=(v:number)=>R*(1-.055*v),N=k.low?16:40;aged(k,()=>{for(let i=0;i<N;i++){const a=2*PI*i/N,w=2*PI*R/N;k.skin(M('wood',[0x8d7b66,0x7b6a58,0x9a8a73,0x6d5d4d][Math.floor(dice(i,3)*4)],{wear:.7}),1,k.low?1:4,(u,v)=>{const b=a+(u-.5)*(2*PI/N)*(k.low?1:.955),q=rad(v)+.012*(dice(i,5)-.5)+(k.low?0:.014*(1-(2*u-1)**2));return [tx+q*sin(b),y0+tall*v+.02*(dice(i,6)-.5),q*cos(b)]},{t:.001,back:false,scale:[w,tall]})}if(!k.low)k.turn(M('wood',0x33281f,{wear:0}),[[R*.985,0],[R*.93,tall]],tx,y0,0,{n:28})},([x,y,z])=>{const a=atan2(x-tx,z),t=(y-y0)/tall,q=.74+.44*(.5+.5*sin(a+.6))*(.8+.3*noise(a*9,y*.4,2)),drip=noise(a*11,y*.18,7),wet=step(.60,.74,drip)*step(1.0,.25,t+.2*dice(Math.round(a*6),2));return blend(blend([q,q*.98,q*.95],[.42,.44,.40],.75*wet),[.62,.74,.42],.5*step(.70,.82,drip)*step(.35,.05,t))})
 // Hoops, closer together where the water presses. The third from below is new, because the old one is on the ground.
 const hoops=[.10,.33,.58,.86,1.18,1.56,2.02,2.56,3.16];aged(k,()=>{for(const [i,h] of hoops.entries()){const q=rad(h/tall)+.016,m=i===2?zincy:black;if(i===2)continue;k.turn(m,[[q,-.018],[q+.022,-.012],[q+.022,.012],[q,.018]],tx,y0+h,0,{n:k.low?14:36});if(!k.low){const a=.5+i*.37;k.in(tx+(q+.03)*sin(a),y0+h,(q+.03)*cos(a),()=>{k.box(m,0,0,0,.13,.06,.05,{b:.006});k.rod(m,[-.13,0,.01],[.13,0,.01],.011,.011,5)},{ry:a})}}},p=>{const a=rough(p[0]*2,p[1]*2,p[2]*2),t=step(.40,.62,a);return blend([1,1,1],[4.4,2.0,1.1],t*.8)})
 {const q=rad(hoops[2]/tall)+.016;k.turn(zincy,[[q,-.022],[q+.024,-.014],[q+.024,.014],[q,.022]],tx,y0+hoops[2],0,{n:k.low?14:36});k.in(tx+(q+.03)*sin(.35),y0+hoops[2],(q+.03)*cos(.35),()=>k.box(zincy,0,0,0,.16,.07,.055,{b:.008}),{ry:.35})}
 // Its hat: tar paper over boards, patched, with a hatch that somebody forgot.
 aged(k,()=>{const y=y0+tall-.04,q=R*1.045;for(let i=0;i<8;i++){const a=i*PI/4;k.skin(M('soil',i===3?0x6d6a66:0x4d4c4b,{rough:.95,wear:0}),k.low?2:4,k.low?1:4,(u,v)=>{const b=a+u*PI/4,w=q*(1-v)+.05*v;return [tx+w*sin(b),y+1.28*v**.94-.05*sin(PI*v)+(i===3?.012:0),w*cos(b)]},{t:.03,scale:[1.4,2]});if(!k.low)limb(k,M('zinc',0x6d706e,{rough:.7,wear:.7}),[0,.33,.66,1].map(v=>{const w=q*(1-v)+.05*v;return [tx+w*sin(a),y+1.28*v**.94-.05*sin(PI*v)+.02,w*cos(a)] as P3}),.018,.018,4)}
  k.turn(M('zinc',0x6d706e,{rough:.6,wear:.7}),[[.16,1.16],[.09,1.30],[.035,1.36],[.05,1.44],[.03,1.52],[0,1.55]],tx,y,0,{n:k.low?6:12})},p=>{const a=.7+.6*rough(p[0]*1.6,p[1],p[2]*1.6);return [a,a*.98,a*.95]})
 k.in(tx+.62,y0+tall+.50,1.02,()=>{k.box(M('wood',0x7b6550,{wear:.8}),0,0,0,.62,.06,.62,{b:.01});for(let i=0;i<3;i++)k.box(M('wood',0x8d765c,{wear:.8}),0,.03+.13*i,-.33-.05*i,.60,.045,.16,{rx:-1.15,b:.01})},{rx:.60,ry:.55})
 // The number of the tank and what is in it, through a stencil.
 for(const [t,y,h] of [['NO 7',y0+2.80,.42],['4000 GAL',y0+2.28,.21]] as const){const m=M('paint',0xe3ddca,{rough:.9,wear:.8}),n=t.length,was=k.low;k.low=false;for(const [i,c] of [...t].entries()){if(c===' ')continue;const a=(i-(n-1)/2)*h*.66/R+.05,q=rad((y-y0)/tall)+.020;if(was&&n>5)continue;k.in(tx+q*sin(a),y,q*cos(a),()=>year(k,m,c,0,-h/2,0,h,.15),{ry:a})}k.low=was}
 // The ladder, with hoops to lean back in from the second floor up.
 {const x=tx+LEG*1.0+.36,z=-.35,f=(y:number):P3=>[x-.13*y/H*1.1+(y>H?-.05:0),y,z];for(const e of [-.21,.21])k.rod(steel,[f(.0)[0],.25,z+e],[f(H+.6)[0]+.12,H+4.55,z+e],.022,.022,k.low?3:5);if(!k.low){for(let y=.5;y<H+4.4;y+=.31){const u=(y-.25)/(H+4.3),X=x+(f(H+.6)[0]+.12-x)*u;k.rod(steel,[X,y,z-.21],[X,y,z+.21],.012,.012,4)}for(let y=3.2;y<H+4.3;y+=.92){const X=x+(f(H+.6)[0]+.12-x)*(y-.25)/(H+4.3);k.in(X,y,z,()=>k.bar(steel,arc(0,0,.34,.34,-PI/2,PI/2,9),0,.035,.007),{rx:PI/2})}for(const e of [-.9,0,.9]){const p=(y:number):P3=>{const X=x+(f(H+.6)[0]+.12-x)*(y-.25)/(H+4.3);return [X+.34*cos(e),y,z+.34*sin(e)]};k.rod(steel,p(3.2),p(H+4.15),.010,.010,3)}}}
 // The main that comes down in its winter coat, and the valve that everybody hangs a jacket on.
 k.rod(M('canvas',0x9d9a8e,{rough:1,wear:.7}),[tx,.0,-.2],[tx,H+.4,-.2],.17,.17,k.low?6:12);if(!k.low)for(const y of [1.9,3.7,5.6])k.turn(zincy,[[.172,-.02],[.182,0],[.172,.02]],tx,y,-.2,{n:12});k.rod(black,[tx,.95,-.2],[tx,.95,.16],.055,.055,k.low?5:9);k.in(tx,.95,.20,()=>{const w=M('paint',0xa8332a,{wear:.8});k.bar(w,arc(0,0,.16,.16,0,2*PI,k.low?8:16).slice(0,-1),0,.026,.026,true);for(let i=0;i<4;i++)k.rod(w,[0,0,0],[.15*cos(i*PI/2+.3),.15*sin(i*PI/2+.3),0],.010,.010,4)})
 k.in(tx+.02,.96,.26,()=>k.skin(M('canvas',0x2f4a6b,{rough:.95,wear:.3}),k.low?3:9,k.low?3:9,(u,v)=>{const w=.10+.34*v**.7;return [(u-.5)*w*2*.8,.10-.78*v,.03+.055*sin(u*17+v*3)*v+.05*sin(PI*u)]},{t:.012}))
 for(const [i,[a,q,ry]] of ([[.9,1,.3],[1.12,1,1.4],[2.4,1,2.6],[-.7,1,-1.1],[-.55,1,.2]] as const).entries())if(!k.low||i<2)pigeon(k,tx+R*1.0*q*sin(a),y0+tall+.02,R*q*cos(a),ry,{c:i===3?0xc9c2b8:undefined});pigeon(k,tx-1.2,4.98,1.58,.4);if(!k.low)pigeon(k,tx-.9,4.98,1.58,-.8);for(const [x,z,ry] of [[1.0,2.1,1.1],[1.45,1.85,2.8],[.55,2.45,-.6]] as const)if(!k.low)pigeon(k,x,.01,z,ry,{down:true})
 // ---- coffee ----
 k.in(2.55,0,.55,()=>{const Z=M('zinc',0xc3c8c8,{rough:.28,metal:.85,wear:.35}),red=M('paint',0x9c2f27,{rough:.5,wear:.6}),cream=M('canvas',0xeee5cf,{rough:.95,wear:.3});
  k.box(Z,0,.78,0,1.62,.66,.74,{b:.02});k.box(red,0,.52,.0,1.66,.12,.78,{b:.01});k.box(Z,0,1.13,0,1.74,.035,.86,{b:.008});if(!k.low)for(let i=0;i<10;i++)for(let j=0;j<3;j++)k.box(Z,(i-4.5)*.158,.66+j*.17,.372,.11,.11,.012,{rz:PI/4,b:.005});
  for(const e of [-1,1])k.in(-.35,.31,e*.40,()=>{k.bar(M('zinc',0x232425,{rough:.9}),arc(0,0,.29,.29,0,2*PI,k.low?9:20).slice(0,-1),0,.045,.045,true);for(let i=0;i<(k.low?3:8);i++)k.rod(Z,[0,0,0],[.27*cos(i*PI/4),.27*sin(i*PI/4),0],.006,.006,3)});k.rod(red,[.72,.0,.0],[.72,.48,0],.022,.022,5);k.rod(red,[-.8,.62,-.25],[-1.18,.80,-.25],.018,.018,5);k.rod(red,[-.8,.62,.25],[-1.18,.80,.25],.018,.018,5);k.rod(red,[-1.18,.80,-.27],[-1.18,.80,.27],.020,.020,5)
  // The machine, cups in two towers, a jar for tips that is fuller than the till.
  k.box(Z,-.30,1.36,-.08,.72,.40,.42,{b:.05});k.box(M('glaze',0x9c2f27,{rough:.2,wear:.1}),-.30,1.50,.14,.66,.10,.02);for(const e of [-.15,.15]){k.rod(black,[-.30+e,1.30,.12],[-.30+e,1.27,.30],.020,.024,6);if(!k.low)k.rod(Z,[-.30+e*1.9,1.30,.12],[-.30+e*2.1,1.17,.20],.008,.006,5)}if(!k.low){k.ball(M('brass',0xb98d45,{rough:.3}),-.30,1.62,-.08,[.06,.055,.06],9);for(const [x,h] of [[.18,.36],[.29,.24],[.24,.13]] as const)k.turn(M('plaster',0xf0ede4,{wear:0}),[[.036,0],[.046,h]],x,1.15,-.18+.1*(x>.25?1:0),{n:10});k.turn(M('glaze',0xc9d6d2,{rough:.08,wear:0}),[[.05,0],[.055,.12],[.045,.15]],.52,1.15,.22,{n:12});k.turn(M('brass',0xb98d45,{rough:.35}),[[.048,.004],[.048,.075],[0,.08]],.52,1.15,.22,{n:10});k.box(M('oak',0x9a6f42),.62,1.19,-.12,.30,.08,.36,{b:.01});for(let i=0;i<5;i++)k.ball(M('plaster',0xb9772f,{rough:.7,wear:0}),.55+.05*i%.14,1.26+.02*(i%2),-.24+.06*i,[.045,.030,.05],7)}
  // Awning on four poles, its scallops faded on the side of the sun.
  for(const x of [-.82,.82])for(const z of [-.38,.38])k.rod(Z,[x,1.13,z],[x,2.18,z],.013,.013,4);aged(k,()=>{for(let i=0;i<8;i++)k.skin(i%2?cream:M('canvas',0x9c2f27,{rough:.95,wear:.3}),1,k.low?2:8,(u,v)=>{const z=(v-.5)*1.36;return [(i+u-4)*.245,2.46-.52*abs(z)**1.2-.02*sin(u*PI),z]},{t:.008,scale:[.25,1.2]});if(!k.low)for(const e of [-1,1])for(let i=0;i<8;i++)k.in(0,2.13,e*.685,()=>k.cut(i%2?cream:M('canvas',0x9c2f27,{rough:.95,wear:.3}),[[(i-4)*.245+.003,.0],[(i-3)*.245-.003,.0],[(i-3)*.245-.01,-.12],[(i-3.5)*.245,-.17],[(i-4)*.245+.01,-.12]],0,.006),{rx:e*.12*sin(i*3)})},p=>{const q=1.0-.22*rough(p[0]*2,p[1],p[2]*2)+.12*max(0,p[2]);return [q,q,q]})
  k.in(.46,1.80,.40,()=>{k.box(M('plaster',0x232b27,{rough:.95,wear:.3}),0,0,0,.52,.42,.02);year(k,M('plaster',0xe4e0d2,{rough:1,wear:0}),'COFFEE',0,.05,.014,.09,.15);year(k,M('plaster',0xe4e0d2,{rough:1,wear:0}),'2 50',0,-.12,.014,.10,.14)},{rx:-.05})
 },{ry:-.38})
 // Milk crates, turned over; one is a table. Somebody's ladder wagon has lost its hoop here.
 const crate=(x:number,z:number,ry:number,c:number,y=0)=>k.in(x,y,z,()=>{const m=M('plaster',c,{rough:.6,wear:.7});k.box(m,0,.34,0,.42,.022,.42);for(const e of [-1,1])for(const h of k.low?[.17]:[.03,.12,.21,.30]){k.box(m,0,h,e*.205,.42,k.low?.30:.045,.014);k.box(m,e*.205,h,0,.014,k.low?.30:.045,.42)}if(!k.low)for(const e of [-1,1])for(const f of [-1,1])k.box(m,e*.20,.17,f*.20,.035,.34,.035)},{ry})
 crate(-1.55,2.35,.3,0x2f5f94);crate(-.55,2.62,-.2,0xb8402f);crate(.25,2.30,-.7,0x3f6b4c);crate(-.72,1.86,.5,0x8a8f90);if(!k.low){for(const [x,z] of [[-.80,1.90],[-.62,1.80]] as const)k.turn(M('plaster',0xf0ede4,{wear:0}),[[.030,0],[.040,.10],[.042,.105],[0,.105]],x,.352,z,{n:10});k.in(-.70,.353,1.99,()=>k.box(M('plaster',0xe6dfcf,{wear:.1}),0,.006,0,.30,.010,.20),{ry:.3})}
 coil(k,M('zinc',0x2f6b45,{rough:.6,wear:.3}),-2.75,0,1.55,.36,.020,k.low?2:5,[[-2.35,.02,1.2],[-1.6,.02,.7],[tx,.5,.22],[tx,.9,.2]]);k.in(1.05,.03,-2.05,()=>k.bar(black,arc(0,0,1.05,.98,.4,2*PI+.05,k.low?14:34),0,.03,.012),{rx:PI/2,rz:.04})
 // Puddle under the leak, weeds round the feet.
 aged(k,()=>k.skin(M('soil',0x6d6354,{rough:.55,wear:0}),k.low?12:30,2,(u,v)=>{const a=u*2*PI,q=v*(1+.16*sin(a*2+1)+.09*sin(a*5));return [tx-.75+1.25*q*cos(a),.020-.012*v,.55+.85*q*sin(a)]},{t:.001,back:false,scale:[4,1]}),([x,,z])=>{const q=.62+.5*step(.4,1.15,hypot(x-tx+.75,(z-.55)*1.4));return [q,q,q]})
 tuftsAlong(g,'grass',k.low?10:40,a=>{const i=Math.floor(a*4),t=(a*4%1)*2*PI,x=[-1,1,1,-1][i],z=[-1,-1,1,1][i];return [tx+x*LEG*1.06+.52*cos(t),z*LEG*1.06+.52*sin(t)]},.30,.28,{tint:C(0xc7cc8a),gap:.30});tuftsAlong(g,'dune',k.low?3:12,a=>[-2.6+4.2*a,-1.95-.3*sin(a*14)],.40,.55,{gap:.3})
 fallen(g,'limeT',26,()=>[-3+6.5*r(),.012,-2.3+4.7*r()],.13,[0xd2a240,0xb5702c,0xc9b04a].map(C))
}
// ---- the line ----
const deck=5.05,Z=1.42,xs=[-5.05,-.55,4.05] as const,X0=-6.2,X1=6.15
const rail=(g:G)=>{
 const {k,l,r}=g;fine(g,.85);const c=0x3f4f55,m=M('paint',c,{rough:.6,wear:.9}),tone=peel(c,{much:.10})
 aged(k,()=>{for(const x of xs)for(const e of [-1,1])stone(k,M('granite',0x9a958a,{wear:.5}),x,.15,e*Z,.92,.36,.92,{b:.03,j:.02,seg:.3})},([x,y,z])=>{const a=.75+.4*rough(x*2,y*3,z*2);return blend([a,a,a],[.70,.48,.34],.55*step(.5,.75,noise(x*4,y,z*4)))})
 aged(k,()=>{
  for(const x of xs)for(const e of [-1,1]){
   // Cast in Troy in 1911: a fluted shaft, a ring, a leaf at the top that nobody ever saw.
   const n=k.low?6:14;k.turn(m,[[.36,.33],[.36,.42],[.29,.46],[.31,.56],[.24,.66],[.215,.74]],x,0,e*Z,{n});k.turn(m,[[.200,.74],[.185,2.4],[.168,deck-1.55]],x,0,e*Z,{n});if(!k.low)for(let i=0;i<12;i++){const a=i*PI/6;k.rod(m,[x+.196*cos(a),.80,e*Z+.196*sin(a)],[x+.170*cos(a),deck-1.62,e*Z+.170*sin(a)],.019,.016,3)}
   k.turn(m,[[.168,deck-1.55],[.23,deck-1.50],[.23,deck-1.43],[.19,deck-1.38],[.21,deck-1.26],[.31,deck-1.10],[.33,deck-1.02]],x,0,e*Z,{n});k.box(m,x,deck-.99,e*Z,.74,.06,.60,{b:.008});if(!k.low){for(let i=0;i<8;i++){const a=i*PI/4;k.in(x+.215*sin(a),deck-1.24,e*Z+.215*cos(a),()=>k.cut(m,[[-.045,-.10],[.045,-.10],[.055,.02],[.025,.13],[0,.15],[-.025,.13],[-.055,.02]],0,.022),{ry:a,rx:.38})}rivets(k,m,[-.3,-.15,.15,.3].flatMap(d=>[[x+d,deck-.955,e*(Z+.24)],[x+d,deck-.955,e*(Z-.24)]] as P3[]),.034)}
   // Knees under the girder.
   for(const s of [-1,1]){const p=curve([[x+s*.24,deck-1.75,e*Z],[x+s*.42,deck-1.42,e*Z],[x+s*.86,deck-1.02,e*Z]] as P3[],k.low?2:5);limb(k,m,p,.045,.045,4);if(!k.low)k.bar(m,arc(x+s*.42,deck-1.18,.10,.10,0,2*PI,9).slice(0,-1),e*Z,.03,.022,true)}
  }
  // Two girders with stiffeners and two rows of rivets. The right end was cut off with a torch.
  for(const e of [-1,1]){const cut=e>0?.0:-.55,b=X1+cut,h=.95,y=deck-.96;k.cut(m,[[X0,y],[b-.28,y],[b-.10,y+.18],[b-.16,y+.40],[b+.06,y+.62],[b,y+h],[X0,y+h]],e*Z,.022);for(const [v,w] of [[y,.30],[y+h,.34]] as const){k.box(m,(X0+b)/2-.08,v,e*Z,b-X0-.25,.030,w);if(!k.low)k.box(m,(X0+b)/2-.08,v+(v===y?.06:-.06),e*Z,b-X0-.25,.11,.075)}
   for(let i=0,n=k.low?5:14;i<n;i++){const x=X0+.12+i*(b-X0-.5)/(n-1);k.box(m,x,y+h/2,e*Z,.035,h-.04,.24)}rivets(k,m,Array.from({length:52},(_,i)=>[X0+.15+i*(b-X0-.6)/51,y+.075,e*(Z+.045)] as P3).concat(Array.from({length:52},(_,i)=>[X0+.15+i*(b-X0-.6)/51,y+h-.075,e*(Z+.045)] as P3)),.030)}
  for(let i=0;i<(k.low?4:9);i++){const x=X0+.4+i*(X1-X0-1.4)/(k.low?3:8);k.box(m,x,deck-.42,0,.03,.46,2*Z);k.box(m,x,deck-.20,0,.18,.03,2*Z);k.box(m,x,deck-.64,0,.18,.03,2*Z)}
 },tone)
 // Ties over it, some rotted through, the rails end in the air.
 aged(k,()=>{for(let i=0;i<(k.low?9:21);i++){const x=X0+.25+i*(X1-X0-.6)/(k.low?8:20);if(i===13)continue;const s=dice(i,4);k.box(M('oak',[0x5a4a3c,0x6b5a48,0x4d4036][i%3],{wear:.9}),x,deck+.13,.08*(s-.5),.23,.20,(2*Z+.75)*(s<.15?.62:1)+.2*(s-.5),{b:.012,ry:.05*(s-.5),rz:.03*(dice(i,5)-.5)})}},p=>{const a=.7+.55*rough(p[0]*2,p[1],p[2]*1.2);return [a,a,a]})
 aged(k,()=>{for(const [e,b] of [[-.72,X1+.45],[.72,X1-.75]] as const){k.box(iron(0x6a4a38,{rough:.8,wear:.6}),(X0-.1+b)/2,deck+.255,e,b-X0+.1,.018,.13);k.box(iron(0x6a4a38,{rough:.8,wear:.6}),(X0-.1+b)/2,deck+.315,e,b-X0+.1,.11,.018);k.box(iron(0x7d5a44,{rough:.7,wear:.6}),(X0-.1+b)/2,deck+.375,e,b-X0+.1,.035,.066,{b:.008})}},peel(0x6a4a38,{much:.1}))
 // Ballast, soil, and what flew in.
 aged(k,()=>k.skin(M('pebble',0x8b8276,{wear:.2}),k.low?12:44,k.low?3:9,(u,v)=>{const x=X0+.15+(X1-X0-1.05)*u,z=(v-.5)*2*(Z+.10),h=.16+.16*noise(x*.9,z*1.4,3)+.05*noise(x*4,z*4,1)-.10*abs(v*2-1)**3;return [x,deck+.02+h,-z]},{t:.001,back:false,scale:[9,2.4]}),([x,y,z])=>{const s=rough(x*1.2,y,z*1.2);return blend([1,1,1],[.50,.56,.34],step(.45,.62,s)*.85)})
 const up=deck+.26;tuftsAlong(g,'feathergrass',k.low?9:34,a=>[X0+.5+(X1-X0-1.8)*a,(dice(Math.round(a*97),8)-.5)*2.5,up],.55,.95,{gap:.30,tint:C(0xe4d6a4)});tuftsAlong(g,'dune',k.low?8:30,a=>[X0+.4+(X1-X0-1.6)*a,(dice(Math.round(a*83),9)-.5)*2.7,up],.50,.62,{gap:.34});tuftsAlong(g,'grass',k.low?9:46,a=>[X0+.3+(X1-X0-1.4)*a,(sin(a*70)>0?1:-1)*(Z+.02+.10*sin(a*33)),up-.10],.36,.36,{tint:C(0xc7cc8a),gap:.32})
 // Birch first, then sumac, which is red before anything else in the city.
 for(const [x,z,h,q,n] of [[-4.35,-.35,2.35,1.0,3],[-3.25,.55,1.5,.65,2],[2.35,-.45,1.95,.85,2]] as const)grow(g,[x,up-.05,z],h,q,{kind:'birch',stems:n,flat:1.15,tint:C([0xd9d478,0xc9cf74,0xe2c860][n%3]),bark:M('bark',0xd9d4c6,{wear:.1}),size:.95})
 const wine=[0xc8452a,0xd9672c,0xa8322a,0xe08a34,0x9aa04a];for(const [s,[x,z,h,n]] of ([[-1.55,.25,1.75,5],[-.55,-.45,1.35,4],[.65,.55,1.15,4],[3.75,.35,1.5,5],[4.55,-.4,.95,3]] as const).entries())for(let i=0;i<n;i++){const a=i*2.4+s,b:P3=[x+.62*cos(a)*(.5+.5*dice(i,s)),up+h*(.72+.35*dice(i,s+4)),z+.50*sin(a)];limb(k,M('bark',0x6d5646,{wear:0}),[[x+.05*cos(a),up-.05,z+.05*sin(a)],[x+.22*cos(a),up+h*.45,z+.18*sin(a)],b],.022,.010,k.low?3:5);for(let j=0;j<(k.low?4:8);j++)l.frond('fern',b[0],b[1],b[2],.58*(.8+.4*dice(j,i)),.24,j*2.4+i,.55-.07*j,1.35,{ao:.65+.35*dice(j,3),sway:.4,tint:C(wine[(s*2+i+(j>5?1:0))%5]).multiplyScalar(2.1)});if(!k.low&&i%2===0)k.turn(M('canvas',0x7d2a22,{rough:1,wear:0}),[[.0,0],[.045,.03],[.05,.12],[.02,.24],[0,.26]],b[0],b[1]+.02,b[2],{n:7,rz:.2*sin(i)})}
 // A vine lets itself down over the edge.
 for(let i=0;i<(k.low?6:22);i++){const x=X0+.6+(X1-X0-1.8)*dice(i,31),e=dice(i,32)<.72?1:-1,q=.35+1.15*dice(i,33)**2;for(let j=0,n=k.low?2:Math.ceil(q/.17);j<n;j++)l.card('vine',x+.06*sin(j*2+i),up-.12-j*(k.low?q/2:.17),e*(Z+.20+.03*sin(j*3)),k.low?.42:.24,k.low?.42:.24,{yaw:e>0?.5*sin(j*5+i):PI,pitch:.1,ao:.7+.3*dice(j,i),sway:.3,tint:C([0xc7d08a,0xd9b45a,0xc8703a][(i+(j>3?1:0))%3])})}
 // How high is it? The lorry drivers did not always believe it: one stiffener is bent.
 k.in(-2.9,deck-.50,Z+.135,()=>{k.box(M('paint',0xe3c23c,{rough:.6,wear:.9}),0,0,0,1.75,.46,.012,{b:.004,rz:-.02});const w=M('paint',0x1d1f1f,{rough:.8,wear:.6});year(k,w,'CLEARANCE',0,.055,.012,.13,.16);year(k,w,'12 FT 6 IN',0,-.155,.012,.15,.15)})
 // ---- what lives under it ----
 // The hydrant. The school painted it, every child one side.
 k.in(1.75,0,1.50,()=>{const P=(c:number)=>M('paint',c,{rough:.5,wear:.6}),n=k.low?7:16;k.turn(P(0x3f7fb4),[[.19,0],[.20,.03],[.15,.05],[.125,.07],[.120,.30]],0,0,0,{n});k.turn(P(0xe9b93a),[[.120,.30],[.120,.50]],0,0,0,{n});k.turn(P(0xe2602f),[[.12,.50],[.16,.52],[.16,.55],[.13,.57],[.115,.66],[.06,.73],[0,.74]],0,0,0,{n});k.turn(P(0xf0ece0),[[.035,.74],[.035,.79],[0,.79]],0,0,0,{n:5});for(const [ry,q,s] of [[0,.075,.09],[PI/2,.055,.05],[-PI/2,.055,.05]] as const)k.in(0,.42,0,()=>{k.turn(P(0xd8473c),[[q,.10],[q,.15+s],[q*1.15,.15+s],[q*1.15,.20+s],[q*.4,.20+s],[q*.4,.24+s],[0,.24+s]],0,0,0,{n:k.low?6:10,rx:PI/2})},{ry});if(k.low)return
   for(let i=0;i<9;i++){const a=i*2*PI/9+.2,y=[.17,.40,.22,.44,.13,.36,.24,.42,.18][i],c=[0xf0ece0,0xd8473c,0xe9b93a,0x5a9a4a,0xf08ab0][i%5];k.in(.126*sin(a),y,.126*cos(a),()=>{if(i%3===0)for(let j=0;j<5;j++)k.ball(P(c),.020*cos(j*1.257),.020*sin(j*1.257),0,[.013,.013,.004],5);else if(i%3===1)k.ball(P(c),0,0,0,[.028,.028,.004],8);else k.cut(P(c),[[-.028,-.02],[0,-.032],[.028,-.02],[.030,.006],[.014,.022],[0,.008],[-.014,.022],[-.030,.006]],0,.004);k.ball(P(0x2b2b2b),0,0,.003,[.006,.006,.003],5)},{ry:a})}for(const e of [-1,1]){k.ball(P(0xf5f3ea),e*.045,.615,.105,[.022,.026,.012],8);k.ball(P(0x1d1f1f),e*.043,.613,.116,[.009,.012,.006],6)}})
 k.rod(M('canvas',0xb8452f,{rough:.9,wear:.4}),[1.99,.42,1.50],[2.35,.06,1.60],.035,.035,k.low?4:7);limb(k,M('canvas',0xb8452f,{rough:.9,wear:.4}),curve([[2.35,.05,1.60],[3.0,.035,1.90],[3.6,.035,1.35],[3.1,.035,.55],[1.9,.035,.35],[1.0,.035,.75]] as P3[],k.low?2:6),.035,.030,k.low?4:6)
 k.turn(zincy,[[.23,0],[.27,.30],[.285,.31],[.27,.30],[.225,.02],[0,.02]],.82,0,.78,{n:k.low?8:18});k.turn(M('glaze',0x28352f,{rough:.03,wear:0}),[[.262,.25],[0,.252]],.82,0,.78,{n:k.low?8:16})
 // Hay under a tarpaulin, the driest place of the show. A chair from another century.
 aged(k,()=>{const h=M('reed',0xb39a62,{rough:1,wear:.2});for(const [x,y,z,ry] of [[-3.0,.24,-.55,.04],[-1.95,.24,-.60,-.05],[-3.05,.24,.02,.02],[-1.98,.24,.0,.03],[-2.6,.70,-.45,.10],[-2.45,.70,.08,-.04]] as const)k.box(h,x,y,z,1.0,.46,.50,{b:.04,ry})},p=>{const a=.75+.45*rough(p[0]*3,p[1]*3,p[2]*3);return [a,a,a]});k.skin(M('canvas',0x3f6f8a,{rough:.7,wear:.4}),k.low?4:14,k.low?3:12,(u,v)=>{const x=-3.74+1.86*u,q=(v-.5)*2,z=-.24+.92*q,e=max(0,abs(q)-.62)/.38;return [x+.05*sin(v*9),1.0+.03*sin(u*7+v*5)-.62*e**1.2-.10*max(0,.12-u)*5,z*(1-.12*e)+.03*sin(u*15)*e]},{t:.01})
 k.in(-.35,0,.55,()=>{const w=M('wood',0x8a5a36,{wear:.8});for(const e of [-1,1])for(const f of [-1,1])k.rod(w,[e*.19,0,f*.19],[e*.17,.45,f*.17],.017,.020,5);k.turn(w,[[0,.45],[.21,.45],[.22,.465],[.21,.48],[0,.475]],0,0,0,{n:k.low?8:18});for(const e of [-1,1])k.rod(w,[e*.17,.47,-.18],[e*.19,.92,-.25],.016,.014,5);if(!k.low)k.skin(w,8,2,(u,v)=>[(u-.5)*.42,.76+.15*v,-.245-.05*sin(PI*u)],{t:.014})},{ry:.5})
 // Ground that never sees rain, weeds where the drip line is.
 aged(k,()=>k.skin(M('soil',0x8a7b66,{rough:1,wear:0}),k.low?18:48,2,(u,v)=>{const a=u*2*PI,q=v*(1+.05*sin(a*3)+.04*sin(a*8+2));return [6.0*q*cos(a)*(1-.0*q),.020-.016*v**3,2.0*q*sin(a)]},{t:.001,back:false,scale:[9,2]}),([x,,z])=>{const q=.72+.45*rough(x,0,z);return [q,q,q]})
 // Weeds in seven patches where the drip hits, thin and half dry, none between them.
 const patch=(m:number,wide:number)=>(a:number):[number,number]=>{const i=Math.floor(a*m*6),c=i%7,q=wide*Math.sqrt(dice(i,41)),w=6.28*dice(i,42);return [X0+(X1-X0)*[.05,.11,.33,.40,.62,.88,.95][c]+1.5*q*cos(w),(c%3?1.86:-1.90)+.55*q*sin(w)]}
 tuftsAlong(g,'grass',k.low?10:58,patch(9,.62),.20,.17,{tint:C(0xd9c890),gap:.12});tuftsAlong(g,'feathergrass',k.low?4:22,patch(4,.50),.26,.42,{tint:C(0xe0d2a2),gap:.18});tuftsAlong(g,'grass',k.low?3:9,patch(2,.40),.32,.30,{tint:C(0xc9c48a),gap:.25});for(const x of xs)tuftsAlong(g,'fern',k.low?2:6,a=>[x+.55*cos(a*6.3),-Z+.55*sin(a*6.3)],.34,.30,{tint:C(0xb4d08a),gap:.2})
 fallen(g,'birchT',46,()=>[X0+.5+(X1-X0-1)*r(),.018,-2+4.2*r()],.12,[0xe2c44a,0xd9a03a,0xc8602f].map(C))
}

export const newyork:readonly Isle[]=[
 {name:'The tank',feet:[[-.6,0,3.1,13],[3.0,.4,2.0,4]],build:manned(tank,[-1.55,2.35,.55,14,.0],[.25,2.30,-.65,22,.0],[2.35,-.45,-.35,8])},
 {name:'The end of the line',feet:[[-4.3,0,2.45,8],[0,0,2.45,8],[4.3,0,2.45,8]],build:manned(rail,[-.35,.62,.5,3,0])}
]

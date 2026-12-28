// The fences of Markopoulo as they stood at the Athens festivals of 2019 to 2023, drawn after photos from the stand and close-ups:
// white club stock, a few pieces with the coins and boats of the country on them, and boxes that a sponsor paid for. What carried
// a sponsor's name carries the name of the place.
import {M,painted,type Mat,type P2} from './fences-craft'
import {arc,cos,PI,sin} from './fences-parts'
import type {Under} from './fence-kinds'
import {box,brace,foot,printed,tray} from './real/ply'
import type {JumpSet,Side} from './real/sets'
import type {Layout} from '../poles'
const sheet=printed(0),white=painted(0xefeee8,{wear:.6}),navy=painted(0x1b2242,{wear:.4}),cap=painted(0x7c4a35,{wear:.55}),brown=M('wood',0x6b4128,{rough:.75,wear:.5}),dark=M('wood',0x4a2f20,{rough:.8,wear:.5}),pale=M('wood',0xd9b98c,{rough:.8,wear:.45}),blue=painted(0x1f6fc0,{wear:.45}),silver=painted(0xb4b9b8,{wear:.45,rough:.5}),purple=painted(0x4b1f63,{wear:.4}),yellow=painted(0xe3bd2a,{wear:.5}),black=painted(0x20201f,{wear:.4}),grey=painted(0x7d858a,{wear:.5})
const wicker=M('wicker',0x9c6d44,{rough:.86,wear:.4}),mould=M('soil',undefined,{wear:0})
const round=(cx:number,cy:number,r:number,n:number,s=1):P2[]=>Array.from({length:n},(_,i):P2=>[cx+r*cos(i*2*PI/n),cy+r*s*sin(i*2*PI/n)])
const curve=(n:number,f:(t:number)=>P2):P2[]=>Array.from({length:n+1},(_,i)=>f(i/n))
// ---- wings ----
// A white board that falls away in a hollow sweep, a brown moulding on it with a tooth every hand's breadth.
const sweep=({k,H}:Side)=>{
 const m=k.low?8:22,top=H-.10,at=(t:number):P2=>[.33+.60*t,.16+(top-.16)*(1-t)**2.15];k.cut(white,[[.205,.05],[.95,.05],[.95,.16],...curve(m,t=>at(1-t)).slice(1),[.205,top]],0,.085,{b:.006})
 k.cut(cap,[...curve(m,t=>{const [x,y]=at(t);return [x+.022*(1-t)+.006,y+.012+.030*t]}),...curve(m,t=>{const [x,y]=at(1-t);return [x-.010,y-.010]})],0,.13,{b:.006});if(!k.low)for(let i=1;i<14;i++){const [x,y]=at(i/14);k.box(cap,x-.016,y-.028,.052,.022,.030,.022,{b:.002,rz:.9-i*.05})}
 k.box(white,.265,H-.045,0,.17,.075,.15,{b:.007});k.box(white,.265,H+.015,0,.12,.045,.11,{b:.005});for(const x of [.28,.82])foot(k,white,x,.36,.085,.09)
}
// Two frames beside each other, each of two boards with a wavy inner edge, a striped pole laid over the tops.
const frames=({k,H,left}:Side)=>{
 const h=H+.02,m=k.low?6:18;for(const [a,b] of [[.205,.665],[.700,1.165]] as const){const w=(t:number)=>.115+.030*sin(t*3.2*PI+.4)+.030*(1-t)
  k.cut(white,[[a,.05],...curve(m,t=>[a+w(t),.05+t*(h-.11)] as P2),[a,h-.06]],0,.034,{b:.005});k.cut(white,[[b,.05],[b,h-.06],...curve(m,t=>[b-w(1-t),.05+(1-t)*(h-.11)] as P2)],0,.034,{b:.005});k.box(white,(a+b)/2,.16,.004,b-a-.06,.15,.030,{b:.004});for(const x of [a+.06,b-.06])foot(k,white,x,.34,.075,.075)}
 const y=h-.035,n=9;for(let i=0;i<n;i++){const u=.18+i*1.03/n;k.rod(i%2?black:yellow,[u,y+.004*(left?i:n-i)/n,.004],[u+1.03/n,y+.004*(left?i+1:n-i-1)/n,.004],.030,.030,k.low?6:12)}
}
// A little hut: four brown legs, laths in the upper half, a board roof that the sun has bleached.
const hut=({k,H,left}:Side)=>{
 const a=.255,b=.80,h=H-.10;for(const x of [a,b])for(const z of [-.14,.14]){k.box(brown,x,h/2+.01,z,.050,h-.04,.050,{b:.004})}
 for(const z of [-.14,.14]){k.box(brown,(a+b)/2,h-.035,z,b-a,.050,.040,{b:.004});k.box(brown,(a+b)/2,h-.41,z,b-a,.045,.036,{b:.004});const n=k.low?5:9;for(let i=1;i<n;i++)k.box(dark,a+(b-a)*i/n,h-.22,z,.024,.34,.018,{b:.002,rz:.012*sin(i*5+(left?1:0))})}
 k.box(brown,(a+b)/2,.50,.15,b-a+.03,.19,.022,{b:.004,rz:left?.010:-.006});for(const x of [a,b])k.box(brown,x,.10,0,.055,.055,.36,{b:.004});k.box(brown,(a+b)/2,.10,.14,b-a,.050,.036,{b:.003});for(const x of [a,b])foot(k,pale,x,.34,.055,.08)
 for(const s of [-1,1])for(let i=0;i<4;i++)k.in(0,H+.062-.034*i,s*(.040+.058*i),()=>k.box(pale,(a+b)/2+(i%2?.008:-.006),0,0,b-a+.17,.014,.080,{b:.003}),{rx:s*.52});k.rod(pale,[a-.09,H+.078,0],[b+.09,H+.078,0],.016,.016,6)
}
// A squared post of dark timber, behind it a basket as high as a table with a bush in it.
const crate=({k,H,left}:Side)=>{
 k.box(dark,.245,H/2+.02,0,.075,H+.04,.075,{b:.006});foot(k,dark,.245,.42,.09,.085);k.beam(dark,[.27,.52],[.50,.06],-.02,.05,.045)
 const n=k.low?10:26,x=.70,z=-.06,s=left?1.04:.97;k.turn(wicker,[[.245*s,.02],[.262*s,.10],[.275*s,.34],[.285*s,.58],[.302*s,.61],[.296*s,.645],[.262*s,.645],[.256*s,.59],[.0,.585]],x,0,z,{n});k.turn(mould,[[.255*s,.595],[.12,.625],[0,.635]],x,0,z,{n:10});for(const y of [.115,.47])k.turn(wicker,[[.268*s+.012*(y>.3?1:0),y-.016],[.288*s+.012*(y>.3?1:0),y],[.268*s+.012*(y>.3?1:0),y+.016]],x,0,z,{n})
}
// A silver coin as high as a man's chest, on a white foot with two slanting legs.
const coin=({k,H,left}:Side)=>{
 const n=k.low?18:44,r=.44,x=.70,y=H-.40,o=round(x,y,r,n).map(([a,b],i):P2=>[a+.010*sin(i*2.1),b+.008*cos(i*1.7)]);k.cut(silver,o,-.036,.075,{b:.012});sheet(k,'coin',round(x,y,r-.014,n),x-r,y-r,2*r,2*r,.012,silver);k.in(2*x,0,-.048,()=>sheet(k,'coin',round(x,y,r-.014,n),x-r,y-r,2*r,2*r,.012,silver),{ry:PI});k.box(white,.245,H/2-.03,0,.075,H-.06,.075,{b:.006})
 for(const s of [-1,1])k.beam(white,[x+s*.12,y-r+.10],[x+s*.33,.06],-.066,.075,.034);k.box(white,.62,.07,-.02,.84,.075,.06,{b:.006});for(const q of [.28,.96])foot(k,white,q,.40,.095,.085);if(!left)k.box(white,x,.30,-.066,.36,.07,.03,{b:.004})
}
// A box as wide as a door, two blues, the head in its round.
const head=({k,H}:Side)=>{
 const h=H+.03,a=.205,b=1.07;k.box(blue,(a+b)/2,h/2+.012,-.13,b-a,h-.02,.25,{b:.008});sheet(k,'head',box(a+.006,b-.006,.03,h-.006),a+.006,.03,b-a-.012,h-.036,.010,blue);k.box(white,(a+b)/2,h+.006,-.13,b-a+.02,.022,.27,{b:.004});for(const x of [a+.10,b-.10])k.box(black,x,.012,-.13,.10,.024,.30,{b:.004})
}
// A fishing boat cut out of board: the hull below, two sails full of stripes over it.
const boat=({k,H,left}:Side)=>{
 const m=k.low?6:16,h=H+.12;k.rod(pale,[.60,.30,-.02],[.60,h,-.02],.020,.014,8);k.box(white,.245,H/2-.02,-.01,.06,H-.04,.06,{b:.005})
 const s1:P2[]=[[.63,.47],...curve(m,t=>[1.12-.47*t**.8+.055*sin(PI*t),.47+(h-.52)*t] as P2)],s2:P2[]=[[.575,.50],[.575,h-.20],...curve(m,t=>[.56-.30*t**.75-.030*sin(PI*t),h-.20-(h-.72)*t] as P2)]
 sheet(k,'sail',s1,.60,.44,.62,h-.44,.010,white);sheet(k,'sail',s2,.24,.44,.36,h-.60,.018,white)
 const hull:P2[]=[...curve(m,t=>[.22+.96*t,.40-.10*sin(PI*t)+.05*t] as P2),...curve(m,t=>[1.18-.14*t**2-.0*t-(t>.5?(t-.5)*1.36:0),.45-.40*Math.min(1,t*2)+.0*t] as P2).slice(1),[.30,.05]];k.cut(white,hull,.040,.030,{b:.006});k.cut(blue,curve(m,t=>[.225+.95*t,.385-.10*sin(PI*t)+.05*t] as P2).concat(curve(m,t=>[1.165-.93*t,.375-.10*sin(PI*t)-.05*t+.0] as P2)),.058,.010,{b:.002});k.box(blue,.70,.085,.058,.74,.055,.010,{b:.002});for(const x of [.36,1.00])foot(k,white,x,.38,.075,.08);if(left)k.rod(pale,[.60,h,-.02],[.60,h+.06,-.02],.010,.004,5)
}
// Navy board with a clock on it, beside it the white post with the name running up.
const dial=({k,H}:Side)=>{
 const h=H+.06,n=k.low?20:48,r=.335,x=.80,y=h-.44;k.box(white,.29,h/2+.01,0,.17,h-.02,.12,{b:.006});sheet(k,'post',box(.212,.368,.06,h-.01),.212,.06,.156,h-.07,.064,white);k.cut(navy,[[.40,.09],[1.17,.09],[1.17,h-.20],[1.10,h-.04],[.47,h-.04],[.40,h-.20]],-.02,.045,{b:.006})
 k.turn(silver,[[r+.052,0],[r+.060,.022],[r+.030,.040],[r+.004,.040]],x,y,.002,{n,rx:PI/2});sheet(k,'dial',round(x,y,r+.010,n),x-r-.01,y-r-.01,2*r+.02,2*r+.02,.032,silver);k.box(silver,x+r+.075,y,.018,.045,.075,.040,{b:.008})
 k.box(white,.70,.075,.0,.96,.055,.06,{b:.005});for(const q of [.29,1.08])foot(k,white,q,.46,.085,.10);brace(k,.95,.8)
}
// A blue board with round corners, the ring behind it for the whole width of a man's arms.
const plate=({k,H,left}:Side)=>{
 const h=H-.02,m=k.low?4:9,q=.085,a=.205,b=.98,y0=.16,o:P2[]=[...arc(a+q,y0+q,q,q,PI,1.5*PI,m),...arc(b-q,y0+q,q,q,1.5*PI,2*PI,m),...arc(b-q,h-q,q,q,0,.5*PI,m),...arc(a+q,h-q,q,q,.5*PI,PI,m)];sheet(k,'name',o,a,y0,b-a,h-y0,.014,white);k.box(white,.59,.10,0,.80,.10,.09,{b:.007});for(const x of [.29,.89])foot(k,white,x,.44,.095,.085);if(left)brace(k,.6,.8)
}
// Stones set in white mortar, a rough top on the pillar and a wall that steps down from it.
const pillar=({k,H,left}:Side)=>{
 const a=.205,b=.62,c=1.06,h=H-.04,s=left?.62:.55;k.box(grey,(a+b)/2,h/2+.01,-.16,b-a,h-.02,.31,{b:.010});sheet(k,'stone',[[a,.02],[b,.02],[b,h-.03],[b-.05,h],[a+.13,h-.012],[a+.05,h+.012],[a,h-.02]],a,.02,.60,H+.1,.010,grey);k.box(grey,(b+c)/2-.01,s/2+.01,-.14,c-b,s-.02,.25,{b:.010});sheet(k,'stone',[[b-.01,.02],[c,.02],[c,s-.05],[c-.10,s-.01],[b+.16,s-.02],[b-.01,s]],b-.10,.02,.60,.75,-.004,grey)
 for(const [x,y,w] of [[a+.10,h+.012,.17],[b-.12,h+.005,.19],[b+.12,s,.18],[c-.10,s-.02,.16]] as const)k.box(grey,x,y,-.15,w,.05,.26,{b:.016,rz:.03*sin(x*31)})
}
// The light of a harbour, white and blue in rounds, a lantern on top.
const light=({k,H,left}:Side)=>{
 const n=k.low?12:28,x=.44,h=H-.08,at=(y:number)=>.215-.075*y/h;for(let i=0;i<5;i++){const a=.05+i*(h-.10)/5,b=.05+(i+1)*(h-.10)/5;k.turn(i%2?blue:white,[[at(a),a],[at(b),b]],x,0,0,{n})}k.turn(white,[[.19,h-.05],[.20,h-.02],[.13,h-.01]],x,0,0,{n});k.turn(M('glaze',0xdfe6e4,{rough:.1,wear:.1}),[[.085,h-.01],[.085,h+.12]],x,0,0,{n:k.low?8:16});k.turn(blue,[[.115,h+.12],[.10,h+.145],[.02,h+.215],[0,h+.22]],x,0,0,{n})
 for(let i=0;i<(k.low?4:8);i++){const a=i*2*PI/(k.low?4:8);k.rod(white,[x+.185*cos(a),h-.02,.185*sin(a)],[x+.185*cos(a),h+.075,.185*sin(a)],.006,.006,4)}k.turn(white,[[.185,h+.068],[.192,h+.075],[.185,h+.082]],x,0,0,{n});k.turn(white,[[.27,.012],[.27,.05],[.215,.06]],x,0,0,{n});k.box(white,.235,.55,0,.06,1.06,.06,{b:.005});if(left)k.box(blue,x,.32,.200,.10,.20,.03,{b:.006})
}
// Purple boxes with a blue base, the class of the day on the front.
const purpleBox=({k,H}:Side)=>{
 const a=.205,b=.92,h=H-.02;k.box(purple,(a+b)/2,h/2+.01,-.11,b-a,h-.02,.21,{b:.007});sheet(k,'class',box(a+.005,b-.005,.03,h-.008),a+.005,.03,b-a-.01,h-.038,.010,purple);for(const x of [a+.08,b-.08])k.box(black,x,.012,-.11,.09,.024,.26,{b:.004})
}
// ---- what goes under the poles ----
const board=(m:Mat,feet:Mat=white)=>({k,w,F}:Under)=>{k.box(m,0,F/2+.035,0,2*w-.03,F-.07,.030,{b:.005});for(const e of [-.88,.88])foot(k,feet,e*w,.22,.05,.07)}
// Short pales under a rail; two triangles among them where the others would be too even.
const pales=({k,w,F}:Under)=>{for(const y of [.055,F-.04])k.box(white,0,y,0,2*w-.02,.060,.036,{b:.004});const n=k.low?11:23;for(let i=0;i<n;i++){const x=-w+.06+i*(2*w-.12)/(n-1),u=x/w;if(Math.abs(Math.abs(u)-.42)<.11)continue;k.box(white,x,F/2,0,.034,F-.12,.024,{b:.003})}for(const s of [-1,1])for(const e of [-1,1])k.beam(white,[s*.42*w+e*.15*w*.8,.08],[s*.42*w,F-.07],.002,.036,.024);for(const e of [-.9,.9])foot(k,white,e*w,.20,.05,.07)}
const picket=({k,w,F}:Under)=>{for(const y of [.10,F-.07])k.box(white,0,y,-.012,2*w-.02,.055,.030,{b:.004});const n=k.low?14:28;for(let i=0;i<n;i++)k.box(white,-w+.04+i*(2*w-.08)/(n-1),F/2+.012,.010,.066,F-.035+.006*sin(i*7),.018,{b:.003});for(const e of [-.9,.9])foot(k,white,e*w,.22,.05,.07)}
// A timber gate, crossed in every bay.
const crossed=({k,w,F}:Under)=>{for(const y of [.06,F-.035])k.box(dark,0,y,0,2*w-.02,.058,.050,{b:.005});const n=5;for(let i=0;i<=n;i++)k.box(dark,-w+.04+i*(2*w-.08)/n,F/2,0,.050,F-.08,.048,{b:.004});for(let i=0;i<n;i++){const a=-w+.065+i*(2*w-.08)/n,b=a+(2*w-.08)/n-.05;k.beam(dark,[a,.09],[b,F-.065],.006,.034,.022);k.beam(dark,[a,F-.065],[b,.09],-.012,.034,.022)}for(const e of [-.9,.9])foot(k,dark,e*w,.24,.05,.07)}
// Navy, three pairs of slanting white strokes on it.
const strokes=({k,w,F}:Under)=>{k.box(navy,0,F/2+.035,0,2*w-.03,F-.07,.030,{b:.005});for(const u of [-.72,0,.72])for(const e of [-1,1]){const x=u*w+e*.055,q=.05*u;k.cut(white,[[x-.022-q,.052],[x+.022-q,.052],[x+.022+q,F-.022],[x-.022+q,F-.022]],.0172,.005,{b:0})}for(const e of [-.88,.88])foot(k,white,e*w,.24,.05,.07)}
const wall=({k,w,F}:Under)=>{const n=3,l=(2*w-.02)/n;for(let i=0;i<n;i++){const x=-w+.01+i*l,t=F-.02*((i*7)%3);k.box(grey,x+l/2,t/2+.005,-.10,l-.006,t-.01,.19,{b:.008});sheet(k,'stone',box(x+.002,x+l-.002,.015,t-.004),x-.02*i,.015,Math.max(l,.6*1.35),F*1.7,.008,grey);k.box(grey,x+l*.3,t,-.10,l*.55,.030,.17,{b:.012});k.box(grey,x+l*.80,t-.004,-.10,l*.34,.028,.18,{b:.012})}}
// ---- poles ----
const L=(at:number[],c:number[]):Layout=>({at,c}),W=0xf1efe8,N=0x1c2547,R=0xc4312b,T=0xa8402c,Y=0xe2bc2c,K=0x222220,G=0x2f6b45,B=0x2a74c2,O=0xd97a2a,V=0x55266f,S=0xd4d7d4
export const athens:readonly JumpSet[]=[
 {paint:[W,G,O],poles:[L([.06,.08,.12,.20,.23,.32,.66,.74,.78,.86,.90,.92,1],[W,O,W,G,W,O,W,O,W,G,W,O,W]),L([.05,.07,.13,.21,.24,.33,.67,.75,.78,.87,.91,.93,1],[W,O,W,G,W,O,W,O,W,G,W,O,W])],wing:sweep,fill:board(white)},
 {paint:[W,Y,G],poles:[L([.14,.28,.43,.57,.72,.86,1],[Y,G,Y,W,Y,G,Y])],wing:frames,fill:pales},
 {paint:[0x6b4128,T,W],poles:[L([.10,.22,.34,.46,.49,.52,.64,.76,.88,1],[T,W,T,W,T,W,T,W,T,W]),L([.08,.20,.31,.43,.49,.52,.61,.74,.86,1],[W,T,W,T,W,T,W,T,W,T])],post:0x6b4128,wing:hut},
 {paint:[0x4a2f20,R,W],poles:[L([.09,.20,.31,.42,.53,.64,.75,.86,1],[T,W,T,W,T,W,T,W,T]),L([.10,.24,.36,.50,.60,.73,.84,.93,1],[W,R,W,R,W,R,W,R,W])],back:L([.12,.30,.45,.60,.74,.88,1],[R,W,G,W,R,W,R]),post:false,wing:crate,fill:crossed},
 {paint:[S,W,S],poles:[L([1],[W]),L([.10,.13,.87,.90,1],[W,S,W,S,W])],post:false,wing:coin},
 {paint:[B,W,G],poles:[L([.10,.22,.36,.46,.58,.70,.82,.90,1],[W,G,W,B,W,B,W,G,W]),L([.16,.28,.42,.56,.68,.80,.92,1],[G,W,B,W,G,W,B,W])],wing:head,fill:picket},
 {paint:[B,W,B],poles:[L([.12,.24,.38,.62,.76,.88,1],[B,W,B,W,B,W,B]),L([.10,.26,.40,.60,.74,.90,1],[W,B,W,B,W,B,W])],post:false,wing:boat,ground:({k,w})=>tray(k,w-.12,.38,-.34,0x2f80cf)},
 {paint:[N,W,N],poles:[L([.15,.17,.19,.21,.49,.51,.53,.55,.80,.82,.84,.86,1],[N,W,N,W,N,W,N,W,N,W,N,W,N])],post:false,wing:dial,fill:strokes},
 {paint:[B,Y,W],poles:[L([1],[Y])],wing:plate},
 {paint:[0x7d858a,R,W],poles:[L([.12,.25,.38,.50,.63,.75,.88,1],[R,W,R,W,R,W,R,W]),L([.10,.24,.37,.51,.64,.77,.90,1],[W,R,W,R,W,R,W,R])],wing:pillar,fill:wall},
 {paint:[B,W,B],poles:[L([.20,.40,.60,.80,1],[B,W,B,W,B]),L([.20,.40,.60,.80,1],[W,B,W,B,W])],post:false,wing:light},
 {paint:[V,W,V],poles:[L([.14,.28,.42,.58,.72,.86,1],[V,W,V,W,V,W,V]),L([.08,.30,.36,.64,.70,.92,1],[W,V,W,V,W,V,W])],wing:purpleBox,fill:board(purple,black)}
]

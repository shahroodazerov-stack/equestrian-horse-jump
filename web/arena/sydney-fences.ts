// The fences of Horsley Park as they stood at the shows of 2023 to 2025, drawn after stills and close-ups: old club stock beside
// pieces a sponsor paid for, sawn by hand and painted over more than once. What carried a sponsor's mark carries the park's own.
import {M,painted,type Craft,type Mat,type P2} from './fences-craft'
import {arc,cos,PI,sin} from './fences-parts'
import type {Under} from './fence-kinds'
import {box,brace,foot,printed} from './real/ply'
import type {JumpSet,Side} from './real/sets'
import type {Layout} from '../poles'
const sheet=printed(26),white=painted(0xf0efe9,{wear:.65}),navy=painted(0x1b2750,{wear:.5}),mustard=painted(0xdf9a2b,{wear:.5}),orange=painted(0xc9731f,{wear:.6}),black=painted(0x1d1c1c,{wear:.5}),green=painted(0x2f7140,{wear:.6}),red=painted(0xc3242b,{wear:.55}),wine=painted(0x5a2428,{wear:.5}),sea=painted(0x3aa0b8,{wear:.6}),mauve=painted(0xa8769a,{wear:.65}),grey=painted(0xa9b0b2,{wear:.5}),gold=painted(0xe3bf24,{wear:.55}),blue=painted(0x2678a8,{wear:.5})
const round=(cx:number,cy:number,r:number,n:number):P2[]=>Array.from({length:n},(_,i):P2=>[cx+r*cos(i*2*PI/n),cy+r*sin(i*2*PI/n)])
// A band that follows a line, `w` wide: for everything that somebody cut out with a jigsaw.
const strip=(o:readonly P2[],w:number|((t:number)=>number)):P2[]=>{const n=o.length-1,at=(t:number)=>typeof w==='number'?w:w(t),side=(e:number)=>o.map(([x,y],i):P2=>{const a=o[i?i-1:0],b=o[i<n?i+1:n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,d=e*at(i/n)/2;return [x-(b[1]-a[1])/l*d,y+(b[0]-a[0])/l*d]});return [...side(-1),...side(1).reverse()]}
const curve=(n:number,f:(t:number)=>P2):P2[]=>Array.from({length:n+1},(_,i)=>f(i/n))
// ---- wings ----
// Coloured discs screwed to a navy board, the lowest of them on the ground.
const dots=({k,H,left}:Side)=>{
 const n=k.low?12:28,c=(m:number,x:number,y:number,r:number,z:number)=>k.cut(painted(m,{wear:.5}),round(x,y,r,n),z,.020,{b:.004}),e=left?.03:0
 k.box(navy,.255,H*.47,-.02,.11,H*.90,.05,{b:.005});k.box(navy,.52,.17,-.02,.60,.22,.05,{b:.005});for(const [m,x,y,r] of [[0x74285a,.36+e,H-.03,.115],[0xb52a3c,.30,H-.16,.115],[0xd3ae26,.52,H-.19,.135],[0xcdaa2b,.32,H-.38,.14],[0x24703a,.52-e,H-.44,.15],[0x1f6a35,.33,H-.66,.145]] as const)c(m,x,y,r,.018+.021*((x*50|0)%2))
 c(0xc8262c,.52+e,.55,.185,.062);c(0xc3242b,.80,.20,.185,.014);for(const x of [.27,.78])foot(k,navy,x,.34,.08,.075);brace(k,.42,.6)
}
// Square legs with a knob on each, stripes of a zebra between them.
const zebra=({k,H}:Side)=>{
 for(const x of [.235,.725]){k.box(orange,x,H/2,0,.075,H-.06,.075,{b:.006});k.box(orange,x,H-.02,0,.105,.025,.105,{b:.004});k.turn(orange,[[.040,H-.008],[.042,H+.02],[.026,H+.045],[0,H+.052]],x,0,0,{n:k.low?6:12});foot(k,orange,x,.40,.10,.08)}
 sheet(k,'zebra',box(.275,.69,.34,H-.08),.275,.34,.415,H-.42,.008,orange);for(const y of [.32,H-.075])k.box(orange,.48,y,0,.44,.05,.055,{b:.005});k.box(orange,.48,.13,0,.44,.07,.05,{b:.005})
}
// Boards of black laid over each other like bricks, orange where the wall shows through.
const stack=({k,H,left}:Side)=>{
 k.box(mustard,.50,H*.50,-.022,.50,H*.72,.030,{b:.004});let y=.05,i=left?1:0;for(;y<H-.12;i++,y+=.205){const a=i%2?.20:.34,b=i%2?.74:.93;if(i%4===3){k.box(black,.27,y+.095,.012,.14,.19,.045,{b:.004});k.box(black,.72,y+.095,.012,.16,.19,.045,{b:.004})}else k.box(black,(a+b)/2,y+.095,.012,b-a,.188,.045,{b:.004,rz:.004*(i%3-1)})}
 for(const x of [.27,.80])foot(k,black,x,.38,.08,.08);brace(k,.5,.7)
}
// Two sickles of white board that carry medals out of plywood.
const medals=({k,H,left}:Side)=>{
 const m=k.low?8:18,n=k.low?16:36;for(const [x,s,h] of [[.31,1,H-.16],[.70,left?.92:1,H-.26]] as const){k.cut(white,strip(curve(m,t=>[x+.23*sin(PI*t*.95)*s-.05,.07+t*(h-.02)]),t=>.17-.07*sin(PI*t)),s<1?-.012:.004,.030,{b:.005});const r=.185;sheet(k,'medal',round(x-.02,h+.05,r,n),x-.02-r,h+.05-r,2*r,2*r,.048,M('wood',0xb48b5d,{rough:.7,wear:.4}))}
 k.box(white,.56,.075,0,.74,.075,.06,{b:.006});for(const x of [.26,.88])foot(k,white,x,.36,.085,.075);brace(k,.5,.7)
}
// The disc rides on a bracket that swings out like the scroll of a violin.
const bracket=({k,H}:Side)=>{
 const m=k.low?8:22,n=k.low?18:40,r=.235,cx=.50,cy=H-.20;k.box(navy,.235,.36,0,.075,.62,.06,{b:.005});k.box(navy,.88,.27,0,.075,.44,.06,{b:.005});k.box(navy,.56,.10,0,.70,.075,.055,{b:.005})
 k.cut(mustard,strip(curve(m,t=>[.25+.62*t,cy-.19-.05*t-(cy-.62)*(t<.5?.5*(2*t)**2.4:1-.5*(2-2*t)**2.4)]),t=>.13+.03*sin(PI*t)),.020,.032,{b:.006});k.cut(mustard,strip(curve(m,t=>[.29+.50*t,.52-.36*(.5-.5*cos(PI*t))]),.075),.006,.028,{b:.005})
 k.box(navy,.235,H-.33,0,.075,.62,.06,{b:.005});sheet(k,'disc',round(cx,cy,r,n),cx-r,cy-r,2*r,2*r,.052,white);for(const x of [.24,.88])foot(k,white,x,.36,.085,.075);brace(k,.40,.7)
}
// A quarter of a great wheel, blue with a yellow rim, leaning against a white post.
const wheel=({k,H}:Side)=>{
 const m=k.low?8:20,o=(q:number,a=0,b=1)=>curve(m,t=>{const u=(a+(b-a)*t)*PI/2;return [.27+(.60-q)*cos(u),.13+(H-.17-q)*sin(u)]});k.box(white,.235,H/2+.02,0,.10,H,.055,{b:.006});k.cut(blue,strip(o(.085),t=>.15-.05*t),0,.030,{b:.005});for(const q of [.004,.166])k.cut(gold,strip(o(q,0,q?.90:1),.030),.012,.026,{b:.004})
 k.box(white,.56,.07,0,.80,.10,.07,{b:.008});for(const x of [.24,.90])foot(k,white,x,.40,.09,.08)
}
// Two square posts under one grey hood, rungs of odd heights and a panel cut in waves.
const hood=({k,H}:Side)=>{
 for(const x of [.24,.70]){k.box(green,x,H/2-.05,0,.075,H-.16,.075,{b:.006});foot(k,green,x,.44,.10,.085)}for(const y of [.20,.33,.62,H-.42])k.box(green,.47,y,0,.42,.055,.045,{b:.005})
 k.cut(grey,[[.20,H-.13],[.74,H-.13],...arc(.47,H-.13,.27,.17,0,PI,k.low?6:14).slice(1,-1)],0,.085,{b:.008});sheet(k,'park',box(.29,.65,.36,.58),.29,.36,.36,.22,.026,grey);const m=k.low?6:14;k.cut(green,strip(curve(m,t=>[.27+.40*t,H-.62+.045*sin(t*3*PI)]),.10),.004,.028,{b:.004})
}
// A tall wedge with a white edge and a white cap like a pepper pot.
const wedge=({k,H,left}:Side)=>{
 k.cut(wine,[[.215,.07],[.66,.07],[.44,H-.20],[.215,H-.20]],-.004,.040,{b:.004});k.cut(white,[[.655,.05],[.725,.05],[.495,H-.16],[.43,H-.16]],0,.055,{b:.005});k.box(white,.225,H/2-.05,0,.05,H-.20,.055,{b:.005})
 const n=k.low?12:28,r=.155,y=H-.05;k.cut(white,round(.36,y,r,n),0,.095,{b:.014});if(left)k.cut(grey,round(.36,y,r*.62,n),.049,.004,{b:0});k.box(white,.45,.045,0,.58,.05,.09,{b:.006});for(const x of [.26,.66])foot(k,white,x,.38,.085,.075)
}
// Two red boards with a wave for an edge, one in front of the other and lower.
const flames=({k,H,left}:Side)=>{
 const m=k.low?14:30,one=(x:number,h:number,z:number,f:number)=>{const e=(y:number)=>.050*sin(y*8.6+f);k.cut(red,[...curve(m,t=>[x+.13+e(.05+t*h)+.04*(1-t),.05+t*h] as P2),...curve(m,t=>[x-.13+e(.05+(1-t)*h)-.02*t,.05+(1-t)*h] as P2)],z,.034,{b:.005})};one(.37,H-.03,-.012,left?.4:1.3);one(.62,H-.42,.028,left?2.0:2.8);for(const x of [.32,.70])foot(k,red,x,.40,.10,.08);k.box(red,.50,.09,0,.62,.07,.05,{b:.005})
 k.box(M('zinc',0xb9c0c4,{rough:.4,metal:.7}),.262,H*.55,.012,.022,H*.7,.006,{b:0});brace(k,.42,.8)
}
// White laths that lean against the upright, on each of them the oval badge of the park.
const lath=({k,H,left}:Side)=>{
 k.beam(white,[.24,H],[.24,.05],0,.09,.05);k.beam(white,[.26,H-.25],[.78,.05],.002,.085,.040);k.beam(white,[.25,.30],[.56,.30],.0,.07,.04);k.box(white,.50,.055,0,.68,.07,.055,{b:.006});const n=k.low?14:32,r=.20,x=left?.45:.47,y=H-.42;k.cut(white,round(x,y,r+.022,n).map(([a,b]):P2=>[a,y+(b-y)*1.28]),.036,.016,{b:.003});sheet(k,'badge',round(x,y,r,n).map(([a,b]):P2=>[a,y+(b-y)*1.28]),x-r,y-r*1.28,2*r,2.56*r,.056,navy);for(const q of [.26,.76])foot(k,white,q,.38,.08,.075)
}
// White cards with red rays that fan out from the foot.
const rays=({k,H,left}:Side)=>{
 const t=H-.02,o:P2[]=[[.205,.09],[.60,.09],[left?.86:.80,t-.10],[.205,t]];k.cut(white,o,0,.030,{b:.004});for(let i=0;i<4;i++){const a=.235+i*.088,b=.245+i*.150;k.cut(red,[[a,.13],[a+.060,.13],[b+.110,t-.055-.026*i],[b,t-.035-.026*i]],.0172,.005,{b:0})}
 k.box(white,.44,.055,0,.60,.08,.10,{b:.007});for(const x of [.25,.64])foot(k,white,x,.36,.10,.10);brace(k,.40,.8)
}
// A scroll of turquoise board, sawn after a pattern for the brackets of a veranda.
const scroll=({k,H}:Side)=>{
 const p:P2[]=[[.205,.06],[.33,.06],[.33,H*.50],[.35,H*.57],[.42,H*.60],[.40,H*.66],[.49,H*.70],[.60,H*.71],[.55,H*.78],[.60,H*.84],[.66,H*.86],[.60,H*.93],[.50,H*.985],[.37,H],[.205,H-.01]];k.cut(sea,p,0,.036,{b:.006,holes:k.low?[]:[round(.40,H*.84,.060,14)]});k.box(sea,.50,.24,0,.62,.075,.05,{b:.006});for(const x of [.27,.76]){k.box(sea,x,.13,0,.075,.20,.06,{b:.005});foot(k,sea,x,.42,.10,.085)}k.beam(sea,[.32,.62],[.74,.26],.0,.07,.036)
}
// Two tapered uprights side by side, one yellow and one green, because the pairs got mixed years ago.
const taper=({k,H,left}:Side)=>{
 const m=left?gold:green;k.cut(m,[[.205,.05],[.60,.05],[.33,H-.02],[.235,H-.02]],0,.036,{b:.005,holes:k.low?[]:[[[.29,.22],[.46,.22],[.345,H*.62],[.29,H*.62]]]});k.turn(m,[[.055,H-.02],[.055,H+.005],[.030,H+.03],[0,H+.035]],.285,0,0,{n:k.low?6:12});k.box(m,.42,.07,0,.52,.08,.07,{b:.006});for(const x of [.27,.60])foot(k,m,x,.42,.095,.085)
}
// White columns with a scalloped edge, thin rings of blue on them.
const shell=({k,H}:Side)=>{
 const m=k.low?14:36,h=H-.06;k.cut(white,[[.205,.07],...curve(m,t=>[.42+.11*sin(PI*t)+.030*Math.abs(sin(t*6*PI)),.07+t*(h-.07)] as P2),[.36,H],[.205,H-.02]],0,.036,{b:.006});for(let i=0;i<5;i++)k.box(grey,.33,.24+i*(H-.5)/4.4,.020,.17,.012,.004,{b:0});k.beam(white,[.40,.55],[.80,.08],-.004,.10,.034);k.box(white,.52,.07,0,.68,.09,.06,{b:.007});for(const x of [.26,.82])foot(k,white,x,.40,.09,.08)
}
// Boards in mauve that bow inwards, a white frame behind.
const waist=({k,H,left}:Side)=>{
 const m=k.low?8:18,b=(t:number)=>.13*(2*t-1)**2;k.box(white,.235,H/2,-.01,.07,H-.08,.05,{b:.005});for(const [x,h,z] of [[.40,H-.02,.022],[.62,H-(left?.24:.30),-.006]] as const)k.cut(mauve,[...curve(m,t=>[x+.03+b(t),.09+t*(h-.09)] as P2),...curve(m,t=>[x-.17+b(1-t)*.75,.09+(1-t)*(h-.09)] as P2)],z,.026,{b:.004});k.box(white,.50,.10,.04,.68,.13,.10,{b:.007});for(const x of [.27,.78])foot(k,white,x,.40,.09,.08)
}
// Two white boxes of different height with a red stripe up the front, a card between them.
const tower=({k,H}:Side)=>{
 for(const [x,h] of [[.255,H+.02],[.80,H-.17]] as const){k.box(white,x,h/2+.02,0,.17,h-.04,.17,{b:.006});k.box(white,x,h+.005,0,.21,.030,.21,{b:.005});k.box(red,x,h/2+.05,.087,.075,h-.26,.006,{b:0})}k.box(white,.53,.075,0,.86,.13,.46,{b:.008});sheet(k,'shield',box(.345,.71,H*.42,H-.24),.345,H*.42,.365,H*.58-.24,.020,white)
}
// The white shield of two letters, waisted like a fiddle.
const shield=({k,H}:Side)=>{
 const o:P2[]=[[.205,.09],[.66,.09],[.60,.22],[.57,.36],[.60,.50],[.72,.60],[.86,.64],[.88,H-.20],[.80,H-.10],[.66,H-.07],[.48,H],[.205,H-.02]];k.cut(white,o,0,.032,{b:.005});sheet(k,'shield',[[.235,H*.52],[.60,H*.52],[.70,.68],[.84,.70],[.84,H-.20],[.64,H-.11],[.48,H-.05],[.235,H-.06]].map(([x,y]):P2=>[x,Math.max(y,H*.5)]),.235,H*.5,.605,H*.5-.05,.026,white);k.cut(navy,[[.225,.10],[.64,.10],[.585,.22],[.225,.44]],.019,.006,{b:0});for(const x of [.26,.70])foot(k,white,x,.38,.09,.08);brace(k,.42,.7)
}
// ---- what goes under the poles ----
const coins=({k,w,F}:Under)=>{const c=[0xc3242b,0xc8a527,0x74285a,0x24703a,0xc3242b],n=k.low?12:28;k.box(navy,0,.05,-.03,2*w,.06,.05,{b:.005});for(let i=0;i<5;i++){const r=F/2*(i%2?.97:.90),x=(i-2)*w*.40+(i===3?.06:0);k.cut(painted(c[i],{wear:.55}),round(x,r+.012,r,n),.012*(i%2),.020,{b:.004})}}
// The lower edge of a plank in the profile f, held by two feet.
const cutBoard=(m:Mat,f:(u:number)=>number,g:(u:number)=>number,feet:Mat=white)=>({k,w,F}:Under)=>{const n=k.low?12:44;k.cut(m,[...curve(n,t=>[-w+.02+t*(2*w-.04),f(2*t-1)*F] as P2),...curve(n,t=>[w-.02-t*(2*w-.04),g(1-2*t)*F] as P2)],0,.028,{b:.004});for(const e of [-.86,.86])foot(k,feet,e*w,.24,.06,.07)}
const teeth=cutBoard(orange,u=>.30+.16*Math.abs(sin(u*2.5*PI)),()=>1,orange)
const block=({k,w,F}:Under)=>{k.box(black,0,F/2+.01,0,2*w-.30,F-.03,.16,{b:.006});k.box(black,0,F-.03,.02,2*w-.05,.09,.18,{b:.006});for(const x of [-.46,.02,.50])k.box(mustard,x*w,F*.42,.082,.24,F*.42,.006,{b:0});for(const e of [-.8,.8])foot(k,black,e*w,.24,.05,.07)}
const gull=({k,w,F}:Under)=>{const n=k.low?12:36;k.cut(white,strip(curve(n,t=>{const u=2*t-1;return [u*(w-.03),F*(.80-.42*(.5+.5*cos(PI*Math.min(1,Math.abs(u)*1.55))))]}),.125),0,.030,{b:.005});const r=Math.min(.165,F*.47);sheet(k,'disc',round(0,r+.02,r,k.low?14:28),-r,.02,2*r,2*r,.030,white);for(const e of [-.88,.88]){k.box(white,e*w,F*.4,-.02,.08,F*.7,.05,{b:.005});foot(k,white,e*w,.22,.06,.07)}}
const fence=({k,w,F}:Under)=>{const n=k.low?10:36,m=Math.round(2*w/.17);k.cut(green,strip(curve(n,t=>[-w+.02+t*(2*w-.04),F-.075+.045*sin(t*5*PI)]),.10),.010,.026,{b:.004});for(const y of [.10,F-.20])k.box(green,0,y,0,2*w,.05,.035,{b:.004});for(let i=0;i<m;i++)k.box(green,-w+.09+i*(2*w-.18)/(m-1),(F-.10)/2,.0,.045,F-.16,.022,{b:.003,rz:.012*sin(i*4.1)});for(const e of [-.86,.86])foot(k,green,e*w,.22,.06,.07)}
const bowl=cutBoard(wine,()=>.13,u=>Math.abs(u)>.86?1:.52+.48*(.5-.5*cos(PI*Math.min(1,Math.abs(u)/.86))))
const lattice=({k,w,F}:Under)=>{for(const y of [.07,F-.03])k.box(red,0,y,0,2*w,.055,.045,{b:.005});const n=Math.round(2*w/.24);for(let i=0;i<=n;i++)k.box(red,-w+.03+i*(2*w-.06)/n,F/2,0,.040,F-.10,.030,{b:.004});for(const y of [F*.52])k.box(red,0,y,-.004,2*w-.06,.030,.022,{b:.003});for(const e of [-.88,0,.88])foot(k,red,e*w,.22,.06,.065)}
const flag=({k,w,F}:Under)=>{sheet(k,'flag',box(-w+.01,w-.01,.07,F),-w+.01,.07,2*w-.02,F-.07,.016,black);for(const e of [-1,1]){k.box(white,e*(w-.02),F/2,-.02,.07,F-.04,.04,{b:.004});foot(k,white,e*(w-.06),.34,.08,.075)}}
const scallops=cutBoard(red,u=>.55-.42*Math.abs(cos(u*1.5*PI)),()=>1)
const swags=({k,w,F}:Under)=>{const n=4,r=w*.235,y=F-.03,m=k.low?7:16;for(let i=0;i<n;i++){const x=(i-1.5)*w*.475+.015*((i*7)%3-1),R=Math.min(r,F-.09);sheet(k,'swag',[[x-r,y],...arc(x,y,r,R,PI,2*PI,m).slice(1,-1),[x+r,y]],x-r,y-R,2*r,R,.010,red)}k.box(red,0,F-.015,0,2*w-.02,.045,.040,{b:.004});for(const e of [-.90,.90]){k.box(white,e*w,F*.45,-.02,.06,F*.8,.04,{b:.004});foot(k,white,e*w,.22,.06,.07)}}
const wave=cutBoard(white,u=>.42+.16*sin(u*3*PI),u=>.84+.16*sin(u*3*PI))
// ---- poles ----
const L=(at:number[],c:number[]):Layout=>({at,c}),W=0xf1efe8,N=0x1f2f66,R=0xc4252b,Y=0xe6c02a,K=0x201e1e,G=0x9aa1a4,B=0x2f7fb4,O=0xd8791f,D=0x2c7a45,V=0xa8769a,T=0xb65a34,S=0x3f9fb6
export const sydney:readonly JumpSet[]=[
 {paint:[N,Y,R],poles:[L([.20,.34,.52,.70,.84,1],[Y,W,R,W,D,Y]),L([.16,.30,.50,.62,.86,1],[R,W,D,W,Y,W]),L([.24,.42,.58,.80,1],[D,Y,W,R,W])],post:N,wing:dots,fill:coins},
 {paint:[O,K,W],poles:[L([.10,.18,.30,.38,.62,.70,.82,.90,1],[O,K,W,K,O,K,W,K,O]),L([.22,.30,.44,.56,.70,.78,1],[O,W,K,O,K,W,O])],post:O,wing:zebra,fill:teeth},
 {paint:[K,W,O],poles:[L([.12,.22,.34,.44,.56,.66,.78,.88,1],[K,W,O,W,K,W,O,W,K]),L([.20,.32,.44,.56,.68,.80,1],[W,K,W,O,W,K,W])],post:K,wing:stack,fill:block},
 {paint:[T,W,T],poles:[L([.14,.28,.40,.60,.72,.86,1],[W,T,W,T,W,T,W]),L([.10,.24,.42,.58,.76,.90,1],[T,W,T,W,T,W,T])],wing:medals},
 {paint:[N,W,Y],poles:[L([.10,.18,.24,.36,.44,.56,.64,.76,.82,.90,1],[W,N,Y,W,N,W,N,W,Y,N,W]),L([.08,.16,.28,.36,.46,.54,.64,.72,.84,.92,1],[N,W,Y,W,N,W,N,W,Y,W,N])],wing:bracket,fill:gull},
 {paint:[B,Y,W],poles:[L([.12,.24,.36,.64,.76,.88,1],[W,B,Y,W,Y,B,W]),L([.18,.30,.44,.56,.70,.82,1],[B,W,Y,W,Y,W,B])],wing:wheel},
 {paint:[D,W,G],poles:[L([.12,.26,.40,.60,.74,.88,1],[D,W,D,W,D,W,D]),L([.20,.34,.66,.80,1],[W,D,W,D,W])],post:D,wing:hood,fill:fence},
 {paint:[0x5a2428,W,W],poles:[L([1],[W]),L([.06,.94,1],[0x5a2428,W,0x5a2428])],wing:wedge,fill:bowl},
 {paint:[R,W,R],poles:[L([.10,.18,.28,.36,.46,.54,.64,.72,.82,.90,1],[W,R,W,R,W,R,W,R,W,R,W]),L([.14,.24,.38,.62,.76,.86,1],[R,W,R,W,R,W,R])],post:R,wing:flames,fill:lattice},
 {paint:[N,W,R],poles:[L([1],[W])],wing:lath,fill:flag},
 {paint:[R,W,O],poles:[L([.12,.26,.40,.60,.74,.88,1],[W,R,W,O,W,R,W]),L([.10,.22,.36,.50,.64,.78,.90,1],[R,W,R,W,R,W,R,W])],wing:rays,fill:scallops},
 {paint:[S,W,S],poles:[L([.14,.28,.44,.56,.72,.86,1],[S,W,S,W,S,W,S]),L([.22,.36,.64,.78,1],[W,S,W,S,W])],post:0x3aa0b8,wing:scroll},
 {paint:[D,W,Y],poles:[L([.16,.34,.50,.66,.84,1],[W,Y,W,Y,W,Y]),L([.14,.32,.48,.64,.82,1],[D,W,D,W,D,W])],post:G,wing:taper},
 {paint:[W,B,W],poles:[L([.10,.13,.30,.33,.67,.70,.87,.90,1],[W,B,W,B,W,B,W,B,W]),L([.22,.25,.48,.52,.75,.78,1],[W,B,W,B,W,B,W])],wing:shell,fill:wave},
 {paint:[V,W,G],poles:[L([.14,.24,.38,.48,.62,.72,.86,1],[V,G,W,V,G,W,V,G]),L([.10,.24,.36,.52,.64,.78,.90,1],[G,W,V,G,W,V,G,W])],wing:waist},
 {paint:[R,W,R],poles:[L([.08,.30,.40,.62,.72,1],[R,W,R,R,W,W]),L([.16,.30,.44,.56,.70,.84,1],[W,R,W,R,W,R,W])],wing:tower,fill:swags},
 {paint:[K,W,N],poles:[L([.09,.18,.27,.36,.45,.55,.64,.73,.82,.91,1],[K,W,K,W,K,W,K,W,K,W,K]),L([.14,.28,.42,.58,.72,.86,1],[W,K,W,K,W,K,W])],wing:shield}
]

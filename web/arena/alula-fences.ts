// The fences of AlUla. No show jumping has been held in the ring of the village, so its lorry is the one that goes round the big shows
// of the country: every piece drawn after photos of the shows at Al Janadriyah near Riyadh, 2020 to 2025, and the last two in the
// ring's own black and white. The marks of sponsors are left out.
import {M,painted,type P2} from './fences-craft'
import {cos,PI,sin} from './fences-parts'
import type {Under} from './fence-kinds'
import {above,leaves} from './alula-fences-paint'
import {box,brace,foot,printed} from './real/ply'
import type {JumpSet,Side} from './real/sets'
import type {Layout} from '../poles'
const sheet=printed(27),white=painted(0xefeee8,{wear:.6}),black=painted(0x1c1d1f,{wear:.22}),yellow=painted(0xeac51c,{wear:.35,rough:.4}),sand=painted(0xdcc27a,{wear:.5}),red=painted(0xb3271f,{wear:.45}),green=painted(0x1f7a55,{wear:.45}),leek=painted(0x2c6b38,{wear:.45}),pink=painted(0xa8337f,{wear:.4}),blue=painted(0x2450b4,{wear:.35,rough:.35}),forest=painted(0x25483a,{wear:.5}),ochre=painted(0xc98a3c,{wear:.5}),brown=painted(0x6b3a2a,{wear:.65}),pale=M('wood',0xcdb083,{rough:.8,wear:.45})
const round=(cx:number,cy:number,r:number,n:number,a=0,b=2*PI):P2[]=>Array.from({length:n+(b-a<6.2?1:0)},(_,i):P2=>[cx+r*cos(a+i*(b-a)/n),cy+r*sin(a+i*(b-a)/n)])
const curve=(n:number,f:(t:number)=>P2):P2[]=>Array.from({length:n+1},(_,i)=>f(i/n))
// ---- wings ----
// A hollow pillar as wide as a door leaf, the paint of the Najd on every side.
const pillar=({k,H,left}:Side)=>{
 const a=.205,b=.655,h=H+.12,d=.30,c=(a+b)/2;k.box(white,c,h/2+.012,-d/2,b-a-.006,h-.02,d-.006,{b:.004});sheet(k,'najd',box(a,b,.012,h),a,.012,b-a,h-.012,.010,white);k.in(b+.002,0,-d/2,()=>sheet(k,'najd',box(-d/2,d/2,.012,h),-d/2,.012,.45,h-.012,.004,white),{ry:PI/2});k.in(2*c,0,-d,()=>sheet(k,'najd',box(a,b,.012,h),a,.012,b-a,h-.012,.004,white),{ry:PI})
 k.box(white,c,h+.006,-d/2+.004,b-a+.030,.020,d+.030,{b:.004});for(const x of [a+.06,b-.06])k.box(black,x,.010,-d/2,.07,.020,d+.02,{b:.002});if(left)k.box(pale,c,h+.030,-d/2,.10,.026,.09,{b:.004})
}
// Two black posts, a yellow tube that wanders between them until it has made a knot.
const tangle=({k,H,left}:Side)=>{
 for(const [x,h] of [[.245,H+.02],[.90,H-.30]] as const){k.box(black,x,h/2,0,.060,h,.060,{b:.005});foot(k,black,x,.40,.07,.075)}k.box(black,.57,.10,0,.64,.05,.045,{b:.004})
 const n=k.low?40:120,s=left?1:.94;for(let j=0;j<2;j++)k.bar(yellow,curve(n,t=>{const a=t*2*PI;return [.60*1+.33*s*sin(2*a+j*1.3)+.10*sin(5*a+j),.16+(H-.12)*(.5+.40*sin(3*a+.7+j*2.1)+.09*sin(7*a-j))] as P2}),j*.040-.010,.034,0,true)
}
// A square portal, one wide band of sand colour, deep enough to stand by itself.
const portal=({k,H,left}:Side)=>{
 const a=.205,b=.985,h=H+.06,t=.135,d=left?.20:.18;k.cut(sand,[[a,.012],[b,.012],[b,h],[a,h]],-.03,d,{b:.006,holes:[[[a+t,.10],[a+t,h-t],[b-t,h-t],[b-t,.10]]]});for(const x of [a+t/2,b-t/2])k.box(black,x,.008,-.03,.12,.016,d+.03,{b:0})
}
// A net of white laths, no field like the next one, in black posts.
const knots:P2[]=[[0,.18],[0,.62],[.22,1],[.70,1],[1,.78],[1,.36],[.68,0],[.24,0],[.30,.22],[.62,.30],[.24,.52],[.52,.60],[.78,.56],[.40,.82],[.72,.82]]
const laths=[[0,8],[7,8],[8,9],[6,9],[9,12],[5,12],[8,10],[1,10],[10,11],[11,9],[11,12],[11,13],[10,13],[2,13],[13,14],[3,14],[14,4],[14,12]] as const
const net=(k:Side['k'],m:typeof white,x0:number,w:number,y0:number,h:number,fall=0,turn=false,t=.030)=>{const p=([u,v]:P2):P2=>{const q=turn?1-u:u;return [x0+w*q,y0+(h-fall*q)*(turn?1-v:v)]};for(const [i,j] of laths)k.beam(m,p(knots[i]),p(knots[j]),.002*(i%3),t,.022,.002);k.beam(m,[x0,y0],[x0+w,y0],0,.034,.026,.003);k.beam(m,[x0,y0+h],[x0+w,y0+h-fall],0,.034,.026,.003);for(const [x,y] of [[x0,y0+h],[x0+w,y0+h-fall]])k.beam(m,[x,y0],[x,y],0,.034,.026,.003)}
const web=({k,H,left}:Side)=>{
 for(const [x,h] of [[.235,H+.03],[.695,H-.12],[1.135,H-.42]] as const){k.box(black,x,h/2,0,.052,h,.052,{b:.004});foot(k,black,x,.36,.07,.07)}net(k,white,.275,.38,.10,H-.10,.12,left);net(k,white,.735,.36,.10,H-.42,.14,!left)
}
const scarlet=({k,H,left}:Side)=>{for(const x of [.235,.905]){k.box(white,x,H/2+.01,0,.075,H-.01,.075,{b:.006});foot(k,white,x,.40,.085,.085)}net(k,red,.285,.57,.09,H-.13,0,left,.050)}
// Four half moons over each other, green and black, a small palm at the foot.
const palm=({k,H,left}:Side)=>{
 const a=.205,b=.90,h=H+.02,m=k.low?6:16;k.cut(white,[[a,.05],[b-.03,.05],[b,.12],[b,h-.13],[b-.10,h-.02],[a,h]],0,.034,{b:.004});for(const x of [a+.03,b-.05])foot(k,white,x,.36,.085,.08)
 for(let i=0;i<4;i++){const y=.10+i*(h-.34)/4,w=b-a-.05;k.cut((i+(left?0:1))%2?green:black,[...curve(m,t=>[a+.02+w*t,y+.07*t+.255*sin(PI*t**.72)] as P2),...curve(m,t=>[a+.02+w*(1-t),y+.07*(1-t)+.080*sin(PI*(1-t)**.8)] as P2)],.024,.012,{b:.003})}
 if(!left)for(let i=0;i<7;i++){const q=-1.15+i*.383;k.cut(leek,[[.98,.14],[.98+.13*sin(q)-.018*cos(q),.14+.13*cos(q)+.018*sin(q)],[.98+.21*sin(q*1.2),.14+.20*cos(q*1.2)-.03*Math.abs(q)],[.98+.13*sin(q)+.018*cos(q),.14+.13*cos(q)-.018*sin(q)]],.030,.012,{b:.002})}if(!left)k.box(leek,.98,.085,.030,.030,.13,.014,{b:.003})
}
// White discs between two posts, rings of green and pink hung over them.
const hoops=({k,H,left}:Side)=>{
 const n=k.low?18:44;for(const [x,h] of [[.240,H+.02],[.965,H-.30]] as const){k.box(white,x,h/2,0,.062,h,.062,{b:.005});foot(k,white,x,.40,.08,.08)}k.box(white,.60,.085,0,.68,.055,.05,{b:.004})
 const y=H-.30;k.cut(white,round(.60,y,.225,n),.0,.024,{b:.003});for(const [m,x,q,r] of [[leek,.80,y+.02,.215],[pink,.56,.44,.225],[leek,.87,.27,.165]] as const)k.bar(m,round(left?x:x-.03,q,r,n),.034,.036,.018,true);k.box(white,.60,y-.27,0,.68,.040,.04,{b:.003})
}
const petals=({k}:Side)=>{
 const n=k.low?14:40,o:P2[]=[[.215,.03]];o.push([1.095,.03]);for(let i=0;i<=n;i++){const x=1.095-.88*i/n;o.push([x,Math.max(.42,...leaves.map(q=>above(q,x)))+.012])}sheet(k,'leaves',o,.18,0,.95,1.226,.012,white);for(const x of [.36,.95])foot(k,white,x,.42,.095,.085);k.box(white,.655,.075,-.02,.80,.08,.05,{b:.005});brace(k,.62,.9)
}
const door=({k,H,left}:Side)=>{
 const a=.205,b=.725,h=H+.12;k.box(white,(a+b)/2,h/2+.01,-.075,b-a,h-.02,.13,{b:.005});sheet(k,'door',box(a+.004,b-.004,.02,h-.004),a+.004,.02,b-a-.008,h-.024,.010,white);k.box(white,(a+b)/2,h+.010,-.070,b-a+.05,.030,.18,{b:.005});k.rod(M('brass',0xa98748,{wear:.4}),[(a+b)/2-.034,h*.40,.030],[(a+b)/2-.034,h*.46,.030],.009,.009,6);for(const x of [a+.05,b-.05])foot(k,black,x,.36,.075,.08);if(left)k.box(black,.86,.30,-.06,.22,.56,.09,{b:.006})
}
const fret=({k,H}:Side)=>{
 const h=H+.02;k.box(black,.285,h/2+.01,-.05,.155,h-.02,.10,{b:.005});sheet(k,'stripe',box(.212,.358,.03,h-.006),.212,.03,.146,h-.036,.010,black);k.box(black,.72,(h-.10)/2+.01,-.05,.70,h-.12,.05,{b:.005});sheet(k,'fret',box(.44,.98,.40,.94),.44,.40,.54,.54,-.014,black);for(const x of [.285,1.0])foot(k,black,x,.42,.085,.085)
}
// A horse's head sawn from white board, on a white pillar.
const horse=({k,H,left}:Side)=>{
 const a=.205,b=.62,c=(a+b)/2,s=.50,p=([x,y]:P2):P2=>[c+x*s*(1),H-.17+(y+.5)*s],o:P2[]=[[-.10,.44],[-.06,.54],[-.02,.43],[.08,.40],[.20,.30],[.30,.12],[.36,-.12],[.38,-.50],[-.14,-.50],[-.10,-.28],[-.02,-.12],[-.02,-.04],[-.12,-.02],[-.22,-.10],[-.32,-.20],[-.42,-.17],[-.44,-.08],[-.36,.06],[-.26,.22],[-.18,.34]]
 k.cut(white,o.map(p),-.03,.034,{b:.004});for(let i=0;i<(k.low?0:5);i++)k.beam(brown,p([.11+i*.05,.36-i*.075]),p([.045+i*.05,.23-i*.075]),-.010,.012,.004,0);if(!k.low)k.box(black,...p([-.16,.13]),-.011,.018,.018,.004,{b:0})
 k.box(white,c,(H-.17)/2+.01,-.06,b-a,H-.19,.12,{b:.005});const n=k.low?16:36,q=round(c,H-.46,.175,n);sheet(k,'medal',q,c-.175,H-.635,.35,.35,.014,white);for(const x of [a+.05,b-.05])foot(k,white,x,.38,.085,.08);if(left){k.box(white,.80,.28,-.04,.30,.50,.06,{b:.005});k.box(ochre,.80,.44,-.006,.22,.018,.006,{b:.001})}
}
// Two peaks, the dark one tall, the orange one in front of it.
const peaks=({k,H,left}:Side)=>{
 const h=H+.14,q=left?1:.93;k.cut(forest,[[.205,.05],[.80,.05],[.76,.30],[.245,h],[.205,h-.04]],-.02,.030,{b:.004});k.cut(ochre,[[.42*q,.05],[1.04,.05],[.72*q,H-.22]],.022,.026,{b:.004});if(!k.low)k.cut(white,[[.655*q,H-.44],[.785*q,H-.40],[.72*q,H-.22]],.038,.006,{b:.001});k.box(white,.62,.045,.0,.90,.06,.13,{b:.006});for(const x of [.26,.98])foot(k,white,x,.44,.09,.09)
}
// White laths crossed in a red brown frame, the plain stock every club of the country has.
const club=({k,H,left}:Side)=>{
 const h=H-.03;for(const x of [.235,.800]){k.box(brown,x,h/2+.01,0,.070,h,.070,{b:.006});foot(k,brown,x,.42,.085,.085)}for(const y of [.11,.62,h-.04])k.box(brown,.517,y,0,.51,.065,.055,{b:.005})
 for(const [y0,y1] of [[.145,.585],[.655,h-.075]]){if(k.low){k.box(white,.517,(y0+y1)/2,0,.50,y1-y0,.010,{b:0});continue}const n=4,w=.50,x0=.267,d=y1-y0;for(let i=-n+1;i<n;i++)for(const s of [-1,1]){const u=(t:number)=>x0+w*(s>0?t:1-t),q=i/n,m=d/w*1,a=Math.max(0,q),b=Math.min(1,q+1);k.beam(white,[u(a),y0+(a-q)*d],[u(b),y0+(b-q)*d],s*.009,.026,.012,.002);void m}}if(left)k.box(white,.517,.36,.040,.24,.20,.012,{b:.003})
}
const title=({k,H}:Side)=>{
 const h=H+.03,a=.205,b=.975;k.box(black,(a+b)/2,h/2+.012,-.115,b-a,h-.02,.22,{b:.006});sheet(k,'title',box(a+.005,b-.005,.02,h-.006),a+.005,.02,b-a-.01,h-.026,.010,black);k.box(white,(a+b)/2,h+.004,-.115,b-a+.014,.018,.234,{b:.004})
}
// ---- what goes under the poles ----
// Two yellow tubes in waves, no two crests on one line.
const waves=({k,w,F}:Under)=>{const n=k.low?28:84;for(let j=0;j<2;j++)k.bar(yellow,curve(n,t=>[-w+.02+t*(2*w-.04),F-.06-j*F*.52+.040*sin(t*(j?5.6:6.2)*2*PI+j*1.7)] as P2),j*.012,.036,0);for(const e of [-.94,.94])k.box(black,e*w,F/2,-.03,.045,F-.03,.040,{b:.004});for(const e of [-.94,.94])foot(k,black,e*w,.22,.05,.07)}
// Half wheels of white board with the spokes left standing.
const wheels=({k,w,F}:Under)=>{const n=k.low?10:26,r=F-.03;for(const u of [-.52,.52]){const x=u*w*(u>0?.96:1),h:P2[][]=k.low?[]:[[.22,1.36],[1.78,2.92]].map(([a,b])=>[...round(x,.03,r*.80,8,a,b),...round(x,.03,r*.42,6,a,b).reverse()]);k.cut(white,[...round(x,.03,r,n,0,PI)],0,.028,{b:.004,holes:h});if(!k.low){k.bar(white,round(x,.03,r*.60,14,.25,PI-.25),.016,.020,.012);k.beam(white,[x,.05],[x,r],.016,.022,.012)}foot(k,white,x,.22,.05,.07)}}
const hung=({k,w,F}:Under)=>{const m=k.low?6:16;k.box(white,0,F-.10,0,2*w-.03,.19,.026,{b:.004});for(const [x,c,s] of [[-.05,black,1],[.16,green,-1]] as const)k.cut(c,[...curve(m,t=>[x*w+(t-.5)*.98,F-.15+s*.02+.125*sin(PI*t)-.05*s*t] as P2),...curve(m,t=>[x*w+(.5-t)*.98,F-.155+s*.02+.035*sin(PI*(1-t))-.05*s*(1-t)] as P2)],.018,.010,{b:.002});for(const e of [-.9,.9])foot(k,white,e*w,.22,F-.20,.07)}
// Half rings of tube in a row, green and pink by turns, the bow down.
const bows=({k,w,F}:Under)=>{const n=5,r=w/n-.015;k.box(white,0,F-.022,0,2*w-.03,.040,.045,{b:.004});for(let i=0;i<n;i++)k.bar(i%2?pink:leek,round(-w+(i+.5)*2*w/n,F-.03,Math.min(r,F-.06)*1,k.low?8:18,PI,2*PI).map(([x,y]):P2=>[-w+(i+.5)*2*w/n+(x-(-w+(i+.5)*2*w/n))*r/Math.min(r,F-.06),y]),0,.034,.018);for(const e of [-.96,.96])k.box(white,e*w,F/2,0,.04,F-.03,.04,{b:.003})}
const slats=({k,w,F}:Under)=>{for(const y of [.06,F-.04])k.box(white,0,y,-.012,2*w-.02,.055,.030,{b:.004});const n=k.low?14:27;for(let i=0;i<n;i++)k.box(i%2?white:black,-w+.05+i*(2*w-.10)/(n-1),F/2,.010,.072,F-.03,.018,{b:.002});for(const e of [-.9,.9])foot(k,white,e*w,.22,.05,.07)}
const plain=(m:typeof white,feet=white)=>({k,w,F}:Under)=>{k.box(m,0,F/2+.035,0,2*w-.03,F-.07,.030,{b:.005});for(const e of [-.88,.88])foot(k,feet,e*w,.22,.05,.07)}
const medals=({k,w,F}:Under)=>{k.box(white,0,.05,0,2*w-.03,.06,.05,{b:.004});const n=k.low?12:30,r=F/2-.03;for(const u of [-.62,.02,.60]){const x=u*w;sheet(k,'medal',round(x,F/2+.012,r,n),x-r,F/2+.012-r,2*r,2*r,.012,white)}for(const e of [-.9,.9])foot(k,white,e*w,.22,.05,.07)}
const plank=({k,w,F}:Under)=>{k.box(white,0,F/2+.02,-.075,2*w-.03,F-.03,.14,{b:.005});sheet(k,'plank',box(-w+.02,w-.02,.035,F-.004),-w+.02,F/2+.016-(2*w-.04)*.137,2*w-.04,(2*w-.04)*.274,.010,white)}
// ---- what lies on the ground ----
const basin=({k,w}:Under)=>{const n=k.low?16:36;k.turn(blue,[[.575,.010],[.590,.066],[.572,.078],[.548,.066],[.50,.014],[0,.012]],-.12*w,0,-.34,{n});k.turn(M('glaze',0x5f8fa4,{rough:.05,wear:0}),[[.540,.044],[0,.045]],-.12*w,0,-.34,{n})}
const rings=({k,w}:Under)=>{const n=k.low?14:34;for(const [u,z] of [[-.42,-.36],[.40,-.40]] as const)k.turn(blue,[[.425,.012],[.402,.050],[.375,.060],[.348,.050],[.325,.012]],u*w,0,z,{n})}
// ---- poles ----
const L=(at:number[],c:number[]):Layout=>({at,c}),W=0xf1efe8,K=0x1d1e20,Y=0xe8c222,R=0xb8281f,G=0x2c7443,B=0x2b56b4,S=0xdcc27a,P=0xa8337f,O=0xd08a34,F=0x25483a,T=0x6b3a2a,D=0xb98d52,A=0xb9bcc4,C=0x6fb4c6
const beads=(o:number)=>{const at:number[]=[],c:number[]=[];for(let i=0;i<13;i++){at.push((i+.62+.10*sin(i*2+o))/13.2,(i+1)/13.2);c.push(W,[R,Y,G,Y][(i+o)%4])}at.push(1);c.push(W);return L(at,c)}
const three=(a:number,b:number,on:number,by:number)=>{const at:number[]=[],c:number[]=[];for(const m of [.17,.49,.81])for(let i=0;i<3;i++){at.push(m-.075+i*.055,m-.050+i*.055);c.push(a,i===1&&by>=0?by:on)}at.push(1);c.push(a);void b;return L(at,c)}
export const alula:readonly JumpSet[]=[
 {paint:[W,R,G],poles:[beads(0),beads(1),beads(3)],post:false,wing:pillar},
 {paint:[K,Y,K],poles:[three(K,0,Y,-1),L([.08,.12,.16,.42,.46,.50,.80,.84,.88,1],[K,Y,K,K,Y,K,K,Y,K,K])],post:false,wing:tangle,fill:waves},
 {paint:[S,W,B],poles:[L([.16,.34,.50,.67,.84,1],[S,W,S,W,S,W]),L([.10,.40,.62,.90,1],[W,S,W,S,W])],post:0xdcc27a,wing:portal,ground:basin},
 {paint:[W,K,W],poles:[L([.05,.95,1],[Y,W,Y]),L([1],[W])],post:false,wing:web,fill:wheels},
 {paint:[W,R,Y],poles:[L([.10,.20,.33,.67,.80,.90,1],[W,R,W,O,W,R,W]),L([.07,.18,.31,.65,.79,.91,1],[W,R,W,O,W,R,W])],post:false,wing:scarlet,ground:rings},
 {paint:[W,G,K],poles:[three(W,0,0x1f7a55,K),three(W,0,K,0x1f7a55)],wing:palm,fill:hung},
 {paint:[W,G,P],poles:[L([.05,.13,.22,.31,.40,.50,.59,.70,.80,.90,1],[G,W,P,W,G,W,P,W,G,W,P]),L([.08,.18,.26,.38,.46,.58,.67,.78,.87,.95,1],[W,P,W,G,W,P,W,G,W,P,W])],post:false,wing:hoops,fill:bows},
 {paint:[W,Y,C],poles:[L([.12,.18,.24,.30,.70,.76,.82,.88,1],[W,Y,W,C,W,C,W,Y,W]),L([.10,.16,.22,.28,.72,.78,.84,.90,1],[W,A,W,C,W,Y,W,A,W])],wing:petals},
 {paint:[W,B,K],poles:[L([.12,.22,.50,.60,.88,1],[B,W,B,W,B,W]),L([1],[W])],post:false,wing:door,fill:slats},
 {paint:[K,D,K],poles:[L([.26,.31,.36,.41,.46,.51,.56,.61,1],[K,D,K,D,K,D,K,D,K]),L([.24,.30,.35,.40,.45,.50,.55,.60,1],[K,D,K,D,K,D,K,D,K])],post:false,wing:fret,fill:plain(black,black)},
 {paint:[W,G,D],poles:[L([.08,.12,.45,.55,.88,.92,1],[W,D,W,G,W,D,W]),L([.06,.12,.44,.56,.86,.92,1],[W,G,W,D,W,G,W])],post:false,wing:horse,fill:medals},
 {paint:[W,F,O],poles:[L([.14,.30,.44,.58,.72,.86,1],[W,F,W,O,W,F,W]),L([.12,.26,.42,.57,.71,.88,1],[W,O,W,F,W,O,W])],wing:peaks},
 {paint:[T,W,T],poles:[L([.10,.20,.31,.41,.52,.62,.72,.83,.92,1],[T,W,T,W,T,W,T,W,T,W]),L([.09,.21,.30,.42,.50,.61,.73,.82,.93,1],[W,T,W,T,W,T,W,T,W,T])],post:false,wing:club},
 {paint:[K,W,K],poles:[L([.13,.26,.40,.60,.74,.87,1],[K,W,K,W,K,W,K]),L([.13,.27,.39,.61,.74,.86,1],[W,K,W,K,W,K,W])],wing:title,fill:plank}
]

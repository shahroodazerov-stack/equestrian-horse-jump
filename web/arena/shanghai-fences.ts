// The fences of the centre in Shanghai as they stood in May 2024 and 2025, drawn after close-ups: sheets of plywood in the colours
// of the show, the doors of a lane house, turned red posts, six green drums. What carried the mark of a sponsor is plain here.
import {M,painted,type Craft,type Mat,type P2} from './fences-craft'
import {pic} from './fences-paint'
import {arc,cos,min,PI,sin} from './fences-parts'
import type {Under} from './fence-kinds'
import {box,brace,foot,picture,printed,tray} from './real/ply'
import type {JumpSet,Side} from './real/sets'
import type {Layout} from '../poles'
const sheet=printed(24),white=painted(0xf3f3ef,{wear:.45}),grey=painted(0x8f979c,{wear:.4}),red=painted(0xcf2126,{wear:.4}),navy=painted(0x222a3b,{rough:.36,wear:.35}),ink=painted(0x1f3566,{wear:.4}),alu=M('zinc',0xb9c0c4,{rough:.32,metal:.8,wear:.2})
// A white frame round a sheet.
const framed=(k:Craft,name:string,x0:number,x1:number,y0:number,y1:number,m:Mat=white,t=.028)=>{sheet(k,name,box(x0,x1,y0,y1),x0,y0,x1-x0,y1-y0,.012);for(const x of [x0,x1])k.box(m,x,(y0+y1)/2,0,t,y1-y0+t,.045,{b:.004});for(const y of [y0,y1])k.box(m,(x0+x1)/2,y,0,x1-x0+t,t,.045,{b:.004})}
// ---- wings ----
const luck=({k,H}:Side)=>{framed(k,'luck',.215,.915,.075,H-.03);for(const x of [.27,.86])foot(k,white,x,.34,.07,.085);brace(k,.56,.9)}
const slice=({k,H}:Side)=>{framed(k,'slice',.215,.875,.09,H-.02,white,.05);for(const x of [.27,.82])foot(k,white,x,.36);brace(k,.55,.85)}
// A horse, sawn from one board: chest and neck in dark blue, the head and the wind in the mane white.
const horse=({k,H}:Side)=>{
 const s=(H+.10)/1.52,p=(o:readonly P2[]):P2[]=>o.map(([x,y])=>[x,y*s]),n=k.low?4:9
 const body:P2[]=[[.20,.10],[.70,.10],[.66,.22],[.71,.36],[.83,.52],[.93,.68],[.955,.82],[.90,.94],[.78,1.02],[.60,1.03],[.42,1.0],[.20,1.0]]
 k.cut(navy,p(body),0,.030,{b:.004});const [a,b,c,d]=picture(k,24,'navy');k.raw({...M('paint',0xffffff,{rough:.46,wear:.3}),art:pic(24,'navy')},[[.30,.62],[.84,.62],[.84,.89],[.30,.89]].flatMap(([x,y])=>[x,y*s,.0175]),[0,0,1,0,0,1,0,0,1,0,0,1],[0,1,2,0,2,3],[a,b,c,b,c,d,a,d])
 // Head and mane: the outline of an animal that looks away from the fence.
 const head:P2[]=[[.40,1.0],[.60,1.03],[.80,1.01],[.90,.95],[.93,1.03],[.96,1.10],[1.02,1.15],[1.055,1.20],[1.05,1.245],[1.0,1.265],[.955,1.31],[.93,1.37],[.92,1.42],[.895,1.47],[.885,1.415],[.84,1.40],[.72,1.39],[.56,1.37],[.40,1.35]]
 k.cut(white,p(head),.004,.030,{b:.004});for(let i=0;i<n;i++){const y=1.035+i*.31/n,l=.30+.10*sin(i*1.7);k.bar(navy,p([[.40,y],[.40+l*.5,y+.012],[.40+l,y+.035]]),.021,.016*(1-i*.03),.006)}
 k.cut(white,p([[.20,1.0],[.42,1.0],[.42,1.36],[.33,1.375],[.20,1.33]]),.002,.030,{b:.004});for(let i=0;i<n;i++){const y=1.03+i*.29/n;k.bar(navy,p([[.20,y-.006],[.31,y-.004],[.42,y]]),.019,.018*(1-i*.03),.006)}k.ball(navy,.955,1.285*s,.02,[.010,.012,.006],8)
 k.box(ink,.42,.055,0,.50,.05,.07,{b:.006});for(const x of [.25,.62])foot(k,ink,x,.36,.085,.06);brace(k,.42,.7)
}
// A gate of the old lanes in half its size: brick, grey stone, a door of black planks, a blind arch, a white gable.
const brickred=painted(0x9c2328,{wear:.6}),stone=painted(0x8c8e8f,{wear:.6}),cream=painted(0xefe6cb,{wear:.55})
const lane=({k,H}:Side)=>{
 const x0=.20,x1=.96,y1=H-.20,cx=(x0+x1)/2;k.box(brickred,cx,y1/2+.03,-.075,x1-x0,y1-.03,.145,{b:.004});sheet(k,'door',box(x0,x1,.03,y1),x0,.03,x1-x0,y1-.03,.012,brickred)
 for(const x of [x0+.055,x1-.055]){k.box(brickred,x,y1*.5+.05,.026,.105,y1*.72,.030,{b:.005});k.box(stone,x,.12,.030,.125,.18,.042,{b:.006});k.box(brickred,x,y1*.88,.030,.13,.055,.045,{b:.006});for(const e of [0,1])k.box(cream,x,y1*(.79-.09*e),.044,.055,.036,.008,{b:.002})}
 // A cornice, over it the gable with two steps.
 k.box(brickred,cx,y1+.012,-.03,x1-x0+.10,.045,.25,{b:.008});const g:P2[]=[[x0-.01,y1+.03],[x1+.01,y1+.03],[x1+.01,y1+.10],[x1-.05,y1+.12],[x1-.09,y1+.18],[x0+.09,y1+.18],[x0+.05,y1+.12],[x0-.01,y1+.10]];k.cut(cream,g,-.03,.10,{b:.006});k.box(brickred,cx,y1+.195,-.03,x1-x0-.14,.036,.15,{b:.006})
 for(const e of [-1,1])k.box(brickred,cx+e*(x1-x0)*.47,y1+.115,-.03,.09,.03,.13,{b:.005});for(const x of [x0+.10,x1-.10]){foot(k,stone,x,.30,.05,.10,-.05);k.box(alu,x,.16,.06,.03,.16,.02,{b:.003})}
}
const pillar=({k,H}:Side)=>{sheet(k,'pillarL',box(.21,.37,.07,H-.02),.21,.07,.16,H-.09,.026);k.box(white,.29,H/2+.02,-.03,.17,H-.08,.10,{b:.004});k.box(white,.29,H-.005,-.01,.20,.03,.15,{b:.005});foot(k,white,.29,.40,.08,.12)}
// A disc on a red post and a blue stay that swings down to the foot.
const seal=({k,H}:Side)=>{
 const r=.265,cx=.49,cy=H-.27,n=k.low?16:36;sheet(k,'seal',Array.from({length:n},(_,i):P2=>[cx+r*cos(i*2*PI/n),cy+r*sin(i*2*PI/n)]),cx-r,cy-r,2*r,2*r,.012,red);k.box(red,.215,cy,0,.05,.5,.05,{b:.004})
 const m=k.low?6:14,o:P2[]=[...Array.from({length:m+1},(_,i):P2=>{const t=i/m;return [.94-.60*t**.75,.62-.52*t**1.7+.0]}),...Array.from({length:m+1},(_,i):P2=>{const t=1-i/m;return [.98-.42*t**1.5,.70-.60*t]})];k.cut(painted(0x3f74bd,{wear:.4}),o,0,.028,{b:.004})
 k.box(red,.60,.075,0,.86,.06,.075,{b:.006});for(const x of [.24,.98])foot(k,red,x,.34,.085,.07)
}
// A dial as large as a cartwheel in a case of dull metal, on a panel that is nearly black.
const dial=({k,H,left}:Side)=>{
 const x0=.215,x1=.825,cx=.535,cy=H*.56,r=.315,n=k.low?20:44;k.cut(navy,box(x0,x1,.09,H+.06),0,.045,{b:.005});for(const x of [x0,x1])k.box(ink,x,H/2+.08,.0,.022,H-.02,.062,{b:.003})
 k.turn(alu,[[r+.045,-.02],[r+.050,.05],[r+.030,.085],[r,.090],[r-.004,.070]],cx,cy,.02,{n,rx:PI/2});sheet(k,'dial',Array.from({length:n},(_,i):P2=>[cx+(r-.002)*cos(i*2*PI/n),cy+(r-.002)*sin(i*2*PI/n)]),cx-r,cy-r,2*r,2*r,.092,alu)
 k.turn(alu,[[0,-.03],[.034,-.03],[.034,.03],[0,.03]],cx+(left?1:-1)*(r+.075),cy,.05,{n:14,rz:PI/2});for(const e of [-1,1])for(const f of [-1,1])k.box(alu,cx+e*.15,cy+f*(r+.05),.045,.07,.12,.05,{b:.012,rz:-e*f*.22})
 k.box(white,cx,.07,0,x1-x0+.10,.05,.08,{b:.005});for(const x of [x0+.03,x1-.03])foot(k,white,x,.44,.085,.075);brace(k,cx,.9)
}
// Two posts turned like the legs of an old table, joined by lattice.
const lacquer=painted(0x8f1c1f,{rough:.28,wear:.5})
const legs=({k,H,left}:Side)=>{
 for(const [x,h] of [[.30,H-.02],[.88,left?H-.16:H-.10]] as const){k.turn(lacquer,[[.075,.07],[.075,.12],[.05,.15],[.062,.30],[.085,.44],[.062,.60],[.040,.66],[.058,.72],[.058,.77],[.044,.82],[.060,h*.72],[.078,h*.80],[.058,h*.88],[.040,h*.92],[.075,h*.95],[.075,h*.98],[.03,h],[0,h+.012]],x,0,0,{n:k.low?8:18});for(const y of [.135,.69,h*.905])k.turn(white,[[.060,y],[.064,y+.012],[.060,y+.024]],x,0,0,{n:k.low?8:18});foot(k,lacquer,x,.30,.075,.10)}
 for(const y of [.24,.62,H*.72])k.box(lacquer,.59,y,0,.50,.040,.034,{b:.004});for(let i=0;i<4;i++)k.box(lacquer,.42+i*.113,.43,0,.022,.36,.026,{b:.003});for(const e of [-1,1])k.beam(lacquer,[.59-e*.17,.64],[.59+e*.17,H*.71],e*.006,.026,.022)
}
const orange=painted(0xe4611c,{wear:.45})
const aitch=({k,H,left}:Side)=>{const h=left?H-.34:H-.30;for(const [x,q] of [[.27,H-.02],[.86,h]] as const){k.box(orange,x,q/2+.03,0,.15,q-.06,.05,{b:.006});k.box(white,x,q-.10,.027,.15,.022,.004,{b:0});foot(k,white,x,.36)}k.box(orange,.565,H*.44,0,.46,.17,.045,{b:.006});k.box(white,.565,H*.44-.105,0,.46,.014,.05,{b:0})}
// A white frame one can look through, with a cap of dark green like the lid of a drum.
const green=painted(0x14563a,{rough:.36,wear:.45})
const lid=({k,H}:Side)=>{const x0=.24,x1=.90;for(const x of [x0,x1,(x0+x1)/2])k.box(white,x,H/2-.02,0,x===x0||x===x1?.06:.035,H-.12,.05,{b:.005});for(const y of [.14,H*.55,H-.13])k.box(white,(x0+x1)/2,y,0,x1-x0,.05,.045,{b:.004});const o:P2[]=[[x0-.10,H-.10],[x1+.10,H-.10],...arc((x0+x1)/2,H-.10,(x1-x0)/2+.10,.17,0,PI,k.low?7:16).slice(1,-1)];k.cut(green,o,.0,.12,{b:.010});for(const x of [x0+.02,x1-.02])foot(k,white,x,.40)}
// Stained boards round a grey window with an arch, bars across.
const walnut=M('oak',0x55301f,{rough:.5,wear:.45})
const window=({k,H}:Side)=>{
 const x0=.21,x1=.80,cx=(x0+x1)/2,r=.155,y=H-.36;for(const x of [x0+.04,x1-.04])k.box(walnut,x,H/2+.03,0,.085,H-.05,.055,{b:.006});for(const q of [.10,H-.05])k.box(walnut,cx,q,0,x1-x0,.095,.055,{b:.006})
 k.cut(grey,[[x0+.08,.14],[cx-r,.14],[cx-r,y],...arc(cx,y,r,r,PI,0,k.low?6:14).slice(1,-1),[cx+r,y],[cx+r,.14],[x1-.08,.14],[x1-.08,H-.09],[x0+.08,H-.09]],0,.028,{b:.003});for(const q of [.30,.50,.70,.90,1.08])if(q<y+.06)k.box(painted(0xd6dadb),cx,q,0,.34,.05,.03,{b:.004});for(const x of [x0+.05,x1-.05])foot(k,walnut,x,.40,.085,.09)
}
const fret=({k,H}:Side)=>{framed(k,'fret',.215,.735,.10,H-.02,painted(0xf0ead8,{wear:.5}),.040);for(const x of [.26,.69])foot(k,painted(0x2a2622),x,.40,.08,.08);brace(k,.47,.8)}
// ---- what goes under the poles ----
const plank=({k,w,F}:Under)=>{sheet(k,'plank',box(-w+.02,w-.02,.05,F),-w+.02,.05,2*w-.04,F-.05,.012,red);for(const y of [.045,F])k.box(white,0,y,0,2*w-.02,.022,.04,{b:.003});for(const e of [-.8,0,.8])foot(k,white,e*w,.20,.05,.06)}
const wall=({k,w,F}:Under)=>{sheet(k,'city',box(-w+.01,w-.01,.055,F),-w+.01,.055,2*w-.02,F-.055,.014,white);k.box(white,0,.045,0,2*w,.03,.05,{b:.003});for(let i=0;i<4;i++)k.box(M('wood',0xb79c74,{rough:.85}),-w*.82+i*w*.547,F*.5,-.03,.045,F-.12,.03,{b:.003});for(const e of [-.82,-.27,.27,.82])foot(k,white,e*w,.30,.06,.06)}
// The sagging plank hangs in cups by its two ends, with nothing under it.
const stars=({k,w,F}:Under)=>{const n=k.low?6:14,t=.235,dip=(u:number)=>.105*(1-Math.abs(u))-.035*sin(PI*min(1,Math.abs(u))),top=(u:number)=>F-.01-dip(u)*.0-(Math.abs(u)<.2?(1-Math.abs(u)/.2)*.03:0),o:P2[]=[...Array.from({length:n+1},(_,i):P2=>{const u=i/n*2-1;return [u*w,top(u)-t+.02*cos(u*PI)-(Math.abs(u)<.33?(1-Math.abs(u)/.33)*.09:0)]}),...Array.from({length:n+1},(_,i):P2=>{const u=1-i/n*2;return [u*w,top(u)]})],y0=F-.01-t-.13;sheet(k,'stars',o,-w,y0,2*w,F-.01-y0,.010,red);for(const e of [-1,1])k.box(alu,e*(w-.02),F-.10,0,.03,.10,.06,{b:.003})}
const slant=({k,w,F}:Under)=>{k.box(white,0,F/2+.015,0,2*w,F-.03,.030,{b:.004});const n=11;for(let i=0;i<n;i++){const x=-w+.16+i*(2*w-.32)/(n-1);k.cut(lacquer,[[x-.075,.05],[x-.015,.05],[x+.075,F-.03],[x+.015,F-.03]],.0165,.005,{b:0})}for(const y of [.02,F])k.box(lacquer,0,y,0,2*w,.024,.045,{b:.003});for(const e of [-.86,0,.86])foot(k,lacquer,e*w,.18,.045,.06)}
// Six half drums of sheet, not one of them in line with the next.
const drums=({k,w,F,r}:Under)=>{const n=6,s=2*w/n;for(let i=0;i<n;i++){const x=-w+s*(i+.5)+.02*(r()-.5),q=min(s*.42,.2),z=.02*(r()-.5);k.in(x,0,z,()=>{const o:P2[]=[[-q,.02],[q,.02],[q,F-q*.9],...arc(0,F-q*.9,q,q*.9,0,PI,k.low?6:12).slice(1,-1),[-q,F-q*.9]];k.cut(green,o,0,.24,{b:.012});k.bar(white,[[-q+.02,.03],[-q+.02,F-q*.9],...arc(0,F-q*.9,q-.02,q*.9-.02,PI,0,k.low?6:12),[q-.02,.03]],.122,.016,.006)},{ry:.10*(r()-.5)})}k.box(white,0,.018,0,2*w,.03,.16,{b:.004})}
// ---- poles ----
const L=(at:number[],c:number[]):Layout=>({at,c}),W=0xf5f4ee,N=0x1d2c55,R=0xd0202a,Y=0xf0bd2e,K=0x1c1a1a,G=0x9aa1a6,B=0x2f63b8,C=0xefe2bf,V=0x7c1f2b,O=0xe4611c,D=0x14563a,Q=0x5a3323
export const shanghai:readonly JumpSet[]=[
 {paint:[R,Y,W],poles:[L([.10,.16,.24,.30,.68,.74,.82,.88,1],[R,Y,K,Y,R,Y,K,Y,R]),L([.20,.27,.35,.42,.60,.67,.75,.82,1],[R,Y,K,Y,R,Y,K,Y,R])],wing:luck,fill:plank},
 {paint:[N,W,G],poles:[L([.12,.17,.19,.24,.26,.31,.60,.65,.67,.72,.74,.79,1],[N,W,G,W,G,W,N,W,G,W,G,W,N]),L([.20,.25,.27,.32,.68,.73,.75,.80,1],[N,W,G,W,N,W,G,W,N])],post:N,wing:horse},
 {paint:[0x4d8fd0,W,0x1c5fb4],poles:[L([.14,.30,.44,.56,.70,.86,1],[W,0x4d8fd0,W,0x1c5fb4,W,0x4d8fd0,W]),L([.30,.44,.56,.70,1],[W,0x4d8fd0,W,0x4d8fd0,W])],wing:slice},
 {paint:[V,C,V],poles:[L([.07,.15,.24,.32,.41,.50,.59,.68,.76,.85,.93,1],[V,C,V,C,V,C,V,C,V,C,V,C]),L([1],[C]),L([.12,.24,.38,.50,.62,.76,.88,1],[C,V,C,V,C,V,C,V])],post:0xb9bdbf,wing:lane},
 {paint:[0x1f7fc4,W,W],poles:[L([1],[W])],wing:pillar,fill:wall},
 {paint:[R,B,W],poles:[L([.24,.30,.34,.38,.44,.62,.68,.72,.76,.82,1],[B,W,R,W,B,W,B,W,R,W,B]),L([.18,.24,.28,.32,.38,.70,.76,.80,.84,.90,1],[W,B,W,R,W,B,W,R,W,B,W])],post:R,wing:seal,fill:stars},
 {paint:[0x222a3b,W,G],poles:[L([.14,.20,.26,.32,.38,.62,.68,.74,.80,.86,1],[W,0x27324a,G,0x27324a,W,0x27324a,W,0x27324a,G,0x27324a,W]),L([.24,.32,.40,.60,.68,.76,1],[W,0x27324a,G,W,G,0x27324a,W])],post:N,wing:dial,ground:({k,w})=>tray(k,w-.10,.40,-.34,0x1d47c4)},
 {paint:[0x8f1c1f,W,0x8f1c1f],poles:[L([.10,.20,.30,.40,.60,.70,.80,.90,1],[0x9c2024,W,0x9c2024,W,0x9c2024,W,0x9c2024,W,0x9c2024]),L([.16,.34,.42,.58,.66,.84,1],[W,0x9c2024,W,0x9c2024,W,0x9c2024,W])],wing:legs,fill:slant},
 {paint:[O,W,O],poles:[L([.16,.30,.70,.84,1],[O,W,O,W,O]),L([1],[W]),L([.30,.42,.58,.70,1],[W,O,W,O,W])],wing:aitch},
 {paint:[D,W,D],poles:[L([.10,.20,.30,.40,.50,.60,.70,.80,.90,1],[D,W,D,W,D,W,D,W,D,W]),L([.12,.28,.42,.58,.72,.88,1],[W,D,W,D,W,D,W])],wing:lid,fill:drums},
 {paint:[Q,W,G],poles:[L([.16,.27,.33,.44,.62,.73,.79,.90,1],[W,Q,G,Q,W,Q,G,Q,W]),L([.08,.19,.25,.36,.54,.65,.71,.82,1],[W,Q,W,G,W,Q,W,G,W])],post:Q,wing:window},
 {paint:[K,W,Y],poles:[L([.20,.26,.34,.40,.60,.66,.74,.80,1],[W,Y,K,Y,W,Y,K,Y,W]),L([.10,.16,.24,.30,.70,.76,.84,.90,1],[W,K,Y,K,W,K,Y,K,W])],wing:fret}
]

// The fences of a tour that carries them from town to town: flat printed boards on white frames, a dial, letters
// one above the other, palms sawn from sheet, and white poles with a few short bands of colour. Which show wears
// them stands in `shows`. A wing is drawn like all others outwards from the inner edge of the jump (fences-parts.ts):
// the upright with the cups takes the first .23 m, the wing stands from .26 to 1.2, its front looks to +z.
// `mir` is true for the wing on the other hand, whose print has to be laid the other way round.
import {gilt,M,painted,type Craft,type Mat,type P2} from '../fences-craft'
import {arc,cos,CX,PI,sin,steel,type Job} from '../fences-parts'
import {pic} from '../fences-paint'
import type {Design} from '../fence-style'
import type {Tones} from '../fence-posts'
import {B,curve,faces,G,look,N,net,O,plate,print,R,rounded,rubber,sole,V,W,white,whole,Y,Z,K,type Fill,type Look,type Wing} from './jump-kit'
import {watch} from './jumps-polo'
import {pinar} from './jumps-vejer'
import {harbour,seahorse} from './jumps-monaco'
import {beach} from './jumps-tropez'

// A slab as thick as a hand with a dial on it: hands and hours on one wing, the mark of the firm on the other.
const dial=(paint:number):Wing=>({k,H},mir,site)=>{
 const top=H-.02,m=painted(paint,{rough:.30,wear:.3}),x0=.27,x1=1.23,cx=(x0+x1)/2,r=.40,y=.62;sole(k,x0,x1,m);k.cut(m,rounded(x0,x1,.055,top,.11,[false,false,true,true]),0,.13,{b:.012})
 const name=mir?'ring':'dial';faces(k,print(site,name,mir),cx,y,.86,.86,.13);faces(k,print(site,'name',mir,[.05,.32,.95,.68]),cx,top-.24,.72,.27,.13)
 if(!mir)for(const s of [0,PI])k.in(0,0,0,()=>k.turn(steel,[[r*.90,0],[r*1.02,.004],[r*1.04,.022],[r*.98,.034],[r*.905,.026],[r*.895,.006]],s?-cx:cx,y,.066,{n:36,rx:PI/2}),{ry:s})
 if(!mir)k.turn(steel,[[.030,0],[.034,.012],[.034,.046],[.026,.056],[0,.058]],x1-.02,y,0,{n:12,rz:-PI/2})
}
const board=(name:string,x0:number,x1:number,d=.06):Wing=>({k,H},mir,site)=>{sole(k,x0,x1);k.box(white,(x0+x1)/2,(H+.05)/2,0,x1-x0,H-.05,d,{b:.008});faces(k,print(site,name,mir),(x0+x1)/2,(H+.05)/2,x1-x0-.02,H-.07,d)}
// A ladder of letters in a deep white frame that leans a little on its back leg.
const letters:Wing=({k,H},mir,site)=>{
 const x0=.27,x1=.76,t=.075,top=H+.03;for(const x of [x0+t/2,x1-t/2])k.box(white,x,(top+.05)/2,0,t,top-.05,.17,{b:.008});k.box(white,(x0+x1)/2,top-t/2,0,x1-x0-2*t,t,.17,{b:.008});k.box(white,(x0+x1)/2,.12,0,x1-x0-2*t,.14,.17,{b:.008})
 k.box(white,(x0+x1)/2,(top+.12)/2,0,x1-x0-2*t,top-.30,.05);faces(k,print(site,'letters',mir,[.02,.02,.98,.98]),(x0+x1)/2,(top+.12)/2,x1-x0-2*t,top-.30,.05);k.box(white,(x0+x1)/2,.03,0,x1-x0+.10,.05,.66,{b:.010})
 for(const e of [-1,1])k.box(rubber,(x0+x1)/2,.006,e*.28,x1-x0+.04,.012,.08,{b:0})
}
// Cut at a slant, with a red foot that is folded over it and riveted.
const slant=(accent:number):Wing=>({k,H},mir,site)=>{
 const m=painted(accent,{rough:.34,wear:.4}),h=H-.02,lean=.02;k.in(0,0,0,()=>{
  k.cut(white,[[.27,.06],[.27,h-.12],[.47,h],[1.14,h*.60],[.98,.06]],0,.07,{b:.006});faces(k,print(site,'mark',mir,[.04,.08,.96,.92]),.62,h*.60,.56,.50,.07)
  for(const e of [-1,1])k.cut(m,[[.27,.03],[.27,.42],[1.06,.86],[1.22,.80],[1.02,.03]],e*.045,.012,{b:.002,holes:[[[.50,.20],[.86,.20],[.94,.52]]]});for(const [x,y] of [[.34,.10],[.34,.34],[.60,.10],[.96,.10],[1.08,.76]] as const)k.in(x,y,.052,()=>k.turn(steel,[[.014,0],[.012,.006],[0,.008]],0,0,0,{n:7}),{rx:PI/2})
 },{rz:lean});sole(k,.27,1.10,m)
}
// A round shield on a white plate, the crown sawn out above it.
const shield:Wing=({k,H},mir,site)=>{
 const cx=.76,r=.49,y=H*.60;sole(k,.32,1.20);k.cut(white,[[cx-.40,.05],[cx+.40,.05],[cx+.36,y-r*.72],...arc(cx,y,r,r,-.62,PI+.62,26),[cx-.36,y-r*.72]],0,.06,{b:.006});faces(k,print(site,'crest',mir),cx,y-.02,.70,1.05,.06)
 const au=gilt({wear:.2}),t=y+r-.02;k.cut(au,[[cx-.15,t],[cx+.15,t],[cx+.20,t+.15],[cx+.09,t+.09],[cx,t+.19],[cx-.09,t+.09],[cx-.20,t+.15]],0,.05,{b:.004});for(const [u,v] of [[-.20,.165],[0,.205],[.20,.165]] as const)k.ball(au,cx+u,t+v,0,.018,8)
}
// Two palms sawn from white sheet and painted by hand on both sides. A finger of white is left round every frond, one half of it is
// lighter than the other, and on the post beside them a few fronds are painted as well.
const palms=(leaf:number,rib:number):Wing=>({k,H},mir)=>{
 const g=painted(leaf,{rough:.45,wear:.3}),d=painted(rib,{rough:.45,wear:.3}),pale=painted(0xdfeec2,{rough:.5,wear:.2}),bark=painted(0xa9803a,{rough:.5,wear:.3});sole(k,.27,1.20);k.box(white,.37,(H+.05)/2,0,.20,H-.05,.05,{b:.008});k.box(white,.76,.115,0,.62,.12,.035,{b:.006})
 // A frond from its root at x, y: the way it points, how long and how wide it is, and how far it hangs.
 const frond=(x:number,y:number,a:number,L:number,W:number,z:number,edge:boolean)=>{
  const s=cos(a)<0?-1:1,at=(t:number,o:number):P2=>{const u=L*t,q=-.40*L*t*t*Math.abs(cos(a))+o;return [x+u*cos(a)-q*sin(a)*s,y+u*sin(a)+q*Math.abs(cos(a))]},wide=(t:number)=>W*sin(PI*Math.min(1,.10+.90*t))**.62
  const side=(o:number,m:number,cut:number,n=k.low?4:8):P2[]=>Array.from({length:n+1},(_,i)=>{const t=Math.min(1,i/n);return at(t,o*(wide(t)*m-(i%2&&i<n?cut:0)))})
  const put=(m:Mat,p:P2[],w:number)=>k.cut(m,s<0?p.reverse():p,z,w,{b:0})
  if(edge)put(white,[...side(-1,1,0).map(([u,v],i,l):P2=>i?[u+(i===l.length-1?.022*cos(a):0),v-.018]:[u,v-.012]),...side(1,1,0).reverse().map(([u,v]):P2=>[u,v+.018])],.018)
  put(g,[at(0,0),...side(1,1,.010).slice(1),at(1,0)],.024);put(d,[...side(-1,1,.012),at(1,0),at(0,0)],.024);k.bar(pale,[at(.05,0),at(.4,0),at(.75,0),at(.97,0)],z,.008,.030)
 }
 const stem=(x0:number,x1:number,h:number,z:number)=>{const p=Array.from({length:7},(_,i):P2=>{const t=i/6;return [x0+(x1-x0)*t*t,.05+(h-.05)*t]});k.bar(white,p,z,.074,.018);k.bar(bark,p,z,.040,.024);for(let i=1;i<9;i++){const t=i/9;k.box(d,x0+(x1-x0)*t*t,.05+(h-.05)*t,z,.036,.007,.026,{b:0})}}
 for(const [x0,x,h,s,z] of mir?[[.72,.66,H-.36,1,.018],[.84,.97,H-.74,.92,-.014]] as const:[[.66,.62,H-.62,.94,-.014],[.80,.93,H-.34,1,.018]] as const){
  stem(x0,x,h,z-.004);for(const [a,l,w] of [[-1.02,.44,.066],[4.10,.42,.064],[-.38,.40,.072],[3.50,.42,.070],[.22,.38,.078],[2.86,.40,.078],[.86,.40,.076],[2.24,.38,.074],[1.54,.40,.070]] as const)frond(x,h,a,l*s,w*s,z,true)
 }
 for(const [y,a,l] of [[.24,1.25,.26],[.42,1.9,.24],[.60,1.2,.22],[.30,2.2,.18]] as const)frond(.385,y,a,l,.034,.0135,false)
}
// Rows of small arches, sawn from one board.
const arcade=(c:number):Wing=>({k,H})=>{
 const m=painted(c,{rough:.40,wear:.45}),x0=.28,x1=1.22,h=H-.18,n=3,w=(x1-x0-.10)/n,holes:P2[][]=[];sole(k,x0,x1,m)
 for(let j=0;j<3;j++)for(let i=0;i<n;i++){const a=x0+.05+w*i+.035,b=a+w-.07,y=.16+j*(h-.20)/3,s=(h-.20)/3-.16;holes.push([[a,y],[b,y],...arc((a+b)/2,y+s,(b-a)/2,(b-a)/2*.9,0,PI,8)])}
 k.cut(m,[[x0,.055],[x1,.055],[x1,h-.10],...arc(x1-.16,h-.10,.16,.10,0,PI/2,4).slice(1),[x0,h]],0,.055,{b:.005,holes})
}
// A white frame with quarter hoops in every paint of the shed.
const hoops=(list:readonly number[]):Wing=>({k,H})=>{
 const x0=.28,x1=1.16,h=H-.10;sole(k,x0,x1);for(const x of [x0+.03,x1-.03])k.box(white,x,(h+.05)/2,0,.06,h-.05,.06,{b:.006});for(const y of [.10,h-.03])k.box(white,(x0+x1)/2,y,0,x1-x0-.12,.06,.05,{b:.006})
 list.forEach((c,i)=>{const r=.78-i*.13;k.bar(painted(c,{rough:.4,wear:.4}),arc(x0+.06,.13,r,r*1.62*(h-.2)/1.35,0,PI/2,10),0,.085,.024)})
}
// A frame with a branch sawn out of its board: a stem, and leaves on both sides that grow smaller towards the top.
const branch=(c:number):Wing=>({k,H})=>{
 const m=painted(c,{rough:.38,wear:.45}),x0=.27,x1=1.17,h=H-.05,cx=(x0+x1)/2,holes:P2[][]=[],n=k.low?4:6,leaf=(x:number,y:number,a:number,l:number,w:number)=>holes.push(Array.from({length:10},(_,i)=>{const t=i<5?i/5:1-(i-5)/5,o=(i<5?1:-1)*w*sin(PI*t)**.8,u=l*t;return [x+u*cos(a)-o*sin(a),y+u*sin(a)+o*cos(a)] as P2}))
 for(let i=0;i<n;i++){const y=.17+(h-.34)*i/n,l=.36-.022*i;for(const e of [-1,1])leaf(cx+e*.045,y+(e>0?.05:0),e>0?.62:PI-.62,l,.056)}leaf(cx,h-.24,PI/2,.17,.05)
 sole(k,x0,x1,m);k.cut(m,rounded(x0,x1,.055,h,.09,[false,false,true,true]),0,.05,{b:.004,holes});for(const x of [x0+.02,x1-.02])k.box(m,x,h/2,0,.05,h,.075,{b:.006})
}
// White, drawn in at the waist, with the mark of the boatyard on a navy disc and its name above and below.
const waist=(c:number,watch=false):Wing=>({k,H},mir,site)=>{
 const x0=.28,x1=1.18,cx=(x0+x1)/2,h=H-.03,y=.05+(h-.05)*.5,r=.31,q=painted(c,{rough:.34,wear:.3});sole(k,x0,x1)
 k.cut(white,[[x0,.05],[x1,.05],[x1,.30],...arc(x1+.16,y,.30,(h-.05)*.5-.25,-PI/2,-3*PI/2,8),[x1,h-.25],[x1,h],[x0,h],[x0,h-.25],...arc(x0-.16,y,.30,(h-.05)*.5-.25,PI/2,-PI/2,8),[x0,.30]],0,.07,{b:.006})
 for(const [a,b] of [[.06,.28],[h-.24,h-.02]] as const){k.box(q,cx,(a+b)/2,0,x1-x0-.02,b-a,.074,{b:.004});faces(k,print(site,'name',mir,[.05,.34,.95,.66]),cx,(a+b)/2,x1-x0-.10,(b-a)*.86,.075)}
 k.turn(q,[[0,-.045],[r,-.045],[r+.01,-.03],[r+.01,.03],[r,.045],[0,.045]],cx,y,0,{n:30,rx:PI/2});faces(k,print(site,watch&&!mir?'dial':'ring',mir,watch&&!mir?whole:[.05,.05,.95,.95]),cx,y,r*1.86,r*1.86,.092)
}
// Two heads of horses one behind the other, sawn from white board, the mane cut in.
const head:readonly P2[]=[[.10,.0],[.62,.0],[.60,.34],[.66,.60],[.78,.70],[.86,.80],[1.00,.94],[.99,1.05],[.90,1.12],[.80,1.10],[.66,1.22],[.52,1.40],[.44,1.52],[.40,1.40],[.30,1.38],[.16,1.18],[.08,.88],[.05,.46]]
const horses:Wing=({k,H})=>{
 const f=(H-.06)/1.52,m=painted(0xf4f3ee,{rough:.36,wear:.4}),line=painted(0x1a2747,{rough:.4});sole(k,.27,1.24)
 for(const [x,z,s] of [[.24,-.07,1],[.50,.05,.80]] as const){const at=([a,b]:P2):P2=>[x+a*f*s*.82,.05+b*f*s];k.cut(m,curve(head.map(at)),z,.045,{b:.004});for(let i=0;i<6;i++){const p=at([.15+.045*i,.62+.12*i]),q=at([.30+.03*i,.56+.125*i]);for(const o of [.026,-.026])k.beam(line,p,q,z+o,.012,.006)}const e=at([.66,1.02]);for(const o of [.026,-.026])k.ball(line,e[0],e[1],z+o,.016,8)}
}
// Four legs in white with a printed board hung between them, the name of the firm on a plate over it.
const hung=(c:number,one='dial',two='ring'):Wing=>({k,H},mir,site)=>{
 const q=painted(c,{rough:.34,wear:.3}),x0=.27,x1=1.05,cx=(x0+x1)/2,h=H-.02,w=x1-x0-.15;for(const x of [x0+.035,x1-.035]){for(const e of [-1,1])k.box(white,x,(h+.03)/2,e*.10,.07,h-.03,.05,{b:.006,rx:e*-.055});k.box(white,x,.035,0,.075,.055,.72,{b:.008});for(const e of [-1,1])k.box(rubber,x,.006,e*.31,.085,.012,.09,{b:0})}
 k.box(white,cx,h-.02,0,x1-x0,.045,.16,{b:.006});k.box(q,cx,h-.15,0,w+.05,.17,.05,{b:.004});faces(k,print(site,'name',mir,[.05,.36,.95,.64]),cx,h-.15,w,.15,.05);k.box(white,cx,h-.275,0,w+.05,.05,.05,{b:.004})
 const a=.20,b=h-.32;k.box(q,cx,(a+b)/2,0,w+.05,b-a,.055,{b:.004});const s=Math.min(w,b-a-.04);faces(k,print(site,mir?two:one,mir),cx,(a+b)/2+.02,s,s,.056);for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[1,1]] as const)k.turn(steel,[[.012,0],[.010,.005],[0,.007]],cx+u*(w/2-.03),(a+b)/2+v*(b-a)/2*.86,.029,{n:7,rx:PI/2})
}
// Boards as deep as a chest, drawn apart at the foot so that they lean in over the poles: the name runs up the narrow side.
const chest=(c:number):Wing=>({k,H},mir,site)=>{
 const q=painted(c,{rough:.26,wear:.25}),x0=.27,x1=1.12,h=H-.02;k.in(0,0,0,()=>{
  k.box(white,(x0+x1)/2,(h+.07)/2,0,x1-x0,h-.07,.34,{b:.006});for(const e of [0,PI])k.in(0,0,0,()=>{const s=e?-1:1;k.box(q,s*(x0+x1)/2,(h+.07)/2,.171,x1-x0-.05,h-.12,.012,{b:.003});k.face(print(site,'name',mir!==!!e,[.05,.34,.95,.66]),s*(x0+x1)/2,h-.20,.179,.70,.224);k.face(print(site,'ring',mir!==!!e,[.10,.10,.90,.90]),s*(x0+x1)/2,h*.48,.179,.52,.52)},{ry:e})
  k.in(x1+.001,(h+.07)/2,0,()=>k.face(print(site,'spine',mir),0,0,.001,.24,h-.16),{ry:PI/2})
 },{rz:-.055});for(const x of [x0+.08,x1-.02])k.box(white,x,.03,0,.10,.05,.86,{b:.010})
}
// Quarter rings, one inside the other, white and grey by turns, that lean on the upright.
const rings=(c:number,deep=.20):Wing=>({k,H})=>{
 const g=painted(c,{rough:.36,wear:.35}),h=H-.03,x0=.27,n=4,R=1.02,t=.125;for(let i=0;i<n;i++){const r=R-i*t,s=(h-.02)/R,o:P2[]=[],m=k.low?9:16;for(let j=0;j<=m;j++){const a=PI/2*j/m;o.push([x0+r*cos(a),.03+r*s*sin(a)])}for(let j=m;j>=0;j--){const a=PI/2*j/m,q=r-t+.004;o.push([x0+q*cos(a),.03+q*s*sin(a)])}k.cut(i%2?g:white,o,-.012*i,deep-.02*i,{b:.006})}
 k.box(white,x0+.03,(h+.03)/2,0,.06,h-.03,deep+.02,{b:.006});sole(k,x0,x0+R)
}
// White pillars with a grey foot and a grey cap, the town's name up the front.
const pillar:Wing=({k,H},mir,site)=>{
 const g=painted(0x6f757b,{rough:.5,wear:.35}),x0=.27,x1=.80,h=H+.05,cx=(x0+x1)/2,w=x1-x0;k.box(white,cx,(h+.02)/2,0,w,h-.02,.32,{b:.006});k.box(g,cx,.115,0,w+.03,.23,.35,{b:.006});k.box(g,cx,h-.015,0,w+.05,.05,.38,{b:.008});faces(k,print(site,'up',mir),cx,(h+.22)/2,w-.12,h-.34,.32);for(const e of [-1,1])k.box(rubber,cx,.005,e*.12,w,.012,.06,{b:0})
}
// A navy slab whose head is a breaking wave in white: the crest curls over the outer edge, seven streaks run back from it to the
// upright, a round lid is let into the belly and a slot is cut for the hand that carries it.
const breaker:Wing=({k,H},mir,site)=>{
 const q=painted(N,{rough:.30,wear:.35}),h=H-.02,x0=.27,d=.10,v=h*.665,n=k.low?3:6
 const crest:P2[]=[[x0,h-.035],[.42,h-.055],[.58,h-.040],[.74,h+.004],[.90,h+.055],[1.03,h+.040],[1.115,h-.030],[1.140,h-.125],[1.100,h-.190],[1.060,h-.150],[1.035,h-.095],[.985,h-.085],[.950,h-.135],[.945,h-.225],[.985,h-.330],[1.035,v-.045],[1.055,v-.100]],line:P2[]=[[1.055,v-.100],[.985,v+.010],[.880,v+.045],[.740,v+.030],[.560,v-.030],[.400,v-.045],[x0,v-.040]]
 const soft=(p:readonly P2[]):P2[]=>{const o:P2[]=[];for(let i=0;i<p.length-1;i++){const g=(j:number)=>p[Math.max(0,Math.min(p.length-1,j))],[A,b,c,e]=[g(i-1),g(i),g(i+1),g(i+2)];for(let j=0;j<n;j++){const t=j/n,f=(x:0|1)=>.5*(2*b[x]+(c[x]-A[x])*t+(2*A[x]-5*b[x]+4*c[x]-e[x])*t*t+(3*b[x]-A[x]-3*c[x]+e[x])*t**3);o.push([f(0),f(1)])}}o.push(p[p.length-1]);return o},ccw=(p:P2[])=>{let a=0;for(let i=0;i<p.length;i++){const [x,y]=p[i],[u,w]=p[(i+1)%p.length];a+=x*w-u*y}return a<0?p.reverse():p}
 k.cut(white,ccw([...soft(crest),...soft(line).slice(1)]),0,d,{b:.004})
 k.cut(q,ccw([...soft(line),[x0,.05],[.80,.05],...soft([[.80,.05],[.805,.22],[.850,.40],[.965,.62],[1.050,.80],[1.055,v-.100]]).slice(1,-1)]),0,d+.004,{b:.004})
 // The streaks: broad at the upright, a hair where they end under the crest.
 for(let i=0;i<7;i++){const y=v+.055+i*(h-v-.11)/7,l=.40+.10*sin(i*1.3+.6)+.02*i,p=(t:number,o:number):P2=>[x0+.004+l*t,y+.022*sin(t*4.2+.4)*(.4+t)+o*(1-t)**.8];const m=k.low?4:9,o=[...Array.from({length:m+1},(_,j)=>p(j/m,.016)),...Array.from({length:m},(_,j)=>p(1-(j+1)/m,-.016))];for(const z of [d/2+.0015,-d/2-.0015])k.cut(q,ccw([...o]),z,.004,{b:0})}
 const cx=.655,cy=v*.50;for(const e of [0,PI])k.in(0,0,0,()=>{const s=e?-1:1;k.turn(painted(0x142042,{rough:.4,wear:.3}),[[.226,0],[.232,.002],[.232,.004],[.226,.005]],s*cx,cy,d/2+.002,{n:k.low?14:34,rx:PI/2});k.box(painted(0x0d1424,{rough:.8}),s*.62,.150,d/2+.003,.15,.030,.003,{b:0});k.face(print(site,'name',mir!==!!e,[.05,.36,.95,.64]),s*.640,v-.165,d/2+.0045,.56,.174)},{ry:e})
 for(const x of [.31,.76]){k.box(q,x,.035,0,.060,.06,.80,{b:.010});for(const e of [-1,1]){k.box(q,x,.150,e*.14,.030,.30,.040,{b:.003,rx:e*-.80});k.box(rubber,x,.006,e*.34,.07,.012,.09,{b:0})}}
}
// Garden trellis: two square towers with a pot on the outer one, a gate that swings down from the inner to the outer.
const trellis:Wing=({k,H})=>{
 const m=painted(0xf3f2ec,{rough:.55,wear:.6}),t=.30,tower=(x0:number,x1:number,h:number)=>{
  for(const x of [x0+.02,x1-.02])for(const z of [-t/2+.02,t/2-.02])k.box(m,x,h/2,z,.04,h,.04,{b:.004});for(const y of [.05,h-.03])for(const z of [-t/2+.015,t/2-.015])k.box(m,(x0+x1)/2,y,z,x1-x0-.07,.055,.03,{b:0});for(const z of [-t/2+.012,t/2-.012])net(k,m,x0+.035,x1-.035,.07,h-.05,z,.115,.026)
  if(!k.low)k.in((x0+x1)/2,0,0,()=>{for(const z of [-(x1-x0)/2+.012,(x1-x0)/2-.012])net(k,m,-t/2+.035,t/2-.035,.07,h-.05,z,.115,.026)},{ry:PI/2});k.box(m,(x0+x1)/2,h+.012,0,x1-x0+.05,.03,t+.05,{b:.004})
 };const h=H+.02,b=H*.84;tower(.27,.62,h);tower(1.24,1.55,b);const top=(x:number)=>{const u=(x-.63)/.60;return b*.80-(b*.36)*u*u*(3-2*u)+.0}
 net(k,m,.65,1.21,.13,b*.82,0,.115,.026,x=>top(x)-.03);k.box(m,.93,.11,0,.60,.05,.035,{b:.004});k.bar(m,Array.from({length:9},(_,i)=>{const x=.63+.60*i/8;return [x,top(x)] as P2}),0,.05,.04)
 const pot=painted(0xe9e7df,{rough:.7,wear:.4});k.turn(pot,[[0,.03],[.085,.03],[.10,.06],[.135,.24],[.155,.245],[.155,.275],[.13,.275],[.12,.24],[0,.235]],1.395,b,0,{n:k.low?8:14});const g=painted(0x40592a,{rough:.9}),f=painted(0xb8332a,{rough:.8});for(let i=0;i<(k.low?5:13);i++){const a=i*2.4,r=.115*Math.sqrt((i+.5)/13);k.ball(i%3?g:f,1.395+cos(a)*r,b+.29+.05*sin(i*1.7),sin(a)*r,.042+.012*sin(i*2.3),6)}
}
// Green posts on green feet with a white sheet of moulded diamonds between them.
const mesh=(c:number):Wing=>({k,H})=>{
 const m=painted(c,{rough:.42,wear:.45}),x0=.27,x1=.80,h=H-.02,a=.16,b=h-.05,holes:P2[][]=[],nx=4,ny=Math.max(5,Math.round((b-a)/.155)),w=(x1-x0-.12)/nx,l=(b-a)/ny;sole(k,x0,x1,m);for(const x of [x0+.03,x1-.03])k.box(m,x,(h+.05)/2,0,.06,h-.05,.065,{b:.006})
 for(let j=0;j<ny*2-1;j++)for(let i=0;i<nx-(j%2);i++){const x=x0+.06+w*(i+.5+(j%2)*.5),y=a+l*(j+1)/2,r=w*.36,q=l*.36;holes.push(k.low?[[x-r,y],[x,y-q],[x+r,y],[x,y+q]]:[[x-r,y+.012],[x-r,y-.012],[x-.012,y-q],[x+.012,y-q],[x+r,y-.012],[x+r,y+.012],[x+.012,y+q],[x-.012,y+q]])}
 k.cut(white,[[x0+.055,a-.03],[x1-.055,a-.03],[x1-.055,b+.03],[x0+.055,b+.03]],0,.016,{b:0,holes});for(const y of [a-.03,b+.02])k.box(m,(x0+x1)/2,y,0,x1-x0-.1,.035,.045,{b:.003})
}
// Peeled chestnut, piled crosswise like firewood.
const logs:Wing=({k,H})=>{
 const m=[0xa8622c,0x9a5626,0xb36f38].map(c=>painted(c,{rough:.62,wear:.5})),end=painted(0xc79a63,{rough:.8,wear:.3}),x0=.27,w=.50,t=.36,r=.050,n=Math.floor((H-.02)/(r*1.84)),stick=(j:number,x:number,y:number,z:number,l:number,across:boolean)=>{const q=r*(.92+.13*sin(j*4.1+x*9)),o:P2[]=[[0,-l/2],[q*.86,-l/2],[q,-l/2+.012],[q*.97,0],[q,l/2-.012],[q*.86,l/2],[0,l/2]];k.turn(m[(j*7+(z>0?1:0))%3],o.slice(1,-1),x,y,z,across?{n:k.low?6:9,rx:PI/2}:{n:k.low?6:9,rz:PI/2});if(!k.low)for(const e of [-1,1])k.turn(end,[[q*.86,0],[0,.002]],across?x:x+e*l/2,y,across?z+e*l/2:z,across?{n:9,rx:e*PI/2}:{n:9,rz:-e*PI/2})}
 for(let j=0;j<n;j++){const y=r+.01+j*r*1.84;if(j%2)for(const x of [x0+.07,x0+w-.07])stick(j,x,y,0,t,true);else for(const z of [-t/2+.06,t/2-.06])stick(j,x0+w/2,y,z,w+.03*sin(j*2.1),false)}k.box(steel,x0-.004,(H+.1)/2,0,.012,H-.1,.05,{b:0})
}
// A white frame with a bowed head round a coloured trellis.
const bower=(c:number):Wing=>({k,H},mir)=>{
 const q=painted(c,{rough:.5,wear:.4}),x0=.27,x1=mir?.98:1.06,h=H-.02,cx=(x0+x1)/2,r=(x1-x0)/2,o:P2[]=[[x0,.04],[x1,.04],[x1,h-.10],...arc(cx,h-.10,r,.10,0,PI,k.low?5:11),[x0,h-.10]],i=r-.075;sole(k,x0,x1);k.cut(white,o,0,.075,{b:.006,holes:[[[x0+.075,.17],[x1-.075,.17],[x1-.075,h-.20],...arc(cx,h-.20,i,.075,0,PI,k.low?5:11),[x0+.075,h-.20]]]});net(k,q,x0+.07,x1-.07,.165,h-.12,0,.125,.034)
}

// ---- Falsterbo ----
// The crest of the show on a tall board, behind it an ear of wheat sawn in gold.
const sheaf:Wing=({k,H},mir,site)=>{
 const g=gilt({wear:.25}),x0=.27,x1=1.02,h=H-.02;sole(k,x0,x1+.24);k.box(white,(x0+x1)/2,(h+.05)/2,.03,x1-x0,h-.05,.05,{b:.008});faces(k,print(site,'crest',mir),(x0+x1)/2,(h+.05)/2,x1-x0-.02,h-.07,.11)
 const a=x1+.02,b=x1+.27;k.cut(white,[[a-.10,.05],[b,.05],[b+.03,h*.55],[b-.06,h*.88],[b-.17,h*.97],[a-.10,h*.80]],-.05,.035,{b:.004});for(let i=0;i<(k.low?4:7);i++){const y=.22+(h-.42)*i/6,x=a+.10+.03*sin(i*.6);for(const e of [-1,1])k.cut(g,[[x,y],[x+e*.10,y+.07],[x+e*.095,y+.17],[x+e*.01,y+.13]],-.028,.012,{b:.002})}
}
// Blocks of black board with fields of colour let in between white ones, thick as a suitcase.
const blocks=(turn:number):Wing=>({k,H},mir)=>{
 const K=painted(0x17181b,{rough:.34,wear:.3}),h=H-.02,x0=.27,x1=.92,w=x1-x0,tone=[0xf3f2ec,0x2d7fc0,0xf0d22e,0xd2262a,0xf3f2ec],F:readonly (readonly [number,number,number,number,number])[]=turn%2?[[0,.62,.42,.38,0],[.42,.80,.58,.20,3],[.42,.55,.30,.25,1],[.72,.40,.28,.40,2],[0,.18,.30,.44,2],[.30,0,.42,.55,0],[0,0,.30,.18,1],[.72,0,.28,.40,0]]:[[0,.80,.62,.20,1],[.62,.66,.38,.34,0],[0,.46,.24,.34,0],[.24,.46,.38,.34,2],[.62,.24,.38,.42,3],[0,0,.40,.46,0],[.40,0,.22,.46,1],[.62,0,.38,.24,0]]
 k.box(K,(x0+x1)/2,(h+.03)/2,0,w,h-.03,.26,{b:.006});for(const s of [0,PI])k.in(0,0,0,()=>{for(const [u,v,a,b,c] of F){const U=mir!==!!s?1-u-a:u,cx=(s?-1:1)*(x0+.02+(w-.04)*(U+a/2));k.box(painted(tone[c],{rough:.36,wear:.35}),cx,.05+(h-.07)*(v+b/2),.131,(w-.04)*a-.035,(h-.07)*b-.035,.006,{b:0})}},{ry:s});for(const x of [x0+.1,x1-.1])k.box(rubber,x,.01,0,.09,.02,.50,{b:0})
}
// A green slab with a round head and a yellow edge.
const tablet:Wing=({k,H},mir,site)=>{
 const g=painted(0x1c5138,{rough:.30,wear:.25}),y_=painted(0xd9bd3e,{rough:.35,wear:.25}),x0=.27,x1=.83,h=H+.02,cx=(x0+x1)/2,o=[[x0,.02],[x1,.02],[x1,h-.10],...arc(cx,h-.10,(x1-x0)/2,.10,0,PI,k.low?6:12),[x0,h-.10]] as P2[];k.cut(y_,o,0,.26,{b:.004});k.cut(g,o.map(([a,b]):P2=>[cx+(a-cx)*.90,b*.985+.004]),0,.272,{b:.003});faces(k,print(site,'tablet',mir,[.09,.08,.91,.94]),cx,h*.60,.46,.72,.274);for(const e of [-1,1])k.box(rubber,cx,.006,e*.10,.5,.012,.05,{b:0})
}
// A bent plate like the bottle it sells: narrow in the middle, black along the edges.
const flask:Wing=({k,H},mir,site)=>{
 const K=painted(0x17191b,{rough:.3,wear:.2}),L=painted(0xe9eae6,{rough:.3,wear:.25}),h=H-.01,x0=.27,x1=.99,cx=(x0+x1)/2,side=(e:number,i:number):P2=>{const t=i/8;return [cx+e*(.36-.055*sin(PI*t)),.03+(h-.03)*t]},o=[...Array.from({length:9},(_,i)=>side(1,i)),...Array.from({length:9},(_,i)=>side(-1,8-i))];k.cut(K,o,0,.13,{b:.004});k.cut(L,o.map(([a,b]):P2=>[cx+(a-cx)*.91,b]),0,.142,{b:.003});faces(k,print(site,'label',mir,[.10,.02,.90,.98]),cx,h*.52,.56,Math.min(h-.12,1.02),.144);k.box(K,cx,.02,0,.62,.04,.44,{b:.006})
}
// Three boards like steps, letters up each of them, clipped box on their heads.
const steps_:Wing=({k,H},mir,site)=>{
 const b=M('hedge',0x3c5a2a,{rough:.95,wear:0}),h=H-.02,m=painted(0xf4f3ee,{wear:.35,rough:.4});for(let i=0;i<3;i++){const x=.42+.29*i,y=h-.17*i;k.box(m,x,(y+.05)/2,-.02*i,.27,y-.05,.20-.02*i,{b:.006});faces(k,print(site,'stair',mir,[.04,.12,.96,.82]),x,y*.50,.235,Math.min(y-.12,1.30),.20);k.ball(b,x,y+.13,-.02*i,[.135,.13,.135],k.low?8:14)}k.box(m,.71,.03,0,.95,.05,.62,{b:.008})
}
// Three pencils in white with a grey name, their points in red and blue.
const lances:Wing=({k,H},mir,site)=>{
 const m=painted(0xf3f2ed,{wear:.4,rough:.42}),h=H-.04;for(let i=0;i<3;i++){const x=.38+.27*i,y=h-.05-.13*i,w=.105;k.box(m,x,(y+.05)/2,0,w*2,y-.05,.13,{b:.006});k.cut(m,[[x-w,y],[x+w,y],[x,y+.24]],0,.13,{b:.004});for(const z of [.067,-.067]){k.cut(painted(0xb8262c,{wear:.3}),[[x-w*.80,y+.005],[x,y-.10],[x+w*.80,y+.005],[x,y+.19]],z,.004,{b:0});k.cut(painted(0x23407f,{wear:.3}),[[x-w*.42,y+.03],[x,y-.035],[x+w*.42,y+.03],[x,y+.10]],z*1.05,.004,{b:0})}faces(k,print(site,'up',mir,[.02,.03,.98,.97]),x,y*.52,w*1.9,Math.min(y-.2,1.0),.13)}k.box(m,.65,.10,0,.60,.06,.045,{b:.004});sole(k,.27,1.03)
}
// Red moulded plastic with slots, as every club has it.
const slots=(c:number):Wing=>({k,H})=>{
 const m=painted(c,{rough:.36,wear:.55}),h=H-.04,x0=.27,x1=.86,holes:P2[][]=[];for(let j=0;j<3;j++)for(let i=0;i<4;i++){const x=x0+.10+i*.13,a=.20+j*(h-.26)/3,b=a+(h-.26)/3-.09;holes.push([[x-.025,a],[x+.025,a],[x+.025,b-.02],[x,b],[x-.025,b-.02]])}k.cut(m,[[x0,.05],[x1,.05],[x1,h*.86],[x1-.10,h*.86],[x1-.10,h*.93],[x0+.16,h*.93],[x0+.16,h],[x0,h]],0,.06,{b:.005,holes});for(const y of [.12,h*.5,h*.84])k.box(m,(x0+x1)/2,y,0,x1-x0,.05,.085,{b:.005});for(const x of [x0+.03,x1-.05])k.box(m,x,(h*.86)/2,0,.06,h*.84,.085,{b:.005});sole(k,x0,x1,m)
}
// The lighthouse of the point in yellow brick with its lantern, and a sail of plywood behind it.
const beacon:Wing=({k,H},mir)=>{
 const s=M('sandstone',0xd9c48e,{wear:.5}),d=painted(0x2a2f36,{wear:.3}),h=H-.34,x=.47,n=k.low?10:20;k.turn(s,[[0,0],[.20,0],[.20,.10],[.175,.12],[.155,h*.5],[.140,h],[.17,h+.02],[.17,h+.05],[0,h+.05]],x,0,0,{n});k.turn(d,[[.085,h+.05],[.085,h+.20],[0,h+.20]],x,0,0,{n:8});k.turn(painted(0xe8e5da),[[.075,h+.06],[.095,h+.13],[.075,h+.19]],x,0,0,{n:8});k.turn(d,[[.12,h+.20],[.02,h+.31],[0,h+.36]],x,0,0,{n:10});for(const [y,a] of [[h*.72,.4],[h*.40,2.2],[h*.16,1.1]] as const)k.in(x,y,0,()=>k.box(d,0,0,.155+.02*(1-y/h),.055,.11,.02,{b:0}),{ry:a})
 if(!mir){const c=painted(0xf6f6f2,{rough:.5,wear:.3});k.cut(c,[[.70,.10],[1.44,.16],[.74,H+.55]],-.03,.018,{b:.002});k.box(painted(0xe9e6db),.71,(H+.6)/2,-.03,.045,H+.6,.05,{b:.004});k.box(c,1.06,.05,-.03,.90,.07,.34,{b:.008})}else k.box(white,.74,h*.36,0,.24,.10,.05,{b:.004})
}
// Dark green timbers that lean on each other, pegs driven through them.
const buttress=(c:number):Wing=>({k,H})=>{
 const m=painted(c,{rough:.44,wear:.5}),h=H-.02;k.box(m,.34,(h+.05)/2,0,.12,h-.05,.16,{b:.008});k.box(m,.70,.05,0,.92,.09,.16,{b:.008});for(const [a,b,t] of [[1.10,h*.72,.13],[.80,h*.42,.11]] as const)k.beam(m,[a,.09],[.38,b],0,t,.13,.008);for(const e of [-1,1])k.box(m,.34,.04,e*.26,.12,.07,.40,{b:.008});for(let i=0;i<(k.low?3:6);i++)k.turn(steel,[[0,-.12],[.018,-.12],[.018,.12],[0,.12]],.34,.24+i*(h-.4)/5,0,{n:6,rx:PI/2})
}
// Laths in a stepped outline with a plank across that is striped like a barrier.
const lattice_:Wing=({k,H})=>{
 const m=painted(0xf2f2ec,{rough:.5,wear:.55}),g=painted(0x3d7d62,{rough:.45,wear:.4}),h=H-.02;for(const [x,y] of [[.31,h],[.58,h*.86],[.86,h*.68],[1.13,h*.50]] as const)k.box(m,x,(y+.05)/2,0,.075,y-.05,.075,{b:.006});for(const [y,a] of [[h-.14,.66],[h*.70,.94],[h*.46,1.21],[h*.20,1.21]] as const)k.box(m,(.27+a)/2,y,.0,a-.27,.10,.045,{b:.004});k.in(.72,h*.33,.045,()=>{k.box(m,0,0,0,1.0,.13,.03,{b:.003});for(let i=0;i<5;i++)k.cut(g,[[-.48+i*.2,-.063],[-.38+i*.2,-.063],[-.30+i*.2,.063],[-.40+i*.2,.063]],.017,.004,{b:0})},{rz:-.30});sole(k,.27,1.18)
}

// ---- what stands under the poles ----
// The aqueduct: great openings below, a row of small ones over them when the wall is high enough.
const arches:Fill=({k,w,F,site})=>{
 const g=painted(0x6f757b,{rough:.5,wear:.3}),t=.24,two=F>.80,n=w>1.9?4:3,low=two?F*.52:F-.12,W=2*w/n,R=Math.min(W*.36,low-.10),holes:P2[][]=[];for(let i=0;i<n;i++){const x=-w+W*(i+.5),y=low-R*.98-.04;holes.push([[x-R,.045],[x+R,.045],...arc(x,y,R,R*.96,0,PI,k.low?8:14)])}
 k.cut(white,[[-w,0],[w,0],[w,low+(two?.24:.09)],[-w,low+(two?.24:.09)]],0,t,{b:.004,holes:holes.map(h=>h.map(([x,y])=>[x,Math.max(.012,y)] as P2))});for(const s of [0,PI])k.in(0,0,0,()=>k.face(print(site,'coast',false,[0,.34,1,.66]),0,low+(two?.115:.03),t/2+.0015,Math.min(2*w*.62,2.2),two?.20:.11),{ry:s})
 for(let i=0;i<=n;i++)k.box(g,-w+W*i+(i?i===n?-.05:0:.05),.03,0,Math.min(.24,W-2*R),.06,t+.03,{b:.004})
 if(!two){k.box(g,0,F-.022,0,2*w,.035,t+.04,{b:.005});return}
 const a=low+.24,b=F-.06,m=n*2,V=2*w/m,r=Math.min(V*.34,(b-a)*.5),top:P2[][]=[];for(let i=0;i<m;i++){const x=-w+V*(i+.5);top.push([[x-r,a+.05],[x+r,a+.05],...arc(x,b-r-.05,r,r,0,PI,k.low?6:10)])}
 k.box(g,0,a+.012,0,2*w,.028,t+.03,{b:.004});k.cut(white,[[-w,a+.02],[w,a+.02],[w,b],[-w,b]],0,t-.03,{b:.003,holes:top});k.box(g,0,F-.034,0,2*w,.045,t+.05,{b:.006})
}
// The low gate that goes with the bowed frames: white, two fields of the same trellis.
const hurdle=(c:number):Fill=>({k,w,F})=>{
 const q=painted(c,{rough:.5,wear:.4}),h=Math.min(F,.62),n=w>1.4?3:2,s=2*w/n;for(const y of [.10,h-.03])k.box(white,0,y,0,2*w-.02,.065,.05,{b:.005});for(let i=0;i<=n;i++)k.box(white,-w+s*i+(i?i===n?-.03:0:.03),h/2,0,.06,h-.02,.055,{b:.005});for(let i=0;i<n;i++)net(k,q,-w+s*i+.03,-w+s*(i+1)-.03,.13,h-.06,0,.125,.034)
}
// A board sawn in one long wave, the firm on its crest.
const swell=(c:number):Fill=>({k,w,F,site})=>{
 const q=painted(c,{rough:.30,wear:.3}),h=Math.min(F,.62),n=28,top=Array.from({length:n+1},(_,i)=>{const u=i/n;return [w-2*w*u,h*(.70+.27*cos(2*PI*(u-.5)*1.5))] as P2});k.cut(q,[[-w,.03],[w,.03],...top],0,.045,{b:.004});for(const s of [0,PI])k.in(0,0,0,()=>k.face(print(site,'bandDark',false),0,h*.44,.0245,Math.min(1.5,w),Math.min(1.5,w)/3*.62),{ry:s});for(const x of [-w*.7,w*.7])k.box(white,x,.02,0,.08,.04,.5,{b:.006})
}
// The water of the point: two rows of waves sawn from board, blue before yellow, with sails for buoys.
const waves:Fill=({k,w,F})=>{
 const row=(c:number,h:number,z:number,p:number)=>{const n=k.low?18:36,top=Array.from({length:n+1},(_,i):P2=>{const u=i/n;return [w-2*w*u,h*(.78+.20*Math.abs(cos(PI*(u*2*w/.62+p))))]});k.cut(painted(c,{rough:.42,wear:.35}),[[-w,.03],[w,.03],...top],z,.02,{b:.002})};const h=Math.min(F,.50);row(0x2a63ad,h*.72,.09,0);row(0xf2f1ea,h*.86,.05,.33);row(0xe3bd35,h,.01,.66);for(const x of [-w*.66,w*.70])k.box(white,x,.02,.03,.08,.04,.42,{b:.005})
}
// A long white box that leans back, the town along it.
const trough=(name='town'):Fill=>({k,w,F,site})=>{const h=Math.min(F,.56);k.in(0,0,.02,()=>{k.box(white,0,h/2+.004,-.10,2*w-.04,h,.20,{b:.008});k.face(print(site,name,false),0,h*.52,.0015,Math.min(1.9,2*w*.72),Math.min(1.9,2*w*.72)*h*.92/2.0)},{rx:-.04})}

// ---- which show wears what ----
const tourLooks:readonly Look[]=[
 harbour.seahorse,harbour.lotus,look(board('cross',.27,1.21),'bwwwwwwwb',[B,W,W]),harbour.floats,harbour.fretwork,harbour.bronze,look(board('firm',.27,1.19),'ywbywybwy',[Y,W,B]),harbour.pierced,
 look(palms(0x86bb4c,0x44812f),'wgwotywgw',[G,W,Y]),look(slant(R),'wrwwrwwrw',[R,W,W]),look(hoops([R,Y,0x2f9fd0,G,V]),'rwywtwgwv',[0x2f9fd0,W,Y]),look(board('poster',.27,1.10),'kkwkkkwkk',[K,W,W]),look(arcade(V),'wvwwvwwvw',[V,W,W]),
 look(dial(N),'wwnwwwnww',[N,W,W]),look(letters,'wowowowow',[O,W,W]),harbour.crook,look(shield,'rwwrwrwwr',[R,W,W])
]
// Pampelonne: sea colours, much white, one black and one in brass.
const epiLooks:readonly Look[]=[
 look(branch(0x2358a8),'bwbbwbbwb',[B,W,W]),beach.ovals,beach.lights,look(waist(N),'wnwwwwwnw',[N,W,W]),beach.agate,look(seahorse,'ywbwbwbwy',[Y,W,B]),beach.gateway,beach.crook,look(dial(N),'wnwwnwwnw',[N,W,W]),
 beach.shore,look(branch(0x9fd3b4),'awwawawwa',[0x9fd3b4,W,W]),beach.pierced,look(board('poster',.27,1.10),'kkwkkkwkk',[K,W,W]),beach.crates,look(horses,'wwnwwwnww',[W,N,W]),look(palms(0x6fae62,0x356f3c),'gwtwmwtwg',[G,W,0x2f9fd0]),
 look(slant(R),'rwrwwwrwr',[R,W,W]),look(branch(0xe2b23a),'ywwywywwy',[Y,W,W])
]
// Cascais: white and navy, one in the grey of a car maker, the aqueduct of the town, and between them the club's own
// timber: garden trellis, green mesh, chestnut logs, bowed frames with orange laths.
const possoloLooks:readonly Look[]=[
 look(pillar,'wwwwwwwww',[W,0x6f757b,W],arches),look(hung(N),'nwnnnnnwn',[N,W,W]),look(trellis,'wwwwwwwww',[W,0x9fb7a2,W]),look(rings(0xb9bfc4),'ccccccccc',[W,0x141519,W],trough()),look(chest(N),'nnwnnnwnn',[N,W,W],swell(N)),
 look(logs,'nwwnnwwnn',[0x9a5626,W,N]),look(waist(N,true),'nwnnnnnwn',[N,W,W]),look(mesh(0x1f4a34),'wewwwwwew',[0x1f4a34,W,0xd9651f]),look(rings(0x8fb3cf,.42),'wwnwwwnww',[W,N,W],trough()),look(bower(0xd9691c),'ewwewewwe',[0x1f4a34,W,0xd9691c],hurdle(0xd9691c)),
 look(breaker,'nwwnwnwwn',[N,W,W],swell(N)),look(waist(0x1d3f8a),'wnwwnwwnw',[N,W,W])
]
// Falsterbo: the show's own white and gold, the colours of a painter, the lighthouse and its water, clipped box in green and white.
const heathLooks:readonly Look[]=[
 look(sheaf,'wwnywwynw',[W,N,Z]),look(blocks(0),'wcywrwbcw',[0x17181b,Y,B]),look(steps_,'wgwwgwwgw',[0x1f4a34,W,W]),look(tablet,'gwwgwgwwg',[0x1c5138,Y,W]),look(board('crest',.27,1.05),'wnwwnwwnw',[W,Z,N],trough('bandTown')),look(beacon,'wwbwywbww',[B,Y,W],waves),
 look(flask,'cwwcwcwwc',[0x17191b,W,0x9dbcae]),look(lances,'rwbwrwbwr',[R,B,W]),look(dial(N),'wnwwwwwnw',[N,W,W]),look(slots(0xd2301f),'rwwrwrwwr',[R,W,W]),look(buttress(0x1f5138),'ewwewewwe',[0x1f5138,W,W]),look(lattice_,'wwewwweww',[W,0x3d7d62,W])
]
export type Show={looks:readonly Look[]}
export const shows:Partial<Record<number,Show>>={6:{looks:tourLooks},28:{looks:epiLooks},29:{looks:possoloLooks},18:{looks:heathLooks},31:{looks:watch(dial)},30:{looks:pinar(dial)}}
export const lookOf=(d:Pick<Design,'site'|'make'>):Look|undefined=>{const s=shows[d.site];return s?.looks[((d.make%s.looks.length)+s.looks.length)%s.looks.length]}
// Some of these wings are towers and arches that rise above the cups close beside them. There the flag stands on a longer staff,
// this many metres higher, so that it has the sky behind it and not the roof of a lighthouse through it.
const staff:Partial<Record<number,Record<number,number>>>={6:{1:.04},28:{2:.04},18:{2:.27,7:.18},29:{0:.09,2:.08},30:{1:.09,2:.45,5:.09,8:.31,9:.26,10:.10,11:.18},31:{3:.85,7:.08}}
export const flagUp=(d:Pick<Design,'site'|'make'>)=>{const n=shows[d.site]?.looks.length;return n?staff[d.site]?.[((d.make%n)+n)%n]??0:0}
// In Monaco every upright wears the paint of its own fence, and only the floats lie between posts of bare oak. `upright` counts
// pairs in threes: bare wood, the second paint, the first.
export const postOf=(d:Design)=>d.site===6&&lookOf(d)?lookOf(d)===harbour.floats?3:2:undefined
export const showTones=(d:Design):Tones|undefined=>lookOf(d)?.tones as Tones|undefined
// Low printed boards that lean on a back foot: what stands under the poles where nothing grows.
export function leaning(j:Job,d:Design){
 const own=lookOf(d)!.fill;if(own){own(j,d);return}
 const {k,w,F}=j,tone=painted(lookOf(d)!.tones[0],{rough:.4,wear:.4}),h=Math.min(F,.52),n=2,s=2*w/n
 for(let i=0;i<n;i++)k.in(-w+s*(i+.5),.012,.03,()=>{
  k.box(white,0,h/2,0,s-.02,h-.012,.022,{b:.003});k.box(tone,0,h-.03,.001,s-.02,.05,.026,{b:.003});k.box(tone,0,.03,.001,s-.02,.05,.026,{b:.003});for(const e of [-1,1])k.box(white,e*s*.32,h*.42,-.10,.035,h*.86,.022,{b:0,rx:-.42})
  if(h>.24){const t=Math.min(h-.13,(s-.2)/4);k.face(M('paint',0xffffff,{art:pic(d.site,(i+d.make)%2?'bandTown':'band'),rough:.42,wear:.1}),0,h/2,.0125,t*4,t)}
 },{rx:-.05})
}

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

type R4=readonly [number,number,number,number]
const whole:R4=[0,0,1,1]
const print=(site:number,name:string,mir:boolean,part:R4=whole,rough=.42):Mat=>{const [a,b,c,d]=pic(site,name,part);return M('paint',0xffffff,{art:mir?[c,b,a,d]:[a,b,c,d],rough,wear:.12})}
// The same picture on the front and on the back of a board `d` thick.
const faces=(k:Craft,m:Mat,x:number,y:number,w:number,h:number,d:number)=>{k.face(m,x,y,d/2+.0015,w,h);k.in(0,0,0,()=>k.face(m,-x,y,d/2+.0015,w,h),{ry:PI})}
const white=painted(0xf4f4f0,{wear:.35,rough:.38}),rubber=M('rust',0x1b1a19,{rough:.95,wear:.2}),plate=M('zinc',0xa9afb2,{rough:.45,metal:.6,wear:.45})
// Flat steel under a board, with the bolt heads that hold it.
const sole=(k:Craft,x0:number,x1:number,m:Mat=white)=>{for(const x of [x0+.10,x1-.10]){k.box(m,x,.030,0,.075,.055,.74,{b:.010});for(const e of [-1,1]){k.box(rubber,x,.006,e*.31,.09,.012,.10,{b:0});k.box(plate,x,.10,e*.075,.055,.12,.006,{b:0})}}}
const rounded=(x0:number,x1:number,y0:number,y1:number,r:number,corners=[true,true,true,true]):P2[]=>[...(corners[0]?arc(x0+r,y0+r,r,r,PI,PI*1.5,5):[[x0,y0] as P2]),...(corners[1]?arc(x1-r,y0+r,r,r,PI*1.5,PI*2,5):[[x1,y0] as P2]),...(corners[2]?arc(x1-r,y1-r,r,r,0,PI/2,5):[[x1,y1] as P2]),...(corners[3]?arc(x0+r,y1-r,r,r,PI/2,PI,5):[[x0,y1] as P2])]

type Wing=(j:Job,mir:boolean,site:number)=>void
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
// Two palms from sheet, painted by hand on both sides, on a white post.
const palms=(leaf:number,rib:number):Wing=>({k,H},mir)=>{
 const g=painted(leaf,{rough:.45,wear:.4}),d=painted(rib,{rough:.45,wear:.4});sole(k,.27,1.20);k.box(white,.31,(H+.05)/2,0,.075,H-.05,.075,{b:.008})
 for(const [x,h,s,z] of mir?[[.60,H-.42,1,.02],[1.00,H-.80,.82,-.03]] as const:[[.66,H-.62,.9,.02],[1.02,H-.38,1,-.03]] as const){
  k.cut(white,[[x-.075,.05],[x+.075,.05],[x+.020,h*.55],[x+.032,h],[x-.032,h],[x-.034,h*.55]],z,.026,{b:.003});for(let i=0;i<5;i++)k.box(g,x-.004*i,.16+h*.17*i,z,.12-.016*i,.024,.032,{b:0,rz:.10})
  for(const [a,l] of [[.15,.44],[.75,.42],[1.45,.36],[2.2,.40],[2.95,.44],[-.55,.38],[3.75,.38]] as const){
   const L=l*s,W=.085*s,at=(t:number,o:number):P2=>{const u=L*t,q=-.34*L*t*t+o;return [x+u*cos(a)-q*sin(a)*(cos(a)<0?-1:1),h+u*sin(a)+q*Math.abs(cos(a))]},n=7,up:P2[]=[],lo:P2[]=[]
   for(let i=0;i<=n;i++){const t=i/n,b=W*sin(PI*Math.min(1,.12+.88*t))**.7;up.push(at(t,b*.6+(i%2?.014:0)));lo.push(at(t,-b*.8-(i%2?0:.022)))}
   const o=[...up,...lo.reverse()];k.cut(g,cos(a)<0?[...o].reverse():o,z,.018,{b:.002});k.bar(d,[at(.03,0),at(.35,0),at(.7,0),at(.96,0)],z+.012,.012,.006)
  }
 }
}
// Rows of small arches, sawn from one board.
const arcade=(c:number):Wing=>({k,H})=>{
 const m=painted(c,{rough:.40,wear:.45}),x0=.28,x1=1.22,h=H-.18,n=3,w=(x1-x0-.10)/n,holes:P2[][]=[];sole(k,x0,x1,m)
 for(let j=0;j<3;j++)for(let i=0;i<n;i++){const a=x0+.05+w*i+.035,b=a+w-.07,y=.16+j*(h-.20)/3,s=(h-.20)/3-.16;holes.push([[a,y],[b,y],...arc((a+b)/2,y+s,(b-a)/2,(b-a)/2*.9,0,PI,8)])}
 k.cut(m,[[x0,.055],[x1,.055],[x1,h-.10],...arc(x1-.16,h-.10,.16,.10,0,PI/2,4).slice(1),[x0,h]],0,.055,{b:.005,holes})
}
// Four slats of ash, bent over one another, and a painted disc in their fork.
const forks=(c:number):Wing=>({k,H},mir,site)=>{
 const m=M('oak',c,{rough:.55,wear:.35}),bow=(x0:number,x1:number,s:number):P2[]=>Array.from({length:9},(_,i)=>{const t=i/8;return [x0+(x1-x0)*t+s*sin(PI*t),.06+(H-.30)*t] as P2})
 k.box(m,.74,.03,0,.96,.05,.12,{b:.01});for(const e of [-1,1])k.box(m,.74+e*.30,.03,0,.10,.05,.66,{b:.01})
 for(const [a,b,s,z] of [[.62,.32,-.10,.03],[.84,1.18,.10,-.03],[.46,.72,.08,-.06],[1.02,.78,-.08,.06]] as const)k.bar(m,bow(a,b,s),z,.085,.028)
 k.in(.75,H-.20,.05,()=>{k.turn(painted(0x1d0f0b,{rough:.5}),[[0,-.03],[.215,-.03],[.225,-.012],[.225,.012],[.215,.03],[0,.03]],0,0,0,{n:28,rx:PI/2})});faces(k,print(site,'ball',mir),.75,H-.20,.40,.40,.165)
}
// A white frame with quarter hoops in every paint of the shed.
const hoops=(list:readonly number[]):Wing=>({k,H})=>{
 const x0=.28,x1=1.16,h=H-.10;sole(k,x0,x1);for(const x of [x0+.03,x1-.03])k.box(white,x,(h+.05)/2,0,.06,h-.05,.06,{b:.006});for(const y of [.10,h-.03])k.box(white,(x0+x1)/2,y,0,x1-x0-.12,.06,.05,{b:.006})
 list.forEach((c,i)=>{const r=.78-i*.13;k.bar(painted(c,{rough:.4,wear:.4}),arc(x0+.06,.13,r,r*1.62*(h-.2)/1.35,0,PI/2,10),0,.085,.024)})
}
// Laths across laths, stapled and painted in one go.
const laths=(c:number):Wing=>({k,H})=>{const m=painted(c,{rough:.45,wear:.55}),x0=.28,x1=1.14,h=H-.06;sole(k,x0,x1,m);for(const x of [x0+.03,x1-.03])k.box(m,x,(h+.05)/2,0,.06,h-.05,.055,{b:.006});for(const y of [.10,h*.5,h-.03])k.box(m,(x0+x1)/2,y,0,x1-x0-.12,.055,.05,{b:.006});for(const [a,b] of [[.13,h*.47],[h*.53,h-.06]] as const)for(const s of [-1,1])for(let i=-1;i<3;i++){const w=x1-x0-.12,l=b-a,q=i*w/2,p=(t:number):P2=>[x0+.06+(s>0?q+w*t:w-q-w*t),a+l*t],t0=Math.max(0,-q/w),t1=Math.min(1,(w-q)/w);if(t1>t0+.05)k.beam(m,p(t0),p(t1),s*.012,.036,.012,0)}}

// A closed curve through a list of points, for what is sawn after a drawing.
const curve=(p:readonly P2[],n=5):P2[]=>p.flatMap((_,i)=>{const q=(j:number)=>p[(i+j+p.length)%p.length],[a,b,c,d]=[q(-1),q(0),q(1),q(2)];return Array.from({length:n},(_v,j)=>{const t=j/n,f=(x:0|1)=>.5*(2*b[x]+(c[x]-a[x])*t+(2*a[x]-5*b[x]+4*c[x]-d[x])*t*t+(3*b[x]-a[x]-3*c[x]+d[x])*t**3);return [f(0),f(1)] as P2})})
// A frame with a branch sawn out of its board: a stem, and leaves on both sides that grow smaller towards the top.
const branch=(c:number):Wing=>({k,H})=>{
 const m=painted(c,{rough:.38,wear:.45}),x0=.27,x1=1.17,h=H-.05,cx=(x0+x1)/2,holes:P2[][]=[],n=k.low?4:6,leaf=(x:number,y:number,a:number,l:number,w:number)=>holes.push(Array.from({length:10},(_,i)=>{const t=i<5?i/5:1-(i-5)/5,o=(i<5?1:-1)*w*sin(PI*t)**.8,u=l*t;return [x+u*cos(a)-o*sin(a),y+u*sin(a)+o*cos(a)] as P2}))
 for(let i=0;i<n;i++){const y=.17+(h-.34)*i/n,l=.36-.022*i;for(const e of [-1,1])leaf(cx+e*.045,y+(e>0?.05:0),e>0?.62:PI-.62,l,.056)}leaf(cx,h-.24,PI/2,.17,.05)
 sole(k,x0,x1,m);k.cut(m,rounded(x0,x1,.055,h,.09,[false,false,true,true]),0,.05,{b:.004,holes});for(const x of [x0+.02,x1-.02])k.box(m,x,h/2,0,.05,h,.075,{b:.006})
}
// White, drawn in at the waist, with the mark of the boatyard on a navy disc and its name above and below.
const waist=(c:number):Wing=>({k,H},mir,site)=>{
 const x0=.28,x1=1.18,cx=(x0+x1)/2,h=H-.03,y=.05+(h-.05)*.5,r=.31,q=painted(c,{rough:.34,wear:.3});sole(k,x0,x1)
 k.cut(white,[[x0,.05],[x1,.05],[x1,.30],...arc(x1+.16,y,.30,(h-.05)*.5-.25,-PI/2,-3*PI/2,8),[x1,h-.25],[x1,h],[x0,h],[x0,h-.25],...arc(x0-.16,y,.30,(h-.05)*.5-.25,PI/2,-PI/2,8),[x0,.30]],0,.07,{b:.006})
 for(const [a,b] of [[.06,.28],[h-.24,h-.02]] as const){k.box(q,cx,(a+b)/2,0,x1-x0-.02,b-a,.074,{b:.004});faces(k,print(site,'name',mir,[.05,.34,.95,.66]),cx,(a+b)/2,x1-x0-.10,(b-a)*.86,.075)}
 k.turn(q,[[0,-.045],[r,-.045],[r+.01,-.03],[r+.01,.03],[r,.045],[0,.045]],cx,y,0,{n:30,rx:PI/2});faces(k,print(site,'ring',mir,[.05,.05,.95,.95]),cx,y,r*1.86,r*1.86,.092)
}
// Two heads of horses one behind the other, sawn from white board, the mane cut in.
const head:readonly P2[]=[[.10,.0],[.62,.0],[.60,.34],[.66,.60],[.78,.70],[.86,.80],[1.00,.94],[.99,1.05],[.90,1.12],[.80,1.10],[.66,1.22],[.52,1.40],[.44,1.52],[.40,1.40],[.30,1.38],[.16,1.18],[.08,.88],[.05,.46]]
const horses:Wing=({k,H})=>{
 const f=(H-.06)/1.52,m=painted(0xf4f3ee,{rough:.36,wear:.4}),line=painted(0x1a2747,{rough:.4});sole(k,.27,1.24)
 for(const [x,z,s] of [[.24,-.07,1],[.50,.05,.80]] as const){const at=([a,b]:P2):P2=>[x+a*f*s*.82,.05+b*f*s];k.cut(m,curve(head.map(at)),z,.045,{b:.004});for(let i=0;i<6;i++){const p=at([.15+.045*i,.62+.12*i]),q=at([.30+.03*i,.56+.125*i]);for(const o of [.026,-.026])k.beam(line,p,q,z+o,.012,.006)}const e=at([.66,1.02]);for(const o of [.026,-.026])k.ball(line,e[0],e[1],z+o,.016,8)}
}
// The seahorse of the beach, a head higher than a rider's knee, in gold paint that has gone dull at its back.
const back_:readonly P2[]=[[.30,.10],[.48,.06],[.60,.16],[.58,.30],[.47,.35],[.40,.27],[.46,.21],[.49,.25],[.50,.18],[.42,.15],[.34,.22],[.36,.38],[.52,.56],[.62,.78],[.60,1.00],[.52,1.14],[.60,1.20],[.80,1.16],[.84,1.22],[.70,1.30],[.62,1.42],[.50,1.50],[.42,1.46],[.34,1.52],[.32,1.40],[.24,1.34],[.27,1.24],[.20,1.12],[.24,1.02],[.17,.90],[.22,.78],[.16,.64],[.22,.52],[.20,.34],[.24,.18]]
const seahorse:Wing=({k,H})=>{
 const f=(H-.02)/1.52,g=gilt({wear:.35}),d=M('brass',0x8f6b22,{rough:.5,wear:.4});k.turn(g,[[0,0],[.30,.0],[.32,.05],[.20,.09],[.12,.14],[0,.14]],.76,0,0,{n:20});const at=([a,b]:P2):P2=>[.40+a*f*.86,.06+b*f]
 k.cut(g,curve(back_.map(at),4),0,.15,{b:.020});for(let i=0;i<8;i++){const p=at([.25+.03*sin(i),.44+.085*i]),q=at([.50+.10*sin(i*.38),.50+.08*i]);for(const z of [.079,-.079])k.beam(d,p,q,z,.022,.012)}const e=at([.55,1.36]);for(const z of [.08,-.08])k.ball(d,e[0],e[1],z,.022,8)
 k.box(white,.31,(H+.05)/2,0,.075,H-.05,.075,{b:.008});k.box(white,.45,.03,0,.45,.05,.5,{b:.01})
}

// ---- which show wears what ----
// `band` gives the nine fields of a pole from end to end.
type Look={wing:Wing,band:readonly number[],tones:readonly [number,number,number]}
const W=0xf6f5f0,N=0x18284a,B=0x1f4fa3,R=0xc9241c,O=0xd9412a,Y=0xf0b51d,G=0x4fae3a,V=0xb01e6b,K=0x3a2a20,Z=0xb99a62
const look=(wing:Wing,band:string,tones:Look['tones']):Look=>({wing,band:[...band].map(c=>({w:W,n:N,b:B,r:R,o:O,y:Y,g:G,v:V,k:K,z:Z,t:0x2f9fd0,m:0xe8792a,a:0x9fd3b4} as Record<string,number>)[c]),tones})
const tourLooks:readonly Look[]=[
 look(letters,'wowowowow',[O,W,W]),look(dial(N),'wwnwwwnww',[N,W,W]),look(slant(R),'wrwwrwwrw',[R,W,W]),look(board('cross',.27,1.21),'bwwwwwwwb',[B,W,W]),look(palms(0x74bf3f,0x3b8a2c),'gwybwmwtg',[G,W,Y]),
 look(shield,'rwwrwrwwr',[R,W,W]),look(board('firm',.27,1.19),'ywbywybwy',[Y,W,B]),look(arcade(V),'wvwwvwwvw',[V,W,W]),look(forks(0xc8b184),'zrzzrzzrz',[Z,R,W]),look(hoops([R,Y,0x2f9fd0,G,V]),'rwywtwgwv',[0x2f9fd0,W,Y]),
 look(board('poster',.27,1.10),'kkwkkkwkk',[K,W,W]),look(laths(0x57b43c),'gwwgwgwwg',[G,W,W])
]
// Pampelonne: sea colours, much white, one black and one in brass.
const epiLooks:readonly Look[]=[
 look(branch(0x2358a8),'bwbbwbbwb',[B,W,W]),look(waist(N),'wnwwwwwnw',[N,W,W]),look(board('poster',.27,1.10),'kkwkkkwkk',[K,W,W]),look(branch(0x9fd3b4),'awwawawwa',[0x9fd3b4,W,W]),look(horses,'wwnwwwnww',[W,N,W]),
 look(dial(N),'wnwwnwwnw',[N,W,W]),look(slant(R),'rwrwwwrwr',[R,W,W]),look(branch(0xe2b23a),'ywwywywwy',[Y,W,W]),look(palms(0x4fae5a,0x2e7d3c),'gwtwmwtwg',[G,W,0x2f9fd0]),look(seahorse,'ywbwbwbwy',[Y,W,B]),
 look(arcade(0xf4f3ee),'wmwwvwwmw',[W,0xe8792a,V]),look(laths(0x7fc3e0),'twwtwtwwt',[0x2f9fd0,W,W])
]
export type Show={looks:readonly Look[]}
export const shows:Partial<Record<number,Show>>={6:{looks:tourLooks},28:{looks:epiLooks}}
export const lookOf=(d:Pick<Design,'site'|'make'>):Look|undefined=>{const s=shows[d.site];return s?.looks[((d.make%s.looks.length)+s.looks.length)%s.looks.length]}
export const showTones=(d:Design):Tones|undefined=>lookOf(d)?.tones as Tones|undefined
// Low printed boards that lean on a back foot: what stands under the poles where nothing grows.
export function leaning(j:Job,d:Design){
 const {k,w,F}=j,tone=painted(lookOf(d)!.tones[0],{rough:.4,wear:.4}),h=Math.min(F,.52),n=2,s=2*w/n
 for(let i=0;i<n;i++)k.in(-w+s*(i+.5),.012,.03,()=>{
  k.box(white,0,h/2,0,s-.02,h-.012,.022,{b:.003});k.box(tone,0,h-.03,.001,s-.02,.05,.026,{b:.003});k.box(tone,0,.03,.001,s-.02,.05,.026,{b:.003});for(const e of [-1,1])k.box(white,e*s*.32,h*.42,-.10,.035,h*.86,.022,{b:0,rx:-.42})
  if(h>.24){const t=Math.min(h-.13,(s-.2)/4);k.face(M('paint',0xffffff,{art:pic(d.site,(i+d.make)%2?'bandTown':'band'),rough:.42,wear:.1}),0,h/2,.0125,t*4,t)}
 },{rx:-.05})
}

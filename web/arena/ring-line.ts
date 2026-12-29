// Start and finish in the way of each place: a pair of signs outside the
// photocells, and the posts that carry the red and white flags. The flags keep
// their colours everywhere, because a rider reads them: red right, white left.
import * as T from 'three'
import {arc,Craft,gilt,iron,lamp,M,painted,pantiles,type Mat,type P2} from './fences-craft'
import {identity} from './identity'
import {ringLot} from './planters-lot'
const {PI,cos,sin,max}=Math
// Letters as strokes in a field one by one.
const strokes:Record<string,P2[][]>={
 S:[[[1,.84],[.78,1],[.22,1],[0,.84],[0,.66],[.22,.52],[.78,.48],[1,.34],[1,.16],[.78,0],[.22,0],[0,.16]]],T:[[[0,1],[1,1]],[[.5,1],[.5,0]]],
 A:[[[0,0],[.5,1],[1,0]],[[.2,.36],[.8,.36]]],R:[[[0,0],[0,1],[.72,1],[1,.86],[1,.64],[.72,.5],[0,.5]],[[.52,.5],[1,0]]],
 F:[[[0,0],[0,1],[1,1]],[[0,.53],[.82,.53]]],I:[[[.5,0],[.5,1]]],N:[[[0,0],[0,1],[1,0],[1,1]]],H:[[[0,0],[0,1]],[[1,0],[1,1]],[[0,.52],[1,.52]]],
 K:[[[0,0],[0,1]],[[1,1],[0,.42]],[[.34,.60],[1,0]]],U:[[[0,1],[0,.20],[.24,0],[.76,0],[1,.20],[1,1]]],
 D:[[[0,0],[0,1],[.62,1],[1,.74],[1,.26],[.62,0],[0,0]]],E:[[[1,0],[0,0],[0,1],[1,1]],[[0,.53],[.80,.53]]],P:[[[0,0],[0,1],[.74,1],[1,.86],[1,.62],[.74,.48],[0,.48]]],V:[[[0,1],[.5,0],[1,1]]],L:[[[0,1],[0,0],[1,0]]],O:[[[.26,0],[0,.22],[0,.78],[.26,1],[.74,1],[1,.78],[1,.22],[.74,0],[.26,0]]],
 M:[[[0,0],[0,1],[.5,.42],[1,1],[1,0]]],Z:[[[0,1],[1,1],[0,0],[1,0]]],G:[[[1,.82],[.76,1],[.24,1],[0,.80],[0,.20],[.24,0],[.76,0],[1,.20],[1,.46],[.58,.46]]],C:[[[1,.82],[.76,1],[.24,1],[0,.80],[0,.20],[.24,0],[.76,0],[1,.18]]],B:[[[0,0],[0,1],[.70,1],[.95,.87],[.95,.65],[.70,.52],[0,.52]],[[.70,.52],[1,.38],[1,.14],[.74,0],[0,0]]],
 J:[[[.86,1],[.86,.20],[.66,0],[.26,0],[.06,.20]]],
 'É':[[[1,0],[0,0],[0,.84],[1,.84]],[[0,.45],[.80,.45]],[[.42,.97],[.74,1.12]]],'Å':[[[0,0],[.5,.84],[1,0]],[[.2,.30],[.8,.30]],[[.5,.90],[.62,.95],[.62,1.07],[.5,1.12],[.38,1.07],[.38,.95],[.5,.90]]],
}
function word(k:Craft,text:string,mat:Mat,x:number,y:number,z:number,w:number,h:number,down=false){
 const n=text.length,cell=down?h/n:w/n,W=down?w*.62:cell*.66,H=down?cell*.70:h,t=max(.011,down?H*.17:Math.min(H*.17,cell*.20))
 for(let i=0;i<n;i++)for(const path of strokes[text[i]]){
  const narrow=text[i]==='I'?.6:1,cx=down?x:x-w/2+(i+.5)*cell,cy=down?y+h/2-(i+.5)*cell:y
  k.bar(mat,path.map(([u,v]):P2=>[cx+(u-.5)*W*narrow,cy+(v-.5)*(H-t)]),z,t,.012)
 }
}
const both=(k:Craft,fn:()=>void)=>{fn();k.in(0,0,0,fn,{ry:PI})}
const black=painted(0x17191c,{wear:.2}),white=painted(0xf6f3ea,{wear:.4})
// Printed letters. Paint that has come off in spots makes a small word unreadable.
const print=painted(0xf6f3ea,{wear:.04})
const dark=(c:number)=>{const q=new T.Color(c);return .3*q.r+.59*q.g+.11*q.b<.30}
type Ask={k:Craft,text:string,end:boolean,a:number,b:number,c:number,town?:string}
// On a pier the board hangs on both faces: one in its middle would show only its ends.
// The sign: a framed board, the word on both faces, checks under a finish.
function sign({k,text,end,a,b,c}:Ask,y:number,w=.98,h=.34,ground=a,rim:Mat=painted(b,{wear:.5})){
 k.box(rim,0,y,0,w+.06,h+.06,.032);k.box(painted(ground,{wear:.35}),0,y,0,w,h,.044,{b:0})
 both(k,()=>{
  word(k,text,dark(ground)?white:black,0,y+(end?.045:.01),.028,w*.86,h*(end?.46:.60))
  if(end)for(let i=0;i<14;i++)for(let j=0;j<2;j++)k.box((i+j)%2?black:white,-w/2+w*(i+.5)/14,y-h/2+.028+j*.040,.0225,w/14,.040,.004,{b:0})
  else k.box(painted(c),0,y-h/2+.028,.0225,w*.92,.022,.004,{b:0})
 })
}
const pier=(k:Craft,m:Mat,cap:Mat,h:number,w=.44)=>{k.box(m,0,h/2,0,w,h,w,{b:.012});k.box(cap,0,.07,0,w+.10,.14,w+.10,{b:.015});k.box(cap,0,h+.035,0,w+.12,.07,w+.12,{b:.015});k.ball(cap,0,h+.17,0,.12,14)}
const makes:Record<string,(q:Ask)=>void>={
 // The box of a tour: navy cloth on foam, knee high, with the town on it, and the word on a board that sticks out of its top.
 block({k,text,end,town}){
  const n=painted(0x18284a,{rough:.62,wear:.25}),r=painted(end?0xb3222a:0x2c7a45,{rough:.45,wear:.2});k.box(n,0,.31,0,1.06,.58,.40,{b:.018});k.box(r,.02,.70,0,.70,.22,.045,{b:.004});for(const x of [-.42,.42])k.box(black,x,.012,0,.08,.024,.44,{b:0})
  both(k,()=>{word(k,text,white,.02,.70,.028,.60,.12);if(town)word(k,town,white,0,.30,.206,.86,.17)})
 },
 // The box of the tour as it stands in Monaco: navy sheet as high as a hip on two white timbers, the town and the flag of the club on it, the word
 // on a white plate that somebody has stuck into its top, off the middle. The eye of the clock stands beside it on a tripod of its own.
 feet({k,text,town}){
  const n=painted(0x1c2b59,{rough:.50,wear:.42}),w=painted(0xecebe6,{rough:.6,wear:.75}),t=painted(0x15171a,{rough:.45,wear:.3}),h=.93
  for(const x of [-.36,.38])k.in(x,0,.02*x,()=>k.cut(w,[[-.56,0],[.56,0],[.50,.085],[-.50,.085]],0,.135,{b:.006}),{ry:PI/2+.03*x})
  k.box(n,0,.085+h/2,0,1.02,h,.30,{b:.007});for(const e of [-1,1])k.box(t,e*.512,.60,.02,.006,.035,.12,{b:0})
  k.box(painted(0xf4f3ef,{rough:.4,wear:.2}),.24,.085+h+.085,-.03,.40,.17,.02,{b:.002})
  for(const e of [0,PI])k.in(0,0,0,()=>word(k,text,black,e?-.24:.24,.085+h+.088,e?.043:-.017,.32,.085),{ry:e})
  both(k,()=>{if(town)word(k,town,print,.0,.80,.153,.72,.105);k.cut(print,[[-.075,.655],[.085,.615],[-.075,.575]],.153,.004,{b:0});k.box(print,-.085,.60,.153,.012,.13,.004,{b:0})})
  const X=-.80,Z=.10;for(let i=0;i<3;i++){const a=.5+i*2.094;k.rod(t,[X+.27*cos(a),.0,Z+.27*sin(a)],[X+.02*cos(a),.72,Z+.02*sin(a)],.011,.013,6);k.rod(t,[X+.15*cos(a),.33,Z+.15*sin(a)],[X,.40,Z],.006,.006,4)}
  k.rod(t,[X,.66,Z],[X,1.02,Z],.012,.012,6);k.box(t,X,1.08,Z,.085,.13,.11,{b:.006});k.turn(painted(0xb3171b,{rough:.2}),[[.022,0],[.024,.012],[0,.014]],X-.043,1.085,Z,{n:10,rz:PI/2})
 },
 // A turned post in the paint of the show, ringed, with a gilded ball.
 column(q){const {k,a,b,c}=q,m=painted(a);k.turn(white,[[.24,0],[.25,.05],[.17,.10],[.16,.22],[.19,.25],[0,.25]],0,0,0,{n:18});k.turn(m,[[.075,.25],[.085,.40],[.07,.44],[.062,2.05],[.09,2.09],[.09,2.13],[0,2.14]],0,0,0,{n:14});for(const y of [.62,.72,1.98])k.turn(painted(y>1?c:b),[[.071,y],[.075,y+.012],[.075,y+.043],[.071,y+.055]],0,0,0,{n:14});k.ball(gilt(),0,2.22,0,.085,14);sign(q,1.62)},
 // A slab of the stone of the place, cut words, a small gable.
 stele(q){const {k,text,end,a}=q,m=stones[a]??M('travertine',0xf0dfbf,{wear:.3});k.box(m,0,.08,0,.98,.16,.40,{b:.02});k.box(m,0,.20,0,.86,.08,.30,{b:.012});k.cut(m,[[-.38,.24],[.38,.24],[.35,1.52],[-.35,1.52]],0,.17,{b:.01});k.box(m,0,1.55,0,.80,.06,.25,{b:.012});k.cut(m,[[-.40,1.58],[.40,1.58],[.40,1.62],[0,1.80],[-.40,1.62]],0,.22,{b:.008});both(k,()=>{word(k,text,painted(dark(a)?a:0x4a3a2a,{wear:.2}),0,1.28,.090,.58,.20);k.box(gilt(),0,1.08,.087,.52,.012,.006,{b:0});if(end)for(let i=0;i<8;i++)for(let j=0;j<3;j++)if((i+j)%2)k.box(painted(0x4a3a2a),-.28+i*.08,.50+j*.08,.090,.078,.078,.006,{b:0})})},
 // Two peeled posts, a shingle roof and a board on chains.
 timber(q){const {k,b}=q,w=M('oak',0x8a5a34,{wear:.4});for(const s of [-1,1]){k.rod(w,[s*.58,0,0],[s*.56,1.98,0],.085,.07,9);k.beam(w,[s*.56,1.45],[s*.26,1.86],0,.06,.06)}k.box(w,0,1.92,0,1.42,.10,.12);for(const s of [-1,1])k.in(0,2.06,s*.13,()=>k.box(M('shingle',0x8b6a4c,{wear:.3}),0,0,0,1.62,.035,.40,{b:0}),{rx:s*.62});for(const s of [-1,1])k.rod(iron(0x2a2d31),[s*.36,1.87,0],[s*.36,1.70,0],.008,.008,5);sign({...q,c:b},1.52,.94,.32,q.a,w);for(const s of [-1,1])k.ball(M('stone',0x8c877c),s*.60,.05,.02,[.20,.13,.17],8)},
 // A black box as high as a hip, a printed board on top with the word, as at the boards of the ring behind it.
 upright(q){const {k,text}=q,n=painted(0x1b1c1f,{rough:.5,wear:.4}),w=painted(0xeeece6,{rough:.5,wear:.35});k.box(black,0,.012,0,.72,.024,.46,{b:.004});k.box(n,0,.52,0,.60,1.0,.32,{b:.006});k.box(w,0,1.16,0,.74,.24,.045,{b:.004});for(const s of [-1,1])k.box(black,s*.24,1.03,0,.03,.05,.03);both(k,()=>{word(k,text,painted(0x1b1c1f),0,1.16,.024,.62,.15);word(k,'ALFURSAN',print,0,.72,.162,.48,.085);k.box(print,0,.58,.162,.40,.006,.004,{b:0});word(k,'ALULA',print,0,.48,.162,.24,.065)})},
 // A navy box that narrows towards the top, as sponsors give them, a red plate on it with the word.
 plinth(q){const {k,text}=q,n=painted(0x1b2242,{rough:.45,wear:.3}),r=painted(0xc02b30,{rough:.5,wear:.3}),h=.78;k.cut(n,[[-.52,.02],[.52,.02],[.36,h],[-.36,h]],0,.46,{b:.008});k.box(black,0,.012,0,1.06,.024,.50,{b:.004});k.box(r,0,h+.12,0,.54,.20,.05,{b:.006});for(const s of [-1,1])k.box(black,s*.18,h+.02,0,.03,.06,.03);both(k,()=>{word(k,text,print,0,h+.12,.031,.46,.13);word(k,'MARKOPOULO',print,0,.40,.240,.74,.15)})},
 // One smooth block, the word from top to bottom.
 pylon(q){const {k,text,end,a,b,c}=q;k.box(black,0,.03,0,.74,.06,.50,{b:.006});k.box(painted(a,{rough:.3,wear:.2}),0,1.18,0,.44,2.24,.24,{b:.012});k.box(painted(c),-.225,1.18,0,.012,2.24,.246,{b:0});both(k,()=>{word(k,text,dark(a)?white:black,0,1.36,.124,.34,1.62,true);if(end)for(let i=0;i<6;i++)for(let j=0;j<4;j++)k.box((i+j)%2?black:white,-.183+i*.0733,.16+j*.0733,.122,.0733,.0733,.004,{b:0});else k.box(painted(b),0,.27,.122,.44,.22,.004,{b:0})})},
 // What the tour carries with it: a box of sheet in the paint of the show on two white feet, with a horseshoe on both faces, and on its
 // corner a small plate with the word.
 crate(q){const {k,text,a}=q,ink=dark(a)?white:painted(0x1b2c55);for(const s of [-1,1])k.box(painted(0xf1efe8,{wear:.5}),s*.32,.045,0,.14,.09,.52,{b:.01});k.box(painted(a,{rough:.45,wear:.08}),0,.47,0,.88,.76,.22,{b:.006})
  k.box(painted(0xf4f3ee,{wear:.3}),.19,.935,0,.40,.17,.03,{b:.002});for(const e of [0,PI])k.in(0,0,0,()=>word(k,text,black,e?-.19:.19,.935,.017,.33,.085),{ry:e});for(const e of [0,PI])k.in(0,0,0,()=>{k.cut(ink,[...arc(0,.50,.17,.19,-.9,PI+.9,20),...arc(0,.50,.115,.135,PI+.9,-.9,20)],.112,.004,{b:0});k.box(ink,0,.20,.112,.62,.018,.004,{b:0})},{ry:e})},
 // A white spar with a yard, signal flags and a ring of rope round the word.
 mast(q){const {k,text,end,a,b,c}=q;k.turn(iron(0x2a2d31),[[.26,0],[.26,.04],[.08,.08],[.07,.20]],0,0,0,{n:14});k.rod(white,[0,.08,0],[0,2.55,0],.045,.032,10);k.ball(gilt(),0,2.60,0,.055,10);k.rod(M('oak',0x9a6a3c),[-.52,2.12,0],[.52,2.12,0],.022,.022,7)
  for(const [i,s] of [-1,1].entries())for(let j=0;j<2;j++){const y=1.99-j*.26,m=M('canvas',[a,b,c,0xf6f3ea][(i*2+j)%4],{rough:.8,glow:.12});k.rod(white,[s*.44,2.12,0],[s*.44,y-.12,0],.006,.006,4);k.cut(m,[[s*.44,y+.10],[s*.70,y+.03],[s*.70,y-.05],[s*.44,y-.10]],.0,.008,{b:0})}
  const r=.43,y=1.16;both(k,()=>{k.cut(painted(end?0xf6f3ea:a),arc(0,y,r-.04,r-.04,0,2*PI,28).slice(0,-1),.012,.02,{b:.002});word(k,text,end||!dark(a)?black:white,0,y,.026,.60,.17)});const P=arc(0,y,r,r,0,2*PI,25).slice(0,-1);for(let i=0;i<24;i++){const [x,v]=P[i],[u,w]=P[(i+1)%24];k.rod(painted(i%6<3?0xf6f3ea:0xd0353a),[x,v,0],[u,w,0],.055,.055,8)}},
 // An iron arm with a lantern, the sign hangs below.
 lantern(q){const {k,a}=q,m=iron(0x23282a);k.turn(m,[[.22,0],[.22,.05],[.12,.10],[.10,.30],[.13,.33],[.05,.44],[.042,2.25],[.07,2.28],[.03,2.36]],0,0,0,{n:12});const L=[[.09,2.36],[.14,2.66]] as const;for(let i=0;i<6;i++){const t=i*PI/3;k.rod(m,[L[0][0]*cos(t),L[0][1],L[0][0]*sin(t)],[L[1][0]*cos(t),L[1][1],L[1][0]*sin(t)],.008,.008,4)}k.turn(lamp(a===0xb4262a?0xff5a3a:0xffdca0,.5),[[.08,2.38],[.13,2.65]],0,0,0,{n:6});k.turn(m,[[.18,2.66],[.09,2.80],[.02,2.84],[0,2.92]],0,0,0,{n:6});for(const s of [-1,1])k.rod(m,[0,1.98,0],[s*.52,1.98,0],.014,.014,6);for(const s of [-1,1])k.rod(m,[s*.42,1.98,0],[s*.42,1.80,0],.007,.007,4);sign(q,1.62,.94,.34)},
 brick(q){const {k}=q,b=M('brick',0xb06a52,{wear:.3}),s=M('stone',0xd9d2c2,{wear:.3});pier(k,b,s,1.62);k.box(iron(0x23282a),0,1.22,0,.50,.05,.50);for(const s of [-1,1])k.in(0,0,s*.27,()=>sign(q,1.22,.92,.32))},
 lime(q){const {k,c}=q,m=M('plaster',0xfaf7ee,{wear:.5,rough:.9}),t=M('clay',0xc7693f,{wear:.35,rough:.8});k.box(m,0,.86,0,.50,1.72,.42,{b:.02});k.box(painted(c),0,.13,0,.515,.26,.435,{b:.004});for(const e of [0,PI])k.in(0,0,0,()=>pantiles(k,t,-.30,.30,1.84,0,.30,.12,.13),{ry:e});k.rod(t,[-.32,1.88,0],[.32,1.88,0],.05,.05,8);k.in(0,0,0,()=>sign(q,1.24,.92,.32),{s:[1,1,10]})},
 coral(q){const {k}=q;pier(k,M('coral',0xe8d7ba,{wear:.3}),M('coral',0xf6ecd8,{wear:.2}),1.62,.46);for(const s of [-1,1])k.in(0,0,s*.27,()=>sign(q,1.20,.94,.34))}
}
const stones:Record<number,Mat>={0x0f63a8:M('marble',0xf4f1ea,{wear:.25}),0xcdbb97:M('travertine',0xf0dfbf,{wear:.3}),0xb9643c:M('sandstone',0xe0a878,{wear:.3}),0x0f6a52:M('stone',0xb9a78e,{wear:.3})}
const towns:Record<number,string>={6:'MONACO',28:'PAMPELONNE',29:'CASCAIS',18:'FALSTERBO',31:'BARCELONA',30:'VEJER'}
// By the row of the arena.
// The height of the crate stands in entry.ts.
const kinds='plinth column timber lantern stele column feet lantern pylon column brick column column mast brick pylon timber mast block crate crate crate crate crate lantern pylon timber upright feet feet block block'.split(' ')
// What crowns the post of a flag, and its paint: white, or the paint of the show.
const crowns='ball ball cone spear ball ball disc spear disc spear disc ball ball ball disc disc cone ball disc ball disc disc cone ball spear disc cone cone disc disc disc disc'.split(' ')
const outfit=(root:T.Object3D,low:boolean,seed:number,at:T.Matrix4,make:(k:Craft)=>void)=>{
 const lot=ringLot(root);if(!lot)return false
 const k=new Craft(low,seed,low?.3:.7);make(k);root.updateWorldMatrix(true,false);lot.craft.take(k,at.premultiply(root.matrixWorld));return true
}
// How the word is written there. Most of the world jumps from START to FINISH.
const french=['DÉPART','ARRIVÉE'],spanish=['SALIDA','META'],german=['START','ZIEL'],swedish=['START','MÅL'],portuguese=['PARTIDA','CHEGADA']
const says:Record<number,string[]>={1:german,4:['PARTENZA','ARRIVO'],5:french,8:french,11:french,12:french,13:french,14:german,15:swedish,16:german,18:swedish,22:spanish,23:portuguese,30:spanish,31:['SORTIDA','ARRIBADA']}
// Which sides have a sign: b both, r and l one only, and - where the two flags have to
// do, as at most shows. Behind it how far it stands off and how far from the line.
const spots='r r l r b - r l b r l - b r l b l - b r - b l r - - - - l b r l'.split(' ')
// Beside the line at x, turned a little to the rider who comes from +z. True also where
// the place wants no sign, so that nobody puts another one there.
export function lineSign(local:T.Object3D,site:number,x:number,side:number,end:boolean,low:boolean){
 const want=spots[site]??'b';if(want==='-'||want==='r'&&side<0||want==='l'&&side>0)return !!ringLot(local)
 const [a,b,c]=identity(site).paint,o=(n:number)=>{const q=Math.sin(site*17.3+side*5.1+(end?9.7:0)+n*31.7)*9371.13;return q-Math.floor(q)}
 return outfit(local,low,site*17+side+(end?5:0),new T.Matrix4().makeRotationY(-side*(.02+.34*o(1))).setPosition(x+side*(.42*o(2)-.18),0,1.1*o(3)-.55),k=>makes[kinds[site]??'column']({k,town:towns[site],text:(says[site]??['START','FINISH'])[end?1:0],end,a,b,c}))
}
export function flagPost(local:T.Object3D,site:number,x:number,h:number,z:number,low:boolean){
 const [a,b,c]=identity(site).paint,own=dark(a)?a:dark(b)?b:c
 return outfit(local,low,site*19+3,new T.Matrix4().setPosition(x,0,z),k=>{
  // White where the flag hangs, so that its colour stands clear of the post.
  k.rod(white,[0,0,0],[0,h,0],.032,.030,low?7:12);k.rod(painted(own),[0,.02,0],[0,.34,0],.036,.036,low?7:12);k.rod(painted(c),[0,.34,0],[0,.37,0],.038,.038,low?7:12)
  const top=crowns[site]??'ball'
  if(top==='ball')k.ball(gilt(),0,h+.03,0,.042,low?7:12)
  else if(top==='spear')k.turn(gilt(),[[.034,h],[.040,h+.015],[.016,h+.03],[.030,h+.06],[0,h+.14]],0,0,0,{n:low?6:10})
  else if(top==='cone')k.turn(painted(own),[[.040,h-.005],[.040,h+.01],[0,h+.075]],0,0,0,{n:low?6:10})
  else k.turn(painted(own),[[.042,h-.01],[.042,h+.012],[.034,h+.018],[0,h+.02]],0,0,0,{n:low?7:12})
 })
}

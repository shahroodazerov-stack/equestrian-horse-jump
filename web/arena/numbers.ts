// The number beside each jump. Every place cuts its own: a marble slab in
// Athens, a street sign in Dublin, a cow bell in St. Gallen. The figure is the
// same everywhere, because a rider has to read it from thirty metres.
import * as T from 'three'
import {stops} from '../../content/circuit'
import {arc,Craft,craftMaterial,gilt,iron,lamp,loadCraft,M,painted,pantiles,rect,spiral,type Mat,type P2} from './fences-craft'
import {artwork,hasArt,pic} from './fences-paint'
import {capital,figures} from './numbers-figures'
import {identity,type Marker} from './identity'
import {ringLot} from './planters-lot'
import {lorries} from './real/lots'
const {PI,sin,cos,min}=Math

// Figures fit a field w by h and stand `z` proud of what carries them.
export function figure(k:Craft,label:string,mat:Mat,x:number,y:number,z:number,w:number,h:number,d=.008){
 const cells=[...label.toUpperCase()].map(a=>figures[a]).filter(Boolean),gap=26
 const wide=cells.reduce((n,[q])=>n+q-gap,gap),s=min(h/capital,w/wide)
 let at=x-wide*s/2
 for(const [q,...loops] of cells){
  const [outer,...holes]=loops.map(l=>{const p:P2[]=[];for(let i=0;i<l.length;i+=2)p.push([at+l[i]*s,y+(l[i+1]-capital/2)*s]);return p})
  k.cut({wear:.12,...mat},outer,z+d/2,d,{b:.0015,holes});at+=(q-gap)*s
 }
}
// The same on the face and on the back.
const both=(k:Craft,fn:()=>void)=>{fn();k.in(0,0,0,fn,{ry:PI})}
const black=0x15181c,ink=painted(black,{wear:.15})
const bolt=(k:Craft,m:Mat,x:number,y:number,z:number,r=.009)=>k.in(x,y,z,()=>k.turn(m,[[r,0],[r,.004],[r*.55,.007],[0,.007]],0,0,0,{n:7}),{rx:PI/2})
const roman=(l:string)=>{const n=parseInt(l);return ['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII'][n]+l.replace(/^\d+/,'')}
type Make=(k:Craft,label:string,paint:[number,number,number],site:number)=>void
const makes:Record<Marker,Make>={
 // A grave stele without the grave: base, slab that narrows upwards, small gable.
 slab(k,l,[b,,g]){
  const m=M('marble',0xf4f1ea,{wear:.25})
  k.box(m,0,.045,0,.60,.09,.27);k.box(m,0,.115,0,.53,.05,.21,{b:.012})
  k.cut(m,[[-.225,.14],[.225,.14],[.205,.66],[-.205,.66]],0,.10,{b:.007});k.box(m,0,.675,0,.47,.035,.145,{b:.008})
  k.cut(m,[[-.235,.692],[.235,.692],[.235,.715],[0,.80],[-.235,.715]],0,.125,{b:.005})
  for(const x of [-.205,0,.205])k.cut(m,arc(x,x?.725:.80,.034,.045,-.1,PI+.1,8),0,.06)
  both(k,()=>{figure(k,l,painted(b,{wear:.25}),0,.41,.051,.36,.39,.004);k.box(painted(g),0,.165,.052,.33,.010,.004)})
 },
 lozenge(k,l,[g,w,y]){
  const m=painted(w)
  k.box(m,0,.022,0,.34,.044,.30);k.box(m,0,.44,0,.095,.82,.095,{b:.012});k.turn(m,[[.075,0],[.075,.02],[.04,.04],[.055,.075],[.03,.11],[0,.118]],0,.85,0,{n:12})
  for(const s of [-1,1])k.beam(m,[s*.14,.045],[s*.03,.2],0,.03,.035)
  k.cut(painted(w),[[0,.25],[.325,.575],[0,.90],[-.325,.575]],0,.126,{b:.005})
  both(k,()=>{k.cut(painted(g),[[0,.285],[.29,.575],[0,.865],[-.29,.575]],.0635,.010,{b:.004});figure(k,l,painted(0xffffff,{wear:.15}),0,.575,.0675,.32,.31);for(const [x,y_] of [[0,.315],[0,.835],[.26,.575],[-.26,.575]])bolt(k,gilt({c:y}),x,y_,.0685)})
 },
 // Routed out of one slab with the bark left on, bolted between two posts.
 timber(k,l,[r,w]){
  for(const s of [-1,1]){k.turn(M('bark',0x7a6148,{wear:.2}),[[.052,0],[.050,.80],[.044,.815]],s*.30,0,0,{n:11});k.turn(M('wood',0xb9a27e,{wear:.2}),[[.044,.815],[0,.822]],s*.30,0,0,{n:11})}
  const e:P2[]=[...Array.from({length:13},(_,i):P2=>[-.335+.67*i/12,.27+.014*sin(i*2.3)]),...Array.from({length:13},(_,i):P2=>[.335-.67*i/12,.70+.018*sin(i*1.7+1)])]
  k.cut(M('oak',0x7b4a28,{rough:.5,wear:.35,turn:true}),e,.055,.062,{b:.013})
  k.cut(painted(r,{wear:.6}),[[-.27,.325],[.27,.325],[.27,.645],[-.27,.645]],.088,.006);figure(k,l,painted(w,{wear:.3}),0,.485,.091,.44,.30)
  k.box(painted(r),0,.485,-.024+.044,.6,.36,.03);k.in(0,0,0,()=>figure(k,l,painted(w),0,.485,-.005,.44,.30),{ry:PI})
  for(const s of [-1,1])for(const y of [.35,.62])bolt(k,iron(black),s*.30,y,.087,.015)
 },
 'street-sign'(k,l,[g,w,y]){
  const p=iron(0x101613)
  k.turn(p,[[.15,0],[.15,.025],[.11,.04],[.07,.05],[.045,.10],[.034,.12],[.03,.42]],0,0,0,{n:14});k.turn(p,[[.03,.42],[.045,.43],[.045,.445],[.03,.455],[.03,.86],[.042,.868],[.02,.885],[.036,.92],[.028,.95],[0,.962]],0,0,0,{n:12})
  k.cut(painted(w,{rough:.2}),rect(-.29,.50,.58,.335),.042,.012,{b:.004})
  for(const [z,q] of [[.0485,0],[-.0355,PI]] as const)k.in(0,0,0,()=>{k.cut(painted(g,{rough:.16,wear:.35}),rect(-.272,.518,.544,.299),q?.0365:.0505,.006,{b:.003});figure(k,l,painted(0xffffff,{rough:.2,wear:.15}),0,.668,q?.0395:.0535,.46,.235,.003);for(const x of [-.25,.25])bolt(k,gilt({c:y}),x,.668,q?.0395:.0535)},{ry:q}),void z
  for(const y of [.56,.78])k.box(p,0,y,.018,.08,.03,.045)
 },
 // Travertine base, a tablet with a round head, letters filled with red.
 tablet(k,l,[,r]){
  const t=M('travertine',0xd9c6a2,{wear:.3}),m=M('marble',0xefe6d3,{wear:.2})
  k.box(t,0,.055,0,.62,.11,.30,{b:.01});k.box(t,0,.14,0,.52,.06,.23,{b:.018})
  k.cut(m,[[-.225,.17],[.225,.17],[.225,.62],...arc(0,.62,.225,.225,0,PI,16)],0,.095,{b:.009});k.cut(t,[...arc(0,.62,.255,.255,-.05,PI+.05,18),...arc(0,.62,.222,.222,PI+.05,-.05,18)],0,.12,{b:.006})
  both(k,()=>{figure(k,l,painted(r,{wear:.25}),0,.545,.048,.33,.35,.004);figure(k,roman(l),painted(0x3d2a22,{wear:.25}),0,.245,.048,.32,.085,.003)})
 },
 'house-number'(k,l,[g,,y]){
  const p=iron(g)
  for(const s of [-1,1]){k.bar(p,[[s*.16,.0],[s*.15,.35],[s*.10,.86]],.03,.026,.012);k.bar(p,spiral(s*.205,.055,.055,1.1,s>0?PI:0,s>0?-1:1),.03,.012,.018);k.bar(p,[[s*.05,.12],[s*.10,.26],[s*.15,.30]],.03,.010,.014)}
  k.rod(p,[0,.80,.02],[0,.01,-.24],.011,.011,6);k.box(p,0,.32,.03,.34,.026,.03);k.box(p,0,.845,.03,.23,.022,.026);k.box(p,0,.90,.03,.012,.08,.012);k.ball(gilt({c:y}),0,.95,.03,.022,8)
  // Vitreous enamel bulges a little: deep blue in a white and green rim.
  const q=(m:Mat,a:number,b:number,z:number,back=false)=>k.skin(m,8,6,(u,v)=>[(u-.5)*a,.585+(v-.5)*b,z+.022*(1-(2*u-1)**2)*(1-(2*v-1)**2)],{t:back?.002:0,back})
  q(painted(0x2b6b55,{rough:.12}),.50,.46,.045,true);q(painted(0xf4f2ea,{rough:.12}),.476,.436,.0495);q(painted(0x16337f,{rough:.10,wear:.3}),.446,.406,.054)
  figure(k,l,painted(0xffffff,{rough:.14,wear:.1}),0,.585,.0745,.35,.30,.004)
  // Four brass screws through the corners, and the chip each of them has cost the enamel.
  if(!k.low)for(const s of [-1,1])for(const t of [-1,1]){k.turn(iron(0x2a2320,{wear:.9}),[[.016,0],[.014,.002],[0,.0025]],s*.205,.585+t*.182,.0535,{n:9,rx:PI/2,s:[1,1,.8]});k.turn(M('brass',0xb98f47,{metal:.8,rough:.4}),[[.009,0],[.008,.003],[0,.0045]],s*.205,.585+t*.182,.0545,{n:9,rx:PI/2})}
  k.box(p,0,.585,.035,.44,.40,.008);k.in(0,0,0,()=>figure(k,l,painted(0xffffff),0,.585,-.03,.35,.30,.004),{ry:PI})
 },
 // A mast with a yard, stays and one signal flag, on a brass-bound foot.
 // A folding board as every tour has it: two leaves and a hinge, the figure on both.
 'folding-board'(k,l,[,,n]){const m=painted(n,{rough:.4,wear:.3}),w=painted(0xf4f4f0,{wear:.15});for(const s of [0,PI])k.in(0,0,0,()=>k.in(0,.31,.085,()=>{k.box(m,0,0,0,.40,.60,.022,{b:.006});k.box(w,0,-.215,.0115,.30,.018,.002,{b:0});figure(k,l,w,0,.045,.011,.32,.34,.003)},{rx:-.17}),{ry:s});k.rod(iron(0x8b9194),[-.20,.612,0],[.20,.612,0],.010,.010,6)},
 pennant(k,l,[r,w]){
  const m=M('oak',0xa4632c,{rough:.16,wear:.1}),b=gilt()
  k.turn(m,[[.17,0],[.17,.03],[.15,.045],[0,.05]],0,0,0,{n:18});k.turn(b,[[.045,.045],[.04,.09],[.026,.10]],0,0,0,{n:12});k.turn(m,[[.022,.09],[.020,.7],[.013,.96]],0,0,0,{n:10});k.ball(b,0,.972,0,.02,8)
  k.rod(m,[-.27,.875,.0],[.27,.875,.0],.011,.011,7);for(const s of [-1,1]){k.ball(b,s*.275,.875,0,.015,7);k.bar(M('canvas',0xe9e2cf),[[s*.268,.87],[s*.155,.04]],0,.006,0);k.bar(M('canvas',0xe9e2cf),[[s*.268,.88],[0,.955]],0,.005,0)}
  const wind=(x:number,y:number)=>.016*sin(x*13+3.2)*(1.15-(y-.4)*2)+.010*sin((y-.4)*8+x*5),f=(q:Mat,a:number,z:number,y0:number,y1:number)=>k.skin(q,14,8,(u,v)=>{const x=(u-.5)*a,y=y0+(y1-y0)*v;return [x,y,z+wind(x,y)]},{t:.003,scale:[.5,.5]})
  f(M('canvas',r,{rough:.8,wear:.1}),.50,.028,.40,.862);for(const z of [.033,.023])f(M('canvas',w,{rough:.8,wear:.1}),.40,z,.455,.81)
  const n=painted(0x14223f,{wear:0});k.bend=wind;figure(k,l,n,0,.632,.042,.32,.28,.004);k.bend=(x,y)=>-wind(-x,y);k.in(0,0,0,()=>figure(k,l,n,0,.632,-.012,.32,.28,.004),{ry:PI});k.bend=undefined
 },
 'pierced-lantern'(k,l,[r]){
  const b=gilt({c:0xb98643,rough:.34,wear:.2}),n=6,R=.20
  k.turn(b,[[.19,0],[.19,.03],[.15,.05],[.12,.07],[.12,.10],[.21,.13],[.21,.15]],0,0,0,{n:6});k.turn(b,[[.215,.60],[.215,.625],[.17,.65],[.13,.73],[.05,.80],[.03,.83],[.045,.86],[.02,.90],[0,.94]],0,0,0,{n:6})
  k.bar(b,arc(0,.965,.035,.035,0,2*PI,12).slice(0,-1),0,.01,.01,true)
  k.turn(lamp(0xffc877,2.6),[[.165,.15],[.165,.60]],0,0,0,{n:6})
  for(let i=0;i<n;i++)k.in(0,0,0,()=>{
   const q=R*cos(PI/6),h=R*sin(PI/6)
   k.box(b,h,.375,q,.026,.45,.026)
   if(i%3)for(let a=0;a<3;a++)for(let j=0;j<6;j++){const x=(a-1)*.066,y=.185+.075*j;k.bar(b,[[x,y-.034],[x+.03,y],[x,y+.034],[x-.03,y]],q-.004,.011,.012,true)}
   else{k.box(painted(r,{rough:.25}),0,.375,q-.005,.20,.44,.014);k.bar(b,rect(-.09,.17,.18,.41),q+.004,.010,.010,true);figure(k,l,gilt({c:0xffe9bd,rough:.5,metal:.2}),0,.375,q+.002,.165,.27)}
  },{ry:i*PI/3})
 },
 dial(k,l,[r,w]){
  const s=M('zinc',0xbfc5c9,{rough:.3,metal:.9})
  k.turn(s,[[.17,0],[.17,.012],[.03,.02],[.022,.03],[.022,.34]],0,0,-.02,{n:16})
  k.in(0,.60,0,()=>{k.turn(s,[[0,-.04],[.30,-.04],[.31,-.03],[.31,.03],[.295,.04],[.285,.04],[.285,.024]],0,0,0,{n:36});k.turn(painted(w,{rough:.2,wear:.1}),[[.286,.024],[0,.024]],0,0,0,{n:36})},{rx:PI/2})
  for(let i=0;i<60;i++){const a=i*PI/30,big=i%5===0;if(k.low&&!big)continue;k.in(0,.60,0,()=>k.box(painted(black,{wear:0}),0,big?.255:.265,.0255,big?.018:.005,big?.05:.028,.003,{b:0}),{rz:a})}
  figure(k,l,painted(black,{wear:0}),0,.60,.024,.30,.28,.005);k.in(0,.60,0,()=>{k.box(painted(r,{wear:0}),0,.236,.031,.008,.10,.003,{b:0})},{rz:-.62});k.in(0,0,0,()=>figure(k,l,painted(black,{wear:0}),0,.60,.04,.30,.28,.005),{ry:PI})
 },
 'lamp-post'(k,l){
  const p=iron(0x12151a,{rough:.3})
  k.turn(p,[[.13,0],[.13,.05],[.10,.07],[.10,.10],[.065,.13],[.045,.20],[.035,.22],[.032,.34],[.05,.355],[.05,.37],[.035,.385],[.06,.42],[.07,.43]],0,0,0,{n:12})
  const a=.115,b=.165,y=.44,t=.80
  k.box(p,0,y,0,2*a+.03,.022,2*a+.03);k.turn(p,[[b*1.52,t],[b*1.52,t+.018],[b*.95,t+.075],[b*.5,t+.10],[b*.45,t+.13],[.03,t+.155],[.03,t+.17],[0,t+.19]],0,0,0,{n:4});void 0
  for(let i=0;i<4;i++)k.in(0,0,0,()=>{
   k.skin(lamp(0xffdfa8,1.5),1,1,(u,v)=>[(u-.5)*2*(a+(b-a)*v),y+(t-y)*v,a+(b-a)*v],{back:false})
   k.rod(p,[a,y,a],[b,t,b],.010,.010,5);k.box(p,0,t-.004,b,2*b,.02,.018)
   if(i%2===0)k.in(0,(y+t)/2+.004,(a+b)/2+.006,()=>figure(k,l,painted(0x0d0f12,{wear:0}),0,0,0,.235,.285,.005),{rx:(b-a)/(t-y)})
  },{ry:i*PI/2})
 },
 // White like all milestones, worn at the shoulders, cut deep.
 milestone(k,l){
  const m=M('stone',0xf3f1e8,{wear:.55,rough:.75}),p:P2[]=[[-.225,0],[.225,0],[.215,.52],...arc(0,.52,.215,.19,0,PI,14)]
  k.cut(m,p,0,.24,{b:.022});for(const x of [-.17,.05,.19])k.box(M('stone',0x9b968a),x,.02,.15,.12,.05,.09,{ry:x*4,b:.02})
  both(k,()=>figure(k,l,painted(0x101418,{wear:.2}),0,.36,.119,.35,.37,.004))
 },
 cartouche(k,l,[b,,]){
  const g=gilt({rough:.3}),s=M('stone',0xe6dcc6,{wear:.3})
  k.box(s,0,.05,0,.46,.10,.30,{b:.01});k.turn(s,[[.17,.10],[.17,.125],[.12,.15],[.10,.19],[.14,.225],[.15,.24],[0,.24]],0,0,0,{n:4*(k.low?2:4)})
  k.in(0,.60,0,()=>{
   k.in(0,0,0,()=>{k.turn(painted(b,{rough:.18,wear:.1}),[[0,-.03],[.215,-.03],[.225,0],[.19,.028],[0,.04]],0,0,0,{n:28,s:[1,1,1.28]})},{rx:PI/2})
   for(const z of [-.012,.012])k.bar(g,arc(0,0,.236,.292,0,2*PI,34).slice(0,-1),z,.038,.036,true)
   for(const s of [-1,1]){k.bar(g,spiral(s*.21,.27,.075,1.15,s>0?-PI*.5:PI*1.5,s>0?1:-1),0,.028,.05);k.bar(g,spiral(s*.205,-.26,.075,1.15,s>0?PI*.5:PI*.5,s>0?-1:1),0,.028,.05);k.bar(g,[[s*.235,.12],[s*.29,.04],[s*.285,-.06],[s*.232,-.13]],0,.022,.04)}
   for(let i=-3;i<=3;i++)k.in(0,.30,0,()=>k.ball(g,0,.055-.004*i*i,.006,[.018,.050,.016],8),{rz:-i*.36})
   both(k,()=>figure(k,l,gilt({c:0xfff1cf,rough:.42,metal:.15}),0,0,.034,.27,.30,.010))
  })
 },
 // The number cloth of a racehorse, over a rail in the paddock.
 'saddle-cloth'(k,l,[r,w,g]){
  const m=painted(g)
  for(const s of [-1,1]){k.beam(m,[s*.30,0],[s*.27,.80],.11,.045,.032);k.rod(m,[s*.29,.0,-.17],[s*.275,.80,.10],.019,.019,6);k.box(m,s*.285,.27,-.02,.03,.03,.25)}
  k.rod(m,[-.33,.80,.09],[.33,.80,.09],.026,.026,10);k.box(m,0,.27,.11,.56,.036,.025)
  const fold=(x:number,y:number)=>.012*sin(x*16+1.2)*min(1,(.80-y)*2)+.012*sin(y*9+x*4)*min(1,(.80-y)*3)
  const cloth=(q:Mat,a:number,y0:number,dz:number)=>k.skin(q,14,14,(u,v)=>{const x=(u-.5)*a,t=v*1.12,y=t<1?y0+(.80-y0)*t:.80+.031*sin((t-1)/.12*PI/2);return [x,y,t<1?.121+dz+fold(x,y):.09+(.031+dz)*cos((t-1)/.12*PI/2)]},{t:.004,scale:[a,.6]})
  cloth(M('canvas',w,{rough:.85,wear:.1}),.50,.27,0);cloth(M('canvas',r,{rough:.85,wear:.1}),.462,.30,.005)
  k.skin(M('canvas',r,{rough:.85}),6,5,(u,v)=>[(u-.5)*.5,.434+.397*v,.056+.006*sin(u*8)],{t:.004})
  const n=M('canvas',0xffffff,{rough:.8,wear:0});k.bend=fold;figure(k,l,n,0,.545,.129,.38,.34,.004);k.bend=undefined;k.in(0,0,0,()=>figure(k,l,n,0,.62,-.049,.37,.30,.006),{ry:PI})
 },
 lifebuoy(k,l,[,w,r]){
  const m=painted(0xfaf7ee)
  k.box(m,0,.025,0,.46,.05,.30);for(const s of [-1,1])k.beam(m,[s*.17,.05],[s*.10,.80],-.055,.05,.03);k.box(m,0,.28,-.055,.36,.045,.03)
  k.in(0,.57,0,()=>{
   for(let i=0;i<8;i++)k.bar(painted(i%2?r:w,{rough:.35}),arc(0,0,.245,.245,i*PI/4+PI/8,(i+1)*PI/4+PI/8,6),.02,.115,0)
   k.bar(M('canvas',0xeee6d2),arc(0,0,.325,.325,0,2*PI,30).slice(0,-1).map(([x,y],i):P2=>[x*(1-.035*Math.abs(cos(i*PI/7.5))),y*(1-.035*Math.abs(cos(i*PI/7.5)))]),.02,.014,0,true)
   for(let i=0;i<4;i++)k.in(0,0,.02,()=>k.box(M('canvas',0xf7f2e4),.245,0,0,.03,.128,.128,{b:.012}),{rz:i*PI/2+PI/8-.39})
   k.in(0,0,0,()=>k.turn(painted(w,{wear:.2}),[[0,-.018],[.19,-.018],[.19,.012],[0,.012]],0,0,0,{n:26}),{rx:PI/2})
   figure(k,l,painted(0x17386f,{wear:.05}),0,0,.012,.27,.275);k.in(0,0,0,()=>figure(k,l,painted(0x17386f,{wear:.05}),0,0,.018,.27,.275),{ry:PI})
  })
 },
 'brick-pier'(k,l,[b,w]){
  const m=M('brick',0xa8452f,{wear:.3}),s=M('stone',0xcfc6b2,{wear:.4})
  k.box(m,0,.04,0,.50,.08,.36,{b:.004});k.box(m,0,.42,0,.44,.70,.30,{b:.004});k.box(m,0,.755,0,.48,.05,.34,{b:.004});k.box(s,0,.80,0,.54,.045,.40,{b:.012});k.turn(s,[[.30,.82],[.05,.90],[0,.90]],0,0,0,{n:4,ry:PI/4,s:[1,1,.72]})
  both(k,()=>{k.cut(painted(0xffffff),rect(-.18,.20,.36,.48),.155,.022,{b:.004});figure(k,l,ink,0,.44,.166,.30,.36);k.bar(iron(0x2a2f33),rect(-.168,.212,.336,.456),.166,.006,.006,true)})
 },
 enamel(k,l,[b,y]){
  const g=M('granite',undefined,{wear:.35})
  k.box(g,0,.13,0,.46,.26,.30,{b:.02});k.box(iron(0x22262a),0,.33,0,.05,.16,.05)
  const o:P2[]=[...arc(.2,.42,.06,.06,-PI/2,0,5),...arc(.2,.80,.06,.06,0,PI/2,5),...arc(-.2,.80,.06,.06,PI/2,PI,5),...arc(-.2,.42,.06,.06,PI,PI*1.5,5)]
  k.cut(painted(y,{rough:.14}),o,0,.03,{b:.006});both(k,()=>{k.cut(painted(b,{rough:.12,wear:.3}),o.map(([x,q]):P2=>[x*.92,.61+(q-.61)*.90]),.017,.008,{b:.003});figure(k,l,painted(0xffd23f,{rough:.14,wear:.1}),0,.61,.021,.40,.34,.004);for(const x of [-.215,.215])for(const q of [.415,.805])bolt(k,gilt(),x,q,.02,.006)})
 },
 // A cow bell of hammered sheet, wide strap, in a frame of split larch.
 bell(k,l,[r]){
  const p=M('wood',0xa98a62,{wear:.3})
  for(const s of [-1,1]){k.beam(p,[s*.36,0],[s*.29,.92],0,.062,.062,.012);k.box(p,s*.34,.03,0,.075,.06,.36,{b:.012});for(const z of [-1,1])k.rod(p,[s*.34,.05,z*.15],[s*.32,.34,z*.02],.018,.018,6)}
  k.box(p,0,.90,0,.74,.07,.07,{b:.014});for(const s of [-1,1])k.rod(M('oak'),[s*.29,.90,-.05],[s*.29,.90,.055],.011,.011,6)
  k.skin(M('canvas',r,{rough:.6}),4,14,(u,v)=>{const a=PI*(v*1.1-.05);return [.115*cos(a)*(1),.76+.115*sin(a)+.02,(u-.5)*.075]},{t:.008});for(let i=0;i<5;i++)k.ball(gilt(),.115*cos(PI*(.2+.15*i)),.782+.122*sin(PI*(.2+.15*i)),0,.011,6)
  const b=M('brass',0xbd8743,{rough:.32,metal:.8,wear:.2}),pr:P2[]=[[0,.80],[.12,.797],[.158,.77],[.178,.68],[.214,.42],[.238,.30],[.246,.27],[.232,.27],[.20,.50],[0,.55]],flat=.74
  k.turn(b,pr,0,0,0,{n:26,s:[1,1,flat]});k.ball(iron(0x2a2622),0,.265,0,.035,8)
  for(const [y,q] of [[.745,.165],[.33,.231]])k.turn(b,[[q,y-.010],[q+.009,y],[q,y+.010]],0,0,0,{n:26,s:[1,1,flat]})
  // Painted straight on the bronze, over a white ground.
  const R=(y:number)=>.178+(.68-y)*.138,lie=(x:number,y:number)=>flat*Math.sqrt(Math.max(0,R(y)**2-x*x));k.bend=lie
  both(k,()=>{k.skin(painted(0xf5efdf,{wear:.4}),10,10,(u,v)=>{const r=.146*Math.sqrt(v),a=-u*2*PI;return [r*cos(a),.545+r*sin(a),.009]},{t:.001,back:false});figure(k,l,painted(0x1d2a22,{wear:.15}),0,.545,.019,.225,.22,.004)});k.bend=undefined
 },
 'delft-tile'(k,l,[b],site){
  const p=painted(0xf6f3ea)
  for(const s of [-1,1])k.beam(p,[s*.27,0],[s*.20,.92],.0,.04,.03);k.rod(p,[0,.88,-.01],[0,0,-.30],.017,.017,6);k.box(p,0,.21,.012,.56,.05,.07);k.box(p,0,.885,0,.44,.04,.03)
  for(let j=0;j<2;j++)for(let i=0;i<2;i++)k.box(M('glaze',0xffffff,{art:pic(site,'tile'),rough:.12,wear:.05}),(i-.5)*.302,.392+.302*j,.034,.30,.30,.018,{b:.004})
  const o=arc(0,.545,.20,.20,0,2*PI,28).slice(0,-1);k.cut(M('glaze',0xf4f3ec,{rough:.12}),o,.046,.010,{b:.003});k.bar(painted(b,{rough:.12}),o,.0515,.012,.004,true)
  figure(k,l,painted(0x16397f,{rough:.14,wear:.05}),0,.545,.051,.28,.29,.004);k.box(p,0,.545,.018,.60,.60,.012);k.in(0,0,0,()=>figure(k,l,painted(0x16397f),0,.545,-.012,.30,.34,.004),{ry:PI})
 },
 'net-float'(k,l,[r]){
  const p=M('wood',0xb0a591,{wear:.3}),n=M('canvas',0x3d5a4e,{rough:.9})
  k.turn(p,[[.045,0],[.042,.35],[.036,.40]],-.02,0,-.02,{n:8,rz:.03});for(const [x,z,a] of [[-.16,.06,.5],[.17,.02,-.4],[.02,.15,1.2]])k.box(M('stone',0x8d8a82),x,.035,z,.16,.08,.11,{ry:a,b:.03})
  k.ball(painted(r,{rough:.38,wear:.45}),0,.60,0,.255,k.low?14:26);k.turn(painted(0xf6f2e6,{rough:.38,wear:.4}),[[.2545,-.055],[.2595,-.03],[.2595,.03],[.2545,.055]],0,.60,0,{n:26,rz:.0,rx:0});k.ball(iron(0x2b2f33),0,.87,0,.028,8)
  // A net over it, knotted every hand's breadth.
  for(let i=0;i<10;i++){const a=i*PI/5;for(const d of [-1,1]){const w=(t:number)=>{const f=-1.25+2.6*t,g=a+d*1.35*t;return [.262*cos(f)*cos(g),.60+.262*sin(f),.262*cos(f)*sin(g)] as const};for(let j=0;j<6;j++){if(k.low&&j%2)continue;const [x,y,z]=w(j/6),[u,v,q]=w((j+(k.low?2:1))/6);k.rod(n,[x,y,z],[u,v,q],.0045,.0045,3)}}}
  both(k,()=>k.in(0,.60,.236,()=>{k.cut(painted(0xffffff,{wear:.25}),arc(0,0,.178,.178,0,2*PI,24).slice(0,-1),.018,.022,{b:.006});figure(k,l,painted(0x17304c,{wear:.1}),0,0,.029,.275,.26,.005)}))
 },
 'coral-tablet'(k,l,[,g,y]){
  const c=M('coral',0xe6d5b4,{wear:.3})
  k.box(c,0,.05,0,.60,.10,.30,{b:.014});k.cut(c,[[-.245,.10],[.245,.10],[.245,.72],[.19,.72],[.19,.775],[-.19,.775],[-.19,.72],[-.245,.72]],0,.135,{b:.014})
  both(k,()=>{k.bar(painted(g),rect(-.205,.15,.41,.53),.069,.012,.006,true);figure(k,l,painted(g,{wear:.2}),0,.415,.068,.34,.38,.006)})
  // A pineapple for a welcome.
  k.ball(gilt({c:y,rough:.4}),0,.835,0,[.052,.07,.052],10);for(let i=0;i<7;i++)k.in(0,.89,0,()=>k.cut(painted(g),[[-.012,0],[.012,0],[.004,.085-.004*(i%3)],[-.004,.085]],0,.004,{b:0}),{ry:i*.9,rx:.25+.12*(i%3)})
 },
 surfboard(k,l,[p,t,w]){
  const o=(s:number):P2[]=>[...Array.from({length:15},(_,i):P2=>{const v=i/14;return [s*(.205*sin(PI*Math.min(1,.12+v*.98))**.62),.0+.99*v]}),...Array.from({length:14},(_,i):P2=>{const v=1-(i+1)/14;return [-s*(.205*sin(PI*Math.min(1,.12+v*.98))**.62),.99*v]})]
  k.in(0,-.03,0,()=>{
   k.cut(painted(w,{rough:.15,wear:.15}),o(1),0,.055,{b:.017});both(k,()=>{k.cut(painted(p,{rough:.15,wear:.15}),o(1).map(([x,y]):P2=>[x*.80,.5+(y-.5)*.88]),.0272,.004,{b:.001});k.box(M('oak',0x9a6a3c,{rough:.2}),0,.5,.0294,.010,.85,.002,{b:0});k.cut(painted(0xffffff,{rough:.15,wear:.05}),arc(0,.56,.158,.17,0,2*PI,24).slice(0,-1),.0305,.004,{b:.001})
   for(const y of [.17,.24])k.box(painted(t,{rough:.15}),0,y,.03,y<.2?.25:.29,.035,.003,{b:0});figure(k,l,painted(0x173a4a,{wear:0}),0,.56,.0325,.25,.27,.004)})
  },{rx:-.07,ry:.10})
  k.turn(M('soil',0xc9ad7f,{rough:.95}),[[.34,0],[.22,.03],[.09,.055],[0,.06]],0,0,0,{n:12})
 },
 roundel(k,l,[b]){
  const z=M('zinc',0x8f969b,{rough:.42,metal:.85,wear:.4})
  k.box(z,0,.012,0,.36,.024,.36);k.box(z,0,.40,-.03,.05,.78,.03);k.box(z,0,.03,-.03,.12,.03,.09);for(const x of [-.14,.14])for(const y of [-.14,.14])k.turn(z,[[.016,.024],[.016,.036],[0,.037]],x,0,y,{n:6})
  k.in(0,.665,0,()=>{k.turn(painted(0x0e1013,{rough:.3,wear:.25}),[[0,-.014],[.285,-.014],[.29,-.008],[.29,.008],[.285,.014],[0,.014]],0,0,0,{n:40})},{rx:PI/2})
  both(k,()=>{k.bar(painted(0xf7f5ee,{wear:.1}),arc(0,.665,.262,.262,0,2*PI,40).slice(0,-1),.0145,.012,.003,true);figure(k,l,painted(0xffffff,{rough:.35,wear:.08}),0,.665,.014,.36,.33,.004)})
 },
 'talavera-tile'(k,l,[g,o,y],site){
  const c=M('clay',0xb9623a,{wear:.35})
  k.box(c,0,.05,0,.66,.10,.28,{b:.018});k.cut(c,[[-.29,.10],[.29,.10],[.29,.72],...arc(.19,.72,.10,.10,0,PI/2,5),...arc(0,.80,.19,.10,0,PI,10),...arc(-.19,.72,.10,.10,PI/2,PI,5)],0,.12,{b:.012})
  both(k,()=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++)if(i%3===0||j%3===0)k.box(M('glaze',0xffffff,{art:pic(site,'tile'),rough:.13,wear:.05}),(i-1.5)*.137,.205+.137*j,.064,.134,.134,.014,{b:.003})
   k.cut(M('glaze',0xfbf4e0,{rough:.12}),rect(-.135,.275,.27,.27),.062,.014,{b:.003});figure(k,l,painted(0x173a94,{rough:.14,wear:.05}),0,.41,.069,.24,.235,.004)})
 },
 pebble(k,l,[],site){
  const s=M('granite',0xb9b6ae,{wear:.35})
  k.box(s,0,.06,0,.46,.12,.28,{b:.016});k.in(0,.50,0,()=>k.turn(s,[[0,-.055],[.325,-.055],[.335,-.045],[.335,.045],[.325,.055],[.285,.055],[.285,.045]],0,0,0,{n:40}),{rx:PI/2})
  both(k,()=>{const d=arc(0,.50,.287,.287,0,2*PI,36).slice(0,-1);k.cut(M('stone',0xffffff,{art:pic(site,'wave',[0,0,.62,.62]),rough:.6,wear:.1}),d,.044,.014,{b:.002});k.cut(M('stone',0xffffff,{art:pic(site,'white'),rough:.6,wear:.1}),arc(0,.50,.20,.20,0,2*PI,30).slice(0,-1),.050,.012,{b:.002});k.bar(gilt(),arc(0,.50,.203,.203,0,2*PI,30).slice(0,-1),.056,.008,.006,true);figure(k,l,painted(0x0c0e10,{rough:.5,wear:.05}),0,.50,.055,.29,.29,.006)})
 },
 // Silk over bamboo ribs. It hangs from a black bracket and swings a little.
 'red-lantern'(k,l,[r,,g]){
  const b=painted(0x201b19,{rough:.25,wear:.15}),d=gilt({c:g})
  k.box(b,0,.03,-.10,.42,.06,.26);k.box(b,0,.075,-.10,.30,.03,.16);k.box(b,0,.52,-.16,.045,.90,.045);k.box(b,0,.965,-.05,.05,.04,.28);k.bar(b,[[-.012,.95],[.012,.95]],.05,.02,.02)
  k.rod(d,[0,.95,.05],[0,.88,.05],.004,.004,4)
  const n=18,y0=.585,H=.215,rad=(y:number)=>.125+.115*Math.sqrt(Math.max(0,1-((y-y0)/H)**2*.94)),pr=Array.from({length:13},(_,i):P2=>{const y=y0+H*(i/6-1);return [rad(y),y]})
  k.turn(lamp(r,.45,{rough:.42}),pr,0,0,.05,{n:36});for(let i=0;i<n;i++)k.in(0,0,.05,()=>k.bar(d,pr.map(([x,y]):P2=>[x+.002,y]),0,.004,.004),{ry:(i+.5)*2*PI/n})
  for(const y of [y0-H,y0+H])k.turn(d,[[.118,y-.02],[.155,y-.018],[.155,y+.018],[.12,y+.02],[0,y+.02]],0,0,.05,{n:20});k.turn(M('canvas',0xd8a93c,{rough:.8}),[[.02,.16],[.026,.29],[.012,.32],[.012,.36]],0,0,.05,{n:8})
  // A panel of paper pasted on the silk carries the figure.
  k.in(0,0,.05,()=>{k.bend=(x,y)=>Math.sqrt(Math.max(0,rad(y)**2-x*x));both(k,()=>{k.skin(lamp(0xffecb8,.75,{rough:.5}),10,10,(u,v)=>[(u-.5)*.30,y0+(v-.5)*.30,.006],{t:.002,back:false});figure(k,l,painted(0x2a0a08,{wear:0}),0,y0,.026,.25,.265,.003)});k.bend=undefined})
 },
 // A block of white foam board as every big show of today has it: a pyramid cut off half way up, the
 // number on all sides, black, so that the jury and the cameras read it from anywhere.
 block(k,l){
  const m=painted(0xf6f6f3,{rough:.55,wear:.35}),b=.245,t=.150,h=.50,s=(b-t)/h,a=Math.atan(s)
  for(let i=0;i<4;i++)k.in(0,0,0,()=>{k.raw(m,[-b,.004,b,b,.004,b,t,h,t,-t,h,t],[0,s,1,0,s,1,0,s,1,0,s,1],[0,1,2,0,2,3]);k.in(0,.27,(b+t)/2-.004,()=>figure(k,l,painted(0x15171a,{wear:.10,rough:.6}),0,0,.003,.26,.23,.003),{rx:-a})},{ry:i*PI/2})
  k.box(m,0,h,0,2*t,.006,2*t,{b:0})
 },
 'road-sign'(k,l,[,y]){
  const z=M('zinc',0x9aa0a2,{rough:.45,metal:.8,wear:.5})
  k.rod(z,[0,0,-.03],[0,.88,-.03],.024,.024,8);k.box(M('stone',0x9d9688),0,.025,-.03,.26,.05,.26,{b:.015})
  const q=.34,o=(s:number):P2[]=>{const c=.045,p:P2[]=[];for(let i=0;i<4;i++){const a=i*PI/2;p.push(...arc((q-c*1.41)*cos(a),.585+(q-c*1.41)*sin(a),c,c,a-PI/4,a+PI/4,4))}return p.map(([x,v]):P2=>[x*s,.585+(v-.585)*s])}
  k.cut(z,o(1),-.0,.006,{b:.001});k.cut(painted(y,{rough:.28,wear:.55}),o(1),.006,.006,{b:.001});k.bar(painted(0x111315,{rough:.4,wear:.35}),o(.90),.0095,.018,.002,true)
  figure(k,l,painted(0x0e1012,{rough:.4,wear:.2}),0,.585,.009,.34,.30,.003);k.in(0,0,0,()=>figure(k,l,painted(0x0e1012),0,.585,.003,.30,.28,.003),{ry:PI});for(const v of [.40,.77])k.box(z,0,v,-.012,.10,.03,.02)
 },
 // One block, sawn and left rough at the back, with the stepped crown of Hegra.
 sandstone(k,l,[]){
  const m=M('sandstone',0xd99763,{wear:.3}),st:P2[]=[]
  for(let i=0;i<4;i++)st.push([.27-.055*i,.66+.05*i],[.27-.055*i,.71+.05*i]);const p:P2[]=[[-.30,0],[.30,0],[.285,.60],[.27,.60],...st,...st.slice().reverse().map(([x,y]):P2=>[-x,y]),[-.27,.60],[-.285,.60]]
  k.cut(m,p,-.02,.22,{b:.012});for(const x of [-.25,.22])k.ball(m,x,.02,.14,[.11,.06,.08],7);k.box(m,0,.625,-.02,.60,.035,.25,{b:.010})
  both(k,()=>k.in(0,0,0,()=>figure(k,l,painted(0x2e130b,{rough:.8,wear:.2}),0,.34,k.m.elements[0]<0?.13:.09,.42,.40,.004)))
 },
 oar(k,l,[b,w,o]){
  const p=M('oak',0xb98a55,{rough:.25,wear:.2})
  k.turn(p,[[.028,0],[.028,.20],[.034,.24]],0,0,0,{n:10});k.box(M('wood',0x9b8a70),0,.03,0,.44,.06,.30,{b:.012});for(const s of [-1,1])k.beam(M('wood',0x9b8a70),[s*.18,.05],[s*.03,.20],0,.03,.04)
  const e:P2[]=[[-.034,.22],[-.05,.27],[-.165,.36],[-.172,.92],[-.15,.955],[.15,.955],[.172,.92],[.165,.36],[.05,.27],[.034,.22]]
  k.cut(painted(w,{rough:.25,wear:.45}),e,0,.032,{b:.009});both(k,()=>{k.cut(painted(b,{rough:.25,wear:.4}),[[-.166,.80],[.166,.80],[.168,.915],[.147,.944],[-.147,.944],[-.168,.915]],.0162,.003,{b:.001});k.cut(painted(o,{rough:.25,wear:.4}),[[-.166,.765],[.166,.765],[.166,.79],[-.166,.79]],.0162,.003,{b:.001});k.box(p,0,.30,.017,.016,.13,.006);figure(k,l,painted(0x14406b,{rough:.3,wear:.1}),0,.575,.016,.295,.33,.004)})
 },
 'painted-tile'(k,l,[b],site){
  const s=M('plaster',0xfaf6ea,{wear:.4})
  k.box(s,0,.05,0,.58,.10,.26,{b:.012});k.cut(s,[[-.24,.10],[.24,.10],[.24,.70],...arc(.17,.70,.07,.07,0,PI/2,4),...arc(0,.74,.15,.12,0,PI,12),...arc(-.17,.70,.07,.07,PI/2,PI,4)],0,.12,{b:.010})
  both(k,()=>{for(let i=0;i<3;i++)for(const v of [.185,.685])k.box(M('glaze',0xffffff,{art:pic(site,'tile'),rough:.12,wear:.05}),(i-1)*.142,v,.062,.14,.14,.012,{b:.003});k.box(M('glaze',0xf7f5ec,{rough:.12}),0,.435,.062,.424,.356,.012,{b:.003});k.bar(painted(b,{rough:.12}),rect(-.198,.272,.396,.326),.0685,.012,.003,true);figure(k,l,painted(0x18418f,{rough:.14,wear:.03}),0,.435,.068,.34,.285,.004)})
 },
 'white-pier'(k,l,[w,b]){
  const s=M('plaster',w,{wear:.6}),t=M('clay',0xc06a42,{wear:.4})
  k.box(painted(0xd9a63f,{rough:.8,wear:.7}),0,.055,0,.49,.11,.33,{b:.008});k.box(s,0,.41,0,.46,.62,.30,{b:.018});k.box(s,0,.735,0,.50,.04,.34,{b:.012})
  both(k,()=>pantiles(k,t,-.27,.27,.835,.0,.215,.075,.108));k.rod(t,[-.29,.868,0],[.29,.868,0],.042,.042,9)
  both(k,()=>{k.box(M('glaze',b,{rough:.10}),0,.43,.153,.35,.38,.014,{b:.004});k.bar(painted(0xf4f1e6,{rough:.12}),rect(-.155,.26,.31,.34),.161,.008,.003,true);figure(k,l,painted(0xffffff,{rough:.12,wear:.03}),0,.43,.160,.27,.285,.004)})
 },
 medallion(k,l,[,,],site){
  const a=(n:string)=>M('glaze',0xffffff,{art:pic(site,n),rough:.14,wear:.05})
  k.cut(a('scale'),[[-.26,0],[.26,0],[.20,.10],[.13,.17],[-.13,.17],[-.20,.10]],0,.24,{b:.02})
  k.in(0,.54,0,()=>k.turn(M('stone',0xd8cfba),[[0,-.045],[.33,-.045],[.345,-.02],[.345,.02],[.33,.045],[0,.045]],0,0,0,{n:36}),{rx:PI/2})
  both(k,()=>{k.cut(a('sun'),arc(0,.54,.325,.325,0,2*PI,36).slice(0,-1),.046,.010,{b:.003});k.cut(a('blue'),arc(0,.54,.225,.225,0,2*PI,30).slice(0,-1),.053,.010,{b:.003});k.bar(a('white'),arc(0,.54,.232,.232,0,2*PI,30).slice(0,-1),.055,.020,.012,true);figure(k,l,painted(0xffffff,{rough:.14,wear:0}),0,.54,.058,.31,.30,.007)})
 }
}
// What every ring of today has: a white box that leans back a little, the figure on both faces.
const box_:Make=(k,l)=>{const m=painted(0xf4f3ee,{wear:.45}),f=painted(black,{wear:.2}),side:P2[]=[[-.17,.0],[.17,.0],[.075,.46],[-.075,.46]];k.in(0,0,0,()=>k.cut(m,side,0,.44,{b:.006}),{ry:PI/2});both(k,()=>k.in(0,.235,.121,()=>figure(k,l,f,0,0,.003,.33,.29,.004),{rx:-.203}))}
// The tour's own: a pillar of four navy panes in a white frame for the number, and for a letter a second one that never stands quite in line with it.
const pillars:Make=(k,l)=>{
 const parts=l.match(/\d+|[A-Z]+/g)??[l],white=painted(0xf0efeb,{rough:.45,wear:.45}),navy=painted(0x14308c,{rough:.34,wear:.16}),print=painted(0xf7f7f4,{rough:.4,wear:.04}),h=.64,low=.165,top=.088
 parts.forEach((t,i)=>{const n=parts.length;k.in((i-(n-1)/2)*.375,0,n>1?.035*(i?-1:1):0,()=>{
  for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]] as const)k.rod(white,[x*low,.0,z*low],[x*top,h,z*top],.020,.017,4)
  k.box(white,0,h+.004,0,2*top+.045,.022,2*top+.045,{b:.004})
  for(let s=0;s<4;s++)k.in(0,0,0,()=>{const lean=Math.atan2(low-top,h);k.in(0,.035,low-.004-.035*(low-top)/h,()=>{
    k.cut(navy,[[-low+.028,0],[low-.028,0],[top-.006,h-.06],[-top+.006,h-.06]],0,.010,{b:0});k.box(white,0,-.012,0,2*low-.03,.026,.022,{b:.002})
    if(k.low&&s%2)return
    figure(k,t,print,0,.31,.006,.155,.135,.003)
    // The burgee at the top, the line of the sponsor under the figure.
    k.cut(print,[[-.020,.505],[.026,.492],[-.020,.479]],.0065,.002,{b:0});k.box(print,0,.455,.0065,.092,.006,.002,{b:0});k.box(print,0,.150,.0065,.150,.018,.002,{b:0});k.box(print,0,.118,.0065,.060,.008,.002,{b:0})
   },{rx:-lean})},{ry:s*PI/2})
 },{ry:(i?-.10:.07)*(n>1?1:.6)})})
}
const toured=[6,28,29]
// Stands on the turf at x, z beside the right-hand wing, seen by the horse
// that comes from +z. In a ring all markers end in one mesh with the planters.
export function numberMarker(parent:T.Object3D,site:number,label:string,x:number,z:number,low=false){
 const id=identity(site),k=new Craft(low,site*31+label.charCodeAt(0)+label.length*7,low?.5:site===5?.55:.75)
 ;(toured.includes(site)?pillars:lorries[site]?box_:makes[id.marker])(k,label.replace(' • wide','+'),id.paint,site)
 // Nobody sets a sign down quite square.
 const at=new T.Matrix4().makeRotationY(.05*sin(site*3+label.charCodeAt(0)*1.7+label.length)).setPosition(x,0,z)
 parent.updateWorldMatrix(true,false)
 const lot=ringLot(parent)
 if(lot){lot.craft.take(k,at.premultiply(parent.matrixWorld));return}
 const mesh=k.build(craftMaterial(site,low,!!stops[site]?.sand,hasArt(site)?()=>artwork(site,low):undefined))
 mesh.name='Fence number '+label;mesh.applyMatrix4(at);parent.add(mesh);return mesh
}
// Every marker of the game in rows, for a look at the family.
export async function demo(root:T.Group,{site,low}:{site:number,low:boolean},only?:number[],label='7',where:[number,number]=[-6,-6],step=1.05){
 await loadCraft()
 ;(only??[site]).forEach((s,i)=>{const g=new T.Group();g.position.set(where[0]+(i%8)*step,0,where[1]+Math.floor(i/8)*1.6);root.add(g);numberMarker(g,s,label,0,0,low)})
}

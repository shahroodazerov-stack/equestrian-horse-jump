// The first fences of St. Gallen to Barcelona. Same rules as fences-a.ts.
import {Color as TC} from 'three'
import {gilt,iron,lamp,M,mirror,painted,pantiles,rect,spiral,type P2,type P3} from './fences-craft'
import {archway,arc,baluster,black,course,CX,cos,boards,hypot,max,min,PI,post,prism,round,sin,sqrt,steel,tube,voussoirs,X0,X1,type Job} from './fences-parts'
import {pic} from './fences-paint'
export const wingsB:((j:Job)=>void)[]=[
 // St. Gallen. The gable of an Alpine house: shingle, carved rail, shutters.
 ({k,l,H,p:[r,w]})=>{
  const wood=M('oak',w,{rough:.65,wear:.55}),dark=M('wood',0x5e4430,{rough:.8,wear:.4}),sh=M('shingle',0x8d7458,{wear:.2}),red=painted(r,{wear:.6}),white=painted(0xf4efe2,{wear:.4}),e=H-.22,top=H+.12,slope=(x:number)=>top-.05-(top-e)*Math.abs(x-CX)/.45
  k.box(M('stone',0xb5afa3,{wear:.6}),CX,.10,0,.90,.20,.42,{b:.03});for(let i=0;i<4;i++)k.box(M('stone',0xa39d92,{wear:.6}),.37+i*.225,.09+(i%2)*.02,.205,.20,.13,.05,{b:.022})
  // Squared logs with their ends crossed at the corners, small shingles above.
  for(let i=0;i<4;i++)k.box(wood,CX,.255+i*.105,0,.84,.098,.24,{b:.014});for(const x of [X0+.05,X1-.05])for(let i=0;i<4;i++)k.box(dark,x,.255+i*.105+(i%2?.0:.0),0,.075,.075,.36,{b:.010})
  for(let j=0,n=round((top-.66)/.075);j<n;j++){const y=.64+j*.075,m=12;for(let i=0;i<m;i++){const x=X0+.05+(i+.5+(j%2?.25:-.25))*.80/m;if(y+.05>slope(x)||x<X0+.03||x>X1-.03)continue;const c=.031;k.cut(sh,[[x-c,y+.09],[x-c,y+.018],...arc(x,y+.018,c,.022,PI,2*PI,5).slice(1,-1),[x+c,y+.018],[x+c,y+.09]],.10+.004*(j%2),.018,{b:0})}}k.cut(dark,[[X0+.05,.63],[X1-.05,.63],[X1-.05,slope(X1-.05)],[CX,slope(CX)],[X0+.05,slope(X0+.05)]],0,.17)
  // Window with two shutters, a heart sawn in each, and a box of flowers.
  k.box(white,CX,.90,.115,.25,.30,.03);k.box(painted(0x26313a,{rough:.1,wear:0}),CX,.90,.126,.20,.25,.014,{b:0});k.box(white,CX,.90,.134,.016,.25,.012);for(const y of [.86,.94])k.box(white,CX,y,.134,.20,.012,.012)
  const heart:P2[]=Array.from({length:18},(_,i)=>{const t=2*PI*i/18;return [.0021*16*sin(t)**3,.0021*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))]});for(const s of [-1,1])k.in(CX+s*.195,.90,.125,()=>{k.cut(red,rect(-.062,-.155,.124,.31),0,.022,{holes:[heart.map(([x,y])=>[x,y+.075] as P2)]});k.box(M('wood',0x2b1c14),0,.075,-.012,.09,.09,.004,{b:0});for(const y of [-.12,-.01])k.box(red,0,y,.014,.11,.03,.012)},{ry:s*-.12})
  k.box(dark,CX,.715,.165,.34,.075,.09);l.dome('geranium',[CX,.755,.165],[.17,.06,.06],14,.10);l.dome('geraniums',[CX,.785,.175],[.17,.07,.06],14,.10,{bloom:true,shade:.7,tints:[new TC(0xc8231e)]})
  // Eaves reach far out; stones lie on the shingles against the storm.
  for(const s of [-1,1])k.in(CX,0,0,()=>{const L=hypot(.49,(top-e)*.49/.45),a=Math.atan2(-(top-e),.45);k.in(.235,top-.01-(top-e)*.235/.45,0,()=>{for(let i=0;i<5;i++)k.box(sh,-L/2+.06+i*(L-.02)/5,.012-.003*i,0,L/5+.05,.018,.54,{rz:.05});k.box(dark,0,-.022,.235,L+.02,.055,.03);k.box(dark,0,-.022,-.235,L+.02,.055,.03);for(let i=0;i<7;i++)k.box(red,-L/2+.05+i*(L-.06)/6.4,-.055,.238,.035,.04,.016,{b:.006})},{rz:a})},{flip:s<0});for(const [x,z] of [[-.27,.12],[.25,-.10],[-.12,-.14],[.14,.15]] as const)k.ball(M('stone',0x8f8b84),CX+x,top-(top-e)*Math.abs(x)/.45+.035,z,[.05,.028,.04],7);k.box(dark,CX,top+.012,0,.07,.03,.56)
 },
 // Rotterdam. A mill on its brick foot, cap of reed, sails set to the wind.
 ({k,H,p:[b,w,o]})=>{
  const x=.74,y=min(1.13,H-.42),reed=M('reed',0xa58d68,{wear:.1}),white=painted(w,{wear:.45}),blue=painted(b,{wear:.45}),brick=M('brick',0x9a5140,{wear:.4}),green=painted(0x24563f,{wear:.4}),C=y+.23
  prism(k,brick,[[.41,0],[.385,.30]],8,x,0,0);prism(k,white,[[.41,.30],[.425,.31],[.425,.335],[.36,.34]],8,x,0,0)
  prism(k,reed,[[.345,.33],[.25,C]],8,x,0,0);prism(k,white,[[.255,C-.02],[.275,C-.01],[.275,C+.02],[.24,C+.03]],8,x,0,0)
  // The gallery with its braces.
  const n=16;k.in(x,.40,0,()=>{for(let i=0;i<n;i++)k.in(0,0,0,()=>{k.box(white,0,0,.40,.150,.014,.12);k.box(green,.0,.09,.452,.012,.17,.012);k.box(green,0,.17,.452,.18,.014,.016);k.box(green,0,.095,.452,.18,.009,.009);if(i%2)k.rod(white,[0,-.13,.345],[0,-.01,.44],.009,.009,5)},{ry:i*2*PI/n})})
  // Door and window, white frames on the dark reed.
  k.in(x,.0,.355,()=>{k.box(white,0,.20,.028,.17,.26,.03);k.box(green,0,.19,.038,.125,.23,.022);k.box(painted(0xf0c23c),0,.19,.05,.012,.012,.012)});k.in(x,.62,.315,()=>{k.box(white,0,0,0,.12,.13,.05);k.box(painted(0x23303a,{rough:.1,wear:0}),0,0,.018,.085,.095,.02,{b:0});k.box(white,0,0,.029,.012,.10,.008);k.box(white,0,0,.029,.09,.012,.008)},{rx:-.10})
  // Cap like an upturned boat.
  k.skin(reed,12,9,(u,v)=>{const g=PI*u,a=-1+2*v,f=sqrt(max(0,1-a*a*.92));return [x-.235*cos(g)*f,C+.02+.20*sin(g)*(.55+.45*f)*(1-.12*a),.29*a+.0]},{back:false,scale:[.7,.6]});k.box(white,x,C+.10,.275,.20,.16,.02);k.box(blue,x,C+.12,.287,.13,.09,.012)
  // Four sails of 0.64 m: stock, hemlath, bars, cloth half furled.
  k.in(x,y,.40,()=>{k.in(0,0,-.06,()=>k.turn(black,[[0,-.12],[.045,-.12],[.045,.06],[.055,.065],[.055,.09],[0,.10]],0,0,0,{n:12,rx:PI/2}));k.ball(painted(o,{rough:.3}),0,0,.05,[.035,.035,.03],10)
   for(let i=0;i<4;i++)k.in(0,0,.004*(i%2),()=>{const L=.625;k.box(blue,0,L/2,0,.030,L,.024);k.box(white,0,L*.30,.013,.016,L*.5,.006);const m=11;for(let j=0;j<m;j++){const q=.13+j*(L-.15)/(m-1);k.box(white,.055,q,-.004,.135,.010,.010,{ry:-.12})}for(const u of [.055,.118])k.box(white,u,.13+(L-.15)/2,-.004-.012*(u*8),.009,L-.14,.009);k.box(white,-.028,.13+(L-.15)/2,.0,.034,L-.15,.007)
    k.skin(M('canvas',0xe9dcc2,{wear:.15}),3,8,(u,v)=>[.018+.10*u*(.55+.45*v),.13+(L-.15)*v,.006+.010*sin(PI*u)+.004*sin(v*17)],{t:.002,scale:[.1,.5]});k.box(painted(o,{wear:.3}),.045,L-.012,.012,.13,.024,.008)},{rz:PI/4+i*PI/2})})
  k.rod(white,[x,.42,-.42],[x,C+.05,-.26],.014);
 },
 // Falsterbo. The lighthouse, its keeper's gallery, and a rope down to the beach.
 ({k,l,H,p:[r,w,b]})=>{
  const x=.82,T=H+.02,red=painted(r,{wear:.55}),white=painted(w,{wear:.55}),n=22,R=(y:number)=>.265-.095*(y-.14)/(T-.14)
  for(let i=0;i<10;i++){const a=i*.66,q=.34+.05*sin(i*3.1);k.ball(M('granite',0x918c84,{wear:.3}),x+q*cos(a)*(cos(a)>0?.82:1.05),.05,q*sin(a),[.10+.03*sin(i*5),.09+.02*cos(i*4),.09],7)}k.turn(M('granite',0x8a857d,{wear:.3}),[[.31,0],[.30,.10],[.27,.14]],x,0,0,{n:12})
  const m=5;for(let i=0;i<m;i++){const a=.14+(T-.14)*i/m,c=.14+(T-.14)*(i+1)/m;k.turn(i%2?white:red,[[R(a),a],[R(c),c]],x,0,0,{n})}
  // Door, two windows round the stair, each with its white hood.
  k.in(x,0,R(.3)-.012,()=>{k.box(white,0,.32,0,.17,.34,.04);k.box(painted(b,{wear:.45}),0,.30,.014,.125,.29,.03);k.ball(gilt(),.04,.30,.034,.010,6);k.box(M('granite',0xb0aaa0),0,.115,.05,.24,.05,.14)});for(const [y,g] of [[.76,.35],[1.10,-.30]])k.in(x,y,0,()=>{k.box(white,0,0,R(y)-.0,.095,.13,.03);k.box(painted(0x1c2a33,{rough:.1,wear:0}),0,0,R(y)+.008,.06,.095,.022,{b:0})},{ry:g})
  k.turn(white,[[R(T)-.0,T-.05],[R(T)+.055,T],[R(T)+.075,T+.005],[R(T)+.075,T+.03],[.10,.03+T]],x,0,0,{n});const G=R(T)+.062;for(let i=0;i<14;i++){const a=2*PI*i/14;k.rod(black,[x+G*cos(a),T+.03,G*sin(a)],[x+G*cos(a),T+.16,G*sin(a)],.0055,.0055,5)}for(const y of [.095,.16])k.in(x,T+y,0,()=>k.bar(black,arc(0,0,G,G,0,2*PI,24).slice(0,-1),0,.011,0,true),{rx:PI/2})
  // The lamp behind eight panes.
  k.turn(lamp(0xffe2a0,1.4),[[.05,T+.05],[.062,T+.09],[.05,T+.16],[0,T+.17]],x,0,0,{n:12});prism(k,red,[[.115,T+.03],[.115,T+.065],[.095,T+.07]],8,x,0,0);for(let i=0;i<8;i++){const a=2*PI*i/8+PI/8;k.rod(red,[x+.105*cos(a),T+.06,.105*sin(a)],[x+.105*cos(a),T+.21,.105*sin(a)],.008,.008,5)}prism(k,red,[[.10,T+.20],[.145,T+.21],[.14,T+.23],[.06,T+.31],[.02,T+.33],[.018,T+.37],[0,T+.38]],8,x,0,0)
  // Between tower and jump: a mooring post, a net and cork floats.
  const wd=M('wood',0x9a8f80,{rough:.85,wear:.4});k.turn(wd,[[.055,0],[.052,.56],[.035,.585],[0,.59]],.34,0,.02,{n:10});tube(k,M('canvas',0xcbb891,{wear:.1}),t=>[.34+(x-.24-.34)*t,.47-.14*sin(PI*t)+.05*t,.02+.10*t],()=>.014,14,6);for(let i=0;i<3;i++)k.in(.34,.44+i*.027,.02,()=>k.bar(M('canvas',0xcbb891,{wear:.1}),arc(0,0,.062,.062,0,2*PI,12).slice(0,-1),0,.026,0,true),{rx:PI/2});for(const [a,q,s,c] of [[.40,.26,.055,r],[.52,.33,.045,w],[.33,.32,.04,b]] as const)k.ball(painted(c,{wear:.4}),a,s,q,s,10);l.tuft('dune',.36,0,-.18,.30,.42,4);l.tuft('dune',.55,0,.22,.22,.30,3)
 },
 // Wellington. Two bays of a white loggia, tiles on top, the pineapple of welcome.
 ({k,H,p:[w,g,o]})=>{
  const st=M('plaster',w,{wear:.3}),co=M('coral',0xe9dcc0,{wear:.35}),clay=M('clay',0xc98058,{wear:.35,rough:.8}),green=painted(g,{wear:.4}),E=H-.24,S=.80,R=.158,bays=[.485,.935]
  k.box(co,CX,.06,0,.94,.12,.56,{b:.014})
  for(const c of bays){
   k.cut(st,[[c-.225,S],[c-R,S],...arc(c,S,R,R,PI,0,14).slice(1,-1),[c+R,S],[c+.225,S],[c+.225,E],[c-.225,E]],0,.26,{b:.005});for(const z of [.132,-.132])voussoirs(k,co,c,S,R,R+.045,0,PI,9,z,.022,.012)
   for(let i=0;i<5;i++)baluster(k,st,c-.13+i*.065,.16,0,.24,.026,9);k.box(st,c,.14,0,.36,.04,.09);k.box(st,c,.42,0,.36,.04,.11,{b:.008})
   // Louvred doors stand shut in the shade of the arch.
   k.box(green,c,.62,-.11,2*R+.04,.92,.016,{b:0});for(const e of [-1,1]){k.box(green,c+e*(R-.018),.60,-.094,.030,.86,.022);k.box(green,c+e*.013,.60,-.094,.022,.86,.022);for(let i=0;i<16;i++)k.box(green,c+e*R*.49,.20+i*.047,-.092,R*.72,.034,.007,{rx:.55,b:0})}
  }
  for(const x of [.285,.71,1.135]){const q=x===.71?1.12:1;for(const z of [.07,-.07]){k.turn(co,[[.062*q,.12],[.062*q,.14],[.050*q,.155],[.054*q,.17],[.044*q,.185],[.042*q,.40],[.036*q,S-.075],[.044*q,S-.07],[.044*q,S-.06],[.037*q,S-.055],[.056*q,S-.028]],x,0,z,{n:16});k.box(co,x,S-.014,z,.125*q,.030,.125)}}
  k.box(st,CX,E+.02,0,.95,.05,.33,{b:.012});k.box(co,CX,E-.09,.134,.84,.018,.014);for(let i=0;i<11;i++)k.box(st,X0+.05+i*.08,E-.018,.155,.034,.03,.03)
  for(const a of [0,PI])k.in(CX,0,0,()=>k.in(-CX,0,0,()=>pantiles(k,clay,X0+.02,X1-.02,E+.155,0,.20,.105)),{ry:a});for(let i=0;i<4;i++)k.skin(clay,6,1,(u,v)=>{const a=PI*(1-u);return [X0+.01+(i+v*1.06)*.226,E+.150+.045*sin(a)+(i%2)*.004,.048*cos(a)]},{t:.012,scale:[.15,.25]})
  // The pineapple: scales in two spirals, a crown of stiff leaves.
  const px=.80,py=E+.19,gold=M('glaze',o,{rough:.35,wear:.2});k.turn(st,[[.085,0],[.085,.03],[.05,.05],[.045,.09],[.075,.11],[.075,.125]],px,py-.02,0,{n:16});k.ball(gold,px,py+.215,0,[.085,.115,.085],14);for(let i=0;i<58;i++){const h=-.88+1.72*(i+.5)/58,a=i*2.39996,q=sqrt(1-h*h);k.in(px+.084*q*cos(a),py+.215+.114*h,.084*q*sin(a),()=>k.ball(gold,0,0,0,[.017,.017,.015],5),{ry:-a})}
  for(let i=0;i<14;i++){const t=i/14,a=i*2.4;k.in(px,py+.315,0,()=>k.skin(green,2,5,(u,v)=>{const q=(1-v)**.8*.020*(.5+1.3*min(1,v*4)),d=.012+.085*v*(1.15-t)+.03*v*v*(1-t);return [(u-.5)*2*q,(.10+.075*t)*v,d]},{t:.004,scale:[.05,.2]}),{ry:a})}
 },
 // Miami Beach. A front of 1936: a fin, eyebrows over round windows, neon.
 ({k,H,p:[pk,tq,w]})=>{
  const body=M('plaster',pk,{wear:.25,rough:.7}),aqua=M('plaster',tq,{wear:.2,rough:.7}),white=M('plaster',w,{wear:.25,rough:.7}),hot=lamp(0xff5aa8,2.6),cy=lamp(0x5ff0ff,2.4),yl=lamp(0xffd86a,2.2),fin=CX+.10,tube_=(m:typeof hot,q:P2[],z:number,t=.022)=>k.bar(m,q,z,t,0)
  k.box(M('stone',0xd8d2c8,{wear:.4}),CX,.05,0,.94,.10,.58,{b:.012});
  // The front turns round its corner, floor by floor.
  const r=.15,plan:P2[]=[[X1-.02,-.16],[X1-.02,.17],...arc(X0+.02+r,.17-r,r,r,PI/2,PI,8),[X0+.02,-.16]],slab=(m:typeof body,y:number,h:number,grow=0)=>k.in(0,y,0,()=>k.cut(m,plan.map(([a,b]):P2=>[a<.5?a-grow:a+grow*.2,b>0?b+grow:b]),h/2,h,{b:.004}),{rx:PI/2});
  const L=[.10,.46,.52,.88,.94,H-.16];slab(body,L[1],L[1]-L[0]);slab(white,L[2],.06,.055);slab(body,L[3],L[3]-L[2]);slab(aqua,L[4],.06,.055);slab(body,L[5],L[5]-L[4]);slab(white,L[5]+.05,.05,.03)
  for(const y of [.505,.925]){k.in(0,y-.045,0,()=>k.bar(y<.7?hot:cy,arc(X0+.02+r,.17-r,r+.045,r+.045,PI/2,PI,8),0,.018,0),{rx:PI/2});tube_(y<.7?hot:cy,[[X0+.02+r,y-.045],[X1-.05,y-.045]],.215,.018)}
  // Portholes with chrome rims, three lines of speed beside them.
  for(const [x,y] of [[.46,.69],[.60,.69],[1.04,.69]])k.in(x,y,.172,()=>{k.turn(steel,[[.055,-.01],[.055,.012],[.043,.014],[.042,.0]],0,0,0,{n:18,rx:PI/2});k.turn(M('glaze',0x9fd6de,{rough:.05,wear:0}),[[.043,.003],[0,.006]],0,0,0,{n:16,rx:PI/2})});for(let i=0;i<3;i++)k.box(aqua,.52,.22+i*.075,.172,.36,.030,.020);for(let i=0;i<3;i++)k.box(white,1.05,1.02+i*.075,.172,.17,.022,.018);for(let i=0;i<3;i++)k.box(white,.50,1.02+i*.075,.172,.30,.022,.018)
  // The fin runs up over the roof and carries the light.
  const T=H+.34;k.box(white,fin,(T+.10)/2,.03,.075,T-.10,.44,{b:.012});for(const s of [-1,1]){k.box(aqua,fin+s*.065,(T+.02)/2,.02,.055,T-.18,.40,{b:.010});k.box(body,fin+s*.115,(T-.10)/2,.01,.045,T-.30,.37,{b:.010})}
  tube_(hot,[[fin,.16],[fin,T-.03]],.262,.024);for(const s of [-1,1]){tube_(cy,[[fin+s*.065,.30],[fin+s*.065,T-.12]],.232,.018);tube_(yl,[[fin+s*.115,.44],[fin+s*.115,T-.24]],.205,.016)}k.ball(yl,fin,T+.035,.03,.035,10)
 },
 // New York. A stoop: brownstone steps, an iron rail, a door under its hood.
 ({k,H,p:[b,n]})=>{
  const st=M('sandstone',b,{wear:.5,rough:.85}),lt=M('sandstone',0x9a6a52,{wear:.45,rough:.85}),door=painted(n,{rough:.15,wear:.3}),N=5,up=.135,go=.105,Y=N*up,x0=X0+.01,top=H-.02
  for(let i=0;i<N;i++){const x=x0+i*go;k.box(st,(x+X1)/2,(i+.5)*up,.02,X1-x,up-.004,.52,{b:.006});k.box(lt,(x+X1)/2-.012,(i+1)*up-.012,.03,X1-x+.03,.028,.57,{b:.009})}
  const D=.965;k.box(st,D,(Y+top)/2,-.16,.39,top-Y,.20,{b:.006});for(const e of [-1,1]){k.box(lt,D+e*.155,(Y+top-.16)/2,-.05,.075,top-.18-Y,.10,{b:.008});for(let i=0;i<3;i++)k.box(st,D+e*.155,Y+.14+i*.16,.004,.078,.012,.02,{b:.003})}
  k.box(door,D,(Y+top-.20)/2,-.07,.23,top-.22-Y,.05);for(const e of [-1,1]){k.box(door,D+e*.056,Y+.10,-.042,.085,.12,.016,{b:.006});k.box(M('glaze',0x8fb0b8,{rough:.05,wear:0}),D+e*.056,Y+.35,-.043,.080,.28,.014,{b:.003});k.ball(gilt(),D+e*.016,Y+.19,-.028,.011,7)}k.box(M('glaze',0xbdd3d6,{rough:.05,wear:0}),D,top-.215,-.05,.22,.07,.02,{b:.003})
  // The hood on two brackets.
  k.box(lt,D,top-.135,-.03,.42,.05,.20,{b:.010});k.box(lt,D,top-.095,-.01,.46,.035,.28,{b:.012});k.box(st,D,top-.06,-.02,.40,.04,.22,{b:.01});for(const e of [-1,1])k.in(D+e*.165,top-.20,.02,()=>k.in(0,0,0,()=>{k.cut(lt,[[-.05,.06],[.05,.06],[.05,.02],[.02,-.01],[-.005,-.07],[-.05,-.09]],0,.055,{b:.006})},{ry:-PI/2}))
  // Wrought iron goes up with the steps and ends in a cage newel.
  for(const z of [.27,-.23]){const Q=(x:number)=>up*((x-x0)/go+.55);k.beam(black,[x0+.03,Q(x0+.03)+.46],[x0+N*go+.04,Q(x0+N*go+.04)+.46],z,.032,.045);k.beam(black,[x0+.03,Q(x0+.03)+.10],[x0+N*go+.04,Q(x0+N*go+.04)+.10],z,.018,.018);for(let i=0;i<8;i++){const x=x0+.075+i*.066,y=Q(x);k.rod(black,[x,y+.10,z],[x,y+.46,z],.0075,.0075,6);if(i%2)k.bar(black,arc(x,y+.28,.021,.036,0,2*PI,10).slice(0,-1),z,.008,.012,true)}
   k.box(black,x0+.02,.38,z,.055,.70,.055);k.box(black,x0+.02,.74,z,.075,.025,.075);k.ball(black,x0+.02,.795,z,.042,10);k.box(black,x0+N*go+.06,Y+.32,z,.04,.62,.04)}
  k.box(steel,D+.155,Y+.52,.012,.05,.05,.01)
 },
 // Mexico City. The sun of the potters of Metepec, on adobe with a band of tile.
 ({k,site,H,p:[g,o,y]})=>{
  const ad=M('clay',0xb9693f,{rough:.95,wear:.4}),wall=M('plaster',g,{wear:.6,rough:.9}),clay=M('clay',o,{rough:.55,wear:.2}),gold=M('clay',y,{rough:.55,wear:.2}),teal=M('clay',0x1f8f8a,{rough:.55,wear:.2}),pink=M('clay',0xd0447a,{rough:.55,wear:.2}),tile=M('glaze',0xffffff,{art:pic(site,'tile'),rough:.12,wear:.06}),B=.52,y0=min(1.10,H-.44)
  k.box(ad,CX,.05,0,.94,.10,.52,{b:.03});k.box(wall,CX,(B+.10)/2,0,.86,B-.10,.38,{b:.03});k.box(ad,CX,B+.02,0,.94,.06,.46,{b:.025});for(let i=0;i<6;i++)for(const z of [.195,-.195])k.box(tile,CX-.355+i*.142,.33,z,.138,.138,.014,{b:.003})
  for(const s of [-1,1]){k.box(ad,CX+s*.37,B+.09,0,.14,.10,.34,{b:.02});k.turn(gold,[[.05,0],[.06,.05],[.045,.09],[.05,.10],[0,.10]],CX+s*.37,B+.14,.02,{n:12})}
  k.rod(iron(0x2a2320),[CX,B,-.03],[CX,y0,-.03],.022)
  // Flames bend to one side, broad ones between narrow ones.
  k.in(CX,y0,0,()=>{for(let i=0;i<16;i++){const big=i%2===0,L=big?.43:.35,w=big?.050:.032,m=[gold,teal,clay,pink][(i>>1)%4];k.in(0,0,0,()=>k.skin(big?m:gold,k.low?2:3,k.low?5:8,(u,v)=>{const q=v*(L-.24),t=(1-v)**.8*(.6+.8*sin(PI*min(1,v*1.2+.12)))*w,b=.030*sin(v*PI*1.6);return [(u-.5)*2*t+b,.24+q,.022*(1-(2*u-1)**2)*(1-v*.6)+.004]},{t:.022,scale:[.1,.2]}),{rz:i*PI/8})}
   k.turn(clay,[[0,-.05],[.262,-.05],[.275,-.03],[.275,.018],[.262,.034],[.245,.028]],0,0,0,{n:36,rx:PI/2});for(let i=0;i<20;i+=k.low?2:1)k.in(0,0,0,()=>k.ball((k.low?i%4:i%2)?teal:gold,0,.258,.030,[.019,.019,.012],k.low?5:7),{rz:i*PI/10})
   k.in(0,0,.0,()=>k.turn(gold,Array.from({length:9},(_,i):P2=>[.242*cos(i*PI/16),.020+.085*sin(i*PI/16)]),0,0,0,{n:32,rx:PI/2}))
   // Face: brows in one line with the nose, cheeks, a quiet mouth.
   const Z=(a:number,b:number)=>.018+.085*sqrt(max(0,1-(a*a+b*b)/.0586));tube(k,clay,t=>{const a=.13-.26*t,b=.052+.030*sin(PI*min(1,Math.abs(a)/.13));return [a,b,Z(a,b)]},t=>.010+.006*sin(PI*t),18,7);k.ball(clay,0,-.010,Z(0,0)+.004,[.022,.058,.026],10);for(const e of [-1,1]){k.ball(painted(0xf6f0e0,{rough:.2,wear:0}),e*.080,.024,Z(.08,.024),[.034,.018,.012],10);k.ball(painted(0x20150f,{rough:.1,wear:0}),e*.080,.023,Z(.08,.024)+.009,[.011,.012,.006],7);k.ball(pink,e*.118,-.060,Z(.118,.06)+.0,[.036,.034,.014],10);k.bar(clay,arc(e*.080,.024,.040,.024,.1,PI-.1,8),Z(.08,.05)+.006,.009,.012)}tube(k,pink,t=>{const a=-.056+.112*t,b=-.092-.014*sin(PI*t);return [a,b,Z(a,b)+.002]},t=>.004+.012*sin(PI*t),12,7);k.ball(clay,0,-.150,Z(0,.15)-.004,[.034,.026,.014],8);for(let i=0;i<5;i++)k.ball([pink,teal,clay,teal,pink][i],(i-2)*.050,.140-Math.abs(i-2)*.012,Z((i-2)*.05,.13),[.018,.018,.010],7)})
 },
 // Rio. Five waves, one behind the other, black and white like the pavement.
 ({k,l,site,H,p:[b,w]})=>{
  const black_=painted(b,{rough:.3,wear:.35}),white=painted(w,{rough:.3,wear:.4}),n=5
  k.box(M('stone',0xe9e6de,{wear:.4}),CX,.07,0,.94,.14,.78,{b:.02});for(const z of [.392,-.392])k.box(M('glaze',0xffffff,{art:pic(site,'wave'),rough:.6,wear:.1}),CX,.075,z,.90,.12,.010,{b:0})
  for(let i=0;i<n;i++){
   // Each crest curls to the jump and stands higher than the one before it.
   const T=[.56,.82,1.08,1.33,min(1.62,H+.02)][i],z=.29-i*.145,c=.46+.10*i*(i>3?.72:1),R=.15+.012*i,q:P2[]=[[X1-.02,.13],[X1-.02,T*.50],...Array.from({length:8},(_,j):P2=>{const t=j/7;return [X1-.02-(X1-.02-c-R*.2)*t,T*.50+(T*.5)*sin(t*PI/2)]}),...arc(c,T-R,R,R,PI/2,PI*1.38,9).slice(1),...arc(c+R*.10,T-R*1.02,R*.60,R*.55,PI*1.30,PI*.45,8),[c+R*.75,T-R*1.2],[c+R*.62,T-R*2.0],[c+R*.2,max(.2,T-R*3)],[X0+.05,.13]]
   k.cut(i%2?white:black_,q,z,.062,{b:.010});k.bar(i%2?black_:white,q.slice(2,-4),z+.033,.022,.008)
  }
  l.tuft('jungle',1.05,.12,-.32,.30,.62,3);l.tuft('heliconia',1.0,.12,.36,.26,.40,2,{bloom:true})
 },
 // Shanghai. A moon gate in a red wall, tiles above, a lantern in the round.
 ({k,l,H,p:[r]})=>{
  const red=M('plaster',r,{wear:.45,rough:.75}),grey=M('stone',0x9aa09f,{wear:.4}),tile=M('zinc',0x3d4548,{rough:.75,metal:0,wear:.3}),au=gilt(),R=.335,y=min(.76,H*.49),E=H-.20
  k.box(grey,CX,.06,0,.94,.12,.50,{b:.014});k.box(grey,CX,.15,0,.90,.06,.34,{b:.012});k.cut(red,rect(X0+.03,.18,.84,E-.18),0,.20,{b:.006,holes:[arc(CX,y,R,R,0,2*PI,32).slice(0,-1)]})
  for(const z of [.10,-.10]){k.bar(grey,arc(CX,y,R+.022,R+.022,0,2*PI,36).slice(0,-1),z,.055,.05,true);k.bar(grey,arc(CX,y,R+.075,R+.075,0,2*PI,36).slice(0,-1),z,.012,.022,true)}
  // Brackets in gold and green, then the roof whose corners rise.
  for(let i=0;i<7;i++){const x=X0+.10+i*.137;for(const z of [-1,1]){k.box(painted(0x1f6f5b,{wear:.3}),x,E-.02,z*.13,.035,.05,.07);k.box(au,x,E-.045,z*.115,.055,.018,.05)}}k.box(painted(0x1f4f86,{wear:.3}),CX,E+.018,0,.90,.030,.30);for(const z of [.152,-.152])for(let i=0;i<9;i++)k.ball(au,X0+.07+i*.1,E+.018,z,[.012,.012,.005],6)
  const lift=(x:number)=>.11*Math.abs((x-CX)/.47)**3.2;for(const s of [1,-1])k.in(CX,E+.035,0,()=>{const m=13;for(let i=0;i<=m;i++){const X=-.46+.92*i/m,u0=lift(X+CX);for(const c of [true,false]){if(!c&&i===m)continue;const xx=c?X:X+.46/m,up=lift(xx+CX);k.skin(tile,c?5:4,4,(u,v)=>{const a=PI*(1-u),q=c?.021:.026;return [xx+q*cos(a),up*v**1.2+.17*(1-v)**1.35+(c?1:-1)*q*.8*sin(a)+(c?.012:.018),.02+.255*v]},{t:.008,scale:[.08,.3]})}k.in(X,u0+.014,.279,()=>k.turn(tile,[[0,-.006],[.023,-.006],[.023,.006],[0,.009]],0,0,0,{n:10,rx:PI/2}))}},{ry:s<0?PI:0})
  tube(k,tile,t=>{const x=X0-.0+.90*t;return [x,E+.225+lift(x)*.9,0]},()=>.030,18,8);for(const e of [-1,1]){const x=CX+e*.44;tube(k,tile,t=>[x+e*.03*t-e*.02*t*t,E+.235+lift(x)+.10*t,0],t=>.026*(1-.8*t),6,6)}k.ball(au,CX,E+.285,0,[.035,.04,.035],10)
  // Lantern with a tassel, bamboo behind.
  k.rod(black,[CX,y+R-.02,0],[CX,y+.16,0],.005,.005,5);const lan=lamp(0xd8231f,.75);for(let i=0;i<10;i++)k.skin(lan,2,8,(u,v)=>{const a=(i+u)/10*2*PI,t=-1+2*v,q=.118*(1-.40*Math.abs(t)**3)*(1-.05*sin(PI*u));return [CX+q*sin(a),y+.03+.105*t*(1-.1*t*t),q*cos(a)]},{back:false,t:0});for(const e of [-1,1])k.turn(au,[[.062,-.012],[.068,0],[.062,.012],[0,.012]],CX,y+.03+e*.105,0,{n:14});for(let i=0;i<7;i++)k.rod(au,[CX+.012*cos(i),y-.085,.012*sin(i)],[CX+.022*cos(i),y-.20,.022*sin(i)],.004,.003,4);for(const [x,z] of [[.48,-.20],[.94,-.22]])l.tuft('bamboo',x,.16,z,.34,.95,3)
 },
 // Tokyo. Cedar, planed and never painted: slats, a small roof of bark, a cloth.
 ({k,H,p:[c,w,r]})=>{
  const ced=M('oak',c,{rough:.6,wear:.35}),dk=M('oak',0x7a5433,{rough:.65,wear:.3}),cap=iron(0x24282b),E=H-.18,st=M('granite',0xa9a7a0,{wear:.3})
  for(const x of [.32,1.10]){k.box(st,x,.06,0,.19,.12,.30,{b:.03});post(k,ced,x,.10,E,.085);k.box(cap,x,.155,0,.092,.09,.092);k.box(cap,x,E-.06,0,.092,.05,.092);k.box(ced,x,E*.42,-.20,.06,.75*E,.05,{rx:.17})}
  for(const y of [.235,.60,E-.16])k.box(ced,CX,y,0,.90,.052,.055);for(const y of [.60])for(const x of [.255,1.165])k.box(dk,x,y,0,.02,.034,.034)
  // Fine slats below; above, a lattice of three directions, halved into each other.
  const n=15;for(let i=0;i<n;i++)k.box(ced,.375+i*.67/(n-1),.418,.0,.016,.32,.030);for(const y of [.36,.475])k.box(dk,CX,y,-.018,.70,.016,.012)
  const y0=.63,y1=E-.19,L=(a:P2,b:P2,z:number)=>k.beam(ced,a,b,z,.011,.016);const x0=.365,x1=1.055,W=x1-x0,h=y1-y0,s=.115;for(let i=1;i<W/s;i++)L([x0+i*s,y0],[x0+i*s,y1],0);for(const e of [-1,1])for(let i=-6;i<14;i++){const g=.577,xa=x0+i*s,clip=(x:number)=>e>0?(x-xa)*g:h-(x-xa)*g,a=max(x0,xa),b=min(x1,xa+h/g);if(b-a>.02)L([a,y0+clip(a)],[b,y0+clip(b)],e*.004)}for(const [a,b] of [[[x0,y0],[x1,y0]],[[x0,y1],[x1,y1]],[[x0,y0],[x0,y1]],[[x1,y0],[x1,y1]]] as [P2,P2][])k.beam(ced,a,b,0,.020,.030)
  // Roof: rafters, layers of bark with a cut edge, a ridge held by a beam.
  for(const s_ of [-1,1]){k.in(CX,E+.02,0,()=>{for(let i=0;i<8;i++)k.box(ced,-.40+i*.114,.030,.135,.022,.022,.26,{rx:.36});for(let i=0;i<4;i++)k.box(M('bark',0x8a6f55,{rough:.95,wear:.05}),0,.075+i*.018-.0,.128+.004*i,.98+.004*i,.019,.33-.018*i,{rx:.36,b:.004})},{ry:s_<0?PI:0})}k.box(dk,CX,E+.185,0,.99,.045,.085);k.box(ced,CX,E+.215,0,1.0,.018,.12);for(const x of [.36,CX,1.06])k.box(cap,x,E+.19,0,.025,.055,.095)
  // The cloth in three widths, one crest left white.
  k.rod(M('reed',0xb9a878),[.345,E-.115,.055],[1.075,E-.115,.055],.011,.011,7);for(let i=0;i<3;i++)k.skin(M('canvas',r,{rough:.9,wear:.08}),5,6,(u,v)=>[.375+i*.225+.215*u,E-.12-.27*(1-v),.058+.012*sin(u*5+i*2)*(1-v)+.010*(1-v)],{t:.003});k.in(CX,E-.255,.078,()=>{k.bar(M('canvas',w,{wear:0}),arc(0,0,.066,.066,0,2*PI,24).slice(0,-1),0,.013,.004,true);for(let i=0;i<5;i++)k.in(0,0,0,()=>k.cut(M('canvas',w,{wear:0}),arc(0,.031,.0165,.0165,0,2*PI,10).slice(0,-1),0,.004,{b:0}),{rz:i*2*PI/5});k.ball(M('canvas',w,{wear:0}),0,0,0,[.009,.009,.004],7)})
 },
 // Sydney. Half an arch of riveted steel. The other wing holds the other half.
 ({k,H,p:[s,y]})=>{
  const st=iron(s,{rough:.42,wear:.45}),gr=M('granite',0xc3b49c,{wear:.4}),T=H+.24,x1=.90,D=.17,deck=.56
  // The pylon in courses, a little narrower at each one.
  k.box(gr,1.03,.08,0,.27,.16,.56,{b:.02});let y0=.16;for(let i=0;i<6;i++){const h=(T-.30)/6,w=.235-.007*i;course(k,gr,1.035-w/2,1.035+w/2,y0,y0+h,0,.44-.016*i,i%2?1:2,0,.005);y0+=h}k.box(gr,1.035,y0+.025,0,.24,.05,.42,{b:.01});k.box(gr,1.035,y0+.085,0,.185,.07,.34,{b:.01});k.box(gr,1.035,y0+.135,0,.21,.03,.37,{b:.008});for(const z of [.215,-.215])k.box(painted(0x2a241e,{wear:0}),1.035,T*.66,z*.955,.07,.24,.02,{b:0})
  // Two trusses, the chords further apart where they stand on the pin.
  const N=6,lo=(t:number):P2=>[x1-(x1-X0-.02)*t,.20+(H-.36)*sin(t*PI/2)],up=(t:number):P2=>[x1-(x1-X0-.02)*t,.56+(H-.64)*sin(t*PI/2)**.95],girder=(a:P2,b:P2,z:number,t:number)=>{for(const e of [-1,1])k.beam(st,[a[0],a[1]],[b[0],b[1]],z+e*t*.42,t,.006);k.beam(st,a,b,z,t*.30,t*.8)}
  for(const z of [D,-D]){for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N;girder(lo(a),lo(b),z,.036);girder(up(a),up(b),z,.040);k.beam(st,lo(a),up(a),z,.018,.022);k.beam(st,i%2?up(a):lo(a),i%2?lo(b):up(b),z,.014,.018);for(const p of [lo(a),up(a)]){k.in(p[0],p[1],z+(z>0?.022:-.022),()=>k.turn(st,[[.030,-.005],[.030,.005],[0,.005]],0,0,0,{n:8,rx:z>0?PI/2:-PI/2}));for(let q=0;q<4;q++)k.ball(st,p[0]+.018*cos(q*PI/2+.8),p[1]+.018*sin(q*PI/2+.8),z+(z>0?.028:-.028),.0045,4)}const m=lo(b);if(m[1]>deck+.06)k.rod(st,[m[0],deck,z],[m[0],m[1],z],.007,.007,5)}k.beam(st,lo(1),up(1),z,.024,.026)}
  for(let i=1;i<=N;i++){const a=up(i/N),b=lo(i/N);k.box(st,a[0],a[1],0,.020,.022,2*D);if(i%2)k.box(st,b[0],b[1],0,.018,.018,2*D)}
  // The deck with its rail, and the granite block the arch pushes against.
  k.box(st,(X0+x1)/2,deck,0,x1-X0,.045,2*D+.07);k.box(M('soil',0x55524e),(X0+x1)/2,deck+.024,0,x1-X0-.01,.006,2*D);for(const z of [D+.03,-D-.03]){for(let i=0;i<9;i++)k.box(st,X0+.02+i*.077,deck+.075,z,.008,.11,.008);k.box(st,(X0+x1)/2,deck+.13,z,x1-X0,.012,.014)}k.box(gr,.86,.10,0,.20,.20,.48,{b:.02});k.box(st,(X0+.06),.28,0,.05,.55,.05);k.box(gr,X0+.06,.04,0,.16,.08,.34,{b:.015})
  k.in(.56,deck,D+.052,()=>{k.box(painted(y,{rough:.3,wear:.3}),0,0,0,.30,.075,.010);for(let i=0;i<4;i++)k.cut(black,[[-.13+i*.075,-.032],[-.10+i*.075,-.032],[-.07+i*.075,.032],[-.10+i*.075,.032]],.007,.004,{b:0})});k.ball(lamp(0xff5a3a,1.2),1.035,y0+.175,0,.022,8)
 },
 // AlUla. A tomb front half freed from its rock.
 ({k,l,H,p:[s,,d]})=>{
  const rock=M('sandstone',0xb8683f,{rough:.95,wear:.3}),cut_=M('sandstone',s,{rough:.85,wear:.3}),dark=painted(d,{rough:1,wear:0}),T=H-.02,z=.20
  // The rock: rounded by wind, heavier at the foot, split once.
  k.skin(rock,22,16,(u,v)=>{const a=2*PI*u,n=.5+.5*sin(a*3+v*4)*sin(v*7+a),w=.455*(1-.10*v*v)*(1-.32*max(0,v-.80)*5*max(0,v-.80)*5*.6),e=2.6,c=cos(a),t=sin(a),R=(Math.abs(c)**e+Math.abs(t)**e)**(-1/e),h=(T+.10)*v,f=v>.97?.0:1;return [CX-w*R*c*(1-.03*n)*f,h+(v>.9?.05*sin(a*2+1):0),(-.04+R*t*(.30-.08*v)*(1-.06*n))*f]},{back:false,scale:[2,1.6]})
  // The front lies in a frame cut back into the stone.
  const x0=CX-.30,x1=CX+.30,B=.10,E=T-.36;k.box(cut_,CX,(B+T-.10)/2,z-.03,.64,T-.10-B,.14,{b:.004});for(const e of [-1,1]){k.box(cut_,CX+e*.255,(B+E)/2,z+.05,.085,E-B,.045,{b:.004});k.box(cut_,CX+e*.255,B+.03,z+.055,.105,.06,.06);k.cut(cut_,[[CX+e*.255-.044,E-.09],[CX+e*.255+.044,E-.09],[CX+e*.255+.062,E-.02],[CX+e*.255+.062,E],[CX+e*.255-.062,E],[CX+e*.255-.062,E-.02]],z+.055,.06)}
  for(const [y,h,o] of [[E+.018,.035,.05],[E+.065,.055,.032],[E+.108,.030,.065]])k.box(cut_,CX,y,z+.03+o*.3,x1-x0+.02+o,h,.09+o*.3,{b:.005})
  // Two half stairs climb outwards: the crown of every tomb of the valley.
  for(const e of [-1,1])for(let i=0;i<5;i++){const h=.040;k.box(cut_,CX+e*(.045+(.29-.045)/2+(i*.048)/2),E+.123+h*(i+.5),z+.03,.245-i*.048,h+.001,.10,{b:.004})}
  // The door with its pediment, an urn on the peak, an eagle's place empty.
  k.box(cut_,CX,(B+.60)/2,z+.052,.30,.60-B,.05,{b:.004});k.box(dark,CX,(B+.52)/2,z+.074,.17,.52-B,.012,{b:0});for(const e of [-1,1])k.box(cut_,CX+e*.112,(B+.55)/2,z+.082,.040,.55-B,.025,{b:.003});k.box(cut_,CX,.575,z+.085,.30,.04,.045,{b:.004});k.cut(cut_,[[CX-.16,.597],[CX+.16,.597],[CX,.70]],z+.08,.06,{b:.005});k.turn(cut_,[[.018,0],[.030,.03],[.024,.05],[.012,.06],[0,.075]],CX,.695,z+.085,{n:10});for(const e of [-1,1])k.turn(cut_,[[.014,0],[.024,.024],[.010,.045],[0,.055]],CX+e*.145,.60,z+.085,{n:9})
  k.ball(rock,.34,.07,.34,[.10,.09,.09],8);k.ball(rock,1.06,.06,.36,[.09,.08,.07],8);l.tuft('dune',.46,0,.36,.22,.30,3);l.tuft('dune',1.10,0,.28,.18,.24,2)
 },
 // Saint-Tropez. A fishing boat drawn up on the beach, its lateen sail half full.
 ({k,H,p:[b,w,o]})=>{
  const blue=painted(b,{wear:.55}),white=painted(w,{wear:.5}),red=painted(o,{wear:.45}),spar=M('oak',0xc79a62,{rough:.5,wear:.3}),sail=M('canvas',0xf6eedb,{rough:.9,wear:.12}),x0=.27,L=.90,deckY=.60
  // Cradle.
  for(const x of [.48,.98]){k.box(M('wood',0x8a7a66,{rough:.85}),x,.04,0,.08,.08,.62,{b:.012});for(const e of [-1,1])k.box(M('wood',0x8a7a66,{rough:.85}),x,.17,e*.22,.06,.26,.05,{rx:-e*.35})}
  // Round in the belly, pointed at both ends, planks lapped in three paints.
  const beam=(u:number)=>.23*(sin(PI*(.06+.88*u)))**.55,sheer=(u:number)=>deckY+.15*(1-u)**2*1.5+.10*u**4,keel=(u:number)=>.13+.10*(1-u)**5+.05*u**6,pl=6
  for(const e of [-1,1])for(let j=0;j<pl;j++)k.skin(j===pl-1?white:j===pl-2?red:blue,14,2,(u,v)=>{const t=(j+v)/pl,g=t*PI/2,B=beam(u)*(sin(g)**.72)*(1+.10*(1-v)*(j?1:0)*.4);return [x0+L*u+(.035*(1-t)*(u<.5?1:-1)),keel(u)+(sheer(u)-keel(u))*(1-cos(g)*.98)**.92,e*(B+.004)]},{t:.012,scale:[L,.12]})
  tube(k,spar,t=>[x0+L*t,sheer(t)+.008,beam(t)+.004],()=>.013,16,6);tube(k,spar,t=>[x0+L*t,sheer(t)+.008,-beam(t)-.004],()=>.013,16,6);k.bar(blue,[[x0+.05,keel(0)-.02],[x0+.0,.45],[x0-.005,sheer(0)+.10]],0,.05,.035);k.bar(blue,[[x0+L-.03,keel(1)-.03],[x0+L+.005,.45],[x0+L+.005,sheer(1)+.04]],0,.05,.035)
  k.skin(M('oak',0xb98a58,{wear:.4}),10,2,(u,v)=>[x0+.04+(L-.08)*u,sheer(u)-.045,(v*2-1)*beam(.03+.94*u)*.96],{t:.01,scale:[.4,.8]});k.in(x0+.13,.60,beam(.15)+.012,()=>{k.ball(white,0,0,0,[.030,.022,.008],9);k.ball(black,.002,0,.006,[.012,.012,.004],7)},{ry:-.55})
  // Short mast, long yard, a sail in three cloths that belly to the leeward.
  const m:P3=[.70,H+.02,0];k.rod(spar,[.72,deckY-.05,0],m,.022,.016,9);const A:P3=[.56,.90,.06],B:P3=[1.13,H+.62,.03];k.rod(spar,A,B,.012,.013,8);k.rod(spar,[.565,.91,.066],[.60,1.02,.066],.02,.02,7)
  const C:P3=[1.13,.83,.05];k.skin(sail,10,14,(u,v)=>{const a=[0,1,2].map(i=>A[i]+(B[i]-A[i])*v),yb=C[1]+(A[1]-C[1])*(1-v)+.03*sin(PI*v),x=a[0];return [x,yb+(a[1]-yb)*u,.045+.115*sin(PI*u)*sin(PI*(.12+.85*v))*(v+.15)]},{t:.004,scale:[1.2,.9]})
  k.skin(M('canvas',o,{rough:.9,wear:.1}),10,2,(u,v)=>{const t=.62+.10*v,x=A[0]+(B[0]-A[0])*t,yb=C[1]+(A[1]-C[1])*(1-t)+.03*sin(PI*t),y1=A[1]+(B[1]-A[1])*t;return [x,yb+(y1-yb)*u,.049+.115*sin(PI*u)*sin(PI*(.12+.85*t))*(t+.15)]},{t:.006});k.rod(M('canvas',0xcbb891),[1.13,.83,.05],[1.10,sheer(.92),.12],.005,.005,4);k.rod(M('canvas',0xcbb891),[m[0],m[1]-.02,0],[x0+.03,sheer(0)+.06,0],.005,.005,4)
  // Cork floats over the side.
  for(let i=0;i<4;i++)k.in(.52+i*.10,sheer(.35)-.10-.02*(i%2),beam(.5)+.03,()=>k.turn(i%2?white:red,[[0,-.018],[.036,-.018],[.036,.018],[0,.018]],0,0,0,{n:10,rx:PI/2-.25}))
 },
 // Cascais. A panel of blue tile with a ship, in a frame that curls like a wave.
 ({k,site,H,p:[b,w,y]})=>{
  const st=M('stone',0xeee6d2,{wear:.4}),pl=M('plaster',w,{wear:.45}),yl=M('plaster',y,{wear:.45}),c=CX,W=.30,y0=.36,n=4,m=max(5,round((H-.30-y0)/.15)),t=2*W/n,h=m*t,T=y0+h
  k.box(st,c,.06,0,.94,.12,.52,{b:.016});k.box(yl,c,.20,0,.88,.18,.32,{b:.01});k.box(st,c,.305,0,.92,.04,.37,{b:.012})
  const side:P2[]=[[c-.43,.32],[c-.43,.40],[c-.385,.46],[c-.385,T-.12],[c-.43,T-.06],[c-.44,T],[c-.36,T+.03],[c-.31,T+.045],[c-.20,T+.075],[c-.14,T+.15],[c-.06,T+.185],[c,T+.19]],o=[...side,...mirror(side,c).slice(1)];k.cut(pl,o,0,.22,{b:.010});for(const z of [.112,-.112])k.bar(st,o,z,.040,.045)
  // Every tile set by hand: none lies quite like its neighbour.
  for(let j=0;j<m;j++)for(let i=0;i<n;i++)k.in(c-W+t*(i+.5),y0+t*(j+.5),.116,()=>k.box(M('glaze',0xffffff,{art:pic(site,'ship',[i/n,j/m,(i+1)/n,(j+1)/m]),rough:.10,wear:.06}),0,0,0,t-.004,t-.004,.014,{b:.0025}),{rx:(k.r()-.5)*.02,ry:(k.r()-.5)*.02})
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)k.in(c-W+t*(i+.5),y0+t*(j+.5),-.116,()=>k.box(M('glaze',0xffffff,{art:pic(site,'tile'),rough:.10,wear:.06}),0,0,0,t-.004,t-.004,.014,{b:.0025}),{ry:PI});k.bar(M('glaze',b,{rough:.12,wear:.05}),rect(c-W-.012,y0-.012,2*W+.024,h+.024),.120,.020,.018,true)
  // A shell over the ship, pots of stone on the shoulders.
  k.in(c,T+.085,.118,()=>{for(let i=0;i<9;i++){const a=PI*(i+.5)/9;k.ball(st,.042*cos(a),.042*sin(a),.004,[.034,.012,.014],7)}k.ball(st,0,-.004,.01,[.022,.014,.016],8);for(const e of [-1,1])k.bar(st,spiral(e*.085,.0,.035,1.2,e>0?PI:0,e,.25,12),.0,.014,.02)})
  for(const e of [-1,1])k.turn(st,[[.052,0],[.052,.02],[.024,.035],[.030,.05],[.062,.10],[.055,.14],[.026,.17],[.018,.19],[.024,.21],[0,.235]],c+e*.375,T+.035,0,{n:16})
 },
 // Vejer. White wall, blue door, the coping of clay tiles, a pot on a ring.
 ({k,l,H,p:[w,b,o]})=>{
  const lime=M('plaster',w,{wear:.45,rough:.9}),blue=painted(b,{wear:.65,rough:.55}),clay=M('clay',0xc7693f,{wear:.35,rough:.8}),ochre=M('plaster',0xd9a441,{wear:.55,rough:.9}),c=.66,R=.225,S=min(.92,H-.55),T=H-.13
  archway(k,lime,X0+.01,X1-.01,0,T,c,R,S,-.02,.30);for(const [a,e] of [[X0+.005,c-R],[c+R,X1-.005]])for(const z of [.135,-.175])k.box(ochre,(a+e)/2,.11,z,e-a,.22,.014,{b:.004})
  // The arch bends in at its foot, as the Moors built it.
  voussoirs(k,ochre,c,S+.02,R+.004,R+.058,-.32,PI+.32,15,.135,.022);for(const e of [-1,1])k.box(lime,c+e*(R-.006),S-.035,-.02,.05,.045,.31,{b:.008})
  for(const e of [-1,1])k.in(c+e*R,0,-.02,()=>{const q=e>0?-R:0;const top=(x:number)=>S+sqrt(max(0,(R-.004)**2-(x+(e>0?R:-R))**2));boards(k,blue,q+.004,q+R-.004,.02,top,0,{n:3,d:.032,gap:.005});for(const y of [.16,.50,S-.04])for(let i=0;i<4;i++)k.ball(black,q+.03+i*(R-.06)/3,y,.020,[.013,.013,.008],7);for(const y of [.30])k.box(blue,q+R/2,y,.022,R-.03,.05,.014);k.bar(black,arc(q+(e>0?.04:R-.04),.62,.020,.024,-PI*1.15,PI*.15,10),.030,.007,0)},{ry:e<0?.40:0})
  k.box(painted(0x1c140f,{wear:0}),c,S*.55,-.155,2*R,S*1.1,.01,{b:0})
  // Coping: tiles down both sides, one row along the ridge.
  pantiles(k,clay,X0+.03,X1-.03,T+.125,.0,.205,.105);k.in(CX,0,0,()=>k.in(-CX,0,0,()=>pantiles(k,clay,X0+.03,X1-.03,T+.125,.0,.205,.105)),{ry:PI});for(let i=0;i<4;i++)k.skin(clay,6,1,(u,v)=>{const a=PI*(1-u);return [X0+.02+(i+v*1.06)*.225,T+.120+.045*sin(a)+(i%2)*.004,.048*cos(a)]},{t:.012,scale:[.15,.25]})
  // Pots on rings of iron, geraniums, and a lamp.
  for(const [x,y] of [[1.03,.52],[1.03,.88]]){k.in(x,y,.21,()=>k.bar(black,arc(0,0,.066,.066,0,2*PI,14).slice(0,-1),0,.010,0,true),{rx:PI/2});k.rod(black,[x,y,.145],[x,y,.12],.006);k.turn(painted(b,{rough:.2,wear:.2}),[[.036,-.09],[.055,.015],[.070,.02],[.070,.045],[.058,.045]],x,y,.21,{n:14});l.dome('geranium',[x,y+.06,.21],[.09,.07,.08],12,.12);l.dome('geraniums',[x,y+.085,.225],[.10,.08,.08],13,.12,{bloom:true,shade:.7,tints:[new TC(0xc92a22),new TC(0xc92a22),new TC(0xe58fa6)]})}void o
 },
 // Barcelona. A serpent of broken tile comes up out of the turf and looks round.
 ({k,site,p:[,,r]})=>{
  const sc=M('glaze',0xffffff,{art:pic(site,'scale'),rough:.12,wear:.05}),sun=M('glaze',0xffffff,{art:pic(site,'sun'),rough:.12,wear:.05}),wh=M('glaze',0xffffff,{art:pic(site,'white'),rough:.12,wear:.05}),bl=M('glaze',0xffffff,{art:pic(site,'blue'),rough:.12,wear:.05}),st=M('stone',0xd9c9a6,{wear:.5})
  k.box(st,CX,.06,0,.94,.12,.64,{b:.03});for(let i=0;i<7;i++)k.box(M('glaze',0xffffff,{art:pic(site,'shards',[(i%4)/4,.2,(i%4+1)/4,.4]),rough:.12,wear:.05}),X0+.09+i*.137,.065,.322,.130,.09,.010,{b:.003})
  // Its line: a tail held up, one coil on the stone, then neck and head.
  const pts:P3[]=[[1.11,1.02,-.04],[1.09,.74,-.05],[1.05,.40,-.04],[.93,.20,.0],[.77,.22,.04],[.67,.46,.05],[.72,.80,.02],[.82,1.08,-.02],[.78,1.33,.0],[.62,1.41,.06],[.49,1.28,.12]],N=pts.length-1,at=(q:number):P3=>{const f=q*N,i=min(N-1,Math.floor(f)),u=f-i,a=pts[max(0,i-1)],b=pts[i],d=pts[i+1],e=pts[min(N,i+2)];return [0,1,2].map(o=>.5*(2*b[o]+(d[o]-a[o])*u+(2*a[o]-5*b[o]+4*d[o]-e[o])*u*u+(3*b[o]-a[o]-3*d[o]+e[o])*u**3)) as P3},rad=(q:number)=>q<.55?.012+.108*sin(PI/2*q/.55)**.9:.120-.036*((q-.55)/.45)
  // Skin in rings of tile that repeat along the body.
  const rings=22;for(let i=0;i<rings;i++){const a=i/rings,b=(i+1)/rings;tube(k,i%4===3?bl:sc,q=>at(a+(b-a)*q),q=>rad(a+(b-a)*q)*(1+.02*sin(PI*q)),3,14)}
  // The comb along the back, larger where the body is thick.
  for(let i=1;i<30;i++){const q=i/30.5,p=at(q),n=at(min(1,q+.01)),d=[n[0]-p[0],n[1]-p[1]],l=hypot(...d)||1,R=rad(q),X=p[0]+d[1]/l*(R-.002),Y=p[1]-d[0]/l*(R-.002);if(Y<.14||q<.06)continue;k.in(X,Y,p[2],()=>k.ball(i%2?sun:wh,0,0,0,[.030,.020,.018],7),{rz:Math.atan2(-d[0],d[1])})}
  // The head: broad, friendly, two gold eyes, a tongue of iron.
  k.in(.46,1.20,.17,()=>{k.ball(sc,0,0,.02,[.115,.088,.150],16);k.ball(bl,0,-.014,.125,[.084,.050,.095],14);k.ball(sun,0,.048,-.02,[.060,.045,.085],12);for(const e of [-1,1]){k.ball(sun,e*.066,.050,.075,[.034,.034,.034],12);k.ball(M('glaze',0xffd24a,{rough:.05,wear:0}),e*.078,.056,.098,[.021,.021,.017],10);k.ball(painted(0x15110d,{rough:.05,wear:0}),e*.082,.058,.112,[.010,.013,.006],7);k.ball(wh,e*.030,.018,.205,[.012,.010,.010],6)}k.in(0,-.03,.21,()=>{k.box(painted(r,{rough:.3}),0,-.012,.03,.030,.007,.10,{rx:.35});for(const e of [-1,1])k.box(painted(r,{rough:.3}),e*.014,-.034,.088,.012,.006,.04,{rx:.35,ry:e*.4})});for(let i=0;i<5;i++)k.ball(i%2?sun:wh,0,.088-.012*Math.abs(i-2),-.075+i*.03,[.012,.026-.004*Math.abs(i-2),.014],7)},{ry:.30,rx:.12,s:1.22})
 }
]

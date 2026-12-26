// Monaco. The bandstand of 1898 from the harbour garden: cast iron, copper scales gone green, a ceiling
// whose paint comes down on the music. The town band has left for a drink and only two are still at it.
// In the far half a piece of the coast: limestone, a stair cut into it, the gun that never fired, an agave in flower.
import {arc,iron,M,type Craft,type P2,type P3} from './fences-craft'
import {prism} from './fences-parts'
import type {Isle} from './isle'
import {aged,blend,C,clip,fallen,fine,noise,over,rough,step,stone,strap,tuftsAlong,weathered} from './isles-a-kit'
import {thicket,year} from './isles-b-ground'
import {dice} from './isles-d-kit'
import {black,border,brassy,century,chair,crag as rubble,gull,onCrag,peeling,scales,swagged,type Crag} from './isles-e-kit'
import type {G} from './planters'
import {limb} from './planters-trees'
import {manned} from './ring-life'
const {PI,sin,cos,abs,max,min,hypot,sqrt}=Math
// ---- the bandstand
const green=0x3f6156,cast=M('paint',green,{rough:.55,wear:.8}),lime=M('travertine',0xc9b896,{rough:.9,wear:.5}),kerb=M('travertine',0xb5a480,{rough:.92,wear:.6}),night=M('soil',0x15110e,{rough:1,wear:0}),copper=M('paint',0x6f9f8c,{rough:.66,wear:.35})
const R0=3.5,F=1.08,RC=2.98,EAVE=4.62,edge=cos(PI/8),wide=(R:number)=>2*R*sin(PI/8)
const each=(k:Craft,fn:(i:number)=>void,skip=-1)=>{for(let i=0;i<8;i++)if(i!==skip)k.in(0,0,0,()=>fn(i),{ry:i*PI/4})}
// Half a parasol, half a helmet: radius and height from the eave to the lantern.
const roof:P2[]=[[3.92,4.62],[3.42,4.90],[2.86,5.28],[2.24,5.78],[1.62,6.28],[1.08,6.66],[.66,6.90]]
const slope=(v:number):P2=>{const t=clip(v)*(roof.length-1),i=min(roof.length-2,Math.floor(t)),f=t-i;return [roof[i][0]+(roof[i+1][0]-roof[i][0])*f,roof[i][1]+(roof[i+1][1]-roof[i][1])*f]}
const kiosk=(g:G)=>{
 const {k,l,r}=g;fine(g)
 // The bed round it, a hand higher than the sand, trodden where the players climb up.
 aged(k,()=>k.skin(M('soil',0x5d4a38,{rough:1,wear:0}),k.low?16:52,k.low?2:4,(u,v)=>{const a=2*PI*u,q=3.2+v*(.92+.08*noise(cos(a)*3,sin(a)*3,1));return [q*cos(a),.015+.10*(1-v**2),q*sin(a)]},{t:.001,back:false,scale:[24,1]}),([x,,z])=>{const q=hypot(x,z),a=rough(x*2,1,z*2);return blend([.7+.5*a,.7+.45*a,.68+.4*a],[4.6,3.9,3.1],step(3.72,4.10,q+.5*(a-.5)))})
 // Stone: a plinth, a field with vents, a cornice that the chairs have chipped.
 aged(k,()=>{prism(k,lime,[[R0-.12,0],[R0-.12,F-.02]],8,0,0,0);each(k,i=>{const a=R0*edge,w=wide(R0);if(i===3)return
   for(const s of k.low?[0]:[-1,1])stone(k,kerb,s*w*.25,.12,a-.02,k.low?w+.06:w/2-.008,.26,.26,{b:.02,j:.012,seg:k.low?undefined:.5});for(const s of [-1,1])stone(k,lime,s*(w/2-.17),.56,a-.05,.36,.62,.16,{b:.015,j:.01});stone(k,lime,0,.945,a+.01,w+.10,.15,.30,{b:.03,j:.014,seg:k.low?undefined:.45})
   if(i===5)return;if(k.low){k.box(night,0,.56,a-.115,1.1,.36,.02,{b:0});return}
   // Cast grilles let the timber breathe. Behind them it is black.
   k.box(night,0,.56,a-.115,1.36,.44,.02,{b:0});if(i===0){stone(k,lime,0,.56,a-.07,1.42,.46,.08,{b:.01,j:.006});return}for(let j=0;j<6;j++)k.in(-.56+j*.224,.56,a-.085,()=>{k.bar(cast,arc(0,0,.098,.17,0,2*PI,8).slice(0,-1),0,.020,.018,true);k.box(cast,0,0,0,.016,.42,.014,{b:0});k.box(cast,0,0,0,.20,.016,.014,{b:0})})})},weathered({moss:.30,soot:.55,ochre:.12,foot:1.2}))
 k.in(0,0,0,()=>year(k,M('soil',0x4a3c2c,{wear:0}),'1898',0,.45,R0*edge-.025,.23,.12))
 // Under the floor the chairs of a hundred winters are kept. The door has not closed since the war.
 k.in(0,0,0,()=>{const a=R0*edge;k.box(night,0,.50,a-.10,1.0,.80,.06,{b:0});k.in(-.42,.5,a-.02,()=>k.box(M('wood',0x5f7a6e,{wear:.9}),.36,0,0,.74,.76,.035),{ry:-.95});for(const s of [-1,1])stone(k,lime,s*.55,.5,a-.05,.12,.80,.14)},{ry:5*PI/4})
 // Five steps, each hollow in the middle.
 k.in(0,0,0,()=>aged(k,()=>{for(let j=0;j<5;j++)stone(k,kerb,0,(F-.10-.20*j)/2,R0*edge+.10+.28*j,1.62+.04*(j%2),F-.10-.20*j,.34,{b:.022,j:.014,seg:k.low?undefined:.55});for(const s of [-1,1]){for(const j of [0,4]){k.rod(black,[s*.76,F-.2*j-.1,R0*edge+.1+.28*j],[s*.76,F-.2*j+.78,R0*edge+.1+.28*j],.020,.018,6)}k.rod(black,[s*.76,F+.78,R0*edge+.05],[s*.76,F-.02,R0*edge+1.30],.022,.022,7)}},weathered({moss:.2,soot:.4,foot:.8})),{ry:3*PI/4})
 // The floor: boards of teak, grey, paler where the conductor walks.
 aged(k,()=>{const n=k.low?7:32,a=R0*edge-.10;for(let i=0;i<n;i++){const z=-a+(i+.5)*2*a/n,x=min(a,a*sqrt(2)-abs(z)-a/n);k.box(M('wood',[0x8a7a66,0x7d6d5a,0x96866f][i%3],{wear:.6}),0,F-.005+.004*(i%2),z,2*x,.045,2*a/n-.008,{b:k.low?0:.004})}},([x,y,z])=>{const t=.78+.4*rough(x*.9,1,z*5),q=Math.exp(-(x*x+(z-1.2)**2)*1.1);return [t*(1+.25*q),t*(1+.22*q),t*(1+.18*q)]})
 const peel=peeling(green,{much:.05})
 aged(k,()=>{
  for(let i=0;i<8;i++){const a=PI/8+i*PI/4,x=RC*sin(a),z=RC*cos(a);k.box(cast,x,F+.09,z,.26,.18,.26,{ry:a,b:.012});k.turn(cast,[[.125,F+.18],[.13,F+.22],[.095,F+.27],[.10,F+.62],[.12,F+.66],[.085,F+.71],[.062,F+.80],[.052,EAVE-.78],[.075,EAVE-.74],[.060,EAVE-.68],[.075,EAVE-.52],[.13,EAVE-.34],[.12,EAVE-.30]],x,0,z,{n:k.low?6:10});k.box(cast,x,EAVE-.25,z,.27,.09,.27,{ry:a,b:.01});if(!k.low)for(let j=0;j<8;j++){const b=j*PI/4+a;if(j%2)k.rod(cast,[x+.098*sin(b),F+.28,z+.098*cos(b)],[x+.098*sin(b),F+.60,z+.098*cos(b)],.013,.013,4);k.in(x,EAVE-.42,z,()=>k.box(cast,0,0,.105,.055,.15,.018,{rx:.42,b:0}),{ry:b})}}
  each(k,i=>{const a=RC*edge,w=wide(RC);
   k.box(cast,0,EAVE-.13,a,w-.10,.15,.12,{b:.01});k.box(cast,0,EAVE-.02,a+.02,w+.06,.07,.20,{b:.01})
   // Brackets like the necks of violins, and a hem of iron lace that hangs below the beam.
   for(const s of [-1,1]){const p=arc(s*(w/2-.12),EAVE-.22,.72,.74,s>0?PI:0,s>0?PI*1.5:-PI/2,k.low?4:10);k.bar(cast,p,a,.045,.040);if(!k.low){k.bar(cast,Array.from({length:10},(_,j)=>{const t=j/9*4.6,q=.15*(1-t/6.2);return [s*(w/2-.34-q*cos(t)),EAVE-.42-q*sin(t)] as P2}),a,.026,.024)}}
   const n=k.low?3:7,u=(w-.42)/n;for(let j=0;j<n;j++){const x=-w/2+.21+(j+.5)*u,h=.18+.06*sin(PI*(j+.5)/n);k.cut(cast,[[x-u/2+.004,EAVE-.20],[x+u/2-.004,EAVE-.20],[x+u/2-.004,EAVE-.20-h*.45],[x+u*.28,EAVE-.20-h*.85],[x,EAVE-.20-h],[x-u*.28,EAVE-.20-h*.85],[x-u/2+.004,EAVE-.20-h*.45]],a,.016,{b:0,holes:k.low?[]:[arc(x,EAVE-.20-h*.48,u*.17,h*.20,0,2*PI,6).slice(0,-1).reverse()]});if(!k.low)k.ball(cast,x,EAVE-.225-h,a,.022,4)}
   // The rail, with one bar gone.
   if(i===3)return;for(const y of [F+.16,F+.96])k.box(cast,0,y,a,w-.20,y>F+.5?.055:.04,.05,{b:.008});const m=k.low?4:13;for(let j=0;j<m;j++){if(i===1&&j===8)continue;const x=-w/2+.22+(j+.5)*(w-.44)/m;k.rod(cast,[x,F+.16,a],[x,F+.95,a],k.low?.018:.011,k.low?.018:.011,4);if(!k.low&&j%4===2)k.bar(cast,arc(x,F+.66,.052,.10,0,2*PI,8).slice(0,-1),a,.013,.012,true)}
   if(!k.low)k.bar(cast,Array.from({length:13},(_,j)=>[-w/2+.22+j*(w-.44)/12,F+.34+.055*sin(j*PI/3.2)] as P2),a,.014,.013)
  })
 },peel)
 // The ceiling: boards between ribs, sky blue once. It comes down in flakes where the copper leaks.
 const sky=0x9fbcbd,bare=over(sky,0x7c6248);aged(k,()=>{each(k,i=>{const n=k.low?1:5;for(let j=0;j<n;j++)k.skin(M('paint',i===6&&j===2?0xb89a72:sky,{rough:.85,wear:.5}),1,k.low?1:6,(u,v)=>{const t=v,R=.42+(3.62-.42)*t,y=5.55-.93*t**1.25,W=wide(R)*.5,x=(-1+2*(j+(u*.985+.0075))/n)*W;return [x,y,R*edge]},{t:.001,back:false,scale:[.3,3]});if(!k.low)k.skin(night,1,2,(u,v)=>{const R=.40+3.24*v;return [(u-.5)*wide(R),5.585-.93*v**1.25,R*edge]},{t:.001,back:false});k.in(0,0,0,()=>limb(k,M('paint',0xd9cfb4,{rough:.8,wear:.8}),[[0,5.50,.45],[0,5.24,1.8],[0,4.62,3.55]],.038,.045,4),{ry:PI/8})})},([x,y,z],n)=>{const a=rough(x*1.8,y*2,z*1.8),b=noise(x*7,y*7,z*7),t=step(.50,.62,a*.72+b*.30+.10*step(4.9,4.6,y));void n;return blend([.92+.1*b,.92+.1*b,.92+.1*b],bare,t)})
 k.turn(M('paint',0xd9cfb4,{rough:.8,wear:.7}),[[0,5.44],[.30,5.47],[.44,5.52],[.44,5.62]],0,0,0,{n:16});k.rod(black,[0,5.46,0],[0,4.62,0],.010,.010,4);prism(k,black,[[.05,4.62],[.15,4.52],[.17,4.50]],6,0,0,0);prism(k,M('glaze',0xf6e3b4,{rough:.4,glow:.55}),[[.10,4.24],[.145,4.50]],6,0,0,0);prism(k,black,[[.03,4.17],[.11,4.24],[.10,4.26]],6,0,0,0)
 // Swallows have built on the ring beam above the drum.
 k.in(-1.75,EAVE-.08,1.95,()=>{k.ball(M('soil',0x6d5a44,{rough:1,wear:0}),0,0,0,[.10,.075,.09],8);k.ball(night,.0,.055,.035,[.045,.02,.035],6)})
 // Copper: a base that closes the joints, then scales in rows. The south has been mended with new ones.
 aged(k,()=>prism(k,copper,roof.map(([a,y])=>[a-.03,y-.045] as P2),8,0,0,0),()=>k.low?[1,1,1]:[.40,.42,.40]);prism(k,M('paint',0x4a6a5f,{rough:.8,wear:.3}),[[3.55,4.60],[3.98,4.56],[4.00,4.62],[3.90,4.66]],8,0,0,0)
 if(!k.low)each(k,i=>scales(k,copper,15,v=>wide(slope(v)[0]),(u,v)=>{const [R,y]=slope(v);return [(u-.5)*wide(R),y,R*edge]},.32,(j,q)=>{const d=dice(i*40+q,j),run=noise((i*8+q)*.9,j*.16,3),t=.62+.50*d;if(i===1&&j===12&&q===2)return [.18,.20,.19];const c:P3=blend([t,t,t],[.50,.36,.27],.85*step(.50,.80,run*.8+.2*d));if(i===7&&j<9&&j>3&&q>1&&q<6-(j%3))return blend([1.25,.52,.34],[.95,.50,.40],d);return blend(c,[1.42,1.30,1.12],.6*step(.58,.86,noise(i*3+q*.5,j*.45,8)))}))
 aged(k,()=>{for(let i=0;i<8;i++){const a=PI/8+i*PI/4;limb(k,copper,(k.low?[0,2,4,6]:[0,1,2,3,4,5,6]).map(j=>[(roof[j][0]+.02)*sin(a),roof[j][1]+.025,(roof[j][0]+.02)*cos(a)] as P3),.045,.030,k.low?4:7);if(!k.low){k.in(3.98*sin(a),4.66,3.98*cos(a),()=>{for(const s of [-1,0,1])k.box(copper,s*.075,.10-.03*abs(s),0,.05,.22-.05*abs(s),.02,{rz:-s*.45,b:.004})},{ry:a})}}
  prism(k,cast,[[.60,6.86],[.60,7.52],[.74,7.56],[.76,7.62]],8,0,0,0);if(!k.low)each(k,()=>{for(let j=0;j<5;j++)k.box(night,0,6.98+j*.10,.60*edge+.004,.30,.05,.012,{b:0})});prism(k,copper,[[.74,7.62],[.70,7.80],[.52,8.02],[.26,8.18],[.09,8.30],[.06,8.42]],8,0,0,0)},([x,y,z])=>{const t=.66+.55*rough(x*3,y*.8,z*3);return [t,t,t]})
 // A lyre on top, gilded in 1898 and once more for the jubilee.
 {const m=M('brass',0xb8954a,{rough:.42,metal:.85,wear:.9});k.ball(m,0,8.47,0,.10,k.low?6:10);for(const s of [-1,1])k.bar(m,[[0,8.52],[s*.17,8.58],[s*.24,8.74],[s*.17,8.92],[s*.15,9.04],[s*.25,9.13]],0,.040,.04);k.bar(m,[[-.19,9.02],[.19,9.02]],0,.035,.035);if(!k.low)for(const s of [-.06,0,.06])k.rod(m,[s,8.55,0],[s,9.02,0],.006,.006,4)}
 // ---- what the band has left
 const wood=M('wood',0x3a2a1e,{rough:.55,wear:.6}),red=M('canvas',0x9c1f24,{rough:.95,wear:.3}),tunic=M('canvas',0x8f1c22,{rough:.95,wear:.15}),paper=M('canvas',0xe9e2cd,{rough:1,wear:.1})
 for(const [i,[x,z,ry,d]] of ([[-1.55,.35,.62,0],[-.70,-.55,.30,0],[.25,-.75,-.05,0],[1.20,-.45,-.42,0],[1.85,.45,-.95,0],[-.10,-1.75,.05,0],[-1.75,-1.05,.55,0],[1.10,-1.80,-.2,1]] as const).entries())if(!k.low||i<5)chair(k,x,F+.02,z,ry,wood,red,{down:!!d})
 const stand=(x:number,z:number,ry:number,sheet:boolean)=>k.in(x,F+.02,z,()=>{k.rod(black,[0,.12,0],[0,1.08,0],.011,.009,5);for(let i=0;i<3;i++)k.rod(black,[0,.20,0],[.22*sin(i*2.1),0,.22*cos(i*2.1)],.009,.009,4);k.box(black,0,1.16,.02,.44,.30,.012,{rx:.50,b:0});k.box(black,0,1.045,-.06,.44,.018,.06,{rx:.5,b:0});if(sheet)for(const s of [-1,1])k.box(paper,s*.105,1.172,.0,.20,.27,.006,{rx:.50,rz:s*.03,b:0})},{ry})
 stand(-1.18,1.05,.62+PI,true);stand(-.42,.15,.30+PI,true);stand(.22,-.02,PI-.05,true);if(!k.low){stand(.92,.30,PI-.42,false);stand(1.22,1.02,PI-.95,true);for(const [x,z,a] of [[.55,1.55,.3],[-.35,1.95,1.2],[.72,2.05,2.2]])k.box(paper,x,F+.03,z,.21,.004,.29,{ry:a,b:0})}
 // The sousaphone sits where its man sat. A tunic over the next chair, a cap, a trumpet.
 k.in(.25,F+.82,-.70,()=>{strap(k,brassy,Array.from({length:k.low?12:30},(_,i)=>{const n=k.low?11:29,a=-1.0+i/n*8.0;return [.33*cos(a),.33*sin(a)+.02,.10-.20*i/n] as P3}),k.low?.045:.040,k.low?4:7);strap(k,brassy,[[.33*cos(7),.33*sin(7),-.10],[.24,.50,-.16],[.10,.70,-.10],[.02,.80,.02]],.055,k.low?4:8);k.in(.02,.82,.04,()=>k.turn(brassy,[[.055,-.05],[.075,.06],[.12,.17],[.21,.27],[.33,.33],[.345,.335],[.32,.322],[.20,.25],[.10,.14],[.04,.02]],0,0,0,{n:k.low?10:26}),{rx:1.15});if(!k.low)for(const s of [-1,0,1])k.rod(brassy,[s*.06,-.10,.13],[s*.06,.10,.13],.018,.018,7)},{ry:.12,rz:.10})
 const jacket=(x:number,z:number,ry:number)=>k.in(x,F+.02,z,()=>{k.skin(tunic,k.low?4:12,k.low?3:9,(u,v)=>{const a=(u-.5)*2;return [a*(.235+.05*v),.96-.62*v+.03*(1-a*a)*(1-v),-.24-.035*(1-v)*0-.045*sin(PI*v)-.012*sin(a*9)*v+(abs(a)>.8?.05:0)]},{t:.02});if(!k.low){for(let i=0;i<5;i++)k.ball(brassy,.05,.86-.10*i,-.302,.012,6);for(const s of [-1,1])k.box(brassy,s*.20,.955,-.25,.11,.018,.06,{rz:-s*.2})}},{ry})
 jacket(1.20,-.45,-.42);if(!k.low){jacket(-1.75,-1.05,.55);k.in(-.70,F+.51,-.55,()=>{k.turn(M('canvas',0x232a3c,{wear:.1}),[[.10,0],[.105,.06],[.125,.09],[.12,.105],[0,.11]],0,0,0,{n:14});k.box(M('glaze',0x14110f,{rough:.2}),0,.012,.10,.17,.008,.09,{rx:.25})},{ry:.7});k.in(1.85,F+.52,.45,()=>{k.rod(brassy,[-.20,.03,0],[.10,.03,0],.010,.010,6);k.rod(brassy,[-.12,.03,.09],[.06,.03,.09],.010,.010,6);k.in(.10,.03,0,()=>k.turn(brassy,[[.010,0],[.018,.08],[.045,.14],[.062,.155]],0,0,0,{n:14}),{rz:-PI/2})},{ry:-.6})}
 // The big drum with the arms of the band, its sticks on top.
 k.in(-1.55,F+.47,1.95,()=>{k.turn(M('paint',0x9c1f24,{rough:.4,wear:.6}),[[.40,-.19],[.40,.19]],0,0,0,{n:k.low?10:28,rx:PI/2});for(const s of [-1,1]){k.turn(M('oak',0xb08a55,{wear:.5}),[[.405,s*.19-.025],[.425,s*.19-.02],[.425,s*.19+.02],[.405,s*.19+.025]],0,0,0,{n:k.low?10:28,rx:PI/2})}k.turn(M('plaster',0xe6dcc4,{rough:.75,wear:.5}),[[.402,.0],[.0,.004]],0,0,.197,{n:k.low?10:28,rx:PI/2});if(!k.low){for(let i=0;i<9;i++){const a=i*2*PI/9;k.rod(M('wicker',0xd9cfb0),[.412*cos(a),.412*sin(a),-.18],[.412*cos(a+.35),.412*sin(a+.35),.18],.007,.007,4)}k.bar(M('paint',0x24386b,{wear:.4}),arc(0,0,.20,.20,0,2*PI,20).slice(0,-1),.203,.022,.004,true);year(k,M('paint',0x9c1f24,{wear:.4}),'1871',0,-.055,.205,.115,.15);k.rod(M('oak',0xb08a55),[-.18,.445,-.12],[.16,.445,.10],.012,.010,6);k.ball(M('canvas',0xe0d6bc),.19,.447,.12,.040,8)}},{ry:.35});for(const s of [-1,1])k.rod(wood,[-1.55+s*.26,F,2.05-s*.10],[-1.55+s*.14,F+.24,1.95-s*.05],.020,.020,5)
 // The board with the programme. Somebody has crossed out what will not be played.
 k.in(3.12,0,2.32,()=>{for(const s of [-1,1]){k.box(wood,s*.34,.62,0,.045,1.30,.045,{rx:-.12});k.box(wood,s*.34,.55,-.28,.04,1.15,.04,{rx:.28})}k.in(0,.86,.045,()=>{k.box(M('plaster',0x20292a,{rough:.95,wear:.5}),0,0,0,.66,.82,.02);const q=M('plaster',0xe6e0cf,{rough:1,wear:0});year(k,q,'CONCERT',0,.24,.014,.095,.15);year(k,q,'17 H 00',0,.08,.014,.105,.14);for(const [y,w] of [[-.04,.46],[-.13,.38],[-.22,.50],[-.31,.30]])if(!k.low)k.box(q,-.25+w/2,y,.014,w,.022,.003,{b:0});if(!k.low)k.box(q,.0,-.13,.016,.42,.008,.003,{b:0,rz:.08})},{rx:-.12})},{ry:.66})
 if(!k.low){gull(k,.35,7.63,.42,.9);gull(k,-3.35,4.70,-1.55,-1.9,.95)}
 // Red round the foot of it, in groups. Grey santolina between, and gaps where children climb over.
 const ringAt=(e:number)=>(t:number):readonly [number,number]=>{const a=.35+t*5.35,q=(3.72+e+.10*sin(a*7));return [q*sin(a+2.55),q*cos(a+2.55)]};border(g,ringAt(.02),120,{leaf:'geranium',flower:'geraniums',dyes:[0xc7262b,0xb01c24,0xd2383a,0xc7262b],h:.30,gap:.36});border(g,ringAt(.20),58,{leaf:'lavender',flower:'daisies',dyes:[0xe9dfb0,0xd9c96a],h:.17,gap:.52,tint:0xcfd9c4})
 tuftsAlong(g,'grass',k.low?8:34,t=>{const a=t*2*PI;return [4.05*cos(a),4.05*sin(a)]},.22,.17,{gap:.52,tint:C(0xc2c78e)})
 fallen(g,'oldleaf',26,()=>{const a=r()*6.3,q=3.75+.55*r();return [q*cos(a),.03,q*sin(a)]},.10,[C(0xb98a4a),C(0x9a6a3a)]);fallen(g,'floretB',40,()=>{const a=r()*6.3,q=3.6+.65*r();return [q*cos(a),.05,q*sin(a)]},.06,[C(0xb8242a)],true)
}
// ---- the piece of coast
const cliff:readonly Crag[]=[{p:[-2.55,-.12,-.35],r:[2.55,4.15,2.15],seed:2.3,ry:.35,lean:[.35,-.15],bed:.78,dip:.26},{p:[2.75,-.15,-.25],r:[2.45,2.32,2.30],seed:5.7,ry:-.25,square:.34,bed:.62,dip:.16},{p:[-4.75,-.12,.95],r:[1.30,1.75,1.30],seed:8.2,ry:.8,bed:.55,dip:.30},{p:[4.75,-.12,.95],r:[1.05,.95,1.05],seed:3.9,ry:.2,bed:.42},{p:[-.95,-.12,1.75],r:[.72,1.05,.62],seed:6.4,ry:-.3,bed:.40}]
const TOP=2.18,stoneOf=M('stone',0xaca28d,{rough:.93,wear:.35}),cut=M('travertine',0xc6b594,{rough:.9,wear:.5})
const crag=(g:G)=>{
 const {k,l,r}=g;fine(g)
 aged(k,()=>k.skin(M('pebble',0xb9a98c,{rough:1,wear:0}),k.low?18:48,k.low?2:4,(u,v)=>{const a=2*PI*u,c=cos(a),s=sin(a);return [v*(5.75+.25*sin(a*5))*c,.012+.12*(1-v*v),v*(2.75+.18*sin(a*7+1))*Math.sign(s)*abs(s)**.8]},{t:.001,back:false,scale:[17,3]}),([x,,z])=>{const a=rough(x*1.3,2,z*1.3),t=.72+.5*a;return [t,t*.98,t*.93]})
 // Limestone: white where it breaks, black where the water has run for a thousand years, ochre in the seams.
 aged(k,()=>{for(const [i,o] of cliff.entries())rubble(k,stoneOf,o,[60,50,30,24,20][i],[27,18,13,9,9][i],1.7)},([x,y,z],n)=>{const t=weathered({moss:.10,soot:.75,ochre:.55,foot:.5})([x,y,z],n),a=noise(x*.7,y*2.4,z*.7),b=noise(x*2.3,y*.35,z*2.3),q=blend(t,[1.16,1.13,1.06],.55*step(.52,.8,a));return blend(q,[.34,.33,.32],.50*step(.60,.84,b)*(1-max(0,n[1])))})
 // The stair: eleven treads, dressed only where a foot goes, with a rope through iron eyes.
 const n=11,way=(i:number):P3=>{const t=i/(n-1);return [.05+1.35*t**1.2,.06+(TOP-.06)*t,2.55-2.35*t]};aged(k,()=>{for(let i=0;i<(k.low?6:n);i++){const j=k.low?i*2:i,[x,y,z]=way(j);stone(k,cut,x,y/2,z,1.28+.10*sin(j*3),y+.02,.34*(k.low?2:1),{ry:.42+.02*sin(j*5),b:.022,j:.022,seg:k.low?undefined:.45})}
  // The platform of the gun, its low wall, two merlons left of three.
  k.in(2.55,TOP,-.35,()=>{for(let i=0;i<(k.low?2:4);i++)for(let j=0;j<(k.low?2:4);j++){const m=k.low?1.35:.68;stone(k,cut,(i-(k.low?.5:1.5))*m,-.04+.01*dice(i,j),(j-(k.low?.5:1.5))*m,m-.012,.16,m-.012,{b:.015,j:.01})}for(const [x,z,w,h,d,q] of [[1.55,.10,.42,.62,2.5,0],[-.55,1.52,1.15,.62,.42,.05],[1.10,1.52,.85,.62,.42,-.04],[1.55,.95,.44,.42,.72,0],[1.55,-.85,.44,.46,.62,.03],[-.75,1.52,.60,.38,.44,.05]] as const)stone(k,cut,x,h/2+(h<.5?.62:0),z,w,h,d,{ry:q,b:.03,j:.03,seg:k.low?undefined:.3})},{ry:-.10})},weathered({moss:.16,soot:.55,ochre:.30,foot:.6}))
 const eyes=[0,3,6,10].map(i=>{const [x,y,z]=way(i);return [x+.62,y+.82,z+.24] as P3});for(const [i,p] of eyes.entries()){k.rod(black,[p[0],p[1]-.90,p[2]],p,.018,.015,6);if(!k.low)k.bar(black,arc(p[0],p[1]+.03,.032,.032,0,2*PI,8).slice(0,-1),p[2],.010,.010,true);void i}swagged(k,M('wicker',0xb79a68,{wear:.2}),eyes,.10,.017)
 // The gun: bronze of 1747, green in the hollows, bright where children ride on it.
 k.in(2.35,TOP+.05,.35,()=>{const z=M('brass',0x7f8a62,{rough:.45,metal:.75,wear:.5}),o=M('oak',0x5d4a38,{rough:.85,wear:.8});for(const s of [-1,1]){k.cut(o,[[-.70,.16],[.45,.16],[.50,.42],[.28,.50],[.05,.50],[-.05,.40],[-.35,.40],[-.42,.30],[-.70,.28]],s*.26,.085,{b:.01});for(const x of [-.48,.32])k.in(x,.15,s*.40,()=>{k.turn(o,[[0,-.045],[.15,-.045],[.15,.045],[0,.045]],0,0,0,{n:k.low?8:16,rx:PI/2});k.ball(black,0,0,s*.05,.035,6)})}for(const x of [-.48,.32])k.box(o,x,.15,0,.10,.10,.80)
  k.in(.12,.56,0,()=>{aged(k,()=>k.turn(z,[[0,-.98],[.055,-.97],[.07,-.92],[.035,-.86],[.10,-.82],[.185,-.78],[.195,-.70],[.175,-.68],[.170,-.30],[.182,-.28],[.182,-.22],[.160,-.20],[.150,.10],[.162,.12],[.162,.17],[.140,.19],[.112,.92],[.125,.96],[.150,1.02],[.150,1.06],[.070,1.07],[.065,.85],[0,.84]],0,0,0,{n:k.low?9:24,rz:-PI/2}),([x,y,zz],m)=>{const t=.7+.5*rough(x*5,y*5,zz*5);return blend([t,t,t],[1.7,1.35,.75],.75*max(0,m[1])**2*step(.35,.7,noise(x*3,1,zz*3)))});for(const s of [-1,1])k.rod(z,[-.10,-.03,s*.14],[-.10,-.03,s*.31],.055,.050,8)},{rz:.13})},{ry:-1.05})
 for(const [i,[x,y,z]] of ([[1.62,.08,-.95],[1.80,.08,-1.0],[1.70,.08,-1.13],[1.72,.21,-1.02]] as const).entries())if(!k.low||i<3)k.ball(iron(0x3a2c24,{rough:.85,wear:.9}),x,TOP+.02+y,z,.082,k.low?6:10)
 // Agaves on the ledges. The oldest one has waited thirty years for this summer.
 const sit=(i:number,t:number,v:number)=>onCrag(cliff[i],t,v);const old=sit(0,1.25,.84);century(k,old[0],old[1]-.08,old[2],1.22,1.4,{n:30,mast:5.1});for(const [i,[q,t,v,s]] of ([[0,2.3,.60,.80],[0,.35,.62,.70],[1,2.6,.72,.72],[2,1.2,.86,.78],[3,.9,.8,.52],[0,3.4,.74,.62],[1,.1,.60,.50]] as const).entries())if(!k.low||i<2){const p=sit(q,t,v);century(k,p[0],p[1]-.05,p[2],s,i+2.7,{n:12+i%3*3})}
 // Sea fennel, thrift and red valerian live in the cracks where dust has gathered, a family to a ledge.
 for(let i=0,m=k.low?9:21;i<m;i++){const o=cliff[[0,1,0,2,1,3,0,1,4][i%9]],a=dice(i,1)*6.3,v=.34+.60*dice(i,2)**.7,kind=dice(i,3),n=3+Math.floor(4*dice(i,4));for(let j=0;j<n;j++){const p=onCrag(o,a+.32*(r()-.5)*(1+j*.15),clip(v+.05*(r()-.5),0,.99)),s=.75+.5*r();if(kind<.36)l.tuft('thrift',p[0],p[1]-.05,p[2],.26*s,.17*s,3,{tint:C(0xb7cdae)});else if(kind<.66){l.tuft('lavender',p[0],p[1]-.05,p[2],.30*s,.28*s,3,{tint:C(0xa9bb84)});if(j%2===0)l.tuft('lavenders',p[0],p[1],p[2],.26*s,.38*s,2,{bloom:true,tint:C(0xb93048)})}else l.tuft('dune',p[0],p[1]-.05,p[2],.30*s,.32*s,3,{tint:C(0xb3b294)})}}
 thicket(g,0,0,[[-3.95,.50,2.05,.55,.42,.42],[-3.45,.36,2.35,.34,.28,.30]],'rhodo','oleanders',[0xd9606c,0xc94458],{leaf:22,bloom:5,size:.20,head:.16,stems:1,shade:.35,tint:0xc2d0a4})
 if(!k.low){gull(k,3.9,TOP+.64,.35,.6);{const p=onCrag(cliff[2],1,.99);gull(k,p[0],p[1]-.03,p[2],-.7)}}
 // The powder room of the battery: a round arch let into the rock, an oak door that stands open on the dark.
 k.in(-2.35,0,1.62,()=>{aged(k,()=>{for(const s of [-1,1])for(let i=0;i<4;i++)stone(k,cut,s*.68,.20+.38*i,.10,.30+.06*(i%2),.37,.72,{b:.02,j:.02,seg:k.low?undefined:.25});const n=k.low?5:9;for(let i=0;i<n;i++){const a=PI*(i+.5)/n;stone(k,cut,.68*cos(a),1.60+.68*sin(a),.10,.33,PI*.68/n-.012,.72+.05*(i%2),{rz:a,b:.018,j:.012})}stone(k,cut,0,.05,.40,1.10,.12,.42,{b:.02,j:.02})},weathered({moss:.4,soot:.7,ochre:.2,foot:1.2}));k.cut(night,[[-.56,0],[.56,0],...arc(0,1.56,.56,.56,0,PI,k.low?5:10)],.24,.02,{b:0});for(const s of [-1,1])
  k.in(-.53,.06,.12,()=>{for(let i=0;i<4;i++)k.box(M('oak',[0x5d4a38,0x6b5641,0x52412f][i%3],{rough:.9,wear:.8}),.125+i*.255,.86-.03*(i===3?1:0),0,.248,1.70-.16*abs(i-1.5),.055,{b:.004});for(const y of [.35,1.25]){k.box(black,.42,y,.036,.86,.075,.014,{b:.003});if(!k.low)for(let i=0;i<5;i++)k.ball(black,.08+i*.18,y,.048,.016,5)}},{ry:-1.18})},{ry:-.10})
 // A lantern for the stair, and a child's net against the first step.
 k.rod(black,[-.72,0,2.72],[-.72,2.05,2.72],.035,.026,8);k.rod(black,[-.72,2.0,2.72],[-.42,2.12,2.72],.014,.014,5);k.in(-.42,1.72,2.72,()=>{prism(k,black,[[.02,.40],[.13,.30],[.14,.28]],4,0,0,0);prism(k,M('glaze',0xffe7b8,{rough:.4,glow:.35}),[[.07,0],[.115,.28]],4,0,0,0);prism(k,black,[[.02,-.05],[.09,0],[.08,.02]],4,0,0,0)})
 tuftsAlong(g,'dune',k.low?10:40,t=>{const a=2*PI*t,s=sin(a);return [5.5*cos(a),2.6*Math.sign(s)*abs(s)**.8]},.36,.34,{gap:.48,tint:C(0xb3b294)});for(let i=0;i<(k.low?5:20);i++){const a=i*2.4,q=.92+.12*r();stone(k,stoneOf,5.3*q*cos(a),.05,2.55*q*sin(a),.16+.26*r(),.12+.14*r(),.18+.2*r(),{ry:r()*6,rz:.4*r(),j:.04})}
 fallen(g,'pine',70,()=>[-3.4+4.2*(r()-.5),.03,-1.9+2.4*(r()-.5)],.16,[C(0xb0814a),C(0x8f6236)])
}
export const monaco:readonly Isle[]=[
 {name:'The bandstand',out:true,feet:[[0,0,4.15,9.2],[2.85,-2.85,1.15,2],[-4.55,-2.35,.75,11]],build:manned(kiosk,[-1.55,.37,.62,11,F+.02],[1.85,.47,-.95,18,F+.02]),grown:[[-4.55,-2.35,11.8,8.2,'palm1']]},
 {name:'The gun on the rock',feet:[[-3.35,.15,2.75,8],[0,.35,2.75,6],[3.3,.15,2.65,4]],build:manned(crag),grown:[[-3.55,-1.85,10.6,9.4,'stone1']]}
]

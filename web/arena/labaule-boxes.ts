// Everything at the gate end and in the corner of the riders at La Baule: the white boxes on two floors between the lawn
// and the warm-up, the club house with its red tiles and flowers at every window, the terrace of the riders, the
// arch of ferns that forty horses a day walk under, and the white peaks that fill the gaps between the stands.
import * as T from 'three'
import type {Body,P3} from './body'
import {screenHouse} from './labaule-plan'
import {Face,courses,hip} from './joinery'
import type {Cloths} from './labaule-cloth'
import type {Kit} from './rome-timber'
import {frame,open,pagoda,parasol} from './real/tent'
import {black,galv} from './real/tiers'
import {paint} from './surfaces'

const {PI,abs,cos,floor,hypot,max,min,round,sin}=Math
const C=(r:number,g:number,b:number)=>new T.Color(r,g,b)
export const petals={pink:C(1.18,.40,.66),deep:C(1.0,.16,.44),blue:C(.46,.58,1.16),violet:C(.66,.42,1.0),white:C(1.12,1.10,1.02),yellow:C(1.22,.98,.10),lemon:C(1.62,1.40,.10),gold:C(1.36,1.0,.06),red:C(1.05,.14,.12)}
// Ivy with cream edges in the sun and in the shade of itself, and ferns that were watered yesterday.
const IVY=[C(5.0,3.1,6.4),C(1.35,1.30,1.25),C(8.6,4.5,12)],FERN=[C(1.45,1.60,1.15),C(1.15,1.35,1.05),C(1.95,2.05,1.35)]
// White paint of last spring, brighter than the plaster of other places.
const WHITE:[number,number,number]=[1.34,1.33,1.31]
const wall=()=>paint('render',0xefeeea),panel=()=>paint('fibre',0xf0f0ec),seam=()=>paint('zinc',0xa9adad),trim=()=>paint('fibre',0xf2f2ee),pane=(c=0x36434a)=>paint('glass',c)
// Petunias that hang over the edge of a box, pink and white and dark red.
export function hanging(k:Kit,x:number,y:number,z:number,w:number,tints=[petals.pink,petals.deep,petals.white],d=.24,full=1){
 const {l,r,low}=k,t=tints[floor(r()*tints.length)],u=tints[floor(r()*tints.length)];l.dome('geranium',[x,y,z],[w,.24,d*.86],low?3:7,.24,{from:-.3,shade:.45})
 l.dome('petunias',[x,y-.02,z],[w*1.05,.30,d*1.04],low?4:round(9*full*max(1,d/.3)),.20,{from:-.5,bloom:true,tints:[t,t,u],shade:.68})
}
// White boxes on two floors. f looks at the ring, u runs along the front from -n*bay/2; the roof is of cloth and low.
function loges(k:Kit,f:Face,n:number,bay:number,o:{deep:number,floor:number,upper:number,eave:number,rise:number,full:number,flowers:number,awning?:boolean}){
 const {b,r,low}=k,L=n*bay/2,{deep:D,floor:V,upper:U,eave:E}=o,m=trim(),deck=paint('timber',0xa8957a),IN=3.2,person=(u:number,v:number,q:number,sit:boolean,turn=0)=>{const p=f.at(u,v,q);k.person(p[0],p[1],p[2],sit,f.yaw+turn+(r()-.5)*.7)}
 f.box(wall(),-L,L,0,V,-D,0,'bt');b.quad(deck,f.at(-L,V,0),f.at(L,V,0),f.at(L,V,-D),f.at(-L,V,-D),f.way(1,0))
 // The floor between, a white band with boxes of flowers on it. Below it is dark, that is what one sees from the lawn.
 f.box(m,-L-.1,L+.1,U-.52,U,-.02,.16,'k');b.quad(paint('render',0xc9c7c1),f.at(-L,U-.5,-D),f.at(L,U-.5,-D),f.at(L,U-.5,0),f.at(-L,U-.5,0),f.way(1,0));b.quad(deck,f.at(-L,U,.1),f.at(L,U,.1),f.at(L,U,-D),f.at(-L,U,-D),f.way(1,0))
 for(let i=0;i<=n;i++){const u=-L+i*bay;f.box(m,u-.11,u+.11,0,E,-.12,.10,'b');if(i<n&&!low)f.box(m,u+bay/2-.05,u+bay/2+.05,U,E,-.10,.02,'b');f.box(m,u-.09,u+.09,V,E,-IN-.1,-IN+.08,'b')}
 // Rooms with pale walls, three metres in from the edge: a door or a big photograph on most of them, glass before some.
 for(const [v,h] of [[V,U-.52-V],[U,E-U]] as const){
  for(let i=0;i<n;i++){const u=-L+i*bay,K=.70+.50*r();b.hue=[K,K*.985,K*.96];b.quad(paint('render',0x77736b),f.at(u,v,-IN-1.6),f.at(u+bay,v,-IN-1.6),f.at(u+bay,v+h,-IN-1.6),f.at(u,v+h,-IN-1.6),f.way(0,1));b.hue=undefined
   const what=r(),c=u+bay*(.3+.4*r());if(what<.42){const w=.7+.75*r();b.hue=[.7+.6*r(),.7+.6*r(),.7+.6*r()];f.box(paint('fibre',[0x5b5f4c,0x3f4b57,0x6d5748,0x23282c][floor(4*r())]),c-w,c+w,v+1.15,v+min(h-.35,2.25+.2*r()),-IN-1.6,-IN-1.54,'b');b.hue=undefined}else if(what<.62)f.box(paint('render',0x44474a),c-.5,c+.5,v,v+2.1,-IN-1.6,-IN-1.56,'kb')
   for(let j=0;j<2;j++){if(r()<(v===V?.52:.30))continue;const q=u+j*bay/2+.08;b.hue=[.9+.5*r(),.9+.5*r(),.95+.5*r()];f.sheet(pane(0x262f34),q,v+.05,q+bay/2-.12,v+h-.1,-IN);f.box(m,q-.05,q+.03,v,v+h-.1,-IN,-IN+.05,'b');b.hue=undefined}
   // Clear foil for rainy days, rolled up under the floor above, more or less tidily.
   if(v===V&&r()<.8){const a=.14+.10*r(),s=.05*(r()-.5);b.hue=[1,1.01,1.04];f.box(paint('fibre',0xcfd5d8),u+.16,u+bay-.16,v+h-a-.20+s,v+h-.16+s,-.10,.02,'');b.hue=undefined}
  }
  if(low)continue;for(let i=0;i<n;i++)for(const j of [.27,.74])if(r()<.85){const u=-L+(i+j)*bay;f.box(paint('fibre',0xfff2d8),u-.16,u+.16,v+h-.20,v+h-.10,-1.9,-1.6,'t')}
 }
 // The rails: white crosses below, long panes of grey glass above in aluminium.
 for(let i=0;i<n;i++){const a=-L+i*bay+.13,c=a+bay-.26;f.box(m,a,c,V+.98,V+1.03,.0,.07,'');f.box(m,a,c,V+.10,V+.15,.0,.06,'');for(let j=0,q=low?1:2;j<q;j++){const p=a+(c-a)*j/q,e=(c-a)/q;b.bar(m,f.at(p,V+.14,.035),f.at(p+e,V+.98,.035),.055,.04);b.bar(m,f.at(p,V+.98,.03),f.at(p+e,V+.14,.03),.055,.04);if(j)f.box(m,p-.035,p+.035,V,V+1.0,.0,.07,'b')}k.b.hue=[.9+.2*r(),.9+.2*r(),.95+.2*r()];f.sheet(pane(0x44535b),a,U+.08,c,U+1.0,.05);b.quad(pane(0x56646b),f.at(c,U+.08,.03),f.at(a,U+.08,.03),f.at(a,U+1.0,.03),f.at(c,U+1.0,.03));k.b.hue=undefined;const alu=paint('steel',0xa9afb0);f.box(alu,a-.1,c+.1,U+1.0,U+1.05,.01,.09,'');for(const p of [a,(a+c)/2])f.box(alu,p-.025,p+.025,U,U+1.0,.05,.09,'b')
  for(let j=0;j<2;j++){const u=-L+(i+.27+.46*j)*bay+.2*(r()-.5);if(r()>o.flowers)continue;f.box(paint('timber',0x6d5a44),u-.5,u+.5,U-.30,U-.10,.16,.38,'k');const p=f.at(u,U-.06,.29);k.l.dome('geranium',[p[0],p[1],p[2]],[abs(cos(f.yaw))*.5+.18,.20,abs(sin(f.yaw))*.5+.18],low?3:7,.24,{from:-.2,shade:.45});const t=r()<.7?petals.yellow:petals.white;k.l.dome('petunias',[p[0],p[1]+.03,p[2]],[abs(cos(f.yaw))*.52+.18,.24,abs(sin(f.yaw))*.52+.18],low?2:5,.12,{from:-.35,bloom:true,tints:[t,t,petals.lemon],shade:.68})}
  // Tables along the rail and whoever has been asked.
  for(const v of [V,U])for(let j=0;j<2;j++){const u=-L+(i+.27+.46*j)*bay+.3*(r()-.5),q=-1.25-.3*r(),p=f.at(u,v,q);b.turn(paint('canvas',0xf1efe8),p[0],p[2],[[.46,v+.10],[.43,v+.74],[0,v+.75]],low?6:10);for(let e=0;e<4;e++){const a=e*PI/2+.6+.4*r();if(r()<o.full){const du=.82*sin(a),dq=.82*cos(a);person(u+du,v,q+dq,true,dq<0?.2*(r()-.5):(du>0?-1:1)*(.9+.9*r()))}}}
  for(const v of [V,U]){for(let j=0,c_=low?2:5;j<c_;j++)if(r()<o.full)person(a+(c-a)*(j+.15+.7*r())/c_,v,-.36-.34*r(),false);for(let j=0,c_=low?1:4;j<c_;j++)if(r()<o.full*.8)person(a+(c-a)*(j+.1+.8*r())/c_,v,-2.35-.7*r(),r()<.35,.9*(r()-.5))}
 }
 // The roof: white cloth over bent beams, a seam at every bay, a deep white edge. Over the terrace each bay has its awning out.
 const w=n*bay+.6,S=low?4:8,arch=(j:number)=>{const t=j/S;return [.55-(D+.95)*t,E+.38+o.rise*(o.awning?(1-abs(2*t-1))**.92*.86:(1-(2*t-1)**2)**.8)] as const}
 for(let i=0;i<n;i++){const a=-w/2+w*i/n,c=a+w/n,g=paint('canvas',0xf3f3ef);for(let j=0;j<S;j++){const K=.92+.07*r(),[q0,v0]=arch(j),[q1,v1]=arch(j+1);b.hue=[K,K,K*.985];b.quad(g,f.at(a+.03,v0,q0),f.at(c-.03,v0,q0),f.at(c-.03,v1,q1),f.at(a+.03,v1,q1),f.way(0,j<S/2?1:-1,-.3))}
  b.hue=undefined;if(!low)for(let j=0;j<S;j++){const [q0,v0]=arch(j),[q1,v1]=arch(j+1);if(i)b.bar(paint('canvas',0xd4d5d2),f.at(a,v0+.02,q0),f.at(a,v1+.02,q1),.09,.03)}
  if(o.awning){const d=1.5+.35*r(),y=E+.18,K=.95+.05*r();b.hue=[K,K,K];b.quad(g,f.at(a+.25,y-.62,.55+d),f.at(c-.25,y-.62,.55+d),f.at(c-.25,y,.5),f.at(a+.25,y,.5),f.way(0,1,-.4));b.quad(paint('canvas',0xdcdcd8),f.at(c-.25,y-.64,.55+d),f.at(a+.25,y-.64,.55+d),f.at(a+.25,y-.02,.5),f.at(c-.25,y-.02,.5));f.box(g,a+.25,c-.25,y-.80,y-.60,.53+d,.57+d,'');b.hue=undefined}}
 f.box(m,-w/2,w/2,E,E+.40,.50,.58,'');b.quad(paint('render',0xb9b8b3),f.at(-w/2,E+.02,-D),f.at(w/2,E+.02,-D),f.at(w/2,E+.02,.5),f.at(-w/2,E+.02,.5),f.way(1,0))
 for(const s of [-1,1]){const g=f.turned(s*L,0,-D/2,s*PI/2),q=D/2;g.sheet(panel(),-q,0,q,E+.4,.02)
  // The end of the riders' house is glass between white posts on both floors, the boxes have ribbed panels there.
  if(o.awning){for(const [v,h] of [[V,U-.45-V],[U,E-U]] as const)for(let u=-q+.25,w_=(2*q-.5)/6,i=0;i<6;i++,u+=w_){const K=.75+.6*r();b.hue=[K,K,K*1.05];g.sheet(pane(0x27313a),u+.10,v+.12,u+w_-.10,v+h-.12,.04);b.hue=undefined;g.box(m,u-.07,u+.07,v,v+h,.02,.10,'b');if(!low)g.box(m,u+.1,u+w_-.1,v+1.0,v+1.05,.04,.07,'b')}}
  else if(!low)for(let u=-q+1.2;u<q-.2;u+=1.2)g.box(seam(),u-.012,u+.012,0,E+.4,.02,.028,'k')
  for(let j=0;j<S;j++){const [q0,v0]=arch(j),[q1,v1]=arch(j+1),P=(z:number,v:number)=>g.at((z+D/2)*(s>0?-1:1),v,.3);b.quad(paint('canvas',0xf0f0ec),P(q0,E+.38),P(q1,E+.38),P(q1,v1),P(q0,v0),g.way(0,1));if(o.awning){b.bar(m,P(q0,v0),P(q1,v1),.10,.10);if(j&&j%2===0)b.bar(m,P(q0,E+.38),P(q0,v0),.06,.06)}}if(!low)for(const v of [V+.9,U+.9])for(const u of o.awning?[]:[-q*.4,q*.45])g.box(pane(),u-.7,u+.7,v,v+1.4,.02,.06,'k')}
 const g=f.turned(0,0,-D,PI);g.sheet(panel(),-L,0,L,E+.4,.02);if(!low)for(let u=-L+1.2;u<L-.2;u+=1.2)g.box(seam(),u-.012,u+.012,0,E+.4,.02,.028,'k');for(let i=0;i<n;i++)for(const v of [V+.6,U+.6])if(r()<.85){const u=-L+(i+.5)*bay;g.box(pane(0x47555c),u-1.1,u+1.1,v,v+1.7,.02,.04,'k');if(low)continue;for(const [p,q,s,t] of [[-1.17,1.17,1.66,1.74],[-1.17,1.17,-.04,.05],[-1.17,-1.08,.05,1.66],[1.08,1.17,.05,1.66],[-.04,.04,.05,1.66]] as const)g.box(m,u+p,u+q,v+s,v+t,.02,.085,'k');g.box(paint('zinc',0xb4b8b8),u-1.24,u+1.24,v-.08,v-.04,.02,.15,'k');/* A blind is down in every third one. */if(r()<.34){const h=.4+1.0*r();b.hue=[.92+.1*r(),.92+.1*r(),.9];g.box(paint('fibre',0xe3e0d6),u-1.08,u+1.08,v+1.66-h,v+1.66,.041,.05,'kt');b.hue=undefined}}
}
export function*boxes(k:Kit,cloth:Cloths,low:boolean){
 const {b,r,l,person}=k,look={low,r}
 // Twelve bays along the gate end, set back a metre and a half from the boards.
 loges(k,new Face(b,9,0,62.1,PI),12,5,{deep:12.8,floor:.95,upper:4.35,eave:7.5,rise:1.35,full:.80,flowers:.86});yield
 // The terrace of the riders on the north side: shorter, one floor of glass, and umbrellas at its end.
 loges(k,new Face(b,-40.6,0,33.4,PI/2),6,4.45,{deep:12,floor:.7,upper:3.95,eave:6.6,rise:2.1,full:.62,flowers:.5,awning:true});yield
 {const v=3.95,f=new Face(b,-40.6,0,17.3,PI/2);f.box(wall(),-2.2,2.7,0,v,-9,0,'b');for(const s of [-1,1]){const g=f.turned(s<0?-2.2:2.7,0,-4.5,s*PI/2);for(let i=0;i<4;i++){const u=-4.3+2.15*i;g.sheet(pane(0x252e36),u+.10,.30,u+2.05,3.35,.02);g.box(trim(),u-.10,u+.10,0,3.6,.0,.12,'b');if(!low)g.box(trim(),u+.1,u+2.05,1.9,1.96,.02,.05,'b')}g.box(trim(),4.2,4.4,0,3.6,0,.12,'b')}for(let i=0;i<2;i++)f.sheet(pane(0x252e36),-2.0+2.3*i,.30,.1+2.3*i,3.35,.02);f.box(trim(),-2.2,2.7,v,v+.08,-9,.1,'b');for(const u of low?[0]:[-1.1,1.2]){const p=f.at(u,v+.08,-2.2);parasol(b,p[0],p[1],p[2],{...look,size:1.6,c:0xe9e4d4});for(let i=0;i<4;i++){const q=f.at(u+.9*sin(i*1.6),v+.08,-2.2+.9*cos(i*1.6));person(q[0],q[1],q[2],true,f.yaw+i*1.6+PI)}}f.box(pane(0x4b5a62),-2.1,2.6,v+.1,v+1.0,.02,.05,'k');f.box(trim(),-2.1,2.6,v+1.0,v+1.05,0,.08,'')}
 yield
 // The club house: white walls, brown tiles, shutters nobody closes, and boxes of flowers under every window.
 {
  const x0=-46.8,x1=-29.2,z0=50.9,z1=77.6,h=5.25,tiles=[0x5f5349,0x544941,0x6b5d50].map(c=>paint('tile',c)),w=wall(),wood=paint('timber',0x5a3c2b),front=new Face(b,(x0+x1)/2,0,z0,PI),side=new Face(b,x1,0,(z0+z1)/2,PI/2),W=x1-x0,D=z1-z0
  b.hue=WHITE;front.sheet(w,-W/2,0,W/2,h,0);side.sheet(w,-D/2,0,D/2,h,0);new Face(b,x0,0,(z0+z1)/2,-PI/2).sheet(w,-D/2,0,D/2,h,0);new Face(b,(x0+x1)/2,0,z1,0).sheet(w,-W/2,0,W/2,h,0);b.hue=undefined
  const e=.75;hip(front,{u0:-W/2-e,u1:W/2+e,o0:-D-e,o1:e,v:h,rise:4.15,tiles,trim:paint('timber',0xe9e6dc),under:paint('render',0xdcd9cf),step:low?1.6:.36})
  const windows=(f:Face,us:readonly number[],v:number,box=true)=>{for(const u of us){f.box(paint('timber',0xf1efe8),u-.78,u+.78,v-.08,v+1.42,-.02,.05,'k');for(const s of [-1,1]){b.hue=[1+.8*r(),1+.8*r(),1.1+.8*r()];f.sheet(pane(0x4a5961),u+s*.38-.30,v+.05,u+s*.38+.30,v+1.29,.06);b.hue=undefined};if(!low)f.box(paint('timber',0xf1efe8),u-.90,u+.90,v-.14,v-.08,0,.12,'k')
   if(!box)continue;for(let i=0;i<3;i++){const p=f.at(u-.6+.6*i,v-.18,.24);b.turn(paint('render',[0xa9613f,0x9c5638,0xb06d49][i]),p[0],p[2],[[.13,p[1]-.22],[.19,p[1]+.04],[.20,p[1]+.06],[.15,p[1]+.04]],low?5:9);const t=[petals.pink,petals.blue,petals.deep,petals.violet][floor(4*r())];l.dome('hydrangeas',[p[0],p[1]+.12,p[2]],[.27,.24,.27],low?3:7,.24,{from:-.1,bloom:true,tints:[t,t,petals.white],shade:.68})}}}
  windows(side,[-10.4,-6.6,-2.8,1,4.8,8.6],3.45);windows(front,[-6,-2.1,1.9,5.8],3.45);windows(front,[-6.4,6.2],1.0,false);windows(side,[7,10.6],1.0,false)
  // The gable that the riders pass on their way from the warm-up: the kitchen is behind it.
  {const g=new Face(b,(x0+x1)/2,0,z1,0),zinc=paint('zinc',0xb2b6b6),grey=paint('render',0xb7b3aa);windows(g,[-6.1,-1.6,2.6,6.6],3.45,false);windows(g,[-6.1,2.6],1.05,false);g.box(grey,-W/2,W/2,0,.34,-.01,.035,'k')
   g.box(paint('timber',0xf1efe8),4.55,5.75,0,2.26,-.02,.05,'k');g.box(paint('timber',0x3b5a50),4.63,5.67,.04,2.18,.05,.075,'k');g.box(pane(0x46545c),4.86,5.44,1.12,2.0,.075,.085,'k');g.box(paint('concrete',0xa9a59b),4.3,6.0,0,.13,0,.72,'kb');g.box(paint('zinc',0x9da3a3),4.25,6.05,2.50,2.55,0,.82,'k')
   for(const u of [-W/2+.22,W/2-.22]){b.pipe(zinc,[g.at(u,h-.1,.09),g.at(u,.3,.09),g.at(u,.12,.2)],.045,low?4:7);if(!low)for(const v of [1.1,2.7,4.2])g.box(zinc,u-.065,u+.065,v-.02,v+.02,0,.14,'k')}
   if(!low){g.box(grey,-.4,.3,.9,1.75,0,.16,'k');b.pipe(paint('fibre',0x9aa0a0),[g.at(-.05,1.75,.06),g.at(-.05,h-.1,.06)],.018,4);g.box(paint('steel',0x2f3436),5.0,5.3,2.72,2.86,0,.22,'k');g.box(zinc,-3.9,-3.3,2.5,2.9,0,.10,'k')
    // Rain and the hooves of forty horses have marked its foot, and a crack goes up from the door.
    for(let i=0;i<26;i++){const u=-W/2+.3+(W-1.2)*r(),q=.3+.9*r(),v=.34+.35*r();b.hue=[.86+.1*r(),.84+.1*r(),.80+.1*r()];g.box(paint('render',0xd9d2c4),u,u+q,.34,v,.0,.006,'klrb')}b.hue=undefined
    for(const [u,c] of [[-4.3,0x2f5a3c],[-3.55,0x2f5a3c],[-2.85,0x7a5a2a]] as const){const q=g.at(u,0,.55);b.turn(paint('fibre',c),q[0],q[2],[[.24,.04],[.30,.92],[.33,.93],[.33,1.0],[.10,1.07],[0,1.07]],10)}}}
  // Over the ground floor at the lawn a lean-to of the same tiles, under it the white wall where riders talk to the press.
  {const y=2.62,q=.78;courses(b,tiles,front.at(-7.3,y,q),front.at(7.6,y,q),front.at(7.3,y+.62,.02),front.at(-7.0,y+.62,.02),low?1.6:.36);front.box(paint('timber',0x4a3a31),-7.3,7.6,y-.12,y-.01,q-.09,q+.02,'');b.hue=WHITE;front.box(w,-6.4,7.3,0,y,-.02,q-.52,'b');b.hue=undefined
   if(!low)for(let i=0;i<26;i++)for(let j=0;j<4;j++){const u=-6.6+13.6*(i+.5*(j%2))/26,v=.62+.48*j;front.box(paint('fibre',i%3?0xc9ced2:0xb7c3bd),u-.13,u+.13,v-.025,v+.03,q-.52,q-.515,'')}
   front.box(pane(0x35424a),7.75,8.6,.1,2.3,.02,.07,'k')}
  // Two white gables with a window stand in the tiles over the way in; the lawn side has none.
  for(const u of [-3.4,2.9]){const O=-1.5,v=h+1.0,a=1.05,T=1.35;b.tri(w,side.at(u-a,v,O),side.at(u+a,v,O),side.at(u,v+T,O),side.way(0,1));b.tri(pane(0x46545c),side.at(u-.52,v+.16,O+.03),side.at(u+.52,v+.16,O+.03),side.at(u,v+.86,O+.03),side.way(0,1));for(const s of [-1,1]){const A=side.at(u+s*(a+.14),v-.14,O+.16),B=side.at(u,v+T+.06,O+.16),C=side.at(u,v+T+.06,O-1.5),E_=side.at(u+s*(a+.14),v-.14,O-.35);s>0?b.quad(tiles[1],A,E_,C,B):b.quad(tiles[1],E_,A,B,C)}}
  // The chimney at the end towards the terrace.
  front.box(w,W/2-3.1,W/2-2.2,h+1.6,h+4.75,-3.6,-2.8,'b');front.box(paint('brick',0x74483a),W/2-3.16,W/2-2.14,h+4.75,h+4.87,-3.66,-2.74,'b')
  // A white wall with a gate of dark boards joins it to the terrace; the riders come in there on foot.
  const j=new Face(b,-38.6,0,50.2,PI);j.box(w,-.2,3.2,0,2.3,-.25,0,'b');void wood
 }
 yield
 // The way in: grass between two walls of printed cloth, ferns along their feet, and the arch over it.
 {
  const X=-25.4,Z=63.4,m=paint('steel',0x7b6d49),H=3.75,half=3.3,cs=low?5:12,arc=(t:number,d:number):P3=>{const u=-1+2*t,q=1-u*u;return [X+u*(half+.42),H+.55+1.15*q**.85+d,Z]}
  for(const s of [-1,1]){
   const at=(i:number,j:number):[number,number]=>[X+s*(half+(i?.86:0)),Z+(j?.42:-.42)];for(const i of [0,1])for(const j of [0,1]){const [x,z]=at(i,j);b.pipe(m,[[x,0,z],[x,H+.6,z]],.038,low?4:6)}
   for(let y=0;y<H;y+=.94)for(const [p,q] of [[at(0,0),at(1,0)],[at(0,1),at(1,1)],[at(0,0),at(0,1)],[at(1,0),at(1,1)]]){b.bar(m,[p[0],y+.05,p[1]],[q[0],y+.9,q[1]],.035,.035,false);if(!low)b.bar(m,[p[0],y+.94,p[1]],[q[0],y+.94,q[1]],.03,.03,false)}
   // Pots on the shelves of the lattice, ivy with cream edges that hangs from one to the next (0169), and a box of the olive
   // board at the foot with sword ferns in it.
   const mid=X+s*(half+.43);for(let y=H+.5;y>1.2;y-=low?1.25:.62){const x=mid+(r()-.5)*.24,z=Z+(r()-.5)*.24;if(!low){b.pipe(r()<.4?paint('tile',0x9a5a41):black(),[[x,y-.02,z],[x,y+.15,z]],.10,7)
     l.dome('trail',[x,y+.18,z],[.20,.12,.20],5,.34,{tint:IVY[1]})}
    // Three of ten leaves are green all over, the others have more cream than green. One sees through it to the wall.
    l.trail('trail',x,y+.14,z,.26+.10*r(),.28+.08*r(),.46+.22*r(),low?2:3,{w:.50,tint:IVY[0],bend:.10,arc:[r()*6,r()*6+5]});l.trail('trail',x,y+.08,z,.33+.10*r(),.35+.06*r(),.36+.24*r(),low?2:3,{w:.46,tint:IVY[2],bend:.08,arc:[r()*6,r()*6+5]});if(!low)l.trail('cascade',x,y+.12,z,.26,.28,.56,5,{w:.50,tint:IVY[1],bend:.08})}
   b.slab(paint('fibre',0xd2c592),mid,.40,Z,1.16,.80,1.16,'');b.slab(paint('steel',0x8b8052),mid,.80,Z,1.20,.05,1.20,'')
   for(let i=0;i<(low?5:26);i++){const a=i*2.4+r(),q=.15+.30*r();l.frond('boston',mid+q*sin(a),.80,Z+q*cos(a),.42+.26*r(),.22+.08*r(),a,1.15-.6*r(),1.2+.6*r(),{ao:.7+.3*r(),tint:FERN[i%3]})}
   for(let i=0;i<(low?4:11);i++){const x=X+s*(half+1.0+.5*r()),z=Z-3.4+7.4*r();if(abs(z-Z)<.8)continue;for(let j=0,n=low?3:9;j<n;j++){const a=j*2.4+r();l.frond('boston',x+.12*sin(a),.03,z+.12*cos(a),.50+.32*r(),.24+.08*r(),a,1.2-.5*r(),1.1+.6*r(),{ao:.65+.35*r(),tint:FERN[(i+j)%3]})}}
  }
  for(const z of [-.42,.42])for(const d of [0,.62]){const p:P3[]=[];for(let i=0;i<=cs;i++){const q=arc(i/cs,d);p.push([q[0],q[1],Z+z])}b.pipe(m,p,.036,low?4:6)}
  for(let i=0;i<(low?8:22);i++){const t=i/(low?8:22),u=(i+1)/(low?8:22);for(const z of [-.42,.42]){const p=arc(t,i%2?0:.62),q=arc(u,i%2?.62:0);b.bar(m,[p[0],p[1],Z+z],[q[0],q[1],Z+z],.028,.028,false)}
   // Asparagus ferns in black pots, tied in between the two hoops: a cushion of needles and long threads that hang from it.
   const e=abs(t-.5);if(e>.235)for(const d of low?[.1]:[.02,.52]){const p=arc(max(.004,min(.996,t+.02*(r()-.5))),d),z=Z+(r()-.5)*.7,x=p[0]+(r()-.5)*.16,y=p[1]+.06,big=.75+.5*r();if(!low&&r()<.55)b.pipe(black(),[[x,y-.14,z],[x,y+.03,z]],.10,7)
    for(let j=0,n=low?3:12;j<n;j++){const a=j*2.4+r(),down=j%3>0,h=(down?.42+.42*r():.26+.16*r())*big;l.card('sedge',x+.10*sin(a),y+(down?.10:0),z+.14*cos(a),h*(down?.62:1.1),h,{yaw:a,pitch:down?2.25+.65*r():.25+.8*r(),bend:down?-.10:.06,n:[.5*sin(a),.75,.5*cos(a)],ao:(j<3?.55:.75)+.25*r(),sway:.5,tint:FERN[(i+j)%3]})}
    if(!low)for(let j=0,n=round(4*big);j<n;j++){const a=j*2.4+6*r(),len=(.36+.50*r())*big;l.plume(x+.14*sin(a),y+.03,z+.18*cos(a),len,.070,a,.5-.5*r(),1.9+.5*r(),14,.013,{ao:.8+.2*r(),sway:.6,tint:FERN[floor(3*r())]})}}}
  // The pale sign bends with the arch, on both its sides.
  const n=low?3:7;for(const s of [-1,1])for(let i=0;i<n;i++){const t=(q:number)=>.27+.46*q,a=t(i/n),c=t((i+1)/n),z=Z+s*.47,p=arc(s>0?a:1-a,-.12),q=arc(s>0?c:1-c,-.12),W=(half+.42)*2*.46,at:(v:P3,up:number)=>P3=(v,up)=>[v[0],v[1]+up,z];void W
   arcSheet(cloth,at(p,0),at(q,0),at(q,1.02),at(p,1.02),'arch',i/n,(i+1)/n)}
  // Printed walls on either hand, green cloth at their feet, a loudspeaker, and the leaves of the gate folded back.
  for(const [x,yaw,z0,z1] of [[-29.0,PI/2,61.5,76],[-21.6,-PI/2,61.5,75]] as const)for(let z=z0,i=0;z<z1-.1;z+=2.42,i++){const f=new Face(b,x+.03*(r()-.5),0,z+1.2,yaw),g=(u:number,v:number)=>f.at(u,v,.03);f.box(paint('timber',0xd8d3c4),-1.2,1.2,0,2.5,-.06,0,'fb');cloth.quad(g(-1.2,.62),g(1.2,.62),g(1.2,2.5),g(-1.2,2.5),'press',i*2.4);cloth.quad(g(-1.2,.02),g(1.2,.02),g(1.2,.62),g(-1.2,.62),'green',i*2.4)}
  const olive=paint('fibre',0xd2c592);for(const [x,z,yaw] of [[-28.55,59.6,-.95],[-22.35,59.6,PI+1.05]] as const){const f=new Face(b,x,0,z,yaw);f.box(olive,0,2.9,.12,1.42,-.05,.05,'');f.box(paint('fibre',0xdccf9e),.12,1.42,.20,1.34,.05,.062,'k');f.box(paint('fibre',0xd6c998),1.48,2.78,.20,1.34,.05,.062,'k');f.box(paint('steel',0x8b8052),0,2.9,1.42,1.47,-.06,.07,'b');for(const u of [.05,2.85])f.box(paint('steel',0x8b8052),u-.03,u+.03,0,1.5,-.06,.07,'b')}
  for(const x of [-28.3,-22.5]){b.pipe(black(),[[x,0,61.9],[x,2.3,61.9]],.025,4);b.slab(black(),x,2.55,61.9,.38,.72,.36);for(let i=0;i<3;i++)b.pipe(black(),[[x+.5*cos(i*2.1),0,61.9+.5*sin(i*2.1)],[x,1.0,61.9]],.016,3)}
  // Two lamps of the car park, each with a pair of heads, stand in the gap (0169).
  for(const [x,z,h] of [[-30.2,82.6,8.6],[-38.6,104,8.6]] as const){const g=paint('zinc',0xa8adae);b.pipe(g,[[x,0,z],[x,h,z]],.075,low?4:7);for(const s of [-1,1]){b.pipe(g,[[x,h-.05,z],[x+s*.75,h+.22,z+.1*s]],.03,4);b.slab(paint('zinc',0x7d8486),x+s*.98,h+.24,z+.13*s,.62,.13,.26,'')}}
  for(let i=0;i<(low?10:34);i++){const side=r()<.6?-1:1,x=X+side*(2.0+1.1*r()),z=62.4+12.5*r();person(x,0,z,false,side>0?-PI/2+(r()-.5):PI/2+(r()-.5))}
 }
 yield
 // The gap between the far stand and the big one: a white house on a foot of planks that carries the screen on its front, with a
 // roof that reaches far out to one side over a single steel post. White peaks beside and behind it, people who queue.
 {
  const [hx,hz,yaw]=screenHouse,f=new Face(b,hx,0,hz,yaw),W=3.15,w=paint('render',0xe9e8e4),joint=paint('render',0xb9b8b3),steel=paint('steel',0x6d7274),plank=paint('timber',0x9a6b41)
  f.box(paint('render',0x2b211a),-W+.02,W-.02,0,3,-6,-.03,'');for(let i=0,n=low?6:13;i<n;i++){const k=.78+.4*r(),v=3*i/n;b.hue=[k,k*.97,k*.93];f.box(plank,-W,W,v+.012,v+3/n-.012,-6,0,'b')}b.hue=undefined
  f.box(w,-W-.02,W+.02,3,9.5,-6,.02,'');if(!low){for(const v of [4.6,6.2,7.8])f.box(joint,W+.02,W+.024,v-.01,v+.01,-6,0,'r');for(const u of [-2.1,0,2.1])for(const [v0,v1] of [[3,3.62],[8.42,9.5]] as const)f.box(joint,u-.01,u+.01,v0,v1,.02,.024,'k')}
  f.box(paint('steel',0x101213),-2.45,2.45,3.75,8.25,.02,.05,'k');for(const [v0,v1] of [[3.5,4.9],[5.3,8.1]] as const){f.box(paint('glass',0x2d373c),W+.01,W+.035,v0,v1,-2.5,-1.7,'r');if(!low)f.box(steel,W+.03,W+.05,(v0+v1)/2-.03,(v0+v1)/2+.03,-2.5,-1.7,'r')}
  f.box(w,W,W+3.9,8.35,9.5,-5.6,-.2,'');b.pipe(steel,[f.at(W+3.4,0,-.7),f.at(W+3.4,8.35,-.7)],.11,low?5:10);b.pipe(steel,[f.at(W+3.4,0,-5),f.at(W+3.4,8.35,-5)],.11,low?5:10)
  // A stair behind a screen of slats, the machines and the aerial on the roof.
  for(let i=0,n=low?5:16;i<n;i++)f.box(paint('zinc',0xb9bdbd),W+.1+1.5*i/n,W+.16+1.5*i/n,2.9,7.3,-3.3,-3.2,'b');f.box(paint('zinc',0xa9adad),-.9,.2,9.5,10.0,-3.4,-2.2,'b');f.box(paint('zinc',0xc3c6c5),.4,2.0,9.5,9.85,-4.2,-2.6,'b');b.pipe(steel,[f.at(2.3,9.5,-1.6),f.at(2.3,12.2,-1.6)],.035,5);b.bar(steel,f.at(1.7,11.9,-1.6),f.at(2.9,11.9,-1.6),.04,.04)
 }
 const walls=['k','kr','kl','krl'];for(const [x,z,s,yaw] of [[18.6,-76.2,5,0],[23.7,-76.6,5,0],[37.6,-80.4,5,0],[43.5,-52.4,5.2,-PI/2],[43.8,-57.8,5.2,-PI/2],[43.6,-63.3,5.2,-PI/2],[55.2,-56,6,PI/2],[55.4,-63.4,6,PI/2]] as const){pagoda(b,x,0,z,yaw,s,{...look,peak:x>40?.40:.86,h:x>40?2.35:2.5,walls:walls[floor(4*r())],curtains:r()<.5});const f=new Face(b,x,0,z,yaw);f.box(paint('canvas',[0x1f4a3a,0x22335c,0xe8e4da][floor(3*r())]),-1.9,1.9,.02,.98,1.2,1.75,'b');for(let i=0;i<(low?2:6);i++){const p=f.at(-2.4+4.8*r(),0,1.9+2.2*r());person(p[0],p[1],p[2],false,yaw+PI+(r()-.5)*1.6)}}
 for(let i=0;i<(low?26:120);i++){const q=r();q<.45?person(39.6+3.2*r(),0,-47-17*r(),false,-PI/2+(r()-.5)):q<.8?person(16+22*r(),0,-69.2-6.5*r(),false,(r()-.5)*1.4):person(40+20*r(),0,-66-8*r(),false,6.3*r())}
 open(b,49,0,-74.5,0,14,9,{...look,h:2.9,rise:2.6,bays:3})
 yield
 // The warm-up behind the boxes: a white rail round the sand, and long stables with red tiles along two of its sides.
 {
  const m=paint('timber',0xecebe5),line:[number,number][]=[[-21.9,80],[42,80],[42,149],[-26.9,149],[-26.9,80]];for(let i=0;i<4;i++){const [ax,az]=line[i],[cx,cz]=line[i+1],L=hypot(cx-ax,cz-az),n=round(L/(low?6:3)),p=(q:number,y:number):P3=>[ax+(cx-ax)*q,y,az+(cz-az)*q];for(let j=0;j<=n;j++)b.pipe(m,[p(j/n,0),p(j/n,1.25)],.05,low?3:5);for(const y of [.7,1.2])b.bar(m,p(0,y),p(1,y),.05,.12)}
  // In the corner towards the lawn it is open for whoever is called. Its two leaves stand along the rail, inside.
  for(const [x,yaw,L] of [[-26.75,-1.50,2.5],[-21.9,-1.18,2.4]] as const){const g=new Face(b,x,0,80.05,yaw);for(const v of [.42,.80,1.18])g.box(m,.06,L,v-.05,v+.05,-.025,.025,'');for(const u of [.10,L/2,L-.05])g.box(m,u-.045,u+.045,.30,1.26,-.035,.035,'');b.bar(m,g.at(.1,.42),g.at(L-.08,1.18),.03,.08);b.pipe(m,[[x,0,80.05],[x,1.42,80.05]],.075,low?4:8,.075,true)}
  const tiles=[0xa35f45,0x96563f,0xb06b4c].map(c=>paint('tile',c));for(const [x0,x1] of [[-36,-29.4],[46.8,55.2]] as const){const f=new Face(b,(x0+x1)/2,0,117,x0<0?PI/2:-PI/2),D=x1-x0,L=64;f.box(paint('render',0xe6dfd0),-L/2,L/2,0,2.7,-D/2,D/2-.6,'b');hip(f,{u0:-L/2-.6,u1:L/2+.6,o0:-D/2-.5,o1:D/2+.6,v:2.7,rise:2.2,tiles,trim:paint('timber',0xdad5c8),step:low?1.6:.5});for(let i=0;i<(low?8:18);i++){const u=-L/2+(i+.5)*L/(low?8:18);f.box(paint('timber',0x3d5b46),u-.62,u+.62,.02,1.25,D/2-.6,D/2-.54,'k');f.box(paint('render',0x1f1d1b),u-.62,u+.62,1.25,2.35,D/2-.6,D/2-.57,'k')
   // The upper half of a door hangs open beside its box, a lamp and a halter hang between two of them.
   if(!low){const m=paint('timber',0x3d5b46),e=D/2-.6;f.box(m,u+.66,u+1.26,1.27,2.33,e,e+.045,'k');f.box(paint('timber',0xe9e6dc),u-.70,u-.62,0,2.42,e,e+.05,'k');f.box(paint('timber',0xe9e6dc),u-.70,u+.70,2.35,2.43,e,e+.055,'k');for(const v of [.5,1.02])f.box(paint('steel',0x7c8384),u-.60,u-.12,v-.02,v+.02,e+.06,e+.068,'k');if(i%2){const p=f.at(u+1.5,1.9,e+.05);b.pipe(paint('canvas',[0x7a2430,0x27406e,0x2f5a3c][i%3]),[p,f.at(u+1.44,1.5,e+.08),f.at(u+1.52,1.15,e+.06),f.at(u+1.58,1.5,e+.08),p],.012,4)}else f.box(paint('steel',0x2f3436),u+1.42,u+1.60,2.2,2.34,e,e+.2,'k')}}
   // The end of the row, towards the lawn: a sliding door on its rail, a barred window, the tap, straw for the evening.
   {const e=x0<0?1:-1,g=f.turned(e*L/2,0,-.3,e*PI/2),q=(D-.6)/2,z=paint('zinc',0xa8adad),w=paint('timber',0xe9e6dc);g.box(paint('render',0xb5ad9c),-q,q,0,.3,-.01,.03,'k');g.box(paint('timber',0x3d5b46),-q+.7,-q+2.9,.05,2.3,.05,.10,'k');for(const u of [-q+.72,-q+1.8,-q+2.8])g.box(paint('timber',0x34503d),u,u+.10,.05,2.3,.10,.125,'k');g.box(z,-q+.5,-q+4.9,2.36,2.42,.03,.10,'k')
    g.box(w,.9,2.1,1.15,2.05,-.01,.05,'k');g.box(pane(0x39454b),.98,2.02,1.23,1.97,.05,.06,'k');if(!low){for(let i=1;i<7;i++)b.pipe(z,[g.at(.98+1.04*i/7,1.2,.09),g.at(.98+1.04*i/7,2.0,.09)],.010,4);b.pipe(z,[g.at(q-.15,2.6,.08),g.at(q-.15,.1,.08)],.045,7);b.pipe(z,[g.at(.4,.02,.06),g.at(.4,.85,.06),g.at(.4,.86,.16),g.at(.4,.76,.18)],.016,5)
     for(const [u,v,o,t] of [[1.5,.0,.55,.04],[2.45,.0,.62,-.12],[1.95,.40,.58,.2]] as const){const k=.85+.3*r();b.hue=[k,k*.98,k*.9];const s=g.turned(u,v,o,t);s.box(paint('render',0xc7a95a),-.47,.47,.01,.39,-.23,.23,'b');b.hue=undefined;for(const d of [-.2,.2])s.box(paint('canvas',0xb5512e),d-.008,d+.008,.0,.396,-.234,.234,'b')}
     b.pipe(paint('timber',0xa98455),[g.at(-q+3.3,.04,.42),g.at(-q+3.36,1.5,.10)],.015,5);g.box(paint('fibre',0x7a3428),-q+3.05,-q+3.55,.02,.12,.38,.48,'b')}}}
 }
}
// A quad that takes a slice of a picture: the sign of the arch is bent out of seven of them.
function arcSheet(c:Cloths,a:P3,b:P3,d:P3,e:P3,what:string,u0:number,u1:number){c.slice(a,b,d,e,what,u0,u1)}
void frame;void galv;void max;void min;void (0 as unknown as Body)

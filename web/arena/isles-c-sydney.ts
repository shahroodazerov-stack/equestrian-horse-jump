// Sydney. A Moreton Bay fig that was here before the ring: roots like the ribs of a ship, a seat of old
// wharf timber laid across them, somebody asleep on it with his hat over his face, and an ibis
// that has seen the paper bag. In the far half the shed of a rowing club on its piles, a skiff on the ramp.
import * as T from 'three'
import {iron,M,painted,type Craft,type Mat,type P2,type P3} from './fences-craft'
import type {G} from './planters'
import {limb} from './planters-trees'
import {year} from './isles-b-ground'
import {aged,blend,C,clip,fallen,fine,noise,rough,step,strap,tuftsAlong,weathered} from './isles-a-kit'
import {clinker,coil,corrugated,ibis,slack,sleeper,weatherboards} from './isles-c-kit'
import type {Isle} from './isle'
const {PI,sin,cos,min,max,abs,round,hypot,floor}=Math
// ---- the fig
const hide=M('plaster',0x7d7363,{rough:.92,wear:.25}),wharf=M('wood',0x7d7264,{rough:.95,wear:.8}),bolt=iron(0x4a3a30,{rough:.8,wear:.9})
// Each root leaves the trunk as a plank on edge, winds about and goes under. [bearing, length, height, bend]
const roots:readonly [number,number,number,number][]=[[.12,3.5,1.25,.35],[.62,2.7,.80,-.5],[1.18,3.35,1.05,.45],[1.62,2.3,.62,.3],[2.20,3.6,1.35,-.40],[2.72,2.9,.85,.5],[3.30,3.5,1.10,-.3],[3.95,2.6,.95,.45],[4.42,3.45,1.40,-.45],[4.95,2.5,.70,.35],[5.40,3.3,1.15,.4],[5.86,2.8,.80,-.35]]
const along=([a,L,,w]:readonly [number,number,number,number],t:number):P2=>{const q=.62+(L-.45)*t,g=a+w*t*t*.8+.10*sin(t*7+a*5)*t;return [q*cos(g),q*sin(g)]}
const plank=(k:Craft,R:readonly [number,number,number,number])=>{
 const [a,L,H]=R,top=(t:number)=>H*(1-t)**2.1*(1+.12*sin(t*9+a*3))+.20*(1-t)*(1-.6*t)+.02,thick=(t:number)=>.145*(1-.45*t)+.03*sin(a*7+t*5)
 k.skin(hide,k.low?6:16,k.low?4:9,(u,v)=>{const [x,z]=along(R,u),[x1,z1]=along(R,min(1,u+.02)),[x0,z0]=along(R,max(0,u-.02)),l=hypot(x1-x0,z1-z0)||1,nx=-(z1-z0)/l,nz=(x1-x0)/l,b=PI*v,h=top(u),s=cos(b),e=thick(u)*(Math.sign(s)*abs(s)**.62)*(1+1.5*(1-sin(b))**3*(1-u*.5));return [x+nx*e,-.06+(h+.06)*sin(b)**.55,z+nz*e]},{t:.001,back:false,scale:[L,1.8]})
}
const lumps=(a:number)=>{let m=0;for(const [b,,h] of roots){let d=abs(((a-b)%(2*PI)+3*PI)%(2*PI)-PI);d=max(0,1-d/.30);m=max(m,d*d*(3-2*d)*(.5+.5*h))}return m}
const boughs:readonly [P3,P3,P3,P3,number][]=[
 [[.35,3.0,.25],[1.35,4.7,.9],[2.9,6.1,1.5],[4.7,7.3,2.0],.42],[[-.45,3.1,.30],[-1.5,4.5,1.2],[-2.9,5.5,2.3],[-4.3,6.9,3.2],.40],[[-.35,3.2,-.35],[-1.6,5.0,-1.2],[-3.3,6.6,-1.6],[-4.9,8.2,-2.3],.38],
 [[.30,3.2,-.40],[1.3,5.0,-1.6],[2.2,6.8,-2.9],[3.4,8.4,-3.9],.36],[[0,3.4,0],[.25,5.6,.1],[-.2,8.0,.4],[.2,10.2,.2],.44]]
// Where each of them forks: [end, 0 from its knee, 1 from further out].
const forks=(i:number):[P3,number][]=>{const [,b,c,d]=boughs[i];return i===4?[[[1.9,10.9,1.3],1],[[-1.8,11.0,-1.2],1],[[1.2,12.0,-1.6],1],[[-1.5,11.6,1.7],1],[[.2,13.1,.2],1]]:[[[b[0]*1.7+1.6*sin(i*3+1),b[1]+2.5,b[2]*1.7+1.6*cos(i*3+1)],0],[[c[0]*1.05+2.1*sin(i*2.1),c[1]+2.5,c[2]*1.05+2.1*cos(i*2.1)],1],[[d[0]*.92-1.9*cos(i*2.6),d[1]+.35,d[2]*.92+1.9*sin(i*2.6)],1]]}
const skinTone=(p:P3,n:P3):P3=>{const t=weathered({moss:.30,soot:.34,foot:.5})(p,n),run=noise(p[0]*5+n[0],p[1]*.7,p[2]*5+n[2]),pale=step(.55,.80,rough(p[0]*1.7,p[1]*.8,p[2]*1.7));const q=blend(t,[1.22,1.18,1.08],.55*pale),deep=.62+.38*step(-.05,.55,p[1])+.0;return blend([q[0]*deep,q[1]*deep,q[2]*deep],[.42,.38,.33],.5*step(.55,.82,run))}
const figTree=(g:G)=>{
 const {k,l,r}=g;fine(g)
 // The ground under it: nothing grows in that shade, everything falls into it.
 aged(k,()=>k.skin(M('soil',0x5c5044,{rough:1,wear:0}),k.low?18:48,k.low?3:8,(u,v)=>{const a=2*PI*u,q=v*(3.62+.62*noise(cos(a)*2+4,sin(a)*2,3)+.14*sin(a*7)+.10*sin(a*17+1));return [q*cos(a),.012+.14*(1-v**1.6)+.05*(noise(q*cos(a)*2,q*sin(a)*2,1)-.5)*(1-v),q*sin(a)]},{t:.001,back:false,scale:[14,3.6]}),([x,,z])=>{const q=hypot(x,z),a=rough(x*1.4,1,z*1.4),e=blend([.72+.5*a,.70+.46*a,.66+.4*a],[5.4,4.6,3.75],step(2.4,3.85,q+1.1*(a-.5)));return e})
 aged(k,()=>{
  for(const R of roots)plank(k,R)
  k.skin(hide,k.low?16:52,k.low?6:16,(u,v)=>{const a=-2*PI*u,y=-.05+4.15*v,m=lumps(-a),R=.66+.16*Math.exp(-y*.9)+.30*m*Math.exp(-y*.55)+.10*sin(-a*3+y*.8)+.16*max(0,min(y,3.35)-2.4)-1.55*max(0,y-3.35)**1.3;return [R*cos(a),y,R*sin(a)*.94]},{t:.001,back:false,scale:[5.2,3.9]})
  for(const [i,[a,b,c,d,q]] of boughs.entries()){limb(k,hide,[[a[0]*.4,a[1]-.9,a[2]*.4],a,[(a[0]+b[0])/2+.10*sin(i*7),(a[1]+b[1])/2-.12,(a[2]+b[2])/2],b,c,d],q*1.25,q*.30,k.low?5:12,{dark:.3})
   for(const [e,t] of forks(i))limb(k,hide,[t<1?b:c,[(e[0]+(t<1?b:c)[0])/2+.3*sin(i*5+t),(e[1]+(t<1?b:c)[1])/2+.25,(e[2]+(t<1?b:c)[2])/2+.3*cos(i*3+t)],e],q*.50,q*.13,k.low?4:7,{dark:.35})}
  // Roots that come down out of the air and look for ground. One of them has found it.
  for(const [i,t,j,L] of [[0,.55,0,1.7],[0,.8,1,2.4],[1,.4,1,1.2],[1,.7,2,2.1],[2,.5,3,9],[2,.6,1,2.6],[2,.62,2,1.4],[3,.5,2,1.9],[3,.75,1,3.0],[0,.3,2,1.1]]){const [,b,c]=boughs[i],x=b[0]+(c[0]-b[0])*t,y=b[1]+(c[1]-b[1])*t,z=b[2]+(c[2]-b[2])*t,e=max(.02,y-.3-L),w=.10*sin(j*3+i);if(k.low&&L<9)continue;strap(k,hide,[[x,y,z],[x+w,y-(y-e)*.35,z+.05],[x+w*.4,y-(y-e)*.7,z-.04],[x+w*.8,e,z+.03]],L>8?.045:.013+.004*(j%3),L>8?6:4);if(L<8&&!k.low)for(const f of [-1,1])strap(k,hide,[[x+w*.8,e+.25,z+.03],[x+w*.8+f*.06,e+.04,z+.05],[x+w*.8+f*.05,e-.12,z]],.006,3)}
 },skinTone)
 // Where a bough came off in a storm the wound has closed to a ring.
 k.in(-.18,2.35,.86,()=>{aged(k,()=>k.turn(hide,[[.30,-.02],[.28,.05],[.20,.075],[.14,.03]],0,0,0,{n:16,rx:PI/2-.1}),skinTone);k.ball(M('soil',0x2a2019,{rough:1,wear:0}),0,0,0,[.17,.17,.02],10)})
 // Its crown is wider than high, heavy and dark, a roof with a flat ceiling: leaves as long as a hand, stiff, rust below.
 const heads_:[P3,number][]=boughs.flatMap(([,,,d],i):[P3,number][]=>[[d,2.45],...forks(i).map(([e],j)=>[e,1.75+.45*noise(i*3,j*5,1)] as [P3,number])]),was=l.casts
 for(const [i,[[x,y,z],R]] of heads_.entries()){const n=round((l.low?30:150)*(R/2)**2);if(!l.low||i%2===0)k.ball(M('hedge',0x1c2712,{rough:1,wear:0}),x,y+.10,z,[R*.62,R*.40,R*.62],k.low?5:9)
  for(let j=0;j<n;j++){const h=1-1.52*(j+.5)/n,a=j*2.39996+i,c=Math.sqrt(max(0,1-h*h)),q=.80+.30*r()+.10*sin(a*3+i),nx=c*cos(a),nz=c*sin(a),p:P3=[x+R*q*nx,y+R*.66*q*h,z+R*q*nz],out=clip(hypot(p[0],(p[1]-6.8)*1.3,p[2])/8.2),t=(.72+.42*r())*(.62+.5*out);l.casts=j%2===0;l.twig('bayT',p[0]-nx*.3,p[1]-.2,p[2]-nz*.3,[nx*.9+.4*(r()-.5),.42+.55*h+.3*r(),nz*.9+.4*(r()-.5)],(l.low?4.4:2.25)*(.8+.4*r()),r()*PI,{ao:clip(.30+.55*(h*.5+.5)+.25*out-.1*r()),sway:.22,n:[nx*.75,.35+.6*h,nz*.75],tint:h<-.18?new T.Color(.86,.60,.34).multiplyScalar(t):new T.Color(.70+.10*r(),.76,.52).multiplyScalar(t)})}}
 l.casts=was
 // The seat: three lengths of a wharf that was pulled down, on two stubs of its piles. One still has its bollard.
 const seat=(a:number,b:number,q:number,y:number,m:Mat)=>{const p:P2=[q*sin(a),q*cos(a)],e:P2=[q*sin(b),q*cos(b)],L=hypot(e[0]-p[0],e[1]-p[1]);k.in((p[0]+e[0])/2,y,(p[1]+e[1])/2,()=>{for(const [i,o] of [-.155,.155].entries()){k.box(m,.05*i-.03,0,o,L-.06*i,.115,.295,{b:.022,rz:.006*i});if(!k.low)for(const s of [-1,1])for(const f of [-.07,.07]){k.rod(bolt,[s*(L/2-.28)+f,.055,o+f*.6],[s*(L/2-.28)+f,.066,o+f*.6],.022,.020,8)}}},{ry:-Math.atan2(e[1]-p[1],e[0]-p[0])})}
 const stub=(a:number,q:number,h:number)=>aged(k,()=>{k.turn(wharf,[[.19,-.05],[.185,h*.5],[.18,h-.02],[.165,h]],q*sin(a),0,q*cos(a),{n:14});if(!k.low)for(const y of [h*.35])k.turn(bolt,[[.188,y-.03],[.194,y],[.188,y+.03]],q*sin(a),0,q*cos(a),{n:14})},([,y])=>{const t=.55+.5*step(0,.35,y);return [t,t,t*.96]})
 aged(k,()=>{stub(-.86,3.16,.46);stub(-.10,3.24,.44);stub(.62,3.20,.47);seat(-.90,-.05,3.20,.515,wharf);seat(-.12,.66,3.22,.50,wharf);seat(1.02,1.74,3.12,.36,M('wood',0x8d7f6c,{rough:.95,wear:.7}))
  for(const a of [1.12,1.62])stub(a,3.12,.30)},([x,y,z])=>{const a=.78+.45*noise(x*2.1,y*3,z*2.1);return [a,a*.99,a*.95]})
 k.in(-2.62,.57,1.98,()=>{k.turn(iron(0x33302d,{rough:.7,wear:.9}),[[.17,0],[.17,.035],[.10,.06],[.085,.24],[.15,.29],[.16,.33],[.10,.365],[0,.375]],0,0,0,{n:16});if(!k.low){slack(k,M('wicker',0xb49a6c,{wear:.2}),[.10,.10,.0],[.02,-.10,.32],.01,.016,6);coil(k,M('wicker',0xb49a6c,{wear:.2}),.05,-.55,.42,.24,.016,4)}})
 // He was up at four with the horses. His boots, his paper, half a sandwich and who is waiting for it.
 sleeper(k,.98,.565,3.06,-.27,{shirt:0x6f86a0,trousers:0xb9a27c,boots:0x5a3a24,hat:0x7b6a4e})
 k.in(-.55,.56,3.24,()=>{k.box(M('canvas',0xd9d2c0,{rough:1,wear:.1}),0,.012,0,.34,.02,.24,{ry:.4});if(!k.low){k.box(M('canvas',0xb99a6a,{rough:1}),.27,.05,.04,.13,.09,.09,{ry:-.3});k.turn(painted(0xe9e6dc,{wear:.3}),[[.030,0],[.036,.10],[.040,.105],[.032,.108]],.02,.02,-.13,{n:10})}},{ry:.1})
 ibis(k,-1.35,.03,3.55,.35);if(!k.low)ibis(k,2.95,.03,1.95,2.7,true)
 // A plate that the gardeners screwed to a peg, and a bridle on the stub of a branch.
 k.in(3.05,0,2.25,()=>{k.box(wharf,0,.25,0,.07,.55,.05,{rx:-.1});k.in(0,.52,.03,()=>{k.box(iron(0x1f3b2e,{wear:.6}),0,0,0,.34,.22,.018,{b:.006});year(k,M('brass',0xd8c48a,{rough:.4,metal:.5}),'1868',0,-.045,.012,.085)},{rx:-.38})},{ry:.75})
 // Figs, trodden and whole, and leaves as long as a hand, most of them where the roots stop them.
 const lee=(i:number):P3=>{const R=roots[i%roots.length],t=.25+.75*r(),[x,z]=along(R,t),s=r()<.5?-1:1,d=.20+.38*r()*r();return [x-s*d*sin(R[0]),.10*(1-t)+.035,z+s*d*cos(R[0])]}
 const brown=[0xb8703a,0x9a5a30,0xd8a050,0x8a6a3a,0xc88848].map(c=>C(c).multiplyScalar(1.25));fallen(g,'bigleaf',210,i=>i%5?lee(i):(()=>{const a=r()*6.3,q=1.2+2.9*Math.sqrt(r());return [q*cos(a),.05*(1-q/4)+.02,q*sin(a)] as P3})(),.20,[[2.3,.80,.9],[1.9,.62,.7],[2.6,1.05,1.0],[1.5,.95,.8]].map(c=>new T.Color(...c as P3)));fallen(g,'oldleaf',90,()=>{const a=r()*6.3,q=3.0+1.15*r();return [q*cos(a),.014,q*sin(a)]},.16,brown)
 if(!k.low)for(let i=0;i<60;i++){const [x,y,z]=lee(i*5+2);k.ball(M('clay',[0x6b3550,0x8a4a3a,0x5a2f45,0x9a7a4a][i%4],{rough:.6,wear:0}),x,y+.012,z,[.020,.016+.004*(i%2),.020],5)}
}
// ---- the shed of the rowing club
const wall=[0xc9c0a6,0xbfb598,0xcfc7b0,0xb4aa90].map(c=>M('paint',c,{rough:.72,wear:.95})),bare=M('wood',0x8e8474,{rough:.95,wear:.9}),trim=painted(0x2f5a54,{wear:.85,rough:.55}),pile=M('wood',0x6a5f50,{rough:.95,wear:.9}),zinc=[0xa7adab,0x969d9b,0xb1b5b0].map(c=>M('zinc',c,{rough:.55,metal:.25,wear:.7})),gone=M('rust',0x9a5232,{rough:.95,wear:.4}),dark=M('soil',0x1d1a18,{rough:1,wear:0})
const X0=-5.35,X1=1.05,W=1.95,F=.98,E=3.75,R_=5.65
const shed=(g:G)=>{
 const {k,l,r}=g;fine(g)
 // Fill of oyster shell and sand under it, higher where the water never came.
 aged(k,()=>k.skin(M('pebble',0xb9a98a,{rough:1,wear:0}),k.low?18:44,k.low?2:6,(u,v)=>{const a=2*PI*u,c=cos(a),s=sin(a),L=5.95+.2*sin(a*5),D=2.72+.16*sin(a*7+1);return [-.05+v*L*c*(abs(c)**.0),.01+.13*(1-v**2)*(1+.4*sin(a*3)),v*D*Math.sign(s)*abs(s)**.75]},{t:.001,back:false,scale:[16,2.8]}),([x,,z])=>{const a=rough(x*1.2,2,z*1.2),t=.70+.55*a;return blend([t,t*.98,t*.92],[1.35,1.28,1.12],step(.6,.8,noise(x*7,1,z*7)))})
 // Piles, no two of them upright, weed and shell as high as the king tides used to come.
 aged(k,()=>{for(let i=0;i<5;i++)for(const s of k.low?[1]:[-1,1]){const x=X0+.25+i*(X1-X0-.5)/4,q=.02*sin(i*5+s);k.rod(pile,[x+q*3,-.1,s*(W-.12)+q],[x,F-.08,s*(W-.14)],.13,.115,k.low?6:11)}
  for(const s of [-1,1])k.box(pile,(X0+X1)/2,F-.14,s*(W-.13),X1-X0+.35,.20,.14);if(!k.low){k.beam(pile,[X0+.3,.15],[X0+1.7,F-.22],W-.02,.12,.05);k.beam(pile,[X1-.3,.15],[X1-1.7,F-.22],W-.02,.12,.05)}
  k.box(bare,(X0+X1)/2,F-.02,0,X1-X0+.5,.06,2*W+.34)},([x,y,z],n)=>{const w=step(.62,.30,y+.12*noise(x*4,1,z*4)),a=.75+.5*noise(x*3,y,z*3);return blend([a,a,a*.96],[.34,.40,.26],.75*w*(1-max(0,n[1])))})
 for(let i=0;i<(k.low?0:90);i++){const j=i%10,x=X0+.25+floor(j/2)*(X1-X0-.5)/4,s=j%2?1:-1,a=r()*6.3;k.ball(M('stone',0xcfc8b6,{rough:.9,wear:0}),x+.13*cos(a),.10+.34*r()*r(),s*(W-.13)+.13*sin(a),[.030,.040,.022],4)}
 // Weatherboards. The south end has gone back to the wood, and a board is off.
 const paintOf=(i:number,x:number)=>i===23||i===59||i===88?bare:wall[floor(noise(i*3.7,x*.2,1)*4)%4],hole:P2=[-3.2,-1.9],tone=(p:P3,n:P3):P3=>{const low=step(.9,.0,p[1]-F),a=noise(p[0]*3+n[0]*9,p[1]*.5,p[2]*3),b=rough(p[0]*1.3,p[1]*1.3,p[2]*1.3);let t=.86+.24*b;t*=1-.30*low*b*1.6;const q=blend([t,t,t*.97],[.50,.46,.40],.8*step(.52,.80,a*.6+b*.3+.25*step(-3.4,X0,p[0])+.15*low));return blend(q,[.50,.55,.38],.45*step(.45,.0,p[1]-F)*b)}
 aged(k,()=>{
  weatherboards(k,paintOf,X0,X1,F,()=>E,W,.165,{cut:y=>y>F+.95&&y<F+2.12?[hole]:[]});weatherboards(k,(i,x)=>paintOf(i+37,x),X0,X1,F,()=>E,-W,k.low?.33:.165,{side:-1})
  k.in(X0,0,0,()=>weatherboards(k,(i,x)=>i%4===1?bare:paintOf(i+11,x),-W,W,F,z=>E+(R_-E)*(1-abs(z)/W),0,.165),{ry:-PI/2})
  k.in(X1,0,0,()=>weatherboards(k,(i,x)=>paintOf(i+5,x),-W,W,F,z=>E+(R_-E)*(1-abs(z)/W),0,.165,{cut:y=>y<F+2.42?[[-1.36,1.36]]:[]}),{ry:PI/2})
 },tone)
 aged(k,()=>{for(const x of [X0,X1])for(const s of [-1,1])k.box(trim,x,(F+E)/2,s*W,.13,E-F+.06,.13);k.box(trim,(hole[0]+hole[1])/2,F+2.14,W+.05,1.55,.10,.10);k.box(trim,(hole[0]+hole[1])/2,F+.92,W+.09,1.62,.07,.20);for(const x of hole)k.box(trim,x,F+1.53,W+.04,.09,1.2,.08)
  for(const x of [X0-.22,X1+.30])for(const s of [-1,1])k.in(x,0,0,()=>k.beam(trim,[0,R_+.06],[s*(W+.34),E-.27],0,.17,.04),{ry:-PI/2})
  k.box(trim,X1+.05,F+2.48,0,.08,.14,2.95);for(const s of [-1,1])k.box(trim,X1+.05,F+1.2,s*1.40,.08,2.45,.12)},tone)
 // Behind the window the four small panes, one of them a piece of board; behind the doors the dark and a second hull.
 k.box(dark,(X0+X1)/2,F+1.35,0,X1-X0-.5,2.65,2*W-.35,{b:0});k.box(M('glaze',0x2a3634,{rough:.12,wear:.2}),(hole[0]+hole[1])/2,F+1.53,W-.02,1.26,1.16,.02);k.box(painted(0xe6dfcb,{wear:.9}),(hole[0]+hole[1])/2,F+1.53,W+.02,.045,1.16,.04);k.box(painted(0xe6dfcb,{wear:.9}),(hole[0]+hole[1])/2,F+1.56,W+.02,1.26,.045,.04);k.box(bare,-2.87,F+1.24,W+.01,.58,.56,.02)
 // Two doors of boards. The left one is hooked back, the right one hangs a little from its upper hinge.
 const door=(s:number,ry:number,drop:number)=>k.in(X1+.09,F+.04,s*1.34,()=>k.in(0,drop,0,()=>{aged(k,()=>{for(let i=0;i<(k.low?1:8);i++)k.box(M('paint',[0x3a6f68,0x33655f,0x427870][i%3],{rough:.6,wear:.95}),-s*(k.low?.67:.085+i*.167),1.18,0,k.low?1.33:.162,2.36,.03);for(const y of [.35,1.95])k.box(M('paint',0x33655f,{wear:.9}),-s*.67,y,-.035*1,1.30,.15,.035);k.beam(M('paint',0x33655f,{wear:.9}),[-s*.08,.42],[-s*1.26,1.88],-.035,.13,.03)},tone);for(const y of [.35,1.95])k.box(bolt,-s*.32,y,.024,.62,.05,.012)},{rz:s*drop*.9}),{ry})
 door(1,-PI/2-2.05,0);door(-1,-PI/2+1.42,-.035)
 // The roof: iron that came in three lots. Two sheets have rusted through, one lies askew since the last southerly.
 const slope=(s:number)=>(u:number,v:number):P3=>[s>0?X0-.24+(X1-X0+.56)*u:X1+.32-(X1-X0+.56)*u,R_+.05-(R_-E+.36)*v,s*(W+.38)*v]
 for(const s of [1,-1])aged(k,()=>corrugated(k,(i,j)=>s>0&&(i===2&&j===1||i===6)?gone:zinc[floor(noise(i*5,j*3,s)*3)%3],slope(s),X1-X0+.56,9,2),([x,y,z])=>{const v=abs(z)/W,a=noise(x*2.2,v*1.2,s*4),b=noise(x*9,v*.8,s),t=.82+.3*a;return blend([t,t,t],[.80,.42,.24],.75*step(.56,.80,a*.55+b*.35+.18*step(.7,1,v)))})
 k.in(0,0,0,()=>k.skin(zinc[1],k.low?1:3,k.low?2:6,(u,v)=>{const a=(v-.5)*2.0;return [X0-.28+(X1-X0+.64)*u,R_+.13-.10*(1-cos(a)),-.20*sin(a)]},{t:.006}))
 k.in(-1.85,R_-.35,1.02,()=>k.box(M('stone',0x9a8a70,{wear:.4}),0,.0,0,.30,.13,.22,{rx:.72,ry:.2}))
 // A gutter that a gull has bent, a down pipe, a butt.
 if(!k.low){k.bar(zinc[0],[[X0-.24,E-.36],[-2.6,E-.375],[-1.4,E-.43],[X1+.28,E-.36]],W+.44,.09,.10);strap(k,zinc[0],[[X0-.1,E-.40,W+.42],[X0-.05,E-.62,W+.16],[X0-.03,1.05,W+.14],[X0+.14,.95,W+.30]],.038,7)}
 k.turn(M('oak',0x7a6a54,{wear:.6}),[[.30,0],[.36,.42],[.31,.86],[.28,.86],[.27,.80],[0,.80]],X0+.24,.02,W+.38,{n:14});if(!k.low)for(const y of [.12,.42,.72])k.turn(bolt,[[.33+.03*(1-abs(y-.42)/.3),y-.02],[.335+.03*(1-abs(y-.42)/.3),y+.02]],X0+.24,.02,W+.38,{n:14})
 // The name of the house in letters of tin, the year in the gable, a life ring, last winter's oars.
 k.in(X1+.06,4.62,0,()=>{k.box(painted(0xe6dfcb,{wear:.8}),0,0,0,1.02,.36,.03);year(k,painted(0x2f5a54,{wear:.6}),'1891',0,-.11,.02,.22)},{ry:PI/2})
 k.in(-1.15,F+1.62,W+.10,()=>{const red=painted(0xb5432e,{wear:.8}),w=painted(0xe9e2d2,{wear:.8});for(let i=0;i<8;i++){const a=i*PI/4,n=k.low?2:5,p=Array.from({length:n+1},(_,j)=>{const t=a+PI/4*j/n;return [.31*cos(t),.31*sin(t)] as P2});k.bar(i%2?w:red,p,0,.12,.09)}if(!k.low)strap(k,M('wicker',0xc8b48a),Array.from({length:17},(_,i)=>{const a=i*PI/8,q=i%4===0?.36:.41;return [q*cos(a),q*sin(a),.05] as P3}),.010,4)})
 const oar=(a:P3,b:P3,c:number)=>{limb(k,M('oak',0xb08a55,{rough:.45,wear:.6}),[a,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],b],.021,.026,k.low?4:7);const d:P3=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];k.in(b[0],b[1],b[2],()=>k.skin(painted(c,{wear:.7}),4,6,(u,v)=>[(u-.5)*(.10+.09*v**.7),.62*v,.03*(1-(2*u-1)**2)],{t:.014}),{rz:-Math.atan2(d[0],hypot(d[1],d[2])),rx:Math.atan2(d[2],hypot(d[0],d[1]))})}
 if(!k.low){oar([-.58,.12,W+.75],[-.66,2.9,W+.16],0xb5432e);oar([-.30,.12,W+.82],[-.45,2.86,W+.16],0xe9e2d2);oar([-4.55,F+2.48,W+.13],[-1.05,F+2.46,W+.13],0xe9e2d2);for(const x of [-4.2,-1.6])k.rod(bolt,[x,F+2.42,W],[x,F+2.44,W+.20],.012,.012,5)}
 // The ramp: two rails of hardwood on sleepers, grey, greased in the middle.
 const up=(x:number)=>max(.10,F-.05-(x-X1)*.205)
 aged(k,()=>{for(const s of [-1,1])k.box(pile,(X1+6.15)/2,(up(X1)+up(6.15))/2-.02,s*.62,hypot(5.1,1.05),.13,.16,{rz:-Math.atan(.205)});const n=k.low?6:13;for(let i=0;i<n;i++){const x=X1+.25+i*4.9/(n-1);if(i===9)continue;k.box(i===4?M('oak',0xa58658,{wear:.3}):bare,x,up(x)+.055,.02*(r()-.5),.24,.055,1.75+.12*r(),{rz:-.2,ry:.02*(r()-.5)})}},([x,,z])=>{const a=.75+.4*noise(x*2,1,z*3),t=1-.4*Math.exp(-(z*z)/.05);return [a*t,a*t,a*t*.97]})
 // The skiff: varnish outside, white within, her mast beside her, one plank new and still pale.
 const skiff=(i:number)=>i===7?painted(0x2b4f6b,{wear:.7}):i===4?M('oak',0xd8ab6c,{rough:.35,wear:.1}):M('oak',[0x9a5f30,0xa56a38,0x8f5529][i%3],{rough:.32,wear:.45})
 k.in(3.65,up(3.65)+.24,0,()=>{for(const x of [-1.2,.9])k.in(x,-.10,0,()=>{k.box(pile,0,0,0,.12,.10,1.3);for(const s of [-1,1])k.box(pile,0,.12,s*.42,.10,.22,.10,{rx:s*.5})});clinker(k,{L:4.7,B:1.62,D:.66,strakes:8,skin:skiff,inside:painted(0xd9d3c2,{wear:.9}),rim:M('oak',0x7a4a26,{rough:.4,wear:.5}),wood:M('oak',0xa8713e,{rough:.45,wear:.6}),thwarts:[.22,.48,.70],ribs:14,full:.86})
  limb(k,M('oak',0xc79a5c,{rough:.4,wear:.4}),[[-2.75,.74,.12],[0,.70,.10],[2.95,1.02,.05]],.042,.026,k.low?5:9);k.in(.0,.80,.10,()=>limb(k,M('canvas',0xd9cdb2,{rough:1,wear:.3}),[[-1.9,-.02,.04],[-1.2,.0,.02],[-.3,-.01,.06],[.7,.03,.02],[1.5,.10,.0]],.085,.045,k.low?5:9));if(!k.low){for(const x of [-1.5,-.7,.2,1.0])k.turn(M('wicker',0xc8b48a),[[.105,-.015],[.112,0],[.105,.015]],x,.80+.03*max(0,x),.12,{n:9,rz:PI/2});slack(k,M('wicker',0xc8b48a),[2.55,.88,0],[1.9,.52,.62],.10,.012,7)}
 },{rz:-Math.atan(.205)+.02,rx:.035})
 // What lies about: a winch at the door, crab pots, a tin of varnish with the brush across it, two buckets.
 k.in(X1+.35,F+.02,1.62,()=>{k.box(bolt,0,.14,0,.30,.28,.05);k.box(bolt,0,.14,.24,.30,.28,.05);k.rod(iron(0x5d3a2a,{wear:.9}),[0,.18,-.04],[0,.18,.28],.085,.085,10);k.rod(bolt,[0,.18,.28],[.02,.18,.42],.014,.014,5);k.rod(bolt,[.02,.18,.40],[.20,.36,.40],.014,.014,5)})
 k.in(-3.9,.12,W+.55,()=>{for(const [x,y,z,s] of k.low?[[0,0,0,1]]:[[0,0,0,1],[.62,0,.05,.9],[.25,.34,.02,.92]])k.in(x,y,z,()=>{for(const a of [0,.17,.34])k.turn(M('wicker',0x8a7350),[[.29-.05*(a/.34),a-.008],[.295-.05*(a/.34),a+.008]],0,0,0,{n:12});for(let i=0;i<(k.low?5:14);i++){const a=i*2*PI/(k.low?5:14);k.rod(M('wicker',0x9a8058),[.29*cos(a),0,.29*sin(a)],[.24*cos(a),.34,.24*sin(a)],.007,.007,3)}},{s})})
 if(!k.low){k.turn(M('zinc',0x8f9694,{rough:.5,metal:.5}),[[.055,0],[.055,.14],[.058,.145],[.050,.145],[.048,.12],[0,.12]],1.75,.13,1.35,{n:12});k.rod(M('oak',0xb98a50),[1.68,.285,1.33],[1.90,.295,1.40],.010,.008,5);k.turn(painted(0x3f6f8c,{wear:.8}),[[.12,0],[.15,.26],[.155,.265],[.145,.265],[.12,.03],[0,.03]],2.15,.13,1.52,{n:14});coil(k,M('wicker',0xb49a6c),2.75,.12,1.45,.24,.016,4,[[2.45,.13,1.75],[2.2,.13,1.95]])}
 // A gull on the ridge, and a mast with the pennant of the club that nobody took in.
 k.rod(painted(0xe9e2d2,{wear:.7}),[X0+.35,E+.5,0],[X0+.32,8.35,0],.050,.026,8);k.ball(painted(0xb98a3a),X0+.32,8.38,0,.05,8);k.skin(M('canvas',0x2b4f6b,{rough:.9,wear:.4}),k.low?4:10,k.low?1:3,(u,v)=>[X0+.32-1.55*u,8.18-.50*(v-.5)*(1-u)-.25-.34*u*u,.14*sin(u*6)*u],{t:.004});k.skin(M('canvas',0xe9e2d2,{rough:.9,wear:.4}),k.low?4:10,1,(u,v)=>[X0+.32-1.48*u,8.18-.16*(v-.5)*(1-u)-.25-.34*u*u,.14*sin(u*6)*u],{t:.012})
 if(!k.low)k.in(-.4,R_+.13,0,()=>{const w=M('stone',0xe6e6e2,{wear:0}),q=M('stone',0x8d9499,{wear:0});k.ball(w,0,.14,0,[.16,.075,.07],10);k.ball(q,-.05,.165,0,[.17,.05,.075],9);k.ball(w,.13,.235,0,[.055,.048,.042],8);k.rod(M('stone',0xc9472e,{wear:0}),[.175,.23,0],[.235,.215,0],.012,.004,5);for(const s of [-1,1])k.rod(M('stone',0xc9472e,{wear:0}),[0,.08,s*.025],[.005,0,s*.03],.006,.006,4)},{ry:.7})
 // Bottlebrush by the butt: red brushes at the ends of stiff shoots, more on the sunny side.
 const bush=(x:number,z:number,h:number,n:number)=>{for(let i=0;i<5;i++){const a=i*1.3+x;limb(k,M('bark',0x6b5a48,{wear:0}),[[x+.05*cos(a),0,z+.05*sin(a)],[x+.25*cos(a),h*.45,z+.20*sin(a)],[x+.42*cos(a),h*.85,z+.34*sin(a)]],.03,.010,5)}
  for(let i=0;i<(l.low?n*.3:n);i++){const t=(i+.5)/n,a=i*2.39996,y=h*(.28+.72*Math.sqrt(1-t*.96)),q=(.30+.52*Math.sqrt(t))*(1-.25*(y/h)),d:P3=[cos(a)*.7,.7+.4*r(),sin(a)*.7],p:P3=[x+q*cos(a),y-.12,z+q*.8*sin(a)];l.twig('oliveS',...p,d,(l.low?1.6:1.02)*(.8+.4*r()),r()*PI,{ao:.55+.45*(y/h),sway:.3,wide:.7,n:[cos(a)*.6,.6,sin(a)*.6],tint:new T.Color(.86,1.02,.66).multiplyScalar(.8+.3*r())})
   if(i%4===1&&y>h*.4){const L=.15+.06*r(),c=[0xb81c1f,0xa01619,0xc42c24][i%3],e:P3=[p[0]+d[0]*.24,p[1]+d[1]*.24,p[2]+d[2]*.24];k.in(e[0],e[1],e[2],()=>k.ball(M('canvas',c,{rough:1,wear:0}),0,L*.5,0,[.030,L*.5,.030],k.low?4:7),{rz:-d[0]*.8,rx:d[2]*.8});l.tuft('lavenders',e[0],e[1]-.02,e[2],.13,L*1.25,3,{bloom:true,tint:C(c).multiplyScalar(1.3),sway:.4,n:[cos(a)*.5,.6,sin(a)*.5]})}}}
 bush(X0-.42,W-.95,2.15,280);bush(-1.95,W+.42,.95,90)
 const ring=(t:number):P2=>{const a=2*PI*t,s=sin(a);return [-.05+5.85*cos(a),2.62*Math.sign(s)*abs(s)**.75]};tuftsAlong(g,'dune',k.low?12:46,ring,.42,.40,{gap:.45,tint:C(0xd8d2a8)});tuftsAlong(g,'grass',k.low?8:26,t=>{const [x,z]=ring(t+.013);return [x*.97,z*.95]},.30,.24,{gap:.5,tint:C(0xb9c08a)})
}
export const sydney:readonly Isle[]=[
 {name:'The fig tree',feet:[[0,0,4.1,4]],build:figTree},
 {name:'The boat shed',out:true,feet:[[-3.4,0,3.0,6],[-.4,0,2.9,6],[2.6,0,2.6,3],[4.9,.2,1.9,2]],build:shed}
]

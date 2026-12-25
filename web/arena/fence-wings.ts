// The wings that every show has besides the one of its own: slats, a closed board, a steel
// frame one sees through, a ladder of aluminium, a trunk with a rail, a pier with a stepped
// wall, a lattice with a rose, a hoop, a hurdle, rays, or nothing but a strut. They are cut
// differently in each place, falling, rising, stepped or bowed, and none is higher than its
// upright on the side of the jump. Frame as in fences-parts.ts.
import * as T from 'three'
import {iron,M,painted,type Mat,type P2} from './fences-craft'
import {arc,course,cos,feet,max,min,PI,round,sin,steel,type Job} from './fences-parts'
import {across,begins,masonry,patch,type Tones} from './fence-posts'
import type {Make,Wing} from './fence-style'
export type Hang=Job&{make:Make,tones:Tones,seed:number}
const bolt=(j:Hang,x:number,y:number,z:number)=>j.k.in(x,y,z,()=>j.k.turn(steel,[[.012,0],[.012,.004],[.007,.009],[0,.010]],0,0,0,{n:6}),{rx:PI/2})
const raw=(c=0xa88c66)=>M('wood',c,{rough:.85,wear:.6})
// The way the top of a wing runs, from the upright outwards: u from 0 to 1.
const crests:((u:number,s:number)=>number)[]=[u=>1-.46*u**1.4,u=>1-.10*u-.34*Math.sqrt(u),u=>.62+.30*sin(PI*min(1,.18+u*.92)),(u,s)=>u<.34?1:u<.70?.80:.58-.04*(s%2),u=>.70+.22*cos(u*PI*1.5),u=>.94-.62*u]
// Where the outline goes down in steps the saw goes in twice, everywhere else it is a curve.
const sawn=(j:Hang,n:number)=>(j.site*3+j.seed)%crests.length===3?[0,.17,.338,.341,.52,.698,.701,1]:Array.from({length:n+1},(_,i)=>i/n)
const crest=(j:Hang,soft=false)=>{const n=(j.site*3+j.seed)%crests.length,f=crests[soft&&n===3?1:n],top=j.H-.10;return (u:number)=>.10+(top-.10)*f(u,j.seed)}
// A leg behind that runs back into the sand, and a shoe on it.
const stay=(j:Hang,x:number,y:number,m:Mat)=>j.k.in(x,0,0,()=>across(j.k,0,()=>{j.k.beam(m,[-.36,.03],[-.02,y],0,.045,.030);j.k.box(m,-.36,.022,0,.13,.036,.07)}))
export const wings:Partial<Record<Wing,(j:Hang)=>void>>={
 // Pales of one width, one of them renewed and not painted yet.
 s(j){const {k,make,tones:[A,B,C],seed,site}=j,x0=begins[make]+.01,x1=1.14,n=k.low?6:7+site%2,w=(x1-x0)/n,at=crest(j),m=painted(A,{wear:.65}),p=painted(B,{wear:.6}),tip=painted(C,{wear:.5}),kind=(site+seed)%4,odd=(seed*5+3)%n
  for(let i=0;i<n;i++){const a=x0+i*w+.012,b=x0+(i+1)*w-.012,c=(a+b)/2,u=(c-x0)/(x1-x0),y=at(u)+(k.r()-.5)*.012,e=(b-a)*.5,head:P2[]=kind===0?[[b,y-.055],[c,y],[a,y-.055]]:kind===1?arc(c,y-e,e,e,0,PI,k.low?4:7):kind===2?[[b,y-.02],[a,y+.02]]:[[b,y-.05],[b-e*.55,y-.035],[c,y],[a+e*.55,y-.035],[a,y-.05]],s=i===odd&&seed%2===0?raw():(kind+seed)%3===0?i%2?p:m:m;k.in(0,0,.012+(k.r()-.5)*.003,()=>{k.cut(s,[[a,.075+.012*k.r()],[b,.075+.012*k.r()],...head],0,.024,{b:.004});if(kind!==2&&s!==p)k.cut(tip,kind===1?[[a,y-e-.03],[b,y-e-.03],...head]:[[a,y-.085],[b,y-.085],...head],0,.026,{b:.003})},{rz:(k.r()-.5)*.010});for(const v of [.24,.24+(at(1)-.30)*.72])if(!k.low)bolt(j,c,v,.026)}
  for(const v of [.24,.24+(at(1)-.30)*.72])k.box(m,(x0+x1)/2-.03,v,-.016,x1-x0+.05,.075,.030);stay(j,x1-.12,at(1)*.8,m);k.box(m,x1-.12,.045,.02,.075,.075,.62,{b:.010})},
 // One sheet, sawn to a line, a frame round it and a figure of the place on it.
 b(j){const {k,make,tones:[A,B,C],seed,site}=j,x0=begins[make]+.008,x1=1.15,at=crest(j),N=k.low?8:16,m=painted(A,{wear:.55}),l=painted(B,{wear:.5}),c=painted(C,{wear:.5}),top=sawn(j,N).reverse().map((u):P2=>[x0+(x1-x0)*u,at(u)-.02]),o:P2[]=[[x0,.10],[x1,.10],...top]
  k.cut(m,o,0,.026,{b:.004});k.bar(l,o,.0,.034,.052,true);const cx=(x0+x1)/2,W=x1-x0-.10,f=(site*7+seed)%6,cy=.10+(at(.5)-.12)*.47,z=.0142,both=(fn:()=>void)=>{fn();if(!k.low)k.in(0,0,0,()=>k.in(-2*cx,0,0,fn),{ry:PI})}
  // Laid on in a second sheet, front and back.
  both(()=>{const top_=(x:number)=>at((x-x0)/(x1-x0))-.055
   if(f===0){const R=min(W*.36,cy-.17);patchRing(j,c,cx,cy,R*.62,R,z);patch(k,l,arc(cx,cy,R*.42,R*.42,0,2*PI,18).slice(0,-1),z)}
   else if(f===1)for(let i=0;i<3;i++){const y=.20+i*(cy*.62),d=.17;patch(k,i%2?c:l,[[x0+.05,y],[cx,y+d],[cx,y+d+.115],[x0+.05,y+.115]].map(([x,y]):P2=>[x,min(y,top_(x))]),z);patch(k,i%2?c:l,[[cx,y+d],[x1-.05,y],[x1-.05,y+.115],[cx,y+d+.115]].map(([x,y]):P2=>[x,min(y,top_(x))]),z)}
   else if(f===2){for(let i=0;i<9;i++){const a=.12+i*(PI*.5-.1)/8,b=a+.09,q=(t:number):P2=>{let r=1.5;for(;r>.3;r-=.02){const x=x0+.045+r*cos(t),y=.145+r*sin(t);if(x<x1-.045&&y<top_(x))break}return [x0+.045+r*cos(t),.145+r*sin(t)]};patch(k,i%2?c:l,[[x0+.045+.17*cos(a),.145+.17*sin(a)],q(a),q(b),[x0+.045+.17*cos(b),.145+.17*sin(b)]],z)}}
   else if(f===3){const s=W/4;for(let i=0;i<4;i++)for(let n=0;n<9;n++)if((i+n)%2){const a=x0+.05+i*s,y=.145+n*s*.8,e=min(y+s*.8,min(top_(a),top_(a+s)));if(e>y+.02)patch(k,l,[[a,y],[a+s,y],[a+s,e],[a,e]],z)}}
   else if(f===4)for(let i=0;i<4;i++){const a=x0+.06+i*W/4,b=a+W/4-.045;patch(k,i%2?c:l,[[a,.15],[b,.15],[b,top_(b)],[a,top_(a)]],z)}
   else{const h=min(.36,cy-.16),w=W*.40;patch(k,l,[[cx,cy-h],[cx+w,cy],[cx,cy+h],[cx-w,cy]],z);patch(k,c,[[cx,cy-h*.66],[cx+w*.66,cy],[cx,cy+h*.66],[cx-w*.66,cy]],z+.0008)}})
  feet(k,raw(0x6b5a48),[x0+.10,x1-.10],.70,.085,.075);for(const x of [x0+.10,x1-.10])k.box(raw(0x7a6750),x,at((x-x0)/(x1-x0))*.42,-.034,.06,at((x-x0)/(x1-x0))*.74,.036)},
 // Tube bent on a former. One looks through it at the grass behind.
 f(j){const {k,make,tones:[A,,C],seed,site}=j,x0=begins[make]+.03,x1=1.12,at=crest(j,true),m=iron(A,{rough:.35,wear:.55}),q=(site+seed)%3,N=k.low?6:12,ya=at(0),yb=at(1),r=.09,frame:P2[]=[[x0,.10],[x0,ya-r],...arc(x0+r,ya-r,r,r,PI,PI/2,4),...Array.from({length:N-1},(_,i):P2=>[x0+r+(x1-x0-2*r)*(i+1)/N,at((r+(x1-x0-2*r)*(i+1)/N)/(x1-x0))]),...arc(x1-r,yb-r,r,r,PI/2,0,4),[x1,.10]]
  k.bar(m,frame,0,.042,0);for(const y of [.16,.62*yb])k.rod(m,[x0,y,0],[x1,y,0],.014,.014,7)
  if(q===0)for(let i=1;i<8;i++){const x=x0+i*(x1-x0)/8;k.rod(m,[x,.16,0],[x,at(i/8)-.01,0],.0075,.0075,5)}
  else if(q===1){for(let i=0;i<5;i++){const y=.62*yb+(i+1)*.105;if(y<ya-.05){let x=x1;while(x>x0+.1&&at((x-x0)/(x1-x0))<y+.03)x-=.03;k.rod(m,[x0,y,0],[x,y,0],.008,.008,5)}}k.beam(m,[x0,.16],[x1,.62*yb],0,.016,.016)}
  else for(const e of [-1,1])for(let i=0;i<4;i++){const s=(x1-x0)/4;k.beam(m,[x0+s*(e>0?i:i+1),.16],[x0+s*(e>0?i+1:i),.62*yb],.004*e,.010,.010)}
  // A number of slats in the lower field, or a sheet with holes, keeps the wind off.
  if(q)k.box(M('zinc',C,{rough:.45,metal:.2,wear:.6}),(x0+x1)/2,.29,-.012,x1-x0-.05,.20,.004,{b:0});for(const x of [x0,x1]){k.rod(m,[x,.024,-.36],[x,.024,.36],.021,.021,8);for(const e of [-1,1])k.ball(M('rust',0x1b1a19,{rough:.95}),x,.026,e*.36,.026,7);k.box(m,x,.07,0,.05,.09,.05)}},
 // Two tubes and rungs, half of it covered with sheeting that is laced on.
 a(j){const {k,tones:[A,B],seed}=j,m=M('zinc',0xc3c9cb,{rough:.35,metal:.85,wear:.45}),x0=.255,x1=.66,T=j.H-.22;for(const x of [x0,x1]){k.box(m,x,T/2+.03,0,.045,T-.02,.045,{b:.006});k.box(M('rust',0x1b1a19,{rough:.95}),x,T+.026,0,.043,.014,.043,{b:0})}
  for(let i=0;i<6;i++)k.rod(m,[x0,.18+i*(T-.24)/5,0],[x1,.18+i*(T-.24)/5,0],.014,.014,7);const c=M('canvas',A,{rough:.55,wear:.45}),e=M('canvas',B,{rough:.55,wear:.4}),y0=.20,y1=.20+(T-.24)*.6;for(const s of k.low?[1]:[1,-1])k.skin(c,5,5,(u,v)=>[s>0?x0-.02+(x1-x0+.04)*u:x1+.02-(x1-x0+.04)*u,y0+(y1-y0)*v,s*(.030+.006*sin(PI*u)*sin(v*9+seed))],{t:.001,back:false,scale:[.45,.7]})
  k.skin(e,5,1,(u,v)=>[x0-.02+(x1-x0+.04)*u,y0+(y1-y0)*(.62+.16*v)-.05*u,.0325+.006*sin(PI*u)*sin((.62+.16*v)*9+seed)],{t:.001,back:false,scale:[.45,.1]});for(let i=0;i<6;i++)for(const x of [x0-.012,x1+.012])k.ball(steel,x,y0+(y1-y0)*(i+.5)/6,.034,.006,5)
  k.box(m,(x0+x1)/2+.02,.032,0,x1-x0+.10,.05,.05,{b:.006});for(const x of [x0,x1])k.box(m,x,.030,0,.05,.045,.62,{b:.006});k.beam(m,[x1+.30,.02],[x1,.58],0,.035,.030);k.box(m,x1+.30,.018,0,.13,.030,.10,{b:.004})},
 // Two rails of larch let into the trunk, a second post that is only a stake.
 t(j){const {k,l,H,seed}=j,b=M('bark',0x96795c,{rough:.95,wear:.05}),h=M('oak',0xd9b480,{rough:.8,wear:.3}),x1=1.04,y=[.38,.72,min(1.02,H-.42)];k.rod(b,[x1,.0,-.02],[x1+.03,y[2]+.20,-.03],.058,.050,9);k.in(x1+.03,y[2]+.20,-.03,()=>k.turn(h,[[.050,0],[0,.012]],0,0,0,{n:9}));y.forEach((v,i)=>{if(i===1&&seed%2)return;const e=x1+.07+.05*(i%2),w=v-.05+.09*((seed+i)%3===0?1:0);k.rod(b,[.28,v,.03],[e,w,.045],.044,.034,8);k.in(e,w,.045,()=>k.turn(h,[[.034,-.002],[.034,.002],[0,.003]],0,0,0,{n:8,rz:-PI/2}))});k.beam(b,[.34,.10],[x1-.02,y[1]+.02],-.055,.060,.055);k.rod(b,[x1,.05,-.34],[x1,.05,.34],.048,.042,8)
  for(const [y_,s] of [[y[0],1],[y[2],-1]] as const)k.in(x1+.01,y_-.02,.01,()=>{for(let i=0;i<3;i++)k.turn(M('reed',0xb59a63,{rough:.9}),[[.062,-.008],[.068,0],[.062,.008]],0,.018*i,0,{n:9,rz:.15*s})});l.tuft('fern',.62,0,.10,.42,.34,4);l.tuft('grass',.90,0,.18,.3,.26,3)},
 // The wall goes on beyond the pier in two steps, and then stops.
 p(j){const {k,l,H,site,seed}=j,[m,cap]=masonry(site),h=[min(.88,H*.52),min(.54,H*.32)],x=[.345,.345+.40+.06*(seed%3),1.14];for(let i=0;i<2;i++){const n=k.low?2:max(2,round(h[i]/.20));for(let r=0;r<n;r++)course(k,m,x[i],x[i+1],r*(h[i]-.05)/n+.004,(r+1)*(h[i]-.05)/n+.004,-.01,.20-.012*r,k.low?1:2,r%2?.5:.08*i);k.box(cap,(x[i]+x[i+1])/2+(i?.006:0),h[i]-.022,-.01,x[i+1]-x[i]+.03,.052,.26,{b:.014,rz:i?-.012:0})}
  if(seed%2)l.tuft('grass',.92,0,.16,.36,.24,3);else{l.skin('ivy',k.low?14:34,.11,(a,b)=>({p:[x[1]-.06+.34*a*(1-.3*b),.05+(h[1]-.06)*b,.10],n:[0,.25,1]}));l.trail('ivy',x[1]+.10,h[1]+.02,.05,.10,.10,.24,5,{arc:[-1,1]})}},
 // Laths crossed on a frame. What climbs it was planted for the week in a box at its foot.
 l(j){const {k,l,make,tones:[A,B],seed,site}=j,x0=begins[make]+.02,x1=1.12,T=j.H-.24-.10*(seed%2),m=painted(seed%2?B:A,{wear:.6}),s=k.low?.24:.155;for(const x of [x0+.02,x1-.02])k.box(m,x,(T+.06)/2,0,.045,T-.06,.045);k.box(m,(x0+x1)/2,T,0,x1-x0,.045,.050);k.box(m,(x0+x1)/2,.33,0,x1-x0-.04,.040,.040);const y0=.34,y1=T-.02,W=x1-x0-.05;for(const e of [-1,1])for(let c=-(y1-y0);c<W;c+=s){const a=max(0,c),b=min(W,c+(y1-y0));if(b-a<.05)continue;const p=(u:number):P2=>[e>0?x0+.025+u:x1-.025-u,y0+(u-c)];k.beam(m,p(a),p(b),e*.007,.020,.012,0)}
  k.box(painted(A,{wear:.6}),(x0+x1)/2,.165,.03,x1-x0+.02,.25,.26,{b:.010});k.box(M('soil',0x4a3626),(x0+x1)/2,.285,.03,x1-x0-.04,.02,.21,{b:0});for(const x of [x0+.06,x1-.06])k.box(m,x,.022,.03,.06,.044,.34);const pink=[0xe58aa0,0xf4e6d8,0xd8506a,0xf2c49a][(site+seed)%4],tint=l_(pink);l.skin('ivy',k.low?26:62,.115,(a,b)=>{const y=b*b*1.05,x=x0+.10+(x1-x0-.14)*(a*(1-.55*y)+.30*y*sin(y*5+seed));return {p:[x,.30+min(T-.24,y*(T-.30)),.028],n:[(a-.5)*.6,.25,1]}});l.skin('roses',k.low?8:20,.10,(a,b)=>({p:[x0+.12+(x1-x0-.24)*(a*(1-.4*b)+.24*b),.42+b*b*(T-.62),.052],n:[(a-.5)*.6,.3,1]}),{bloom:true,tint});l.dome(['geranium','lavender','box'][(site+seed)%3] as 'box',[(x0+x1)/2,.29,.05],[.40,.13,.13],k.low?16:34,.13)},
 // A strut in the line of the fence, and the horses see the whole ring beside it.
 n(j){const {k,make,tones:[A,B],seed}=j,x0=begins[make]-.02,m=make==='a'||make==='t'?iron(A,{wear:.6}):seed%2?raw():painted(B,{wear:.65});k.beam(m,[1.02,.05],[x0,.98],0,.052,.036);k.beam(m,[.66,.06],[x0,.46],.0,.040,.032);k.box(m,(x0+1.08)/2,.040,0,1.08-x0+.06,.060,.080,{b:.010});k.box(m,1.03,.035,0,.085,.055,.46,{b:.010});for(const [x,y] of [[1.0,.075],[x0+.03,.95],[x0+.03,.44]] as const)bolt(j,x,y,.022)},
 // A ring from the rolling mill, a disc hung in it off the middle.
 h(j){const {k,make,tones:[A,B,C],seed}=j,x0=begins[make],R=min(.43,(1.15-x0)/2-.01),cx=x0+R+.015,cy=j.H-R-.16-.10*(seed%2),m=iron(A,{rough:.32,wear:.5}),n=k.low?14:30;k.bar(m,arc(cx,cy,R,R,0,2*PI,n).slice(0,-1),0,.040,.050,true);const e=.17*(seed%2?1:-1),r=R*.60;k.bar(m,arc(cx+e*.6,cy-.06,r,r,0,2*PI,k.low?12:22).slice(0,-1),0,.020,.030,true);k.cut(painted(B,{rough:.35,wear:.5}),arc(cx+e*.6,cy-.06,r-.01,r-.01,PI+.5,2*PI+.5,k.low?8:16),0,.012,{b:0});k.cut(painted(C,{rough:.35,wear:.5}),arc(cx+e*.6,cy-.06,r*.42,r*.42,0,2*PI,k.low?8:16).slice(0,-1),.004,.022,{b:.003})
  for(let i=0;i<3;i++){const a=.6+i*2.05;k.beam(m,[cx+e*.6+r*cos(a),cy-.06+r*sin(a)],[cx+R*cos(a+.1),cy+R*sin(a+.1)],0,.014,.022,0)}for(const s of [-1,1])k.beam(m,[cx+s*.27,.05],[cx+s*R*.50,cy-R*.86],0,.040,.040);k.box(m,cx,.040,0,.70,.050,.070,{b:.008});for(const s of [-1,1])k.box(m,cx+s*.27,.030,0,.075,.046,.72,{b:.010});k.beam(m,[x0-.04,cy],[cx-R+.02,cy],0,.040,.030)},
 // Willow woven green round seven stakes. It has dried grey since.
 w(j){const {k,l,make,seed,H}=j,x0=begins[make]+.01,x1=1.14,at=crest(j),w=M('wicker',0xa58a62,{rough:.9,wear:.3,turn:false}),n=7,y=(u:number)=>min(H-.30,at(u)*.86);for(let i=0;i<n;i++){const u=i/(n-1),x=x0+.03+(x1-x0-.06)*u;k.rod(M('bark',0x8d7a62,{rough:.95}),[x,0,0],[x+.012*sin(i*4),y(u)+.05+.07*((i*5+seed)%3),.006*cos(i*3)],.015,.011,6)}
  const rows=k.low?5:11;for(let i=0;i<rows;i++){const a=i/rows,b=(i+1.12)/rows,s=i%2?1:-1;k.skin(w,k.low?12:24,1,(u,v)=>{const Y=y(u)-.05;return [x0+(x1-x0)*u,.05+Y*(a+(b-a)*v),s*.016*sin(u*(n-1)*PI)+.010*sin(PI*v)*1]},{t:.012,scale:[x1-x0,Y_(rows,H)]})}
  for(let i=0;i<(k.low?3:9);i++){const u=.06+.88*((i*.618+seed*.3)%1),x=x0+(x1-x0)*u;k.rod(M('bark',0x9a8566,{rough:.95}),[x,y(u)-.02,0],[x+.10*(k.r()-.5),y(u)+.05+.09*k.r(),.05*(k.r()-.5)],.006,.002,3)}stay(j,x1-.14,.62,raw());stay(j,x0+.14,.62,raw());l.tuft('dune',.86,0,.12,.3,.24,3)},
 // Boards that run out from one point, each a little shorter than a steady hand would cut it.
 r(j){const {k,make,tones:[A,B,C],seed}=j,x0=begins[make]+.02,ox=x0+.04,oy=.16,n=k.low?5:7,m=painted(A,{wear:.6}),l=painted(B,{wear:.55});for(let i=0;i<n;i++){const a=.10+(PI*.5-.12)*i/(n-1),L=min((1.13-ox)/max(.05,cos(a)),(j.H-.16-oy)/max(.05,sin(a)),1.22)*(i%2?.93:.99),w0=.030,w1=.036+.052*L,c=cos(a),s=sin(a),P=(u:number,v:number):P2=>[max(x0-.03,ox+u*c-v*s),oy+u*s+v*c];k.cut((i+seed)%2?l:m,[P(.10,-w0),P(L,-w1),P(L+.05,0),P(L,w1),P(.10,w0)],.010*(i%2),.022,{b:.004});if(!k.low)bolt(j,...P(L*.58,0),.010*(i%2)+.012)}
  const R=.62;k.bar(painted(C,{wear:.5}),arc(ox,oy,R,R,.06,PI*.5-.02,k.low?6:12),-.020,.050,.022);k.cut(painted(C,{wear:.5}),[[ox-.05,oy-.07],...arc(ox,oy,.15,.15,-.42,PI*.5+.25,k.low?5:9)],.024,.028,{b:.004});k.box(m,(x0+1.10)/2,.050,0,1.10-x0,.070,.060,{b:.010});for(const x of [x0+.06,1.02])k.box(m,x,.032,0,.080,.052,.68,{b:.010});stay(j,x0+.5,.56,m)}
}
const Y_=(rows:number,H:number)=>H/rows
const l_=(c:number)=>new T.Color(c)
const patchRing=({k}:Hang,m:Mat,x:number,y:number,r:number,R:number,z:number)=>{const n=k.low?12:26,pos:number[]=[],nor:number[]=[],idx:number[]=[];for(let i=0;i<=n;i++){const a=2*PI*i/n;pos.push(x+r*cos(a),y+r*sin(a),z,x+R*cos(a),y+R*sin(a),z);nor.push(0,0,1,0,0,1);if(i<n){const b=2*i;idx.push(b,b+1,b+3,b,b+3,b+2)}}k.raw(m,pos,nor,idx)}

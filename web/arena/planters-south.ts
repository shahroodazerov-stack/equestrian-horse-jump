// What a wholesale market in the south sells for a show, and no nursery in the north: sunflowers cut that morning, croton with yellow leaves as
// long as a hand, a philodendron with leaves like open fingers, silver threads that hang down before a carton, a column of cactus.
// Read off photographs of the fences on Campo Marte, 2023 to 2026.
import * as T from 'three'
import {Craft,M,painted,type P3} from './fences-craft'
import type {Leaves} from './planters-leaves'
import type {G} from './planters'
import {inside} from './planters-trees'
const {PI,sin,cos,max,min,round,sqrt,hypot,floor}=Math
const C=(r:number,g:number,b:number)=>new T.Color(r,g,b),tone=new T.Color()
const gold=[C(.99,.58,.018),C(.97,.47,.022),C(1.02,.69,.05)],seed=C(.115,.046,.016)
// One flower: rays in two rows, the outer one bent back, and a dark cushion of seeds that stands out of them.
export function sunflower(l:Leaves,x:number,y:number,z:number,R:number,n:P3,ao=1){
 const r=l.r,d=hypot(...n)||1,[a,b,c]=n.map(v=>v/d),t=tone.copy(gold[(r()*3)|0]).multiplyScalar(.86+.22*r()).clone(),o={sway:.34,which:2}
 l.bloom('dahlias',x,y,z,R*1.04,n,{...o,cup:.02,tint:t,ao})
 if(!l.low&&l.fine>.3){const was=l.casts;l.casts=false;l.bloom('dahlias',x-a*R*.09,y-b*R*.09,z-c*R*.09,R*1.12,[a+.12*(r()-.5),b-.06,c+.12*(r()-.5)],{...o,cup:-.10,tint:t.clone().multiplyScalar(.80),ao:ao*.72});l.casts=was}
 l.bloom('marigolds',x+a*R*.02,y+b*R*.02,z+c*R*.02,R*.47,n,{sway:.34,cup:.42,which:0,tint:seed,ao:min(1,ao+.1)})
}
// Heads side by side over an oval of `a` by `b`, none in another, those at the rim lower and leaning out. `put` draws one.
export function heads(l:Leaves,x:number,y:number,z:number,a:number,b:number,h:number,R:number,much:number,put:(x:number,y:number,z:number,R:number,n:P3,ao:number)=>void){
 const r=l.r,set:[number,number,number][]=[],want=max(3,round(much*PI*a*b/(PI*R*R)))
 for(let i=0;i<want*9&&set.length<want;i++){
  const t=sqrt(r()),g=r()*6.2832,u=t*cos(g),w=t*sin(g),s=R*(.80+.36*r()),X=u*a,Z=w*b
  if(set.some(([e,f,q])=>hypot(e-X,f-Z)<(q+s)*.80))continue
  set.push([X,Z,s]);put(x+X,y+h*(1-.62*t*t)+.045*(r()-.5),z+Z,s,[u*.95+.5*(r()-.5),.62+.4*r(),w*.95+.22+.45*(r()-.5)],.78+.24*(1-t*t))
 }
}
// Croton: a few woody stems, on them leaves as long as a hand, green with yellow veins below and all yellow on top.
export function croton({k,l,r}:G,x:number,y:number,z:number,h:number,R:number,red=0){
 const wood=M('bark',0x6c6048,{wear:.05}),m=k.low?3:5,n=l.low?7:l.fine<.3?8:l.fine<.6?14:19
 for(let j=0;j<m;j++){
  const a=j*2.39996+.6*r(),q=j?R*(.28+.34*r()):.02,H=h*(j?.62+.34*r():1),X=x+q*cos(a),Z=z+q*sin(a);k.rod(wood,[x+.03*cos(a),y-.02,z+.03*sin(a)],[X,y+H*.90,Z],.009,.006,k.low?3:5)
  for(let i=0;i<n;i++){
   const t=(i+.5*r())/n,u=.30+.68*t**.8,b=i*2.39996+a,f=.80+.38*r(),young=min(1,max(0,t*1.35-.25+.5*(r()-.4))),px=x+.03*cos(a)+(X-x-.03*cos(a))*u,pz=z+.03*sin(a)+(Z-z-.03*sin(a))*u
   l.folded(young>.45||r()<.4?'hosta':'bigleaf',px,y+H*u*.92,pz,b,.38+.95*t+.3*(r()-.5),(.150+.070*r())*(1.12-.30*t),.056+.020*r(),.75+.5*r(),.34,{ao:min(1,.42+.60*u),sway:.30*u,
    tint:red>r()?C(3.0*f,.22*f,.30*f):young>.45?C((1.20+.35*young)*f,(.86+.10*young)*f,(.34-.16*young)*f):C(1.05*f,1.05*f,.62*f)})
  }
 }
}
// A philodendron a metre wide: each leaf on a stalk of its own, cut into fingers down to the rib.
export function fingers({k,l,r}:G,x:number,y:number,z:number,s:number,n:number){
 const stem=M('glaze',0x55753a,{rough:.6,wear:0});k.ball(inside,x,y+.14*s,z,[.10*s,.16*s,.10*s],k.low?5:8)
 for(let i=0;i<n;i++){
  const t=(i+.5)/n,a=i*2.39996+.6*r(),up=1.30-.95*t+.2*(r()-.5),L=s*(.34+.24*r())*(1.05-.25*t),e:P3=[x+L*cos(up)*cos(a),y+.05+L*sin(up),z+L*cos(up)*sin(a)],f=.74+.36*r();k.rod(stem,[x+.02*cos(a),y,z+.02*sin(a)],e,.0065*s,.0045*s,k.low?3:4)
  l.plume(e[0],e[1],e[2],s*(.32+.10*r()),s*(.165+.03*r()),PI/2-a,.55-.75*t+.3*(r()-.5),1.0+.5*r(),l.fine<.3?4:6,s*.052,{ao:min(1,.95-.35*t),sway:.35,tint:l.low?C(.30*f,.44*f,.20*f):C(.92*f,.80*f,.60*f)})
 }
}
// Silver threads, as thick as a rope where they lie on each other, from the rim down to the grass. `a`, `b` are half the carton.
export function threads(l:Leaves,x:number,y:number,z:number,a:number,b:number,drop:number,n:number){
 const r=l.r,round_=2*(a+b)*2
 for(let i=0;i<n;i++){
  let s=(i+.8*r())/n*round_,X=0,Z=0,yaw=0;if(s<2*a){X=s-a;Z=b;yaw=0}else if((s-=2*a)<2*b){X=a;Z=b-s;yaw=PI/2}else if((s-=2*b)<2*a){X=a-s;Z=-b;yaw=PI}else{X=-a;Z=s-2*a-b;yaw=-PI/2}
  const f=.72+.52*r(),out=.035+.05*r();yaw+=.5*(r()-.5)
  l.strap(x+X*.96+.01*sin(yaw),y+.02*r(),z+Z*.96+.01*cos(yaw),drop*(1.02+.22*r()),.020+.012*r(),yaw,-1.05-.30*r()+out,.10,{ao:.52+.48*r(),sway:.16,tint:C(6.2*f,2.55*f,8.6*f)})
 }
}
// A column of cactus out of a clay pot: nine ribs, a paler edge on each, wider in the middle than at the foot.
export function column({k,r}:G,x:number,y:number,z:number,h:number,R:number){
 const skin=painted(0x4f6b3c,{rough:.75,wear:.12}),edge=painted(0x7d8d5a,{rough:.85,wear:.2}),n=k.low?6:9,on=(t:number)=>R*(.80+.26*sin(PI*min(1,.15+t*.8)))*(t>.93?sqrt(max(.02,1-((t-.93)/.075)**2)):1),lean=.03*(r()-.5)
 k.turn(skin,[0,.08,.3,.55,.8,.93,.97,1].map(t=>[on(t)*.80,t*h]),x,y,z,{n:k.low?7:12})
 for(let i=0;i<n;i++){const a=i/n*2*PI;for(let j=0;j<4;j++){const t0=j*.242,t1=(j+1)*.242,p=(t:number):P3=>[x+on(t)*.84*cos(a)+lean*t,y+t*h,z+on(t)*.84*sin(a)];k.rod(j%2?skin:edge,p(t0),p(t1),R*.17,R*.17,k.low?3:5)}}
}
// A carton as fruit comes in, brown, a slot for the hand in its long sides.
export function carton(k:Craft,x:number,z:number,w:number,d:number,h:number,paint:number){
 const card=M('plaster',paint,{rough:.95,wear:.22}),slot=M('soil',0x1c1712,{wear:0});k.box(card,x,(h-.025)/2,z,w,h+.025,d,{b:.006});k.box(M('soil',0x5d4a3a,{size:.45,rough:1,wear:0}),x,h+.002,z,w-.03,.006,d-.03,{b:0})
 for(const s of [-1,1])k.box(slot,x,h*.70,z+s*(d/2+.0015),.095,.030,.003,{b:0});return h
}
export const half=(n:number,k:Craft,l:Leaves)=>max(3,floor(n*(k.low?.5:l.fine<.3?.45:l.fine<.6?.72:1)))

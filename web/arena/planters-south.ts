// What a wholesale market in the south sells for a show, and no nursery in the north: sunflowers cut that morning, croton with yellow leaves as
// long as a hand, a philodendron with leaves like open fingers, a blue grass that hangs down before a carton, a column of cactus.
// Read off photographs of the fences on Campo Marte, 2023 to 2026.
import * as T from 'three'
import {Craft,M,painted,type P3} from './fences-craft'
import type {Leaves} from './planters-leaves'
import type {G} from './planters'
import {inside} from './planters-trees'
const {PI,sin,cos,max,min,round,sqrt,hypot,floor}=Math
const C=(r:number,g:number,b:number)=>new T.Color(r,g,b),tone=new T.Color()
const gold=[C(1.08,.63,.048),C(1.02,.49,.028),C(1.13,.71,.085)],seed=C(.30,.125,.030)
// One flower: rays in two rows that lie nearly flat, the outer one bent back and shorter by what the wind and the van did to it, orange towards
// the middle, and a brown cushion of seeds that stands out of them.
export function sunflower(l:Leaves,x:number,y:number,z:number,R:number,n:P3,ao=1){
 const r=l.r,d=hypot(...n)||1,[a,b,c]=n.map(v=>v/d),t=tone.copy(gold[(r()*3)|0]).multiplyScalar(.84+.26*r()).clone(),o={sway:.34,which:2,ring:.10,sides:l.fine>.55?8:6}
 l.bloom('dahlias',x,y,z,R*1.06,n,{...o,cup:.05,tint:t,ao})
 if(!l.low&&l.fine>.3){const was=l.casts;l.casts=false;l.bloom('dahlias',x-a*R*.10,y-b*R*.10,z-c*R*.10,R*1.16,[a+.16*(r()-.5),b-.06,c+.16*(r()-.5)],{...o,cup:0,ring:.04,tint:t.clone().multiply(tone.setRGB(.84,.74,.62)),ao:ao*.80});l.casts=was}
 l.bloom('marigolds',x+a*R*.10,y+b*R*.10,z+c*R*.10,R*.40,n,{sway:.34,cup:.30,ring:.24,which:0,tint:seed,ao:min(1,ao+.1)})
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
   const plain=young>.45&&r()<.42
   l.folded(!plain&&(young>.45||r()<.4)?'hosta':'bigleaf',px,y+H*u*.92,pz,b,.38+.95*t+.3*(r()-.5),(.150+.060*r())*(1.12-.30*t),.076+.026*r(),1.05+.6*r(),.26,{ao:min(1,.42+.60*u),sway:.30*u,
    tint:red>r()?r()<.66?C(.66*f,.095*f,.15*f):C(1.75*f,.15*f,.33*f):plain?C(5.4*f,2.55*f,.50*f):young>.45?C((1.20+.35*young)*f,(.86+.10*young)*f,(.34-.16*young)*f):C(1.25*f,1.20*f,.66*f)})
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
// A blue grass that comes over the rim in arcs as long as a hand and hangs down before the carton to the lawn, dark between the blades where they lie
// on each other. `a`, `b` are half the carton.
export function threads(l:Leaves,x:number,y:number,z:number,a:number,b:number,drop:number,n:number){
 const r=l.r,round_=2*(a+b)*2;n=round(n*1.25)
 for(let i=0;i<n;i++){
  let s=(i+.8*r())/n*round_,X=0,Z=0,yaw=0;if(s<2*a){X=s-a;Z=b;yaw=0}else if((s-=2*a)<2*b){X=a;Z=b-s;yaw=PI/2}else if((s-=2*b)<2*a){X=a-s;Z=-b;yaw=PI}else{X=-a;Z=s-2*a-b;yaw=-PI/2}
  const under=i%3===0,f=under?.40+.25*r():.70+.75*r()*r(),in_=under?.0:.03+.05*r(),R=drop*(under?1.0:1.22+.34*r());yaw+=.9*(r()-.5)
  l.folded('strap',x+X-in_*sin(yaw),y+(under?0:.012+.03*r()),z+Z-in_*cos(yaw),yaw,under?.2:.75+.5*r(),R,.016+.010*r(),under?1.75:2.35+.3*r(),.35,{joints:l.fine>.55?5:l.fine>.3?4:3,ao:under?.38:.55+.45*r(),sway:.20,tint:C(1.95*f*(1+.35*r()),.90*f,5.6*f)})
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
// A small tree of myrtle, its crown as wide as a wheel and never closed: leaves as small as a nail, one sees the sky between the shoots.
export function crown({k,l,r}:G,x:number,y:number,z:number,h:number,R:number,part:number){
 k.rod(M('bark',0x6f6049,{wear:.05}),[x,y-.02,z],[x+.03,h-R*.4,z+.01],.012,.009,6);if(!k.low)for(let j=0;j<6;j++){const a=j*2.4+r(),s=R*(.55+.25*r());k.rod(M('bark',0x6f6049,{wear:.05}),[x+.03,h-R*(.75-.1*j),z+.01],[x+.03+s*cos(a),h+R*(.1+.45*r()),z+s*sin(a)],.006,.003,3)}
 k.ball(inside,x+.03,h,z,[R*.36,R*.38,R*.36],k.low?6:9)
 const big=1/sqrt(part),n=round(230*part)
 for(let i=0;i<n;i++){
  const s=1-2*((i*.754878+.3)%1),c=sqrt(max(0,1-s*s)),a=6.28319*((i*.569840)%1)+.5*r(),lump=.10*sin(3*a+4*s)+.07*sin(5*a-7*s+1),q=R*(.34+.7*lump+.34*sqrt(r())),d:P3=[c*cos(a),s,c*sin(a)],f=(.72+.46*r())*(.86+.20*s),young=r()<.24?1.45:1
  l.twig(i%5?'bayT':'boxS',x+.03+q*d[0],h+q*s*1.04,z+q*d[2],[d[0]*.9+(r()-.5)*1.1,d[1]*.7+.25+(r()-.5)*.9,d[2]*.9+(r()-.5)*1.1],(i%5?.40+.22*r():.6+.3*r())*big,r()*PI,{out:d,ao:min(1,.50+.62*(q/R)*(.75+.25*s)),sway:.16,n:[d[0],d[1]*.9+.15,d[2]],tint:C(.92*f*young,.98*f*young,.70*f)})
 }
}
export const half=(n:number,k:Craft,l:Leaves)=>max(3,floor(n*(k.low?.5:l.fine<.3?.45:l.fine<.6?.72:1)))

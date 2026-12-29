// A weeping birch, limb by limb: a white stem that forks low, limbs that rise and bow outwards, and from their outer half the
// thin twigs that hang straight down, a metre or two of leaves, with nothing between one curtain and the next. The birches of the shared
// woods are round, and beside the double ditch at Hickstead they stood as dark balls (0001, 0006).
import {crafted} from './carved'
import {limb} from '../rail-parts'
import {M,type P3} from '../fences-craft'
import type {garden} from './hedge'
import type {Stage} from './stage'
import * as T from 'three'

const {sin,cos,PI,hypot,min,max}=Math,gold=2.39996
const black=M('bark',0x2e2a26,{rough:.95,wear:0,size:.3}),white=M('bark',0xe6e2d6,{rough:.86,wear:.05,size:.5}),grey=M('bark',0x6f6a60,{rough:.95,wear:.05,size:.6}),pale=M('bark',0xaca698,{rough:.92,wear:.05,size:.6}),thin=M('bark',0x7a6a58,{rough:.9,wear:0,size:.4})
// `stems`: where each leans (from north, clockwise as seen from above), how far its head stands off, its share of the height.
export type Birch={at:readonly [number,number],h:number,stems:readonly (readonly [number,number,number])[],wide:number,seed:number,full?:number,from?:number}
export function birches(s:Pick<Stage,'root'|'low'|'site'>,g:ReturnType<typeof garden>,list:readonly Birch[]){
 const low=s.low
 crafted(s,'Weeping birches',list[0].seed,q=>{
  for(const t of list){
   let k=0;const r=()=>{const v=sin(++k*12.9898+t.seed*78.233)*43758.5453;return v-Math.floor(v)},from=t.from??.30,[X,Z]=t.at,R=.026*t.h*(t.stems.length>1?.82:1)
   for(const [az,off,share] of t.stems){
    const H=t.h*share,bow=.10*(r()-.5),dx=sin(az),dz=cos(az),on=(u:number):P3=>{const e=off*(1.35*u-.35*u*u);const k1=.012*H*min(1,u*2.5);return [X+dx*e+dz*bow*H*sin(PI*u)+k1*sin(u*13+t.seed),H*u-.12,Z+dz*e-dx*bow*H*sin(PI*u)+k1*sin(u*9.3+t.seed*2.1)]}
    const rad=(u:number)=>R*((1-u)**.85*.92+.06)+(u<.06?R*.5*(1-u/.06)**2:0),m=low?7:12
    // The foot is grey and split, white begins above it.
    limb(q,grey,[0,.014,.030,.046].map(on),u=>rad(u*.046)*1.02,low?6:8);limb(q,pale,[.04,.058,.074,.092].map(on),u=>rad(.04+.052*u)*1.012,low?6:8);limb(q,white,Array.from({length:m+1},(_,i)=>on(.085+.915*i/m)),u=>rad(.085+.915*u)*(1+.035*sin(u*41+t.seed)+.025*sin(u*97)),low?6:8)
    // The splits run up out of the foot into the white, each to its own height, so that no line goes round the stem.
    if(!low)for(let i=0;i<13;i++){const a=i*gold+r()*.6,top=.055+.095*r()*r()+(i%4?0:.03),bot=.012+.02*r(),w=.20+.16*r();limb(q,i%3?grey:black,[0,.25,.5,.75,1].map(v=>{const u=bot+(top-bot)*v,c=on(u),e=rad(u)*(1.0-.16*(v>.8?1:0))-.0,b=a+.16*sin(v*9+i);return [c[0]+sin(b)*e*.86,c[1],c[2]+cos(b)*e*.86] as P3}),v=>rad(bot)*w*max(.12,1-v**1.6),4)}
    // Black where the bark has burst: most of it low down, and a patch in the shape of an eyebrow under every limb.
    const burst=(u:number,a:number,w:number,h:number)=>{const c=on(u),d=on(min(1,u+.02)),e=rad(u),n=[d[0]-c[0],d[1]-c[1],d[2]-c[2]],l=hypot(...n)||1,o=e*.42;limb(q,black,[-1,0,1].map(v=>[c[0]+sin(a)*o+n[0]/l*v*h,c[1]+n[1]/l*v*h,c[2]+cos(a)*o+n[2]/l*v*h] as P3),v=>e*w*(1-(2*v-1)**2*.62),5)}
    if(!low)for(let i=0;i<17;i++){const u=.05+.6*r()**1.8;burst(u,r()*6.3,.60+.10*r(),(.02+.09*r()*r())*(1.1-u))}
    const n=low?8:15
    for(let i=0;i<n;i++){
     const last=i>=n-3,u=last?.93+.07*(i-n+3)/2:from+(.92-from)*((i+.5*r())/(n-3)),a=i*gold+r()*.7+az,P=on(u),L=t.wide*(last?.42+.2*r():(.60+.5*r())*(u>.75?1.2-1.6*(u-.75):.75+.45*min(1,(u-from)/.4))),rise=(.55+.75*u+.3*r()),r0=rad(u)*.52
     // Out and up, then over: the end of every limb looks at the ground.
     const way=(w:number):P3=>{const o=L*(w-.16*w*w*w),y=L*rise*(w-.62*w*w-.20*w*w*w*w);return [P[0]+sin(a)*o,P[1]+y,P[2]+cos(a)*o]},c=low?4:6
     limb(q,i%3?thin:white,Array.from({length:c+1},(_,j)=>way(j/c)),w=>max(.006,r0*(1-w)**.8+.005),low?4:5)
     if(!low&&!last)burst(u-.012,a,.70,.05)
     // The curtains. Their ends hang free and swing a hand to each side in an ordinary summer wind.
     const p=low?4:last?5:8
     for(let j=0;j<p;j++){
      const w=(last?.05:.34)+(last?1:.68)*(j+.6*r())/p,e=way(min(1,w)),strands=low?2:4
      for(let d=0;d<strands;d++){
       if(r()>(t.full??1)*(.50+.45*w))continue
       const f=r()*6.3,off_=.10+.32*r(),x=e[0]+sin(f)*off_,z=e[2]+cos(f)*off_,len=min(e[1]-1.35,(.75+1.25*r())*(.65+.55*w)*(1.15-.35*u)*t.h/10),size=.60+.30*r(),step=.52*size*.84,N:P3=[sin(a)*.7+sin(f)*.4,.55,cos(a)*.7+cos(f)*.4],l=hypot(...N),lean:P3=[sin(a)*.10+(r()-.5)*.14,-1,cos(a)*.10+(r()-.5)*.14],own=1.9*(.72+.5*r())
       for(let y=0;y<len;y+=low?step*1.7:step){
        const v=y/len;g.l.twig(r()<.72?'birchT':'birchS',x+lean[0]*y,e[1]+.12-y,z+lean[2]*y,[lean[0]+(r()-.5)*.45,-1,lean[2]+(r()-.5)*.45],size*(low?1.7:1)*(1.04-.36*v),r()*6.3,{wide:.66,sag:0,sway:.55+2.35*v*min(1,len/1.6),ao:min(1,(.62+.38*w)*(.78+.30*v)),n:[N[0]/l,N[1]/l,N[2]/l],tint:new T.Color(own*(1.10+.12*v),own*.95,own*(1.45+.35*r()))})
       }
      }
     }
    }
   }
  }
 })
}

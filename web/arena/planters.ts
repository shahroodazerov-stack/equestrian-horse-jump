// What stands in the grass beside a fence and in the corners of a ring. Every
// place has its own vessel, its own plants and one rule for their colours.
// `x` runs along the fence, +z faces the horse that comes.
import {comeTo} from './wear'
import {strips} from './glance'
import * as T from 'three'
import {stops} from '../../content/circuit'
import {dyes} from '../flora'
import {arc,Craft,craftMaterial,gilt,iron,loadCraft,M,painted,pantiles,rect,spiral,type Mat,type P2,type P3} from './fences-craft'
import {artwork,hasArt,pic} from './fences-paint'
import {identity,type Vessel} from './identity'
import {Leaves,loadGreens,type Sprig} from './planters-leaves'
import {forest} from './forest'
import {bougain} from './isles-c-bloom'
import {closeLot,openLot,ringLot} from './planters-lot'
import {drape,foliage,hortensia,litter,recipes,type RecipeName} from './planters-near'
import {canes,grow,head,limb,pad,spruce} from './planters-trees'
const {PI,sin,cos,min,max,round,sqrt}=Math
export type Size='wing'|'bed'|'corner'
// `way` counts the boxes of a course, so that no box gets the plan of its neighbour.
export type G={k:Craft,l:Leaves,size:Size,site:number,paint:[number,number,number],d:T.Color[][],r:()=>number,way?:number}
const C=(h:number)=>new T.Color(h),leafy=M('hedge',0x4e6326,{rough:.7,wear:0}),deep=M('hedge',0x26401a,{rough:1,wear:0}),close=M('hedge',0x33501f,{rough:.8,wear:0}),wood=M('bark',0x7d6248,{wear:.1}),soil=M('soil',undefined,{wear:0}),smooth=M('plaster',0x74664f,{wear:.55,rough:.92})

// ---- what a gardener does ----
export const earth=({k}:G,x:number,y:number,z:number,rx:number,rz=rx,m=soil)=>k.turn(m,[[1,0],[.55,.018],[0,.03]],x,y,z,{n:14,s:[rx,1,rz]})
const bed=({k}:G,x:number,y:number,z:number,w:number,d:number,m=soil)=>k.box(m,x,y,z,w,.03,d,{b:0})
// Box, clipped: a dark heart that one sees between the leaves, tufts of leaves of
// real size at several depths, and here and there a shoot the shears have missed.
const cut=new T.Color(1.12,1.12,1.02)
export const shoots=({l,r}:G,n:number,at:(a:number,b:number)=>{p:P3,n:P3})=>{if(l.low)return;for(let i=0;i<n;i++){const {p,n:m}=at((i*.754877+.3)%1,(i*.569840+.6)%1),f=.95+.4*r();l.twig('boxS',p[0]-m[0]*.03,p[1]-m[1]*.03,p[2]-m[2]*.03,[m[0]*.8+(r()-.5)*.5,m[1]*.8+.55,m[2]*.8+(r()-.5)*.5],.30+.22*r(),r()*PI,{ao:.9,sway:.06,n:[m[0]*.8,m[1]*.8+.3,m[2]*.8],tint:new T.Color(f*1.08,f*1.12,f*.8)})}}
const dice=(i:number,k:number)=>{const v=sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)},shade=new T.Color()
export const coat=({l}:{l:Leaves},area:number,s:number,on:(a:number,b:number)=>{p:P3,n:P3},thick=1,lift=1,dye:P3=[1,1,1])=>{
 // The mass has the leaves painted on it. These stand out of it, most of them flat to it and lifted at
 // one end like tiles, some straight out, so that the outline is leaves and nowhere a line.
 if(l.low)s*=1.3
 for(let i=0,n=max(10,round((l.low?.95:2.2)*thick*area/(s*s*.57)));i<n;i++){
  const {p,n:m}=on((i*.754877)%1,(i*.569840)%1),k=dice(i,1),u=s*(.72+.50*dice(i,2)),y=dice(i,3),t=.90+.20*dice(i,4),out=(.35+1.3*dice(i,5)**1.6)*lift,a=6.283*dice(i,6),flat=Math.abs(m[1]),side:P3=Math.abs(m[1])<.9?[m[2],0,-m[0]]:[1,0,0],q=Math.hypot(...side)||1,X:P3=[side[0]/q,0,side[2]/q],Y:P3=[m[1]*X[2],m[2]*X[0]-m[0]*X[2],-m[1]*X[0]],c=cos(a),e=sin(a)*(.8+.2*flat)+.35*(1-flat)
  const d:P3=[m[0]*out+X[0]*c+Y[0]*e,m[1]*out+Y[1]*e,m[2]*out+X[2]*c+Y[2]*e],deep=u*(.34+.30*out*.4)-.010*k,big=y<.5
  const L=Math.hypot(...d),D:P3=[d[0]/L,d[1]/L,d[2]/L]
  l.twig(big?'boxT':'boxS',p[0]-m[0]*deep*.62-D[0]*u*.4,p[1]-m[1]*deep*.62-D[1]*u*.4,p[2]-m[2]*deep*.62-D[2]*u*.4,D,u/(big?.34:.24)*(big?1:.9),(dice(i,7)-.5)*1.3,{out:m,sway:.05,ao:(.80+.20*k)*(m[1]<-.3?.72:1),tint:shade.setRGB(t*(1.0+.20*y*k)*dye[0],t*(1.04+.06*y*k)*dye[1],t*(1.10-.18*y*k)*dye[2]),n:[m[0]*.85,m[1]*.85+.22,m[2]*.85]})
 }
}
// Where few tufts lie on it, the mass itself has the colour of leaves.
const thin=(l:Leaves)=>l.low
export const heart=(l:Leaves)=>thin(l)?leafy:deep
export const ball=(g:G,x:number,y:number,z:number,r:number,gap=1)=>{
 // Cut by eye: a little flat on one side, a dent where a twig died, never quite the ball it was last summer.
 const {k,l}=g,s0=g.r()*6.3,off=r<.4?1:.6,bump=(h:number,t:number)=>1+off*(.030*sin(t*2+s0+h*3)+.024*sin(t*3-h*5+s0*2)+.016*sin(t*5+h*8-s0))-(h>.8?.03*off:0)
 const on=(from:number)=>(a:number,b:number):{p:P3,n:P3}=>{const h=1-(1+from)*b,c=sqrt(1-h*h),t=a*2*PI,q=r*bump(h,t);return {p:[x+q*c*cos(t),y+q*h,z+q*c*sin(t)],n:[c*cos(t),h,c*sin(t)]}}
 // A ball as big as a head and shoulders, on a stem or in a pot, is cut every other week: fine leaves close to it, as
 // round as if turned, dark at the heart. The large domes of a garden have longer shoots and show them.
 const small=r<.4
 // Well under the twigs: where the shears had left a dent they sank into it, and half the ball was bald.
 k.ball(small&&!thin(l)?close:leafy,x,y,z,r*(thin(l)?.92:small?.845:.875),thin(l)?10:small?18:14)
 if(small)coat(g,12*r*r,.042+.10*r,on(.92),.95,.62,[.70,.82,.90]);else coat(g,12*r*r,min(.13,.055+.17*r)*gap,on(.92))
 shoots(g,round((small?.8:1)*(12+210*r*r)/gap),on(.55))
}
export const cone=(g:G,x:number,y:number,z:number,r:number,h:number,leaf:Sprig='box',m?:Mat)=>{
 const {k,l}=g,in_=leaf==='box'?.955:1,small=leaf==='box'&&r<.4&&!m;k.turn(m??(small&&!thin(l)?close:leafy),[[r*.90*in_,0],[r*.98*in_,.05],[r*.84*in_,h*.2],[.03*in_,h*.96*in_],[0,h*.985*in_]],x,y,z,{n:thin(l)?10:16});const s=sqrt(h*h+r*r),box=leaf==='box',on=(a:number,b:number):{p:P3,n:P3}=>{const t=1-sqrt(1-b*.98),q=r*(1-t),g=a*2*PI;return {p:[x+q*cos(g),y+.03+t*h,z+q*sin(g)],n:[cos(g)*h/s,r/s,sin(g)*h/s]}}
 if(leaf==='cypress'){for(let i=0,n=round((l.low?40:110)*r*h/.2);i<n;i++){const {p,n:m}=on((i*.754877)%1,(i*.569840)%1),f=.9+.3*g.r();l.twig('cypressT',p[0]-m[0]*.10,p[1]-.10,p[2]-m[2]*.10,[m[0]*.5,1,m[2]*.5],.62*(.8+.4*g.r()),(g.r()-.5)*2,{ao:.6+.4*g.r(),sway:.1,n:[m[0]*.9,.3,m[2]*.9],tint:new T.Color(f,f,f*.9)})};return}
 if(box){if(small)coat(g,PI*r*s,.045+.10*r,on,.85,.5,[.72,.85,.98]);else coat(g,PI*r*s,min(.14,.055+.22*r),on);shoots(g,round((small?.4:1)*(8+26*r*h)),on);return}
 l.skin(leaf,round(60+190*r*h),.12,on)
}
export const clipped=(g:G,x:number,y:number,z:number,w:number,h:number,d:number,ry=0,m?:Mat,leaf:Sprig='box',n=1)=>{
 const {k,l}=g,box=leaf==='box';k.in(x,y,z,()=>k.box(m??leafy,0,h/2,0,w,h,d,{b:box?0:min(.03,d*.2)}),{ry});const c=cos(ry),s=sin(ry),P=(a:number,b:number,q:number):P3=>[x+a*c+q*s,y+b,z-a*s+q*c],A=w*d,B=w*h*2,E=d*h*2,S=A+B+E,f=1/Math.SQRT2
 // The shears round the edges a little: what stands there looks both ways.
 const on=(a:number,b:number):{p:P3,n:P3}=>{const t=a*S;if(t<A)return {p:P((t/A-.5)*w,h,(b-.5)*d),n:[0,1,0]};const up=box&&b>.9?f:0,o=up||1;if(t<A+B){const u=(t-A)/B*2,q=u<1?1:-1;return {p:P((u%1-.5)*w,b*h,q*d/2),n:[q*s*o,up,q*c*o]}}const u=(t-A-B)/E*2,q=u<1?1:-1;return {p:P(q*w/2,b*h,(u%1-.5)*d),n:[q*c*o,up,-q*s*o]}}
 if(!box){l.skin(leaf,round(150*S*n),.085,on);return}
 if(thin(l)){coat(g,S*n,min(.24,.08+.45*min(h,d)),on);return}
 // The face itself is a picture of some thousand leaves. Where two faces meet it would show
 // that it is flat: there the hedge has real twigs, and a few stand out all over it.
 const rim=(a:P3,b:P3,m:P3)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),N=max(2,round(L/.075));for(let i=0;i<N;i++){const t=(i+.5+.5*(dice(i,11+L)-.5))/N,u=.13+.06*dice(i,2+L),k=dice(i,3+L),f=.92+.2*dice(i,4+L);l.card('boxT',a[0]+(b[0]-a[0])*t-m[0]*(.012+.03*(1-k)),a[1]+(b[1]-a[1])*t-m[1]*(.012+.03*(1-k)),a[2]+(b[2]-a[2])*t-m[2]*(.012+.03*(1-k)),u,u,{yaw:Math.atan2(m[0],m[2])+(dice(i,5+L)-.5)*1.1,pitch:-Math.asin(m[1])*.95+(dice(i,6+L)-.5)*.9,roll:6.3*dice(i,7+L),sway:.05,ao:.72+.28*k,tint:shade.setRGB(f*1.04,f*1.06,f),n:[m[0]*.8,m[1]*.8+.25,m[2]*.8]})}}
 for(const e of [-1,1]){rim(P(-w/2,h,e*d/2),P(w/2,h,e*d/2),[e*s*f,f,e*c*f]);rim(P(e*w/2,h,-d/2),P(e*w/2,h,d/2),[e*c*f,f,-e*s*f]);for(const o of [-1,1])rim(P(e*w/2,0,o*d/2),P(e*w/2,h,o*d/2),[(e*c+o*s)*f,0,(o*c-e*s)*f])}
 // Along the upper edge stand short shoots: from beside it one looks into them, not over a flat top.
 shoots(g,round(34*(w+d)),(a,b)=>{const t=a*(w+d)*2,q=b<.5?1:-1,o=.03*(b*2%1);return t<2*w?{p:P(t/2-w/2,h-.02,q*(d/2-o)),n:[q*s*.45,.9,q*c*.45]}:{p:P(q*(w/2-o),h-.02,(t-2*w)/2-d/2),n:[q*c*.45,.9,-q*s*.45]}})
 shoots(g,round(15*S*n),on)
}
// Leaves below, flowers above: density 1 covers about two thirds.
export const bush=(g:G,p:P3,q:P3,leaf:Sprig,flower:Sprig|undefined,d:T.Color[]|undefined,n:number,ls:number,fs=ls,k=1,tint?:T.Color)=>{
 const {l}=g;if(flower==='hydrangeas'&&d){hortensia(g,[p[0],p[1]-.03,p[2]],q,d);return}
 leaf==='broad'?foliage(l,p,[q[0]*1.06,q[1]*1.05,q[2]*1.06],round(n*.62),ls*.56,{tint,wide:.74}):l.dome(leaf,p,q,n,ls,{from:-.15,tint,shade:.4});if(flower&&d)l.dome(flower,[p[0],p[1]+.015,p[2]],[q[0]*1.04,q[1]*1.06,q[2]*1.04],round(n*.62*k),fs,{from:.02,bloom:true,tints:[d[0],d[0],d[1]],shade:.62})
}
export const trunk=({k}:G,x:number,y:number,z:number,h:number,r:number,m=wood,lean=0)=>k.rod(m,[x,y,z],[x+lean,y+h,z],r,r*.72,8)
// An orange or a lemon hanging from its twig.
const fruit=(k:Craft,m:Mat,[x,y,z]:P3,s:number,[cx,cz]:[number,number],low:boolean)=>{
 const n=low?5:8,rows=low?3:5,pos:number[]=[],nor:number[]=[],idx:number[]=[],sh:number[]=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
  const b=PI*j/rows,a=2*PI*i/n,q=Math.sin(b),X=q*cos(a),Y=Math.cos(b),Z=q*sin(a);pos.push(x+s*X,y+s*Y*(1-.10*Math.exp(-b*b*9)),z+s*Z);nor.push(X,Y,Z);sh.push((.72+.28*(X*cx+Z*cz))*(.86+.14*Y)*(b<.1?.45:1))
  if(j&&i){const e=(j-1)*(n+1)+i-1,d=e+n+1;idx.push(e,e+1,d,e+1,d+1,d)}
 }
 k.raw(m,pos,nor,idx,undefined,sh)
}
// A crown on a stem, with fruit if it has any. Which twigs it carries:
const heads:Partial<Record<Sprig,['bay'|'rose'|'lime'|'birch'|'olive',number,number?]>>={citrus:['bay',1],holly:['bay',.72,0xb8c8b0],rhodo:['bay',1.25,0xb4c49c],oleander:['olive',1.35,0x9cc070],rose:['rose',1],ivy:['rose',1.1],broad:['lime',.9],vine:['birch',1],olive:['olive',1]}
export const tree=(g:G,x:number,y:number,z:number,h:number,r:number,leaf:Sprig,o:{fruit?:Mat,n?:number,size?:number,tint?:T.Color,flower?:[Sprig,T.Color[]],flat?:number,core?:boolean}={})=>{
 const {k,l}=g,f=o.flat??1,c=y+h,kind=heads[leaf],stem=leaf==='olive'||leaf==='broad'||leaf==='vine'?wood:smooth,w=.018+r*.040,b=(g.r()-.5)*.06*h;limb(k,stem,[[x,y,z],[x+b,y+h*.35,z-b*.6],[x-b*.4,c-r*.5,z],[x,c+r*.2,z]],w,w*.55,l.low?5:8,{roots:.5})
 if(leaf==='box')ball(g,x,c,z,r)
 else if(kind){
  if(!l.low)for(let i=0;i<5;i++){const a=i*2.4;limb(k,wood,[[x,c-r*(.62-.08*i),z],[x+r*.42*cos(a),c-r*.22,z+r*.42*sin(a)],[x+r*.72*cos(a),c+r*(.1*i-.1)*f,z+r*.72*sin(a)]],w*.55,.004,4)}
  head(g,[x,c,z],r,f,kind[0],{size:kind[1],tint:o.tint??(kind[2]?C(kind[2]):undefined),core:o.core})
 }else{if(o.core!==false)k.ball(deep,x,c,z,[r*.70,r*.70*f,r*.70],10);l.dome(leaf,[x,c,z],[r,r*f,r],o.n??round(110*(r/.35)**2),o.size??.20,{from:-.8,shade:.42,tint:o.tint})}
 if(o.flower)l.dome(o.flower[0],[x,c,z],[r*1.0,r*f*1.0,r*1.0],round(34*(r/.4)**1.6),min(.19,o.size??.18),{from:-.55,bloom:true,tints:o.flower[0]==='roses'?[o.flower[1][(g.r()*o.flower[1].length)|0]]:o.flower[1],shade:.55})
 // No two fruits hang at the same depth: most look out between the leaves, a
 // few sit deep, and each is darker on the side of the crown.
 if(o.fruit)for(let i=0,n=round(12*(r/.35)**1.5);i<n;i++){const h=-.80+1.4*(i+.5)/n,a=i*2.4+g.r(),q=sqrt(1-h*h)*r*(.74+.20*g.r());fruit(k,o.fruit,[x+q*cos(a),c+h*r*f*.92,z+q*sin(a)],.027+.008*g.r(),[cos(a),sin(a)],l.low)}
}
// A thick leaf with a gutter, a spine at its end and a pale edge.
export const blade=(k:Craft,m:Mat,x:number,y:number,z:number,yaw:number,rise:number,len:number,w:number,curl:number)=>k.in(x,y,z,()=>k.skin(m,4,6,(u,v)=>{const s=(u-.5)*2,q=w*sin(PI*min(1,.16+v*.86))**.8*(v>.97?.12:1),a=rise+curl*v;return [s*q*.5,len*v*sin(a)+.18*w*s*s,.03+len*v*cos(a)]},{t:.012,scale:[w,len],shade:(u,v)=>.62+.38*v+.18*Math.abs(u-.5)}),{ry:yaw})
export const agave=({k,r}:G,x:number,y:number,z:number,s:number,m=M('glaze',0x8fb0a4,{rough:.55,wear:.05}),n=20)=>{for(let i=0;i<n;i++){const t=i/n;blade(k,m,x,y,z,i*2.39996,.25+1.12*t,s*(.95-.28*t)*(.92+.16*r()),s*.23*(1-.35*t),.12-.25*t)}}
export const palm=({k,l,r}:Pick<G,'k'|'l'|'r'>,x:number,y:number,z:number,h:number,s:number,n=13,lean=.04)=>{
 // Rings where the old leaves sat, a swollen foot, and a stem that has leaned with the wind.
 const X=x+h*lean,m=M('bark',0x867868,{wear:.05}),c=l.low?6:15;k.turn(m,Array.from({length:c},(_,i):P2=>{const t=i/(c-1);return [(.058+.05*(1-t)**1.6+.03*Math.exp(-t*14)+.012*max(0,t-.85)*6)*(i%2?1.10:.97),h*t]}),x,y,z,{n:9,rz:-lean})
 k.ball(M('bark',0x6d5a40,{wear:.05}),X,y+h-.04,z,[.11,.16,.11],7)
 fronds({l,r},X,y+h,z,s,n)
}
const dry=new T.Color(1.25,.78,.44),tired=new T.Color(.54,.60,.36)
// Young leaves stand, grown ones arch, and two or three old ones hang dry against the stem.
export const fronds=({l,r}:Pick<G,'l'|'r'>,x:number,y:number,z:number,s:number,n:number)=>{
 for(let i=0;i<n+3;i++){const old=i>=n,t=old?1:i/n;l.frond('frond',x,y-.02-(old?.08:0),z,s*(old?.62:.80+.32*r()),s*(old?.24:.38),i*2.4+r()*.5,old?-.55-.4*r():1.32-1.28*t+.12*(r()-.5),old?.75:1.05+.9*t,{ao:old?.5:.60+.40*(1-t),dull:.24,tint:old?dry:t>.75?tired:undefined})}
}
export const tufts=({l,r}:G,name:Sprig,x:number,y:number,z:number,w:number,d:number,n:number,s:number,h:number,o:Parameters<Leaves['tuft']>[7]={},cards=3)=>{for(let i=0;i<n;i++){const u=((i+.5)*.618034)%1-.5,v=(i+.5)/n-.5;l.tuft(name,x+u*w,y,z+v*d,s*(.85+.3*r()),h*(.82+.32*r()),cards,o)}}

// African lily: a round head of small bells on every stalk, over a fountain of
// straps. The colour of blue glaze.
const bells=[C(0x5670d6),C(0x8ea2ee)]
export const lilies=(g:G,x:number,y:number,z:number,w:number,d:number,n:number,s:number)=>{
 const {k,l,r}=g;tufts(g,'strap',x,y,z,w,d,max(3,round(n*.5)),.62*s,.46*s,{},3)
 for(let i=0;i<n;i++){const u=x+((i*.618)%1-.5)*w,v=z+((i*.755)%1-.5)*d,h=s*(.62+.30*r()),a=(u-x)*.5+.10*(r()-.5),b=(v-z)*.5+.08*(r()-.5),q=s*(.082+.024*r());k.rod(M('glaze',0x5f7f3a,{rough:.6,wear:0}),[u,y,v],[u+a,y+h,v+b],.006,.005,5);l.umbel(u+a,y+h+q*.3,v+b,q,[a*1.5,1,b*1.5+.25],{tint:bells[i%3===1?1:0],sway:.4})}
}

// ---- what is planted where ----
// The taste of each gardener, and the season of the show. The first is what he likes best.
const tastes:Partial<Record<number,readonly RecipeName[]>>={
 1:['balcony','agapanthus','provence'],3:['hydrangea','shade','hydrangea','agapanthus'],5:['hydrangea','shade','provence'],8:['autumn','balcony','autumn'],9:['provence','shade','hydrangea'],
 13:['hydrangea','agapanthus','hydrangea','provence'],15:['prairie','provence','shade'],17:['agapanthus','balcony','prairie'],21:['prairie','hydrangea','autumn','hydrangea','prairie'],29:['agapanthus','balcony','provence']
}
const which=(g:G)=>g.way??Math.floor(g.r()*60)
// Fills a box of any size and turn with one of them, and leaves in it what gardeners leave:
// the black hose with its drippers, the label from the nursery, bark on the rim.
export const plant=(g:G,x:number,y:number,z:number,w:number,q:number,ry=0,name?:RecipeName,n=0)=>{
 const {k,l}=g,list=tastes[g.site]??['hydrangea','prairie','shade'],t=new Leaves(l.low,31+l.pos.length%89+which(g)*7+n,l.fine),r=t.r,own={...g,l:t,r},near=!k.low&&k.fine>.55
 k.in(x,y,z,()=>{
  recipes[name??list[(which(g)+n)%list.length]](own,[0,0,0,w,q],g.d);if(!near)return
  const m=M('zinc',0x17191a,{rough:.75,wear:.1}),e=r()<.5?-1:1,c=max(4,round(w*4));let a:P3=[-e*w*.52,-.05,q*.30]
  for(let i=0;i<=c;i++){const b:P3=[e*w*(-.46+.92*i/c),.022+.014*r(),q*(.24+.12*sin(i*1.9+ry*5))];k.rod(m,a,b,.0062,.0062,5);a=b}
  if(r()<.75){const u=(r()-.5)*w*.7;k.box(M('paint',[0xf4f0e2,0xe9d23c,0xf4f0e2][round(r()*2)],{rough:.5,wear:.4}),u,.055,q*.38,.030,.105,.0025,{b:0,rx:-.22,rz:.4*(r()-.5)})}
 },{ry});litter(own,0,-.0,q*.42,w*.8,.12,round(3+w*3),g.d[0][0])
 l.take(t,new T.Matrix4().makeRotationY(ry).setPosition(x,y,z))
}
// ---- vessels ----
export const pot=(k:Craft,m:Mat,x:number,z:number,r:number,h:number,y=0,rim=.10)=>k.turn(m,[[r*.66,0],[r*.70,.012],[r*.86,h*.55],[r*.94,h*(1-rim)],[r*1.06,h*(1-rim)],[r*1.08,h*(1-rim*.5)],[r*1.06,h],[r*.92,h],[r*.90,h*.93]],x,y,z,{n:20})
const amphora=(k:Craft,x:number,y:number,z:number,s:number,o:{rx?:number,rz?:number,ry?:number}={},c=0xc07a4b)=>k.in(x,y,z,()=>{
 const m=M('clay',c,{rough:.75,wear:.35});k.turn(m,[[.05,0],[.075,.02],[.06,.05],[.13,.18],[.205,.40],[.215,.52],[.18,.64],[.10,.73],[.075,.78],[.078,.86],[.105,.885],[.105,.91],[.08,.915],[.062,.87]],0,0,0,{n:22})
 for(const e of [-1,1])k.bar(m,[[e*.078,.865],[e*.15,.862],[e*.185,.80],[e*.178,.70],[e*.165,.655]],0,.030,.034)
 for(const [h,q] of [[.50,.217],[.47,.216]])k.turn(painted(0x2a2320,{rough:.7}),[[q+.001,h-.009],[q+.001,h+.009]],0,0,0,{n:22})
},{s,...o})
// Planks on a frame with corner posts; open on top.
export const crate=(k:Craft,m:Mat,x:number,y:number,z:number,w:number,h:number,d:number,o:{post?:Mat,rows?:number,cap?:number,foot?:number}={})=>k.in(x,y,z,()=>{
 const f=o.foot??0,n=o.rows??max(2,round((h-f)/.12)),p=(h-f)/n
 for(let i=0;i<n;i++){for(const s of [-1,1])k.box(m,0,f+p*(i+.5),s*(d/2-.012),w-.01,p-.006,.024);for(const s of [-1,1])k.box(m,s*(w/2-.012),f+p*(i+.5),0,.024,p-.006,d-.05)}
 if(o.post)for(const s of [-1,1])for(const q of [-1,1])k.box(o.post,s*(w/2-.01),(h+(o.cap??0))/2,q*(d/2-.01),.05,h+(o.cap??0),.05)
})
export const chest=(k:Craft,m:Mat,x:number,y:number,z:number,w:number,h:number,d:number,t=.03,ry=0)=>k.in(x,y,z,()=>{
 for(const s of [-1,1]){k.box(m,0,h/2,s*(d-t)/2,w,h,t);k.box(m,s*(w-t)/2,h/2,0,t,h,d-2*t)}
},{ry})
export const caisse=(g:G,x:number,z:number,s:number,m:Mat)=>g.k.in(x,0,z,()=>{
 // The box of the orangery: iron corners, a frame, a ball on every post.
 const {k}=g,f=iron(0x23372f)
 for(let i=0;i<4;i++)k.in(0,0,0,()=>{if(k.low)k.box(m,0,.27,.222,.468,.40,.02);else for(let j=0;j<4;j++)k.box(m,(j-1.5)*.118,.27,.222,.114,.40,.02);for(const y of [.10,.44])k.box(m,0,y,.238,.47,.05,.02);k.box(f,0,.27,.236,.018,.36,.008);k.box(m,.235,.27,.235,.06,.54,.06);k.ball(m,.235,.575,.235,.035,9);k.box(f,.205,.27,.25,.05,.05,.006)},{ry:i*PI/2})
 k.box(soil,0,.44,0,.42,.02,.42,{b:0})
},{s})

type Make=(g:G)=>void
const makes:Record<Vessel,Make>={
 // Rose and pink fall out of the jars, the olive stays silver behind them.
 amphora(g){
  const {k,l,size,d,paint:[]}=g,spill=(x:number,y:number,z:number,s:number,p:T.Color[],side=1)=>{l.dome('vine',[x,y,z],[.20*s,.13*s,.20*s],round(26*s),.19*s,{shade:.5});l.dome('bracts',[x+.02*side,y+.03*s,z+.02],[.20*s,.13*s,.20*s],round(17*s),.13*s,{bloom:true,tints:[p[0],p[0],p[1]],from:-.2,shade:.6})
   // It falls to one side, thinner towards the end.
   for(let i=0;i<5;i++){const t=i/4,a=side*(.25+.85*t);l.trail('vine',x,y-.01,z,.17*s,.17*s,(.42-.14*t)*s,1,{arc:[a-.1,a+.1],w:.12*s});for(let j=0;j<3;j++)l.dome('bracts',[x+sin(a)*(.19+.015*j)*s,y-(.05+.10*j*(1-.3*t))*s,z+cos(a)*(.19+.015*j)*s],[.05*s,.05*s,.04*s],2,(.13-.022*j)*s,{bloom:true,tints:[p[0],p[0],p[1]],from:-.2,shade:.7})}}
  if(size==='wing'){amphora(k,0,0,0,.60);spill(0,.55,.02,.75,d[0]);k.box(M('marble',0xf0ece2),0,.0,0,.4,.03,.4);return}
  const base=M('marble',0xe9e3d4,{wear:.4})
  if(size==='bed'){k.box(base,0,.05,0,2.2,.10,.62,{b:.012});k.box(base,0,.115,0,2.05,.03,.5,{b:.01})
   for(const [x,s,p] of [[-.78,.92,0],[.06,.70,1],[.80,.92,0]] as const){amphora(k,x,.13,0,s,{ry:x*2});spill(x,.13+.90*s,.02,.95,d[p],x>0?-1:1)}
   tufts(g,'lavenders',-.36,.12,.10,.34,.2,5,.34,.40,{bloom:true,tint:C(0xb9a4dc)});tufts(g,'lavenders',.44,.12,.10,.34,.2,5,.34,.40,{bloom:true,tint:C(0xb9a4dc)});return}
  k.turn(base,[[.95,0],[.95,.26],[1.0,.27],[1.0,.33],[.86,.33],[.86,.25]],0,0,-.2,{n:22});earth(g,0,.25,-.2,.88)
  grow(g,[0,.25,-.2],1.62,.92,{kind:'olive',stems:2});tufts(g,'lavenders',0,.27,-.2,1.4,1.4,16,.36,.42,{bloom:true,tint:C(0xb9a4dc)})
  amphora(k,-1.35,0,.35,1.0);spill(-1.35,.92,.35,1.15,d[0]);amphora(k,1.30,0,.30,.86,{ry:1});spill(1.30,.80,.30,1.1,d[1]);amphora(k,.70,.18,.95,.80,{rz:PI/2-.12,ry:.5});spill(.02,.15,1.22,.8,d[0])
 },
 // Rows as straight as in Holland, a ball of box at each end.
 trough(g){
  const {k,l,size,d,paint:[gr,w]}=g,m=painted(w),box=(x:number,z:number,len:number,h=.36,ry=0,ends=true)=>k.in(x,0,z,()=>{
   chest(k,m,0,.04,0,len,h,.42,.03);for(const s of [-1,1]){k.box(m,0,h+.04,s*.205,len+.05,.03,.07);k.box(m,s*(len/2),h+.04,0,.07,.03,.46);for(const q of [-1,1])k.box(m,s*(len/2-.02),h/2+.03,q*.20,.07,h+.06,.07)};k.box(painted(gr),0,.22,.214,len-.18,.05,.01);bed(g,0,h-.01,0,len-.06,.36)
  },{ry})
  const row=(x:number,z:number,len:number,h:number,c:T.Color[],q=.30)=>{const n=max(2,round(len/.17));for(let i=0;i<n;i++)l.dome('feather',[x+(i-(n-1)/2)*len/n,h,z],[.12,.10,.12],7,.17,{shade:.5});for(let i=0;i<n*1.6;i++){const u=x+(i-(n*1.6-1)/2)*len/(n*1.6);l.dome('marigolds',[u,h+.03,z+(i%2?.07:-.05)],[.11,.13,.11],5,.19,{bloom:true,tint:c[i%7===3?1:0],from:.1,shade:.75})}void q}
  if(size==='wing'){box(0,0,.92,.30);row(0,0,.84,.34,d[0]);return}
  if(size==='bed'&&which(g)%3){const s=which(g)%2?1:-1;box(s*.28,0,1.55);plant(g,s*.28,.36,0,1.42,.34);k.in(-s*.86,0,.16,()=>box(0,0,.52,.30),{ry:s*.5});ball(g,-s*.86,.52,.16,.25);return}
  if(size==='bed'){box(0,.0,2.3);row(-.32,0,1.0,.40,d[0]);row(.32,0,1.0,.40,d[1]);l.dome('marigolds',[0,.46,.03],[.2,.13,.14],8,.2,{bloom:true,tint:d[0][0]});for(const s of [-1,1])ball(g,s*.94,.62,0,.26);return}
  box(0,-.35,2.6,.42);row(0,-.35,1.5,.46,d[0]);for(const s of [-1,1]){tree(g,s*1.02,.40,-.35,1.02,.34,'box',{size:.13,n:120});box(s*1.72,.72,1.9,.32,s*.95);k.in(s*1.72,0,.72,()=>{},{});const c=s>0?1:0;for(let i=0;i<6;i++){const t=(i-2.5)*.27;l.dome('marigolds',[s*1.72+t*cos(.95),.40,.72-s*t*sin(.95)],[.15,.13,.15],9,.19,{bloom:true,tint:d[c][i%5===2?1:0],from:-.1,shade:.7})}}
  ball(g,0,.34,.62,.36);ball(g,-.62,.24,.80,.25);ball(g,.62,.24,.80,.25)
 },
 // Red geranium from edge to edge, spruce for the height.
 barrel(g){
  const {k,l,size,d}=g,cask=(x:number,z:number,r:number,h:number)=>{const n=16,m=M('oak',0x94643a,{rough:.7,wear:.4});for(let i=0;i<n;i++)k.in(x,0,z,()=>k.skin(m,2,4,(u,v)=>{const q=r*(.90+.14*sin(PI*min(1,.18+v*.6))),a=(u-.5)*2*PI/n*.96;return [q*sin(a),h*v,q*cos(a)]},{t:.02,scale:[.1,h],back:false}),{ry:i*2*PI/n});for(const v of [.16,.72])k.turn(iron(0x33302c,{wear:.6}),[[r*(.905+.14*sin(PI*(.18+v*.6)))+.012,h*v-.022],[r*(.91+.14*sin(PI*(.18+v*.6)))+.012,h*v+.022]],x,0,z,{n:20});k.turn(m,[[r*1.02,h-.005],[r*1.02,h],[r*.92,h],[r*.92,h-.06]],x,0,z,{n:20});earth(g,x,h-.06,z,r*.93)}
  const red=(x:number,y:number,z:number,r:number)=>{bush(g,[x,y,z],[r,r*.62,r],'geranium','geraniums',d[0],round(60*(r/.3)**2),.24,.22,1.15);l.trail('geranium',x,y,z,r*.9,r*.9,.20,10,{w:.18})}
  const fir=(x:number,y:number,z:number,h:number)=>spruce(g,x,y,z,h)
  if(size==='wing'){cask(0,0,.27,.36);red(0,.34,0,.27);return}
  if(size==='bed'){for(const x of [-.86,.86]){cask(x,0,.36,.44);red(x,.42,0,.36)}cask(0,-.12,.30,.36);fir(0,.30,-.12,1.35);for(const [x,h] of [[-.42,.55],[.42,.5]])fir(x,0,.18,h);k.ball(M('stone',0x9a948a,{wear:.3}),.2,.06,.42,[.17,.12,.13],8);return}
  for(const [x,z,h] of [[-1.5,-.5,1.7],[-.3,-.9,2.5],[1.1,-.6,1.95],[2.0,.1,1.3]])fir(x,0,z,h);for(const [x,z,r] of [[-.95,.35,.44],[.25,.15,.40],[1.35,.62,.40]]){cask(x,z,r,.48);red(x,.46,z,r)};k.rod(M('bark'),[-.6,.13,1.05],[1.0,.13,1.25],.14,.12,10);k.ball(M('stone',0x9a948a,{wear:.3}),-1.0,.12,1.1,[.34,.22,.26],9);red(-.2,.03,1.45,.30)
 },
 // Blue hydrangea, one head of white in seven, in a trough older than the show.
 'stone-trough'(g){
  const {k,l,size,d}=g,m=M('stone',0xb3ab9a,{wear:.6,rough:.9}),t=(x:number,z:number,w:number,h:number,q:number,ry=0)=>{k.in(x,0,z,()=>{for(const s of [-1,1])k.box(m,s*w*.32,.045,0,w*.16,.09,q*.8,{b:.02});chest(k,m,0,.09,0,w,h,q,.075);k.box(m,0,.13,0,w-.1,.1,q-.1);k.box(M('moss',0x6a7a3a),w*.2,.10,q/2+.002,w*.3,.05,.01)},{ry});earth(g,x,h+.05,z,w*.45,q*.38)}
  const hy=(x:number,y:number,z:number,rx:number,ry:number,rz:number,n:number,c=d[0])=>hortensia(g,[x,y-.05,z],[rx,ry*.95,rz],[c[0],c[1],c[0],d[2][0]],{heads:round(n/8),size:1.08})
  if(size==='wing'){t(0,0,.86,.24,.42);hy(0,.32,0,.44,.26,.24,34);return}
  if(size==='bed'){const s=which(g)%2?1:-1;if(which(g)%3===2){t(-s*.42,0,1.35,.32,.56);plant(g,-s*.42,.375,0,1.20,.42);t(s*.78,.10,.70,.24,.44,s*.35);plant(g,s*.78,.295,.10,.58,.32,s*.35,'shade');return}t(0,0,2.2,.32,.56);plant(g,0,.375,0,2.02,.42);if(which(g)%4===1)l.dome('ivy',[s*.8,.08,.34],[.34,.12,.18],20,.17);return}
  t(0,-.1,2.3,.36,.62);hy(-.6,.46,-.1,.66,.46,.42,80);hy(.6,.46,-.1,.66,.46,.42,80,d[1]);hy(0,.62,-.3,.6,.55,.42,70);for(const s of [-1,1]){pot(k,m,s*1.75,.5,.34,.44);hy(s*1.75,.46,.5,.42,.36,.42,50,d[s>0?1:0])}k.box(m,-.3,.09,.85,1.3,.18,.34,{b:.03,ry:.1});l.dome('ivy',[.55,.05,.75],[.4,.16,.26],24,.2)
 },
 // Tubs of clay and wicker full of daisies, white in one and yellow in the next, a cone of box behind them, and
 // now and then a small olive that lets the light through.
 terracotta(g){
  const {k,l,size,d}=g,c=M('clay',0xb5663e,{wear:.45,rough:.85}),cane=M('wicker',0x9a7348,{rough:.9,wear:.3}),v=which(g),low=l.low
  const tub=(x:number,z:number,r:number,h:number)=>{pot(k,c,x,z,r,h,0,.13);k.turn(c,[[r*.80,h*.46],[r*.86+.010,h*.50],[r*.84,h*.54]],x,0,z,{n:20});earth(g,x,h*.95,z,r*.92)}
  const basket=(x:number,z:number,w:number,h:number)=>{k.turn(cane,[[w*.76,0],[w*.84,.02],[w*.98,h*.55],[w,h*.92],[w*1.06,h*.96],[w,h],[w*.92,h*.97],[w*.90,h*.86]],x,0,z,{n:18});earth(g,x,h*.84,z,w*.88)}
  // They grow over the rim, looser on one side than on the other.
  const full=(x:number,y:number,z:number,r:number,p:T.Color[])=>{l.dome('fern',[x,y-.03,z],[r*1.12,r*.62,r*1.05],round((low?16:46)*(r/.35)**2),.17,{from:-.25,shade:.45});l.dome('daisies',[x+.02,y+.02,z],[r*1.10,r*.80,r*1.08],round((low?26:84)*(r/.35)**2),.115,{from:-.05,bloom:true,tints:p,shade:.66});if(!low)l.dome('daisies',[x+r*.5,y-.05,z+r*.5],[r*.62,r*.45,r*.6],round(22*(r/.35)**2),.10,{from:-.2,bloom:true,tints:p,shade:.6})}
  if(size==='wing'){v%3?tub(0,0,.27,.32):basket(0,0,.27,.27);full(0,.33,0,.31,d[v%2]);return}
  if(size==='bed'){
   const s=v%2?1:-1;tub(-s*.72,.10,.34,.36);full(-s*.72,.38,.10,.42,d[0]);basket(s*.80,.12,.33,.30);full(s*.80,.30,.12,.38,d[1])
   if(v%4===3){tub(0,-.10,.27,.36);tree(g,0,.33,-.10,.78,.36,'olive')}else{tub(0,-.10,.29,.34);cone(g,0,.32,-.10,.29,.98+.14*(v%3))}
   return}
  for(const [x,z,r,q] of [[-1.5,.1,.42,0],[-.55,.55,.36,1],[.5,.62,.40,0],[1.45,.15,.42,1]] as const){q?basket(x,z,r,.36):tub(x,z,r,.44);full(x,q?.38:.46,z,r*1.24,d[q])}
  tub(0,-.35,.44,.54);tree(g,0,.50,-.35,1.25,.62,'olive');for(const s of [-1,1]){tub(s*.95,-.45,.32,.42);cone(g,s*.95,.40,-.45,.34,1.30)}
 },
 // What the florists of the Cours-la-Reine bring in on the morning of the show. No two
 // fences are dressed alike: one orange tree from the orangery, a stall of cut flowers,
 // lilac in wicker, or a bay and the can it is watered with.
 orangery(g){
  const {k,l,size,d,r}=g,green=painted(0x31493e,{wear:.55}),orange=M('glaze',0xd9690f,{rough:.62,wear:0}),zinc=M('zinc',0xa9b2b4,{rough:.42,metal:.7,wear:.45}),cane=M('wicker',0xa87d4c,{rough:.85,wear:.3}),clay=M('clay',0xb9694a,{wear:.5,rough:.85}),near=k.fine>.8&&!k.low
  const low=(x:number,z:number,a:number,n:number,p:T.Color[],y=.10)=>bush(g,[x,y,z],[a,.24,.26],'broad','lilacs',p,n,.22,.30,1.2)
  // The black hose that keeps it all alive, a dripper every hand's breadth.
  const drip=(x:number,y:number,z:number,q:number)=>{if(!near)return;const m=M('zinc',0x191b1c,{rough:.7,wear:.1});k.in(x,y,z,()=>k.in(0,0,0,()=>k.bar(m,arc(0,0,q,q,.3,2*PI-.2,14),0,.013,.013),{rx:-PI/2}));k.rod(m,[x+q,y,z+.02],[x+q+.09,y-.02,z+.05],.007,.007,5);k.rod(m,[x+q+.09,y-.02,z+.05],[x+q+.13,.02,z+.12],.007,.007,5);for(let i=0;i<4;i++)k.rod(m,[x+q*cos(i*1.5+.6),y,z+q*sin(i*1.5+.6)],[x+q*.8*cos(i*1.5+.6),y-.03,z+q*.8*sin(i*1.5+.6)],.004,.004,4)}
  // Petals and a leaf or two that have come down since the sweeping.
  const fallen=(x:number,z:number,w:number,n:number,c:T.Color)=>{if(near)l.dome('lilacs',[x,.012,z],[w,.004,.24],n,.075,{bloom:true,tint:c.clone().lerp(new T.Color(.52,.40,.24),.55),from:.6,shade:1})}
  const basket=(x:number,z:number,w:number,h:number,y=0)=>{k.turn(cane,[[w*.76,0],[w*.84,.02],[w*.98,h*.55],[w,h*.92],[w*1.06,h*.96],[w,h],[w*.92,h*.97],[w*.90,h*.86]],x,y,z,{n:18});earth(g,x,y+h*.84,z,w*.88)}
  const bucket=(x:number,y:number,z:number,leaf:Sprig,flower:Sprig,p:T.Color[],s=1)=>{k.turn(zinc,[[.085*s,0],[.088*s,.01],[.115*s,.21*s],[.122*s,.215*s],[.122*s,.225*s],[.108*s,.225*s],[.105*s,.17*s]],x,y,z,{n:14});for(const e of [-1,1])k.box(zinc,x+e*.117*s,y+.19*s,z,.02,.035,.03,{b:0});bush(g,[x,y+.30*s,z],[.15*s,.15*s,.14*s],leaf,flower,p,17,.17,.17,1.35)}
  if(size==='wing'){basket(0,0,.25,.24);bush(g,[0,.30,0],[.24,.22,.24],'broad','lilacs',d[0],24,.18,.24,1.1);fallen(0,.2,.3,5,d[0][0]);return}
  if(size==='bed'){
   const way=g.way===undefined?Math.floor(r()*4)%4:[0,4,1,3,5,2][g.way%6]
   if(way===0){caisse(g,-.62,0,1.05,green);tree(g,-.62,.46,0,.92,.37,'citrus',{fruit:orange});drip(-.62,.475,0,.15);pot(k,clay,.10,.08,.17,.24,0,.13);earth(g,.10,.22,.08,.15);bush(g,[.10,.29,.08],[.17,.15,.17],'geranium','geraniums',d[1],20,.17,.16,1.1);basket(.66,-.02,.30,.27);low(.66,-.02,.31,34,d[0],.32);fallen(.45,.25,.5,9,d[0][0]);return}
   if(way===1){
    // Three steps of a stall, buckets of cut flowers, and the slate with the price.
    const m=M('wood',0x4e6358,{rough:.8,wear:.7});for(let j=0;j<3;j++){const y=.13+j*.20,z=.28-j*.23;for(const q of [-.055,.055])k.box(m,0,y,z+q,1.70,.024,.10);for(const s of [-1,1])k.box(m,s*.78,y/2,z,.05,y,.17)}for(const s of [-1,1])k.rod(m,[s*.82,.0,.34],[s*.82,.56,-.24],.018,.018,5)
    const kinds:[Sprig,Sprig,T.Color[]][]=[['rose','roses',d[0]],['broad','lilacs',d[0]],['strap','marigolds',[C(0xf4e7b2),C(0xffffff)]],['broad','lilacs',[C(0xf6f1ea),C(0xe9dcec)]],['rose','roses',[C(0xc4455a),C(0xe07a86)]]]
    for(let i=0;i<8;i++){const j=i%3,q=kinds[(i*2+round(r()*2))%5];bucket(-.60+(i/7)*1.2+(j-1)*.04,.142+j*.20,.28-j*.23,q[0],q[1],q[2],.94+.14*r())}
    bucket(1.02,0,.16,'broad','lilacs',d[1],1.15);fallen(0,.45,.9,14,d[1][0]);return}
   // Two old wine crates that were planted at the florist's, one still with its lid beside it.
   if(way===4||way===5){const s=r()<.5?1:-1,m=M('oak',0xa98a5e,{rough:.85,wear:.7});for(const [x,z,w,h,a,c] of way===4?[[-s*.46,0,1.10,.25,.05,.36],[s*.55,.07,.66,.31,-.30*s,.40]] as const:[[0,0,1.55,.28,-.04,.40]] as const){k.in(x,0,z,()=>{crate(k,m,0,.0,0,w,h,c,{rows:2});for(const q of [-1,1])k.box(m,q*(w/2-.05),h*.5,c/2+.004,.05,h*.92,.014)},{ry:a});plant(g,x,h-.055,z,w-.08,c-.07,a,way===5?'shade':undefined,x>0?1:0)}if(way===4)k.in(-s*1.15,.02,.20,()=>k.box(m,0,.16,0,.62,.34,.012,{rx:-.32}),{ry:-s*.7});fallen(.1,.36,1.2,10,d[0][0]);return}
  if(way===2){for(const [x,z,w,h,c] of [[-.74,-.03,.33,.30,0],[.02,.10,.25,.22,1],[.70,-.06,.31,.34,0]] as const){basket(x,z,w,h);low(x,z,w*1.02,round(100*w),d[c],h+.06)}drip(-.74,.27,-.03,.16);drip(.70,.31,-.06,.15);fallen(0,.28,.9,12,d[0][0]);return}
   k.turn(zinc,[[.27,0],[.29,.02],[.31,.38],[.33,.40],[.33,.42],[.29,.42],[.28,.34]],-.50,0,-.04,{n:20});earth(g,-.50,.36,-.04,.28);cone(g,-.50,.36,-.04,.27,1.10);drip(-.50,.385,-.04,.21)
   chest(k,green,.52,0,-.02,.86,.27,.38);bed(g,.52,.235,-.02,.80,.32);low(.52,-.02,.42,40,d[0],.27)
   // The watering can, put down where the hand let go of it.
   k.in(.02,0,.26,()=>{k.turn(zinc,[[.105,0],[.11,.01],[.105,.20],[.06,.24],[.055,.25]],0,0,0,{n:16});k.rod(zinc,[.09,.05,0],[.27,.25,0],.016,.012,7);k.rod(zinc,[.262,.24,0],[.285,.262,0],.014,.042,9);k.bar(zinc,arc(-.05,.20,.085,.11,.5,3.6,10),0,.02,.012)},{ry:.7})
   fallen(.4,.3,.6,8,d[0][0]);return
  }
  // At the corner of the ring: one tree, not three, with its company at its feet.
  caisse(g,-.75,-.2,1.3,green);tree(g,-.75,.57,-.2,1.2,.50,'citrus',{fruit:orange,size:.26});clipped(g,.75,0,-.25,1.5,.55,.36);basket(.10,.45,.34,.30);low(.10,.45,.36,38,d[0],.34);basket(.95,.42,.28,.24);low(.95,.42,.30,30,d[1],.30);fallen(.3,.8,.8,8,d[0][0])
 },
 // White cubes, agaves drawn with a knife, one cloud of rose.
 cube(g){
  const {k,l,size,d}=g,m=painted(0xfbfaf6,{rough:.18,wear:.12}),c=(x:number,z:number,w:number,h:number,ry=0)=>{k.in(x,0,z,()=>{k.box(iron(0x22262a),0,.02,0,w-.08,.04,w-.08);chest(k,m,0,.04,0,w,h-.04,w,.035)},{ry});k.in(x,h-.05,z,()=>k.box(M('pebble',0xd9d4c8,{wear:0}),0,0,0,w-.07,.02,w-.07,{b:0}),{ry})}
  const cloud=(x:number,y:number,z:number,r:number)=>{l.dome('vine',[x,y,z],[r,r*.7,r],round(150*r),.22);l.dome('bracts',[x,y+.02,z],[r*1.06,r*.8,r*1.06],round(300*r*r+60*r),.20,{bloom:true,tints:[d[0][0],d[0][0],d[0][1]],from:-.35,shade:.6});l.trail('bracts',x,y,z,r*.9,r*.9,.30,8,{bloom:true,tint:d[0][0],w:.2})}
  if(size==='wing'){c(0,0,.42,.38);agave(g,0,.34,0,.36,undefined,16);return}
  if(size==='bed'){c(-.72,-.05,.58,.62,.08);agave(g,-.72,.58,-.05,.56);c(.05,.12,.42,.34,-.12);cloud(.05,.36,.12,.27);c(.76,-.02,.50,.46,.15);agave(g,.76,.42,-.02,.46,M('glaze',0x9cb98a,{rough:.55}));return}
  c(-.9,-.3,.80,.85,.1);agave(g,-.9,.80,-.3,.80,undefined,26);c(.25,-.55,.62,.55,-.1);tree(g,.25,.5,-.55,1.25,.42,'vine',{flower:['bracts',d[0]],n:120,size:.24,core:false});c(1.35,-.05,.70,.62,.2);agave(g,1.35,.58,-.05,.62,M('glaze',0x9cb98a,{rough:.55}));c(-.05,.65,.46,.36,.3);cloud(-.05,.40,.65,.30);c(-1.75,.55,.46,.40,-.2);cloud(-1.75,.42,.55,.30)
 },
 // Beaten brass, thick stems, few flowers, a palm to give shade.
 brass(g){
  const {k,l,size,d}=g,b=M('brass',0xc9974c,{rough:.30,metal:1,wear:.15}),bowl=(x:number,z:number,r:number)=>{k.turn(b,[[r*.42,0],[r*.44,.02],[r*.24,.05],[r*.26,.08],[r*.62,.12],[r*.94,r*.52],[r,r*.72],[r*.96,r*.80],[r*1.05,r*.86],[r*1.04,r*.88],[r*.92,r*.84]],x,0,z,{n:28});for(const y of [.60,.68])k.turn(b,[[r*(.95+.02*y),r*y-.006],[r*.99+.012,r*y],[r*(.96+.02*y),r*y+.006]],x,0,z,{n:28});earth(g,x,r*.78,z,r*.9,r*.9,M('sandstone',0xcfa877,{wear:0}))}
  const rose=(x:number,y:number,z:number,s:number,p:T.Color[])=>{const t=M('clay',0x9a8468,{wear:.1});k.ball(t,x,y+.03*s,z,[.12*s,.12*s,.10*s],10);for(let i=0;i<5;i++){const a=i*1.257,q=.17*s;const e:P3=[x+q*cos(a),y+.34*s,z+q*sin(a)];k.rod(t,[x+.03*cos(a),y+.05*s,z+.03*sin(a)],e,.030*s,.016*s,6);l.dome('oleander',e,[.05*s,.04*s,.05*s],4,.17*s);l.dome('oleanders',[e[0],e[1]+.05*s,e[2]],[.085*s,.07*s,.085*s],6,.17*s,{bloom:true,tints:p,shade:.75})}}
  if(size==='wing'){bowl(0,0,.30);rose(0,.22,0,.92,d[0]);return}
  if(size==='bed'){k.box(M('marble',0x4a4642,{rough:.12}),0,.02,0,2.3,.04,.9,{b:.006});k.in(0,.04,0,()=>{bowl(-.72,0,.38);rose(-.72,.28,0,1.15,d[0]);bowl(.72,0,.38);rose(.72,.28,0,1.15,d[0]);bowl(0,-.08,.44);palm(g,0,.34,-.08,.5,.72,13,0)});return}
  k.box(M('marble',0x4a4642,{rough:.12}),0,.03,0,4.2,.06,1.9,{b:.008});k.in(0,.06,0,()=>{for(const [x,z,h] of [[-1.1,-.4,1.5],[.9,-.45,2.0]]){bowl(x,z,.52);palm(g,x,.4,z,h,1.25,17)}for(const [x,z] of [[-.15,.25],[1.75,.3],[-1.85,.35]]){bowl(x,z,.36);rose(x,.27,z,1.15,d[0])}})
 },
 // A balcony in Bern: red above, trailing below, firs left and right.
 'window-box'(g){
  const {k,l,size,d,paint:[r]}=g,m=M('oak',0xd9b884,{rough:.6,wear:.3}),box=(x:number,z:number,w:number,y=0,ry=0)=>{k.in(x,y,z,()=>{crate(k,m,0,.02,0,w,.26,.30,{rows:2});for(const s of [-1,1])for(const q of [-1,1])k.box(m,s*(w/2-.04),.13,q*.15,.05,.26,.04);k.box(painted(r),0,.15,.168,w*.24,.09,.012);k.box(painted(0xffffff),0,.15,.175,.06,.018,.004);k.box(painted(0xffffff),0,.15,.175,.018,.06,.004)},{ry});plant(g,x,y+.235,z,w-.08,.24,ry,undefined,round(z*3+4))}
  const fir=(x:number,z:number,h:number)=>{const s=h>.9?.24:.17;k.turn(M('oak',0xb98d58),[[s*.85,0],[s,s*1.2],[s*.9,s*1.2]],x,0,z,{n:14});for(const v of [.3,.9])k.turn(iron(0x3a3a3a),[[s*(.88+.13*v),s*1.2*v-.012],[s*(.89+.13*v)+.004,s*1.2*v+.012]],x,0,z,{n:14});const y=s*1.1,q=h*.27;cone(g,x,y,z,q,h,'cypress',deep)}
  if(size==='wing'){box(0,0,.86,.05);k.box(m,0,.03,0,.7,.05,.22);return}
  if(size==='bed'){k.box(m,0,.10,0,1.3,.2,.26);box(0,0,1.45,.20);for(const s of [-1,1])fir(s*1.0,-.02,.95);return}
  for(const [y,z] of [[.0,.55],[.30,.10],[.60,-.35]]){box(0,z,2.0,y);k.box(m,0,y/2,z,1.8,max(.01,y),.24)}for(const [x,z,h] of [[-1.45,-.3,1.5],[1.45,-.3,1.5],[-1.75,.55,.8],[1.75,.55,.8]])fir(x,z,h)
 },
 // Roses in lead, lavender for a hem, a cone of box to hold it together.
 'lead-tank'(g){
  const {k,size,d}=g,m=M('zinc',0x6f777c,{rough:.62,metal:.45,wear:.35}),tank=(x:number,z:number,w:number,h:number,q:number,ry=0)=>k.in(x,0,z,()=>{
   chest(k,m,0,.03,0,w,h-.03,q,.04);k.box(m,0,h,q/2,w+.05,.04,.06);k.box(m,0,h,-q/2,w+.05,.04,.06);for(const s of [-1,1]){k.box(m,s*w/2,h,0,.06,.04,q+.05);k.box(m,s*w/2,.05,0,.06,.08,q+.04)}k.box(m,0,.05,q/2,w+.04,.08,.05)
   // Cast strapwork and a star in each field, as the plumbers of 1700 did it.
   const n=max(1,round(w/.42)),c=w/n;for(let i=0;i<n;i++){const a=(i-(n-1)/2)*c;k.bar(m,rect(a-c*.40,h*.24,c*.8,h*.60),q/2+.004,.018,.016,true);k.bar(m,[[a,h*.32],[a+c*.2,h*.54],[a,h*.76],[a-c*.2,h*.54]],q/2+.004,.014,.014,true);for(let j=0;j<4;j++)k.in(a,h*.54,q/2+.005,()=>k.box(m,0,.028,0,.016,.055,.014),{rz:j*PI/2})}
   bed(g,0,h-.05,0,w-.06,q-.06)
  },{ry})
  const roses=(x:number,y:number,z:number,a:number,h:number,n:number,p:T.Color[])=>bush(g,[x,y,z],[a,h,a*.8],'rose','roses',p,n,.24,.24,1.15)
  const lav=(x:number,z:number,w:number,n:number)=>{tufts(g,'lavender',x,0,z,w,.16,n,.36,.30,{},3);tufts(g,'lavenders',x,.03,z,w,.18,n,.34,.42,{bloom:true,tint:d[1][0]},3)}
  if(size==='wing'){tank(0,0,.62,.32,.36);roses(0,.32,0,.30,.26,40,d[0]);return}
  if(size==='bed'&&which(g)%2){const s=which(g)%4===1?1:-1;tank(-s*.40,0,1.12,.36,.46);plant(g,-s*.40,.325,0,1.0,.38);tank(s*.62,.10,.46,.46,.46,s*.4);cone(g,s*.62,.43,.10,.19,.74);return}
  if(size==='bed'){tank(0,-.05,1.5,.42,.48);for(const s of [-1,1])roses(s*.46,.44,-.05,.34,.34,50,d[s>0?0:2]);cone(g,0,.38,-.05,.22,.78);lav(0,.40,2.1,13);for(const s of [-1,1])lav(s*1.0,.0,.3,4);return}
  tank(0,-.3,2.1,.55,.60);cone(g,0,.5,-.3,.32,1.25);for(const s of [-1,1]){roses(s*.66,.56,-.3,.46,.46,90,d[0]);tank(s*1.7,.45,.62,.42,.62,s*.6);tree(g,s*1.7,.36,.45,1.05,.36,'rose',{flower:['roses',d[2]],size:.22})}lav(0,.42,2.3,15);lav(.1,.72,1.7,10)
 },
 // A meadow leaning on a cut hedge: white first, then violet, then rose.
 'cut-hedge'(g){
  const {l,size,d}=g,h=(x:number,z:number,w:number,y:number,ry=0)=>clipped(g,x,0,z,w,y,.36,ry,M('hedge',0x3c5a26),'ivy',.62),drift=(x:number,z:number,w:number,q:number,n:number,s=1)=>{
   tufts(g,'grass',x,0,z,w,q,n,.42*s,.40*s,{tint:C(0xc6d8a0)},3);tufts(g,'daisies',x,0,z,w,q,round(n*.8),.38*s,.42*s,{bloom:true,tint:d[0][0]},2);tufts(g,'parsley',x,0,z-q*.25,w*.95,q*.4,round(n*.5),.50*s,.66*s,{bloom:true,tint:d[0][0]},2)
   for(let i=0;i<n*.45;i++){const u=((i*.618)%1-.5)*w*.9;l.tuft('foxgloves',x+u,0,z-q*.3+.1*((i*.37)%1),.34*s,.92*s*(.85+.3*((i*.73)%1)),2,{bloom:true,tint:d[i%3?2:1][0]})}}
  if(size==='wing'){h(0,-.08,.86,.40);drift(0,.16,.80,.16,6,.62);return}
  if(size==='bed'){h(-.66,-.25,1.05,.72);h(.72,-.25,.9,.52);drift(0,.22,2.2,.5,17);return}
  h(-.95,-.35,2.0,.95,.12);h(1.15,-.2,1.6,.70,-.25);h(-1.9,.35,1.0,.5,.7);drift(-.3,.35,3.0,.7,28,1.1);drift(1.4,.6,1.3,.5,10)
 },
 // Drawn with a compass: scrolls of box on white gravel, white flowers inside.
 parterre(g){
  const {k,l,size,d,paint:[,w]}=g,gravel=M('pebble',0xe6dcc6,{size:.5,wear:0}),edge=M('stone',0xe3d9c4,{wear:.3}),run=(p:P2[],h=.17,t=.10)=>{for(let i=0;i<p.length-1;i++){const [a,b]=p[i],[c,e]=p[i+1],q=Math.hypot(c-a,e-b);k.in((a+c)/2,h/2,(b+e)/2,()=>k.box(leafy,0,0,0,q+t*.55,h,t,{b:.018}),{ry:-Math.atan2(e-b,c-a)});l.skin('box',round(q*50),.055,(u,v)=>v<.45?{p:[a+(c-a)*u,h,b+(e-b)*u],n:[0,1,0]}:{p:[a+(c-a)*u-(e-b)/q*t/2,h*(v-.4),b+(e-b)*u+(c-a)/q*t/2],n:[-(e-b)/q,0,(c-a)/q]})}}
  const orange=M('glaze',0xd9690f,{rough:.62,wear:0}),fill=(x:number,z:number,a:number,b:number,n:number)=>{l.dome('feather',[x,.02,z],[a,.12,b],round(n*.7),.17);l.dome('roses',[x,.06,z],[a,.16,b],n,.17,{bloom:true,tints:d[0],from:.2,shade:.75})}
  const frame=(a:number,b:number)=>{k.box(gravel,0,.012,0,2*a,.024,2*b,{b:0});for(const s of [-1,1]){k.box(edge,0,.03,s*b,2*a+.08,.06,.08);k.box(edge,s*a,.03,0,.08,.06,2*b)}}
  if(size==='wing'){caisse(g,0,0,.60,painted(w));cone(g,0,.26,0,.17,.46);return}
  if(size==='bed'){frame(1.18,.62);cone(g,0,.02,0,.24,.92);for(const s of [-1,1]){run(spiral(s*.70,.0,.34,1.25,s>0?PI:0,s>0?1:-1,.25,14));run([[s*1.08,-.5],[s*1.08,.5]]);run([[s*.32,-.5],[s*1.08,-.5]]);run([[s*.32,.5],[s*1.08,.5]]);fill(s*.70,.02,.12,.12,9);fill(s*.98,.36,.10,.10,6);fill(s*.98,-.36,.10,.10,6);fill(s*.40,.36,.08,.08,5)}return}
  frame(2.1,1.05);caisse(g,0,-.1,1.25,painted(w));tree(g,0,.54,-.1,1.22,.50,'citrus',{fruit:orange,size:.24});for(const s of [-1,1]){cone(g,s*1.75,.02,-.7,.28,1.25);run(spiral(s*1.15,.12,.52,1.3,s>0?PI:0,s>0?1:-1,.22,18),.19,.12);run([[s*.5,.9],[s*1.98,.9],[s*1.98,-.35]],.19,.12);fill(s*1.15,.12,.16,.16,14);fill(s*1.78,.66,.12,.12,8);fill(s*.52,.58,.14,.14,10)}
 },
 // One urn, one colour: old roses, white with a blush.
 urn(g){
  const {k,l,size,d}=g,m=M('stone',0xe0d3b6,{wear:.5}),urn=(x:number,z:number,s:number,y0:number)=>k.in(x,y0,z,()=>{
   k.box(m,0,.03,0,.40,.06,.40,{b:.008});k.turn(m,[[.15,.06],[.15,.085],[.09,.11],[.07,.16],[.10,.20],[.10,.22]],0,0,0,{n:20});k.turn(m,[[.08,.22],[.20,.27],[.25,.34],[.25,.36],[.235,.38],[.225,.46],[.24,.56],[.29,.62],[.33,.645],[.34,.67],[.32,.68],[.27,.66]],0,0,0,{n:28})
   for(let i=0;i<16;i++)k.in(0,0,0,()=>k.ball(m,0,.30,.215,[.032,.055,.03],6),{ry:i*PI/8});for(const e of [-1,1])k.bar(m,[[e*.235,.40],[e*.32,.42],[e*.35,.50],[e*.31,.58],[e*.25,.56]],0,.028,.04)
  },{s})
  const fill=(x:number,y:number,z:number,s:number,p:T.Color[])=>{bush(g,[x,y,z],[.36*s,.32*s,.36*s],'rose','roses',p,round(56*s),.24*s,.25*s,1.35);l.trail('ivy',x,y,z,.32*s,.32*s,.34*s,round(9*s),{w:.16*s})}
  if(size==='wing'){urn(0,0,.62,0);fill(0,.42,0,.66,d[0]);return}
  if(size==='bed'){k.box(m,0,.22,0,.56,.44,.56,{b:.01});k.box(m,0,.03,0,.68,.06,.68,{b:.01});k.box(m,0,.46,0,.66,.05,.66,{b:.012});for(const s of [0,1])k.in(0,0,0,()=>k.bar(m,rect(-.19,.10,.38,.28),.283,.016,.012,true),{ry:s*PI});urn(0,0,.95,.48);fill(0,1.12,0,1.05,d[0]);for(const s of [-1,1]){clipped(g,s*.80,0,0,.78,.30,.34);bush(g,[s*.80,.26,0],[.38,.16,.15],'rose','roses',d[1],26,.2,.2,1.3)}return}
  for(const s of [-1,1]){k.box(m,s*1.35,.25,.05,.60,.50,.60,{b:.01});k.box(m,s*1.35,.52,.05,.70,.05,.70,{b:.012});urn(s*1.35,.05,1,.54);fill(s*1.35,1.22,.05,1.1,d[s>0?0:1]);clipped(g,s*.52,0,.5,.95,.34,.3)}k.box(m,0,.42,-.35,.76,.84,.76,{b:.01});k.box(m,0,.87,-.35,.88,.06,.88,{b:.014});urn(0,-.35,1.25,.90);fill(0,1.75,-.35,1.35,d[0]);bush(g,[0,.1,.95],[1.3,.26,.32],'rose','roses',d[0],80,.24,.23,1.3)
 },
 // White basket work, nothing but blue.
 wicker(g){
  const {k,l,size,d}=g,m=M('wicker',0xf5f1e6,{wear:.2,rough:.7}),bk=(x:number,z:number,r:number,h:number,hoop=false)=>{k.turn(m,[[r*.78,0],[r*.84,h*.4],[r,h*.96],[r*.93,h*.96],[r*.88,h*.7]],x,0,z,{n:22});for(const [y,q] of [[.015,.79],[h*.96,1.0],[h*.62,.92]])k.in(x,y,z,()=>k.bar(m,arc(0,0,r*q,r*q,0,2*PI,22).slice(0,-1),0,.032,0,true),{rx:PI/2});if(hoop)k.in(x,h*.9,z,()=>k.bar(m,arc(0,0,r*.97,r*1.55,0,PI,16),0,.03,0),{ry:.5});earth(g,x,h*.84,z,r*.9)}
  const hy=(x:number,y:number,z:number,r:number,p=d[0])=>hortensia(g,[x,y-.04,z],[r*.98,r*.92,r*.98],[p[0],p[1]],{age:.25+.5*g.r()})
  if(size==='wing'){bk(0,0,.30,.32);hy(0,.32,0,.32);return}
  if(size==='bed'&&which(g)%2){const s=which(g)%4===1?1:-1;bk(-s*.55,0,.44,.44);hy(-s*.55,.44,0,.52,d[0]);bk(s*.42,.12,.30,.30);plant(g,s*.42,.25,.12,.40,.40,0,'agapanthus');bk(s*.98,-.04,.22,.24,true);foliage(l,[s*.98,.22,-.04],[.18,.16,.18],22,.12);return}
  if(size==='bed'){bk(-.74,0,.38,.42);hy(-.74,.42,0,.42);bk(.70,.04,.42,.36);hy(.70,.37,.04,.46,d[0]);bk(0,.05,.26,.26,true);l.dome('daisies',[0,.24,.05],[.2,.16,.2],14,.26,{bloom:true,tint:C(0xf6f4ea)});return}
  for(const [x,z,r,h,o] of [[-1.35,.1,.52,.56,0],[0,-.35,.60,.74,0],[1.35,.1,.52,.56,0],[-.62,.72,.32,.34,1],[.70,.75,.34,.34,1]]){bk(x,z,r,h,!!o);hy(x,h,z,r*1.12)}
 },
 // The floor of an oak wood: fern in the shade, violet above.
 fernery(g){
  const {k,l,size,d}=g,bark=M('bark',0x6d5a45,{wear:.1}),stump=(x:number,z:number,r:number,h:number)=>{k.turn(bark,[[r*1.35,0],[r*1.08,.07],[r,.16],[r*.96,h]],x,0,z,{n:12});k.turn(M('oak',0xb9925c,{wear:.4}),[[r*.96,h],[r*.9,h-.005],[0,h-.01]],x,0,z,{n:12})},fern=(x:number,y:number,z:number,s:number,n=11)=>{for(let i=0;i<n;i++)l.frond('fern',x,y,z,s*(.85+.3*g.r()),s*.62,i*2.4,.95-.35*(i/n),1.5,{ao:.75+.25*i/n})},rh=(x:number,y:number,z:number,r:number,p:T.Color[],h=.8)=>{k.ball(deep,x,y+r*h*.35,z,[r*.6,r*h*.62,r*.6],8);bush(g,[x,y,z],[r,r*h*1.25,r],'rhodo','rhodos',p,round(290*r*r+16),.34,.28,1.0)}
  if(size==='wing'){stump(0,-.02,.20,.26);rh(0,.24,-.02,.28,d[0],.85);fern(0,0,.20,.34,7);return}
  if(size==='bed'){rh(-.62,.05,-.12,.56,d[0]);rh(.55,.05,-.16,.62,d[1]);stump(.05,.30,.17,.24);fern(-.15,.02,.30,.55);fern(.62,0,.42,.50);fern(-.95,0,.35,.46);l.dome('moss',[.05,.25,.30],[.14,.05,.14],8,.13);return}
  rh(-1.25,.1,-.3,.85,d[0],.95);rh(.25,.1,-.65,1.05,d[1],1);rh(1.6,.05,-.05,.72,d[0]);stump(-.25,.55,.24,.34);k.rod(bark,[.4,.13,.95],[1.7,.16,.7],.15,.12,10);for(const [x,z,s] of [[-.55,.85,.72],[.35,.6,.66],[1.05,.85,.6],[-1.6,.65,.62],[2.05,.6,.55]])fern(x,0,z,s,13)
 },
 // The flag in a stone kerb: a broad band of white, a thinner one of blue.
 granite(g){
  const {k,size,d}=g,m=M('granite',0xb8b2aa,{wear:.35}),kerb=(x:number,z:number,w:number,h:number,q:number)=>{const n=max(1,round(w/.36)),c=w/n;for(let i=0;i<n;i++)for(const s of [-1,1])k.box(m,x+(i-(n-1)/2)*c,h/2,z+s*(q/2-.06),c-.008,h*(.98+.03*((i*7)%3)),.12,{b:.012});const e=max(1,round((q-.24)/.34)),b=(q-.24)/e;for(let i=0;i<e;i++)for(const s of [-1,1])k.box(m,x+s*(w/2-.06),h/2,z+(i-(e-1)/2)*b,.12,h,b-.008,{b:.012});bed(g,x,h-.05,z,w-.2,q-.2)}
  const mar=(x:number,y:number,z:number,w:number,q:number,n:number)=>{tufts(g,'feather',x,y-.06,z,w,q,n,.30,.24,{},2);tufts(g,'daisies',x,y-.05,z,w,q,round(n*1.6),.32,.36,{bloom:true,tint:d[0][0]},3)},corn=(x:number,y:number,z:number,w:number,q:number,n:number)=>{tufts(g,'lavender',x,y-.05,z,w,q,round(n*.6),.3,.30,{tint:C(0xb9d0a0)},2);tufts(g,'cornflowers',x,y-.05,z,w,q,n,.34,.46,{bloom:true,tint:C(0x2f56c8)},3)}
  if(size==='wing'){kerb(0,0,.74,.24,.42);mar(0,.24,.06,.56,.16,7);corn(0,.24,-.07,.56,.12,6);return}
  if(size==='bed'&&which(g)%2){kerb(0,0,2.0,.27,.70);plant(g,0,.265,0,1.72,.46);return}
  if(size==='bed'){kerb(0,0,2.2,.30,.74);mar(0,.30,.13,1.9,.26,22);corn(0,.30,-.15,1.9,.20,20);return}
  kerb(0,-.25,2.8,.48,.9);corn(0,.48,-.4,2.4,.35,30);mar(0,.48,0,2.4,.28,24);kerb(0,.65,3.6,.22,.62);mar(0,.22,.62,3.2,.3,34);for(const s of [-1,1]){k.turn(m,[[.18,0],[.17,1.1],[.21,1.14],[.21,1.22],[0,1.34]],s*1.78,0,-.2,{n:4*3});ball(g,s*1.78,1.5,-.2,.22)}
 },
 // Hollowed trunks in a loose stack, small flowers of the high meadow.
 log(g){
  const {k,l,size,d}=g,m=M('bark',0x81684e,{wear:.05}),end=M('oak',0xc79a62,{wear:.3}),log=(x:number,y:number,z:number,len:number,r:number,ry=0,full=false)=>k.in(x,y+r,z,()=>k.in(0,0,0,()=>{
   if(full){k.turn(m,[[r*.96,-len/2],[r,0],[r*.94,len/2]],0,0,0,{n:12});for(const s of [-1,1])k.turn(end,[[s>0?r*.94:0,s*len/2],[s>0?0:r*.96,s*len/2]],0,0,0,{n:12});return}
   k.turn(m,[[r*.96,-len/2],[r,0],[r*.94,len/2]],0,0,0,{n:12,arc:PI*1.25,ry:PI*.625+PI/2-PI/2});for(const s of [-1,1])k.box(end,-.0,s*(len/2-.03),0,r*1.5,.05,r*1.5,{b:.02})
  },{rz:PI/2}),{ry})
  const al=(x:number,y:number,z:number,w:number,q:number,n:number)=>{l.skin('moss',round(n*1.8),.16,(a,b)=>({p:[x+(a-.5)*w,y+.02,z+(b-.5)*q],n:[0,1,0]}));const f:[Sprig,T.Color][]=[['gentians',C(0x2a3fc0)],['edelweiss',C(0xf4f1e2)],['thrift',d[2][0]],['daisies',C(0xf0c93a)]];for(let i=0;i<n;i++){const [s,c]=f[(i*3+(i>>2))%4];s==='gentians'||s==='edelweiss'?l.card(s,x+(((i*.618)%1)-.5)*w,y+.07+.05*g.r(),z+(((i*.755)%1)-.5)*q,.22,.22,{pitch:-.95+.3*g.r(),yaw:(g.r()-.5)*.8,bloom:true,tint:c,n:[0,.9,.3]}):l.tuft(s,x+(((i*.618)%1)-.5)*w,y,z+(((i*.755)%1)-.5)*q,.24,.27,2,{bloom:true,tint:c})}}
  if(size==='wing'){log(0,0,0,.84,.17);al(0,.27,0,.68,.18,16);return}
  if(size==='bed'){log(0,0,-.12,2.2,.24);al(0,.38,-.12,1.95,.28,40);log(.35,0,.36,1.2,.15,.10);al(.35,.23,.36,1.0,.16,16);k.ball(M('stone',0x9d9a92),-.75,.08,.36,[.22,.14,.17],8);return}
  log(-.2,0,-.35,3.0,.32,0);al(-.2,.52,-.35,2.7,.4,60);log(.5,0,.40,2.2,.24,.14);al(.5,.38,.40,1.9,.28,36);log(-1.3,0,.62,1.0,.20,-.5);al(-1.3,.32,.62,.8,.2,14);for(const [x,z,q] of [[1.75,-.1,.42],[-1.95,.1,.34],[.1,.95,.24]])k.ball(M('stone',0x9d9a92,{wear:.3}),x,q*.35,z,[q,q*.65,q*.8],9)
 },
 // Blue on white and blue again: the flower repeats the pot.
 delft(g){
  const {k,size,site}=g,m=M('glaze',0xf4f3ec,{rough:.10,wear:.05}),b=painted(0x24509c,{rough:.12,wear:.05}),jar=(x:number,z:number,r:number,h:number)=>{k.turn(m,[[r*.62,0],[r*.66,.02],[r*.95,h*.42],[r,h*.62],[r*.86,h*.86],[r*.84,h*.92],[r*.98,h*.98],[r*.98,h],[r*.82,h*.97]],x,0,z,{n:26});for(const [y,q] of [[.05,.68],[.90,.85],[.985,.985]])k.turn(b,[[r*q+.002,h*y-.008],[r*q+.004,h*y+.008]],x,0,z,{n:26})
   const v=M('glaze',0xffffff,{art:pic(site,'vine'),rough:.10,wear:.02});for(let i=0;i<4;i++)k.in(x,0,z,()=>k.skin(v,7,3,(u,w)=>{const a=(u-.5)*PI/2,y=h*(.42+.24*w),q=r*(.957+.045*sin(PI*w))+.002;return [q*sin(a),y,q*cos(a)]},{t:.001,back:false}),{ry:i*PI/2});earth(g,x,h*.90,z,r*.8)}
  const ag=(x:number,y:number,z:number,s:number,n:number)=>lilies(g,x,y,z,.40*s,.40*s,n*2,s*.95)
  if(size==='wing'){jar(0,0,.24,.34);ag(0,.30,0,.52,4);return}
  if(size==='bed'&&which(g)%2){const s=which(g)%4===1?1:-1;jar(-s*.66,0,.42,.62);ag(-s*.66,.56,0,1.1,8);jar(s*.24,.12,.27,.34);plant(g,s*.24,.29,.12,.38,.38,0,'balcony');jar(s*.86,-.05,.33,.42);plant(g,s*.86,.365,-.05,.46,.46,0,'prairie');return}
  if(size==='bed'){for(const [x,r,h] of [[-.78,.33,.46],[0,.40,.60],[.78,.33,.46]]){jar(x,0,r,h);ag(x,h*.9,0,r*2.5,6)}k.box(M('brick',0xa65640),0,.02,0,2.3,.04,.86,{b:.004});return}
  k.box(M('brick',0xa65640),0,.03,.05,4.2,.06,1.7,{b:.006});for(const [x,z,r,h] of [[-1.5,.1,.42,.62],[-.5,-.3,.50,.80],[.6,-.3,.50,.80],[1.55,.1,.42,.62],[0,.6,.32,.40],[-1.0,.68,.26,.32],[1.05,.68,.26,.32]]){jar(x,z,r,h);ag(x,h*.9,z,r*2.5,r>.4?7:4)}
 },
 // What the sea brings: grey boards, sand, thistles and the pink of thrift.
 driftwood(g){
  const {k,l,size}=g,m=M('wood',0xc4bcae,{wear:.2}),sand=M('sandstone',0xe0c99c,{wear:0}),box=(x:number,z:number,w:number,h:number,q:number,ry=0)=>{k.in(x,0,z,()=>{for(let i=0;i<2;i++)for(const s of [-1,1])k.box(m,.03*sin(i*5+s+x*3),h*(i+.5)/2,s*(q/2),w*(1+.05*sin(i*3+x+s)),h/2-.012,.03,{rz:.012*sin(i*7+s*2+x*5)});for(const s of [-1,1]){for(let i=0;i<2;i++)k.box(m,s*(w/2-.03),h*(i+.5)/2,0,.03,h/2-.012,q);k.rod(m,[s*(w/2-.06),0,q/2+.03],[s*(w/2-.05),h*1.3,q/2+.03],.022,.018,6)}k.box(sand,0,h*.82,0,w-.06,.05,q-.04,{b:0})},{ry})}
  const beach=(x:number,y:number,z:number,w:number,q:number,n:number,s=1)=>{tufts(g,'dune',x,y,z-q*.2,w,q*.5,round(n*.6),.62*s,.78*s,{},3);tufts(g,'holly',x,y,z+.02,w*.9,q*.6,round(n*.6),.44*s,.50*s,{},3);tufts(g,'thrift',x,y,z+q*.35,w,q*.3,round(n*.8),.26*s,.26*s,{bloom:true,tint:C(0xd97fa6)},2);l.skin('moss',round(n*1.4),.13*s,(a,b)=>({p:[x+(a-.5)*w,y+.02,z+q*.2+(b-.5)*q*.4],n:[0,1,0]}))}
  const float=(x:number,z:number,r:number,c:number)=>{k.ball(painted(c,{rough:.4,wear:.6}),x,r*.9,z,r,12);k.ball(iron(0x222222),x,r*1.85,z,r*.14,6)}
  if(size==='wing'){box(0,0,.80,.24,.36);beach(0,.20,0,.66,.26,7,.66);return}
  if(size==='bed'){box(-.25,0,1.6,.32,.50,.03);beach(-.25,.28,0,1.4,.40,17);box(.92,.15,.5,.24,.42,-.3);beach(.92,.2,.15,.34,.3,6,.8);k.rod(m,[-1.1,.07,.52],[.4,.10,.44],.06,.035,7);float(.55,.5,.10,0xc8352e);return}
  box(-.6,-.25,2.2,.46,.70,.05);beach(-.6,.40,-.25,1.9,.55,26,1.2);box(1.3,.1,1.2,.34,.6,-.35);beach(1.3,.28,.1,1.0,.45,14,1.05);k.rod(m,[-1.9,.10,.62],[.7,.16,.75],.10,.05,8);k.rod(m,[-.4,.16,.70],[.1,.62,.5],.04,.015,6);for(const [x,z,r,c] of [[.35,.95,.15,0xc8352e],[.68,1.02,.12,0xfaf8f0],[1.95,.7,.13,0x2d74a6]])float(x,z,r,c);k.turn(sand,[[1.6,0],[.9,.10],[0,.16]],1.0,-.02,.9,{n:16,s:[1,1,.45]});beach(1.3,.10,.95,1.1,.3,9,.9)
 },
 // Loud on purpose: croton and hibiscus, orange with yellow.
 coral(g){
  const {k,l,size,d}=g,m=M('coral',0xe4d2b0,{wear:.3}),box=(x:number,z:number,w:number,h:number,q:number)=>{chest(k,m,x,0,z,w,h,q,.07);for(const s of [-1,1]){k.box(m,x,h,z+s*(q/2-.03),w+.06,.06,.12,{b:.012});k.box(m,x+s*(w/2-.03),h,z,.12,.06,q-.1,{b:.012})}k.box(m,x,.035,z,w+.06,.07,q+.06,{b:.012});bed(g,x,h-.03,z,w-.12,q-.12)}
  const hib=(x:number,y:number,z:number,r:number,p:T.Color[])=>bush(g,[x,y,z],[r,r*.95,r],'rose','hibiscus',p,round(260*r*r+10),.25,.27,.9),cro=(x:number,y:number,z:number,s:number)=>{for(let i=0;i<4;i++)l.tuft('croton',x+.08*s*cos(i*1.6),y+.10*s*(i%2),z+.08*s*sin(i*1.6),.62*s,.55*s,3)}
  if(size==='wing'){box(0,0,.58,.28,.44);hib(-.10,.30,0,.24,d[0]);cro(.18,.26,.05,.55);return}
  if(size==='bed'){box(0,0,2.1,.38,.66);palm(g,0,.34,-.05,.42,.78,13,0);for(const s of [-1,1]){hib(s*.70,.40,0,.36,d[s>0?0:1]);cro(s*.32,.36,.14,.62)}l.trail('trail',0,.38,.05,.9,.28,.24,12,{arc:[-1.2,1.2],w:.2});return}
  box(0,-.25,2.6,.55,1.0);palm(g,-.35,.5,-.35,1.7,1.35,17);palm(g,.75,.5,-.2,1.15,1.1,15,-.05);for(const [x,z,r,i] of [[-1.0,-.1,.42,0],[.2,.05,.40,1],[1.05,.0,.36,0]])hib(x,.56,z,r,d[i]);for(const [x,z,s] of [[-.45,.12,.8],[.65,.18,.75]])cro(x,.5,z,s);for(const s of [-1,1]){box(s*1.75,.55,.7,.38,.7);cro(s*1.75,.34,.55,1.0)}hib(0,.05,.72,.38,d[1])
 },
 'pastel-cube'(g){
  const {k,l,size,d,paint:[p,t,w]}=g,ink=[p,w,t],c=(x:number,z:number,q:number,h:number,i:number)=>{const m=painted(ink[i%3],{rough:.3,wear:.25});k.box(painted(w),x,.03,z,q-.06,.06,q-.06);chest(k,m,x,.06,z,q,h-.06,q,.03);for(let j=0;j<3;j++)k.box(painted(i%3===1?t:w,{rough:.3}),x,h-.05-.05*j,z,q+.014,.014,q+.014,{b:0});bed(g,x,h-.05,z,q-.05,q-.05,M('sandstone',0xe6d2a8,{wear:0}))}
  const grape=(x:number,y:number,z:number,s:number)=>{for(let i=0;i<5;i++)l.tuft('grape',x+.10*s*cos(i*1.3),y,z+.10*s*sin(i*1.3),.75*s,.62*s,2)}
  if(size==='wing'){c(0,0,.44,.34,0);grape(0,.30,0,.60);return}
  if(size==='bed'){c(-.74,0,.56,.50,0);palm(g,-.74,.46,0,.40,.72,12,0);c(.0,.08,.50,.36,1);grape(0,.32,.08,.80);c(.74,0,.56,.62,2);bush(g,[.74,.60,0],[.32,.26,.32],'vine','bracts',d[0],40,.2,.2,1.2);return}
  c(-1.0,-.2,.80,.75,0);palm(g,-1.0,.7,-.2,1.3,1.2,16);c(.15,-.45,.70,.55,2);palm(g,.15,.5,-.45,1.9,1.3,16,-.05);c(1.2,-.15,.74,.62,1);grape(1.2,.56,-.15,1.4);c(-.1,.55,.56,.40,1);bush(g,[-.1,.40,.55],[.34,.28,.34],'vine','bracts',d[0],48,.2,.2,1.2);c(-1.85,.6,.5,.36,2);grape(-1.85,.32,.6,.85)
 },
 // Plain metal, grasses in the wind off the harbour, white and nothing else.
 zinc(g){
  const {k,l,size,r}=g,m=M('zinc',0x969ea2,{rough:.50,metal:.75,wear:.70}),t=(x:number,z:number,w:number,h:number,q:number,ry=0)=>k.in(x,0,z,()=>{
   for(const s of [-1,1]){k.skin(m,8,5,(u,v)=>[(u-.5)*w*s,h*v,s*(q/2*(.86+.14*v)+(k.low?0:.006*sin(u*9+v*4+x*7)*sin(PI*u)))],{t:.01,scale:[w,h]});k.skin(m,3,5,(u,v)=>[s*w/2*(.96+.04*v),h*v,-s*(u-.5)*q*(.86+.14*v)],{t:.01,scale:[q,h]});k.rod(m,[-w/2,h,s*q/2],[w/2,h,s*q/2],.014,.014,7);k.rod(m,[s*w/2,h,-q/2],[s*w/2,h,q/2],.014,.014,7);k.bar(m,arc(s*w*.28,h*.78,.05,.035,PI,2*PI,6),q*.485+.012,.010,0);k.box(m,0,h*.33,s*q*.459,w*.972,.013,.010)}
   // It has stood in the wet for three seasons: rust along the foot, a dent, the stencil of the pier.
   k.box(M('rust',0x6a4632,{rough:.9,wear:.6}),0,.022,0,w*.957,.044,q*.866,{b:.004});bed(g,0,h-.05,0,w-.03,q-.05)
  },{ry})
  const tub=(x:number,z:number,a:number,h:number)=>{k.turn(m,[[a*.86,0],[a*.88,.012],[a*.97,h*.46],[a*.985,h*.50],[a*.97,h*.54],[a*1.0,h*.96],[a*1.04,h*.98],[a*1.03,h],[a*.95,h],[a*.94,h*.88]],x,0,z,{n:k.low?12:26});k.turn(M('rust',0x6a4632,{rough:.9}),[[a*.875,.0],[a*.895,.03]],x,0,z,{n:k.low?12:26});for(const e of [-1,1])k.in(x,h*.80,z,()=>k.bar(m,arc(0,0,.05,.05,0,PI,7),a*1.01,.010,.012),{ry:PI/2*e+.4});earth(g,x,h-.06,z,a*.93)}
  const s=which(g)%2?1:-1,way=which(g)%5
  if(size==='wing'){if(way%2){tub(0,0,.25,.32);plant(g,0,.28,0,.34,.34,0,'prairie')}else{t(0,0,.80,.28,.38);plant(g,0,.235,0,.72,.30,0,'hydrangea')}return}
  if(size==='bed'){
   if(way===1){t(-s*.46,0,1.28,.40,.54,.03*s);plant(g,-s*.46,.355,0,1.18,.46,.03*s);t(s*.72,.13,.66,.30,.44,-.32*s);plant(g,s*.72,.255,.13,.58,.36,-.32*s,'autumn')}
   else if(way===3){tub(-s*.72,-.04,.34,.50);plant(g,-s*.72,.45,-.04,.50,.50,0,'prairie');t(s*.42,.06,1.20,.36,.50,.10*s);plant(g,s*.42,.315,.06,1.10,.42,.10*s)}
   else if(way===4){tub(-s*.60,0,.38,.44);hortensia(g,[-s*.60,.42,0],[.44,.34,.42],g.d[0],{age:.6,size:1.1});litter(g,-s*.4,.005,.44,.9,.4,9,g.d[0][0]);tub(s*.16,.16,.22,.28);l.tuft('sedge',s*.16,.22,.16,.50,.44,4);tub(s*.74,-.06,.29,.36);plant(g,s*.74,.31,-.06,.42,.42,0,'autumn')}
   else{t(0,0,way?2.05:2.2,.40,.56,.02*s);plant(g,0,.355,0,2.02,.48,.02*s)}
   return
  }
  t(0,-.3,2.8,.55,.70);plant(g,0,.505,-.3,2.6,.60,0,'prairie');t(-1.40,.62,1.1,.34,.52,.30);plant(g,-1.40,.295,.62,.98,.42,.30,'hydrangea');tub(1.10,.55,.40,.48);hortensia(g,[1.10,.46,.55],[.46,.36,.44],g.d[0],{age:.5});tub(1.78,.40,.26,.34);l.tuft('sedge',1.78,.28,.40,.55,.5,4);void r
 },
 // A market in Puebla: marigold in rows, one agave as the full stop.
 talavera(g){
  const {k,l,size,d,site,paint:[]}=g,art=(n:string)=>M('glaze',0xffffff,{art:pic(site,n),rough:.12,wear:.05}),jar=(x:number,z:number,r:number,h:number)=>{k.turn(M('glaze',0xf5ecd4,{rough:.12}),[[r*.66,0],[r*.7,.015],[r*.98,h*.55],[r*1.0,h*.70],[r*.9,h*.88],[r*1.08,h*.94],[r*1.08,h],[r*.9,h],[r*.88,h*.92]],x,0,z,{n:24});for(let i=0;i<4;i++)k.in(x,0,z,()=>{const q=(y:number)=>r*(.70+.30*sin(PI/2*min(1,y/.62)))+.002;k.skin(art('tile'),6,4,(u,w)=>{const a=(u-.5)*PI/2,y=.20+.46*w;return [q(y)*sin(a),h*y,q(y)*cos(a)]},{t:.001,back:false});k.skin(art('fret'),6,1,(u,w)=>{const a=(u-.5)*PI/2,y=.945+.05*w;return [r*1.083*sin(a),h*y,r*1.083*cos(a)]},{t:.001,back:false})},{ry:i*PI/2});earth(g,x,h*.93,z,r*.88)}
  const mar=(x:number,y:number,z:number,r:number,c:T.Color)=>{l.dome('feather',[x,y,z],[r,r*.6,r],round(120*r*r+8),.18);l.dome('marigolds',[x,y+.03,z],[r*1.05,r*.8,r*1.05],round(230*r*r+7),.19,{bloom:true,tint:c,from:0,shade:.66})},dah=(x:number,y:number,z:number,r:number)=>{bush(g,[x,y,z],[r,r*1.2,r],'rose','dahlias',d[1],round(170*r*r+12),.22,.27,1.1)}
  if(size==='wing'){jar(0,0,.27,.34);mar(0,.33,0,.27,d[0][0]);return}
  if(size==='bed'){jar(-.80,0,.34,.44);mar(-.80,.43,0,.36,d[0][0]);jar(0,-.05,.38,.40);agave(g,0,.36,-.05,.58);jar(.80,0,.34,.44);mar(.80,.43,0,.36,d[0][1]);for(const s of [-1,1])mar(s*.40,.02,.40,.2,d[0][0]);return}
  k.box(M('clay',0xb9623a),0,.10,-.35,3.4,.20,.9,{b:.02});for(let i=0;i<12;i++)k.box(art('tile'),(i-5.5)*.27,.10,.104,.18,.18,.014);k.in(0,.2,0,()=>{jar(0,-.35,.52,.56);agave(g,0,.5,-.35,.95,undefined,26);for(const s of [-1,1]){jar(s*1.15,-.35,.42,.52);dah(s*1.15,.50,-.35,.44)}});for(const [x,r,i] of [[-1.5,.36,0],[-.75,.32,1],[0,.36,0],[.75,.32,1],[1.5,.36,0]]){jar(x,.62,r*.9,.34);mar(x,.33,.62,r,d[0][i])}
 },
 // No pot at all: a kerb of wave pavement and the forest behind it.
 jungle:forest,
 // Still water. Three blooms are enough.
 lotus(g){
  const {k,l,size,d}=g,m=M('glaze',0x2f3a37,{rough:.12,wear:.1}),bowl=(x:number,z:number,r:number,h:number)=>{k.turn(m,[[r*.55,0],[r*.58,.02],[r*.52,.05],[r*.86,h*.5],[r,h*.9],[r*1.04,h*.95],[r*1.03,h],[r*.93,h],[r*.92,h*.85]],x,0,z,{n:30});const q=k.fine<.7?6:9;for(let i=0;i<q;i++)k.in(x,0,z,()=>k.bar(gilt({rough:.4}),spiral(0,h*.62,.045,.9,0,1,.3,8),r*.915,.008,.008),{ry:i*2*PI/q});k.turn(M('glaze',0x1c2a26,{rough:.03,wear:0}),[[r*.93,h*.88],[0,h*.881]],x,0,z,{n:24})}
  const lily=(x:number,y:number,z:number,r:number,n:number,b:number,up:number)=>{for(let i=0;i<n;i++){const a=i*2.4,q=r*.75*sqrt((i+.3)/n),s=r*(.55+.25*g.r()),raise=i%3===0?up*(.4+.5*g.r()):.01+.004*i;if(raise>.05)k.rod(M('glaze',0x6d8a45),[x+q*cos(a)*.8,y,z+q*sin(a)*.8],[x+q*cos(a),y+raise,z+q*sin(a)],.007,.006,5);l.card('pad',x+q*cos(a),y+raise,z+q*sin(a),s,s,{pitch:-PI/2+.12*sin(i*3),yaw:a,sway:raise>.05?.3:0,n:[0,1,0]})}for(let i=0;i<b;i++){const a=i*2.1+.6,q=r*.42*(i?1:.2),h=up*(1.05+.22*(i%2));k.rod(M('glaze',0x6d8a45),[x+q*cos(a)*.6,y,z+q*sin(a)*.6],[x+q*cos(a),y+h,z+q*sin(a)],.008,.006,5);l.tuft('lotus',x+q*cos(a),y+h-.05,z+q*sin(a),r*.62,r*.55,3,{bloom:true,tint:d[0][i%2],sway:.3})}}
  const bam=(x:number,y:number,z:number,h:number,n:number,w:number)=>canes(g,h,w,round(n*.7),[x,y,z],.24)
  if(size==='wing'){bowl(0,0,.34,.34);lily(0,.30,0,.30,8,2,.20);return}
  if(size==='bed'){bowl(-.55,.05,.56,.48);lily(-.55,.43,.05,.50,13,3,.32);bowl(.62,.12,.40,.36);lily(.62,.32,.12,.36,9,1,.22);k.in(.65,0,-.34,()=>chest(k,m,0,0,0,1.0,.30,.26));bam(.65,.26,-.34,1.25,9,.85);return}
  bowl(0,.35,.85,.62);lily(0,.55,.35,.78,20,4,.44);for(const s of [-1,1]){k.in(s*1.5,0,-.35,()=>chest(k,m,0,0,0,1.6,.40,.36));bam(s*1.5,.36,-.35,2.3,17,1.4)}bowl(1.45,.65,.44,.38);lily(1.45,.34,.65,.4,9,2,.26);bowl(-1.45,.65,.44,.38);lily(-1.45,.34,.65,.4,9,1,.26)
 },
 // Raked gravel, one stone, one pine that somebody has cut for thirty years.
 'moss-garden'(g){
  const {k,l,size}=g,c=M('oak',0xb58d5a,{wear:.15}),stone=M('stone',0x6f716c,{wear:.2}),grav=M('pebble',0xe9e4d8,{size:.3,wear:0}),moss=M('moss',0x6d8c33,{wear:0})
  const tray=(x:number,z:number,w:number,q:number,h:number)=>{k.box(c,x,h/2,z,w,h,q,{b:.006});k.box(grav,x,h+.002,z,w-.08,.012,q-.08,{b:0});for(let i=0,n=round(q/.05);i<n;i++)k.box(grav,x,h+.010,z+(i-(n-1)/2)*(q-.12)/n,w-.10,.010,.018,{b:.004})}
  const mound=(x:number,y:number,z:number,a:number,b:number,q:number)=>{k.ball(moss,x,y,z,[a,b,q],12);l.dome('moss',[x,y,z],[a,b,q],round(a*q*260+10),.12,{from:.05,sway:.02,shade:.7})}
  const cloud=(x:number,y:number,z:number,h:number)=>{const m=M('bark',0x6a4c38,{wear:.05}),p:P3[]=[[0,0,0],[.10,.26,.02],[-.04,.52,-.03],[.08,.78,.02],[.0,1,0]];for(let i=0;i<4;i++)k.rod(m,[x+p[i][0]*h,y+p[i][1]*h,z+p[i][2]*h],[x+p[i+1][0]*h,y+p[i+1][1]*h,z+p[i+1][2]*h],h*(.050-.009*i),h*(.042-.009*i),8)
   for(const [u,v,w,r] of [[.34,.34,.05,.24],[-.32,.50,-.02,.26],[.30,.66,-.08,.21],[-.20,.80,.08,.18],[.02,1.03,0,.20]]){k.rod(m,[x+.03*h,y+(v-.10)*h,z],[x+u*h,y+v*h,z+w*h],h*.018,h*.010,5);pad(g,x+u*h,y+v*h,z+w*h,r*h,r*.36*h,r*.85*h)}}
  const berry=(x:number,y:number,z:number,s:number)=>{l.dome('holly',[x,y+.18*s,z],[.20*s,.24*s,.20*s],round(18*s),.30*s,{shade:.55})}
  if(size==='wing'){tray(0,0,.74,.44,.08);mound(-.08,.07,0,.20,.10,.15);cloud(-.08,.12,0,.50);k.ball(stone,.24,.12,.06,[.09,.07,.07],8);return}
  if(size==='bed'){tray(0,0,2.3,.95,.11);mound(-.45,.10,-.05,.46,.17,.32);cloud(-.45,.22,-.08,1.0);k.ball(stone,.36,.20,-.05,[.17,.22,.14],9);k.ball(stone,.60,.15,.10,[.13,.09,.11],8);mound(.42,.10,.05,.34,.08,.24);berry(.88,.12,-.12,.85);return}
  tray(0,0,4.1,1.9,.14);mound(-.95,.13,-.2,.8,.28,.55);cloud(-.95,.34,-.25,1.75);k.ball(stone,.35,.38,-.3,[.30,.46,.24],10);k.ball(stone,.75,.22,-.05,[.26,.18,.20],9);mound(.5,.13,-.15,.62,.12,.42);berry(1.5,.14,-.35,1.7);berry(-1.8,.14,.35,1.1);cloud(1.55,.2,.35,.8);mound(1.55,.13,.35,.3,.1,.24)
  // The lantern of a tea garden.
  k.turn(stone,[[.16,0],[.10,.04],[.08,.40],[.15,.44],[.15,.48]],.15,.14,.55,{n:6});k.box(stone,.15,.70,.55,.17,.16,.17);k.turn(stone,[[.24,.78],[.20,.83],[.05,.93],[.03,.98],[0,.99]],.15,0,.55,{n:6})
 },
 // Rain-water tanks of corrugated iron, the bush growing out of them.
 'tin-tank'(g){
  const {k,l,size,d}=g,m=M('zinc',0xa4a9a8,{rough:.5,metal:.75,wear:.55}),t=(x:number,z:number,r:number,h:number)=>{const n=round(h/.038);k.turn(m,Array.from({length:n*2+1},(_,i):P2=>[r+(i%2?.009:-.004),h*i/(2*n)]),x,0,z,{n:26});k.turn(m,[[r+.004,h-.01],[r+.018,h],[r-.012,h+.006],[r-.02,h-.06]],x,0,z,{n:26});k.turn(M('rust',undefined,{wear:.2}),[[r+.011,.0],[r+.012,.05]],x,0,z,{n:26});earth(g,x,h-.05,z,r*.97,r*.97,M('soil',0x8a4a2c,{wear:0}))}
  const paw=(x:number,y:number,z:number,s:number,n:number)=>{tufts(g,'strap',x,y,z,.24*s,.24*s,3,.62*s,.46*s,{tint:C(0xd8e0c0)},3);for(let i=0;i<n;i++)l.tuft('paws',x+.10*s*cos(i*2.4),y,z+.10*s*sin(i*2.4),.55*s,.92*s*(.85+.3*g.r()),2,{bloom:true,tint:d[i%3===2?1:0][0]})}
  const grassTree=(x:number,y:number,z:number,h:number,s:number)=>{k.turn(M('bark',0x2c2420,{wear:0}),[[.10*s,0],[.12*s,h*.3],[.11*s,h]],x,y,z,{n:10});for(let i=0;i<9;i++)l.tuft('grass',x,y+h-.03,z,.95*s,.72*s,1,{pitch:-.2+.1*i,tint:C(0xc2cfa0)});for(let i=0;i<14;i++)l.frond('grass',x,y+h,z,.62*s,.30*s,i*2.4,.55-.1*(i%3),1.3,{tint:C(0xb7c795)});k.rod(M('bark',0x5a4430),[x,y+h+.1,z],[x+.04,y+h+1.05*s,z],.020*s,.026*s,7)}
  if(size==='wing'){t(0,0,.27,.32);paw(0,.27,0,.52,4);return}
  if(size==='bed'){t(-.66,0,.44,.44);paw(-.66,.38,0,.92,7);t(.58,-.02,.36,.60);grassTree(.58,.54,-.02,.22,.72);k.ball(M('sandstone',0xb9704a),.05,.10,.36,[.22,.15,.17],9);return}
  t(-1.15,-.2,.70,.75);grassTree(-1.15,.70,-.2,.55,1.15);t(.35,-.35,.60,.55);paw(.35,.5,-.35,1.3,10);t(1.55,.05,.48,.42);paw(1.55,.37,.05,1.05,7);grassTree(-.2,0,.65,.35,.9);for(const [x,z,q] of [[.65,.75,.36],[-1.9,.6,.30],[1.05,.95,.2]])k.ball(M('sandstone',0xb9704a),x,q*.4,z,[q,q*.7,q*.8],9)
 },
 // Laid as the flood left it.
 boulders(g){
  const {k,l,size,d}=g,m=M('sandstone',0xcf8a5a,{wear:.15}),rock=(x:number,z:number,a:number,h:number,b:number,q=0)=>k.in(x,0,z,()=>{const f=(t:number,p:number)=>1+.13*sin(t*3+q)*cos(p*2+q*2)+.07*sin(t*7+q*3+p*4);k.skin(m,14,8,(u,v)=>{const t=-u*2*PI,p=-.35+v*(PI/2+.35),c=Math.max(.0,cos(p))**.6;return [a*c*cos(t)*f(t,p),h*sin(p)**1*f(t,p)*.98,b*c*sin(t)*f(t,p)]},{t:.001,back:false,scale:[a*5,h*2]})},{ry:q})
  const dry=(x:number,z:number,w:number,q:number,n:number,s=1)=>tufts(g,'dune',x,0,z,w,q,n,.52*s,.60*s,{tint:C(0xf0dcae)},3),rose=(x:number,y:number,z:number,s:number)=>{l.dome('oleander',[x,y,z],[.2*s,.16*s,.2*s],10,.24*s);l.dome('oleanders',[x,y+.05*s,z],[.24*s,.2*s,.24*s],12,.22*s,{bloom:true,tints:d[0],shade:.7})}
  if(size==='wing'){rock(-.12,0,.26,.30,.20,1);rock(.20,.06,.16,.17,.14,2);dry(.12,-.10,.5,.12,5,.75);rose(-.34,.04,.14,.6);return}
  if(size==='bed'){rock(-.62,-.05,.46,.52,.36,1);rock(.10,.10,.32,.30,.26,3);rock(.80,-.02,.38,.40,.30,2);palm(g,.36,0,-.20,.35,.85,12);dry(-.1,-.18,2.0,.2,11);rose(-.18,.05,.36,.95);rose(1.02,.03,.30,.8);dry(.4,.42,.7,.12,5,.7);return}
  rock(-1.3,-.2,.85,1.05,.65,1);rock(.05,-.45,.62,.70,.5,3);rock(1.35,-.1,.72,.78,.55,2);rock(-.35,.55,.40,.34,.32,5);rock(.85,.70,.30,.26,.26,4);palm(g,-.45,0,-.6,2.4,1.5,18);palm(g,.75,0,-.55,1.7,1.3,16,-.06);dry(0,.15,3.6,.7,22,1.15);rose(-.75,.05,.75,1.3);rose(.3,.05,.85,1.2);rose(1.7,.05,.6,1.0)
 },
 'white-jar'(g){
  const {k,l,size,d}=g,m=M('plaster',0xf7f2e6,{rough:.75,wear:.45}),jar=(x:number,z:number,s:number)=>{k.turn(m,[[.15,0],[.17,.02],[.27,.22],[.31,.42],[.29,.58],[.20,.70],[.185,.73],[.235,.765],[.24,.79],[.20,.80],[.175,.74]],x,0,z,{n:24,s:[s,s,s]});for(const e of [-1,1])k.in(x,0,z,()=>k.bar(m,arc(e*.235,.60,.055,.075,-PI/2,PI/2,6).map(([a,b]):P2=>[e>0?a:-Math.abs(-a-0),b]),0,.026,.03),{s,ry:.4});earth(g,x,.74*s,z,.18*s)}
  const boug=(x:number,y:number,z:number,s:number)=>bougain(g,x,y,z,s,{canes:round(8+4*s),dye:round(x*3+9)%2}),ros=(x:number,y:number,z:number,w:number,n:number,s=1)=>{tufts(g,'fir',x,y,z,w,w*.6,n,.34*s,.42*s,{tint:C(0xe6f0e0)},3);tufts(g,'lavenders',x,y,z,w,w*.6,round(n*.7),.3*s,.44*s,{bloom:true,tint:d[1][0]},2)}
  if(size==='wing'){jar(0,0,.56);boug(0,.45,0,.68);return}
  if(size==='bed'){jar(-.72,0,.98);boug(-.72,.78,0,1.05);jar(.10,.10,.68);ros(.10,.50,.10,.22,5,.9);jar(.84,-.02,.86);tree(g,.84,.64,-.02,.66,.34,'olive',{n:46,size:.34,core:false});ros(-.26,0,.40,.5,6,.8);return}
  jar(-1.3,-.1,1.25);boug(-1.3,1.0,-.1,1.4);jar(1.35,-.05,1.05);boug(1.35,.83,-.05,1.15);jar(-.45,.65,.80);ros(-.45,.6,.65,.3,6);jar(.55,.62,.62);boug(.55,.5,.62,.7);k.turn(m,[[.75,0],[.75,.32],[.62,.34],[.62,.28]],0,0,-.5,{n:22});earth(g,0,.28,-.5,.64);for(const s of [-1,1])k.rod(M('bark',0x8d8674),[s*.04,.28,-.5],[s*.24,1.5,-.5+s*.06],.09,.05,8);for(const [x,y,r] of [[-.42,1.85,.5],[.46,1.95,.52],[0,2.25,.5]])l.dome('olive',[x,y,-.5],[r,r*.8,r],62,.42,{from:-.7,shade:.5});ros(0,.3,-.45,1.0,9)
 },
 // Tiles have the pattern, plants stay plain: blue heads, one aloe.
 'tile-box'(g){
  const {k,l,size,site,paint:[b]}=g,s=M('plaster',0xf6f1e4,{wear:.4}),art=M('glaze',0xffffff,{art:pic(site,'tile'),rough:.12,wear:.08}),box=(x:number,z:number,w:number,h:number,q:number)=>{chest(k,s,x,0,z,w,h,q,.05);const t=k.fine<.7?.23:.17,n=max(1,round((w-.06)/t)),e=max(1,round((h-.10)/t)),u=(w-.06)/n,v=(h-.10)/e,f=max(1,round((q-.06)/t)),y=(q-.06)/f;for(let j=0;j<e;j++){for(let i=0;i<n;i++)for(const o of [-1,1])k.box(art,x+(i-(n-1)/2)*u,.07+v*(j+.5),z+o*(q/2+.002),u-.004,v-.004,.012,{b:.002});for(let i=0;i<f;i++)for(const o of [-1,1])k.in(x+o*(w/2+.002),.07+v*(j+.5),z+(i-(f-1)/2)*y,()=>k.box(art,0,0,0,y-.004,v-.004,.012,{b:.002}),{ry:PI/2})}for(const o of [-1,1]){k.box(painted(b,{rough:.14}),x,h,z+o*(q/2-.02),w+.04,.03,.075);k.box(painted(b,{rough:.14}),x+o*(w/2-.02),h,z,.075,.03,q-.06)}bed(g,x,h-.04,z,w-.08,q-.08)}
  const ag=(x:number,y:number,z:number,w:number,n:number,s:number)=>lilies(g,x,y,z,w,.28,round(n*1.8),s*.92),aloe=(x:number,y:number,z:number,s:number,fl=true)=>{agave(g,x,y,z,s,M('glaze',0x6f9a72,{rough:.5,wear:0}),18);if(fl)for(let i=0;i<3;i++)l.tuft('lavenders',x+.04*i,y+s*.3,z,.26*s,.95*s,2,{bloom:true,tint:C(0xe8622a)})}
  if(size==='wing'){box(0,0,.56,.34,.40);ag(0,.30,0,.34,5,.52);return}
  if(size==='bed'&&which(g)%2){const s=which(g)%4===1?1:-1;box(-s*.34,0,1.36,.40,.50);plant(g,-s*.34,.375,0,1.24,.40);box(s*.74,.06,.50,.50,.50);aloe(s*.74,.46,.06,.50);return}
  if(size==='bed'){box(0,0,1.0,.46,.54);ag(0,.42,0,.8,11,.92);for(const o of [-1,1]){box(o*.86,.02,.50,.36,.50);aloe(o*.86,.32,.02,.46)}return}
  box(0,-.35,2.2,.62,.66);ag(0,.58,-.35,1.9,24,1.15);for(const o of [-1,1]){box(o*1.55,.1,.74,.48,.74);aloe(o*1.55,.44,.1,.75);box(o*.72,.55,.66,.34,.5);ag(o*.72,.3,.55,.5,7,.75)}
 },
 // Geraniums on a wall, each pot in a ring of iron.
 'pot-wall'(g){
  const {k,l,size,d,paint:[w,b]}=g,m=M('plaster',w,{wear:.55}),t=M('clay',0xc06a42,{wear:.4}),wall=(x:number,z:number,a:number,h:number,ry=0)=>k.in(x,0,z,()=>{k.box(M('plaster',0xd9a63f,{wear:.6}),0,.09,0,a+.012,.18,.232,{b:.004});k.box(m,0,h/2,0,a,h,.22,{b:.012});for(const s of [-1,1])k.in(0,0,0,()=>pantiles(k,t,-a/2-.02,a/2+.02,h+.05,.0,.17,.06,.10),{ry:s>0?0:PI});k.rod(t,[-a/2-.03,h+.082,0],[a/2+.03,h+.082,0],.036,.036,8)},{ry})
  const hang=(x:number,y:number,z:number,s:number,c:number,p:T.Color[])=>{k.turn(painted(c,{rough:.2,wear:.3}),[[.055*s,0],[.085*s,.13*s],[.095*s,.13*s],[.095*s,.155*s],[.08*s,.155*s]],x,y,z,{n:12});k.in(x,y+.10*s,z,()=>k.bar(iron(0x1b1d20),arc(0,0,.088*s,.088*s,0,2*PI,12).slice(0,-1),0,.008,.012,true),{rx:PI/2});bush(g,[x,y+.15*s,z],[.13*s,.11*s,.12*s],'geranium','geraniums',p,round(13*s),.17*s,.17*s,1.2);l.trail('geranium',x,y+.15*s,z,.10*s,.10*s,.18*s,3,{arc:[-.8,.8],w:.13*s})}
  const foot=(x:number,z:number,r:number)=>{pot(k,t,x,z,r,r*1.35);bush(g,[x,r*1.3,z],[r*1.15,r*.95,r*1.15],'geranium','geraniums',d[0],round(300*r*r+16),.22,.21,1.2)}
  if(size==='wing'){wall(0,-.05,.78,.52);hang(-.20,.24,.10,1,b,d[0]);hang(.20,.24,.10,1,b,d[1]);return}
  if(size==='bed'){wall(0,-.2,2.0,.95);for(let i=0;i<4;i++)hang((i-1.5)*.46,.58,-.02,1.15,b,d[i%2]);for(let i=0;i<3;i++)hang((i-1)*.46,.26,-.02,1.15,b,d[(i+1)%2]);for(const s of [-1,1])foot(s*1.02,.26,.20);return}
  wall(-.95,-.35,2.2,1.35,.12);wall(1.15,-.30,1.9,.95,-.22);for(let j=0;j<3;j++)for(let i=0;i<4;i++)hang(-.95+(i-1.5)*.5+(j%2)*.12,.28+.34*j,-.15+(i-1.5)*-.055,1.2,b,d[(i+j)%2]);for(let i=0;i<4;i++)hang(1.15+(i-1.5)*.42,.52,-.08+(i-1.5)*.09,1.2,b,d[i%2]);for(const [x,z,r] of [[-1.7,.35,.30],[-.4,.45,.24],[.35,.6,.32],[1.8,.35,.27]])foot(x,z,r)
 },
 // A serpent of broken tile, planted along its back.
 'broken-tile'(g){
  const {k,l,size,d,site}=g,a=(n:string,p?:[number,number,number,number])=>M('glaze',0xffffff,{art:pic(site,n,p),rough:.13,wear:.05}),snake=(len:number,h:number,amp:number,z0:number,th:number)=>{const n=round(len/.28),X=(u:number)=>(u-.5)*len,Z=(u:number)=>z0+amp*sin(u*len*2.1),H=(u:number)=>h*(1+.16*sin(u*len*4.2+1));for(let i=0;i<n;i++){const p:[number,number,number,number]=[(i%4)/4,0,(i%4+1)/4,.5],q=(u:number)=>(i+u)/n;for(const s of [-1,1])k.skin(a('shards',p),3,3,(u,v)=>{const t=q(s>0?u:1-u);return [X(t),H(t)*v,Z(t)+s*(th/2+.03*sin(PI*v))]},{t:.001,back:false});k.skin(a('white',[(i%3)/3,0,(i%3+1)/3,.4]),3,3,(u,v)=>{const t=q(u),c=PI*(v);return [X(t),H(t)+.035*sin(c),Z(t)+(th/2+.015)*cos(c)]},{t:.001,back:false})}for(const s of [0,1])k.turn(a('sun'),[[th*.62,0],[th*.66,H(s)*.9],[th*.4,H(s)+.05],[0,H(s)+.07]],X(s),0,Z(s),{n:12})
   return {X,Z,H}}
  const lan=(x:number,y:number,z:number,r:number,p:T.Color[])=>{l.dome('rose',[x,y,z],[r,r*.6,r],round(170*r*r+9),.18);l.dome('lantana',[x,y+.03,z],[r*1.05,r*.8,r*1.05],round(260*r*r+8),.19,{bloom:true,tints:p,from:-.05,shade:.65})},lav=(x:number,y:number,z:number,w:number,q:number,n:number,s=1)=>{tufts(g,'lavender',x,y,z,w,q,n,.34*s,.30*s,{},2);tufts(g,'lavenders',x,y,z,w,q,n,.36*s,.46*s,{bloom:true,tint:d[1][0]},2)}
  if(size==='wing'){k.turn(a('shards'),[[.20,0],[.28,.12],[.30,.22],[.26,.30],[.22,.30]],0,0,0,{n:18});k.in(0,.30,0,()=>k.bar(a('white'),arc(0,0,.25,.25,0,2*PI,20).slice(0,-1),0,.05,.03,true),{rx:PI/2});earth(g,0,.27,0,.22);lan(0,.30,0,.25,d[0]);return}
  if(size==='bed'){const {X,Z}=snake(2.25,.36,.14,.16,.17);for(const u of [.12,.36,.62,.88])lan(X(u),.12,Z(u)-.32,.27,d[0]);lav(0,.0,-.34,1.9,.2,9);palm(g,.1,0,-.36,.32,.75,11,0);return}
  const {X,Z}=snake(4.0,.52,.22,.35,.24);palm(g,-.7,0,-.5,1.9,1.35,17);palm(g,.8,0,-.45,1.3,1.15,15,-.05);for(let i=0;i<7;i++){const u=(i+.5)/7;lan(X(u),.22,Z(u)-.46,.38,d[0])}lav(0,0,-.65,3.2,.3,16,1.2);k.turn(a('blue'),[[.30,0],[.36,.10],[.30,.55],[.34,.60],[.30,.66],[.26,.62]],1.75,0,.75,{n:16});lan(1.75,.62,.75,.32,d[0])
 }
}
export type Place={x:number,z:number,yaw?:number,size?:Size,seed?:number,low?:boolean,y?:number,fine?:number,way?:number}
// Between `openRing` and `closeRing` everything goes into one lot. A planter
// asked for at any other time stands there at once.
export const openRing=(root:T.Object3D,site:number,low:boolean)=>(comeTo(site),openLot(root,{site,low,craft:new Craft(low,site),leaves:new Leaves(low,site),wings:[]}))
export const finish=(to:T.Object3D,site:number,k:Craft,l:Leaves,low:boolean,depth:boolean)=>{
 const out:T.Mesh[]=[]
 if(k.idx.length){const m=k.build(craftMaterial(site,low,!!stops[site]?.sand,hasArt(site)?()=>artwork(site,low):undefined),depth,true);m.name='Planters';strips(m);to.add(m);out.push(m)}
 if(l.idx.length){const m=l.build();strips(m);to.add(m);out.push(m)}
 return out
}
export function closeRing(root:T.Object3D){
 const lot=closeLot(root);if(!lot)return []
 const {craft:k,leaves:l,site,low,wings}=lot
 // Under the name of the beds the roof and the far shadows of a ring find it.
 const to=new T.Group();to.name='Flower border';root.add(to);const out=finish(to,site,k,l,low,false);if(k.idx.length){
  // Its corners stay in reach as well: the first wing that rocks (fence-rock.ts) had them read back from the card, a stop of 12 ms (web/view/let-go.ts).
  out[0].userData.wings=wings;out[0].userData.points=out[0].geometry.getAttribute('position').array
 }
 return out
}
// The same vessel for someone who builds it into a larger piece.
export const vessel=(site:number,size:Size,k:Craft,l:Leaves,way?:number)=>{const id=identity(site);makes[id.vessel]({k,l,size,site,paint:id.paint,d:id.dyes.map(p=>[...dyes(p)]),r:l.r,way})}
export function planter(parent:T.Object3D,site:number,{x,z,y=0,yaw=0,size='wing',seed=1,low=false,fine=1,way}:Place){
 if(low)fine=min(fine,.3)
 const k=new Craft(low,seed*13+site,fine),l=new Leaves(low,seed*17+site,fine)
 vessel(site,size,k,l,way)
 // Nobody sets out pots with a ruler. Each is turned a little, one has been on a cart too
 // often and is smaller, and what grows in it is taller or shorter than next door. The
 // garden of a corner is built where it stands and stays as it is.
 const odd=(n:number)=>{const q=Math.sin(seed*12.9898+site*78.233+n*37.719+x*1.31+z*.77)*43758.5453;return q-Math.floor(q)},loose=size==='corner'?0:size==='bed'?.4:1,s=1-loose*(odd(1)<.22?.17:.07*odd(2))
 const at=new T.Matrix4().makeRotationY(yaw+loose*(odd(3)-.5)*.62).scale(new T.Vector3(s,s,s)).setPosition(x+loose*.10*(odd(4)-.5),y,z+loose*.10*(odd(5)-.5)),grown=new T.Matrix4().makeScale(1,1+(size==='corner'?.10:.26)*(odd(6)-.55),1);parent.updateWorldMatrix(true,false)
 const lot=ringLot(parent)
 if(lot){at.premultiply(parent.matrixWorld);lot.craft.take(k,at);lot.leaves.take(l,at.clone().multiply(grown));return}
 const g=new T.Group();g.name='Planter';g.applyMatrix4(at);parent.add(g);finish(g,site,k,l,low,true);return g
}
// A row of vessels for a look at the family.
export async function demo(root:T.Group,{low}:{low:boolean},only:number[],size:Size='bed',where:[number,number]=[-12,42],step=2.8,turn=0){
 await Promise.all([loadCraft(),loadGreens()])
 only.forEach((s,i)=>planter(root,s,{x:where[0]+(i-(only.length-1)/2)*step,z:where[1],yaw:turn,size,seed:i+3,low}))
}

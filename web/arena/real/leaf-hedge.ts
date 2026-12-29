// A clipped hedge as it looks from the saddle a few metres off (Barcelona, photographs 0339, 0041, 0056): no green box but sprigs as long
// as a hand that stand out and up from it, lighter where the shears let them go for three weeks, and nearly black in between. Behind the
// boards nobody sees its foot, so its leaves begin where the boards end.
import * as T from 'three'
import type {P3} from '../fences-craft'
import {breeze,Leaves,type Twig} from '../planters-leaves'
import {lot} from '../lived'
import {hedgeSkin} from '../../nature/hedge-face'

const {sin,cos,hypot,min,max,round,PI}=Math
export type Clipped={a:readonly [number,number],b:readonly [number,number],h:number,w:number,y?:number,
 // From which height on it carries leaves, and on which side: towards the ring where nothing is said.
 from?:number,side?:1|-1,ends?:string}
export type Leafy={twig?:Twig,s?:number,every?:number,tint?:readonly [number,number,number],heart?:number,shoots?:number,seed:number,name?:string,
 // Small leaves close together: between the sprigs one sees more leaves and no darkness. Times the green of box.
 skin?:readonly [number,number,number],
 // The size of those leaves, 1 for box.
 grain?:number,
 // Tufts as large as two hands and the dark between them, which one still sees across the ring where single leaves have run together. 0 is none.
 tufts?:number,
 // Nobody cuts it: how many metres its shoots stand out of the body, some more and some less, and as much less there is inside.
 loose?:number}
export function leafHedge(root:T.Object3D,rows:readonly Clipped[],low:boolean,o:Leafy){
 const l=new Leaves(low,o.seed*5+1),pos:number[]=[],idx:number[]=[],tint=new T.Color(),[tr,tg,tb]=o.tint??[1,1,1],twig=o.twig??'bayT',s0=o.s??.46,every=(o.every??.15)*(low?2.3:1)
 // Lumps and hollows that nobody meant: the same in every piece, so that two pieces meet.
 const lump=(x:number,y:number,z:number)=>.5*sin(x*2.3+z*1.7+y*2.1)+.3*sin(x*5.1-z*4.3+y*4.7+1.3)+.2*sin(x*9.7+z*8.9-y*8.3+2.1)
 const tuft=o.tufts??0,tuftAt=(x:number,y:number,z:number)=>tuft?tuft*(.75*sin(x*13.1+z*14.3+1.7*sin(y*9.1+x*2.9))*sin(y*15.7-x*4.1+z*3.7+1.9*sin(z*5.3+x*6.1))+.40*sin(x*29+z*31+2*sin(y*21))*sin(y*33+x*7-z*9)):0
 for(const [i,q] of rows.entries()){
  const {a,b,h,w,y:Y=0}=q,L=hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)continue
  const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,side=q.side??((-uz)*-mx+ux*-mz>0?1:-1),ox=-uz*side,oz=ux*side,from=q.from??.02,at=(u:number,v:number,d:number):P3=>[a[0]+ux*u+ox*d,Y+v,a[1]+uz*u+oz*d]
  const tall=(u:number)=>h*(1+.022*sin(u*.7+i)+.014*sin(u*2.3+i*2))
  // The dark inside.
  const n=max(1,round(L/(low?2:.9))),base=pos.length/3,ring:readonly (readonly [number,number])[]=o.skin?[[-.48,0],[-.50,.5],[-.49,.93],[-.40,.985],[.40,.985],[.49,.93],[.50,.5],[.48,0]]:[[-.42,0],[-.42,.93],[-.30,.965],[.30,.965],[.42,.93],[.42,0]],m=ring.length
  for(let k=0;k<=n;k++){const u=L*k/n;for(const [d,v] of ring)pos.push(...at(o.loose?u*(1-o.loose)+L*o.loose*.5:u,v*tall(u)*(1-.55*(o.loose??0)),d*w*(1-1.5*(o.loose??0))));if(k)for(let j=1;j<m;j++){const c=base+k*m+j,e=c-m;side>0?idx.push(e-1,c-1,e,e,c-1,c):idx.push(e-1,e,c-1,e,c,c-1)}}
  for(const k of [0,n])for(let j=1;j<m-1;j++)idx.push(base+k*m,base+k*m+j,base+k*m+j+1)
  const lay=(p:P3,N:P3,up:number,k:number,edge:number)=>{const r=(j:number)=>lot([o.seed+i,k,j]),t_=tuftAt(...p),g=lump(...p)+.8*t_,out=.035+.055*g+.05*r(1)+(o.loose??0)*(1.3*r(11)*r(12)+.5*g),deep=r(2)*r(2),f=(.64+.52*r(3))*(1+.30*g)*(1-.42*deep)*(.86+.22*edge)*max(.42,1+.85*t_),young=r(4)<.16+.10*g?1:0
   tint.setRGB(tr*f*(1+.55*young),tg*f*(1+.34*young),tb*f*(1-.10*young))
   l.twig(twig,p[0]+N[0]*(out-.07*(1+deep)),p[1]+N[1]*(out-.07)-.02,p[2]+N[2]*(out-.07*(1+deep)),[N[0]*.85+(r(5)-.5)*1.1,up+(r(6)-.5)*.7,N[2]*.85+(r(7)-.5)*1.1],s0*(low?2.2:1)*(.72+.62*r(8)),r(9)*PI,{n:[N[0]*.85,.30+N[1]*.7,N[2]*.85],ao:min(1,(.52+.22*g+.34*edge)*(1-.45*deep)),sway:.10+.12*edge,tint})}
  const nu=round(L/every),nv=max(1,round((h-from)/every));let k=0
  for(let x=0;x<nu;x++)for(let v=0;v<nv;v++){k++;const r=(j:number)=>lot([o.seed+i,k,j+20]),u=L*min(.999,(x+.5+.9*(r(1)-.5))/nu),t=(v+.5+.9*(r(2)-.5))/nv,y=from+(tall(u)-from)*min(1,max(0,t));lay(at(u,y,w/2),[ox,0,oz],.55+.5*t,k,t*t)}
  const nw=max(1,round(w/every));for(let x=0;x<nu;x++)for(let v=0;v<nw;v++){k++;const r=(j:number)=>lot([o.seed+i,k,j+20]),u=L*min(.999,(x+.5+.9*(r(1)-.5))/nu),d=w*((v+.5+.9*(r(2)-.5))/nw-.5);lay(at(u,tall(u),d),[ox*.25*(d/w*2),.9,oz*.25*(d/w*2)],1.1,k,1)
   // Shoots since the last cut.
   if(r(3)<(o.shoots??.10)&&!low){const g=1.2+1.0*r(4),p=at(u,tall(u)-.03,d);tint.setRGB(tr*1.45,tg*1.30,tb*.85);l.twig(twig,...p,[(r(5)-.5)*.5,1,(r(6)-.5)*.5],s0*g,r(7)*PI,{ao:.92,sway:.3,tint,n:[ox*.4,.8,oz*.4]})}}
  // The two ends, where one can walk round it.
  for(const e of q.ends??''){const E=e==='a'?-1:1,U=e==='a'?0:L,ne=round(w/every);for(let x=0;x<ne;x++)for(let v=0;v<nv;v++){k++;const r=(j:number)=>lot([o.seed+i,k,j+20]),t=(v+.5+.9*(r(2)-.5))/nv;lay(at(U,from+(h-from)*min(1,max(0,t)),w*((x+.5+.9*(r(1)-.5))/ne-.5)),[ux*E,0,uz*E],.55+.5*t,k,t*t)}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
 const core=new T.Mesh(g,o.skin?hedgeSkin(low,o.skin,o.grain):new T.MeshStandardMaterial({color:o.heart??0x141c0b,roughness:1,side:T.DoubleSide}));if(o.skin)core.onBeforeRender=()=>breeze();core.name=(o.name??'Leaves of the hedge')+', inside';core.castShadow=core.receiveShadow=true;root.add(core)
 const m=l.build();m.name=o.name??'Leaves of the hedge';m.castShadow=false;root.add(m);return m
}

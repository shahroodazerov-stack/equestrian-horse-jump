// Shrubs that nobody clips, each one by itself (Barcelona, photographs 0246, 0270: laurel, viburnum and grey germander in the strip of earth
// before the terrace). A few stems, a round mass of leaves at the end of each, light on the tops, holes between the masses through which one
// sees what is behind, and long shoots of this summer that stand out of it all and nod in the wind.
import * as T from 'three'
import {Leaves,type Twig} from '../planters-leaves'
import {lot} from '../lived'
import type {P3} from '../fences-craft'

const {sin,cos,PI,max,min,sqrt,round}=Math
export type Shrub={x:number,z:number,
 // From which height on it is seen, how high it is, half its width, half its depth, and along which way that width lies.
 from:number,h:number,r:number,deep:number,yaw:number,kind:number,seed:number}
export type Habit={twig:Twig,s:number,dense:number,tint:P3,young:P3,heart:number,masses:number,shoots:number,name:string}
export function thicket(root:T.Object3D,list:readonly Shrub[],habits:readonly Habit[],low:boolean){
 for(const [k,o] of habits.entries()){
  const mine=list.filter(q=>q.kind===k);if(!mine.length)continue
  const l=new Leaves(low,k*7+3),tint=new T.Color(),pos:number[]=[],nor:number[]=[],idx:number[]=[],[tr,tg,tb]=o.tint,[yr,yg,yb]=o.young
  for(const q of mine){
   const r=(i:number,j=0)=>lot([q.seed,i,j+77]),c=cos(q.yaw),s=sin(q.yaw),H=q.h-q.from,at=(a:number,y:number,d:number):P3=>[q.x+a*c+d*s,y,q.z-a*s+d*c],n=max(2,round(o.masses*q.r/.9*(.8+.5*r(1))))
   for(let m=0;m<n;m++){
    // The middle one is the highest, those at the side hang lower and further forward.
    const u=n<2?0:(m+.5)/n*2-1,big=(.40+.22*r(2,m))*min(1,1.9/n+.35),A=u*(q.r-big*.7)+.12*(r(3,m)-.5),top=q.from+H*(1-.42*u*u-.24*r(4,m)*(m?1:0)),R:P3=[big*(1.05+.3*r(5,m)),min(.62*H+.12,big*(.95+.35*r(6,m))),q.deep*(.62+.35*r(7,m))],D=(r(8,m)-.5)*q.deep*.7,Y=top-R[1],turn=6.3*r(9,m)
    // The dark in the middle of it: no ball, but as lumpy as what grows round it.
    const base=pos.length/3,U=low?6:9,V=low?3:5;for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){const t=i/U*2*PI,b=-.35*PI+j/V*.85*PI,w=.58*(1+.16*sin(t*3+turn)+.12*sin(b*5+t*2)),p=at(A+R[0]*w*cos(t)*cos(b),Y+R[1]*w*sin(b),D+R[2]*w*sin(t)*cos(b));pos.push(...p);const N=at(cos(t)*cos(b),sin(b),sin(t)*cos(b));nor.push(N[0]-q.x,N[1],N[2]-q.z);if(i<U&&j<V){const e=base+j*(U+1)+i;idx.push(e,e+U+1,e+1,e+1,e+U+1,e+U+2)}}
    const count=round(o.dense*(R[0]*R[1]+R[1]*R[2]+R[0]*R[2])*(low?.28:1))
    for(let i=0;i<count;i++){
     const f=(j:number)=>r(20+j,m*997+i),v=1-1.55*(i+.5)/count,t=i*2.39996+turn,w=sqrt(max(0,1-v*v)),N:P3=[w*cos(t),v,w*sin(t)]
     // Boughs: where one ends there is a lump, where none is a hollow.
     const lump=sin(t*2+turn*3+v*4)*.5+sin(t*5-v*7+turn)*.3+sin(t*3+v*13)*.2,deep=f(1)*f(1),g=(.90+.13*lump+.16*f(2))*(1-.34*deep),p=at(A+N[0]*R[0]*g,Y+N[1]*R[1]*g,D+N[2]*R[2]*g);if(p[1]<q.from)continue
     const O=at(N[0],0,N[2]),out:P3=[O[0]-q.x,N[1],O[2]-q.z],lit=.5+.5*N[1],shade=(.62+.42*lit+.20*lump)*(1-.46*deep)*(.82+.34*f(3)),young=f(4)<.10+.22*lit*max(0,.4+lump)?1:0
     tint.setRGB((young?yr:tr)*shade,(young?yg:tg)*shade,(young?yb:tb)*shade)
     l.twig(o.twig,p[0]-out[0]*.10,p[1]-out[1]*.06-.05,p[2]-out[2]*.10,[out[0]*.55+(f(5)-.5)*1.2,.62+.35*out[1]+(f(6)-.5)*.6,out[2]*.55+(f(7)-.5)*1.2],o.s*(low?1.9:1)*(.66+.62*f(8)),(f(9)-.5)*1.5,{out:[out[0]+(f(10)-.5)*.7,out[1]*.7+.32+(f(11)-.5)*.5,out[2]+(f(12)-.5)*.7],n:[out[0]*.8,.32+out[1]*.7,out[2]*.8],ao:min(1,.50+.34*lit+.20*lump)*(1-.42*deep),sway:.14+.22*lit,tint})}
    for(let i=0,e=low?0:round(o.shoots*(.6+r(10,m)));i<e;i++){const f=(j:number)=>r(50+j,m*31+i),p=at(A+(f(1)-.5)*1.5*R[0],Y+R[1]*(.62+.3*f(2)),D+(f(3)-.5)*R[2]);tint.setRGB(yr*.95,yg*.95,yb*.95);l.twig(o.twig,...p,[(f(4)-.5)*.75,1,(f(5)-.5)*.75],o.s*(1.05+.75*f(6)),f(7)*PI,{ao:.95,sway:.55,tint,n:[0,.9,.2]})}
   }}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(idx)
  const core=new T.Mesh(g,new T.MeshStandardMaterial({color:o.heart,roughness:1,side:T.DoubleSide}));core.name=o.name+', inside';core.castShadow=core.receiveShadow=true;root.add(core)
  const e=l.build();e.name=o.name;e.castShadow=false;root.add(e)
 }
}

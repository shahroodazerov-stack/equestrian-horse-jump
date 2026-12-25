// The rope that keeps people off the ride: cleft stakes, driven in by hand, each leaning a little its own way, their
// heads painted in the colour of the show, and a cotton rope that hangs from a turn round every one of them. The grass
// has grown up round the feet. One mesh for a fence.
import * as T from 'three'
import {Kit,L,houseMaterial,type C,type P} from '../wild-houses'
import {limb} from './place-kit'

const timber:Record<string,C>={heather:[.33,.29,.235],autumn:[.35,.265,.175],bluegrass:[.38,.29,.19],alps:[.44,.32,.19],jungle:[.36,.27,.17],shore:[.42,.385,.33],blossom:[.40,.30,.19],lavender:[.36,.26,.165]}
const chance=(a:number,b:number)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)}
// Runs of stakes: the ground under each of them, in the frame of the fence.
export function roping(root:T.Object3D,land:string,ink:number,runs:readonly (readonly P[])[],low:boolean){
 // Turns and knots close by, bare stakes and a line from fifty metres on, nothing where a stake is thinner than a pixel.
 const o=new T.LOD();o.name='Course rope '+land;for(const [far,from] of low?[[true,0]] as const:[[false,0],[true,58]] as const){const m=made(land,ink,runs,far);if(m)o.addLevel(m,from,.06)}
 if(!o.levels.length)return
 o.addLevel(new T.Group(),low?120:190,.06);root.add(o)
}
function made(land:string,ink:number,runs:readonly (readonly P[])[],low:boolean){
 const k=new Kit(),wood=timber[land]??timber.autumn,c=new T.Color(ink),paint:C=[c.r,c.g,c.b],cord:C=[.64,.60,.50]
 for(const run of runs){const heads:P[]=[]
  for(const [x,y,z] of run){const s=x*3.1+z*1.7,q=(i:number)=>chance(s,i),h=1.06+.13*(q(1)-.5),lx=(q(2)-.5)*.11,lz=(q(3)-.5)*.11,r=.034+.010*q(4),v=.80+.36*q(5),t:C=[wood[0]*v,wood[1]*v,wood[2]*v],at=(u:number):P=>[x+lx*u+.010*Math.sin(u*5+s),y+h*u,z+lz*u+.010*Math.cos(u*4+s)]
   limb(k,low?[at(-.2),at(1)]:[at(-.2),at(.3),at(.62),at(.86)],r*1.12,r*.96,low?4:7,t,.30,L.boards);if(!low)limb(k,[at(.86),at(.985)],r*1.02,r*.92,7,paint,.26,L.boards)
   const a=at(.80);heads.push(a)
   // The turn round the stake and the short end that is left of it.
   if(!low){for(let j=0;j<2;j++)limb(k,Array.from({length:8},(_,i):P=>{const w=i/7*6.283;return [a[0]+(r+.009)*Math.cos(w),a[1]+(j-.5)*.021+.010*i/7,a[2]+(r+.009)*Math.sin(w)]}),.0095,.0095,5,cord,.05,L.plain)
    const e=q(6)*6.283,d=r+.012;limb(k,[[a[0]+d*Math.cos(e),a[1],a[2]+d*Math.sin(e)],[a[0]+(d+.030)*Math.cos(e),a[1]-.06,a[2]+(d+.030)*Math.sin(e)],[a[0]+(d+.022)*Math.cos(e),a[1]-.15-.10*q(7),a[2]+(d+.022)*Math.sin(e)]],.0095,.012,5,cord,.1,L.plain)}
  }
  // It was drawn tight by one man and has gone slack since: no two spans hang alike.
  for(let i=1;i<heads.length;i++){const a=heads[i-1],b=heads[i],sag=.10+.20*chance(a[0]+a[2],9),n=low?3:8,p=Array.from({length:n+1},(_,j):P=>{const u=j/n;return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-sag*4*u*(1-u),a[2]+(b[2]-a[2])*u]});limb(k,p,.0135,.0135,low?3:5,cord,.04,L.plain)}
 }
 if(!k.p.length)return
 const g=k.geometry();g.computeBoundingSphere();const o=new T.Mesh(g,houseMaterial(0));o.name='Course rope';o.castShadow=!low;o.receiveShadow=true;return o
}

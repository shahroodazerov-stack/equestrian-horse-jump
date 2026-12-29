// A wall with real openings in it: the brick is laid round every window, the reveal goes back a hand's breadth into
// the wall, and the frame, the sashes and the glass stand in there, in the shade of their own lintel.
import type * as T from 'three'
import type {P3} from '../body'
import type {Face} from '../joinery'
import {lot} from '../lived'
import {paint} from '../surfaces'

const {round,max,min,sin,cos,PI}=Math
type M=T.Material
// u is the middle, v the sill. sash: two lights, one above the other. casement: lights side by side under a transom.
// door: a leaf with panels under a fanlight. grid: panes of nx by ny, as an office has them. void: only the dark behind.
export type Hole={u:number,v:number,w:number,h:number,kind?:'sash'|'casement'|'door'|'grid'|'void',frame?:M,leaf?:M,deep?:number,nx?:number,ny?:number,lintel?:M|false,sill?:M|false,/* a flat arch of upright bricks */arch?:M,bar?:number,pane?:M}
export type Glazing=readonly M[]
// What a window shows from outside by day: a dark room, and in the upper half of some a blind or a curtain.
export const day=():Glazing=>[0x39434a,0x2f383e,0x46525a,0x333c40].map(c=>paint('mirror',c))
export function pierced(f:Face,wall:M,u0:number,u1:number,v0:number,v1:number,holes:readonly Hole[],o:{low:boolean,panes?:Glazing,frame?:M,lintel?:M,sill?:M,deep?:number,/* how much light is left on the jambs of a house beyond the reach of the shadows */shade?:number,/* no two bricks or blocks quite alike */tone?:(u:number,v:number)=>P3|undefined}){
 const {b}=f,{low}=o,lay=f.way(1,0),up=f.way(0,1),list=[...holes].filter(h=>h.u-h.w/2>u0&&h.u+h.w/2<u1),panes=o.panes??day(),white=o.frame??paint('timber',0xf0eee6),linen=[0xd9d4c6,0xc9c2b2,0xe6e2d8].map(c=>paint('render',c))
 // The wall itself, in strips from opening to opening.
 const vs=[v0,v1,...list.flatMap(h=>[max(v0,h.v),min(v1,h.v+h.h)])].sort((a,c)=>a-c).filter((v,i,a)=>!i||v-a[i-1]>.004),was=b.hue
 for(let j=1;j<vs.length;j++){const a=vs[j-1],c=vs[j],mid=(a+c)/2,cut=list.filter(h=>h.v<mid&&h.v+h.h>mid).sort((p,q)=>p.u-q.u);let u=u0
  const piece=(p:number,q:number)=>{if(q-p<.004)return;const t=o.tone?.((p+q)/2,mid);if(t)b.hue=t;b.quad(wall,f.at(p,a),f.at(q,a),f.at(q,c),f.at(p,c),lay);b.hue=was}
  for(const h of cut){piece(u,h.u-h.w/2);u=h.u+h.w/2}piece(u,u1)}
 for(const h of list){
  const a=h.u-h.w/2,c=h.u+h.w/2,B=h.v,H=h.v+h.h,d=h.deep??o.deep??.13,F=h.frame??white,n=lot([round(h.u*10),round(h.v*10),round(f.x+f.z)],9),kind=h.kind??'sash'
  // Reveals: jambs and head of the wall, the sill of its own stone. No shadow map reaches a house across the road, so the shade of the wall is mixed into them.
  b.hue=o.shade===undefined?was:[o.shade,o.shade,o.shade*1.04];
  b.quad(wall,f.at(a,B,0),f.at(a,B,-d),f.at(a,H,-d),f.at(a,H,0),up);b.quad(wall,f.at(c,B,-d),f.at(c,B,0),f.at(c,H,0),f.at(c,H,-d),up);b.quad(wall,f.at(a,H,-d),f.at(c,H,-d),f.at(c,H,0),f.at(a,H,0),lay);b.hue=was
  const sill=h.sill===undefined?o.sill:h.sill||undefined,lintel=h.lintel===undefined?o.lintel:h.lintel||undefined
  if(sill)f.box(sill,a-.09,c+.09,B-.13,B+.02,-d,.075,'k');else b.quad(wall,f.at(a,B,0),f.at(c,B,0),f.at(c,B,-d),f.at(a,B,-d),lay)
  if(lintel)f.box(lintel,a-.17,c+.17,H,H+.24,0,.035,'k')
  if(h.arch&&!low){const m=max(5,round(h.w/.115)),W=h.w+.3;for(let i=0;i<m;i++){const t=.86+.26*lot([i,round(h.u*7),4],3),x=(i+.5)/m-.5,k=1.10;b.hue=[t,t*.97,t*.95];b.quad(h.arch,f.at(h.u+(x-.44/m)*h.w,H,.012),f.at(h.u+(x+.44/m)*h.w,H,.012),f.at(h.u+(x+.44/m)*W*k,H+.24,.012),f.at(h.u+(x-.44/m)*W*k,H+.24,.012),up)}b.hue=was}
  const G=h.pane??panes[Math.floor(n*panes.length)%panes.length],pane=(p:number,q:number,v:number,w:number,z:number)=>b.quad(G,f.at(p,v,z),f.at(q,v,z),f.at(q,w,z),f.at(p,w,z),up)
  if(kind==='void'){pane(a,c,B,H,-d);continue}
  const e=h.bar??.065,z=-d+.05,bar=(p:number,q:number,v:number,w:number,k=z,skip='kb')=>f.box(F,p,q,v,w,k-.05,k,skip)
  if(kind==='door'){
   const L=h.leaf??paint('timber',0x23443c),t=B+h.h*.80,w=min(.98,h.w-.24),l=h.u-w/2,r=h.u+w/2
   pane(a,c,B,H,-d);bar(a,c,H-e,H,z,'k');bar(a,c,t-.05,t+.05,z+.02,'k');for(const x of [a,l-.07,r,c-.07])bar(x,x+.07,B,H-e,z,'ktb');for(const x of [a,r+.07])f.box(F,x,x+(h.w-w)/2-.07,B,B+.75,z-.05,z-.01,'kb')
   f.box(L,l,r,B,t-.05,-d-.02,z-.01,'kb');for(const [p,q,v,y,g] of [[.10,.45,.16,.36,0],[.55,.90,.16,.36,0],[.10,.45,.46,.92,1],[.55,.90,.46,.92,1]] as const){const T=t-.05-B;if(g&&n<.5)pane(l+p*w,l+q*w,B+v*T,B+y*T,z);else{b.hue=[.72,.72,.72];b.quad(L,f.at(l+p*w,B+v*T,z),f.at(l+q*w,B+v*T,z),f.at(l+q*w,B+y*T,z),f.at(l+p*w,B+y*T,z),up);b.hue=was}}
   if(!low){const brass=paint('zinc',0xc2a04a);f.box(brass,h.u-.13,h.u+.13,B+(t-B)*.42,B+(t-B)*.42+.05,z-.01,z+.012,'k');b.slab(brass,...f.at(r-.09,B+(t-B)*.5,z+.03),.05,.05,.05)}continue}
  // Glass first, then what hangs behind it, then the frame before both.
  if(kind==='grid'){const nx=h.nx??2,ny=h.ny??1;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const m=h.pane??panes[Math.floor(lot([i+round(h.u*3),j+round(h.v*5),2],5)*panes.length)%panes.length];b.quad(m,f.at(a+i*h.w/nx,B+j*h.h/ny,-d),f.at(a+(i+1)*h.w/nx,B+j*h.h/ny,-d),f.at(a+(i+1)*h.w/nx,B+(j+1)*h.h/ny,-d),f.at(a+i*h.w/nx,B+(j+1)*h.h/ny,-d),up)}
   for(let i=0;i<=nx;i++){const x=min(c-e,max(a,a+i*h.w/nx-e/2));bar(x,x+e,B,H,z,'ktb')}for(let j=0;j<=ny;j++){const y=min(H-e,max(B,B+j*h.h/ny-e/2));bar(a,c,y,y+e,z,'klr')}continue}
  const mid=kind==='sash'?B+h.h*.52:B+h.h*.70
  // From across a road the depth of the picture cannot tell a blind from the pane before it, so each has its own part of the opening.
  const blind=n<.34?H-e-h.h*(.16+n*.9):H,drawn=n>.72&&!low?h.w*.17:0,cloth=linen[Math.floor(n*19)%3]
  const light=(v:number,w:number,o:number)=>{const g=min(w,blind);if(g>v){pane(a+e+drawn,c-e-drawn,v,g,o);if(drawn)for(const [p,q] of [[a+e,a+e+drawn],[c-e-drawn,c-e]])b.quad(cloth,f.at(p,v,o),f.at(q,v,o),f.at(q,g,o),f.at(p,g,o),up)}if(w>g){const y=max(v,g);b.quad(cloth,f.at(a+e,y,o),f.at(c-e,y,o),f.at(c-e,w,o),f.at(a+e,w,o),lay)}}
  b.hue=was;if(kind==='sash'){light(B,mid,-d-.02);light(mid,H-e,-d+.012);bar(a+e,c-e,mid-.03,mid+.03,z+.008,'k')}
  else{light(B,H-e,-d);bar(a+e,c-e,mid-.035,mid+.035,z,'k');const m=h.nx??(h.w>1.5?3:2);for(let i=1;i<m;i++)bar(a+i*h.w/m-.03,a+i*h.w/m+.03,B,H-e,z,'ktb')}
  bar(a,c,H-e,H,z,'k');bar(a,c,B,B+e*1.4,z,'k');bar(a,a+e,B,H,z,'ktb');bar(c-e,c,B,H,z,'ktb')}
}
// A round window of stone with a painted flower in it, high in a gable.
export function oculus(f:Face,u:number,v:number,r:number,ring:M,heart:M,low:boolean){const n=low?8:16,at=(a:number,q:number,o:number)=>f.at(u+q*sin(a),v+q*cos(a),o),{b}=f;for(let i=0;i<n;i++){const a=i*2*PI/n,c=(i+1)*2*PI/n;b.quad(ring,at(a,r*.66,.05),at(c,r*.66,.05),at(c,r,.05),at(a,r,.05));b.quad(ring,at(a,r,.05),at(c,r,.05),at(c,r,0),at(a,r,0));b.tri(heart,f.at(u,v,.02),at(c,r*.66,.02),at(a,r*.66,.02))}}

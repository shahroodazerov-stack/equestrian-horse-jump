// The gardeners' part of a real ring: clipped hedges along any line, domes and cones of box, beds of
// bedding plants. One garden is one craft mesh and one mesh of leaves for the whole ring.
import * as T from 'three'
import type {Corner} from '../../../content/small'
import {Craft,M,type Mat} from '../fences-craft'
import {ball,clipped,cone,finish,type G} from '../planters'
import {Leaves,type Sprig} from '../planters-leaves'
import {comeTo} from '../wear'
const {hypot,atan2,round,max,PI,sin,cos,sqrt}=Math
const green=()=>M('hedge',0x4e6326,{rough:.7,wear:0}),soil=M('soil',undefined,{wear:0})
export type Bloom={leaf:Sprig,flower:Sprig,tints:readonly number[],h:number,s:number}
export function garden(site:number,low:boolean,seed=1){
 comeTo(site)
 const k=new Craft(low,site+seed),l=new Leaves(low,site+seed),g:G={k,l,size:'bed',site,paint:[0x888888,0x888888,0x888888],d:[],r:l.r}
 // Leaves laid while `draw` runs take this tint: copper beech, photinia, a yellow privet.
 const dyed=(c:number|undefined,draw:()=>void)=>{const a=l.col.length;draw();if(c===undefined)return;const t=new T.Color(c);for(let i=a;i<l.col.length;i+=3){l.col[i]*=t.r;l.col[i+1]*=t.g;l.col[i+2]*=t.b}}
 const heart=(c?:number):Mat=>c===undefined?green():M('hedge',c,{rough:.7,wear:0})
 return {k,l,g,dyed,
  // A straight piece from a to b. Long ones are cut into lengths, each a little higher or lower than the last.
  hedge(a:Corner,b:Corner,w:number,h:number,o:{tint?:number,heart?:number,y?:number,piece?:number}={}){
   const L=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(L/(o.piece??6))),ry=-atan2(b[1]-a[1],b[0]-a[0])
   for(let i=0;i<n;i++){const t=(i+.5)/n,e=1+.05*sin(i*7.3+a[0]*3.1+a[1]);dyed(o.tint,()=>clipped(g,a[0]+(b[0]-a[0])*t,o.y??0,a[1]+(b[1]-a[1])*t,L/n+(n>1?.02:0),h*e,w*(1+.05*sin(i*3.7+a[1])),ry,o.heart===undefined?undefined:heart(o.heart)))}
  },
  dome(x:number,z:number,r:number,h:number,o:{tint?:number,y?:number}={}){
   // Taller than wide: a short drum of leaves with a half ball on it.
   dyed(o.tint,()=>{const y=o.y??0;if(h>r*1.25)clippedRound(g,x,y,z,r,h-r*.9);ball(g,x,y+max(r*.25,h-r),z,r)})
  },
  cone(x:number,z:number,r:number,h:number,o:{tint?:number,y?:number}={}){dyed(o.tint,()=>cone(g,x,o.y??0,z,r,h))},
  // A bed of flowers in the shape of a polygon: soil a hand high, leaves over it, heads of flowers in clumps of one colour.
  bed(p:readonly Corner[],o:Bloom&{y?:number,gap?:number,edge?:number}){
   const v=p.map(q=>new T.Vector2(q[0],q[1])),y=o.y??0;if(T.ShapeUtils.isClockWise(v))v.reverse()
   const x0=Math.min(...p.map(q=>q[0])),x1=max(...p.map(q=>q[0])),z0=Math.min(...p.map(q=>q[1])),z1=max(...p.map(q=>q[1])),inside=(x:number,z:number)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[d,e]=p[j];if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c}
   const pos:number[]=[],nor:number[]=[],idx:number[]=[];for(const q of v){pos.push(q.x,y+.05,q.y);nor.push(0,1,0)}for(const [a,b,c] of T.ShapeUtils.triangulateShape(v,[]))idx.push(a,c,b)
   k.raw(soil,pos,nor,idx)
   const gap=(o.gap??.26)*(low?1.7:1),tints=o.tints.map(c=>new T.Color(c));let i=0
   for(let x=x0+gap/2;x<x1;x+=gap)for(let z=z0+gap/2;z<z1;z+=gap){const X=x+(l.r()-.5)*gap*.8,Z=z+(l.r()-.5)*gap*.8;i++;if(!inside(X,Z))continue
    // Clumps: the colour changes slowly over the bed.
    const u=.5+.5*sin(X*1.3+2.2*sin(Z*.8))*cos(Z*1.7-X*.4),c=tints[Math.min(tints.length-1,Math.floor(u*tints.length))],h=o.h*(.8+.4*l.r())
    l.tuft(o.leaf,X,y+.03,Z,o.s*1.5,h,low?2:3,{ao:.85});l.dome(o.flower,[X,y+h*.62,Z],[o.s*.62,h*.45,o.s*.62],low?3:6,o.s*.42,{from:.05,bloom:true,tints:[c],shade:.6})}
  },
  end(root:T.Object3D){const to=new T.Group();to.name='Flower border';root.add(to);finish(to,site,k,l,low,false);return to}
 }
}
// Leaves all round an upright drum.
function clippedRound(g:G,x:number,y:number,z:number,r:number,h:number){
 g.k.turn(M('hedge',g.l.low?0x4e6326:0x26401a,{rough:1,wear:0}),[[r*.9,0],[r*.94,h*.5],[r*.92,h]],x,y,z,{n:12})
 const n=round((g.l.low?26:90)*r*h);for(let i=0;i<n;i++){const a=(i*.754877%1)*2*PI,v=(i*.56984)%1,s=.17*(.85+.3*g.r());g.l.card('boxT',x+r*.95*cos(a),y+v*h,z+r*.95*sin(a),s,s,{yaw:atan2(cos(a),sin(a))+(g.r()-.5)*.9,roll:6.3*g.r(),sway:.05,ao:.6+.4*g.r(),n:[cos(a)*.8,.25,sin(a)*.8]})}
 void sqrt
}

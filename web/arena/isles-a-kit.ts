// What the large pieces in the ring have in common: stones that no two hands cut alike,
// what rain, moss and hands do to them, and the green that grows against their foot.
import * as T from 'three'
import {eased} from '../wear'
import {M,type Craft,type Mat,type P2,type P3,type Turn} from './fences-craft'
import type {G} from './planters'
import type {Sprig} from './planters-leaves'
const {PI,sin,cos,min,max,round,hypot,floor,abs}=Math
const hash=(x:number,y:number,z:number)=>{const s=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-floor(s)}
// Smooth noise in space, 0 to 1. The same place always gives the same.
export const noise=(x:number,y:number,z:number)=>{
 const a=floor(x),b=floor(y),c=floor(z);let u=x-a,v=y-b,w=z-c;u*=u*(3-2*u);v*=v*(3-2*v);w*=w*(3-2*w)
 const q=(i:number,j:number,k:number)=>hash(a+i,b+j,c+k),l=(p:number,o:number,t:number)=>p+(o-p)*t
 return l(l(l(q(0,0,0),q(1,0,0),u),l(q(0,1,0),q(1,1,0),u),v),l(l(q(0,0,1),q(1,0,1),u),l(q(0,1,1),q(1,1,1),u),v),w)
}
export const rough=(x:number,y:number,z:number)=>noise(x,y,z)*.62+noise(x*2.7+5,y*2.7,z*2.7)*.38
export const clip=(v:number,a=0,b=1)=>v<a?a:v>b?b:v,step=(a:number,b:number,v:number)=>{const t=clip((v-a)/(b-a));return t*t*(3-2*t)}
// One passes these at three metres: they keep all their facets, but for Performance.
export const fine=(g:G,k=1)=>{if(!g.k.low){g.k.fine=k;g.l.fine=k}}
// How a colour becomes another one, as factors on the paint that is there.
const from=new T.Color(),to=new T.Color()
export const over=(a:number,b:number):P3=>{from.setHex(a);to.setHex(b);return [to.r/from.r,to.g/from.g,to.b/from.b]}
export const blend=(a:P3,b:P3,t:number):P3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
// Whatever `draw` makes is tinted corner by corner: where it stands and which way it looks says how.
export const aged=(k:Craft,draw:()=>void,tone:(p:P3,n:P3)=>P3)=>{
 const at=k.col.length;draw();for(let i=at;i<k.col.length;i+=3){const t=tone([k.pos[i],k.pos[i+1],k.pos[i+2]],[k.nor[i],k.nor[i+1],k.nor[i+2]]);for(let e=0;e<3;e++)k.col[i+e]*=t[e]}
}
// The common fate of stone out of doors: black where water runs, green where it stays, pale where it washes.
export const weathered=(o:{moss?:number,soot?:number,foot?:number,ochre?:number,top?:number}={})=>([x,y,z]:P3,[nx,ny,nz]:P3):P3=>{
 const a=rough(x*1.3+3,y*.9,z*1.3),b=noise(x*4.1+nx,y*.55,z*4.1+nz),c=noise(x*6.3,y*6.3,z*6.3),north=clip(-nz*.6+.5)
 let t:P3=[1,1,1];const k=.88+.24*a;t=[k,k,k]
 t=blend(t,[.30,.29,.28],(o.soot??0)*step(.52,.80,b*.7+a*.35)*(1-max(0,ny)*.8))
 t=blend(t,[1.18,.80,.48],(o.ochre??0)*step(.42,.78,a*.7+c*.3))
 t=blend(t,[.36,.44,.19],(o.moss??0)*step(.50,.74,a*.45+c*.25+.30*max(0,ny)+.22*north*(o.top??1)+.42*Math.exp(-max(0,y)*1.7)*(o.foot??1)))
 return t
}
export type Block=Turn&{b?:number,j?:number,seg?:number,seed?:number}
// A cut stone. `j` is how far its faces are out of true, `seg` metres between its corners where weather is to show on it.
export const stone=(k:Craft,m:Mat,x:number,y:number,z:number,w:number,h:number,d:number,o:Block={})=>{
 if(k.low&&!(o.seg&&max(w,h,d)>1.2)){k.box(m,x,y,z,w,h,d,{rx:o.rx,ry:o.ry,rz:o.rz});return}
 const s=o.seed??x*7.31+y*3.17+z*5.73,j=o.j??min(.02,.06*min(w,h,d)),b=min(o.b??.014,.3*min(w,h,d)),X=w/2,Y=h/2,Z=d/2
 k.in(x,y,z,()=>{
  let g:T.BufferGeometry
  if(o.seg){
   const e=o.seg*(k.low?2.6:1),n=[w,h,d].map(v=>max(k.low?1:3,round(v/e)+(k.low?0:2)));g=new T.BoxGeometry(w,h,d,n[0],n[1],n[2]);const p=g.attributes.position.array as Float32Array,q=g.attributes.normal.array as Float32Array,S=[X,Y,Z]
   for(let i=0;i<p.length;i+=3){const r=[0,0,0];let l=0
    for(let a=0;a<3;a++){const c=round((p[i+a]/S[a]+1)/2*n[a]),v=k.low?p[i+a]:c===0?-S[a]:c===n[a]?S[a]:-S[a]+b+(c-1)/(n[a]-2)*(2*S[a]-2*b),e_=max(-S[a]+b,min(S[a]-b,v));r[a]=v-e_;p[i+a]=e_;l+=r[a]*r[a]}
    l=Math.sqrt(l)||1;for(let a=0;a<3;a++){p[i+a]+=r[a]/l*b;if(!k.low)q[i+a]=r[a]/l}}
  }else g=eased(w,h,d,b)
  const p=g.attributes.position.array as Float32Array
  if(j)for(let i=0;i<p.length;i+=3){const u=p[i],v=p[i+1],t=p[i+2];p[i]+=j*2*(noise(u*2.1+s,v*2.3,t*2.1)-.5);p[i+1]+=j*1.4*(noise(u*2.1,v*2.3+s,t*2.1+4)-.5);p[i+2]+=j*2*(noise(u*2.1+9,v*2.3,t*2.1+s)-.5)}
  k.geo(m,g)
 },{rx:o.rx,ry:o.ry,rz:o.rz})
}
// A closed line round a piece: a long middle and round ends. `t` runs once round it.
export const oval=(L:number,R:number)=>{const a=2*L,c=PI*R,all=2*a+2*c;return {all,at:(t:number,e=0):{x:number,z:number,ry:number}=>{
 let s=(t%1+1)%1*all;const q=R+e;if(s<a)return {x:-L+s,z:q,ry:0};s-=a;if(s<c){const g=s/R;return {x:L+q*sin(g),z:q*cos(g),ry:g}};s-=c;if(s<a)return {x:L-s,z:-q,ry:PI};s-=a;const g=PI+s/R;return {x:-L+q*sin(g),z:q*cos(g),ry:g}},
 in:(x:number,z:number,e=0)=>hypot(max(0,abs(x)-L),z)<R+e}}
// Grass that nobody reaches with a mower, along any line.
export const tuftsAlong=({l,r}:G,name:Sprig,n:number,at:(t:number)=>readonly [number,number,number?],s=.34,h=.30,o:{tint?:T.Color,cards?:number,gap?:number}={})=>{
 for(let i=0;i<n;i++){const t=(i+r()*.9)/n;if(noise(t*31,s*9,n)<(o.gap??.36))continue;const [x,z,y=0]=at(t),q=.6+.7*r();l.tuft(name,x,y-.02,z,s*q*(l.low?1.5:1),h*q,o.cards??3,{tint:o.tint})}
}
// Leaves and petals that the wind has laid down, more of them where something stopped them.
export const fallen=({l,r}:G,name:Sprig,n:number,at:(i:number)=>readonly [number,number,number],s:number,tints:readonly T.Color[],bloom=false)=>{
 if(l.low)n=round(n*.3);const was=l.casts;l.casts=false
 for(let i=0;i<n;i++){const [x,y,z]=at(i),q=s*(.7+.6*r())*(l.low?1.4:1);l.card(name,x,y+.008+.012*r(),z,q,q,{pitch:-PI/2+.7*(r()-.5),yaw:r()*6.3,tint:tints[floor(r()*tints.length)],bloom,sway:.02,ao:.8+.2*r(),n:[0,1,0]})}
 l.casts=was
}
// What climbs a wall: thick where it has its foot, in fingers above. `on` gives a place on the wall for two numbers.
export const climbing=({k,l,r}:G,name:Sprig,n:number,s:number,on:(a:number,b:number)=>{p:P3,n:P3}|undefined,tint?:readonly T.Color[])=>{
 if(l.low)n=round(n*.32);void k
 for(let i=0;i<n;i++){const q=on(r(),r());if(!q)continue;const {p,n:m}=q,z=s*(.65+.7*r())*(l.low?1.6:1),d=.03+.10*r()
  l.card(name,p[0]+m[0]*d,p[1]+m[1]*d,p[2]+m[2]*d,z,z,{yaw:Math.atan2(m[0],m[2])+(r()-.5)*1.0,pitch:-Math.asin(clip(m[1],-1,1))*.9+(r()-.5)*.7,roll:(r()-.5)*1.6,ao:.55+.45*r(),sway:.08,tint:tint?.[floor(r()*tint.length)],n:[m[0]*.8,m[1]*.8+.25,m[2]*.8]})}
}
export const C=(h:number)=>new T.Color(h)
// Lines of points through space: straps, chains, stems.
export const strap=(k:Craft,m:Mat,p:readonly (readonly [number,number,number])[],r:number,n=5,closed=false)=>{const c=closed?p.length:p.length-1;for(let i=0;i<c;i++)k.rod(m,[...p[i]] as P3,[...p[(i+1)%p.length]] as P3,r,r,n)}
// A flat stone path or floor: slabs in rows, each from another bed of the quarry.
export const paving=(k:Craft,m:readonly Mat[],inside:(x:number,z:number)=>boolean,W:number,D:number,y:number,row:number,o:{mat?:(x:number,z:number)=>Mat|undefined,gap?:number,span?:(z:number)=>number}={})=>{
 let z=-D/2,j=0;while(z<D/2-.1){const d=min(D/2-z,row*(.82+.36*k.r())),v=z+d/2,most=o.span?.(v)??W/2;let x=-W/2-.4*(j%2);while(x<W/2){let w=row*(.9+1.05*k.r())*(k.low?1.9:1);const x_=max(x,-most),e=min(x+w,most),u=(x_+e)/2,step_=w;if(o.span){w=e-x_;if(w<.12){x+=step_;continue}}
   if(inside(u,v))stone(k,o.mat?.(u,v)??m[floor(k.r()*m.length)],u,y-.03+.008*(k.r()-.5),v,w-(o.gap??.014),.06,d-(o.gap??.014),{rx:.006*(k.r()-.5),rz:.006*(k.r()-.5),j:.004,b:.008});x+=step_}z+=d;j++}
}
// Still water in a hollow of the paving: its rim follows no compass.
export const puddle=(k:Craft,x:number,y:number,z:number,a:number,b:number,s=1)=>k.skin(M('glaze',0x222b30,{rough:.03,wear:0}),k.low?9:22,2,(u,v)=>{const t=u*2*PI,q=v*(.72+.5*noise(cos(t)*1.6+s,sin(t)*1.6,s*3));return [x+a*q*cos(-t),y,z+b*q*sin(-t)]},{t:.001,back:false})
export type {P2,P3}
// The face of an old wall: a net of corners from `low(x)` to `high(x)`, each asked how deep it lies and
// what it is made of there. Bricks keep their courses, because the picture runs in metres over all of it.
export type Facade={x0:number,x1:number,low:(x:number)=>number,high:(x:number)=>number,z:(x:number,y:number)=>number,m:(x:number,y:number)=>Mat,cell:number,sizes?:(m:Mat)=>number,rise?:number}
const metres:Record<string,number>={brick:1.4,travertine:1.1,stone:1.6,granite:.7,sandstone:1.3,plaster:1.2,marble:1.6,moss:.5,pebble:1.1,soil:.9,coral:.9,clay:1.1}
export const facade=(k:Craft,side:1|-1,o:Facade)=>{
 const cell=o.cell*(k.low?3.2:1),nx=max(1,round((o.x1-o.x0)/cell)),lots=new Map<Mat,{pos:number[],nor:number[],uv:number[],idx:number[]}>(),most=Math.max(...Array.from({length:nx+1},(_,i)=>{const x=o.x0+(o.x1-o.x0)*i/nx;return o.high(x)-o.low(x)})),ny=max(1,round(most/(o.rise??cell)))
 const e=.05,net:[P3,P3][]=[],at=(i:number,j:number)=>net[i*(ny+1)+j]
 for(let i=0;i<=nx;i++){const x=o.x0+(o.x1-o.x0)*i/nx,a=o.low(x),b=o.high(x);for(let j=0;j<=ny;j++){const y=a+(b-a)*j/ny,dx=(o.z(x+e,y)-o.z(x-e,y))/(2*e),dy=(o.z(x,y+e)-o.z(x,y-e))/(2*e),n=hypot(dx,dy,1);net.push([[x,y,side*o.z(x,y)],[-dx/n,-dy/n,side/n]])}}
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
  const c=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],q=c.map(v=>v[0]),cx=(q[0][0]+q[1][0])/2,cy=(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4,m=o.m(cx,cy);if(hypot(q[3][1]-q[0][1],q[2][1]-q[1][1])<.004)continue
  let l=lots.get(m);if(!l)lots.set(m,l={pos:[],nor:[],uv:[],idx:[]});const base=l.pos.length/3,s=1/(m.size??metres[m.s]??1)
  for(const [p,n] of c){l.pos.push(...p);l.nor.push(...n);l.uv.push(side*p[0]*s,p[1]*s)}
  side>0?l.idx.push(base,base+1,base+2,base,base+2,base+3):l.idx.push(base,base+2,base+1,base,base+3,base+2)
 }
 for(const [m,l] of lots)k.raw(m,l.pos,l.nor,l.idx,l.uv)
}
// What closes a wall between its two faces: a strip along a line of (x, y), from depth a to depth b.
export const soffit=(k:Craft,m:Mat,line:readonly P2[],za:(i:number)=>number,zb:(i:number)=>number,parts=2,bump=0)=>{
 const pos:number[]=[],nor:number[]=[],uv:number[]=[],idx:number[]=[],s=1/(m.size??metres[m.s]??1),n=line.length;if(k.low)parts=1;let run=0
 for(let i=0;i<n;i++){const a=line[max(0,i-1)],b=line[min(n-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,N=[(b[1]-a[1])/l,-(b[0]-a[0])/l];if(i)run+=hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1])
  for(let j=0;j<=parts;j++){const z=za(i)+(zb(i)-za(i))*j/parts,d=bump&&j&&j<parts?bump*(noise(line[i][0]*2,line[i][1]*2,z*2)-.5):0;pos.push(line[i][0]+N[0]*d,line[i][1]+N[1]*d,z);nor.push(N[0],N[1],0);uv.push(z*s,run*s)}
  if(i)for(let j=0;j<parts;j++){const p=(i-1)*(parts+1)+j,q=p+parts+1;idx.push(p,p+1,q,p+1,q+1,q)}}
 k.raw(m,pos,nor,idx,uv)
}

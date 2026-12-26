// A figure carved from the block. Muscles are round lumps that flow into each other and cuts are
// taken out of them; the skin over it all is one closed surface without a seam. For the few
// things in a ring that are too big to be put together from turned and sawn parts.
import type {Craft,Mat,P2,P3} from './fences-craft'
const {abs,ceil,cos,floor,hypot,max,min,sin,sqrt,PI}=Math
// A lump from a to b with a radius at each end. `k` is how softly it joins what was there
// before, `flat` squeezes it across. With `cut` it is a gouge.
export type Lump={a:P3,b?:P3,r:number,q?:number,k?:number,flat?:number,cut?:boolean}
export type Clay=(x:number,y:number,z:number)=>number
export const lumps=(list:readonly Lump[]):Clay=>{
 const L=list.map(({a,b=a,r,q=r,k=.03,flat=1,cut=false})=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=d[0]*d[0]+d[1]*d[1]+d[2]*d[2]||1e-9;return {a,d,l,r,q,k,flat,cut}})
 const n=L.length,A=new Float64Array(n*11);L.forEach((o,i)=>A.set([...o.a,...o.d,o.l,o.r,o.q-o.r,o.k,o.flat],i*11));const cut=L.map(o=>o.cut)
 return (x,y,z)=>{
  let v=9
  for(let i=0,p=0;i<n;i++,p+=11){
   const X=x-A[p],Y=y-A[p+1],Z=z-A[p+2],a=A[p+3],b=A[p+4],c=A[p+5];let t=(X*a+Y*b+Z*c)/A[p+6];t=t<0?0:t>1?1:t
   const f=A[p+10],k=A[p+9],dx=X-a*t,dy=Y-b*t,dz=(Z-c*t)/f,e=(sqrt(dx*dx+dy*dy+dz*dz)-A[p+7]-A[p+8]*t)*(f<1?.5+.5*f:1)
   if(cut[i]){const g=v+e;if(g>k||-g>k){if(-e>v)v=-e}else{const h=(k-abs(g))/k;v=max(v,-e)+h*h*k*.25}}
   else{const g=v-e;if(g>k)v=e;else if(-g<=k){const h=(k-abs(g))/k;v=min(v,e)-h*h*k*.25}}
  }
  return v
 }
}
type Skin={pos:number[],nor:number[],idx:number[]}
// One corner in each cell that the skin runs through, drawn to where it runs. Only cells near
// it are looked at.
function net(f:Clay,[x0,y0,z0]:P3,[x1,y1,z1]:P3,s:number,B=4):Skin{
 const n=[x1-x0,y1-y0,z1-z0].map(d=>ceil(d/s/B)*B+1),[A,H,D]=n,g=new Float32Array(A*H*D).fill(9),at=(i:number,j:number,k:number)=>(k*H+j)*A+i,near=s*B*1.3
 for(let k=0;k<D-1;k+=B)for(let j=0;j<H-1;j+=B)for(let i=0;i<A-1;i+=B){
  const m=f(x0+(i+B/2)*s,y0+(j+B/2)*s,z0+(k+B/2)*s);if(abs(m)>near){if(m<0)for(let c=k;c<=k+B;c++)for(let b=j;b<=j+B;b++)for(let a=i;a<=i+B;a++){const o=at(a,b,c);if(g[o]===9)g[o]=-9}continue}
  for(let c=k;c<=k+B;c++)for(let b=j;b<=j+B;b++)for(let a=i;a<=i+B;a++){const o=at(a,b,c);if(abs(g[o])===9)g[o]=f(x0+a*s,y0+b*s,z0+c*s)}
 }
 const id=new Int32Array(A*H*D).fill(-1),pos:number[]=[],nor:number[]=[],idx:number[]=[],e=s*.35
 for(let k=0;k<D-1;k++)for(let j=0;j<H-1;j++)for(let i=0;i<A-1;i++){
  let c=0,X=0,Y=0,Z=0;const v=(p:number)=>g[at(i+(p&1),j+(p>>1&1),k+(p>>2))]
  let any=0;for(let p=0;p<8;p++)any|=v(p)<0?1:2;if(any!==3)continue
  for(let p=0;p<8;p++)for(const q of [1,2,4])if(!(p&q)){const a=v(p),b=v(p|q);if(a<0===b<0)continue;const t=a/(a-b);X+=(p&1)+(q===1?t:0);Y+=(p>>1&1)+(q===2?t:0);Z+=(p>>2)+(q===4?t:0);c++}
  const x=x0+(i+X/c)*s,y=y0+(j+Y/c)*s,z=z0+(k+Z/c)*s,a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),d=f(x,y,z+e)-f(x,y,z-e),l=hypot(a,b,d)||1
  id[at(i,j,k)]=pos.length/3;pos.push(x,y,z);nor.push(a/l,b/l,d/l)
 }
 const face=(a:number,b:number,c:number,d:number,out:boolean)=>{if(a<0||b<0||c<0||d<0)return;out?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c)}
 for(let k=1;k<D-1;k++)for(let j=1;j<H-1;j++)for(let i=1;i<A-1;i++){
  const a=g[at(i,j,k)]<0
  if(i<A-1&&a!==g[at(i+1,j,k)]<0)face(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],a)
  if(j<H-1&&a!==g[at(i,j+1,k)]<0)face(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],a)
  if(k<D-1&&a!==g[at(i,j,k+1)]<0)face(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],a)
 }
 return {pos,nor,idx}
}
// Lays the figure into the craft: `s` is the width of a facet, `shade` what the brush did to the
// colour at a place. The lamp gets a rougher figure of its own.
export function carve(k:Craft,m:Mat,f:Clay,lo:P3,hi:P3,s:number,{shade,size=1,part}:{shade?:(x:number,y:number,z:number)=>number,size?:number,part?:{m:Mat,at:(x:number,y:number,z:number)=>boolean}}={}){
 const step=k.low?s*3.1:s,a=net(f,lo,hi,step),b=k.low?undefined:net(f,lo,hi,s*2.9),n=a.pos.length/3
 const lay=(m:Mat,idx:number[],cast:number[])=>{
  const pos=b&&cast.length?[...a.pos,...b.pos]:a.pos,nor=b&&cast.length?[...a.nor,...b.nor]:a.nor,uv:number[]=[],sh:number[]=[],w=1/size
  // The grain runs across the block, so nothing of it tears where the figure turns away.
  for(let i=0;i<pos.length;i+=3){uv.push((pos[i]+.63*pos[i+2])*w,(pos[i+1]+.41*pos[i+2])*w);sh.push(shade?.(pos[i],pos[i+1],pos[i+2])??1)}
  k.raw(m,pos,nor,idx,uv,sh,b?cast:idx)
 }
 if(!part||k.low){lay(m,a.idx,b?b.idx.map(i=>i+n):[]);return}
 const one:number[]=[],two:number[]=[];for(let i=0;i<a.idx.length;i+=3){const t=a.idx.slice(i,i+3),c=[0,1,2].map(d=>(a.pos[3*t[0]+d]+a.pos[3*t[1]+d]+a.pos[3*t[2]+d])/3);(part.at(c[0],c[1],c[2])?two:one).push(...t)}
 lay(m,one,b!.idx.map(i=>i+n));if(two.length)lay(part.m,two,[])
}
// From a point inside out to the skin, along a way.
export const reachOf=(f:Clay,p:P3,d:P3,most=.8)=>{let t=0;for(let i=0;i<40;i++){const v=f(p[0]+d[0]*t,p[1]+d[1]*t,p[2]+d[2]*t);if(v>-.0008)break;t+=max(.002,-v*.8);if(t>most)break}return t}
// A strap round the figure: it lies on the skin all the way. `u` and `v` span the plane in which
// it runs, from angle a to b.
export function strapOn(k:Craft,m:Mat,f:Clay,c:P3,u:P3,v:P3,w:number,t:number,a=0,b=2*PI,n=26){
 const x:P3=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],at=(g:number,e:number):P3=>{const d=[0,1,2].map(i=>u[i]*cos(g)+v[i]*sin(g)) as P3,p=c.map((q,i)=>q+x[i]*e) as P3,l=reachOf(f,p,d)+t;return p.map((q,i)=>q+d[i]*l) as P3}
 k.skin(m,n,2,(s,q)=>{const e=(q-.5)*w,p=at(a+(b-a)*s,e);return p},{t:t*.8,back:false,scale:[.8,w]})
}
// Pale rings with a dark net between them, as on a grey in his fifth year. 0 to 1.
const seeds=new Map<number,number[]>()
export const dapple=(x:number,y:number,z:number,s:number)=>{
 let d1=9,d2=9;const X=x/s,Y=y/s,Z=z/s,i=floor(X),j=floor(Y),k=floor(Z)
 for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++){
  const p=i+a,q=j+b,r=k+c,id=(p+50)*10000+(q+50)*100+r+50;let o=seeds.get(id);if(!o){const h=(n:number)=>{const v=sin(p*127.1+q*311.7+r*74.7+n*53.3)*43758.55;return .15+.7*(v-floor(v))};seeds.set(id,o=[p+h(1),q+h(2),r+h(3)])}
  const e=X-o[0],f=Y-o[1],g=Z-o[2],d=e*e+f*f+g*g;if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}
 return max(0,min(1,(sqrt(d2)-sqrt(d1))*2.1-.05))
}
export const soft=(a:number,b:number,x:number)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
// A lock of hair: flat, thin at its end, along a line through four points.
export function lock(k:Craft,m:Mat,p:readonly P3[],w:number,o:{t?:number,turn?:number,n?:number}={}){
 const N=p.length-1,at=(v:number):P3=>{const s=min(N-1e-6,max(0,v*N)),i=floor(s),t=s-i,q=(j:number)=>p[max(0,min(N,i+j))];return [0,1,2].map(c=>.5*(2*q(0)[c]+(q(1)[c]-q(-1)[c])*t+(2*q(-1)[c]-5*q(0)[c]+4*q(1)[c]-q(2)[c])*t*t+(3*q(0)[c]-q(-1)[c]-3*q(1)[c]+q(2)[c])*t**3)) as P3},n=o.n??8,ring=3,pos:number[]=[],nor:number[]=[],idx:number[]=[],uv:number[]=[]
 for(let j=0;j<=n;j++){const v=j/n,a=at(max(0,v-.03)),b=at(min(1,v+.03)),c=at(v),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(d[0],d[1],d[2])||1,T=d.map(q=>q/l),g=(o.turn??0),R:P3=[cos(g),0,sin(g)],dot=R[0]*T[0]+R[2]*T[2],s0=[R[0]-T[0]*dot,-T[1]*dot,R[2]-T[2]*dot],sl=hypot(s0[0],s0[1],s0[2])||1,S=s0.map(q=>q/sl),U=[T[1]*S[2]-T[2]*S[1],T[2]*S[0]-T[0]*S[2],T[0]*S[1]-T[1]*S[0]],r=w*(.55+.75*sin(PI*min(1,v*1.25+.12)))*sqrt(max(.004,1-v**2.6))
  for(let i=0;i<ring;i++){const h=2*PI*i/ring,x=r*cos(h),y=r*(o.t??.4)*sin(h);for(let e=0;e<3;e++)pos.push(c[e]+S[e]*x+U[e]*y);for(let e=0;e<3;e++)nor.push(S[e]*cos(h)*.6+U[e]*sin(h));uv.push(i*w*1.2,v*.5)}}
 for(let j=0;j<n;j++)for(let i=0;i<ring;i++){const a=j*ring+i,b=j*ring+(i+1)%ring;idx.push(a,a+ring,b,b,a+ring,b+ring)}
 // Its shadow is that of one of its three sides.
 k.raw(m,pos,nor,idx,uv,undefined,idx.filter((_,i)=>i%(6*ring)<6))
}
export type {P2}
// Bodies with straight sides: how far a place is from a block whose edges are round, how two of
// them join, and what weather leaves of an edge.
export const block=(x:number,y:number,z:number,a:number,b:number,c:number,r:number)=>{const X=abs(x)-a+r,Y=abs(y)-b+r,Z=abs(z)-c+r,p=max(X,0),q=max(Y,0),s=max(Z,0);return sqrt(p*p+q*q+s*s)+min(max(X,Y,Z),0)-r}
export const join=(a:number,b:number,k:number)=>{const g=a-b;if(g>k)return b;if(-g>k)return a;const h=(k-abs(g))/k;return min(a,b)-h*h*k*.25}
export const without=(a:number,b:number,k:number)=>-join(-a,b,k)
export const rough=(x:number,y:number,z:number)=>sin(x*23+y*7)*sin(y*19+z*11)*sin(z*21+x*5)+.5*sin(x*51+z*17)*sin(y*47+x*13)*sin(z*43+y*9)
// What a brush has put on something turned: a shape in radians and metres, laid on the wall whose
// radius at a height is `r`, about the axis.
export function decal(k:Craft,m:Mat,r:(y:number)=>number,p:readonly P2[],lift=.0022){
 const pos:number[]=[],nor:number[]=[],idx:number[]=[];for(const [a,y] of p){const q=r(y)+lift,s=(r(y+.01)-r(y-.01))/.02,l=hypot(1,s);pos.push(q*sin(a),y,q*cos(a));nor.push(sin(a)/l,-s/l,cos(a)/l)}for(let i=1;i<p.length-1;i++)idx.push(0,i,i+1);k.raw(m,pos,nor,idx)
}
// The radius of a profile at a height.
export const wallOf=(p:readonly P2[])=>(y:number)=>{for(let i=1;i<p.length;i++)if(y<=p[i][1]&&p[i][1]>p[i-1][1]){const t=max(0,(y-p[i-1][1])/(p[i][1]-p[i-1][1]));return p[i-1][0]+(p[i][0]-p[i-1][0])*t}return p[p.length-1][0]}
// Points between points, so that what was drawn with six is round.
export const smooth=(p:readonly P2[],n=5):P2[]=>{const o:P2[]=[];for(let i=0;i<p.length-1;i++){const a=p[max(0,i-1)],b=p[i],c=p[i+1],d=p[min(p.length-1,i+2)];for(let j=0;j<n;j++){const t=j/n,f=(e:0|1)=>.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t**3);o.push([f(0),f(1)])}}o.push(p[p.length-1]);return o}

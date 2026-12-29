// Where clothes end. What hangs over the legs lies on a thigh that comes forward, and a sweater ends in a knitted band.
import {bones} from './crowd-pack'
import {starUnit,type Star} from './cast-pack'
import {ramp} from '../grip'
const {round,min,max,abs,PI,sin,cos,hypot,atan2,exp}=Math
type P3=readonly [number,number,number]
const joint=(p:Star,n:string)=>[0,1,2].map(k=>p.frame.joints[3*bones.indexOf(n)+k])
const y=(p:Star,i:number)=>p.position[i*4+1]/starUnit
// To which piece of cloth each point belongs, and how low and how high that piece goes.
function pieces(p:Star){
 const n=p.points,up=new Int32Array(n),find=(i:number)=>{while(up[i]!==i){up[i]=up[up[i]];i=up[i]}return i},at=new Map<number,number>(),low=new Float32Array(n).fill(9),high=new Float32Array(n).fill(-9),of=new Int32Array(n)
 for(let i=0;i<n;i++)up[i]=i
 // Seams in the picture part points that lie in one place.
 for(let i=0;i<n;i++){const k=((p.position[i*4]+32768)*65536+p.position[i*4+1]+32768)*65536+p.position[i*4+2]+32768,o=at.get(k);if(o===undefined)at.set(k,i);else up[find(i)]=find(o)}
 for(let i=0;i<p.full.length;i+=3){up[find(p.full[i])]=find(p.full[i+1]);up[find(p.full[i+1])]=find(p.full[i+2])}
 for(let i=0;i<n;i++){const r=of[i]=find(i);low[r]=min(low[r],y(p,i));high[r]=max(high[r],y(p,i))}
 return {of,low,high}
}
// ---- The band of a sweater under a vest ------------------------------------------------------
// The sweater ended in rags there, because what the vest covers had been cut away by whole triangles.
const knitted=new Set(['tomek','groom']),TOP=-.040,END=-.093
// Rows of the band from inside the sweater down, round the lower edge and in again: how high, and how far out.
const rows:readonly (readonly [number,number])[]=[[-.026,-.006],[-.036,.0035],[-.052,.0055],[-.072,.0050],[-.087,.0035],[END,.0005],[-.092,-.007]]
function band(p:Star){
 const s=pieces(p),n=p.points,cloth=(i:number)=>p.skin[i*8+3]===0
 let sweater=-1,legs=-1
 for(let i=0;i<n;i++)if(cloth(i)){const r=s.of[i];if(s.high[r]>.61&&s.low[r]<-.06)sweater=r;if(s.low[r]<-.7&&s.high[r]<.2)legs=r}
 if(sweater<0||legs<0)return
 const under:number[]=[];for(let i=0;i<n;i++)if((s.of[i]===sweater||s.of[i]===legs)&&y(p,i)<-.015&&y(p,i)>-.125)under.push(i)
 const X=(i:number)=>p.position[i*4]/starUnit,Z=(i:number)=>p.position[i*4+2]/starUnit
 // How far out it lies: over the widest place of what is in it, and round.
 const N=72,wide=new Float32Array(N)
 for(const i of under){const a=(atan2(Z(i),X(i))/(2*PI)+1)%1*N,r=hypot(X(i),Z(i));for(let k=-2;k<=3;k++){const c=(Math.floor(a)+k+N)%N,d=abs(a-Math.floor(a)-k);wide[c]=max(wide[c],r-.0022*d*d)}}
 for(let t=0;t<3;t++){const w=wide.slice();for(let c=0;c<N;c++)wide[c]=.25*w[(c+N-1)%N]+.5*w[c]+.25*w[(c+1)%N]}
 const far=(a:number)=>{const f=((a/(2*PI)+1)%1)*N,c=Math.floor(f),u=f-c;return wide[c%N]*(1-u)+wide[(c+1)%N]*u}
 // It goes with the trousers: the weights of what lies near, the nearest most.
 const ux=Float64Array.from(under,X),uy=Float64Array.from(under,i=>y(p,i)),uz=Float64Array.from(under,Z)
 // Further off than this its weight is under a ten-thousandth, and those are all but a few.
 const reach=-Math.log(1e-4)/1600+1e-9
 const bears=(x:number,h:number,z:number)=>{const sum=new Map<number,number>();for(let n=0;n<ux.length;n++){const q=(ux[n]-x)**2+(uz[n]-z)**2+.5*(uy[n]-h)**2;if(q>reach)continue;const i=under[n],e=exp(-q*1600);if(e>1e-4)for(let k=0;k<3;k++){const w=p.skin[i*8+4+k]*e;if(w)sum.set(p.skin[i*8+k],(sum.get(p.skin[i*8+k])??0)+w)}}
  const top=[...sum].sort((a,b)=>b[1]-a[1]).slice(0,3),all=top.reduce((a,b)=>a+b[1],0);while(top.length<3)top.push([top[0][0],0]);const w=top.map(t=>round(t[1]/all*255));w[0]+=255-w[0]-w[1]-w[2];return [top.map(t=>t[0]),w]}
 // Its colour is that of the sweater: a triangle on the chest, whole in the picture.
 let tri=0,most=0;for(let i=0;i<p.full.length;i+=3){const a=p.full[i],b=p.full[i+1],c=p.full[i+2];if(s.of[a]!==sweater||y(p,a)<.12||y(p,a)>.5||X(a)<.05)continue;const area=abs((p.uv[b*2]-p.uv[a*2])*(p.uv[c*2+1]-p.uv[a*2+1])-(p.uv[c*2]-p.uv[a*2])*(p.uv[b*2+1]-p.uv[a*2+1]));if(area>most){most=area;tri=i}}
 const ribs=(round_:number,ribbed:boolean)=>{
  const at:P3[]=[],out:P3[]=[],index:number[]=[]
  rows.forEach(([h,o],k)=>{const next=rows[min(k+1,rows.length-1)],last=rows[max(k-1,0)],dy=next[0]-last[0],dr=next[1]-last[1],l=hypot(dy,dr)||1
   for(let c=0;c<round_;c++){const a=c/round_*2*PI,r=far(a)+o+(ribbed?.0011*(c%2?1:-1):0),slope=(far(a+.05)-far(a-.05))/.1/far(a),t=ribbed?(c%4<2?.85:-.85):0,nx=cos(a)+sin(a)*(slope+t),nz=sin(a)-cos(a)*(slope+t),q=-dy/l/hypot(nx,nz),up=dr/l
    at.push([cos(a)*r,h-.004*cos(a*2+.6)*ramp(h,-.05,-.09),sin(a)*r]);out.push([nx*q,up,nz*q])
    if(k<rows.length-1){const d=(c+1)%round_,i=k*round_;index.push(i+c,i+d,i+round_+c,i+d,i+round_+d,i+round_+c)}}})
  return {at,out,index}
 }
 const fine=ribs(264,true),few=ribs(44,false),add=fine.at.length+few.at.length,N2=n+add
 const grow=<A extends Int16Array|Int8Array|Uint16Array|Uint8Array>(a:A,wide:number)=>{const b=new (a.constructor as new(n:number)=>A)(N2*wide);b.set(a as never);return b}
 const position=grow(p.position,4),normal=grow(p.normal,4),uv=grow(p.uv,2),skin=grow(p.skin,8),face=grow(p.face,18)
 let i=n;for(const b of [fine,few])b.at.forEach((v,k)=>{
  const o=b.out[k],l=hypot(...o)||1,[which,w]=bears(...v),a=k*2.4,g=[.36+.24*sin(a),.32+.2*cos(a*1.7)];g.push(1-g[0]-g[1])
  for(let c=0;c<3;c++){position[i*4+c]=round(v[c]*starUnit);normal[i*4+c]=round(o[c]/l*127);skin[i*8+c]=which[c];skin[i*8+4+c]=w[c]}
  for(let c=0;c<2;c++)uv[i*2+c]=round([0,1,2].reduce((sum,j)=>sum+p.uv[p.full[tri+j]*2+c]*g[j],0));i++})
 // Of the sweater goes what hangs lower than the vest: under the band, or in rags.
 const rags=(list:Uint16Array,b:{index:number[]},from:number)=>{const keep:number[]=[];for(let t=0;t<list.length;t+=3){const l=[list[t],list[t+1],list[t+2]];if(!(s.of[l[0]]===sweater&&max(...l.map(v=>y(p,v)))<TOP+.012&&min(...l.map(v=>y(p,v)))<TOP))keep.push(...l)}for(const v of b.index)keep.push(from+v);return new Uint16Array(keep)}
 // The vest has room for it.
 for(let i=0;i<n;i++){const r=s.of[i];if(!cloth(i)||r===sweater||r===legs||s.high[r]<.3||s.low[r]>0)continue;const f=1+.013*ramp(y(p,i),.05,-.035)/max(.05,hypot(X(i),Z(i)));position[i*4]*=f;position[i*4+2]*=f}
 p.full=rags(p.full,fine,n);p.lite=rags(p.lite,few,n+fine.at.length);Object.assign(p,{points:N2,position,normal,uv,skin,face})
}
// ---- What hangs over the legs ----------------------------------------------------------------
// Every piece of cloth that comes from above, below the hips. It gets a mark, the last of its four weights, and lies on the thigh
// (cast-body.ts). By its own bones it goes half the way with the leg, and the trousers came through.
const done=new WeakSet<Star>()
export function hems(p:Star){
 if(done.has(p))return;done.add(p);if(knitted.has(p.who))band(p)
 const s=pieces(p),hip=joint(p,'thigh_l')[1]
 for(let i=0;i<p.points;i++){const r=s.of[i],legs=s.low[r]<-.4&&s.high[r]<.25&&s.high[r]>-.05;p.skin[i*8+7]=p.skin[i*8+3]===0&&!legs?round(255*ramp(y(p,i),hip+.13,hip+.05)*ramp(y(p,i),-.62,-.46)):0}
}

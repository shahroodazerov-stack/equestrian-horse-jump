// A plaited mane. Under the plaits one does not see skin: from the saddle a black band runs along the crest, a good quarter as broad
// as the neck. A groom has wetted it and combed it, so its two edges are even and firm. It is parted into twelve pieces, and the hair of each,
// from the left edge, from the right one and from the partings, is drawn together to one place right of the middle. There it is
// plaited, rolled up and sewn: a knob as big as a walnut that stands on the crest by itself, with more than two of its own widths of smooth
// hair to the next. In front of the withers, where nobody plaits any more, the short hair lies over to its side.
// All of it is laid on the skin of the standing horse once and is one shape, so it costs triangles and one call.
import * as T from 'three'
import {derived,numbersIn,plainShape,shapeFrom,type Numbers,type Plain} from '../engine/kept'
import {clip,rand} from '../mesh'

// How much of the gloss of the plaits it lacks: combed flat it has one broad soft light, and what shines are the knots.
const dull=.60
// Its edges, left and right of the middle of the crest, and where the knots are sewn.
const LEFT=-.0335,RIGHT=.0270,SEAM=.0140
const ease=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Along the neck and square to it, as it stands. Seen that way its upper side is a field of heights.
const C=.845,S=.535,A0=.98,A1=2.06,DA=.004,Z0=-.052,DZ=.002,NA=Math.round((A1-A0)/DA)+1,NZ=53
type Skin={high:Float32Array,out:Float32Array,by:Int32Array,bones:T.BufferAttribute,share:T.BufferAttribute}
function field(g:T.BufferGeometry):Skin{
 const p=(g.attributes.rest??g.attributes.position) as T.BufferAttribute,i=g.index!,n=NA*NZ,high=new Float32Array(n).fill(-9),out=new Float32Array(3*n),by=new Int32Array(n).fill(-1),v=[0,0,0]
 for(let f=0;f<i.count;f+=3){
  for(let k=0;k<3;k++)v[k]=i.getX(f+k)
  const q=v.map(j=>{const x=p.getX(j),y=p.getY(j);return [C*x+S*y,p.getZ(j),C*y-S*x]})
  if(q.some(([a,z],k)=>a<A0-.03||a>A1+.03||Math.abs(z)>.09||p.getX(v[k])<.3))continue
  const [u,w,t]=q,det=(w[0]-u[0])*(t[1]-u[1])-(t[0]-u[0])*(w[1]-u[1]);if(Math.abs(det)<1e-10)continue
  const e=[w[0]-u[0],w[1]-u[1],w[2]-u[2]],d=[t[0]-u[0],t[1]-u[1],t[2]-u[2]],N=[e[1]*d[2]-e[2]*d[1],e[2]*d[0]-e[0]*d[2],e[0]*d[1]-e[1]*d[0]],s=(N[2]<0?-1:1)/Math.hypot(...N)
  const a0=Math.min(u[0],w[0],t[0]),a1=Math.max(u[0],w[0],t[0]),z0=Math.min(u[1],w[1],t[1]),z1=Math.max(u[1],w[1],t[1])
  for(let j=Math.max(0,Math.ceil((a0-A0)/DA));j<=Math.min(NA-1,(a1-A0)/DA);j++)for(let k=Math.max(0,Math.ceil((z0-Z0)/DZ));k<=Math.min(NZ-1,(z1-Z0)/DZ);k++){
   const x=A0+j*DA-u[0],z=Z0+k*DZ-u[1],b=(x*d[1]-z*d[0])/det,c=(z*e[0]-x*e[1])/det;if(b<-1e-4||c<-1e-4||b+c>1.0002)continue
   const h=u[2]+b*e[2]+c*d[2],o=j*NZ+k;if(h<=high[o])continue
   high[o]=h;out[3*o]=N[0]*s;out[3*o+1]=N[1]*s;out[3*o+2]=N[2]*s;by[o]=b>.5?v[1]:c>.5?v[2]:v[0]
  }
 }
 // The faces are flat and hair on them would show it.
 for(let turn=0;turn<2;turn++){const o=out.slice();for(let j=1;j<NA-1;j++)for(let k=1;k<NZ-1;k++)for(let c=0;c<3;c++){let sum=0;for(const m of [-NZ,-1,0,1,NZ])sum+=o[3*(j*NZ+k+m)+c];out[3*(j*NZ+k)+c]=sum/5}}
 return {high,out,by,bones:g.attributes.skinIndex as T.BufferAttribute,share:g.attributes.skinWeight as T.BufferAttribute}
}
type Lists={pos:number[],nor:number[],uv:number[],col:number[],bones:number[],share:number[],faces:number[]}
const lists=():Lists=>({pos:[],nor:[],uv:[],col:[],bones:[],share:[],faces:[]})
type V3=[number,number,number]
const cross=(a:V3,b:V3):V3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=(a:V3):V3=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}
// How finely it is made: 2 close up, 1 on a small machine, 0 for the shadow and from far away.
type Fine=0|1|2
function groomed(skin:Skin,crest:readonly (readonly number[])[],fine:Fine,o:Lists,stray:Lists){
 const r=rand(2917),top=(x:number)=>{let i=1;while(i<crest.length-1&&crest[i][0]<x)i++;const [a,b]=[crest[i-1],crest[i]];return a[1]+(b[1]-a[1])*clip((x-a[0])/(b[0]-a[0]))},far=(x:number)=>C*x+S*top(x)
 const P:V3=[0,0,0],N:V3=[0,0,0]
 const at=(a:number,z:number)=>{
  const u=Math.max(0,Math.min(NA-1.001,(a-A0)/DA)),v=Math.max(0,Math.min(NZ-1.001,(z-Z0)/DZ)),j=Math.floor(u),k=Math.floor(v),f=u-j,g=v-k;let h=0,w=0;N[0]=N[1]=N[2]=0
  for(const [q,s] of [[j*NZ+k,(1-f)*(1-g)],[j*NZ+k+1,(1-f)*g],[(j+1)*NZ+k,f*(1-g)],[(j+1)*NZ+k+1,f*g]])if(skin.high[q]>-8){h+=s*skin.high[q];w+=s;for(let c=0;c<3;c++)N[c]+=s*skin.out[3*q+c]}
  h/=w||1;const l=Math.hypot(...N)||1,[na,nz,nh]=N;N[0]=(C*na-S*nh)/l;N[1]=(S*na+C*nh)/l;N[2]=nz/l;P[0]=C*a-S*h;P[1]=S*a+C*h;P[2]=z;return skin.by[Math.round(u)*NZ+Math.round(v)]
 }
 const hold=(to:Lists,b:number)=>{for(let q=0;q<4;q++){to.bones.push(b<0?0:skin.bones.getComponent(b,q));to.share.push(b<0?+!q:skin.share.getComponent(b,q))}}
 // Even, but combed by hand and not drawn with a ruler.
 const firm=(a:number)=>.0010*Math.sin(a*97)+.0007*Math.sin(a*231+2)
 // A cloth of hair over a net of points: its light is that of its own form.
 function cloth(rows:number,cols:number,of:(i:number,j:number)=>{a:number,z:number,h:number,u:number,v:number,tone:number,sky:number}){
  const first=o.pos.length/3,n=new Float32Array(3*rows*cols),under=new Float32Array(3*rows*cols)
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const q=of(i,j),b=at(q.a,q.z);o.pos.push(P[0]+N[0]*q.h,P[1]+N[1]*q.h,P[2]+N[2]*q.h);o.uv.push(q.u,q.v);o.col.push(q.tone,q.v,q.sky,dull);hold(o,b);under.set(N,3*(i*cols+j))}
  const p=o.pos,of_=(i:number,j:number)=>3*(first+i*cols+j)
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
   const i0=of_(Math.max(0,i-1),j),i1=of_(Math.min(rows-1,i+1),j),j0=of_(i,Math.max(0,j-1)),j1=of_(i,Math.min(cols-1,j+1)),m=unit(cross([p[i1]-p[i0],p[i1+1]-p[i0+1],p[i1+2]-p[i0+2]],[p[j1]-p[j0],p[j1+1]-p[j0+1],p[j1+2]-p[j0+2]])),s=m[0]*-S+m[1]*C<0?-1:1
   // Hair hands its light on: a face that is turned away a little is no roof with a dark side.
   const l=3*(i*cols+j),e_=unit([.55*m[0]*s+.45*under[l],.55*m[1]*s+.45*under[l+1],.55*m[2]*s+.45*under[l+2]]);n.set(e_,l)
   if(i&&j){const e=first+i*cols+j;o.faces.push(e-cols-1,e-1,e-cols,e-cols,e-1,e)}
  }
  for(const c of n)o.nor.push(c)
 }
 // One lock from its root to where it goes: flat at the skin, a little round, laid higher towards the knot.
 function lock(a0:number,z0:number,a1:number,z1:number,wide:number,lift:number,tone:number,links:number,across:number,bow:number,thin:number,base=.0006,shade=1){
  const first=o.pos.length/3,u0=r()
  for(let j=0;j<=links;j++){
   // Out of the skin it goes over to the side, and only then turns to its plait.
   const k=j/links,e=k*k*(1.6-.6*k),L=Math.hypot(a1-a0,z1-z0),a=a0+(a1-a0)*e-bow*(z1-z0)/L*Math.sin(Math.PI*k),z=z0+(z1-z0)*k+bow*(a1-a0)/L*Math.sin(Math.PI*k),half=.5*wide*Math.min(1,.12+2.6*k)*(1-(1-thin)*ease((k-.45)/.55)),h=base+lift*ease(k*1.3)
   const da2=(a1-a0)*(3.2*k-1.8*k*k),dl=Math.hypot(da2,z1-z0)||1,sa=(z1-z0)/dl,sz=-da2/dl
   for(let c=0;c<across;c++){
    const s=across===1?0:2*c/(across-1)-1,b=at(a+sa*s*half,z+sz*s*half),round=across>2?1-s*s:.5,lie=j?h*(.35+.65*round):-.0008
    o.pos.push(P[0]+N[0]*lie,P[1]+N[1]*lie,P[2]+N[2]*lie)
    const m=unit([N[0]-.25*S+.45*s*C*sa,N[1]+.25*C+.45*s*S*sa,N[2]*.85+.45*s*sz]);o.nor.push(...m)
    o.uv.push(u0+s*half/.034,.10+.34*k);o.col.push(tone,.10+.30*k,shade*(.52+.24*ease(k*2.2)),dull);hold(o,b)
    if(j&&c){const i=first+j*across+c;o.faces.push(i-across-1,i-1,i-across,i-across,i-1,i)}
   }
  }
 }
 // A round cord along a line of points, each with two directions across.
 function cord(line:readonly {p:V3,x:V3,y:V3,r:number,sky:(d:V3)=>number}[],sides:number,tone:number,bone:number,dull_:number,u0:number){
  const first=o.pos.length/3
  line.forEach(({p,x,y,r:q,sky},j)=>{for(let c=0;c<=sides;c++){
   const w=2*Math.PI*c/sides,g=Math.cos(w),h=Math.sin(w),d:V3=[x[0]*g+y[0]*h,x[1]*g+y[1]*h,x[2]*g+y[2]*h];o.pos.push(p[0]+d[0]*q,p[1]+d[1]*q,p[2]+d[2]*q);o.nor.push(...d)
   o.uv.push(u0+.62*c/sides,.12+.55*j/(line.length-1));o.col.push(tone,.30,clip(sky(d),.03),dull_);hold(o,bone)
   if(j&&c){const i=first+j*(sides+1)+c,b=i-sides-1;o.faces.push(b-1,b,i-1,b,i,i-1)}
  }})
 }
 // Twelve by one hand, and no two the same: one a little thicker, one turned a little, one a finger's breadth nearer to the next. To the
 // poll the hair is thinner, and so are they.
 const many=12,a0=far(.538),a1=far(1.028),spots=Array.from({length:many},(_,i)=>{const f=i/(many-1);return {a:a0+(a1-a0)*f+(i&&i<many-1?.0075*(r()-.5):0),z:SEAM+.0030*(r()-.5),size:(1.14+.24*r())*(1.06-.16*f),turn:(r()+r()-1)*.42,tip:(r()+r()-1)*.22,tone:.40+.16*r()}})
 const start=far(.516),end=far(1.064)
 spots.forEach((k,i)=>{
  const b0=i?(spots[i-1].a+k.a)/2:start,b1=i<many-1?(spots[i+1].a+k.a)/2:end,W=b1-b0,D=RIGHT-LEFT,round=2*(W+D),turns=Math.round(round/.034)
  // Its piece of the mane. Every line of it runs from the border to the knot, and the hair lies highest just before that.
  const rays=[20,28,72][fine],rings=[3,4,9][fine],own=Array.from({length:rays},()=>r()),nap=(n:number)=>own[n%rays]
  cloth(rays+1,rings+1,(n,j)=>{
   const s=n%rays/rays*round,k_=j/rings,e=k_*k_*(1.6-.6*k_),left=s<W,far_=s>=W&&s<W+D,right=s>=W+D&&s<2*W+D
   const a=left?b0+s:far_?b1:right?b1-(s-W-D):b0,z=left?LEFT:far_?LEFT+s-W:right?RIGHT:RIGHT-(s-2*W-D),edge=left||right
   // It stops where the plait begins, not in one point.
   const u=.93*k_,v=.93*e,ribs=.0011*(nap(n)-.5)*Math.sin(Math.PI*Math.min(1,k_*1.1))*(fine>1?1:0)
   return {a:a+(k.a-a)*v,z:z+(left||right?firm(a):0)*(1-k_)+(k.z-z)*u,h:(edge&&!j?-.0008:.0007)+(.0024*ease(k_*1.4)+.0040*ease((k_-.45)/.55))*k.size+ribs,u:n/rays*turns,v:.10+.34*k_,tone:k.tone,
    sky:(edge?.66:.42)+(edge?.10:.34)*ease(k_*2.4)+.16*(nap(n)-.5)-.46*ease((k_-.70)/.28)}
  })
  if(fine>1){
   // A few locks lie on top of it, and along its edges it is hair and no cut.
   for(let n=0;n<6;n++){const s=(n+.2+.6*r())/6,a=b0+W*s;lock(a,LEFT+.003+.004*r(),k.a+(2*s-1)*.0070*k.size,k.z-.004+.003*r(),.0024*(.6+.9*r()),.0034*k.size,k.tone+.16*(r()-.5),7,3,(r()-.5)*.003,.55)}
   for(let n=0;n<44;n++){const s=(n+r())/44,a=b0+W*s,near=n%4===2,z=near?RIGHT+.0004+.0026*r()**2+firm(a):LEFT-.0004-.0042*r()**2+firm(a);lock(a,z,a+(k.a-a)*.22+(r()-.5)*.003,z+(near?-1:1)*(.009+.007*r()),.0008+.0009*r(),.0006+.0005*r(),k.tone-.06+.16*(r()-.5),3,2,(r()-.5)*.002,.10,.0003,.75)}
  }
  // The knot: a plait of three, rolled up away from the skin and sewn. It stands up, straighter than the skin under it does.
  const bone=at(k.a,k.z),foot:V3=[P[0],P[1],P[2]],A_:V3=[C,S,0],n0=unit([N[0]-.55*S,N[1]+.55*C,N[2]*.80]),q0=unit(cross(A_,n0)),q1=q0[2]<0?[-q0[0],-q0[1],-q0[2]] as V3:q0
  const ct=Math.cos(k.turn),st=Math.sin(k.turn),t0=unit(cross(q1,n0)),q:V3=[q1[0]*ct+t0[0]*st,q1[1]*ct+t0[1]*st,q1[2]*ct+t0[2]*st],n1=unit([n0[0]+k.tip*q[0],n0[1]+k.tip*q[1],n0[2]+k.tip*q[2]]),t=unit(cross(q,n1)),z_=k.size
  const spot=(x:number,y:number,h:number):V3=>[foot[0]+z_*(t[0]*x+q[0]*y+n1[0]*h),foot[1]+z_*(t[1]*x+q[1]*y+n1[1]*h),foot[2]+z_*(t[2]*x+q[2]*y+n1[2]*h)]
  const HIGH=.0122,R0=.0076,R1=.0046,round_=1.36,wide=.0033,deep=.0021,thick=.0032,pitch=2.6
  // How much sky a place of it sees: little in its heart, between its strands and down at the skin.
  const sky=(p:V3)=>(d:V3)=>{const x=[0,1,2].map(c=>(p[c]+d[c]*thick*z_-foot[c])/z_) as V3,y=x[0]*q[0]+x[1]*q[1]+x[2]*q[2],h=x[0]*n1[0]+x[1]*n1[1]+x[2]*n1[2];return (.10+.95*ease((Math.hypot(y,h-HIGH)-.0060)/.0068))*(.30+.70*ease((h-.001)/.012))}
  const joints=fine>1?30:14,strands=fine?3:1
  for(let m=0;m<strands;m++)cord(Array.from({length:joints+1},(_,j)=>{
   const f=j/joints,w=-Math.PI*.5-2*Math.PI*round_*f,R=R0+(R1-R0)*f,phi=2*Math.PI*(pitch*f+m/3),grow=ease(f*6),x=fine?wide*Math.sin(phi)*(.6+.4*grow):0,d=fine?deep*Math.sin(2*phi):0,y=(R+d)*Math.cos(w),h=HIGH+(R+d)*Math.sin(w)-(1-grow)*.006
   const out:V3=[q[0]*Math.cos(w)+n1[0]*Math.sin(w),q[1]*Math.cos(w)+n1[1]*Math.sin(w),q[2]*Math.cos(w)+n1[2]*Math.sin(w)],p=spot(x,y,h)
   return {p,x:fine?t:[1.5*t[0],1.5*t[1],1.5*t[2]] as V3,y:out,r:(fine?thick:.0052)*z_*(1-.12*f),sky:sky(p)}
  }),fine>1?7:fine?5:6,k.tone+.05+.28*(r()-.5),bone,0,r())
  if(fine>1){
   // The thread goes round its middle, twice, and disappears between the strands.
   for(const y of [-.0010,.0012])cord(Array.from({length:15},(_,j)=>{const w=2*Math.PI*j/14,g=Math.cos(w),h=Math.sin(w),l=(g**4+h**4)**-.25,p=spot(.0066*g*l,y,HIGH+.0119*h*l);return {p,x:q,y:unit([t[0]*g+n1[0]*h,t[1]*g+n1[1]*h,t[2]*g+n1[2]*h]),r:.0005,sky:()=>.06}}),3,.2,bone,1,0)
   // Two or three hairs that did not want to go in.
   for(let m=0;m<3+Math.floor(2*r());m++){
    const w=Math.PI*(.05+.9*r()),x=.010*(r()-.5),L=.007+.011*r(),dir=[(r()-.5)*1.1,Math.cos(w)+(r()-.5)*.6,Math.sin(w)*.8],own_=r(),first=stray.pos.length/3
    for(let j=0;j<4;j++){const f=j/3,p=spot(x+dir[0]*L*f,.0105*Math.cos(w)+dir[1]*L*f*(1-.3*f),HIGH+.0105*Math.sin(w)+(dir[2]*f-.6*f*f)*L);for(let c=0;c<3;c++){const e=2.094*c,g=Math.cos(e),h=Math.sin(e);stray.pos.push(...p);stray.nor.push(...unit([t[0]*g+q[0]*h,t[1]*g+q[1]*h,t[2]*g+q[2]*h]));stray.uv.push(0,0);stray.col.push(own_,f,.6,.17*(1-.85*f));hold(stray,bone)
      if(j){const i=first+3*j+c,l=first+3*j+(c+1)%3;stray.faces.push(i-3,l-3,i,l-3,l,i)}}}
   }
  }
 })
 // Before the withers it is cut a finger long and lies over to its side and back a little.
 const b0=far(.402),b1=start,slim=(s:number)=>.66+.34*ease(s*1.3),long=[6,8,22][fine],wide_=[3,4,8][fine]
 cloth(long+1,wide_+1,(i,j)=>{const s=i/long,k=j/wide_,w=slim(s),z=(LEFT+(RIGHT-.003-LEFT)*k)*w;return {a:b0+(b1-b0)*s-.010*k*k*ease(3*s)*(1-ease((s-.8)/.2)),z,h:j&&i?j<wide_?.0010+.0032*w*Math.sin(Math.PI*Math.min(1,k*.8)):.0007:-.0008,u:s*(b1-b0)/.034,v:.10+.34*k,tone:.46,sky:.62+.14*Math.sin(Math.PI*k)}})
 if(fine>1){
  for(let i=0;i<120;i++){const s=(i+r())/120,w=slim(s),a=b0+(b1-b0)*s,z=(LEFT+.034*r())*w,L=(.017+.010*r())*w;lock(a,z,a-(.10+.22*r())*L,Math.min(z+L,(RIGHT-.002+.003*r())*w),.0026*(.6+.8*r()),.0030+.0020*r(),.40+.16*r(),5,3,(r()-.5)*.003,.14)}
  for(let i=0;i<120;i++){const s=r(),w=slim(s),a=b0+(b1-b0)*s,z=LEFT*w-.0002-.0034*r()**2,L=.010+.008*r();lock(a,z,a-(.1+.2*r())*L,z+L,.0009+.0012*r(),.0012+.0008*r(),.34+.16*r(),3,2,(r()-.5)*.002,.10,.0003,.75)}
 }
}
// Which side of a face is the outer one is said by its light: seen from its back it is lit from below, and black.
function outward({pos:p,nor:n,faces:f}:Lists){
 for(let i=0;i<f.length;i+=3){
  const [a,b,c]=[3*f[i],3*f[i+1],3*f[i+2]],m=cross([p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],[p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]])
  if(m[0]*(n[a]+n[b]+n[c])+m[1]*(n[a+1]+n[b+1]+n[c+1])+m[2]*(n[a+2]+n[b+2]+n[c+2])<0)[f[i+1],f[i+2]]=[f[i+2],f[i+1]]
 }
}
// The plait on the forehead comes from the file, where a sculptor's script made it (tools/assets/horse/plaits.py). Whoever wears a bonnet has it under that.
export type Sewn={plaits:T.BufferGeometry,wisps:T.BufferGeometry,thread:T.BufferGeometry}
const known=new WeakMap<object,Sewn>()
function join(o:Lists,brow:T.BufferGeometry|undefined,lite?:Lists):T.BufferGeometry{
 const g=new T.BufferGeometry(),n=o.pos.length/3,m=lite?lite.pos.length/3:0,{from=0,liteFrom=0,lite:short}=(brow?.userData??{}) as {from?:number,liteFrom?:number,lite?:T.BufferAttribute},tail=brow?Array.from(brow.index!.array.slice(from)):[],end=short?Array.from(short.array.slice(liteFrom)):tail
 const used=[...new Set([...tail,...end])],place=new Map(used.map((v,i)=>[v,n+m+i])),count=n+m+used.length
 for(const [name,key,size,kind] of [['position','pos',3,Float32Array],['normal','nor',3,Float32Array],['uv','uv',2,Float32Array],['color','col',4,Float32Array],['skinIndex','bones',4,Uint16Array],['skinWeight','share',4,Float32Array]] as const){
  const to=new kind(count*size),a=brow?.attributes[name] as T.BufferAttribute|undefined;to.set(o[key]);if(lite)to.set(lite[key],n*size)
  used.forEach((v,i)=>{for(let c=0;c<size;c++)to[(n+m+i)*size+c]=c<a!.itemSize?a!.getComponent(v,c):1});g.setAttribute(name,new T.BufferAttribute(to,size))
 }
 const index=(faces:number[],rest:number[],by=0)=>{const l=new Uint32Array(faces.length+rest.length);faces.forEach((f,k)=>{l[k]=f+by});rest.forEach((v,k)=>{l[faces.length+k]=place.get(v)!});return new T.BufferAttribute(l,1)}
 g.setIndex(index(o.faces,tail));g.userData={base:o.faces.length};if(lite){g.userData.lite=index(lite.faces,end,n);g.userData.liteBase=lite.faces.length}
 return g
}
// base: how much of the lists belongs to the crest, so what stays when there is a bonnet.
export function plaited(body:T.BufferGeometry,crest:readonly (readonly number[])[],few:boolean,brow:{plaits?:T.BufferGeometry,wisps?:T.BufferGeometry,thread?:T.BufferGeometry}):Sewn{
 const key=body.attributes.rest??body.attributes.position,found=known.get(key);if(found)return found
 const own=Object.values(brow).map(g=>g&&[numbersIn(g),g.userData.from,g.userData.liteFrom,(g.userData.lite as T.BufferAttribute|undefined)?.array as Numbers])
 let fresh:Sewn|undefined
 const s=derived('plaits',[numbersIn(body,...body.attributes.rest?['rest']:[],'position','skinIndex','skinWeight','index'),crest,few,own as Plain],()=>{fresh=sewn(body,crest,few,brow);return [fresh.plaits,fresh.wisps,fresh.thread].map(plainShape)},'mine')
 const all=fresh??Object.fromEntries((['plaits','wisps','thread'] as const).map((k,i)=>[k,shapeFrom(s[i])])) as Sewn;known.set(key,all);return all
}
function sewn(body:T.BufferGeometry,crest:readonly (readonly number[])[],few:boolean,brow:{plaits?:T.BufferGeometry,wisps?:T.BufferGeometry,thread?:T.BufferGeometry}){
 const skin=field(body),near=lists(),far=lists(),stray=lists();groomed(skin,crest,few?1:2,near,stray);groomed(skin,crest,few?1:0,far,lists());outward(near);outward(far)
 return {plaits:join(near,brow.plaits,far),wisps:join(stray,brow.wisps),thread:join(lists(),brow.thread)}
}

// The roots of a plaited mane. Under the plaits one does not see skin: from the saddle a black band runs along the crest,
// a good quarter as broad as the neck, combed from its left edge over to the plaits on the right and drawn together towards each
// of them. Its light is that of hair, soft and across the band, and its edge is no line but one hair beside the other. In front of the
// withers, where nobody plaits any more, the short hair lies over to its side. It is laid on the skin of the standing horse once
// and becomes a part of the shape of the plaits, so it costs triangles and no call.
import * as T from 'three'
import {clip,rand} from '../mesh'

// How much of the gloss of the plaits it lacks: combed flat it has one broad soft light, and what shines are the knots.
const dull=.72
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
// knots: where each plait leaves the crest, along x and to the side, and how thick it is.
export type Knot={x:number,z:number,size:number}
type Lists={pos:number[],nor:number[],uv:number[],col:number[],bones:number[],share:number[],faces:number[]}
function comb(skin:Skin,crest:readonly (readonly number[])[],knots:readonly Knot[],few:boolean):Lists{
 const o:Lists={pos:[],nor:[],uv:[],col:[],bones:[],share:[],faces:[]},r=rand(2917),top=(x:number)=>{let i=1;while(i<crest.length-1&&crest[i][0]<x)i++;const [a,b]=[crest[i-1],crest[i]];return a[1]+(b[1]-a[1])*clip((x-a[0])/(b[0]-a[0]))},far=(x:number)=>C*x+S*top(x)
 const P=[0,0,0],N=[0,0,0]
 const at=(a:number,z:number)=>{
  const u=Math.max(0,Math.min(NA-1.001,(a-A0)/DA)),v=Math.max(0,Math.min(NZ-1.001,(z-Z0)/DZ)),j=Math.floor(u),k=Math.floor(v),f=u-j,g=v-k;let h=0,w=0;N[0]=N[1]=N[2]=0
  for(const [q,s] of [[j*NZ+k,(1-f)*(1-g)],[j*NZ+k+1,(1-f)*g],[(j+1)*NZ+k,f*(1-g)],[(j+1)*NZ+k+1,f*g]])if(skin.high[q]>-8){h+=s*skin.high[q];w+=s;for(let c=0;c<3;c++)N[c]+=s*skin.out[3*q+c]}
  h/=w||1;const l=Math.hypot(...N)||1,[na,nz,nh]=N;N[0]=(C*na-S*nh)/l;N[1]=(S*na+C*nh)/l;N[2]=nz/l;P[0]=C*a-S*h;P[1]=S*a+C*h;P[2]=z;return Math.round(u)*NZ+Math.round(v)
 }
 // One lock from its root to where it goes: flat at the skin, a little round, laid higher towards the knot.
 function lock(a0:number,z0:number,a1:number,z1:number,wide:number,lift:number,tone:number,links:number,across:number,bow:number,thin:number,base=.0006,shade=1){
  const first=o.pos.length/3,u0=r(),L=Math.hypot(a1-a0,z1-z0),da=(a1-a0)/L,dz=(z1-z0)/L
  for(let j=0;j<=links;j++){
   // Out of the skin it goes over to the side, and only then turns to its plait.
   const k=j/links,e=k*k*(1.6-.6*k),a=a0+(a1-a0)*e-bow*dz*Math.sin(Math.PI*k),z=z0+(z1-z0)*k+bow*da*Math.sin(Math.PI*k),half=.5*wide*Math.min(1,.12+2.6*k)*(1-(1-thin)*ease((k-.45)/.55)),h=base+lift*ease(k*1.3)
   const da2=(a1-a0)*(3.2*k-1.8*k*k),dl=Math.hypot(da2,z1-z0)||1,sa=(z1-z0)/dl,sz=-da2/dl
   for(let c=0;c<across;c++){
    const s=across===1?0:2*c/(across-1)-1,cell=at(a+sa*s*half,z+sz*s*half),b=skin.by[cell],round=across>2?1-s*s:.5
    const lie=j?h*(.35+.65*round):-.0008
    o.pos.push(P[0]+N[0]*lie,P[1]+N[1]*lie,P[2]+N[2]*lie)
    const nx=N[0]-.45*S+.55*s*C*sa,ny=N[1]+.45*C+.55*s*S*sa,nz=N[2]*.75+.55*s*sz,l=Math.hypot(nx,ny,nz)||1;o.nor.push(nx/l,ny/l,nz/l)
    o.uv.push(u0+s*half/.034,.10+.34*k);o.col.push(tone,.10+.30*k,shade*(.52+.24*ease(k*2.2)),dull)
    for(let q=0;q<4;q++){o.bones.push(b<0?0:skin.bones.getComponent(b,q));o.share.push(b<0?+!q:skin.share.getComponent(b,q))}
    if(j&&c){const i=first+j*across+c;o.faces.push(i-across-1,i-1,i-across,i-across,i-1,i)}
   }
  }
 }
 const spans=knots.map((k,i)=>({...k,from:i?(knots[i-1].x+k.x)/2:.560,to:i<knots.length-1?(knots[i+1].x+k.x)/2:1.060}))
 for(const k of spans){
  const a=far(k.x),b0=far(k.from),b1=far(k.to),wide=b1-b0,tone=.36+.26*r()
  // From the outer edge of the band first, then those that grow nearer to the crest and lie over them.
  for(const [z0,z1,n,w,h] of few?[[-.026,-.012,9,.0062,.0022]] as const:[[-.029,-.019,19,.0046,.0020],[-.021,-.006,17,.0046,.0032],[-.008,.008,13,.0044,.0044]] as const)for(let i=0;i<n;i++){
   const s=(i+.2+.6*r())/n,a0=b0+wide*s,z=z0+(z1-z0)*r(),side=2*s-1
   lock(a0,z,a+side*.0110*k.size,k.z-.002+.004*r(),w*(.7+.7*r()),h*(.8+.5*r())*k.size,tone+.18*(r()-.5),few?4:6,3,(r()-.5)*.004,.62)
  }
  // The short ones between two plaits, that do not reach so far.
  if(!few)for(let i=0;i<16;i++){const a0=(r()<.5?b0+.012*r():b1-.012*r()),z=-.020+.032*r();lock(a0,z,a0+(a-a0)*(.25+.3*r()),z+.010+.012*r(),.0036*(.6+.8*r()),.0012+.0010*r(),tone+.30*(r()-.5),4,3,(r()-.5)*.004,.12)}
  // Its edge, hair by hair.
  if(!few)for(let i=0;i<90;i++){const s=r(),a0=b0+wide*s,z=-.0235-.0150*r()**2,L=.012+.016*r();lock(a0,z,a0+(a-a0)*.35+(r()-.5)*.012,z+L,.0008+.0016*r()**2,.0010+.0012*r(),tone-.08+.25*(r()-.5),4,2,(r()-.5)*.004,.10,.0003,.7)}
 }
 // Before the withers it is cut a finger long and falls over to its side and back a little.
 const b0=far(.440),b1=far(.572),n=few?26:290
 for(let i=0;i<n;i++){
  const s=(i+r())/n,a0=b0+(b1-b0)*s,slim=.25+.75*ease(s*2.2),grown=ease(s*3)*(few?1:.75+.5*r()),z=(-.028+.032*r()**.9*(few?.3:1))*slim,L=(few?.030:.016+.013*r())*(.5+.5*grown);lock(a0,z,a0-(.10+.35*r())*L,z+L,(few?.011:.0032)*(.6+.8*r()),.0016+.0030*r()*grown,.36+.3*r(),few?4:6,3,(r()-.5)*.006,.10)
 }
 if(!few)for(let i=0;i<330;i++){const s=r()**.8,a0=b0+(b1-b0)*s,z=-(.0235*(.35+.65*ease(s*2.2))+.0150*r()**2),L=.012+.014*r();lock(a0,z,a0-(.1+.5*r())*L,z+L,.0008+.0016*r()**2,.0010+.0012*r(),.28+.25*r(),4,2,(r()-.5)*.004,.10,.0003,.7)}
 return o
}
const known=new WeakMap<object,T.BufferGeometry>()
// The shape of the plaits with the band before them in its list, and so in the part of it that stays under a bonnet.
export function banded(plaits:T.BufferGeometry,body:T.BufferGeometry,crest:readonly (readonly number[])[],knots:readonly Knot[],base:number,few:boolean):{geometry:T.BufferGeometry,base:number}{
 const key=body.attributes.rest??body.attributes.position,found=known.get(key);if(found)return {geometry:found,base:found.userData.base}
 const o=comb(field(body),crest,knots,few),g=new T.BufferGeometry(),n=plaits.attributes.position.count,add=o.pos.length/3
 for(const [name,list,size,kind] of [['position',o.pos,3,Float32Array],['normal',o.nor,3,Float32Array],['uv',o.uv,2,Float32Array],['color',o.col,4,Float32Array],['skinIndex',o.bones,4,Uint16Array],['skinWeight',o.share,4,Float32Array]] as const){
  const from=plaits.attributes[name] as T.BufferAttribute,to=new kind((n+add)*size);for(let i=0;i<n;i++)for(let c=0;c<size;c++)to[i*size+c]=c<from.itemSize?from.getComponent(i,c):1
  to.set(list,n*size);g.setAttribute(name,new T.BufferAttribute(to,size))
 }
 const join=(i:ArrayLike<number>)=>{const l=new Uint32Array(o.faces.length+i.length);o.faces.forEach((f,k)=>{l[k]=f+n});l.set(i as Uint32Array,o.faces.length);return new T.BufferAttribute(l,1)}
 g.setIndex(join(plaits.index!.array));g.userData={...plaits.userData,base:base+o.faces.length}
 // The short list, for the shadow and from far away, knows nothing of it: there the dark skin under it is enough. On a small machine it is
 // all there is.
 const lite=plaits.userData.lite as T.BufferAttribute|undefined;if(few&&lite){g.userData.lite=join(lite.array);g.userData.liteBase=(plaits.userData.liteBase??0)+o.faces.length}
 known.set(key,g);return {geometry:g,base:g.userData.base}
}

// What is put right on a helmet after it is loaded. The model comes from helmet() in tools/assets/people/dress.py.
import * as T from 'three'
import {add,shape,sheet,v} from './shape'
// Beside the ring the rim of a helmet nearly touches the top of the ear. The model arches up there and left a band of hair as
// tall as the ear, which looked like a bandage. The rim comes down over the ears, less and less up to a hand's breadth above it,
// and the bound edge and the lining come along. If helmet() ever builds it so, this goes.
const LOWER=.022,FADE=.075,ramp=(x:number,a:number,b:number)=>Math.min(1,Math.max(0,(x-a)/(b-a))),ease=(x:number,a:number,b:number)=>{const t=ramp(x,a,b);return t*t*(3-2*t)}
// The model is a bowl that is widest at its rim, 2 cm off the temples, with a brim like that of a cap. In photographs a shell is
// widest above the ears and drawn in below, so it lies close to the temples and comes down to the brow. Its brim is thin and short,
// bends down and runs out into the rim at the temples. Six people own six helmets. In metres: how far the rim is drawn in at
// temple, brow and nape, how much slimmer and flatter the shell is above it; the brim's length in the middle, how far round it
// goes (degrees), how blunt its outline is and how steeply it falls.
type Shell={temple:number,brow:number,nape:number,slim:number,crown:number,brim:number,round:number,blunt:number,fall:number}
const SHELLS:readonly Shell[]=[
 {temple:.0090,brow:.0075,nape:.0040,slim:.0040,crown:.0020,brim:.042,round:70,blunt:.95,fall:.42},
 {temple:.0085,brow:.0085,nape:.0070,slim:.0035,crown:.0000,brim:.040,round:64,blunt:.85,fall:.42},
 {temple:.0085,brow:.0070,nape:.0030,slim:.0035,crown:.0010,brim:.050,round:84,blunt:.95,fall:.47},
 {temple:.0095,brow:.0090,nape:.0045,slim:.0020,crown:.0025,brim:.043,round:62,blunt:1.25,fall:.40},
 {temple:.0080,brow:.0065,nape:.0045,slim:.0040,crown:.0030,brim:.037,round:74,blunt:.90,fall:.46},
 {temple:.0095,brow:.0080,nape:.0040,slim:.0050,crown:.0025,brim:.036,round:66,blunt:1.05,fall:.45}]
const DOWN=.0030,BINS=96
// Brings the shell into its shape, and gives back where it carries a place beside it, so the straps can follow.
export function lowRim(shell:T.BufferGeometry,hard:T.BufferGeometry,which=0):(p:T.Vector3)=>T.Vector3{
 // From where it was sewn, seen from the middle of the eyes, to where the head carries it in the saddle.
 const {position:p,_rest:r,color:c}=shell.attributes,n=p.count,mp=new T.Vector3(),mr=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),own=SHELLS[which]??SHELLS[0]
 const rest=(i:number,v:T.Vector3)=>v.fromBufferAttribute(r,i).multiplyScalar(2);for(let i=0;i<n;i++){mp.add(a.fromBufferAttribute(p,i));mr.add(rest(i,b))}mp.divideScalar(n);mr.divideScalar(n)
 const pr=Array<number>(9).fill(0),rr=Array<number>(9).fill(0);for(let i=0;i<n;i++){const x=a.fromBufferAttribute(p,i).sub(mp).toArray(),y=rest(i,b).sub(mr).toArray();for(let k=0;k<3;k++)for(let l=0;l<3;l++){pr[3*k+l]+=x[k]*y[l];rr[3*k+l]+=y[k]*y[l]}}
 const turn=new T.Matrix3().fromArray(pr).transpose().multiply(new T.Matrix3().fromArray(rr).transpose().invert()),back=turn.clone().invert()
 const dome=new T.Box3();for(let i=0;i<n;i++)if(c.getW(i)<.1&&c.getY(i)<.05)dome.expandByPoint(rest(i,b))
 const mid=(dome.min.x+dome.max.x)/2,long=(dome.max.x-dome.min.x)/2,wide=dome.max.z
 // The height of the rim in the model, by the angle round the skull (1 brow, -1 nape), and by how much it comes down there.
 const round=(x:number,z:number)=>{const u=(x-mid)/long;return u/(Math.hypot(u,z/wide)||1)}
 const rimOf=(co:number)=>.040+.004*ramp(co,.2,1)-.034*ramp(-co,.05,.95)-.005*ramp(-co,.8,1)+.011*Math.exp(-(((co+.05)/.30)**2)),lowerOf=(co:number)=>LOWER*Math.exp(-(((co+.10)/.40)**2))+DOWN*ease(co,.15,.85)
 // How far from the middle the rim stands, all the way round: the brim is measured from there.
 const edge=new Float32Array(BINS);for(let i=0;i<n;i++)if(c.getW(i)<.1&&c.getY(i)<.05){rest(i,b);if(b.y>rimOf(round(b.x,b.z))+.006)continue;const k=(Math.atan2(b.z,b.x-mid)/Math.PI/2*BINS+BINS)%BINS,d=Math.hypot(b.x-mid,b.z);for(const e of [Math.floor(k),Math.ceil(k)%BINS])edge[e]=Math.max(edge[e],d)}
 for(let e=0;e<2*BINS;e++)if(!edge[e%BINS])edge[e%BINS]=edge[(e+BINS-1)%BINS]
 for(let e=0;e<4;e++){const o=edge.slice();for(let k=0;k<BINS;k++)edge[k]=.5*o[k]+.25*(o[(k+1)%BINS]+o[(k+BINS-1)%BINS])}
 const edgeAt=(x:number,z:number)=>{const k=(Math.atan2(z,x)/Math.PI/2*BINS+BINS)%BINS,i=Math.floor(k);return edge[i]+(edge[(i+1)%BINS]-edge[i])*(k-i)}
 // Drawn in at the rim, a little all over. Below the rim it lets go within 3 cm: there are the straps.
 const drawn=(co:number,up:number,far:number)=>{
  const tuck=own.nape+(own.temple-own.nape)*ease(co,-.75,-.10)+(own.brow-own.temple)*ease(co,.45,.95),high=ease(up,.004,.062)
  return (tuck*(1-high)+own.slim*high*(1-ease(up,.070,.115)))*ease(up,-.036,-.006)*Math.min(1,far/.06)
 }
 const shaped=(v:T.Vector3)=>{
  const co=round(v.x,v.z),t=v.y-rimOf(co),f=ramp(t,0,FADE),x=v.x-mid,far=Math.hypot(x,v.z)
  const y=v.y-lowerOf(co)*(1-f*f*(3-2*f))-own.crown*ease(t,.030,.090),s=far>1e-6?1-drawn(co,t,far)/far:1
  return new T.Vector3(mid+x*s,y,v.z*s)
 }
 const move=(g:T.BufferGeometry,which:(i:number)=>boolean)=>{
  const {position:p,normal:q}=g.attributes,E=.0004,at=new T.Vector3(),w=new T.Vector3(),J=new T.Matrix3(),place=new Float32Array(3*p.count),look=new Float32Array(3*p.count)
  for(let i=0;i<p.count;i++){
   a.fromBufferAttribute(p,i);b.fromBufferAttribute(q,i)
   if(which(i)){
    // The normal turns with the slope of the change.
    at.copy(a).sub(mp).applyMatrix3(back).add(mr);const d=(['x','y','z'] as const).map(k=>{w.copy(at);w[k]+=E;const m=shaped(w);w[k]-=2*E;return m.sub(shaped(w)).divideScalar(2*E)})
    J.set(d[0].x,d[1].x,d[2].x,d[0].y,d[1].y,d[2].y,d[0].z,d[1].z,d[2].z);const flat=Math.abs(J.determinant())<.02
    a.copy(shaped(at)).sub(mr).applyMatrix3(turn).add(mp);if(!flat)b.applyMatrix3(back).applyMatrix3(J.invert().transpose()).applyMatrix3(turn).normalize()
   }
   place.set([a.x,a.y,a.z],3*i);look.set([b.x,b.y,b.z],3*i)
  }
  g.setAttribute('position',new T.BufferAttribute(place,3));g.setAttribute('normal',new T.BufferAttribute(look,3))
 }
 const old=new Set<number>();for(let i=0;i<n;i++)if(c.getW(i)>.9)old.add(i);move(shell,i=>!old.has(i))
 // Of the hard parts the bound edge and the lining, see hardware() in web/costume/fabrics.ts.
 const kind=hard.attributes.color;move(hard,i=>{const k=Math.floor(kind.getW(i)*16);return k===5||k===6})
 // The brim: its upper side, a thin crisp edge, and the side that he sees. Where it meets the shell it starts under the bound edge.
 const o=shape(),cols=85,rows=11,out=(v:T.Vector3)=>v.sub(mr).applyMatrix3(turn).add(mp),leaf=(top:boolean)=>Array.from({length:rows},(_,j)=>Array.from({length:cols},(_,i)=>{
  const q=j/(rows-1),s=i/(cols-1)*2-1,an=s*own.round*Math.PI/180,ca=Math.cos(an),sa=Math.sin(an),far=edgeAt(ca,sa),co=round(mid+ca*far,sa*far),r=far-drawn(co,0,far)+.0004,long=.0010+own.brim*Math.cos(s*Math.PI/2)**own.blunt,way=an*.68
  const thick=(.0022-.0010*q)*Math.min(1,.15+long/own.brim*2.6),y=rimOf(co)-lowerOf(co)+.0010-long*own.fall*(.35*q+.65*q**1.8)-.0040*Math.abs(s)**2.4*q*Math.min(1,long/own.brim*2.2)
  return v(mid+ca*r+Math.cos(way)*long*q,y-(top?0:thick),sa*r+Math.sin(way)*long*q)
 }))
 const upper=leaf(true),lower=leaf(false),along=upper[rows-1].map((_,i,l)=>l.slice(1,i+1).reduce((s,x,k)=>s+x.distanceTo(l[k]),0)),bends:T.Vector3[]=[]
 const lay=(P:T.Vector3[][],up:number,look?:(i:number,j:number)=>T.Vector3,edge=false)=>{P.forEach((l,j)=>l.forEach((x,i)=>{
  const m=look?look(i,j):P[Math.min(P.length-1,j+1)][i].clone().sub(P[Math.max(0,j-1)][i]).cross(l[Math.min(cols-1,i+1)].clone().sub(l[Math.max(0,i-1)])).normalize();if(!look&&m.y*up<0)m.negate()
  bends.push(x);o.at.push(out(x.clone()));o.up.push(m.applyMatrix3(turn).normalize());o.uv.push([along[i],l[i].x]);o.tint.push([edge?0:Math.min(1,x.distanceTo(P[P.length-1][i])/.1),up>0?0:1,1,1])
 }));sheet(o,P.length,cols,false,2)}
 lay(upper,1);lay(lower,-1);const tip=rows-1,away=(i:number)=>upper[tip][i].clone().sub(upper[tip-1][i]).normalize()
 lay([upper[tip],upper[tip].map((x,i)=>x.clone().lerp(lower[tip][i],.5).addScaledVector(away(i),.0005)),lower[tip]],1,(i,j)=>away(i).add(v(0,[.9,0,-.9][j])).normalize(),true)
 add(shell,o,0,old,undefined,i=>bends[i])
 // A strap had most of a centimetre of air inside the shell. A third of that is left, so it does not sink into the hair.
 return q=>{const v=q.clone().sub(mp).applyMatrix3(back).add(mr),co=round(v.x,v.z),far=Math.hypot(v.x-mid,v.z),k=1-Math.max(0,drawn(co,v.y-rimOf(co)+lowerOf(co),far)-.0035)/(far||1);return v.set(mid+(v.x-mid)*k,v.y,v.z*k).sub(mr).applyMatrix3(turn).add(mp)}
}

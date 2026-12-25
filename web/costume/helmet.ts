// What is put right on a helmet after it is loaded. The model comes from helmet() in tools/assets/people/dress.py.
import * as T from 'three'
// Beside the ring the rim of a helmet nearly touches the top of the ear. The model arches up there and left a band of hair as
// tall as the ear, which looked like a bandage. The rim comes down over the ears, less and less up to a hand's breadth above it,
// and the bound edge and the lining come along. If helmet() ever builds it so, this goes.
const LOWER=.022,FADE=.075,ramp=(x:number,a:number,b:number)=>Math.min(1,Math.max(0,(x-a)/(b-a)))
export function lowRim(shell:T.BufferGeometry,hard:T.BufferGeometry){
 // From where it was sewn, seen from the middle of the eyes, to where the head carries it in the saddle.
 const {position:p,_rest:r,color:c}=shell.attributes,n=p.count,mp=new T.Vector3(),mr=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3()
 const rest=(i:number,v:T.Vector3)=>v.fromBufferAttribute(r,i).multiplyScalar(2);for(let i=0;i<n;i++){mp.add(a.fromBufferAttribute(p,i));mr.add(rest(i,b))}mp.divideScalar(n);mr.divideScalar(n)
 const pr=Array<number>(9).fill(0),rr=Array<number>(9).fill(0);for(let i=0;i<n;i++){const x=a.fromBufferAttribute(p,i).sub(mp).toArray(),y=rest(i,b).sub(mr).toArray();for(let k=0;k<3;k++)for(let l=0;l<3;l++){pr[3*k+l]+=x[k]*y[l];rr[3*k+l]+=y[k]*y[l]}}
 const turn=new T.Matrix3().fromArray(pr).transpose().multiply(new T.Matrix3().fromArray(rr).transpose().invert()),back=turn.clone().invert(),down=new T.Vector3(0,-1,0).applyMatrix3(turn)
 const dome=new T.Box3();for(let i=0;i<n;i++)if(c.getW(i)<.1&&c.getY(i)<.05)dome.expandByPoint(rest(i,b))
 const mid=(dome.min.x+dome.max.x)/2,long=(dome.max.x-dome.min.x)/2,wide=dome.max.z
 // How far a place comes down, by its angle round the skull (1 brow, -1 nape) and its height over the rim there.
 const lower=(v:T.Vector3)=>{
  const x=(v.x-mid)/long,co=x/(Math.hypot(x,v.z/wide)||1),rim=.040+.004*ramp(co,.2,1)-.034*ramp(-co,.05,.95)-.005*ramp(-co,.8,1)+.011*Math.exp(-(((co+.05)/.30)**2)),t=ramp(v.y-rim,0,FADE)
  return LOWER*Math.exp(-(((co+.10)/.40)**2))*(1-t*t*(3-2*t))
 }
 const move=(g:T.BufferGeometry,which:(i:number)=>boolean)=>{
  const {position:p,normal:q}=g.attributes,E=.0005,at=new T.Vector3(),w=new T.Vector3(),lean=new T.Vector3()
  const own=new Float32Array(3*p.count),up=new Float32Array(3*p.count)
  for(let i=0;i<p.count;i++){
   a.fromBufferAttribute(p,i);b.fromBufferAttribute(q,i)
   if(which(i)){
    at.copy(a).sub(mp).applyMatrix3(back).add(mr);const s=lower(at);a.addScaledVector(down,s)
    for(const k of ['x','y','z'] as const){w.copy(at);w[k]+=E;const m=lower(w);w[k]-=2*E;lean[k]=(m-lower(w))/(2*E)}
    b.applyMatrix3(back);b.addScaledVector(lean,b.y/(1-lean.y)).applyMatrix3(turn).normalize()
   }
   own.set([a.x,a.y,a.z],3*i);up.set([b.x,b.y,b.z],3*i)
  }
  g.setAttribute('position',new T.BufferAttribute(own,3));g.setAttribute('normal',new T.BufferAttribute(up,3))
 }
 // Of the hard parts the bound edge and the lining, see hardware() in web/costume/fabrics.ts.
 move(shell,()=>true);const kind=hard.attributes.color;move(hard,i=>{const k=Math.floor(kind.getW(i)*16);return k===5||k===6})
}
// The upper side of the peak ends in its rim. There the corners of its last triangles shared one normal with the lip below, which looks half
// outwards, and since the triangles behind the rim are of all sizes the change ran in to the sheet in dark teeth. The rim gets corners of its own for the
// upper side, which look where the sheet looks, so the bend lies in the lip alone.
export function plainPeak(g:T.BufferGeometry){
 const {position:p,color:c}=g.attributes,full=g.index!,short=g.userData.lite as T.BufferAttribute|undefined
 // Upper side of the peak: no colour in the green, all of it in the alpha (dress.py). Red is the way to the rim.
 const upper=(i:number)=>c.getW(i)>.9&&c.getY(i)<.05,rim=(i:number)=>c.getX(i)<.002
 const sheet=(l:T.BufferAttribute,f:number)=>{const i=[l.getX(f),l.getX(f+1),l.getX(f+2)];return i.every(upper)&&!i.every(rim)&&i.some(rim)?i:undefined}
 const look=new Map<number,T.Vector3>(),a=new T.Vector3(),b=new T.Vector3(),o=new T.Vector3()
 for(const l of short?[full,short]:[full])for(let f=0;f<l.count;f+=3){
  const i=sheet(l,f);if(!i)continue
  o.fromBufferAttribute(p,i[0]);a.fromBufferAttribute(p,i[1]).sub(o);b.fromBufferAttribute(p,i[2]).sub(o);a.cross(b);if(a.y<0)continue
  for(const k of i)if(rim(k))look.set(k,(look.get(k)??new T.Vector3()).add(a))
 }
 if(!look.size)return
 const old=[...look.keys()],n=p.count,to=new Map(old.map((k,e)=>[k,n+e]))
 for(const [name,from] of Object.entries(g.attributes)){
  const s=from.itemSize,all=new Float32Array((n+old.length)*s);for(let i=0;i<n+old.length;i++)for(let k=0;k<s;k++)all[i*s+k]=from.getComponent(i<n?i:old[i-n],k)
  if(name==='normal')old.forEach((k,e)=>{const v=look.get(k)!.normalize();all.set([v.x,v.y,v.z],(n+e)*s)})
  g.setAttribute(name,new T.BufferAttribute(all,s))
 }
 const moved=(l:T.BufferAttribute)=>{const out=new Uint32Array(l.count);for(let f=0;f<l.count;f+=3){const i=sheet(l,f);for(let k=0;k<3;k++){const v=l.getX(f+k);out[f+k]=i&&to.has(v)?to.get(v)!:v}}return new T.BufferAttribute(out,1)}
 const lists=[moved(full),short&&moved(short)] as const;g.setIndex(lists[0]);if(lists[1])g.userData.lite=lists[1]
}

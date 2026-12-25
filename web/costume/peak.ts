// The upper side of the peak ends in its rim. There the corners of its last triangles shared one normal with the lip below, which looks half
// outwards, and since the triangles behind the rim are of all sizes the change ran in to the sheet in dark teeth. The rim gets corners of its own for the
// upper side, which look where the sheet looks, so the bend lies in the lip alone.
import * as T from 'three'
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

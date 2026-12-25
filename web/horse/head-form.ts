// The head seen from ahead: widest over the eyes, from there straight down to a narrow bridge, a little
// wider again at the nostrils. tools/assets/horse/head.py has drawn the skin in by this share
// across the horse. It depends only on how far ahead and how high a place lies, so the coat can take
// it back and go on painting eye, nostril and blaze where they were, and what lies on the head,
// bridle, bit and feelers, is drawn in here in the same way before it is bent to a body.
import * as T from 'three'

const S=(a:number,b:number,v:number)=>{let t=(v-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t)}
export function narrow(x:number,y:number){
 const on=S(1,1.18,x+.35*(y-1.75));if(!on)return 1
 const t=(x-1.16)*.64-(y-1.93)*.768,k=(x-1.16)*.768+(y-1.93)*.64
 return 1-on*(.115*S(.26,.40,t)*(1-.62*S(.41,.48,t))-.055*S(.16,.25,t)*(1-S(.255,.36,t))+.075*S(-.03,.09,t)*(1-S(.20,.32,t))*S(.05,.13,-k))
}
export const narrowed=<P extends readonly number[]>(p:P)=>[p[0],p[1],p[2]*narrow(p[0],p[1])] as unknown as P
// The same for a shader.
export const narrowPars=`
 float narrow_(vec2 p){float on=smoothstep(1.,1.18,p.x+.35*(p.y-1.75)),t=(p.x-1.16)*.64-(p.y-1.93)*.768,k=(p.x-1.16)*.768+(p.y-1.93)*.64;
  return 1.-on*(.115*smoothstep(.26,.40,t)*(1.-.62*smoothstep(.41,.48,t))-.055*smoothstep(.16,.25,t)*(1.-smoothstep(.255,.36,t))+.075*smoothstep(-.03,.09,t)*(1.-smoothstep(.20,.32,t))*smoothstep(.05,.13,-k));}
`
// One copy of each geometry that reaches the narrow part, for all horses that wear it.
const drawn=new WeakMap<T.BufferGeometry,T.BufferGeometry>()
export function drawnIn(g:T.BufferGeometry){
 const known=drawn.get(g);if(known)return known
 const p=g.attributes.position,n=g.attributes.normal;let any=false
 const P=p&&new Float32Array(3*p.count),N=n&&new Float32Array(3*n.count)
 if(p)for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),by=narrow(x,y);P[3*i]=x;P[3*i+1]=y;P[3*i+2]=z*by;if(by!==1)any=true
  if(!n)continue
  // What is drawn in turns its side a little to the front, by how fast the share changes.
  const e=.002,sx=z*(narrow(x+e,y)-by)/e,sy=z*(narrow(x,y+e)-by)/e,c=n.getZ(i)/by,a=n.getX(i)-sx*c,b=n.getY(i)-sy*c,l=Math.hypot(a,b,c)||1
  N[3*i]=a/l;N[3*i+1]=b/l;N[3*i+2]=c/l
 }
 if(!any){drawn.set(g,g);return g}
 const o=new T.BufferGeometry();for(const [name,a] of Object.entries(g.attributes))o.setAttribute(name,a)
 o.setAttribute('position',new T.BufferAttribute(P,3));if(n)o.setAttribute('normal',new T.BufferAttribute(N,3))
 o.setIndex(g.index);o.setDrawRange(g.drawRange.start,g.drawRange.count);for(const q of g.groups)o.addGroup(q.start,q.count,q.materialIndex)
 o.userData={part:'body',...g.userData};drawn.set(g,o);return o
}

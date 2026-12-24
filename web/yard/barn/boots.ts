// Travel boots, just off: thrown over the door to air, two and two, as they are
// in every yard on the evening after a show. Quilted outside, fleece inside,
// three straps that hang as they were torn open.
import * as T from 'three'
import {rand,clip,mix} from '../../mesh'
import type {Box} from './door'

type P=[number,number,number]
const navy:P=[.0065,.0090,.0230],fleece:P=[.50,.455,.36],strap:P=[.0075,.0075,.0085],bound:P=[.155,.012,.016]
// Over the upper edge of the door: up the front, round, and down inside.
const top=1.2305,front=.036,back=-.050
function over(s:number,hang:number,h:number):[P,P]{
 const r=(front-back)/2,mid=(front+back)/2,arc=Math.PI*r
 if(s<hang)return [[0,top-hang+s,front+h],[0,0,1]]
 if(s<hang+arc){const a=(s-hang)/r;return [[0,top+Math.sin(a)*(r*.45+h),mid+Math.cos(a)*(r+h)],[0,Math.sin(a),Math.cos(a)]]}
 return [[0,top-(s-hang-arc),back-h],[0,0,-1]]
}
export function boots(b:Box,seed:number){
 const wild=rand(4211+seed),p:number[]=[],c:number[]=[],q=new T.Vector3()
 const sheet=(rows:number,cols:number,at:(u:number,v:number)=>P,tint:(u:number,v:number)=>P)=>{
  const g=new T.PlaneGeometry(1,1,cols,rows),a=g.getAttribute('position');for(let k=0;k<a.count;k++)a.setXYZ(k,...at((k%(cols+1))/cols,Math.floor(k/(cols+1))/rows))
  const j=g.getIndex()!;for(let k=0;k<j.count;k++){const i=j.getX(k);q.fromBufferAttribute(a,i);p.push(q.x,q.y,q.z);c.push(...tint((i%(cols+1))/cols,Math.floor(i/(cols+1))/rows))}
  g.dispose()
 }
 // Four of them. The upper one of a pair lies a little askew on the lower.
 for(let i=0;i<4;i++){
  const pair_=i>>1,upper=i&1,long=.47+.02*wild(),wide=.150+.012*wild(),hang=.215+.05*wild()+.03*upper,x=-.405+.205*pair_+.022*upper+.012*(wild()-.5),lean=(.05+.09*wild())*(upper?1:-1),lay=.004+.021*upper,puff=.0135
  // The leg has left its shape: the free ends curl towards the door.
  const place=(u:number,v:number,h:number):P=>{const s=v*long,w=(u-.5)*wide*(1+.18*Math.cos(v*Math.PI)**2),free=clip((hang-s)/hang),curl=.030*free*free*(2*u-1)**2,[at]=over(s,hang,lay+Math.max(-lay*.6,h-curl*.3)),y=(s-hang)*lean;return [x+w*Math.cos(lean)-y*.9,at[1]-Math.abs(w)*Math.sin(Math.abs(lean))*.25,at[2]]}
  const pillow=(u:number,v:number)=>{const m=Math.abs(Math.sin(u*Math.PI*3))*Math.abs(Math.sin(v*Math.PI*9)),e=Math.min(1,Math.min(u,1-u)*14,Math.min(v,1-v)*30);return puff*(.45+.55*m**.45)*Math.sqrt(e)}
  sheet(74,30,(u,v)=>place(u,v,.004+pillow(u,v)),(u,v)=>{const edge=Math.min(u*wide,(1-u)*wide,v*long,(1-v)*long),seam=Math.abs(Math.sin(u*Math.PI*3))*Math.abs(Math.sin(v*Math.PI*9)),k=.45+.75*seam**.35;return edge<.0065?bound:[navy[0]*k,navy[1]*k,navy[2]*k]})
  // The fleece shows at the sides, where the leg was.
  for(const side of [0,1])sheet(74,3,(u,v)=>place(side?1+.035*u-.01:-.035*u+.01,v,.001+.006*Math.sin(u*Math.PI)*(.7+.5*Math.sin(v*91+side)*Math.sin(v*57))),(_u,v)=>{const k=.62+.28*Math.sin(v*173)*Math.sin(v*61+i);return [fleece[0]*k,fleece[1]*k,fleece[2]*k]})
  for(let n=0;n<3;n++){
   const v0=mix(.08,.37,n/2)+.035*(wild()-.5),out=.050+.045*wild(),droop=.045+.055*wild(),slant=.022*(wild()-.5)
   sheet(3,20,(u,v)=>{const a=-.02+u*(1.02+out/wide),past=Math.max(0,a-1),[X,Y,Z]=place(Math.min(a,1),v0+slant*(a-.5)+(v-.5)*.028/long,.006+puff*.95);return [X+past*wide*(.82-.35*past*wide/out),Y-droop*(past*wide/out)**1.5,Z+.006*Math.sin(past*7)]},(u)=>{const k=u>.86?1.9:1;return [strap[0]*k,strap[1]*k,strap[2]*k]})
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(c),3))
 // Soft normals across the folds, by place.
 const n=new Map<string,T.Vector3>(),key=(i:number)=>`${Math.round(p[i]*2e4)},${Math.round(p[i+1]*2e4)},${Math.round(p[i+2]*2e4)}`,u=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3()
 for(let i=0;i<p.length;i+=9){u.set(p[i+3]-p[i],p[i+4]-p[i+1],p[i+5]-p[i+2]);v.set(p[i+6]-p[i],p[i+7]-p[i+1],p[i+8]-p[i+2]);w.crossVectors(u,v);for(const k of [i,i+3,i+6]){const h=key(k);(n.get(h)??n.set(h,new T.Vector3()).get(h)!).add(w)}}
 const N=new Float32Array(p.length);for(let i=0;i<p.length;i+=3)w.copy(n.get(key(i))!).normalize().toArray(N,i);g.setAttribute('normal',new T.BufferAttribute(N,3))
 // Quilting throws no shadow on itself: for the sun the boots lie a finger deeper.
 const deeper=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});deeper.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed-=normal*.014;')}
 const cloth=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.82,sheen:.25,sheenRoughness:.5,sheenColor:new T.Color(.05,.06,.09)}),m=new T.Mesh(g,cloth);m.castShadow=m.receiveShadow=true;m.name='boots';m.customDepthMaterial=deeper;b.root.add(m)
 return {root:m,dispose(){m.removeFromParent();g.dispose();cloth.dispose();deeper.dispose()}}
}

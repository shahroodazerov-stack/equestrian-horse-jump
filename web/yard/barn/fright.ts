// Things that lie about on the way to the field and move in the draught. None
// of them is dangerous, and every horse has one that is.
import * as T from 'three'
import {V,clip} from '../../mesh'
import {dress} from '../../tack'

export type Fright={root:T.Group,step:(t:number,near:number)=>void,dispose:()=>void}
// Gusts come and go. The nearer the horse, the livelier the thing, as it always is.
const gust=(t:number,near:number)=>clip(.38+.34*Math.sin(t*.9+.4)*Math.sin(t*.37+1.)+.40*near,.12,1)
const kept=new Map<string,T.Material>(),keep=(k:string,make:()=>T.Material)=>{let m=kept.get(k);if(!m)kept.set(k,m=make());return m}
// An empty feed sack of woven plastic, one end caught under a stone.
const sack=(w=34,h=22):Fright=>{
 const root=new T.Group(),g=new T.PlaneGeometry(1.02,.62,w,h),p=g.attributes.position,rest=Array.from(p.array),n=p.count,col=new Float32Array(4*n).fill(1);g.setAttribute('color',new T.BufferAttribute(col,4))
 const m=new T.Mesh(g,keep('sack',()=>{const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.46,side:T.DoubleSide,sheen:.2});return dress(m,'yard-sack',{},'',`
  // Woven tape, a blue band at either edge, dirt where it has been stepped on.
  vec2 k_=at*vec2(330.,330.);float weave_=.5+.5*sin(k_.x)*sin(k_.y),see_=1.-smoothstep(.6,2.2,length(fwidth(k_)));
  float dirt_=.5+.5*sin(at.x*9.+2.*sin(at.y*13.))*sin(at.y*11.+1.7*sin(at.x*7.));vec3 c_=mix(vec3(.60,.59,.55),vec3(.40,.35,.27),smoothstep(.45,.95,dirt_)*.7);
  c_=mix(c_,vec3(.035,.085,.21),smoothstep(.205,.212,abs(at.y))*(1.-smoothstep(.268,.275,abs(at.y))));
  diffuseColor.rgb=c_*mix(1.,.80+.32*weave_,see_);`,'','')}))
 m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m)
 const stone=new T.Mesh(new T.IcosahedronGeometry(.075,3),keep('stone',()=>new T.MeshStandardMaterial({color:new T.Color(.17,.15,.13),roughness:.95})));{const q=stone.geometry.attributes.position,v=V();for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i);v.multiplyScalar(1+.16*Math.sin(v.x*41+1)*Math.sin(v.y*37)+.10*Math.sin(v.z*63+v.x*50));v.y*=.62;q.setXYZ(i,v.x,v.y,v.z)}stone.geometry.computeVertexNormals()}
 stone.position.set(-.38,.05,.06);stone.castShadow=stone.receiveShadow=true;root.add(stone)
 return {root,step(t,near){
  const e=gust(t,near)
  for(let i=0;i<n;i++){
   const x=rest[3*i],y=rest[3*i+1],u=clip((x+.34)/.85),lift=u*(.35+.65*u)*(.16+.50*e)*(1+.24*Math.sin(t*7.3-u*4.2)),snap=u*.055*e*Math.sin(t*17-u*9+y*3)
   const crease=.010*Math.abs(Math.sin(x*23+Math.sin(y*17+x*6)*1.4))+.012*Math.abs(Math.sin(y*19-x*11+1.2))
   p.setXYZ(i,x-.32*u*u*e,.006+crease*(.4+u)+lift+snap,y*(1-.10*u*e)+.05*u*e*Math.sin(t*5.1+u*3))
  }
  p.needsUpdate=true;g.computeVertexNormals()
 },dispose(){g.dispose();stone.geometry.dispose()}}
}
// An umbrella somebody left open to dry. It rocks on its rim.
const umbrella=():Fright=>{
 const root=new T.Group(),tilt=new T.Group(),R=.54,ribs=8,na=64,nr=14,pos:number[]=[],uv:number[]=[],idx:number[]=[]
 for(let i=0;i<=nr;i++)for(let j=0;j<=na;j++){
  const u=i/nr,a=j/na*2*Math.PI,k=.5-.5*Math.cos(a*ribs),r=R*u*(1-.085*k*u*u),y=.27*(1-u*u*.94)-.030*k*u*(1-.35*u);pos.push(r*Math.cos(a),y,r*Math.sin(a));uv.push(a,u*R)
  if(i&&j<na){const c=i*(na+1)+j;idx.push(c-na-1,c+1,c,c+1,c-na-1,c-na)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(pos.length/3*4).fill(1),4));g.setIndex(idx);g.computeVertexNormals()
 const cloth=new T.Mesh(g,keep('umbrella',()=>dress(new T.MeshPhysicalMaterial({color:0xffffff,roughness:.62,side:T.DoubleSide,sheen:.35,sheenRoughness:.5,sheenColor:new T.Color(.08,.12,.10)}),'yard-umbrella',{},'',`
  // Two greens by turns, with the seam over every rib.
  float s_=at.x/.7853982,f_=abs(fract(s_)-.5)*2.;diffuseColor.rgb=mix(vec3(.018,.060,.040),vec3(.42,.40,.33),step(.5,fract(floor(s_)*.5+.01)));
  diffuseColor.rgb*=.86+.14*sin(at.x*900.)*sin(at.y*2600.);diffuseColor.rgb*=1.-.35*smoothstep(.95,1.,f_);`,'','')))
 const steel=keep('steel',()=>new T.MeshStandardMaterial({color:new T.Color(.42,.42,.43),metalness:1,roughness:.38})),wood=keep('crook',()=>new T.MeshPhysicalMaterial({color:new T.Color(.20,.085,.032),roughness:.42,clearcoat:.4,clearcoatRoughness:.3}))
 const shaft=new T.Mesh(new T.CylinderGeometry(.005,.005,.78,10),steel);shaft.position.y=-.09;const tip=new T.Mesh(new T.CylinderGeometry(.002,.0055,.06,10),steel);tip.position.y=.30
 const hook=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,-.40,0),V(0,-.52,0),V(.012,-.575,0),V(.05,-.595,0),V(.085,-.57,0),V(.09,-.535,0)]),28,.0105,12),wood)
 tilt.add(cloth,shaft,tip,hook)
 for(let k=0;k<ribs;k++){const a=k/ribs*2*Math.PI,line=Array.from({length:7},(_,i)=>{const u=i/6;return V(R*u*Math.cos(a),.27*(1-u*u*.94)-.006,R*u*Math.sin(a))});tilt.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(line),12,.0022,6),steel),new T.Mesh(new T.TubeGeometry(new T.LineCurve3(V(0,-.02,0),line[3].clone()),1,.0018,6),steel))}
 tilt.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=true});root.add(tilt)
 return {root,step(t,near){
  // It lies on two ribs and the crook, and turns about them a little.
  const e=gust(t,near),rock=.10*e*Math.sin(t*2.3)+.05*e*Math.sin(t*5.9);tilt.rotation.set(0,.35*e*Math.sin(t*.8),1.16+rock,'YXZ');tilt.position.y=.475+.03*rock
 },dispose(){tilt.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()})}}
}
// A puddle under a leaking roof. The sky lies in it.
const puddle=():Fright=>{
 const root=new T.Group(),n=72,pos=[0,.004,0],idx:number[]=[],col=[1,1,1,1]
 for(let ring=1;ring<=3;ring++)for(let j=0;j<n;j++){const a=j/n*2*Math.PI,r=[0,.8,.94,1][ring]*(.52+.10*Math.sin(2*a+.6)+.06*Math.sin(3*a+2)+.03*Math.sin(7*a));pos.push(1.35*r*Math.cos(a),.004,r*Math.sin(a));col.push(1,1,1,[0,1,.75,0][ring]);const c=1+(ring-1)*n+j,d=1+(ring-1)*n+(j+1)%n;if(ring===1)idx.push(0,d,c);else idx.push(c-n,d,c,d,c-n,d-n)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,4));g.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>+(i%3===1)),3));g.setIndex(idx)
 const m=keep('water',()=>new T.MeshPhysicalMaterial({color:new T.Color(.020,.018,.015),roughness:.04,transparent:true,opacity:.66,vertexColors:true,depthWrite:false,clearcoat:1,clearcoatRoughness:.02})),face=new T.Mesh(g,m);face.renderOrder=1;root.add(face)
 return {root,step(){},dispose(){g.dispose()}}
}
const makers:Record<string,()=>Fright>={bag:()=>sack(),umbrella,water:puddle}
// Undefined for whatever has no shape of its own: a beam of light, a noise.
export const startling=(id:string):Fright|undefined=>makers[id]?.()

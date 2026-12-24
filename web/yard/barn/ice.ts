// A warm leg, as one sees it in a yard: the groom has hung a rubber tub with ice
// on the door, and the cold wraps that come out of it hang over the edge and
// drip. The leg itself is wrapped, which one sees as soon as the door is open.
import * as T from 'three'
import {rand,clip,mix,V} from '../../mesh'
import type {Loose} from '../loose'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {landmarks} from '../../anatomy'
import type {Box} from './door'

type P=[number,number,number]
const top=1.2305,front=.036
// A sheet of cloth or rubber from a rule for its points.
function sheet(rows:number,cols:number,at:(u:number,v:number)=>P,tint:(u:number,v:number)=>P){
 const g=new T.PlaneGeometry(1,1,cols,rows),a=g.getAttribute('position'),c=new Float32Array(a.count*3)
 for(let k=0;k<a.count;k++){const u=(k%(cols+1))/cols,v=Math.floor(k/(cols+1))/rows;a.setXYZ(k,...at(u,v));c.set(tint(u,v),3*k)}
 g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();return g
}
export function ice(b:Box,narrow:boolean,seed:number){
 const root=new T.Group(),wild=rand(5113+seed),own:{dispose():void}[]=[];root.name='ice'
 const put=(g:T.BufferGeometry,m:T.Material,shadow=true)=>{own.push(g);const q=new T.Mesh(g,m);q.castShadow=shadow;q.receiveShadow=true;root.add(q);return q}
 // Black rubber, grey where it has been knocked and dark where it is wet.
 const rubber=new T.MeshStandardMaterial({vertexColors:true,roughness:.52,side:T.DoubleSide}),wire=new T.MeshStandardMaterial({color:new T.Color(.30,.30,.29),roughness:.42,metalness:1})
 const deep=.235,rim=.148,foot=.112,flat=.62
 // Round in front, flat where it lies on the boards.
 const round=(r:number,t:number,y:number):P=>{const x=r*Math.sin(t),z=r*Math.cos(t);return [x,y,z>-r*flat?z:-r*flat]}
 const grey=(k:number):P=>[.0125*k,.0125*k,.0135*k]
 const wall=(inner:boolean)=>sheet(10,48,(u,v)=>{const t=(u+.5)*2*Math.PI,r=mix(rim,foot,v)-(inner?.006:0)+(v<.09&&!inner?.0065:0)+(!inner&&Math.abs(v-.24)<.04?.004:0);return round(r,inner?-t:t,-v*deep)},(u,v)=>grey(inner?.35:(.62+.38*Math.sin(u*41+3*v))*(v<.09?1.9:1)*(.75+.5*Math.abs(Math.sin(u*13)))))
 // All of one stuff is one piece, so that the tub costs four calls and not twelve.
 const joined=(all:T.BufferGeometry[])=>{const g=mergeGeometries(all);for(const q of all)q.dispose();return g}
 const tub=new T.Group();root.add(tub)
 const body=[wall(false),wall(true),sheet(1,48,(u,v)=>round(foot*(1-v),u*2*Math.PI,-deep),()=>grey(.4)),sheet(2,48,(u,v)=>round(mix(rim+.0065,rim-.006,v),u*2*Math.PI,.0015*Math.sin(v*Math.PI)),(u)=>grey(1.6+.5*Math.sin(u*37)))]
 tub.add(put(joined(body),rubber))
 // Two flat hooks hold it on the edge of the door, and its handle has fallen forward.
 const wires=[-.075,.075].map(x=>new T.TubeGeometry(new T.CatmullRomCurve3([V(x,-.030,-rim*flat+.012),V(x,.030,-rim*flat-.004),V(x,.060,-rim*flat-.012),V(x,.064,-rim*flat-.055),V(x,.040,-rim*flat-.092)]),20,.0048,8))
 wires.push(new T.TubeGeometry(new T.CatmullRomCurve3([V(-rim-.004,-.030,0),V(-rim*.98,-.075,.085),V(-rim*.62,-.112,.158),V(0,-.126,.180),V(rim*.62,-.112,.158),V(rim*.98,-.075,.085),V(rim+.004,-.030,0)]),40,.0038,8));tub.add(put(joined(wires),wire))
 // Cubes from the machine, heaped a little over the rim. They are clear at the
 // edge and white in the middle, and every one lies its own way.
 const cube=new T.BoxGeometry(.033,.033,.026,3,3,3),q=cube.getAttribute('position'),tint=new Float32Array(q.count*3)
 for(let i=0;i<q.count;i++){const p=V(q.getX(i),q.getY(i),q.getZ(i)),l=p.clone().normalize().multiplyScalar(.0215),k=clip((p.length()-.015)/.012);p.lerp(l,.30);q.setXYZ(i,p.x,p.y,p.z);const w=mix(.52,.17,k);tint.set([w*.90,w*.99,w*1.05],3*i)}
 cube.setAttribute('color',new T.BufferAttribute(tint,3));cube.computeVertexNormals();own.push(cube)
 const frozen=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.16,ior:1.31,clearcoat:.9,clearcoatRoughness:.05}),many=64,heap=new T.InstancedMesh(cube,frozen,many),m=new T.Matrix4(),e=new T.Euler(),r=new T.Quaternion(),s=V()
 for(let i=0;i<many;i++){
  const a=i*2.39996,k=Math.sqrt((i+.5)/many),x=Math.sin(a)*k*(rim-.026),z=Math.max(Math.cos(a)*k*(rim-.026),-rim*flat+.022),y=-.026+.040*(1-k*k)+.012*(wild()-.5)
  m.compose(V(x+.006*(wild()-.5),y,z+.006*(wild()-.5)),r.setFromEuler(e.set(6.3*wild(),6.3*wild(),6.3*wild())),s.setScalar(.82+.36*wild()));heap.setMatrixAt(i,m)
 }
 heap.castShadow=false;heap.receiveShadow=true;own.push(heap);tub.add(heap)
 // Water stands between them.
 const water=new T.MeshPhysicalMaterial({color:new T.Color(.030,.036,.040),roughness:.04});tub.add(put(new T.CircleGeometry(rim-.008,40).rotateX(-Math.PI/2).translate(0,-.034,0).applyMatrix4(new T.Matrix4().makeScale(1,1,.94)),water,false))
 // The wraps: a hand wide, thrown over the edge wet, so that they hang straight
 // and cling to the boards. The lower end is darker, because the water runs there.
 const wool=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.58,sheen:.12,sheenRoughness:.6,sheenColor:new T.Color(.3,.32,.36)}),pale:P=[.335,.345,.345]
 const wraps=narrow?[]:[{x:.235,hang:.335,lean:.035},{x:.292,hang:.255,lean:-.05}]
 const cloths=wraps.map(({x,hang,lean},i)=>{
  const long=hang+.13+.10,wide=.108,ripple=6*wild(),arc=.135
  return sheet(70,14,(u,v)=>{
   const d=v*long,w=(u-.5)*wide,lay=.0035+.010*i,fold=.0075*Math.sin(u*Math.PI*3+ripple)*clip((hang-d)/hang)+.0028*Math.sin(d*60+ripple)*(1-Math.abs(2*u-1))
   if(d<hang)return [x+w*(1-.24*clip((hang-d)/hang))+(hang-d)*lean,top-hang+d+(i?.010:-.012)*u*clip((hang-d)/hang),front+lay+Math.abs(fold)]
   if(d<hang+arc){const a=(d-hang)/arc*Math.PI,R=(front+.050)/2;return [x+w*(1+.05*Math.sin(a)),top+Math.sin(a)*(R*.36)+lay+.002*Math.sin(u*9+ripple),front-R+Math.cos(a)*(R+lay)]}
   return [x+w,top-(d-hang-arc),-.050-lay]
  },(u,v)=>{const wet=clip(1-v*1.9),hem=Math.min(u,1-u)<.05?.80:1,weave=.94+.06*Math.sin(v*420)*Math.sin(u*70),k=hem*weave*mix(1,.52,wet);return [pale[0]*k,pale[1]*k,pale[2]*k]})
 })
 if(cloths.length)put(joined(cloths),wool)
 heap.frustumCulled=false
 // On a tall screen all the rest hangs on the door, so there it is a smaller one,
 // between the headcollar and the brush.
 const k=narrow?.84:1,at=V(narrow?-.170:.045,top-.066*k,front+(rim*flat+.012)*k)
 tub.scale.setScalar(k)
 tub.position.copy(at)
 b.root.add(root)
 return {root,dispose(){root.removeFromParent();for(const o of [...own,rubber,wire,frozen,water,wool])o.dispose()}}
}
// The wrap on the leg itself. It is cut out of the skin of this very horse, lies
// a finger over it and moves with it, whatever the leg does.
export function wrapped(l:Loose,leg:number){
 const h=l.horse,skin=h.geometry,p=skin.getAttribute('position'),n=skin.getAttribute('normal'),index=skin.getIndex(),k=h.scale,joints=landmarks(leg),knee=joints[2].y,ankle=joints[3].y,side=leg<2?-1:1,fore=leg%2===1
 if(!index)return()=>{}
 const low=ankle-.018,high=knee-.055,more=.03,on=(v:number)=>{const x=p.getX(v)*k.x,y=p.getY(v)*k.y,z=p.getZ(v)*k.z;return y>low-more&&y<high+more&&z*side>0&&x>0===fore}
 const kept=new Map<number,number>(),faces:number[]=[],take=(v:number)=>{let i=kept.get(v);if(i===undefined)kept.set(v,i=kept.size);return i}
 for(let i=0;i<index.count;i+=3){const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);if(on(a)&&on(b)&&on(c))faces.push(take(a),take(b),take(c))}
 if(!faces.length)return()=>{}
 const g=new T.BufferGeometry(),list=[...kept.keys()],turns=new Float32Array(list.length*3),at=new Float32Array(list.length*3),up=new Float32Array(list.length*3)
 const middle=V();for(const v of list)middle.x+=p.getX(v)*k.x/list.length,middle.z+=p.getZ(v)*k.z/list.length
 list.forEach((v,i)=>{
  // Thicker in the middle of the leg, and closed at both ends.
  const y=p.getY(v)*k.y,s=(y-low)/(high-low),thick=.0105*clip(Math.min(s*9,(1-s)*9))+.0015,N=[n.getX(v),n.getY(v),n.getZ(v)];at.set([p.getX(v)+N[0]*thick/k.x,p.getY(v)+N[1]*thick/k.y,p.getZ(v)+N[2]*thick/k.z],3*i);up.set(N,3*i)
  turns.set([p.getX(v)*k.x-middle.x,y,p.getZ(v)*k.z-middle.z],3*i)
 })
 g.setAttribute('position',new T.BufferAttribute(at,3));g.setAttribute('normal',new T.BufferAttribute(up,3));g.setAttribute('turns',new T.BufferAttribute(turns,3))
 for(const name of ['skinIndex','skinWeight']){const from=skin.getAttribute(name),a=from.clone() as T.BufferAttribute,out=new T.BufferAttribute(new (a.array.constructor as Float32ArrayConstructor)(list.length*4),4,from.normalized);list.forEach((v,i)=>{for(let q=0;q<4;q++)out.setComponent(i,q,from.getComponent(v,q))});g.setAttribute(name,out)}
 g.setIndex(faces)
 // Wound from the inside to the outside and downwards, each turn over half of
 // the last, and wet: the cloth is darker and shines a little at the edges.
 const wool=new T.MeshPhysicalMaterial({color:new T.Color(.30,.31,.315),roughness:.62,side:T.DoubleSide,sheen:.15,sheenColor:new T.Color(.3,.32,.36)})
 wool.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 turns;varying vec3 turn_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n turn_=turns;')
  s.fragmentShader='varying vec3 turn_;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   // It ends in a straight edge, wherever the triangles of the skin end.
   if(turn_.y<${low.toFixed(4)}||turn_.y>${high.toFixed(4)})discard;
   float round_=atan(turn_.z,turn_.x),wind_=turn_.y/.047${side>0?'+':'-'}round_/6.2831853,f_=fract(wind_),lap_=smoothstep(.0,.10,f_);float weave_=.95+.05*sin(turn_.y*2600.)*sin(round_*30.);
   diffuseColor.rgb*=mix(.42,1.,lap_)*(.86+.14*f_)*weave_*mix(.66,1.,smoothstep(${low.toFixed(3)},${((low+high)/2).toFixed(3)},turn_.y));`)
 }
 wool.customProgramCacheKey=()=>'yard-wrap'+side+fore
 const m=new T.SkinnedMesh(g,wool);m.name='wrap';m.position.copy(h.position);m.quaternion.copy(h.quaternion);m.scale.copy(h.scale);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.bind(l.skeleton,h.bindMatrix);h.parent!.add(m)
 return ()=>{m.removeFromParent();g.dispose();wool.dispose()}
}

// What a wood keeps of its dead: grey trunks that still stand, some of them
// leaning, stumps with a splintered heart, and fallen trees with the plate of
// their roots in the air. One draw for all of them: every place holds the same
// faces and shows only those of its own kind. The lens is told which are near.
import * as T from 'three'
import {rand} from '../mesh'
import type {Relief} from '../wild-relief'

export type Dead={x:number,v:number,y:number,yaw:number,size:number,kind:0|1|2,lean:number}
// Written by woods() in web/wild.ts, one list for each landscape.
export const deadwood=new WeakMap<Relief,Dead[]>()
// Kind 0 stands eight metres high, 1 is a stump of half a metre, 2 lies eight metres long along x.
export function relics(low=false){
 const at:number[]=[],kind:number[]=[],own:number[]=[],index:number[]=[],q=rand(88)
 // A tube through points, each with its radius. The last ring closes in splinters.
 const tube=(pts:readonly (readonly [number,number,number,number])[],sides:number,part:number,bare:number,broken=0)=>{
  const first=at.length/3,ring=sides+1,A=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3()
  pts.forEach((p,i)=>{
   const n=pts[Math.min(pts.length-1,i+1)],m=pts[Math.max(0,i-1)];D.set(n[0]-m[0],n[1]-m[1],n[2]-m[2]).normalize();A.set(Math.abs(D.y)>.8?1:0,Math.abs(D.y)>.8?0:1,0).cross(D).normalize();B.crossVectors(D,A)
   for(let j=0;j<=sides;j++){const a=j%sides/sides*Math.PI*2,lump=1+.13*Math.sin(a*3+i*1.3)+.10*Math.sin(a*2-i*.9),r=p[3]*lump,up=i===pts.length-1&&broken?broken*((j%sides*5%7)/7):0
    at.push(p[0]+(A.x*Math.cos(a)+B.x*Math.sin(a))*r+D.x*up,p[1]+(A.y*Math.cos(a)+B.y*Math.sin(a))*r+D.y*up,p[2]+(A.z*Math.cos(a)+B.z*Math.sin(a))*r+D.z*up);kind.push(part);own.push(j/sides,i/(pts.length-1),bare)}
  })
  for(let i=0;i+1<pts.length;i++)for(let j=0;j<sides;j++){const a=first+i*ring+j,b=a+1,c=a+ring,d=c+1;index.push(a,b,c,b,d,c)}
  // The broken end: pale wood that sinks towards the heart.
  if(broken){const p=pts[pts.length-1],mid=at.length/3;at.push(p[0],p[1],p[2]);kind.push(part);own.push(.5,1,1);const l=first+(pts.length-1)*ring;for(let j=0;j<sides;j++)index.push(l+j,l+j+1,mid)}
 }
 const k=low?6:9
 // The standing one. It has lost its top and all but the thick ends of its boughs.
 {const line=[[0,-.3,0,.50],[.02,.25,0,.37],[.05,1.4,.03,.31],[.02,2.9,.09,.285],[-.09,4.5,.10,.25],[-.12,6.0,.02,.21],[-.02,7.2,-.06,.16],[.06,8,-.10,.115]] as const;tube(line,k,0,.75,.55)
  for(const [h,a,l,up] of [[3.1,.4,1.5,.35],[3.9,2.7,2.3,.55],[4.7,4.6,1.1,.2],[5.4,1.5,1.9,.75],[6.1,3.6,1.5,.9],[6.8,5.7,1.0,.8],[7.3,2.1,.8,1.1]] as const){const c=Math.cos(a),s=Math.sin(a),r=.095-.007*h;tube([[c*.1-.05,h,s*.1,r*1.35],[c*l*.5,h+up*l*.35,s*l*.5,r*.8],[c*l*.86+s*.12*l,h+up*l*.62,s*l*.86-c*.12*l,r*.5],[c*l,h+up*l*.95,s*l,r*.16]],low?3:5,0,1)}
  for(let i=0;i<5;i++){const a=i*1.257+.3,c=Math.cos(a),s=Math.sin(a);tube([[c*.20,.42,s*.20,.15],[c*.48,.10,s*.48,.11],[c*.86,-.10,s*.86,.05]],low?3:5,0,.2)}}
 // The stump, cut long ago or snapped off.
 {tube([[0,-.25,0,.52],[0,.10,0,.42],[0,.36,0,.36],[.01,.52,.01,.345]],k+1,1,.25,.26);for(let i=0;i<6;i++){const a=i*1.047+q()*.4,c=Math.cos(a),s=Math.sin(a);tube([[c*.26,.24,s*.26,.13],[c*.50,.05,s*.50,.10],[c*(.75+.4*q()),-.12,s*.85,.04]],low?3:5,1,.15)}}
 // The fallen one. A bough holds its upper end off the ground.
 {tube([[-.25,.62,0,.50],[.30,.50,0,.38],[1.8,.46,.06,.325],[3.6,.55,.04,.28],[5.4,.72,-.08,.23],[7.0,.93,-.05,.17],[8.0,1.04,.05,.12]],k,2,.45,.35)
  for(const [f,a,l] of [[3.0,.9,1.5],[4.4,-1.1,2.0],[5.0,2.5,1.2],[5.9,.3,1.7],[6.6,-2.5,.95],[7.2,1.3,1.3]] as const){const y=Math.cos(a),z=Math.sin(a),b=.46+.075*f;tube([[f,b,0,.10],[f+l*.35,b+y*l*.45,z*l*.45,.07],[f+l*.7,b+y*l*.8,z*l*.85,.035],[f+l*.9,b+y*l*.95,z*l*1.05,.012]],low?3:5,2,.8)}
  // Earth still hangs between the roots.
  for(let i=0;i<9;i++){const a=i*.698+q()*.3,l=.75+.75*q(),y=Math.cos(a),z=Math.sin(a);tube([[-.12,.62+y*.2,z*.2,.21],[-.38,.62+y*l*.55,z*l*.55,.14],[-.44-.3*q(),Math.max(.02,.62+y*l),z*l,.035]],low?3:5,2,.1)}}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('part',new T.Float32BufferAttribute(kind,1));g.setAttribute('own',new T.Float32BufferAttribute(own,3));g.setIndex(index);g.computeVertexNormals();return g
}
export const heldBack=(low:boolean)=>({reach:low?70:140,most:low?5:12})
export function relicsOf(root:T.Object3D,r:Relief,low:boolean,damp:number){
 const all=deadwood.get(r)??[];if(!all.length)return
 const {reach,most}=heldBack(low),g=relics(low),place=new T.InstancedBufferAttribute(new Float32Array(4*most),4),turn=new T.InstancedBufferAttribute(new Float32Array(4*most),4);for(const a of [place,turn])a.setUsage(T.DynamicDrawUsage)
 g.setAttribute('place',place);g.setAttribute('turn',turn);g.instanceCount=0
 const head=`attribute float part;attribute vec3 own;attribute vec4 place,turn;varying vec3 own_,spot_;varying float moss_;
  vec3 laid(vec3 p){float c=cos(turn.x),s=sin(turn.x),l=turn.z;p=vec3(p.x*cos(l)+p.y*sin(l),p.y*cos(l)-p.x*sin(l),p.z);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}
 `,put=`vec3 transformed=place.xyz+laid(position*place.w);if(abs(part-turn.y)>.5)transformed=vec3(place.x,-90.,place.z);`
 const mat=new T.MeshLambertMaterial({name:'Dead wood',side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
  s.vertexShader=head+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=laid(normal);own_=own;spot_=position*vec3(1.,1.,1.)+turn.w*17.;moss_=objectNormal.y;').replace('#include <begin_vertex>',put)
  s.fragmentShader=`varying vec3 own_,spot_;varying float moss_;
   float dn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
  `+s.fragmentShader.replace('#include <map_fragment>',`{
   // Long cracks follow the grain. Bark holds on in plates, bare wood has weathered to silver.
   vec2 g_=vec2(own_.x*26.,(own_.y*7.+spot_.x)*1.3);float crack=dn(g_*vec2(1.,.55))*.6+dn(g_*vec2(2.3,.9)+7.)*.4,plate=dn(vec2(own_.x*7.+spot_.z,own_.y*5.+spot_.x*.7))*.62+dn(vec2(own_.x*17.,own_.y*13.+3.))*.38,bare=smoothstep(.62,.50,plate+.38*(.5-own_.z)+.0);
   vec3 wood=vec3(.255,.235,.205)*mix(.42,1.16,smoothstep(.22,.66,crack)),bark=vec3(.088,.070,.052)*mix(.45,1.45,smoothstep(.25,.75,crack));
   vec3 c=mix(bark,wood,bare);float moss=smoothstep(.25,.8,moss_+.9*(dn(spot_.xz*2.1+spot_.y)-.5))*${damp.toFixed(2)};c=mix(c,vec3(.070,.098,.026)*(.6+.8*crack),moss);
   diffuseColor.rgb=c;}`).replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=.55+.35*clamp(moss_,0.,1.);')
 }
 mat.customProgramCacheKey=()=>'dead wood'+damp
 const m=new T.Mesh(g,mat);m.name='Dead wood';m.frustumCulled=false;m.receiveShadow=true;m.castShadow=!low;m.visible=false
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});depth.onBeforeCompile=s=>{s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>','own_=own;spot_=position;moss_=0.;'+put)};depth.customProgramCacheKey=()=>'dead wood shadow';m.customDepthMaterial=depth
 root.add(m);let ax=1e9,az=1e9
 const near:{d:number,p:Dead}[]=[],view=new T.Vector3()
 return {mesh:m,select(camera:T.Camera){
  const {x,z}=camera.position;camera.getWorldDirection(view);void ax;void az;ax=x;az=z;near.length=0
  for(const p of all){const a=p.x-x,b=-p.v-z,d=a*a+b*b;if(d>reach*reach||d>400&&a*view.x+b*view.z<.25*Math.sqrt(d))continue;near.push({d,p})}
  near.sort((a,b)=>a.d-b.d);const n=Math.min(most,near.length)
  for(let i=0;i<n;i++){const {d,p}=near[i],grown=Math.min(1,(reach-Math.sqrt(d))/14);place.setXYZW(i,p.x,p.y-(1-grown)*3,-p.v,p.size);turn.setXYZW(i,p.yaw,p.kind,p.lean,(p.yaw*7.3)%1)}
  g.instanceCount=n;m.visible=n>0;place.needsUpdate=turn.needsUpdate=true
 }}
}

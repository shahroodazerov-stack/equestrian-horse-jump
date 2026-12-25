// The hair of a portrait, hair by hair (tools/assets/people/cast_strands.py), in the place of the flat
// bundles that a person wears at the ring. How much light reaches a hair through all the others is
// counted beforehand for each picture: a head of hair is a cloud, and without its own shade it is a wig.
import * as T from 'three'
import {around,lamps} from '../../web/people/skin-shader'
import {starUnit} from '../../web/people/cast-pack'
import {packOf,type Body} from '../../web/people/cast-body'
import type {Star} from '../../web/people/cast'
// Two colours a hair is mixed from, the share of the second, how much light goes on through a hair, and how thick it is in metres.
const looks:Record<Star,{a:[number,number,number],b:[number,number,number],share:number,through:number,wide:number}>={
 tomek:{a:[.112,.082,.055],b:[.056,.041,.028],share:.42,through:.55,wide:.000085},
 hanneke:{a:[.70,.675,.62],b:[.34,.315,.27],share:.12,through:.84,wide:.000085},
 philippa:{a:[.44,.425,.40],b:[.030,.024,.020],share:.44,through:.55,wide:.000105}}
const HEAD=5,CELL=.0022
type Hair={n:number,K:number,egg:Float32Array,P:Float32Array,grid:Float32Array,size:[number,number,number],from:[number,number,number],open:Float32Array}
const heads=new Map<Star,Hair|undefined>()
async function load(who:Star):Promise<Hair|undefined>{
 const f=await fetch('/hair/'+who+'.bin').catch(()=>undefined);if(!f?.ok||/html/.test(f.headers.get('content-type')??''))return
 const b=await f.arrayBuffer(),[n,K]=new Uint32Array(b,0,2),egg=new Float32Array(b,8,6),raw=new Int16Array(b,32),P=new Float32Array(raw.length);for(let i=0;i<P.length;i++)P[i]=raw[i]/starUnit
 const lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<P.length;i++){const a=i%3;lo[a]=Math.min(lo[a],P[i]);hi[a]=Math.max(hi[a],P[i])}
 const size=lo.map((l,a)=>Math.ceil((hi[a]-l)/CELL)+3) as [number,number,number],from=lo.map(l=>l-CELL) as [number,number,number],grid=new Float32Array(size[0]*size[1]*size[2]),w=looks[who].wide/(CELL**3)
 // How much hair lies in a cell: length times thickness by volume.
 for(let h=0;h<n;h++)for(let k=0;k<K-1;k++){const i=3*(h*K+k),long=Math.hypot(P[i+3]-P[i],P[i+4]-P[i+1],P[i+5]-P[i+2]);for(const t of [.25,.75]){let c=0;for(let a=2;a>=0;a--)c=c*size[a]+Math.floor((P[i+a]+(P[i+3+a]-P[i+a])*t-from[a])/CELL);grid[c]+=long*w*.5}}
 const hair:Hair={n,K,egg,P,grid,size,from,open:new Float32Array(n*K)}
 // Light from all round, once for the resting head. Ten ways, most of them from above.
 const ways=Array.from({length:14},(_,i)=>{const y=-.45+1.4*(i+.5)/14,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.39996;return [r*Math.cos(a),y,r*Math.sin(a)]}),sum=ways.reduce((s,d)=>s+.35+.65*Math.max(0,d[1]),0)
 for(const d of ways){const got=reach(hair,d,looks[who].through,.0035,8);for(let i=0;i<got.length;i++)hair.open[i]+=got[i]*(.35+.65*Math.max(0,d[1]))/sum}
 return hair
}
// The share of the light from one side that comes as far as each point.
function reach(h:Hair,d:number[],through:number,step:number,steps:number){
 const {P,grid,size,from,egg}=h,out=new Float32Array(h.n*h.K),[ex,ey,ez,ax,ay,az]=egg
 for(let i=0;i<out.length;i++){
  const x=P[3*i],y=P[3*i+1],z=P[3*i+2];let tau=0
  for(let s=1;s<=steps;s++){const t=step*(s-.35),a=Math.floor((x+d[0]*t-from[0])/CELL),b=Math.floor((y+d[1]*t-from[1])/CELL),c=Math.floor((z+d[2]*t-from[2])/CELL);if(a<0||b<0||c<0||a>=size[0]||b>=size[1]||c>=size[2])break;tau+=grid[a+size[0]*(b+size[1]*c)]*step}
  // The skull, a little smaller than the scalp so that no hair stands in it.
  const px=(x-ex)/(ax*.97),py=(y-ey)/(ay*.97),pz=(z-ez)/(az*.97),qx=d[0]/ax,qy=d[1]/ay,qz=d[2]/az,A=qx*qx+qy*qy+qz*qz,B=px*qx+py*qy+pz*qz,C=px*px+py*py+pz*pz-1,D=B*B-A*C
  const deep=B<0&&D>0?Math.sqrt(D)/Math.sqrt(A):0
  out[i]=Math.exp(-tau*(1-through)*.9)*(1-.93*Math.min(1,deep/.030))
 }
 return out
}
export async function strands(who:Star,body:Body,world:T.Scene){
 if(!heads.has(who))heads.set(who,await load(who));const hair=heads.get(who);if(!hair)return
 const {n,K,P}=hair,look=looks[who],g=new T.BufferGeometry(),N=n*K*2,at=new Float32Array(N*3),way=new Float32Array(N*3),of=new Float32Array(N*4),light=new Float32Array(N*2),index=new Uint32Array(n*(K-1)*6)
 let seed=9;const dice=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>8&0xffff)/65536}
 for(let h=0,q=0;h<n;h++){const tone=dice(),kind=dice()<look.share?1:0
  for(let k=0;k<K;k++){const i=h*K+k,a=3*(h*K+Math.max(0,k-1)),b=3*(h*K+Math.min(K-1,k+1));for(const s of [0,1]){const v=2*i+s;for(let c=0;c<3;c++){at[3*v+c]=P[3*i+c];way[3*v+c]=P[b+c]-P[a+c]}of.set([s*2-1,k/(K-1),tone,kind],4*v)}
   if(k<K-1){const v=2*i;index.set([v,v+1,v+3,v,v+3,v+2],q);q+=6}}}
 g.setAttribute('position',new T.BufferAttribute(at,3));g.setAttribute('way',new T.BufferAttribute(way,3));g.setAttribute('of',new T.BufferAttribute(of,4));g.setAttribute('light',new T.BufferAttribute(light,2));g.setIndex(new T.BufferAttribute(index,1))
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{first:{value:new T.Vector3(...look.a)},second:{value:new T.Vector3(...look.b)},wide:{value:look.wide}})
  s.vertexShader='attribute vec3 way;attribute vec4 of;attribute vec2 light;uniform float wide;varying float cover_;varying vec4 of_;varying vec2 light_;varying vec3 along_;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   {along_=normalize((modelViewMatrix*vec4(way,0.)).xyz);vec3 s=normalize(cross(along_,mvPosition.xyz));float px=-mvPosition.z/(projectionMatrix[1][1]*1600.),w=wide*.5*mix(1.,.35,pow(of.y,2.));
    cover_=clamp(w/px,0.,1.);mvPosition.xyz+=s*of.x*max(w,px);gl_Position=projectionMatrix*mvPosition;of_=of;light_=light;}`)
  s.fragmentShader='varying float cover_;varying vec4 of_;varying vec2 light_;varying vec3 along_;uniform vec3 first,second;\n'+s.fragmentShader
   .replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>\n${around}
    vec3 dye_;
    void hair_(int lamp,vec3 L,vec3 full,vec3 V,inout ReflectedLight sum){
     vec3 t=normalize(along_),H=normalize(L+V);float s=sqrt(max(0.,1.-pow(dot(t,L),2.))),seen=lamp==0?light_.x:light_.y;
     // The first shine lies on the scales and has the colour of the lamp, the second has gone through the hair.
     float a=dot(t,H)+.07+.05*(of_.z-.5),b=dot(t,H)-.13+.08*(of_.z-.5);
     float r=pow(sqrt(max(0.,1.-a*a)),150.),trt=pow(sqrt(max(0.,1.-b*b)),28.),tt=pow(max(0.,-dot(V,L)),5.);
     sum.directDiffuse+=full*seen*dye_*.31831*(.34+.66*s);sum.directSpecular+=full*seen*s*(vec3(.030)*r+dye_*(.16*trt+.45*tt));}`)
   .replace('#include <map_fragment>',`// Thinner than a point: the hair is there or not, by a throw of its own for every point. Shares of a point would all
    // fall on the same samples, and ten hairs one behind the other would hide no more than one.
    {vec3 p_=fract(vec3(gl_FragCoord.xy,of_.z*917.)*vec3(.1031,.1030,.0973));p_+=dot(p_,p_.yxz+33.33);if(fract((p_.x+p_.y)*p_.z)>cover_*1.3)discard;}
    dye_=mix(first,second,of_.w)*(.72+.56*of_.z)*mix(.80,1.12,of_.y);diffuseColor.rgb=dye_;`)
   .replace('#include <normal_fragment_maps>','normal=normalize(vViewPosition);')
   .replace('#include <lights_fragment_begin>',lamps('hair_(UNROLLED_LOOP_INDEX,directLight.direction,directionalLight.color.g<0.?vec3(0.):directionalLight.color,geometryViewDir,reflectedLight);').replace('irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );','irradiance+=vec3(0.);'))
   .replace('#include <lights_fragment_maps>','')
   .replace('#include <lights_fragment_end>','{vec3 t=normalize(along_),n=normalize(geometryViewDir-t*dot(t,geometryViewDir));vec3 all_=.5*(soft_(n)+soft_((viewMatrix*vec4(0.,1.,0.,0.)).xyz));reflectedLight.indirectDiffuse+=all_*.31831*dye_*light_.y;reflectedLight.indirectSpecular+=all_*.31831*.018*light_.y;}')
   .replace('#include <aomap_fragment>','')
 }
 m.customProgramCacheKey=()=>'portrait-hair-2'
 const mesh=new T.Mesh(g,m);mesh.name='Single hairs';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;world.add(mesh)
 // The flat bundles go. They stay in the shorter list, which draws the shadow.
 const own=body.mesh.geometry,limb=own.getAttribute('limb'),uv=own.getAttribute('uv'),list=own.index!.array as Uint16Array,full=packOf(who)!.full.length
 for(let i=0;i<full;i+=3)if(limb.getW(list[i])===2&&uv.getX(list[i])*2048>1100)list[i+1]=list[i+2]=list[i]
 own.index!.needsUpdate=true
 return (sun:T.Vector3)=>{
  const u=body.uniforms as unknown as {stage:{value:T.DataTexture},row_:{value:number}},d=u.stage.value.image.data as Float32Array,W=u.stage.value.image.width,slot=(i:number)=>{const o=4*(u.row_.value*W+i);return [d[o],d[o+1],d[o+2],d[o+3]]}
  const q=slot(HEAD*2),e=slot(HEAD*2+1),l=Math.hypot(...q),rot=new T.Quaternion(q[0]/l,q[1]/l,q[2]/l,q[3]/l),D=new T.Vector3(e[0]/l,e[1]/l,e[2]/l),Q=new T.Vector3(rot.x,rot.y,rot.z),move=D.clone().multiplyScalar(rot.w).addScaledVector(Q,-e[3]/l).add(new T.Vector3().crossVectors(Q,D)).multiplyScalar(2)
  const place=slot(52),size=slot(53)[3],s=Math.sin(place[3]),c=Math.cos(place[3]),head=new T.Matrix4().compose(move,rot,new T.Vector3(1,1,1)),stand=new T.Matrix4().set(size*s,0,-size*c,place[0],0,size,0,place[1],size*c,0,size*s,place[2],0,0,0,1)
  mesh.matrix.multiplyMatrices(stand,head);mesh.updateMatrixWorld(true)
  const way=sun.clone().transformDirection(mesh.matrix.clone().invert()),got=reach(hair,way.toArray(),look.through,.0026,22);for(let i=0;i<got.length;i++)for(const k of [0,1]){light[4*i+2*k]=got[i];light[4*i+2*k+1]=hair.open[i]}
  g.getAttribute('light').needsUpdate=true
 }
}

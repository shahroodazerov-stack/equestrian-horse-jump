// Single hairs on the heads of the three people of the prize-giving (public/crowd/givers-hair.bin, written by
// tools/assets/people/givers_strands.py, which says how the file is made). The lens stands two to six metres from
// them, and there the flat bundles that the ring sees look like tiles. So for a near picture the bundles go and every
// hair is a line from the scalp to its tip, a third of them from further away. The shadow and the far picture keep the
// bundles.
//
// How much light comes through all the other hairs has been counted beforehand, as a middle and a direction for every
// point: nothing is worked out here while a ceremony runs.
import * as T from 'three'
import {starUnit} from './cast-pack'
import {around,beyond,footing,lamps} from './skin-shader'
import type {Body} from './cast-body'

const HEAD=5,HAIRY=2
type Hair={n:number,K:number,P:Float32Array,light:Float32Array,look:Uint8Array}
const heads=new Map<string,Hair>(),who=['madame','president','steward'] as const
// Two colours a hair is mixed from, where the second belongs to the grey ones and `grey` is their share, and how thick one is that stands for the
// eight or so that grow there, in metres.
const dyes:Record<typeof who[number],{a:readonly [number,number,number],b:readonly [number,number,number],grey:number,wide:number}>={
 madame:{a:[.345,.250,.155],b:[.47,.43,.37],grey:.16,wide:.00021},
 president:{a:[.60,.60,.585],b:[.30,.295,.28],grey:.10,wide:.00017},
 steward:{a:[.026,.0175,.012],b:[.06,.045,.035],grey:0,wide:.00025}}
// Whether the hairs of this one are there: then nobody else has to draw any on that head.
export const grown=(name:string)=>heads.has(name)
export function readLocks(b:ArrayBuffer){
 const v=new DataView(b),people=v.getUint32(0,true),K=v.getUint32(4,true);let at=8+8*people
 for(let p=0;p<people;p++){
  const n=v.getUint32(8+8*p,true),fine=v.getFloat32(12+8*p,true),P=new Float32Array(n*K*3),light=new Float32Array(n*K*4),step=at+6*n,lit=step+3*n*(K-1),look=lit+12*n
  for(let h=0;h<n;h++){
   for(let c=0;c<3;c++){let x=v.getInt16(at+6*h+2*c,true)/starUnit;P[3*h*K+c]=x;for(let k=1;k<K;k++)P[3*(h*K+k)+c]=x+=v.getInt8(step+3*(h*(K-1)+k-1)+c)/fine}
   for(let k=0;k<K;k++){const u=2*k/(K-1),i=Math.min(1,Math.floor(u)),w=u-i;for(let c=0;c<4;c++)light[4*(h*K+k)+c]=(v.getInt8(lit+12*h+4*i+c)*(1-w)+v.getInt8(lit+12*h+4*i+4+c)*w)/127}
  }
  heads.set(who[p],{n,K,P,light,look:new Uint8Array(b,look,3*n)});at=look+3*n
 }
 if(at!==b.byteLength)throw Error('The hairs end at '+at+' of '+b.byteLength)
 return heads as ReadonlyMap<string,Readonly<Hair>>
}
let coming:Promise<void>|undefined
export const fetchLocks=()=>coming??=fetch('./crowd/givers-hair.bin').then(async f=>{if(!f.ok||/html/.test(f.headers.get('content-type')??''))throw Error('no hair, '+f.status);readLocks(await f.arrayBuffer())}).catch(e=>console.warn('The people of the prize-giving keep their bundles: '+(e as Error).message))

function material(d:typeof dyes[keyof typeof dyes],share:{value:number}){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,side:T.DoubleSide,alphaToCoverage:true})
 m.onBeforeCompile=q=>{
  Object.assign(q.uniforms,{first:{value:new T.Vector3(...d.a)},second:{value:new T.Vector3(...d.b)},wide:{value:d.wide},grey:{value:d.grey},share})
  q.vertexShader='attribute vec4 way,lit4,look;uniform float wide,share;varying float cover_;varying vec4 look_;varying vec4 light_;varying vec3 along_;\n'+q.vertexShader
   .replace('#include <beginnormal_vertex>','vec3 objectNormal=way.xyz;')
   .replace('#include <begin_vertex>',`vec3 transformed=position/${starUnit}.;`)
   .replace('#include <shadowmap_vertex>',beyond)
   .replace('#include <project_vertex>',`#include <project_vertex>
    {along_=normalize((modelViewMatrix*vec4(way.xyz,0.)).xyz);vec3 s=normalize(cross(along_,mvPosition.xyz));
     // Half a pixel at this distance, for a picture of about a thousand lines. The fewer there are, the more each one covers.
     float px=-mvPosition.z/(projectionMatrix[1][1]*900.),w=wide*.5*share*mix(1.,.30,look.x*look.x);
     cover_=clamp(w/px,0.,1.);mvPosition.xyz+=s*sign(way.w)*max(w,px);gl_Position=projectionMatrix*mvPosition;
     look_=look;light_=vec4(lit4.x,normalize(modelViewMatrix*vec4(lit4.yzw,0.)).xyz*length(lit4.yzw));}`)
  q.fragmentShader='varying float cover_;varying vec3 along_;varying vec4 look_,light_;uniform vec3 first,second;uniform float grey;\n'+q.fragmentShader
   .replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
    ${around}
    ${footing}
    // Where many hairs share a point only one of them is seen there. Then they have to be alike, or the head glitters.
    vec3 dye_;float many_,tone_;
    void hair_(vec3 L,vec3 lit,vec3 V,inout ReflectedLight sum){
     vec3 t=normalize(along_),H=normalize(L+V);float s=sqrt(max(0.,1.-pow(dot(t,L),2.))),seen=clamp(light_.x+dot(light_.yzw,L),0.,1.);
     // The first shine lies on the scales and has the colour of the lamp, the second has gone through the hair.
     float a=dot(t,H)+.07+.09*(tone_-.5),b=dot(t,H)-.13+.08*(tone_-.5);
     float r=pow(sqrt(max(0.,1.-a*a)),mix(130.,60.,many_))*mix(1.,.8,many_),trt=pow(sqrt(max(0.,1.-b*b)),26.),tt=pow(max(0.,-dot(V,L)),5.);
     sum.directDiffuse+=lit*seen*dye_*.31831*(.34+.66*s);sum.directSpecular+=lit*seen*s*(vec3(.028)*r+dye_*(.15*trt+.40*tt));}`)
   .replace('#include <map_fragment>',`
    // Thinner than a point: the hair is there or not, by a throw of its own for every point. Shares of a point all
    // fall on the same samples, and ten hairs one behind the other would hide no more than one.
    many_=1.-smoothstep(.08,.42,cover_);tone_=mix(mix(look_.y,look_.w,.35),look_.w,.85*many_);
    {vec3 p_=fract(vec3(gl_FragCoord.xy,look_.y*917.)*vec3(.1031,.1030,.0973));p_+=dot(p_,p_.yxz+33.33);
     diffuseColor.a=clamp((cover_*1.15-fract((p_.x+p_.y)*p_.z))/mix(.30,.75,many_)+.5,0.,1.);if(diffuseColor.a<.10)discard;}
    dye_=mix(first,second,mix(step(.5,look_.z),grey,.85*many_))*(.60+.80*tone_)*mix(.78,1.12,look_.x);diffuseColor.rgb=dye_;`)
   .replace('#include <normal_fragment_maps>','normal=normalize(vViewPosition);')
   .replace('#include <lights_fragment_begin>',lamps('stands(UNROLLED_LOOP_INDEX,directionalLight.color,directLight.color);if(directionalLight.color.g>=0.)hair_(directLight.direction,directLight.color,geometryViewDir,reflectedLight);').replace('irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );','irradiance+=vec3(0.);'))
   .replace('#include <lights_fragment_maps>','')
   .replace('#include <lights_fragment_end>',`{vec3 t=normalize(along_),n=normalize(geometryViewDir-t*dot(t,geometryViewDir)),up_=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;float open_=clamp(light_.x+.45*dot(light_.yzw,up_),.06,1.);
     vec3 all_=.5*stand_*(soft_(n)+soft_(up_))+besideLens();reflectedLight.indirectDiffuse+=all_*.31831*dye_*open_*1.25;reflectedLight.indirectSpecular+=all_*.31831*.016*open_;}`)
   .replace('#include <aomap_fragment>','')
 }
 m.customProgramCacheKey=()=>'cast-locks-4'
 return m
}
// The hairs of one of them. `set` goes after each pose of the body, with the place of the lens.
export function locks(world:T.Object3D,name:string,body:Body,stage:Float32Array){
 const hair=heads.get(name);if(!hair)return
 const {n,K,P,light,look}=hair,N=n*K*2,at=new Int16Array(N*4),way=new Int8Array(N*4),lit=new Int8Array(N*4),see=new Uint8Array(N*4),index=new Uint32Array(n*(K-1)*6)
 for(let h=0,q=0;h<n;h++)for(let k=0;k<K;k++){
  const i=h*K+k,a=3*(h*K+Math.max(0,k-1)),b=3*(h*K+Math.min(K-1,k+1)),dx=P[b]-P[a],dy=P[b+1]-P[a+1],dz=P[b+2]-P[a+2],l=127/Math.max(1e-6,Math.hypot(dx,dy,dz))
  for(const s of [0,1]){
   const v=4*(2*i+s);for(let c=0;c<3;c++)at[v+c]=Math.round(P[3*i+c]*starUnit)
   way[v]=dx*l;way[v+1]=dy*l;way[v+2]=dz*l;way[v+3]=s?127:-127;for(let c=0;c<4;c++)lit[v+c]=Math.max(-127,Math.min(127,light[4*i+c]*127));see[v]=255*k/(K-1);for(let c=0;c<3;c++)see[v+1+c]=look[3*h+c]
  }
  if(k<K-1){const v=2*i;index.set([v,v+1,v+3,v,v+3,v+2],q);q+=6}
 }
 const g=new T.BufferGeometry(),share={value:1},m=material(dyes[name as keyof typeof dyes],share),mesh=new T.Mesh(g,m)
 g.setAttribute('position',new T.BufferAttribute(at,4));g.setAttribute('way',new T.BufferAttribute(way,4,true));g.setAttribute('lit4',new T.BufferAttribute(lit,4,true));g.setAttribute('look',new T.BufferAttribute(see,4,true));g.setIndex(new T.BufferAttribute(index,1))
 mesh.name='Single hairs';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;mesh.visible=false;world.add(mesh)
 // The bundles go out of the list for the near picture. What the knot is wound on has one colour from another place and stays.
 const own=body.mesh.geometry,limb=own.getAttribute('limb'),uv=own.getAttribute('uv'),list=own.index!.array as Uint16Array,o=new T.Vector3()
 for(let i=0;i<body.near;i+=3)if(limb.getW(list[i])===HAIRY&&uv.getX(list[i])*2048>1100)list[i+1]=list[i+2]=list[i]
 own.index!.needsUpdate=true
 const rot=new T.Quaternion(),D=new T.Vector3(),Q=new T.Vector3(),move=new T.Vector3(),one=new T.Vector3(1,1,1),head=new T.Matrix4(),stand=new T.Matrix4(),slot=(i:number,k:number)=>stage[4*i+k]
 return {
  mesh,
  set(eye:T.Vector3){
   mesh.visible=body.mesh.visible&&body.detailed();if(!mesh.visible)return
   // From six metres on fewer hairs, and each of them wider.
   const far=Math.hypot(eye.x-slot(52,0),eye.y-1.6,eye.z-slot(52,2)),part=1-.45*Math.max(0,Math.min(1,(far-6)/4));share.value=1/Math.pow(part,.85);g.setDrawRange(0,Math.floor(n*part)*(K-1)*6)
   // The head bone is written as a turn and a half of its way (two quaternions), and the place of the whole body beside it.
   const q=2*HEAD,l=Math.hypot(slot(q,0),slot(q,1),slot(q,2),slot(q,3));rot.set(slot(q,0)/l,slot(q,1)/l,slot(q,2)/l,slot(q,3)/l);D.set(slot(q+1,0)/l,slot(q+1,1)/l,slot(q+1,2)/l);Q.set(rot.x,rot.y,rot.z)
   move.copy(D).multiplyScalar(rot.w).addScaledVector(Q,-slot(q+1,3)/l).add(o.crossVectors(Q,D)).multiplyScalar(2);head.compose(move,rot,one)
   const size=slot(53,3),s=Math.sin(slot(52,3)),c=Math.cos(slot(52,3));stand.set(size*s,0,-size*c,slot(52,0),0,size,0,slot(52,1),size*c,0,size*s,slot(52,2),0,0,0,1)
   mesh.matrix.multiplyMatrices(stand,head);mesh.matrixWorldNeedsUpdate=true
  },
  show(yes:boolean){mesh.visible=yes&&body.detailed()},
  drop(){mesh.removeFromParent();g.dispose();m.dispose()}
 }
}

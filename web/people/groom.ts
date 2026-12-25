// The hair that shows below the helmet, hair by hair. tools/assets/people/groom.py lays several thousand of
// them over the smooth shell of the model, which stays below as everything one does not see singly.
// A hair is one instance: its points come from the file, and here each becomes a ribbon that turns to
// the lens and is never thinner than half a pixel. Further off fewer of them are drawn, and at the
// distance of a fence none.
import * as T from 'three'
import {economy} from '../lite'
import {clip} from '../mesh'
import {around,lamps} from './skin-shader'

export type Groom={hairs:number,points:number,mid:[number,number,number],scale:number,first?:number,at:T.InstancedBufferAttribute[],of:T.InstancedBufferAttribute,strip:T.BufferAttribute,faces:T.BufferAttribute}
export function readGroom(b:ArrayBuffer):Groom{
 const n=new Uint32Array(b,0,1)[0],{hairs,points,mid,scale,first=0}=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))) as Pick<Groom,'hairs'|'points'|'mid'|'scale'|'first'>
 const from=4+n,data=new T.InstancedInterleavedBuffer(new Int16Array(b,from,4*points*hairs),4*points),strip:number[]=[],faces:number[]=[]
 for(let k=0;k<points;k++){strip.push(-1,k,0,1,k,0);if(k){const v=2*k;faces.push(v-2,v-1,v+1,v-2,v+1,v)}}
 return {hairs,points,mid,scale,first,at:Array.from({length:points},(_,k)=>new T.InterleavedBufferAttribute(data,4,4*k,true) as unknown as T.InstancedBufferAttribute),of:new T.InstancedBufferAttribute(new Uint8Array(b,from+8*points*hairs,4*hairs),4,true),strip:new T.BufferAttribute(new Float32Array(strip),3),faces:new T.BufferAttribute(new Uint16Array(faces),1)}
}
// Up to here every hair is drawn, and from there on none, in metres through the lens that follows the horse.
// Nearer than INSIDE the lens is the rider's own eye: it sits .29 from the middle of the hair in the ring and .44 across the country, where the rider leans
// further out. A picture of a face comes no nearer than half a metre.
const ALL=1.6,NONE=9,INSIDE=.47
export const shareAt=(far:number)=>far>=NONE?0:Math.min(1,(ALL/Math.max(ALL,far))**1.35)
// The same in the shader of what lies below them.
export const shareIn=`pow(${ALL.toFixed(2)}/max(${ALL.toFixed(2)},-mvPosition.z*2.3/projectionMatrix[1][1]),1.35)*step(-mvPosition.z*2.3/projectionMatrix[1][1],${NONE.toFixed(1)})`

// head and back: the joints that carry the hair. A plait goes over from one to the other.
export function groomed(own:Groom,head:T.Bone,back:T.Bone,tones:{root:T.Color,tip:T.Color,shine:number}){
 const {points:K,mid,scale}=own,g=new T.InstancedBufferGeometry();g.setIndex(own.faces);g.setAttribute('position',own.strip);own.at.forEach((a,k)=>g.setAttribute('p'+k,a));g.setAttribute('of',own.of);g.instanceCount=own.hairs
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,side:T.DoubleSide});m.alphaToCoverage=true
 const wider={value:1}
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{root0:{value:tones.root},tip0:{value:tones.tip},shine:{value:tones.shine},headNow:{value:head.matrix},backNow:{value:back.matrix},wider,middle:{value:new T.Vector4(...mid,scale*32767)},soakNow:{value:new T.Vector4()}})
  s.vertexShader=`${own.at.map((_,k)=>`attribute vec4 p${k};`).join('')}attribute vec4 of;uniform mat4 headNow,backNow;uniform vec4 middle,soakNow;uniform float wider;
   varying float cover_,open_,wet_;varying vec4 of_;varying vec3 along_,out_;\n`+s.vertexShader
   .replace('#include <beginnormal_vertex>',`vec4 all_[${K}]=vec4[${K}](${own.at.map((_,k)=>'p'+k).join(',')});
    int k_=int(position.y+.5);vec4 at_=all_[k_];float t_=position.y/${K-1}.;vec3 way_=all_[min(k_+1,${K-1})].xyz-all_[max(k_-1,0)].xyz;
    float two_=floor(of.w*255.+.5),back_=mix(floor(two_/16.),mod(two_,16.),t_)/15.;mat4 now_=headNow*(1.-back_)+backNow*back_;
    // Which way is out of the head: from a line through its middle.
    vec3 rest_=at_.xyz*middle.w+middle.xyz,objectNormal=mat3(now_)*normalize(vec3(rest_.x-middle.x-.02,.55*(rest_.y-middle.y),rest_.z)+vec3(1e-5));way_=mat3(now_)*way_;`)
   .replace('#include <begin_vertex>','vec3 transformed=(now_*vec4(rest_,1.)).xyz;')
   .replace('#include <project_vertex>',`#include <project_vertex>
    {along_=normalize((modelViewMatrix*vec4(way_,0.)).xyz);out_=normalize(transformedNormal);vec3 s_=normalize(cross(along_,mvPosition.xyz));wet_=smoothstep(.12,.60,soakNow.x);
     // Half a pixel at this distance, for a picture of about a thousand lines.
     float px=-mvPosition.z/(projectionMatrix[1][1]*900.),w=of.y*1.275e-4*mix(1.,.45,pow(t_,3.))*mix(.6,1.,smoothstep(0.,.18,t_));
     cover_=clamp(w*wider/px,0.,1.);mvPosition.xyz+=s_*position.x*max(w*wider,px);gl_Position=projectionMatrix*mvPosition;of_=vec4(of.x,t_,of.z,fract(of.x*37.+of.y*91.));open_=at_.w;}`)
  s.fragmentShader='varying float cover_,open_,wet_;varying vec4 of_;varying vec3 along_,out_;uniform vec3 root0,tip0;uniform float shine;\n'+s.fragmentShader
   .replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
    ${around}
    vec3 dye_;
    void hair_(vec3 L,vec3 lit,vec3 V,inout ReflectedLight sum){
     vec3 t=normalize(along_),H=normalize(L+V),n=normalize(out_);float s=sqrt(max(0.,1.-pow(dot(t,L),2.)));
     // A head of hair is a cloud: the side away from the lamp lies in its own shade, and so does what lies deep.
     float seen=smoothstep(-.30,.62,dot(n,L))*mix(open_*open_,1.,.20);
     // The first shine lies on the scales and has the colour of the lamp, the second has gone through the hair.
     float a=dot(t,H)+.06+.09*(of_.w-.5),b=dot(t,H)-.12+.12*(of_.w-.5);
     float r=pow(sqrt(max(0.,1.-a*a)),mix(110.,220.,wet_)),trt=pow(sqrt(max(0.,1.-b*b)),22.),tt=pow(max(0.,-dot(V,L)),6.);
     sum.directDiffuse+=lit*seen*dye_*.31831*(.30+.70*s);sum.directSpecular+=lit*seen*s*shine*(vec3(.022)*(1.+2.*wet_)*r+dye_*(.22*trt+.35*tt));}`)
   .replace('#include <map_fragment>',`
    float g_=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    diffuseColor.a=clamp(cover_+(fract(g_+of_.w*7.3)-.5)*.55*(1.-abs(2.*cover_-1.)),0.,1.);if(diffuseColor.a<.03)discard;
    dye_=mix(root0,tip0,clamp(.25+.35*of_.y+.75*(of_.x-.35),0.,1.))*(.85+.90*of_.x);
    // Thread of a net is dark, and what has come loose lets the light through.
    if(of_.z>.4&&of_.z<.6)dye_=root0*.30;
    // One hair alone is paler than the lock it comes from. With all of the lock's colour it glowed like copper wire.
    if(of_.z>.9)dye_=mix(dye_,vec3(dot(dye_,vec3(.36,.46,.18))),.42);
    dye_*=1.-.45*wet_;diffuseColor.rgb=dye_;`)
   .replace('#include <normal_fragment_maps>','normal=normalize(vViewPosition);')
   .replace('#include <lights_fragment_begin>',lamps('hair_(directLight.direction,directLight.color,geometryViewDir,reflectedLight);').replace('irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );','irradiance+=vec3(0.);'))
   .replace('#include <lights_fragment_maps>','')
   .replace('#include <lights_fragment_end>',`{vec3 t=normalize(along_),n=normalize(out_),v=normalize(geometryViewDir-t*dot(t,geometryViewDir)),sky=.5*(soft_(normalize(n+.5*v))+soft_(normalize(n+(viewMatrix*vec4(0.,.6,0.,0.)).xyz)));
     sky+=besideLens()*.5*max(0.,dot(n,normalize(geometryViewDir)));reflectedLight.indirectDiffuse+=sky*.31831*dye_*open_;reflectedLight.indirectSpecular+=sky*.31831*shine*(.014+.05*wet_)*open_;}`)
   .replace('#include <aomap_fragment>','')
 }
 m.customProgramCacheKey=()=>'groom-5-'+K
 const o=new T.Mesh(g,m),eye=new T.Vector3(),him=new T.Vector3(),place=new T.Matrix4();o.name='Rider single hairs';o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true
 o.onBeforeRender=(_r,_s,camera)=>{
  him.set(...mid).applyMatrix4(place.multiplyMatrices(o.matrixWorld,head.matrix));const near=eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(him),brief=economy(false);economy(brief)
  // From the saddle the lens is inside the head, and nobody sees the hair on it.
  const share=near<INSIDE?0:shareAt(near*2.3/camera.projectionMatrix.elements[5])*(brief?.5:1);const free=share?own.first??0:0;g.instanceCount=Math.round(free+(own.hairs-free)*share);wider.value=Math.min(1.8,1/Math.sqrt(clip(Math.max(share,.05))))
 }
 return o
}

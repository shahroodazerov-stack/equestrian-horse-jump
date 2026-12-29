// The way out of the barn. A wide door in the gable, and behind it a field in
// the first sun. Outside is a real photograph, laid on the ground and on the
// air far behind it, so a horse can walk out into it.
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import {ease} from '../loose'
import type {Stage} from './stage'
import {thing} from './things'
import {drawable} from '../../view/drawable'

const {PI,sin,cos}=Math
const way={
 along:1.95,wide:1.5,high:3.05,     // middle of the opening along the wall, half its width, its height
 seen:252,                          // bearing in the photograph that lies straight ahead of the door
 sun:[216.3,21.1],                  // where the sun is in it, and how high
 bright:3.0,                        // how much more light there is outside
 eye:1.66,out:4.2                   // where the camera that took it stands
}
// The far field is the photograph. The first metres of grass and the trodden
// earth at the door are the ground of our own meadows.
const pictures={field:'stable/field',grass:'footing/meadow',earth:'footing/trail'}
let kept:Promise<Record<keyof typeof pictures,T.Texture>>|undefined
const photographs=()=>kept??=(async()=>{
 const all=await Promise.all(Object.entries(pictures).map(async([key,name])=>{
  const img=new Image();img.src='./'+name+'.webp';await drawable(img)
  const t=new T.Texture(img);t.wrapS=T.RepeatWrapping;if(key!=='field')t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;return [key,t] as const
 }))
 return Object.fromEntries(all) as Record<keyof typeof pictures,T.Texture>
})()
export type Gate=Awaited<ReturnType<typeof gate>>
// Somebody who brings an outside of his own (barn/morning.ts) says where the sun
// stands in it. Then the photograph of the field stays away.
export async function gate(set:Stage,own?:(u:T.Vector3,v:T.Vector3)=>T.Vector3){
 const map=own?{field:undefined,grass:undefined,earth:undefined}:await photographs(),{axis,wall}=set.out,u=V(cos(axis),0,sin(axis)),v=V(-sin(axis),0,cos(axis)),middle=u.clone().multiplyScalar(wall).addScaledVector(v,way.along)
 const root=new T.Group(),frame=thing('gate')
 frame.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(v,V(0,1,0),u.clone().negate()));frame.position.copy(middle).addScaledVector(u,-.02);root.add(frame)
 const bearing=axis+(way.sun[0]-way.seen)*PI/180,rise=way.sun[1]*PI/180,toSun=own?.(u,v)??V(cos(bearing)*cos(rise),sin(rise),sin(bearing)*cos(rise))
 const uniforms={field:{value:map.field},grass:{value:map.grass},earth:{value:map.earth},stand:{value:middle.clone().addScaledVector(u,way.out).setY(way.eye)},turn:{value:(way.seen*PI/180-axis)/(2*PI)},far:{value:way.bright},tone:{value:V(1,1,1)},u:{value:u},door:{value:middle}}
 const look=`varying vec3 at;uniform sampler2D field;uniform vec3 stand,u,door;uniform float turn,far;uniform vec3 tone;uniform sampler2D grass,earth;
  vec3 seen(vec3 p){
   vec3 d=normalize(p-stand);vec2 q=vec2(atan(d.z,d.x)*.15915494+turn,(asin(clamp(d.y,-1.,1.))*57.29578+55.)/90.);
   float a=fract(q.x),b=fract(q.x+.5)-.5;vec2 dx=vec2(dFdx(a),dFdx(q.y)),dy=vec2(dFdy(a),dFdy(q.y));float ex=dFdx(b),ey=dFdy(b);if(abs(ex)<abs(dx.x))dx.x=ex;if(abs(ey)<abs(dy.x))dy.x=ey;
   vec3 k=pow(textureGrad(field,vec2(a,q.y),dx,dy).rgb,vec3(2.2));return k/max(vec3(.012),1.-k)*far*tone;
  }`
 const air=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:'varying vec3 at;void main(){vec4 p=modelMatrix*vec4(position,1.);at=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:look+'void main(){gl_FragColor=vec4(seen(at),1.);}'})
 // Trodden earth in front of the door, then grass. A horse throws its shadow on both.
 const ground=new T.ShaderMaterial({lights:true,uniforms:{...T.UniformsUtils.merge([T.UniformsLib.lights]),...uniforms},
  vertexShader:`varying vec3 at;
   #include <common>
   #include <shadowmap_pars_vertex>
   void main(){
    #include <beginnormal_vertex>
    #include <defaultnormal_vertex>
    #include <begin_vertex>
    #include <project_vertex>
    #include <worldpos_vertex>
    #include <shadowmap_vertex>
    at=(modelMatrix*vec4(position,1.)).xyz;
   }`,
  fragmentShader:`
   #include <common>
   #include <packing>
   #include <lights_pars_begin>
   #include <shadowmap_pars_fragment>
   #include <shadowmask_pars_fragment>
   ${look}
   float h_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1,0)),f.x),mix(h_(i+vec2(0,1)),h_(i+vec2(1,1)),f.x),f.y);}
   void main(){
    // Straight below the camera the photograph has nothing to give. Grass from
    // beside it goes there.
    float r_=length(at.xz-stand.xz);vec3 s=seen(at+vec3(-u.z,0.,u.x)*4.6*smoothstep(3.2,2.0,r_));vec2 o=at.xz-door.xz;float a=dot(o,u.xz),b=length(o-u.xz*a),g=n_(at.xz*2.1)*.5+n_(at.xz*6.3)*.3+n_(at.xz*23.)*.2,f=n_(at.xz*71.)*.6+n_(at.xz*160.)*.4;
    float worn=smoothstep(4.4,.8,a+3.2*(g-.5)+.30*b+1.1*(f-.5));
    // The same grass, blade by blade, in the colour the photograph has there.
    vec3 d_=normalize(at+vec3(-u.z,0.,u.x)*4.6-stand);vec3 k_=pow(textureLod(field,vec2(atan(d_.z,d_.x)*.15915494+turn,(asin(d_.y)*57.29578+55.)/90.),6.5).rgb,vec3(2.2));k_=k_/(1.-k_)*far*tone;
    vec2 q_=at.xz*mat2(.8,-.6,.6,.8);vec3 blade=pow(mix(texture2D(grass,at.xz*.47).rgb,texture2D(grass,q_*.31+.37).rgb,smoothstep(.35,.65,g)),vec3(2.2))/vec3(.123,.160,.030);
    s=mix(k_*mix(blade,vec3(dot(blade,vec3(.3,.6,.1))),.35)*(.72+.62*g),s,smoothstep(4.,12.,r_+3.*(g-.5)));
    vec3 earth_=pow(texture2D(earth,at.xz*.42).rgb,vec3(2.2))*(.45+.9*g)*vec3(.98,.95,.88)*far*tone*.95;
    gl_FragColor=vec4(mix(s,earth_,worn)*mix(.30,1.,getShadowMask()),1.);
   }`})
 const plane=new T.PlaneGeometry(92,46,60,40);plane.rotateX(-PI/2)
 const floor=new T.Mesh(plane,ground);floor.receiveShadow=true;floor.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(v,V(0,1,0),u.clone().negate()));floor.position.copy(middle).addScaledVector(u,23).setY(-.004)
 const back=new T.Mesh(new T.CylinderGeometry(46,46,70,72,8,true),air);back.position.copy(middle).setY(25);back.frustumCulled=floor.frustumCulled=false
 // Of the cylinder only the half beyond the wall is outside.
 air.fragmentShader=look+'void main(){if(dot(at-door,u)<0.)discard;gl_FragColor=vec4(seen(at),1.);}'
 if(!own)root.add(floor,back)
 set.world.add(root);root.updateMatrixWorld(true)
 set.way.gateAt.value.set(wall,way.along,way.wide,way.high);set.way.beamAt.value.set(toSun.x,toSun.y,toSun.z,1.9)
 const sun=set.sun,from=sun.position.clone().sub(sun.target.position).normalize(),power=sun.intensity,colour=sun.color.clone(),gold=new T.Color(1.10,.93,.70),d=V(),world=set.world,first={exposure:world.userData.exposure as number,sky:world.environmentIntensity}
 const probe=world.children.find(o=>o instanceof T.LightProbe) as T.LightProbe,soft=probe.intensity
 return {
  root,u,v,middle,toSun,size:{wide:way.wide,high:way.high},
  // How much more light there is outside than in here, and its colour at this hour.
  blaze(k:number,colour?:T.Vector3){uniforms.far.value=way.bright*k;if(colour)uniforms.tone.value.copy(colour)},
  // How far a point is on its way out: 0 deep in the barn, 1 in the open.
  out(p:T.Vector3){return ease((d.copy(p).sub(middle).dot(u)+4.6)/5.4)},
  // One lamp serves a horse on its way. It begins as the window and turns
  // into the sun while the horse comes to the door.
  light(p:T.Vector3){
   const k=this.out(p);d.copy(from).lerp(toSun,k).normalize()
   sun.target.position.set(p.x,1,p.z);sun.position.copy(sun.target.position).addScaledVector(d,10.5);sun.target.updateMatrixWorld()
   sun.intensity=power*mix(1,2.6,k);sun.color.copy(colour).lerp(gold,k);
   // Light from the door fills the shadow side of the horse well before the
   // sun itself reaches it.
   const fill=mix(1.9,4.0,clip((d.copy(p).sub(middle).dot(u)+7.5)/7));world.environmentIntensity=first.sky*fill;probe.intensity=soft*fill
  },
  // The eye gets used to the light as one comes nearer.
  eye(p:T.Vector3){world.userData.exposure=first.exposure*mix(1,.52,clip((d.copy(p).sub(middle).dot(u)+7)/6.6))},
  dispose(){
   set.world.remove(root);set.way.gateAt.value.set(wall,0,0,0);set.way.beamAt.value.w=0;plane.dispose();back.geometry.dispose();ground.dispose();air.dispose()
   sun.intensity=power;sun.color.copy(colour);sun.target.position.set(0,1,0);sun.position.copy(from).multiplyScalar(10.7).add(sun.target.position);world.environmentIntensity=first.sky;probe.intensity=soft;world.userData.exposure=first.exposure
  }
 }
}

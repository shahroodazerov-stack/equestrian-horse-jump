// Horses around the show ground, each a card with pictures of the game's own
// horse from twelve sides in every beat of its stride. They are made in
// tools/assets/horse/cards.mjs and lit like everything else in the scene.
import * as T from 'three'
import type {Pony} from './village'

const cols=30,rows=20,sides=12,beats=25,wide=3.4,high=2.8,low_=-.06
let sheets:[T.Texture,T.Texture]|undefined,waiting:Promise<void>|undefined
const picture=async(url:string,srgb:boolean)=>{const i=new Image();i.src=url;await i.decode();const t=new T.Texture(i);t.anisotropy=4;t.needsUpdate=true;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
export const loadPonies=()=>waiting??=Promise.all([picture('./crowd/horses.webp',true),picture('./crowd/horses-n.webp',false)]).then(p=>{sheets=p},()=>{waiting=undefined})
// First picture, count and strides a second for each gait.
const gaits={stand:[0,1,0],walk:[1,8,.944],trot:[9,8,1.38],canter:[17,8,1.6]} as const
export function ponies(root:T.Object3D,list:Pony[]){
 if(!sheets||!list.length)return ()=>{}
 const [colour,facing]=sheets,n=list.length,g=new T.InstancedBufferGeometry(),place=new T.InstancedBufferAttribute(new Float32Array(4*n),4),look=new T.InstancedBufferAttribute(new Float32Array(4*n),4)
 g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setIndex([0,1,2,1,3,2])
 g.setAttribute('place',place);g.setAttribute('look',look);g.instanceCount=n;if(list.some(p=>p.track))place.setUsage(T.DynamicDrawUsage),look.setUsage(T.DynamicDrawUsage)
 const cell=`vec2(${(1/cols).toFixed(6)},${(1/rows).toFixed(6)})`,head=`attribute vec4 place,look;varying vec4 seen;varying float swap;varying vec3 across,ahead,dye;
  void pick(vec3 eye,out vec4 at,out float even){
   float turn=mod((atan(eye.x,eye.z)-place.w)/.5235988+24.,12.),i0=floor(turn),i1=mod(i0+1.,12.),first=look.x*12.;even=smoothstep(.38,.62,turn-i0);
   vec2 a=vec2(mod(first+i0,${cols}.),floor((first+i0)/${cols}.)),b=vec2(mod(first+i1,${cols}.),floor((first+i1)/${cols}.));
   // Stay half a pixel inside the picture.
   vec2 q=clamp(vec2(uv.x,1.-uv.y),.006,.994);at=vec4((a+q)*${cell},(b+q)*${cell});}\n`
 const m=new T.MeshStandardMaterial({roughness:.62,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{colour_:{value:colour},facing_:{value:facing}})
  s.vertexShader=head+s.vertexShader.replace('#include <beginnormal_vertex>',`vec3 eye=cameraPosition-place.xyz;eye.y=0.;eye=normalize(eye);float even;pick(eye,seen,even);swap=even;across=normalize(cross(vec3(0.,1.,0.),eye));ahead=eye;dye=vec3(1.+.55*(look.y-.45),1.+.42*(look.y-.45),1.+.32*(look.y-.5));vec3 objectNormal=eye;`)
   .replace('#include <begin_vertex>',`vec3 transformed=place.xyz+across*(position.x*${wide}*look.z)+vec3(0.,(position.y*${high}+${low_})*look.z,0.);`)
  s.fragmentShader='uniform sampler2D colour_,facing_;varying vec4 seen;varying float swap;varying vec3 across,ahead,dye;vec3 form_;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    vec4 a=texture2D(colour_,vec2(seen.x,1.-seen.y)),b=texture2D(colour_,vec2(seen.z,1.-seen.w));float solid=mix(a.a,b.a,swap),dither=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    if((solid-.42)/max(fwidth(solid),.12)+.5<.25+.5*dither)discard;float t0=(1.-swap)*(a.a+1e-3),t1=swap*(b.a+1e-3),k=t1/(t0+t1);
    form_=mix(texture2D(facing_,vec2(seen.x,1.-seen.y)).xyz,texture2D(facing_,vec2(seen.z,1.-seen.w)).xyz,k)*2.-1.;
    vec3 c=mix(a.rgb,b.rgb,k);float brown=smoothstep(1.25,1.9,c.r/max(c.b,.004));diffuseColor.rgb=c*mix(vec3(1.),dye,brown);`)
   .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(across*form_.x+vec3(0.,form_.y,0.)+ahead*max(.05,form_.z),0.)).xyz);')}
 m.customProgramCacheKey=()=>'ponies'
 const o=new T.Mesh(g,m);o.name='Horses of the show';o.frustumCulled=false;o.castShadow=true;root.add(o)
 const cast=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 cast.onBeforeCompile=s=>{Object.assign(s.uniforms,{colour_:{value:colour}});s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`vec3 eye=normalize(vec3(viewMatrix[0][2],0.,viewMatrix[2][2]));float even;pick(eye,seen,even);vec3 side_=normalize(cross(vec3(0.,1.,0.),eye));vec3 transformed=place.xyz+side_*(position.x*${wide}*look.z)+vec3(0.,(position.y*${high}+${low_})*look.z,0.);`)
  s.fragmentShader='uniform sampler2D colour_;varying vec4 seen;\n'+s.fragmentShader.replace('#include <map_fragment>','if(texture2D(colour_,vec2(seen.x,1.-seen.y)).a<.5)discard;')}
 cast.customProgramCacheKey=()=>'ponies-shadow';o.customDepthMaterial=cast
 const set=(t:number)=>{
  list.forEach((p,i)=>{
   const [first,count,rate]=gaits[p.gait],grey=p.coat>.78?beats:0
   if(p.track){
    // Round the outside track, with the corners ridden like a rider would.
    const q=p.track,mean=(Math.PI*(3*(q.a+q.b)-Math.sqrt((3*q.a+q.b)*(q.a+3*q.b))))/(2*Math.PI),a=q.phase*1.7+q.speed*t/mean,sq=(v:number)=>Math.sign(v)*Math.abs(v)**.72,at=(e:number)=>[q.a*sq(Math.cos(e)),q.b*sq(Math.sin(e))]
    const [x,z]=at(a),[u,v]=at(a+.05*Math.sign(q.speed)),c=Math.cos(q.yaw),s=Math.sin(q.yaw),dx=u-x,dz=v-z
    place.setXYZW(i,q.x+c*x+s*z,p.y,q.z-s*x+c*z,Math.atan2(c*dx+s*dz,-s*dx+c*dz))
   }else place.setXYZW(i,p.x,p.y,p.z,p.yaw)
   look.setXYZW(i,grey+first+(count>1?Math.floor((t*rate+i*.37)%1*count):0),p.coat/.78%1,.96+.08*((p.coat*7.3)%1),0)
  })
  place.needsUpdate=look.needsUpdate=true
 }
 set(0);const moving=list.some(p=>p.track||p.gait!=='stand')
 return (t:number)=>{if(moving)set(t)}
}

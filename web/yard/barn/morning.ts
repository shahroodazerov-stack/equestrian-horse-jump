// What lies in front of the barn door when somebody rides out: the sky, the
// hills and the light of the ring at home at this hour (web/home/light.ts), the
// track to the gate with its rail, and the sand behind it. The aisle runs along
// the barn and ends in the side that looks north, so the sun of the yard stands
// before the door, on the left in the morning and on the right in the evening.
// All of it is in the units of light of the ring, so that the ride goes on where
// the film ends.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {V,mix,rand} from '../../mesh'
import {diffuseProbe,equirect,horizonColour,skyDome,skyProbe,type Plate} from '../../photo-sky'
import {backdrop,type Outside} from './meadow-set'
import {drawable} from '../../view/drawable'

const {PI,atan2,asin,sin,cos}=Math
const track={half:1.9,ring:-21,far:-130,post:2.6}         // metres from the door: how wide the track is, where the ring begins and ends
const picture=async(url:string)=>{const i=new Image();i.src=url;await drawable(i);return i}
const kept=new Map<string,Promise<T.Texture>>()
const photograph=(name:string)=>{if(!kept.has(name))kept.set(name,picture(`./footing/${name}.webp`).then(img=>{const t=new T.Texture(img);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;return t}));return kept.get(name)!}
const skies=new Map<string,Promise<HTMLImageElement>>(),sheet=(url:string)=>{if(!skies.has(url))skies.set(url,picture(url));return skies.get(url)!}
export const loadMorning=(o:Outside)=>Promise.all([sheet(`./sky/${o.sky.plate}.webp`),sheet('./stable/wood.webp'),...['trail','trail-n','meadow','dry'].map(photograph)] as [Promise<HTMLImageElement>,Promise<HTMLImageElement>,...Promise<T.Texture>[]])
// Where the sun of this hour stands, for a door that looks along u, with v to the right.
export const sunAt=(o:Outside,u:T.Vector3,v:T.Vector3)=>V(0,o.sun.y,0).addScaledVector(v,o.sun.x).addScaledVector(u,-o.sun.z).normalize()
export type Morning=Awaited<ReturnType<typeof morning>>
export async function morning(r:T.WebGLRenderer,world:T.Scene,o:Outside,at:{u:T.Vector3,v:T.Vector3,middle:T.Vector3,wide:number,high:number},low:boolean){
 const [sky,wood,trail,trailN,meadow,sand]=await loadMorning(o),{rig}=o.sky,toSun=sunAt(o,at.u,at.v),root=new T.Group();root.name='Morning'
 root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(at.v,V(0,1,0),at.u.clone().negate()));root.position.copy(at.middle);world.add(root)
 const h=asin(o.sun.y)/(PI/2),e=o.sky.source/90,plate:Plate={id:o.sky.plate,image:sky,azimuth:atan2(toSun.z,toSun.x),bias:o.kind==='grey'?0:(h/e-1)/(1-h)}
 const dome=new T.Mesh(new T.SphereGeometry(1,48,24),skyDome(plate,toSun,rig));dome.name='Sky at the door';dome.scale.setScalar(50);dome.frustumCulled=false;dome.renderOrder=-30;dome.userData.horizon=true;world.add(dome)
 const air=horizonColour(plate,rig.sky);if(o.low&&rig.disc)air.lerp(new T.Color(...rig.tint).multiplyScalar(air.g*1.1),.30)
 if(o.kind==='winter')air.multiplyScalar(.70)
 // The hills turn with the door, and come before everything that shines in the air of the barn.
 const land=backdrop(wood,o,air,low),lm=land.material as T.ShaderMaterial;lm.vertexShader=lm.vertexShader.replace('position*200.','mat3(modelMatrix)*position*200.')
 Object.assign(lm,{transparent:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});root.add(land)
 const light={sun:{value:o.sun},key:{value:V(...rig.tint).multiplyScalar(rig.sun/PI)},soft:{value:V(.92,1,1.10).multiplyScalar(rig.sky/PI)},air:{value:air},haze:{value:rig.haze},low_:{value:o.mist}}
 const far=`uniform vec3 sun,key,soft,air;uniform float haze,low_;varying vec3 on;
  vec3 through(vec3 c,vec3 p,vec3 eye){vec3 d=p-eye;float l=length(d),w=1.-exp(-pow(haze*l*1.6,1.2)-low_*l*.010*exp(-max(0.,p.y)*.5)),s=pow(max(0.,dot(d/l,sun)),6.);return mix(c,air*(1.+.55*s),w);}`
 const eye={value:V()}
 // --- the ground
 const ground=new T.ShaderMaterial({uniforms:{...light,eye,trail:{value:trail},trailN:{value:trailN},meadow:{value:meadow},sand:{value:sand},wet:{value:Math.max(o.wet*.9,o.mist*.38)},cold:{value:o.cold}},
  vertexShader:'varying vec3 on;void main(){on=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 eye;uniform sampler2D trail,trailN,meadow,sand;uniform float wet,cold;${far}
   float h_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1,0)),f.x),mix(h_(i+vec2(0,1)),h_(i+vec2(1,1)),f.x),f.y);}
   vec3 of(sampler2D m,vec2 p){return pow(texture2D(m,p).rgb,vec3(2.2));}
   // What the rails keep the sun off: from here towards it, does one meet a post or a rail?
   float rail_(float y,float s,float w){vec3 d=abs(vec3(y)-vec3(.42,.78,1.14));float r=min(d.x,min(d.y,d.z));float post=abs(fract(s/${track.post.toFixed(2)}+.5)-.5)*${track.post.toFixed(2)};return max(1.-smoothstep(.058-w,.058+w,r),(1.-smoothstep(.07-w,.07+w,post))*step(y,1.34))*step(0.,y)*step(y,1.40);}
   float shade_(vec3 p){
    float s=0.,z,t;
    float x1=mix(3.4,3.0,clamp((-p.z-3.2)/17.8,0.,1.));t=(x1-p.x)/(abs(sun.x)<.02?.02:sun.x);z=p.z+t*sun.z;if(t>0.&&z<-3.2&&z>${track.ring.toFixed(1)})s=max(s,rail_(p.y+t*sun.y,z+3.2,.012+.006*t));
    x1=mix(-3.6,-2.2,clamp((-p.z-9.)/12.,0.,1.));t=(x1-p.x)/(abs(sun.x)<.02?.02:sun.x);z=p.z+t*sun.z;if(t>0.&&z<-9.&&z>${track.ring.toFixed(1)})s=max(s,rail_(p.y+t*sun.y,z+9.,.012+.006*t));
    t=(${track.ring.toFixed(1)}-p.z)/min(-.05,sun.z);z=p.x+t*sun.x;if(t>0.&&(z>3.||z<-2.2))s=max(s,rail_(p.y+t*sun.y,z-3.,.012+.006*t));
    return s;}
   void main(){
    vec2 p=on.xz,q=p*mat2(.8,-.6,.6,.8);float g=n_(p*.9)*.5+n_(p*3.1)*.3+n_(p*11.)*.2,f=n_(p*47.);
    // Two ruts of a cart in the gravel, grass between them farther out, and grass beside it.
    float x=abs(p.x+.35*sin(p.y*.16)),away=-p.y,edge=${track.half.toFixed(2)}+2.6*exp(-away*.42)+.9*(g-.5)+.35*(f-.5);
    float grass=smoothstep(-.10,.22,x-edge),mid=.55*smoothstep(4.,11.,away)*smoothstep(.42,.1,x+.35*(f-.5))*smoothstep(.42,.6,g+.1);grass=max(grass,mid);
    float school=smoothstep(-.25,.3,-p.y+${track.ring.toFixed(1)}+.5*(g-.5))*(1.-smoothstep(0.,.5,-p.y+${track.far.toFixed(1)}));grass*=1.-school;
    vec3 stone=mix(of(trail,p*.52),of(trail,q*.31+.4),smoothstep(.35,.65,g))*vec3(.62,.70,.80)*(.60+.75*g)*(.8+.5*f),
     green=mix(of(meadow,p*.40),of(meadow,q*.27+.3),smoothstep(.35,.65,g))*mix(vec3(.86,.80,.92),vec3(1.1,.95,.75),cold)*(.45+1.0*n_(p*.23)*g*1.6)*(.75+.5*f),
     bed=mix(of(sand,p*.23),of(sand,q*.17),.5)*vec3(.80,.72,.62);
    vec3 c=mix(mix(stone,bed,school),green,grass);float damp=wet*(1.-.6*grass);c*=1.-.45*damp;
    // Low sun over stones and hoof prints.
    vec2 b=(texture2D(trailN,p*.52).xy-.5)*2.;vec3 n=normalize(vec3(b.x*1.3+.5*(f-.5)*grass,1.,-b.y*1.3+.5*(g-.5)));float clear=1.-.92*shade_(vec3(p.x,0.,p.y)+vec3(.05*(f-.5),0.,.12*(g-.5))*grass),shine=max(0.,dot(n,sun))*clear;
    vec3 v=normalize(eye-on),half_=normalize(v+sun);float polish=pow(max(0.,dot(n,half_)),mix(18.,90.,damp))*(.03+.5*damp)*pow(1.-max(0.,v.y),3.);
    // Grass lets the sun through when it stands behind.
    polish*=clear;float dew=grass*step(.985,h_(floor(p*(70.))))*pow(max(0.,dot(-v,normalize(vec3(sun.x,0.,sun.z)))),4.)*clear*smoothstep(26.,3.,length(eye-on));
    float leaf=clear*grass*(.35+.65*pow(max(0.,dot(-v,normalize(vec3(sun.x,0.,sun.z)))),3.));
    gl_FragColor=vec4(through(c*(key*(shine+.55*leaf*sun.y+.18*leaf)+soft)+key*(polish+dew*wet*2.2)+air*damp*.10*pow(1.-max(0.,v.y),4.),on,eye),1.);
   }`})
 const plane=new T.PlaneGeometry(240,240);plane.rotateX(-PI/2);plane.translate(0,-.006,-119.7);const floor=new T.Mesh(plane,ground);floor.frustumCulled=false;floor.name='Ground at the door';root.add(floor)
 // --- post and rail: along the track, and round the ring with its gate open
 const bits:T.BufferGeometry[]=[],q=rand(77),beam=(a:T.Vector3,b:T.Vector3,w:number,d:number)=>{const l=a.distanceTo(b)+.10,g=new T.CylinderGeometry(.5,.56,l,7,Math.ceil(l*2));g.rotateX(PI/2);g.rotateZ(q()*3);const c=g.attributes.position,turn=q()*9;for(let i=0;i<c.count;i++){const z=c.getZ(i),k=1+.16*sin(z*2.1+turn)+.08*sin(z*5.3+2*turn);c.setXY(i,c.getX(i)*w*k+.018*sin(z*1.7+turn),c.getY(i)*d*k+.014*cos(z*2.3+turn))}g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,0,1),V().subVectors(b,a).normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);bits.push(g)}
 const row=(a:[number,number],b:[number,number])=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/track.post)),p=(i:number)=>V(mix(a[0],b[0],i/n),0,mix(a[1],b[1],i/n)),tops:number[]=[];for(let i=0;i<=n;i++){const at_=p(i),t=1.32+.09*(q()-.5);tops.push(t);beam(at_.clone().setY(-.2),at_.clone().setY(t).add(V(.03*(q()-.5),0,.03*(q()-.5))),.15,.14);if(i<n)for(const y of [.42,.78,1.14])beam(p(i).setY(y+.05*(q()-.5)),p(i+1).setY(y+.05*(q()-.5)),.085,.115)}}
 row([3.4,-3.2],[3.0,track.ring]);row([-3.6,-9],[-2.2,track.ring]);row([3.0,track.ring],[46,track.ring]);row([-2.2,track.ring],[-30,track.ring]);row([46,track.ring],[46,-95]);row([-30,track.ring],[-30,-95]);row([-30,-95],[46,-95])
 const rails=mergeGeometries(bits);for(const g of bits)g.dispose()
 const timber=new T.ShaderMaterial({uniforms:{...light,eye},vertexShader:'varying vec3 on,out_;void main(){on=position;out_=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 out_;uniform vec3 eye;${far}
   float h_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1,0)),f.x),mix(h_(i+vec2(0,1)),h_(i+vec2(1,1)),f.x),f.y);}
   void main(){vec3 n=normalize(out_);float g=n_(vec2(on.x+on.z,on.y*14.)*vec2(1.1,3.))*.6+n_(vec2((on.x+on.z)*9.,on.y*90.))*.4;vec3 c=mix(vec3(.13,.105,.080),vec3(.34,.30,.25),g);gl_FragColor=vec4(through(c*(key*max(0.,dot(n,sun))+soft*(.55+.45*n.y)),on,eye),1.);}`})
 const fence=new T.Mesh(rails,timber);fence.frustumCulled=false;fence.name='Rail at the door';root.add(fence)
 // --- what lights a horse out there
 const small=skyProbe(plate,{...rig,pale:.6},toSun,{ground:[.10,.085,.065],total:rig.sun*o.sun.y+rig.sky,stands:(x,z)=>(x*at.u.x+z*at.u.z<0?28:8)*PI/180,crowd:[.045,.045,.040]}),probe=diffuseProbe(small,1),big=wider(small,4)
 const pm=new T.PMREMGenerator(r),around=pm.fromEquirectangular(big);pm.dispose();small.dispose();big.dispose()
 const p=V()
 return {
  root,dome,toSun,air,sh:probe.sh.coefficients,around:around.texture,rig,
  step(from:T.Vector3){dome.position.copy(from);eye.value.copy(root.worldToLocal(p.copy(from)))},
  dispose(){world.remove(root,dome);dome.geometry.dispose();(dome.material as T.Material).dispose();land.geometry.dispose();lm.dispose();plane.dispose();ground.dispose();rails.dispose();timber.dispose();around.dispose()}
 }
}
// The light of the sky is worked out small. The barn has the light of a large
// photograph, and both have to be of one size, or every coat is built anew.
function wider(t:T.DataTexture,k:number){
 const {data,width,height}=t.image as unknown as {data:Uint16Array,width:number,height:number},out=new Float32Array(4*width*height*k*k)
 for(let j=0;j<height*k;j++)for(let i=0;i<width*k;i++){const a=4*(Math.floor(j/k)*width+Math.floor(i/k)),b=4*(j*width*k+i);for(let c=0;c<4;c++)out[b+c]=T.DataUtils.fromHalfFloat(data[a+c])}
 return equirect(out,width*k,height*k,'Sky at the door, large')
}

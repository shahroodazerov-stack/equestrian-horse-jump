// The pair at home. A real hay barn, photographed in every direction, is laid
// back onto the walls it was taken from, so the camera can walk round the
// horse in it. The same photograph lights the coat. Everything here is made
// when the stable opens and let go when it closes.
import * as T from 'three'
import {broadcast,subject,type Shot} from './broadcast'
import {pair} from './pair'
import {loadRiders} from './rider'
import {thrifty,economy} from './lite'
import {clip,separate,withDetail} from './mesh'
import {windowShade,shareSun,paneRadius} from './sun-shadow'
import {moods} from './light/moods'
import {shareDiffuse,diffuseProbe} from './photo-sky'
import type {Look} from './wardrobe'
import {buildOf} from './horse/build'
import {styleOf} from './horse/style-table'
import {mountOf,type HorseRecord} from '../content/horse'

export type Part='pair'|'head'|'face'|'mane'|'body'|'legs'|'tail'|'saddle'|'bridle'|'chest'|'boots'|'rider'|'coat'|'breeches'|'helmet'
const {PI,sin,cos,atan2,hypot}=Math,rad=PI/180
// The barn as measured from the panorama: where its long axis points, how far
// each wall is from the tripod, how high the eaves and the ridge stand.
const eye0=1.62,axis=114.2*rad,room={gable:7.8,far:13.9,window:6.75,near:5.6,eaves:2.15,ridge:6.9,crown:-.3}
const heading=236*rad
// Where the lens looks, in metres ahead, above and to the right, then its
// bearing from the nose, its height angle, distance and field of view.
type View={at:[number,number,number],on?:'head'|'face'|'torso',turn:number,rise:number,far:number,fov:number,open:number}
const views:Record<Part,View>={
 pair:{at:[.16,1.32,0],turn:58,rise:2.5,far:6.1,fov:31,open:.030},
 head:{at:[1.20,1.76,0],on:'head',turn:52,rise:2,far:2.25,fov:30,open:.018},
 face:{at:[1.24,1.74,0],on:'head',turn:16,rise:4,far:2.2,fov:29,open:.018},
 mane:{at:[.86,1.76,0],on:'head',turn:96,rise:8,far:2.5,fov:32,open:.016},
 body:{at:[-.02,1.26,0],turn:92,rise:2,far:5.2,fov:31,open:.030},
 legs:{at:[-.08,.48,0],turn:66,rise:2.5,far:3.7,fov:30,open:.022},
 tail:{at:[-.95,1.08,0],turn:148,rise:4,far:3.6,fov:31,open:.022},
 saddle:{at:[.06,1.42,.1],turn:94,rise:7,far:2.7,fov:32,open:.018},
 bridle:{at:[1.24,1.74,0],on:'head',turn:62,rise:2,far:1.65,fov:30,open:.013},
 chest:{at:[.72,1.30,0],turn:38,rise:2,far:2.5,fov:31,open:.016},
 boots:{at:[.02,.36,0],turn:74,rise:5,far:3.1,fov:29,open:.018},
 rider:{at:[0,-.42,0],on:'face',turn:46,rise:1,far:3.3,fov:30,open:.020},
 coat:{at:[0,-.42,0],on:'face',turn:34,rise:2,far:1.9,fov:30,open:.013},
 breeches:{at:[.12,1.42,.2],turn:78,rise:3,far:2.8,fov:31,open:.016},
 helmet:{at:[0,.02,0],on:'face',turn:42,rise:2,far:1.25,fov:27,open:.010}
}

const decode=`vec3 light(vec4 s){vec3 k=pow(s.rgb,vec3(2.2));return k/max(vec3(.0085),1.-k);}`
const lookup=`
 uniform sampler2D plate;uniform vec3 tripod,toneAt,paneAt,lampTone;uniform vec4 lampAt;
 ${decode}
 // The hour. The photograph was taken at noon. What is brighter than any wall
 // is a window and has the colour of the sky, everything else that of the light
 // that comes in. A lamp shines on what is near it.
 vec3 lit(vec3 s,vec3 at){
  float bright=dot(s,vec3(.2126,.7152,.0722)),pane=smoothstep(2.2,7.,bright);s=mix(s,vec3(bright),pane*clamp(1.-paneAt.g,0.,1.));vec3 d=lampAt.xyz-at;
  // The shade keeps its light from the roof.
  float fall=lampAt.w*smoothstep(-.12,.42,d.y/length(d))/(1.+.60*dot(d,d));
  return s*(mix(toneAt,paneAt,pane)+(1.-pane)*fall*lampTone);}
 vec3 seen(vec3 at){
  vec3 d=normalize(at-tripod);vec2 uv=vec2(atan(d.z,d.x)*.15915494,.5+asin(clamp(d.y,-1.,1.))*.31830989);
  // Behind the seam of the picture the derivative jumps. Take the smaller.
  float a=fract(uv.x),b=fract(uv.x+.5)-.5;vec2 dx=vec2(dFdx(a),dFdx(uv.y)),dy=vec2(dFdy(a),dFdy(uv.y));
  float ex=dFdx(b),ey=dFdy(b);if(abs(ex)<abs(dx.x))dx.x=ex;if(abs(ey)<abs(dy.x))dy.x=ey;
  return light(textureGrad(plate,vec2(a,uv.y),dx,dy));}
`
let plate:Promise<T.Texture>|undefined
// Unpacks the barn while nobody waits for it.
export const unpack=(most:number,low:boolean)=>photograph(Math.min(most,low?4096:6144)).then(()=>{})
function photograph(limit:number){
 return plate??=(async()=>{
  const img=new Image();img.src='./stable/loft.webp';await img.decode()
  let source:HTMLImageElement|HTMLCanvasElement=img
  if(limit<img.width){
   source=document.createElement('canvas');source.width=limit;source.height=limit/2
   source.getContext('2d')!.drawImage(img,0,0,limit,limit/2)
  }
  const t=new T.Texture(source);t.wrapS=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true
  return t
 })()
}
function shell(material:T.Material,floor:T.Material){
 const set=new T.Group(),u=new T.Vector3(cos(axis),0,sin(axis)),v=new T.Vector3(-sin(axis),0,cos(axis))
 const at=(a:number,y:number,b:number)=>new T.Vector3().addScaledVector(u,a).addScaledVector(v,b).setY(y)
 const {gable:g,far,window:w,near:n,eaves:e,ridge:r,crown:c}=room
 // Every surface faces inwards and is cut finely enough to bend with the lens.
 const face=(...p:T.Vector3[])=>{
  const geo=new T.BufferGeometry().setFromPoints(p),idx:number[]=[]
  for(let i=2;i<p.length;i++)idx.push(0,i-1,i)
  const centre=p.reduce((s,q)=>s.add(q),new T.Vector3()).divideScalar(p.length),out=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0]))
  if(out.dot(centre.sub(new T.Vector3(-2*u.x,eye0,-2*u.z)))>0)idx.reverse()
  geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere()
  return new T.Mesh(geo,material)
 }
 set.add(face(at(g,0,-n),at(g,0,w),at(g,e,w),at(g,r,c),at(g,e,-n)),face(at(-far,0,-n),at(-far,0,w),at(-far,e,w),at(-far,r,c),at(-far,e,-n)),
  face(at(g,0,w),at(-far,0,w),at(-far,e,w),at(g,e,w)),face(at(g,0,-n),at(-far,0,-n),at(-far,e,-n),at(g,e,-n)),
  face(at(g,e,w),at(-far,e,w),at(-far,r,c),at(g,r,c)),face(at(g,e,-n),at(-far,e,-n),at(-far,r,c),at(g,r,c)))
 const ground=face(at(g,0,-n),at(g,0,w),at(-far,0,w),at(-far,0,-n));ground.material=floor;ground.receiveShadow=true
 set.add(ground)
 return set
}
// Factors on the light of the photograph: the walls, the windows, what comes from
// all sides, the sun, then how far the sun has gone round in degrees and how high
// it stands, and how bright the lamp is.
type Three=[number,number,number]
// `aisle` is the same light at the door of a box: it comes down the aisle and is
// aimed at the head over the door. Its bearing and height in degrees, and how much
// of it is sun that falls in patches (web/sun-shadow.ts). `film` puts a camera there
// that opens the shade, as at a show, and makes the sun two and a half times as
// strong beside what comes from all sides.
export type Daylight={tone:Three,pane:Three,around:Three,sun:Three,from:[turned:number,high:number],lamp:number,aisle?:Three,film?:boolean}
// Where a head over the door is, in the world.
const overDoor=[-.28,1.45,-1.25] as const
export type Set=Awaited<ReturnType<typeof stableSet>>
export async function stableSet(r:T.WebGLRenderer,models:{full:T.Object3D,light?:T.Object3D},still:Float32Array,quality:{low:boolean,rich:boolean,software:boolean}){
 // The menu opens before the riders are there, and somebody always belongs to the horse.
 await loadRiders()
 const {low,rich,software}=quality
 const map=await photograph(Math.min(r.capabilities.maxTextureSize,low?4096:6144))
 let unpane=windowShade(low);shareDiffuse();shareSun()
 const world=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.05,60),tripod=new T.Vector3(0,eye0,0)
 const picture=broadcast(r,rich,low,!(software&&low))
 // The photograph lights the pair. The windows are so bright that they are
 // capped here and given back as one lamp that can cast a shadow. A white
 // sheet opposite them, as any photographer would hang one, returns their
 // light to the side the camera sees.
 const sky=new T.WebGLRenderTarget(1024,512,{type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace,mapping:T.EquirectangularReflectionMapping as unknown as undefined} as T.RenderTargetOptions)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,uniforms:{plate:{value:map}},vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 at;uniform sampler2D plate;${decode}void main(){vec3 s=vec3(0.);for(int i=0;i<16;i++){vec2 q=at+(vec2(i%4,i/4)-1.5)/vec2(4096.,2048.),o=vec2(.5,0.);s+=.5*min(light(textureLod(plate,q+o,1.)),vec3(26.,23.,20.))+.52*min(light(textureLod(plate,q,2.)),vec3(16.,15.,14.));}s/=16.;gl_FragColor=vec4(mix(vec3(dot(s,vec3(.2126,.7152,.0722))),s,.50),1.);}`}))
 const flat=new T.OrthographicCamera(-1,1,1,-1,0,1),was=r.getRenderTarget();quad.frustumCulled=false
 r.setRenderTarget(sky);r.render(quad,flat)
 // The same picture, small, gives the soft light from all sides.
 const dim_=new T.WebGLRenderTarget(128,64,{type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace}),dots=new Uint16Array(4*128*64)
 r.setRenderTarget(dim_);r.render(quad,flat);r.readRenderTargetPixels(dim_,0,0,128,64,dots);r.setRenderTarget(was);dim_.dispose()
 const lift=.62,probe=diffuseProbe({image:{data:dots,width:128,height:64}} as unknown as T.DataTexture,lift)
 world.add(probe)
 sky.texture.mapping=T.EquirectangularReflectionMapping
 const pm=new T.PMREMGenerator(r),light=pm.fromEquirectangular(sky.texture);pm.dispose();sky.dispose();quad.geometry.dispose();quad.material.dispose()
 world.environment=light.texture;world.environmentIntensity=lift
 world.userData.exposure=1.06;world.userData.studio=true;world.userData.ambient=lift*.2821*probe.sh.coefficients[0].dot(new T.Vector3(.2126,.7152,.0722));world.userData.occlusionReach=1.25
 const sun=new T.DirectionalLight(new T.Color(1.03,1,.93),3.5)
 const toWindow=212*rad;sun.position.set(cos(toWindow)*9,5.6,sin(toWindow)*9);sun.target.position.set(0,1,0)
 sun.castShadow=true;sun.shadow.mapSize.setScalar(low?1024:2048);Object.assign(sun.shadow.camera,{left:-2.3,right:2.3,top:2.4,bottom:-2.4,near:3,far:18})
 // The window is about two metres wide and nine away.
 sun.shadow.normalBias=.012;sun.shadow.bias=-.0004;const lamp_=15*.24/4.6;sun.shadow.radius=paneRadius(lamp_)
 // The barn steps back a little so that the horse stands out.
 const dim='.60'
 // The way out of the barn, off until the yard opens it: how far its wall is,
 // where the middle of it lies along the wall, half its width, its height. Then
 // the direction of the sun outside and how bright its patch on the floor is.
 const way={gateAt:{value:new T.Vector4(room.gable,0,0,0)},beamAt:{value:new T.Vector4(0,1,0,0)}},out={OUT_X:cos(axis).toFixed(6),OUT_Z:sin(axis).toFixed(6),OUT:'OUT_X,OUT_Z'}
 const hour={toneAt:{value:new T.Vector3(1,1,1)},paneAt:{value:new T.Vector3(1,1,1)},lampAt:{value:new T.Vector4(0,3,0,0)},lampTone:{value:new T.Vector3(1,.64,.32)},hush:{value:0}}
 const uniforms={plate:{value:map},tripod:{value:tripod},...way,...hour}
 const walls=new T.ShaderMaterial({uniforms,vertexShader:'varying vec3 at;void main(){vec4 p=modelMatrix*vec4(position,1.);at=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`varying vec3 at;uniform vec4 gateAt;uniform float hush;${lookup}
   // The roof as an eye sees it that looks at something an arm's length away: posts and laths run into one another.
   vec3 dim_(vec3 at){
    vec3 d=normalize(at-tripod);vec2 uv=vec2(atan(d.z,d.x)*.15915494,.5+asin(clamp(d.y,-1.,1.))*.31830989);float wide=1./max(.2,length(d.xz));vec3 sum=vec3(0.);
    for(int i=0;i<12;i++){float k=float(i),a=k*2.39996,r=.0017*sqrt(k+.5);sum+=min(light(textureLod(plate,uv+r*vec2(cos(a)*wide*.5,sin(a)),3.2)),vec3(3.));}
    return sum/12.;}
   void main(){
    // The way out is cut into the gable. Without one the opening has no width.
    vec2 g=vec2(dot(at.xz,vec2(OUT)),dot(at.xz,vec2(-OUT_Z,OUT_X)));
    if(gateAt.z>0.&&g.x>gateAt.x-.05&&abs(g.y-gateAt.y)<gateAt.z&&at.y<gateAt.w)discard;
    vec3 is=seen(at);float high=hush*smoothstep(1.75,2.75,at.y);
    // What stands over and behind him is darker and cooler than he is, or it takes the eye off his neck.
    if(high>0.){is=mix(is,dim_(at),min(1.,1.4*high));is=mix(is,vec3(dot(is,vec3(.2126,.7152,.0722)))*vec3(.95,1.,1.06),.40*high)*mix(1.,.50,high);}
    gl_FragColor=vec4(lit(is,at)*DIM,1.);
   }`,defines:{DIM:dim,...out}})
 // The floor keeps its photographed light and only gives up what the pair hides.
 const floor=new T.ShaderMaterial({lights:true,uniforms:{...T.UniformsUtils.merge([T.UniformsLib.lights]),...uniforms},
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
  fragmentShader:`varying vec3 at;uniform vec4 underAt,gateAt,beamAt;uniform vec3 feetAt[4];
   #include <common>
   #include <packing>
   #include <lights_pars_begin>
   #include <shadowmap_pars_fragment>
   #include <shadowmask_pars_fragment>
   ${lookup}
   void main(){
    // Four feet and a belly keep the windows off the ground between them.
    vec2 q=mat2(underAt.z,underAt.w,-underAt.w,underAt.z)*(at.xz-underAt.xy),b=q*vec2(.80,1.75);float under=exp(-dot(b,b)),foot=0.;
    for(int i=0;i<4;i++){vec2 d=(q-feetAt[i].xy)*vec2(9.,11.);foot=max(foot,exp(-dot(d,d))*feetAt[i].z);}
    // Sun through the open door. Its edges grow soft on the way in.
    float sun=0.,glow=0.;
    if(beamAt.w>0.){
     vec2 g=vec2(dot(at.xz,vec2(OUT)),dot(at.xz,vec2(-OUT_Z,OUT_X))),d=vec2(dot(beamAt.xz,vec2(OUT)),dot(beamAt.xz,vec2(-OUT_Z,OUT_X)));
     float t=(gateAt.x-g.x)/max(d.x,.05),e=.012+.020*t,y=t*beamAt.y;
     sun=smoothstep(-e,e,gateAt.z-abs(g.y+t*d.y-gateAt.y))*smoothstep(-e,e,gateAt.w-y)*beamAt.w;
     glow=.9*min(beamAt.w,1.9)*exp(-.16*dot(g-vec2(gateAt.x,gateAt.y),g-vec2(gateAt.x,gateAt.y)));
    }
    gl_FragColor=vec4(lit(seen(at),at)*DIM*((mix(.30,1.,getShadowMask())+glow)*(1.-.46*under)+vec3(1.10,.96,.76)*sun*mix(.05,1.,getShadowMask()))*(1.-.62*foot),1.);
   }`,defines:{DIM:dim,...out}})
 // Where the horse stands on the photographed floor, and its four feet. The
 // yard moves them when it leads a horse through the barn.
 const stood={underAt:{value:new T.Vector4(0,0,cos(heading),-sin(heading))},feetAt:{value:[[.72,-.167],[.72,.167],[-.70,-.167],[-.70,.167]].map(([x,z])=>new T.Vector3(x,z,1))}}
 Object.assign(floor.uniforms,stood)
 // A lamp that is switched off sets these shaders apart from those of a venue
 // with the same lights, which must not carry the filter of the window.
 const barn=shell(walls,floor),mark=new T.PointLight(0,0);barn.name='Barn';world.add(barn,sun,sun.target,mark)
 // The light of another hour. Nothing is built again and no shader changes.
 const noon={sh:probe.sh.coefficients.map(c=>c.clone()),sun:sun.color.clone(),at:sun.position.clone(),env:world.environmentIntensity,ambient:world.userData.ambient as number}
 function shine(k?:Daylight,door=false){
  const {from,lamp,...of}=k??{tone:[1,1,1],pane:[1,1,1],around:[1,1,1],sun:[1,1,1],from:[0,1],lamp:0} as Daylight
  // Lime wash, old boards and the photograph are warm by themselves, and the sky
  // that comes in is not. The camera stays neutral.
  const cool=(v:Three):Three=>k?.film?[v[0]*.97,v[1],v[2]*1.05]:v,tone=cool(of.tone),pane=cool(of.pane),around=cool(of.around),beam=cool(of.sun),grey=.2126*around[0]+.7152*around[1]+.0722*around[2]
  hour.hush.value=0;hour.toneAt.value.set(...tone);hour.paneAt.value.set(...pane)
  probe.sh.coefficients.forEach((c,i)=>c.set(noon.sh[i].x*around[0],noon.sh[i].y*around[1],noon.sh[i].z*around[2]))
  world.environmentIntensity=noon.env*grey;world.userData.ambient=noon.ambient*grey
  const strong=k?.film?2.5:1;sun.color.setRGB(noon.sun.r*beam[0],noon.sun.g*beam[1],noon.sun.b*beam[2]).multiplyScalar(strong);sun.position.copy(noon.at).applyAxisAngle(new T.Vector3(0,1,0),-from[0]*rad);sun.position.y=noon.at.y*from[1]
  sun.target.position.set(0,1,0);sun.shadow.radius=paneRadius(lamp_)
  if(door&&k?.aisle){
   const [bearing,high,share]=k.aisle;sun.target.position.set(...overDoor);sun.shadow.radius=paneRadius(lamp_,share)
   sun.position.setFromSphericalCoords(10.6,(90-high)*rad,(90-bearing)*rad).add(sun.target.position)
  }
  world.userData.mood=k?.film?moods.barn:undefined
  hour.lampAt.value.w=1.7*lamp;mark.color.fromArray(k?.film?[.97,.74,.49]:[1,.62,.30]);mark.intensity=lamp*(k?.film?19:13)
 }
 // Where the lamp hangs, in the world.
 const hangLamp=(at:T.Vector3)=>{mark.position.copy(at);hour.lampAt.value.set(at.x,at.y,at.z,hour.lampAt.value.w)}
 let actor:ReturnType<typeof pair>|undefined
 const held=new AbortController()
 function release(old:{root:T.Object3D}){
  world.remove(old.root)
  const body=[models.full,models.light].map(m=>(m?.getObjectByName('Thalia') as T.Mesh|undefined)?.geometry)
  old.root.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   if(o instanceof T.SkinnedMesh)o.skeleton.dispose()
   // Fitted parts are shared with the ride. Only what was made here goes.
   if(!body.includes(o.geometry)&&(!o.geometry.userData.part||o.geometry.userData.own))o.geometry.dispose()
   for(const m of [o.material].flat() as T.Material[])if(!m.userData.kept)m.dispose()
  })
 }
 // A horse of the career is led in with its record: then it has its own body and
 // stands in its own manner.
 function wear(look:Look,mode=0,record?:HorseRecord){
  const last=actor
  actor=withDetail(low,()=>pair(low&&models.light?models.light:models.full,look.mount%3,mode,low,undefined,false,record?{...look,build:buildOf(record)}:look))
  if(record)Object.assign(actor.way,{seed:record.id,ease:1,manner:styleOf(mountOf(record),record.id)})
  separate(actor.root);thrifty(actor.root);subject(actor.root);world.add(actor.root)
  // Draw once with both before letting go, so that no shader is thrown away
  // that the new pair is about to use.
  if(last){last.root.visible=false;retired.push(last)}
 }
 const retired:NonNullable<typeof actor>[]=[]
 const s=still.slice();s[1]=s[2]=0;s[3]=PI/2+heading;s[4]=0;s[33]=0
 // One spring for each number that places the lens.
 const now={x:0,y:0,z:0,turn:0,rise:0,far:0,fov:0,open:0},goal={...now},pace={...now},keys=Object.keys(now) as (keyof typeof now)[]
 let part:Part='pair',turned=0,lifted=0,nearer=1,fresh=true,inset=0,drop=0,since=0
 const p=new T.Vector3(),target=new T.Vector3()
 function anchor(v:View){
  p.set(...v.at)
  if(!actor)return p
  if(v.on==='head')p.applyMatrix4(actor.head.matrix)
  else if(v.on==='face')p.add(actor.face.position)
  return p.applyQuaternion(actor.root.quaternion).add(actor.root.position)
 }
 function aim(dt:number,aspect:number){
  const v=views[part],a=anchor(v),tall=clip(1.35/aspect,1,2.1)
  goal.x=a.x;goal.y=a.y;goal.z=a.z;goal.turn=v.turn*rad+turned;goal.rise=clip(v.rise*rad+lifted,-3*rad,62*rad)
  goal.far=v.far*nearer*tall*(1+.55*inset);goal.fov=v.fov;goal.open=v.open
  // Critically damped, stepped finely so a slow frame lands in the same place.
  if(fresh){for(const k of keys){now[k]=goal[k];pace[k]=0}fresh=false}
  else for(let left=Math.min(dt,.25);left>0;left-=.008){
   const h=Math.min(left,.008)
   for(const k of keys){const w=7.4;pace[k]+=h*(w*w*(goal[k]-now[k])-2*w*pace[k]);now[k]+=h*pace[k]}
  }
  target.set(now.x,now.y,now.z)
  const bearing=heading+now.turn,flat=now.far*cos(now.rise)
  camera.position.set(now.x+flat*cos(bearing),Math.max(.22,now.y+now.far*sin(now.rise)),now.z+flat*sin(bearing))
  camera.fov=now.fov;camera.aspect=aspect;camera.lookAt(target)
 }
 return {
  world,camera,stood,picture,sun,heading,way,shine,hangLamp,
  // How far roof and rafters step back behind whoever stands before you, 0 to 1. The next hour takes it away.
  hush(x:number){hour.hush.value=x},out:{axis,wall:room.gable},
  get actor(){return actor},
  release,
  wear,
  look(next:Part,cut=false){part=next;turned=lifted=0;nearer=1;if(cut)fresh=true},
  get part(){return part},
  turn(x:number,y:number){turned+=x;lifted=clip(lifted+y,-3*rad-views[part].rise*rad,62*rad-views[part].rise*rad)},
  zoom(k:number){nearer=clip(nearer*k,.42,1.45)},
  // The share of the picture that the page covers on the left or below.
  margin(left:number,below:number){inset=left;drop=below},
  draw(time:number,dt:number,width:number,height:number,calm=false,shot:Partial<Shot>={}){
   if(!actor)return
   since+=dt
   actor.pose(s,calm?2.1:time,0,Infinity,false,1,0,{head:calm?0:.10*sin(time*.23)*sin(time*.61),eye:0})
   actor.root.updateMatrixWorld()
   aim(dt,width/height)
   if(inset||drop)camera.setViewOffset(width,height,-width*inset*.5,height*drop*.5,width,height);else camera.clearViewOffset()
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
   const cut=retired.length>0,brief=economy(low)
   try{picture(world,camera,{focus:camera.position.distanceTo(target),aperture:now.open,pair:actor.root,...shot,...(cut?{cut:true}:{})})}
   finally{economy(brief)}
   for(const old of retired.splice(0))release(old)
  },
  // Still on the way to where it was sent, or the pair has just changed.
  get moving(){return retired.length>0||keys.some(k=>Math.abs(now[k]-goal[k])>.0015)},
  // While an arena is made ready beside it the light through its windows is out of the shared shaders.
  sleep(){unpane()},wake(){unpane();unpane=windowShade(low)},
  // Compile everything the picture needs before it is shown.
  async ready(){
   aim(0,innerWidth/innerHeight);camera.updateProjectionMatrix()
   const room_=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType}),was=r.getRenderTarget()
   r.setRenderTarget(room_);r.compile(world,camera);r.setRenderTarget(was);room_.dispose()
   // compileAsync asks every material, and one that is let go in the meantime
   // makes it fail for good. The programs themselves can always be asked.
   const late=performance.now()+20000,done=()=>(r.info.programs??[]).every(p=>(p as unknown as {isReady?():boolean}).isReady?.()??true)
   while(!done()&&performance.now()<late)await new Promise(go=>setTimeout(go,10))
  },
  // Drag, pinch, wheel and keys walk round the horse.
  hold(canvas:HTMLCanvasElement){
   const on={signal:held.signal},at=new Map<number,[number,number]>(),gap=()=>{const [a,b]=[...at.values()];return hypot(a[0]-b[0],a[1]-b[1])}
   canvas.style.cursor='grab'
   canvas.addEventListener('pointerdown',e=>{at.set(e.pointerId,[e.clientX,e.clientY]);canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing'},on)
   canvas.addEventListener('pointermove',e=>{
    const last=at.get(e.pointerId);if(!last)return
    const wide=at.size===2?gap():0
    this.turn((e.clientX-last[0])*.0062/at.size,(e.clientY-last[1])*.0042/at.size)
    at.set(e.pointerId,[e.clientX,e.clientY]);if(wide)this.zoom(wide/Math.max(20,gap()))
   },on)
   canvas.addEventListener('lostpointercapture',e=>{at.delete(e.pointerId);if(!at.size)canvas.style.cursor='grab'},on)
   canvas.addEventListener('wheel',e=>{this.zoom(Math.exp(clip(e.deltaY,-120,120)*.0014))},{...on,passive:true})
   canvas.addEventListener('dblclick',()=>this.look(part),on)
   window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||(e.target as HTMLElement).matches?.('input,select'))return
    const k=({KeyA:[.16,0,1],KeyD:[-.16,0,1],KeyW:[0,.08,1],KeyS:[0,-.08,1],KeyE:[0,0,.9],KeyQ:[0,0,1.11]} as Record<string,number[]>)[e.code]
    if(k){this.turn(k[0],k[1]);this.zoom(k[2])}
   },on)
  },
  // The head on its own, for the pages that show a small picture of the horse.
  portrait(canvas:HTMLCanvasElement,width:number,height:number){
   this.look('head',true);inset=drop=0
   for(let i=software?1:8;i>0;i--)this.draw(2,0,width,height,true)
   const out=document.createElement('canvas');out.width=384;out.height=276
   const tall=Math.min(canvas.height,canvas.width*276/384),wide=tall*384/276
   out.getContext('2d')!.drawImage(canvas,(canvas.width-wide)/2,(canvas.height-tall)/2,wide,tall,0,0,384,276)
   return out.toDataURL('image/webp',.84)
  },
  dispose(){
   held.abort();unpane()
   for(const old of retired.splice(0))release(old)
   if(actor)release(actor)
   actor=undefined;picture.dispose();light.dispose();walls.dispose();floor.dispose();sun.shadow.dispose()
   barn.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()})
   void plate?.then(t=>t.dispose());plate=undefined
  }
 }
}

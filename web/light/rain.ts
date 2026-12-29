// Rain in the air, in a venue that has any. Three depths of streaks round the
// lens and, further off, grey sheets that drift across the ring with the gusts.
//
// It is drawn into the finished picture, after the frames have been gathered and
// the lens has blurred what lies behind. Before that the gathering would take a
// drop for noise and wipe out nine tenths of it, and the blur of a far stand
// would smear the drop in front of it. So the drops look up in the depth of the
// scene what stands before them, and work out their own blur.
//
// Where a drop is follows from the seed and the tick alone: a seek, a pause and a
// replay show the same rain.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {rand} from '../mesh'
import {landing} from './landing'
import {blown,conditionsOf,everFalls,steamAt,weather,weatherAt} from './conditions'

export type Lens={focus:number,strength:number,widest:number,calm:boolean}
export type Fall={
 falling:()=>boolean
 taste:T.Vector3
 glass:T.Vector4      // drops on the lens for the grade: how many, seconds, wind, and which lens
 draw:(r:T.WebGLRenderer,eye:T.PerspectiveCamera,to:T.WebGLRenderTarget,depth:T.Texture,lens:Lens)=>void
}
// How dense a streak is, how dense a sheet, and how long the shutter of a camera
// in poor light stays open. At sixty pictures a second a streak then nearly
// reaches the next one, and the rain flows without looking like scratches. A picture can try others: scene.userData.fall.taste.
const taste=[.25,.075,1/54]
// Boxes of drops that go along with the lens. Metres across, drops, and drops on Performance.
const boxes=[[5,2600,800],[13,8000,2400],[30,8000,1200]],sheets=30,sheetBox=120

// Trackside, Portrait, Footwork, Grandstand, Close-up and the crane stand out in the rain.
const wetLenses=[3,5,6,7,8,9]

const streak=`
 attribute vec4 luck;attribute vec2 kind;
 uniform vec4 blow;uniform vec3 wind,pace,lens,taste;uniform vec2 frame;uniform float base,calm;
 varying vec4 on;varying vec3 tell;varying float far;
 float smooth_(float a,float b,float x){return smoothstep(a,b,x);}
 void main(){
  gl_Position=vec4(2.,2.,2.,1.);on=vec4(0.);tell=vec3(0.);far=1.;
  float L=kind.x,rain=blow.w;
  vec3 ahead=-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
  if(kind.y<.5){
   // Few drops are large. A drizzle has only the small ones.
   float size=luck.w*luck.w*(.35+.65*rain),keep=smooth_(0.,.12,sqrt(rain)-fract(luck.w*97.));
   if(keep<=0.)return;
   float fall=4.2+5.*size;
   vec3 v=vec3(wind.x,-fall,wind.z)+(fract(luck.xzy*vec3(31.,53.,71.))-.5)*vec3(1.1,0.,1.1);
   vec3 mid=cameraPosition+ahead*L*.40,inside=mod(luck.xyz*L+vec3(blow.x,-fall*blow.z,blow.y)-mid+.5*L,L),p=mid-.5*L+inside;
   vec3 rim=min(inside,L-inside)/L;keep*=smooth_(0.,.10,min(rim.x,min(rim.y,rim.z)));
   // From where it was when the shutter opened to where it is when it closes, seen from a lens that moves as well.
   vec3 way=(v-pace)*taste.z*mix(1.,.5,calm);
   vec4 a=viewMatrix*vec4(p-.5*way,1.),b=viewMatrix*vec4(p+.5*way,1.);
   float z=-.5*(a.z+b.z);
   if(min(-a.z,-b.z)<.35)return;
   vec4 A=projectionMatrix*a,B=projectionMatrix*b;
   vec2 from=A.xy/A.w*.5*frame,to=B.xy/B.w*.5*frame,d=to-from;float l=length(d);d=l>.01?d/l:vec2(0.,1.);
   float wide=mix(.0016,.0042,size)*projectionMatrix[1][1]*.5*frame.y/z,soft=2.*min(abs(lens.y*(1./lens.x-1./z)),lens.z),w=sqrt(wide*wide+soft*soft+.55);
   vec2 at=mix(from-d*w*.5,to+d*w*.5,position.y)+vec2(-d.y,d.x)*position.x*w;
   gl_Position=vec4(at/frame*2.,0.,1.);
   on=vec4(position.xy,luck.w,0.);far=z;
   tell=vec3(keep*min(1.,taste.x*wide/w)*mix(.35,1.,smooth_(1.2,4.5,z))*smooth_(.35,1.3,z)*mix(1.,.55*smooth_(1.5,4.,z),calm),size,w/(l+w));
  }else{
   // A sheet of rain: a tall soft curtain that leans and travels with the wind.
   vec2 mid=cameraPosition.xz+normalize(ahead.xz+1e-4)*L*.40,inside=mod(luck.xy*L+blow.xy*1.15-mid+.5*L,L),p=mid-.5*L+inside;
   vec2 rim=min(inside,L-inside)/L;
   float wide=mix(12.,26.,luck.z),high=mix(11.,19.,luck.w),y=position.y*high;
   vec2 look=normalize(cameraPosition.xz-p+1e-4);
   vec3 w=vec3(p.x,base-.3+y,p.y)+vec3(-look.y,0.,look.x)*position.x*wide+vec3(wind.x,0.,wind.z)*-(y-high*.3)/7.;
   vec4 q=viewMatrix*vec4(w,1.);
   gl_Position=projectionMatrix*q;far=-q.z;
   // All of a sheet goes or none: with one corner sent away it became a black wedge in the sky. What lies behind the lens is cut by the card.
   float off=distance(cameraPosition.xz,p);
   if(off<12.){gl_Position=vec4(2.,2.,2.,1.);return;}
   gl_Position.z=0.;
   on=vec4(position.x,position.y,luck.w,1.);
   float gust=.55+.45*sin(luck.z*40.+blow.z*(.35+.3*luck.x));
   tell=vec3(smooth_(0.,.10,min(rim.x,rim.y))*gust*smooth_(12.,24.,off)*pow(rain,1.3)*taste.y,position.x*wide*2.6+luck.x*90.,y*.16+blow.z*1.25);
  }
 }`
const drop=`
 uniform sampler2D depthMap;uniform vec2 frame;uniform vec3 air,lamp;uniform vec4 clipZ;
 varying vec4 on;varying vec3 tell;varying float far;
 float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
 void main(){
  float behind=clipZ.x/(texture2D(depthMap,gl_FragCoord.xy/frame).x*2.-1.+clipZ.y);
  if(on.w<.5){
   float side=1.-on.x*on.x,end=smoothstep(0.,max(.22,tell.z),on.y)*smoothstep(1.,1.-max(.22,tell.z),on.y);
   float a=tell.x*side*side*end*smoothstep(0.,.10,behind-far);
   if(a<.004)discard;
   // Each drop shows the whole sky upside down, and one glint of the lamps.
   gl_FragColor=vec4(air*1.04+lamp*(.6+.8*tell.y),a);
  }else{
   float side=1.-on.x*on.x,a=tell.x*side*side*smoothstep(0.,.34,on.y)*smoothstep(1.,.55,on.y)*smoothstep(0.,7.,behind-far);
   a*=.62+.76*noise(vec2(tell.y,tell.z*3.))*(.6+.8*noise(vec2(tell.y*.31+9.,tell.z)));
   if(a<.003)discard;
   gl_FragColor=vec4(air*.8,a);
  }
 }`

export function rainfall(sc:T.Scene,c:Course,low:boolean,key:T.DirectionalLight){
 const w=conditionsOf(c)
 if(!everFalls(w))return
 const r=rand((w.seed^0x5a17)>>>0||1),counts=boxes.map(b=>b[low?2:1]),drops=counts.reduce((a,b)=>a+b,0),n=drops+(low?0:sheets)
 const luck=new Float32Array(n*4).map(()=>r()),kind=new Float32Array(n*2)
 let i=0;boxes.forEach(([size],k)=>{for(let j=0;j<counts[k];j++,i++)kind[2*i]=size})
 for(;i<n;i++){kind[2*i]=sheetBox;kind[2*i+1]=1}
 const g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2])
 g.setAttribute('luck',new T.InstancedBufferAttribute(luck,4));g.setAttribute('kind',new T.InstancedBufferAttribute(kind,2));g.instanceCount=n
 const u={blow:{value:new T.Vector4()},wind:{value:new T.Vector3()},pace:{value:new T.Vector3()},lens:{value:new T.Vector3(5,0,16)},frame:{value:new T.Vector2(1,1)},base:{value:0},steam:{value:0},calm:{value:0},taste:{value:new T.Vector3(...taste)},
  depthMap:{value:null as T.Texture|null},clipZ:{value:new T.Vector4()},air:{value:new T.Color()},lamp:{value:new T.Color()}}
 const m=new T.ShaderMaterial({name:'Rain in the air',uniforms:u,vertexShader:streak,fragmentShader:drop,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,
  // The alpha of the picture says where the pair is. Rain leaves it alone.
  blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.name='Rain in the air'
 const world=new T.Scene();world.add(o)
 const splashes=low?undefined:landing(w.seed,u,c.mode===2?[2.7,-1.4]:[2.6,-.12],c.mode===2?[]:c.g)
 if(splashes)world.add(splashes.mesh)
 const now=weather(),fog=sc.fog as T.FogExp2|null
 let drawn=false
 const fall:Fall={
  taste:u.taste.value,glass:new T.Vector4(),
  // The first picture stands behind the loading screen and draws it in any case, so that a shower to come has its shader.
  falling:()=>!drawn||now.rain>.004||u.steam.value>.01,
  draw(renderer,eye,to,depth,lens){
   const e=eye.projectionMatrix.elements
   drawn=true
   u.depthMap.value=depth;u.clipZ.value.set(e[14],e[10],0,0);u.frame.value.set(to.width,to.height)
   u.lens.value.set(lens.focus,lens.strength,lens.widest);u.calm.value=Number(lens.calm)
   const clears=renderer.autoClear
   renderer.autoClear=false
   try{renderer.setRenderTarget(to);renderer.render(world,eye)}finally{renderer.autoClear=clears}
  }
 }
 sc.userData.fall=fall
 return {update(s:Float32Array,cam:number){
  const t=s[0]/120,sin=Math.sin(w.wind[1]),cos=Math.cos(w.wind[1])
  weatherAt(w,t,now)
  const far=blown(w,t)
  u.blow.value.set(far*sin,-far*cos,t,now.rain)
  u.wind.value.set(now.gust*sin,0,-now.gust*cos)
  // Drops on the glass, never while somebody rides behind them. Each camera has
  // its own, so a cut brings a clean pattern.
  fall.glass.set(wetLenses.includes(cam)?.4*Math.min(1,Math.sqrt(now.rain)):0,t,now.gust,cam)
  // Every camera but the crane goes along with the horse.
  const v=cam===9?0:s[4]
  u.pace.value.set(v*Math.sin(s[3]),0,-v*Math.cos(s[3]))
  u.base.value=s[33]
  // The sun comes back on wet ground.
  u.steam.value=steamAt(w,t,now)
  splashes?.pair.set(s[1],s[33]+s[17],-s[2],s[3])
  u.air.value.copy(fog?.color??sc.userData.white??new T.Color(.5,.5,.5))
  u.lamp.value.copy(key.color).multiplyScalar(key.intensity*.05)
 },dispose(){g.dispose();m.dispose();splashes?.dispose();delete sc.userData.fall}}
}

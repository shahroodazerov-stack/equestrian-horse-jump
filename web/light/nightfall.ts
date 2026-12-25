// The places that ride under lamps: Doha at the blue hour, the final in Geneva,
// and the night classes under floodlights. The ring is lit for television, everything round it is not.
//
// Whether a surface lies in the ring is asked in the shared fog chunk, which every
// lit material runs last. A fog density above one names the place: the whole part
// is which one, and what is left over is the haze. Screens, lamps and the sky are
// unlit materials and keep their brightness.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {photographed} from '../daylit'
import {diffuseProbe,horizonColour,shareDiffuse,skyProbe,standLine} from '../photo-sky'
import {followSun} from '../sun'
import {softRadius} from '../sun-shadow'
import {houseLights} from './air'
import {conditionsOf} from './conditions'
import {lampAxis,spotFor} from './places'

houseLights()
// A bank of lamps is four metres wide and hangs sixty metres away: a shadow is clear at
// the hoof and has a soft edge of a hand under the rider. Haze and the lamps of the
// roofs leave a little light in it.
export const bankShade={takes:.74,wide:.032}
// How far round a point five metres before the horse the lamps throw shadows. Fences
// have them too, and at the edge they fade (web/sun-shadow.ts).
export const bankBox={half:20,size:2048,near:3,far:160}
const lamp=(l:T.DirectionalLight,colour:[number,number,number],strength:number)=>{l.color.setRGB(...colour);l.intensity=strength}
const lights=(sc:T.Scene)=>sc.children.filter((o):o is T.DirectionalLight=>o instanceof T.DirectionalLight)
// The shadow of one mast, which follows the horse.
export function bank(sc:T.Scene,l:T.DirectionalLight,axis:T.Vector3){
 if(!l.target.parent)sc.add(l.target)
 const {half,size,near,far}=bankBox
 l.castShadow=true;l.shadow.mapSize.setScalar(size);Object.assign(l.shadow.camera,{left:-half,right:half,top:half,bottom:-half,near,far});l.shadow.normalBias=.012;l.shadow.bias=-.00019
 l.shadow.intensity=bankShade.takes;l.shadow.radius=softRadius(bankShade.wide,l.shadow.camera)
 return followSun(l,31,axis)
}
type Follow=ReturnType<typeof followSun>
const ahead=(list:Follow[])=>(s:Float32Array)=>{for(const f of list)f(s[1]+5*Math.sin(s[3]),s[33],-s[2]-5*Math.cos(s[3]))}
// The masts stand higher than every roof, so only what is in the ring throws a shadow
// there. Without this each stand laid a dark patch over a quarter of it.
export function ringOnly(sc:T.Scene){
 const box=new T.Box3()
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh)||!o.castShadow)return
  box.setFromObject(o)
  if(box.isEmpty()||box.max.y>9||box.min.x>45.5||box.max.x<-45.5||box.min.z>60.5||box.max.z<-60.5)o.castShadow=false
 })
}
// Called when the old lamps of a night are up. Returns the air of the place.
export function nightfall(sc:T.Scene,c:Course,key:T.DirectionalLight,rim:T.DirectionalLight,rich=false):T.FogExp2|undefined{
 const row=spotFor(c)?.row,sky=sc.children.find((o):o is T.HemisphereLight=>o instanceof T.HemisphereLight)
 if(row==='blue'){
  // The lamps on the masts are white. All the rest of the light is sky.
  const photo=photographed(c)
  if(!photo||!sky)return
  shareDiffuse()
  const axis=key.position.clone().sub(key.target.position).normalize(),{plate,rig}=photo
  const surround=skyProbe(plate,rig,axis,{ground:[.30,.30,.30],total:1.3,stands:standLine(c),crowd:[.20,.125,.07]})
  sc.environment=surround;sc.environmentIntensity=1
  sc.add(diffuseProbe(surround,1));sc.remove(sky)
  // Masts on both sides: two soft shadows. A single hard one was that of an afternoon sun.
  lamp(key,[.97,1,1.04],3.6);lamp(rim,[.97,1,1.04],2.7);key.shadow.intensity=bankShade.takes
  rim.position.copy(lampAxis(-1,1));sc.userData.twoMasts=rich?[bank(sc,rim,lampAxis(-1,1))]:[]
  sc.userData.exposure=1.55
  sc.userData.ambient=rig.sky/Math.PI
  return new T.FogExp2(horizonColour(plate,rig.sky).multiplyScalar(.55),2+rig.haze)
 }
 if(row==='lamps'){
  // Four masts. The one behind the television cameras gives two thirds of the light, as at a
  // show that is broadcast: its shadow is what puts a horse on the ground. Two more throw
  // a weaker one, the last only fills. With four equal ones no shadow was left to see.
  // Not a fourth shadow map: the rider's coat reads eleven pictures of its own and a
  // graphics card may stop at sixteen.
  const photo=photographed(c)
  if(!photo||!sky)return
  shareDiffuse()
  const floor:[number,number,number]=c.circuit?.sand?[.34,.32,.29]:[.10,.12,.06]
  const surround=skyProbe(photo.plate,photo.rig,new T.Vector3(0,1,0),{ground:floor,total:3.1,stands:standLine(c),crowd:[.085,.083,.082]})
  sc.environment=surround;sc.environmentIntensity=1
  sc.add(diffuseProbe(surround,1));sc.remove(sky)
  const all=[key,rim],moving:Follow[]=[]
  for(let i=0;i<2;i++){const l=new T.DirectionalLight();l.name='Bank of lamps';sc.add(l,l.target);all.push(l)}
  // The key follows the horse already, see web/venue/light.ts.
  for(const [i,[side,end]] of ([[1,-1],[-1,1],[-1,-1],[1,1]] as const).entries()){
   const l=all[i],tone=side<0?[1.02,1,.95]:[.97,1,1.03]
   lamp(l,tone as [number,number,number],[5.7,1.2,1.1,.4][i])
   if(!i)continue
   if(!l.target.parent)sc.add(l.target)
   l.position.copy(lampAxis(side,end))
   if(rich&&i<3)moving.push(bank(sc,l,lampAxis(side,end)))
  }
  sc.userData.lampShadows=moving;sc.userData.realBanks=rich
  // One sees a beam only when there is water in the air.
  const air=sc.userData.airlight as {extinction:number}|undefined
  if(air)air.extinction*=.25+.75*Math.min(1,conditionsOf(c).rain*1.6+conditionsOf(c).mist)
  sc.userData.exposure=1.5
  sc.userData.ambient=.10
  return new T.FogExp2(0x05070b,3+photo.rig.haze)
 }
 if(row==='final'){
  // White from the bridges overhead. The house lights over the seats stay half up,
  // as in every hall with television in it.
  lamp(key,[.98,1,1.02],2.8);lamp(rim,[.96,1,1.05],1.3)
  for(const l of lights(sc))if(l!==key&&l!==rim)lamp(l,[.96,1,1.05],.9)
  if(sky){sky.intensity*=.62;sky.color.setRGB(.96,1,1.04)}
  sc.environmentIntensity=.40
  sc.userData.exposure=1.6
  return new T.FogExp2(0x0c1220,1.0016)
 }
}

// What only a show needs: beams on the fences, and the small lights in the dark.
export function show(sc:T.Scene,c:Course,low:boolean){
 const follow=sc.userData.lampShadows as Follow[]|undefined
 if(follow){
  // A lamp that looks into the lens burns out and has a small halo, no more.
  sc.traverse(o=>{if(o.name==='Bank glow'){o.scale.multiplyScalar(.30);(o as T.Sprite).material.opacity*=.8}})
  delete sc.userData.lampShadows
  // Mountains and towers bring an air of their own and never ask the shared one
  // for the dark. They get it here. Windows with a lamp behind them keep their light:
  // a town that is black from end to end looks like a hole in the picture.
  const seen=new Set<T.Material>()
  sc.traverse(o=>{
   if(!(o instanceof T.Mesh)||!(o.material instanceof T.MeshStandardMaterial)||seen.has(o.material)||!Object.hasOwn(o.material,'onBeforeCompile'))return
   const m=o.material,first=m.onBeforeCompile,key=m.customProgramCacheKey();seen.add(m)
   m.onBeforeCompile=(s,r)=>{
    first.call(m,s,r)
    // The towers of web/arena/joinery.ts know which window is which, but nobody is at home.
    // Too far off to tell the windows apart, all of them glow a little.
    s.fragmentShader=s.fragmentShader.replace('step(1.-0.00,r)','mix(.24,step(.62,r),fade)').replace('lamp_*0.;','lamp_*.30;')
    // From half a kilometre a facade of web/estate.ts shines evenly, like paper before a
    // lamp. One window in five or six is lit there, and no two of them alike.
    if(s.fragmentShader.includes('totalEmissiveRadiance+=glow;'))s.fragmentShader=s.fragmentShader.replace('totalEmissiveRadiance+=glow;',`{vec3 w_=cameraPosition-vViewPosition*mat3(viewMatrix),c_=floor(w_/vec3(4.,3.8,4.));float r_=fract(sin(dot(c_,vec3(12.9898,78.233,37.719)))*43758.5453);
     totalEmissiveRadiance+=glow*mix(1.,step(.82,r_)*(.3+1.5*fract(r_*57.))+.04,smoothstep(60.,220.,length(w_.xz)));}`)
    if(m.fog&&s.fragmentShader.includes('#include <fog_fragment>'))return
    s.fragmentShader=s.fragmentShader.replace(/\}\s*$/,' {float dark_=mix(1.,.035,smoothstep(16.,120.,length(max(abs((cameraPosition-vViewPosition*mat3(viewMatrix)).xz)-vec2(43.5,58.5),0.))));gl_FragColor.rgb=max(gl_FragColor.rgb-totalEmissiveRadiance,0.)*dark_+totalEmissiveRadiance;}\n}')
   }
   m.customProgramCacheKey=()=>key+'night'
  })
  if(follow.length)ringOnly(sc)
  return {update:ahead(follow),dispose:()=>{}}
 }
 const pair=sc.userData.twoMasts as Follow[]|undefined
 if(pair){delete sc.userData.twoMasts;if(pair.length)ringOnly(sc);return {update:ahead(pair),dispose:()=>{}}}
 if(spotFor(c)?.row!=='final')return
 const dim=(name:string,by:number)=>{const m=(sc.getObjectByName(name) as T.Mesh|undefined)?.material as T.MeshBasicMaterial|undefined;m?.color?.multiplyScalar(by)}
 dim('LED matrices',.34);dim('Lamp diffusion',.5);dim('Lake at dusk',.62)
 const time={value:0},beams=spots(sc,c,low),phones=stars(sc,low,time)
 return {update:(s:Float32Array)=>{time.value=s[0]/120},dispose:()=>{for(const o of [beams,phones])if(o){o.geometry.dispose();(o.material as T.Material).dispose()}}}
}
const bridges=[-40,0,40],rise=(x:number)=>15.8+4.2*Math.sin(Math.PI*(x+54)/108)
// Two lamps of the nearest bridge on every fence, and where they meet the sand.
function spots(sc:T.Scene,c:Course,low:boolean){
 const from:number[]=[],to:number[]=[],pools:number[]=[]
 c.g.forEach((g,i)=>{
  const x=g.p[0],z=-g.p[1],bridge=bridges.reduce((a,b)=>Math.abs(b-z)<Math.abs(a-z)?b:a)
  pools.push(x,z,3.2+.5*g.w,1)
  if(low&&i%2)return
  for(const side of [-1,1]){const head=Math.max(-50,Math.min(50,Math.round((x+side*10)/9)*9+4.5));from.push(head,rise(head),bridge,(i*.37+side*.2+1)%1);to.push(x+side*g.w*.2,0,z)}
 })
 const quad=(corners:number[])=>{const q=new T.InstancedBufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(corners,3));q.setIndex([0,1,2,0,2,3]);return q}
 const g=quad([-1,0,0,1,0,0,1,1,0,-1,1,0]);g.setAttribute('head',new T.InstancedBufferAttribute(new Float32Array(from),4));g.setAttribute('aim',new T.InstancedBufferAttribute(new Float32Array(to),3));g.instanceCount=to.length/3
 const m=new T.ShaderMaterial({name:'Final beams',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:`attribute vec4 head;attribute vec3 aim;varying vec3 q;varying float near_;
   void main(){vec3 d=aim-head.xyz,p=head.xyz+d*position.y;near_=distance(cameraPosition,p);
    p+=normalize(cross(d,cameraPosition-p))*position.x*mix(.14,2.3,position.y);q=vec3(position.xy,head.w);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 q;varying float near_;void main(){float e=1.-q.x*q.x,a=e*e*mix(1.,.10,pow(q.y,.6))*smoothstep(1.,.80,q.y)*smoothstep(5.,16.,near_)*(.75+.5*q.z);gl_FragColor=vec4(vec3(.92,.96,1.)*a*.07,1.);}`})
 m.userData.emitter=true
 const o=new T.Mesh(g,m);o.name='Final beams';o.frustumCulled=false;o.renderOrder=5;o.userData.noShadow=true
 const p=quad([-1,0,1,1,0,1,1,0,-1,-1,0,-1]);p.setAttribute('pool',new T.InstancedBufferAttribute(new Float32Array(pools),4));p.instanceCount=pools.length/4
 const w=new T.ShaderMaterial({name:'Pools of light',transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,
  vertexShader:'attribute vec4 pool;varying vec2 on;void main(){on=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(pool.x+position.x*pool.z,.018,pool.y+position.z*pool.z,1.);}',
  // What lies there is multiplied, so the pattern of the harrow stays.
  fragmentShader:'varying vec2 on;void main(){float d=smoothstep(1.,.25,length(on));gl_FragColor=vec4(vec3(.44,.46,.48)*d,0.);}'})
 w.userData.emitter=true
 const floor=new T.Mesh(p,w);floor.name='Pools of light';floor.frustumCulled=false;floor.renderOrder=1;floor.userData.noShadow=true
 o.add(floor);sc.add(o);return o
}
// One in forty has the telephone out.
function stars(sc:T.Scene,low:boolean,time:{value:number}){
 const at:number[]=[],seed:number[]=[]
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh)||!/^(Seated|Standing) public$/.test(o.name))return
  const place=o.geometry.getAttribute('place') as T.InstancedBufferAttribute|undefined
  if(place)for(let i=0;i<place.count;i++){const x=place.getX(i),y=place.getY(i),z=place.getZ(i),r=Math.abs(Math.sin(x*12.9898+z*78.233+y*37.7)*43758.5453)%1;if(r<(low?.012:.025)){at.push(x+.12*Math.sin(r*999),y+.62+.8*r,z);seed.push(r*(low?80:40))}}
 })
 if(!at.length)return
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('seed',new T.Float32BufferAttribute(seed,1))
 const m=new T.ShaderMaterial({name:'Small lights',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time},vertexShader:`attribute float seed;uniform float time;varying vec3 glow;
   void main(){vec4 p=viewMatrix*vec4(position+.05*vec3(sin(time*1.3+seed*40.),0.,cos(time*1.1+seed*70.)),1.);p.xyz-=normalize(p.xyz)*.7;gl_Position=projectionMatrix*p;
    float size=95.*projectionMatrix[1][1]/max(1.,-p.z)*.5;gl_PointSize=max(2.,size);
    float on=.55+.45*sin(time*(.5+seed)+seed*60.);glow=mix(vec3(1.,.93,.80),vec3(.70,.84,1.),step(.45,seed))*(1.4+4.5*seed*seed)*on*min(1.,size*size/2.6+.25);}`,
  fragmentShader:'varying vec3 glow;void main(){vec2 q=gl_PointCoord*2.-1.;float d=max(0.,1.-dot(q,q));gl_FragColor=vec4(glow*d*d*1.6,1.);}'})
 m.userData.emitter=true
 const o=new T.Points(g,m);o.name='Small lights';o.frustumCulled=false;o.renderOrder=6;sc.add(o);return o
}

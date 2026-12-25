// The Grand Palais on the evening before the Grand Prix. The place and the fences are
// those of tomorrow's ride, built by the same hands. What is different is the light:
// the lamps of the show are off, nobody sits on the seats, and only a few work lights
// burn over the long side. The night of the city stands in the glass.
import {raked} from './raked'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {Course} from '../../../content/courses'
import {dry} from '../../light/conditions'
import {diffuseProbe,equirect} from '../../photo-sky'
import {highFrom} from '../../sun-shadow'
import {thrifty,economy} from '../../lite'
import {withDetail} from '../../mesh'
import {subject} from '../../broadcast'
import {dial} from '../../arena/paris'
import {travel} from '../../travel'
import type {gameView} from '../../scene'
import type {Preset} from '../../view/presets'
import {stateSize} from '../../../content/ride-events'
import {loose,type Temper,type Wish} from '../loose'
import type {Horse} from '../../../content/wardrobe'
import type {Build} from '../../horse/build'
import type {Lens,Stage} from '../barn/stage'
import type {Box} from '../barn/door'
import {hasLeader,loadLeader} from '../barn/leader'
import {sweeper,type Sweeper} from '../barn/sweeper'

export type View=Awaited<ReturnType<typeof gameView>>
export type Who={look:Horse,who:Temper,body?:Readonly<Build>}
type P3=[number,number,number]
const {PI,cos,sin,max,min,exp}=Math
// All colours are linear, and all strengths in the units of the ride.
export const lamplight={
 warm:[1,.68,.37] as P3,cold:[.36,.56,1] as P3,
 moon:.36,                          // the city and the sky, from the left
 sky:[.010,.025,.066] as P3,        // the glass overhead
 lamp:620,wide:1.12,                // one work light, and half the angle of its cone
 // Where they hang, from the far end to the gate: two on a cable from the truss, one on
 // the balcony of the right side and one low over the left stand, where somebody still
 // works. So each part of the ring has its light from the side, and a rim from the next.
 rows:[
  {at:[-4,14.5,-35],to:[-11,-33],power:1},
  {at:[29,12.5,-9],to:[6,-3],power:1.05},
  {at:[-3,14.5,16],to:[-13,18],power:1},
  {at:[-33,6.2,33],to:[-15,40],power:.80}
 ] as {at:P3,to:[number,number],power:number}[],
 // Somebody sweeps the way between two stands until his lamp goes out. Without the horse he looks at his broom.
 sweeps:{at:[-25.4,0,35] as P3,faces:.35},
 dust:.010,
 open:3.0,wet:.84
}
// Nobody is here tonight, and nothing glows that belongs to the show.
const nobody=/^(Seated public|Standing public|Public at the rail|Public shadows|Public footing|Ring crew|Near public|Near public in motion|What they work with|What the public brought|Prams|Painted signs|Scoring desk)/
const dark=/^(Show lamps|Lamp faces|Lamp housings|Light in the salons|Lamps of the stands|Ringside lamps|Broadcast windows|Results feed)$/

// What the horse and the wet sand see around them: blue glass above, black stands,
// and the pools of the work lights low on the right.
function around(){
 const w=256,h=128,out=new Float32Array(4*w*h),k=lamplight
 for(let j=0;j<h;j++){const el=((j+.5)/h-.5)*PI,y=sin(el),r=cos(el);for(let i=0;i<w;i++){
  const a=((i+.5)/w-.5)*2*PI,x=r*cos(a),z=r*sin(a),n=4*(j*w+i),t=min(41/max(1e-4,Math.abs(x)),69/max(1e-4,Math.abs(z))),up=1.6+t*y
  const glass=up>18?1-.45*y:0,floor=y<0?1:0,wall=!glass&&!floor?1:0,pool=max(0,x)*exp(-(((up-10)/6)**2))
  for(let c=0;c<3;c++)out[n+c]=glass*k.sky[c]*2.4+floor*(.012*k.cold[c]+.078*k.warm[c])+wall*(.010*k.cold[c]+.05*pool*k.warm[c]);out[n+3]=1
 }}
 return equirect(out,w,h,'The hall without lamps')
}
// The panes from inside at night. The sky over a big city is never black: blue at the
// crown and the colour of its street lamps low down. Dirt and thin bars take some of it.
function panes(){
 const m=new T.ShaderMaterial({name:'Glass at night',side:T.DoubleSide,uniforms:{sky_:{value:new T.Vector3(...lamplight.sky)}},
  vertexShader:'varying vec2 sheet_;varying vec3 there_;void main(){sheet_=uv;there_=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(there_,1.);}',
  fragmentShader:`varying vec2 sheet_;varying vec3 there_;uniform vec3 sky_;
   float hg(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float ng(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hg(i),hg(i+vec2(1,0)),f.x),mix(hg(i+vec2(0,1)),hg(i+vec2(1,1)),f.x),f.y);}
   float line_(float x,float w){float d=abs(fract(x)-.5),p=fwidth(x);return (1.-smoothstep(w,w+p,.5-d))*2.*w/(2.*w+p);}
   void main(){
    vec3 d=normalize(there_-cameraPosition);vec2 q=vec2(sheet_.x/2.184,sheet_.y/.70),cell=floor(q);
    float low=1.-smoothstep(.12,.75,d.y),cloud=ng(d.xz/(.35+d.y)*2.1+3.)*.6+ng(d.xz/(.35+d.y)*5.3)*.4;
    vec3 c=sky_*(1.1+1.1*cloud)*(.72+.5*hg(cell+1.3));
    // Paris lies outside, and its clouds give back what the streets throw up.
    c+=vec3(.030,.017,.009)*low*(.35+.9*cloud);
    float bars=max(.9*line_(q.x,.016),.85*line_(q.y,.050));
    gl_FragColor=vec4(mix(c,vec3(.0015,.002,.003),bars),1.);
   }`})
 m.userData.emitter=true;return m
}
// Light one can see, because there is always dust over sand: a cone below each lamp.
function shafts(at:T.Vector3,to:T.Vector3,half:number,long:number){
 const g=new T.ConeGeometry(Math.tan(half)*long,long,48,1,true).translate(0,-long/2,0),u={from_:{value:at.clone()},way:{value:to.clone().sub(at).normalize()},cosine:{value:cos(half)},much:{value:new T.Vector3(...lamplight.warm)},time:{value:0}}
 const m=new T.ShaderMaterial({name:'Dust in the light',transparent:true,depthWrite:false,depthTest:false,side:T.BackSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:u,
  vertexShader:'varying vec3 at_;void main(){vec4 p=modelMatrix*vec4(position,1.);at_=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`varying vec3 at_;uniform vec3 from_,way,much;uniform float cosine,time;
   float h_(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
   float n_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h_(i),h_(i+vec3(1,0,0)),f.x),mix(h_(i+vec3(0,1,0)),h_(i+vec3(1,1,0)),f.x),f.y),mix(mix(h_(i+vec3(0,0,1)),h_(i+vec3(1,0,1)),f.x),mix(h_(i+vec3(0,1,1)),h_(i+vec3(1,1,1)),f.x),f.y),f.z);}
   void main(){
    vec3 d=at_-cameraPosition;float far=length(d);d/=far;if(d.y<0.)far=min(far,cameraPosition.y/-d.y);
    float sum=0.,ds=far/20.,turn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    for(int i=0;i<20;i++){vec3 p=cameraPosition+d*(float(i)+turn)*ds,l=p-from_;float r=length(l),c=dot(l/r,way);
     sum+=smoothstep(cosine,mix(cosine,1.,.30),c)/(1.+.05*r*r)*ds*(.35+1.1*n_(p*.22+vec3(time*.03,-time*.02,0.)));}
    gl_FragColor=vec4(much*sum,0.);
   }`})
 const o=new T.Mesh(g,m);o.position.copy(at);o.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),u.way.value);o.renderOrder=30;o.name='Shaft of a work light';o.userData.noShadow=true;return {o,u}
}
// Black outside, and inside the tin that throws the light. Local z is where it shines.
const tin=(w:number,h:number,d:number,x:number,y:number,z:number,turn=0,about:'x'|'y'='x')=>{const g=new T.BoxGeometry(w,h,d);if(turn)g[about==='x'?'rotateX':'rotateY'](turn);return g.translate(x,y,z)}
function lampBox(at:T.Vector3,to:T.Vector3){
 const black=new T.MeshStandardMaterial({color:0x17181a,roughness:.55,metalness:.5}),g=mergeGeometries([
  tin(.74,.50,.05,0,0,-.20),tin(.74,.03,.34,0,.25,-.04),tin(.74,.03,.34,0,-.25,-.04),tin(.03,.50,.34,.37,0,-.04),tin(.03,.50,.34,-.37,0,-.04),
  // Four flaps, each opened a little differently.
  tin(.72,.015,.26,0,.32,.23,-.55),tin(.72,.015,.26,0,-.31,.24,.38),tin(.015,.48,.24,.43,0,.23,.45,'y'),tin(.015,.48,.24,-.44,0,.22,-.62,'y'),
  // The fins on its back, and the box with the ballast.
  ...[-.24,-.12,0,.12,.24].map(x=>tin(.012,.42,.07,x,0,-.255)),tin(.30,.18,.16,0,-.02,-.36)
 ])!,o=new T.Group(),head=new T.Mesh(g,black);head.name='Housing of a work light';o.add(head)
 o.position.copy(at);o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),to.clone().sub(at).normalize())
 // The yoke and the cable hang straight down from the truss, whichever way the box looks.
 const up=o.quaternion.clone().invert(),yoke=new T.Group(),rod=(r:number,l:number,x:number,y:number,z=0)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,l,8),black);m.position.set(x,y,z);yoke.add(m);return m}
 rod(.018,.46,.42,.21);rod(.018,.46,-.42,.21);rod(.018,.86,0,.44).rotation.z=PI/2;rod(.045,.10,0,.49);rod(.012,3.2,.02,2.1);yoke.quaternion.copy(up);o.add(yoke)
 return {o,dispose(){black.dispose();o.traverse(q=>{if(q instanceof T.Mesh)q.geometry.dispose()})}}
}
export type Hall=Awaited<ReturnType<typeof hall>>
export async function hall(view:View,tomorrow:Course,horse:Who,o:{preset:Preset}){
 const k=lamplight,low=o.preset.low,rich=o.preset.rich,course:Course={...tomorrow,conditions:{...dry,...tomorrow.conditions,hour:22,rain:0,wet:k.wet,change:undefined}}
 await travel(course);view.prepare(course,0,low,rich,rich&&view.software,o.preset)
 const sc=view.scene,land=view.land,mine:T.Object3D[]=[],bin:{dispose():void}[]=[],models=view.models()
 view.actor.root.visible=false
 const sand=raked(sc);bin.push(sand)
 // --- What is switched off ---
 const glass=panes();bin.push(glass)
 sc.traverse(q=>{if(nobody.test(q.name))q.visible=false})
 const put=(name:string)=>sc.getObjectByName(name)?.traverse(q=>{if(q instanceof T.Mesh)q.material=glass})
 put('Vault glazing');sc.traverse(q=>{if(q.name==='Fan glazing'&&q instanceof T.Mesh)q.material=glass})
 sc.traverse(q=>{if(dark.test(q.name)&&q instanceof T.Mesh){const m=q.material as T.MeshBasicMaterial;m.color?.multiplyScalar(.004);if(q.name==='Lamp faces')q.visible=false}})
 // The big screen is off, and nobody has set the clock back since the last ride.
 sc.traverse(q=>{const m=(q as T.Mesh).material as T.MeshBasicMaterial|undefined;if(m&&!Array.isArray(m)&&m.customProgramCacheKey?.()==='led-wall')m.color.setScalar(.03)})
 const second=sc.getObjectByName('Lamps on the left');if(second)sc.remove(second)
 const env=around(),probe=sc.getObjectByName('Diffuse surround') as T.LightProbe|undefined;if(probe){probe.sh.copy(diffuseProbe(env,1).sh);probe.intensity=1}
 sc.environment=env;sc.userData.hall=env;sc.environmentIntensity=1;sc.userData.ambient=.02;sc.userData.exposure=k.open;sc.userData.studio=true
 sc.background=new T.Color(.002,.003,.006);sc.fog=new T.FogExp2(0x03060c,.0045)
 // --- What is left: the night from the left, and the work lights ---
 const moon=land.key,far=sc.getObjectByName('Distant shadow') as T.DirectionalLight|undefined
 for(const l of [moon,far])if(l){l.color.setRGB(...k.cold);l.intensity=l===moon||l.intensity?k.moon:0}
 if(far)far.shadow.radius=highFrom+9
 const rows=k.rows.map((row,i)=>{
  const at=new T.Vector3(...row.at),to=new T.Vector3(row.to[0],0,row.to[1]),light=new T.SpotLight(new T.Color(...k.warm),k.lamp,95,k.wide,.55,1.8)
  light.position.copy(at);light.target.position.copy(to);light.castShadow=!low&&i>0;light.shadow.mapSize.setScalar(1024);light.shadow.camera.near=6;light.shadow.camera.far=70;light.shadow.bias=-.0006;light.shadow.normalBias=.03;light.shadow.radius=2.5
  const {o:cone,u}=shafts(at,to,k.wide,30),bulb=new T.Mesh(new T.SphereGeometry(.24,12,8),new T.MeshBasicMaterial({color:new T.Color(...k.warm).multiplyScalar(60)}));bulb.position.copy(at);bulb.userData.noShadow=true;bulb.material.userData.emitter=true
  // A flood lamp as riggers hang it: a deep tin box with flaps, in a yoke, on its cable.
  const box=lampBox(at,to);box.o.userData.noShadow=true;bulb.scale.set(1.15,.75,.12);bulb.quaternion.copy(box.o.quaternion);bulb.position.addScaledVector(u.way.value,.10)
  sc.add(light,light.target,cone,bulb,box.o);mine.push(light,light.target,cone,bulb,box.o);bin.push(cone.geometry,cone.material as T.Material,bulb.geometry,bulb.material,box)
  return {light,cone,u,bulb,on:1}
 })
 // The great clock goes on through the night. Its lamps are the last to go out.
 const face=sc.getObjectByName('Dial of the great clock') as T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>|undefined;let minute=-1
 const clock=(m:number)=>{if(!face||m===minute)return;minute=m;const was=face.material.map;face.material.map=dial(low,Math.floor(m/60),m%60);was?.dispose()}
 clock(22*60+45);face?.material.color.multiplyScalar(.42)
 // --- The rooms behind the arches, the screens and the strip lights in the boxes ---
 // With each work light somebody has gone past a switch, and with the last one all of it is out.
 const rooms:{m:T.MeshBasicMaterial|T.MeshStandardMaterial,was:T.Color}[]=[],known=new Set<T.Material>([glass]);let still=1
 sc.traverse(q=>{if(!(q instanceof T.Mesh)||mine.includes(q)||q===face||/shade|sand|glazing/i.test(q.name))return;for(const m of [q.material].flat() as T.MeshBasicMaterial[]){if(known.has(m))continue;known.add(m);const lit=m as unknown as T.MeshStandardMaterial;if(m.isMeshBasicMaterial)rooms.push({m,was:m.color.clone()});else if(lit.isMeshStandardMaterial&&lit.emissive.r+lit.emissive.g+lit.emissive.b>0)rooms.push({m:lit,was:lit.emissive.clone()})}})
 const dim=()=>{const v=rows.reduce((n,r)=>n+r.on,0)/rows.length;if(Math.abs(v-still)<.004)return;still=v;for(const {m,was} of rooms)('emissive' in m?m.emissive:m.color).copy(was).multiplyScalar(v<.02?0:v)}
 // --- The horse ---
 const l=withDetail(low,()=>loose(low&&models.light?models.light:models.full,{look:horse.look,who:horse.who,low,body:horse.body}));thrifty(l.root);subject(l.root);sc.add(l.root)
 const camera=new T.PerspectiveCamera(46,1,.05,900),target=new T.Vector3(),s=new Float32Array(stateSize)
 // The hall follows a ride by its record: the window of the shadow, the shade under the
 // shoes and the body, the sand. So the walk is told in the same words.
 function pose(t:number,w:Wish){
  const c=l.pose(t,w),e=c.root.elements,h=Math.atan2(-e[2],e[0]),C=cos(h),S=sin(h),x=e[12],z=e[14]
  s.fill(0);s[0]=t*120;s[1]=x;s[2]=-z;s[3]=PI/2-h;s[5]=s[6]=1;s[8]=1;s[19]=s[20]=-1
  l.feet.forEach((f,i)=>{const m=f.matrix.elements,dx=m[12]-x,dz=m[14]-z,q=48+4*i;s[q]=dx*C-dz*S;s[q+1]=max(0,m[13]);s[q+2]=dx*S+dz*C;s[q+3]=0})
  land.update(s,0);return c
 }
 const burn=(i:number,v:number)=>{const r=rows[i];r.on=v;r.light.intensity=k.lamp*k.rows[i].power*v;r.light.color.setRGB(k.warm[0],k.warm[1]*(.55+.45*v),k.warm[2]*v);r.u.much.value.set(...k.warm).multiplyScalar(k.dust*k.rows[i].power*v);r.cone.visible=v>.003;(r.bulb.material as T.MeshBasicMaterial).color.setRGB(...k.warm).multiplyScalar(.4+60*v);dim()}
 rows.forEach((_,i)=>burn(i,1))
 // --- The one other person in the hall ---
 let him:Sweeper|undefined,gone=false
 const place=new T.Vector3(...k.sweeps.at),spot={heading:k.sweeps.faces-PI/2+1.02,at:()=>place.clone()} as unknown as Box
 async function sweeps(stroke:(pan:number)=>void){
  await loadLeader();if(gone||!hasLeader())return
  him=sweeper({world:sc,low,camera} as unknown as Stage,3.5,stroke);him.face(spot);him.show(true);him.step(1e-3,place)
 }
 return {
  sweeps,get person(){return him},
  // He goes on as long as he can see, and he stops and looks when a horse stands near him.
  attend(dt:number,head:T.Vector3){if(!him)return;const on=rows[k.rows.length-1].on;him.show(on>.02);if(on>.02)him.step(dt,head,on<.9||head.distanceTo(place)<12&&head.distanceTo(place)>0?head:undefined)},
  view,sc,land,course,horse:l,rows,camera,low,rich,
  // How far each row still burns, from 0 to 1. A halogen lamp dies in half a second and glows on.
  burn,clock,
  step(time:number){for(const r of rows)r.u.time.value=time},
  pose,
  // Puts the horse there and lets the sand know where its feet are.
  stand(place:T.Vector3,heading:number,t:number,w:Wish={}){return pose(t,{place,heading,...w})},
  draw(lens:Lens,width:number,height:number,cut=false,dt=0){
   sand.keep()
   camera.position.copy(lens.from);camera.fov=lens.fov;camera.aspect=width/height;camera.lookAt(target.copy(lens.to));camera.updateProjectionMatrix();camera.updateMatrixWorld()
   land.beds.select(camera,view.r.domElement.height*o.preset.plants);land.selectSockets(camera,view.r.domElement.height)
   const was=economy(low);try{view.photograph(camera,{focus:lens.focus??lens.from.distanceTo(lens.to),aperture:rich?lens.open:0,exposure:lens.bright??1,pair:l.root,dt,...(cut?{cut:true}:{})})}finally{economy(was)}
  },
  dispose(){gone=true;him?.dispose();sc.remove(l.root);l.dispose();for(const q of mine)sc.remove(q);for(const q of bin)q.dispose();for(const r of rows)r.light.dispose();view.actor.root.visible=true}
 }
}

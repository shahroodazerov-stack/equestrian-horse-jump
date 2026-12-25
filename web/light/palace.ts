// The hall in Paris after dark. The panes let nothing in any more. The light comes
// from the lamps on the trusses that the show has hung in the nave, two long rows and
// two short ones: pools on the sand, two soft shadows, half of it at the rail and a
// quarter on the seats. The feet of the ribs are lit from below, their crown is dark.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {cross,gallery,nave,rig,ring} from '../arena/palais-form'
import {diffuseProbe,equirect} from '../photo-sky'
import {followSun} from '../sun'
import {highFrom,softRadius} from '../sun-shadow'
import {palaceHaze} from './air'
import {lampTurn,lateUnderGlass} from './places'
import {closed,skyKind} from './skies'

type P3=[number,number,number]
const {PI,cos,sin,max,exp,hypot,min}=Math
// They hang from the trusses of web/arena/palais-form.ts, along both long sides and across.
const spots=rig.flatMap(([a,b])=>{const n=a[0]===b[0]?5:3;return Array.from({length:n},(_,i):P3=>{const t=.05+.9*i/(n-1);return [a[0]+(b[0]-a[0])*t,a[1]-.7,a[2]+(b[2]-a[2])*t]})})
const fx=gallery.half[0]-3.6,floods=[[1,1,15.6],[1,-1,15.1],[-1,1,15.1],[-1,-1,15.6]].map(([s,e,y]):P3=>[s*fx,y,nave.z+e*(cross.pier-2.7)])
export const palaceLampsAt={spots,floods}

// What horse and rider see around them: sand, people in half light, the lit salons
// behind the gallery, black glass, and the lamps.
export function hallAtNight(eye:P3=[0,1.6,0]){
 const w=256,h=128,out=new Float32Array(4*w*h),sand=[.40,.375,.335],crowd=[.055,.05,.047],salon=[.17,.115,.06],roof=[.022,.024,.025]
 const lamps=[...spots.map(p=>[p,1] as const),...floods.map(p=>[p,1.5] as const)].map(([p,k])=>{const d=p.map((v,i)=>v-eye[i]),l=hypot(...d);return {d:d.map(v=>v/l),k:k*(30/l)**2}})
 for(let j=0;j<h;j++){const el=((j+.5)/h-.5)*PI,y=sin(el),r=cos(el);for(let i=0;i<w;i++){
  const a=((i+.5)/w-.5)*2*PI,x=r*cos(a),z=r*sin(a),k=4*(j*w+i),t=min(gallery.half[0]/max(1e-4,Math.abs(x)),gallery.half[1]/max(1e-4,Math.abs(z))),up=eye[1]+t*y,c=y<0&&t*r>0&&eye[1]/-y<ring.x+4?sand:up<9?crowd:up<16?salon:roof
  let glow=0;if(y>0)for(const q of lamps){const e=q.d[0]*x+q.d[1]*y+q.d[2]*z;if(e>.99)glow+=q.k*5*exp((e-1)*900)}
  for(let n=0;n<3;n++)out[k+n]=c[n]+glow*[1,.985,.95][n];out[k+3]=1
 }}
 return equirect(out,w,h,'The hall at night')
}

// From inside a pane at night is a poor mirror: a little of the sand, a smear for
// each lamp, dust that catches what light there is.
const glassAtNight=()=>{
 const m=new T.ShaderMaterial({name:'Glass at night',side:T.DoubleSide,uniforms:{lamps:{value:[...spots.filter((_,i)=>i%2===0),...floods].map(p=>new T.Vector3(...p))}},
  vertexShader:'varying vec2 sheet_;varying vec3 there_;void main(){sheet_=uv;there_=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(there_,1.);}',
  fragmentShader:`varying vec2 sheet_;varying vec3 there_;uniform vec3 lamps[${spots.filter((_,i)=>i%2===0).length+floods.length}];
   float hg(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float line_(float x,float w){float d=abs(fract(x)-.5),p=fwidth(x);return (1.-smoothstep(w,w+p,.5-d))*2.*w/(2.*w+p);}
   void main(){
    vec3 eye=normalize(there_-cameraPosition),n=normalize(cross(dFdx(there_),dFdy(there_)));if(dot(n,eye)>0.)n=-n;
    vec2 q=vec2(sheet_.x/2.184,sheet_.y/.70),cell=floor(q);
    // No pane sits quite straight in its putty.
    vec3 m=normalize(n+.05*(vec3(hg(cell),hg(cell+3.7),hg(cell+7.1))-.5)),r=reflect(eye,m);
    float face=max(0.,-dot(eye,m)),mirror=1.7*(.043+.957*pow(1.-face,5.)),near_=0.;vec3 seen=vec3(.004);
    if(r.y<-.02){float t=there_.y/-r.y;vec2 at=there_.xz+r.xz*t-vec2(0.,${nave.z.toFixed(2)});float o=length(max(abs(at)-vec2(${(ring.x-1.5).toFixed(2)},${((ring.near-ring.far)/2-1.5).toFixed(2)}),0.));seen=mix(vec3(.30,.28,.25),vec3(.035,.032,.03),smoothstep(0.,5.,o));}
    for(int i=0;i<${spots.filter((_,i)=>i%2===0).length+floods.length};i++){vec3 d=lamps[i]-there_;float l=length(d);d/=l;seen+=vec3(1.,.98,.94)*2.6*exp((dot(r,d)-1.)*260.);near_+=max(0.,dot(d,m))/(l*l);}
    vec3 c=seen*mirror+vec3(.9,.95,.95)*(.0035+.55*near_*(.05+.05*hg(cell+1.3)));
    float bars=max(.9*line_(q.x,.016),.85*line_(q.y,.050));
    gl_FragColor=vec4(mix(c,vec3(.010,.013,.011)+.9*near_*.06,bars),1.);
   }`})
 m.userData.emitter=true
 return m
}
// Iron and cloth above the lamps. They hang under it, so it throws no shade.
const overhead=/^(Vault iron|Scrolled iron|White cloth|Show lamps|Iron stair)$/
const trussed=(o:T.Object3D)=>o instanceof T.Mesh&&o.name==='Stair iron'&&(o.geometry.computeBoundingBox(),o.geometry.boundingBox!.max.z>ring.far+10)
const lampShade={wide:.55,takes:.80}
export function palaceLamps(sc:T.Scene,c:Course,sun:T.DirectionalLight,rich=false){
 if(!lateUnderGlass(c))return
 const mine:T.Object3D[]=[],bin:{dispose():void}[]=[],glass=glassAtNight();bin.push(glass)
 sc.getObjectByName('Vault glazing')?.traverse(o=>{if(o instanceof T.Mesh)o.material=glass})
 // Beside the dome the roof has gaps, and nothing may shine in there.
 sc.traverse(o=>{if(/^(Photographed sky|Cloud layer)$/.test(o instanceof T.Mesh&&(o.material as T.Material).name||o.name))o.visible=false})
 sc.background=new T.Color(.004,.005,.007)
 // Cloth is no brighter than what lights it from below. The lamps burn.
 const tone=(name:string,by:number)=>sc.traverse(o=>{if(o.name===name&&o instanceof T.Mesh)(o.material as T.MeshBasicMaterial).color.multiplyScalar(by)})
 tone('White cloth',.06);tone('Show lamps',3.2);tone('Light in the salons',.8);tone('Dial of the great clock',.75)
 sc.traverse(o=>{if(overhead.test(o.name)||trussed(o))o.traverse(q=>{q.userData.noShadow=true})})

 // All light is that of the lamps. The sky of the row in places.ts only sets the exposure.
 const old=sc.getObjectByName('Diffuse surround') as T.LightProbe|undefined,around=hallAtNight()
 if(old){const next=diffuseProbe(around,1);old.sh.copy(next.sh);old.intensity=1}
 sc.environment=around;sc.userData.hall=around;sc.environmentIntensity=1;sc.userData.ambient=.11
 sc.fog=new T.FogExp2(0x07080a,palaceHaze)

 // The rows on the right are the key. Those on the left stand against them and are a
 // little weaker, as a lighting man sets them, so everything has two shadows.
 const far=sc.getObjectByName('Distant shadow') as T.DirectionalLight|undefined
 if(far){far.shadow.intensity=.70;far.shadow.radius=highFrom+9}
 // Ten lamps hang on each side, over a hundred metres, and whoever stands in the way
 // of one still has the others. So a shadow has no edge. The dark right under him is in
 // contact.ts.
 sun.shadow.radius=softRadius(lampShade.wide,sun.shadow.camera);sun.shadow.intensity=lampShade.takes
 const second=new T.DirectionalLight(new T.Color(.99,1,1.01),sun.intensity*.62),from=lampTurn(...palaceSecond);second.name='Lamps on the left'
 second.position.copy(from);sc.add(second,second.target);mine.push(second,second.target)
 let follow:ReturnType<typeof followSun>|undefined
 if(rich){
  second.castShadow=true;second.shadow.mapSize.setScalar(1536);Object.assign(second.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.5,far:98});second.shadow.normalBias=.012;second.shadow.bias=-.00019;second.shadow.radius=softRadius(lampShade.wide,second.shadow.camera);second.shadow.intensity=lampShade.takes
  follow=followSun(second,31,from)
 }

 const g=new T.CylinderGeometry(.30,.24,.42,16),shell=new T.MeshStandardMaterial({color:0x15171a,roughness:.6,metalness:.4}),face=new T.SphereGeometry(.27,14,8,0,PI*2,PI/2,PI/2).scale(1,.35,1).translate(0,-.21,0)
 const glow=new T.MeshBasicMaterial({color:new T.Color(17,16.7,15.8)});glow.userData.emitter=true
 bin.push(g,shell,face,glow)
 for(const [k,m] of [new T.InstancedMesh(g,shell,spots.length),new T.InstancedMesh(face,glow,spots.length)].entries()){
  // Each is turned in, towards the middle of its half of the ring.
  const q=new T.Quaternion(),to=new T.Vector3(),down=new T.Vector3(0,-1,0)
  spots.forEach((s,i)=>{to.set(s[0]*.45-s[0],-s[1],s[2]*.8-s[2]).normalize();m.setMatrixAt(i,new T.Matrix4().compose(new T.Vector3(...s),q.setFromUnitVectors(down,to),new T.Vector3(1,1,1)))})
  m.name=k?'Lamp faces':'Lamp housings';m.userData.noShadow=true;m.frustumCulled=false;sc.add(m);mine.push(m);bin.push(m)
 }
 return {update:(s:Float32Array)=>follow?.(s[1],0,-s[2]),dispose(){for(const o of mine)sc.remove(o);for(const o of bin)o.dispose();second.shadow.dispose()}}
}
// How much of the sun a rib takes away on a clear day.
const ribs=.72
// By day the light falls through a vault of milky glass. On a grey day it still comes
// from above and a little from the side where the sun stands behind the cloud, so a
// horse has a wide soft shadow, and the iron only a breath of one. The rooms behind
// the gallery have the same lamps as in the evening, and beside daylight they are dim.
export function palaceDay(sc:T.Scene,c:Course,sun:T.DirectionalLight){
 if(c.mode===1||c.mode===2||c.land||stops[c.circuit?.site??0].scene!=='glass'||lateUnderGlass(c))return
 const salon=(sc.getObjectByName('Light in the salons') as T.Mesh|undefined)?.material as T.MeshBasicMaterial|undefined
 salon?.color.multiplyScalar(.5)
 const far=sc.getObjectByName('Distant shadow') as T.DirectionalLight|undefined
 if(!far)return
 // Old glass scatters a part of the sun, and that part goes round the ribs. With all of it
 // gone the sand was half full of dark bands, and the pair rode from hole to hole.
 if(!closed(skyKind(c))){far.shadow.intensity=ribs;return}
 sun.intensity=1.25;sun.color.setRGB(1,1,.985);sun.shadow.radius=softRadius(.5,sun.shadow.camera);sun.shadow.intensity=.92;far.shadow.intensity=.30
 for(const o of sc.children)if(o instanceof T.LightProbe)o.intensity*=.82
 sc.environmentIntensity*=.82
}
// Degrees to the right of straight ahead and degrees of height, as in places.ts.
const palaceSecond:[number,number]=[-104,50]

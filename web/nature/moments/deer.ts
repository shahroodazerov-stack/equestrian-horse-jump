// Burghley: the fallow deer of the park cross in front of him. They stand on the bank to his right, break over its edge
// as he lands behind the fifteenth fence, stream over the ride before the great house, leap the cleft oak fence of its
// lawn one after the other, sweep along the front and stand at last, turned round, to see what came after them.
// Two that hesitated come when he is almost there.
import * as T from 'three'
import {rand} from '../../mesh'
import {ofLand} from '../of-land'
import type {Relief} from '../../wild-relief'
import {noiseShader} from '../../wild-ground'
import {houseMaterial,Kit,L,type P} from '../../wild-houses'
import {bodyOf,skinOf,type Body} from '../../wild-life'
import {wayOf,type Way} from '../progress'
import {breath} from '../wind'
import {roster} from '../../crowd'
import {cue,type Moment,type Plan,type Stage} from './cue'

export const herdSize=(low:boolean)=>low?16:44
const from=1908,to=2236,pace=9.5,lawn=-26.5,begun=1928,fenced=[2006,2090] as const,rally={x:174,v:1066}
export const ease=(x:number)=>{const u=Math.min(1,Math.max(0,x));return u*u*(3-2*u)},mix=(a:number,b:number,u:number)=>a+(b-a)*u
// Leaps of one deer: where the middle of it is on its way, how long and how high.
type Leap={s:number,long:number,high:number}
export type Deer={
 X:Float32Array,V:Float32Array,long:number   // its way, a point every half metre
 over:number,rail:number                     // metres along it: the middle of the ride, the fence
 when:number,quick:number                    // where he is when it crosses the ride, and how many metres it runs for one of his
 leaps:Leap[],strikes:number[],size:number,buck:number,seed:number,late:number,face:number,shy:number
}
export const step=.5
// Where on its way one is after s metres. h: the way it goes.
export function along(o:Deer,s:number,out:[number,number,number]){
 const n=o.X.length,u=Math.max(0,Math.min(n-1.001,s/step)),i=Math.floor(u),f=u-i,a=Math.max(0,i-3),b=Math.min(n-1,i+4)
 out[0]=mix(o.X[i],o.X[i+1],f);out[1]=mix(o.V[i],o.V[i+1],f);out[2]=Math.atan2(o.V[b]-o.V[a],o.X[b]-o.X[a]);return out
}
// Metres it has run when the time of the herd is m, and how fast it goes for each metre of his. A soft start, a softer end.
const on=8,off=16
export function ran(o:Deer,m:number):[number,number]{
 const {quick}=o;let x:number
 if(o.shy){// These two come down to the ride, stand there with their heads up, and leap away when he is almost there.
  const rest=o.over-15,stop=o.when-34,go=o.when-13.5
  if(m<go){x=rest-quick*(stop-m);const z=rest-x,B=7;const s=z>B?x:z<-B?rest:rest-(z+B)*(z+B)/(4*B);return [Math.max(0,s),z>B?quick:z<-B?0:quick*(z+B)/(2*B)]}
  const u=m-go,a=1.35,v=quick*1.1,t=v/a,s=u<t?rest+a*u*u/2:rest+v*(u-t/2);x=s;if(u<t)return [s,a*u]
 }else x=o.over+quick*(m-o.when)
 if(x<-on)return [0,0];if(x<on)return [(x+on)*(x+on)/(4*on),quick*(x+on)/(2*on)]
 const z=o.long-x;return z>off?[x,quick]:z<-off?[o.long,0]:[o.long-(z+off)*(z+off)/(4*off),quick*(z+off)/(2*off)]
}
// The stride: which picture of the gallop (0 to 1, the long flight from .62 on), and the leap it is in, if any.
// The strides between two leaps are made a little longer or shorter, so that each leap begins off the hind legs.
const push=.62,usual=5.4
function phase(o:Deer,s:number):{f:number,leap?:Leap,u:number}{
 let last=-1e3
 for(const l of o.leaps){const a=l.s-l.long/2,b=l.s+l.long/2
  if(s<a){if(last<0)return {f:push+(s-a)/usual,u:0};const d=a-last,n=Math.max(0,Math.round(d/usual-push))+push;return {f:(s-last)/d*n,u:0}}
  if(s<=b)return {f:push+(1-push)*(s-a)/l.long,leap:l,u:(s-a)/l.long};last=b}
 return {f:(s-last)/usual,u:0}
}
export function strikes(o:Deer){// Where forefeet and hind feet come down: whole numbers and a half.
 const out:number[]=[];let k=-1e9;for(let s=0;s<o.long;s+=.25){const {f,leap}=phase(o,s),n=leap?Math.floor(f):Math.floor(f*2)/2;if(k>-1e8&&n>k)out.push(s);else if(k>-1e8&&n<k-.01)out.push(s);k=n}return out
}
const herds=new WeakMap<Relief,Map<boolean,Deer[]>>()
// The herd, always the same one. Each gets the place in the stream where it is farthest from all that came before it.
export function herdOf(r:Relief,low:boolean):Deer[]{
 let known=herds.get(r);if(!known)herds.set(r,known=new Map());let made=known.get(low);if(!made)known.set(low,made=ofLand('deer that cross',r,[low],()=>chosen(r,low)));return made
}
function chosen(r:Relief,low:boolean):Deer[]{
 const way=wayOf(r),N=herdSize(low),q=rand(1577),all:Deer[]=[],p:[number,number,number]=[0,0,0],at=(m:number,o:number)=>{way.point(m,o,p);return new T.Vector3(p[0],0,p[1])}
 const from_=1924,span=236,every=1.6,tracks:Float32Array[]=[],n=Math.ceil(span/every),spot:[number,number,number]=[0,0,0]
 // Leaders in a bunch and far ahead of him, a gap, the many close before him, a gap, the late ones.
 const cross=(a:number)=>2014+58*a
 const place=(i:number)=>{const a=i/(N-3);return a<.20?a*.80:a<.72?.215+(a-.20)*.98:.785+(a-.72)*.768}
 for(let i=0;i<N;i++){
  const shy=i>=N-2,a=shy?1.02+.05*(i-N+2):place(i);let best:Deer|undefined,score=-1,track=best as unknown as Float32Array
  for(let k=0;k<(shy?6:12);k++){
   const l=q()*2-1,e=q()*2-1,w=q()*2-1,j=(shy?0:3.0)*(q()-.5),ring=1.42*Math.sqrt(i*1.0+.6),turn=i*2.39996+.5*e
   const C=cross(a)+j,path=[at(1992+52*a+3.5*l,51+5*w),at(2003+50*a+2*l,28+1.5*e),at(C,0),at(C+11.5+1.5*e,lawn),at(mix(C+33,2100,.12)+2*w,-22+3.6*l),at(2096+12*a+3*e,-22+6*l),new T.Vector3(rally.x+ring*Math.cos(turn)*1.15,0,rally.v+ring*Math.sin(turn)*.95)]
   const line=new T.CatmullRomCurve3(path,false,'centripetal');line.arcLengthDivisions=320;const long=line.getLength(),m=Math.floor(long/step),X=new Float32Array(m+1),V=new Float32Array(m+1),P=new T.Vector3();for(let j=0;j<=m;j++){line.getPointAt(j/m,P);X[j]=P.x;V[j]=P.z}
   const L=line.getLengths(320),of=(k:number)=>L[Math.round(k/6*320)]
   const seed=q(),fawn=i>4&&i%9===5,buck=!fawn&&!shy&&(i%6===2)?1:0
   const o:Deer={X,V,long:m*step,over:of(2)*m*step/long,rail:of(3)*m*step/long,when:cross(a)-(shy?16.4:mix(36,19,ease(a/.4))),quick:mix(1.5,1.30,ease(a/.45)),leaps:[],strikes:[],size:fawn?.86:buck?1.22+.07*seed:1.06+.09*seed,buck,seed,late:q(),face:(q()<.5?-1:1)*(.35+1.0*q()),shy:Number(shy)}
   // One hops over the edge of the bank, one over the trodden ride, all of them over the fence, and some for joy on the lawn.
   if(!shy&&q()<.62)o.leaps.push({s:mix(24,30,q()),long:6.2,high:.42})
   if(q()<.55||shy)o.leaps.push({s:o.over-(shy?6.4:3)+4*(shy?0:q()),long:shy?6.4:5.8,high:shy?.50:.36})
   o.leaps.push({s:o.rail,long:7.4+.8*seed,high:(.74+.20*q())*(fawn?1.12:1)})
   if(q()<.6)o.leaps.push({s:o.rail+17+16*q(),long:6,high:.40})
   const own=new Float32Array(2*n);let near=9
   for(let j=0;j<n;j++){along(o,ran(o,from_+j*every)[0],spot);own[2*j]=spot[0];own[2*j+1]=spot[1];for(const t of tracks)near=Math.min(near,Math.hypot(t[2*j]-spot[0],t[2*j+1]-spot[1]))}
   if(near>score){score=near;best=o;track=own}
  }
  best!.strikes=strikes(best!);all.push(best!);tracks.push(track)
 }
 return all
}
// The time of the herd in metres of his way: it runs by the clock and yields to him. Whoever stands still sees them go on.
export const timeOf=(t:number,way:{at:number},start=begun)=>{const free=start+pace*t,d=way.at-free;return free+70*Math.tanh(d/70)}
// Where one of them is, everything together: place, way, height over the ground, speed.
export type Stand={x:number,y:number,v:number,turn:number,lift:number,pace:number,s:number,f:number,leap?:Leap,u:number}
const spot_:[number,number,number]=[0,0,0]
export function stand(r:Relief,o:Deer,m:number,speed:number):Stand{
 const [s,k]=ran(o,m),{f,leap,u}=phase(o,s);along(o,s,spot_);const [x,v,h]=spot_;let y=r.height(x,v),lift=0
 if(leap){// From the ground where it leaves to the ground where it lands, along one arc.
  const a=along(o,leap.s-leap.long/2,[0,0,0]),b=along(o,leap.s+leap.long/2,[0,0,0]),ground=y;y=Math.max(ground,mix(r.height(a[0],a[1]),r.height(b[0],b[1]),u)+4*leap.high*u*(1-u));lift=y-ground}
 return {x,y,v,turn:h,lift,pace:k*speed,s,f,leap,u}
}
// All of them. Nobody runs through another: who comes too near gives way to the side, and comes back when there is room.
const room=1.75
export function herdAt(r:Relief,all:readonly Deer[],m:number,speed:number):Stand[]{
 const now=all.map(o=>stand(r,o,m,speed)),dx=now.map(()=>0),dv=now.map(()=>0)
 for(let k=0;k<4;k++){dx.fill(0);dv.fill(0)
  for(let i=1;i<now.length;i++)for(let j=0;j<i;j++){const a=now[i],b=now[j],x=a.x-b.x,v=a.v-b.v,d=Math.hypot(x,v);if(d>=room)continue
   const w=.5*(room-d)*(1-.35*d/room),e=d>.02?1/d:0,X=(e?x*e:Math.cos(i*2.4))*w,V=(e?v*e:Math.sin(i*2.4))*w;dx[i]+=X;dv[i]+=V;dx[j]-=X;dv[j]-=V}
  now.forEach((a,i)=>{const l=Math.hypot(dx[i],dv[i]),c=l>.8?.8/l:1,y=r.height(a.x,a.v);a.x+=dx[i]*c;a.v+=dv[i]*c;const to=r.height(a.x,a.v);a.y+=to-y})}
 return now
}
// A park fence of cleft oak, silver with age. Behind the wood it stands well, in the middle a rail has come down.
function pale(r:Relief,way:Way,low:boolean){
 const k=new Kit(),q=rand(88),p:[number,number,number]=[0,0,0],posts:P[]=[];let m:number=fenced[0]
 while(m<fenced[1]){way.point(m,lawn,p);posts.push([p[0],r.height(p[0],p[1]),-p[1]]);const e:[number,number,number]=[0,0,0];let d=0;while(d<2.7){m+=.1;way.point(m,lawn,e);d=Math.hypot(e[0]-p[0],e[1]-p[1])}}
 const tone=()=>{const g=.155+.085*q();return [g*1.22,g,g*.72] as const}
 posts.forEach(([x,y,z],i)=>{
  const h=.95+.17*q(),lean=.13*(q()-.5);k.beam([x,y-.25,z],[x+lean,y+h,z+lean*.6],.125+.03*q(),L.boards,tone(),.10)
  const n=posts[i+1];if(!n)return
  for(const up of low?[.80]:[.40,.80]){const a:P=[x,y+up+.10*(q()-.5),z],b:P=[n[0],n[1]+up+.10*(q()-.5),n[2]],fell=i===Math.floor(posts.length*.44)&&up>.6
   if(fell)b[1]=n[1]+.10
   // A rail is split, not sawn: it bends a little and is thickest in the middle.
   const c:P=[(a[0]+b[0])/2+.05*(q()-.5),(a[1]+b[1])/2+.10*(q()-.6),(a[2]+b[2])/2+.05*(q()-.5)],w=.080+.045*q(),t=tone();k.beam(a,c,.045,L.boards,t,w);k.beam(c,b,.045,L.boards,t,w*.92)}
 })
 const g=k.geometry(),o=new T.Mesh(g,houseMaterial(.25));o.name='Park fence of cleft oak';o.castShadow=!low;o.receiveShadow=true;g.computeBoundingSphere();return o
}
// The colours of an English herd: brown with the last of its summer spots, menil (pale, with spots), black, and one white doe.
const fur=`{float k_=fract(seed*7.77);bool white=seed>.955,black=!white&&k_>.80,menil=!white&&!black&&k_>.58;
 vec2 g=at.xy*vec2(15.,17.)+1.9*vec2(noise(at.xy*4.1+3.),noise(at.xy*4.1+8.));float spot=smoothstep(.27,.10,length(fract(g)-.5+.34*(vec2(noise(floor(g)*3.1),noise(floor(g)*3.1+7.))-.5)))*step(.36,noise(floor(g)*1.7+seed*9.))*smoothstep(.84,.94,at.y)*step(part,.5)*smoothstep(.55,.35,at.x);
 fur=black?vec3(.040,.030,.023):menil?vec3(.36,.225,.115):vec3(.205,.105,.047);fur*=(.8+.4*noise(at.xy*6.))*mix(1.14,black?.7:.66,smoothstep(.96,1.13,at.y));
 fur=mix(fur,menil?vec3(.60,.52,.40):vec3(.40,.32,.23),spot*(black?.06:menil?.62:.34));
 fur=mix(fur,black?vec3(.075,.058,.045):vec3(.43,.36,.27),smoothstep(.84,.74,at.y)*smoothstep(.40,.22,abs(at.x))*step(part,.5)*.85);
 if(part>.5&&part<1.5)fur=mix(fur,vec3(.20,.145,.095),.5);if(at.x>.36&&at.x<.72&&at.y>1.15)fur*=1.05;
 // The seat is white with a black rim, the long tail black above and white below.
 {float w=smoothstep(-.575,-.655,at.x+.035*(noise(at.zy*19.)-.5))*smoothstep(.79,.87,at.y)*step(part,.5),edge=smoothstep(.066,.092,abs(at.z)+.018*noise(at.yx*23.));fur=mix(fur,black?vec3(.05,.042,.034):mix(vec3(.60,.57,.50),vec3(.032,.024,.018),edge),w*(1.-.6*edge*smoothstep(-.665,-.60,at.x)));}if(part>6.5&&part<7.5)fur=under>.5&&!black?vec3(.64,.61,.55):vec3(.030,.025,.021);
 if(part>1.5&&part<2.5)fur=vec3(.03);if(part>2.5&&part<3.5)fur=black?vec3(.035,.028,.022):vec3(.20,.13,.075);
 if(white){fur=vec3(.62,.565,.47)*(.86+.2*noise(at.xy*7.));if(part>1.5&&part<2.5)fur=vec3(.32,.20,.16);}
 if(part>3.5&&part<4.5)fur=at.y<.1?vec3(.03):mix(vec3(.085,.056,.034),vec3(.150,.108,.066),smoothstep(1.80,2.20,at.y))*(.75+.5*noise(at.xy*19.));}`
// Every hair at the rim of a deer that stands before the sun lets light through: gold round the whole animal.
export const rim=`
 #if NUM_DIR_LIGHTS>0
 {vec3 v_=normalize(vViewPosition),l_=directionalLights[0].direction;float e_=1.-clamp(dot(normal,v_),0.,1.),b_=smoothstep(-.10,-.95,dot(v_,l_)),up_=.5+.5*dot(normal,l_);
 reflectedLight.directDiffuse+=directionalLights[0].color*b_*(pow(e_,2.6)*up_*(step(3.5,part_)*step(part_,4.5)>.5?.10:1.)*(diffuseColor.rgb*.85+vec3(.085,.062,.034))+smoothstep(.2,.9,e_)*step(5.5,part_)*step(part_,6.5)*vec3(.20,.07,.03));}
 #endif
`
// Dew struck out of the grass, the sod itself, and breath in the cold morning. One card each, all in one call.
function thrown(most:number,sun:T.Vector3,key:T.Vector3,sky:number){
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2])
 const spot=new T.InstancedBufferAttribute(new Float32Array(4*most),4),look=new T.InstancedBufferAttribute(new Float32Array(4*most),4);spot.setUsage(T.DynamicDrawUsage);look.setUsage(T.DynamicDrawUsage);g.setAttribute('spot',spot);g.setAttribute('look',look)
 const uniforms={...T.UniformsUtils.clone(T.UniformsLib.fog),sun:{value:sun},key:{value:key},fill:{value:sky}}
 // look: 0 sod, 1 dew, 2 breath; how much of it; its luck; its age from 0 to 1.
 const m=new T.ShaderMaterial({name:'Dew, sod and breath',transparent:true,depthWrite:false,fog:true,premultipliedAlpha:true,uniforms,
  vertexShader:`attribute vec4 spot,look;varying vec2 p_;varying vec4 look_;varying float ahead_;uniform vec3 sun;
   #include <common>
   #include <fog_pars_vertex>
   void main(){p_=position.xy;look_=look;vec4 mvPosition=viewMatrix*vec4(spot.xyz,1.);float a=look.z*6.28+look.w*(look.x<.5?9.:.6);vec2 q=position.xy;if(look.x<.5)q*=vec2(1.,.55);else if(look.x<1.5)a=0.;q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
    if(look.x>.5&&look.x<1.5)q.y*=.62;mvPosition.xy+=q*spot.w;gl_Position=projectionMatrix*mvPosition;ahead_=max(0.,dot(normalize(spot.xyz-cameraPosition),sun));
    #include <fog_vertex>
   }`,
  fragmentShader:`varying vec2 p_;varying vec4 look_;varying float ahead_;uniform vec3 key;uniform float fill;${noiseShader}
   #include <common>
   #include <fog_pars_fragment>
   void main(){
    float d=dot(p_,p_),n=noise(p_*2.1+look_.z*47.)*.6+noise(p_*4.7+look_.z*91.)*.4,a;vec3 c;
    if(look_.x<.5){if(d>.45+.5*n)discard;a=1.;c=mix(vec3(.050,.034,.020),vec3(.070,.088,.022),step(.55,fract(look_.z*13.)))*.3183*(key*(.35+.6*n)+fill);}
    else{a=smoothstep(1.,.05,d+.9*(n-.5))*look_.y*(1.-look_.w);
     // Drops: grains of light in a veil. Breath: only the veil.
     if(look_.x<1.5){float s=0.;for(int k=0;k<2;k++){vec2 q=p_*(k<1?6.5:11.)+look_.z*(k<1?71.:133.),i=floor(q),h=fract(sin(vec2(dot(i,vec2(12.9,78.2)),dot(i,vec2(39.3,11.1))))*43758.5);s+=step(.66,fract(h.x*7.+h.y*3.))*smoothstep(.11+.09*h.y,.02,length(fract(q)-.5-.5*(h-.5)));}a*=.62+1.9*s*(1.-look_.w);}
     c=vec3(.86,.89,.92)*.3183*(key*(.16+.22*ahead_*ahead_+.55*pow(ahead_,8.))+fill*.9);if(a<.004)discard;a=min(a,.92);}
    gl_FragColor=vec4(c,1.);
    #include <fog_fragment>
    gl_FragColor.rgb*=a;gl_FragColor.a=a;
    #include <colorspace_fragment>
   }`});m.userData.emitter=true
 const o=new T.Mesh(g,m);o.name='Dew, sod and breath';o.frustumCulled=false;o.renderOrder=7;let n=0
 return {mesh:o,begin(){n=0},put(x:number,y:number,z:number,size:number,kind:number,much:number,luck:number,age:number){if(n>=most)return;spot.setXYZW(n,x,y,z,size);look.setXYZW(n++,kind,much,luck,age)},end(){g.instanceCount=n;o.visible=n>0;spot.needsUpdate=look.needsUpdate=true}}
}
const luck=(a:number)=>{const v=Math.sin(a*12.9898)*43758.5453;return v-Math.floor(v)}
// A herd that runs before him, wherever it lives: when its time begins, between which metres it is drawn, when the heads
// come up, its bodies from near to far, and its coat.
export type Pack={name:string,all:(r:Relief,low:boolean)=>Deer[],begun:number,from:number,to:number,told:readonly [number,number],alert:number,forms:(b:Body,low:boolean)=>T.BufferGeometry[],coat:readonly [name:string,fur:string],breath:number,fence?:(r:Relief,way:Way,low:boolean)=>T.Object3D}
const park:Pack={name:'Deer of the park',all:(r,low)=>herdOf(r,low),begun,from,to,told:[1925,2190],alert:1914,forms:(b,low)=>(low?['fallow2']:['fallow0','fallow1','fallow2']).map(n=>b.form[n]),coat:['park herd',fur],breath:1,fence:pale}
export const packed=(o:Pack)=>(e:Stage)=>raise(e,o)
function raise({root,r,way,sun,key,sky,clock,low}:Stage,pack:Pack):Moment|undefined{
 const body=bodyOf('deer');if(!body?.form.fallow0)return
 const all=pack.all(r,low),since=cue(pack.begun,pace),group=new T.Group();group.name=pack.name;root.add(group);if(pack.fence)root.add(pack.fence(r,way,low))
 // Nobody has come to watch from where the herd runs.
 const near:[number,number,number]=[0,0,0];for(let i=roster.length-1;i>=0;i--){const p=roster[i];if(Math.hypot(p.x-all[0].X[0],-p.z-all[0].V[0])<140&&all.some(o=>{for(let s=0;s<o.long;s+=2){along(o,s,near);if(Math.hypot(near[0]-p.x,near[1]+p.z)<4.5)return true}return false}))roster.splice(i,1)}
 const {mat,shade}=skinOf('deer',pack.coat[0],body,clock,{fur:pack.coat[1],rim}),forms=pack.forms(body,low),reach=[17,31]
 const mesh=forms.map(own=>{
  const cast=body.form.fallow3,a=own.index!.array as Uint16Array,b=cast.index!.array as Uint16Array,both=new Uint16Array(a.length+b.length);both.set(a);both.set(b,a.length)
  const g=new T.BufferGeometry();for(const [n,at] of Object.entries(own.attributes))g.setAttribute(n,at);g.setIndex(new T.BufferAttribute(both,1));g.setDrawRange(0,a.length)
  for(const n of ['row_','mix_','who_']){const at=new T.InstancedBufferAttribute(new Float32Array(4*all.length),4);at.setUsage(T.DynamicDrawUsage);g.setAttribute(n,at)}
  const o=new T.InstancedMesh(g,mat,all.length);o.name='Fallow deer';o.castShadow=!low;o.receiveShadow=true;o.frustumCulled=false;o.customDepthMaterial=shade;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.count=0
  // What throws the shadow is a simpler body in the same list.
  o.onBeforeShadow=()=>g.setDrawRange(a.length,b.length);o.onAfterShadow=()=>g.setDrawRange(0,a.length);o.userData.shade=b.length/3;o.userData.own=a.length/3;group.add(o);return o})
 const air=thrown(low?160:900,sun,key,sky);group.add(air.mesh)
 const row=body.poses,Y=new T.Vector3(0,1,0),up=new T.Vector3(),S=new T.Vector3(),P=new T.Vector3(),Q=new T.Quaternion(),Q2=new T.Quaternion(),Q3=new T.Quaternion(),Z=new T.Vector3(0,0,1),M=new T.Matrix4(),row4=new T.Vector4(),mix4=new T.Vector4(),rider=new T.Vector3(1e9,0,0)
 const parts=(list:[string,number][])=>{row4.set(0,0,0,0);mix4.set(0,0,0,0);let sum=0;const some=list.filter(l=>l[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4);for(const l of some)sum+=l[1];some.forEach(([n,w],k)=>{row4.setComponent(k,row[n]);mix4.setComponent(k,w/sum)})}
 const stride=(name:string,steps:number,f:number,w:number):[string,number][]=>{const g=((f%1)+1)%1*steps,i=Math.floor(g)%steps,u=g-Math.floor(g);return [[name+i,w*(1-u)],[name+(i+1)%steps,w*u]]}
 let m=0,open=false,now=0,warm=3
 const moment:Moment={name:pack.name==='Deer of the park'?'deer':'red deer',from:pack.told[0],to:pack.told[1],at:new T.Vector3(),level:0,
  step(t,s){
   now=t;rider.set(s[1],0,-s[2]);open=way.at>pack.from&&way.at<pack.to;m=timeOf(since(t,way),way,pack.begun);if(!open){moment.level=0;return}
   let n=0,x=0,y=0,z=0;for(const o of all){const [a,k]=ran(o,m);if(k<.1&&n)continue;along(o,a,spot_);const w=k+.001;n+=w;x+=spot_[0]*w;z-=spot_[1]*w}
   x/=n;z/=n;y=r.height(x,-z)+1;moment.at.set(x,y,z);const share=n/(1.35*all.length),d=Math.hypot(x-rider.x,z-rider.z);moment.level=Math.min(1,1.5*share)*Math.min(1,55/Math.max(55,d))},
  roam(eye){
   // The first pictures behind the loading screen draw one of each, so that no shader is made on the way.
   if(warm>0)warm--;group.visible=open||warm>0;if(!group.visible)return
   const count=mesh.map(()=>0),speed=Math.max(6,way.speed);air.begin()
   for(const [i_,a] of herdAt(r,all,m,speed).entries()){
    const o=all[i_],z=-a.v,far=Math.hypot(a.x-eye.x,a.y+1-eye.y,z-eye.z);if(far>(low?170:260)&&warm<1)continue
    const rx=rider.x-a.x,rz=rider.z-z,running=ease((a.pace-.25)/1.4),end=a.s>o.long-9?ease((a.s-o.long+9)/8.6):0,d=Math.hypot(rx,rz)
    // At the end they turn round, each as it likes, and look at him.
    let turn=a.turn;const back=Math.atan2(-rz,rx)+o.face-turn;turn+=Math.atan2(Math.sin(back),Math.cos(back))*end
    const cs=Math.cos(turn),sn=Math.sin(turn),b=Math.atan2(rx*sn+rz*cs,rx*cs-rz*sn),seed=o.late,watch=a.s<1?ease((m-pack.alert-14*seed)/5):1,look=Math.max(-1,Math.min(1,b/1.15))*ease((Math.PI-Math.abs(b))/.7),west=Math.max(0,-look),east=Math.max(0,look)
    const head=(w:number):[string,number][]=>[['up',w*(1-west-east)],['west',w*west],['east',w*east]]
    if(a.leap){const u=a.u*4,i=Math.min(3,Math.floor(u)),k=ease(a.u/.10)*ease((1-a.u)/.12)*Math.min(1,a.leap.high/.36);parts([...stride('run',10,a.f,1-k),['leap'+i,k*(1-u+i)],['leap'+(i+1),k*(u-i)]])}
    else if(running>.001){const fast=ease((a.pace-3.4)/2.4);parts([...stride('run',10,a.f,fast),...stride('trot',8,a.s/(body.trot!*o.size)+seed,(1-fast)*running),...(running<.999?head((1-fast)*(1-running)):[])])}
    else if(watch<.5){const sway=ease(.5+1.1*Math.sin(now*.13+seed*40));parts([['left',(1-2*watch)*(1-sway)],['right',(1-2*watch)*sway],['half',2*watch]])}else parts([['half',2-2*watch],...head(2*watch-1)])
    const k=o.size,e=.8,dx=(r.height(a.x+e,a.v)-r.height(a.x-e,a.v))/(2*e),dz=(r.height(a.x,a.v-e)-r.height(a.x,a.v+e))/(2*e),flat=1-.75*Math.min(1,a.lift/.3)
    // It leans into its bends, and along the slope with its feet.
    const h=along(o,Math.min(o.long,a.s+2.5),[0,0,0])[2]-along(o,Math.max(0,a.s-2.5),[0,0,0])[2],bend=Math.atan2(Math.sin(h),Math.cos(h))/5
    Q.setFromAxisAngle(Y,turn).premultiply(Q2.setFromUnitVectors(Y,up.set(-dx*.8*flat,1,-dz*.8*flat).normalize())).multiply(Q3.setFromAxisAngle(Z.set(1,0,0),Math.max(-.22,Math.min(.22,-bend*a.pace*a.pace/9.8*.55))));M.compose(P.set(a.x,a.y-.02,z),Q,S.set(k,k,k))
    const j=low?0:far<reach[0]?0:far<reach[1]||mesh.length<3?1:2,c=count[j]++,g=mesh[j].geometry.attributes;mesh[j].setMatrixAt(c,M);(g.row_ as T.InstancedBufferAttribute).setXYZW(c,row4.x,row4.y,row4.z,row4.w);(g.mix_ as T.InstancedBufferAttribute).setXYZW(c,mix4.x,mix4.y,mix4.z,mix4.w);(g.who_ as T.InstancedBufferAttribute).setXYZW(c,o.seed,o.buck,Math.min(1,a.pace/2),0)
    if(far>95)continue
    const ground=(x:number,z:number)=>r.height(x,-z),pace_=Math.max(1,a.pace)
    if(a.pace>4)for(let i=o.strikes.length-1,done=0;i>=0&&done<(low?1:3);i--){const past=a.s-o.strikes[i];if(past<0)continue;const t=past/pace_;if(t>.62)break;done++
     const own=o.seed*77+i*3.7,w=along(o,o.strikes[i],[0,0,0]),hx=w[0],hz=-w[1],fx=Math.cos(w[2]),fz=-Math.sin(w[2])
     for(let b=0;b<(low?1:2);b++){const l=own+b*5.1,g=.6+2.2*luck(l),X=hx+fx*g*t*.9+fz*(luck(l+1)-.5)*1.5*t,Z=hz+fz*g*t*.9-fx*(luck(l+1)-.5)*1.5*t;air.put(X,ground(X,Z)+.10+(1.5+luck(l+2))*t-2.6*t*t,Z,.12+.70*Math.sqrt(t)*(.7+.6*luck(l+3)),1,.165,luck(l+4),t/.62)}
     if(!low&&far<60)for(let b=0;b<4;b++){const l=own+b*3.3+40,v=1.6+2.4*luck(l),h=.04+v*t-4.905*t*t;if(h<0)continue;const g=.5+2.4*luck(l+1),e=(luck(l+2)-.5)*2,X=hx-fx*g*t+fz*e*t,Z=hz-fz*g*t-fx*e*t;air.put(X,ground(X,Z)+h,Z,.018+.040*luck(l+3)**2,0,1,luck(l+4),t)}}
    // Breath: with every stride when it runs, now and then when it stands. It stays where it was breathed out.
    const nose=k*1.08,beat=1.5+.5*seed;for(let b=0;b<2;b++){const q=now/beat+seed*9,t=(q-Math.floor(q)+b)*beat,life=1.9;if(t>life)continue;const behind=Math.min(a.s,a.pace*t),w=a.pace>.5?along(o,a.s-behind,[0,0,0]):[a.x,a.v,0],X=w[0]+cs*(nose+.28*Math.min(1,t*2))+breath.value.x*t*.35,Z=-w[1]-sn*(nose+.28*Math.min(1,t*2))+breath.value.y*t*.35
     air.put(X,r.height(w[0],w[1])+k*1.42+.16*t,Z,.08+.24*Math.sqrt(t),2,.062*pack.breath,luck(Math.floor(q)-b+seed*50),t/life)}
    void d
   }
   air.end();mesh.forEach((o,j)=>{if(warm>0&&!count[j]){o.setMatrixAt(0,M.makeScale(0,0,0));count[j]=1}o.count=count[j];o.visible=count[j]>0;o.instanceMatrix.needsUpdate=true;for(const n of ['row_','mix_','who_'])o.geometry.attributes[n].needsUpdate=true})
  }}
 group.visible=false;return moment
}
export const deer:Plan={
 claim(r,keep,trees){
  // Their whole way stays open, and the eye of the rider on it. A small spinney on the bank hides where they stood.
  const p:[number,number,number]=[0,0,0];for(const o of herdOf(r,false).filter((_,i)=>i%5===0))for(let s=0;s<o.long;s+=9){along(o,s,p);if(!keep.some(k=>k.r>=5&&Math.hypot(k.x-p[0],k.v-p[1])<2.5))keep.push({x:p[0],v:p[1],r:5.5})}
  const way=wayOf(r);for(const [m,o,h,name] of [[1986,58,16.5,'oak0'],[2002,63,14,'birch1'],[2012,60,13,'birch2'],[2030,62,17,'oak1'],[1984,46,3.2,'hazel0'],[1990,64,3.4,'hazel1'],[2021,62,3,'briar0'],[2040,58,3.4,'hazel0']] as const){way.point(m,o,p);if(r.near(p[0],p[1])>14){trees.push({kind:h<5?'scrub':name[0]==='b'?'cypress':'olive',x:p[0],v:p[1],h,name});keep.push({x:p[0],v:p[1],r:2})}}
 },
 raise:packed(park)
}

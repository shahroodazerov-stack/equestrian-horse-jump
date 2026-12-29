// Earth, sods and sand that the hoofs throw up, as real little lumps: they turn in the air, throw a shadow on
// the ground below them, hop once, roll and stay. Where each one goes is worked out in flight.ts from the
// print it came out of. Every lump is written once and then flies on the card alone.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {inWater} from '../../content/country'
import {biomes} from '../wild-lands'
import {heightOn} from '../wild-relief'
import {harrow} from '../harrow'
import {sandAt} from '../light/places'
import {wetness} from '../light/soak'
import {turfAt} from '../nature/show-turf'
import {stops} from '../../content/circuit'
import type {Ground} from '../physics/ground'
import {rand} from '../mesh'
import {across,cell,most,reach,strewn} from './strewn'
import {drag,g as fall,lumpsOf,sod,type Lump,type Under} from './flight'

type C=[number,number,number]
// A lump: a ball that has been knocked about, soft in shape and rough in light. `made` is 0 for earth, 1 for the
// felt of roots and stubble on a sod, 2 to 3 along a blade.
function ball(rough:number){
 const g=new T.IcosahedronGeometry(1,rough),p=g.getAttribute('position'),r=rand(97),seen=new Map<string,number>()
 for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();if(!seen.has(k))seen.set(k,.72+.52*r());const s=seen.get(k)!;p.setXYZ(i,p.getX(i)*s*1.12,p.getY(i)*s*.82,p.getZ(i)*s)}
 g.computeVertexNormals();return {at:Array.from(p.array),normal:Array.from(g.getAttribute('normal').array),made:Array.from({length:p.count},()=>0)}
}
function turfPiece(blades:number){
 const at:number[]=[],normal:number[]=[],made:number[]=[],r=rand(311),n=10,rim=Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,k=.74+.40*r();return [Math.cos(a)*k*1.12,Math.sin(a)*k*.86]})
 const tri=(a:number[],b:number[],c:number[],m:number[])=>{const u=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),w=new T.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2]).cross(u).negate().normalize();for(const [k,q] of [a,b,c].entries()){at.push(...q);normal.push(w.x,w.y,w.z);made.push(m[k])}}
 // Green on top, bitten off below: thick in the middle where the toe dug, thin at its rim.
 const under=rim.map(([x,z])=>[x*(.62+.2*r()),-.34-.22*r(),z*(.62+.2*r())])
 for(let i=0;i<n;i++){
  const j=(i+1)%n,a=[rim[i][0],.02+.05*r(),rim[i][1]],b=[rim[j][0],.04,rim[j][1]]
  tri([0,.10,0],b,a,[1,1,1]);tri(a,b,under[j],[.8,.8,0]);tri(a,under[j],under[i],[.8,0,0]);tri(under[i],under[j],[.06,-.60,-.04],[0,0,0])
 }
 // Its grass, lying every way.
 for(let i=0;i<blades;i++){
  const a=r()*6.283,d=.92*Math.sqrt(r()),x=Math.cos(a)*d,z=Math.sin(a)*d*.8,turn=r()*6.283,w=.045+.03*r(),h=.42+.5*r(),out=.25+.5*r(),dx=Math.cos(turn)*w,dz=Math.sin(turn)*w,lx=x*out-dz*4*(r()-.2),lz=z*out+dx*4*(r()-.2)
  tri([x-dx,.05,z-dz],[x+dx,.05,z+dz],[x+lx,.05+h,z+lz],[2,2,3])
 }
 return {at,normal,made}
}

const fly=`
 attribute vec4 home,push,rest,trait;attribute float made;uniform float now,wetHere;uniform vec3 sunAt;uniform vec2 focus;varying float made_;varying vec3 own_;varying vec2 luck_;
 // Those that lay there before (strewn.ts) grow out of the ground where he comes near, too small to be seen when they start.
 float grown(){return home.w<-1e8?1.-smoothstep(${reach[0].toFixed(1)},${reach[1].toFixed(1)},distance(rest.xz,focus)):1.;}
 // home: place and tick it left. push: speed, and seconds until it lies still after the fall. rest: where it lies, seconds until it falls. trait: size, luck, hop, kind.
 bool there(out vec3 c,out float turn,out float lies){
  float t=(now-home.w)/120.,T_=rest.w;c=vec3(0.,-900.,0.);turn=0.;lies=0.;if(t<=0.)return false;
  float s=min(t,T_),e=(1.-exp(-${drag}*s))/${drag};c=home.xyz+push.xyz*e;c.y-=${fall}*(s-e)/${drag};
  if(t>T_){if(trait.z<0.)return false;float u=push.w>0.?min(1.,(t-T_)/push.w):1.;c=mix(c,rest.xyz,1.-(1.-u)*(1.-u));c.y+=4.*trait.z*u*(1.-u);lies=min(1.,(t-T_)*14.);}
  turn=sin(min(1.,t/(T_+push.w))*1.5707963);return true;
 }
 mat3 about(vec3 a,float w){float c=cos(w),s=sin(w),k=1.-c;return mat3(k*a.x*a.x+c,k*a.x*a.y+s*a.z,k*a.x*a.z-s*a.y,k*a.x*a.y-s*a.z,k*a.y*a.y+c,k*a.y*a.z+s*a.x,k*a.x*a.z+s*a.y,k*a.y*a.z-s*a.x,k*a.z*a.z+c);}
`
const place=`
 vec3 c_;float turn_,lies_;vec3 lump_=vec3(0.,-900.,0.),objectNormal=vec3(0.,1.,0.);made_=made;own_=position;luck_=vec2(trait.y,trait.w);
 if(there(c_,turn_,lies_)){
  float luck=trait.y,size=trait.x*grown(),sod_=step(.5,trait.w)*step(trait.w,1.5),cake_=step(1.5,trait.w);
  // It turns over along its way, and more often the smaller it is. A sod comes to rest on one of its two sides.
  vec3 ahead=normalize(vec3(push.x,0.,push.z)+vec3(1e-4,0.,0.)),axis=normalize(cross(vec3(0.,1.,0.),ahead)+(fract(luck*vec3(17.3,5.1,29.7))-.5)*.9*(1.-.6*lies_*sod_));
  float turns=floor(mix(1.2,4.6,clamp((.034-size)/.03,0.,1.))*(.5+fract(luck*41.)));
  float end=mix(6.283*fract(luck*7.7),(fract(luck*7.7)<.34?3.1416:0.)+(fract(luck*19.1)-.5)*.62,sod_);
  mat3 spin=about(axis,end+6.283*turns*(turn_-1.))*about(vec3(0.,1.,0.),6.283*fract(luck*3.3));
  vec3 q=position*size*mix(vec3(1.),.78+.5*fract(luck*vec3(11.,23.,37.)),1.-sod_);
  // Sand falls apart where it lands: a small flat heap.
  vec3 v=spin*q;v.y*=mix(1.,.46,lies_*cake_);v.xz*=mix(1.,1.28,lies_*cake_);
  lump_=c_+v;objectNormal=normalize(spin*normal);
 }`
type Set={mesh:T.Mesh,shade?:T.Mesh,room:number,data:T.InstancedBufferAttribute[],next:number,used:number,first:number,count:number}
// The ground as it is drawn. A ring is level, whatever the open country does where it stands on the plan.
// Short grass carries a sod, long grass half hides it.
export const under=(c:Course):Under=>({height:c.mode===2?(x,v)=>heightOn(c,x,v):()=>0,wet:(x,v)=>!!c.land&&inWater(c,x,v),lift:c.land?.022:.020})
export function clods(scene:T.Scene,c:Course,low:boolean,sun:T.DirectionalLight){
 const site=c.circuit?.site??0,ringSand=!!c.circuit?.sand,now={value:0},wetHere={value:0},sunAt={value:new T.Vector3(0,1,0)},shaded={value:.42},focus={value:new T.Vector2()}
 const turf=turfAt(stops[site]?.place),life=c.land?biomes[c.land]:undefined,light=sandAt(c),dye=harrow(site,c.home)
 const lin=(r:number,g:number,b:number):C=>{const q=new T.Color().setRGB(r/255,g/255,b/255,T.SRGBColorSpace);return [q.r,q.g,q.b]}
 const sand:C=c.land?[.52,.41,.27]:lin(dye.red,dye.green,dye.blue).map((v,i)=>v*light[i]*.80) as C
 // Earth under a dry lawn is paler than under a wet one.
 const dry=c.land?.25:turf.dry,earth:C=life?[.115*life.trailTint[0],.078*life.trailTint[1],.050*life.trailTint[2]]:[.080+.075*dry,.053+.052*dry,.034+.034*dry]
 const green:C=life?life.blade.base.map((v,i)=>.62*v+.38*life.blade.ripe[i]) as C:turf.green.map((v,i)=>v*(1-.5*dry)+.5*dry*turf.pale[i]) as C
 const before=strewn(c,low)
 const paint={earth:{value:new T.Vector3(...earth)},green:{value:new T.Vector3(...green)},sand:{value:new T.Vector3(...sand)},damp:{value:new T.Vector3(...before?before.rake.lump.map(v=>1-(1-v)*Math.max(before.rake.turned,before.rake.clod)) as C:[1,1,1])}}
 const material=new T.MeshStandardMaterial({name:'Clods',roughness:.96,metalness:0,side:T.DoubleSide})
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{now,sunAt,wetHere,focus,...paint})
  s.vertexShader=fly+s.vertexShader.replace('#include <beginnormal_vertex>',place).replace('#include <begin_vertex>','vec3 transformed=lump_;')
  s.fragmentShader=`uniform vec3 earth,green,sand,damp;uniform float wetHere;varying float made_;varying vec3 own_;varying vec2 luck_;
   float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=fract(sin(vec4(0.,57.,113.,170.)+dot(i,vec3(1.,57.,113.)))*437.58),b=fract(sin(vec4(1.,58.,114.,171.)+dot(i,vec3(1.,57.,113.)))*437.58);vec4 x=mix(a,b,f.x);vec2 y=mix(x.xz,x.yw,f.y);return mix(y.x,y.y,f.z);}
  `+s.fragmentShader.replace('#include <color_fragment>',`
   float grain_=n3(own_*5.+luck_.x*40.)*.6+n3(own_*13.+luck_.x*90.)*.4,shade_=.62+.70*grain_;
   vec3 soil_=earth*mix(.78,1.32,luck_.x)*shade_;
   // Fine pale roots hold it together.
   soil_=mix(soil_,vec3(.30,.25,.17),.42*smoothstep(.70,.80,n3(own_*vec3(9.,2.2,9.)+luck_.x*30.))*step(.5,luck_.y)*step(luck_.y,1.5));
   vec3 leaf_=green*mix(.55,1.35,smoothstep(2.,3.,made_))*mix(.85,1.15,luck_.x);
   vec3 felt_=mix(green*.62,vec3(.20,.165,.085),.35+.4*grain_)*shade_;
   // What was kicked up in the last quarter of an hour is still dark, what lies longer is as pale as the rest.
   diffuseColor.rgb=luck_.y>1.5?sand*(luck_.y>2.5?mix(damp,vec3(.76,.74,.70),smoothstep(3.50,4.,luck_.y)):vec3(mix(.70,.98,luck_.x)))*(.74+.42*grain_):made_>1.5?leaf_:mix(soil_,felt_,smoothstep(.35,.9,made_));
   diffuseColor.rgb*=1.-.45*wetHere*step(made_,1.5);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness-.42*wetHere*step(made_,1.5);')
   // No face of a lump is smooth.
   .replace('#include <normal_fragment_maps>',`if(made_<1.5){vec3 b_=vec3(n3(own_*7.+3.),n3(own_*7.+19.),n3(own_*7.+41.))-.5;normal=normalize(normal+1.1*b_);}`)
 }
 material.customProgramCacheKey=()=>'clods'
 // The shadow of a lump on the ground under it. The map of the sun has a texel of two centimetres and cannot hold one.
 const dark=new T.MeshBasicMaterial({name:'Shade of clods',color:0,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})
 dark.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{now,sunAt,wetHere,shaded,focus})
  s.vertexShader=fly+s.vertexShader.replace('#include <begin_vertex>',`
   vec3 c_;float turn_,lies_;vec3 transformed=vec3(0.,-900.,0.);own_=position;made_=made;luck_=vec2(0.);
   if(there(c_,turn_,lies_)){
    float w_=trait.x*grown(),t=clamp((now-home.w)/120./rest.w,0.,1.),ground=mix(home.y-.01,rest.y-trait.x*.4,t),up=max(0.,c_.y-ground),long_=min(3.2,1./max(.18,sunAt.y));
    vec2 to=-sunAt.xz/max(.18,sunAt.y),way=length(to)>.01?normalize(to):vec2(1.,0.),q=position.xz*w_*(1.25+up*.35);
    q.x*=mix(1.,long_,.6);transformed=vec3(c_.x+to.x*(up+w_*.25)+q.x*way.x-q.y*way.y,ground+.004,c_.z+to.y*(up+w_*.25)+q.x*way.y+q.y*way.x);luck_=vec2(1./(1.+up*2.2),0.);
   }`)
  s.fragmentShader='uniform float shaded;varying vec3 own_;varying vec2 luck_;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.a=shaded*luck_.x*smoothstep(1.,.35,length(own_.xz));if(diffuseColor.a<.01)discard;')
 }
 dark.customProgramCacheKey=()=>'clods-shade'
 const group=new T.Group();group.name='Clods'
 const make=(shape:{at:number[],normal:number[],made:number[]},room:number):Set=>{
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(shape.at,3));g.setAttribute('normal',new T.Float32BufferAttribute(shape.normal,3));g.setAttribute('made',new T.Float32BufferAttribute(shape.made,1));g.instanceCount=0
  const data=['home','push','rest','trait'].map(n=>{const a=new T.InstancedBufferAttribute(new Float32Array(room*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a})
  const mesh=new T.Mesh(g,material);mesh.name='Clods';mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;group.add(mesh)
  let shade:T.Mesh|undefined
  if(!low){
   const q=new T.InstancedBufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,-1,0,1,1,0,-1,1,0,-1,-1,0,1,1,0,1],3));q.setAttribute('made',new T.Float32BufferAttribute([0,0,0,0,0,0],1));for(const [i,n] of ['home','push','rest','trait'].entries())q.setAttribute(n,data[i])
   q.instanceCount=0;shade=new T.Mesh(q,dark);shade.name='Shade of clods';shade.frustumCulled=false;shade.matrixAutoUpdate=false;shade.renderOrder=3;group.add(shade)
  }
  return {mesh,shade,room,data,next:0,used:0,first:0,count:0}
 }
 const small=make(ball(low?0:1),low?700:4200),sods=make(turfPiece(low?14:34),low?60:360),sets=[small,sods],below=under(c)
 type Made={k:number,to:number,from:[number,number],many:[number,number]}
 const made:Made[]=[],open:number[]=[];let ride:Ground|undefined,seen=NaN,shown=0
 const put=(set:Set,l:Lump)=>{
  const i=set.next;set.next=(i+1)%set.room;set.used=Math.min(set.room,set.used+1);if(!set.count)set.first=i;set.count++
  const [home,push,rest,trait]=set.data;home.setXYZW(i,l.x,l.y,l.z,l.tick);push.setXYZW(i,l.vx,l.vy,l.vz,l.rolls);rest.setXYZW(i,l.rx,l.ry,l.rz,l.falls);trait.setXYZW(i,l.size,l.seed,l.gone?-1:l.hop,l.kind)
 }
 const write=(k:number,g:Ground)=>{
  const p=g.print(k),from:[number,number]=[small.next,sods.next],many:[number,number]=[0,0]
  // In a sand ring the course knows nothing of its sand. The ring does.
  const all=lumpsOf(ringSand&&p.surface==='turf'?{...p,surface:'fibre'}:p,below,wetness(p.to),low?.45:1)
  for(const l of all){const s=l.kind===sod?1:0;put(sets[s],l);many[s]++}
  made.push({k,to:p.to,from,many});if(made.length>1200)made.splice(0,200)
 }
 function wipe(){made.length=open.length=0;shown=0;for(const s of sets){s.next=s.used=s.count=0}}
 function follow(g:Ground,tick:number){
  if(g===ride&&tick===seen)return
  if(g!==ride){ride=g;wipe()}
  else if(tick<seen){
   // Back in time: what has not been thrown yet is taken out again.
   for(let m=made.at(-1);m&&m.to>tick;m=made.at(-1)){
    made.pop();for(const [i,s] of sets.entries()){const home=s.data[0];for(let j=0;j<m.many[i];j++)home.setW((m.from[i]+j)%s.room,1e9);if(m.many[i]){s.next=m.from[i];s.first=0;s.count=s.room}}
   }
   // Far back the older ones may have been written over: lay them out anew.
   if(seen-tick>240||made.length<40)wipe()
   else{const have=new Set(made.map(m=>m.k)),low_=made[0].k;open.length=0;shown=low_;while(shown<g.count&&g.print(shown).from<=tick){if(!have.has(shown))open.push(shown);shown++}}
  }
  seen=tick
  if(!made.length&&!open.length&&!shown){
   // A jump into the middle of a ride: only as far back as there is room for.
   let end=0;while(end<g.count&&g.print(end).from<=tick)end++;shown=Math.max(0,end-(low?320:700))
  }
  for(;shown<g.count&&g.print(shown).from<=tick;shown++)open.push(shown)
  open.sort((a,b)=>a-b)
  for(const k of open.filter(k=>{const to=g.print(k).to;return !!to&&to<=tick}).sort((a,b)=>g.print(a).to-g.print(b).to||a-b)){write(k,g);open.splice(open.indexOf(k),1)}
 }
 // The squares round the horse. When he comes into the next one, only those that are new are written.
 const lain=before&&make(ball(0),across*across*most),laid:string[]=[]
 if(lain){lain.used=lain.room;lain.mesh.name='Lumps in the ring';for(const m of [lain.mesh,lain.shade])if(m)(m.geometry as T.InstancedBufferGeometry).instanceCount=lain.room;group.remove(lain.mesh);scene.add(lain.mesh);if(lain.shade){group.remove(lain.shade);scene.add(lain.shade)}}
 const lay=(x:number,z:number)=>{
  if(!lain)return
  focus.value.set(x,z);const i0=Math.round(x/cell)-across/2,j0=Math.round(z/cell)-across/2,[home,,rest,trait]=lain.data;let fresh=false
  for(let i=i0;i<i0+across;i++)for(let j=j0;j<j0+across;j++){
   const at=(((i%across)+across)%across)*across+((j%across)+across)%across,key=i+','+j;if(laid[at]===key)continue
   laid[at]=key;fresh=true;const all=before!.square(i,j);for(let k=0;k<most;k++){const n=at*most+k,l=all[k],y=l?.25*l.size:-900;home.setXYZW(n,l?.x??0,y,l?.z??0,-1e9);rest.setXYZW(n,l?.x??0,y,l?.z??0,.06);trait.setXYZW(n,l?.size??0,l?.seed??0,0,3+(l?.dry??0))}
  }
  if(fresh)for(const a of [home,rest,trait])a.needsUpdate=true
 }
 lay(0,0);scene.add(group)
 return {group,sets,lay,follow,update(g:Ground|undefined,tick:number){
  if(g)follow(g,tick)
  group.visible=!!g;now.value=tick;wetHere.value=wetness(tick);sunAt.value.copy(sun.position).sub(sun.target.position).normalize();shaded.value=(c.night||c.circuit&&['hall','glass'].includes(stops[site].scene)?.26:.52)*(1-.5*wetHere.value)
  for(const s of sets){
   (s.mesh.geometry as T.InstancedBufferGeometry).instanceCount=s.used;s.mesh.visible=s.used>0;if(s.shade){(s.shade.geometry as T.InstancedBufferGeometry).instanceCount=s.used;s.shade.visible=s.used>0}
   if(!s.count)continue
   for(const a of s.data){a.clearUpdateRanges();if(s.first+s.count<=s.room)a.addUpdateRange(s.first*4,s.count*4);a.needsUpdate=true}
   s.count=0
  }
 },clear(){ride=undefined;seen=NaN;wipe()},dispose(){for(const s of lain?[...sets,lain]:sets){s.mesh.geometry.dispose();s.shade?.geometry.dispose()}material.dispose();dark.dispose();scene.remove(group);if(lain){scene.remove(lain.mesh);if(lain.shade)scene.remove(lain.shade)}}}
}

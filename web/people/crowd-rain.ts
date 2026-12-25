// The stand in the rain. Who came knew the sky: in drizzle hoods go up, in steady
// rain a third sits under umbrellas, others in capes, a few hold the programme over
// their heads, some sit it out, and where a roof is near whole groups have gone
// there. The weather is that of the ride (web/light/conditions.ts), and what each
// person does follows from the seconds of the ride alone: umbrellas open one after
// the other when it begins and come down slowly when it is over.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {conditionsOf,weather,weatherAt} from '../light/conditions'
import {natures} from './crowd-acting'
import {ringLight} from './crowd-light'
import {neckAt} from './crowd-necks'
import {flagged,others} from './crowd-rest'
import {drift,pairFrom,type Guest} from './crowd-parties'
import {dressOf,pale} from './crowd-wardrobe'

const {sin,cos,max,min,floor,PI,hypot,sqrt}=Math
const clip=(x:number)=>x<=0?0:x>=1?1:x,ease=(x:number)=>{const k=clip(x);return k*k*(3-2*k)},part=(x:number)=>x-floor(x)
export const Gear={none:0,umbrella:1,clear:2,cape:3,hood:4,paper:5} as const
export type Shower={
 from:number,to:number   // seconds of the ride in which it rains, far outside where it always does
 power:number            // how hard, 0 to 1
 during:boolean          // whether it begins while they sit there
 upwind:[number,number]} // where it comes from, x and z, longer in more wind
const least=.06,always=1e5
export function showerOf(course:Course|undefined):Shower|undefined{
 if(!course)return
 const w=conditionsOf(course),k=w.change,first=w.rain>=least,then=(k?.rain??w.rain)>=least,now=weather()
 if(!first&&!then)return
 const turn=()=>{let a=k!.from,b=k!.to;for(let i=0;i<24;i++){const m=(a+b)/2;if((weatherAt(w,m,now).rain>=least)===first)a=m;else b=m}return b}
 const lean=min(.42,.045*w.wind[0])
 return {from:first?-always:turn(),to:then?always:turn(),power:first?w.rain:k!.rain,during:!first,upwind:[-sin(w.wind[1])*lean,cos(w.wind[1])*lean]}
}
// How far an umbrella is open, a hood up or a cape on. `wait` is the temper of its
// owner from 0 to 1. The same in the shaders below.
export const opening=(w:Shower,wait:number,seconds:number)=>ease((seconds-w.from-.4-8.6*wait)/.9)*(1-ease((seconds-w.to-2.5-15*part(wait*7.3))/2.4))
const openingGL=`
 uniform vec4 shower; // seconds of the ride, when it begins, when it ends, how wet they are
 float eased(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
 float donned(float wait){return eased((shower.x-shower.y-.4-8.6*wait)/.9);}
 float opening(float wait){return donned(wait)*(1.-eased((shower.x-shower.z-2.5-15.*fract(wait*7.3))/2.4));}`
export const rainGL=openingGL

// Who wears or holds what. Leaves out those who have gone under a roof.
export function rainOn(list:Guest[],w:Shower,over:(p:Guest)=>boolean):Guest[]{
 const k=w.power,own=(g:Guest,n:number)=>part(sin(g.phase*(31.7+n*7.1)+g.x*3.1+g.z*5.3+n)*43758.5453)
 const taking=(g:Guest)=>g.who!==undefined&&(g.sheet==='seated'?g.who>=flagged&&g.who<others:g.sheet==='standing'&&g.who>=16),gone=w.during?0:.06+.36*sqrt(k)
 const out=list.filter(g=>{g.dry=over(g);return g.dry||taking(g)||drift(g.x+9,g.z*1.3-g.y*2,4.4)+.14*(own(g,1)-.5)>gone})
 // As shares of all who sit in the open.
 const umbrella=min(.80,clip((k-.1)*1.22)*(k>.6?1.1:1)*.92),cape=.04+.40*clip(k-.1),hood=.42-.12*k,paper=k>.3?.05:.02
 const nature=natures(out),shades=new Map<string,Guest[]>(),cell=(x:number,z:number)=>floor(x/2)+','+floor(z/2)
 // Nobody builds a wall of umbrellas: a third one in a row stays in the bag.
 const wall=(g:Guest)=>{let n=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of shades.get(cell(g.x+2*a,g.z+2*b))??[]){const dx=q.x-g.x,dz=q.z-g.z,s=sin(g.yaw),c=cos(g.yaw);if(Math.abs(q.y-g.y)<.2&&Math.abs(dx*s+dz*c)<.5&&Math.abs(dx*c-dz*s)<1.9)n++;else if(q.y-g.y<-.2&&dx*s+dz*c>0&&hypot(dx,dz)<1.25)n+=.6}return n>=2}
 const partner=new Map<number,number>();nature.forEach((n,i)=>{if(!n.first)partner.set(n.pair,i)})
 out.forEach((g,i)=>{
  if(g.dry||g.gear!==undefined)return
  const n=nature[i];g.wait=own(g,2)
  if(taking(g)){
   // The press, stewards and the crew have a job and a dark cape. Flags and wavers get wet.
   g.gear=g.sheet==='standing'&&g.who!>=24?own(g,3)<.35+.6*k?Gear.cape:Gear.hood:g.sheet==='standing'&&g.who!>=21?Gear.hood:Gear.none;g.dye=[0x1d222b,0x232a22,0x2a2c31][floor(3*own(g,4))];return
  }
  const two=g.sheet==='rail'&&g.who!>=pairFrom,mate=n.side&&n.first?partner.get(i):undefined,r=own(g,5)
  const covers=mate!==undefined||n.side===0?umbrella*.86:0
  if((n.side===0||n.first)&&r<covers&&!wall(g)){
   g.gear=Gear.umbrella;g.shares=n.side*(mate===undefined?0:.5);if(mate!==undefined){out[mate].gear=Gear.none;out[mate].dry=true;out[mate].under=g}
   const key=cell(g.x,g.z),l=shades.get(key);if(l)l.push(g);else shades.set(key,[g]);return
  }
  const q=own(g,6)*(1-(n.side===0||n.first?covers:0)*.6)
  g.gear=two?Gear.none:q<cape?own(g,7)<.46?Gear.clear:Gear.cape:q<cape+hood?Gear.hood:q<cape+hood+paper&&g.sheet==='seated'&&g.who!%3?Gear.paper:Gear.none
  g.dye=g.gear===Gear.cape?[0x2b568f,0x2b568f,0x1f2a3f,0xb8912c,0x9b2b26,0x2f5b46,0xb9bdbb,0x1c1f25][floor(8*own(g,8))]:g.cloth
 })
 return out
}

const white=0xc9cbc8,plain=[0x111216,0x14161c,0x171b28,0x1d2027,0x121519,0x241c1c,0x1b2a24,0x15181d]
const golf=[[0x1b2440,white],[0x1d3b2c,white],[0x8a2320,white],[0x14161a,0x74797e],[0x1f4b85,0xc79a2c],[0x4c1f29,0xb9ae98],[0x14161a,0xb3872a]]
// The colours of one umbrella: dark ones first, then those that people here like.
function silk(g:Guest,course:Course|undefined,r:(n:number)=>number){
 const d=dressOf(course),q=r(11),pick=(a:number[],n:number)=>a[floor(a.length*r(n))]
 if(q<.50)return {a:pick(plain,12),b:0,mode:0,wide:.54+.06*r(13)}
 if(q<.80)return {a:pick([...d.some,...d.most].filter(c=>!pale(c)),12),b:0,mode:0,wide:.52+.07*r(13)}
 if(q<.88)return {a:pick([...d.rare,0xa3211d,0xc9961f,0x1f5fa8],12),b:0,mode:0,wide:.48+.05*r(13)}
 const [a,b]=golf[floor(golf.length*r(12))];return {a,b,mode:q<.96?1:2,wide:.60+.08*r(13)}
}

type Live={ride:{value:T.Vector4},mood:{value:T.Vector4}}
export type Rain=ReturnType<typeof rain>
// Three meshes: umbrellas, capes with a hood, and hoods with the programmes.
export function rain(sc:T.Scene,list:Guest[],w:Shower,course:Course|undefined,low:boolean,live:Live&Record<string,{value:unknown}>,acting:string,necks:()=>T.DataTexture,seen:{stage?:{value:T.DataTexture}}){
 const shower={value:new T.Vector4(0,w.from,w.to,0)},gust={value:new T.Vector3(w.upwind[0],w.upwind[1],0)},now=weather(),set=course&&conditionsOf(course),slots:{slot:T.InstancedBufferAttribute,of:Int32Array}[]=[]
 const bounce=ringLight(!!stops[course?.circuit?.site??0].sand,false,!!course?.night)
 const figure=!low,at_=new Map(list.map((p,i)=>[p,i]))
 const own=(g:Guest,n:number)=>part(sin(g.phase*(17.3+n*5.9)+g.x*2.3+g.z*7.7+n*1.7)*24634.6345)
 const wear=(name:string,some:Guest[],g:T.InstancedBufferGeometry,m:T.MeshStandardMaterial|T.MeshLambertMaterial,extra:(p:Guest)=>[number[],number[],number[]])=>{
  if(!some.length)return
  const n=some.length,place=new Float32Array(n*4),trait=new Float32Array(n*4),cell=new Float32Array(n*4),dyeA=new Float32Array(n*4),dyeB=new Float32Array(n*4),hold=new Float32Array(n*4),box=new T.Box3(),at=new T.Vector3()
  some.forEach((p,i)=>{
   const [a,b,h]=extra(p),two=p.sheet==='rail'&&p.who!>=pairFrom,seated=p.sheet==='seated'
   place.set([p.x,p.y,p.z,p.yaw],i*4);trait.set([p.who??0,p.phase,(p.mirror?-1:1)*p.size*(two?131/112:1),p.follow??1],i*4)
   cell.set([neckAt[p.sheet],seated?128/118:128/131,seated?176/118:256/131,seated?1:0],i*4);dyeA.set(a,i*4);dyeB.set(b,i*4);hold.set(h,i*4);box.expandByPoint(at.set(p.x,p.y,p.z))
  })
  for(const [k,v] of [['place',place],['trait',trait],['cell',cell],['dyeA',dyeA],['dyeB',dyeB],['hold',hold]] as const)g.setAttribute(k,new T.InstancedBufferAttribute(v,4))
  const slot=new T.InstancedBufferAttribute(new Float32Array(n).fill(-1),1);slot.setUsage(T.DynamicDrawUsage);g.setAttribute('slot',slot)
  const of=new Int32Array(list.length).fill(-1);some.forEach((p,i)=>{of[at_.get(p)!]=i});slots.push({slot,of})
  g.instanceCount=n;box.expandByScalar(2.6);g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere())
  const mesh=new T.Mesh(g,m);mesh.name=name;mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;sc.add(mesh);return mesh
 }
 const head=(name:string)=>`
 attribute vec4 place,trait,cell,dyeA,dyeB,hold;attribute float slot;uniform vec3 gust;
 ${figure?`uniform highp sampler2D stage;\n #define SLOT(i) texelFetch(stage,ivec2(i,int(slot+.5)),0)`:''}
 ${openingGL}
 // ${name}`
 const compile=<M extends T.Material>(m:M,vertex:string,main:string,fragment:(q:string)=>string)=>{
  m.side=T.DoubleSide
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,live,{shower,gust,neckTable:{value:necks()},bounce:{value:bounce}},figure&&seen.stage?{stage:seen.stage}:{})
   s.vertexShader=vertex+'\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>',main)
   s.fragmentShader=fragment(s.fragmentShader)
  }
  m.customProgramCacheKey=()=>'crowd-rain-'+vertex.length+low;return m
 }
 const material=(rough:number)=>low?new T.MeshLambertMaterial():new T.MeshStandardMaterial({roughness:rough})

 // —— Umbrellas ——
 // Eight gores between eight ribs, a shaft and a grip. `local` is the gore, the side
 // from -1 to 1 and the way out to the rim. Shaft and grip count as gore -1 and -2.
 const v:number[]=[],tri=(...p:number[][])=>{for(const q of p)v.push(...q)}
 for(let k=0;k<8;k++){
  const a=[k,-1,.52],b=[k,1,.52],A=[k,-1,1],B=[k,1,1],M=[k,0,1];if(low)tri([k,0,0],A,B);else tri([k,0,0],a,b,a,A,M,a,M,b,b,M,B)
 }
 for(const [part_,n] of low?[[-1,2]]:[[-1,3],[-2,4]])for(let i=0;i<n;i++){const p=(j:number,e:number)=>[part_,j%n/n*2*PI,e];tri(p(i,0),p(i+1,0),p(i+1,1),p(i,0),p(i+1,1),p(i,1))}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 const canopies=wear('Umbrellas',list.filter(p=>p.gear===Gear.umbrella),g,compile(material(.52),head('umbrella')+`
 uniform vec4 ride;varying vec3 slope_,silkA,silkB;varying vec4 at_;`,`
  vec3 facing=vec3(sin(place.w),0.,cos(place.w)),right=vec3(-facing.z,0.,facing.x);float size=abs(trait.z)*hold.w,flip=sign(trait.z),o=opening(hold.x),rise=eased(o*2.4),spread=eased(o*1.5-.5);
  vec3 grip=place.xyz+size*(facing*mix(.22,.27,cell.w)+right*flip*.13+vec3(0.,mix(1.30,.93,cell.w),0.));
  ${figure?`if(slot>-.5){vec4 w1=SLOT(61),pl=SLOT(52);float s=sin(pl.w),c=cos(pl.w),z=SLOT(53).w;grip=mix(grip,pl.xyz+abs(z)*(vec3(s,0.,c)*(w1.x+.055)+vec3(0.,w1.y+.03,0.))+z*vec3(-c,0.,s)*(w1.z-.02),SLOT(57).w);}`:''}
  // Over the head, over whoever shares it, and into the wind.
  float sway=sin(ride.y*1.3+trait.y*7.)*.5+sin(ride.y*2.9+trait.y*3.)*.3;
  vec3 axis=normalize(vec3(gust.x,0.,gust.y)*(1.+.35*sway)*(.6+.8*fract(trait.y*2.17))+vec3(0.,1.,0.)-facing*mix(.12,.22,cell.w)+right*(hold.y*.62-flip*(hold.y==0.?.13:.05))+.10*vec3(sin(trait.y*13.)+.12*sway,0.,cos(trait.y*17.))*(1.+.4*gust.z));
  axis=normalize(mix(vec3(facing.x*.5,1.,facing.z*.5),axis,spread));
  vec3 X=normalize(cross(axis,vec3(.3,.1,1.))),Z=cross(X,axis),transformed;float R=dyeA.w,L=mix(.70,.74,cell.w)*size*(.35+.65*rise);vec3 top=grip+axis*L;
  if(position.x>-.5){
   float r=position.z,rim=step(.99,r),mid=1.-abs(position.y),a=(position.x+.5+.5*position.y)*.785398+hold.z,c=(position.x+.5+.22*position.y)*.785398+hold.z;
   vec3 out_=X*cos(a)+Z*sin(a),flat_=X*cos(c)+Z*sin(c);float far=r*R*(1.-.05*rim*mid);
   vec3 closed=out_*.030*step(.01,r)*(1.+.5*mid)-axis*r*R*.97,spreads=out_*far*.95-axis*R*(.45*pow(r,1.9)-.035*rim*mid);
   transformed=top+mix(closed,spreads,spread)*step(.002,o);slope_=normalize(mix(out_,axis+flat_*.66*pow(max(r,.01),.8),spread));at_=vec4(position.y,r,position.x,0.);
  }else{
   float grip_=step(position.x,-1.5),e=position.z;vec3 out_=X*cos(position.y)+Z*sin(position.y);
   transformed=(grip_>.5?grip+axis*mix(-.085,.055,e):mix(grip,top+axis*.045,e))+out_*mix(.0065,.0155,grip_);transformed=mix(top,transformed,step(.002,o));slope_=out_;at_=vec4(0.,e,position.x,0.);
  }
  silkA=dyeA.rgb;silkB=dyeB.rgb;at_.w=dyeB.w;`,q=>'varying vec3 slope_,silkA,silkB;varying vec4 at_;uniform vec3 bounce;float below;\n'+q
  .replace('#include <map_fragment>',`
  vec3 n_=normalize(slope_);below=0.;
  if(at_.z>-.5){
   float gore=floor(at_.z+.5),two=at_.w<.5?0.:at_.w<1.5?mod(gore,2.):step(.80,at_.y);vec3 silk=mix(silkA,silkB,two);below=step(0.,dot((viewMatrix*vec4(n_,0.)).xyz,-vViewPosition)*-1.);below=1.-below;
   float near_=fwidth(at_.x),rib=smoothstep(max(.045,near_*1.4),0.,1.-abs(at_.x))*min(1.,.05/max(near_,.001));
   // Drops stand on the cloth and gather towards the rim. From below the ribs show.
   silk*=mix(1.-.16*rib,1.,below);silk=mix(silk,vec3(.32,.33,.35),.55*rib*below*step(.05,at_.y));
   silk*=1.+.10*smoothstep(.96,1.,at_.y)-.08*at_.y*(1.-below);diffuseColor.rgb=silk;
  }else diffuseColor.rgb=at_.z<-1.5?vec3(.018,.016,.015):vec3(.20,.21,.22);`)
  .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(n_,0.)).xyz);if(below>.5)normal=-normal;')
  .replace('#include <aomap_fragment>',`#include <aomap_fragment>
  reflectedLight.indirectSpecular*=.45;
  // What falls on top comes through as the colour of the cloth, and the ring lights it from below.
  if(below>.5){reflectedLight.directDiffuse*=.15;float l=dot(reflectedLight.indirectDiffuse,vec3(.3333))/max(.02,dot(diffuseColor.rgb,vec3(.3333)));reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*.62*(vec3(1.)+bounce)+.55*l*diffuseColor.rgb*sqrt(diffuseColor.rgb);}`)),p=>{
  const s=silk(p,course,n=>own(p,n)),a=new T.Color(s.a),b=new T.Color(s.b),dull=.82+.3*own(p,14)
  return [[a.r*dull,a.g*dull,a.b*dull,(s.wide+(p.shares||p.sheet==='rail'&&p.who!>=pairFrom?.05:0))*(p.size<.88?.9:1)],[b.r*dull,b.g*dull,b.b*dull,s.mode],[p.wait??0,p.shares??0,6.283*own(p,15),p.sheet==='rail'&&p.who!>=pairFrom?.80:1]]
 })

 // —— Capes and hoods ——
 // `position` is where a point lies on somebody who sits, `upright` on somebody who
 // stands. Hood and shoulders are measured from the head, the rest from the hips.
 // `bound` says which of them, and `turn` the way the cloth faces.
 const garment=(whole:boolean)=>{
  const sit:number[]=[],up:number[]=[],bound:number[]=[],turn:number[]=[],index:number[]=[],bands:[number,number,number][]=[[.092,.205,.093],[.02,.226,.113],[-.072,.196,.106],[-.138,.09,.052]],N=13
  let k=0;const add=(a:number[],b:number[],part_:number,n:number[])=>{sit.push(...a);up.push(...b);bound.push(part_);turn.push(...n);return k++}
  for(const [i,[x,top,wide]] of bands.entries())for(let j=0;j<N;j++){const q=(j/(N-1)-.5)*2*2.45,y=.066+(top-.066)*cos(q)*(cos(q)<0?.95:1),p=[x-(i===0?.035*max(0,-cos(q)):0)+(i===0?.012*cos(q):0),y,wide*sin(q)*(Math.abs(q)>1.6?.92:1)];add(p,p,0,[i===0?.25:i===1?-.05:i===2?-.55:-1,cos(q),sin(q)])}
  for(let i=0;i<3;i++)for(let j=0;j<N-1;j++){const a=i*N+j,b=a+1,c=a+N,d=c+1;index.push(a,c,b,b,c,d)}
  // Rings from the collar down: middle, half depth, half width, height, and where they hang from.
  type Ring=[number,number,number,number]
  const rings:{s:Ring,u:Ring,bound:number}[]=[{s:[.0,.078,.082,-.045],u:[.0,.078,.082,-.045],bound:1},{s:[-.012,.122,.165,-.108],u:[-.012,.122,.165,-.108],bound:1},{s:[-.01,.150,.232,-.175],u:[-.01,.150,.232,-.175],bound:1}]
 if(!whole)rings.splice(0,3,{s:[-.004,.080,.084,-.030],u:[-.004,.080,.084,-.030],bound:1},{s:[-.022,.105,.128,-.088],u:[-.022,.105,.128,-.088],bound:1})
  if(whole)rings.push({s:[.085,.245,.295,.235],u:[.015,.205,.300,.22],bound:2},{s:[.185,.385,.325,.045],u:[.015,.235,.320,-.10],bound:2},{s:[.200,.415,.345,-.13],u:[.015,.265,.350,-.40],bound:2})
  const M=whole?10:8,start=k
  for(const [i,q] of rings.entries())for(let j=0;j<=M;j++){
   const a=j/M*2*PI,c=cos(a),s=sin(a),wave=i>3?1+.05*sin(a*3+i):1,p=(r:Ring,sits:boolean)=>[r[0]+r[1]*c*wave,r[3]+(sits&&i===5?.10*(1-c)*.6:0)+(sits&&i===4?.03*(1-c):0)+(i>3?.018*sin(a*5):0),r[2]*s*wave]
   add(p(q.s,true),p(q.u,false),q.bound,[c,i<(whole?3:1)?.9:!whole?.5:i===3?.35:i===4&&c>.2?.6:.08,s])
  }
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<M;j++){const a=start+i*(M+1)+j,b=a+1,c=a+M+1,d=c+1;index.push(a,b,c,b,d,c)}
  // The programme, folded in the middle like a roof.
  if(!whole){const o=k;for(const [x,y,z] of [[-.10,.205,-.15],[.17,.225,-.15],[-.10,.250,0],[.17,.270,0],[-.10,.205,.15],[.17,.225,.15]])add([x,y,z],[x,y,z],3,[0,1,z*2]);index.push(o,o+2,o+1,o+1,o+2,o+3,o+2,o+4,o+3,o+3,o+4,o+5)}
  const g=new T.InstancedBufferGeometry();for(const [n,a,s] of [['position',sit,3],['upright',up,3],['bound',bound,1],['turn',turn,3]] as const)g.setAttribute(n,new T.Float32BufferAttribute(a,s));g.setIndex(index);return g
 }
 const cloth=(whole:boolean)=>compile(material(whole?.36:.62),head(whole?'cape':'hood')+acting+`
 attribute vec3 upright,turn;attribute float bound;uniform sampler2D neckTable;varying vec3 slope_,dye_,on_;varying vec2 kind_;
 vec3 neckOf(float k){int i=int(k+.5)+int(cell.x+.5);return texelFetch(neckTable,ivec2(i%64,i/64),0).xyz;}
 vec3 moved(vec4 q,vec4 d,vec3 p){p+=2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);return p+2.*(q.w*d.xyz-d.w*q.xyz+cross(q.xyz,d.xyz));}
 vec3 spun(vec4 q,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}`,`
  float o=donned(hold.x);if(hold.w>4.5)o=opening(hold.x);
  vec3 facing=vec3(sin(place.w),0.,cos(place.w)),right=vec3(-facing.z,0.,facing.x),eye=cameraPosition-place.xyz;eye.y=0.;eye=normalize(eye);
  float size=abs(trait.z),flip=sign(trait.z),seated=cell.w,up_,rise_,pose_=act(0.,up_,rise_);if(pose_>3.5)pose_=1.;
  vec3 local=mix(upright,position,seated);
  // Where the card has its head, by the same table and the same turn as the card.
  vec2 horse=ride.xz-place.xz;float gap=length(horse),seen=atan(dot(horse,right.xz),dot(horse,facing.xz)),keen=mix(.30+.55*fract(trait.y*4.7),.94+.12*fract(trait.y*4.7),mood.x),reach=trait.w*keen*smoothstep(150.,35.,gap),aim=clamp(seen,-1.3,1.3);
  float first=seated>.5?trait.x*25.+pose_*5.:trait.x*8.;vec3 n0=neckOf(first);float whole=step(1.5,n0.y),turned=aim*mix(.24,seated>.5?.66:.80,whole)*reach,gaze=turned+clamp(mix(-n0.z*flip,aim-turned,min(1.,reach)),-1.02,1.02);
  float view=atan(dot(eye,right),dot(eye,facing)),a=(mod(view-turned+3.14159265,6.2831853)-3.14159265)*flip,turn_=seated>.5?clamp(a/.50615+2.,0.,4.):mod(a/.785398+8.,8.),i0=seated>.5?min(3.,floor(turn_)):floor(turn_),i1=seated>.5?i0+1.:mod(i0+1.,8.);
  vec2 stem=mix(neckOf(first+i0).xy,neckOf(first+i1).xy,smoothstep(.22,.78,turn_-i0));if(stem.y>1.5)stem.y=.70;
  vec3 across=normalize(cross(vec3(0.,1.,0.),eye)),base=place.xyz+eye*mix(.05,.24,seated)+vec3(0.,${'.17'}*rise_*seated,0.);
  float w_=bound<.5||bound>2.5?gaze:turned,cs=cos(w_),sn=sin(w_);vec3 f_=facing*cs+right*sn,r_=right*cs-facing*sn;
  vec3 nape=base+across*((stem.x-.5)*flip*cell.y*size)+vec3(0.,(stem.y*cell.z-mix(.02,0.,seated)+.035)*size,0.)-f_*.01,hips=place.xyz+eye*mix(.05,.16,seated)+vec3(0.,(mix(.93,.53,seated)+.17*rise_*seated)*size,0.);
  vec3 grow=bound>1.5&&bound<2.5?vec3(local.x,mix(.30,local.y,o),local.z):local;
  vec3 transformed=(bound>1.5&&bound<2.5?hips:nape)+size*(f_*grow.x+vec3(0.,grow.y,0.)+r_*grow.z*flip);slope_=f_*turn.x+vec3(0.,turn.y,0.)+r_*turn.z*flip;
  ${figure?`if(slot>-.5){
   vec4 pl=SLOT(52);float s=sin(pl.w),c=cos(pl.w),z=SLOT(53).w,k=SLOT(55).x;vec3 p,n=turn,j=SLOT(63).xyz;
   if(bound<.5||bound>2.5){p=moved(SLOT(10),SLOT(11),j+local);n=spun(SLOT(10),n);}
   else if(bound<1.5){p=moved(SLOT(6),SLOT(7),j+local);n=spun(SLOT(6),n);}
   else p=moved(SLOT(0),SLOT(1),vec3(0.))+grow;
   vec3 x=pl.xyz+abs(z)*(vec3(s,0.,c)*p.x+vec3(0.,p.y,0.))+z*vec3(-c,0.,s)*p.z;transformed=mix(transformed,x,k);slope_=mix(slope_,vec3(s,0.,c)*n.x+vec3(0.,n.y,0.)+vec3(-c,0.,s)*n.z*flip,k);}`:''}
  // Hoods come up from the nape. Whatever is not worn is no larger than a point.
  if(bound<.5){vec3 back_=nape-f_*.10-vec3(0.,.03,0.);${figure?'if(slot>-.5)back_=transformed;':''}transformed=mix(back_,transformed,eased(o*1.2));}
  if(o<.01||(bound>2.5)!=(hold.w>4.5))transformed=place.xyz;
  kind_=vec2(hold.w,bound);on_=vec3(atan(turn.z,turn.x),local.y,trait.y);dye_=dyeA.rgb*dyeA.w;`,q=>`varying vec3 slope_,dye_,on_;varying vec2 kind_;uniform float grain;uniform vec3 bounce;
`+q.replace('#include <map_fragment>',`
  float crease=0.;vec3 n_=normalize(slope_);vec3 v_=normalize(vViewPosition),m_=(viewMatrix*vec4(n_,0.)).xyz;float inner=step(dot(m_,v_),-.02);
  if(kind_.x>1.5&&kind_.x<3.5){
   // Thin plastic falls in long creases and shines on them.
   float f=sin(on_.x*7.+2.*sin(on_.y*9.+on_.z*5.)+on_.z*9.)+.6*sin(on_.x*15.+on_.y*21.+on_.z*3.);crease=smoothstep(.35,1.35,f);n_=normalize(n_+.22*f*vec3(-n_.z,.25,n_.x));
  }
  if(kind_.x<2.5){float rim=1.-abs(dot(normalize(m_),v_)),there=.13+.38*crease+.55*rim*rim+(kind_.y<.5?.05:0.);if(fract(52.9829189*fract(dot(gl_FragCoord.xy+grain,vec2(.06711056,.00583715))))>there)discard;}
  diffuseColor.rgb=kind_.x<2.5?vec3(.62,.65,.67):kind_.x>4.5?mix(vec3(.66,.64,.60),vec3(.12,.25,.45),step(.6,fract(on_.z*3.+on_.x))):dye_;if(inner>.5)diffuseColor.rgb*=.42;`)
  .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(n_,0.)).xyz);if(dot(normal,v_)<0.)normal=-normal;')
  .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=vec3(.92)+bounce*(.45-.4*dot(normal,viewMatrix[1].xyz));'))
 const dyed=(p:Guest):[number[],number[],number[]]=>{const c=new T.Color(p.dye??p.cloth),v_=.76+.24*((p.phase*9.73%1+1)%1);return [[c.r,c.g,c.b,(p.gear===Gear.hood?v_*.62:.8+.3*own(p,3))*p.shade],[0,0,0,0],[p.wait??0,0,0,p.gear??0]]}
 const capes=wear('Capes',list.filter(p=>p.gear===Gear.clear||p.gear===Gear.cape),garment(true),cloth(true),dyed),hoods=wear('Hoods',list.filter(p=>p.gear===Gear.hood||p.gear===Gear.paper),garment(false),cloth(false),dyed)
 return {shower,canopies,capes,hoods,
  // What the figures ask: how wet somebody is, and how far the umbrella is open.
  wet:(g:Guest,t:number)=>g.dry&&!g.under?0:shower.value.w*(1-(g.gear===Gear.umbrella?opening(w,g.wait!,t):g.under?opening(w,g.under.wait!,t):g.gear===Gear.clear||g.gear===Gear.cape?.8*ease((t-w.from-.4-8.6*g.wait!)/.9):g.gear===Gear.hood?.45:0)),
  shaded:(g:Guest,t:number)=>g.gear===Gear.umbrella?opening(w,g.wait!,t):g.under?opening(w,g.under.wait!,t):0,
  open:(g:Guest)=>(t:number)=>opening(w,g.wait??0,t),
  // Which guests are figures in this picture, and in which row of the stage.
  seat(count:number,who:(slot:number)=>number){for(const {slot,of} of slots){const a=slot.array as Float32Array;a.fill(-1);for(let i=count-1;i>=0;i--){const j=who(i),k=j<0?-1:of[j];if(k>=0)a[k]=i}slot.needsUpdate=true}},
  read(s:Float32Array){const t=s[0]/120;if(set)weatherAt(set,t,now);shower.value.x=t;shower.value.w=min(1,1.25*now.wet)*(w.during?ease((t-w.from)/30):1);gust.value.z=now.gust-now.wind}
 }
}

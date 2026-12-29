// PEOPLE AS THEY STOOD. Ten men and women were scanned in the stances they fell into by themselves: arms folded, a cup in one
// hand, the telephone held up to film, the weight on one leg. No skeleton moves them, so nothing about them is a pose of ours. They
// take the places on their feet that lie closest to the ring, where a rider sees faces, and they do what somebody does who stands
// and looks on: they breathe, shift their weight and follow the horse with the head. Two books of them, one for warm days and one
// for cool ones, and one draw for all. Models: docs/assets.md. Made by tools/assets/people/posed.py and posed.mjs.
import * as T from 'three'
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {floorOf,inside} from '../../content/small'
import {packed} from '../view/packed'
import {picture} from '../view/textures'
import {Company,order} from './crowd-company'
import {crowdLight,crowdLit,toneOf} from './crowd-light'
import {pairFrom,type Guest} from './crowd-parties'
import {colourFor,coolness,dressOf} from './crowd-wardrobe'

const {max,min,hypot,sin,cos,floor}=Math
const part=(x:number)=>x-floor(x)
type Does='stands'|'walks'|'folded'|'phone'|'films'|'cup'|'calls'|'waves'|'points'|'holds'
type Row={who:string,pose:string,does:Does,neck:[number,number,number],tall:number,look:number,still:number,dyed:number,shirt?:number,corners:number,shape:[number,number][],levels:[number,number][]}
type One=Row&{position:Int16Array,slope:Int8Array,uv:Uint16Array,index:Uint16Array[]}
type Which='warm'|'cool'
type Book={unit:number,people:One[],tiles:T.Texture}
const books=new Map<Which,Book>(),coming=new Map<Which,Promise<void>>()
// Whoever has a coat on stays away until it is cold, and on a hot day nobody comes in a jumper.
const coats=new Set(['0015-009','0015-015','0027-004','0027-006','0027-015','0028-010','0028-016','0040-004','0040-012','0081-004','0081-010','0081-011','0112-007','0161-002','0161-007','0161-009','0161-011']),jumpers=new Set(['0112-018','0112-036','0112-045','0040-023','0040-031','0040-037','0023-029','0042-018'])
const idOf=(o:Row)=>o.who+'-'+o.pose
// Those who can be taken for somebody at work: on their feet, both hands free or folded, in shoes one can walk on sand in.
const handy=new Set(['0023-042','0023-054','0040-074','0040-086','0042-018','0102-034','0102-043','0023-017','0023-029','0040-023','0040-027','0040-037','0112-018'])
export const bookFor=(c:Course):Which=>coolness(c)<.95?'warm':'cool'
const comes=(c:Course)=>!!c.circuit&&!c.home&&(c.mode===0||c.mode===3)
export const posedReady=(c:Course)=>!comes(c)||coming.has(bookFor(c))&&(books.has(bookFor(c))||failed.has(bookFor(c)))
const failed=new Set<Which>()
export function loadPosed(c:Course){
 if(!comes(c))return Promise.resolve()
 const which=bookFor(c);let going=coming.get(which)
 if(!going)coming.set(which,going=(async()=>{
  const name='crowd/posed-'+which,layers=packed[name][2],[file,tiles]=await Promise.all([fetch('./'+name+'.bin'),picture(name,{srgb:true,layers,anisotropy:8,share:true})]);if(!file.ok)throw Error('no '+name)
  const b=await file.arrayBuffer(),n=new DataView(b).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))) as {unit:number,people:Row[]},from=4+n
  books.set(which,{unit:head.unit,tiles,people:head.people.map(r=>{const [p,s,u]=r.shape;return {...r,position:new Int16Array(b,from+p[0],p[1]),slope:new Int8Array(b,from+s[0],s[1]),uv:new Uint16Array(b,from+u[0],u[1]),index:r.levels.map(l=>new Uint16Array(b,from+l[0],l[1]))}})})
 })().catch(e=>{failed.add(which);console.warn('Nobody stands as he was scanned: '+(e as Error).message)}))
 return going
}

// ---------------------------------------------------------------- who stands where
export type Standing={x:number,y:number,z:number,yaw:number,size:number,flip:1|-1,i:number,phase:number,sky:number,packed:number,shade:number,dye?:number,guest:Guest}
export const mostPosed=64
// How far outside of the rail a place may be, and how high above the ring.
const reach=11,high=2.2
export function castPosed(c:Course|undefined,list:Guest[],jobs:Guest[],lens:readonly number[],keep:readonly number[]):{list:Guest[],jobs:Guest[],standing:Standing[]}{
 const nobody={list,jobs,standing:[] as Standing[]};if(!c||!comes(c))return nobody
 const book=books.get(bookFor(c));if(!book)return nobody
 const cool=coolness(c),site=c.circuit!.site,f=floorOf(c),dress=dressOf(c),crew=stops[site].crew,standing:Standing[]=[],gone=new Set<Guest>(),given:{x:number,z:number,o:One,dye?:number}[]=[]
 const wearing=(o:One)=>coats.has(idOf(o))?(cool>1.7?1:0):jumpers.has(idOf(o))?(cool<.25?0:cool<.95?.35:1):1
 // How often one sees somebody do that at a rail.
 const often:Record<Does,number>={stands:1,walks:.35,folded:1.1,phone:.55,films:.7,cup:.9,calls:.4,waves:.12,points:.4,holds:0}
 // The one whose last place is farthest away, and never the same stance twice in one picture.
 const ask=(x:number,z:number,own:number,work:boolean,beside?:string)=>{
  let best:One|undefined,far=-1e9;for(const [i,o] of book.people.entries()){
   const k=wearing(o)*(work?handy.has(idOf(o))?1:0:often[o.does]);if(!k||o.who===beside)continue
   let him=60,stance=90;for(const g of given){const d=hypot(g.x-x,g.z-z);if(g.o.who===o.who)him=min(him,d);if(g.o===o)stance=min(stance,d)}
   const v=work&&him<9?-99:1.3*him+.45*stance+(him<7?-60:0)+(stance<26?-30:0)+13*k*part(own*7.31+i*.618);if(v>far){far=v;best=o}}
  return far>(work?-1:-200)?best:undefined
 }
 const stand=(g:Guest,x:number,z:number,yaw:number,own:number,work:boolean,beside?:string)=>{
  const o=ask(x,z,own,work,beside);if(!o)return undefined;const r=(k:number)=>part(own*(17.3+k*9.7)+k*.37);let near=99;for(const q of given)if(q.o.who===o.who)near=min(near,hypot(q.x-x,q.z-z))
  // In the shirt of the crew, or in another one than his double farther along. The last look decides where the feet point: whoever was scanned with the head turned stands a little aslant.
  const dye=work?crew?.top??g.cloth:o.dyed&&(near<45||r(1)<.35)?colourFor(dress,cool,r(2),r(3)):undefined
  given.push({x,z,o,dye});standing.push({x,y:g.y,z,yaw:yaw-.55*o.look*(r(5)<.5?1:-1)+(r(4)-.5)*.5,size:(.975+.05*r(6))*(g.size>1.06?1.03:1),flip:r(5)<.5?1:-1,i:book.people.indexOf(o),phase:own,sky:g.sky,packed:g.packed,shade:g.shade,dye,guest:g});return o.who
 }
 // Those who stay at their post in the ring. Whoever has something to do with his hands keeps the figure that can do it.
 for(const g of jobs){
  if(standing.length>=mostPosed||g.job!=='hand'||g.walk||g.scan||g.gear||g.has||g.sits!==undefined||g.does&&!['behind','pockets','pocket','hips','leans'].includes(g.does)||g.size<.86)continue
  if(stand(g,g.x,g.z,g.yaw,part(sin(g.phase*12.9+g.x*4.1+site)*43758.5453),true))gone.add(g)
 }
 // First come the rows at the rail, and of those the ones beside a fence, where the pair goes by closest.
 const near=list.map(g=>({g,d:g.sheet==='seated'||g.job||g.role||g.gear||g.under||g.walk||g.scan||g.size<.86||g.y>high||g.y<-1||lens.includes(g.who??-1)||keep.includes(g.who??-1)&&g.sheet==='standing'?99:-inside(f,g.x,g.z)})).filter(o=>o.d<reach&&o.d>-3).map(o=>({...o,d:o.d+.3*min(24,...c.g.map(q=>hypot(q.p[0]-o.g.x,q.p[1]+o.g.z)))})).sort((a,b)=>a.d-b.d)
 for(const {g} of near){
  if(standing.length>=mostPosed)break
  const own=part(sin(g.x*12.9898+g.z*78.233+site)*43758.5453),s=sin(g.yaw),k=cos(g.yaw),back=g.sheet==='rail'?.14:0,x=g.x-s*back,z=g.z-k*back
  gone.add(g)
  // The two of a card for two stand half turned to each other.
  if(g.sheet==='rail'&&(g.who??0)>=pairFrom){const a=stand(g,x-k*.33,z+s*.33,g.yaw+.28,own,false);stand(g,x+k*.33,z-s*.33,g.yaw-.34,part(own*5.71+.3),false,a)}
  else stand(g,x,z,g.yaw,own,false)
 }
 return {list:list.filter(g=>!gone.has(g)),jobs:jobs.filter(g=>!gone.has(g)),standing}
}

// ---------------------------------------------------------------- the draw
const body=`
 uniform highp sampler2D posts;uniform vec4 ride;
 #define POST(i) texelFetch(posts,ivec2(i,post_),0)
 varying vec3 slope_;varying vec2 on_;varying vec4 around;varying float front_;flat varying vec4 dye_;flat varying vec2 is_;
 vec3 posed(){
  int post_=int(getIndirectIndex(gl_DrawID));vec4 place=POST(0),how=POST(1),neck=POST(3),more=POST(4);on_=uv;dye_=POST(2);is_=how.yw;
  vec3 p=position*UNIT,n=normal;float t=ride.y,ph=how.z*6.2832;
  // The head goes after the horse, as far as a neck does that without the shoulders, a little late and each in his own measure.
  float to=atan(ride.x-place.x,ride.z-place.z)-place.w;to=atan(sin(to),cos(to))*sign(how.x)-neck.w;to=atan(sin(to),cos(to));
  float turn=clamp(to*(.62+.3*fract(how.z*7.7)),-.62,.62)*smoothstep(2.3,1.3,abs(to))*(1.-more.x)+.07*sin(t*.37+ph)+.05*sin(t*.83+2.*ph);
  vec2 off=p.xz-neck.xz;turn*=smoothstep(neck.y-.045,neck.y+.075,p.y)*(1.-smoothstep(.20,.29,length(off)));
  float s=sin(turn),c=cos(turn);p.xz=neck.xz+vec2(c*off.x+s*off.y,-s*off.x+c*off.y);n.xz=vec2(c*n.x+s*n.z,-s*n.x+c*n.z);
  // Breath, and the weight that goes from one leg to the other.
  float chest=smoothstep(.60,.74,p.y/more.y)*smoothstep(.90,.80,p.y/more.y);p+=n*.0032*sin(t*(1.25+.4*fract(how.z*3.3))+ph)*chest*step(length(p.xz),.24);
  float up=p.y/more.y;p.xz+=up*up*vec2(.013*sin(t*.31+ph)+.006*sin(t*.71+ph*3.),.008*sin(t*.43+ph*2.));
  p.x*=sign(how.x);n.x*=sign(how.x);front_=p.z;around=vec4(more.z,more.w,p.y,distance(cameraPosition,place.xyz));p*=abs(how.x);
  s=sin(place.w);c=cos(place.w);slope_=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);return place.xyz+vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);
 }`
export function posedPeople(c:Course,standing:Standing[],live:Record<string,{value:unknown}>){
 const book=books.get(bookFor(c));if(!book||!standing.length)return
 const used=[...new Set(standing.map(s=>s.i))].sort((a,b)=>a-b),team=used.map(i=>book.people[i]),corners=team.reduce((n,o)=>n+o.corners,0),long=team.reduce((n,o)=>n+o.index.reduce((m,l)=>m+l.length,0),0)
 const position=new Int16Array(corners*4),slope=new Int8Array(corners*4),uv=new Uint16Array(corners*2),index=new Uint32Array(long),runs:[number,number][][]=[];let v=0,k=0
 for(const o of team){
  for(let i=0;i<o.corners;i++)for(let e=0;e<3;e++){position[(v+i)*4+e]=o.position[i*3+e];slope[(v+i)*4+e]=o.slope[i*3+e]}
  uv.set(o.uv,v*2);runs.push(o.index.map(l=>{const at=k;for(let i=0;i<l.length;i++)index[k++]=l[i]+v;return [at*4,l.length]}));v+=o.corners
 }
 const g=new T.BufferGeometry(),four=(a:T.TypedArray)=>new T.InterleavedBufferAttribute(new T.InterleavedBuffer(a,4),3,0,true)
 g.setAttribute('position',four(position));g.setAttribute('normal',four(slope));g.setAttribute('uv',new T.BufferAttribute(uv,2,true));g.setIndex(new T.BufferAttribute(index,1))
 g.boundingSphere=new T.Sphere(new T.Vector3(),1e4);g.boundingBox=new T.Box3(new T.Vector3(-1e4,-1e4,-1e4),new T.Vector3(1e4,1e4,1e4))
 // One line for each: the place, the size and who it is, the shirt, the neck, and what is round them.
 const wide=5,data=new Float32Array(wide*4*standing.length),posts=new T.DataTexture(data,wide,standing.length,T.RGBAFormat,T.FloatType),tone=new T.Color(),own=standing.map(s=>used.indexOf(s.i))
 standing.forEach((s,j)=>{const o=book.people[s.i],t=toneOf(s.phase),m=.80+.20*(t[0]+t[1])/2;tone.setHex(s.dye??0);data.set([s.x,s.y,s.z,s.yaw, s.size*s.flip,s.i,s.phase,s.shade*m, tone.r,tone.g,tone.b,s.dye===undefined?0:o.dyed, ...o.neck,o.look, max(o.still,o.does==='folded'?.35:0),o.tall,s.sky,s.packed],j*wide*4)});posts.needsUpdate=true
 const vertex=(s:T.WebGLProgramParametersWithUniforms)=>{
  s.uniforms.posts={value:posts};s.uniforms.ride=live.ride
  s.vertexShader=s.vertexShader.replace('#include <batching_pars_vertex>','#include <batching_pars_vertex>\n'+body.replace('UNIT',(32767/book.unit).toFixed(7))).replace('#include <batching_vertex>','mat4 batchingMatrix=mat4(1.);').replace('#include <begin_vertex>','vec3 transformed=posed();').replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
   .replace('#include <shadowmap_vertex>','\n#ifdef USE_SHADOWMAP\nworldPosition.xyz+=.034*normalize(slope_);\n#endif\n#include <shadowmap_vertex>')
 }
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.85,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  vertex(s);Object.assign(s.uniforms,live,{tiles:{value:book.tiles}})
  s.fragmentShader=`uniform mediump sampler2DArray tiles;varying vec3 slope_;varying vec2 on_;varying float front_;flat varying vec4 dye_;flat varying vec2 is_;float skin_;
${crowdLight}
`+s.fragmentShader.replace('#include <map_fragment>',`
  vec4 seen_=texture(tiles,vec3(on_,is_.x));vec3 c_=seen_.rgb;float cloth_=clamp((1.-seen_.a)*1.244,0.,1.),l_=dot(c_,vec3(.2126,.7152,.0722));
  // Another colour of the same cloth. The folds and the pattern of the picture stay in it.
  if(dye_.w>0.){float mean_=pow(dye_.w,2.2);c_=mix(c_,dye_.rgb*clamp(pow(max(.03,l_/mean_),.85),.18,2.1),cloth_);}
  skin_=(1.-cloth_)*smoothstep(1.35,1.9,c_.r/max(c_.b,.01))*smoothstep(.02,.06,l_);
  c_*=mix(.80,.92,skin_);
  // The studio lit them from everywhere. What lay in the shade there is a little deeper, and nobody's shoes are clean who stands on sand.
  c_*=mix(vec3(1.),vec3(.74,.68,.60),1.-smoothstep(.015,.10,around.z));
  diffuseColor.rgb=mix(c_,vec3(dot(c_,vec3(.2126,.7152,.0722))),.08*smoothstep(18.,75.,around.w))*is_.y;
  ahead_=smoothstep(.14,.34,front_)*smoothstep(.85,.98,around.z);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.88,.60,skin_);')
   .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(normalize(slope_),0.)).xyz);if(dot(normal,vViewPosition)<-.35*length(vViewPosition))normal=-normal;')
   .replace('#include <aomap_fragment>',`#include <aomap_fragment>
  ${crowdLit}
  #if NUM_DIR_LIGHTS>0
  reflectedLight.directDiffuse*=vec3(1.)+vec3(.34,.07,-.02)*skin_*exp(-5.*max(0.,dot(normal,directionalLights[0].direction)));
  #endif`)
 }
 m.customProgramCacheKey=()=>'crowd-posed'
 const mesh=new Company(g,m,standing.length);mesh.name='People as they stood';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.receiveShadow=mesh.castShadow=true
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});depth.onBeforeCompile=vertex;depth.customProgramCacheKey=()=>'crowd-posed-shadow';mesh.customDepthMaterial=depth
 const ids=[mesh._indirectTexture,order(standing.length)],P=new T.Matrix4(),planes=new T.Frustum(),ball=new T.Sphere(new T.Vector3(),1.15),cost={people:0,triangles:0,shadow:0};mesh.userData.cost=cost;mesh.userData.standing=standing
 // Who is in the picture, and how finely. A long lens brings them nearer.
 const choose=(pass:0|1,eye:T.Camera,level:(d:number)=>number,zoom:number)=>{
  planes.setFromProjectionMatrix(P.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));const e=eye.matrixWorld.elements,row=ids[pass].image.data as unknown as Uint32Array;let n=0,tri=0
  standing.forEach((s,j)=>{ball.center.set(s.x,s.y+.92,s.z);if(!planes.intersectsSphere(ball))return;const [at,many]=runs[own[j]][level(hypot(s.x-e[12],s.y+1.5-e[13],s.z-e[14])*zoom)];row[n]=j;mesh._multiDrawStarts[n]=at;mesh._multiDrawCounts[n]=many;tri+=many/3;n++})
  mesh._multiDrawCount=n;mesh._indirectTexture=ids[pass];ids[pass].needsUpdate=true;return [n,tri]
 }
 mesh.onBeforeRender=(_r,_s,eye)=>{const zoom=eye instanceof T.PerspectiveCamera?2.7475/eye.projectionMatrix.elements[5]:1;[cost.people,cost.triangles]=choose(0,eye,d=>d<5.5?0:d<14?1:2,zoom)}
 mesh.onBeforeShadow=(_r,_o,_eye,sun)=>{cost.shadow=choose(1,sun,()=>2,1)[1]}
 g.addEventListener('dispose',()=>{posts.dispose();depth.dispose();for(const t of [...ids,mesh._matricesTexture])t.dispose()})
 return mesh
}

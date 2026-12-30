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
import {only,picture} from '../view/textures'
import {Company,crowdMesh,order} from './crowd-company'
import {crowdLight,crowdLit,toneOf} from './crowd-light'
import {body as hatShape,cloth as hatCloth,hatFor,kindsAt} from './crowd-hats'
import {pairFrom,type Guest} from './crowd-parties'
import {alike,colourFor,coolness,dressOf} from './crowd-wardrobe'
import {shaded} from './roofs'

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
// Whose clothes have more than one colour, or lie so close to the hands that a dye would run onto them, keeps what was worn for the scan.
const asWorn=new Set(['0015-049','0015-054','0023-071','0102-052','0081-054','0112-036','0112-044','0112-045']),folds=new Set(['0023','0040','0042']),
 // A violet shirt whose edges stay violet: it can become a dark one, and no other.
 violet=new Set(['0102-034','0102-040','0102-042','0102-043']),dark=[0x232a44,0x1e2025,0x4a1d38,0x2c2440]
// Whose head has no room for a hat: a cloth round the hair, a hood, or hair that stands out by a hand.
const crowned=new Set(['0102','0042'])
// Where a hat sits: the middle of the head a hand below its top, how wide it is against the head for which the hats were made.
const heads=new WeakMap<One,[number,number,number,number]>()
function headOf(o:One,unit:number){
 let h=heads.get(o);if(h)return h;const P=o.position,n=P.length/3,[nx,,nz]=o.neck;let top=-1,tx=nx,tz=nz
 for(let i=0;i<n;i++){const x=P[i*3]/unit,y=P[i*3+1]/unit,z=P[i*3+2]/unit;if(y>top&&hypot(x-nx,z-nz)<.15){top=y;tx=x;tz=z}}
 const s=sin(o.look),c=cos(o.look),fore:number[]=[],side:number[]=[];for(let i=0;i<n;i++){const x=P[i*3]/unit-tx,y=P[i*3+1]/unit,z=P[i*3+2]/unit-tz;if(y<top-.055&&y>top-.115&&hypot(x,z)<.16){fore.push(x*s+z*c);side.push(x*c-z*s)}}
 fore.sort((a,b)=>a-b);side.sort((a,b)=>a-b);const at=(l:number[],q:number)=>l[floor(q*(l.length-1))]??0,f0=at(fore,.02),f1=at(fore,.98),s0=at(side,.03),s1=at(side,.97),f=(f0+f1)/2+.006,w=(s0+s1)/2
 heads.set(o,h=[tx+f*s+w*c,top-.090,tz+f*c-w*s,max(.90,min(1.04,.5*((f1-f0)/.222+(s1-s0)/.186)))]);return h
}
const idOf=(o:Row)=>o.who+'-'+o.pose
// What nobody can dye looks the same on every place it is given.
const plain=(o:Row)=>!o.dyed||asWorn.has(idOf(o))
// Those who can be taken for somebody at work: on their feet, both hands free or folded, in shoes one can walk on sand in.
const handy=new Set(['0023-042','0023-054','0040-074','0040-086','0042-018','0023-017','0023-029','0040-023','0040-027','0040-037','0112-018'])
export const bookFor=(c:Course):Which=>coolness(c)<.95?'warm':'cool'
const comes=(c:Course)=>!!c.circuit&&!c.home&&(c.mode===0||c.mode===3)
export const posedReady=(c:Course)=>!comes(c)||coming.has(bookFor(c))&&(books.has(bookFor(c))||failed.has(bookFor(c)))
const failed=new Set<Which>()
export function loadPosed(c:Course){
 if(!comes(c))return Promise.resolve()
 const which=bookFor(c);let going=coming.get(which)
 if(!going)coming.set(which,going=(async()=>{
  const name='crowd/posed-'+which,layers=packed[name][2],[file,tiles]=await Promise.all([fetch('./'+name+'.bin'),picture(name,{srgb:true,layers,anisotropy:8,share:true,some:true})]);if(!file.ok)throw Error('no '+name)
  const b=await file.arrayBuffer(),n=new DataView(b).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))) as {unit:number,people:Row[]},from=4+n
  books.set(which,{unit:head.unit,tiles,people:head.people.map(r=>{const [p,s,u]=r.shape;return {...r,position:new Int16Array(b,from+p[0],p[1]),slope:new Int8Array(b,from+s[0],s[1]),uv:new Uint16Array(b,from+u[0],u[1]),index:r.levels.map(l=>new Uint16Array(b,from+l[0],l[1]))}})})
 })().catch(e=>{failed.add(which);console.warn('Nobody stands as he was scanned: '+(e as Error).message)}))
 return going
}

// ---------------------------------------------------------------- who stands where
export type Standing={x:number,y:number,z:number,yaw:number,size:number,flip:1|-1,i:number,phase:number,sky:number,packed:number,shade:number,dye?:number,hat?:NonNullable<ReturnType<typeof hatFor>>,guest:Guest}
export const mostPosed=64
// How far outside of the rail a place may be, and how high above the ring.
const reach=11,high=2.2
export function castPosed(c:Course|undefined,list:Guest[],jobs:Guest[],lens:readonly number[],keep:readonly number[]):{list:Guest[],jobs:Guest[],standing:Standing[]}{
 const nobody={list,jobs,standing:[] as Standing[]};if(!c||!comes(c))return nobody
 const book=books.get(bookFor(c));if(!book)return nobody
 const cool=coolness(c),site=c.circuit!.site,f=floorOf(c),dress=dressOf(c),crew=stops[site].crew,standing:Standing[]=[],gone=new Set<Guest>(),given:{x:number,z:number,o:One,dye?:number,top?:number}[]=[]
 const wearing=(o:One)=>coats.has(idOf(o))?(cool>1.7?1:0):jumpers.has(idOf(o))?(cool<.25?0:cool<.95?.35:1):1
 // How often one sees somebody do that at a rail.
 const often:Record<Does,number>={stands:1,walks:.35,folded:1.1,phone:.55,films:.4,cup:.9,calls:.4,waves:.12,points:.4,holds:0}
 // The one whose last place is farthest away, and never the same stance twice in one picture.
 const ask=(x:number,z:number,own:number,work:boolean,beside?:string)=>{
  let best:One|undefined,far=-1e9;for(const [i,o] of book.people.entries()){
   const k=wearing(o)*(work?handy.has(idOf(o))?1:0:often[o.does]);if(!k||o.who===beside)continue
   let him=60,stance=90,same=90;for(const g of given){const d=hypot(g.x-x,g.z-z);if(g.o.who===o.who){him=min(him,d);if(!work&&plain(o)&&plain(g.o))same=min(same,d)}if(g.o===o)stance=min(stance,d)}
   // A blouse with stripes that no dye may touch is known again across half the ring.
   const v=work&&him<45?-99:1.3*him+.45*stance+(him<5.2||same<(asWorn.has(idOf(o))?26:14)?-75:0)+(stance<26?-30:0)+13*k*part(own*7.31+i*.618);if(v>far){far=v;best=o}}
  return far>(work?-1:-12)?best:undefined
 }
 // Nobody has a shirt of the same colour as the one beside him.
 const other=(x:number,z:number,r:(k:number)=>number)=>{let c=0;for(let i=0;i<5;i++){c=colourFor(dress,cool,part(r(2)+i*.382),r(3));if(!given.some(g=>g.top!==undefined&&hypot(g.x-x,g.z-z)<4&&alike(g.top,c)))break}return c}
 const stand=(g:Guest,x:number,z:number,yaw:number,own:number,work:boolean,beside?:string)=>{
  const o=ask(x,z,own,work,beside);if(!o)return undefined;const r=(k:number)=>part(own*(17.3+k*9.7)+k*.37);let near=99;for(const q of given)if(q.o.who===o.who)near=min(near,hypot(q.x-x,q.z-z))
  // In the shirt of the crew, or in another one than his double farther along. The last look decides where the feet point: whoever was scanned with the head turned stands a little aslant.
  const dye=asWorn.has(idOf(o))?undefined:violet.has(idOf(o))?near<60||r(1)<.5?dark[floor(r(2)*4)]:undefined:work?crew?.top??g.cloth:o.dyed&&(near<45||r(1)<.35)?other(x,z,r):undefined
  given.push({x,z,o,dye,top:work?undefined:dye??o.shirt});standing.push({x,y:g.y,z,yaw:yaw-.55*o.look*(r(5)<.5?1:-1)+(r(4)-.5)*.5,size:(.975+.05*r(6))*(g.size>1.06?1.03:1),flip:r(5)<.5?1:-1,i:book.people.indexOf(o),phase:own,sky:g.sky,packed:g.packed,shade:g.shade,dye,guest:g,
   hat:crowned.has(o.who)||coats.has(idOf(o))||o.tall<1.4?undefined:hatFor(c,part(own*61.7+.21),part(own*23.9+.4))});return o.who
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
  // Whoever stands right at the board looks into the ring, more or less.
  const inward=Math.atan2(inside(f,x+.5,z)-inside(f,x-.5,z),inside(f,x,z+.5)-inside(f,x,z-.5)),off=Math.atan2(sin(g.yaw-inward),cos(g.yaw-inward)),yaw=inward+max(-.8,min(.8,off))
  // The two of a card for two stand half turned to each other.
  if(g.sheet==='rail'&&(g.who??0)>=pairFrom){const a=stand(g,x-k*.33,z+s*.33,yaw+.28,own,false);if(a){gone.add(g);stand(g,x+k*.33,z-s*.33,yaw-.34,part(own*5.71+.3),false,a)}}
  else if(stand(g,x,z,yaw,own,false))gone.add(g)
 }
 return {list:list.filter(g=>!gone.has(g)),jobs:jobs.filter(g=>!gone.has(g)),standing}
}

// ---------------------------------------------------------------- the draw
const body=`
 uniform highp sampler2D posts;uniform vec4 ride;
 #define POST(i) texelFetch(posts,ivec2(i,post_),0)
 varying vec3 slope_;varying vec2 on_;varying vec4 around;varying float front_;flat varying vec4 dye_;flat varying vec3 is_;flat varying vec3 brim_;
 varying vec3 hat_;flat varying vec4 facing_;
 // The head goes after the horse, as far as a neck does that without the shoulders, a little late and each in his own measure.
 float turnOf(vec4 place,vec4 how,vec4 neck,vec4 more){
  float t=ride.y,ph=how.z*6.2832,to=atan(ride.x-place.x,ride.z-place.z)-place.w;to=atan(sin(to),cos(to))*sign(how.x)-neck.w;to=atan(sin(to),cos(to));
  return clamp(to*(.62+.3*fract(how.z*7.7)),-.62,.62)*smoothstep(2.3,1.3,abs(to))*(1.-more.x)+.07*sin(t*.37+ph)+.05*sin(t*.83+2.*ph);
 }
 vec2 swayOf(float ph,float t){return vec2(.013*sin(t*.31+ph)+.006*sin(t*.71+ph*3.),.008*sin(t*.43+ph*2.));}
 vec3 posed(){
  int post_=int(getIndirectIndex(gl_DrawID));vec4 place=POST(0),how=POST(1),neck=POST(3),more=POST(4),head=POST(5),wears=POST(6);on_=uv;dye_=POST(2);is_=vec3(how.yw,more.y);brim_=wears.xyz;
  vec3 p=position*UNIT,n=normal;float t=ride.y,ph=how.z*6.2832;
  // Under a hat the hair lies flat.
  hat_=vec3(9.);if(wears.x>0.){vec2 f_=vec2(sin(neck.w),cos(neck.w));vec3 q=p-head.xyz;q=vec3(dot(q.xz,f_),q.y,dot(q.xz,vec2(f_.y,-f_.x)));
   float r_=length((q.xz+vec2(.008,0.))/vec2(.113,.096))/head.w,in_=smoothstep(-.012,.012,q.y)*step(r_,1.75);
   if(in_>0.){q.xz*=mix(1.,min(1.,.84/max(r_,.01)),in_);q.y=min(q.y,mix(q.y,.068*sqrt(max(.02,1.-.85*min(1.,r_*r_))),in_));p=head.xyz+vec3(f_.x*q.x+f_.y*q.z,q.y,f_.y*q.x-f_.x*q.z);}
   hat_=q;}
  float turn=turnOf(place,how,neck,more);facing_=vec4(sin(place.w),cos(place.w),sign(how.x),neck.w+turn);
  vec2 off=p.xz-neck.xz;turn*=smoothstep(neck.y-.045,neck.y+.075,p.y)*(1.-smoothstep(.20,.29,length(off)));
  float s=sin(turn),c=cos(turn);p.xz=neck.xz+vec2(c*off.x+s*off.y,-s*off.x+c*off.y);n.xz=vec2(c*n.x+s*n.z,-s*n.x+c*n.z);
  // Breath, and the weight that goes from one leg to the other.
  float chest=smoothstep(.60,.74,p.y/more.y)*smoothstep(.90,.80,p.y/more.y);p+=n*.0032*sin(t*(1.25+.4*fract(how.z*3.3))+ph)*chest*step(length(p.xz),.24);
  float up=p.y/more.y;p.xz+=up*up*swayOf(ph,t);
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
 const kinds=kindsAt(c),wide=7,hats=standing.map((s,j)=>({s,j})).filter(q=>q.s.hat),data=new Float32Array(wide*4*standing.length),posts=new T.DataTexture(data,wide,standing.length,T.RGBAFormat,T.FloatType),tone=new T.Color(),own=standing.map(s=>used.indexOf(s.i)),place=only(book.tiles,used)
 standing.forEach((s,j)=>{const o=book.people[s.i],t=toneOf(s.phase),m=.80+.20*(t[0]+t[1])/2;tone.setHex(s.dye??0);data.set([s.x,s.y,s.z,s.yaw, s.size*s.flip,place(s.i),s.phase,s.shade*m, tone.r,tone.g,tone.b,s.dye===undefined?0:o.dyed+(folds.has(o.who)?2:0), ...o.neck,o.look, max(o.still,o.does==='folded'?.35:0),o.tall,s.sky,s.packed, ...headOf(o,book.unit), s.hat?[.076,.066,.050,.092][['cap','panama','bucket','stetson'].indexOf(kinds[s.hat.kind])]??.07:0,s.hat?.flat===1||kinds[s.hat?.kind??0]==='visor'?1:0,part(s.phase*8.71),0],j*wide*4)});posts.needsUpdate=true
 const vertex=(s:T.WebGLProgramParametersWithUniforms)=>{
  s.uniforms.posts={value:posts};s.uniforms.ride=live.ride
  s.vertexShader=s.vertexShader.replace('#include <batching_pars_vertex>','#include <batching_pars_vertex>\n'+body.replace('UNIT',(32767/book.unit).toFixed(7))).replace('#include <batching_vertex>','mat4 batchingMatrix=mat4(1.);').replace('#include <begin_vertex>','vec3 transformed=posed();').replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
   .replace('#include <shadowmap_vertex>','\n#ifdef USE_SHADOWMAP\nworldPosition.xyz+=.034*normalize(slope_);\n#endif\n#include <shadowmap_vertex>')
 }
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.85,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  vertex(s);Object.assign(s.uniforms,live,{tiles:{value:book.tiles}})
  s.fragmentShader=`uniform mediump sampler2DArray tiles;varying vec3 slope_;varying vec2 on_;varying float front_;flat varying vec4 dye_;flat varying vec3 is_;varying vec3 hat_;flat varying vec4 facing_;flat varying vec3 brim_;float skin_;
${crowdLight}
`+s.fragmentShader.replace('#include <map_fragment>',`
  vec4 seen_=texture(tiles,vec3(on_,is_.x));vec3 c_=seen_.rgb;float cloth_=clamp((1.-seen_.a)*1.244,0.,1.),l_=dot(c_,vec3(.2126,.7152,.0722));
  // Another colour of the same cloth. The folds and the pattern of the picture stay in it.
  // The deepest folds were too dark to be told from hair when the mask was made. A dark cloth that becomes a light one must not become a loud pattern.
  if(dye_.w>0.){float of_=mod(dye_.w,2.),mean_=pow(of_,2.2),up_=around.z/is_.z;if(dye_.w>1.99)cloth_=max(cloth_,step(.55,up_)*step(up_,.84)*smoothstep(.030,.012,l_));c_=mix(c_,dye_.rgb*clamp(pow(max(.03,l_/mean_),mix(.42,.85,smoothstep(.16,.5,of_))),.18,2.1),cloth_);}
  skin_=(1.-cloth_)*smoothstep(1.35,1.9,c_.r/max(c_.b,.01))*smoothstep(.02,.06,l_);
  // The same measure of cheeks as with the scanned (crowd-scans.ts).
  if(skin_>0.){vec3 k_=max(c_,vec3(1e-3)),q_=k_;float gb_=k_.g/k_.b,rg_=k_.r/k_.g;q_.r=k_.g*mix(rg_,1.60+.55*(rg_-1.60),step(1.60,rg_));q_.b=k_.g/mix(gb_,1.24+mix(.6,.30,smoothstep(.03,.18,l_))*(gb_-1.24),step(1.24,gb_));c_=mix(c_,q_*l_/max(dot(q_,vec3(.2126,.7152,.0722)),1e-3),skin_);}
  // is_.z is how tall he is. Up to now the height was divided by how close the others stand, so whoever stood alone kept the pale denim.
  // Whoever was scanned in jeans wore one pair on every photograph, and under lamps their pale blue turned to turquoise. Jeans are dark indigo,
  // stone washed, black or grey, by the one who has them on. The seams and the worn knees stay.
  {float up_=around.z/is_.z,jean_=(1.-cloth_)*(1.-skin_)*smoothstep(1.35,1.9,c_.b/max(c_.r,.004))*smoothstep(.60,.55,up_)*step(.045,up_),o_=brim_.z;
   vec3 t_=o_<.34?vec3(.034,.047,.088):o_<.60?vec3(.078,.112,.190):o_<.78?vec3(.030,.031,.036):o_<.90?vec3(.150,.195,.270):vec3(.120,.116,.106);c_=mix(c_,t_*clamp(pow(max(l_,.01)/.13,.80),.25,1.9),jean_);}
  // What is left of a washed blue gets the blue of jeans at the same lightness, or shorts of old denim are turquoise in a warm sun.
  {float up_=around.z/is_.z,w_=(dye_.w>0.?1.-cloth_:1.)*(1.-skin_)*step(up_,.60)*step(.045,up_)*smoothstep(1.04,1.18,max(c_.g,c_.b)/max(c_.r,.004))*smoothstep(1.30,1.12,c_.g/max(c_.b,.004));c_=mix(c_,dot(c_,vec3(.2126,.7152,.0722))*vec3(.79,1.0,1.55),.85*w_);}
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
  reflectedLight.directDiffuse*=vec3(1.)+vec3(.20,.05,-.01)*skin_*exp(-5.*max(0.,dot(normal,directionalLights[0].direction)));
  // What a brim or a peak keeps off the face: a line from here to the sun, and where it goes through the hat.
  if(brim_.x>0.&&hat_.y<.004&&hat_.y>-.42){
   vec3 d_=(vec4(directionalLights[0].direction,0.)*viewMatrix).xyz;vec2 m_=vec2((facing_.y*d_.x-facing_.x*d_.z)*facing_.z,facing_.x*d_.x+facing_.y*d_.z);float sf=sin(facing_.w),cf=cos(facing_.w);m_=vec2(m_.x*sf+m_.y*cf,m_.x*cf-m_.y*sf);
   vec2 h_=hat_.xz+m_*(-hat_.y/max(.06,d_.y));float edge_=.004+.05*max(0.,-hat_.y),crown_=length((h_+vec2(.008,0.))/vec2(.113,.096))-1.,out_=brim_.y>.5?min(crown_*.10,max(max(-h_.x,abs(h_.y)-.080),length(h_/vec2(.108+brim_.x,.150))*.11-.11)):(length((h_+vec2(.008,0.))/vec2(.113+brim_.x,.099+brim_.x))-1.)*.15,in_=smoothstep(edge_,-edge_,out_)*step(.02,d_.y);
   reflectedLight.directDiffuse*=1.-.94*in_;reflectedLight.directSpecular*=1.-in_;
  }
  #endif
  if(brim_.x>0.&&hat_.y<.02&&hat_.y>-.16&&length(hat_.xz)<.17)reflectedLight.indirectDiffuse*=mix(.62,1.,smoothstep(0.,-.14,hat_.y));`)
 }
 m.customProgramCacheKey=()=>'crowd-posed3'
 const mesh=new Company(g,m,standing.length);mesh.name='People as they stood';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.receiveShadow=mesh.castShadow=mesh.userData.ownShade=true
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});depth.onBeforeCompile=vertex;depth.customProgramCacheKey=()=>'crowd-posed-shadow3';mesh.customDepthMaterial=depth
 const ids=[mesh._indirectTexture,order(standing.length)],P=new T.Matrix4(),planes=new T.Frustum(),ball=new T.Sphere(new T.Vector3(),1.15),cost={people:0,triangles:0,shadow:0};mesh.userData.cost=cost;mesh.userData.standing=standing
 // Their hats, one more draw: the shapes of crowd-hats.ts on heads that were measured.
 let hatsMesh:T.Mesh|undefined
 const hasHat=new Uint8Array(standing.length)
 if(hats.length){
  for(const q of hats)hasHat[q.j]=1
  const h=hatShape(kinds,[0,.033,.036,.12,.22,.30,.40,.50,.60,.65,.67,.75,.83,.92,1],30),four_=(f:(q:typeof hats[number])=>number[])=>new T.InstancedBufferAttribute(Float32Array.from(hats.flatMap(f)),4),hue=(x:number,v:number)=>{tone.setHex(x);return [tone.r*v,tone.g*v,tone.b*v]}
  h.setAttribute('slot',new T.InstancedBufferAttribute(Float32Array.from(hats,q=>q.j),1));h.setAttribute('hold',four_(({s})=>[s.hat!.kind,headOf(book.people[s.i],book.unit)[3],book.people[s.i].does==='phone'?.30:.04+.10*part(s.phase*3.7),0]))
  h.setAttribute('dyeA',four_(({s})=>[...hue(s.hat!.a,(.84+.16*part(s.phase*5.3))*s.shade),s.hat!.flat]));h.setAttribute('dyeB',four_(({s})=>[...hue(s.hat!.b,(.84+.16*part(s.phase*5.3))*s.shade),s.phase*6.2832]));h.instanceCount=hats.length
  h.boundingSphere=new T.Sphere(new T.Vector3(),1e4)
  const w=crowdMesh(h,hatCloth(c,false,{...live,posts:{value:posts}},{})(`uniform highp sampler2D posts;
#define POST(i) texelFetch(posts,ivec2(i,int(slot+.5)),0)
`+body.slice(body.indexOf(' // The head goes after'),body.indexOf(' vec3 posed(){')).replace('float turnOf','uniform vec4 ride;float turnOf'),`
  vec4 place=POST(0),how=POST(1),neck=POST(3),more=POST(4),head=POST(5);float turn=turnOf(place,how,neck,more),a_=neck.w+turn;vec3 local=(bent(hold.x>.5?shapeB:position)-vec3(0.,.080,0.))*hold.y,turned_=hold.x>.5?turnB:turnA;
  // Forward and back on the head, as each wears it.
  float sp=sin(hold.z-.06),cp=cos(hold.z-.06);local=vec3(cp*local.x+sp*local.y,cp*local.y-sp*local.x,local.z);turned_=vec3(cp*turned_.x+sp*turned_.y,cp*turned_.y-sp*turned_.x,turned_.z);
  vec2 o_=head.xz-neck.xz;float s=sin(turn),c=cos(turn);vec3 p=vec3(neck.x+c*o_.x+s*o_.y,head.y,neck.z-s*o_.x+c*o_.y);
  s=sin(a_);c=cos(a_);p+=vec3(s*local.x+c*local.z,local.y,c*local.x-s*local.z);vec3 n=vec3(s*turned_.x+c*turned_.z,turned_.y,c*turned_.x-s*turned_.z);
  p.xz+=swayOf(how.z*6.2832,ride.y);p.x*=sign(how.x);n.x*=sign(how.x);p*=abs(how.x);s=sin(place.w);c=cos(place.w);
  vec3 transformed=place.xyz+vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);turned_=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);`,'posed'))
  w.name='Hats of those who stand';w.frustumCulled=false;w.matrixAutoUpdate=false;w.receiveShadow=true;mesh.add(w);hatsMesh=w;g.addEventListener('dispose',()=>{h.dispose();(w.material as T.Material).dispose()})
 }
 const roofed=shaded(standing),prevCount=[-1,-1]
 // Who is in the picture, and how finely. A long lens brings them nearer.
 const choose=(pass:0|1,eye:T.Camera,shadowPass:boolean,zoom:number)=>{
  planes.setFromProjectionMatrix(P.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
  const e=eye.matrixWorld.elements,ex=e[12],ey=e[13],ez=e[14],row=ids[pass].image.data as unknown as Uint32Array
  const starts=mesh._multiDrawStarts,counts=mesh._multiDrawCounts
  let n=0,tri=0,hatVis=0,changed=false
  for(let j=0;j<standing.length;j++){
   const s=standing[j]
   if(pass&&roofed.has(s))continue
   ball.center.set(s.x,s.y+.92,s.z)
   if(!planes.intersectsSphere(ball))continue
   const all=runs[own[j]]
   let lv=3
   if(!shadowPass){const d=hypot(s.x-ex,s.y+1.5-ey,s.z-ez)*zoom;lv=d<5.5?0:d<14?1:d<36?2:3}
   const pair=all[lv<all.length?lv:all.length-1]
   if(row[n]!==j){row[n]=j;changed=true}
   starts[n]=pair[0];counts[n]=pair[1];tri+=pair[1]/3;n++
   if(!pass&&hasHat[j])hatVis++
  }
  mesh._multiDrawCount=n;mesh._indirectTexture=ids[pass]
  if(changed||n!==prevCount[pass]){ids[pass].needsUpdate=true;prevCount[pass]=n}
  if(!pass){cost.people=n;cost.triangles=tri;if(hatsMesh)hatsMesh.visible=hatVis>0}
  else cost.shadow=tri
 }
 mesh.onBeforeRender=(_r,_s,eye)=>{const zoom=eye instanceof T.PerspectiveCamera?2.7475/eye.projectionMatrix.elements[5]:1;choose(0,eye,false,zoom)}
 mesh.onBeforeShadow=(_r,_o,_eye,sun)=>{let top:T.Object3D=mesh;while(top.parent)top=top.parent;roofed.look(top,sun);choose(1,sun,true,1)}
 g.addEventListener('dispose',()=>{posts.dispose();depth.dispose();for(const t of [...ids,mesh._matricesTexture])t.dispose()})
 return mesh
}

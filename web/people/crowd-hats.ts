// The hats by which one knows where a show is: white felt in Calgary, ball caps in New York, straw in
// Jerez and on the lawn of Chantilly, blue and yellow at Falsterbo. A figure or a card comes bare-headed
// from its sheet, and the hat is put on here. Every hat of a show is made of the same rings, so all of
// them are one draw far away and one more on those who are figures.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {cardRise,frontRow} from './crowd-acting'
import {ringLight} from './crowd-light'
import {neckAt} from './crowd-necks'
import {pairFrom,type Guest} from './crowd-parties'
import {crownOf} from './crowd-scans'
import {fidgetGL} from './crowd-restless'
import {myLike,restCode,restGL,seatFirst} from './crowd-rest'
import {coolness,indoors,placeOf,type Hat,type HatKind} from './crowd-wardrobe'

const {sin,cos,max,min,abs,floor,hypot,PI,exp}=Math
const clip=(x:number)=>x<=0?0:x>=1?1:x,ease=(x:number)=>{const k=clip(x);return k*k*(3-2*k)},part=(x:number)=>x-floor(x)

// ---------------------------------------------------------------- the shape
// A point of a hat in metres from the joint of the head: forward, up, to the side. `t` runs from the
// middle of the crown (0) over its edge to the band (`line`) and on to the rim (1), `q` round the head.
export const line=.65
const long=.113,broad=.096,mid=-.008,band=.080
type P3=[number,number,number]
// How far a peak reaches at an angle: only in front.
const peaked=(c:number)=>ease((c-.40)/.36)
export function at(kind:HatKind,t:number,q:number):P3{
 const c=cos(q),s=sin(q),u=min(1,t/line),v=max(0,(t-line)/(1-line)),round_=(r:number,y:number,x=0,z=0):P3=>[mid+long*r*c+x,band+y,broad*r*s+z]
 if(kind==='cap'||kind==='visor'){
  // Behind the ears it lies lower than on the brow.
  const k=peaked(c),low=-.026*max(0,-c)**1.4,out=(kind==='cap'?.080:.092)*k*v,drop=low-.004*v-(kind==='cap'?.020:.016)*k*v*v-.030*s*s*k*v
  if(v>0)return round_(1+.02*v,drop,out,0)
  if(kind==='visor')return round_(.97+.03*u,.036*(1-u)+low*u)
  // The front stands up, the back slopes down to the band.
  const a=u*PI/2;return round_(sin(a)**(.92-.08*max(0,c)),.088*cos(a)**(.80-.10*max(0,c))+low*u**3)
 }
 if(kind==='bucket'){
  if(v>0)return round_(1+.02*v,-.040*v,.050*v*c,.046*v*s)
  return u<.5?round_(.80*u/.5,.098-.004*(u/.5)**2):round_(.80+.20*(u-.5)/.5,.094*(1-(u-.5)/.5)**.9)
 }
 if(kind==='stetson'){
  // Three dents: one along the middle and two where a hand takes hold of it. The brim is rolled at the sides.
  if(v>0)return round_(1,.062*v*v*s*s-.020*v*v*max(0,c)-.008*v*v*max(0,-c),.092*v*c,.080*v*s*(1-.16*v*s*s))
  const top=u<.52,r=top?.80*u/.52:.80+.20*((u-.52)/.48)**1.4,z=broad*r*s,x=long*r*c,pinch=top||u<.8?.10*exp(-(((c-.72)/.22)**2))*(1-abs((u-.52)/.52)):0
  const y=top?.122+.012*c*(u/.52)-.034*exp(-((z/.026)**2))*(1-.35*u/.52):.122*(1-((u-.52)/.48)**1.15)+.012*c*(1-(u-.52)/.48);return [mid+x*(1-pinch*.4),band+y,z*(1-pinch*1.6)]
 }
 if(kind==='sombrero'){
  if(v>0)return round_(1,-.010*sin(v*PI)+.085*v**3,.190*v*c,.185*v*s)
  return u<.3?round_(.42*u/.3,.178-.012*(u/.3)**2):round_(.42+.58*((u-.3)/.7)**.8,.166*(1-(u-.3)/.7))
 }
 if(kind==='panama'){
  // Straw that has been in the car and in the rain: the crown narrows and is pinched where it is taken off by, the brim
  // comes down in front and turns up a little behind, one side more than the other.
  if(v>0)return round_(1,v*v*(-.021*max(0,c)**2+.015*max(0,-c)+.007*s)-.003*v,.066*v*c,.069*v*s)
  const top=u<.52,r=top?.80*u/.52:.80+.20*((u-.52)/.48)**1.3,z=broad*r*s,x=long*r*c,rise=1-max(0,(u-.52)/.48)**1.2,nip=exp(-(((c-.66)/.26)**2))*rise*(top?u/.52:1)
  return [mid+x*(1-.05*nip),band+(top?.104+.011*c*u/.52-.024*exp(-((z/.024)**2))*(1-.3*u/.52):.104*rise+.011*c*rise),z*(1-.20*nip)]
 }
 // A flat crown and a flat brim, of felt, as they wear it in Jerez.
 if(v>0)return round_(1,-.004*v,.070*v*c,.070*v*s)
 return u<.55?round_(.985*u/.55,.092-.003*(1-u/.55)):round_(.985+.015*(u-.55)/.45,.092*(1-(u-.55)/.45))
}
// `rings` are the values of t, from the middle outwards. Zone 0 is the crown, 1 the band, 2 the brim.
function body(kinds:HatKind[],rings:number[],n:number){
 const g=new T.InstancedBufferGeometry(),index:number[]=[],zone:number[]=[]
 for(let i=0;i<rings.length;i++)for(let j=0;j<=n;j++){zone.push(rings[i],j/n*2*PI);if(i&&j<n){const a=(i-1)*(n+1)+j,b=a+1,c=a+n+1,d=c+1;index.push(a,c,b,b,c,d)}}
 for(const [k,kind] of [kinds[0],kinds[1]??kinds[0]].entries()){
  const p:number[]=[],m:number[]=[]
  for(const t of rings)for(let j=0;j<=n;j++){
   const q=j/n*2*PI,e=.012,o=at(kind,t,q);p.push(...o)
   // On the outer side of the band the cloth faces outwards, on the brim upwards.
   const a=at(kind,max(0,t-e),q),b=at(kind,min(1,t+e),q),l=at(kind,max(t,.03),q-.05),r=at(kind,max(t,.03),q+.05),x=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],y=[r[0]-l[0],r[1]-l[1],r[2]-l[2]]
   let u=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],f=hypot(...u);if(f<1e-9||t===0){u=[0,1,0];f=1}
   const sign=(t<line?u[0]*cos(q)+u[2]*sin(q)+u[1]*.8:u[1])<0?-1:1;m.push(...u.map(v=>sign*v/f))
  }
  g.setAttribute(k?'shapeB':'position',new T.Float32BufferAttribute(p,3));g.setAttribute(k?'turnB':'turnA',new T.Float32BufferAttribute(m,3))
 }
 g.setAttribute('zone',new T.Float32BufferAttribute(zone,2));g.setIndex(index);return g
}

// ---------------------------------------------------------------- who wears one
// Whom the sheets show without anything on the head, whose hair a hat can hold, and how large that hat is:
// measured on the figures, so that no more than a strand comes through.
export const size:Record<Guest['sheet'],Record<number,number>>={
 seated:{4:.97,5:.92,6:1.05,7:.92,8:.92,10:.99,11:.93,12:1,14:.98,15:1,16:.98,17:1.04,19:.95,20:.97,23:1.04,25:.98,27:.96,31:.96,32:.98,33:1.02,36:.99,37:1.06,39:.96,40:1.05},
 standing:{1:.93,2:.95,3:.92,6:.99,7:.93,9:.96,11:.92,12:1.06,13:.92},
 rail:{0:.92,2:.93,6:1.09,7:1.02,8:.94,9:.92,10:1.10,14:.99,15:1.01,16:.94,18:.92,19:.92,21:.92}}
export const bare=Object.fromEntries(Object.entries(size).map(([k,v])=>[k,Object.keys(v).map(Number)])) as Record<Guest['sheet'],number[]>
const small:Record<Guest['sheet'],number[]>={seated:[8,40],standing:[],rail:[19]},formal:Record<Guest['sheet'],number[]>={seated:[14,15],standing:[2],rail:[21]}
// Those with a bare crown burn first, and in the sun none of them sits there without a hat.
const thin:Record<Guest['sheet'],number[]>={seated:[14],standing:[],rail:[7]},sparse=new Set(['b04','b07','m13','m14'])
const flat=(k:HatKind)=>k==='cap'||k==='visor'||k==='bucket'
export type Worn={guest:Guest,kind:number,a:number,b:number}
export function hatsOf(list:Guest[],c?:Course):{kinds:HatKind[],worn:Worn[]}{
 const hats=(placeOf(c).hats??[]).slice(0,2),kinds=hats.map(h=>h.kind),worn:Worn[]=[];if(!hats.length||c?.home)return {kinds,worn}
 const dark=!!c?.night,night=dark||c?.circuit?.hour==='evening',roof=indoors(c),own=(g:Guest,n:number)=>part(sin(g.phase*(23.9+n*6.7)+g.x*2.9+g.z*4.7+n*3.1)*31758.5453)
 // An hour before the sun is down most still have it on. Against the sun nobody needs one after dark, and a cap comes off in a hall.
 const share=(h:Hat)=>h.share*(h.kind==='visor'?night||roof?0:1:h.kind==='boater'||h.kind==='panama'?dark?.35:night?.75:1:flat(h.kind)?(roof?.45:dark?.75:night?.9:1):1)*(h.kind==='visor'&&coolness(c)>1.6?.3:1)
 const sun=!dark&&!roof,pick=(g:Guest)=>{let r=own(g,5)*hats.reduce((n,h)=>n+(h.kind==='visor'?0:h.share),0);return hats.findIndex(h=>h.kind!=='visor'&&(r-=h.share)<=0)}
 for(const g of list){
  if(g.bareheaded||(g.scan?g.job||g.gear||g.wears?.includes('cap'):g.job||g.gear||g.under||g.who===undefined||!bare[g.sheet].includes(g.who)||g.sheet==='rail'&&g.who>=pairFrom))continue
  // A visor is open at the top, so it is no help to them.
  const covers=sun&&(g.scan?sparse.has(g.scan):thin[g.sheet].includes(g.who!))?pick(g):-1
  if(covers>=0){const h=hats[covers],[a,b]=h.dye[floor(h.dye.length*own(g,2))];worn.push({guest:g,kind:covers,a,b});g.hatted=true;g.brimmed=!flat(h.kind)||h.kind==='bucket';continue}
  let r=own(g,1);const child=!g.scan&&small[g.sheet].includes(g.who!)
  for(const [k,h] of hats.entries()){
   const w=share(h)*(child?flat(h.kind)?1.3:.55:1)*(!g.scan&&formal[g.sheet].includes(g.who!)&&flat(h.kind)?0:1)*(g.role==='loge'?.5:1)/(g.scan?1:.62)// six in ten come without a hat of their own
   if(r>=w){r-=w;continue}
   const [a,b]=h.dye[floor(h.dye.length*own(g,2))];worn.push({guest:g,kind:k,a,b});g.hatted=h.kind!=='visor';g.brimmed=!flat(h.kind)||h.kind==='bucket';break
  }
 }
 return {kinds,worn}
}

// ---------------------------------------------------------------- how a hat hangs and what it is made of
const hung=`// No two brims are alike after some summers: one is narrow, one shades the shoulders, and each hangs in its own way.
 vec3 bent(vec3 p){if(dyeA.w>.5)return p;float a=fract(dyeB.w*7.31),b=fract(dyeB.w*3.77),v=max(0.,(zone.x-${line})/${(1-line).toFixed(2)}),k=1.+dyeA.w;
  p.xz*=1.+v*k*(.40*a*a-.10);if(zone.x<${line})p.y=${band}+(p.y-${band})*(1.+k*(.22*b-.13));p.y+=k*v*v*(.013*sin(zone.y*2.+a*19.)+.009*sin(zone.y*3.+b*23.)-.024*a*b);return p;}`
const felted=`bool away=dot((viewMatrix*vec4(n_,0.)).xyz,vViewPosition)<0.,under=away&&t_>${(line-.05).toFixed(3)};if(under)n_=-n_;
   // Only a brim is seen from below. The far side of a dent looks away as well, and it was black.
   float q_=mod(on_.y+3.14159265,6.2831853)-3.14159265,peak=smoothstep(${(line-.005).toFixed(3)},${(line+.012).toFixed(3)},t_),ribbon=smoothstep(.555,.57,t_)*(1.-peak);
   // A cap has a peak of the second colour and a mark in front, a hat a ribbon.
   float mark=(1.-smoothstep(.20,.24,abs(q_)))*smoothstep(.30,.33,t_)*(1.-smoothstep(.50,.53,t_))*step(.45,fract(dyeB_.w*4.1));
   diffuseColor.rgb=mix(dyeA_.rgb,dyeB_.rgb,dyeA_.w>.5?max(peak*smoothstep(.30,.46,cos(q_)),mark):ribbon);
   // Six panels with a seam between them, which only somebody near can see.
   float seam=abs(fract(q_*.9549297+.5)-.5),wide_=fwidth(q_*.9549297);if(dyeA_.w>.5&&peak<.5)diffuseColor.rgb*=1.-.30*smoothstep(max(.035,wide_),0.,seam)*min(1.,.04/max(wide_,.001))*smoothstep(.05,.2,t_);
   // Straw is plaited in a strip and the strip is sewn round and round. Where the forehead was it has darkened, and the brim is bleached.
   if(abs(dyeA_.w)<.1){float s_=t_*mix(40.,26.,step(${line},t_)),d_=fwidth(s_),b_=abs(fract(s_)-.5)*2.,n_1=sin(q_*9.+dyeB_.w*40.)*sin(q_*23.+t_*31.);diffuseColor.rgb*=(1.-.30*(1.-ribbon)*smoothstep(.62,1.,b_)*smoothstep(.55,.15,d_))*(1.+.022*n_1)*mix(vec3(1.),vec3(.80,.74,.66),smoothstep(.42,.555,t_)*(1.-peak)*(1.-ribbon)*(.35+.65*fract(dyeB_.w*5.9)));}
   // The middle of a crown lies in no shade, the angle between crown and brim does.
   diffuseColor.rgb*=(under?.42:1.)*mix(1.,.70,exp(-pow((t_-${line})/.05,2.))*(dyeA_.w>.5?.5:1.));`
// ---------------------------------------------------------------- on their heads
type Live=Record<string,{value:unknown}>
export type Hats=NonNullable<ReturnType<typeof hats>>
// What sits on a head and turns with it: a hat, or the hair somebody wears loose (crowd-manes.ts).
export type Kit={name:string,key:string,worn:Worn[],far:T.InstancedBufferGeometry,near:()=>T.InstancedBufferGeometry,
 // How large it is on this head, its two colours with a number behind each, how it hangs, and what is painted on it.
 size(g:Guest,kind:number):number,dye(w:Worn,a:number[],b:number[]):void,bent:string,paint:string,
 // How much of a place goes with the chest and not with the head, from the y of it.
 rests?:string,rough?:number,matt?:string}
export function hats(sc:T.Object3D,all:Guest[],course:Course|undefined,low:boolean,live:Live,acting:string,necks:()=>T.DataTexture,seen:{stage?:{value:T.DataTexture}}){
 const {kinds,worn}=hatsOf(all,course);if(!worn.length)return
 const tone=new T.Color()
 return headwear(sc,all,course,low,live,acting,necks,seen,{name:'Hats',key:'hats',worn,far:body(kinds,[0,.42,line,1],6),near:()=>body(kinds,[0,.16,.28,.40,.51,.60,line,.68,.80,1],17),
  size:p=>p.scan?crownOf(p.scan):size[p.sheet][p.who!],
  dye({guest:p,kind,a,b},A,B){
   const v=(.80+.22*part(p.phase*5.3))*p.shade;tone.setHex(a);A.push(tone.r*v,tone.g*v,tone.b*v,flat(kinds[kind])?1:kinds[kind]==='panama'||kinds[kind]==='boater'?0:-.5);tone.setHex(b);B.push(tone.r*v,tone.g*v,tone.b*v,p.phase)},
  bent:hung,paint:felted})
}
// `all` in the order in which `seat` counts them: the guests, then those at work.
export function headwear(sc:T.Object3D,all:Guest[],course:Course|undefined,low:boolean,live:Live,acting:string,necks:()=>T.DataTexture,seen:{stage?:{value:T.DataTexture}},kit:Kit){
 const {worn}=kit,figures=!low&&!!seen.stage,bounce=ringLight(!!stops[course?.circuit?.site??0].sand,false,!!course?.night),n=worn.length
 const place=new Float32Array(n*4),trait=new Float32Array(n*4),cell=new Float32Array(n*4),dyeA=new Float32Array(n*4),dyeB=new Float32Array(n*4),hold=new Float32Array(n*4),box=new T.Box3(),at_=new T.Vector3()
 const of=new Int32Array(all.length).fill(-1),order=new Map(all.map((g,i)=>[g,i]))
 worn.forEach((w,i)=>{
  const {guest:p,kind}=w,seated=p.sheet==='seated',A:number[]=[],B:number[]=[];kit.dye(w,A,B)
  place.set([p.x,p.y,p.z,p.yaw],i*4);trait.set([p.who??0,p.phase,(p.mirror?-1:1)*p.size,p.follow??1],i*4)
  cell.set([neckAt[p.sheet],seated?128/118:128/131,seated?176/118:256/131,seated?1:0],i*4)
  dyeA.set(A,i*4);dyeB.set(B,i*4)
  hold.set([kind,kit.size(p,kind),p.tilt,(p.near?1:0)+(p.behind?2:0)+restCode(p)],i*4);box.expandByPoint(at_.set(p.x,p.y,p.z));of[order.get(p)!]=i
 })
 const common=`
 attribute vec4 dyeA,dyeB,hold;attribute vec3 shapeB,turnA,turnB;attribute vec2 zone;attribute float slot;varying vec3 slope_,on_;varying vec4 dyeA_,dyeB_;
 ${kit.bent}`
 const paint=`slope_=turned_;on_=vec3(zone,hold.x);dyeA_=dyeA;dyeB_=dyeB;`
 const make=(vertex:string,main:string,key:string)=>{
  const m=low?new T.MeshLambertMaterial():new T.MeshStandardMaterial({roughness:kit.rough??.82});m.side=T.DoubleSide
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,live,{neckTable:{value:necks()},bounce:{value:bounce}},figures?{stage:seen.stage}:{})
   s.vertexShader=common+vertex+'\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>',main+paint)
    // The hair under a hat threw shards of shadow into the dents of its crown. What falls on a hat falls from above it.
    .replace('#include <shadowmap_vertex>','#ifdef USE_SHADOWMAP\nworldPosition.xyz+=.02*normalize(turned_)+vec3(0.,'+(key==='near'?'on_.x<.66?.075:.03':'.03')+',0.);\n#endif\n#include <shadowmap_vertex>')
   s.fragmentShader='varying vec3 slope_,on_;varying vec4 dyeA_,dyeB_;uniform vec3 bounce;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec3 n_=normalize(slope_);float t_=on_.x;${kit.paint}`)
   .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(n_,0.)).xyz);')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n'+(kit.matt??''))
   .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=vec3(.92)+bounce*(.45-.4*dot(normal,viewMatrix[1].xyz));')
  }
  m.customProgramCacheKey=()=>'crowd-'+kit.key+'-'+key+low;return m
 }
 const add=(g:T.InstancedBufferGeometry,m:T.Material,name:string)=>{const mesh=new T.Mesh(g,m);mesh.name=name;mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;sc.add(mesh);return mesh}
 // On the cards: where the picture has its head, by the same table and the same turn as the card itself.
 // Who is still a card stands thirty metres off, where a hat is a dozen pixels wide.
 const {far}=kit,slot=new T.InstancedBufferAttribute(new Float32Array(n).fill(-1),1).setUsage(T.DynamicDrawUsage)
 for(const [k,v] of [['place',place],['trait',trait],['cell',cell],['dyeA',dyeA],['dyeB',dyeB],['hold',hold]] as const)far.setAttribute(k,new T.InstancedBufferAttribute(v,4))
 far.setAttribute('slot',slot);far.instanceCount=n;box.expandByScalar(2.4);far.boundingBox=box;far.boundingSphere=box.getBoundingSphere(new T.Sphere())
 const cards=add(far,make('attribute vec4 place,trait,cell;float pose_;'+acting+restGL+fidgetGL+`
 uniform sampler2D neckTable;
 vec3 neckOf(float k){int i=int(k+.5)+int(cell.x+.5);return texelFetch(neckTable,ivec2(i%64,i/64),0).xyz;}`,`
  vec3 facing=vec3(sin(place.w),0.,cos(place.w)),right=vec3(-facing.z,0.,facing.x),eye=cameraPosition-place.xyz;eye.y=0.;eye=normalize(eye);
  float size=abs(trait.z),flip=sign(trait.z),seated=cell.w,up_,rise_,back_=step(1.5,mod(hold.w,4.));pose_=act(seated*${frontRow.toFixed(2)}*(1.-back_),up_,rise_);rise_*=back_*seated;pose_=min(pose_,4.);${myLike}
  float rest_k=seated>.5&&hold.w>3.5?restAt(hold.w,trait.y):0.,stands=seated*step(3.5,pose_),bad=step(2.5,pose_)*step(pose_,3.5),first=trait.x*8.;if(seated>.5)first=${seatFirst('rest_k')};
  vec3 n0=neckOf(first);
  // Hands at the face or arms in the air: these pictures have no neck of their own, so that of one who claps is taken.
  if(n0.y>1.5&&seated>.5){first=mine<27.5?mine*25.+5.:1156.+(mine-31.)*30.+5.;n0=neckOf(first);}
  vec2 horse=ride.xz-place.xz;float gap=length(horse),seen_=atan(dot(horse,right.xz),dot(horse,facing.xz)),swing_=swings(seen_,gap)*(1.-seated),keen=mix(.30+.55*fract(trait.y*4.7),.94+.12*fract(trait.y*4.7),mood.x),reach=trait.w*keen*smoothstep(150.,35.,gap)*notices(),aim=clamp(seen_-swing_,-1.3,1.3);
  facing=vec3(sin(place.w-swing_),0.,cos(place.w-swing_));right=vec3(-facing.z,0.,facing.x);
  vec4 own_=fidget(seated,easy(abs(cell.x-${neckAt.rail}.)<.5?.45:.85),flip);
  float whole=step(1.5,n0.y),turned=aim*mix(.24,mix(.80,.66,seated),whole)*reach+own_.z,gaze=turned+clamp(mix(-n0.z*flip,aim-turned,min(1.,reach))+own_.w,-1.02,1.02);
  float view=atan(dot(eye,right),dot(eye,facing)),a=(mod(view-turned+3.14159265,6.2831853)-3.14159265)*flip,turn_=seated>.5?clamp(a/.50615+2.,0.,4.):mod(a/.785398+8.,8.),i0=seated>.5?min(3.,floor(turn_)):floor(turn_),i1=seated>.5?i0+1.:mod(i0+1.,8.);
  vec2 stem=mix(neckOf(first+i0).xy,neckOf(first+i1).xy,smoothstep(.22,.78,turn_-i0));if(stem.y>1.5)stem=vec2(.5,.69);
  vec3 across=normalize(cross(vec3(0.,1.,0.),eye));float high_=stem.y*cell.z-mix(.02,0.,seated)+.40*stands,cs=cos(gaze),sn=sin(gaze);vec3 f_=facing*cs+right*sn,r_=right*cs-facing*sn;
  vec3 joint=place.xyz+eye*mix(.05,.24,seated)+facing*(stands*.16+.05*mood.x+.07*mood.y+.05*bad+own_.x*high_)+right*(hold.z+own_.y)*high_+across*((stem.x-.5)*flip*cell.y*size)
   +vec3(0.,(high_+.035)*size-.035*bad+.02*mood.y-stands*(1.-min(1.,up_))*.42+max(0.,up_-1.)+${cardRise.toFixed(2)}*rise_,0.)-f_*.01;
  vec3 local=bent(hold.x>.5?shapeB:position)*hold.y,turn=hold.x>.5?turnB:turnA;
  vec3 transformed=joint+size*(f_*local.x+vec3(0.,local.y,0.)+r_*local.z*flip),turned_=f_*turn.x+vec3(0.,turn.y,0.)+r_*turn.z*flip;if(slot>-.5)transformed=place.xyz;`,'far'),kit.name)
 // On the figures: the joint of the head, as the stage has it in this picture.
 const most=600,near=figures?kit.near():undefined,own={slot:new Float32Array(most),dyeA:new Float32Array(most*4),dyeB:new Float32Array(most*4),hold:new Float32Array(most*4)}
 let worn_:T.Mesh|undefined
 if(near){
  for(const k of ['slot','dyeA','dyeB','hold'] as const)near.setAttribute(k,new T.InstancedBufferAttribute(own[k],k==='slot'?1:4).setUsage(T.DynamicDrawUsage))
  near.instanceCount=0;near.boundingBox=box;near.boundingSphere=far.boundingSphere
  worn_=add(near,make(`
 uniform highp sampler2D stage;
 #define SLOT(i) texelFetch(stage,ivec2(i,int(slot+.5)),0)
 vec3 moved(vec4 q,vec4 d,vec3 p){p+=2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);return p+2.*(q.w*d.xyz-d.w*q.xyz+cross(q.xyz,d.xyz));}
 vec3 spun(vec4 q,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}`,`
  vec4 pl=SLOT(52),q=SLOT(10);float s=sin(pl.w),c=cos(pl.w),z=SLOT(53).w;vec3 local=bent(hold.x>.5?shapeB:position)*hold.y,p=moved(q,SLOT(11),SLOT(63).xyz+local)${kit.rests?`,rest_p=moved(SLOT(6),SLOT(7),SLOT(63).xyz+local)`:''},m=spun(q,hold.x>.5?turnB:turnA);
${kit.rests?`  p=mix(p,rest_p,${kit.rests});\n`:''}  vec3 transformed=pl.xyz+abs(z)*(vec3(s,0.,c)*p.x+vec3(0.,p.y,0.))+z*vec3(-c,0.,s)*p.z,turned_=vec3(s,0.,c)*m.x+vec3(0.,m.y,0.)+vec3(-c,0.,s)*m.z*sign(z);if(SLOT(55).x<=0.)transformed=pl.xyz;`,'near'),kit.name+' of the figures')
 }
 return {cards,figures:worn_,count:n,
  // Which guests are figures in this picture, and in which row of the stage each of them lies.
  seat(lines:number,who:(row:number)=>number){
   if(!near)return
   const rows=slot.array as Float32Array;rows.fill(-1);let k=0
   for(let i=0;i<lines&&k<most;i++){const g=who(i),h=g<0?-1:of[g];if(h<0)continue;rows[h]=i;own.slot[k]=i;for(let e=0;e<4;e++){own.dyeA[k*4+e]=dyeA[h*4+e];own.dyeB[k*4+e]=dyeB[h*4+e];own.hold[k*4+e]=hold[h*4+e]}k++}
   near.instanceCount=k;worn_!.visible=k>0;slot.needsUpdate=true;for(const e of ['slot','dyeA','dyeB','hold'])near.attributes[e].needsUpdate=true
  }}
}

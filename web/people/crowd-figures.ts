// The guests nearest to the lens, drawn as figures with bones. All of them
// together are one draw call, and one more for the shadow of those beside the
// pair. There are three levels of detail, and whoever is beside the lens gets round shoulders on top of the first. Whoever is small in the picture is
// posed only every second or third frame, each time for the tick of that frame. A figure is the person on the card: the same face, the same clothes in
// the same colour, the same bearing at the distance where one becomes the other.
import * as T from 'three'
import {actor,bearing,natures,restless,swings as comesRound,tie,toBoard,type Nature,notices} from './crowd-acting'
import {girth,trousers,trousersGL} from './crowd-bodies'
import {closed} from './crowd-hands'
import {buttons,clothGL,creases} from './crowd-cloth'
import {hairOf,headGL,sight,type Sight,scarves} from './crowd-heads'
import {crowdLight,crowdLit,toneOf} from './crowd-light'
import {picture} from '../view/textures'
import {eachPicture,near,neighbourhood,share,type Lens} from './crowd-near'
import {handed} from './crowd-rest'
import {Company,order} from './crowd-company'
import {frameOf,loadScans,scanned,scanNames,scanOf,type ScanFrame,type ScanName,type Wear} from './crowd-scans'
import {carrier,heads,unit,unpack,type Couple,type Shape} from './crowd-pack'
import type {Mood} from './crowd-mood'
import {movers} from './crowd-motion'
import {folded,leaning,smooth} from './crowd-smooth'
import type {Guest} from './crowd-parties'
import {trade} from './crowd-jobs'
import {goer} from './crowd-ways'
import {crewShirt,crewWho} from './crowd-lane'
import {Gear,type Rain} from './crowd-rain'
import {arrive,isStar,moodIn,play,type Star} from './cast'
import {body,loadCast,packOf,packs,type Body} from './cast-body'
import type {Frame} from './cast-pack'

// The switch. Off, everybody stays a card.
export const nearFigures={on:true}
type Member={shape:Shape,layer:number,eye:number[]}
// Who lends the scans a bearing: men and women of the public, the first who knows a pose.
const lent:Record<'standing'|'seated'|'rail',{men:string[],women:string[]}>={standing:{men:['standing28','standing23','job3'],women:['standing27','standing21','job3']},seated:{men:[],women:[]},rail:{men:[],women:[]}},scanFrames=new Map<string,ScanFrame>()
const women=new Set<ScanName>(['carla','claudia','sophia','kana'])
let poses:string[]=[],loading:Promise<void>|undefined
const members=new Map<string,Member>();let couples=new Map<number,Couple>()
// How rough each kind of surface is. Rain puts its own film around the same line, so there is only one of it.
const rough='kind_<.5?.9:kind_<1.5?shine_>.93?.12:.62-.26*shine_:kind_<2.5?.58:kind_<3.5?.55:kind_<4.5?shine_<0.?.45:.62-.50*shine_:shine_<-1.5?.75:.40'
// What they wear: colour, slope, and the small picture for those far away. Then the heads: colour and slope. One layer for everybody.
let pictures:T.Texture[]=[]
export function loadFigures(){
 return loading??=(async()=>{
  const [file,...sheets]=await Promise.all([fetch('./crowd/near.bin'),...['figures','figures-slope','figures-far','heads','heads-slope'].map(n=>picture('crowd/'+n,{srgb:!n.endsWith('-slope'),layers:heads,anisotropy:4,share:true})),loadCast().catch(e=>console.warn('Nobody of the story: '+(e as Error).message)),loadScans().catch(e=>console.warn('Nobody was scanned: '+(e as Error).message))]);if(!file.ok)return
  const pack=await unpack(await file.arrayBuffer());poses=joined(pack.poses);couples=pack.couples;tie(poses)
  pictures=sheets.slice(0,5) as T.Texture[];let k=0;for(const f of pack.people.values()){closed(f.shape);members.set(f.key,{shape:f.shape,layer:f.layer,eye:f.eye});if(!(++k%8))await new Promise(r=>setTimeout(r))}
  for(const kind of ['standing','seated','rail'] as const)for(const name of scanNames){
   const i=scanOf('scan-'+name);if(i<0)continue
   const all=[...lent[kind][women.has(name)?'women':'men'],...[...members.keys()].filter(k=>k.startsWith(kind))].map(k=>members.get(k)?.shape).filter(q=>!!q)
   if(all.length)scanFrames.set('scan-'+name+'-'+kind,frameOf(i,all,poses.length))
  }
 })().catch(e=>console.warn('No near figures: '+(e as Error).message))
}
// The people of the story bring poses of their own, behind those that all others share.
function joined(all:string[]){
 const out=[...all]
 for(const p of packs()){p.frame.poses=new Int16Array(all.length+packs().reduce((n,q)=>n+q.names.length,0)).fill(-1);p.names.forEach((n,i)=>{p.frame.poses[out.length]=i;out.push(p.who+' '+n)})}
 return out
}
// The light level has twenty corners for a hand, and between them the palm, the thumb and the fingers become one
// lump, as large as a face when the arms are up. Around the line from the wrist to the finger tips it is made as
// slim as the hand looks from afar.
export function slim(l:{n:number,position:Int16Array,skin:Uint8Array},joints:ArrayLike<number>,to:Int16Array,at:number){
 const lines=[0,1].map(side=>{const c=[0,1,2].map(e=>joints[(12+side)*3+e]*unit),f=[0,1,2].map(e=>joints[(16+side)*3+e]*unit-c[e]),n=hypot(f[0],f[1],f[2]);return {c,a:f.map(x=>x/n)}})
 for(let i=0;i<l.n;i++){
  let b=0;for(let e=1;e<3;e++)if(l.skin[i*8+4+e]>l.skin[i*8+4+b])b=e
  const bone=l.skin[i*8+b];if(bone<12||bone>19)continue
  const {c,a}=lines[bone&1],d=[0,1,2].map(e=>l.position[i*4+e]-c[e]),t=d[0]*a[0]+d[1]*a[1]+d[2]*a[2]
  for(let e=0;e<3;e++)to[at+i*4+e]=c[e]+.94*t*a[e]+.60*(d[e]-t*a[e])
 }
}
const keyOf=(g:Guest)=>g.scan?scanKey(g):g.figure??g.sheet+g.who
const twoOf=(g:Guest)=>g.job||g.scan?undefined:g.sheet==='rail'?couples.get(g.who??0):undefined
export const hasFigure=(g:Guest)=>{if(isStar(g.job))return nearFigures.on&&!!packOf(g.job);const two=twoOf(g);return nearFigures.on&&(g.scan?scanFrames.has(scanKey(g)):two?two.of.every(k=>members.has('rail'+k)):members.has(keyOf(g)))}
const scanKey=(g:Guest)=>'scan-'+g.scan+'-'+g.sheet
// The same bearing with left and right exchanged.
const swapped=new WeakMap<Float32Array,Map<number,Float32Array>>()
function otherArm(turns:Float32Array,at:number){
 let known=swapped.get(turns);if(!known)swapped.set(turns,known=new Map());let t=known.get(at);if(t)return t
 t=new Float32Array(104);for(let b=0;b<26;b++){const r=at+(b<6?b:b^1)*4;t[b*4]=-turns[r];t[b*4+1]=-turns[r+1];t[b*4+2]=turns[r+2];t[b*4+3]=turns[r+3]}
 known.set(at,t);return t
}
const wide=72,{sin,cos,atan2,sqrt,hypot,min,max,abs,PI}=Math
const bind=`
 #define SLOT(i) texelFetch(stage,ivec2(i,slot_),0)
 uniform highp sampler2D stage;
 attribute vec4 limb,pull,faceA,faceB;attribute float tilt;
 vec3 unfold(float n){vec2 o=vec2(floor((n+32768.)/256.),mod(n+32768.,256.))/127.5-1.;float y=1.-abs(o.x)-abs(o.y),t=max(0.,-y);return normalize(vec3(o.x-(o.x>=0.?t:-t),y,o.y-(o.y>=0.?t:-t)));}
 // Centroid: at an outline the middle of a pixel lies beyond the triangle, and its place on the picture on somebody else's sleeve.
 varying vec3 at_,rest_,slant_;varying vec4 turn_;centroid varying vec2 on_;varying vec4 around;flat varying int slot_;flat varying float layer_,what_,wear_;varying vec3 bent_;
 vec3 posed(){
  slot_=int(getIndirectIndex(gl_DrawID));vec4 mood_=SLOT(55),set_=SLOT(54);layer_=set_.x;what_=limb.w;bool light=what_>7.5;on_=light?uv/8192.:uv/1024.;
  rest_=position/6000.;vec3 p=light?rest_:rest_+(faceA.xyz*mood_.y+faceB.xyz*mood_.z+vec3(faceA.w,faceB.w,0.)*mod(mood_.w,2.))/2000.;
  float thing=floor(pull.w*255.+.5);wear_=floor(thing/16.);thing-=16.*wear_;if(thing>.5){vec3 hand=SLOT(57).xyz;p=hand+(p-hand)*(thing<1.5?SLOT(56).x:thing<2.5?SLOT(56).y:SLOT(56).z);}
  // A nose and brows look through glasses that lie close.
  if(limb.w>4.5&&limb.w<5.5&&uv.y>944.&&uv.x>87.&&uv.x<229.)p.x+=.005;
  // A sleeve. How far its arm is bent, how much this place looks into the bend, and how far above the elbow it lies. Cloth
  // has nowhere to go in there: it swells beside the crease, and at the point of the elbow it is drawn tight.
  bent_=vec3(0.);
  if(!light&&what_<.5&&rest_.y>-.04&&abs(rest_.z)>.20){
   int arm=rest_.z>0.?18:16;vec4 up=SLOT(arm),fore=SLOT(arm+4),r=vec4(up.w*fore.xyz-fore.w*up.xyz-cross(up.xyz,fore.xyz),dot(up,fore));vec4 cut=SLOT(65);
   vec3 way=vec3(.36,-.66,.66*sign(rest_.z)),into=2.*cross(r.xyz,cross(r.xyz,way)+r.w*way),n=unfold(tilt);float far=length(into),v=dot(vec2(abs(rest_.z)-cut.y,rest_.y-cut.x),vec2(-.663,.748))+.245;
   if(far>.05){float in_=dot(n,into)/far,k=smoothstep(.25,1.25,far);bent_=vec3(k,in_,v);p+=n*k*(.011*smoothstep(-.1,.8,in_)*(exp(-pow((v-.036)/.024,2.))+exp(-pow((v+.036)/.024,2.))-.6*exp(-pow(v/.014,2.)))+.005*smoothstep(-.3,-.9,in_)*exp(-pow(v/.035,2.)));}
  }
  ivec3 b=ivec3(limb.xyz+.5)*2;
  vec4 q=SLOT(b.x)*pull.x+SLOT(b.y)*pull.y+SLOT(b.z)*pull.z,d=SLOT(b.x+1)*pull.x+SLOT(b.y+1)*pull.y+SLOT(b.z+1)*pull.z;float l=1./length(q);q*=l;d*=l;
  // Turning about a common screw keeps the thickness of a limb, but blows up the joint: with the arms down everybody had the
  // shoulders of a weightlifter, up beside the chin. The mean of the bones makes it too thin. Between the two lies a shoulder.
  vec3 mean_=p;float soft_=light?0.:.8*smoothstep(.06,.12,abs(rest_.z))*smoothstep(.18,.27,rest_.y)*step(pull.x,.97);
  if(soft_>0.){mean_=vec3(0.);for(int i=0;i<3;i++){vec4 a=SLOT(b[i]),e=SLOT(b[i]+1);mean_+=pull[i]*(p+2.*cross(a.xyz,cross(a.xyz,p)+a.w*p)+2.*(a.w*e.xyz-e.w*a.xyz+cross(a.xyz,e.xyz)));}}
  p+=2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);p+=2.*(q.w*d.xyz-d.w*q.xyz+cross(q.xyz,d.xyz));
  p=mix(p,mean_,soft_);
  // And they are carried low, as by people who sit and look on: lowest at the shoulder, hands stay where they are.
  {float z_=abs(rest_.z),k=smoothstep(.05,.16,z_)*(1.-smoothstep(.22,.45,z_))*max(smoothstep(.12,.30,rest_.y),smoothstep(.20,.24,z_));if(what_>4.5&&what_<7.5||rest_.y<-.04)k=0.;p.y-=.034*k;p.z-=.020*k*sign(rest_.z);}
  at_=p;turn_=q;slant_=light?faceA.xyz/127.+2.*cross(q.xyz,cross(q.xyz,faceA.xyz/127.)+q.w*faceA.xyz/127.):unfold(tilt);
  vec4 place=SLOT(52);float s=sin(place.w),c=cos(place.w),size=SLOT(53).w;p.xz*=SLOT(58).w;
  vec3 w=place.xyz+abs(size)*(vec3(s,0.,c)*p.x+vec3(0.,p.y,0.))+size*vec3(-c,0.,s)*p.z;
  around=vec4(set_.z,set_.w,p.y,distance(cameraPosition,place.xyz));
  return w;
 }`
const bindBefore='uniform highp sampler2D stageThen;\n#define THEN(i) texelFetch(stageThen,ivec2(i,slot_),0)\n'+bind.slice(bind.indexOf(' vec3 posed(){')).replaceAll('SLOT(','THEN(').replace('posed()','before_()')
const dressing=(m:T.Material,stage:{value:T.DataTexture})=>(s:T.WebGLProgramParametersWithUniforms)=>{
 s.uniforms.stage=stage
 s.vertexShader=s.vertexShader.replace('#include <batching_pars_vertex>','#include <batching_pars_vertex>\n'+bind)
  .replace('#include <batching_vertex>','mat4 batchingMatrix=mat4(1.);').replace('#include <begin_vertex>','vec3 transformed=posed();')
  .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
  // Their own shadow is thrown by flat triangles onto a chest that is lit as if it were round. Taken two fingers outside
  // of the cloth it falls on what it should, and no longer in shards on whoever throws it.
  .replace('#include <shadowmap_vertex>',`
  #ifdef USE_SHADOWMAP
  // Half the triangles of a wig look inwards. For them outside is away from the middle of the head, or bald men had black
  // patches of shadow in their wreath.
  {vec3 n=normalize(slant_);float k_=what_>7.5?what_-8.:what_;if(k_>1.5&&k_<2.5){n=normalize(rest_-SLOT(63).xyz+vec3(.014,0.,0.));n*=1.5;}if(what_<7.5)n+=2.*cross(turn_.xyz,cross(turn_.xyz,n)+turn_.w*n);vec4 pl=SLOT(52);float s=sin(pl.w),c=cos(pl.w);worldPosition.xyz+=.024*(vec3(s,0.,c)*n.x+vec3(0.,n.y,0.)+vec3(-c,0.,s)*n.z*sign(SLOT(53).w));}
  #endif
  #include <shadowmap_vertex>`).replace('#include <uv_vertex>','').replace('#include <uv_pars_vertex>','')
}

export function figures(sc:T.Scene,list:Guest[],live:{nearTo:{value:T.Vector4},nearEdge:{value:T.Vector2},grain:{value:number},seatGlow:{value:T.Vector3},ringGlow:{value:T.Vector3},beamed:{value:number},ringed:{value:number},turns:{value:number},browns:{value:number}},most:number,rain?:Rain,jobs:Guest[]=[],hall=false,worn:{seat(lines:number,who:(row:number)=>number):void}[]=[]){
 // A card with two people on it becomes two figures, each at half an arm from the middle.
 const crew:Guest[]=[],turnsOf:(Float32Array|undefined)[]=[],acts:(string|undefined)[]=[],firstOf=new Int32Array(list.length+1)
 list.forEach((g,i)=>{
  firstOf[i]=crew.length;if(!g.near)return
  const two=twoOf(g);if(!two){crew.push(g);return}
  for(const k of [0,1]){const way=(k?1:-1)*.225*g.size*(g.mirror?-1:1);turnsOf[crew.length]=two.turns[k];acts[crew.length]=two.acts[k];crew.push({...g,x:g.x-Math.cos(g.yaw)*way,z:g.z+Math.sin(g.yaw)*way,who:two.of[k],phase:g.phase+k*1.7,cloth:k?two.quiet:g.cloth})}
 });firstOf[list.length]=crew.length;const hired=crew.length;crew.push(...jobs.filter(g=>!isStar(g.job)&&hasFigure(g)))
 // Those who were scanned come behind the others: they have a skin of their own.
 const present=[...new Set(crew.map(keyOf))].sort((a,b)=>+a.startsWith('scan-')-+b.startsWith('scan-')),drawn=present.filter(k=>!k.startsWith('scan-')),taken=present.slice(drawn.length).map(k=>scanFrames.get(k)!),known=new Map(present.map((k,i)=>[k,i])),stars=jobs.filter(g=>isStar(g.job)&&hasFigure(g)),own=[...crew.map(q=>known.get(keyOf(q))!),...stars.map((_,i)=>present.length+i)]
 if(!stars.length&&(!present.length||most<=0))return undefined
 crew.push(...stars)
 const slots=most+90+crew.length-hired,team=drawn.map(k=>members.get(k)!),frames:(Shape|Frame|ScanFrame)[]=[...team.map(m=>m.shape),...taken,...stars.map(g=>packOf(g.job!)!.frame)]
 // Everybody who may come, one after the other in the same buffers.
 const rounds=most>0&&near.finest()>0?team.map(m=>smooth(m.shape)):[],verts=team.reduce((n,m,i)=>n+m.shape.n+m.shape.far.n+(rounds[i]?.n??0),0),index=new Uint32Array(team.reduce((n,m,i)=>n+m.shape.full.length+m.shape.lite.length+m.shape.far.index.length+(rounds[i]?.index.length??0),0)),position=new Int16Array(verts*4),uv=new Int16Array(verts*2),skin=new Uint8Array(verts*8),face=new Int8Array(verts*8),runs:number[][]=[]
 let v=0,k=0
 for(const [i,{shape:q}] of team.entries()){
  position.set(q.position,v*4);uv.set(q.uv,v*2);skin.set(q.skin,v*8);face.set(q.face,v*8)
  const lean=leaning(q);for(let c=0;c<q.n;c++){const p=q.point[c]*3;position[(v+c)*4+3]=folded(lean[p],lean[p+1],lean[p+2])}
  const run=[k];for(const i of q.full)index[k++]=i+v;run.push(k-run[0],k);for(const i of q.lite)index[k++]=i+v;run.push(k-run[2]);const first=v,o=rounds[i];v+=q.n
  const l=q.far;position.set(l.position,v*4);uv.set(l.uv,v*2);skin.set(l.skin,v*8)
  slim(l,q.joints,position,v*4)
  // Where the others keep the movements of the face, the light level keeps its slope.
  for(let i=0;i<l.n;i++){const w=l.position[i*4+3]+32768,x=(w>>8)/127.5-1,z=(w&255)/127.5-1,y=1-abs(x)-abs(z),t=max(0,-y),X=x-(x>=0?t:-t),Z=z-(z>=0?t:-t),d=127/hypot(X,y,Z);face.set([X*d,y*d,Z*d],(v+i)*8)}
  run.push(k);for(const i of l.index)index[k++]=i+v;run.push(k-run[4]);v+=l.n
  // The same body with round shoulders, for whoever is beside the lens.
  if(o){position.set(o.position,v*4);uv.set(o.uv,v*2);skin.set(o.skin,v*8);face.set(o.face,v*8);run.push(k);for(const i of o.index)index[k++]=i<q.n?i+first:i-q.n+v;run.push(k-run[6]);v+=o.n}
  runs.push(run)
 }
 const g=new T.BufferGeometry(),s=new T.InterleavedBuffer(skin,8),f=new T.InterleavedBuffer(face,8),p4=new T.InterleavedBuffer(position,4)
 g.setAttribute('position',new T.InterleavedBufferAttribute(p4,3,0));g.setAttribute('tilt',new T.InterleavedBufferAttribute(p4,1,3));g.setAttribute('uv',new T.BufferAttribute(uv,2))
 g.setAttribute('limb',new T.InterleavedBufferAttribute(s,4,0));g.setAttribute('pull',new T.InterleavedBufferAttribute(s,4,4,true));g.setAttribute('faceA',new T.InterleavedBufferAttribute(f,4,0));g.setAttribute('faceB',new T.InterleavedBufferAttribute(f,4,4))
 g.setIndex(new T.BufferAttribute(index,1));g.boundingSphere=new T.Sphere(new T.Vector3(),1e4);g.boundingBox=new T.Box3(new T.Vector3(-1e4,-1e4,-1e4),new T.Vector3(1e4,1e4,1e4))
 const data=new Float32Array(wide*slots*4),stage={value:new T.DataTexture(data,wide,slots,T.RGBAFormat,T.FloatType)};stage.value.needsUpdate=true
 const [tiles,slopes,smalls,faces,faceSlopes]=pictures;let filled=false;const crease=creases()
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.9});m.side=T.DoubleSide
 const dress=dressing(m,stage)
 m.onBeforeCompile=q=>{
  dress(q);Object.assign(q.uniforms,live,{tiles:{value:tiles},slopes:{value:slopes},smalls:{value:smalls},heads:{value:faces},headSlopes:{value:faceSlopes},creased:{value:crease},hall_:{value:hall?1:0}})
  q.fragmentShader=`
 #define SLOT(i) texelFetch(stage,ivec2(i,slot_),0)
 uniform highp sampler2D stage;uniform mediump sampler2DArray tiles,slopes,smalls;uniform float grain;
 varying vec3 at_,rest_,slant_;varying vec4 turn_;centroid varying vec2 on_;flat varying int slot_;flat varying float layer_,what_,wear_;varying vec3 bent_;
 vec3 lean_;float shut_,kind_,shine_,scalp_=0.;vec4 how;
 float grit(vec2 p){return fract(52.9829189*fract(dot(p+grain,vec2(.06711056,.00583715))));}
 // Locks of hair, falling from the crown. The baked picture is too coarse for them.
 float lock(float x){float i=floor(x),f=x-i;f*=f*(3.-2.*f);return mix(fract(sin(i*91.17)*437.5),fract(sin((i+1.)*91.17)*437.5),f);}
${crowdLight}${crewShirt}${clothGL}${trousersGL}${headGL}
 // An arm across the chest, a head above the shoulders: what they take of the sky.
 float hides(vec3 p,vec3 n,vec3 a,vec3 b,float r){vec3 k=b-a,d=a+k*clamp(dot(p-a,k)/max(1e-5,dot(k,k)),0.,1.)-p;float l=length(d);return max(0.,dot(n,d)/l)*min(1.,r/l)*smoothstep(r*1.02,r*1.45,l)*smoothstep(.42,.10,l);}
`+q.fragmentShader
   .replace('#include <map_fragment>',`
  how=SLOT(55);if(how.x<1.&&grit(gl_FragCoord.xy)>=how.x)discard;
  // Between two levels both are drawn, and each pixel belongs to one of them.
  bool light=what_>7.5;kind_=light?what_-8.:what_;float third=SLOT(63).w;if(third>0.&&third<1.&&(grit(gl_FragCoord.yx+vec2(37.,113.))<third)!=light)discard;
  shine_=.35;vec3 from_=rest_-SLOT(63).xyz;vec2 hu_=onHead(from_),hx_=dFdx(hu_),hy_=dFdy(hu_);float fine_=length(fwidth(rest_))/.0125,head_=(kind_>.5&&kind_<1.5)||(kind_>3.5&&kind_<4.5&&on_.y<.92)?ofHead(from_):0.;
  // Two who share a face have not seen the same sun.
  vec3 sunned=mix(vec3(.87,.825,.78),vec3(1.05,1.045,1.04),SLOT(65).z);
  if(light){
   vec4 s_=texture(smalls,vec3(on_,layer_)),dye=SLOT(53);if(head_>0.)s_.rgb=mix(s_.rgb,textureGrad(heads,vec3(hu_,layer_),hx_,hy_).rgb,head_);if(kind_>4.5&&hall_>.5)discard;if(SLOT(60).w>.5)s_.rgb=crewShirt(s_.rgb,dye.rgb);float own_=smoothstep(.34,.70,s_.a),dark_=1.;if(rest_.y<-.80&&(kind_<.5||kind_>2.5))s_.rgb=shoes_(s_.rgb,SLOT(59).w);else if(kind_>.5&&kind_<1.5)s_.rgb=skin_(s_.rgb)*sunned;
   if(kind_<.5){if(own_<.5)s_.rgb=rest_.y<-.04||s_.a>.10&&rest_.y<.20?trousers_(s_.rgb,SLOT(59).w):from_.y>.03||from_.x>.08&&from_.y>-.03?cap_(s_.rgb,SLOT(59).w):s_.rgb;vec4 alt=SLOT(64),cut=SLOT(65);float px=length(fwidth(rest_));vec3 q=seam_(rest_,slant_,cut);if(alt.w>.5&&own_>.1)dye.rgb=mix(dye.rgb,alt.rgb,weave_(q,alt.w,cut.z,px));dark_=1.+cut.w*1.35*bunch_(q,rest_,px*.4)*min(0.,crease_(q,rest_,cut.z).z+.06);}
   diffuseColor.rgb=s_.rgb*mix(vec3(.88),dye.rgb,own_)*SLOT(54).y*dark_;
   // Here too hair begins on the skin and the body of it further in. A wreath around a bald head was a grey box at the temple.
   if(kind_>.5&&kind_<2.5&&from_.x>-.05){
    float in_=textureGrad(headSlopes,vec3(hu_,layer_),vec2(.022,0.),vec2(0.,.022)).a,far_=length(fwidth(rest_));
    if(kind_>1.5){if(from_.y<.10&&in_<.68+.40*(grit(gl_FragCoord.xy+vec2(71.,19.))-.5))discard;}
    else{float bare_=max(smoothstep(.074,.082,abs(from_.z))*smoothstep(-.050,-.034,from_.x)*smoothstep(.034,.022,from_.x)*smoothstep(.042,.028,from_.y),smoothstep(.026,.038,from_.x)*smoothstep(.066,.054,abs(from_.z))*smoothstep(.054,.043,from_.y));
     diffuseColor.rgb=mix(diffuseColor.rgb,ink_(SLOT(66).w)*SLOT(54).y*.85,smoothstep(.40,.84,in_)*head_*(1.-bare_));}
   }
   // Hair and the scalp beneath it are of one colour, or a wreath around a bald head has dark patches where one comes through the other.
   if(kind_>1.5&&kind_<2.5){vec3 ink=ink_(SLOT(66).w)*SLOT(54).y;const vec3 eye=vec3(.2126,.7152,.0722);float a_=atan(from_.z,from_.x+.014);
    diffuseColor.rgb=ink*mix(1.,clamp(dot(diffuseColor.rgb,eye)/max(dot(ink,eye),.004),.4,1.6),.25)*(.90+.34*(lock_(a_*11.+layer_+.55*sin(from_.y*34.))-.5)*(1.-smoothstep(.35,1.1,fwidth(a_*11.))));}
   lean_=normalize(slant_);if(kind_>1.5&&kind_<2.5){vec3 r_=normalize(vec3(from_.x+.014,max(from_.y,0.)*.8,from_.z));vec4 q=normalize(turn_);r_+=2.*cross(q.xyz,cross(q.xyz,r_)+q.w*r_);lean_=normalize(mix(dot(lean_,r_)<0.?-lean_:lean_,r_,.62));}if(head_>0.){vec4 b_=textureGrad(headSlopes,vec3(hu_,layer_),hx_,hy_);float fold=kind_<1.5?laugh_(b_.a)*how.y*head_:0.;vec3 b=b_.xyz*2.-1.;b.y+=.8*fold;diffuseColor.rgb*=1.+.35*min(0.,fold);vec4 q=normalize(turn_);b+=2.*cross(q.xyz,cross(q.xyz,b)+q.w*b);lean_=normalize(mix(lean_,b,head_));}vec4 h0=SLOT(62);shut_=1.-.42*smoothstep(.02,-.10,at_.y-h0.y+.10)*step(.5,1.-lean_.y)*smoothstep(.26,.10,distance(at_.xz,h0.xz))-.25*smoothstep(.1,-1.,lean_.y);
  }else{
  // The picture of a head knows the hair ten times finer than that of the body does.
  vec4 c_=texture(tiles,vec3(on_,layer_));float own=SLOT(65).z;
  if(kind_>4.5&&on_.y>.922&&on_.x>.085&&on_.x<.2235){
   bool sun_=textureLod(tiles,vec3(.1445,.961,layer_),1.).a>.5&&hall_<.5;vec2 g=on_.x<.2045?frame_((on_*512.-vec2(74.,492.))/vec2(28.5,17.5),own,sun_):vec2(1.);
   float all_=min(1.,g.x*1.6);if(grit(gl_FragCoord.xy+vec2(31.,87.))>=all_)discard;c_=vec4(mix(mix(c_.rgb,horn_(own),g.y),textureGrad(heads,vec3(hu_,layer_),hx_,hy_).rgb,1.-g.x/max(all_,.01)),1.);
  }else if((kind_<1.5||kind_>2.5)&&clamp((c_.a-.5)/max(fwidth(c_.a),.08)+.5,0.,1.)<.5)discard;
  // The picture holds only what the slope is more than that of the triangles, or arms would break at every seam of it.
  vec4 s_=texture(slopes,vec3(on_,layer_));vec4 dye=SLOT(53);s_.xyz=.5+.5*normalize(normalize(slant_)+s_.xyz*2.-1.);
  // Field glasses. The coated glass was painted as large and as green as an eye, and somebody with two of them before the
  // face was a frog. Most of what one sees of them from the front is black: the ring around, and the depth behind.
  if(kind_>4.5){vec2 g=on_*512.-vec2(148.,483.);float r=length(g)/9.4;if(r<1.05){c_.rgb=mix(mix(vec3(.007),vec3(.020,.016,.028),smoothstep(-.6,.7,g.y/9.4)),vec3(.014),smoothstep(.62,.74,r));shine_=-2.;}}
  if(kind_>3.5&&kind_<4.5&&on_.y>.92&&on_.x<.08){c_.rgb=mouth_(vec2((on_.x*512.-20.)/17.,(on_.y*512.-474.)/36.),layer_,max(max(how.y,how.z),mod(how.w,2.)));shine_=-1.;}
  // The picture of the head looks along an ear and smears it. That of the body has only its tone, and the shape does the rest.
  float whole_=head_;if(kind_<1.5)head_*=1.-.9*smoothstep(.066,.074,abs(from_.z))*smoothstep(-.050,-.034,from_.x)*smoothstep(.034,.022,from_.x)*smoothstep(-.030,-.018,from_.y)*smoothstep(.046,.030,from_.y);
  if(head_>0.){
   vec4 a=textureGrad(heads,vec3(hu_,layer_),hx_,hy_);c_.rgb=mix(c_.rgb,a.rgb,head_);shine_=mix(shine_,a.a,head_);vec4 b=textureGrad(headSlopes,vec3(hu_,layer_),hx_,hy_);float fold=kind_<1.5?laugh_(b.a)*how.y*head_*smoothstep(.050,.025,from_.y)*smoothstep(.068,.052,abs(from_.z)):0.;s_.xyz=mix(s_.xyz,b.xyz,head_);s_.y+=.4*fold;c_.rgb*=1.+.35*min(0.,fold);
   // Hair begins on the skin, each strand at a place of its own. The body of it, a finger above, begins further in, where
   // everything beneath it is hair already: so nobody sees where one ends and the other starts.
   // The line of the picture has teeth as wide as its texels, so this asks a coarser level and lays its own strands over it.
   if(kind_<1.5){float px=fine_*.0125,rim=textureGrad(headSlopes,vec3(hu_,layer_),vec2(.022,0.),vec2(0.,.022)).a,w=mix(.26,.52,smoothstep(.0004,.0016,px)),
    // An ear that stands out of the hair is bare. One beneath it is not, and neither is what lies above and behind it.
    bare_=smoothstep(.074,.082,abs(from_.z))*smoothstep(-.050,-.034,from_.x)*smoothstep(.034,.022,from_.x)*smoothstep(.042,.028,from_.y)*smoothstep(.75,.45,textureLod(headSlopes,vec3(onHead(vec3(-.004,-.012,.086*sign(from_.z))),layer_),2.).a);
    // A fringe ends at the brows, as below.
    bare_=max(bare_,smoothstep(.026,.038,from_.x)*smoothstep(.066,.054,abs(from_.z))*smoothstep(.054,.043,from_.y));
    scalp_=whole_*(1.-bare_)*smoothstep(-w,w,(rim-.52)/.34-ends_(from_+vec3(.014,0.,0.),layer_,px)+.35);}
   if(a.a>.90&&fine_<.9){
    vec4 ey=SLOT(66);vec3 mid=vec3(ey.xy,ey.z*sign(from_.z)),e=normalize(from_-mid);float open_;
    vec3 lid=textureGrad(heads,vec3(onHead(mid+vec3(.0085,.0112,0.)),layer_),hx_,hy_).rgb;
    c_.rgb=mix(c_.rgb,eye_(e,SLOT(67),lid,layer_,fine_,(.026-abs(from_.z))/.006,how.y,open_),smoothstep(.90,.97,a.a)*(1.-smoothstep(.45,.9,fine_)));shine_=mix(.4,1.,open_);
   }}if(SLOT(60).w>.5)c_.rgb=crewShirt(c_.rgb,dye.rgb);
  vec4 q_=normalize(turn_);lean_=normalize(s_.xyz*2.-1.);float own_=kind_<.5&&wear_<.5?1.:0.,dark_=1.;
  // What takes a colour is grey on the picture, and so are some scarves. Compressing left a breath of green and pink on them.
  if(kind_<.5&&wear_<1.5){float l=dot(c_.rgb,vec3(.2126,.7152,.0722)),most=max(c_.r,max(c_.g,c_.b));c_.rgb=mix(l*vec3(.97,1.,1.06),c_.rgb,wear_*smoothstep(.16,.42,1.-min(c_.r,min(c_.g,c_.b))/max(most,.001)));if(own_>.5)c_.rgb=vec3(l);}
  // White shoes and caps are the first thing one sees in the sun, and nobody should see them first.
  if(rest_.y<-.80&&(kind_<.5||kind_>2.5))c_.rgb=shoes_(c_.rgb,SLOT(59).w);else if(kind_>2.5&&kind_<3.5)c_.rgb=min(c_.rgb,vec3(.58));else if(kind_>.5&&kind_<1.5)c_.rgb=skin_(c_.rgb)*sunned;
  if(kind_<.5){
   // Trousers go on under a shirt, and where it rides up they are not of another colour.
   if(own_<.5)c_.rgb=rest_.y<-.04||wear_>1.5&&rest_.y<.20?trousers_(c_.rgb,SLOT(59).w):from_.y>.03||from_.x>.08&&from_.y>-.03?cap_(c_.rgb,SLOT(59).w):c_.rgb;
   vec4 alt=SLOT(64),cut=SLOT(65);float px=length(fwidth(rest_)),bunch=0.;vec3 q=seam_(rest_,slant_,cut);
   if(alt.w>.5&&own_>.1){float t=weave_(q,alt.w,cut.z,px);dye.rgb=mix(dye.rgb,alt.rgb,t);if(alt.w>8.5)lean_=normalize(lean_-vec3(0.,.55*sin(6.2831853*(q.y/.058+.5))*(1.-smoothstep(.01,.03,px)),0.)*step(q.z,.5));}
   bunch=cut.w*bunch_(q,rest_,px);vec3 g=crease_(q,rest_,cut.z);bool torso=q.z<.5||rest_.y<-.04;
   vec3 along=torso?vec3(0.,1.,0.):vec3(0.,.748,-.663*sign(rest_.z)),across_=normalize(mix(vec3(1.,0.,0.),vec3(0.,0.,1.),across2_.z));
   lean_=normalize(lean_-bunch*1.6*(g.x*across_+g.y*along));dark_=(1.+1.05*bunch*min(0.,g.z+.06))*yarn_(q,px);
   float knob=SLOT(61).w;if(knob>.5&&own_>.5&&rest_.x>.04&&abs(rest_.z)<.03){vec3 k=button_(rest_,cut.x,knob,px);dye.rgb=mix(dye.rgb,mix(vec3(.50,.47,.42),dye.rgb*.42,step(.45,fract(own*9.7)))*k.y,k.x);dark_=mix(dark_*(1.-k.z),1.,k.x);lean_=normalize(mix(lean_,slant_,k.x));}
  }
  // The folds of a bent elbow run together on its inside and open like a fan towards its point.
  if(kind_<.5&&bent_.x>.02){
   float px=length(fwidth(rest_)),wob=texture(creased,rest_.zx*3.1+SLOT(65).z*vec2(3.7,5.3)).z-.5,open_=1.-bent_.y,v=bent_.z,t=v/(.0125+.0085*open_)+1.6*wob+2.*SLOT(65).z,
    much=bent_.x*smoothstep(-.75,.35,bent_.y)*exp(-pow(v/(.052+.018*open_),2.))*smoothstep(.016,.004,px),low=.5-.5*cos(t);
   lean_=normalize(lean_+1.25*much*sin(t)*vec3(-.36,.66,-.66*sign(rest_.z)));dark_*=1.-.68*much*low*low;
  }
  diffuseColor.rgb=c_.rgb*mix(vec3(.88),dye.rgb,own_)*SLOT(54).y*dark_;
  if(scalp_>0.){
   vec3 h_=from_;h_.x+=.014;vec3 own=ink_(SLOT(66).w)*SLOT(54).y,round_=normalize(vec3(h_.x,max(h_.y,0.)*.8,h_.z)),hair=hair_(h_,own,own,layer_,round_);
   diffuseColor.rgb=mix(diffuseColor.rgb,hair,scalp_);lean_=normalize(mix(lean_,round_,scalp_));shine_=mix(shine_,.15,scalp_);
  }
  if(kind_>1.5&&kind_<2.5){
   scalp_=1.;
   vec3 h_=from_;h_.x+=.014;float dust=grit(gl_FragCoord.xy+vec2(71.,19.))-.5,ends=ends_(h_,layer_,fine_*.0125);
   // Towards the skin the hair thins out into its ends. Without that a wig lies on the forehead like a lid.
   // A plait hangs far outside of the picture of the head. What is there is hair.
   float brow_=smoothstep(-.045,.010,h_.x),thick_=max(mix(textureGrad(headSlopes,vec3(hu_,layer_),hx_,hy_).a,textureGrad(headSlopes,vec3(hu_,layer_),vec2(.022,0.),vec2(0.,.022)).a,brow_),smoothstep(.142,.155,length(from_-vec3(.035,.015,0.))));
   if(thick_<mix(.46,.72,brow_)+.24*ends+.04*dust)discard;
   // A fringe ends at the brows, whatever the wig wants. Nobody hides from a camera that close.
   if(h_.x>.040&&abs(h_.z)<.054+.012*ends&&h_.y<.043+.036*ends+.004*dust+.004*h_.z*h_.z/.0025)discard;
   // Hair is one soft body and not a heap of cards: each strand takes most of its light from the round of the head.
   vec3 round_=normalize(vec3(h_.x,max(h_.y,0.)*.8,h_.z));lean_=normalize(mix(dot(lean_,round_)<0.?-lean_:lean_,round_,.92));
   diffuseColor.rgb=hair_(h_,diffuseColor.rgb,ink_(SLOT(66).w)*SLOT(54).y,layer_,lean_);
  }
  vec3 smooth_=normalize(s_.xyz*2.-1.);lean_+=2.*cross(q_.xyz,cross(q_.xyz,lean_)+q_.w*lean_);
  if(kind_>1.5&&kind_<2.5){
   // Towards the outline hair thins out into single locks. A hard edge is that of a helmet.
   smooth_+=2.*cross(q_.xyz,cross(q_.xyz,smooth_)+q_.w*smooth_);vec4 pl=SLOT(52);float s=sin(pl.w),c=cos(pl.w),flip=sign(SLOT(53).w);
   vec3 n=normalize((viewMatrix*vec4(vec3(s,0.,c)*smooth_.x+vec3(0.,smooth_.y,0.)+vec3(-c,0.,s)*smooth_.z*flip,0.)).xyz),h_=rest_-SLOT(63).xyz;float a_=atan(h_.z,h_.x+.014)+layer_;
   float edge_=1.-abs(dot(n,normalize(vViewPosition)));if(edge_>.70&&edge_>.74+.34*lock(a_*37.+2.*h_.y*31.)*lock(h_.y*90.+a_*9.)+.30*lock(a_*11.))discard;
  }
  if(scalp_>0.){comb_+=2.*cross(q_.xyz,cross(q_.xyz,comb_)+q_.w*comb_);vec4 pl=SLOT(52);float s=sin(pl.w),c=cos(pl.w);comb_=normalize((viewMatrix*vec4(vec3(s,0.,c)*comb_.x+vec3(0.,comb_.y,0.)+vec3(-c,0.,s)*comb_.z*sign(SLOT(53).w),0.)).xyz);}
  vec4 e0=SLOT(58),w0=SLOT(59),e1=SLOT(60),w1=SLOT(61),h0=SLOT(62);
  shut_=(1.-.80*hides(at_,lean_,e0.xyz,w0.xyz,.046))*(1.-.80*hides(at_,lean_,e1.xyz,w1.xyz,.046))*(1.-.55*hides(at_,lean_,h0.xyz,h0.xyz+vec3(0.,.02,0.),.105)*step(at_.y,h0.y-.06));}
  // Hands that clap and arms on a rail are in front of everybody, where the light of the ring reaches them from all sides. Knees stay in the shade of the row in front.
  ahead_=kind_<.5&&rest_.y<.10?0.:smoothstep(.14,.34,at_.x)*smoothstep(-.02,.12,at_.y);
  // Air and distance take the colour out before they take the light, as on the cards.
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))),.08*smoothstep(18.,75.,around.w));`)
   .replace('#include <opaque_fragment>','#include <opaque_fragment>\nif(how.w>1.99)gl_FragColor.a=.96;')
   .replace('#include <roughnessmap_fragment>',`float roughnessFactor=${rough};`)
   .replace('#include <normal_fragment_maps>',`
  // Cloth has an inside. Skin has none: where it folds over itself, under a lip or in the crook of an arm, it is lit as if it did not.
  {vec4 pl=SLOT(52);float s=sin(pl.w),c=cos(pl.w),flip=sign(SLOT(53).w);vec3 n=lean_;normal=normalize((viewMatrix*vec4(vec3(s,0.,c)*n.x+vec3(0.,n.y,0.)+vec3(-c,0.,s)*n.z*flip,0.)).xyz);
   // Along an outline the first triangle behind it still shows for a pixel. That is the outside of a sleeve and not its
   // inside: turned round it caught the light of the other side, and everybody had a string of white dots along the arm.
   if(gl_FrontFacing==(flip<0.)&&(kind_<.5||kind_>4.5||kind_>2.5&&kind_<3.5)&&dot(normal,normalize(vViewPosition))<-.30)normal=-normal;
   // A neck is open where a collar or the hair lies on it. When it turns, one looks at the inside of its other half: that is skin in the shade.
   vec3 k_=rest_-SLOT(63).xyz;if(gl_FrontFacing==(flip<0.)&&kind_>.5&&kind_<1.5&&k_.y<-.03&&k_.x<.05&&dot(k_,k_)<.06&&dot(normal,normalize(vViewPosition))<-.10){normal=-normal;diffuseColor.rgb*=.85;}}`)
   .replace('#include <aomap_fragment>',`#include <aomap_fragment>
  ${crowdLit}
  if(scalp_>0.){
   vec3 v=normalize(vViewPosition),up_=viewMatrix[1].xyz,all=reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(.02));
   reflectedLight.indirectSpecular+=scalp_*all*2.*sheen_(comb_,normal,v,normalize(up_+.35*v),diffuseColor.rgb);
   #if NUM_DIR_LIGHTS>0
   reflectedLight.directSpecular=mix(reflectedLight.directSpecular,reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.02))*2.*sheen_(comb_,normal,v,directionalLights[0].direction,diffuseColor.rgb),scalp_);
   #endif
  }
  #if NUM_DIR_LIGHTS>0
  // Light goes under the skin and comes out red where the sun only grazes it.
  if(kind_>.5&&kind_<1.5)reflectedLight.directDiffuse*=vec3(1.)+vec3(.38,.08,-.02)*(1.-scalp_)*exp(-5.*max(0.,dot(normal,directionalLights[0].direction)));
  #endif
  reflectedLight.indirectDiffuse*=shut_;reflectedLight.indirectSpecular*=shut_;`)
 }
 if(rain){
  // Wet hair and shoulders are darker and shine. SLOT(56).w says how wet.
  const dry=m.onBeforeCompile;m.onBeforeCompile=(q,r)=>{dry(q,r);q.fragmentShader=q.fragmentShader.replace(`float roughnessFactor=${rough};`,'float wet_=SLOT(56).w*(.36+.64*clamp(lean_.y*1.4+.25,0.,1.))*smoothstep(.10,.95,at_.y+SLOT(54).z*0.);if(kind_>.5&&kind_<1.5)wet_*=.35;diffuseColor.rgb*=1.-(kind_>1.5&&kind_<2.5?.62:.50)*wet_;float roughnessFactor=mix(1.,.55,wet_)*('+rough+');')}
 }
 m.customProgramCacheKey=()=>rain?'crowd-figure-rain':'crowd-figure'
 const mesh=new Company(g,m,slots*2);mesh.name='Near public';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.receiveShadow=mesh.castShadow=true
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});depth.onBeforeCompile=dressing(depth,stage);depth.customProgramCacheKey=()=>'crowd-figure-shadow';mesh.customDepthMaterial=depth
 // The same people once more for the field of movement, with this pose and the last.
 const then_=new Float32Array(data.length),thenStage={value:new T.DataTexture(then_,wide,slots,T.RGBAFormat,T.FloatType)},clipNow={value:new T.Matrix4()},clipThen={value:new T.Matrix4()};let still=0,since_=-1
 const stir=new Company(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{stage,stageThen:thenStage,clipNow,clipThen},
  vertexShader:`#include <common>\n#include <batching_pars_vertex>\n${bind}\n${bindBefore}\nuniform mat4 clipNow,clipThen;varying vec4 here,there;
   void main(){vec3 w=posed();here=clipNow*vec4(w,1.);there=clipThen*vec4(before_(),1.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:'varying vec4 here,there;void main(){gl_FragColor=vec4((there.xy/there.w-here.xy/here.w)*.5,0.,there.w>.01?1.:0.);}'}),slots),stirIds=stir._indirectTexture
 stir.name='Near public in motion';stir.frustumCulled=stir.matrixAutoUpdate=stir.visible=false
 for(const m of movers.splice(0))m.mesh.removeFromParent()
 movers.push({mesh:stir,clipNow,clipThen})
 const faces_=[...new Set(taken.map(f=>f.scan))],real=taken.length?scanned(faces_,stage,min(slots,crew.length),live,!!rain):undefined,scanAt=(i:number)=>{const k=own[i]-team.length;return k>=0&&k<taken.length?faces_.indexOf(taken[k].scan):-1}
 const picked=mesh._indirectTexture,cast=order(slots*2),starts=[mesh._multiDrawStarts,new Int32Array(slots)],counts=[mesh._multiDrawCounts,new Int32Array(slots)],shown=[0,0]
 mesh.addEventListener('dispose' as never,()=>{});g.addEventListener('dispose',()=>{for(const t of [crease,stage.value,picked,cast,mesh._matricesTexture,thenStage.value,stirIds,stir._matricesTexture])t.dispose();stir.removeFromParent();(stir.material as T.Material).dispose();depth.dispose()})
 // Who they are.
 const bodies=stars.map(g=>body(g.job as Star,stage,live,most<=0,g));for(const b of bodies)sc.add(b.mesh)
 const nature=natures(crew,acts,hired),choose=neighbourhood(list),act=actor(poses),wrapped=crew.map(g=>scarves.has(keyOf(g))),o=bearing(),guestOf=new Int32Array(crew.length),tone=new T.Color(),work=trade(poses),eyes_:Sight={yaw:0,pitch:0,lid:0},hair_=crew.map((g,i)=>hairOf(team[own[i]]?.eye?.[4]??0,g.phase,g.job?0:live.browns.value)),goes_=goer(poses),part=play(poses)
 list.forEach((g,i)=>guestOf.fill(i,firstOf[i],firstOf[i+1]))
 if(rain)crew.forEach((g,i)=>{const n=nature[i],second=i>firstOf[guestOf[i]];if(g.gear||g.under)n.b=.9;if(g.gear===Gear.umbrella&&!second){n.a=n.c=.99;n.holds=rain.open(g)}if(g.gear===Gear.paper)n.covers=rain.open(g)})
 const has=(n:string)=>poses.indexOf(n),phones=new Set([has('phone'),has('sphone'),has('text')]),cups=new Set([has('cup'),has('drink'),has('sdrink')]),papers=new Set([has('read')]),trays=has('tray'),applause=new Set(['clapA','clapB','sclapA','sclapB'].map(has)),aloft=new Set(['raise_','pump','one','wave','shead'].map(has)),upright=new Set(['up','stand','sclapA','sclapB','highA','highB','raise_','pump','one','shout','shead','smouth','sphone','hug','wave','sfold','stalk','spoint','sdrink','lead','led','tray'].map(has)),risen=has('rise'),standing=has('stand'),hugs=has('hug'),stool=has('stool'),kneel=has('kneel')
 const Q=new Float32Array(26*4),A=new Float32Array(26*3),W=new Float32Array(10),R=new Int32Array(10),S:Float32Array[]=[]
 const lens:Lens={x:0,y:1e9,z:0,zoom:1,planes:new Float32Array(16)},clipM=new T.Matrix4(),state={now:0,x:0,z:0,mood:undefined as Mood|undefined},cost={ms:0,figures:0,triangles:0,shadow:0,moving:0}
 // Turn what hangs on a bone by an angle about one axis of the body.
 const twist=(b:number,axis:0|1|2,angle:number)=>{
  if(!angle)return;const h=angle/2,s=sin(h),c=cos(h),i=b*4,x=Q[i],y=Q[i+1],z=Q[i+2],w=Q[i+3]
  if(axis===0){Q[i]=c*x+s*w;Q[i+1]=c*y-s*z;Q[i+2]=c*z+s*y;Q[i+3]=c*w-s*x}
  else if(axis===1){Q[i]=c*x+s*z;Q[i+1]=c*y+s*w;Q[i+2]=c*z-s*x;Q[i+3]=c*w-s*y}
  else{Q[i]=c*x-s*y;Q[i+1]=c*y+s*x;Q[i+2]=c*z+s*w;Q[i+3]=c*w-s*z}
 }
 // The same about the axis from side to side of the whole body: up and forwards, whichever way the bone lies.
 const lift_=(b:number,angle:number)=>{const h=angle/2,s=sin(h),c=cos(h),i=b*4,x=Q[i],y=Q[i+1],z=Q[i+2],w=Q[i+3];Q[i]=c*x-s*y;Q[i+1]=c*y+s*x;Q[i+2]=c*z+s*w;Q[i+3]=c*w-s*z}
 const pose=(slot:number,i:number,far:number,k:number,edge:number,band:number)=>{
  const n=nature[i],p=crew[i],q=frames[own[i]],own_scan=!!(q as ScanFrame).fit,rises=(q as Frame).rises,flip=p.mirror?-1:1,free=Math.min(1,max(0,(edge-band-far)/3)),m_=state.mood!,now=state.now
  o.forth=o.parted=o.shout=o.dip=o.air=o.heel=o.shift=o.rock=0;const goes=p.walk?p.going??0:0,swings=goes>0&&(n.a<.62||p.job==='hand'||p.job==='lane')&&p.sits===undefined
  if(p.sits!==undefined)goes_(n,now,m_,o);if(p.walk&&p.sits!==undefined)o.bounce=-.88*(1-cos(.42*cos(p.step!)))*goes
  else if(p.walk&&(p.job==='hand'||p.job==='lane')){
   // The ring crew does its job, and walks when it has to. So do those in the lane.
   work(n,now,m_,o);if(goes>0){for(let j=0;j<o.count;j++)o.weight[j]*=1-goes;o.pose[o.count]=standing;o.weight[o.count++]=goes;o.look*=1-goes;o.lean=o.lean*(1-goes)-.05*goes;o.bounce=-.88*(1-cos(.42*cos(p.step!)))*goes}}
  else if(p.walk){o.count=1;o.pose[0]=swings?standing:0;o.weight[0]=1;o.lean=-.045*goes;o.twist=o.lift=o.bounce=o.look=o.yaw=o.pitch=o.dismay=o.tied=o.held=0;o.cheer=.12;o.sway=0;const k=cos(p.step!);o.bounce=-.88*(1-cos(.42*k))*goes}
  else if(isStar(p.job))part(n,now,m_,o);else if(p.job)work(n,now,m_,o);else act(n,now,m_,free*free*(3-2*free),o)
  // Whoever works beside the ring does not stand like a soldier either.
  if(p.job&&!p.walk&&!isStar(p.job))o.shift=.8*restless(now,p.phase)
  let count=0,sum=0,rx=0,ry=0,phone=0,cup=0,paper=0,beats=0,reaches=0,tall=0
  for(let j=0;j<o.count;j++){
   const w=o.weight[j],a=q.poses[o.pose[j]];if(w<.002||!(a>=0))continue
   const id=o.pose[j];if(applause.has(id))beats+=w;else if(aloft.has(id))reaches+=w;W[count]=w;// The arm goes round the one who stands there, and not always round whoever is on the right.
   const own_=id===0?turnsOf[i]:id===hugs&&n.side*flip<0?otherArm(q.turns,a*104):undefined;S[count]=own_??q.turns;R[count++]=own_?0:a*104;sum+=w
   const stands=!n.seated||upright.has(id);if(stands&&id!==stool&&id!==kneel)tall+=w;if(id===stool||id===kneel){ry+=w*(id===stool?.455:hypot(q.joints[66]-q.joints[60],q.joints[67]-q.joints[61],q.joints[68]-q.joints[62])+.055);continue}rx+=w*(n.seated?stands?.16:id===risen?.09:0:0);ry+=w*(stands?(rises?rises[a]:0)-q.floor:id===risen?.72:.53)
   if(phones.has(id)||id===0&&n.act==='phone')phone+=w;if(cups.has(id)||id===0&&n.act==='cup')cup+=w;if(papers.has(id)&&n.absent)phone+=w;else if(papers.has(id)||id===0&&n.act==='read'||id===trays)paper+=w
  }
  // A waiter never puts the tray down.
  if(p.job==='waits')paper=sum
  if(!count){W[0]=sum=1;S[0]=turnsOf[i]??q.turns;R[count++]=0;ry=n.seated?.53:0}
  rx=rx/sum+o.forth;ry=ry/sum+o.bounce
  // The legs. The feet stay where they are, whatever the hips do, and the knees take it up. Nobody stands with them quite
  // straight to begin with, about .08 of a turn, and whoever is up on the toes has the hips over them.
  const legs=tall/sum*(goes>0||p.sits!==undefined||turnsOf[i]?0:1),L=q.joints,leg=legs>0?hypot(L[66]-L[60],L[67]-L[61],L[68]-L[62])+hypot(L[72]-L[66],L[73]-L[67],L[74]-L[68]):1,bend=o.dip*legs>0?sqrt(.0064+2*o.dip*legs/leg)-.08:0,heel=o.heel*legs,over=.030*o.shift*legs*(n.act==='rail'?.4:1),rock=o.rock*legs,idles=.26*abs(o.shift)*legs*max(0,1-4*bend)
  if(legs>0){rx+=rock+.085*sin(heel);ry+=o.air*legs+.13*sin(heel)-o.dip*legs}
  // Where the horse is, as on the cards: shoulders give way a little, the head does the rest.
  const s=sin(p.yaw),c=cos(p.yaw),dx=state.x-p.x,dz=state.z-p.z,gap=hypot(dx,dz)||1,to_=(x:number,z:number)=>atan2(-x*c+z*s,x*s+z*c)
  let seen=to_(dx,dz)*flip;const reads=toBoard(m_,p);if(reads>0){const x=m_.board.x-p.x,z=m_.board.z-p.z,there=to_(x,z);if(abs(there)<1.9&&hypot(x,z)>6)seen+=(there*flip-seen)*reads}
  const swing=live.turns.value&&!n.seated&&!p.job?comesRound(seen,gap,p.phase)*notices(m_,p):0;seen-=swing
  const e4=p.phase*4.7-Math.floor(p.phase*4.7),keen=(.30+.55*e4)*(1-m_.hush)+(.94+.12*e4)*m_.hush,heed=min(1,max(0,(150-gap)/115)),reach=(p.follow??1)*keen*heed*heed*(3-2*heed)*(1-.78*o.away)*(p.job?1:notices(m_,p)),aim=min(1.3,max(-1.3,seen))
  const tied=min(1,o.tied),idle=.055*(1-m_.hush)*sin(now*.7+p.phase*9)*flip,turned=aim*(.24+((n.seated?.66:.80)-.24)*tied)*reach+idle,lift=o.lift,t0=S[0]
  const breath=sin(now*(1.1+.5*(p.phase*2-Math.floor(p.phase*2)))+p.phase*7)*(1-.75*m_.breath)
  const D=data,row=slot*wide*4;let lx=0,lz=0
  for(let b=0;b<26;b++){
   let x=0,y=0,z=0,w=0;const r0=R[0]+b*4
   for(let j=0;j<count;j++){const r=R[j]+b*4,t=S[j],g_=W[j]*(t[r]*t0[r0]+t[r+1]*t0[r0+1]+t[r+2]*t0[r0+2]+t[r+3]*t0[r0+3]<0?-1:1);x+=t[r]*g_;y+=t[r+1]*g_;z+=t[r+2]*g_;w+=t[r+3]*g_}
   const l=1/sqrt(x*x+y*y+z*z+w*w);x*=l;y*=l;z*=l;w*=l
   const u=carrier[b],i4=b*4,i3=b*3,J=q.joints
   if(u<0){Q[i4]=x;Q[i4+1]=y;Q[i4+2]=z;Q[i4+3]=w;A[0]=J[0]+rx;A[1]=J[1]+ry;A[2]=J[2]+over}
   else{
    const a=u*4,ax=Q[a],ay=Q[a+1],az=Q[a+2],aw=Q[a+3];let X=aw*x+ax*w+ay*z-az*y,Y=aw*y-ax*z+ay*w+az*x,Z=aw*z+ax*y-ay*x+az*w,V_=aw*w-ax*x-ay*y-az*z
    if(X*ax+Y*ay+Z*az+V_*aw<0){X=-X;Y=-Y;Z=-Z;V_=-V_}Q[i4]=X;Q[i4+1]=Y;Q[i4+2]=Z;Q[i4+3]=V_
    const u3=u*3,vx=J[i3]-J[u3],vy=J[i3+1]-J[u3+1],vz=J[i3+2]-J[u3+2],cx=2*(ay*vz-az*vy),cy=2*(az*vx-ax*vz),cz=2*(ax*vy-ay*vx)
    A[i3]=A[u3]+vx+aw*cx+ay*cz-az*cy;A[i3+1]=A[u3+1]+vy+aw*cy+az*cx-ax*cz;A[i3+2]=A[u3+2]+vz+aw*cz+ax*cy-ay*cx
   }
   // Turning to the right means less than nothing about the axis upwards.
   if(b===0){twist(0,1,-swing);twist(0,2,o.lean*.2);twist(0,0,o.sway*.6)}
   else if(b>=20){if(legs>0&&(bend>0||heel>0||over||rock)){
    // Even bones are those of the left leg. The one without weight bends a little, on its toes.
    const free_=over*(b&1?1:-1)<0?idles:0,tilt=over/leg,back=rock/leg
    if(b<22){twist(b,2,bend+.9*free_-back);twist(b,0,tilt)}else if(b<24)twist(b,2,-2*bend-1.8*free_)
    else{twist(b,2,bend+.9*free_+back-heel-.7*free_);twist(b,0,-tilt)}
   }}
   else if(b<4){const y_=-(turned+o.twist*flip)*(b===1?.3:.35);twist(b,1,y_);twist(b,2,o.lean*.27+(b===3?.010*breath+.030*lift:0));if(over)twist(b,0,b===1?-1.5*over:b===3?.8*over:0)}
   // One claps in front of the belt, the next before the face, and with arms in the air no two reach alike. The
   // hands still meet: both arms go the same way.
   else if((b===8||b===9)&&beats+reaches>.01){const v=(p.phase*7.31+(b===9?.37*reaches:0))%1;lift_(b,(beats*(.62*v-.24)+reaches*(.46*v-.30))/sum)
    // Somebody stands close beside: what is up goes straight up.
    if(reaches>.01){const wide_=(b===9?1:-1)*flip>0?n.room[1]:n.room[0];if(wide_<.95){const e=b*4,k=(b+2)*3,j=b*3,x=J[k]-J[j],y=J[k+1]-J[j+1],z=J[k+2]-J[j+2],up=2*(Q[e]*Q[e+1]+Q[e+3]*Q[e+2])*x+(1-2*(Q[e]*Q[e]+Q[e+2]*Q[e+2]))*y+2*(Q[e+1]*Q[e+2]-Q[e+3]*Q[e])*z,l=hypot(x,y,z);twist(b,0,(b===8?1:-1)*.30*max(0,up/l)*min(1,(.95-wide_)/.35)*reaches/sum)}}}
   else if(b===6||b===7){const up=(.012*breath+.05*max(0,lift)-.045*max(0,-lift))*(b===6?1:-1)-(own_scan?.13*(b===6?1:-1):0);twist(b,0,up)}
   else if(b===5){
    // The head looks where the card looks, or at a friend, and now also down into the ring.
    const h=20,fx=1-2*(Q[h+1]*Q[h+1]+Q[h+2]*Q[h+2]),fy=2*(Q[h]*Q[h+1]+Q[h+3]*Q[h+2]),fz=2*(Q[h]*Q[h+2]-Q[h+3]*Q[h+1]),is=atan2(fz,fx)-swing,k_=min(1,reach),base=turned+min(1.02,max(-1.02,is-turned)*(1-k_)+(aim-turned)*k_)
    // What the eyes leave over the head takes on: nobody watches a horse out of the corner of an eye.
    const left=aim-base,most_=base+(left-max(-.28,min(.28,left)))*min(1,1.7*reach),want=max(-1.35,min(1.35,most_*(1-o.look)+(o.yaw*flip+turned)*o.look)),turn=max(-1.15,min(1.15,want-is))*(1-.88*tied),down=max(-.42,min(.12,atan2(1.55-(p.y+A[16]*p.size),gap)))*.85,nod=((down*(1-o.look)+o.pitch*o.look+o.pitch*(1-o.look))*free+.05*max(0,lift))*(1-.85*max(tied,min(1,paper)))
    // A third of it in the neck. Nobody gets the chin down through a thick scarf.
    lx=turn;lz=wrapped[i]?max(-.13,nod):nod
    // The bodies stand like soldiers, with a long neck. Nobody sits like that: the neck goes forward and the head sinks
    // between the shoulders, with one more than with the other.
    const slack=1-.45*tied,n4=16,px=A[12],py=A[13],pz=A[14];twist(4,1,-lx*.4);twist(4,2,lz*.35-(.10+.14*(p.phase*8.17%1))*slack)
    const sunk=1-(.10+.10*(p.phase*2.39%1))*slack,vx=(J[15]-J[12])*sunk,vy=(J[16]-J[13])*sunk,vz=(J[17]-J[14])*sunk,ax=Q[n4],ay=Q[n4+1],az=Q[n4+2],aw=Q[n4+3],cx=2*(ay*vz-az*vy),cy=2*(az*vx-ax*vz),cz=2*(ax*vy-ay*vx);A[15]=px+vx+aw*cx+ay*cz-az*cy;A[16]=py+vy+aw*cy+az*cx-ax*cz;A[17]=pz+vz+aw*cz+ax*cy-ay*cx
    twist(5,1,-lx);const g1=atan2(2*(Q[20]*Q[22]-Q[23]*Q[21]),1-2*(Q[21]*Q[21]+Q[22]*Q[22])),ca=cos(g1),sa=sin(g1),hh=lz/2,sh=sin(hh);{const X0=-sa*sh,Z0=ca*sh,C=cos(hh),x=Q[20],y=Q[21],z=Q[22],w=Q[23];Q[20]=C*x+X0*w-Z0*y;Q[21]=C*y+Z0*x-X0*z;Q[22]=C*z+Z0*w+X0*y;Q[23]=C*w-X0*x-Z0*z}
    write(4)
   }
   if(goes>0&&(b>=20||b>=8&&b<12))stride(b,goes*(p.job==='lane'?.82:1)*(1-.35*(p.ducks??0)),p.step!,swings||p.sheet==='seated'&&p.sits!==undefined)
   if(b!==4)write(b)
  }
  // Four steps of a walk: the heel comes down, the foot rolls, the toes push, the knee swings through.
  function stride(b:number,w:number,at:number,arms:boolean){
   const u=at+(b&1?PI:0),c=cos(u),thigh=.42*c+.06,knee=.09+.74*max(0,-sin(u+.55))**1.6
   if(b<10){if(arms)twist(b,2,-.34*c*w)}else if(b<12){if(arms)twist(b,2,(.20-.16*c)*w)}
   else if(b<22)twist(b,2,thigh*w);else if(b<24)twist(b,2,-knee*w)
   else twist(b,2,(.20*max(0,c)**3-.52*max(0,-cos(u+.18))**5-thigh+knee)*w)
  }
  function write(b:number){
   const i4=b*4,i3=b*3,f=(q as ScanFrame).fit,J=f?(q as ScanFrame).bind:q.joints;let x=Q[i4],y=Q[i4+1],z=Q[i4+2],w=Q[i4+3]
   // A scan was taken in a stance of its own. Each part is turned to ours before it moves with us.
   if(f){const a=f[i4],b_=f[i4+1],c_=f[i4+2],d=f[i4+3],X=w*a+x*d+y*c_-z*b_,Y=w*b_-x*c_+y*d+z*a,Z=w*c_+x*b_-y*a+z*d;w=w*d-x*a-y*b_-z*c_;x=X;y=Y;z=Z}
   put_(row+b*8,x,y,z,w,J[i3],J[i3+1],J[i3+2],A[i3],A[i3+1],A[i3+2])
  }
  // A turn, and where it carries a joint, as the shader wants them.
  function put_(r:number,x:number,y:number,z:number,w:number,jx:number,jy:number,jz:number,ax:number,ay:number,az:number){
   const cx=2*(y*jz-z*jy),cy=2*(z*jx-x*jz),cz=2*(x*jy-y*jx),tx=ax-(jx+w*cx+y*cz-z*cy),ty=ay-(jy+w*cy+z*cx-x*cz),tz=az-(jz+w*cz+x*cy-y*cx)
   D[r]=x;D[r+1]=y;D[r+2]=z;D[r+3]=w;D[r+4]=.5*(tx*w+ty*z-tz*y);D[r+5]=.5*(ty*w+tz*x-tx*z);D[r+6]=.5*(tz*w+tx*y-ty*x);D[r+7]=-.5*(tx*x+ty*y+tz*z)
  }
  const scan_=(q as ScanFrame).fit?q as ScanFrame:undefined
  if(scan_)for(const e of [0,1]){
   // Halfway between elbow and wrist the arm has turned half as far as the hand.
   const f=scan_.fit,a=(10+e)*4,b=(12+e)*4,whole=(i:number)=>{const x=Q[i],y=Q[i+1],z=Q[i+2],w=Q[i+3],p=f[i],q_=f[i+1],r=f[i+2],s_=f[i+3];return [w*p+x*s_+y*r-z*q_,w*q_-x*r+y*s_+z*p,w*r+x*q_-y*p+z*s_,w*s_-x*p-y*q_-z*r]},m=whole(a),h=whole(b)
   // What the hand does against the arm, about the line of the arm alone.
   const J=scan_.bind,l=[0,1,2].map(k=>J[(12+e)*3+k]-J[(10+e)*3+k]),n=hypot(l[0],l[1],l[2])||1,rx_=m[3]*h[0]-m[0]*h[3]-m[1]*h[2]+m[2]*h[1],ry_=m[3]*h[1]+m[0]*h[2]-m[1]*h[3]-m[2]*h[0],rz_=m[3]*h[2]-m[0]*h[1]+m[1]*h[0]-m[2]*h[3],rw=m[3]*h[3]+m[0]*h[0]+m[1]*h[1]+m[2]*h[2],along=(rx_*l[0]+ry_*l[1]+rz_*l[2])/n,half=atan2(along,rw);let g_=half>PI/2?half-PI:half<-PI/2?half+PI:half;g_/=2
   const s_=sin(g_)/n,tx=l[0]*s_,ty=l[1]*s_,tz=l[2]*s_,tw=cos(g_),i3=(10+e)*3
   put_(row+(68+2*e)*4,m[3]*tx+m[0]*tw+m[1]*tz-m[2]*ty,m[3]*ty-m[0]*tz+m[1]*tw+m[2]*tx,m[3]*tz+m[0]*ty-m[1]*tx+m[2]*tw,m[3]*tw-m[0]*tx-m[1]*ty-m[2]*tz,J[i3],J[i3+1],J[i3+2],A[i3],A[i3+1],A[i3+2])
  }
  const moves=!!stir.parent&&!scan_&&(o.count>1||o.bounce>0)
  const put=(t:number,a:number,b:number,c_:number,d:number)=>{const r=row+t*4;D[r]=a;D[r+1]=b;D[r+2]=c_;D[r+3]=d},v_=toneOf(p.phase),soft=(w:number)=>{const x=min(1,max(0,(w-.3)/.35));return x*x*(3-2*x)}
  tone.setHex(p.cloth);put(52,p.x,p.y,p.z,p.yaw);put(53,tone.r*v_[0],tone.g*v_[1],tone.b*v_[2],p.size*flip);put(54,team[own[i]]?.layer??(scan_?real!.layer(scanAt(i)):0),p.shade*(rain?1-.34*rain.shaded(p,now):1),p.sky,p.packed);put(55,k,max(o.cheer,(.05+.42*(p.phase*3.9%1)**2)*(1-.5*m_.hush)*(1-min(1,1.6*o.dismay))),o.dismay,(moves?2:0)+min(1.4,max(o.shout,.7*o.parted)));put(56,soft(phone),n.holds?0:soft(cup),soft(paper),rain?rain.wet(p,now):0)
  const h3=(b:number,t:number,out=0,w=0)=>put(t,A[b*3],A[b*3+1]+out,A[b*3+2],w),J=q.joints;put(57,J[39],J[40],J[41],o.held);h3(10,58,0,girth(p.phase));h3(12,59,0,p.job?0:trousers(p.phase));h3(11,60,0,p.cloth!==0xcfccc3&&crewWho.includes(p.who??-1)&&p.figure?.startsWith('standing')?1:0);h3(13,61,0,buttons(p));h3(5,62,.09);{const c=scan_&&real!.crown(scanAt(i));put(63,c?c[0]:J[15],c?c[1]:J[16],c?c[2]:J[17],0)}
  if(scan_){tone.setHex(p.hat?.[0]??0);put(66,tone.r,tone.g,tone.b,p.hatted||p.wears?.includes('cap')?1:0);tone.setHex(p.hat?.[1]??0x1b1d21);put(67,tone.r,tone.g,tone.b,0)}
  tone.setHex(p.alt??0);put(64,tone.r*v_[0],tone.g*v_[1],tone.b*v_[2],scan_?(p.alt===undefined?0:1)+(p.cloth===0xcfccc3?0:2):p.weave??0);
  // What the eyes do: the horse is in sight of the body, the head has turned some of the way, they do the rest.
  {const m=team[own[i]]?.eye;if(m){
   const up=1.45-p.y-A[16]*p.size,x=dx*s+dz*c,z=(dz*s-dx*c)*flip,qx=-Q[20],qy=-Q[21],qz=-Q[22],qw=Q[23],cx=2*(qy*z-qz*up),cy=2*(qz*x-qx*z),cz=2*(qx*up-qy*x),busy=min(1,max(paper,phone*(n.act==='phone'?0:.8)))
   sight(eyes_,now,p.phase,x+qw*cx+qy*cz-qz*cy,up+qw*cy+qz*cx-qx*cz,z+qw*cz+qx*cy-qy*cx,(1-o.look)*(1-busy)*min(1,.25+2*reach),.36*busy);put(66,m[0],m[1],m[2],hair_[i]);put(67,eyes_.yaw,eyes_.pitch,m[3],eyes_.lid)
  }}
  if(scan_){tone.setHex(p.mane??0);put(65,tone.r,tone.g,tone.b,p.mane===undefined?0:1)}else put(65,J[25],abs(J[26]),p.phase*3.31%1,(.75+.5*(p.phase*5.77%1))*(p.job==='hand'||p.job==='crew'?.6:p.job==='lane'?.4:1))
 }
 const fill=(r:T.WebGLRenderer)=>{
  filled=true;for(const t of pictures)r.initTexture(t);real?.fill(r)
 }
 const storied=crew.length-stars.length,none=[0,0,0,0,0,0,0,0],who=new Int32Array(slots),far_=new Float32Array(slots),there=new Float32Array(slots),lineOf=new Int32Array(crew.length).fill(-1),holder=new Int32Array(slots).fill(-1),seen=new Int32Array(slots),posedAt=new Float64Array(slots).fill(-1e9),freeAt=new Float32Array(slots),size_=new T.Vector2();let pass_=0,many=0
 // The shader of a shadow is made when the first one falls, and somebody of the story often comes near only in the
 // middle of a ride. So one of them throws a shadow in the first picture, from a line of the stage that is still
 // empty: a body without a size, of which nothing can be seen.
 const first=bodies[0]?.mesh,shade_=first?.onBeforeShadow;let primes=first?8:0
 if(first)first.onBeforeShadow=(...a)=>{primes=0;first.onBeforeShadow=shade_!;shade_!.apply(first,a)}
 eachPicture(sc,(r,eye)=>{
  if(first)first.frustumCulled=true
  shown[0]=shown[1]=cost.moving=0;real?.begin(0);if(real)real.mesh.visible=false;stir.visible=false;live.nearEdge.value.set(0,1);mesh.visible=false;for(const b of bodies)b.mesh.visible=false
  if(!nearFigures.on||!state.mood||!(eye instanceof T.PerspectiveCamera))return
  const e=eye.matrixWorld.elements;if(e[13]>400)return
  const t0=performance.now()
  lens.x=e[12];lens.y=e[13];lens.z=e[14];lens.zoom=2.7475/eye.projectionMatrix.elements[5]
  const m_=clipM.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse).elements,L=lens.planes
  for(let j=0;j<4;j++){const sgn=j&1?-1:1,a=j>>1,x=m_[3]+sgn*m_[a],y=m_[7]+sgn*m_[4+a],z=m_[11]+sgn*m_[8+a],w=m_[15]+sgn*m_[12+a],l=1/hypot(x,y,z);L[j*4]=x*l;L[j*4+1]=y*l;L[j*4+2]=z*l;L[j*4+3]=w*l}
  // The noise of the hand-over moves on with every picture, so that the frames gathered into one show no pattern.
  still=state.now===since_?still+1:0;since_=state.now;live.grain.value=5.588238*((Math.round(since_*120)+still)%64);pass_++
  lens.tall=r.getRenderTarget()?.height??r.getDrawingBufferSize(size_).y
  const found=choose(lens,min(most,near.wanted())),t1=performance.now();let n=0,tri=0,stirred=0,posed=0;const ids=picked.image.data as unknown as Uint32Array
  live.nearTo.value.set(lens.x,lens.y,lens.z,lens.zoom);live.nearEdge.value.set(found.edge,found.band)
  for(let j=0;j<found.count;j++){
   const k=handed(share(found.distance[j],found.edge,found.band),list[found.who[j]].phase);if(k<=0)continue
   for(let i=firstOf[found.who[j]];i<firstOf[found.who[j]+1]&&n<slots;i++){who[n]=i;far_[n]=found.distance[j];there[n++]=k}
  }
  const guests_=n
  // Before the last fence whoever is on the stairs stops there.
  const halt=state.mood.halt,on=Math.min(state.now,halt)
  for(let i=hired;i<crew.length;i++){const p=crew[i];if(!p.walk)continue;if(p.sits===undefined)p.walk(state.now,state.mood.home);else{p.walk(on);if(state.now>halt){p.going!*=1-min(1,(state.now-halt)/.5);p.follow=1}}}
  // People at work, as far as one can see what they do.
  for(let i=hired;i<crew.length&&n<slots;i++){
   const p=crew[i],px=p.x,py=p.y+.9,pz=p.z,d=hypot(px-lens.x,py-lens.y,pz-lens.z)*lens.zoom;let hid=d>125;for(let k=0;k<16;k+=4)if(L[k]*px+L[k+1]*py+L[k+2]*pz+L[k+3]<-1.4){hid=true;break}
   if(!hid){who[n]=i;far_[n]=d;there[n++]=1}
  }
  // Everybody keeps a line of the stage for as long as they are in the picture, and with it the last pose.
  for(let j=0;j<n;j++){const w=lineOf[who[j]];if(w>=0)seen[w]=pass_}
  for(let j=0,w=0;j<n;j++)if(lineOf[who[j]]<0){while(seen[w]===pass_)w++;if(holder[w]>=0)lineOf[holder[w]]=-1;holder[w]=who[j];lineOf[who[j]]=w;seen[w]=pass_;posedAt[w]=-1e9}
  let draws=0,lines=0
  const draw=(w:number,start:number,count:number)=>{ids[draws]=w;starts[0][draws]=start*4;counts[0][draws++]=count;tri+=count/3}
  for(let j=0;j<n;j++){
   const i=who[j],w=lineOf[i],at=w*wide*4,star=bodies[i-storied] as Body|undefined,d=far_[j],works=j>=guests_,run=runs[own[i]]??none,edge=works?1e6:found.edge,band=works?1:found.band,sharp=works?min(11,found.sharp):found.sharp,light=works?min(18,found.light||18):found.light
   // One where only the third level is drawn, nothing where only the first two are.
   const third=handed(min(1,max(0,(d-light)/(.10*light+.4))),crew[i].phase*1.31),level=d<=sharp?0:third<1?1:2,turn=level+1,age=state.now-posedAt[w],free=min(1,max(0,(edge-band-d)/3))
   // Each in turn. Whoever has just come, a leap in time and a picture that stands still have no turn to wait for.
   if(age!==0?star||turn===1||age<0||age>.24||still>1||crew[i].walk||(i+pass_)%turn===0:abs(free-freeAt[w])>.02){
    const known=age>0&&age<.1&&level===0;if(known)then_.set(data.subarray(at,at+wide*4),at)
    pose(w,i,d,there[j],edge,band);if(level===0&&!known)then_.set(data.subarray(at,at+wide*4),at)
    posedAt[w]=state.now;freeAt[w]=free;posed++;if(star){star.face.set(o.face);star.watch(state.x,crew[i].y+1.75,state.z,1-o.look)}
   }
   if(star){star.at(w,d,crew[i].x,crew[i].y,crew[i].z);data[at+55*4]=1;data[at+63*4+3]=0;if(w>=lines)lines=w+1;continue}
   data[at+55*4]=there[j];data[at+63*4+3]=third;if(level)data[at+55*4+3]%=2
   // Skin and cloth of a scan are finer than ours, so it keeps them a little longer.
   const face=real?scanAt(i):-1;if(face>=0){tri+=real!.draw(0,w,face,d<6.5?0:d<24?1:2,holds(crew[i],w));if(w>=lines)lines=w+1;continue}
   if(third<1){const l=level?2:d<found.round&&run[7]?6:0;draw(w,run[l],run[l+1])};if(third>0)draw(w,run[4],run[5])
   if(w>=lines)lines=w+1
   // Whoever is busy goes on the list of those that move, with the pose of a moment ago.
   if(data[at+55*4+3]>=2){(stirIds.image.data as unknown as Uint32Array)[stirred]=w;stir._multiDrawStarts[stirred]=run[2]*4;stir._multiDrawCounts[stirred]=run[3];cost.moving+=run[3]/3;stirred++}
  }
  stir._multiDrawCount=stirred;stir.visible=stirred>0;if(stirred)thenStage.value.needsUpdate=stirIds.needsUpdate=true
  for(const o of worn)o.seat(lines,w=>{const i=seen[w]===pass_?holder[w]:-1;return i<0?-1:i>=hired?list.length+jobs.indexOf(crew[i]):i===firstOf[guestOf[i]]?guestOf[i]:-1})
  const shades=r.shadowMap;if(primes>0&&shades.enabled&&(shades.autoUpdate||shades.needsUpdate)&&(first!.visible||n<slots)){primes--;if(!first!.visible)bodies[0].at(slots-1,1e3,0,0,0);first!.frustumCulled=false}
  real?.end(0);shown[0]=draws;many=n;if(n){if(!filled&&team.length)fill(r);stage.value.needsUpdate=picked.needsUpdate=true;mesh.visible=draws>0}
  Object.assign(cost,{choose:t1-t0,ms:performance.now()-t0,figures:n,posed,triangles:tri,edge:found.edge,light:found.light})
 })
 const P=new T.Vector4(),inSun=(p:{x:number,y:number,z:number})=>{P.set(p.x,p.y+.9,p.z,1).applyMatrix4(clipM);return abs(P.x)<=1.08&&abs(P.y)<=1.08&&abs(P.z)<=1}
 // What somebody has on, and what the hand holds only while the arm is up with it.
 const holds=(p:Guest,w:number)=>{const at=w*wide*4+56*4,a:Wear[]=(p.wears??[]).filter(k=>k!=='phone'&&k!=='cup');if(data[at]>.3)a.push('phone');if(data[at+1]>.3)a.push('cup');return a}
 const use=(pass:0|1)=>{mesh._multiDrawStarts=starts[pass];mesh._multiDrawCounts=counts[pass];mesh._multiDrawCount=shown[pass];mesh._indirectTexture=pass?cast:picked}
 mesh.onBeforeRender=()=>use(0)
 // Only those in the small picture of the sun that follows the pair throw a shadow of their own.
 mesh.onBeforeShadow=(_r,_o,_eye,sun)=>{
  let n=0,tri=0;const ids=cast.image.data as unknown as Uint32Array;clipM.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)
  for(let j=0;j<many;j++){if(who[j]>=storied)continue;const p=crew[who[j]];if(!inSun(p)||scanAt(who[j])>=0)continue;const run=runs[own[who[j]]],w=lineOf[who[j]],l=data[w*wide*4+63*4+3]>.5?4:2;ids[n]=w;starts[1][n]=run[l]*4;counts[1][n]=run[l+1];tri+=run[l+1]/3;n++}
  shown[1]=n;cast.needsUpdate=true;cost.shadow=tri;use(1)
 }
 if(real){
  real.mesh.onBeforeShadow=(_r,_o,_eye,sun)=>{real.begin(1);clipM.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);for(let j=0;j<many;j++){const f=who[j]<storied?scanAt(who[j]):-1;if(f>=0&&inSun(crew[who[j]]))real.draw(1,lineOf[who[j]],f,1,[])}real.end(1);real.use(1)}
 }
 // Where the people of the story are, for a camera that wants to cut to them.
 const q_=bearing(),gone=stars.map((g,k)=>{
  const i=storied+k,f=frames[own[i]] as Frame,J=f.joints
  return arrive(g.job as Star,()=>{
   if(!state.mood)return
   part(nature[i],state.now,state.mood,q_);let rise=0,sum=0;for(let j=0;j<q_.count;j++){const a=f.poses[q_.pose[j]];if(a>=0){rise+=q_.weight[j]*(nature[i].seated?.53:f.rises[a]-f.floor);sum+=q_.weight[j]}}
   const p=crew[i],s=sin(p.yaw),c=cos(p.yaw),ahead=J[15]+.075+q_.forth+(nature[i].seated?.10:0),to=atan2(state.x-p.x,state.z-p.z),off=atan2(sin(to-p.yaw),cos(to-p.yaw)),[mood,strong]=moodIn(q_.face)
   return {x:p.x+p.size*s*ahead,y:p.y+p.size*(J[16]+.04+rise/(sum||1)+q_.bounce),z:p.z+p.size*c*ahead,yaw:p.yaw+min(1.2,max(-1.2,off))*(1-q_.look),mood,strong,seated:nature[i].seated}
  })
 });g.addEventListener('dispose',()=>{for(const f of gone)f()})
 if(real)sc.add(real.mesh)
 sc.add(mesh);mesh.userData.cost=cost;mesh.userData.stars=bodies;mesh.visible=false
 return {mesh,cost,own,stage,feel(s:Float32Array,m:Mood){state.now=s[0]/120;state.x=m.eyes[0];state.z=m.eyes[1];state.mood=m}}
}

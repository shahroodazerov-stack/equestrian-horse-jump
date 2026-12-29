// The few trees beside the horse are built, not pictured: scanned wood, and
// sprays of the scanned leaves standing where the crown has them. A little
// further off they hand over to the pictures of the same specimen: from far to
// near the picture stands whole while the built tree puts out its wood and then
// one spray after the other, and only then dissolves leaf by leaf behind it.
import * as T from 'three'
import {breath,grown,windShader} from './nature/wind'
import {crisp,dissolve,edges} from './nature/edges'
import {atHand,need,picture} from './view/textures'
import {drawable} from './view/drawable'

type Info={wood:number,faces:number,wide:boolean,sprays:number,at:number[],low:number,span:number,size:number,barks:[string,number,number,number][],
 // Grown trees (tools/assets/plants/grow.py) know which way each spray grows. Their sheets serve a whole species.
 stem?:number,rows?:number,file?:string,sheet?:string,
 // The thickest boughs come first in the wood. Beyond a few steps only so many faces of it are drawn.
 base?:number,
 // A tree with two barks sheds the lower one from about this height on.
 over?:number}
type Model={info:Info,wood:Record<string,T.BufferAttribute|T.InterleavedBufferAttribute>,index:T.BufferAttribute,crown:Record<string,T.BufferAttribute|T.InterleavedBufferAttribute>,quads:T.BufferAttribute,bark:T.DataArrayTexture,tints:T.Vector3[],spray:T.Texture,relief:T.Texture}
const root='./trees/near/',models=new Map<string,Promise<Model|undefined>>(),done=new Map<string,Model|undefined>()
let list:Promise<Record<string,Info>>|undefined
const image=async(url:string)=>{const i=new Image();i.src=url;await drawable(i);return i}
const sheets=new Map<string,Promise<T.Texture>>()
// The twigs of a kind, with their relief (`-n`): boughs beside the way are hung with the same ones (web/nature/company.ts).
export const sheet=(name:string,colour:boolean)=>{if(!sheets.has(name))sheets.set(name,picture('trees/near/'+name,{srgb:colour,up:false,anisotropy:4}));return sheets.get(name)!}
// Trees of a kind wear the same bark, so they share it.
const skins=new Map<string,Promise<T.DataArrayTexture>>()
const barks=(names:readonly string[])=>{const k=names.join();if(!skins.has(k))skins.set(k,layered(names).catch(e=>{skins.delete(k);throw e}));return skins.get(k)!}
// A scanned birch names its two barks forty-seven times, once for each piece of its wood. Each lies on the card once:
// which ones, and where each piece finds its own.
export function once(told:Info['barks']):{barks:Info['barks'],of:number[]}{
 const barks:Info['barks']=[],keys:string[]=[],of=told.map(b=>{const k=b.join();let i=keys.indexOf(k);if(i<0){i=keys.push(k)-1;barks.push(b)}return i})
 return {barks,of}
}
async function layered(names:readonly string[]){
 const n=512,data=new Uint8Array(n*n*4*names.length),c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true})!
 for(const [i,name] of names.entries()){x.drawImage(await image(root+name+'.webp'),0,0,n,n);data.set(x.getImageData(0,0,n,n).data,i*n*n*4)}
 const t=new T.DataArrayTexture(data,n,n,names.length);t.format=T.RGBAFormat;t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t
}
async function read(name:string):Promise<Model|undefined>{
 list??=fetch(root+'near.json').then(async r=>(r.ok?await r.json():{}) as Record<string,Info>,()=>({} as Record<string,Info>))
 const told=(await list)[name];if(!told)return
 // One with two barks knows them by their places.
 const {barks:worn,of}=told.over===undefined?once(told.barks):{barks:told.barks,of:told.barks.map((_,i)=>i)},info:Info={...told,barks:worn}
 const [raw,spray,relief,bark]=await Promise.all([fetch(root+(info.file??name)+'.bin').then(r=>r.arrayBuffer()),sheet(info.sheet??name,true),sheet((info.sheet??name)+'-n',false),barks(info.barks.map(b=>b[0]))]),{at,wood:n,sprays:m}=info
 const spots=(a:Uint16Array)=>{const b=new T.InterleavedBuffer(a,4);return {position:new T.InterleavedBufferAttribute(b,3,0,true),kind:new T.InterleavedBufferAttribute(b,1,3,false)}}
 const places=new Uint16Array(raw,at[0],4*n);if(worn.length<of.length)for(let i=3;i<places.length;i+=4)places[i]=of[places[i]]??0
 // Four corners share the numbers of their spray.
 const four=<A extends Uint8Array|Int8Array|Uint16Array>(a:A)=>{const o=new (a.constructor as new(n:number)=>A)(a.length*4);for(let i=0;i<m;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[16*i+4*j+k]=a[4*i+k];return o}
 // The light at the foot of a spray and at its end. Corners 0 and 1 lie at the foot.
 const ends=(foot:number,end:number,last:number)=>{const o=four(bytes(foot));if(info.stem!==undefined){const e=bytes(end);for(let i=0;i<m;i++)for(let j=2;j<4;j++)for(let k=0;k<last;k++)o[16*i+4*j+k]=e[4*i+k]}return new T.BufferAttribute(o,4,true)}
 const bytes=(i:number,k=m)=>new Uint8Array(raw,at[i],4*k),quads=new Uint32Array(6*m);for(let i=0;i<m;i++)quads.set([4*i,4*i+1,4*i+2,4*i+1,4*i+3,4*i+2],6*i)
 return {info,
  wood:{...spots(places),normal:new T.BufferAttribute(new Int8Array(raw,at[1],4*n),4,true),glow0:new T.BufferAttribute(bytes(2,n),4,true),glow1:new T.BufferAttribute(bytes(3,n),4,true),uv:new T.BufferAttribute(new Float32Array(raw,at[4],2*n),2)},
  index:new T.BufferAttribute(info.wide?new Uint32Array(raw,at[5],3*info.faces):new Uint16Array(raw,at[5],3*info.faces),1),
  crown:{...spots(four(new Uint16Array(raw,at[6],4*m))),normal:new T.BufferAttribute(four(new Int8Array(raw,at[7],4*m)),4,true),glow0:ends(8,12,4),glow1:ends(9,13,2),tone:new T.BufferAttribute(four(bytes(10)),4,true),...(info.stem===undefined?{}:{axis:new T.BufferAttribute(four(new Int8Array(raw,at[11],4*m)),4,true)})},
  quads:new T.BufferAttribute(quads,1),bark,tints:info.barks.map(b=>new T.Vector3(b[1],b[2],b[3])),spray,relief}
}
export const loadNear=async(names:readonly string[])=>{await Promise.all(names.map(model))}
export const nearSettled=()=>Promise.all(models.values())
const model=(name:string)=>{if(!models.has(name))models.set(name,read(name).catch(()=>undefined).then(m=>{done.set(name,m);return m}));return models.get(name)!}

// A crown rocks in its own time, and a gust that crosses the land leans it over
// and wakes its leaves. The pictures in forest.ts move the same way.
export const rocked=windShader+`
 float rocking(float q,vec4 shape,float t,float gust){return q*q*(sin(t*(.9+.3*fract(shape.z))+fract(shape.z)*9.)+.4*sin(t*2.3+fract(shape.z)*31.))*(.0030+.0072*gust)*shape.x;}
 vec3 leaning(float q,vec4 shape,float t,float gust){return vec3(breath.x,0.,breath.y)*q*q*shape.x*.017*gust*(1.+.22*sin(t*1.7+fract(shape.z)*17.));}
 // Boughs go their own ways: every part of a crown swings in its own time, at the tips as far as a hand is long, at the stem not at all.
 vec3 boughs(vec3 p,vec4 shape,float t,float gust){vec3 a=vec3(dot(p,vec3(.41,.73,.29)),dot(p,vec3(-.37,.52,.61)),dot(p,vec3(.58,-.33,.47)))*1.25+fract(shape.z)*40.;
  return (sin(a+t*vec3(1.15,1.53,.94))+.45*sin(a.yzx*2.3-t*vec3(2.6,2.2,3.1)))*vec3(1.,.55,1.)*(.022+.15*gust)*smoothstep(.5,5.,length(p.xz))*smoothstep(.12,.55,p.y/shape.x);}
 // Leaves that a gust turns over show their paler backs, so that light runs over the woods with it.
 float ruffled(float gust){return .94+.11*gust/max(breath.z,.05);}
 uniform vec4 grown;vec3 blown(float q,vec4 shape,vec2 at){return grown.x<.001?vec3(0.):vec3(breath.x,0.,breath.y)*pow(max(0.,q),1.5)*shape.x*grown.x*(.7+.6*fract(shape.z))*smoothstep(grown.z,25.,at.y-grown.y);}
 // A tree that leans says so in whole turns below nought (web/nature/boughs.ts): it is bent as a whole, more at the foot than above.
 float yawOf(float w){return w<0.?mod(w,6.2831853):w;}
 vec3 leant(vec3 p,float w,float h){if(w>=0.)return p;float turns=ceil(-w/6.2831853),to=mod(turns,32.)*.19634954,a=floor(turns/32.)*.05*(1.12-.24*clamp(p.y/h,0.,1.));vec2 d=vec2(cos(to),sin(to));float on=dot(p.xz,d);p.xz+=d*(on*(cos(a)-1.)+p.y*sin(a));p.y=p.y*cos(a)-on*sin(a);return p;}
`
// How much of the light is left at a height of a tree, 0 its foot and 1 its top, by how close it stands to others (crowding in web/forest.ts).
export const footing=`float footing_(float up,float slot){return 1.-.66*min(1.,floor(slot)/8.)*(1.-up);}
`
// A Lombardy poplar is a spindle: slim at its foot, widest at half its height, and its head a ragged tip and not the point of a fir.
// The columns that were scanned are cut off broad above: how wide one stays at a share of its height, and how much of that a kind has.
// How far a poplar runs out into a point: 1 is the Lombardy kind. White poplars that a town has cut for years are brooms (Barcelona 0004, 0009).
export const point={now:1}
export const flame='float flame_(float t,float a){return (1.-a*pow(clamp((t-.52)/.48,0.,1.),1.9))*(1.-.42*pow(clamp((.42-t)/.42,0.,1.),1.4));}\n',flaming=(name:string)=>point.now*(name.startsWith('poplar3')?.74:name.startsWith('poplar4')?.58:0)
const stage=rocked+footing+flame+`
 attribute vec4 place,shape,glow0,glow1;attribute vec3 dye0;attribute float kind;uniform vec4 box,crown;uniform float breeze,reach;
 flat varying float shown;varying vec4 g0;varying vec2 g1;varying vec3 dye,across,above,ahead,nrm;varying vec3 own_;
 float gust_=0.;
 vec3 turned(vec3 p){float w_=yawOf(place.w),c=cos(w_),s=sin(w_);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}
 vec3 stood(out vec3 k){k=vec3(shape.y/crown.x,shape.x/crown.y,shape.y/crown.x);vec3 own=(position*box.y+box.x)*k;float q=max(0.,own.y)/shape.x;if(crown.z>0.)own.xz*=flame_(q,crown.z);
  gust_=gustAt(place.xz,breeze);float bend=rocking(q,shape,breeze,gust_);own+=boughs(own,shape,breeze,gust_);return place.xyz+leant(turned(own),place.w,shape.x)+vec3(cos(shape.z*6.28),0.,sin(shape.z*6.28))*bend+leaning(q,shape,breeze,gust_)+blown(q,shape,place.xz);}
 void common_(){g0=glow0*glow0;g1=glow1.xy*glow1.xy;dye=dye0*footing_(clamp(((position.y*box.y+box.x))/crown.y,0.,1.),shape.z);shown=clamp((reach*.995-distance(cameraPosition.xz,place.xz))/(reach*.135),0.,1.);own_=position*box.y+vec3(0.,box.x,0.);
  across=(viewMatrix*vec4(turned(vec3(1.,0.,0.)),0.)).xyz;above=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;ahead=(viewMatrix*vec4(turned(vec3(0.,0.,1.)),0.)).xyz;}
`
// What comes through a leaf is yellow-green, through a petal it stays nearly white. Petals also hand light on to each other.
export const canopy={value:new T.Vector4(1,1,1,0)},sap={value:new T.Vector3(1,1,1)},
 // How deep the holes in a crown are: 1 as the light was reckoned, more where what sees half of the light keeps it and what sees
 // less loses more. x for the sun, y for the sky.
 gaps={value:new T.Vector2(1,1)},
 // How much light of the sun and of the sky reaches a stem: 1 for a tree by itself. In a wood the neighbours stand in its way, and on photographs the stems
 // behind a rail are the darkest thing in the picture.
 bole={value:1},
 // A cypress is closed like a hedge. Its foliage lies in one skin, hundreds of plumes side by side with a narrow dark gap round each, so
 // it takes less of the depth of an oak: with all of it it stood black in full sun.
 // A hedge of them that a tractor cuts is full of holes: `cut` puts the dark back where a photograph has it.
 cut={value:new T.Vector2(0,0)},
 shut={get value(){return skin.set(1+.12*(gaps.value.x-1)+cut.value.x,1+.12*(gaps.value.y-1)+cut.value.y)}},dense=(name:string)=>/^cypress([2-7]|1[12])/.test(name),
 // The old stone pines of Rome are domes of brushes, closed on top like a cypress, with their dark between one dome and the next already in the picture.
 domed=(name:string)=>dense(name)||name.startsWith('roman'),
 // Pines grown of round brushes, needle by needle (pom_shoot in tools/assets/plants/grow.py).
 needled=(name:string)=>/^(roman|pine[1-6]|stone[23])/.test(name)
const skin=new T.Vector2()
const light=(leaf:boolean,through:string,stem=false,petal=through.startsWith('vec3'))=>`
 uniform vec4 canopy;uniform vec2 gaps;${leaf?'':'uniform float bole;'}flat varying float shown;varying vec4 g0;varying vec2 g1;varying vec3 dye,across,above,ahead,nrm,own_;float deep_=1.;vec3 sheen_=vec3(0.);
 void RE_Near(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in LambertMaterial material,inout ReflectedLight reflectedLight){
  vec3 l=directLight.direction,d=vec3(dot(l,across),dot(l,above),dot(l,ahead)),w=d*d;float c=dot(geometryNormal,l),pass=w.x*(d.x>0.?g0.x:g0.y)+w.y*(d.y>0.?g0.z:0.)+w.z*(d.z>0.?g0.w:g1.x);${leaf?'':'pass*=bole;'}${leaf?'pass*=pow(2.*pass+1e-4,gaps.x-1.);\n  #ifdef DENSE\n  // So close do its sprays lie that light runs on from one to the next, but none comes through the tree (Rome 0224): a cushion lies in the sun as one, not twig by twig.\n  pass=mix(pow(pass,.72)*.88,1.05*smoothstep(-.25,.60,dot(normalize(nrm),l)),.86);\n  #endif\n  #ifdef BRUSHES\n  // The needles of a stone pine stand on end and let the light run on from one brush to the next.\n  pass=mix(pow(pass,.48)*.80,.32,.28);\n  #endif':''}
  ${leaf?stem?`// Leaf by leaf: each turns its own way, shades the ones behind it, and shines a little.
  vec3 face=canopy.x*vec3(${petal?'.26+.80*max(c,0.)':'.12+1.16*max(0.,c*.82+.18)'})+canopy.z*max(-c,0.)*${petal?through:`vec3(1.05,1.08,.42)*${through}`};face*=mix(${petal?'.58':'.26'},1.08,deep_);sheen_+=directLight.color*pass*deep_*(${petal?'.004':'.016'}*pow(max(0.,dot(geometryNormal,normalize(l+geometryViewDir))),18.));`:`vec3 face=canopy.x*vec3(.20+.80*max(c,0.))+canopy.z*max(-c,0.)*vec3(.80,.86,.38)*${through};face*=mix(.42,1.,deep_);`:'vec3 face=vec3(max(0.,.12+.88*c));'}
  #ifdef DENSE
  // Sprig by sprig alone every tenth one stood out as pale as a petal (0868, 1736): the cushion they grow on decides how light they are.
  face=mix(face,vec3(.60)*smoothstep(-.35,.45,dot(normalize(nrm),l)),.76);sheen_*=.12;
  #endif
  reflectedLight.directDiffuse+=directLight.color*pass*face*1.32*BRDF_Lambert(material.diffuseColor);
 }
 #undef RE_Direct
 #define RE_Direct RE_Near
`
// The less of the sky a place sees, the more of its light has come through leaves or up from the ground. Without
// this a stem in the shade takes the blue of the open sky and turns violet when the sun is low. A stem looks out
// sideways into the wood and over the grass, so it counts a third of the sky that a leaf at its place would.
export const filtered=(open:string)=>`mix(vec3(1.26,1.05,.60),vec3(1.),smoothstep(.10,.85,${open}))`
const shade=`reflectedLight.indirectDiffuse*=canopy.y*min(1.,(g1.y*1.18+.02)*1.15+.03)*pow(g1.y*2.9+.03,gaps.y-1.)*mix(.55,1.,deep_)*${filtered('g1.y')};`
// The skin of an old cypress looks out at the open sky and not into a wood. In photographs 101, 279 and 1290 its shaded side is a dark green,
// three quarters as much blue as green, and its sunny one olive. The blue is in the light of the sky already.
const shadeOfOld='reflectedLight.indirectDiffuse*=vec3(1.40,1.44,1.32)*mix(1.95,1.,smoothstep(0.,.75,g1.y));'
// White petals throw the light on, so that the inside of a cherry is never dark.
const glow='reflectedLight.indirectDiffuse*=(min(1.,g1.y*1.05)+.24)*vec3(1.14,.95,.89)*mix(.78,1.,deep_);'
// How much moss has climbed a stem from the ground, by how wet its wood is.
const mossy=(name:string)=>/^(giant(?!4b)|palm3)/.test(name)?.85:/^(cherry|spruce[56]|oak|beech|maple)/.test(name)?.60:/^(birch|spruce|fir|pine[34])/.test(name)?.38:.12
// Soil that the rain has thrown up against the foot of a stem, and above it moss, in patches, most of it in the cracks.
const foot=`
 // The moss that was on the bark when it was photographed is mustard yellow in the picture. In a wood it is a dull grey green.
 if(layer_==0){float lum_=dot(diffuseColor.rgb,vec3(.3,.6,.1)),y_=(1.-smoothstep(.14,.44,diffuseColor.b/max(diffuseColor.g,.0001)))*smoothstep(.62,.82,diffuseColor.g/max(diffuseColor.r,.0001));diffuseColor.rgb=mix(diffuseColor.rgb,lum_*vec3(.84,1.14,.62),y_);}
 if(own_.y<5.){
  float a_=sin(own_.x*3.1+1.7*sin(own_.z*2.3+own_.y))+sin(own_.z*3.7-own_.y*1.9+1.3*sin(own_.x*2.9)),c_=sin(own_.x*11.+own_.y*7.)*sin(own_.z*13.-own_.y*5.),deep=1.-smoothstep(.10,.42,sqrt(dot(b_,vec3(.3,.6,.1))));
  // Only in the wettest woods is it a thick green coat. Elsewhere it is a grey green film on the side that the sun does not reach, thin on
  // the ridges of the bark, and the bark shows through it. Bright moss grows no higher than the roots (Rotterdam 1966).
  float lush=smoothstep(.62,.84,moss),e_=sin(own_.x*23.+3.*sin(own_.y*5.3+own_.z*7.))*sin(own_.y*8.3+2.6*sin(own_.z*11.+own_.x*6.)),wet_=mix(smoothstep(-.55,.75,own_.z/(length(own_.xz)+.02)+.35*a_),1.,lush);
  float climb=1.-smoothstep(.15,mix(2.5,3.4,lush)+1.1*a_,own_.y),m_=moss*smoothstep(.30,mix(1.05,.78,lush),climb*(.62+.17*a_+.12*c_+.08*e_)+mix(.34,.18,lush)*deep*climb)*mix(wet_,1.,lush),bark0_=dot(diffuseColor.rgb,vec3(.3,.6,.1));
  vec3 coat_=mix(vec3(.020,.034,.008),vec3(.062,.088,.018),clamp(.5+.28*a_+.24*c_-.3*deep,0.,1.)),film_=bark0_*mix(vec3(.98,1.14,.72),vec3(1.22,1.42,.80),clamp(.5+.25*a_+.2*e_,0.,1.));
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(film_,coat_,lush),m_*mix(1.2,.88,lush));
  diffuseColor.rgb=mix(diffuseColor.rgb,bark0_*vec3(1.05,1.62,.42),(1.-lush)*moss*(1.-smoothstep(.02,.26+.10*a_+.05*e_,own_.y))*smoothstep(-.1,.5,a_*.6+c_*.5));
  // The roots are wetter and darker than the stem above them.
  diffuseColor.rgb*=mix(1.,mix(.50,1.,smoothstep(.05,1.25+.35*a_,own_.y)),(1.-lush)*smoothstep(.20,.55,moss));
  float mud=1.-smoothstep(.02,.34+.09*a_+.05*c_,own_.y);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.42+vec3(.0080,.0064,.0044),mud*.80);
 }`
// Where one bark gives way to another it comes off in pieces, and no height is the border. A sycamore drops plates as
// large as a hand: brown at its foot, then olive and tan where one fell last year, cream where it fell this summer, white
// up in the crown. A Scots pine changes from thick grey tiles to thin fox-red paper.
const sheds=(over:number,plane:boolean)=>`
 vec3 b2_=texture(bark,vec3(bark_.xy,1.)).rgb*tints[1];float P1=.64*v3_(own_*${plane?'vec3(2.7,1.2,2.7)':'vec3(3.4,2.1,3.4)'}+3.)+.36*v3_(own_*${plane?'vec3(7.1,3.3,7.1)':'vec3(9.5,5.5,9.5)'}),P2=.60*v3_(own_*${plane?'vec3(3.6,1.6,3.6)':'vec3(11.,4.6,11.)'}+31.)+.40*v3_(own_*${plane?'vec3(9.3,4.1,9.3)':'vec3(27.,10.,27.)'}+9.);
 float high_=clamp((own_.y-${(over*(plane?.10:.66)).toFixed(2)})/${(over*(plane?1.75:.62)).toFixed(2)},0.,1.),lip=P1-mix(.16,.90,high_),w_=max(.010,fwidth(P1)),old_=smoothstep(-w_,w_,lip),fine_=1.-smoothstep(12.,45.,length(vViewPosition));
 ${plane?`float g_=P2-mix(.40,.70,high_),aged=smoothstep(-w_,w_,g_),tan_=smoothstep(-.02,.02,v3_(own_*vec3(4.3,2.,4.3)+77.)-.60);
 b2_*=mix(mix(vec3(1.12,1.12,1.10),vec3(.80,.70,.55),tan_*.8),mix(vec3(.46,.49,.38),vec3(.60,.53,.42),tan_),aged)*(1.-.30*fine_*smoothstep(.030,.0,abs(g_)));`:
 `float g_=abs(fract(P2*7.)-.5)*2.;b2_*=mix(vec3(.86,.78,.72),vec3(1.30,1.42,1.55),smoothstep(.30,.95,P2))*(.80+.34*smoothstep(.0,.35,g_));`}
 // The plate that is still on lies over the new bark and shades it along its rim.
 b2_*=1.-.55*smoothstep(-.050,-.004,lip)*(1.-old_)*mix(.6,1.,fine_);b_=mix(b2_,b_*tints[0]*mix(vec3(1.),vec3(1.28,1.24,1.18),smoothstep(.055,.0,lip)*.6),old_);layer_=old_>.5?0:1;`
const pieces=`float h3_(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 float v3_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3_(i),h3_(i+vec3(1,0,0)),f.x),mix(h3_(i+vec3(0,1,0)),h3_(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3_(i+vec3(0,0,1)),h3_(i+vec3(1,0,1)),f.x),mix(h3_(i+vec3(0,1,1)),h3_(i+vec3(1,1,1)),f.x),f.y),f.z);}
`
// What one sees between the plumes of an old cypress is no wall: more plumes, further in, in tufts with the dark beside them. They are laid on
// from the two sides of the tree (tools/assets/plants/thatch.py), and the border between the two runs in and out from tuft to tuft.
const thatch=`vec2 at_=bark_.xy,dx_=dFdx(bark_.xy),dy_=dFdy(bark_.xy);if(layer_==1){
  vec3 gx_=dFdx(own_)/2.4,gy_=dFdy(own_)/2.4,way_=abs(normalize(cross(gx_,gy_)+1e-9));bool side_=abs(own_.x)*(.80+.40*v3_(own_*3.1))>abs(own_.z);
  // Where a cushion shows its top or its underside the picture is laid on from above: from the side it ran out into level streaks there.
  if(way_.y>.62+.2*v3_(own_*4.3)){at_=own_.xz/2.4+vec2(.13,.57);dx_=gx_.xz;dy_=gy_.xz;}
  else{at_=side_?own_.zy/2.4+vec2(.37,.21):own_.xy/2.4;dx_=side_?gx_.zy:gx_.xy;dy_=side_?gy_.zy:gy_.xy;}}
 vec3 b_=textureGrad(bark,vec3(at_,float(layer_)),dx_,dy_).rgb;`
// An old cypress is made of cushions as long as an arm that lie in the sun one above the other, with almost black hollows between
// them (Rome 0868). A slender one has upright plumes instead. Twig by twig alone it was evenly rough and had no form.
const cushions=(slim:boolean)=>`
 float cushion_(vec3 p){p=p/${slim?'vec3(.42,.95,.42)':'vec3(.80,.62,.80)'}+5.;p+=.3*sin(p.yzx*1.9);vec3 i_=floor(p-.5);float n_=9.,up_=0.,o_=0.;
  for(int k=0;k<8;k++){vec3 c_=i_+vec3(k&1,(k>>1)&1,k>>2),h_=fract(sin(vec3(dot(c_,vec3(127.1,311.7,74.7)),dot(c_,vec3(269.5,183.3,246.1)),dot(c_,vec3(113.5,271.9,124.6))))*43758.5453),d_=p-c_-.5-.7*(h_-.5);float r_=dot(d_,d_);if(r_<n_){n_=r_;up_=d_.y;o_=h_.x;}}
  return ${slim?'.60+.58':'.42+.92'}*smoothstep(.62,.10,n_)*(.72+.30*o_+.75*clamp(up_,-.4,.4));}
`
const slender=(name:string)=>/^cypress([235]|12)/.test(name)
function timber(m:Model,u:Record<string,T.IUniform>,moss:number,name:string){
 const over=m.info.over,shed=over?sheds(over,name.startsWith('maple')):'',thick=dense(name)&&m.tints.length>1
 const mat=new T.MeshLambertMaterial({name:'Bark'})
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,u,{canopy,gaps,bole,bark:{value:m.bark},tints:{value:m.tints},moss:{value:moss}})
  s.vertexShader=stage+'varying vec3 bark_;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 k_;vec3 spot_=stood(k_);common_();bark_=vec3(uv,kind);nrm=(viewMatrix*vec4(normalize(turned(normal/k_)),0.)).xyz;vec3 objectNormal=normal;').replace('#include <begin_vertex>','vec3 transformed=spot_;')
  s.fragmentShader='uniform float moss;uniform highp sampler2DArray bark;uniform vec3 tints['+m.tints.length+'];varying vec3 bark_;\n'+(shed||thick?pieces:'')+(thick?cushions(slender(name)):'')+s.fragmentShader.replace('#include <lights_lambert_pars_fragment>','#include <lights_lambert_pars_fragment>\n'+light(false,'0.'))
   .replace('#include <map_fragment>','if(shown<1.){vec3 q_=own_*9.;if(.5+.25*(sin(q_.x+2.*sin(q_.y*.7))+sin(q_.z*1.3+q_.y*.9+1.7*sin(q_.x*.6)))>=(shown-.7)/.3)discard;}int layer_=int(bark_.z+.5);'+(thick?thatch:'vec3 b_=texture(bark,vec3(bark_.xy,float(layer_))).rgb;')+(shed?'b_=texture(bark,vec3(bark_.xy,0.)).rgb;vec3 raw_=b_;'+shed+'diffuseColor.rgb=b_*dot(dye,vec3(.3,.6,.1));b_=raw_;':thick?'float brown_=dot(dye,vec3(.3,.6,.1));diffuseColor.rgb=b_*tints[layer_]*(layer_==1?1.25*cushion_(own_)*dye*mix(1.,.52,smoothstep(1.05,1.6,brown_)):vec3(min(brown_,1.1)));':'diffuseColor.rgb=b_*tints[layer_]*dot(dye,vec3(.3,.6,.1))'+(name.startsWith('roman')?'*vec3(.93,.98,1.03)':'')+';')+foot)
   // A dye is for the leaves. Bark only takes its brightness.
   // The dark of a crack is also its depth.
   .replace('#include <normal_fragment_begin>',`vec3 normal=normalize(nrm);if(length(vViewPosition)<40.){${thick?`
    #define GX_ dx_
    #define GY_ dy_`:`
    #define GX_ dFdx(bark_.xy)
    #define GY_ dFdy(bark_.xy)`}
    // Slope of the bark along its own coordinates, turned into the view. Depth is read from the brightness.
    #define H_(o) sqrt(dot(${thick?'textureGrad(bark,vec3(at_+o,float(layer_)),dx_,dy_)':'texture(bark,vec3(bark_.xy+o,float(layer_)))'}.rgb,vec3(.3,.6,.1)))
    vec2 e=vec2(max(1./512.,length(abs(GX_)+abs(GY_))*.35),0.),slope=vec2(H_(e.xy)-H_(-e.xy),H_(e.yx)-H_(-e.yx))/(2.*e.x);
    vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);vec2 u1=GX_,u2=GY_;
    float det=dot(px,r1);vec3 g=sign(det)*(dot(slope,u1)*r1+dot(slope,u2)*r2);normal=normalize(abs(det)*normal-g*${thick?'(layer_==1?.42:.045)':'.045'}*(1.-smoothstep(16.,40.,length(vViewPosition))));}vec3 nonPerturbedNormal=normal;`)
   .replace('#include <aomap_fragment>',shade.replace(filtered('g1.y'),name.startsWith('birch')?'vec3(1.08,1.03,.90)':'mix(vec3(1.08,1.06,.88),vec3(1.),smoothstep(.10,.85,g1.y*.35))').replace('*=canopy.y','*=bole*canopy.y')+(thick?'if(layer_==1){reflectedLight.indirectDiffuse*=vec3(1.26,1.50,2.10);'+shadeOfOld+'}':''))
 }
 mat.customProgramCacheKey=()=>'near wood22 '+name.startsWith('roman')+slender(name)+name.startsWith('birch')+m.tints.length+thick+(shed?name[0]+over:'');return mat
}
// Light goes through a crown of needles many times over. On photographs of stone pines the lit top is four times as light as the green
// in the shade under it, and only what lies deep inside is dark. `keep` is the share of bark, which lets nothing through.
export const brushed=(keep:string,k='.76',p='-.47',q='.06')=>`
 #if NUM_DIR_LIGHTS > 0
 {const vec3 y_=vec3(.2126,.7152,.0722);float l_=clamp(dot(outgoingLight,y_)/(.118*max(dot(directionalLights[0].color,y_),1e-3)),.002,1.1);outgoingLight*=mix(${k}*pow(l_,${p})*smoothstep(0.,${q},l_),1.,${keep});}
 #endif
 #include <opaque_fragment>`
function leaves(m:Model,u:Record<string,T.IUniform>,through:string,silver=false,shut_=false,brushes=false,hue='',slim=false){
 const stem=m.info.stem,mat=new T.MeshLambertMaterial({name:'Leaves',side:T.DoubleSide});if(shut_||brushes)Object.assign(mat,{defines:shut_?{DENSE:1}:{BRUSHES:1}})
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{gaps},u,{canopy,sap,crisp,spray:{value:m.spray},relief:{value:m.relief},size:{value:m.info.size}})
  s.vertexShader=stage+(shut_?cushions(slim):'')+'attribute vec4 tone'+(stem?',axis':'')+';uniform float size;varying vec2 at_;varying vec3 sx,sy,sz;'+(shut_?'flat varying vec2 many_;':'')+(silver?'varying float pale_;':'')+'\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`vec3 k_;vec3 spot_=stood(k_);common_();
   #ifdef DENSE
   dye*=mix(vec3(.5),tone.rgb,.22)*vec3(2.40,2.58,2.16)*cushion_(own_);
   #elif defined(BRUSHES)
   // A crown of needles is one dome. Each brush in a tone and a light of its own made leaves of them, as large as a dinner plate.
   dye*=mix(vec3(1.),tone.rgb*1.5,.4)*ruffled(gust_);
   #else
   dye*=tone.rgb*1.5*ruffled(gust_);
   #endif
   #ifdef DENSE
   #define FINE .84
   #else
   #define FINE 1.
   #endif
   vec2 corner=vec2(float(gl_VertexID&1),float((gl_VertexID>>1)&1))*2.-1.;vec3 out_=normalize(turned(normal)),v_=normalize(cameraPosition-spot_)${stem?',face_=out_-v_*min(0.,2.*dot(out_,v_))':''},D=normalize(${stem?shut_?'face_*2.6':'face_*.75':'out_*.5'}+v_); // Leaves that look away are seen from behind. The sprigs of a cypress keep their own way: turned to the lens each showed its whole face and was a knob.
   float own=fract(position.x*913.7+position.z*571.3)*6.28;
${silver?`   // An olive is green in still air. A gust turns whole sprays over and their backs are silver.
   pale_=.16*step(.6,fract(own*2.31))+smoothstep(.62,1.,fract(own*1.73)*.55+gust_/max(breath.z,.05)*.42*(.72+.28*sin(breeze*2.6+own*4.)));
`:''}   float wide=size*glow1.z*1.5*k_.y*FINE*smoothstep(1.,3.2,distance(cameraPosition,spot_)); // Twigs give way in front of the lens.
   wide*=smoothstep(0.,1.,(shown*1.25-.25-.75*fract(own*5.3))/.25); // Each spray opens in its own moment, after the wood.
${stem?`   // A twig keeps the way it grows and rolls its leaves towards the lens. One that
   // points at the lens would shrink to a line, so it leans aside by half.
   vec3 Y=normalize(turned(axis.xyz*k_)+vec3(.035,.02,.035)*(.6+2.2*gust_)*sin(breeze*vec3(1.7,2.3,1.9)*(1.+.6*step(.5,fract(own*3.1)))+own));Y=normalize(Y-v_*dot(Y,v_)*${shut_?'.25':'.55'});vec3 X=normalize(cross(Y,D));D=cross(X,Y);
   spot_+=(X*corner.x*.5+Y*(corner.y*.5+.5-${stem.toFixed(3)}))*wide;`:`   vec3 X=normalize(cross(vec3(0.,1.,0.),D)),Y=cross(D,X);float a_=turnOf(own);X=X*cos(a_)+Y*sin(a_);Y=cross(D,X);
   spot_+=(X*corner.x+Y*corner.y)*wide*.5+vec3(.02,.012,.02)*(.6+2.2*gust_)*sin(breeze*vec3(1.7,2.3,1.9)+own)*k_.y;`}
   ${shut_?'many_=vec2(clamp(floor(size*glow1.z*1.5*k_.y*FINE/.24+.5),1.,4.),fract(own*7.31)*97.);':''}
   float t_=floor(kind+.5);at_=vec2((mod(t_,4.)+corner.x*.5+.5)*.25,(floor(t_*.25)+.5-corner.y*.5)*${(1/(m.info.rows??2)).toFixed(6)});nrm=(viewMatrix*vec4(out_,0.)).xyz;sx=(viewMatrix*vec4(X,0.)).xyz;sy=(viewMatrix*vec4(Y,0.)).xyz;sz=(viewMatrix*vec4(D,0.)).xyz;vec3 objectNormal=normal;`)
   .replace('#include <begin_vertex>','vec3 transformed=spot_;').replace('void main()','float turnOf(float o){return (fract(o*3.7)-.5)*1.1+.07*sin(breeze*(1.3+.5*fract(o*7.))+o*5.);}\nvoid main()')
  s.fragmentShader=edges+(brushes?'float comb_(float a){float i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(fract(sin(i*12.9898)*43758.5453),fract(sin((i+1.)*12.9898)*43758.5453),f);}\n':'')+'uniform vec3 sap;uniform sampler2D spray,relief;varying vec2 at_;varying vec3 sx,sy,sz;'+(shut_?'flat varying vec2 many_;':'')+(silver?'varying float pale_;':'')+'\n'+s.fragmentShader.replace('#include <lights_lambert_pars_fragment>','#include <lights_lambert_pars_fragment>\n'+light(true,through,!!stem))
  // The leaves of a birch are as small as a coin: twenty metres off a whole spray was a veil, and the tree stood there bare.
   .replace('#include <map_fragment>',`float finer=${stem?'mix(1.3,.7,crisp)':'0.'};${shut_?`
   // One picture of a twig is stretched over a metre of an old tree, and its leaves are as large as a hand. Each card therefore holds up to sixteen twigs, each
   // another one, some of them turned over: scales as fine as they are on the photograph (Rome 0868).
   vec2 sheet_=vec2(4.,${(m.info.rows??2).toFixed(1)}),in_=fract(at_*sheet_)*many_.x,cell_=min(floor(in_),many_.x-1.),pick_=fract(sin(vec2(dot(cell_,vec2(12.99,78.23))+many_.y,dot(cell_,vec2(39.35,11.14))+many_.y))*43758.5453);
   float over_=pick_.y<.5?-1.:1.,lean_=many_.x>1.5?(fract(pick_.y*13.7)-.5)*.95:0.,which_=dot(floor(at_*sheet_),vec2(1.,4.));vec2 way_=vec2(cos(lean_),sin(lean_));
   in_-=cell_+.5;in_=vec2(way_.x*in_.x-way_.y*in_.y,way_.y*in_.x+way_.x*in_.y)*(many_.x>1.5?.90:1.);in_=clamp(vec2(over_*in_.x+.5+(many_.x>1.5?(fract(pick_.x*17.3)-.5)*.22:0.),in_.y+.5),.012,.988);
   // Six twigs, each in four colours. A card stays with its colour, so that brown ones hang together.
   if(many_.x>1.5)which_=${(m.info.rows??2)===6?'floor(which_/6.)*6.+floor(pick_.x*6.)':'floor(pick_.x*sheet_.x*sheet_.y)'};
   vec2 dx_=dFdx(at_)*many_.x,dy_=dFdy(at_)*many_.x,uv_=(vec2(mod(which_,4.),floor(which_/4.))+in_)/sheet_;float keen_=exp2(-finer);vec4 s_=textureGrad(spray,uv_,dx_*keen_,dy_*keen_);vec2 span=(abs(dx_)+abs(dy_))*vec2(textureSize(spray,0));`:'vec2 uv_=at_;vec4 s_=texture2D(spray,at_,-finer);vec2 span=fwidth(at_)*vec2(textureSize(spray,0));'}float level=max(0.,log2(max(span.x,span.y))-finer),solid=s_.a*(1.+mix(${stem?'.10':'.24'},${/^birch/.test(m.info.sheet??'')?'.24':'.05'},crisp)*level);${brushes?`
   // From twenty metres the copies of a brush have run together into a leaf with a smooth edge. Its needles are drawn anew there, as rays from the twig.
   vec2 q_=fract(at_*vec2(4.,${(m.info.rows??2).toFixed(1)}))-vec2(.5,.70),id_=floor(at_*vec2(4.,${(m.info.rows??2).toFixed(1)}));float far_=smoothstep(.7,1.9,level)*smoothstep(5.2,4.,level)*.65,out_=length(q_*vec2(1.,.9)),ray_=comb_(atan(q_.x,-q_.y)*8.5+id_.x*17.3+id_.y*7.1+out_*4.),ray2_=comb_(atan(q_.x,-q_.y)*19.+id_.x*5.7+id_.y*11.9);
   ray_=ray_*.62+ray2_*.38;solid*=mix(1.,smoothstep(.36,.66,ray_+.55*smoothstep(.36,.08,out_)),far_);s_.rgb*=mix(1.,.55+1.15*ray_,far_);`:''}diffuseColor.a=rim(solid,.42,rimOwn(uv_*vec2(textureSize(spray,0)),level));if(diffuseColor.a<.03)discard;vec3 r_=${shut_?'textureGrad(relief,uv_,dx_*.41,dy_*.41).xyz;r_.x=.5+over_*(r_.x-.5)':`texture2D(relief,at_${stem?',-1.3':''}).xyz`};deep_=smoothstep(.18,.86,r_.z);
   #ifdef DENSE
   // Brown seed heads and blue shade lie in one spray of the picture. On the whole tree they looked like confetti: its twigs are of one green.
   s_.rgb=mix(s_.rgb,dot(s_.rgb,vec3(.3,.6,.1))*vec3(1.05,1.09,.66),.78)*${(m.info.rows??2)===6&&shut_?'dot(step(abs(vec4(0.,1.,2.,3.)-floor(which_/6.)),vec4(.5)),vec4(1.34,1.09,.93,.71))*':''}(many_.x>1.5?.88+.24*fract(pick_.y*41.7):1.);
   // Clipped close by the wind, it has knobs a hand deep and no holes: seen from the ring its green is one, light and shade lie near each other.
   deep_=mix(deep_,.70,.62);
   #endif
   #ifdef BRUSHES
   // One brush behind the other: what shows between two of them is the next one in half shade and never a hole.
   deep_=mix(deep_,.66,.38);
   #endif
   diffuseColor.rgb=s_.rgb*dye${brushes||hue!=='vec3(1.)'?'*'+hue:''};${silver?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.262,.290,.222)*mix(.55,1.10,deep_)*dot(dye,vec3(.3,.6,.1)),min(.86,pale_)*.80);':''}diffuseColor.rgb=diffuseColor.rgb*sap+canopy.w*deep_;`)
   .replace('#include <normal_fragment_begin>',`vec2 n_=r_.xy*2.-1.;vec3 normal=normalize(sx*n_.x+sy*n_.y+sz*sqrt(max(.05,1.-dot(n_,n_)))+nrm*${brushes?'2.1':stem?'.80':'.75'});vec3 nonPerturbedNormal=normal;`)
   .replace('#include <aomap_fragment>',(through.startsWith('vec3')?glow:shade)+(shut_?shadeOfOld:'')+(stem?'reflectedLight.directDiffuse+=sheen_;':''))
  if(brushes)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',brushed('0.','.74','-.60','.008'))
 }
 mat.customProgramCacheKey=()=>'near leaves41 '+slim+through+(stem??'')+(m.info.rows??2)+silver+brushes+hue+(/^birch/.test(m.info.sheet??'')?'fine':'');return mat
}

export type Near={name:string,place:T.InstancedBufferAttribute,shape:T.InstancedBufferAttribute,dye:T.InstancedBufferAttribute,metres:number,top:number,reach:T.IUniform<number>,through:string}
// Nobody stands under more than a few trees at once: so many have all their boughs.
export const crowns=6
// Chooses the trees that stand within reach, so many and no more.
export function nearTrees(group:T.Object3D,stands:readonly Near[],breeze:T.IUniform<number>){
 type Kind={s:Near,place:T.InstancedBufferAttribute,shape:T.InstancedBufferAttribute,dye:T.InstancedBufferAttribute,shapes:T.InstancedBufferGeometry[],meshes:T.Mesh[],reach:T.IUniform<number>,limbs?:{g:T.InstancedBufferGeometry,o:T.Mesh,reach:T.IUniform<number>},
  // Which of them stand near enough to come into question until the lens has gone `stride` metres, in their order.
  few:Uint32Array,of:number,x:number,z:number,version:number,within:number,
  // Its twigs and their relief. They leave the card when a place stands for half a minute and shows none of them.
  sheets:T.Texture[],
  // The rows as the card has them, by the tree in each.
  sent:Int32Array}
 const kinds:Kind[]=[];let asked=false,room=0,below_=18
 // Shrubs have places of their own: a thicket beside the ride must not send the oak behind it back to its picture.
 const small=(k:Kind)=>/^(hazel|briar|azalea)/.test(k.s.name)?1:0,reach=[0,0]
 const build=(s:Near,m:Model)=>{
  const a=(n:number)=>{const q=new T.InstancedBufferAttribute(new Float32Array(n*room),n);q.setUsage(T.DynamicDrawUsage);return q},place=a(4),shape=a(4),dye=a(3),own={value:0},u={grown,box:{value:new T.Vector4(m.info.low,m.info.span,0,0)},crown:{value:new T.Vector4(s.metres,s.top,flaming(s.name),0)},breeze,breath,reach:own},shapes:T.InstancedBufferGeometry[]=[],meshes:T.Mesh[]=[]
  for(const leafy of [false,true]){
   const g=new T.InstancedBufferGeometry(),set=leafy?m.crown:m.wood;for(const k of Object.keys(set))g.setAttribute(k,set[k]);g.setIndex(leafy?m.quads:m.index);g.setAttribute('place',place);g.setAttribute('shape',shape);g.setAttribute('dye0',dye);g.instanceCount=0
   const o=new T.Mesh(g,leafy?leaves(m,domed(s.name)?{...u,gaps:shut}:u,s.through,/^olive[23]/.test(s.name),dense(s.name),needled(s.name),s.name.startsWith('roman')?'vec3(1.20,1.0,1.42)':'vec3(1.)',slender(s.name)):timber(m,u,mossy(s.name),s.name));if(leafy)dissolve(o,o.material as T.Material);o.name=(leafy?'Leaves · ':'Wood · ')+s.name;o.frustumCulled=false;o.visible=false;group.add(o);shapes.push(g);meshes.push(o)
  }
  // The thinner boughs of a crown, for those who stand below it. They grow out of the thick ones over the last two metres.
  let limbs:Kind['limbs']
  if(m.info.base&&m.info.base<m.info.faces){
   const near={value:0},g=new T.InstancedBufferGeometry();for(const [k,a] of Object.entries(shapes[0].attributes))g.setAttribute(k,a);g.setIndex(m.index);shapes[0].setDrawRange(0,3*m.info.base);g.setDrawRange(3*m.info.base,3*(m.info.faces-m.info.base));g.instanceCount=0
   const o=new T.Mesh(g,timber(m,{...u,reach:near},mossy(s.name),s.name));o.name='Boughs · '+s.name;o.frustumCulled=false;o.visible=false;group.add(o);limbs={g,o,reach:near}
  }
  kinds.push({s,place,shape,dye,shapes,meshes,reach:own,limbs,few:new Uint32Array(s.place.count),of:0,x:Infinity,z:0,version:-1,within:0,sheets:[m.spray,m.relief],sent:new Int32Array(room).fill(-1)})
 }
 const near:number[]=[],stride=6,was=[Infinity,0,0]
 const gather=(k:Kind,x:number,z:number,far:number)=>{
  if(k.within===far&&k.version===k.s.place.version&&(x-k.x)**2+(z-k.z)**2<stride*stride)return
  const P=k.s.place.array,r=(far+stride)**2;k.of=0;k.x=x;k.z=z;if(k.version!==k.s.place.version)k.sent.fill(-1);k.version=k.s.place.version;k.within=far
  for(let i=0,n=k.s.place.count;i<n;i++){const a=P[4*i]-x,b=P[4*i+2]-z;if(a*a+b*b<r)k.few[k.of++]=i}
 }
 return (camera:T.Camera,limit:number,most:number)=>{
  if(!limit)return
  if(!asked){asked=true;room=most;for(const s of stands){const m=done.get(s.name);if(m)build(s,m);else if(!done.has(s.name))void model(s.name).then(m=>{if(m)build(s,m)})}}
  if(!kinds.length)return
  const {x,z}=camera.position
  const cut=(x-was[0])**2+(z-was[1])**2>64||Math.abs(limit-was[2])>.3*limit;was[0]=x;was[1]=z;was[2]=limit
  // Through a long lens only what stands in front of it counts, or the trees behind the camera would take the places.
  const long=limit>40&&camera instanceof T.PerspectiveCamera,e=camera.matrixWorld.elements,flat=Math.hypot(e[8],e[10])||1,lx=-e[8]/flat,lz=-e[10]/flat,wide=long?Math.cos(Math.min(1.5,Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect)*1.25+.08)):-1,aside=(a:number,b:number,d:number)=>long&&d>400&&a*lx+b*lz<wide*Math.sqrt(d)
  for(const low of [0,1]){
   const far=low?Math.min(limit,26):limit,many=low?Math.min(7,most):most,r2=far*far;near.length=0
   for(const k of kinds){if(small(k)!==low)continue;gather(k,x,z,far);const P=k.s.place.array;for(let j=0;j<k.of;j++){const i=4*k.few[j],a=P[i]-x,b=P[i+2]-z,d=a*a+b*b;if(d<r2&&P[i+3]<6.2832&&!aside(a,b,d))near.push(d)}}
   let goal=far;near.sort((a,b)=>a-b);if(near.length>many)goal=Math.sqrt(near[many])*.999
   if(!low)below_=Math.min(18,near.length>crowns?Math.sqrt(near[crowns])*.999:18)
   // It may close in at once, but opens slowly, so that no tree pops up. When the picture is cut to another place there is nothing to see of it.
   reach[low]=Math.min(goal,reach[low]<1||cut?goal:reach[low]+.12)
  }
  for(const k of kinds){
   // Without its twigs a tree would stand bare until their file is read. It stays the picture it is from afar.
   const here=k.sheets.every(atHand);if(!here&&k.of)k.sheets.forEach(need)
   const P=k.s.place.array,Q=k.s.shape.array,D=k.s.dye.array,R=here?reach[small(k)]:0,R1=k.limbs?Math.min(R,below_):0;let n=0,below=0,fresh=false
   // Those with all their boughs come first in the list.
   for(const inner of k.limbs?[true,false]:[false])for(let l=0;l<k.of&&n<room;l++){const i=k.few[l],a=P[4*i]-x,b=P[4*i+2]-z,d=a*a+b*b;if(d>=R*R||P[4*i+3]>=6.2832||aside(a,b,d)||k.limbs&&d<R1*R1!==inner)continue;if(inner)below++
    if(k.sent[n]===i){n++;continue}
    k.sent[n]=i;fresh=true;for(let j=0;j<4;j++){k.place.array[4*n+j]=P[4*i+j];k.shape.array[4*n+j]=Q[4*i+j]}for(let j=0;j<3;j++)k.dye.array[3*n+j]=D[3*i+j];n++}
   if(fresh)for(const a of [k.place,k.shape,k.dye])a.needsUpdate=true
   for(const g of k.shapes)g.instanceCount=n;for(const m of k.meshes)m.visible=n>0
   if(k.limbs){k.limbs.g.instanceCount=below;k.limbs.o.visible=below>0;k.limbs.reach.value=R1}
   k.reach.value=k.s.reach.value=R
  }
 }
}

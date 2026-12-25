// What the public takes in its hands for the lap of honour. In Aachen it says goodbye with white handkerchiefs:
// they come out of the pockets one after the other, until half the stadium waves in time with the music. Elsewhere
// a scarf in the colours of the country goes up between two hands when the pair comes past, and some film it.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {pairFrom,type Guest} from './crowd-parties'
import {placeOf} from './crowd-wardrobe'

const part=(x:number)=>x-Math.floor(x),kinds=['linen','scarf','phone'] as const
// Of those who have the arms up on the card one in so many has a scarf, and of the others one in so many a telephone.
const phones=.13
export function linenOf(list:Guest[],c?:Course){
 const {linen=0,scarf}=placeOf(c),some:{guest:Guest,kind:typeof kinds[number]}[]=[];if(c?.home||c?.mode===2)return some
 for(const guest of list){
  const who=guest.who;if(guest.job||guest.gear||guest.under||who===undefined)continue
  const own=part(guest.phase*17.9+guest.x*.37+guest.z*.21)
  if(linen){if(!(guest.sheet==='rail'&&who>=pairFrom)&&!(guest.sheet==='standing'&&who>=16)&&own<linen)some.push({guest,kind:'linen'})}
  else if(guest.sheet==='seated'&&(who<28||who>30)){if(who%2?own<phones:own<(scarf?.share??0))some.push({guest,kind:who%2?'phone':'scarf'})}
 }
 return some
}
export function linen(sc:T.Object3D,all:Guest[],course:Course|undefined,low:boolean,live:Record<string,{value:unknown}>,acting:string,seen:{stage?:{value:T.DataTexture}}){
 const some=linenOf(all,course).filter(o=>!low||o.kind==='linen');if(!some.length)return
 const n=some.length,figure=!low&&!!seen.stage,place=new Float32Array(n*4),trait=new Float32Array(n*4),box=new T.Box3(),at=new T.Vector3(),of=new Int32Array(all.length).fill(-1),order=new Map(all.map((g,i)=>[g,i]))
 some.forEach(({guest:p,kind},i)=>{p.waves=kind;place.set([p.x,p.y,p.z,p.yaw],i*4);trait.set([p.who!,p.phase,(p.mirror?-1:1)*p.size,kinds.indexOf(kind)+.9*Math.min(1,p.shade)],i*4);box.expandByPoint(at.set(p.x,p.y,p.z));of[order.get(p)!]=i})
 const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1,low?2:3,low?2:4) as unknown as T.InstancedBufferGeometry),slot=new T.InstancedBufferAttribute(new Float32Array(n).fill(-1),1).setUsage(T.DynamicDrawUsage)
 g.setAttribute('place',new T.InstancedBufferAttribute(place,4));g.setAttribute('trait',new T.InstancedBufferAttribute(trait,4));g.setAttribute('slot',slot);g.instanceCount=n;box.expandByScalar(2.6);g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere())
 const dyes=(placeOf(course).scarf?.dyes??[0xffffff,0xffffff,0xffffff]).map(c=>new T.Color(c)),m=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,live,{dyes:{value:dyes}},figure?{stage:seen.stage}:{})
  s.vertexShader=`attribute vec4 place,trait;attribute float slot;${acting}varying vec4 cloth_;${figure?'uniform highp sampler2D stage;\n #define SLOT(i) texelFetch(stage,ivec2(i,int(slot+.5)),0)':''}\n`+s.vertexShader
   .replace('#include <beginnormal_vertex>',`
    vec3 facing=vec3(sin(place.w),0.,cos(place.w)),right=vec3(-facing.z,0.,facing.x),objectNormal,done;float kind=floor(trait.w),size=abs(trait.z),flip=sign(trait.z),own_=fract(trait.y*2.93),down=.5-position.y,wide=position.x,far=distance(cameraPosition,place.xyz),up_,rise_,pose_=act(0.,up_,rise_),stands=step(3.5,pose_)*min(1.,up_);
    bool near=false;${figure?'near=slot>-.5&&SLOT(55).x>.5;vec4 pl=SLOT(52);float s_=sin(pl.w),c_=cos(pl.w),z_=SLOT(53).w;\n #define HELD(q) (pl.xyz+abs(z_)*(vec3(s_,0.,c_)*(q).x+vec3(0.,(q).y,0.))+z_*vec3(-c_,0.,s_)*(q).z)':''}
    if(kind<.5){
     // Out of the pocket one after the other, and a little beside the beat.
     float out_=smoothstep(0.,1.,(given.w-1.-9.*own_)/2.),beat=3.14159265*(given.w+.10*(fract(trait.y*4.7)-.5)),swing=1.5*sin(beat),late=1.7*sin(beat-1.1);
     vec3 hand=place.xyz+facing*.20+right*flip*(.27+.11*sin(beat))+vec3(0.,mix(1.30,1.84,stands)*(.98+.04*own_)*size+.03*cos(2.*beat),0.);
     ${figure?'if(near){vec4 w1=SLOT(61);hand=HELD(w1.xyz+vec3(.03,.05,0.));}':''}
     // The cloth hangs from the fingers and its end follows the hand.
     float a=mix(swing,late,down),f=down*(1.+.4*down);vec3 fall=right*sin(-a*.9)-vec3(0.,cos(a*.9)-.35*abs(cos(beat)),0.),side=normalize(facing*.75+right*.65*cos(beat*.5+trait.y*3.));
     float wave=sin(5.*down-2.*beat+4.*wide+trait.y*5.);
     objectNormal=normalize(vec3(0.,1.,0.)+.35*facing+.55*wave*side);cloth_=vec4(0.,wave,0.,fract(trait.w));
     // From across the ring one sees them a little larger than they are.
     done=hand+out_*(1.+.45*smoothstep(25.,90.,distance(cameraPosition,hand)))*(fall*f*.24+side*wide*(.03+.25*down)+normalize(cross(side,fall))*.035*wave*down);
    }else if(kind<1.5){
     // A scarf, stretched between both hands above the head. It hangs through a little and its ends hang down.
     float sway=sin(ride.y*4.+trait.y*9.),u=position.y,far_=abs(u)*2.,k=smoothstep(.35,.9,stands)*step(4.5,pose_);vec3 mid=place.xyz+facing*.42+right*.05*sway+vec3(0.,1.88*size-.42*(1.-stands),0.),reach=right*.42*size+vec3(0.,.05*sway,0.);
     ${figure?'if(near){vec3 w0=SLOT(59).xyz,w1=SLOT(61).xyz;vec3 p0=HELD(w0+vec3(.03,.05,0.)),p1=HELD(w1+vec3(.03,.05,0.));mid=.5*(p0+p1);reach=.5*(p1-p0);if(dot(reach,right)<0.)reach=-reach;k=smoothstep(1.35,1.6,min(w0.y,w1.y))*smoothstep(.12,.25,length(reach));}':''}
     float along=far_<.5?far_*2.:1.+.16*(far_*2.-1.),hang=far_<.5?.075*(1.-4.*far_*far_):.36*(far_*2.-1.),turn=smoothstep(.5,1.,far_),wave=sin(ride.y*5.+7.*u+trait.y*4.);
     done=mid+k*(reach*along*sign(u)-vec3(0.,hang,0.)-(vec3(0.,1.,0.)*(1.-turn)+right*sign(u)*turn)*(wide+.35)*.19+facing*.03*wave*(1.+turn));
     objectNormal=normalize(facing*.8+vec3(0.,.85,0.)+.35*wave*right);cloth_=vec4(1.,-u,wide,fract(trait.w));
    }else{
     // A telephone in front of the face, with its little lamp on this side.
     float k=smoothstep(.5,.95,stands);vec3 hand=place.xyz+facing*.62+vec3(0.,1.46*size-.42*(1.-stands),0.);
     ${figure?'if(near){k=smoothstep(.3,.7,SLOT(56).x);hand=HELD(SLOT(61).xyz+vec3(.07,.10,0.));}':''}
     vec3 eye=normalize(cameraPosition-hand),side=normalize(cross(vec3(0.,1.,0.),facing));float glow=smoothstep(8.,40.,far);
     done=hand+k*(mix(side,normalize(cross(vec3(0.,1.,0.),eye)),glow)*position.x*mix(.075,.13,glow)+vec3(0.,position.y,0.)*mix(.15,.13,glow));objectNormal=facing;cloth_=vec4(2.,position.x,position.y,glow);
    }`)
   .replace('#include <begin_vertex>','vec3 transformed=done;')
  s.fragmentShader='varying vec4 cloth_;uniform vec3 dyes[3];\n'+s.fragmentShader.replace('#include <map_fragment>',`
   if(cloth_.x<.5)diffuseColor.rgb=vec3(.90,.90,.86)*(.86+.14*cloth_.y);
   else if(cloth_.x<1.5){float px=fwidth(cloth_.y)+1e-4;diffuseColor.rgb=mix(mix(dyes[0],dyes[1],smoothstep(-px,px,cloth_.y+.165)),dyes[2],smoothstep(-px,px,cloth_.y-.165))*(.82+.10*cos(cloth_.z*40.)*(1.-smoothstep(.1,.5,fwidth(cloth_.z)*6.)))*(.55+.6*cloth_.w);}
   else{diffuseColor.rgb=vec3(.02);if(cloth_.w>.5&&length(cloth_.yz)>.5)discard;}`)
   .replace('#include <emissivemap_fragment>',`if(cloth_.x>1.5&&gl_FrontFacing)totalEmissiveRadiance+=vec3(1.,.95,.86)*mix(2.6*smoothstep(.09,.03,length((cloth_.yz-vec2(-.28,.36))*vec2(1.,2.))),1.5*smoothstep(.42,.05,length(cloth_.yz)),cloth_.w);`)
   // Thin cloth is as light on the far side as on this one.
   .replace('#include <normal_fragment_maps>','if(cloth_.x<.5)normal*=faceDirection;')
 }
 m.customProgramCacheKey=()=>'crowd-linen'+low+figure
 const mesh=new T.Mesh(g,m);mesh.name='What they wave';mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;mesh.visible=false;sc.add(mesh)
 return {mesh,count:n,wave(beats:number){mesh.visible=beats>0},
  seat(lines:number,who:(row:number)=>number){if(!mesh.visible)return;const a=slot.array as Float32Array;a.fill(-1);for(let i=0;i<lines;i++){const j=who(i),k=j<0?-1:of[j];if(k>=0)a[k]=i}slot.needsUpdate=true}}
}

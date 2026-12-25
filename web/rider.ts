// The riders. Bodies, clothes and joint weights are made in
// tools/assets/people. Every bone is placed from the contact points that
// the ride solves: seat, hands, irons and helmet.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {withLite} from './lite'
import {canvasTexture} from './mesh'
import {weave} from './cloth'
import {hairMaterial,hairFromAfar} from './hair'
import {flag} from './flags'
import {skinMaterial,type SkinMaps} from './people/skin-shader'
import {eyeMaterial,eyeState,irises,type Lids} from './people/eye-shader'
import {picture as photo} from './view/textures'
import {strandMaterial} from './people/face-strands'
import {readMoves,shapes,still,type Moves,type Shape} from './people/face-shapes'
import {VENT,drape,nearOnly,sew,suitMaterial,suitMesh,type Piece,type Stuff,type Suit} from './people/suit'
import {readHands,stateOf,SOFT,type Hands} from './people/hands'
import {pressLeg,roomOf,type Room} from './people/ride-fit'
import {JOINTS,layTails,type Cut,type Flying} from './people/ride-tails'
import {kitOf,standIn} from './people/ride-rivals'
import type {Rider} from '../content/wardrobe'

type P3=[number,number,number]

// Skin from fair to deep, and with a fraction in between, as in 3.5. The faces carry only what differs from place to
// place, so each of them can wear each tone.
const flesh:P3[]=[[.70,.49,.40],[.62,.41,.31],[.53,.325,.225],[.42,.240,.155],[.30,.160,.098],[.190,.098,.060],[.105,.056,.037]]
const fleshOf=(skin:string):P3=>{const n=Number(skin),i=Math.floor(n),a=flesh[i]??flesh[2],b=flesh[i+1];return n===i||!b?a:a.map((v,k)=>v*(b[k]/v)**(n-i)) as P3}
export const hairs:Record<string,[number,number]>={black:[0x0d0a09,0x181210],dark:[0x1b110c,0x33211a],brown:[0x2b1c14,0x4b3325],chestnut:[0x402a1e,0x6b4a34],auburn:[0x52291a,0x854a30],blonde:[0x7f6648,0xcdb189],ash:[0x6d5a44,0xa08a6c],grey:[0x5f5c59,0x97938e],white:[0xa9a49c,0xd8d3ca],
 // Blond that has gone grey, as Halvard has it. The player is not offered it.
 fallow:[0x574c3d,0x94887a]}

export type Build={fold:number,nod:number,pitch:number,hip:number,thigh:number,shin:number,upper:number,fore:number,globe:number,face:P3,neck:P3,skull:P3,lidsL:Lids,lidsR:Lids,brim:P3,front:[number,number],palmL:number[],palmR:number[]}&Record<`${'gap'|'under'|'over'|'shoulder'|'elbow'|'wrist'|'hip_'|'knee'|'ankle'|'grip'|'eye'|'eye_'}${'L'|'R'}`,P3>
type Asset={fit:Build,bones:string[],parts:Map<string,{geometry:T.BufferGeometry,base:number}>,room:Room,skin:SkinMaps,suit:Suit,moves:Moves,hands:Hands,sheet:T.Texture,cut?:Cut}
// The first three belong to the player and are always there, the others see web/people/ride-rivals.ts.
const people=['elena','marcus','marta','halvard','luana','valentin'] as const,assets:(Asset|undefined)[]=[]
const waiting:(Promise<void>|undefined)[]=[]
// One pattern of a glove for all hands.
let pattern:Promise<T.Texture>|undefined
async function picture(url:string,one=false,tiles=false){
 const img=new Image();img.src=url;await img.decode()
 const t=new T.Texture(img);t.anisotropy=8;t.colorSpace=T.NoColorSpace
 // Slopes are grey, so they take a quarter of the memory.
 if(one)t.format=T.RedFormat
 if(tiles){t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.anisotropy=1}
 t.needsUpdate=true
 return t
}
// Loads one rider once. Whoever wants to see number 3 to 5 waits for it before he builds the pair.
export function loadRider(which:number){
 return waiting[which]??=Promise.all([
  new GLTFLoader().loadAsync(`./rider/${people[which]}.glb`).then(withLite),photo('rider/'+people[which],{near:true}),picture(`./rider/${people[which]}-relief.webp`,true),picture(`./rider/${people[which]}-shade.webp`),picture(`./rider/${people[which]}-sun.webp`,true,true),
  fetch(`./rider/${people[which]}-face.bin`).then(r=>r.arrayBuffer()),fetch(`./rider/${people[which]}-hands.bin`).then(r=>r.arrayBuffer()),pattern??=picture('./rider/glove.webp')
 ]).then(([gltf,pigment,relief,shade,sun,face,hands,sheet])=>{
  const parts=new Map<string,{geometry:T.BufferGeometry,base:number}>()
  gltf.scene.traverse(o=>{if(o instanceof T.Mesh)parts.set(o.geometry.userData.part,{geometry:o.geometry,base:o.geometry.userData.base})})
  const {fit,bones:model,tails:cut}=(gltf.parser.json as {extras:{fit:Build,bones:string[],tails?:Cut}}).extras
  // The irons hang on the boot in the model. In the game each has a joint of its own, so
  // that one can be lost. They are the second tone of the hardware, see hardware().
  const bones=[...model,'IronL','IronR'],hard=parts.get('hard')?.geometry
  if(hard)unhook(hard,fit,model.length)
  const legs=['twill','boot'].map(n=>parts.get(n)!.geometry);pressLeg(legs,fit)
  assets[which]={fit,bones,parts,room:roomOf(legs,fit),skin:{pigment,relief,shade,sun},suit:sew(parts),moves:readMoves(face,parts.get('skin')!.geometry,parts.get('strand')!.geometry),hands:readHands(hands),sheet,cut}
 })
}
export const riderReady=(which:number)=>!!assets[which]
export const loadRiders=()=>Promise.all([0,1,2].map(loadRider)).then(()=>{})

// The irons are the second tone of the hardware. Their treads have the tone of the sole
// and are known by their place: a piece of its own right under the ball of the foot.
function unhook(g:T.BufferGeometry,fit:Build,first:number){
 const {position:p,color:c,skinIndex:j,skinWeight:w}=g.attributes,list=g.index!.array,root=Int32Array.from({length:p.count},(_,i)=>i)
 const top=(i:number)=>{while(root[i]!==i)i=root[i]=root[root[i]];return i}
 for(let i=0;i<list.length;i+=3){const a=top(list[i]);root[top(list[i+1])]=a;root[top(list[i+2])]=a}
 const from=new Float32Array(p.count).fill(9),to=new Float32Array(p.count).fill(-9),v=new T.Vector3()
 const boots=[-1,1].map(k=>new T.Matrix4().compose(V(k>0?fit.ankleR:fit.ankleL),new T.Quaternion().setFromEuler(new T.Euler(0,-k*.16,.12)),one).invert())
 for(let i=0;i<p.count;i++){const x=v.fromBufferAttribute(p,i).applyMatrix4(boots[+(v.z>0)]).x,k=top(i);from[k]=Math.min(from[k],x);to[k]=Math.max(to[k],x)}
 for(let i=0;i<p.count;i++){
  const tone=Math.floor(c.getW(i)*16),k=top(i)
  if(tone===1||tone===4&&from[k]>.08&&to[k]-from[k]<.075){j.setXYZW(i,first+(p.getZ(i)>0?1:0),0,0,0);w.setXYZW(i,1,0,0,0)}
 }
}

const bumpOf=`
 vec3 relief(vec3 N,vec3 P,float h){
  vec3 q0=dFdx(P),q1=dFdy(P),r1=cross(q1,N),r2=cross(N,q0);float det=dot(q0,r1)*(gl_FrontFacing?1.:-1.);
  vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);vec3 v=abs(det)*N-g;return dot(v,v)>1e-26?normalize(v):N;
 }
 float hh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),
   mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float sq_(float x){return x*x;}
 // Folds side by side, crest at 1: round above and narrow below, as cloth lies.
 float folds(float t){float c=.5+.5*cos(6.2832*t);return 1.-(1.-c)*(1.-c);}
 // What the back of a coat does: x is height in metres, y how dark it is down in the folds.
 vec2 creased(vec3 q,float much){
  float az=abs(q.z),back=smoothstep(.015,-.02,q.x),s=q.z<0.?-1.:1.,reach=s<0.?arms_.x:arms_.y,uneven=1.5*nn(q*vec3(7.,13.,7.)+3.)+.35*q.z*8.;
  // At the waist the cloth gathers on the side that gets shorter, and the folds turn with the spine.
  float slack=clamp(.42+7.*strain_.y*clamp(q.z/.12,-1.,1.)+.7*abs(strain_.x)+1.1*max(0.,-strain_.z),.06,1.5);
  float at=exp(-sq_((q.y-.088)/.050)),run=(q.y-clamp(2.2*strain_.x,-.6,.6)*q.z+.16*az)/.038;
  float f=folds(run+uneven*.55),h=.0072*slack*at*f,d=slack*at*(1.-f);
  // Between the shoulder blades it is pulled from the armholes when the arms go forward. The
  // shoulder that stays behind has cloth to spare, and that hangs down in folds.
  float over=smoothstep(.02,.075,az)*(1.-smoothstep(.135,.175,az)),up=exp(-sq_((q.y-.325-.25*(az-.09))/.050));
  float g=folds((q.y+.62*az)/.044+.5*uneven),pull=clamp(1.25*reach-.25+1.6*s*-strain_.x,0.,1.)*over*up;h+=.0048*pull*g;d+=.8*pull*(1.-g);
  float hang=clamp(2.6*s*strain_.x-.08,0.,1.)*smoothstep(.05,.09,az)*(1.-smoothstep(.15,.18,az))*exp(-sq_((q.y-.27)/.085)),k=folds(az/.036+.4*uneven);h+=.0056*hang*k;d+=.8*hang*(1.-k);
  // Too wide: what the back does not fill falls from the blades in long folds, and drags across to the waist.
  if(stood_.z>0.){float w=stood_.z*smoothstep(.40,.33,q.y),v=exp(-sq_((q.y-.215)/.095))*smoothstep(.012,.050,az),k2=folds((az+.10*(q.y-.2))/.052+.55*uneven);h+=.0125*w*v*k2;d+=1.1*w*v*(1.-k2);
   float u=exp(-sq_((q.y-.150+.35*az)/.060))*(1.-.5*smoothstep(.10,.16,az)),k3=folds((q.y-.80*az)/.058+.7*uneven);h+=.0105*w*u*k3;d+=.85*w*u*(1.-k3);}
  return vec2(h,min(d,1.))*back*much;
 }
 // The body under it: two shoulder blades and the hollow of the spine. The blade of an arm that
 // stays behind stands out more.
 float built(vec3 q){
  float az=abs(q.z),s=q.z<0.?-1.:1.,back=smoothstep(.0,-.03,q.x),reach=s<0.?arms_.x:arms_.y;
  float blade=exp(-sq_((az-.082-.020*reach)/.040)-sq_((q.y-.350+.4*(az-.082))/.070))*(1.1-.5*reach+.8*s*strain_.x);
  return back*(.0085*blade-.0065*exp(-sq_(q.z/.017))*smoothstep(.03,.12,q.y)*(1.-smoothstep(.36,.46,q.y)));
 }
`
// Each piece says how it shines and brings its own few lines of shader.
const stuff=(look:Omit<Stuff,'uniforms'|'pars'|'colour'>,uniforms:Stuff['uniforms'],pars:string,colour:string,bumpy='',normal='',after=''):Stuff=>({...look,uniforms,pars,colour,bumpy,normal,after})
const pale=(tone:T.Color,by:number)=>tone.clone().lerp(new T.Color(1,1,1),by)
// Fine worsted. Seams, the front edge and topstitching are drawn from the
// flat pattern, so they stay sharp at any distance.
function worsted(tone:T.Color,fit:Build,front:[number,number],plain=0,pipe?:T.Color,tailed=false){
 const look={rough:.68,sheen:.26,sheenRough:.38,sheenTone:pale(tone,.30),key:plain+(tailed?'t':'')}
 const s=new T.Vector3(...fit.shoulderR),c=Math.cos(-fit.fold),n=Math.sin(-fit.fold)
 const shoulder=new T.Vector2(s.x*n+s.y*c,s.z)
 return stuff(look,{tile:{value:weave('wool')},tone0:{value:tone},pipe:{value:pipe??tone},piped:{value:pipe?1:0},joint:{value:shoulder},opening:{value:new T.Vector2(...front)},elbow:{value:fit.upper}},`
  uniform sampler2D tile;uniform vec3 tone0,pipe;uniform float piped,elbow;uniform vec2 joint,opening;vec3 tl;float relief_,rub_,sand_;
 `,`
  tl=texture2D(tile,at*23.).rgb;rub_=0.;float edge=trim.r*.1;vec3 q=body;float az=abs(q.z),arm=(trim.g-.2)*.8;
  ${plain?'if(arm<.03&&q.y<joint.x-.045||trim.a>.5)discard;':''}
  ${tailed?`// A tailcoat ends at the waist in front and over the hips. Two points of the waistcoat look out below it.
  float cut_=1.,vest_=0.;
  if(arm<.02&&trim.a<.75||trim.a>.75&&q.y<.3){float point_=max(0.,1.-abs(az-.040)/.038)*smoothstep(.02,.05,q.x),from_=mix(.082,.074,smoothstep(-.06,.09,q.x));cut_=q.y-from_+.008*point_;if(cut_<-(.014+.020*point_)*smoothstep(.02,.05,q.x))discard;vest_=step(cut_,0.);}`:''}
  float seam=1.,lap=0.;
  if(${plain?'false':'trim.a<.25'}){
   if(arm<.02){
    float waist=exp(-pow((q.y-.13)/.10,2.));
    float panel=q.x>.0?az-(.080-.017*waist):az-(.060+.050*smoothstep(.20,.44,q.y)-.012*waist);
    seam=min(seam,abs(panel)+step(joint.x-.055,q.y));
    if(q.x<0.)seam=min(seam,az+step(q.y,.06));
    // Left over right, closed by the buttons.
    if(q.x>.02&&q.y<opening.y&&q.y>opening.x-.03){lap=smoothstep(-.0135,-.0125,q.z);seam=min(seam,max(0.,abs(q.z+.0130)-.0002));}
   }
   vec2 sl=vec2(az-joint.y+.004,q.y-joint.x);
   seam=min(seam,abs(sl.x+.30*sl.y)+step(sl.y,-.10)+step(.075,sl.y));
  }
  // Two vents behind. They stand open as far as the skirts have come up, and one sees the breeches.
  float gape=1.,shadow_=0.;
  if(${plain?'false':'trim.a<.25'}&&q.x<-.01&&q.y<${VENT.top}){
   float open_v=q.z<0.?flap_.x:flap_.y,deep=(${VENT.top}-q.y)/.17,wide=.0005+.010*open_v*pow(deep,1.3);
   gape=abs(az-${VENT.at}-.010*deep)-wide;if(gape<0.)discard;
   shadow_=smoothstep(.0085,.0,gape)*(.35+.65*smoothstep(.0,.3,deep));
  }
  float w_=max(fwidth(seam),1e-5),line_=smoothstep(.0011+w_,.0002,seam)*min(1.,.0016/w_);
  float hem=smoothstep(.0007+fwidth(edge),.0,abs(edge-.0060))*min(1.,.0010/max(fwidth(edge),1e-5))*step(.0001,trim.r);
  float broad=nn(q*vec3(26.,17.,26.))-.5;
  // Cloth sinks towards a seam on both sides. That is what one sees of it from ten metres.
  vec2 fold=arm<.02?creased(q,1.):vec2(0.);float sunk=${plain?'0.':'(exp(-seam*seam/.000050)*(1.-smoothstep(.006,.028,arm)))'};
  if(arm>.02){
   // Round the crook of the elbow the sleeve lies in rings: close and deep inside, wide and shallow
   // over the point. Longer pulls run from there to the armpit and down the forearm.
   // Where the pattern is sewn together, in the crook itself, one row of triangles runs through all of it at once: shards.
   float turn_=(at.x-3.)/.05;if(fwidth(at.x)>4.*length(fwidth(q))+1e-5)turn_=3.14159;
   float crook=.5-.5*cos(turn_),s_=arm-elbow,un=nn(q*vec3(23.,19.,23.)),near_=exp(-sq_((s_+.006)/(.040+.022*crook)));
   float e=folds(s_/(.0165+.013*(1.-crook))+.9*un+.35*sin(turn_*2.)),deep_=near_*(.22+.78*crook);
   float l=folds(.63662*turn_+s_*13.+1.1*un),long_=exp(-sq_(s_/.115))*(1.-.7*near_);
   float cap=exp(-sq_((arm-.055)/.040)),c=folds(turn_*.79577+arm*16.+.8*un);
   fold=vec2(.0052*e*deep_+.0020*l*long_+.0016*c*cap,.85*(1.-e)*deep_+.30*(1.-l)*long_+.22*(1.-c)*cap);
   rub_=.8*smoothstep(.55,.95,.5+.5*sin(turn_+1.2))*smoothstep(.05,.14,arm)*(1.-smoothstep(.22,.30,arm))+.7*smoothstep(-.05,.06,s_)*(1.-crook)*.8;
  }else if(trim.a<.25){
   // Sitting closes the hip: in front the coat breaks over the lap, and it is drawn to its buttons.
   float front_=smoothstep(.0,.04,q.x),un=nn(q*vec3(17.,23.,17.)),at_=exp(-sq_((q.y-.072+.10*az)/.034))*smoothstep(.012,.07,az)*front_*(1.-stood_.x),f=folds((q.y+.30*az)/.026+1.1*un);
   float draw_=front_*exp(-sq_(az/.085))*smoothstep(.0,.015,az)*(1.-smoothstep(opening.y-.03,opening.y,q.y))*smoothstep(opening.x,opening.x+.03,q.y),g_=folds((q.y+.42*az)/.041+.7*un);
   fold+=vec2(.0050*f*at_+.0014*g_*draw_,.62*(1.-f)*at_+.20*(1.-g_)*draw_);
   rub_=smoothstep(.095,.14,az)*smoothstep(.10,.18,q.y)*(1.-smoothstep(.30,.38,q.y));
  }
  // Trunk and sleeve have folds of their own. Each runs out before the seam between them.
  fold*=arm>.02?smoothstep(.02,.055,arm):1.-smoothstep(-.02,.019,arm);
  // A morning at the show: a pale bloom of dust along the very hem.
  sand_=trim.a<.25&&arm<.02&&q.y<.03?smoothstep(.020,.002,edge)*step(.0001,trim.r)*(.55+.45*nn(q*vec3(210.))):0.;
  diffuseColor.rgb=tone0*(1.+.55*(tl.b-.5)+.10*broad)*(1.-.50*line_)*(1.-.22*hem)*(1.-.42*fold.y)*(1.-.26*sunk)*(1.-.55*shadow_);
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(tone0,vec3(.30,.25,.19),.5),.10*sand_);${tailed?'\n  diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.5*smoothstep(.0035,.0,abs(cut_-.0045))*min(1.,.001/max(fwidth(cut_),1e-5))),vec3(.50,.45,.33)*(.55+.45*smoothstep(.0,-.007,cut_)),vest_);':''}
  relief_=lap*.0007-.0008*line_-.0004*hem+fold.x-.0013*sunk+built(q)*(1.-smoothstep(.0,.029,arm));
  // A corded edge along the hems, the cuffs and the front.
  float cord_=piped*smoothstep(.0030+fwidth(edge),.0028,edge)*step(.0001,trim.r);
  if(piped>.5&&trim.a<.25&&arm<.02&&q.x>.02&&q.y<opening.y&&q.y>opening.x-.03)cord_=max(cord_,smoothstep(.0014+w_,.0010,abs(q.z+.0130)));
  diffuseColor.rgb=mix(diffuseColor.rgb,pipe*(1.+.3*(tl.b-.5)),cord_);relief_+=.0009*cord_;
 `,'roughnessFactor+=.10*(tl.b-.5)-.15*rub_+.10*sand_;',`
  normal=relief(normal,-vViewPosition,relief_);
  normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*.27*(1.-.5*rub_)*exp(-length(fwidth(at))*560.));
 `)
}
// The tails of a dressage coat: the same cloth outside, a light satin inside, lead in the corners.
function tailcloth(tone:T.Color){
 return stuff({rough:.74,sheen:.14,sheenRough:.45,sheenTone:pale(tone,.22)},{tile:{value:weave('wool')},tone0:{value:tone}},'uniform sampler2D tile;uniform vec3 tone0;vec3 tl;float relief_,inside_;',`
  tl=texture2D(tile,at*23.).rgb;float edge=trim.r*.1,far_=body.y,over_=body.x;inside_=gl_FrontFacing?0.:1.;
  float p_=max(fwidth(edge),1e-5),hem_=smoothstep(.0007+p_,.0,abs(edge-.0080))*min(1.,.0011/p_)*step(.012,far_),seam_=smoothstep(.0016+fwidth(far_),.0,far_)+smoothstep(.0012+fwidth(far_),.0,abs(far_-.004))*.5;
  // The cloth falls in two or three soft folds that begin at the waist and open towards the hem.
  float un=nn(vec3(over_*21.,far_*5.,body.z*9.)),f_=folds(over_/.066+.8*un+far_*.6),down_=smoothstep(.02,.16,far_)*(1.-.45*smoothstep(.38,.60,far_))*(.55+.9*flap_.z);
  float lead_=smoothstep(.0105,.0090,length(vec2(over_-.019,far_-.652)));
  relief_=(.0024*f_*down_-.0005*hem_+.0010*lead_-.0010*seam_)*(1.-2.*inside_);
  diffuseColor.rgb=mix(tone0*(1.+.55*(tl.b-.5)),vec3(.46,.44,.40)*(1.+.10*(tl.b-.5)),inside_)*(1.-.16*(1.-f_)*down_)*(1.-.24*hem_)*(1.-.45*min(1.,seam_));
 `,'roughnessFactor+=.10*(tl.b-.5)-.24*inside_;','normal=relief(normal,-vViewPosition,relief_);normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*.27*(1.-.7*inside_)*exp(-length(fwidth(at))*560.));')
}
// The collar is cut from facing cloth: the wool of the coat, closer shorn. Its colour is a shade beside the
// coat and not a signal, and only where it bends does it shine a little.
function facing(tone:T.Color){
 return stuff({rough:.84,sheen:.30,sheenRough:.42,sheenTone:pale(tone,.16)},{tile:{value:weave('wool')},tone0:{value:tone}},'uniform sampler2D tile;uniform vec3 tone0;float nap;vec3 tl;',`
  float edge=trim.r*.1;tl=texture2D(tile,at*31.).rgb;nap=mix(.5,nn(vec3(at*700.,1.)),exp(-length(fwidth(at))*900.));
  float hem=smoothstep(.0008+fwidth(edge),.0,abs(edge-.0040))*min(1.,.0010/max(fwidth(edge),1e-5));
  diffuseColor.rgb=tone0*(.86+.16*nap+.30*(tl.b-.5))*(1.-.30*hem);
 `,'roughnessFactor+=.08*(tl.b-.5);','normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*.16*exp(-length(fwidth(at))*560.));')
}
function linen(tone:T.Color,buttoned:boolean){
 return stuff({rough:.78,sheen:.2,sheenRough:.6,sheenTone:new T.Color(.6,.6,.6),key:String(buttoned)},{tile:{value:weave('linen')},tone0:{value:tone}},'uniform sampler2D tile;uniform vec3 tone0;vec3 tl;','tl=texture2D(tile,at*14.).rgb;diffuseColor.rgb=tone0*(1.+.12*(tl.b-.5));'+(buttoned?`
  // A band down the front with two rows of stitches and small buttons of shell. The collar
  // closes over it, one end on the other.
  if(body.x>.03){float az=abs(body.z),px=max(fwidth(body.z),1e-5),band=smoothstep(.0009+px,.0002,abs(az-.0125))*min(1.,.0011/px),stitch=smoothstep(.0006+px,.0001,abs(az-.0105))*min(1.,.0007/px)*step(.35,fract(body.y*420.));
   diffuseColor.rgb*=1.-.30*band-.16*stitch;
   vec2 b_=vec2(body.z,fract((body.y-.018)/.040)*.040-.020);float r_=length(b_),pr=max(fwidth(b_.x),1e-5),shell_=smoothstep(.0047+pr,.0047,r_);
   diffuseColor.rgb*=1.-.45*smoothstep(.0062+pr,.0050,r_)*(1.-shell_);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.73,.70)*(1.-.35*smoothstep(.0010+pr,.0006,abs(r_-.0034))-.5*smoothstep(.0007+pr,.0004,length(abs(b_)-.0009))),shell_);}`:''),'','normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*.22);')
}
// Foam body protector for cross-country, with the race number front and back.
function foam(tone:T.Color,second:T.Color,number:number){
 const art=canvasTexture(512,512,c=>{
  c.fillStyle='#f1f1ee';c.fillRect(0,0,512,512);c.fillStyle='#141414';c.textAlign='center';c.textBaseline='middle'
  c.font='900 300px Arial, sans-serif';c.save();c.translate(256,280);c.scale(.94,1.12);c.fillText(String(number),0,0);c.restore()
  c.fillStyle='#0b4ea2';c.fillRect(0,0,512,66);c.fillStyle='#fff';c.font='700 38px Arial, sans-serif';c.fillText('CROSS-COUNTRY',256,35)
 })
 return stuff({rough:.74,sheen:.3,sheenRough:.5,sheenTone:pale(tone,.3),done:()=>art.dispose()},{tile:{value:weave('knit')},art:{value:art},tone0:{value:tone},tone1:{value:second}},'uniform sampler2D tile,art;uniform vec3 tone0,tone1;vec3 tl;float relief_,number_;',`
  tl=texture2D(tile,at*22.).rgb;vec3 q=body;float az=abs(q.z),edge=trim.r*.1;bool front=q.x>-.005;
  // Foam blocks between sewn channels, with a zip down the front.
  vec2 cell=vec2(az-.030,q.y-.02)/vec2(.058,.066);vec2 w2=abs(fract(cell)-.5);vec2 gap_=(.5-w2)*vec2(.058,.066);
  float chan=min(gap_.x,gap_.y);if(front&&az<.030)chan=min(gap_.y+1.,abs(az-.030));
  chan=min(chan,max(0.,edge-.013));
  relief_=-.0042*exp(-chan/.0045);
  float cut_=smoothstep(.0022+fwidth(chan),.0,chan);
  // The bib is thin cotton and shows every turn of the back, the foam under it hardly any.
  vec2 fold=creased(q+vec3(0.,-.10,0.),1.)+creased(q,.8);relief_+=.35*fold.x+.6*built(q);
  vec3 tone=mix(tone0,tone1,front?smoothstep(.0305,.0295,az):0.);
  tone=mix(tone,tone1,step(q.y,.075)*.0+smoothstep(.0131,.0125,edge));
  tone*=(1.+.35*(tl.b-.5))*(1.-.45*cut_)*(1.-.34*exp(-chan/.0075))*(1.-.12*fold.y);
  float zip=front?smoothstep(.0045,.0040,az)*(1.-trim.a):0.;tone=mix(tone,vec3(.05)*(.4+step(.5,fract(q.y/.0034))),zip);relief_+=.0012*zip;
  vec2 b_=front?vec2(-q.z,q.y-.275)/vec2(.104,.104):vec2(q.z,q.y-.300)/vec2(.108,.108);
  // A cotton bib is tied over the foam.
  vec2 bb=abs(b_);number_=(1.-trim.a)*smoothstep(1.004,.996,max(bb.x,bb.y));
  vec3 card=texture2D(art,b_*.5+.5).rgb;float crumple=nn(q*vec3(46.,38.,46.))*.6+nn(q*105.)*.4;
  tone=mix(tone,card*.80*(.90+.16*crumple)*(1.-.40*fold.y),number_);relief_=mix(relief_,.0050*crumple+1.1*fold.x+.7*built(q)-.0008*smoothstep(.96,.99,max(bb.x,bb.y)),number_);
  diffuseColor.rgb=tone;
 `,'',`normal=relief(normal,-vViewPosition,relief_);normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*.35*(1.-number_)*exp(-length(fwidth(at))*420.));`)
}
// Four-way stretch breeches with a tone-on-tone grip on the inner leg.
// mended: the leg of whom, if one knee has been sewn. On the left, where everybody at the rail sees it.
function stretch(tone:T.Color,mended?:Build){
 const at=mended?new T.Vector3(.018,-mended.thigh+.004,-mended.hip-.042):undefined
 return stuff({key:at?'mended':'',rough:.80,sheen:.25,sheenRough:.5,sheenTone:new T.Color(.6,.6,.58)},{tile:{value:weave('twill')},tone0:{value:tone},...(at?{knee:{value:at}}:{})},'uniform sampler2D tile;uniform vec3 tone0;vec3 tl;float grip_,relief_;'+(at?'uniform vec3 knee;':''),`
  #define HAIRS(P,K) {vec2 c_=(P)*K,i_=floor(c_),f_=fract(c_)-.5;float h_=hh(vec3(i_,K)),a_=6.2832*fract(h_*7.31),l_=dot(f_,vec2(cos(a_),sin(a_)))+.0,d_=abs(dot(f_,vec2(-sin(a_),cos(a_)))+1.1*l_*l_-.05),w_=max(.00010*K,.7*fwidth(c_.x));coat_=max(coat_,smoothstep(w_,.0,d_)*min(1.,.00016*K/w_)*step(abs(l_),.36)*step(1.-lies_,fract(h_*13.7)));}
  tl=texture2D(tile,at*13.).rgb;vec3 q=body;float side=sign(q.z),leg=abs(q.z)-.093;
  float in_=atan(leg,q.x);                                 // -90 degrees faces the saddle
  float edge_=abs(in_+1.45)-1.02-.35*smoothstep(-.30,-.42,q.y);
  grip_=smoothstep(.03,-.03,edge_)*smoothstep(.02,-.04,q.y);
  float outer=abs(in_-1.45)*.075+step(.10,q.y)*0.;
  float w_=max(fwidth(outer),1e-5),line_=smoothstep(.0010+w_,.0002,outer)*min(1.,.0015/w_);
  float dots=smoothstep(.30,.18,length(fract(vec2(at.x+at.y,at.x-at.y)*95.)-.5))*exp(-length(fwidth(at))*260.);
  diffuseColor.rgb=tone0*(1.+.16*(tl.b-.5))*(1.-.06*grip_-.05*grip_*dots)*(1.-.20*line_)*(.97+.06*nn(q*21.));
  relief_=.0003*grip_*dots-.0006*line_+.0002*grip_;
  // Worn all day: creases under the seat and in the hollow of the knee.
  float un=nn(q*vec3(17.,9.,17.)),seat_=smoothstep(.02,-.03,q.x)*exp(-sq_((q.y+.075-.30*abs(leg))/.040)),bow_=smoothstep(.03,-.03,q.x)*exp(-sq_((q.y+.455)/.050));
  float c1=folds((q.y-.55*abs(leg))/.034+.7*un),c2=folds(q.y/.026+.25*leg*20.+.6*un);
  relief_+=.0034*seat_*c1+.0030*bow_*c2;diffuseColor.rgb*=1.-.20*seat_*(1.-c1)-.22*bow_*(1.-c2);
  // Whoever has groomed and ridden carries it on the leg: short hairs of the horse, and dust where the thigh meets the flap.
  float lies_=.62*smoothstep(.05,-.10,q.y)*smoothstep(1.9,.2,edge_+1.)+.10,coat_=0.;
  HAIRS(at,58.) HAIRS(at+.31,83.)
  float soil=smoothstep(.35,.85,.6*un+.4*nn(q*vec3(70.)))*smoothstep(.02,-.20,q.y);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.060,.034),.62*coat_);diffuseColor.rgb*=1.-vec3(.05,.075,.11)*soil;${at?`
  // One knee went through, and she has sewn a patch on it herself: whiter than the rest, the stitches not quite even.
  {vec2 m_=vec2((atan(q.z-knee.z,q.x-knee.x)+.42)*.056,q.y-knee.y-.004);if(q.z<0.&&abs(m_.y)<.06){float cut_=length(max(abs(m_)-vec2(.0155,.0215),0.))-.010+.0012*sin(m_.y*310.),p_=max(fwidth(cut_),1e-5),on_=smoothstep(p_,-p_,cut_),way_=atan(m_.y,m_.x)*.034;
   float hold_=smoothstep(.0012+p_,.0002,abs(cut_+.0032+.0011*sin(way_*640.)))*min(1.,.0024/p_),rim_=smoothstep(.0014+p_,.0,abs(cut_))*min(1.,.0022/p_);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.80,.78)*(1.+.30*(tl.b-.5))*(1.-.10*un),on_);diffuseColor.rgb*=1.-.42*rim_;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.17,.20),.62*hold_*on_);relief_+=.0011*on_-.0009*hold_;grip_*=1.-on_;}}`:''}
 `,'roughnessFactor-=.16*grip_;',`
  normal=relief(normal,-vViewPosition,relief_);normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*.26*exp(-length(fwidth(at))*420.));`)
}
function polished(tone:T.Color,finish:string){
 return stuff({rough:.36,coat:.55,coatRough:.16},{tile:{value:weave('leather')},tone0:{value:tone},tone1:{value:new T.Color().setRGB(.150,.060,.0235)},topped:{value:finish==='tops'?1:0},lacquer:{value:finish==='patent'?1:0}},'uniform sampler2D tile;uniform vec3 tone0,tone1;uniform float topped,lacquer;float turned;vec3 tl;float dust,relief_,worn,shine_;vec2 sk;',`
  sk=vec2(at.x*.36,at.y);tl=texture2D(tile,sk*13.).rgb;float hgt=body.x,rear=abs(at.x-.5)*.36;
  float shaft=smoothstep(.02,.05,hgt);
  // Zip and its facing down the back, a turned band at the top.
  float teeth=step(rear,.0024)*shaft,faced=smoothstep(.0008,.0,abs(rear-.0125))*shaft;
  float bw=max(.0009,fwidth(at.y)*1.2),bs=.0009/bw,band=bs*(smoothstep(bw,.0,abs(at.y-.052))+smoothstep(bw,.0,abs(at.y-.0555)));
  worn=nn(vec3(sk*31.,2.))*.6+nn(vec3(sk*90.,5.))*.4;
  dust=smoothstep(-.035,-.078,hgt)*smoothstep(.30,.75,worn)*.55+.05*worn;
  // Where the leg lies on the horse all day the leather is polished.
  float inner=smoothstep(.17,.04,abs(at.x-(body.z<0.?.31:.69)))*smoothstep(.06,.16,hgt)*(1.-smoothstep(.36,.43,hgt));dust=mix(dust*1.3,0.,inner);
  shine_=inner;dust*=1.-.8*lacquer;turned=topped*smoothstep(.0835,.0825,at.y)*shaft;
  diffuseColor.rgb=mix(mix(tone0,tone1,turned)*(1.+.5*(tl.b-.5)*(1.-lacquer)),vec3(.20,.165,.125),dust*.55)*(1.-.4*faced)*(1.-.4*clamp(band,0.,1.));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.030)*(.4+.9*step(.5,fract(at.y/.0030))),teeth);
  relief_=-.0005*faced-.0004*band-.0006*teeth;
 `,'roughnessFactor+=.30*dust+.12*(tl.b-.5)+.10*(worn-.5)-.14*lacquer-.13*shine_;roughnessFactor=clamp(roughnessFactor,.12,.95);',`
  normal=relief(normal,-vViewPosition,relief_);normal=bend(normal,-vViewPosition,sk,(tl.xy*2.-1.)*.24*(1.-.9*lacquer));`,`
  reflectedLight.indirectSpecular*=.62;
  clearcoatSpecularDirect*=1.-dust;clearcoatSpecularIndirect*=(1.-dust)*.7;`)
}
// Thin leather. Seams, creases, the tucks on the back of the hand and the tab at the wrist lie
// in one drawn pattern (gloves.py). The rein in the hand goes with it: rubber on leather.
function supple(glove:T.Color,strap:T.Color,sheet:T.Texture){
 return stuff({rough:.74,sheen:.13,sheenRough:.55,sheenTone:pale(glove,.25)},{tile:{value:weave('leather')},sheet:{value:sheet},tone0:{value:glove},tone1:{value:strap}},'uniform sampler2D tile,sheet;uniform vec3 tone0,tone1;vec3 tl,cut_;',`
  cut_=vec3(.5);
  if(trim.a>.5){tl=texture2D(tile,at*16.).rgb;float edge=trim.r*.1,p_=max(fwidth(edge),1e-5),row_=smoothstep(.00035+p_,.0,abs(edge-.0021))*min(1.,.0008/p_),st=row_*smoothstep(.30,.42,abs(fract(at.x*330.)-.5));
   diffuseColor.rgb=tone1*(1.+.7*(tl.b-.5))*(1.-.35*row_)*(1.+.25*smoothstep(.0012,.0,edge));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.145,.125),.65*st);}
  else if(trim.a>.2){tl=texture2D(tile,at*9.).rgb;vec2 c_=fract(at/.0034+vec2(0.,.0))-.5;float near_=1.-smoothstep(.12,.45,fwidth(at.x)/.0034),knob=smoothstep(.42,.16,length(c_));diffuseColor.rgb=vec3(.050,.034,.026)*(.86-.30*near_*(1.-knob));}
  else{
   tl=texture2D(tile,at*7.).rgb;cut_=texture2D(sheet,at).rgb;
   // Goat leather is matt. Only where the rein and the fingertips rub is it polished.
   // Seams, folds and holes are darker than the leather, black leather greys where it rubs.
   float t_=cut_.b-.5,rub=max(0.,t_)*2.2;diffuseColor.rgb=tone0*(1.+.5*(tl.b-.5))*(1.+1.9*min(t_,0.))+(.010+.25*tone0)*rub;
  }
 `,'roughnessFactor+=.16*(tl.b-.5)-1.5*max(0.,cut_.b-.56)+.4*max(0.,.47-cut_.b);if(trim.a>.2&&trim.a<.5)roughnessFactor=.9;roughnessFactor=clamp(roughnessFactor,.42,.95);',`
  if(trim.a<.2)normal=bend(normal,-vViewPosition,at,(cut_.xy-.5)*2.4);normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*(trim.a<.2?.40*exp(-length(fwidth(at))*60.):.42));`)
}
function shell(tone:T.Color,panel:T.Color,cover:boolean,finish:string,which:number){
 const shiny=finish==='gloss',nap=finish==='velvet'
 return stuff({rough:cover?.5:shiny?.26:nap?.92:.50,coat:cover?0:shiny?.9:nap?.001:.16,coatRough:shiny?.09:.34,sheen:cover?.5:nap?.9:.12,sheenRough:.45,sheenTone:pale(tone,.3),key:String(cover)},{tone0:{value:tone},tone1:{value:panel},gems:{value:finish==='crystal'?1:0},grainy:{value:shiny?.12:1},steel_:{value:new T.Vector3(...([[.30,.29,.28],[.075,.076,.080],[.42,.36,.27],[.050,.044,.036],[.13,.13,.135],[.42,.42,.43]] as P3[])[which])}},'uniform vec3 tone0,tone1,steel_;uniform float gems,grainy;float relief_,gem_,worn_,nick_,metal_,strip_,floor_,mark_,dusty_,wire_;vec2 cut_;',`
  // What the piece is made of (dress.py): shell, strip of suede, floor of an intake, metal, our mark.
  float made_=trim.a<.5?trim.g:-1.;strip_=${cover?'0.':'step(.1,made_)*step(made_,.3)'};floor_=${cover?'0.':'step(.3,made_)*step(made_,.5)'};metal_=${cover?'0.':'step(.5,made_)*step(made_,.7)'};mark_=${cover?'0.':'step(.7,made_)'};
  float fine=nn(body*2600.),far_px=length(fwidth(body)),bear_=atan(at.y,at.x);
  // The strip is suede: a short nap that lies one way here and another way there, and is pale at a flat angle.
  float lie_=nn(body*vec3(70.,50.,110.)+5.)*.35+nn(body.zxy*vec3(260.,200.,320.))*.30+nn(body.yzx*900.)*.35,flat_=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
  diffuseColor.rgb=mix(tone0*(1.+grainy*(.22*fine-.11)),(tone1*1.15+.0045)*(.62+.76*lie_)*(1.+1.6*flat_*flat_*flat_),strip_);
  // Small cut stones set close together in the strip.
  gem_=0.;cut_=vec2(0.);
  if(gems>.5&&strip_>.5){vec2 g_=vec2(body.z,bear_*.11)/.0050;g_.x+=.5*mod(floor(g_.y),2.);vec2 f_=fract(g_)-.5;float r_=length(f_),fade_=exp(-length(fwidth(g_))*1.6);gem_=smoothstep(.46,.38,r_);float h_=hh(vec3(floor(g_),3.)),a_=floor((atan(f_.y,f_.x)+h_*6.)*1.2732)/1.2732;cut_=(vec2(cos(a_),sin(a_))*.75*step(.2,r_)+(vec2(h_,fract(h_*17.))-.5)*.35)*gem_*fade_;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.37,.40)*(.35+.9*h_),gem_);}
  // The intake: a net of six-cornered wire over a dark hollow. The wire stands off the hollow, so its shadow moves with the eye.
  wire_=0.;
  if(floor_>.5){vec2 g_=vec2(body.z,bear_*.11)/.0036,s_=vec2(1.,1.7320508),a_=mod(g_,s_)-.5*s_,b_=mod(g_-.5*s_,s_)-.5*s_,h_=abs(dot(a_,a_)<dot(b_,b_)?a_:b_);float p_=length(fwidth(g_)),e_=.5-max(h_.x,dot(h_,vec2(.5,.8660254)));wire_=smoothstep(.115+.5*p_,.075-.5*p_,e_);wire_=mix(wire_,.36,smoothstep(.35,1.1,p_));
   diffuseColor.rgb=mix(vec3(.0012),vec3(.030,.031,.033),wire_);}
  diffuseColor.rgb=mix(diffuseColor.rgb,steel_,metal_);
  // Our mark is a hoofprint: a crescent open below and the frog in it, enamel on metal.
  if(mark_>.5){vec2 m_=at;float p_=max(fwidth(m_.x),1e-4),r_=length(m_*vec2(1.05,.92)),hoof_=smoothstep(.13+p_,.13-p_,abs(r_-.46))*smoothstep(-.42-p_,-.42+p_,m_.y),frog_=smoothstep(p_,-p_,max(abs(m_.x)*1.9-.5*(.14-m_.y)-.02,abs(m_.y+.16)-.24)),edge_=smoothstep(.80-p_,.80+p_,length(m_*vec2(1.22,1.)));metal_=max(max(hoof_,frog_),edge_);diffuseColor.rgb=mix(tone1*.8+vec3(.004),steel_*1.5,metal_);}
  // The peak and the rim are bound: a welt, and a row of stitches beside it.
  float bound_=0.,stitch_=0.;
  if(trim.a>.5&&trim.g<.5){float e_=trim.r*.1,p_=max(fwidth(e_),1e-5);bound_=smoothstep(.0006+p_,.0,abs(e_-.0052))*min(1.,.0012/p_);stitch_=smoothstep(.00035+p_,.0001,abs(e_-.0036))*min(1.,.0008/p_)*smoothstep(.22,.34,abs(fract(at.x*310.)-.5));}
  // Months in the tack room: thumb marks, hairlines where it was put down, the dust of the last ring in the lee of the strip and on the back.
  worn_=smoothstep(.30,.85,.5*nn(body*vec3(23.,31.,27.)+7.)+.3*nn(body.yzx*61.)+.2*nn(body.zxy*170.));nick_=0.;
  for(int k_=0;k_<2;k_++){vec2 c_=(k_==0?vec2(body.z,body.y+.4*body.x):vec2(body.x,body.y-.3*body.z)+.37)*(k_==0?31.:47.),i_=floor(c_),f_=fract(c_)-.5;float h_=hh(vec3(i_,3.+float(k_))),a_=.7*(h_*9.7-floor(h_*9.7))+(k_==0?.4:2.2),l_=dot(f_,vec2(cos(a_),sin(a_))),t_=dot(f_,vec2(-sin(a_),cos(a_)))+.25*l_*l_;nick_=max(nick_,smoothstep(.008+fwidth(c_.x),.0,abs(t_))*step(.80,h_)*smoothstep(.46,.15,abs(l_))*min(1.,.012/max(fwidth(c_.x),1e-4)));}
  nick_*=1.-max(max(strip_,floor_),max(metal_,mark_));
  dusty_=${cover?'0.':'1.'}*(1.-floor_)*(1.-gem_)*(.35+.4*nn(body*vec3(31.,24.,37.)+3.)+.45*nn(body.zxy*310.))*(.30+.70*smoothstep(.02,-.10,body.x));
  diffuseColor.rgb*=(1.-.45*bound_)*(1.+.06*(worn_-.4));diffuseColor.rgb+=.020*nick_+vec3(.050,.049,.047)*stitch_+vec3(.030,.026,.020)*dusty_*(strip_>.5?.34:.24);
  relief_=-.0006*bound_+.0003*stitch_-.00005*nick_+.000022*grainy*fine*exp(-far_px*1600.)+.0009*wire_*floor_*exp(-far_px*700.)+.00022*lie_*strip_*exp(-far_px*500.);
 `,'roughnessFactor=mix(roughnessFactor,.94,strip_*(1.-gem_));roughnessFactor=mix(roughnessFactor,.40+.5*(1.-wire_),floor_);roughnessFactor=mix(roughnessFactor,.30,metal_);roughnessFactor+=(.10*(.5-worn_)-.10*nick_+.18*dusty_)*(1.-gems)*(1.-strip_)*(1.-metal_);roughnessFactor=mix(roughnessFactor,.08,gem_);',`metalnessFactor=metal_;normal=relief(normal,-vViewPosition,relief_);if(gem_>0.)normal=normalize(normal+vec3(cut_,0.));`,`
  // Only the shell is lacquered. Suede, wire and hollow swallow the light.
  clearcoatSpecularDirect*=1.-max(strip_*(1.-gem_),max(floor_,metal_));clearcoatSpecularIndirect*=1.-max(strip_*(1.-gem_),max(floor_,metal_));
  {float dull_=max(.9*strip_*(1.-gem_),.7*floor_*(1.-wire_));reflectedLight.directSpecular*=1.-dull_;reflectedLight.indirectSpecular*=1.-dull_;reflectedLight.indirectDiffuse*=1.-.6*floor_;reflectedLight.directDiffuse*=1.-.5*floor_;}`)
}
const pal:[number,number,number,number,number][]=[
 [.56,.55,.53,.22,1],[.40,.405,.42,.30,1],[.66,.47,.20,.25,1],[.60,.43,.17,.30,1],[.016,.015,.014,.72,0],[.012,.012,.013,.50,0],[.018,.018,.020,.95,0],[.020,.020,.022,.60,0],[.013,.013,.014,.38,0],[.80,.43,.018,.62,0]]
const studs:Record<string,[number,number,number,number,number]>={silver:[.56,.55,.53,.22,1],dark:[.014,.013,.013,.32,0]}
function hardware(xc:boolean,buttons:string){
 const palette=pal.map((p,i)=>i===3&&studs[buttons]||p)
 return stuff({rough:.4,key:String(xc)},{pal:{value:palette.map(p=>new T.Vector4(p[0],p[1],p[2],p[3]))},metal:{value:palette.map(p=>p[4])}},'uniform vec4 pal[10];uniform float metal[10];int pick_;',
  'pick_=int(trim.a*16.);'+(xc?'if(pick_==3||pick_==2||pick_>6&&pick_<9&&body.y>.045)discard;':'')+`diffuseColor.rgb=pal[pick_].rgb;
  // Buttons: four holes with thread in them, or a rim and a horseshoe struck in metal.
  // The intake in front: bars of a fine grille over a dark hollow.
  if(pick_==7){vec2 g_=vec2(at.x+at.y*.577,at.y*1.155)/.0021,f_=abs(fract(g_)-.5);float p_=fwidth(g_.y),bar=smoothstep(.30-p_*.5,.36+p_,max(f_.x,f_.y));diffuseColor.rgb=mix(vec3(.0016),vec3(.032,.032,.034),mix(bar,.40,smoothstep(.4,1.3,p_)));}
  if(pick_==3){float r_=length(at),p_=max(fwidth(at.x),1e-4),in_=step(r_,.80);
   if(metal[pick_]<.5){vec2 h_=abs(at)-.19;diffuseColor.rgb*=1.-.8*in_*smoothstep(.10+p_,.10-p_,length(h_));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.085,.08),in_*smoothstep(.055+p_,.055-p_,abs(abs(at.y)-.19))*step(abs(at.x),.20));}
   else{float a_=atan(at.x,at.y),shoe=smoothstep(.10+p_,.10-p_,abs(length(at*vec2(1.12,1.))-.42))*step(abs(a_),2.55);diffuseColor.rgb*=1.-.42*in_*shoe-.45*smoothstep(.05+p_,.0,abs(r_-.72));}}`,'roughnessFactor=pal[pick_].a;','metalnessFactor=metal[pick_];')
}
function crested(team:string){
 const map=canvasTexture(192,128,c=>{c.scale(3.2,3.2);flag(c,team)})
 return stuff({rough:.8,done:()=>map.dispose()},{map:{value:map}},'uniform sampler2D map;','diffuseColor.rgb=texture2D(map,at).rgb;')
}

const V=(p:P3)=>new T.Vector3(...p),one=new T.Vector3(1,1,1)
export type Limb={thigh:T.Object3D,shin:T.Object3D,shoe:T.Object3D,arm:T.Object3D,sleeve:T.Object3D,hand:T.Object3D,wrist:T.Vector3}
// What belongs to a head and not to a wardrobe: 0 no beard, 1 shaved this morning; and the colour of a full one.
const beards:{shaved:number,full?:P3}[]=[{shaved:0},{shaved:1},{shaved:0},{shaved:0,full:[.215,.180,.138]},{shaved:0},{shaved:.95}]
export function rider(asked:number,mode:number,low:boolean,given:Rider){
 // Nobody waits in the ring for a rival who is still on the way: until then somebody else rides in his clothes.
 const own_=kitOf(asked),kit=own_?{...given,...own_}:given,which=assets[asked]?asked:standIn(asked);if(which!==asked)loadRider(asked).catch(()=>{waiting[asked]=undefined})
 const {fit,bones:own,parts,room,skin,suit,moves,hands,sheet,cut:tailed}=assets[which]!,names=tailed?[...own,...['L','R'].flatMap(s=>Array.from({length:JOINTS},(_,i)=>'Tail'+s+(i+1)))]:own,root=new T.Group();root.name='Rider'
 const bones=names.map(n=>{const b=new T.Bone();b.name=n;b.matrixAutoUpdate=false;root.add(b);return b})
 const at=Object.fromEntries(names.map((n,i)=>[n,bones[i]])) as Record<string,T.Bone>
 const skeleton=new T.Skeleton(bones,names.map(()=>new T.Matrix4()))
 const xc=mode===2,dressage=mode===1
 const rgb=(h:number)=>new T.Color(h)
 const [hairTone,tip]=(hairs[kit.hair]??hairs.brown).map(rgb),ink=(h:string)=>new T.Color(h)
 // A tailcoat is dark whatever the colours of the yard.
 const coat=ink(kit.jacket)
 if(dressage){const l=Math.max(coat.r,coat.g,coat.b);coat.lerp(rgb(0x0c0d12),.45).multiplyScalar(Math.min(1,.030/Math.max(.001,l)))}
 const silk=ink(kit.silk),collar=dressage?coat.clone().multiplyScalar(.6):ink(kit.collar).multiplyScalar(.58),fair=hairTone.r+hairTone.g>.12
 const shirt=xc?silk.clone().multiplyScalar(1.15):new T.Color(.80,.80,.785),gloss=fair?.55:kit.hair==='black'?.4:.8
 const stir={value:new T.Vector4()},tone=fleshOf(kit.skin),sight=eyeState(),felt=still()
 // Skin, eyes and hair are living things with a light of their own.
 const alive:Record<string,()=>T.Material>={
  skin:()=>skinMaterial({maps:skin,tone,shirt,roots:fair?.35:1,beard:beards[which].shaved,full:beards[which].full,drawn:low,moves,felt}),eye:()=>eyeMaterial({iris:irises[which],lids:[fit.lidsL,fit.lidsR],globe:fit.globe,brim:fit.brim,skin:tone,state:sight}),
  strand:()=>strandMaterial(hairTone.clone().multiplyScalar(fair?.45:.85),tip.clone().multiplyScalar(fair?.6:.9),low,moves,felt,stir),
  hair:()=>hairMaterial({root:hairTone,tip,solid:true,scalp:true,gloss}),
  locks:()=>hairMaterial({root:hairTone,tip,fine:!low,gloss})
 }
 // Everything else is worn, and is one draw.
 const wears:[Piece,()=>Stuff][]=[
  ['wool',()=>worsted(xc?silk:coat,fit,fit.front,xc?1:0,kit.piping==='piped'?ink(kit.pipe):undefined,dressage)],...(dressage&&tailed?[['tails',()=>tailcloth(coat)]]:[]) as [Piece,()=>Stuff][],['linen',()=>linen(shirt,!xc)],['twill',()=>stretch(ink(dressage?'#e2e0da':kit.breeches),which===4?fit:undefined)],
  ['hide',()=>supple(dressage?new T.Color(.72,.72,.70):ink(kit.gloves),rgb(0x15110f),sheet)],
  ...(xc?[['vest',()=>foam(ink(kit.vest),silk.clone(),kit.number)]]:[['collar',()=>facing(collar)],['badge',()=>crested(kit.team)]]) as [Piece,()=>Stuff][],
  ['boot',()=>polished(ink(kit.boot).multiplyScalar(.8),dressage?'plain':kit.legwear)],
  ['shell',()=>xc?shell(silk.clone(),silk.clone(),true,'silk',which):shell(ink(kit.shell),ink(kit.panel),false,kit.helmet,which)],['hard',()=>hardware(xc,kit.buttons)]]
 const bare={value:0},sleeve={bare_:bare,arm_:{value:[fit.elbowL,fit.elbowR,fit.shoulderL,fit.shoulderR,fit.wristL,fit.wristR].map(V)},fore_:{value:new T.Vector2(names.indexOf('ForeL'),names.indexOf('ForeR'))}},jaw={value:new T.Vector4()},open={value:new T.Vector2(SOFT,SOFT)},cloth=drape(),cut=suitMesh(suit,wears.map(w=>w[0]),suitMaterial([...wears.map(([n,f])=>[n,f()] as [Piece,Stuff]),['hair',hairFromAfar(hairTone,tip)]],bumpOf,jaw,hands,open,cloth,sleeve),low,()=>cloth.stood.value.x>.5)
 cut.name='Rider suit';cut.userData.bare=bare;Object.assign(cut.userData,{jaw,open,hands,sleeve});jaw.value.set(...fit.face,0);cut.bind(skeleton,new T.Matrix4());cut.frustumCulled=false;cut.castShadow=cut.receiveShadow=true;root.add(cut)
 for(const [name,make] of Object.entries(alive)){
  const single=name==='hair'||name==='locks'||name==='strand'
  if(single&&low)continue
  const m=new T.SkinnedMesh(parts.get(name)!.geometry,make());m.name='Rider '+name;m.bind(skeleton,new T.Matrix4());m.frustumCulled=false
  // The suit throws the shadow of the whole rider.
  m.castShadow=false;m.receiveShadow=true;if(single)nearOnly(m);root.add(m)
 }
 // Frames of the pose in which the clothes were made.
 const q=new T.Quaternion(),e=new T.Euler(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),t=new T.Vector3()
 const basis=(o:T.Vector3,d:T.Vector3,n:T.Vector3,out=new T.Matrix4())=>{
  y.copy(d).normalize();z.copy(n).addScaledVector(y,-n.dot(y)).normalize();x.crossVectors(y,z)
  return out.makeBasis(x,y,z).setPosition(o)
 }
 const placed=(p:T.Vector3,ex:number,ey:number,ez:number)=>new T.Matrix4().compose(p,q.setFromEuler(e.set(ex,ey,ez)),one)
 const trunk0=placed(new T.Vector3(),0,0,fit.fold).invert(),head0=placed(V(fit.face),0,0,fit.nod).invert()
 const local=(p:P3)=>V(p).applyMatrix4(trunk0)
 const shoulder=local(fit.shoulderR),face=local(fit.face),nape=local(fit.neck),neck=V(fit.neck),skull=V(fit.skull)
 const arms=['L','R'].map((S,i)=>{
  const k=i?1:-1,g=(n:string)=>V((fit as unknown as Record<string,P3>)[n+S])
  const sh=g('shoulder'),el=g('elbow'),wr=g('wrist'),hp=g('hip_'),kn=g('knee'),an=g('ankle')
  const na=new T.Vector3().crossVectors(el.clone().sub(sh),wr.clone().sub(sh)),nl=new T.Vector3().crossVectors(kn.clone().sub(hp),an.clone().sub(hp))
  if(nl.z<0)nl.negate()
  // The rein of the bridle ends between ring and little finger, where the piece begins that the glove holds.
  const hand=placed(g('gap').add(V([.003,.0,0])),0,-.073*k,fit.pitch).invert()
  return {k,S,sh,el,wr,hp,kn,an,hand,wristAt:wr.clone().applyMatrix4(hand),turn:na.clone(),
   arm:basis(sh,el.clone().sub(sh),na).invert(),fore:basis(el,wr.clone().sub(el),na).invert(),
   thigh:basis(hp,kn.clone().sub(hp),nl).invert(),shin:basis(kn,an.clone().sub(kn),nl).invert(),
   foot:placed(an,0,-k*.16,.12).invert(),iron:new T.Matrix4().makeTranslation(V((fit as unknown as Record<string,P3>)['eye'+S]).negate()).multiply(placed(an,0,-k*.16,.12).invert()),eye:g('eye_'),flip:nl}
 })
 const sockets=arms.map(a=>local((fit as unknown as Record<string,P3>)['shoulder'+a.S]))
 const A=new T.Matrix4(),B=new T.Matrix4(),pq=new T.Quaternion(),rq=new T.Quaternion(),ps=new T.Vector3(),n=new T.Vector3(),n2=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3()
 const rot=(m:T.Matrix4,out:T.Quaternion)=>{m.decompose(ps,out,t);return out}
 // Halfway between two bones about the joint they share, so bends stay full.
 const half=(out:T.Matrix4,a:T.Matrix4,b:T.Matrix4,bind:T.Vector3,now:T.Vector3,w=.5)=>{
  rot(a,pq);rot(b,rq);pq.slerp(rq,w);u.copy(bind).applyQuaternion(pq)
  out.makeRotationFromQuaternion(pq).setPosition(v.copy(now).sub(u))
 }
 const set=(b:T.Bone,m:T.Matrix4)=>{b.matrix.copy(m);b.matrixWorldNeedsUpdate=true}
 function wristOf(hand:T.Object3D,side:number,out:T.Vector3){return out.copy(arms[side].wristAt).applyQuaternion(hand.quaternion).add(hand.position)}
 // Where the eyes point and how far the lids have come down.
 function look(crown:T.Matrix4,life:{gaze:number,raise:number,close:number}){
  sight.turn.value.setFromMatrix4(A.makeRotationFromEuler(e.set(0,-life.gaze,life.raise)));sight.shut.value=life.close*.92+life.raise*.3-.40*wide
  arms.forEach(({S,eye:centre})=>{
   A.makeRotationFromEuler(e.set(0,-life.gaze,life.raise));n.copy(centre).applyMatrix4(A);A.setPosition(n2.copy(centre).sub(n));set(at['Eye'+S],B.multiplyMatrices(crown,A))
   A.makeRotationZ(-life.close*.92-life.raise*.3);n.copy(centre).applyMatrix4(A);A.setPosition(n2.copy(centre).sub(n));set(at['Lid'+S],B.multiplyMatrices(crown,A))
  })
 }
 // How much of each movement in web/people/face-shapes.ts the face shows.
 let wide=0
 function feel(f:Partial<Record<Shape,number>>){wide=f.wide??0;cut.userData.jaw.value.w=f.jaw??0;shapes.forEach((n,i)=>felt.value[i>>2].setComponent(i&3,f[n]??0))}
 // The fist round the rein: 0 the fingers open as when one gives it, .5 the soft fist of every
 // stride, 1 closed hard. And the hand that lets go of it altogether and lies flat, 0 to 1.
 const fist=[.5,.5],straight=[0,0],held=(side:number)=>{open.value.setComponent(side,stateOf(fist[side],straight[side]))}
 const grip=(side:number,closed:number)=>{fist[side]=closed;held(side)},spread=(side:number,much:number)=>{straight[side]=much;held(side)}
 // An iron without a boot in it: where its eye is and how it is turned. Undefined puts it
 // back on the boot.
 const irons:(T.Matrix4|undefined)[]=[undefined,undefined]
 function iron(side:number,m?:T.Matrix4){irons[side]=m}
 function drive(torso:T.Object3D,lumbar:T.Matrix4,thoracic:T.Matrix4,head:T.Object3D,limbs:Limb[],life:{gaze:number,raise:number,close:number,swing:number,rise?:readonly [number,number],vents?:readonly [number,number,number,number],stir?:readonly [number,number,number,number],tails?:Flying,stood?:number},loose=false){
  torso.updateMatrix();head.updateMatrix()
  A.multiplyMatrices(torso.matrix,trunk0);set(at.Pelvis,A)
  const pelvis=at.Pelvis.matrix
  A.multiplyMatrices(torso.matrix,lumbar).multiply(trunk0);set(at.Lumbar,A)
  A.multiplyMatrices(torso.matrix,thoracic).multiply(trunk0);set(at.Thorax,A)
  const chest=at.Thorax.matrix,e_=thoracic.elements
  // What the coat has to do: read from the back and the arms as they are, so it holds in a fall too.
  cloth.strain.value.set(-Math.atan2(e_[8],e_[10]),Math.asin(Math.max(-1,Math.min(1,-e_[9]))),Math.asin(Math.max(-1,Math.min(1,e_[1]))),0)
  limbs.forEach((l,i)=>{n.copy(l.sleeve.position).sub(l.arm.position).normalize();u.setFromMatrixColumn(chest,0).normalize();cloth.arms.value.setComponent(i,Math.max(0,Math.min(1,.5+.9*n.dot(u))))})
  cloth.flap.value.set(...life.vents??[.25,.25,0,0] as [number,number,number,number])
  cloth.stood.value.set(life.stood??0,fit.fold,which===4?1:0)
  stir.value.set(...life.stir??[0,0,0,0] as [number,number,number,number])
  A.multiplyMatrices(head.matrix,head0);set(at.Head,A)
  const crown=at.Head.matrix
  // The neck shares the turn and any small gap between collar and skull.
  const low_=neck.clone().applyMatrix4(chest),high=skull.clone().applyMatrix4(crown)
  half(at.Neck.matrix,chest,crown,neck,low_,.5)
  n.copy(skull).applyMatrix4(at.Neck.matrix);n2.copy(high).sub(n).multiplyScalar(.5)
  at.Neck.matrix.elements[12]+=n2.x;at.Neck.matrix.elements[13]+=n2.y;at.Neck.matrix.elements[14]+=n2.z;at.Neck.matrixWorldNeedsUpdate=true
  limbs.forEach((l,i)=>{
   const a=arms[i],S=a.S,sh=l.arm.position,el=l.sleeve.position,wr=l.wrist
   A.copy(chest);n.copy(a.sh).applyMatrix4(chest);n2.copy(sh).sub(n);A.elements[12]+=n2.x;A.elements[13]+=n2.y;A.elements[14]+=n2.z;set(at['Clav'+S],A)
   n.crossVectors(n2.copy(el).sub(sh),u.copy(wr).sub(sh))
   if(n.lengthSq()<1e-9)n.copy(a.turn)
   basis(sh,n2,n,B).multiply(a.arm);set(at['Arm'+S],B)
   basis(el,u.copy(wr).sub(el),n,B).multiply(a.fore);set(at['Fore'+S],B)
   half(at['Elbow'+S].matrix,at['Arm'+S].matrix,at['Fore'+S].matrix,a.el,el);at['Elbow'+S].matrixWorldNeedsUpdate=true
   l.hand.updateMatrix();A.multiplyMatrices(l.hand.matrix,a.hand);set(at['Hand'+S],A)
   n.copy(a.turn).transformDirection(at['Hand'+S].matrix);basis(el,u.copy(wr).sub(el),n,B).multiply(a.fore)
   set(at['Twist'+S],B)
   const hp=l.thigh.position,kn=l.shin.position,an=l.shoe.position
   n.crossVectors(n2.copy(kn).sub(hp),u.copy(an).sub(hp));if((loose?n.dot(z.setFromMatrixColumn(pelvis,2)):n.z)<0)n.negate()
   basis(hp,n2,n,B).multiply(a.thigh);set(at['Thigh'+S],B)
   basis(kn,u.copy(an).sub(kn),n,B).multiply(a.shin);set(at['Shin'+S],B)
   half(at['Knee'+S].matrix,at['Thigh'+S].matrix,at['Shin'+S].matrix,a.kn,kn);at['Knee'+S].matrixWorldNeedsUpdate=true
   half(at['Hip'+S].matrix,pelvis,at['Thigh'+S].matrix,a.hp,hp);at['Hip'+S].matrixWorldNeedsUpdate=true
   l.shoe.updateMatrix();A.multiplyMatrices(l.shoe.matrix,a.foot);set(at['Foot'+S],A);set(at['Iron'+S],irons[i]?B.multiplyMatrices(irons[i]!,a.iron):A)
   // The skirts of the coat swing from the small of the back.
   // When he folds the cloth runs up over the seat and is drawn together there: rise, left and right.
   {const up=life.rise?.[i]??0;A.makeRotationZ(life.swing*(1+.12*a.k)).setPosition(0,0,0);if(up)A.multiply(B.makeScale(1+.05*up,1-up,1+.10*up))}n.set(-.07,.09,0);n2.copy(n).applyMatrix4(A);A.setPosition(n.sub(n2));set(at['Tail'+S],B.multiplyMatrices(pelvis,A))
  })
  if(dressage&&tailed)layTails(tailed,bones,own.length,life.tails??{lift:[0,0],wind:0,swing:0,beat:0})
  look(crown,life)
 }
 return {root,fit,room,drive,iron,look,feel,spread,grip,wristOf,face,nape,shoulder,sockets,skeleton,eyelet:[V(fit.eyeL),V(fit.eyeR)]}
}

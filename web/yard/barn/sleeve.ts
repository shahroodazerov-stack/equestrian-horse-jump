// The sleeve on your own arm: wool pushed up to below the elbow, or a quilted
// jacket down to the wrist when it is cold. It lies round two bones. The folds
// are those of a cloth that was laid on such an arm and came to rest there.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {dress} from '../../tack'
import {weave} from '../../cloth'
import {ownLight} from '../../people/hand-own-skin'

export type Cloth='wool'|'quilt'
const {PI,sin,cos,exp,max,min}=Math
// How far one angle is from another, the short way round.
const near=(a:number,b:number)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d}
const soft=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
const kept=new Map<Cloth,T.Material>()
const hash=`float hk_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float hn_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hk_(i),hk_(i+vec2(1,0)),f.x),mix(hk_(i+vec2(0,1)),hk_(i+vec2(1,1)),f.x),f.y);}`
// The lamps that shine on your own hands (hand-own-skin.ts) shine on the cloth over them too.
const by_={at_ho:ownLight.at,lit_ho:ownLight.lit,eye_ho:ownLight.eye},byPars='uniform vec3 at_ho[2],lit_ho[2],eye_ho;',lit_=`
    for(int k=0;k<2;k++){vec3 l_=normalize((viewMatrix*vec4(at_ho[k],0.)).xyz);float d_=dot(normal,l_);reflectedLight.directDiffuse+=lit_ho[k]*RECIPROCAL_PI*diffuseColor.rgb*max(0.,(d_+.12)/1.12)*(.35+.65*open_);
     // The nap of the cloth catches it along the outline.
     reflectedLight.directDiffuse+=lit_ho[k]*.010*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.)*max(0.,d_+.25)*open_;}
    reflectedLight.directDiffuse*=eye_ho;reflectedLight.indirectDiffuse*=eye_ho;reflectedLight.directSpecular*=eye_ho;reflectedLight.indirectSpecular*=eye_ho;`
// What has come out of his coat lies on the cuff first. 0 is a clean jumper, 1 a morning of work.
export const soiled={value:0}
function wool(){
 // Stitch by stitch: columns of small Vs, each half of a V a strand of its own
 // that is twisted of finer ones. The hem is ribbed. Single hairs stand off it.
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.97,sheen:1,sheenRoughness:.55,sheenColor:new T.Color(.055,.060,.066)})
 return dress(m,'yard-wool',{tile:{value:weave('wool')},soiled_:soiled,...by_},`${byPars}uniform float soiled_;uniform sampler2D tile;vec2 lean_;${hash}`,`
  float cuff_=smoothstep(.040,.037,at.y);vec2 k_=at/vec2(.0060,.0048);float c_=fract(k_.x)-.5,row_=k_.y-abs(c_)*1.35,s_=fract(row_)-.5,d_=clamp((abs(c_)-.25)*4.,-1.,1.);
  float see_=1.-smoothstep(.40,1.05,max(length(fwidth(k_)),0.));
  float high_=sqrt(max(0.,1.-.85*d_*d_))*(1.-1.5*s_*s_),one_=hk_(vec2(floor(k_.x)*2.+step(0.,c_),floor(row_)));
  float ply_=.5+.5*sin((k_.y*2.+sign(c_)*k_.x*3.1)*9.5),rub_=hn_(at*vec2(46.,31.))*.6+hn_(at*vec2(130.,90.))*.4;
  float rib_=.5+.5*sin(at.x*2094.4/2.);high_=mix(high_,.25+.75*rib_*(.75+.25*high_),cuff_);
  lean_=see_*mix(vec2(sign(c_)*d_*.95,s_*1.5),vec2(-cos(at.x*1047.2)*1.1,s_*.5),cuff_);
  // Yarn of several dyes, lighter where the elbow and the hem are worn.
  vec3 dye_=mix(vec3(.040,.047,.056),vec3(.082,.090,.098),one_*.50+.40*rub_);dye_=mix(dye_,vec3(.17,.165,.155),.16*step(.93,hk_(floor(at*vec2(900.,420.)))));
  dye_*=1.+.35*trim.a;
  diffuseColor.rgb=dye_*mix(.74,(.20+.95*high_)*(.86+.22*ply_),see_)*mix(.20,1.16,smoothstep(.08,.92,trim.b));
  // Dust lies on the ribs and between the stitches, thick at the hem and lost towards the elbow.
  {float far_=smoothstep(.13,.0,at.y),d_=soiled_*(.18*far_+far_*far_)*smoothstep(.18,.92,.6*hn_(at*vec2(38.,47.))+.4*hn_(at*vec2(150.,120.)))*1.25*mix(1.,.45+.8*high_,see_);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.205,.168,.128),clamp(d_*.85,0.,.70));}
 `,'','normal=bend(normal,-vViewPosition,at,lean_*.80);',lit_)
}
function quilt(){
 // Brushed cotton stitched in diamonds over thin wadding. It lies soft and flat, creases a little along the seams, and does not shine.
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.90,specularIntensity:.38,sheen:.5,sheenRoughness:.7,sheenColor:new T.Color(.05,.05,.045)})
 return dress(m,'yard-quilt',{tile:{value:weave('twill')},...by_},`${byPars}uniform sampler2D tile;vec2 lean_;float seam_;${hash}`,`
  // The cuff is knitted: ribs that hold the sleeve where it was pushed to.
  float hem_=smoothstep(.42,.58,trim.g);vec2 q_=vec2(at.x+at.y,at.x-at.y)/.066;vec2 f_=abs(fract(q_)-.5);float near_=.5-max(f_.x,f_.y);
  float w_=max(length(fwidth(q_)),1e-4);seam_=smoothstep(.030+w_,.004,near_)*(1.-hem_);
  vec2 along_=vec2(f_.x>f_.y?q_.y:q_.x)*13.;float thread_=smoothstep(.017+w_*.6,.004,near_)*smoothstep(.30,.42,fract(along_.x))*smoothstep(1.,.90,fract(along_.x))*(1.-hem_);
  float worn_=hn_(at*vec2(30.,21.))*.6+hn_(at*vec2(110.,85.))*.4,see_=1.-smoothstep(.2,.8,length(fwidth(at*900.)));
  vec3 t_=texture2D(tile,at*9.).rgb;lean_=(t_.xy*2.-1.)*.55;
  vec2 puck_=vec2(hn_(at*vec2(260.,260.))-.5,hn_(at*vec2(260.,260.)+7.)-.5)*smoothstep(.20,.02,near_)*(1.-hem_);lean_+=puck_*.55*see_;
  // The wadding falls away to the seam on both sides, and the thread draws short creases into the cloth that run out from it.
  vec2 own_=sign(fract(q_)-.5)*(f_.x>f_.y?vec2(1.,0.):vec2(0.,1.)),across_=vec2(own_.x+own_.y,own_.x-own_.y)*.7071,by2_=vec2(-across_.y,across_.x);
  float draw_=hn_(vec2(along_.x*.9,floor(near_*3.)+3.)),crease_=sin(along_.x*3.1416+5.*draw_)*smoothstep(.21+.10*draw_,.02,near_);
  lean_+=(across_*.80*smoothstep(.16,.012,near_)+by2_*.34*crease_)*(1.-hem_)*(1.-smoothstep(.02,.10,w_));
  float rib_=.5+.5*cos(at.x*1751.7),ribs_=1.-smoothstep(.25,.7,fwidth(at.x*278.8));lean_=mix(lean_,vec2(sin(at.x*1751.7)*1.05*ribs_,.18*sin(at.y*2600.)*see_),hem_);
  diffuseColor.rgb=mix(vec3(.036,.047,.047),vec3(.062,.074,.068),worn_)*(1.-.72*seam_)*(1.-.16*max(0.,crease_))*(.9+.2*t_.b);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.118,.100),thread_*.75);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.034,.038,.038)*(.8+.4*worn_)*(.42+.80*mix(.6,rib_,ribs_)),hem_);diffuseColor.rgb*=(1.+.5*trim.a)*mix(.38,1.10,smoothstep(.08,.92,trim.b));
 `,'roughnessFactor+=.16*(worn_-.5)-.10*trim.a;','normal=bend(normal,-vViewPosition,at,lean_);',lit_)
}
let downy:T.Material|undefined
const down=()=>downy??=new T.MeshStandardMaterial({color:new T.Color(.085,.092,.100),roughness:1,transparent:true,opacity:.22,depthWrite:false})
const material=(k:Cloth)=>{let m=kept.get(k);if(!m){m=k==='wool'?wool():quilt();kept.set(k,m)}return m}

// The hem is turned in: from inside the sleeve round the edge to the outside. How far
// along the arm and how far from the outer side.
const lip=[[.055,-.0130],[.0022,-.0066],[-.0014,-.0034]] as const
export const bones={upper:.295,fore:.245}
// How the cloth lies. tools/assets/yard/sleeve-folds.mjs has put a tube of cloth on an arm and bent
// the elbow: for four bends it says of every point how far along, towards the crook of the elbow
// and to the side of the middle line it lies, and how much light gets there. In between one goes over
// into the other, so the folds move as the arm does.
const net={rows:128,ring:64,bends:[0,40,80,112]},long={wool:.534,quilt:.588},bareOf={wool:.44,quilt:.035}
type Laid={mean:Float32Array,at:Float32Array[]}
let laid:Partial<Record<Cloth,Laid>>={},asked:Promise<void>|undefined
export function readFolds(b:ArrayBuffer){
 const all=new Int16Array(b),n=4*(net.rows+1)*net.ring,one=net.rows+1+n*net.bends.length;if(all.length!==2*one)throw Error('Not the folds of a sleeve')
 const read=(from:number):Laid=>({mean:Float32Array.from(all.subarray(from,from+net.rows+1),x=>x/1e4),at:net.bends.map((_,e)=>Float32Array.from(all.subarray(from+net.rows+1+e*n,from+net.rows+1+(e+1)*n),(x,i)=>i%4<3?x/1e5:x/255))})
 laid={wool:worn_(read(0)),quilt:read(one)};return laid as Record<Cloth,Laid>
}
// The cloth that was laid on the arm knows nothing of what a jumper has been through. Its folds ran round
// him in rings from one side to the other, side by side, and the upper arm was as smooth as a ball. Wool that
// is worn every day breaks: a fold is high in one place and lost a hand's breadth farther on, and over the
// arm there are short ones, bent like a sickle, that lean this way and that, and some that fork.
const grain=(()=>{const d=rand(613),t=Float32Array.from({length:4096},d),at=(x:number,y:number,z:number)=>t[(x*73+y*179+z*283)&4095];return (x:number,y:number,z:number)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=soft(x-i),g=soft(y-j),h=soft(z-k),l=(a:number,b:number)=>mix(at(i,j+a,k+b),at(i+1,j+a,k+b),f);return mix(mix(l(0,0),l(1,0),g),mix(l(0,1),l(1,1),g),h)}})()
type Sickle={h:number,a:number,lean:number,long:number,wide:number,high:number,bow:number}
const sickles=(()=>{
 const d=rand(2207),out:Sickle[]=[]
 // From a hand's breadth under the elbow to the shoulder. No two that lie near each other lean alike.
 for(let i=0;i<34;i++){
  const h=.085+.36*((i+.15+.7*d())/34),a=(i*2.399+.5*(d()-.5))%(2*PI),lean=(i%2?1:-1)*(.25+.65*d())+(i%5===0?.5:0),one={h,a,lean,long:.032+.040*d(),wide:.0074+.0064*d(),high:.0036+.0050*d(),bow:(d()-.5)*16}
  out.push(one);if(i%3===0)out.push({...one,h:h+.010,a:a+.24,lean:lean+(d()<.5?-.8:.8),long:one.long*.6,wide:one.wide*.85,high:one.high*.75})
 }
 // Over the point of the elbow the wool is drawn when the arm is bent, and from there it goes up round the upper
 // arm in long folds that lean away to both sides. That is the piece of the sleeve one has next to one's own eye.
 for(const [h,a,lean,long,high] of [[.186,.18,.95,.060,.0062],[.202,-.62,-.80,.056,.0068],[.222,.88,.62,.050,.0058],[.236,-.10,1.15,.046,.0050],[.254,.42,-.70,.060,.0066],[.272,-.80,.52,.054,.0060],[.292,.05,.85,.058,.0056],[.314,.78,-.60,.052,.0062],[.334,-.38,-.95,.060,.0060]])out.push({h,a:PI+a,lean,long,wide:.0088,high,bow:lean>0?7:-7})
 return out
})()
function worn_(q:Laid):Laid{
 const {rows,ring}=net,near_=9
 return {mean:q.mean,at:q.at.map((f,e)=>{
  const out=f.slice(),far=new Float32Array((rows+1)*ring),much=[.75,.9,1,1.1][e]
  for(let i=0;i<=rows;i++)for(let j=0;j<ring;j++){const k=4*(i*ring+j);far[i*ring+j]=Math.hypot(f[k+1],f[k+2])}
  for(let i=0;i<=rows;i++){
   const h=q.mean[i],on=soft((h-.045)/.035);if(on<=0)continue
   const close=sickles.filter(s=>Math.abs(h-s.h)<s.long+5*s.wide)
   for(let j=0;j<ring;j++){
    const a=j/ring*2*PI,k=4*(i*ring+j);let r=0,o=0,n=0;for(let b=-near_;b<=near_;b++){const u=Math.min(rows,max(0,i+b)),w=1-Math.abs(b)/(near_+1);r+=far[u*ring+j]*w;o+=f[4*(u*ring+j)+3]*w;n+=w}
    r/=n;o/=n;const own=far[i*ring+j],keeps=mix(1,mix(.06,1.14,soft((grain(h/.060+3,2.1*cos(a)+5,2.1*sin(a)+5)-.33)/.32)),on)
    let x=0;for(const s of close){
     const u=h-s.h,v=near(a,s.a)*.054,c=cos(s.lean),t=sin(s.lean),along=v*c-u*t,l=along/s.long;if(l*l>=1)continue
     const across=u*c+v*t-s.bow*along*along,p=across/s.wide;if(p<-4||p>5)continue
     // Steep on the side to which it hangs, and a hollow under it.
     x+=s.high*(1-l*l)**1.5*(exp(-p*p*(p>0?1.6:.7))-.42*exp(-((p-1.9)**2)))}
    // The point of the elbow draws the wool tight when it is bent.
    const crumbs=.0042*(grain(h/.021+11,3.1*cos(a)+9,3.1*sin(a)+4)-.5)*soft((h-.15)/.05),tight=1-.62*[0,.35,.8,1][e]*exp(-(((h-.137)/.028)**2))*exp(-((near(a,PI)/.8)**2)),rises=(x*much+crumbs)*on*tight,to=r+(own-r)*keeps+rises,g=to/max(1e-5,own)
    out[k+1]*=g;out[k+2]*=g;out[k+3]=clip(mix(f[k+3],o+(f[k+3]-o)*keeps,on)-max(0,r-to)*on*48)
   }
  }
  return out
 })}
}
export const loadFolds=()=>asked??=fetch('./stable/sleeve.bin').then(r=>{if(!r.ok)throw Error('No folds');return r.arrayBuffer()}).then(b=>{readFolds(b)}).catch(()=>{asked=undefined})
if(typeof document!=='undefined')void loadFolds()
// Until the folds are there the cloth is a plain tube.
const plain=(cloth:Cloth):Laid=>{
 const all=bones.fore*(1-bareOf[cloth])+bones.upper,mean=Float32Array.from({length:net.rows+1},(_,i)=>all*i/net.rows),f=new Float32Array(4*(net.rows+1)*net.ring)
 for(let i=0;i<=net.rows;i++)for(let j=0;j<net.ring;j++){const a=j/net.ring*2*PI,k=4*(i*net.ring+j),r=mix(.043,.058,soft((mean[i]-.03)/.06));f[k+1]=r*cos(a);f[k+2]=r*sin(a);f[k+3]=.9}
 return {mean,at:net.bends.map(()=>f)}
}
export type Sleeve=ReturnType<typeof sleeve>
// `up` is how far the sleeve is pushed up, as a part of the forearm that is bare. Whoever says nothing wears it as it falls.
export function sleeve(cloth:Cloth='wool',few=false,side:1|-1=1,up=0){
 // Bare from the wrist to here, as a part of the forearm. A sleeve that is pushed up begins farther up on the net.
 const bare=max(up,bareOf[cloth]),lower=bones.fore*(1-bare),bend=.040,thin=few?2:1,ring=net.ring/thin,begin=2*Math.round(bones.fore*(bare-bareOf[cloth])/long[cloth]*net.rows/2),cloths=(net.rows-begin)/thin,hem=3,over=few?26:96,rows=hem+cloths+over,whole=lower+bones.upper
 const n=(rows+1)*(ring+1),P3=new Float32Array(3*n),N3=new Float32Array(3*n),C4=new Float32Array(4*n),pos=new T.BufferAttribute(P3,3).setUsage(T.DynamicDrawUsage),nor=new T.BufferAttribute(N3,3).setUsage(T.DynamicDrawUsage),col=new T.BufferAttribute(C4,4).setUsage(T.DynamicDrawUsage),uv=new Float32Array(2*n),idx:number[]=[],h_=new Float32Array(rows+1),roll=new Float32Array(n)
 let folds=laid[cloth],old:Laid|undefined
 // Which row of the net this row is. The hem is turned in before the first, the last goes on over the shoulder.
 // There the same folds and seams go on as in a mirror, so that no smooth end is ever seen.
 // From the shoulder to your chest is a longer way than the net is, and one sees more of it than of the upper arm when
 // the arm is stretched out. Drawn from a few rows it was a smooth tube with long stripes for stitches. So as much cloth
 // lies there as anywhere, and it runs to and fro over the folds between elbow and shoulder. `turns` says which way.
 const from=24,span=net.rows-from,beyond=(i:number)=>(i-hem-cloths)*(few?7:2)/span,turns=(i:number)=>Math.floor(beyond(i))%2?1:-1
 const of=(i:number)=>{if(i<=hem+cloths)return begin+Math.max(0,i-hem)*thin;const u=beyond(i),k=Math.floor(u);return Math.round(k%2?from+(u-k)*span:net.rows-(u-k)*span)}
 const wear=(h:number,a:number)=>exp(-(((h-lower)/.05)**2))*exp(-((near(a,PI)/.9)**2))
 function rowsOf(f:Laid){old=f;for(let i=0;i<=rows;i++)h_[i]=i<hem?0:i<=hem+cloths?f.mean[of(i)]-(begin?f.mean[begin]:0):whole+.36*(i-hem-cloths)/over
  // A quilted sleeve ends in a knitted cuff as wide as two fingers. Behind it the wadding stands up in a roll, and where the
  // sleeve was pushed up it lies in short folds.
  if(cloth==='quilt')for(let i=0;i<=rows;i++)for(let j=0;j<=ring;j++){const k=i*(ring+1)+j,h=h_[i],a=j/ring*2*PI;C4[4*k+1]=1-soft((h-.030)/.012);roll[k]=(begin?.0075:.003)*exp(-(((h-.056)/.014)**2))+(begin?.020*(grain(h/.017+4,1.7*cos(a)+7,1.7*sin(a)+7)-.46)*soft((h-.044)/.02)*(1-soft((h-.12)/.05)):0)}}
 for(let i=0;i<=rows;i++)for(let j=0;j<=ring;j++){
  const k=i*(ring+1)+j,a=j/ring*2*PI;uv[2*k]=a/(2*PI)*(cloth==='wool'?52*.0060:.33);uv[2*k+1]=of(i)/net.rows*long[cloth];C4[4*k]=1
  if(i&&j<ring)idx.push(k-ring-1,k+1,k,k+1,k-ring-1,k-ring)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',pos);g.setAttribute('normal',nor);g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',col);g.setIndex(idx)
 // Single hairs of the wool stand off it, thin and pale, and one sees them at the edge.
 const hairs=few||cloth!=='wool'?0:2600,fluff=new Float32Array(6*hairs),shine=new Float32Array(6*hairs),stand:number[][]=[],dice=rand(41),halo=hairs?new T.LineSegments(new T.BufferGeometry(),down()):undefined
 if(halo){for(let i=0;i<hairs;i++)stand.push([Math.floor(dice()*(cloths*.97-3)+hem)*(ring+1)+Math.floor(dice()*ring),(dice()-.5)*1.7,(dice()-.5)*1.7,(dice()-.5)*1.7,.0016+.0042*dice()**2]);halo.geometry.setAttribute('position',new T.BufferAttribute(fluff,3).setUsage(T.DynamicDrawUsage));halo.geometry.setAttribute('normal',new T.BufferAttribute(shine,3).setUsage(T.DynamicDrawUsage));halo.frustumCulled=false;halo.receiveShadow=true}
 const m=new T.Mesh(g,material(cloth));if(halo)m.add(halo);m.name='Sleeve';m.castShadow=m.receiveShadow=true;m.frustumCulled=false
 const N=V(),B=V(),o=V(),d=V(),f=V(),u=V(),tail=V(),first=V(),aside=V(),along=V(),mid=V()
 // Where something is pushed into the wool: a place on the sleeve, how deep it is, and how deep it should be.
 const poke={at:V(),on:false,i:-1,j:0,deep:0,want:0},core=V(),into=V(),flat_=V(),turned=V()
 return {
  mesh:m,bare,
  press(p:T.Vector3|undefined,deep:number){poke.on=!!p&&deep>0;if(p)poke.at.copy(p);poke.want=p?deep:0},
  // Wrist, elbow, shoulder, and where the shoulder goes on to.
  reach(wrist:T.Vector3,elbowIn:T.Vector3,shoulder:T.Vector3,body:T.Vector3,thumb?:T.Vector3,flesh?:{mid:T.Vector3,wide:number}){
   folds??=laid[cloth];const now=folds??plain_();if(now!==old)rowsOf(now)
   // The flesh of the forearm lies to the side of the thumb of the line between the joints.
   const elbowAt=mid.copy(elbowIn);if(thumb)elbowAt.addScaledVector(thumb,.015)
   f.subVectors(elbowAt,wrist);const fore=f.length();f.divideScalar(fore);u.subVectors(shoulder,elbowAt).normalize();tail.subVectors(body,shoulder).normalize();first.copy(wrist).addScaledVector(f,fore*bare);if(thumb)first.addScaledVector(thumb,.003)
   // The hem lies round the flesh, wherever that is, and is never tighter than it.
   aside.set(0,0,0);let least=0;if(flesh){aside.subVectors(flesh.mid,first);aside.addScaledVector(f,-aside.dot(f)).clampLength(0,.03);least=flesh.wide+.0032}
   const low=fore*(1-bare)-bend,r2=.07,up=shoulder.distanceTo(elbowAt)-bend-r2,a0=lower-bend,a1=lower+bend,a2=whole-r2
   // Which two of the four bends it lies between.
   const phi=Math.acos(clip(f.dot(u),-1,1))*180/PI;let e=0;while(e<net.bends.length-2&&phi>net.bends[e+1])e++;const w=clip((phi-net.bends[e])/(net.bends[e+1]-net.bends[e])),A=now.at[e],Z=now.at[e+1]
   // The crook of the elbow is where the two bones come together.
   along.copy(u).sub(f);if(along.lengthSq()<1e-5)along.set(0,1,0);N.copy(along).addScaledVector(f,-along.dot(f)).normalize()
   for(let i=0;i<=rows;i++){
    const h=h_[i]
    if(h<=a0){o.copy(first).addScaledVector(f,low*h/a0);d.copy(f)}
    else if(h<a1){const k=(h-a0)/(2*bend),v=1-k;o.copy(elbowAt).addScaledVector(f,-bend*v*v).addScaledVector(u,bend*k*k);d.copy(f).multiplyScalar(v).addScaledVector(u,k).normalize()}
    else if(h<a2){o.copy(elbowAt).addScaledVector(u,bend+up*(h-a1)/(a2-a1));d.copy(u)}
    else if(h<a2+.12){const k=(h-a2)/.12,v=1-k;o.copy(shoulder).addScaledVector(u,-r2*v*v).addScaledVector(tail,r2*k*k);d.copy(u).multiplyScalar(v).addScaledVector(tail,k).normalize()}
    else{o.copy(shoulder).addScaledVector(tail,r2+(h-a2-.12)/.31*min(.9,max(.30,shoulder.distanceTo(body))));d.copy(tail)}
    const hems=1-soft((h-.012)/.085);if(hems>0)o.addScaledVector(aside,hems)
    N.addScaledVector(d,-N.dot(d)).normalize();B.crossVectors(d,N)
    const s=of(i)*net.ring,sag=.0045*soft((h-.05)/.06),fall=i>hem+cloths?1-.5*(i-hem-cloths)/over:1
    for(let j=0;j<=ring;j++){
     // The left sleeve is the right one in a mirror.
     const c=4*(s+(side>0?j*thin:net.ring*2-j*thin)%net.ring);let x=mix(A[c],Z[c],w),y=mix(A[c+1],Z[c+1],w),z=side*mix(A[c+2],Z[c+2],w)
     if(i<hem){const q=lip[i];x+=q[0];const l=1+q[1]/Math.hypot(y,z);y*=l;z*=l}else if(fall<1){x*=turns(i)*fall;const wide=1.24-.24*fall*fall;y*=wide;z*=wide}
     if(hems>0&&least>0){const l=Math.hypot(y,z)+1e-6,k=1+hems*max(0,least+(i===0?-.004:0)-l)/l;y*=k;z*=k}
     // The cuff lies close, and what is pushed up behind it stands off.
     if(cloth==='quilt'&&h<.18){const q=i*(ring+1)+j,c_=C4[4*q+1],l=Math.hypot(y,z)+1e-6,k=(mix(l,min(l,max(.029,least)+(i===0?-.002:.0035)),c_)+roll[q]*(1-c_))/l;y*=k;z*=k}
     // Whatever looks down hangs a little lower.
     const l=Math.hypot(y,z)+1e-6,looks=max(0,-(N.y*y+B.y*z)/l),k=1+sag*looks*looks/l;y*=k;z*=k
     // Even deep in a fold of the elbow some light goes from wool to wool. Without it the crook was a black cut.
     const v=3*(i*(ring+1)+j);P3[v]=o.x+d.x*x+N.x*y+B.x*z;P3[v+1]=o.y+d.y*x+N.y*y+B.y*z;P3[v+2]=o.z+d.z*x+N.z*y+B.z*z
     const t=4*(i*(ring+1)+j);C4[t+2]=i<hem?[.02,.22,.70][i]:cloth==='quilt'?mix(A[c+3],Z[c+3],w):.32+.68*mix(A[c+3],Z[c+3],w);C4[t+3]=wear(h,j/ring*2*PI)
    }
   }
   // Between shoulder and chest the cloth is drawn out, and the folds of the net stood there as sharp as the teeth of a saw. Wool rounds them off.
   for(let n=few?1:4;n>0;n--)for(let j=0;j<=ring;j++)for(let c=0;c<3;c++){let last=P3[3*((hem+cloths-3)*(ring+1)+j)+c];for(let i=hem+cloths-2;i<rows;i++){const k=3*(i*(ring+1)+j)+c,own=P3[k];P3[k]=.25*last+.5*own+.25*P3[k+3*(ring+1)];last=own}}
   // A dent with a soft rim, and creases that run towards it like the spokes of a wheel. It comes at
   // once and goes back slowly, as wool does that was pressed.
   if(poke.on||poke.deep>1e-4){
    if(poke.on){let least=1e9,I=0,J=0;for(let i=hem;i<=hem+cloths;i+=2)for(let j=0;j<ring;j+=2){const k=3*(i*(ring+1)+j),q=(P3[k]-poke.at.x)**2+(P3[k+1]-poke.at.y)**2+(P3[k+2]-poke.at.z)**2;if(q<least){least=q;I=i;J=j}}
     if(poke.i<0||poke.deep<.001){poke.i=I;poke.j=J}else{let d=J-poke.j;if(d>ring/2)d-=ring;if(d<-ring/2)d+=ring;poke.i+=(I-poke.i)*.2;poke.j=(poke.j+d*.2+ring)%ring}}
    poke.deep+=(poke.want-poke.deep)*(poke.want>poke.deep?.22:.014)
    const I=Math.round(poke.i),J=Math.round(poke.j)%ring,k0=3*(I*(ring+1)+J);core.set(0,0,0);for(let j=0;j<ring;j++){const k=3*(I*(ring+1)+j);core.x+=P3[k]/ring;core.y+=P3[k+1]/ring;core.z+=P3[k+2]/ring}
    o.set(P3[k0],P3[k0+1],P3[k0+2]);into.subVectors(core,o).normalize();flat_.set(0,1,0).addScaledVector(into,-into.y);if(flat_.lengthSq()<.02)flat_.set(1,0,0).addScaledVector(into,-into.x);flat_.normalize();turned.crossVectors(into,flat_)
    for(let i=max(hem,I-24/thin);i<=min(rows,I+24/thin);i++)for(let j=0;j<=ring;j++){
     const v=3*(i*(ring+1)+j);d.set(P3[v]-o.x,P3[v+1]-o.y,P3[v+2]-o.z);const r=d.length(),low_=d.dot(into);if(r>.085||low_>.045)continue
     const a=Math.atan2(d.dot(turned),d.dot(flat_)),ring_=exp(-(((r-.040)/.016)**2)),folds_=.5+.5*cos(a*5+.9*sin(a*2+1.3)+r*22),x=poke.deep*(exp(-((r/.027)**2))-ring_*(.62*folds_-.16));P3[v]+=into.x*x;P3[v+1]+=into.y*x;P3[v+2]+=into.z*x
     C4[4*(i*(ring+1)+j)+2]*=1-min(.62,poke.deep*(34*exp(-((r/.030)**2))+30*ring_*(1-folds_)))
    }
   }
   for(let i=0;i<=rows;i++){
    const lo=max(0,i-1)*(ring+1),hi=min(rows,i+1)*(ring+1),at=i*(ring+1)
    for(let j=0;j<=ring;j++){
     const a=3*(lo+j),b=3*(hi+j),c=3*(at+(j===0?ring-1:j-1)),e=3*(at+(j===ring?1:j+1)),ux=P3[b]-P3[a],uy=P3[b+1]-P3[a+1],uz=P3[b+2]-P3[a+2],vx=P3[e]-P3[c],vy=P3[e+1]-P3[c+1],vz=P3[e+2]-P3[c+2],x=vy*uz-vz*uy,y=vz*ux-vx*uz,z=vx*uy-vy*ux,l=1/(Math.hypot(x,y,z)+1e-12),k=3*(at+j);N3[k]=x*l;N3[k+1]=y*l;N3[k+2]=z*l
    }
   }
   pos.needsUpdate=nor.needsUpdate=col.needsUpdate=true
   if(halo){
    for(let i=0;i<hairs;i++){const [k,x,y,z,l]=stand[i],o=3*k,j=6*i;for(let c=0;c<3;c++){fluff[j+c]=P3[o+c];fluff[j+3+c]=P3[o+c]+(N3[o+c]*.75+(c?c>1?z:y:x)*.6)*l;shine[j+c]=shine[j+3+c]=N3[o+c]}}
    halo.geometry.attributes.position.needsUpdate=halo.geometry.attributes.normal.needsUpdate=true
   }
  },
  dispose(){g.dispose();halo?.geometry.dispose()}
 }
 function plain_(){return blank[cloth]??=plain(cloth)}
}
const blank:Partial<Record<Cloth,Laid>>={}

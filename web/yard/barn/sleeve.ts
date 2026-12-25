// The sleeve on your own arm: wool pushed up to below the elbow, or a quilted
// jacket down to the wrist when it is cold. It lies round two bones. The folds
// are laid one by one, as cloth has them: steep on the side it is pushed from,
// flat on the other, and none of them goes all the way round.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {dress} from '../../tack'
import {weave} from '../../cloth'

export type Cloth='wool'|'quilt'
const {PI,sin,cos,exp,max,min,sqrt,abs}=Math
const soft=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
const kept=new Map<Cloth,T.Material>()
const hash=`float hk_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float hn_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hk_(i),hk_(i+vec2(1,0)),f.x),mix(hk_(i+vec2(0,1)),hk_(i+vec2(1,1)),f.x),f.y);}`
function wool(){
 // Stitch by stitch: columns of small Vs, each half of a V a strand of its own
 // that is twisted of finer ones. The hem is ribbed. Single hairs stand off it.
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.97,sheen:1,sheenRoughness:.55,sheenColor:new T.Color(.055,.060,.066)})
 return dress(m,'yard-wool',{tile:{value:weave('wool')}},`uniform sampler2D tile;vec2 lean_;${hash}`,`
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
 `,'','normal=bend(normal,-vViewPosition,at,lean_*.80);')
}
function quilt(){
 // Waxed cotton stitched in diamonds over wadding. It creases along the seams.
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.72,sheen:.4,sheenRoughness:.5,sheenColor:new T.Color(.05,.05,.045)})
 return dress(m,'yard-quilt',{tile:{value:weave('twill')}},`uniform sampler2D tile;vec2 lean_;float seam_;${hash}`,`
  float hem_=smoothstep(.030,.028,at.y);vec2 q_=vec2(at.x+at.y,at.x-at.y)/.066;vec2 f_=abs(fract(q_)-.5);float near_=.5-max(f_.x,f_.y);
  float w_=max(length(fwidth(q_)),1e-4);seam_=smoothstep(.030+w_,.0,near_)*(1.-hem_);
  vec2 along_=vec2(f_.x>f_.y?q_.y:q_.x)*13.;float thread_=smoothstep(.022+w_*.5,.0,near_)*step(.38,fract(along_.x))*(1.-hem_);
  float worn_=hn_(at*vec2(30.,21.))*.6+hn_(at*vec2(110.,85.))*.4,see_=1.-smoothstep(.2,.8,length(fwidth(at*900.)));
  vec3 t_=texture2D(tile,at*9.).rgb;lean_=(t_.xy*2.-1.)*.55;
  vec2 puck_=vec2(hn_(at*vec2(260.,260.))-.5,hn_(at*vec2(260.,260.)+7.)-.5)*smoothstep(.20,.02,near_)*(1.-hem_);lean_+=puck_*1.5;
  diffuseColor.rgb=mix(vec3(.026,.036,.034),vec3(.046,.058,.052),worn_)*(1.-.45*seam_)*(.9+.2*t_.b);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.088,.076),thread_*.6);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.050,.034,.022)*(.8+.4*worn_),hem_*.85);diffuseColor.rgb*=(1.+.5*trim.a)*mix(.20,1.12,smoothstep(.08,.92,trim.b));
 `,'roughnessFactor+=.16*(worn_-.5)-.10*trim.a;','normal=bend(normal,-vViewPosition,at,lean_);')
}
let downy:T.Material|undefined
const down=()=>downy??=new T.MeshStandardMaterial({color:new T.Color(.085,.092,.100),roughness:1,transparent:true,opacity:.22,depthWrite:false})
const material=(k:Cloth)=>{let m=kept.get(k);if(!m){m=k==='wool'?wool():quilt();kept.set(k,m)}return m}

// One fold: how far from the hem, how high, how wide, how much it slants, where
// round the arm it is highest and how far it reaches from there.
type Fold=readonly [at:number,high:number,wide:number,slant:number,round:number,spread:number]
const near=(a:number,b:number)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d}
const lift=(f:Fold,h:number,a:number)=>{
 const d=near(a,f[4]),w=exp(-((d/f[5])**2)),u=(h-f[0]-f[3]*sin(d*.9)-.0035*sin(3*a+f[4]*7))/f[2];return f[1]*w*(u<0?exp(-(u*u)*2.1):exp(-(u*u)*.62))
}
// 0 is the crook of the elbow, PI the point of it.
const pushed:readonly Fold[]=[
 [.047,.0105,.0100,.012,.6,1.9],[.056,.0095,.0100,-.010,3.5,1.5],[.069,.0130,.0115,.014,5.2,1.7],[.076,.0100,.0105,-.013,2.0,1.4],[.090,.0125,.0125,-.012,.2,1.5],[.095,.0080,.0120,.016,3.9,1.2],[.112,.0095,.0130,.015,1.3,1.2],[.118,.0085,.0130,-.016,5.4,1.1]
],crook:readonly Fold[]=[[-.056,.0085,.0100,.020,.55,.75],[.084,.0100,.0140,.030,.40,.95],[.112,.0080,.0160,-.034,-.50,.95],[-.034,.0105,.0105,.012,.35,.85],[-.013,.0130,.0110,-.008,-.15,.75],[.010,.0125,.0115,.010,.25,.80],[.034,.0095,.0130,-.014,-.35,.80],[.058,.0060,.0150,.018,.45,.80]],
 // The cloth of the upper arm hangs in long slanting folds from the shoulder to the elbow.
 hung:readonly Fold[]=[[.052,.0100,.0110,.036,2.7,.95],[.070,.0135,.0130,.040,3.7,.85],[.098,.0155,.0140,.052,2.2,.90],[.117,.0090,.0100,-.030,5.4,.80],[.128,.0130,.0135,-.046,4.3,.85],[.158,.0155,.0160,.060,1.1,.90],[.176,.0100,.0120,-.040,5.0,.80],[.190,.0140,.0155,-.055,3.1,.85],[.222,.0140,.0170,.058,5.0,.95],[.262,.0120,.0180,-.050,2.0,.95]]
// The hem is turned in: from inside the sleeve round the edge to the outside. How far
// along the arm, how far from the outer side, and where the cloth looks there.
const lip=[[.016,-.0078,Math.PI],[.0022,-.0066,2.55],[-.0014,-.0034,1.50],[.0006,-.0006,.55]] as const
export const bones={upper:.295,fore:.245}
export type Sleeve=ReturnType<typeof sleeve>
export function sleeve(cloth:Cloth='wool',few=false){
 // Bare from the wrist to here, as a part of the forearm.
 const bare=cloth==='wool'?.44:.035,lower=bones.fore*(1-bare),bend=.040,ring=few?28:56
 // Where the rows lie: the lower arm, round the elbow, the upper arm, over the shoulder, and on.
 const plan=[[few?22:cloth==='wool'?50:70,lower-bend],[few?10:22,2*bend*.93],[few?12:30,bones.upper-bend-.07],[few?5:10,.12],[few?2:4,.30]] as const,rows=plan.reduce((n,[k])=>n+k,0)
 const n=(rows+1)*(ring+1),pos=new T.BufferAttribute(new Float32Array(3*n),3).setUsage(T.DynamicDrawUsage),nor=new T.BufferAttribute(new Float32Array(3*n),3).setUsage(T.DynamicDrawUsage)
 const h_=new Float32Array(rows+1),part=new Uint8Array(rows+1),u_=new Float32Array(rows+1),size=new Float32Array(n),folds=new Float32Array(n),hangs=new Float32Array(n),uv:number[]=[],col:number[]=[],idx:number[]=[],r=new Float32Array(n)
 {let i=0,h=0;plan.forEach(([k,long],p)=>{for(let j=p?1:0;j<=k;j++){const u=p===0?(j/k)**1.12:j/k;h_[i]=h+long*u;part[i]=p;u_[i]=u;i++}h+=long})}
 const elbow=lower,plain=(h:number)=>{const d=h-elbow;return cloth==='wool'?mix(.0475,.0530,soft(h/.12))+.0065*soft((d-.02)/.16)+.004*soft((h-.02)/.03):mix(.0400,.0540,soft(h/.20))+.0080*soft((d-.02)/.18)}
 const puff=(h:number,a:number)=>{const x=a/(2*PI)*.33,p=(x+h)/.066,q=(x-h)/.066,f=.5-max(abs(p-Math.floor(p)-.5),abs(q-Math.floor(q)-.5));return .0062*sqrt(clip(f*2.6))-.004}
 const full=(h:number,a:number)=>{
  const d=h-elbow,point=.0060*exp(-((d/.030)**2))*exp(-((near(a,PI)/.55)**2));let R=plain(h)+point
  if(cloth==='wool'){
   if(h<.038)return [mix(.0445,.0462,h/.038)+.0011*sin(52*a)+.0016*exp(-((h/.006)**2)),0]
   let q=0;for(const f of pushed)q=max(q,lift(f,h,a))+.18*min(q,lift(f,h,a));R+=q*soft((h-.036)/.012)
  }else{R+=puff(h,a)*soft((h-.028)/.012)-.0035*exp(-(((h-.034)/.007)**2))*1;for(const f of pushed)R+=.30*lift([f[0]+.05,f[1],f[2]*1.5,f[3]*1.4,f[4],f[5]],h,a)}
  for(const f of hung)R+=lift(f,d,a)
  let c=0;for(const f of crook)c=max(c,lift(f,d,a));return [R,c-.006*exp(-((d/.04)**2))*exp(-((near(a,0)/.8)**2))]
 }
 for(let i=0;i<=rows;i++)for(let j=0;j<=ring;j++){
  const a=j/ring*2*PI,k=i*(ring+1)+j,h=h_[i],[R,c]=full(h,a);size[k]=i<4?full(0,a)[0]+lip[i][1]:R;folds[k]=c;hangs[k]=(cloth==='wool'?.0085:.0070)*soft((h-.045)/.06)+(cloth==='wool'?.0060:.0040)*soft((h-lower-.03)/.05)
  const about=(full(h+.011,a)[0]+full(max(0,h-.011),a)[0]+full(h,a+.22)[0]+full(h,a-.22)[0])/4,crease=(full(h+.011,a)[1]+full(max(0,h-.011),a)[1])/2
  uv.push(a/(2*PI)*(cloth==='wool'?52*.0060:.33),h);col.push(1,0,i<3?[.04,.22,.75][i]:clip(.62+(R-about)*95+(c-crease)*60,.10,1),exp(-(((h-elbow)/.05)**2))*exp(-((near(a,PI)/.9)**2)))
  if(i&&j<ring)idx.push(k-ring-1,k+1,k,k+1,k-ring-1,k-ring)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',pos);g.setAttribute('normal',nor);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,4));g.setIndex(idx)
 // Single hairs of the wool stand off it, thin and pale, and one sees them at the edge.
 const hairs=few||cloth!=='wool'?0:1500,fluff=new Float32Array(6*hairs),shine=new Float32Array(6*hairs),stand:number[][]=[],dice=rand(41),halo=hairs?new T.LineSegments(new T.BufferGeometry(),down()):undefined
 if(halo){for(let i=0;i<hairs;i++)stand.push([Math.floor(dice()*(rows*.93-3)+3)*(ring+1)+Math.floor(dice()*ring),(dice()-.5)*1.7,(dice()-.5)*1.7,(dice()-.5)*1.7,.0016+.0042*dice()**2]);halo.geometry.setAttribute('position',new T.BufferAttribute(fluff,3).setUsage(T.DynamicDrawUsage));halo.geometry.setAttribute('normal',new T.BufferAttribute(shine,3).setUsage(T.DynamicDrawUsage));halo.frustumCulled=false}
 const m=new T.Mesh(g,material(cloth));if(halo)m.add(halo);m.name='Sleeve';m.castShadow=m.receiveShadow=true;m.frustumCulled=false
 const P=Array.from({length:rows+1},V),t=Array.from({length:rows+1},V),N=V(),B=V(),q=V(),f=V(),u=V(),tail=V(),plane=V(),first=V(),along=V(),mid=V(),nn=Array.from({length:rows+1},V),bb=Array.from({length:rows+1},V)
 return {
  mesh:m,bare,
  // Wrist, elbow, shoulder, and where the shoulder goes on to.
  reach(wrist:T.Vector3,elbowIn:T.Vector3,shoulder:T.Vector3,body:T.Vector3,thumb?:T.Vector3){
   // The flesh of the forearm lies to the side of the thumb of the line between the joints.
   const elbowAt=mid.copy(elbowIn);if(thumb)elbowAt.addScaledVector(thumb,.015)
   f.subVectors(elbowAt,wrist);const fore=f.length();f.divideScalar(fore);u.subVectors(shoulder,elbowAt).normalize();tail.subVectors(body,shoulder).normalize();first.copy(wrist).addScaledVector(f,fore*bare);if(thumb)first.addScaledVector(thumb,.003)
   const low=fore*(1-bare)-bend,up=shoulder.distanceTo(elbowAt)-bend-.07,r2=.07
   for(let i=0;i<=rows;i++){
    const p=part[i],k=u_[i],o=P[i],d=t[i]
    if(p===0){o.copy(first).addScaledVector(f,i<4?lip[i][0]:low*k);d.copy(f)}
    else if(p===1){const v=1-k;o.copy(elbowAt).addScaledVector(f,-bend*v*v).addScaledVector(u,bend*k*k);d.copy(f).multiplyScalar(v).addScaledVector(u,k).normalize()}
    else if(p===2){o.copy(elbowAt).addScaledVector(u,bend+up*k);d.copy(u)}
    else if(p===3){const v=1-k;o.copy(shoulder).addScaledVector(u,-r2*v*v).addScaledVector(tail,r2*k*k);d.copy(u).multiplyScalar(v).addScaledVector(tail,k).normalize()}
    else{o.copy(shoulder).addScaledVector(tail,r2+min(.9,max(.30,shoulder.distanceTo(body)))*k);d.copy(tail)}
   }
   // The crook of the elbow is where the two bones come together.
   along.copy(f).negate().add(u);if(along.lengthSq()<1e-5)along.set(0,1,0);N.copy(along).addScaledVector(f,-along.dot(f)).normalize();plane.crossVectors(f,N)
   const bent=clip((1-f.dot(u))/1.05)
   for(let i=0;i<=rows;i++){
    if(i)N.addScaledVector(t[i],-N.dot(t[i])).normalize();B.crossVectors(t[i],N);nn[i].copy(N);bb[i].copy(B)
    for(let j=0;j<=ring;j++){const a=j/ring*2*PI,k=i*(ring+1)+j,down=max(0,-(N.y*cos(a)+B.y*sin(a)));r[k]=size[k]+folds[k]*bent+hangs[k]*down*down}
   }
   for(let i=0;i<=rows;i++){
    const lo=max(0,i-1),hi=min(rows,i+1),far=max(1e-4,h_[hi]-h_[lo])
    for(let j=0;j<=ring;j++){
     const a=j/ring*2*PI,k=i*(ring+1)+j,c=cos(a),s=sin(a),slope=(r[hi*(ring+1)+j]-r[lo*(ring+1)+j])/far,round=(r[i*(ring+1)+(j+1)%ring]-r[i*(ring+1)+(j-1+ring)%ring])/(4*PI/ring*r[k])
     q.copy(nn[i]).multiplyScalar(c).addScaledVector(bb[i],s);pos.setXYZ(k,P[i].x+q.x*r[k],P[i].y+q.y*r[k],P[i].z+q.z*r[k])
     if(i<4)q.multiplyScalar(cos(lip[i][2])).addScaledVector(t[i],-sin(lip[i][2]));else q.addScaledVector(t[i],-slope).addScaledVector(nn[i],round*s).addScaledVector(bb[i],-round*c).normalize();nor.setXYZ(k,q.x,q.y,q.z)
    }
   }
   pos.needsUpdate=nor.needsUpdate=true
   if(halo){
    const a=pos.array,b=nor.array;for(let i=0;i<hairs;i++){const [k,x,y,z,l]=stand[i],o=3*k,j=6*i;for(let c=0;c<3;c++){fluff[j+c]=a[o+c];fluff[j+3+c]=a[o+c]+(b[o+c]*.75+(c?c>1?z:y:x)*.6)*l;shine[j+c]=shine[j+3+c]=b[o+c]}}
    halo.geometry.attributes.position.needsUpdate=halo.geometry.attributes.normal.needsUpdate=true
   }
  },
  dispose(){g.dispose();halo?.geometry.dispose()}
 }
}

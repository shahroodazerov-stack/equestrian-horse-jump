// The water of a crossing: brown and shallow, lit through the surface by
// the sky it mirrors. The mesh runs a little past the waterline, where
// wet earth takes over from the pool.
import {whole} from './surface-view'
import * as T from 'three'
import {wakeShader,wakeUniform} from './shallows'

export function pondWater(){
 const clock={value:0}
 const m=new T.MeshStandardMaterial({name:'Pond water',roughness:.045,metalness:0,transparent:true,depthWrite:false,vertexColors:true,side:T.DoubleSide,envMapIntensity:1.1})
 m.onBeforeCompile=s=>{
  s.uniforms.clock=clock;s.uniforms.touch=wakeUniform
  s.vertexShader='varying vec3 pondAt;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n pondAt=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader=`uniform float clock;varying vec3 pondAt;
   float ph(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   // Value noise with its slope.
   vec3 pn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),d=30.*f*f*(f*(f-2.)+1.);float a=ph(i),b=ph(i+vec2(1,0)),c=ph(i+vec2(0,1)),e=ph(i+1.);
    return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+e)*u.x*u.y,d*(vec2(b-a,c-a)+(a-b-c+e)*u.yx));}
   float wetness,froth;vec3 wake;${wakeShader}
  `+s.fragmentShader.replace('#include <color_fragment>',`
   float depth=vColor.a+.20*(pn(pondAt.xz*1.9).x-.5)+.09*(pn(pondAt.xz*6.7).x-.5);
   wetness=smoothstep(.50,.54,depth);
   float deep=smoothstep(.52,.98,depth);
   float silt=pn(pondAt.xz*.8+vec2(.05*clock,0.)).x*.6+pn(pondAt.xz*2.6-vec2(0.,.04*clock)).x*.4;
   vec3 body=mix(vec3(.130,.098,.056),vec3(.046,.046,.026),deep)*(.8+.4*silt);
   vec3 margin=vec3(.082,.062,.040)*(.75+.5*pn(pondAt.xz*14.).x);
   diffuseColor=vec4(mix(margin,body,wetness),mix(.78*smoothstep(.22,.50,depth),mix(.70,.97,deep),wetness));
   // Bubbles gather in a torn lace, then thin out.
   wake=wakeAt(pondAt.xz,clock);
   {
    vec2 q=pondAt.xz+wake.xy*.06;
    float lace=1.-abs(pn(q*15.+.3*clock).x*2.-1.),fine=1.-abs(pn(q*39.-.5*clock).x*2.-1.);
    froth=smoothstep(1.02-.62*min(1.3,wake.z),1.30-.36*min(1.3,wake.z),lace*.62+fine*.38+.25*wake.z)*wetness;
    diffuseColor=mix(diffuseColor,vec4(.50,.51,.47,1.),froth*.62);
   }
  `).replace('#include <normal_fragment_maps>',`
   {
    vec2 p=pondAt.xz;float reach=length(vViewPosition),calm=1./(1.+reach*.05);
    vec2 g=pn(p*1.1+vec2(.31,.12)*clock).yz*.050+pn(vec2(p.x*.86-p.y*.5,p.x*.5+p.y*.86)*2.7-vec2(.28,.44)*clock).yz*.055+pn(p*6.9+vec2(-.5,.8)*clock).yz*.045*calm;
    normal=normalize(normal-mat3(viewMatrix)*(vec3(g.x,0.,g.y)*.62+vec3(wake.x,0.,wake.y))*wetness);
   }
  `).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.42,roughness,wetness),.75,froth);')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=mix(.35,.62,wetness);')
  .replace('#include <opaque_fragment>',`
   // A steep mirror hides the bed. Near the feet the bed shows through.
   diffuseColor.a=mix(diffuseColor.a,1.,wetness*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.));
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>'pond'
 return {material:m,set(tick:number){clock.value=tick/120}}
}

// The open water of the arena: a hand of clear water over a dark liner. The big grass rings paint their trays blue, and there it lies
// nearly still and mirrors what stands round it: `look` has the colour of the paint and the six pictures of around() below.
// Rays bent by the ripples gather in threads on the vinyl.
export type Tray={tone:readonly [number,number,number],mirror?:{map:T.Texture,ready:T.IUniform<number>,from:T.Vector4}}
const poolZeroFrom=new T.Vector4(0,0,0,1)
export function poolWater(half:readonly [number,number],look?:Tray){
 const clock={value:0}
 const poolHalf={value:new T.Vector2(half[0],half[1])}
 const poolTone={value:new T.Vector4(look?look.tone[0]:0,look?look.tone[1]:0,look?look.tone[2]:0,look?1:0)}
 const mirror={value:(look?.mirror?.map??null) as T.Texture|null}
 const mirrorOn=look?.mirror?.ready??{value:0}
 const from={value:look?.mirror?.from??poolZeroFrom}
 const m=new T.MeshStandardMaterial({name:'Clear water',roughness:.05,metalness:0,vertexColors:true,envMapIntensity:1.1})
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{clock,poolHalf,poolTone,mirror,mirrorOn,from})
  s.vertexShader='varying vec3 poolAt,poolEye,poolWorld;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n poolAt=position;poolWorld=(modelMatrix*vec4(transformed,1.)).xyz;poolEye=transpose(mat3(modelMatrix))*(cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz);')
  s.fragmentShader=`uniform float clock,mirrorOn;uniform vec2 poolHalf;uniform vec4 poolTone,from;uniform samplerCube mirror;varying vec3 poolAt,poolEye,poolWorld;
   float ph(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   vec3 pn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),d=30.*f*f*(f*(f-2.)+1.);float a=ph(i),b=ph(i+vec2(1,0)),c=ph(i+vec2(0,1)),e=ph(i+1.);
    return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+e)*u.x*u.y,d*(vec2(b-a,c-a)+(a-b-c+e)*u.yx));}
   float threads(vec2 p,float t){
    mat3 m=mat3(-2.,-1.,2.,3.,-2.,1.,1.,2.,2.);vec3 a=m*vec3(p,t);a=m*a*.5;float l=length(.5-fract(a));
    a=m*a*.4;l=min(l,length(.5-fract(a)));a=m*a*.3;l=min(l,length(.5-fract(a)));return pow(l,6.)*26.;}
   vec2 ripple;float froth;
  `+s.fragmentShader.replace('#include <color_fragment>',`
   {
    vec2 p=poolAt.xz;float reach=length(vViewPosition),calm=1./(1.+reach*.045);
    ripple=pn(p*1.7+vec2(.42,.16)*clock).yz*.055+pn(vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8)*4.1-vec2(.35,.62)*clock).yz*.060+pn(p*10.5+vec2(-.8,1.1)*clock).yz*.045*calm;ripple*=mix(1.,.38,poolTone.a);
    // Follow the bent ray down to the vinyl.
    vec3 E=normalize(poolEye),N=normalize(vec3(-ripple.x*.8,1.,-ripple.y*.8)),D=refract(-E,N,.75);
    float path=.15/max(.35,-D.y);vec2 q=p+D.xz*path,edge=poolHalf;
    float light=threads(q*.62+3.,clock*.16),wide=pn(q*.9+vec2(.10,-.07)*clock).x;
    light=mix(light,.42,smoothstep(9.,38.,reach));
    // Folds in the liner, welded seams, silt, and the sand that hooves have thrown in: most of it
    // along the side where they take off, a tongue here and there, single clods further out.
    float crease=pn(vec2(q.x*.7+q.y*.4,q.y*5.5+q.x*.8)).y,wrinkle=pn(vec2(q.x*1.3-q.y*2.2,q.y*7.+q.x*3.1)+20.).x,at_=abs(fract(q.x/1.55+.5)-.5)*1.55;
    vec2 in0=edge-abs(q);float shore=min(in0.x,in0.y),grit=pn(q*11.+3.).x,thrown=pn(q*vec2(1.7,2.6)+7.).x*.60+pn(q*6.3).x*.24+.62*exp(-max(edge.y-q.y,0.)*3.4)+.34*exp(-max(shore,0.)*7.);
    float sand=smoothstep(.72,1.02,thrown+.10*grit),silt=smoothstep(.42,.88,pn(q*2.3+31.).x*.5+pn(q*7.1+5.).x*.5);
    float nQ_=pn(q*.45+3.).x;
    vec3 vinyl=vec3(.013,.020,.027)*(.80+.40*nQ_)*(1.+.10*crease+1.1*smoothstep(.80,.97,wrinkle))*(1.+1.3*smoothstep(.010,.003,at_)-.45*smoothstep(.045,.012,at_)*step(.010,at_));
    if(poolTone.a>.5){vinyl=poolTone.rgb*(.86+.24*nQ_)*(1.+.03*crease)*(1.-.22*smoothstep(.030,.006,at_));silt*=.42;sand*=.62;}
    vinyl=mix(vinyl,vec3(.050,.044,.032),silt*.34);
    vinyl=mix(vinyl,vec3(.150,.112,.068)*(.62+.6*grit),sand*.86);
    vinyl=mix(vinyl,vec3(.075,.056,.034),step(.93,ph(floor(q*31.)))*smoothstep(.45,.2,length(fract(q*31.)-.5))*.7);
    float lookMul_=mix(1.,(.80+.42*light+.14*wide)/max(1e-4,.62+.95*light+.18*wide),poolTone.a);
    vinyl*=.62+.95*light+.18*wide;
    vinyl*=lookMul_;
    vinyl*=exp(-vec3(1.9,.42,.16)*path*mix(1.4,.8,poolTone.a));
    // The walls of the tray keep the sun from the rim.
    vec2 in_=edge-abs(q);float wall=smoothstep(-.02,.16,min(in_.x,in_.y));vinyl*=.40+.60*wall;
    froth=clamp(vColor.a*1.6,0.,1.)*smoothstep(.30,.72,pn(p*17.+clock).x*.55+pn(p*41.-clock*2.).x*.55+vColor.a*.35);
    // Dust and chaff drift into the lee corner.
    float raft=smoothstep(.62,.80,pn(p*vec2(1.1,2.7)+vec2(.02,.01)*clock).x*.35+pn(p*19.+vec2(.02,0.)*clock).x*.45+.30*exp(-max(edge.x-p.x,0.)*2.4));
    vinyl=mix(vinyl,vec3(.20,.165,.11),raft*.12);
    diffuseColor=vec4(mix(vinyl,vec3(.72,.76,.78),froth*.8),1.);
   }
  `).replace('#include <normal_fragment_maps>','normal=normalize(normal-mat3(viewMatrix)*(mat3(1.)*vec3(ripple.x,0.,ripple.y))*.55);')
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.6,froth);')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.85;')
  // The probe is a clean blue sky. Over a ring there are clouds in it, and low down the stands.
  .replace('#include <aomap_fragment>',`#include <aomap_fragment>
  {
   vec3 V=normalize(poolEye),R=vec3(-V.x,V.y,-V.z);R.xz-=ripple*1.1;vec2 up_=R.xz/(R.y+.15);float high=smoothstep(.34,.72,pn(up_*.75+poolAt.xz*.05+3.).x*.62+pn(up_*2.3+7.).x*.38);
   if(mirrorOn>.5){vec3 E=normalize(cameraPosition-poolWorld),N=normalize(vec3(-ripple.x*.8,1.,-ripple.y*.8)),Q=reflect(-E,N);Q.y=max(Q.y,.012);Q=normalize(Q);vec3 c_=poolWorld-from.xyz;float b_=dot(c_,Q),l_=-b_+sqrt(max(b_*b_-dot(c_,c_)+from.w*from.w,.01));vec3 d_=c_+Q*l_;
    float F_=.02+.98*pow(1.-clamp(dot(E,N),0.,1.),5.);reflectedLight.indirectSpecular=textureLod(mirror,vec3(-d_.x,d_.yz),.4+26.*length(ripple)).rgb*F_*(1.-froth*.7);reflectedLight.directDiffuse*=1.-F_;reflectedLight.indirectDiffuse*=1.-F_;}
   else{vec3 s_=reflectedLight.indirectSpecular;reflectedLight.indirectSpecular=mix(vec3(dot(s_,vec3(.2126,.7152,.0722))),s_,.45)*mix(.50,1.75,high)*mix(.35,1.,smoothstep(.08,.30,R.y));}
  }`)
 }
 m.customProgramCacheKey=()=>'pool-uber'
 return {material:m,set(tick:number){clock.value=tick/120}}
}

// What stands round a still pool, seen once from a hand above its middle: six pictures of 256 while the
// place opens, and all of them twice more, one in a frame so that nobody feels it, when the last leaves and boards have come in. A second picture of the
// whole arena in every frame, as a true mirror needs, would cost more than all its flowers.
export function around(water:T.Mesh,at:readonly [number,number,number]){
 const target=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),eye=new T.CubeCamera(.25,1800,target);eye.position.set(...at);eye.updateMatrixWorld(true)
 let frame=0,busy=false,stage:T.Scene|undefined,due:readonly number[]=[];const ready={value:0}
 // Drawn before a picture begins and not in the middle of it: in the middle every lit material would take on the lamps of this
 // small picture and then those of the large one again, which costs as much as the drawing.
 const draw=(r:T.WebGLRenderer,scene:T.Scene)=>{
  const was=r.getRenderTarget(),level=r.getActiveMipmapLevel(),side=r.getActiveCubeFace(),shadows=r.shadowMap.autoUpdate,tone=r.toneMapping,seen=water.visible,faces=due
  busy=true;due=[];r.shadowMap.autoUpdate=false;r.toneMapping=T.NoToneMapping;water.visible=false
  try{
   if(eye.coordinateSystem!==r.coordinateSystem){eye.coordinateSystem=r.coordinateSystem;eye.updateCoordinateSystem()}
   whole(()=>{for(const face of faces){target.texture.generateMipmaps=face===5;r.setRenderTarget(target,face);r.clear();r.render(scene,eye.children[face] as T.Camera);if(face===5)ready.value=1}})
  }finally{busy=false;water.visible=seen;r.shadowMap.autoUpdate=shadows;r.toneMapping=tone;target.texture.generateMipmaps=true;r.setRenderTarget(was,side,level)}
 }
 const large=(scene:T.Scene,lens:T.Camera)=>!scene.overrideMaterial&&(lens as T.PerspectiveCamera).isPerspectiveCamera&&(lens as T.PerspectiveCamera).far>1
 water.onBeforeRender=(_r,scene,lens)=>{
  const sc=scene as T.Scene;if(busy||!large(sc,lens))return
  if(!stage){stage=sc;const own=sc.onBeforeRender;sc.onBeforeRender=function(...all){if(due.length&&!busy&&large(sc,all[2]))draw(all[0],sc);own.apply(this,all)}}
  const again=[90,480].find(k=>frame>=k&&frame<k+6);due=frame++===0?[0,1,2,4,5]:again&&frame-1-again!==3?[frame-1-again]:due
 }
 water.userData.mirrored=()=>{frame=0}
 return {map:target.texture,ready,dispose(){target.dispose()}}
}

// The ornamental water of a show ground: a hand deep over pale clay, stirred up by the first horses of
// the morning and never clear again. It is nearly as light as the sky, and one knows it for water by what lies
// upside down in it. That is worked out from a few shapes and not drawn a second time: `round` are mounds of
// flowers and huts beside it (x, z, radius, height, and what: 0 flowers, 1 a hut of green boards with yellow panels), `crowns` how
// high trees and stands rise around, as the sine of the angle, towards −x, +x, −z and +z.
const MAX_MILK_ROUNDS=12
export function milkWater(colour:readonly [number,number,number],crowns:readonly [number,number,number,number],round:readonly (readonly [number,number,number,number,0|1])[]){
 const clock={value:0},mirror={value:null as T.Texture|null},from={value:new T.Vector4(0,0,0,12)};let ready={value:0}
 const milkCrowns={value:new T.Vector4(...crowns)}
 const milkRoundA={value:Array.from({length:MAX_MILK_ROUNDS},(_,i)=>{const r=round[i];return r?new T.Vector4(r[0],r[1],r[2],r[3]):new T.Vector4(0,0,1,0)})}
 const milkRoundW={value:Float32Array.from({length:MAX_MILK_ROUNDS},(_,i)=>round[i]?round[i][4]:0)}
 const milkRoundN={value:Math.min(MAX_MILK_ROUNDS,round.length)}
 const m=new T.MeshStandardMaterial({name:'Milky water',color:new T.Color(...colour),roughness:.05,metalness:0,envMapIntensity:1})
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{clock,mirror,ready,from,milkCrowns,milkRoundA,milkRoundW,milkRoundN})
  s.vertexShader='varying vec3 milkAt,milkEye;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n milkAt=(modelMatrix*vec4(transformed,1.)).xyz;milkEye=cameraPosition-milkAt;')
  s.fragmentShader=`uniform float clock,ready,milkRoundW[${MAX_MILK_ROUNDS}];uniform int milkRoundN;uniform samplerCube mirror;uniform vec4 from,milkCrowns,milkRoundA[${MAX_MILK_ROUNDS}];varying vec3 milkAt,milkEye;
   float ph(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   vec3 pn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),d=30.*f*f*(f*(f-2.)+1.);float a=ph(i),b=ph(i+vec2(1,0)),c=ph(i+vec2(0,1)),e=ph(i+1.);
    return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+e)*u.x*u.y,d*(vec2(b-a,c-a)+(a-b-c+e)*u.yx));}
   vec2 milkWave;
   // How high over the water a flat ray passes the round thing at c, and how near to its middle: x height, y share of the radius.
   vec2 passes(vec2 d,float rise,vec3 c){vec2 q=c.xy-milkAt.xz;float t=dot(q,d),e=length(q-d*t);if(t<0.||e>c.z)return vec2(1e3,1.);return vec2(max(t-sqrt(c.z*c.z-e*e),0.)*rise,e/c.z);}
  `+s.fragmentShader.replace('#include <color_fragment>',`
   {vec2 p=milkAt.xz;float silt=pn(p*.42+vec2(.012,.02)*clock).x*.62+pn(p*1.35-vec2(.02,.01)*clock).x*.38;diffuseColor.rgb*=mix(vec3(.88,.885,.88),vec3(1.05,1.045,1.03),smoothstep(.25,.78,silt));}
  `).replace('#include <normal_fragment_maps>',`
   {vec2 p=milkAt.xz;float calm=1./(1.+length(vViewPosition)*.05),gust=.16+.62*pn(p*.21+vec2(.10,.05)*clock).x;
    vec2 g=pn(p*1.6+vec2(.36,.14)*clock).yz*.030+pn(vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8)*4.3-vec2(.3,.55)*clock).yz*.030+pn(p*11.+vec2(-.7,.9)*clock).yz*.022*calm;milkWave=g*gust;
    normal=normalize(normal-mat3(viewMatrix)*vec3(g.x,0.,g.y)*gust);}
  `).replace('#include <aomap_fragment>',`#include <aomap_fragment>
  {vec3 V=normalize(milkEye),R=vec3(-V.x,V.y,-V.z);R.xz-=milkWave*.55;R.y+=(milkWave.x+milkWave.y)*.16;vec2 d=normalize(R.xz);float up=max(R.y,.004)/length(R.xz),turn=atan(d.y,d.x);
   vec2 w=d*d;float edge=w.x*(d.x<0.?milkCrowns.x:milkCrowns.y)+w.y*(d.y<0.?milkCrowns.z:milkCrowns.w);edge*=.72+.42*pn(vec2(turn*4.1,4.)).x+.22*pn(vec2(turn*17.,9.)).x;
   vec3 sun_=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,.05),sky_=reflectedLight.indirectSpecular;float F=.02+.98*pow(1.-clamp(V.y,0.,1.),5.);
   vec3 lies=mix(vec3(.030,.040,.020)*sun_*F,sky_,smoothstep(edge-.035,edge+.035,up));
   float flw_=smoothstep(.35,.65,pn(vec2(turn*7.,2.)).x);
   for(int i=0;i<${MAX_MILK_ROUNDS};i++){
    if(i>=milkRoundN)break;
    vec4 mr_=milkRoundA[i];float H=mr_.w,what_=milkRoundW[i];
    vec2 h=passes(d,up,mr_.xyz);
    float shape_=what_>.5?H*max(h.y-.15,0.)*step(H*.66,h.x):H*(1.-sqrt(max(1.-h.y*h.y,0.)));
    float over=smoothstep(1.,.86,h.y)*smoothstep(H*1.08,H*.9,h.x+shape_);
    vec3 tint_=what_>.5
     ?mix(mix(vec3(.66,.50,.05),vec3(.035,.06,.035),smoothstep(H*.26,H*.32,h.x)),vec3(.02,.30,.16),smoothstep(H*.60,H*.66,h.x))
     :mix(vec3(.06,.10,.03),mix(vec3(.62,.26,.42),vec3(.38,.42,.70),flw_),smoothstep(0.,H*.5,h.x));
    lies=mix(lies,tint_*sun_*F,over);
   }
   if(ready>.5){
    // The picture was taken from the middle. What stands round the pool stands about from.w metres from there.
    vec3 q=normalize(vec3(-V.x+milkWave.x*.30,max(V.y+(milkWave.x+milkWave.y)*.10,.01),-V.z+milkWave.y*.30)),p=milkAt-from.xyz;float b=dot(p,q),l=-b+sqrt(max(b*b-dot(p,p)+from.w*from.w,.01));
    vec3 d=p+q*l;lies=textureLod(mirror,vec3(-d.x,d.yz),.6+1.6*length(milkWave)*20.).rgb*F;}
   reflectedLight.indirectSpecular=lies;}`)
 }
 m.customProgramCacheKey=()=>'milk-uber'
 return {material:m,set(tick:number){clock.value=tick/120},
  // Let the pool mirror what stands round it. `at` is its middle, `wide` how far away the nearest things stand.
  reflect(water:T.Mesh,at:readonly [number,number,number],wide:number){const a=around(water,at);mirror.value=a.map;ready=a.ready;from.value.set(...at,wide);m.addEventListener('dispose',()=>a.dispose())}}
}

// What lights horse, rider and tack from below and from the sides is the place
// they stand in: the grass, the sand, the shade of a stand, the white rail, the
// hedge. Two things are looked at once, when a place is built.
//
// From above: the light that leaves the ground, with the shadows of everything
// that stands still and without the pair. A surface that looks down finds its
// light there, blurred by how high it is. So a belly is green over grass and
// beige over sand, and darkens when he canters into the shade of a stand.
//
// From the middle of the ring: a small cube of the real place. Leather, boots
// and coat mirror it as if its walls stood where the ring ends, and what comes
// from the sides and from above is worked out for the spot where he is.
//
// Everything here follows from the place and the moment, never from the pictures
// that were drawn before. Only by day: at night and in the hall lamps do the
// work, and there the old light stays.
import {engine} from '../engine/engine'
import {lightAround} from '../engine/stage'
import * as T from 'three'
import {stops} from '../../content/circuit'
import {turf} from '../daylit'
import {turfAt} from '../nature/show-turf'
import {equirect} from '../photo-sky'
import {pieces} from '../people/suit'
import {onVenue} from '../venue/parts'
import {Block} from '../engine/render/block'
import {hair,offTheHair} from './coat'
import {most,pairIn,shade} from './contact'
import {openAt} from './nooks'

type Box={x:number,z:number,w:number,l:number}
export const place={
 groundLight:{value:null as T.Texture|null},           // colour: what the sky alone makes of the ground. Alpha: how much more the sun does
 groundBox:{value:new T.Vector4(0,0,1,1)},             // corner and size in metres
 groundSky:{value:new T.Vector3()},                    // times the first
 groundSun:{value:new T.Vector3()},                    // times the first and the second
 roomEye:{value:new T.Vector3()},                      // where the cube was taken
 roomHalf:{value:new T.Vector3(1,1,1)},                // half the size of the room round it, and its height
 shadowAt:{value:new T.Vector4(0,0,1,1)},              // where his own shadow lies on the ground, half its length and width
 shadowTurn:{value:new T.Vector2(0,1)},                // the way it lies
 around:{value:Array.from({length:9},()=>new T.Vector3())}, // light from the sides and above, as nine harmonics
 // Under a closed sky the light comes from everywhere above. What the hairs of a coat hand on at a
 // flat angle was then as bright as the brown itself, and from the saddle the neck of a bay had a
 // pale film. 1 under such a sky: what comes off the hair goes through the brown first (coat.ts).
 evenSky:{value:0},
 // Two lights stand for all the lamps of a hall, and each draws one small glint. On a face the
 // others make one broad soft shine over brow, cheekbone and nose, and dark skin lives from it.
 // Times what the mirror gives, in the white of the lamps, and only where it looks up at them:
 // over the whole face it was a grey veil, and dark skin turned pale. Nothing at the outline, or a
 // pale line runs round the face, and nothing under the peak, which hides the lamps from the brow.
 faceGleam:{value:1}
}
// A soft lamp beside a lens that is close to the pair, see web/show/soft.ts: the way to it, and
// what falls on a surface that looks into it. It is for the pair alone, so nothing behind it turns pale.
export const lamp={to:new T.Vector3(0,1,0),much:0}
const warm=new T.Vector3(1.04,1,.94)
const texel=.1875
// Share of the light behind him that the fibres at his outline hand on.
const fuzz={cloth:'.90',hair:'.36',none:'0.',suit:'.90*sheens_[kind_].w',coat:'.36'}
// Only cloth, velvet and a coat have fibres at the outline. Leather, steel, rubber, the thread round a plait,
// the plait itself and a single hair don't, and most of their edges lie before the horse and not before the
// sky: there it drew a light line of dots round every plait, strap and rein, seen from the saddle.
 // Nor has skin: read as wool, a face against a low sun had thin pale lines at lids, nostrils and chin.
 const plain=/^tack-(leather|steel|rein|rope|shell|guard)|^hair-\d(true|false),true,false|^single-hair|^living-|^own-ha|^onBeforeCompile|^cast-body/
const fibres=(id:string)=>fuzz[plain.test(id)?'none':/^hide-|^hair-/.test(id)?'hair':/^tack-suit/.test(id)?'suit':/^tack-sleeve/.test(id)?'coat':'cloth']
const pars=`
 uniform sampler2D groundLight;
 // How much of the light from behind a point of his outline reaches it: his own body, his horse and
 // his arms may stand there. The ray goes on from the eye through the point, past the capsules.
 float freeBehind(vec3 p,vec3 d){
  float open=1.;
  for(int i=0;i<${most};i++){
   float r=rimA[i].w;if(r<=0.)break;
   vec3 u=rimB[i].xyz-rimA[i].xyz,w=p-rimA[i].xyz;float b=dot(d,u),c=dot(u,u),q=dot(d,w),e=dot(u,w),k=max(1e-5,c-b*b);
   float t=max(0.,(b*e-c*q)/k),s=clamp((e+b*t)/max(c,1e-5),0.,1.);t=max(0.,b*s-q);
   float far=length(w+d*t-u*s);open*=mix(1.,smoothstep(.62,1.02,far/r),smoothstep(.02,.10,t));
  }
  return open;
 }
 // How much of the light from around a place beside him still gets, that looks along n: his horse
 // stands on one side of whoever pins the rosette. As in web/light/contact.ts, for every direction.
 float besidePair(vec3 p,vec3 n){
  float open=1.;
  for(int i=0;i<${most};i++){
   float r=rimA[i].w;if(r<=0.)break;
   vec3 a=rimA[i].xyz-p,b=rimB[i].xyz-p,u=b-a;float l=max(length(u),1e-4);u/=l;
   float s0=dot(a,u),s1=s0+l;vec3 q=a-u*s0;float d2=max(dot(q,q),r*r),d=sqrt(d2);
   float k0=d2+s0*s0,k1=d2+s1*s1,i0=(s1/k1-s0/k0)/(2.*d2)+(atan(s1/d)-atan(s0/d))/(2.*d2*d),i1=.5*(1./k0-1./k1);
   float la=max(dot(a,a),r*r),lb=max(dot(b,b),r*r);
   open*=1.-min(.9,.63662*r*d*max(0.,dot(q,n)*i0+dot(u,n)*i1)+.5*r*r*(max(0.,dot(a,n))/(la*sqrt(la))+max(0.,dot(b,n))/(lb*sqrt(lb))));
  }
  return open;
 }
 // How much of a soft round patch of the ground lies in his own shadow.
 float ownShadow(vec2 at,float wide){
  vec2 d=at-shadowAt.xy,q=abs(vec2(dot(d,shadowTurn),dot(d,vec2(-shadowTurn.y,shadowTurn.x))));
  vec2 a=(shadowAt.zw-q)/wide,b=(shadowAt.zw+q)/wide;
  a=a/sqrt(1.+a*a);b=b/sqrt(1.+b*b);vec2 s=.5*(a+b);return clamp(s.x*s.y,0.,1.);
 }
 vec3 groundSeen(vec2 at,float wide,float cloud){
  vec4 g=textureLod(groundLight,clamp((at-groundBox.xy)/groundBox.zw,0.,1.),max(0.,log2(wide*2./${texel})));
  float own=ownShadow(at,wide);
  // Under him the sky is partly hidden as well.
  vec2 d=at-bodyAt_.xz;float under=.42*exp(-dot(d,d)/(1.+2.*wide*wide))/(1.+.6*wide*wide);
  return g.rgb*(groundSky*(1.-under)+groundSun*g.a*cloud*(1.-.94*own));
 }
 vec3 roomRay(vec3 p,vec3 r){
  vec3 c=vec3(roomEye.x,0.,roomEye.z),q=p-c,s=mix(vec3(-1.),vec3(1.),step(0.,r));
  vec3 wall=vec3(s.x*roomHalf.x,r.y>0.?roomHalf.y:0.,s.z*roomHalf.z),t=(wall-q)/(r+s*1e-5);
  return normalize(q+r*max(.01,min(t.x,min(t.y,t.z)))+c-roomEye);
 }
`
const underAt={value:new T.Vector3()}
const shared=new Block('EqPlace',{groundBox:'vec4',shadowAt:'vec4',bodyAt_:'vec3',evenSky:'float',groundSky:'vec3',faceGleam:'float',groundSun:'vec3',roomEye:'vec3',roomHalf:'vec3',shadowTurn:'vec2',skyAround:['vec3',9],rimA:['vec4',most],rimB:['vec4',most]},
 ()=>({...place,bodyAt_:underAt,skyAround:place.around,rimA:shade.bodyA,rimB:shade.bodyB}))
// A shirt and its collar hang over the horse. What they see below is his neck and the rider's own lap, dark and
// without a colour, and only past both of them the lawn: half of the light from below, and a third of its colour.
// With all of it white linen was as green as a leaf in the shade, beside a cheek that was not (89 98 76 of 255).
const lap={left:.5,colour:.33},linen=(['linen','collar'] as const).map(k=>pieces.indexOf(k))

// The share of the light from behind that gets past one capsule of his body to the point p of an
// outline, going on along d. JavaScript and shader say the same, tests/light/outline.test.ts.
export function past(p:readonly number[],d:readonly number[],a:readonly number[],c:readonly number[],r:number){
 const dot=(u:readonly number[],v:readonly number[])=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2],u=[0,1,2].map(i=>c[i]-a[i]),w=[0,1,2].map(i=>p[i]-a[i])
 const b=dot(d,u),l=dot(u,u),q=dot(d,w),e=dot(u,w),s=min(1,max(0,(e+b*max(0,(b*e-l*q)/max(1e-5,l-b*b)))/max(l,1e-5))),t=max(0,b*s-q)
 const far=Math.hypot(...[0,1,2].map(i=>w[i]+d[i]*t-u[i]*s))
 return 1+(smooth(.62,1.02,far/r)-1)*smooth(.02,.10,t)
}

const done=new WeakSet<T.Material>()
export function litByPlace(m:T.Material,env:T.Texture,cloudy:boolean){
 if(done.has(m)||!(m instanceof T.MeshStandardMaterial||m instanceof T.MeshLambertMaterial))return
 done.add(m);offTheHair(m)
 const standard=m instanceof T.MeshStandardMaterial
 if(standard){m.envMap=env}
 const compile=m.onBeforeCompile,key=m.customProgramCacheKey,id=key.call(m)
 // The copy of a coat that has it (web/view/ghost.ts) brings it along. Twice does not compile.
 if(id.includes('-place'))return
 // The people who hand over the prize (web/people/cast-body.ts) stand beside him in the ring.
 const guest=/^cast-body/.test(id)
 // Light goes from hair to hair and from fold to fold before it is gone.
 const more=/^hide-|^hair-/.test(id)?'1.5':'1.2'
 m.customProgramCacheKey=()=>id+'-place'+(cloudy?'-clouds':'')
 m.onBeforeCompile=(shader,r)=>{
  compile.call(m,shader,r);shader.uniforms.groundLight=place.groundLight;if(r)shared.ready(r)
  const mirror=T.ShaderChunk.envmap_physical_pars_fragment.replaceAll('envMapRotation * reflectVec','envMapRotation * roomRay(cameraPosition-vViewPosition*mat3(viewMatrix),reflectVec)')
  shader.fragmentShader=(guest?'#define PLACED_\n':'')+`#define PLACE_ ${more}\n`+shared.glsl+pars+shader.fragmentShader
   // The older light of a hall by the place, web/riding-light.ts, says the same less exactly.
   .replace(/reflectedLight\.indirectDiffuse\*=[^;]*fetchX[^;]*;/,'')
   .replace('#include <envmap_physical_pars_fragment>',mirror)
   .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
    {
     vec3 p_=cameraPosition-vViewPosition*mat3(viewMatrix),n_=inverseTransformDirection(geometryNormal,viewMatrix);
     float fuzz_=${fibres(id)};
     float high_=max(.03,p_.y),wide_=.12+.95*high_,cloud_=1.;
     ${cloudy?'#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1\n cloud_=cloudShade(directionalLights[ 1 ].color,p_);\n #endif':''}
     // Straight down he looks at what lies under him, sideways at what lies further out.
     // His legs stand between the belly and the grass, and take a third of it.
     vec3 below_=groundSeen(p_.xz+n_.xz*high_*1.1,wide_*(1.+.8*length(n_.xz)),cloud_);
     ${/^tack-suit/.test(id)?`if(kind_==${linen[0]}||kind_==${linen[1]})below_=${lap.left.toFixed(2)}*mix(vec3(dot(below_,vec3(.2126,.7152,.0722))),below_,${lap.colour.toFixed(2)});`:''}
     irradiance=max(vec3(0.),shGetIrradianceAt(n_,skyAround))+PI*(.5-.5*n_.y)*mix(1.,.67,smoothstep(-.2,-.9,n_.y))*below_;
     irradiance*=PLACE_;
     ${guest?'float beside_=besidePair(p_,n_);irradiance*=beside_;radiance*=beside_;':''}
     #if defined( RE_IndirectSpecular )
      iblIrradiance=vec3(0.);
      // What a boot or a hoof mirrors from the ground lies partly in his shadow.
      vec3 r_=reflect(-normalize(cameraPosition-p_),n_);if(r_.y<-.05){vec2 hit_=p_.xz+r_.xz*high_/-r_.y;radiance*=1.-.72*ownShadow(hit_,.25+high_*.5);}
      #ifdef USE_ENVMAP
      // Loose wool, velvet and short hair end in fibres that stand off the outline, and light from
      // behind goes through them. It has to be there: the sun behind him, or a sky much brighter
      // than what the cloth itself gets, and nothing of him or his horse in between. A sleeve before
      // his own jacket has none. What comes through has taken on the colour of the fibre, so black
      // stays nearly black. The band is a few hairs wide, and it follows the shape of the body: a
      // crease in the middle of the back is no outline.
      float edge_=1.-max(abs(dot(geometryNormal,geometryViewDir)),abs(dot(normalize(vNormal),geometryViewDir)));edge_*=edge_*edge_;edge_*=edge_;
      if(fuzz_*edge_>.004){
       vec3 on_=inverseTransformDirection(-geometryViewDir,viewMatrix),back_=textureCubeUV(envMap,envMapRotation*roomRay(p_,on_),.30).rgb*envMapIntensity;
       back_*=smoothstep(1.2,3.6,PI*dot(back_,vec3(.33))/max(1e-4,dot(irradiance,vec3(.33))));
       #if NUM_DIR_LIGHTS > 0
        float against_=max(0.,dot(-geometryViewDir,directionalLights[0].direction));against_*=against_;against_*=against_;
        #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
         if(against_>.01)against_*=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
        #endif
        back_+=directionalLights[0].color*against_;
       #endif
       reflectedLight.indirectDiffuse+=back_*freeBehind(p_,on_)*edge_*fuzz_*smoothstep(.45,.80,material.roughness)*sqrt(diffuseColor.rgb)*(1.-.75*max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));
      }
      #endif
      ${/^living-skin/.test(id)?'radiance+=(faceGleam-1.)*dot(radiance,vec3(.21,.72,.07))*vec3(1.01,1.,.97)*smoothstep(.12,.55,abs(dot(geometryNormal,geometryViewDir)))*smoothstep(.12,.70,r_.y)*smoothstep(.30,.75,open2_);':guest?'if(kind_>.5&&kind_<1.5)radiance+=(faceGleam-1.)*dot(radiance,vec3(.21,.72,.07))*vec3(1.01,1.,.97)*smoothstep(.12,.55,abs(dot(geometryNormal,geometryViewDir)))*smoothstep(.12,.70,r_.y);':''}
     #endif
    }
   `)
 }
 m.needsUpdate=true
}

// ---- Looking at the place ---------------------------------------------------
type Face={data:Uint16Array,to:T.Matrix4}
const side=96
const flat=(x:number)=>T.DataUtils.fromHalfFloat(x)
// Six pictures from the middle of the ring: colour before the open sky.
function cubeOf(r:T.WebGLRenderer,sc:T.Scene,at:T.Vector3):Face[]{
 // All six lie in one picture, side by side: reading back waits until the card has done everything it was given.
 const eye=new T.PerspectiveCamera(90,1,.3,1200),target=new T.WebGLRenderTarget(6*side,side,{type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
 const out:Face[]=[],turns:T.Matrix4[]=[],all=new Uint16Array(4*side*6*side);target.scissorTest=true
 for(const [i,[x,y,z,ux,uy,uz]] of [[1,0,0,0,1,0],[-1,0,0,0,1,0],[0,1,0,0,0,1],[0,-1,0,0,0,1],[0,0,1,0,1,0],[0,0,-1,0,1,0]].entries()){
  target.viewport.set(i*side,0,side,side);target.scissor.copy(target.viewport)
  eye.position.copy(at);eye.up.set(ux,uy,uz);eye.lookAt(at.x+x,at.y+y,at.z+z);eye.updateMatrixWorld()
  r.setRenderTarget(target);r.clear();r.render(sc,eye);r.shadowMap.autoUpdate=false
  turns.push(new T.Matrix4().extractRotation(eye.matrixWorld).transpose())
 }
 r.readRenderTargetPixels(target,0,0,6*side,side,all)
 for(const [i,to] of turns.entries()){
  const data=new Uint16Array(4*side*side);for(let j=0;j<side;j++)data.set(all.subarray(4*side*(6*j+i),4*side*(6*j+i+1)),4*side*j)
  out.push({data,to})
 }
 target.dispose()
 return out
}
// Red, green, blue and how much is covered along a direction from the middle.
export function faceAt(faces:readonly Face[],x:number,y:number,z:number,out:number[]){
 // Cube faces from cubeOf() are ordered [+X, -X, +Y, -Y, +Z, -Z]: pick dominant axis in O(1) when standard layout.
 if(faces.length===6){
  const ax=abs(x),ay=abs(y),az=abs(z)
  const idx=ax>=ay&&ax>=az?(x>=0?0:1):ay>=az?(y>=0?2:3):(z>=0?4:5)
  const {data,to}=faces[idx],e=to.elements,vz=-(e[2]*x+e[6]*y+e[10]*z)
  if(vz>0){
   const u=(e[0]*x+e[4]*y+e[8]*z)/vz,v=(e[1]*x+e[5]*y+e[9]*z)/vz
   if(abs(u)<=1.0001&&abs(v)<=1.0001){
    const i=min(side-1,max(0,Math.floor((u*.5+.5)*side))),j=min(side-1,max(0,Math.floor((v*.5+.5)*side))),k=4*(j*side+i)
    out[0]=flat(data[k]);out[1]=flat(data[k+1]);out[2]=flat(data[k+2]);out[3]=flat(data[k+3])
    return out
   }
  }
 }
 for(const {data,to} of faces){
  const e=to.elements,vz=-(e[2]*x+e[6]*y+e[10]*z);if(vz<=0)continue
  const u=(e[0]*x+e[4]*y+e[8]*z)/vz,v=(e[1]*x+e[5]*y+e[9]*z)/vz
  if(Math.abs(u)>1.0001||Math.abs(v)>1.0001)continue
  const i=Math.min(side-1,Math.max(0,Math.floor((u*.5+.5)*side))),j=Math.min(side-1,Math.max(0,Math.floor((v*.5+.5)*side))),k=4*(j*side+i)
  for(let q=0;q<4;q++)out[q]=flat(data[k+q])
  return out
 }
 out[0]=out[1]=out[2]=out[3]=0;return out
}
const {PI,sin,cos,min,max,abs}=Math
type Look={rays:Float32Array,room:Float32Array,sky:Float32Array}
const W=48,H=24
const basis=new Float64Array(9) // one for all rays, for this runs in every picture
// The light from the sides and from above for a point in the ring. The walls are
// where they are, and the sky is far away.
export function harmonics(l:Look,half:T.Vector3,eye:T.Vector3,p:T.Vector3,out:T.Vector3[]){
 for(const v of out)v.set(0,0,0)
 const qx=p.x-eye.x,qz=p.z-eye.z
 for(let i=0;i<W*H/2;i++){
  const x=l.rays[4*i],y=l.rays[4*i+1],z=l.rays[4*i+2],w=l.rays[4*i+3]
  const t=max(.01,min((half.x*(x<0?-1:1)-qx)/(x||1e-5),min((half.y-p.y)/y,(half.z*(z<0?-1:1)-qz)/(z||1e-5))))
  const hx=qx+x*t,hy=p.y+y*t-eye.y,hz=qz+z*t,d=Math.hypot(hx,hy,hz)
  const a=Math.floor(((Math.atan2(hz,hx)/(2*PI)+.5)%1)*W),b=min(H-1,max(0,Math.floor((Math.asin(hy/d)/PI+.5)*H))),k=4*(b*W+min(W-1,a)),s=4*((i/W|0)+H/2)*W+4*(i%W)
  const open=1-min(1,l.room[k+3]),c0=(l.room[k]+open*l.sky[s])*w,c1=(l.room[k+1]+open*l.sky[s+1])*w,c2=(l.room[k+2]+open*l.sky[s+2])*w
  basis[0]=.282095;basis[1]=.488603*y;basis[2]=.488603*z;basis[3]=.488603*x;basis[4]=1.092548*x*y;basis[5]=1.092548*y*z;basis[6]=.315392*(3*z*z-1);basis[7]=1.092548*x*z;basis[8]=.546274*(x*x-y*y)
  for(let q=0;q<9;q++){const v=out[q],f=basis[q];v.x+=c0*f;v.y+=c1*f;v.z+=c2*f}
 }
 return out
}
// Means of a finer picture of directions, W by H.
export function coarse(data:Float32Array,w:number,h:number){
 const out=new Float32Array(4*W*H),n=new Float32Array(W*H)
 for(let j=0;j<h;j++){const r=cos(((j+.5)/h-.5)*PI);for(let i=0;i<w;i++){const k=(j*H/h|0)*W+(i*W/w|0),s=4*(j*w+i);n[k]+=r;for(let q=0;q<4;q++)out[4*k+q]+=r*data[s+q]}}
 for(let i=0;i<4*W*H;i++)out[i]/=n[i>>2]||1
 return out
}
let cachedRays:Float32Array|undefined
export function raysOf(){
 if(cachedRays)return cachedRays
 const out=new Float32Array(2*W*H)
 for(let j=0;j<H/2;j++)for(let i=0;i<W;i++){const el=(j+.5)/H*PI,a=((i+.5)/W-.5)*2*PI,r=cos(el),k=4*(j*W+i);out[k]=r*cos(a);out[k+1]=sin(el);out[k+2]=r*sin(a);out[k+3]=r*(2*PI/W)*(PI/H)}
 return cachedRays=out
}
// Precomputed trig table for 384x192 panorama assembly (reused across all venues).
const PANO_W=384,PANO_H=192
const panoCos=new Float32Array(PANO_W),panoSin=new Float32Array(PANO_W)
for(let i=0;i<PANO_W;i++){const a=((i+.5)/PANO_W-.5)*2*PI;panoCos[i]=cos(a);panoSin[i]=sin(a)}
const toHalf=T.DataUtils.toHalfFloat
function compactPanorama(all:Float32Array,w:number,h:number){
 const pw=w>>1,ph=h>>1,half=new Uint16Array(4*pw*ph)
 for(let j=0;j<ph;j++){
  const sy0=2*j,sy1=min(h-1,sy0+1)
  for(let i=0;i<pw;i++){
   const sx0=2*i,sx1=min(w-1,sx0+1)
   const k00=4*(sy0*w+sx0),k10=4*(sy0*w+sx1),k01=4*(sy1*w+sx0),k11=4*(sy1*w+sx1),o=4*(j*pw+i)
   for(let q=0;q<3;q++)half[o+q]=toHalf(min(60000,.25*(all[k00+q]+all[k10+q]+all[k01+q]+all[k11+q])))
   half[o+3]=15360 // 1.0 in half float
  }
 }
 const tex=new T.DataTexture(half,pw,ph,T.RGBAFormat,T.HalfFloatType)
 tex.mapping=T.EquirectangularReflectionMapping;tex.minFilter=tex.magFilter=T.LinearFilter;tex.wrapS=T.RepeatWrapping;tex.wrapT=T.ClampToEdgeWrapping
 tex.colorSpace=T.LinearSRGBColorSpace;tex.name='Venue panorama';tex.needsUpdate=true
 return tex
}

// The paint of the turf is made for a lens that looks down on lit blades: 1.5 parts of green to one of
// red and a third of blue. What a shirt gets from a lawn is a mixture: the blades mirror the sky over the
// ground, dry stalks and soil lie between them, and the shade inside the sward keeps a quarter. With the
// paint alone white breeches in the shade were yellow-green, 1.09 to 1.16 parts of green to one of red in the
// picture, and those of twelve riders in press photographs have .97 to 1.13. So the light that comes
// up has the colour of the turf that the stands see (web/daylit.ts), and as much of it as the place is pale.
export function upFromTurf(place?:string):[number,number,number]{
 const {green,pale,dry}=turfAt(place),bright=(v:readonly number[])=>.2126*v[0]+.7152*v[1]+.0722*v[2],mean=green.map((v,i)=>v+(pale[i]-v)*(.10+.45*dry)),by=.75*bright(mean)/bright(turf)
 return turf.map((v,i)=>by*v/mean[i]) as [number,number,number]
}
const quad=(fragmentShader:string,uniforms:Record<string,T.IUniform>)=>{
 const tri=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms,vertexShader:'varying vec2 at;void main(){at=position.xy*.5+.5;gl_Position=vec4(position,1.);}',fragmentShader:'varying vec2 at;'+fragmentShader}))
 tri.frustumCulled=false;const sc=new T.Scene();sc.add(tri);return {sc,done(){tri.geometry.dispose();(tri.material as T.Material).dispose()}}
}
// What the roof of a lane leaves of the light from around.
const inLane=.26,smooth=(a:number,b:number,x:number)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const skyThings=/^(Cloud layer|Photographed sky|Standing blades|Distant blades|Take-off spot|Approach marks|Shoe shade \d|Body shade|Loose (sand|grass)|Thrown footing|Flashes|Paper|Compacted sand|Pressed sand)$/
const lum=(v:{x:number,y:number,z:number})=>.2126*v.x+.7152*v.y+.0722*v.z

onVenue('bounce',({scene,course,low,sun})=>{
 const old=scene.getObjectByName('Diffuse surround') as T.LightProbe|undefined
 // Performance too: it is drawn once for a place. With the light of the open sky alone a bay in the hall of Paris was twice as bright as on Cinematic, and orange.
 if(!old||course.mode===2||!(scene.environment instanceof T.DataTexture))return
 const dress=course.mode===1,box:Box=dress?{x:-20,z:-72,w:40,l:84}:{x:-48,z:-64,w:96,l:128},eye=new T.Vector3(0,1.6,dress?-30:0)
 const sward=!course.home&&!course.circuit?.sand&&!dress?upFromTurf(stops[course.circuit?.site??0].place):[1,1,1]
 const first=scene.environment as T.DataTexture,wide=first.image.width,tall=first.image.height,far=first.image.data as unknown as Uint16Array
 // Lamps in a hall are too small for the cube. palace.ts brings a picture of them that has the right strength.
 const lamps=()=>{const t=scene.userData.hall as T.DataTexture|undefined;return t&&t.image.width===wide?t.image.data as unknown as Uint16Array:undefined}
 let stale=true,busy=false,relit=scene.userData.relit as number|undefined,ground:T.WebGLRenderTarget|undefined,mirror:T.WebGLRenderTarget|undefined,pano:T.DataTexture|undefined,look:Look|undefined,pair:T.Object3D|undefined,coat:T.Material[]=[]
 let base=1,inside:ReturnType<typeof lightAround>|undefined
 const beam=new T.Vector3(),up=new T.Vector3(),cloudy=!!(scene.getObjectByName('Distant shadow') as T.DirectionalLight|undefined)
 const rawAround=Array.from({length:9},()=>new T.Vector3())
 let shX=NaN,shY=NaN,shZ=NaN
 // The sky over open ground now, against the one of the pictures.
 const sky=()=>scene.userData.ambient as number??1
 // With `only` nothing is drawn: the driver hears which shaders these pictures will need.
 function capture(r:T.WebGLRenderer,only=false){
  const far_=scene.getObjectByName('Distant shadow') as T.DirectionalLight|undefined,colour=far_?.color.clone(),power=sun.intensity,tone=sun.color.clone()
  const target=r.getRenderTarget(),clear=r.getClearColor(new T.Color()),alpha=r.getClearAlpha(),automatic=r.shadowMap.autoUpdate,hidden:T.Object3D[]=[],cap=shade.bodyA.value[0].w
  const probes=scene.children.filter((o):o is T.LightProbe=>o instanceof T.LightProbe).map(o=>[o,o.intensity] as const),env=scene.environmentIntensity
  // Nor anybody else who rides here: he has his light from this picture, and moves on.
  scene.traverse(o=>{if(o.visible&&(o===pair||o.userData.beside||o.name.startsWith('Placed ')||skyThings.test(o.name)||o instanceof T.Sprite)){hidden.push(o);o.visible=false}})
  const size=[Math.round(box.w/texel),Math.round(box.l/texel)] as const,half=()=>new T.WebGLRenderTarget(...size,{type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
  const skyOnly=half(),both=half()
  try{
   shade.bodyA.value[0].w=0;far_?.color.setRGB(0,0,0);r.setClearColor(0,0);r.shadowMap.autoUpdate=true
   const above=new T.OrthographicCamera(-box.w/2,box.w/2,box.l/2,-box.l/2,.01,12);above.position.set(box.x+box.w/2,6,box.z+box.l/2);above.up.set(0,0,-1);above.lookAt(above.position.x,0,above.position.z);above.updateMatrixWorld()
   if(only){
    const all=scene.children;r.setRenderTarget(skyOnly)
    // Naming also takes what is hidden, and somebody without the light of the place is never drawn.
    try{scene.children=all.filter(o=>!hidden.includes(o)&&!o.name.startsWith('Placed '));r.compile(scene,above)}finally{scene.children=all}
    return
   }
   sun.intensity=0;r.setRenderTarget(skyOnly);r.clear();r.render(scene,above);r.shadowMap.autoUpdate=false
   // A white sun of one on top. Its own colour comes back in below, also while the weather turns.
   sun.intensity=1;sun.color.setRGB(1,1,1);r.setRenderTarget(both);r.clear();r.render(scene,above)
   sun.intensity=power;sun.color.copy(tone)
   if(!ground||ground.width!==size[0]||ground.height!==size[1]){
    ground?.dispose()
    ground=new T.WebGLRenderTarget(...size,{type:T.HalfFloatType,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,depthBuffer:false});ground.texture.name='Light from the ground'
   }
   // Rows run from the near corner on, as in the picture of the open sky.
   const join=quad(`uniform sampler2D a,b;uniform vec3 sward;void main(){vec2 p=vec2(at.x,1.-at.y);vec3 s=max(texture2D(a,p).rgb,1e-4),t=texture2D(b,p).rgb;gl_FragColor=vec4(min(s*mix(vec3(1.),sward,smoothstep(1.,1.2,s.g/s.r)),4.),clamp(dot(t-s,vec3(.2126,.7152,.0722))/dot(s,vec3(.2126,.7152,.0722)),0.,20.));}`,{a:{value:skyOnly.texture},b:{value:both.texture},sward:{value:new T.Vector3(...sward)}})
   r.setRenderTarget(ground);r.render(join.sc,new T.Camera());join.done()
   const faces=cubeOf(r,scene,eye)
   // One picture of all directions: the place, and the photographed sky where nothing stands before it.
   const shine=lamps(),w=PANO_W,h=PANO_H,all=new Float32Array(4*w*h),room=new Float32Array(4*w*h),skies=new Float32Array(4*w*h),c=[0,0,0,0]
   for(let j=0;j<h;j++){
    const el=((j+.5)/h-.5)*PI,y=sin(el),q=cos(el),sj=min(tall-1,(j+.5)*tall/h|0)*wide
    for(let i=0;i<w;i++){
     const k=4*(j*w+i),s=4*(sj+min(wide-1,(i+.5)*wide/w|0));faceAt(faces,q*panoCos[i],y,q*panoSin[i],c)
     const open=1-min(1,max(0,c[3]))
     for(let n=0;n<3;n++){const v=min(20,max(0,c[n]||0)+(shine?max(0,flat(shine[s+n])-.25):0)),o=flat(far[s+n]);room[k+n]=v;skies[k+n]=o;all[k+n]=v+open*o}
     room[k+3]=1-open;all[k+3]=1
    }
   }
   look={rays:raysOf(),room:coarse(room,w,h),sky:coarse(skies,w,h)}
   const core=engine();if(core){inside?.free();inside=lightAround(core,look)}
   shX=NaN // force fresh SH probe evaluation after capture
   // Share compact 192x96 panorama of the real venue (stands, roofs, trees + sky) so puddles.ts reflects it in 1 draw.
   pano?.dispose();pano=compactPanorama(all,w,h);scene.userData.venuePanorama=pano
   const tex=equirect(all,w,h,'The place around the ring'),maker=new T.PMREMGenerator(r);mirror?.dispose();mirror=maker.fromEquirectangular(tex);maker.dispose();tex.dispose()
   for(const m of coat)if(m instanceof T.MeshStandardMaterial)m.envMap=mirror.texture
   base=sky()
   // What the sky alone gives level ground, to take its colour out of the first picture again.
   const sum=new T.Vector3(),n=new T.Vector3(0,1,0);old!.sh.getIrradianceAt(n,sum);up.copy(sum)
  }finally{
   shade.bodyA.value[0].w=cap;if(far_&&colour)far_.color.copy(colour);sun.intensity=power;sun.color.copy(tone)
   for(const [o,v] of probes)o.intensity=v
   scene.environmentIntensity=env
   for(const o of hidden)o.visible=true
   skyOnly.dispose();both.dispose();r.shadowMap.autoUpdate=automatic;r.setClearColor(clear,alpha);r.setRenderTarget(target)
  }
 }
 const lit=(root:T.Object3D,list:T.Material[])=>root.traverse(o=>{if(o instanceof T.Mesh)for(const m of [o.material,o.userData.faint??[]].flat())if(!list.includes(m)&&!(m instanceof T.ShaderMaterial)){list.push(m);litByPlace(m,mirror!.texture,cloudy)}})
 // The second and the third come in for the prize-giving (web/show/honour/company.ts). They
 // stand beside him on the same sand. Without this the ground gave them no light at all.
 // So do the three who hand over the prize (`beside`, web/people/givers.ts).
 const guests=new Map<T.Object3D,T.Material[]>();let many=-1,youngest:T.Object3D|undefined
 scene.userData.nameLight=(r:T.WebGLRenderer)=>{pair??=pairIn(scene);if(stale&&pair)capture(r,true)}
 const before=scene.onBeforeRender
 scene.onBeforeRender=(...all)=>{
  before.apply(scene,all);const [r,,lens]=all
  if(busy||scene.overrideMaterial||(lens as T.PerspectiveCamera).far<=1)return
  if(!pair?.parent){
   pair=pairIn(scene);if(!pair)return
  }
  // Paris has another light for the prize-giving, web/light/palace.ts.
  if(scene.userData.relit!==relit){relit=scene.userData.relit;stale=true}
  if(stale){
   stale=false;busy=true
   try{capture(r);before.apply(scene,all)}finally{busy=false}
   place.groundLight.value=ground!.texture;place.groundBox.value.set(box.x,box.z,box.w,box.l);place.roomEye.value.copy(eye);place.roomHalf.value.set(dress?25:50,40,dress?46:64)
   if(!coat.length)lit(pair,coat)
  }
  // One may go and another come in the same moment, and then there are as many as before.
  if(scene.children.length!==many||scene.children[many-1]!==youngest){
   many=scene.children.length;youngest=scene.children[many-1]
   for(const [o,own] of guests)if(o.parent!==scene){guests.delete(o);coat=coat.filter(m=>!own.includes(m))}
   for(const o of scene.children)if((o.name.startsWith('Placed ')||o.userData.beside)&&!guests.has(o)){const own:T.Material[]=[];lit(o,own);guests.set(o,own);coat.push(...own)}
  }
  const at=shade.bodyAt.value,now=sky()/base;underAt.value.set(at.x,at.y,at.z)
  // What the sand gives back of the lamps that have no light of their own here.
  const throws=scene.userData.throws as number??1
  // The box ends at the gate. Behind it he stands under the roof of the lane, and what light
  // there is comes in through the gate. So he rides out of the dark into the hall.
  const lane=dress?0:smooth(60,66,abs(at.z)),kept=1-lane*(1-inLane-(1-inLane)*smooth(.03,.92,openAt(at.x,at.y+.4,at.z)))
  place.groundSky.value.setScalar(now*kept*throws)
  // The first picture carries the colour of the sky, so the sun is measured against that.
  beam.set(sun.color.r,sun.color.g,sun.color.b).multiplyScalar(sun.intensity)
  const grey=lum(up);place.groundSun.value.set(beam.x*grey/up.x,beam.y*grey/up.y,beam.z*grey/up.z).multiplyScalar(kept*throws)
  // His shadow lies where the sun throws the middle of his body, longer the lower it stands.
  const p=sun.position,t=sun.target.position,sx=p.x-t.x,sy=max(1,p.y-t.y),sz=p.z-t.z,a=shade.bodyA.value[0],b=shade.bodyB.value[0],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,hx=sx/sy,hz=sz/sy
  place.shadowTurn.value.set(dx/l,dz/l)
  place.shadowAt.value.set(at.x-hx*(at.y+.15),at.z-hz*(at.y+.15),1.05+.5*abs(hx*dx/l+hz*dz/l),.33+.62*abs(-hx*dz/l+hz*dx/l))
  // Re-evaluate 576-ray SH probe only when pair moves > 5 cm (room box is ~100m wide).
  const dshx=at.x-shX,dshy=at.y-shY,dshz=at.z-shZ
  if(Number.isNaN(shX)||dshx*dshx+dshy*dshy+dshz*dshz>.0025){
   shX=at.x;shY=at.y;shZ=at.z
   if(inside)inside.read(place.roomHalf.value,eye,underAt.value,rawAround);else harmonics(look!,place.roomHalf.value,eye,underAt.value,rawAround)
  }
  const scale=now*kept,out=place.around.value
  for(let i=0;i<9;i++)out[i].copy(rawAround[i]).multiplyScalar(scale)
  hair.open.value=dress?1:smooth(.10,.80,openAt(at.x,at.y+.6,at.z))
  place.faceGleam.value=scene.userData.gleam as number??1
  const {x:ax,y:ay,z:az}=sun.position,{x:bx,y:by,z:bz}=sun.target.position,above=lum(up)*now,ahead=lum(beam)*max(0,ay-by)/(Math.hypot(ax-bx,ay-by,az-bz)||1)
  place.evenSky.value=smooth(.27,.50,above/(above+ahead+1e-4))*smooth(.6,1.4,above)
  if(lamp.much){
   const {x,y,z}=lamp.to,lean=lamp.much/4.093
   out[0].addScaledVector(warm,lamp.much/3.545)
   out[1].addScaledVector(warm,lean*y)
   out[2].addScaledVector(warm,lean*z)
   out[3].addScaledVector(warm,lean*x)
  }
  for(let i=0;i<coat.length;i++){const m=coat[i];if(m instanceof T.MeshStandardMaterial){m.userData.mirror??=m.envMapIntensity;m.envMapIntensity=m.userData.mirror*scale}}
  shared.send(r)
 }
 return {change(){stale=true},dispose(){scene.onBeforeRender=before;ground?.dispose();mirror?.dispose();pano?.dispose();if(scene.userData.venuePanorama===pano)delete scene.userData.venuePanorama;inside?.free();if(place.groundLight.value===ground?.texture)place.groundLight.value=null;hair.open.value=1}}
})

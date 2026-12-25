// Living skin. The pictures say where the brown and the red pigment lie, how
// the surface slopes, how open it is to the sky and how thin the flesh is.
// The tone comes from the wardrobe, so every face can wear every skin.
// Made by tools/assets/people/skin.py.
import * as T from 'three'
import {movesPars,uniformsOf,type Felt,type Moves} from './face-shapes'
import {shadePars,shadeUniforms,type FaceShade} from '../faces/face-shadow'

export type SkinMaps={pigment:T.Texture,relief:T.Texture,shade:T.Texture,sun:T.Texture}
export type SkinLook={maps:SkinMaps,tone:readonly [number,number,number],shirt:T.Color,roots:number,beard:number,full?:readonly [number,number,number],drawn?:boolean,moves:Moves,felt:Felt,shade:FaceShade}

// The nine numbers of the light all round, read along any direction.
export const around=`
 vec3 soft_(vec3 n){
  #if defined(USE_LIGHT_PROBES)
   return max(vec3(0.),getLightProbeIrradiance(lightProbe,n));
  #else
   return vec3(0.);
  #endif
 }`
// Look for shade from a hand's breadth further towards the sun, past the
// helmet: the head knows its own shade far more finely.
export const beyond=`#include <shadowmap_vertex>
 #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
  {mat4 m_=directionalShadowMatrix[0];vDirectionalShadowCoord[0].z-=.32*length(vec3(m_[0].z,m_[1].z,m_[2].z));}
 #endif`
// In the loop over the suns the colour before the shadow is still at hand.
// The distant light gives none: its colour, below zero in green, says where the
// clouds are (web/light/clouds.ts), and read as light it makes a face glow red.
export function lamps(call:string){
 let chunk=T.ShaderChunk.lights_fragment_begin
 const from=chunk.indexOf('directionalLight = directionalLights[ i ]'),at=chunk.lastIndexOf('RE_Direct( directLight')
 if(from<0||at<from)throw Error('Unexpected directional lighting')
 const end=chunk.indexOf(';',at)+1
 chunk=chunk.slice(0,at)+call+chunk.slice(end)
 return chunk
}
const pars=`
 #if NUM_DIR_LIGHTS>3
  #define HALL 1.
 #else
  #define HALL 0.
 #endif
 uniform sampler2D pigment,relief,shade,sun;varying mat3 frame_;uniform vec3 tone_,shirt;uniform vec4 grown;uniform float deep,roots,beard,drawn;
 varying vec2 at_;varying vec3 bent_;varying float under_,meat_,round_,slid_;
 float red_,open2_,thin_,oil_,curve_,shut_,dull_,lid_,covered_;vec3 Ng_,Nb_,albedo_;
 ${around}
 ${shadePars}
 // A lamp seen by flesh with a radius: the edge of the light is as wide as
 // the light can travel under the surface, and red travels farthest.
 vec3 terminator(vec3 c,vec3 w){vec3 x=c/w;return c/(1.+exp(-1.6*x-.07*x*x*x))+w*.3989*exp(-.5*x*x);}
 float lobe(float a,float nh,float nv,float nl){float a2=a*a,d=nh*nh*(a2-1.)+1.;return .31831*a2/(d*d)*.5/max(mix(2.*nl*nv,nl+nv,a),1e-4);}
 // The edges between which the sun reaches this point, for one of twelve bearings.
 vec2 arc(float k,float wide){vec2 t=vec2(mod(k,6.),floor(k/6.)),u=clamp(at_,vec2(.006),vec2(.994));vec2 a=vec2((t.x+u.x)/6.,1.-(t.y+1.-u.y)/4.);return vec2(texture2D(sun,a,wide).r,texture2D(sun,a-vec2(0.,.5),wide).r);}
 // The shade of peak, nose, chin and strap, drawn for this head alone. The
 // shadow picture of the ring is far too coarse for a face.
 float reach(vec3 L){
  if(under_<-.5)return .85*open2_;
  if(meat_>.5)return .1;
  vec3 h=transpose(frame_)*L;h=normalize(h);float e=asin(clamp(h.y,-1.,1.))*.31831+.5,az=mod(atan(h.z,h.x)*1.909859+12.,12.),k=floor(az);
  float full_=smoothstep(.0,.5,dot(Ng_,L));
  // Light that only grazes the cheek draws no sharp edges on it. Read finely, the evening sun left cracks beside the nose.
  float wide=mix(3.2,mix(1.3,2.9,HALL),full_);vec2 g=mix(arc(k,wide),arc(mod(k+1.,12.),wide),az-k);float soft=mix(.120,mix(.024,.105,HALL),full_);
  // Slits of sun between peak and nose are narrower than twelve bearings can tell.
  float free_=smoothstep(-soft,soft,e-g.x)*smoothstep(-soft,soft,g.y-e)*smoothstep(.05,.24,g.y-g.x);
  // A lamp of a hall is a wall of lamps, and there are four of them: no edge beside the nose, and never quite dark.
  free_=mix(free_,1.,.85*covered_);
  return mix(free_,.24+.76*free_,HALL*step(.12,open2_));
 }
 void flesh(int lamp_,vec3 L,vec3 full,vec3 lit,vec3 V,vec3 N,float rough,inout ReflectedLight sum){
  float shadow=clamp(max(lit.r,max(lit.g,lit.b))/max(max(full.r,max(full.g,full.b)),1e-5),0.,1.);
  // The first lamp has a picture of its own of what stands before this face. The others read the arcs.
  vec3 own=lamp_==0&&faceOn>.5&&meat_<.5?faceShade(-vViewPosition,Ng_,.0024*(1.-.5*deep)):vec3(reach(L));lit*=own.g;
  // Where a lamp only grazes the cheek, pores and fine lines would each catch it alone: pale flecks.
  N=normalize(mix(Ng_,N,mix(.30,1.,smoothstep(.05,.50,dot(Ng_,L)))));
  vec3 soft=clamp(vec3(pow(shadow,.80),pow(shadow,.97),shadow),0.,1.)*own;
  vec3 c=vec3(dot(normalize(mix(N,Ng_,.86)),L),dot(normalize(mix(N,Ng_,.52)),L),dot(normalize(mix(N,Ng_,.30)),L));
  vec3 w=clamp(vec3(3.7,1.35,.80)*curve_,vec3(.05,.02,.012),vec3(.42,.25,.17))*(1.-.45*deep);
  // Skin that a strap or a helmet covers sees little of the lamp's halo either.
  vec3 wrap=mix(vec3(max(dot(N,L),0.)),terminator(c,w),smoothstep(.10,.55,open2_));
  sum.directDiffuse+=full*soft*wrap*albedo_*.31831*mix(.06,1.,smoothstep(.08,.44,open2_));
  // Light that has crossed an ear or the wing of the nose.
  float back=max(0.,-dot(Ng_,L));float out_=smoothstep(-.45,.15,dot(normalize(vec3(L.x,L.y,L.z)),normalize(bent_)));
  // Behind a lid lies the eye and not the sky: nothing comes through there.
  sum.directDiffuse+=full*thin_*thin_*(back*.85+.03)*out_*open2_*vec3(.055,.012,.006)*(1.-.75*deep)*(1.-lid_)*mix(.55,1.,smoothstep(.055,.070,abs(body.z)));
  float nl=max(dot(N,L),0.),nv=max(dot(N,V),1e-3);vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),lh=max(dot(L,H),0.);
  float f=.028+.972*pow(1.-lh,5.),a=rough*rough;
  // A film of oil over a rougher skin.
  float wet=max(red_*.55,shut_);
  float s=mix(lobe(clamp(a*1.4,.05,1.),nh,nv,nl),lobe(clamp(a*.62,.020,1.),nh,nv,nl),.12+.14*oil_+.34*wet);
  sum.directSpecular+=lit*nl*f*s*dull_*(1.-.55*under_);
  // Down on the cheek catches light along the outline.
  float rim=pow(1.-nv,3.5)*(.35+.65*max(0.,dot(N,L)))*smoothstep(-.35,.35,dot(N,L));
  sum.directDiffuse+=lit*rim*vec3(.050,.042,.036)*(1.-red_);
 }`

export function skinMaterial({maps,tone,shirt,roots,beard,full,drawn,moves,felt,shade}:SkinLook){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,metalness:0})
 const deep=T.MathUtils.clamp((.53-tone[0])/.43,0,1)
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{pigment:{value:maps.pigment},relief:{value:maps.relief},shade:{value:maps.shade},sun:{value:maps.sun},tone_:{value:new T.Vector3(...tone)},shirt:{value:shirt},deep:{value:deep},roots:{value:roots},beard:{value:beard},grown:{value:new T.Vector4(...(full??[0,0,0]),full?1:0)},/* Without single hairs the brow is only this ground, so it is drawn stronger. */drawn:{value:drawn?1.5:0}},uniformsOf(moves,felt),shadeUniforms(shade))
  shader.vertexShader='attribute vec3 _rest,_bent;attribute vec4 color;varying vec3 body,bent_;varying vec2 at_;varying float under_,meat_,round_,slid_;varying mat3 frame_;\n'+movesPars+shader.vertexShader
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n feel();objectNormal=normalize(objectNormal+faceTurn);')
   .replace('#include <defaultnormal_vertex>',`#include <defaultnormal_vertex>
    {vec3 keep=objectNormal;objectNormal=normalize(_bent+.6*faceTurn);
     #include <skinnormal_vertex>
     bent_=normalMatrix*objectNormal;objectNormal=keep;}`)
   .replace('#include <shadowmap_vertex>',`${beyond}
    #ifdef USE_SKINNING
     frame_=mat3(viewMatrix)*mat3(modelMatrix)*mat3(skinMatrix);
    #else
     frame_=mat3(modelViewMatrix);
    #endif`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
 body=_rest*2.;
 // Where the chin strap lies the cheek is held. Without that a wide smile swelled over the leather and left its edge standing there as a dark line.
 {float held_=smoothstep(.80,.50,color.b)*smoothstep(-.022,-.036,body.y)*smoothstep(-.108,-.096,body.y)*smoothstep(.036,.043,abs(body.z))*step(.5,color.a);transformed+=faceWay*(1.-.7*held_);}
 // The chin strap stays where it is when the cheek slides under it. The shade that is drawn on the skin for it does not count then.
 slid_=smoothstep(.0006,.0026,length(faceWay))*smoothstep(-.030,-.045,body.y)*smoothstep(.034,.042,abs(body.z));
 // The inside of the cheeks keeps clear of the back teeth, but in a wide smile it must not come out through the cheek.
 if(color.a<.15&&body.y<-.040&&body.y>-.095)transformed.z+=sign(body.z)*.010*smoothstep(.016,.008,body.x)*smoothstep(.008,.016,abs(body.z))*(1.-clamp(.6*(faceNow[1].w+faceNow[2].x)+.6*faceNow[3].w,0.,1.)*smoothstep(.022,.034,abs(body.z)));
 // A hollow cheek is thin: what lies inside goes further in as soon as the smile stretches it.
 if(color.a<.15)transformed.z-=sign(body.z)*.0105*clamp(.8*(faceNow[1].w+faceNow[2].x)+faceNow[3].w,0.,1.)*smoothstep(.016,.028,abs(body.z));
 at_=uv;under_=color.r;meat_=1.-color.a;round_=color.g*.33;
 // Teeth, gums and tongue: alpha .3, red the enamel, green how open the mouth lets them lie.
 if(color.a>.15&&color.a<.5){under_=-1.-color.r;round_=color.g*mix(.10,1.,clamp(3.*faceNow[2].y+1.6*faceNow[3].w+faceNow[3].z+.7*max(faceNow[1].w,faceNow[2].x),0.,1.));meat_=1.;
  // A smile widens the lips more than the row behind them. It follows a little, so that the far corner is no hole.
  float w_=clamp(.45*(faceNow[1].w+faceNow[2].x)+.6*faceNow[3].w,0.,1.)*smoothstep(.009,.023,abs(body.z));transformed+=w_*vec3(.0048,0.,sign(body.z)*.0038);}`)
  shader.fragmentShader='varying vec3 body;\n'+shader.fragmentShader
   .replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>\n'+pars)
   .replace('#include <map_fragment>',`
    vec3 p_=texture2D(pigment,at_).rgb,s_=texture2D(shade,at_).rgb;
    float brown=(p_.r-.5)/.22,blood=(p_.g-.5)/.22;red_=p_.b/.9;
    {float s0=smoothstep(.86,.60,s_.r)*slid_;s_.r=mix(s_.r,.84,s0);covered_=s0;}
    open2_=s_.r;thin_=s_.g;oil_=s_.b;shut_=0.;dull_=1.;
    lid_=(1.-step(.5,meat_))*smoothstep(.009,.014,abs(body.z))*smoothstep(.056,.048,abs(body.z))*smoothstep(-.020,-.012,body.y)*smoothstep(.026,.016,body.y)*smoothstep(-.05,-.03,body.x);
    if(meat_>.5){brown=1.7;blood=1.9;red_=.55;open2_=.11;thin_=0.;oil_=.4;shut_=.8;}
    // Brown pigment takes blue first, blood takes green. Deep skin shows its
    // blood less and its lips keep more brown.
    vec3 brown_=vec3(.30,.56,.88)*(.62+.38*deep),blood_=vec3(.055,.34,.27)*(1.-.45*deep);
    vec3 lips=mix(vec3(.34,.82,.64),vec3(.06,.24,.16),deep);
    // Past a certain depth it is no longer pigment but the roots of hairs, and those are plain dark.
    albedo_=tone_*exp(-brown_*min(brown,1.4)-1.5*roots*max(brown-1.2,0.)-blood_*blood-.78*lips*red_*(1.+.35*brown));
    // Under the hairs of a brow the ground is plain dark, not brown.
    if(body.y>.004&&body.y<.056){float b_=max(brown-.50,0.)*smoothstep(.004,.012,body.y)*smoothstep(.056,.046,body.y);albedo_*=exp(vec3(1.,.96,.88)*(brown_*b_-(drawn>0.?1.9*roots+drawn:1.2*roots)*b_));}
    // Shaved this morning: the stubs under the skin are plain dark, and through skin that looks blue.
    if(beard>0.&&meat_<.5){float z_=beard*smoothstep(-.040,-.056,body.y)*smoothstep(.066,.050,abs(body.z))*smoothstep(-.02,.02,body.x)*(1.-red_),b_=max(brown-.05,0.);albedo_*=exp(z_*(brown_*min(b_,1.4)*.85-vec3(.60,.56,.50)*min(b_,1.6)));}
    // A beard that stands: beyond a half it is hair, and what is drawn here is its ground, darker towards the skin.
    if(grown.a>.5&&meat_<.5){float z_=smoothstep(-.026,-.036,body.y)*smoothstep(-.100,-.084,body.x),b_=smoothstep(.40,1.50,brown)*z_;albedo_=mix(mix(albedo_,tone_*exp(-brown_*.45-blood_*blood-.78*lips*red_),z_),grown.rgb*vec3(1.10,.96,.82)*(.20+.24*smoothstep(.75,1.75,brown)),b_*.74);
     // Fair hair shows what lies under it: no black hole there, but its own shade.
     float u_=smoothstep(-.012,-.028,body.x)*smoothstep(.040,.050,abs(body.z))*smoothstep(-.082,-.072,body.y);u_=max(u_,smoothstep(-.10,-.115,body.x)*smoothstep(-.082,-.072,body.y));open2_=max(open2_,.42*u_);}
    // Behind the lips and in the nose it is dark.
    if(meat_<.5)albedo_*=mix(.30,1.,smoothstep(.02,.14,open2_));
    if(under_<-.5){open2_=clamp(round_,.03,1.);red_=0.;oil_=.7;shut_=.5;albedo_=mix(mix(vec3(.36,.115,.10),vec3(.22,.075,.055),deep),vec3(.50,.435,.335),-1.-under_);}
    albedo_=clamp(albedo_,0.,.92);
    // Lids are thin and pale brown. In the shade of the peak their colour would add up to orange.
    albedo_=mix(albedo_,vec3(dot(albedo_,vec3(.35,.50,.15)))*vec3(1.16,.98,.84),.42*lid_*(1.-deep));
    diffuseColor.rgb=albedo_;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.70,.345,oil_);roughnessFactor=mix(roughnessFactor,.36,red_*.8);if(shut_>0.)roughnessFactor=.30;')
   .replace('#include <normal_fragment_maps>',`
    Ng_=normalize(vNormal)*(gl_FrontFacing?1.:-1.);Nb_=normalize(bent_);
    {
     // Slopes are true slopes, millimetre to millimetre, along the sheet.
     vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 a0=dFdx(at_),a1=dFdy(at_);float det=a0.x*a1.y-a1.x*a0.y;
     vec3 t_=q0*a1.y-q1*a0.y,b_=q1*a0.x-q0*a1.x;float s=det<0.?-1.:1.;t_=normalize(t_*s+1e-12);b_=normalize(b_*s+1e-12);
     vec2 r_=vec2(texture2D(relief,vec2(at_.x*.5,at_.y)).r,texture2D(relief,vec2(at_.x*.5+.5,at_.y)).r);
     r_=meat_>.5?vec2(0.):(r_-.50196)*1.9;
     normal=normalize(Ng_-t_*r_.x-b_*r_.y);
     // The walls of a crease are shade, not wet lines: the steeper, the duller.
     float steep_=dot(r_,r_);roughnessFactor+=.34*smoothstep(.015,.20,steep_)*(1.-.7*red_);dull_=1.-.62*smoothstep(.012,.16,steep_)*(1.-red_);
     // What the lens can no longer separate makes the skin a little rougher.
     float px=length(fwidth(at_))*2048.;roughnessFactor=clamp(roughnessFactor+.05*smoothstep(1.,6.,px),.2,.9);
     // How tightly the head itself is rounded, one over millimetres.
     curve_=under_<-.5?.05:clamp(round_,.006,.33);
    }`)
   .replace('#include <lights_fragment_begin>',lamps('flesh(UNROLLED_LOOP_INDEX,directLight.direction,directionalLight.color.g<0.?vec3(0.):directionalLight.color,directLight.color,geometryViewDir,normal,material.roughness,reflectedLight);')
    .replace('irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );',// The less it sees, the more the light leans away from what stands in the way.
     'irradiance+=mix(soft_(Ng_),soft_(normalize(Nb_+(Nb_-Ng_)*(1.-open2_)*1.3)),clamp(1.45-open2_,0.,1.));{vec3 g_=soft_((viewMatrix*vec4(0.,-1.,0.,0.)).xyz);float l_=dot(irradiance,vec3(.30,.55,.15)),s_=dot(g_,vec3(.30,.55,.15));/* Under a peak the light comes from the ground, the coat and the neck of the horse, not from the blue of the sky. */irradiance=mix(irradiance,l_*mix(vec3(1.11,.995,.80),g_/max(s_,1e-4),.30),mix(.72,.38,smoothstep(.45,1.,open2_))*(1.-.55*lid_));}'))
   .replace('#include <aomap_fragment>',`
    // Light that is thrown about in a hollow of skin comes out redder.
    {float a=clamp(open2_,.02,1.);vec3 k=clamp(albedo_*.8,0.,1.);k=mix(k,vec3(dot(k,vec3(.3,.55,.15))),.80*lid_);vec3 many=a/(1.-k*(1.-a)*.85);
     // Light from all round has crossed more skin than light from one lamp.
     reflectedLight.indirectDiffuse*=many*mix(vec3(1.06,.985,.955),vec3(1.03,1.,.98),deep);
     float nv=clamp(dot(normal,geometryViewDir),0.,1.);vec3 r_=reflect(-geometryViewDir,normal);
     float seen=smoothstep(-.35,.55,dot(r_,Nb_))*mix(a*a,1.,.25*a);
     reflectedLight.indirectSpecular*=seen*.9*dull_;
     reflectedLight.indirectDiffuse+=soft_(normal)*pow(1.-nv,3.5)*a*vec3(.030,.026,.023)*(1.-red_);}
    if(under_>.5){reflectedLight.directDiffuse*=shirt/max(albedo_,vec3(.01));reflectedLight.indirectDiffuse*=shirt/max(albedo_,vec3(.01));}`)
 }
 m.customProgramCacheKey=()=>'living-skin-6'
 return m
}

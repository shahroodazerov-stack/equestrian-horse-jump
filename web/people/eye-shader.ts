// An eye that lives: a cornea that stands out over a sunken iris, a white with
// blood in it, shade from the lids, a line of tears, and the horizon and the
// sunlit ground mirrored in it, which is what tells a glance from a hole.
import * as T from 'three'
import {around,beyond,footing,lamps} from './skin-shader'
import {shadePars,shadeUniforms,type FaceShade} from '../faces/face-shadow'

// Middle bearing, half width, heights of the two corners, then three numbers
// each for the curve of the upper and the lower lid. From dress.py.
export type Lids=readonly number[]
export type EyeState={turn:{value:T.Matrix3},shut:{value:number}}
export const eyeState=():EyeState=>({turn:{value:new T.Matrix3()},shut:{value:0}})
export type Iris={outer:readonly [number,number,number],inner:readonly [number,number,number],ring:number}
export const irises:Iris[]=[
 {outer:[.046,.023,.010],inner:[.135,.066,.024],ring:.62},                  // hazel brown
 {outer:[.018,.0085,.0045],inner:[.052,.022,.0085],ring:.5},                 // dark brown
 {outer:[.060,.092,.098],inner:[.135,.135,.088],ring:.70},                  // grey green
 {outer:[.036,.062,.106],inner:[.100,.142,.178],ring:.72},                  // blue, with the grey in it that every blue eye has
 {outer:[.024,.0115,.0058],inner:[.078,.034,.0125],ring:.45},               // very dark brown
 {outer:[.060,.090,.070],inner:[.170,.172,.094],ring:.58}]                  // grey green, lighter than the third

const shape=`
 // The ball has a radius of one. The rim of the cornea lies at .375 rad.
 const float LIM=.375;uniform float dome,far_;
 float ballR(float th){float c=cos(th),s=sin(th);float o=far_*c+sqrt(max(dome*dome-far_*far_*s*s,0.));return th<LIM+.02?max(1.,o):1.;}`
export function eyeMaterial(o:{iris:Iris,lids:[Lids,Lids],globe:number,brim:readonly number[],skin:readonly [number,number,number],state:EyeState,shade:FaceShade,tears?:{value:number}}){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.08,metalness:0})
 const R=.0086/o.globe,x0=Math.cos(.375)-Math.sqrt(R*R-Math.sin(.375)**2)
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{outer:{value:new T.Vector3(...o.iris.outer)},inner:{value:new T.Vector3(...o.iris.inner)},ring:{value:o.iris.ring},lids:{value:[...o.lids[0],...o.lids[1]]},turn:o.state.turn,shut:o.state.shut,
   dome:{value:R},far_:{value:x0},brim:{value:new T.Vector3(...o.brim)},flesh_:{value:new T.Vector3(...o.skin)},ball_:{value:o.globe},tears:o.tears??{value:0}},shadeUniforms(o.shade))
  shader.vertexShader='attribute vec3 _rest;attribute vec4 color;varying vec3 ball,ve;varying float side_;varying mat3 frame_;uniform float shut,ball_;'+shape+'\n'+shader.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n ball=_rest*2.;side_=color.r>.5?1.:-1.;\n // A closing lid presses the clear front back into its socket.\n transformed-=normalize(normal)*(max(0.,ballR(acos(clamp(normalize(_rest).x,-1.,1.)))-1.)*ball_+.0003)*smoothstep(.12,.5,shut);')
   .replace('#include <shadowmap_vertex>',beyond)
   .replace('#include <project_vertex>',`#include <project_vertex>
    #ifdef USE_SKINNING
     frame_=mat3(modelViewMatrix)*mat3(skinMatrix);
    #else
     frame_=mat3(modelViewMatrix);
    #endif`)
  shader.fragmentShader='varying vec3 ball,ve;varying float side_;varying mat3 frame_;\n'+shader.fragmentShader
   .replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
    uniform vec3 outer,inner,brim,flesh_;uniform float ring,shut,tears;uniform float lids[20];uniform mat3 turn;
    ${shape}
    ${around}
    ${footing}
    float hh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
    float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
    ${shadePars}
    float iris_,lid_,wet_,tear_;vec3 bowl_,clear_,tone_;
    void lamp(int lamp_,vec3 L,vec3 lit,vec3 V,inout ReflectedLight sum){
     // Peak, nose and lids keep the sun out.
     if(lamp_==0&&faceOn>.5)lit*=faceShade(-vViewPosition,normalize(vNormal),.0006).g;
     else {vec3 h=normalize(transpose(frame_)*L);float az=atan(h.z*side_,h.x),top=brim.x+brim.y*az+brim.z*az*az;lit*=1.-smoothstep(top-.03,top+.04,asin(clamp(h.y,-1.,1.)));}
     // The white takes less of it than the skin round it: a lamp from above meets it at a flat angle, below the lashes. In the
     // beam of the prize-giving whoever looked up at the flags had two white slits.
     // The iris is a bowl: the side away from the lamp lights up.
     float w=max(0.,dot(normalize(vNormal),L)*.80+.20),b=max(0.,dot(bowl_,L));
     sum.directDiffuse+=lit*tone_*.31831*mix(w*vec3(.66,.62,.59),vec3(b*1.5),iris_)*lid_;
     vec3 H=normalize(L+V);float nh=max(dot(clear_,H),0.),lh=max(dot(L,H),0.),a2=.0009,d=nh*nh*(a2-1.)+1.;
     // The line of tears stands up from the lid and has a light of its own.
     vec3 t2=normalize(clear_+.80*normalize(frame_*(transpose(turn)*vec3(0.,1.,0.))));float th_=max(dot(t2,H),0.),e_=th_*th_*(.012-1.)+1.;sum.directSpecular+=min(lit*.31831*.012/(e_*e_)*.25*.05*tear_,vec3(5.));
     sum.directSpecular+=min(lit*.31831*a2/(d*d)*.25*(.024+.976*pow(1.-lh,5.))*step(0.,dot(clear_,L)),vec3(14.))*smoothstep(.0,.05,lid_-.3);
    }
    // What the mirror shows: the surroundings below the peak, the dark inside
    // of the peak above it, the rider's own cheek at the very bottom.
    vec3 mirror(vec3 r,vec3 V,float dull){
     vec3 h=turn*(transpose(frame_)*r);h=normalize(h);float el=asin(clamp(h.y,-1.,1.)),az=atan(h.z*side_,h.x);
     float top=brim.x+brim.y*az+brim.z*az*az,under=smoothstep(top-.05,top+.03,el)*step(-.2,h.x);
     #if defined(USE_ENVMAP)
      vec3 v=envMapRotation*inverseTransformDirection(r,viewMatrix);vec3 sky=textureCubeUV(envMap,v,dull).rgb*envMapIntensity;
     #else
      vec3 sky=soft_(r)*.31831;
     #endif
     vec3 ground=soft_((viewMatrix*vec4(0.,-1.,0.,0.)).xyz)*.31831;
     // A lawn before a low sun drew a green line round the iris. Most of it lies behind the horse, the lap and the lashes.
     sky=mix(dot(sky,vec3(.30,.55,.15))*vec3(1.03,1.,.94),sky,.35);
     sky=mix(sky,ground*vec3(.10,.10,.12),under);
     return mix(sky,flesh_*ground*1.2,smoothstep(-.75,-1.15,el+.35*max(0.,-az)));
    }`)
   .replace('#include <map_fragment>',`
    vec3 b_=normalize(ball),h_=turn*b_;float th=acos(clamp(b_.x,-1.,1.));
    int k_=side_>0.?10:0;float az=atan(h_.z*side_,h_.x),el=asin(clamp(h_.y,-1.,1.)),t_=(az-lids[k_])/lids[k_+1],w_=sqrt(max(0.,1.-t_*t_)),line_=mix(lids[k_+2],lids[k_+3],t_*.5+.5);
    float up_=line_+w_*(lids[k_+4]+lids[k_+5]*t_+lids[k_+6]*t_*t_)-shut*.72*cos(az),down_=line_+w_*(lids[k_+7]+lids[k_+8]*t_+lids[k_+9]*t_*t_);
    float du=up_-el,dd=el-down_;
    // Rest pose geometry of the clear front, and where the bent ray meets the iris.
    vec3 P=b_*ballR(th),nc=normalize(mix(b_,normalize(P-vec3(far_,0.,0.)),smoothstep(LIM+.05,LIM-.03,th)));
    clear_=normalize(frame_*nc);
    vec3 v_=normalize(transpose(frame_)*normalize(vViewPosition)),r_=refract(-v_,nc,.727);
    float flat_=.905;vec3 q=P+r_*((P.x-flat_)/max(-r_.x,.15));vec2 i_=q.yz/.352;float rho=length(i_),an=atan(i_.y,i_.x);
    vec2 dir_=i_/max(rho,1e-3);
    float px=length(fwidth(i_));
    // Threads run in from the edge, stand in two rings, and leave small pits.
    float a_=nn(vec3(dir_*11.,rho*1.3))*.55+nn(vec3(dir_*27.,rho*2.1))*.45,fine=nn(vec3(dir_*63.,rho*3.7)),wavy=nn(vec3(dir_*5.,3.));
    a_=mix(a_,fine,.35*exp(-px*14.));float collar=.47+.07*(wavy-.5);
    vec3 iris=mix(inner,outer,smoothstep(collar-.10,collar+.22,rho+.20*(a_-.5)));
    iris*=.42+1.25*a_*a_+.42*exp(-pow((rho-collar)/.07,2.));
    iris*=1.-.55*smoothstep(.62,.35,nn(vec3(dir_*7.,rho*4.5+2.)))*smoothstep(collar,collar+.15,rho);
    iris*=1.-ring*smoothstep(.68,1.02,rho);
    float pupil=.285+.012*(nn(vec3(dir_*4.,9.))-.5);iris=mix(vec3(.0025),iris,smoothstep(pupil-.02-px,pupil+.03+px,rho));
    // The white is warm, bluish where it is thin beside the iris, pink towards the corners.
    float out_=smoothstep(.50,1.05,abs(t_)),thin=exp(-pow((th-LIM-.03)/.10,2.));
    vec3 white=mix(vec3(.415,.365,.315),vec3(.30,.305,.310),.6*thin);white=mix(white,vec3(.47,.265,.215),.72*out_);
    float vein=smoothstep(.030,.0,abs(nn(b_*vec3(9.,31.,13.)+2.5*nn(b_*9.))-.5))*smoothstep(.48,.95,th)*exp(-length(fwidth(b_))*30.);
    white=mix(white,vec3(.42,.09,.06),.62*vein);white*=(.94+.10*nn(b_*17.))*mix(vec3(1.),vec3(.80,.72,.61),clamp((.50-flesh_.r)*3.,0.,1.));
    // Water in the eyes: the white reddens first, from the corners and from below.
    float full_=min(abs(tears),1.);white=mix(white,vec3(.47,.215,.17),full_*(.16+.34*smoothstep(.35,.0,dd)+.24*out_+.35*vein));
    // The small pink mound in the inner corner.
    float mound=smoothstep(-.80,-.93,t_+.05*(nn(b_*40.)-.5));white=mix(white,vec3(.52,.20,.155),mound);
    iris_=smoothstep(1.06,.94,th/LIM+.05*(nn(b_*23.)-.5));tone_=mix(white,iris,iris_);
    bowl_=normalize(frame_*normalize(vec3(1.,-i_*.42)));
    // Shade of the upper lid and its lashes, and a little from the lower one.
    // It goes with how far the eye stands open. Counted from wide open lids, an eye narrowed against the sun was black from
    // lid to lid, and in photographs its white is nearly as bright as the skin beside it.
    float narrow_=pow(clamp((up_-down_)/.62,.30,1.),.85),u2=du/narrow_,d2=dd/narrow_;
    lid_=mix(.05,1.,smoothstep(-.02,.42,u2)*.8+.2*smoothstep(.0,.16,u2))*mix(.42,1.,smoothstep(-.02,.15,d2));
    // The lashes draw a comb of shade below the edge of the lid.
    lid_*=1.-.34*smoothstep(.34,.06,du)*smoothstep(.35,.75,nn(vec3(az*34.+3.*el,2.,side_*5.)))*exp(-fwidth(az)*26.);lid_*=mix(1.,.62,smoothstep(.72,1.,abs(t_)));
    // The inner corner is wet flesh and lies open. In the shade of the lids it was a black wedge.
    lid_=max(lid_,.46*smoothstep(-.66,-.90,t_));
    wet_=smoothstep(.0,.045,du)*mix(.4,1.,smoothstep(.0,.02,dd));
    // Then it stands on the lower lid, higher in the middle, bends what lies behind it and ends in a fine dark line.
    float hi_=.052+full_*(.105+.030*w_+.012*sin(az*7.+side_));
    tear_=smoothstep(hi_,hi_-.030-.030*full_,dd)*smoothstep(-.014,.006,dd)*w_*(.75+.5*nn(vec3(az*9.,1.,side_)));
    tone_*=1.-.42*full_*exp(-pow((dd-hi_)/.016,2.))*w_;tone_*=1.+.30*full_*tear_;
    diffuseColor.rgb=tone_;`)
   .replace('#include <normal_fragment_maps>','normal=clear_;')
   .replace('#include <lights_fragment_begin>',lamps('stands(UNROLLED_LOOP_INDEX,directionalLight.color,directLight.color);lamp(UNROLLED_LOOP_INDEX,directLight.direction,directLight.color,geometryViewDir,reflectedLight);')
    .replace('irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );','irradiance+=vec3(0.);'))
   .replace('#include <lights_fragment_maps>','')
   .replace('#include <lights_fragment_end>',`
    {// By day and under a peak an eye is a dark slit. In photographs of riders the ball is darker than the skin round it, white
     // and iris hardly differ, and at most one small dull light stands in it: brow, lid and lashes keep the sky away, and what
     // is left comes from below. Ours shone out of the shade. In a hall and at dusk the lamp beside the lens lights it.
     float peak_=1.;
     #if NUM_DIR_LIGHTS>0
      // Below a deep blue sky a trace of that lamp is left. It must not turn the shade off: the eyes were milky there.
      peak_=1.-smoothstep(.35,.80,besideLens().g/max(.17*directionalLights[0].color.g,1e-4));
     #endif
     // How open a place lies follows from the lids and not from the ball: what the ball carried with it came up from behind
     // the lower lid when the eye looked up, as a grey sea with a jagged shore.
     float open2=mix(.55,1.,smoothstep(-.01,.17,d2));vec3 Nb=normalize(frame_*vec3(1.,-.12,.22*side_)+.35*normalize(vNormal));
     vec3 all_=mix(soft_(Nb),soft_(normalize(vNormal)),open2*.5)*open2*stand_+besideLens()*.55*mix(open2,1.,.5);
     // What enters by the clear front gathers in the iris.
     reflectedLight.indirectDiffuse+=all_*.31831*tone_*lid_*mix(vec3(.76,.69,.63)*mix(.80,1.,smoothstep(.0,.40,d2)),vec3(1.5),iris_)*mix(1.,mix(1.05,.72,iris_),peak_);
     vec3 r=reflect(-geometryViewDir,clear_);float f=.026+.45*pow(1.-max(0.,dot(clear_,geometryViewDir)),5.);
     reflectedLight.indirectSpecular+=mix(1.,stand_,.5)*mirror(r,geometryViewDir,.03)*mix(1.,.30,peak_)*f*wet_*mix(1.2,1.15,iris_)*(1.-.85*exp(-pow((th-LIM-.02)/.075,2.)));
     // The light in the eye: the brightest patch of sky below the peak, on the side of the sun. Where it stands follows
     // from the lens, but it is kept where a photographer wants it, high at the edge of the iris and never in the pupil,
     // and below the lid. Both eyes have it in the same place, or they look at two things. From far away it is less
     // than a point wide: then it is drawn wider and weaker, so that no eye loses it.
     #if NUM_DIR_LIGHTS>0
      vec3 s_=turn*(transpose(frame_)*directionalLights[0].direction);float sun_=sign(s_.z);
      vec3 half_=normalize(normalize(transpose(frame_)*geometryViewDir)+transpose(turn)*normalize(vec3(1.,tan(brim.x-.13),.42*sun_)));
      vec3 ahead_=turn*vec3(1.,0.,0.);float t0=clamp((atan(ahead_.z*side_,ahead_.x)-lids[k_])/lids[k_+1],-1.,1.),roof_=mix(lids[k_+2],lids[k_+3],t0*.5+.5)+sqrt(1.-t0*t0)*(lids[k_+4]+lids[k_+5]*t0+lids[k_+6]*t0*t0)-shut*.72-asin(ahead_.y);
      vec2 at_=half_.yz/.52;at_.x=clamp(at_.x,.34,.62);at_*=clamp(length(at_),.52,.70)/max(length(at_),1e-3);at_.x=min(at_.x,roof_/LIM-.26);
      vec2 off_=normalize(transpose(frame_)*clear_).yz/.52-at_;float soft2=length(fwidth(off_)),wide_=max(.155,.55*soft2);
      reflectedLight.indirectSpecular+=smoothstep(wide_*1.18,wide_*.72,length(off_*vec2(1.,.82)))*pow(.155/wide_,1.7)*(soft_((viewMatrix*vec4(0.,1.,0.,0.)).xyz)+1.4*besideLens())*mix(.30,.11,peak_)*wet_*step(.0,b_.x)*(1.-shut);
     #endif
     // The tears along the lower lid stand up and catch the light from in front.
     vec3 n=normalize(clear_+.75*normalize(frame_*(transpose(turn)*vec3(0.,1.,0.))));
     reflectedLight.indirectSpecular+=mirror(reflect(-geometryViewDir,n),geometryViewDir,.06)*vec3(1.04,.99,.86)*tear_*mix(.95,.55,peak_)*(1.-.55*full_*smoothstep(.45,.85,abs(t_)));
     // Full to the brim it has small lights of its own, one below the light in the eye and one towards the corner.
     #if NUM_DIR_LIGHTS>0
     if(full_>0.){float s2=sign((turn*(transpose(frame_)*directionalLights[0].direction)).z),w2=max(.020,1.2*fwidth(dd));vec2 a2_=vec2((az-lids[k_])-.16*s2,(dd-hi_*.62)*2.4),b2_=vec2((az-lids[k_])+.40*s2*side_*side_,(dd-hi_*.55)*2.6);
      reflectedLight.indirectSpecular+=full_*(smoothstep(w2*2.6,w2,length(a2_*vec2(.55,1.)))+.6*smoothstep(w2*1.8,w2*.6,length(b2_*vec2(.7,1.))))*(soft_((viewMatrix*vec4(0.,1.,0.,0.)).xyz)+1.4*besideLens())*.26*(1.-shut);}
     #endif
     }`)
   .replace('#include <aomap_fragment>','')
 }
 m.customProgramCacheKey=()=>'living-eye-21'
 return m
}

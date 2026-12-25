// Lashes, brows and loose hairs: single tapered hairs, turned to the lens.
// One thinner than a pixel is drawn a pixel wide and lets the rest through.
import * as T from 'three'
import {around,beyond,footing,lamps} from './skin-shader'
import {shadePars,shadeUniforms,type FaceShade} from '../faces/face-shadow'
import {movesPars,uniformsOf,type Felt,type Moves} from './face-shapes'

// stir: how a loose hair hangs now: forward, up and to the right in centimetres, and where it is in its flutter.
export function strandMaterial(hair:T.Color,tip:T.Color,low:boolean,moves:Moves,felt:Felt,stir:{value:T.Vector4},shade:FaceShade){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,side:T.DoubleSide,alphaToCoverage:!low})
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{hair0:{value:hair},tip0:{value:tip},stir},uniformsOf(moves,felt),shadeUniforms(shade))
  shader.vertexShader='uniform vec4 stir;attribute vec4 color;varying float cover_,t_,kind_,tone_,open_;varying vec3 along_;\n'+movesPars+shader.vertexShader
   // A hair goes with the skin it grows from.
   .replace('#include <begin_vertex>','#include <begin_vertex>\n feel();transformed+=faceWay;\n // What has come loose swings behind the head: the end late, each hair a little by itself.\n if(color.r>.55&&color.r<.7){float f_=uv.y*uv.y,g_=color.a*6.28;transformed+=.01*f_*(stir.xyz*(.75+.5*color.a)+vec3(.22*sin(stir.w+g_),.10*sin(stir.w*1.3+g_*2.),.20*sin(stir.w*.8+g_*3.)));}')
   .replace('#include <shadowmap_vertex>',beyond)
   .replace('#include <project_vertex>',`#include <project_vertex>
    {along_=normalize(transformedNormal);vec3 s=normalize(cross(along_,mvPosition.xyz));
     // Half a pixel at this distance, for a picture of about a thousand lines.
     float px=-mvPosition.z/(projectionMatrix[1][1]*900.),w=color.g*.0004*mix(1.,.16,pow(uv.y,1.6))*mix(.75,1.,smoothstep(0.,.12,uv.y));
     cover_=clamp(w/px,0.,1.);
     // From some metres many hairs share a pixel and hide more of it together than the mask lets one of them.
     // Without this brows and lashes grow pale with the distance, and a face without them has no look.
     cover_=pow(cover_,mix(color.r<.25?.55:.70,1.,color.r>.75?smoothstep(.12,.40,cover_):0.)*mix(color.r<.45||color.r>.75?.54:.8,1.,smoothstep(.06,.55,cover_)));
     // Near enough to see single ones, a lash ends in nothing. As dense to the tip as from afar they stood there like false ones.
     if(color.r>.75){float near_=smoothstep(.00042,.00012,px);cover_*=mix(1.,.94*pow(1.-uv.y,1.05)+.06,near_);}
     mvPosition.xyz+=s*(uv.x*2.-1.)*max(w,px);mvPosition.z+=.0002;
     gl_Position=projectionMatrix*mvPosition;t_=uv.y;kind_=color.r;tone_=color.a;open_=color.b;}`)
  shader.fragmentShader='varying float cover_,t_,kind_,tone_,open_;varying vec3 along_;\n'+shader.fragmentShader
   .replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
    ${around}
    ${footing}
    uniform vec3 hair0,tip0;vec3 dye_;
    float grain(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
    ${shadePars}
    void strand(int lamp_,vec3 L,vec3 lit,vec3 V,inout ReflectedLight sum){
     // Brows and lashes lie in the shade of the peak with the skin they grow from.
     if(lamp_==0&&faceOn>.5)lit*=faceShade(-vViewPosition,L,0.).g;
     vec3 a=normalize(along_),H=normalize(L+V);float s=sqrt(max(0.,1.-pow(dot(a,L),2.))),h=sqrt(max(0.,1.-pow(dot(a,H),2.)));
     sum.directDiffuse+=lit*dye_*.31831*s*.8;sum.directSpecular+=lit*(vec3(.010)*(kind_>.55&&kind_<.7?.35:1.)*pow(h,70.)+dye_*.10*pow(h,16.))*s;}`)
   .replace('#include <map_fragment>',`
    float g_=grain(gl_FragCoord.xy);
    ${low?'if(cover_*1.05<g_)discard;':'diffuseColor.a=clamp(cover_+(fract(g_+tone_*7.3+kind_*.37)-.5)*.55*(1.-abs(2.*cover_-1.)),0.,1.);if(diffuseColor.a<.03)discard;'}
    dye_=mix(mix(hair0,tip0,t_*.55+.35*(tone_-.5))*(.9+.7*tone_),mix(vec3(.007,.005,.004),hair0*.30,.35)*(.7+.6*t_),step(.75,kind_));if(kind_>.55&&kind_<.7)dye_=mix(dye_,vec3(dot(dye_,vec3(.36,.46,.18))),.42);/* A beard is as light as the hair of the head, loose hairs are drawn darker. A brow keeps some of the light of its owner's hair. */if(kind_>.27&&kind_<.4)dye_*=1.9;if(kind_<.25)dye_*=1.35;if(kind_>.55&&kind_<.7)dye_*=1.7;diffuseColor.rgb=dye_;`)
   .replace('#include <normal_fragment_maps>','normal=normalize(vViewPosition);')
   .replace('#include <lights_fragment_begin>',lamps('stands(UNROLLED_LOOP_INDEX,directionalLight.color,directLight.color);strand(UNROLLED_LOOP_INDEX,directLight.direction,directLight.color,geometryViewDir,reflectedLight);').replace('irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );','irradiance+=vec3(0.);'))
   .replace('#include <lights_fragment_maps>','')
   .replace('#include <lights_fragment_end>',`{vec3 a=normalize(along_),n=normalize(geometryViewDir-a*dot(a,geometryViewDir));reflectedLight.indirectDiffuse+=.5*(stand_*(soft_(n)+soft_((viewMatrix*vec4(0.,.3,0.,0.)).xyz))+besideLens())*.31831*dye_*mix(.35,1.,open_);}`)
   .replace('#include <aomap_fragment>','')
 }
 m.customProgramCacheKey=()=>'strands-15'+low
 return m
}

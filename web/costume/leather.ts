// Leather of saddle, bridle, girth and straps, and dress(), with which all tack gets its few
// lines of shader. The first colour channel is the distance to the cut edge, the second
// how it is sewn, the third how much open air a place sees, the fourth how light the piece is.
import * as T from 'three'
import {frameOf,weave} from '../cloth'

const head=`
 attribute vec4 color;varying vec4 trim;varying vec2 at;`
export function dress(m:T.MeshStandardMaterial,key:string,uniforms:Record<string,{value:unknown}>,pars:string,colour:string,rough:string,normal:string,after=''){
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader=head+"\n"+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n trim=color;at=uv;')
  shader.fragmentShader='varying vec4 trim;varying vec2 at;\n'+pars+frameOf+"\n"+shader.fragmentShader
   .replace('#include <map_fragment>',colour)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness;\n'+rough)
   .replace('#include <normal_fragment_maps>',normal)
   .replace('#include <aomap_fragment>',`
    float open_=clamp(trim.b,0.,1.);reflectedLight.indirectDiffuse*=open_;reflectedLight.indirectSpecular*=clamp(open_*open_*1.1,0.,1.);
    reflectedLight.directDiffuse*=.55+.45*open_;
    // The ground beside the horse lies partly in its shadow, so polished
    // leather that looks down reflects less than the sunlit sand.
    float down_=mix(1.,.34,smoothstep(.16,-.28,inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix).y));
    reflectedLight.indirectSpecular*=down_;
    #ifdef USE_CLEARCOAT
     clearcoatSpecularIndirect*=down_*open_;
    #endif${after}`)
 }
 m.customProgramCacheKey=()=>'tack-'+key
 return m
}
// Vegetable tanned leather: wax in its pores, no lacquer. What makes it leather and not
// plastic is that the light on it breaks up: over the grain, over the slow waves of a hide
// that was never quite flat, and where hands and boots have closed the pores.
// uv1.x is the way along the cut edge (quarters of a metre), so stitches keep their length in a
// curve. uv1.y is 1 where the girth is elastic.
export function sewn(tone:T.Color,thread:T.Color,rough=.52,grain=9){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:rough,specularIntensity:.72,side:T.DoubleSide})
 dress(m,'leather',{hideTile:{value:weave('leather')},hideTone:{value:tone},threadTone:{value:thread},tileRate:{value:grain}},`
  uniform sampler2D hideTile;uniform vec3 hideTone,threadTone;uniform float tileRate;varying vec2 way_;float side_,seam_,groove,web_;vec3 tile_;vec2 lean_;
 `,`
  tile_=texture2D(hideTile,at*tileRate).rgb;float broad=texture2D(hideTile,at*tileRate*.21+.37).b-.5,slow_=texture2D(hideTile,at*tileRate*.083+.71).b-.5;
  float edge=trim.r*.1,wide=max(fwidth(edge),1e-6),fine_=1.-smoothstep(.0006,.0020,wide);
  // Which way the edge lies in the pattern: in is away from it, on goes along it.
  vec2 ax=dFdx(at),ay=dFdy(at);float ox=dFdx(edge),oy=dFdy(edge),det=ax.x*ay.y-ax.y*ay.x;
  vec2 in_=vec2(ox*ay.y-oy*ax.y,oy*ax.x-ox*ay.x)/(abs(det)<1e-14?1e-14:det);in_/=max(length(in_),1e-4);vec2 on_=vec2(-in_.y,in_.x);
  float run_=way_.x>1e-5?way_.x*4.:dot(at,on_);
  web_=step(.5,way_.y);float sew_=trim.g*(1.-web_);
  // Eight stitches to the inch, waxed thread, each a little slanted and drawn into the leather at its ends.
  float cell_=.0031,u_=(fract(run_/cell_)-.5)*cell_,v_=edge-.0040;vec2 q_=vec2(u_+.16*v_,v_-.16*u_);
  float body_=length(vec2(max(abs(q_.x)-.00092,0.),q_.y)),thick_=.00046,dome_=sqrt(clamp(1.-body_*body_/(thick_*thick_),0.,1.));
  float bed_=smoothstep(.0011+wide,.0003,abs(v_))*step(.05,sew_),stitch_=smoothstep(thick_+wide*.5,thick_-wide*.5,body_)*bed_*step(.5,sew_);
  float far_=smoothstep(.0007,.0017,wide);seam_=mix(stitch_,.30*bed_*step(.5,sew_),far_);groove=bed_*(1.-.5*far_);
  vec2 thread_=fine_*stitch_*(on_*(sign(q_.x)*max(abs(q_.x)-.00092,0.)/thick_)+in_*(q_.y/thick_))*1.1+fine_*(1.-stitch_)*bed_*in_*(v_/.0011)*-.55;
  vec3 tone=hideTone*(.70+.60*trim.a)*(1.+.34*(tile_.b-.5)+.62*broad+.40*slow_);
  // Dirt and old wax stay where no hand reaches.
  tone*=mix(.62,1.,smoothstep(.15,.75,trim.b));
  // The cut edge is dyed and rubbed smooth. A warm iron has drawn a line beside it.
  tone*=1.-.52*smoothstep(.0014,.0006,edge)*step(.00001,trim.r);
  // The side of a strap is this edge itself: painted, and without a grain. The low sun made pale wood of it.
  side_=1.-smoothstep(.0,.0002,trim.r);tone*=1.-.45*side_;
  tone*=1.-.30*fine_*smoothstep(.00035+wide*.5,.0,abs(edge-.0020))*step(.05,sew_);
  tone*=1.-.42*groove*(1.-seam_);tone=mix(tone,mix(threadTone,hideTone*1.4,clamp(.30+1.6*broad,0.,.7))*(.55+.45*mix(dome_,.8,far_)),seam_);
  // Elastic of the girth: ribs across, three darker bands along.
  float rib_=abs(fract(at.x/.0016)-.5)*2.,band_=.5+.5*cos(at.y*230.);
  tone=mix(tone,mix(vec3(.030,.026,.023),hideTone*.8+vec3(.018),.5)*(.65+.5*mix(rib_,.5,smoothstep(.0004,.0012,wide+fwidth(at.x))))*(.75+.35*band_),web_);
  lean_=(tile_.xy*2.-1.)*.50*(1.-.6*seam_)+thread_;lean_=mix(lean_,vec2((fract(at.x/.0016)-.5)*1.2*fine_,0.),web_)*(1.-side_);
  diffuseColor.rgb=tone;
 `,`
  roughnessFactor+=.20*(tile_.b-.5)+.24*broad+.18*slow_+.22*seam_+.10*groove;roughnessFactor=mix(mix(clamp(roughnessFactor,.26,.92),.62,side_),.95,web_);
 `,`
  if(side_<.99)normal=bend(normal,-vViewPosition,at,lean_);
 `,`
    reflectedLight.directSpecular*=1.-.72*side_;reflectedLight.indirectSpecular*=1.-.5*side_;`)
 const old=m.onBeforeCompile.bind(m)
 m.onBeforeCompile=(shader,r)=>{old(shader,r);shader.vertexShader='attribute vec2 uv1;varying vec2 way_;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n way_=uv1;')}
 return m
}

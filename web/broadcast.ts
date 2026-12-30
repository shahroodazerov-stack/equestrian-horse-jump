// The outside broadcast camera. The scene is drawn as linear radiance
// and everything between the lens and the transmitted picture happens
// here: contact occlusion with one bounce of colour, air, focus, shutter,
// veiling glare, exposure and the film curve. Successive frames are taken
// a fraction of a pixel apart and gathered into one, which settles hair,
// distant rails and the crowd. A cut or a seek starts again from a single
// frame, and that frame depends only on the current tick.
import {movers} from './people/crowd-motion'
import {sleeve,type Sleeve} from './people/suit'
import * as T from 'three'
import {economy,thrifty} from './lite'
import {together} from './view/bundle'
import {airSteps,airScale,type Airlight} from './airlight'
import type {Mood} from './light/moods'
import {mistVolumeShader,type LowMist} from './light/low-mist'
import type {Fall} from './light/rain'
import {presets,type Passes} from './view/presets'
import {faceIn,nobody,places,roof} from './faces/meter'
import {DirectPost,type DirectFbo,type DirectPass} from './view/direct-post'
import {renderWithZPrepass,warmZPrepass} from './view/z-prepass'

export type Shot={
 focus:number          // distance to the subject in metres
 aperture:number       // diameter of the entrance pupil in metres
 travel?:T.Vector3     // movement of the camera while the shutter is open
 spin?:T.Quaternion    // and its turn, from this view to the one when it opened
 overlay?:boolean      // keep the background transparent
 exposure?:number
 dt?:number             // seconds since the last picture. Without them the iris is right at once, as for a photograph
 pair?:T.Object3D      // horse and rider, to follow each limb between frames
 second?:T.Object3D    // another pair beside it, for the same reason
 cut?:boolean          // forget the frames before
 part?:number          // the scene has this share of the width and height of the picture. The gathering fills in the rest
}
export type Pipeline=((world:T.Scene,eye:T.PerspectiveCamera,shot:Shot,size?:{width:number,height:number})=>void)&{dispose:()=>void,warm:()=>void,iris:()=>number[]}
export const levels=6

const unproject=`
 uniform sampler2D depthMap;
 uniform mat4 projection;
 vec3 positionAt(vec2 uv){
  float z=projection[3][2]/(texture(depthMap,uv).x*2.-1.+projection[2][2]);
  return vec3((uv*2.-1.+projection[2].xy)*z/vec2(projection[0][0],projection[1][1]),-z);
 }
 float distanceAt(vec2 uv){return projection[3][2]/(texture(depthMap,uv).x*2.-1.+projection[2][2]);}
`

const splitHelpers=`
 #ifdef SPLIT_HALF
  #define READ_HALF(cMap,aMap,uv) vec4(texture(cMap,uv).rgb,texture(aMap,uv).r)
  #define DECL_HALF_OUT layout(location=0) out vec3 outColor;layout(location=1) out float outAux;
  #define WRITE_HALF(c,a) {outColor=clamp(c,0.,65000.);outAux=clamp(a,0.,1.);}
 #else
  #define READ_HALF(cMap,aMap,uv) texture(cMap,uv)
  #define DECL_HALF_OUT layout(location=0) out vec4 outColor;
  #define WRITE_HALF(c,a) {outColor=vec4(clamp(c,0.,65000.),a);}
 #endif
`

// Ground truth ambient occlusion with temporally rotated IGN slices.
// The same rays gather the light leaving nearby surfaces, so a white wing
// brightens the turf at its foot and the turf tints the underside of the horse.
const occlusionShader=`
 in vec2 at;
 uniform sampler2D src;
 uniform vec2 pixel;
 uniform float reach,apart,phase;
 ${unproject}
 ${splitHelpers}
 DECL_HALF_OUT
 vec3 tangent(vec3 p,vec2 uv,vec2 d){
  vec3 a=positionAt(uv+d)-p,b=p-positionAt(uv-d);
  return abs(a.z)<abs(b.z)?a:b;
 }
 void main(){
  vec2 uv=(floor(at/pixel*.5)*2.+.5)*pixel;
  float raw=texture(depthMap,uv).x;
  vec3 p=positionAt(uv);
  if(raw>=1.||p.z<-1500.){WRITE_HALF(vec3(0.),1.);return;}
  vec3 n=normalize(cross(tangent(p,uv,vec2(pixel.x,0.)),tangent(p,uv,vec2(0.,pixel.y))));
  vec3 v=normalize(-p);
  float metre=.5*projection[1][1]/(pixel.y*-p.z);
  // Beside the lens the shade belongs to a pot or a seat. Two hundred metres off the seats are a point wide, and what one sees of
  // it lies under eaves, in the bays of a front and between two houses: the farther, the larger the things that shade each other.
  float span=clamp(min(reach*(1.-.036*p.z),16.)*metre,5.,150.),radius=span/metre;
  float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float turn=fract(ign+phase*.61803399);
  float shift=fract(fract(52.9829189*fract(dot(gl_FragCoord.xy+vec2(17.,31.),vec2(.06711056,.00583715))))+phase*.32471796);
  float open=0.;
  // The pair shades the ground by its bones, see web/light/contact.ts, and takes its
  // light from the ground. Here each of them only sees itself.
  bool mine=texture(src,uv).a<.97;
  vec3 gather=vec3(0.);
  for(int i=0;i<SLICES;i++){
   float phi=(float(i)+turn)*3.14159265/float(SLICES);
   vec2 axis=vec2(cos(phi),sin(phi));
   vec3 d=vec3(axis,0.),plane=normalize(cross(d,v)),tangentAxis=d-v*dot(d,v);
   vec3 m=n-plane*dot(n,plane);
   float len=max(length(m),.0001),c=clamp(dot(m,v)/len,-1.,1.);
   float tilt=sign(dot(tangentAxis,m))*acos(c);
   for(int s=0;s<2;s++){
    float way=s==0?-1.:1.;
    float low=cos(tilt+way*1.5707963),h=low;
    for(int j=0;j<STEPS;j++){
     float t=(float(j)+shift)/float(STEPS);
     vec2 to=uv+floor(way*axis*max(float(j)+1.,span*t*t)+.5)*pixel;
     if(any(lessThan(to,pixel*.5))||any(greaterThan(to,1.-pixel*.5)))break;
     if(apart>.5&&(texture(src,to).a<.97)!=mine)continue;
     vec3 ray=positionAt(to)-p;
     float dist=length(ray)+.00001;
     float keep=1.-smoothstep(radius*.45,radius,dist);
     float s1=mix(low,dot(ray,v)/dist,keep);
     if(s1>h){
      float facing=max(0.,dot(ray,n)/dist-.04);
      // One point that is no number would turn all black that it shines on.
      vec3 shines=texture(src,to).rgb;if(dot(shines,shines)<1e9)gather+=clamp(shines,0.,6.)*(s1-h)*facing;
      h=s1;
     }
    }
    float a=way*acos(clamp(h,-1.,1.));
    a=tilt+clamp(a-tilt,-1.5707963,1.5707963);
    open+=len*.25*(c+2.*a*sin(tilt)-cos(2.*a-tilt));
   }
  }
  float fade=1.-smoothstep(700.,1500.,-p.z);
  WRITE_HALF(gather/float(SLICES)*fade,mix(1.,clamp(open/float(SLICES),0.,1.),fade));
 }`

// Fast 3x3 depth-aware bilateral spatial filter over IGN-jittered half-res GTAO+SSGI.
const smoothShader=`
 in vec2 at;
 uniform sampler2D srcC,srcA;
 uniform vec2 pixel;
 ${unproject}
 ${splitHelpers}
 DECL_HALF_OUT
 void main(){
  float z=distanceAt(at),total=0.;
  vec4 sum=vec4(0.);
  float invZ=1./(.012*z+.01);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   vec2 to=at+vec2(float(i),float(j))*pixel;
   float sp=(i==0&&j==0)?1.:(i==0||j==0)?.8:.6;
   float w=sp*exp(-abs(distanceAt(to)-z)*invZ)+.0001;
   sum+=READ_HALF(srcC,srcA,to)*w;total+=w;
  }
  vec4 r=sum/total;
  WRITE_HALF(r.rgb,r.a);
 }`

// Fused half-res Volumetric pass: Airlight (10 IGN+temporal steps) + Low-Mist
// (8 quadratic steps) + Sunbeams (radial march), composed into one exact affine
// transform vec4(inScatter.rgb, transmittance).
const volumetricShader=`
 in vec2 at;
 uniform sampler2D src;
 uniform mat4 airWorld;
 uniform highp sampler3D airField;
 uniform vec3 airSource,airDirect,airDiffuse,airStep,towers;
 uniform float extinction,aspect,phase;
 uniform vec2 spot;
 uniform vec3 beamKey;
 ${unproject}
 ${mistVolumeShader}
 ${splitHelpers}
 DECL_HALF_OUT
 void main(){
  float raw=texture(depthMap,at).x;
  float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float jitter=fract(ign+phase*.61803399);
  vec3 scatter=vec3(0.);
  float trans=1.;
  // 1. Airlight (only on geometry, raw < 1)
  if(extinction>0.&&raw<1.){
   vec3 path=mat3(airWorld)*positionAt(at);
   float span=length(path);
   vec3 ray=path/max(span,.0001);
   float stride=min(span,144.)/${airSteps}.;
   vec3 start=airWorld[3].xyz*airStep+vec3(.5,0.,.5);
   vec3 stepUV=ray*stride*airStep;
   if(towers.y>0.){
    vec4 energy=vec4(0.),moment=vec4(0.);
    for(int i=0;i<${airSteps};i++){
     float t=float(i)+jitter;
     vec4 e=textureLod(airField,start+stepUV*t,0.);
     energy+=e*e;moment+=e*e*t;
    }
    vec3 offset=airSource-airWorld[3].xyz;
    vec4 x=offset.x+towers.x*vec4(-1.,-1.,1.,1.);
    vec4 z=offset.z+towers.z*vec4(-1.,1.,-1.,1.);
    float y=offset.y+towers.y;
    vec4 t=moment*(stride/max(energy,vec4(.00001)));
    x-=ray.x*t;z-=ray.z*t;
    vec4 v=y-ray.y*t;
    vec4 a=(x*ray.x+v*ray.y+z*ray.z)*inversesqrt(x*x+v*v+z*z+4.);
    vec4 ph=.55+.288*pow(1.36-1.2*a,vec4(-1.5));
    vec4 light=energy*ph/${airSteps}.;
    vec3 total=vec3(1.,.93,.84)*(light.x+light.y)+vec3(.88,.95,1.)*(light.z+light.w);
    float opacity=1.-exp(-extinction*stride*${airSteps}.);
    trans=1.-opacity;
    scatter=(airDiffuse+airDirect*total)*opacity;
   }else{
    vec2 density=vec2(0.);
    for(int i=0;i<${airSteps};i++)density+=textureLod(airField,start+stepUV*(float(i)+jitter),0.).rg;
    float cosTheta=clamp(dot(ray,airSource),-1.,1.);
    float ph=.56+.2176*pow(1.36-1.2*cosTheta,-1.5);
    float opacity=1.-exp(-extinction*stride*density.y);
    trans=1.-opacity;
    scatter=(airDiffuse+airDirect*ph*(density.x/max(density.y,.0001)))*opacity;
   }
  }
  // 2. Low-mist (geometry + sky)
  if(lowMist.x>0.){
   vec4 m=mistVolume(at,raw,jitter);
   scatter=scatter*m.a+m.rgb;
   trans*=m.a;
  }
  // 3. Sunlight shafts (only while the lens looks towards the sun)
  if(beamKey.r>0.){
   vec2 go=spot-at;float far=length(go*vec2(aspect,1.));go*=min(1.,.62/max(far,1e-4));
   float sum=0.,all=0.,w=1.;
   for(int i=0;i<BEAM_STEPS;i++){
    vec2 q=at+go*(float(i)+jitter)/float(BEAM_STEPS);
    if(q.x<0.||q.y<0.||q.x>1.||q.y>1.){sum+=.35*w;all+=w;w*=.94;continue;}
    float open=step(.999999,texture(depthMap,q).x)*smoothstep(.10,.75,min(1.,dot(texture(src,q).rgb,vec3(.3333))));
    sum+=open*w;all+=w;w*=.94;
   }
   float beam=sum/all*smoothstep(1.7,.0,far);
   scatter+=beamKey*beam*(raw<1.?1.-exp(-distanceAt(at)*.045):.55);
  }
  WRITE_HALF(scatter,trans);
 }`

// What the pass over the contacts leaves of the light at one point.
const shadeFunc=`
 uniform float ambient,apart;
 vec3 shadeFrom(vec4 near,float cover){
  // Shade falls on skylight. What replaces it is the light that
  // leaves the surfaces doing the shading, relative to open sky.
  float open=pow(clamp(near.a,0.,1.),1.3); // so coarse a pass leaves deep corners too light and open ground right
  vec3 bounce=near.rgb*1.7/ambient;
  // Where the sun or a lamp lights the leaf it lights the ground beside it too, and that has no colour. Without this the
  // sand around every fern shone green at night.
  bounce=mix(bounce,vec3(dot(bounce,vec3(.2126,.7152,.0722))),.8*smoothstep(.6,2.4,max(bounce.r,max(bounce.g,bounce.b))));bounce=min(bounce,vec3(.95));
  vec3 light=open+(1.-open)*bounce*.48;
  // The skin of the pair already knows its own hollows. Counted twice he turns black.
  return mix(vec3(1.),light,apart>.5&&cover<.97?.62:.92);
 }`

// Fused Combine: fast 4-tap NaN guard + source radiance clamp + joint 4-tap
// depth-aware bilateral upsample of GTAO+SSGI and half-res Volumetrics.
const combineShader=`
 in vec2 at;
 uniform sampler2D src,contactsC,contactsA,volC,volA;
 uniform vec2 pixel;
 uniform float hasVol;
 ${unproject}
 ${splitHelpers}
 ${shadeFunc}
 layout(location=0) out vec4 outColor;
 void main(){
  vec4 c=texture(src,at);
  if(!(dot(c.rgb,c.rgb)<1e9)){
   vec3 s=vec3(0.);float w=0.;
   vec3 t0=texture(src,at+vec2(pixel.x,0.)).rgb;if(dot(t0,t0)<1e9){s+=t0;w+=1.;}
   vec3 t1=texture(src,at-vec2(pixel.x,0.)).rgb;if(dot(t1,t1)<1e9){s+=t1;w+=1.;}
   vec3 t2=texture(src,at+vec2(0.,pixel.y)).rgb;if(dot(t2,t2)<1e9){s+=t2;w+=1.;}
   vec3 t3=texture(src,at-vec2(0.,pixel.y)).rgb;if(dot(t3,t3)<1e9){s+=t3;w+=1.;}
   c.rgb=w>0.?s/w:vec3(0.);
  }
  c.rgb=clamp(c.rgb,0.,4000.);
  float raw=texture(depthMap,at).x;
  if(raw<1.){
   float z=distanceAt(at),total=0.;
   vec4 near=vec4(0.),vol=vec4(0.);
   for(int i=0;i<4;i++){
    vec2 to=at+pixel*vec2(i%2==0?-1.:1.,i<2?-1.:1.);
    float rTo=texture(depthMap,to).x;
    float w=rTo>=1.?.0001:1./(abs(distanceAt(to)-z)/z+.0015);
    near+=READ_HALF(contactsC,contactsA,to)*w;
    if(hasVol>.5)vol+=READ_HALF(volC,volA,to)*w;
    total+=w;
   }
   near/=total;
   c.rgb*=shadeFrom(near,c.a);
   if(hasVol>.5){vol/=total;c.rgb=c.rgb*vol.a+vol.rgb;}
  }else if(hasVol>.5){
   float total=0.;vec4 vol=vec4(0.);
   for(int i=0;i<4;i++){
    vec2 to=at+pixel*vec2(i%2==0?-1.:1.,i<2?-1.:1.);
    float w=texture(depthMap,to).x>=.999999?1.:.001;
    vol+=READ_HALF(volC,volA,to)*w;total+=w;
   }
   vol/=total;
   c.rgb=c.rgb*vol.a+vol.rgb;
  }
  outColor=vec4(clamp(c.rgb,0.,65000.),1.);
 }`

const lensRadius=`
 uniform float focus,strength,widest;
 // Radius of the circle of confusion in full resolution pixels.
 float circle(float z){return clamp(strength*(1./focus-1./z),-widest,widest);}
`
const halveShader=`
 in vec2 at;
 uniform sampler2D src;
 uniform vec2 pixel,srcScale,srcMax;
 ${unproject}
 ${lensRadius}
 ${splitHelpers}
 DECL_HALF_OUT
 void main(){
  vec3 sum=vec3(0.);
  float total=0.,r=0.;
  for(int i=0;i<4;i++){
   vec2 to=at+pixel*.5*vec2(i%2==0?-1.:1.,i<2?-1.:1.);
   vec3 c=max(texture(src,min(to*srcScale,srcMax)).rgb,0.);
   // Weight by inverse brightness to stop single glints crawling.
   float w=1./(1.+max(c.r,max(c.g,c.b)));
   sum+=c*w;total+=w;
   float q=circle(distanceAt(to));
   if(total==w||abs(q)<abs(r))r=q;
  }
  float cocOut=r;
  #ifdef SPLIT_HALF
   cocOut=clamp(r/(2.*max(widest,1e-4))+.5,0.,1.);
  #endif
  WRITE_HALF(sum/max(total,1e-6),cocOut);
 }`

// A golden spiral over the disc of the pupil, temporally rotated with IGN for
// smooth convergence in 16 taps. Samples in front of the subject may spread
// over it; samples behind it may not.
const bokehShader=`
 in vec2 at;
 uniform sampler2D srcC,srcA;
 uniform vec2 pixel;
 uniform float widest,phase;
 ${splitHelpers}
 DECL_HALF_OUT
 float decodeCoc(float v){
  #ifdef SPLIT_HALF
   return (v-.5)*2.*widest;
  #else
   return v;
  #endif
 }
 void main(){
  vec4 centre=READ_HALF(srcC,srcA,at);
  float own=decodeCoc(centre.a),limit=widest*.5;
  vec3 sum=centre.rgb;
  float total=1.,nearest=max(0.,-own);
  float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float angle=6.2831853*fract(ign+phase*.61803399);
  for(int i=1;i<TAPS;i++){
   float k=sqrt(float(i)/float(TAPS)),a=float(i)*2.399963+angle;
   float r=k*limit;
   vec4 s=READ_HALF(srcC,srcA,at+vec2(cos(a),sin(a))*r*pixel);
   float sCoc=decodeCoc(s.a),size=abs(sCoc)*.5;
   // A sharp or a nearer background sample does not spill outward.
   if(sCoc>0.)size=min(size,max(0.,own)*.5+.35);
   float w=smoothstep(r-.75,r+.75,size);
   sum+=mix(sum/total,s.rgb,w);total+=1.;
   if(sCoc<0.)nearest=max(nearest,-sCoc*w);
  }
  float outCoc=max(max(own,0.),nearest);
  #ifdef SPLIT_HALF
   outCoc=clamp(outCoc/max(widest,1e-4),0.,1.);
  #endif
  WRITE_HALF(sum/total,outCoc);
 }`

const focusShader=`
 in vec2 at;
 uniform sampler2D src,softC,softA;
 uniform vec2 pixel,srcScale,srcMax,softPixel;
 ${unproject}
 ${lensRadius}
 ${splitHelpers}
 layout(location=0) out vec4 outColor;
 void main(){
  vec3 c=texture(src,min(at*srcScale,srcMax)).rgb;
  vec2 q=.5*softPixel;
  vec4 s=.25*(READ_HALF(softC,softA,at+q)+READ_HALF(softC,softA,at-q)+READ_HALF(softC,softA,at+vec2(q.x,-q.y))+READ_HALF(softC,softA,at+vec2(-q.x,q.y)));
  #ifdef SPLIT_HALF
   s.a*=widest;
  #endif
  float r=circle(distanceAt(at));
  float k=smoothstep(.45,1.7,r>0.?r:max(s.a,-r));
  // Preserve thin sharp edges when any immediate neighbour lies in the focal plane.
  if(k>0.){
   float sharp=9.;
   for(int i=0;i<9;i++)sharp=min(sharp,abs(circle(distanceAt(at+pixel*vec2(float(i%3)-1.,float(i/3)-1.)))));
   if(sharp<.5&&abs(r)<1.2)k*=.35;
  }
  outColor=vec4(mix(c,s.rgb,k),1.);
 }`

// How far every limb of the pair has moved across the picture since the last
// frame. Skin, clothes, tack and reins are drawn once more with the bones of
// this frame and of the one before, straps that are laid anew each time with
// their last points. As large as the picture: at half the size every other
// pixel of an edge followed its neighbour, which put steps into the outline,
// and a rein took the movement of the neck behind it and faded away.
// Loose hair has none of its own and takes that of the skin it grows on.
const carried=/^(Short hair|whiskers|wisps|Tail strands|Rider (strand|locks))$/
const firstMat=(m:T.Material|T.Material[])=>Array.isArray(m)?m[0]:m
export function motion(rg16f=false){
 const fieldDepth=new T.DepthTexture(1,1,T.UnsignedShortType)
 const field=new T.WebGLRenderTarget(1,1,rg16f
  ?{format:T.RGFormat,type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:true,depthTexture:fieldDepth,stencilBuffer:false,colorSpace:T.NoColorSpace}
  :{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:true,depthTexture:fieldDepth,stencilBuffer:false,colorSpace:T.LinearSRGBColorSpace})
 const scene=new T.Scene()
 scene.matrixWorldAutoUpdate=false
 const clipNow={value:new T.Matrix4()},clipThen={value:new T.Matrix4()}
 // What bends with the same bones, or is stiff, is one call (view/bundle.ts). `now` and `was` are where each stiff piece stands.
 type Bundle={owns:T.Mesh[],twin:T.Mesh,shape:ReturnType<typeof together>,anchor:T.Matrix4,bones?:T.DataTexture,now:T.Matrix4[],was:T.Matrix4[]}
 type Part={own:T.Mesh,twin:T.Mesh,anchor:T.Matrix4,bones?:T.DataTexture,last?:T.BufferAttribute}
 let parts:Part[]=[],bundles:Bundle[]=[],of:T.Object3D|undefined,and:T.Object3D|undefined
 const invalidClear4=new Float32Array([100,100,0,0]),tmpAnchor=new T.Matrix4()
 const material=(anchorThen:T.Matrix4,boneThen?:T.DataTexture,laid=false,strap=false,suit?:Sleeve,stiff?:{now:T.Matrix4[],was:T.Matrix4[]})=>new T.ShaderMaterial({side:T.DoubleSide,defines:{...(rg16f?{RG16F:''}:{}),...(suit?{SUIT:''}:{}),...(laid?{LAID:''}:{}),...(strap?{STRAP:''}:{}),...(stiff?{PIECES:stiff.now.length}:{})},
  uniforms:{clipNow,clipThen,anchorThen:{value:anchorThen},boneThen:{value:boneThen??null},...suit,...(stiff?{pieceNow:{value:stiff.now},pieceThen:{value:stiff.was}}:{})},
  vertexShader:`
   #include <common>
   #include <skinning_pars_vertex>
   uniform mat4 clipNow,clipThen,anchorThen;uniform highp sampler2D boneThen;
   varying vec4 here,there;
   #ifdef LAID
   attribute vec3 before;
   #endif
   #ifdef STRAP
   attribute vec3 core;
   #endif
   #ifdef PIECES
   attribute float piece;uniform mat4 pieceNow[PIECES],pieceThen[PIECES];
   #endif
   #ifdef SUIT
   attribute vec4 color,_rest;varying vec4 trim;flat varying int kind_;
   #endif
   #ifdef USE_SKINNING
   mat4 boneBefore(float i){
    int size=textureSize(boneThen,0).x,j=int(i)*4,x=j%size,y=j/size;
    return mat4(texelFetch(boneThen,ivec2(x,y),0),texelFetch(boneThen,ivec2(x+1,y),0),texelFetch(boneThen,ivec2(x+2,y),0),texelFetch(boneThen,ivec2(x+3,y),0));
   }
   #endif
   void main(){
    vec4 p=vec4(position,1.),world,past;
    #ifdef USE_SKINNING
     mat4 now0=getBoneMatrix(skinIndex.x),now1=getBoneMatrix(skinIndex.y),now2=getBoneMatrix(skinIndex.z),now3=getBoneMatrix(skinIndex.w),was0=boneBefore(skinIndex.x),was1=boneBefore(skinIndex.y),was2=boneBefore(skinIndex.z),was3=boneBefore(skinIndex.w);
     #ifdef SUIT
      trim=color;kind_=int(_rest.w*32.767+.5);
     #endif
     vec4 b=bindMatrix*p;
     world=modelMatrix*bindMatrixInverse*(now0*b*skinWeight.x+now1*b*skinWeight.y+now2*b*skinWeight.z+now3*b*skinWeight.w);
     past=anchorThen*(was0*b*skinWeight.x+was1*b*skinWeight.y+was2*b*skinWeight.z+was3*b*skinWeight.w);
    #elif defined(LAID)
     vec4 more=vec4(0.);
     #ifdef STRAP
      // The picture keeps a strap at least a pixel wide. A broad one here covers all of it.
      more.xyz=(position-core)*1.6;
     #endif
     world=modelMatrix*(p+more);past=anchorThen*(vec4(before,1.)+more);
    #elif defined(PIECES)
     int n_=int(piece+.5);world=pieceNow[n_]*p;past=pieceThen[n_]*p;
    #else
     world=modelMatrix*p;past=anchorThen*p;
    #endif
    here=clipNow*world;there=clipThen*past;
    gl_Position=projectionMatrix*viewMatrix*world;
   }`,
  fragmentShader:`
   varying vec4 here,there;
   #ifdef SUIT
   // From the saddle head and trunk are not in the picture, so nothing there may move with them.
   varying vec4 trim;flat varying int kind_;${sleeve.gone}
   #endif
   void main(){
    #ifdef SUIT
     if(gone_(trim,kind_))discard;
    #endif
    #ifdef RG16F
     if(there.w<=.01)discard;
     gl_FragColor=vec4((there.xy/there.w-here.xy/here.w)*.5,0.,1.);
    #else
     gl_FragColor=vec4((there.xy/there.w-here.xy/here.w)*.5,0.,there.w>.01?1.:0.);
    #endif
   }`})
 const shown=(o:T.Object3D)=>{for(let q=o.parent;q&&q!==of&&q!==and;q=q.parent)if(!q.visible)return false;return true}
 const seen=(own:T.Mesh)=>own.visible&&shown(own)&&firstMat(own.material).colorWrite
 const release=()=>{
  for(let i=0;i<parts.length;i++){
   const p=parts[i]
   ;(p.twin.material as T.Material).dispose();p.bones?.dispose();scene.remove(p.twin)
   // Its points belong to the strap. Only the last ones are ours.
   if(p.last){p.twin.geometry.deleteAttribute('position');p.twin.geometry.deleteAttribute('core');p.twin.geometry.setIndex(null);p.twin.geometry.dispose()}
  }
  for(let i=0;i<bundles.length;i++){const b=bundles[i];(b.twin.material as T.Material).dispose();b.bones?.dispose();b.shape.geometry.dispose();scene.remove(b.twin)}
  parts=[];bundles=[];of=and=undefined
 }
 // `second` is a pair that goes beside this one. Without a movement of its own it smears.
 const follow=(root:T.Object3D,second?:T.Object3D)=>{
  if(of===root&&and===second)return false
  release();of=root;and=second
  const quiet=(twin:T.Mesh)=>{twin.frustumCulled=twin.matrixAutoUpdate=twin.matrixWorldAutoUpdate=false;scene.add(twin)}
  const bent=(o:T.SkinnedMesh,shape:T.BufferGeometry,anchor:T.Matrix4,suit?:Sleeve)=>{
   const source=o.skeleton,size=Math.max(4,Math.ceil(Math.sqrt(source.bones.length*4)/4)*4)
   const bones=new T.DataTexture(new Float32Array(size*size*4),size,size,T.RGBAFormat,T.FloatType)
   const twin=new T.SkinnedMesh(shape,material(anchor,bones,false,false,suit))
   // three only sorts by it, and would bend every corner by its bones for that in the first picture of the ride.
   if(!shape.boundingSphere)shape.computeBoundingSphere();twin.boundingSphere=shape.boundingSphere!.clone()
   twin.skeleton=source;twin.bindMatrix.copy(o.bindMatrix);twin.bindMode=T.DetachedBindMode;quiet(twin)
   return {twin,bones}
  }
  const roots=second?[root,second]:[root]
  for(let rIdx=0;rIdx<roots.length;rIdx++){
   const r=roots[rIdx],stiff:T.Mesh[]=[],bending:T.SkinnedMesh[][]=[]
   r.traverse(o=>{
    if(!(o instanceof T.Mesh)||o instanceof T.InstancedMesh||o instanceof T.BatchedMesh||carried.test(o.name))return
    const mat=firstMat(o.material);if(!mat.colorWrite||mat.transparent&&!o.userData.through)return
    const anchor=new T.Matrix4()
    if(!(o instanceof T.SkinnedMesh)){
     const points=o.geometry.attributes.position as T.BufferAttribute
     if(!(points.version>0||points.usage!==T.StaticDrawUsage)){stiff.push(o);return}
     const core=o.geometry.attributes.core,last=new T.BufferAttribute(points.array.slice(),3).setUsage(T.DynamicDrawUsage)
     const shape=new T.BufferGeometry().setAttribute('position',points).setAttribute('before',last).setIndex(o.geometry.index)
     shape.drawRange=o.geometry.drawRange // the same one, so that it follows when a tail draws fewer of its hairs
     if(core)shape.setAttribute('core',core)
     const twin=new T.Mesh(shape,material(anchor,undefined,true,!!core));quiet(twin);parts.push({own:o,twin,anchor,last});return
    }
    // The coat needs its own colours, to leave out what the saddle hides. Everything else that is bound where it
    // stands goes with its bones alone, whatever it hangs on, and joins the others on the same bones.
    const wholeGeo=o.userData.whole instanceof T.BufferGeometry?o.userData.whole:undefined
    if(o.userData.sleeve||wholeGeo||o.bindMode!==T.AttachedBindMode){parts.push({own:o,anchor,...bent(o,wholeGeo??o.geometry,anchor,o.userData.sleeve)});return}
    const mates=bending.find(l=>l[0].skeleton===o.skeleton&&l[0].bindMatrix.equals(o.bindMatrix));if(mates)mates.push(o);else bending.push([o])
   })
   for(let i=0;i<bending.length;i++){const owns=bending[i],shape=together(owns,true),anchor=new T.Matrix4();bundles.push({owns,shape,anchor,now:[],was:[],...bent(owns[0],shape.geometry,anchor)})}
   if(stiff.length){
    const now=stiff.map(()=>new T.Matrix4()),was=stiff.map(()=>new T.Matrix4()),shape=together(stiff,false),anchor=new T.Matrix4()
    const twin=new T.Mesh(shape.geometry,material(anchor,undefined,false,false,undefined,{now,was}));quiet(twin);bundles.push({owns:stiff,twin,shape,anchor,now,was})
   }
  }
  thrifty(scene)
  return true
 }
 const matDiff=(a:ArrayLike<number>,b:ArrayLike<number>,n:number)=>{
  for(let i=0;i<n;i++)if(Math.abs(a[i]-b[i])>1e-5)return true
  return false
 }
 const moved=()=>{
  if(movers.length>0)return true
  for(let i=0;i<bundles.length;i++){
   const b=bundles[i]
   if(!b.bones){
    for(let k=0;k<b.owns.length;k++)if(matDiff(b.owns[k].matrixWorld.elements,b.was[k].elements,16))return true
    continue
   }
   const o=b.owns[0] as T.SkinnedMesh
   tmpAnchor.multiplyMatrices(o.matrixWorld,o.bindMatrixInverse)
   if(matDiff(tmpAnchor.elements,b.anchor.elements,16))return true
   const src=o.skeleton.boneMatrices,dst=b.bones.image.data as Float32Array
   if(src&&matDiff(src,dst,o.skeleton.bones.length*16))return true
  }
  for(let i=0;i<parts.length;i++){
   const p=parts[i]
   if(!p.bones){
    if(matDiff(p.own.matrixWorld.elements,p.anchor.elements,16))return true
    if(p.last){const a=p.own.geometry.attributes.position.array,b=p.last.array;if(matDiff(a,b,a.length))return true}
    continue
   }
   const o=p.own as T.SkinnedMesh
   tmpAnchor.multiplyMatrices(o.matrixWorld,o.bindMatrixInverse)
   if(matDiff(tmpAnchor.elements,p.anchor.elements,16))return true
   const src=o.skeleton.boneMatrices,dst=p.bones.image.data as Float32Array
   if(src&&matDiff(src,dst,o.skeleton.bones.length*16))return true
  }
  return false
 }
 const copyFloats=(dst:Float32Array,src:Float32Array,count:number)=>{for(let i=0;i<count;i++)dst[i]=src[i]}
 return {
  field,fieldDepth,rg16f,release,follow,
  // Also for the people at the rail, whose first movement comes in the middle of a round.
  warm(r:T.WebGLRenderer){
   for(let i=0;i<movers.length;i++){
    const m=movers[i]
    if(m.mesh.parent!==scene)scene.add(m.mesh)
    const b=m.mesh as unknown as Record<string,T.Texture|undefined>
    const list=[b._matricesTexture,b._indirectTexture,...Object.values((m.mesh.material as T.ShaderMaterial).uniforms).map(u=>u.value as T.Texture)]
    for(let j=0;j<list.length;j++){const t=list[j];if(t?.isTexture&&t.image)r.initTexture(t)}
   }
   const eye=new T.PerspectiveCamera();r.setRenderTarget(field);r.compile(scene,eye)
  },
  // The pose as it was just drawn becomes the past of the next frame.
  remember(){
   for(let i=0;i<bundles.length;i++){
    const b=bundles[i]
    if(!b.bones){for(let k=0;k<b.owns.length;k++)b.was[k].copy(b.owns[k].matrixWorld);continue}
    const o=b.owns[0] as T.SkinnedMesh
    b.anchor.multiplyMatrices(o.matrixWorld,o.bindMatrixInverse)
    if(o.skeleton.boneMatrices){copyFloats(b.bones.image.data as Float32Array,o.skeleton.boneMatrices,o.skeleton.bones.length*16);b.bones.needsUpdate=true}
   }
   for(let i=0;i<parts.length;i++){
    const p=parts[i]
    if(!p.bones){p.anchor.copy(p.own.matrixWorld);if(p.last){const src=p.own.geometry.attributes.position.array as Float32Array,dst=p.last.array as Float32Array;for(let j=0;j<src.length;j++)dst[j]=src[j];p.last.needsUpdate=true};continue}
    const o=p.own as T.SkinnedMesh
    p.anchor.multiplyMatrices(o.matrixWorld,o.bindMatrixInverse)
    if(o.skeleton.boneMatrices){copyFloats(p.bones.image.data as Float32Array,o.skeleton.boneMatrices,o.skeleton.bones.length*16);p.bones.needsUpdate=true}
   }
  },
  draw(renderer:T.WebGLRenderer,eye:T.Camera,now:T.Matrix4,then:T.Matrix4):boolean{
   if(!moved())return false
   clipNow.value.copy(now);clipThen.value.copy(then)
   for(let i=0;i<movers.length;i++){const m=movers[i];m.clipNow.value.copy(now);m.clipThen.value.copy(then);if(m.mesh.parent!==scene)scene.add(m.mesh)}
   for(let i=0;i<bundles.length;i++){
    const b=bundles[i],{owns,twin,shape,bones,now:pieceNow}=b
    twin.visible=shape.show(k=>seen(owns[k]))
    if(bones){twin.matrixWorld.copy(owns[0].matrixWorld);(twin as T.SkinnedMesh).bindMatrixInverse.copy((owns[0] as T.SkinnedMesh).bindMatrixInverse)}
    else for(let k=0;k<owns.length;k++)pieceNow[k].copy(owns[k].matrixWorld)
   }
   for(let i=0;i<parts.length;i++){
    const {own,twin}=parts[i]
    twin.visible=seen(own);twin.matrixWorld.copy(own.matrixWorld)
    if(own instanceof T.SkinnedMesh)(twin as T.SkinnedMesh).bindMatrixInverse.copy(own.bindMatrixInverse)
   }
   const alpha=renderer.getClearAlpha(),automatic=renderer.shadowMap.autoUpdate,prevAutoClear=renderer.autoClear
   renderer.shadowMap.autoUpdate=false
   const brief=economy(true)
   try{
    renderer.setRenderTarget(field)
    if(rg16f){
     renderer.clearDepth()
     ;(renderer.getContext() as WebGL2RenderingContext).clearBufferfv(0x1800,0,invalidClear4) // gl.COLOR
     renderer.autoClear=false
    }else{
     renderer.setClearAlpha(0)
     renderer.clear()
    }
    renderer.render(scene,eye)
   }finally{
    economy(brief)
    renderer.autoClear=prevAutoClear
    if(!rg16f)renderer.setClearAlpha(alpha)
    renderer.shadowMap.autoUpdate=automatic
   }
   return true
  }
 }
}

// Gather the frames. Every surface is looked up where it stood in the last
// picture: the ground by the movement of the camera, the pair by its own.
// What the neighbouring pixels cannot explain, a leg that has moved on or
// a flag that has turned, is pulled back to what is there now.
const settleShader=`
 in vec2 at;
 uniform sampler2D src,maskTex,pastC,pastM,moves;
 // fine is a point of the finished picture, pixel one of the scene. On a slow machine the scene
 // has fewer, and the pictures of the last moments fill in what lies between them.
 uniform vec2 pixel,shake,fine,srcScale,srcMax;
 uniform mat4 before,after;
 uniform float gain,keep,zoom,hasMoves;
 ${unproject}
 #ifdef SPLIT_HIST
  layout(location=0) out vec3 outColor;
  layout(location=1) out float outMask;
  #define WRITE_HIST(c,a) {outColor=clamp(c,0.,65000.);outMask=clamp(a,0.,1.);}
  #define READ_PAST(uv) vec4(texture(pastC,uv).rgb,texture(pastM,uv).r)
 #else
  layout(location=0) out vec4 outColor;
  #define WRITE_HIST(c,a) {outColor=vec4(clamp(c,0.,65000.),a);}
  #define READ_PAST(uv) texture(pastC,uv)
 #endif
 // Whether something near stood before this place in the last picture. No distances are kept from there, but nearly all that is close to the
 // lens stands still: where would a thing on that old line of sight, so and so far off, be now, and is there something at that distance now?
 // The sand behind a fence that he has just jumped kept the colours of its poles as pale and dark lanes, because sand has crumbs of every
 // tone and none of those colours seemed wrong.
 float covered(vec2 was,float here){
  vec4 n=after*vec4(was*2.-1.,-1.,1.),f=after*vec4(was*2.-1.,1.,1.);vec3 from=n.xyz/n.w,way=normalize(f.xyz/f.w-from);way/=max(.1,-way.z);
  float d=.44;
  for(int i=0;i<6;i++,d*=1.4){
   if(d>here*.7)break;
   float g=d;
   for(int j=0;j<2;j++){
    vec3 p=from+way*(g+from.z);if(p.z>-.05)break;
    vec2 q=(vec2(projection[0][0],projection[1][1])*p.xy/-p.z-projection[2].xy)*.5+.5;
    if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))break;
    // From here on nothing has moved by more than a point or two.
    if(j==0&&length((q-at)/pixel)<2.)return 0.;
    float z=distanceAt(q),t=abs(z+p.z);
    // The pair does not stand still and has its own mask.
    if(t<.02+.03*z)return step(.9,texture(maskTex,q).a);
    if(t>.28*z||z>here*.8)break;
    g=z;
   }
  }
  return 0.;
 }
 // Compressed luminance and two colour differences.
 vec3 pack(vec3 c){c=max(c,0.)*gain;vec3 y=vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));return y/(1.+y.x);}
 vec3 unpack(vec3 y){
  y/=1.-min(y.x,.9995);float t=y.x-y.z;
  return max(vec3(t+y.y,y.x+y.z,t-y.y),0.)/gain;
 }
 vec4 earlier(vec2 uv){
  // Catmull-Rom in five taps, so that repeated lookups do not soften it.
  vec2 p=uv/fine,q=floor(p-.5)+.5,f=p-q;
  vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f);
  vec2 w=w1+w2,m=(q+w2/w)*fine,a=(q-1.)*fine,b=(q+2.)*fine;
  vec4 sum=vec4(0.);float total=0.;
  #define TAP(u,k) {vec4 t=READ_PAST(u);float g=k;sum+=vec4(pack(t.rgb),t.a)*g;total+=g;}
  TAP(m,w.x*w.y)
  TAP(vec2(m.x,a.y),w.x*w0.y)
  TAP(vec2(a.x,m.y),w0.x*w.y)
  TAP(vec2(b.x,m.y),w3.x*w.y)
  TAP(vec2(m.x,b.y),w.x*w3.y)
  return total>.2?sum/total:vec4(-1.);
 }
 void main(){
  vec3 mean=vec3(0.),square=vec3(0.),low=vec3(9.),high=vec3(-9.);
  float sharp=1./(zoom*zoom);
  vec4 now=vec4(0.);float total=0.,front=2.,alow=1.,ahigh=0.,close=0.;
  vec2 nearest=at,base=zoom<.999?(floor(at/pixel)+.5)*pixel:at,off_=(base-at)/pixel;
  for(int i=0;i<9;i++){
   vec2 k=vec2(float(i%3)-1.,float(i/3)-1.),uv=base+k*pixel;
   vec3 rgb=texture(src,min(uv*srcScale,srcMax)).rgb;
   float a_=texture(maskTex,uv).a;
   if(!(dot(rgb,rgb)<1e9))rgb=vec3(0.);
   vec3 y=pack(rgb);
   mean+=y;square+=y*y;low=min(low,y);high=max(high,y);
   alow=min(alow,a_);ahigh=max(ahigh,a_);
   vec2 d=off_+k-shake/pixel;float w=exp(-2.3*dot(d,d)*(keep<.5?1.:sharp));
   close=max(close,w);
   now+=vec4(y,a_)*w;total+=w;
   float z=texture(depthMap,uv).x;
   if(z<front){front=z;nearest=uv;}
  }
  now/=total;
  if(keep<.5){WRITE_HIST(unpack(now.xyz),now.a);return;}
  mean/=9.;vec3 spread=sqrt(max(square/9.-mean*mean,0.));
  // Only a pixel that the pair covers in part goes with it. The place right
  // beside an outline stays with the ground, or it carries a seam of old colours along.
  bool beside=texture(maskTex,nearest).a<.97,pair=now.a<.93&&beside;
  // The edge of a rail or a rib before something far goes with the rail. Left to its own depth
  // it went with one and with the other in turn, because the lens shakes by a part of a pixel.
  if(!pair&&(beside||positionAt(at).z>positionAt(nearest).z*1.06-.05))nearest=at;
  vec4 clip=before*vec4(positionAt(nearest),1.);
  vec2 was=at+(clip.xy/clip.w*.5+.5)-(nearest-shake);
  if(pair&&hasMoves>.5){
   // Loose hair takes the movement of what carries it.
   vec4 m=texture(moves,nearest);
   #ifdef RG16F_MOVES
    bool valid=m.x<50.;
    for(int i=0;i<12&&!valid;i++){
     float ang=float(i)*2.399963;
     m=texture(moves,nearest+vec2(cos(ang),sin(ang))*pixel*(1.+.10*float(i*i)));
     valid=m.x<50.;
    }
    if(valid)was=at+m.xy;
   #else
    for(int i=0;i<12&&m.a<.5;i++){
     float ang=float(i)*2.399963;
     m=texture(moves,nearest+vec2(cos(ang),sin(ang))*pixel*(1.+.10*float(i*i)));
    }
    if(m.a>.5)was=at+m.xy;
   #endif
  }
  if(clip.w<.01||any(lessThan(was,vec2(0.)))||any(greaterThan(was,vec2(1.)))){WRITE_HIST(unpack(now.xyz),now.a);return;}
  vec4 old=earlier(was);
  if(old.x<0.){WRITE_HIST(unpack(now.xyz),now.a);return;}
  vec3 a=max(low,mean-1.35*spread),b=min(high,mean+1.35*spread);
  // Pull towards the middle of the box rather than onto its nearest face.
  vec3 centre=.5*(a+b),half_=.5*(b-a)+.0008,off=old.xyz-centre,r=abs(off/half_);
  float beyond=max(r.x,max(r.y,r.z));
  if(beyond>1.)old.xyz=centre+off/beyond;
  // What the pair has just left was never seen before, nor what a pole uncovers that goes by close to the lens.
  float left=pair?0.:smoothstep(.02,.3,1.-old.a);
  if(!pair&&left<1.&&length((was-at)/pixel)>1.5){float here_=distanceAt(nearest);if(here_>.9)left=max(left,covered(was,here_));}
  old.a=clamp(old.a,alow,ahigh);
  float moved=length((was-at)/pixel);
  float share=mix(.07,.13,smoothstep(1.,14.,moved));
  // A picture that has nothing to say about this very point leaves it to the others.
  if(zoom<.999)share*=clamp(close*3.2,.2,2.6);
  // Trust the present sooner where the past was wrong.
  share=max(mix(share,.22,smoothstep(1.2,4.,beyond)),left);
  vec4 o=mix(old,now,share);
  WRITE_HIST(unpack(o.xyz),o.a);
 }`

// Points fixed to the ground sweep across the sensor while the camera
// travels with the horse. The pair holds still and masks its samples.
const shutterShader=`
 in vec2 at;
 uniform sampler2D src,maskTex;
 uniform vec2 pixel;
 uniform vec3 travel;
 uniform mat3 swung;
 uniform float longest,maskIsR;
 ${unproject}
 layout(location=0) out vec4 outColor;
 float readMask(vec2 uv){vec4 m=texture(maskTex,uv);return maskIsR>.5?m.r:m.a;}
 vec2 sweep(vec2 uv){
  vec3 q=swung*positionAt(uv)+travel;
  vec4 clip=projection*vec4(q,1.);
  if(clip.w<.05)return vec2(0.);
  vec2 d=(uv-(clip.xy/clip.w*.5+.5))/pixel;
  float l=length(d);
  return d*min(1.,longest/max(l,.001));
 }
 // The share of a pixel that the pair covers.
 float cover(float a){return clamp(2.-2.*a,0.,1.);}
 // The place behind an outline, sharp, from the pixels beside it that the pair leaves free.
 vec4 behind(){
  vec4 sum=vec4(0.);
  for(int i=0;i<8;i++){
   int idx=i>=4?i+1:i;
   vec2 k=vec2(float(idx%3)-1.,float(idx/3)-1.);
   vec2 uv=at+k*pixel;
   vec3 s=texture(src,uv).rgb;
   float w=1.-smoothstep(0.,.06,cover(readMask(uv)));
   sum+=vec4(s,1.)*w;
  }
  return sum;
 }
 void main(){
  vec3 c=texture(src,at).rgb;
  float keep=cover(readMask(at));
  if(keep>.98){outColor=vec4(c,1.);return;}
  // On the outline the depth is that of the pair, and what sweeps is behind it.
  vec2 from=at;
  if(keep>.01){float deep=0.;for(int i=0;i<9;i++){vec2 q=at+vec2(float(i%3)-1.,float(i/3)-1.)*pixel;float z=texture(depthMap,q).x;if(z>deep){deep=z;from=q;}}}
  vec2 d=sweep(from);
  if(dot(d,d)<.6){outColor=vec4(c,1.);return;}
  float phase=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))-.5;
  float total=keep<.01?1.:.0001;
  vec3 sum=c*total;
  for(int i=0;i<10;i++){
   vec2 to=at+d*pixel*((float(i)+.5+phase*.9)/10.-.5);
   if(any(lessThan(to,vec2(0.)))||any(greaterThan(to,vec2(1.))))continue;
   vec3 s=texture(src,to).rgb;
   float w=1.-cover(readMask(to));w*=w;
   sum+=s*w;total+=w;
  }
  sum/=total;
  if(keep<.01||total<.01){outColor=vec4(keep<.01?sum:c,1.);return;}
  // The outline crosses this pixel. The share of the pair stays as it is and
  // only the place behind it moves: a softer mask would round the outline off,
  // a harder one gives it steps.
  vec4 still=behind();
  vec3 there=still.a>.01?still.rgb/still.a:sum;
  outColor=vec4(max(c+(1.-keep)*(sum-there),min(c,sum)),1.);
 }`

// Dual-Kawase 5-tap downsample (2.6x fewer taps than 13-tap Karis pyramid).
const kawaseDownShader=`
 in vec2 at;
 uniform sampler2D src;
 uniform vec2 halfPixel;
 uniform float cap;
 layout(location=0) out vec4 outColor;
 void main(){
  vec3 c=min(texture(src,at).rgb,vec3(cap))*4.;
  c+=min(texture(src,at-halfPixel).rgb,vec3(cap));
  c+=min(texture(src,at+halfPixel).rgb,vec3(cap));
  c+=min(texture(src,at+vec2(halfPixel.x,-halfPixel.y)).rgb,vec3(cap));
  c+=min(texture(src,at+vec2(-halfPixel.x,halfPixel.y)).rgb,vec3(cap));
  outColor=vec4(c*.125,1.);
 }`

// Dual-Kawase 8-tap upsample: in-place via hardware blend on intermediate mips,
// or blended explicitly with bloom[0] on the final level so world.userData.feed stays crisp.
const kawaseUpShader=`
 in vec2 at;
 uniform sampler2D wide;
 #ifdef MIX_BASE
 uniform sampler2D baseTex;
 uniform float share;
 #endif
 uniform vec2 halfPixel;
 layout(location=0) out vec4 outColor;
 void main(){
  vec3 s=texture(wide,at+vec2(-halfPixel.x*2.,0.)).rgb;
  s+=texture(wide,at+vec2(halfPixel.x*2.,0.)).rgb;
  s+=texture(wide,at+vec2(0.,-halfPixel.y*2.)).rgb;
  s+=texture(wide,at+vec2(0.,halfPixel.y*2.)).rgb;
  s+=texture(wide,at+vec2(-halfPixel.x,halfPixel.y)).rgb*2.;
  s+=texture(wide,at+vec2(halfPixel.x,halfPixel.y)).rgb*2.;
  s+=texture(wide,at+vec2(-halfPixel.x,-halfPixel.y)).rgb*2.;
  s+=texture(wide,at+vec2(halfPixel.x,-halfPixel.y)).rgb*2.;
  s/=12.;
  #ifdef MIX_BASE
   outColor=vec4(mix(texture(baseTex,at).rgb,s,share),1.);
  #else
   outColor=vec4(s,1.);
  #endif
 }`

// Troy Sobotka's AgX transform with the grade of a sports broadcast:
// a firmer middle contrast and clean, moderately saturated colour.
export const filmCurve=`
 vec3 film(vec3 c){
  const mat3 rec2020=mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956);
  const mat3 inset=mat3(.856627153315983,.137318972929847,.11189821299995,.0951212405381588,.761241990602591,.0767994186031903,.0482516061458583,.101439036467562,.811302368396859);
  const mat3 outset=mat3(1.1271005818144368,-.1413297634984383,-.14132976349843826,-.11060664309660323,1.157823702216272,-.11060664309660294,-.016493938717834573,-.016493938717834257,1.2519364065950405);
  const mat3 rec709=mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187);
  c=inset*(rec2020*c);
  c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);
  vec3 a=c*c,b=a*a;
  c=15.5*b*a-40.14*b*c+31.96*b-6.868*a*c+.4298*a+.1191*c-.00232;
  // Grade in the logarithmic display encoding.
  c=pow(max(c,0.),vec3(contrast));
  float l=dot(c,vec3(.2126,.7152,.0722));
  c=l+(c-l)*colour;
  c=outset*c;
  c=pow(max(c,0.),vec3(2.2));
  return clamp(rec709*c,0.,1.);
 }`
// Set by the vision engineer, shared by every camera and venue.
export const look={contrast:1.31,colour:1.29}
// The cameras are balanced a little warm.
const warm=[1.045,1,.945]
// The iris follows a meter weighted to the middle of the picture, where
// the horse is. It gives way by part of what the meter asks, so shade still
// looks like shade. Highlights count for little. A motor turns it: one pixel
// keeps the opening, and it goes towards what the meter asks in its own time,
// so a white fence that crosses the middle doesn't make the picture blink. Under open sky by day the man at the camera
// sets it for the ground: what lies over the horizon, `level`, hardly counts, or a bright cloud made dusk of the lawn.
export const irisTime={open:.5,close:.25} // seconds for two thirds of the way
// Where the meter puts the middle of a picture under lamps, and how far it shuts there. Middle grey is .18. These are
// for a hall and a floodlit ring, where half of the picture is black. By day they made every place a stop and
// a quarter too bright, and the shade grey: the day has its own in web/light/moods.ts.
export const aim=[.43,.85]

// Auto-exposure 1x1 pass reading upsampled glow (1 fragment total) with exact
// center weighting, horizon suppression, and face spot metering.
const irisShader=`
 uniform sampler2D glow,past,near;
 uniform float exposure,fixed_,level;
 uniform vec2 pace,face;
 uniform vec3 aim;
 uniform vec3 spots[SPOTS];
 layout(location=0) out vec4 outIris;
 void main(){
  float ask=1.;
  if(fixed_<.5){
   float sum=0.,all=0.;
   for(int i=0;i<7;i++)for(int j=0;j<5;j++){
    vec2 q=vec2(.14+.12*float(i),.16+.15*float(j)),d=(q-vec2(.5,.42))*vec2(1.7,1.5);
    float l=dot(textureLod(glow,q,0.).rgb,vec3(.2126,.7152,.0722))*exposure,w=exp(-2.2*dot(d,d))*mix(1.,.12,smoothstep(level,level+.10,q.y));
    sum+=w*log(clamp(l,.004,.9));all+=w;
   }
   // aim.x is where the middle of the picture shall lie, aim.y how far the lens shuts at most, aim.z how far it opens, see web/light/moods.ts.
   ask=aim.x/exp(sum/all);ask=clamp(pow(ask,ask>1.?.72:.5),aim.y,aim.z);
   // Somebody's face fills the picture. It gets at least the light of face.y, see web/faces/meter.ts.
   // Not at any price: four times the light made the lawn behind a dark face white.
   if(face.x>0.){
    float lit=0.,of=0.,top=0.;
    for(int i=0;i<SPOTS;i++){float l=dot(textureLod(near,spots[i].xy,0.).rgb,vec3(.2126,.7152,.0722))*exposure;lit+=spots[i].z*log(clamp(l,.002,4.));of+=spots[i].z;top=max(top,l*smoothstep(.25,.6,spots[i].z));}
    ask=min(ask*mix(1.,clamp(pow(face.y/(ask*exp(lit/max(of,.001))),.88),1.,2.5),face.x),2.5);
    // Nor may the sun wash it out: in photographs of a ride a fair cheek in the sun stands at 120 to 175 of 255. Ours stood at
    // 195 and looked powdered. The operator closes by up to a stop, and the shade under the peak gets deep.
    ask*=mix(1.,clamp(pow(face.y*ROOF/max(ask*top,.001),.85),.52,1.),face.x);
   }
  }
  float was=texelFetch(past,ivec2(0),0).r*WHOLE,go=ask>was?pace.x:pace.y;
  outIris=vec4((go<1.&&was>.1?was*pow(ask/was,go):ask)/WHOLE,ask/WHOLE,0.,1.);
 }`

const openVertexShader=`#version 300 es
 precision highp float;
 uniform sampler2D meter;
 uniform float overlay;
 uniform vec4 uvRect;
 out vec2 at;
 out float iris;
 void main(){
  vec2 p=vec2(float((gl_VertexID&1)<<2),float((gl_VertexID&2)<<1))-1.;
  vec2 uv=p*.5+.5;
  at=uvRect.xy+uv*uvRect.zw;
  gl_Position=vec4(p,0.,1.);
  iris=overlay<.5?texelFetch(meter,ivec2(0),0).r*WHOLE:1.;
 }`

// Stops over the middle where the knee begins, and the share that it holds back. It began at three, with
// six tenths, and towards the sun a cloud was white paper.
export const knee=[2.3,.69]
// No lens and no sensor gives a picture whose darkest places are nothing. In 49 photographs of rings by day (Athens, Aachen) the darkest hundredth lies at 11
// of 255 and the darkest twentieth at 28, and ours lay at 5 to 8 and at 14 to 24. This much light, after the iris, lies over every picture that does not
// say its own (web/light/moods.ts).
const haze=.005

// Fused Final Pass: AgX Grade + Lateral CA + Veiling Glare + Raindrops on Glass +
// Contrast-Adaptive Sharpening (CAS) + FXAA + Sensor Dither straight to screen!
// Eliminates the full-res RGBA8 `picture` target and one entire fullscreen pass.
const gradeFinishShader=`
 in vec2 at;
 in float iris;
 uniform float contrast,colour,fill,leaf,toe,stray;
 uniform vec3 punch;
 uniform vec4 shade;
 uniform vec3 balance;
 uniform sampler2D src,glow;
 uniform vec2 pixel;
 uniform float exposure,aspect,overlay,single,ditherOn;
 uniform vec4 glass;
 layout(location=0) out vec4 outColor;
 ${filmCurve}
 float dice(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 // Drops on the front of the lens, small ones that sit and a few that slide. Each
 // is a lens of its own that turns the picture over, far out of focus. Gives how
 // far to look aside, and how much of the pixel lies under water.
 vec3 beads(vec2 uv){
  // They slide down and lean with the wind.
  vec3 sum=vec3(0.);vec2 p=uv*vec2(aspect,1.);p.x-=p.y*glass.z*.03;
  for(int k=0;k<2;k++){
   float n=k==0?6.5:2.7,own=glass.w*7.+float(k)*31.;vec2 g=p*n+own;
   if(k==1){float col=floor(g.x);g.y+=glass.y*(.05+.16*dice(vec2(col,own)))+.12*sin(glass.y*.9+col*2.);}
   vec2 c=floor(g);float beat=glass.y*(k==0?.05:.03)+dice(c+3.1)*11.,age=fract(beat);c+=floor(beat)*vec2(17.,5.);
   // Fewer towards the middle, where the horse is.
   vec2 out_=uv-.5;if(dice(c)>glass.x*(k==0?.42:.34)*smoothstep(.05,.30,dot(out_,out_)))continue;
   float r=mix(.07,.22,pow(dice(c+7.7),1.6))*smoothstep(0.,.03,age)*smoothstep(1.,.86,age);
   vec2 o=fract(g)-.5-(vec2(dice(c+1.3),dice(c+5.9))-.5)*.36;o.x+=.06*r*sin(o.y*23.);o.y*=k==0?.92:.72;
   float d=length(o)/max(r,1e-4);if(d>=1.)continue;
   float m=smoothstep(1.,.45,d);
   if(m>sum.z)sum=vec3(-o/n*vec2(1./aspect,1.)*(3.+2.*d*d),m);
  }
  return sum;
 }
 // Fast monotonic perceptual map matching AgX+sRGB across 8 stops for CAS/FXAA weights.
 vec3 pMap(vec3 c,vec3 pScale){
  vec3 x=max(c*pScale+stray,vec3(0.));
  return sqrt(x/(x+.67));
 }
 float pLuma(vec3 p){return dot(p,vec3(.299,.587,.114));}
 vec3 tapSrc(vec2 uv){vec3 c=texture(src,uv).rgb;return dot(c,c)<1e9?max(c,0.):vec3(0.);}
 vec3 applyGrade(vec3 lin,vec2 q,vec3 wet){
  // A clean television lens scatters under two per cent.
  lin=mix(lin,texture(glow,at).rgb,.018);
  if(wet.z>0.)lin=mix(lin,textureLod(glow,clamp(at+wet.xy,.01,.99),0.).rgb*mix(.72,1.12,wet.z),wet.z*.86);
  vec2 r=q*vec2(aspect,1.)/length(vec2(aspect,1.));
  // A fifth of a stop in the corners: one measures it, one does not see it.
  float fall=1./(1.+.26*dot(r,r));
  lin*=fall*fall*balance*(exposure*iris);
  // What the glass scatters over all of the picture.
  lin+=stray;
  // The camera opens the shade, most of it two and a half stops under the
  // middle. What is really black, a coat or the space under a roof, stays so.
  if(fill>0.){float e=log2(max(dot(lin,vec3(.2126,.7152,.0722)),1e-6)/.18)+2.6;lin*=exp2(fill*exp(-e*e*(e<0.?.34:.17)));}
  // The knee of a television camera. From a little over two stops over the middle on it hands on
  // only a part of what comes in, so a bright sky keeps its clouds. The film alone
  // presses the last three stops into three hundredths of the picture.
  if(shade.w>.5){float over=max(log2(max(dot(lin,vec3(.2126,.7152,.0722)),1e-6)/.18)-KNEE.x,0.);lin*=exp2(-KNEE.y*over*over/(over+.5));}
  vec3 o=film(lin);
  o=mix(o*12.92,1.055*pow(max(o,.0031308),vec3(1./2.4))-.055,step(.0031308,o));
  // Deep shade and clear whites, as far as the place asks for them.
  o=clamp(o,0.,1.);
  if(shade.w<.5){o=mix(o,o*o*(3.-2.*o),punch.x);o=max(o-punch.y,0.)/(punch.z-punch.y);}
  else{
   // The same curve on the brightness alone. Channel by channel it would
   // drive the colour of dark grass up to pure green.
   float l=max(dot(o,vec3(.2126,.7152,.0722)),1e-4),k=mix(l,l*l*(3.-2.*l),punch.x);
   k=max(k-punch.y,0.)/(punch.z-punch.y);
   vec3 even=o*(k/l);o=mix(o,o*o*(3.-2.*o),punch.x);o=max(o-punch.y,0.)/(punch.z-punch.y);
   o=mix(even,o,.25);
   // Shade sees only the sky: less colour, and a trace of blue.
   // A brown coat keeps its warmth, or the horse turns grey with the grass.
   float dark=(1.-smoothstep(.06,.46,k))*smoothstep(1.45,1.05,o.r/max(o.g,.001));
   o=k+(o-k)*(1.-shade.x*dark);o+=dark*k*vec3(-shade.y,0.,shade.y*1.6);
   // Leaves hold back their yellow. Only what is too green gives way.
   float s=1.-o.b/max(o.g,.001),key=smoothstep(1.22,1.02,o.r/max(o.g,.001))*smoothstep(.02,.10,o.g-o.b),over=max(0.,s-.30);
   vec3 calm=vec3(o.r,o.g,o.b+o.g*over*leaf);calm.r*=1.-.10*leaf*key*smoothstep(.80,1.,o.r/max(o.g,.001));
   o=mix(o,calm*(l>0.?dot(o,vec3(.2126,.7152,.0722))/max(dot(calm,vec3(.2126,.7152,.0722)),1e-4):1.),key);
   o=clamp(o,0.,1.);
  }
  // The film alone is black two and a half stops under the middle. A camera still sees a
  // brown flank there, and grass in the shadow of the horse. Under this line nothing
  // falls: it is the plain picture, toe stops darker.
  vec3 t=lin*toe;t=clamp(mix(vec3(dot(t,vec3(.2126,.7152,.0722))),t,1.28),0.,1.);t=mix(t*12.92,1.055*pow(max(t,.0031308),vec3(1./2.4))-.055,step(.0031308,t));
  vec3 o2=o*o,t2=t*t;o=pow(o2*o2*o+t2*t2*t,vec3(.2));
  return o;
 }
 void main(){
  vec4 mFull=texture(src,at);
  if(!(dot(mFull.rgb,mFull.rgb)<1e9))mFull=vec4(0.,0.,0.,1.);
  if(overlay>.5){
   float alpha=min(1.,mFull.a*2.);
   vec3 lin=max(mFull.rgb,0.)/max(alpha,.001)*exposure;
   vec3 o=film(lin);
   o=mix(o*12.92,1.055*pow(max(o,.0031308),vec3(1./2.4))-.055,step(.0031308,o));
   outColor=vec4(o*alpha,alpha);
   return;
  }
  vec2 q=at-.5;
  vec3 wet=glass.x>0.?beads(at):vec3(0.);
  vec3 pScale=balance*(exposure*iris);
  vec3 mRaw=max(mFull.rgb,0.);
  vec3 nRaw=tapSrc(at+vec2(0.,pixel.y)),sRaw=tapSrc(at-vec2(0.,pixel.y));
  vec3 eRaw=tapSrc(at+vec2(pixel.x,0.)),wRaw=tapSrc(at-vec2(pixel.x,0.));
  vec3 pm=pMap(mRaw,pScale),pn=pMap(nRaw,pScale),ps=pMap(sRaw,pScale),pe=pMap(eRaw,pScale),pw=pMap(wRaw,pScale);
  float lm=pLuma(pm),ln=pLuma(pn),ls=pLuma(ps),le=pLuma(pe),lw=pLuma(pw);
  float high=max(lm,max(max(ln,ls),max(le,lw))),low=min(lm,min(min(ln,ls),min(le,lw)));
  float range=high-low;
  vec3 lin=mRaw;
  // Gathered frames are smooth, except where something moved out of its own past.
  if(range>(single>.5?max(.085,high*.2):max(.28,high*.45))){
   // Follow the edge a few pixels each way and blend across it.
   float nw=pLuma(pMap(tapSrc(at+vec2(-pixel.x,pixel.y)),pScale));
   float ne=pLuma(pMap(tapSrc(at+vec2(pixel.x,pixel.y)),pScale));
   float sw=pLuma(pMap(tapSrc(at+vec2(-pixel.x,-pixel.y)),pScale));
   float se=pLuma(pMap(tapSrc(at+vec2(pixel.x,-pixel.y)),pScale));
   vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));
   d/=min(abs(d.x),abs(d.y))+max((nw+ne+sw+se)*.03125,.0078);
   d=clamp(d,-8.,8.);
   vec3 a0=sqrt(tapSrc(at+d*pixel*(1./3.-.5))),a1=sqrt(tapSrc(at+d*pixel*(2./3.-.5)));
   vec3 b0=sqrt(tapSrc(at-d*pixel*.5)),b1=sqrt(tapSrc(at+d*pixel*.5));
   vec3 sa=.5*(a0+a1),sb=.5*sa+.25*(b0+b1);
   vec3 a=sa*sa,b=sb*sb;
   float lB=pLuma(pMap(b,pScale));
   vec3 chosen=lB<low||lB>high?a:b;
   float lC=lB<low||lB>high?pLuma(pMap(a,pScale)):lB;
   // A step gives way by half at most. What would change more is no edge but a
   // small thing of its own, like the light in an eye.
   float back=smoothstep(.38,.62,abs(lC-lm)/range);
   vec3 blended=mix(sqrt(chosen),sqrt(mRaw),back);
   lin=blended*blended;
  }else{
   // Contrast adaptive detail, as added by the camera control unit.
   vec3 mx=max(pm,max(max(pn,ps),max(pe,pw))),mn=min(pm,min(min(pn,ps),min(pe,pw)));
   // Never across a strong edge: there it only gives steps back what the gathering took.
   vec3 k=-sqrt(clamp(min(mn,1.-mx)/max(mx,.001),0.,1.))*SHARP*(1.-smoothstep(.10,.34,range));
   vec3 sharpP=clamp((pm+(pn+ps+pe+pw)*k)/(1.+4.*k),mn,mx);
   vec3 ratio=sharpP/max(pm,vec3(1e-4));
   vec3 minH=min(mRaw,min(min(nRaw,sRaw),min(eRaw,wRaw)));
   vec3 maxH=max(mRaw,max(max(nRaw,sRaw),max(eRaw,wRaw)));
   lin=clamp(mRaw*(ratio*ratio),minH,maxH);
  }
  #if RICH
  // Residual lateral colour of a long zoom, zero on the axis.
  float edge=dot(q,q);
  if(edge>.005){
   lin.r=max(0.,lin.r+tapSrc(at-q*edge*.0003).r-mRaw.r);
   lin.b=max(0.,lin.b+tapSrc(at+q*edge*.0003).b-mRaw.b);
  }
  #endif
  vec3 c=applyGrade(lin,q,wet);
  // Sensor noise doubles as dither for the gradients of the sky.
  if(ditherOn>.5){
   float g=dice(gl_FragCoord.xy)+dice(gl_FragCoord.yx+71.7)-1.;
   c+=g*(.0055+.007*(1.-c)*smoothstep(0.,.25,c));
  }
  outColor=vec4(clamp(c,0.,1.),1.);
 }`

// Halton points in bases two and three, centred on the pixel.
const shakes=[[0,-1/6],[-1/4,1/6],[1/4,-7/18],[-3/8,-1/18],[1/8,5/18],[-1/8,-5/18],[3/8,1/18],[-7/16,7/18]]

const halton=(i:number,b:number)=>{let r=0;for(let f=1/b;i;i=Math.floor(i/b),f/=b)r+=i%b*f;return r}
const wanders=Array.from({length:24},(_,i)=>[halton(i+1,2)-.5,halton(i+1,3)-.5])

export function broadcast(renderer:T.WebGLRenderer,rich:boolean,light=false,steady=true,passes:Passes=presets.cinematic.passes):Pipeline{
 const post=new DirectPost(renderer)
 const gl=post.gl
 const {colorBufferFloat,colorBufferHalfFloat:float,r11f,rg16f}=post.caps
 // Several samples along an edge, as the row asks. Without them everything that leaves its own past had steps while he rides:
 // the gloves, the crest, rails and firs. The gathering has nothing to smooth there.
 const wanted=light?0:passes.samples||4
 const samples=wanted&&gl.getInternalformatParameter(gl.RENDERBUFFER,float?gl.RGBA16F:gl.RGBA8,gl.SAMPLES)?.includes(wanted)?wanted:0
 const stageType=float?T.HalfFloatType:T.UnsignedByteType
 const depth=new T.DepthTexture(1,1,T.UnsignedIntType)
 const stage=new T.WebGLRenderTarget(1,1,{depthBuffer:true,depthTexture:depth,samples,type:stageType,colorSpace:T.LinearSRGBColorSpace,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
 // Pooled Three.js targets ONLY for interfaces Three.js reads/renders directly:
 // - workRT: full-res R11F_G11F_B10F transient buffer (Combine / Shutter / Rain)
 // - bloom0RT: half-res R11F_G11F_B10F feed for venue big screens (world.userData.feed)
 // - kept: lazy 560x436 RGBA8 portrait capture (world.userData.kept)
 const hdrRtOpts=r11f
  ?{depthBuffer:false,format:T.RGBFormat,type:T.UnsignedInt101111Type,minFilter:T.LinearFilter,magFilter:T.LinearFilter,colorSpace:T.NoColorSpace}
  :{depthBuffer:false,format:T.RGBAFormat,type:stageType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,colorSpace:T.NoColorSpace}
 const workRT=new T.WebGLRenderTarget(1,1,hdrRtOpts)
 const bloom0RT=new T.WebGLRenderTarget(1,1,hdrRtOpts)
 const kept=new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:T.UnsignedByteType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,colorSpace:T.NoColorSpace})
 // Lazy fallback work buffer only when rich && !steady && shutter is active (never in normal gameplay).
 let work2RT:T.WebGLRenderTarget|undefined

 // Direct-GL pooled RTs (R11F_G11F_B10F + R8 when supported, clean RGBA16F/RGBA8 fallback).
 const hdrIF=r11f?gl.R11F_G11F_B10F:float?gl.RGBA16F:gl.RGBA8
 const hdrFmt=r11f?gl.RGB:gl.RGBA
 const hdrTyp=r11f?gl.UNSIGNED_INT_10F_11F_11F_REV:float?gl.HALF_FLOAT:gl.UNSIGNED_BYTE
 const shades=rich||steady&&passes.arcs>0

 // Pooled half-res ping-pong (shared across GTAO+SSGI, Volumetric Airlight+Mist+Beams, Bokeh DoF, and Bloom output!).
 const makeHalf=():DirectFbo=>{
  const c=post.createTex(hdrIF,hdrFmt,hdrTyp,gl.LINEAR)
  const a=r11f?post.createTex(gl.R8,gl.RED,gl.UNSIGNED_BYTE,gl.LINEAR):undefined
  return post.createFbo(c,a)
 }
 const halfA=makeHalf()
 const halfAColorFbo=post.createColorOnlyFbo(halfA.color0.tex)
 const halfB=shades||rich?makeHalf():undefined

 // Full-res TAA history ping-pong (RGBA16F preserves 10-bit mantissa precision for smooth
 // 7% EMA convergence + sky gradients and packs subject alpha in-place, halving Catmull-Rom taps).
 const histIF=float?gl.RGBA16F:gl.RGBA8
 const histTyp=float?gl.HALF_FLOAT:gl.UNSIGNED_BYTE
 const makeHist=():DirectFbo=>post.createFbo(post.createTex(histIF,gl.RGBA,histTyp,gl.LINEAR))
 const hist:DirectFbo[]=steady?[makeHist(),makeHist()]:[]

 // Dual-Kawase bloom mip pyramid: bloom[0] = bloom0RT (1/2 res), bloomMips = 1/4, 1/8 (+ 1/16 on rich).
 const bloomLevels=light?3:4
 const bloomMips:DirectFbo[]=Array.from({length:bloomLevels-1},()=>post.createFbo(post.createTex(hdrIF,hdrFmt,hdrTyp,gl.LINEAR)))

 // 1x1 auto-exposure iris ping-pong.
 const irisFloat=colorBufferFloat
 const opening:DirectFbo[]=[0,1].map(()=>{
  const t=post.createTex(irisFloat?gl.RGBA32F:gl.RGBA8,gl.RGBA,irisFloat?gl.FLOAT:gl.UNSIGNED_BYTE,gl.NEAREST)
  t.resize(1,1)
  return post.createFbo(t)
 })

 // Direct-GL passes (zero Three.js ShaderMaterial/Scene/Camera overhead).
 const splitDef:Record<string,number>=r11f?{SPLIT_HALF:1}:{}
 const gtaoSlices=Math.max(1,Math.min(passes.arcs,2))
 const gtaoSteps=Math.max(2,Math.min(passes.steps,4))
 const beamSteps=Math.max(6,Math.min(passes.beams||14,14))
 const bokehTaps=Math.max(8,Math.min(passes.blur||16,16))
 const wholeStr=irisFloat?'1.':'2.55'

 const contactPass:DirectPass|undefined=shades?post.createPass('gtao',occlusionShader,{...splitDef,SLICES:gtaoSlices,STEPS:gtaoSteps}):undefined
 const calmPass:DirectPass|undefined=shades?post.createPass('gtaoBlur',smoothShader,splitDef):undefined
 const volPass:DirectPass|undefined=rich?post.createPass('volumetric',volumetricShader,{...splitDef,BEAM_STEPS:beamSteps}):undefined
 const combinePass:DirectPass|undefined=shades?post.createPass('combine',combineShader,splitDef):undefined
 const halvePass:DirectPass|undefined=rich?post.createPass('halve',halveShader,splitDef):undefined
 const bokehPass:DirectPass|undefined=rich?post.createPass('bokeh',bokehShader,{...splitDef,TAPS:bokehTaps}):undefined
 const refocusPass:DirectPass|undefined=rich?post.createPass('refocus',focusShader,splitDef):undefined
 const settlePass:DirectPass|undefined=steady?post.createPass('settle',settleShader,rg16f?{RG16F_MOVES:1}:{}):undefined
 const shutterPass=post.createPass('shutter',shutterShader,{})
 const downPass=post.createPass('kawaseDown',kawaseDownShader,{})
 const upBlendPass=post.createPass('kawaseUpBlend',kawaseUpShader,{})
 const upFinalPass=post.createPass('kawaseUpFinal',kawaseUpShader,{MIX_BASE:1})
 const irisPass=post.createPass('iris',irisShader,{ROOF:String(roof),WHOLE:wholeStr,SPOTS:String(places)})
 const gradePass=post.createPass('gradeFinish',gradeFinishShader,{RICH:Number(rich),WHOLE:wholeStr,KNEE:`vec2(${knee.join()})`,SHARP:rich?'.15':'.09'},openVertexShader)

 const projection=new T.Matrix4(),view=new T.Matrix3(),travel=new T.Vector3(),swung=new T.Matrix3(),spun=new T.Matrix4()
 const beforeMat=new T.Matrix4(),afterMat=new T.Matrix4(),ahead=new T.Vector3(),toward=new T.Vector3()
 const beamKey=new T.Vector3(),balance=new T.Vector3(1.045,1,.945)
 const seen_=nobody(),spotsBuf=new Float32Array(places*3)
 const cut={lens:undefined as T.Camera|undefined,fov:0,eye:new T.Matrix4()}
 const last={frames:0,clip:new T.Matrix4()},still=new T.Matrix4(),seen=new T.Matrix4()
 const limbs=steady&&float?motion(rg16f):undefined
 let turned=0,across=0,down_=0
 const scene_={width:0,height:0}
 let stageColorFbo:WebGLFramebuffer|undefined,lastStageTex:WebGLTexture|null=null

 // The scene and everything before the gathering. When it gets another size on a slow machine,
 // the picture keeps its own and what it has gathered.
 const sceneSize=(width:number,height:number)=>{
  if(width===scene_.width&&height===scene_.height)return
  scene_.width=width;scene_.height=height
  stage.setSize(width,height);limbs?.field.setSize(width,height)
  const hw=Math.ceil(width/2),hh=Math.ceil(height/2)
  halfA.resize(hw,hh)
  halfB?.resize(hw,hh)
  // It is drawn from the second picture on. Its memory comes with the first.
  if(limbs)renderer.initRenderTarget(limbs.field)
 }
 const size=(width:number,height:number)=>{
  if(width===across&&height===down_)return
  across=width;down_=height;last.frames=0
  workRT.setSize(width,height);renderer.initRenderTarget(workRT)
  if(work2RT){work2RT.setSize(width,height);renderer.initRenderTarget(work2RT)}
  for(let i=0;i<hist.length;i++)hist[i].resize(width,height)
  let w=Math.max(2,Math.ceil(width/2)),h=Math.max(2,Math.ceil(height/2))
  bloom0RT.setSize(w,h);renderer.initRenderTarget(bloom0RT)
  for(let i=0;i<bloomMips.length;i++){
   w=Math.max(2,Math.ceil(w/2));h=Math.max(2,Math.ceil(h/2))
   bloomMips[i].resize(w,h)
  }
 }

 const render=(world:T.Scene,eye:T.PerspectiveCamera,shot:Shot,extent:{width:number,height:number}=renderer.domElement)=>{
  const {width,height}=extent,held=!!settlePass&&!shot.overlay,part=held?shot.part??1:1,W=Math.round(width*part),H=Math.round(height*part)
  size(width,height);sceneSize(W,H)
  const reset=renderer.info.autoReset
  let shakeX=0,shakeY=0,hasMoves=false
  try{
   let jumped=true
   if(!shot.overlay){
    if(!eye.parent)eye.updateMatrixWorld()
    const m=eye.matrixWorld.elements,o=cut.eye.elements
    // A new lens, a jump of the camera or a turn of more than ten degrees.
    jumped=!!shot.cut||cut.lens!==eye||Math.abs(cut.fov-eye.fov)>4||(m[12]-o[12])**2+(m[13]-o[13])**2+(m[14]-o[14])**2>2.2||m[8]*o[8]+m[9]*o[9]+m[10]*o[10]<.985
    cut.eye.copy(eye.matrixWorld);cut.lens=eye;cut.fov=eye.fov
   }
   if(held){
    if(jumped)last.frames=0
    still.copy(eye.projectionMatrix)
    // Fewer points in a picture need more pictures, each from another place.
    const list=part<1?wanders:shakes,n=last.frames%list.length
    shakeX=last.frames?list[n][0]/W:0;shakeY=last.frames?list[n][1]/H:0
    eye.projectionMatrix.elements[8]-=2*shakeX;eye.projectionMatrix.elements[9]-=2*shakeY
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
   }
   try{
    renderWithZPrepass(renderer,world,eye,stage,{enabled:!shot.overlay&&!light})
    renderer.info.autoReset=false
    if(held){
     seen.multiplyMatrices(still,eye.matrixWorldInverse)
     if(limbs&&shot.pair){
      if(limbs.follow(shot.pair,shot.second))last.frames=0
      if(last.frames)hasMoves=limbs.draw(renderer,eye,seen,last.clip)
      limbs.remember()
     }
    }
   }finally{
    projection.copy(eye.projectionMatrix)
    if(held){eye.projectionMatrix.copy(still);eye.projectionMatrixInverse.copy(still).invert()}
   }

   const field=rich&&!shot.overlay?world.userData.airlight as Airlight|undefined:undefined
   const doShutter=!!(shot.travel&&!shot.overlay&&(shot.travel.lengthSq()>.000004||shot.spin&&Math.abs(shot.spin.w)<1-1e-9))
   const whom=shot.overlay?undefined:world.userData.faced as {who:string,x:number,y:number,tall:number}|undefined
   if(whom&&(kept.width!==560||kept.height!==436)){kept.setSize(560,436);renderer.initRenderTarget(kept)}
   if(doShutter&&!settlePass&&shades&&!work2RT){work2RT=new T.WebGLRenderTarget(width,height,hdrRtOpts);renderer.initRenderTarget(work2RT)}

   const stageTex=post.glTexture(stage.texture)
   const depthTex=post.glTexture(depth)
   const workTex=post.glTexture(workRT.texture)
   const workFbo=post.glFramebuffer(workRT)
   const work2Tex=work2RT?post.glTexture(work2RT.texture):null
   const work2Fbo=work2RT?post.glFramebuffer(work2RT):null
   const bloom0Tex=post.glTexture(bloom0RT.texture)
   const bloom0Fbo=post.glFramebuffer(bloom0RT)
   const airFieldTex=field?post.glTexture(field.field):null
   const movesTex=hasMoves&&limbs?post.glTexture(limbs.field.texture):null
   const keptFbo=whom?post.glFramebuffer(kept):null
   if(stageTex&&stageTex!==lastStageTex){
    stageColorFbo=post.createColorOnlyFbo(stageTex,stageColorFbo)
    lastStageTex=stageTex
   }

   const phase=held?last.frames%16:0
   const exposure=(world.userData.exposure??1)*(shot.exposure??1)
   const focus=Math.max(.3,shot.focus)
   const strength=.25*shot.aperture*H*projection.elements[5]
   const widest=H*.017

   post.begin()
   try{
    let curTex:WebGLTexture|null=stageTex
    let curFbo:WebGLFramebuffer|null=stageColorFbo??null
    let curMaskTex:WebGLTexture|null=stageTex
    let curMaskIsR=false
    let curInWork=false
    let curScaleX=1,curScaleY=1,curMaxX=1,curMaxY=1

    // Passes 1-4: Half-res GTAO+SSGI -> Bilateral -> Optional Half-res Volumetric -> Full-res Combine
    if(contactPass&&calmPass&&combinePass&&halfB&&!shot.overlay){
     const apart=Number(!!world.userData.contact||!rich)
     // Pass 1: Half-res GTAO + 1-bounce SSGI
     post.bindFbo(halfA.fbo,halfA.w,halfA.h)
     post.use(contactPass)
     post.bind2D(0,stageTex);post.u1i(contactPass,'src',0)
     post.bind2D(1,depthTex);post.u1i(contactPass,'depthMap',1)
     post.uMat4(contactPass,'projection',projection)
     post.u2f(contactPass,'pixel',1/W,1/H)
     post.u1f(contactPass,'reach',world.userData.occlusionReach??.95)
     post.u1f(contactPass,'apart',apart)
     post.u1f(contactPass,'phase',phase)
     post.draw()

     // Pass 2: Half-res 3x3 depth-aware bilateral spatial filter
     post.bindFbo(halfB.fbo,halfB.w,halfB.h)
     post.use(calmPass)
     post.bind2D(0,halfA.color0.tex);post.u1i(calmPass,'srcC',0)
     post.bind2D(1,halfA.color1?.tex??halfA.color0.tex);post.u1i(calmPass,'srcA',1)
     post.bind2D(2,depthTex);post.u1i(calmPass,'depthMap',2)
     post.uMat4(calmPass,'projection',projection)
     post.u2f(calmPass,'pixel',1/halfA.w,1/halfA.h)
     post.draw()

     // Pass 3: Optional Half-res Fused Volumetric (Airlight + Low-Mist + Sunbeams) into reused halfA
     let hasVol=0
     if(rich&&volPass){
      const mist=world.userData.lowMist as LowMist|undefined
      const sun=world.userData.shafts as {sun:T.Vector3,key:T.Vector3}|undefined
      const ext=field?.extinction??0
      const mistAmt=mist?.low.x??0
      beamKey.setScalar(0)
      let spotX=0,spotY=0
      if(sun){
       const facing=eye.getWorldDirection(ahead).dot(sun.sun)
       if(facing>.12){
        toward.copy(sun.sun).transformDirection(eye.matrixWorldInverse)
        const e=projection.elements,z=-toward.z
        spotX=(toward.x*e[0]/z-e[8])*.5+.5
        spotY=(toward.y*e[5]/z-e[9])*.5+.5
        beamKey.copy(sun.key).multiplyScalar(Math.min(1,(facing-.12)*2.2))
       }
      }
      if(ext>0||mistAmt>0||beamKey.x>0){
       hasVol=1
       post.bindFbo(halfA.fbo,halfA.w,halfA.h)
       post.use(volPass)
       post.bind2D(0,stageTex);post.u1i(volPass,'src',0)
       post.bind2D(1,depthTex);post.u1i(volPass,'depthMap',1)
       post.bind3D(2,airFieldTex);post.u1i(volPass,'airField',2)
       post.uMat4(volPass,'projection',projection)
       post.uMat4(volPass,'airWorld',eye.matrixWorld)
       post.uMat4(volPass,'mistEye',eye.matrixWorld)
       post.u3f(volPass,'airStep',airScale.x,airScale.y,airScale.z)
       post.u1f(volPass,'extinction',ext)
       if(field){
        if(field.towers)post.u3f(volPass,'towers',field.towers.x,field.towers.y,field.towers.z)
        else post.u3f(volPass,'towers',0,0,0)
        const srcV=field.towers?field.origin:field.sun
        post.u3f(volPass,'airSource',srcV.x,srcV.y,srcV.z)
        post.u3f(volPass,'airDirect',field.direct.x,field.direct.y,field.direct.z)
        post.u3f(volPass,'airDiffuse',field.diffuse.x,field.diffuse.y,field.diffuse.z)
       }else{
        post.u3f(volPass,'towers',0,0,0)
       }
       if(mist){
        post.u4f(volPass,'lowMist',mist.low.x,mist.low.y,mist.low.z,mist.low.w)
        post.u3f(volPass,'mistAir',mist.air.r,mist.air.g,mist.air.b)
        post.u3f(volPass,'mistKey',mist.key.r,mist.key.g,mist.key.b)
        post.u3f(volPass,'mistSun',mist.sun.x,mist.sun.y,mist.sun.z)
       }else{
        post.u4f(volPass,'lowMist',0,1,0,0)
       }
       post.u2f(volPass,'spot',spotX,spotY)
       post.u1f(volPass,'aspect',width/height)
       post.u3f(volPass,'beamKey',beamKey.x,beamKey.y,beamKey.z)
       post.u1f(volPass,'phase',phase)
       post.draw()
      }
     }

     // Pass 4: Full-res Combine into workRT (sub-viewport W x H when DRS part < 1)
     post.bindFbo(workFbo,W,H)
     post.use(combinePass)
     post.bind2D(0,stageTex);post.u1i(combinePass,'src',0)
     post.bind2D(1,depthTex);post.u1i(combinePass,'depthMap',1)
     post.bind2D(2,halfB.color0.tex);post.u1i(combinePass,'contactsC',2)
     post.bind2D(3,halfB.color1?.tex??halfB.color0.tex);post.u1i(combinePass,'contactsA',3)
     post.bind2D(4,halfA.color0.tex);post.u1i(combinePass,'volC',4)
     post.bind2D(5,halfA.color1?.tex??halfA.color0.tex);post.u1i(combinePass,'volA',5)
     post.uMat4(combinePass,'projection',projection)
     post.u2f(combinePass,'pixel',1/W,1/H)
     post.u1f(combinePass,'ambient',world.userData.ambient??.35)
     post.u1f(combinePass,'apart',apart)
     post.u1f(combinePass,'hasVol',hasVol)
     post.draw()
     curTex=workTex;curFbo=workFbo;curInWork=true
     curScaleX=W/width;curScaleY=H/height
     curMaxX=W===width?1:(W-.5)/width;curMaxY=H===height?1:(H-.5)/height
    }

    // Optional Pass 4b: Fast 16-tap Half-res Bokeh DoF (skipped completely when aperture <= 0)
    if(halvePass&&bokehPass&&refocusPass&&halfB&&shot.aperture>0&&!shot.overlay&&strength/focus>.5){
     post.bindFbo(halfA.fbo,halfA.w,halfA.h)
     post.use(halvePass)
     post.bind2D(0,curTex);post.u1i(halvePass,'src',0)
     post.bind2D(1,depthTex);post.u1i(halvePass,'depthMap',1)
     post.uMat4(halvePass,'projection',projection)
     post.u2f(halvePass,'pixel',1/W,1/H)
     post.u2f(halvePass,'srcScale',curScaleX,curScaleY)
     post.u2f(halvePass,'srcMax',curMaxX,curMaxY)
     post.u1f(halvePass,'focus',focus);post.u1f(halvePass,'strength',strength);post.u1f(halvePass,'widest',widest)
     post.draw()

     post.bindFbo(halfB.fbo,halfB.w,halfB.h)
     post.use(bokehPass)
     post.bind2D(0,halfA.color0.tex);post.u1i(bokehPass,'srcC',0)
     post.bind2D(1,halfA.color1?.tex??halfA.color0.tex);post.u1i(bokehPass,'srcA',1)
     post.u2f(bokehPass,'pixel',1/halfA.w,1/halfA.h)
     post.u1f(bokehPass,'widest',widest)
     post.u1f(bokehPass,'phase',phase)
     post.draw()

     // Write DoF-blended HDR RGB back into stageColorFbo with colorMask(T,T,T,F) so stage.a stays intact!
     post.bindFbo(stageColorFbo??null,W,H)
     post.setColorMask(true,true,true,false)
     post.use(refocusPass)
     post.bind2D(0,curTex);post.u1i(refocusPass,'src',0)
     post.bind2D(1,halfB.color0.tex);post.u1i(refocusPass,'softC',1)
     post.bind2D(2,halfB.color1?.tex??halfB.color0.tex);post.u1i(refocusPass,'softA',2)
     post.bind2D(3,depthTex);post.u1i(refocusPass,'depthMap',3)
     post.uMat4(refocusPass,'projection',projection)
     post.u2f(refocusPass,'pixel',1/W,1/H)
     post.u2f(refocusPass,'srcScale',curScaleX,curScaleY)
     post.u2f(refocusPass,'srcMax',curMaxX,curMaxY)
     post.u2f(refocusPass,'softPixel',1/halfB.w,1/halfB.h)
     post.u1f(refocusPass,'focus',focus);post.u1f(refocusPass,'strength',strength);post.u1f(refocusPass,'widest',widest)
     post.draw()
     post.setColorMask(true,true,true,true)
     curTex=stageTex;curFbo=stageColorFbo??null;curInWork=false
     curScaleX=1;curScaleY=1;curMaxX=1;curMaxY=1
    }

    // Pass 5: Upgraded TAA (settle) with YCoCg variance clipping + motion dilation
    if(settlePass&&!shot.overlay){
     const from=hist[last.frames%2?0:1],to=hist[last.frames%2?1:0]
     beforeMat.multiplyMatrices(last.clip,eye.matrixWorld)
     afterMat.copy(beforeMat).invert()
     post.bindFbo(to.fbo,width,height)
     post.use(settlePass)
     post.bind2D(0,curTex);post.u1i(settlePass,'src',0)
     post.bind2D(1,stageTex);post.u1i(settlePass,'maskTex',1)
     post.bind2D(2,depthTex);post.u1i(settlePass,'depthMap',2)
     post.bind2D(3,from.color0.tex);post.u1i(settlePass,'pastC',3)
     post.bind2D(4,from.color1?.tex??from.color0.tex);post.u1i(settlePass,'pastM',4)
     post.bind2D(5,movesTex);post.u1i(settlePass,'moves',5)
     post.uMat4(settlePass,'projection',projection)
     post.uMat4(settlePass,'before',beforeMat)
     post.uMat4(settlePass,'after',afterMat)
     post.u2f(settlePass,'pixel',1/W,1/H)
     post.u2f(settlePass,'fine',1/width,1/height)
     post.u2f(settlePass,'shake',shakeX,shakeY)
     post.u2f(settlePass,'srcScale',curScaleX,curScaleY)
     post.u2f(settlePass,'srcMax',curMaxX,curMaxY)
     post.u1f(settlePass,'gain',exposure)
     post.u1f(settlePass,'keep',Number(last.frames>0))
     post.u1f(settlePass,'zoom',part)
     post.u1f(settlePass,'hasMoves',Number(hasMoves))
     post.draw()
     curTex=to.color0.tex;curFbo=to.fbo;curInWork=false
     curMaskTex=to.color1?.tex??to.color0.tex;curMaskIsR=!!to.color1
     curScaleX=1;curScaleY=1;curMaxX=1;curMaxY=1
     last.clip.copy(seen);last.frames++
    }

    const single=Number(!settlePass||!!shot.overlay||last.frames<3)

    // Optional camera-panning Motion Blur (shutter) — skipped when stationary
    if(doShutter){
     if(shot.spin)swung.setFromMatrix4(spun.makeRotationFromQuaternion(shot.spin));else swung.identity()
     travel.copy(shot.travel!).applyMatrix3(view.setFromMatrix4(eye.matrixWorldInverse))
     let dstFbo=workFbo,dstTex=workTex,dstIsWork=true
     if(curInWork&&work2Fbo){
      // Only possible in non-TAA rich mode: use pre-resolved work2RT to avoid feedback loop.
      dstFbo=work2Fbo;dstTex=work2Tex;dstIsWork=false
     }
     post.bindFbo(dstFbo,width,height)
     post.use(shutterPass)
     post.bind2D(0,curTex);post.u1i(shutterPass,'src',0)
     post.bind2D(1,curMaskTex);post.u1i(shutterPass,'maskTex',1)
     post.bind2D(2,depthTex);post.u1i(shutterPass,'depthMap',2)
     post.uMat4(shutterPass,'projection',projection)
     post.u2f(shutterPass,'pixel',1/width,1/height)
     post.u3f(shutterPass,'travel',travel.x,travel.y,travel.z)
     post.uMat3(shutterPass,'swung',swung)
     post.u1f(shutterPass,'longest',height*.05)
     post.u1f(shutterPass,'maskIsR',Number(curMaskIsR))
     post.draw()
     curTex=dstTex;curFbo=dstFbo;curInWork=dstIsWork
    }

    // Rain falls into the finished picture, see web/light/rain.ts. Never into the
    // one that the next frame looks back at.
    const fall=shot.overlay?undefined:world.userData.fall as Fall|undefined
    if(fall?.falling()){
     let rainRT=workRT
     if(!curInWork){
      if(curFbo&&workFbo)post.blitColor(curFbo,workFbo,width,height)
      curTex=workTex;curFbo=workFbo;curInWork=true
     }else if(work2RT&&curTex===work2Tex){
      rainRT=work2RT
     }
     post.pause()
     fall.draw(renderer,eye,rainRT,depth,{focus,strength:strength/part,widest:widest/part,calm:!shot.aperture})
     post.resume()
    }

    // Pass 6: Dual-Kawase Bloom pyramid + fast 1x1 Auto-Exposure iris
    let glowTex:WebGLTexture|null=halfA.color0.tex
    let meterTex:WebGLTexture|null=opening[turned%2].color0.tex
    if(!shot.overlay){
     // Downsample 0 -> bloom0RT (1/2 res, also exposed as world.userData.feed for big screens)
     post.bindFbo(bloom0Fbo,bloom0RT.width,bloom0RT.height)
     post.use(downPass)
     post.bind2D(0,curTex);post.u1i(downPass,'src',0)
     post.u2f(downPass,'halfPixel',.5/width,.5/height)
     post.u1f(downPass,'cap',90)
     post.draw()
     world.userData.feed=bloom0RT.texture

     let prevTex=bloom0Tex,prevW=bloom0RT.width,prevH=bloom0RT.height
     for(let i=0;i<bloomMips.length;i++){
      const dst=bloomMips[i]
      post.bindFbo(dst.fbo,dst.w,dst.h)
      post.bind2D(0,prevTex)
      post.u2f(downPass,'halfPixel',.5/prevW,.5/prevH)
      post.u1f(downPass,'cap',65000)
      post.draw()
      prevTex=dst.color0.tex;prevW=dst.w;prevH=dst.h
     }

     // Dual-Kawase Upsample in-place via hardware constant-color blend on intermediate mips (0 extra rise[] VRAM!)
     post.use(upBlendPass)
     post.setBlend('const',.62)
     for(let i=bloomMips.length-2;i>=0;i--){
      const srcMip=bloomMips[i+1],dstMip=bloomMips[i]
      post.bindFbo(dstMip.fbo,dstMip.w,dstMip.h)
      post.bind2D(0,srcMip.color0.tex);post.u1i(upBlendPass,'wide',0)
      post.u2f(upBlendPass,'halfPixel',.65/srcMip.w,.65/srcMip.h)
      post.draw()
     }
     post.setBlend('none')

     // Final upsample level 0 -> single-attachment halfAColorFbo so bloom0RT (world.userData.feed) stays crisp!
     post.bind2D(4,null);post.bind2D(5,null)
     post.bindFbo(halfAColorFbo,halfA.w,halfA.h)
     post.use(upFinalPass)
     post.bind2D(0,bloomMips[0].color0.tex);post.u1i(upFinalPass,'wide',0)
     post.bind2D(1,bloom0Tex);post.u1i(upFinalPass,'baseTex',1)
     post.u2f(upFinalPass,'halfPixel',.65/bloomMips[0].w,.65/bloomMips[0].h)
     post.u1f(upFinalPass,'share',.62)
     post.draw()
     glowTex=halfA.color0.tex

     // Auto-exposure iris (1x1 pixel) reading upsampled glowTex (7x5 weighted grid) + faceMip for rider portraits!
     const dt=shot.dt??0,fromIris=opening[turned%2],toIris=opening[++turned%2]
     const mood=world.userData.mood as Mood|undefined
     const aimPair=(mood?.aim??aim) as [number,number]
     const aimMost=mood?.most??(world.userData.most as number|undefined)??2.4
     const m=eye.matrixWorld.elements,upDir=-m[9]
     const level=mood?.blue?.5-.5*eye.projectionMatrix.elements[5]*upDir/Math.sqrt(Math.max(1e-4,1-upDir*upDir)):2
     faceIn(world,eye,seen_)
     for(let i=0;i<places;i++){
      const sp=seen_.spots[i],o=i*3
      spotsBuf[o]=sp.x;spotsBuf[o+1]=sp.y;spotsBuf[o+2]=sp.z
     }
     const paceOpen=jumped||!irisFloat||dt<=0?1:1-Math.exp(-dt/irisTime.open)
     const paceClose=jumped||!irisFloat||dt<=0?1:1-Math.exp(-dt/irisTime.close)
     const faceMip=bloomMips[Math.min(1,bloomMips.length-1)]

     post.bindFbo(toIris.fbo,1,1)
     post.use(irisPass)
     post.bind2D(0,glowTex);post.u1i(irisPass,'glow',0)
     post.bind2D(1,fromIris.color0.tex);post.u1i(irisPass,'past',1)
     post.bind2D(2,faceMip.color0.tex);post.u1i(irisPass,'near',2)
     post.u1f(irisPass,'exposure',exposure)
     post.u1f(irisPass,'fixed_',Number(!!world.userData.studio))
     post.u1f(irisPass,'level',level)
     post.u2f(irisPass,'pace',paceOpen,paceClose)
     post.u2f(irisPass,'face',seen_.much,seen_.floor)
     post.u3f(irisPass,'aim',aimPair[0],aimPair[1],aimMost)
     post.u3fv(irisPass,'spots',spotsBuf)
     post.draw()
     meterTex=toIris.color0.tex
    }

    // Pass 7: Fused AgX Grade + CA/Lens/Rain + CAS + FXAA + Dither straight to screen!
    const mood=world.userData.mood as Mood|undefined
    const punchPair=(mood?.punch??(world.userData.punch as [number,number]|undefined)??[0,0]) as [number,number]
    balance.fromArray(mood?.balance??warm).multiplyScalar(mood?.open??1)

    const bindGradeUniforms=(ditherOn:number,rx:number,ry:number,rw:number,rh:number)=>{
     post.use(gradePass)
     post.bind2D(0,curTex);post.u1i(gradePass,'src',0)
     post.bind2D(1,glowTex);post.u1i(gradePass,'glow',1)
     post.bind2D(2,meterTex);post.u1i(gradePass,'meter',2)
     post.u2f(gradePass,'pixel',1/width,1/height)
     post.u4f(gradePass,'uvRect',rx,ry,rw,rh)
     post.u1f(gradePass,'exposure',exposure)
     post.u1f(gradePass,'aspect',width/height)
     post.u1f(gradePass,'overlay',Number(!!shot.overlay))
     post.u1f(gradePass,'single',single)
     post.u1f(gradePass,'ditherOn',ditherOn)
     post.u1f(gradePass,'contrast',look.contrast*(mood?.contrast??1))
     post.u1f(gradePass,'colour',look.colour*(mood?.colour??1))
     post.u3f(gradePass,'punch',punchPair[0],punchPair[1],mood?.white??1)
     post.u1f(gradePass,'fill',mood?.fill??0)
     post.u1f(gradePass,'leaf',mood?.leaf??0)
     post.u1f(gradePass,'toe',mood?2**-(mood.toe??1.7):0)
     post.u1f(gradePass,'stray',mood?mood.stray??haze:0)
     post.u4f(gradePass,'shade',mood?.calm??0,mood?.cool??0,0,Number(!!mood))
     post.u3f(gradePass,'balance',balance.x,balance.y,balance.z)
     if(fall)post.u4f(gradePass,'glass',fall.glass.x,fall.glass.y,fall.glass.z,fall.glass.w)
     else post.u4f(gradePass,'glass',0,0,0,0)
    }

    // The face of a rider stays on the big screens until the next one comes: 560 by 436 lamps of them.
    if(whom&&keptFbo){
     const aspectPart=560/436*height/width,tall=Math.min(1,1/aspectPart,whom.tall),wide=tall*aspectPart
     const clampAt=(p:number,n:number)=>Math.max(0,Math.min(1-n,p-n/2))
     post.bindFbo(keptFbo,560,436)
     bindGradeUniforms(0,clampAt(whom.x,wide),clampAt(whom.y,tall),wide,tall)
     post.draw()
     world.userData.kept={who:whom.who,map:kept.texture};world.userData.faced=undefined
    }

    post.bindFbo(null,width,height)
    bindGradeUniforms(1,0,0,1,1)
    post.draw()
   }finally{
    post.end()
   }
  }finally{
   renderer.setRenderTarget(null)
   renderer.info.autoReset=reset
  }
 }
 // Compile what the first picture did not need: the blur of a longer lens, the
 // beams, the pass that follows the limbs. Otherwise they come during the ride.
 render.warm=()=>{
  post.warmAll()
  if(!light)warmZPrepass(renderer)
  limbs?.warm(renderer)
  renderer.setRenderTarget(null)
 }
 // What the iris is open and what the meter asks for, for the tools.
 render.iris=()=>post.readPixel1x1(opening[turned%2].fbo,irisFloat)
 render.dispose=()=>{
  limbs?.release();limbs?.field.dispose();limbs?.fieldDepth.dispose()
  post.dispose()
  stage.dispose();workRT.dispose();work2RT?.dispose();bloom0RT.dispose();kept.dispose();depth.dispose()
 }
 return render
}

let tagged=false
// Mark the pair in the alpha channel so the shutter can hold it still.
export function tagSubject(){
 if(tagged)return
 tagged=true
 T.ShaderChunk.opaque_fragment=T.ShaderChunk.opaque_fragment.trim()+`
 #if defined(OPAQUE)&&defined(SUBJECT)
 gl_FragColor.a=.5;
 #endif
 `
}
export function subject(root:T.Object3D){
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const mats=Array.isArray(o.material)?o.material:[o.material]
  for(let i=0;i<mats.length;i++){
   const m=mats[i] as T.Material&{defines?:Record<string,unknown>}
   if(!m.defines||!('SUBJECT' in m.defines)){m.defines={...m.defines,SUBJECT:''};m.needsUpdate=true}
   if(m.alphaToCoverage&&!m.transparent&&!single.has(m)){single.add(m);marked(m)}
  }
 })
}
// A single hair covers a part of the pixel, and its alpha says how large a part. That same alpha used to stay in
// the picture as the mark of the pair, and there it means something else: a hair that fills its pixel counted as
// ground and a thin one as nearly half a horse. Now the card takes the part from the alpha as before and writes the
// mark itself: half of what was there, which is ground or the pair already.
const single=new WeakSet<T.Material>()
function marked(m:T.Material){
 m.blending=T.CustomBlending;m.blendEquation=T.AddEquation;m.blendSrc=T.OneFactor;m.blendDst=T.ZeroFactor
 m.blendSrcAlpha=T.ZeroFactor;m.blendDstAlpha=T.ConstantAlphaFactor;m.blendAlpha=.5
}

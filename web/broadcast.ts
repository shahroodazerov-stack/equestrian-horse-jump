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
import {mistShader,type LowMist} from './light/low-mist'
import type {Fall} from './light/rain'
import {presets,type Passes} from './view/presets'
import {faceIn,nobody,places,roof} from './faces/meter'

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
  float z=projection[3][2]/(texture2D(depthMap,uv).x*2.-1.+projection[2][2]);
  return vec3((uv*2.-1.+projection[2].xy)*z/vec2(projection[0][0],projection[1][1]),-z);
 }
 float distanceAt(vec2 uv){return projection[3][2]/(texture2D(depthMap,uv).x*2.-1.+projection[2][2]);}
`
// A material can go wrong in one single point: a normal of no length, a mirror that is too bright for sixteen bits. Such a
// point is no number. Painted black it became a black disc as soon as the picture was soft there, because the passes behind
// give the darkest point the most weight. It takes the colour of its neighbours, and nobody sees that it was missing.
const soundShader=`
 bool sound(vec3 c){return dot(c,c)<1e9;}
 vec4 mended(sampler2D map,vec2 uv,vec2 pixel){
  vec4 sum=vec4(0.);float all=0.;
  for(int i=0;i<24;i++){int k=i<12?i:i+1;vec2 d=vec2(float(k%5)-2.,float(k/5)-2.);vec4 c=texture2D(map,uv+d*pixel);if(sound(c.rgb)){float w=exp(-dot(d,d));sum+=c*w;all+=w;}}
  return all>0.?sum/all:vec4(0.,0.,0.,1.);
 }
`
const vertexShader='varying vec2 at;void main(){at=position.xy*.5+.5;gl_Position=vec4(position,1.);}'

// Ground truth ambient occlusion over three slices. The same rays
// gather the light leaving nearby surfaces, so a white wing brightens
// the turf at its foot and the turf tints the underside of the horse.
const occlusionShader=`
 varying vec2 at;
 uniform sampler2D src;
 uniform vec2 pixel;
 uniform float reach,apart;
 ${unproject}
 vec3 tangent(vec3 p,vec2 uv,vec2 d){
  vec3 a=positionAt(uv+d)-p,b=p-positionAt(uv-d);
  return abs(a.z)<abs(b.z)?a:b;
 }
 void main(){
  vec2 uv=(floor(at/pixel*.5)*2.+.5)*pixel;
  float raw=texture2D(depthMap,uv).x;
  vec3 p=positionAt(uv);
  if(raw>=1.||p.z<-1500.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
  vec3 n=normalize(cross(tangent(p,uv,vec2(pixel.x,0.)),tangent(p,uv,vec2(0.,pixel.y))));
  vec3 v=normalize(-p);
  float metre=.5*projection[1][1]/(pixel.y*-p.z);
  // Beside the lens the shade belongs to a pot or a seat. Two hundred metres off the seats are a point wide, and what one sees of
  // it lies under eaves, in the bays of a front and between two houses: the farther, the larger the things that shade each other.
  float span=clamp(min(reach*(1.-.036*p.z),16.)*metre,5.,150.),radius=span/metre;
  vec2 cell=mod(floor(gl_FragCoord.xy),4.);
  float turn=fract(dot(cell,vec2(.4375,.1875))),shift=fract(dot(cell,vec2(.3125,.6875)));
  float open=0.;
  // The pair shades the ground by its bones, see web/light/contact.ts, and takes its
  // light from the ground. Here each of them only sees itself.
  bool mine=texture2D(src,uv).a<.97;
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
     if(apart>.5&&(texture2D(src,to).a<.97)!=mine)continue;
     vec3 ray=positionAt(to)-p;
     float dist=length(ray)+.00001;
     float keep=1.-smoothstep(radius*.45,radius,dist);
     float s1=mix(low,dot(ray,v)/dist,keep);
     if(s1>h){
      float facing=max(0.,dot(ray,n)/dist-.04);
      // One point that is no number would turn all black that it shines on.
      vec3 shines=texture2D(src,to).rgb;if(dot(shines,shines)<1e9)gather+=min(shines,vec3(6.))*(s1-h)*facing;
      h=s1;
     }
    }
    float a=way*acos(clamp(h,-1.,1.));
    a=tilt+clamp(a-tilt,-1.5707963,1.5707963);
    open+=len*.25*(c+2.*a*sin(tilt)-cos(2.*a-tilt));
   }
  }
  float fade=1.-smoothstep(700.,1500.,-p.z);
  gl_FragColor=vec4(gather/float(SLICES)*fade,mix(1.,clamp(open/float(SLICES),0.,1.),fade));
 }`
// Sixteen texels cover the whole repeating pattern of ray angles.
const smoothShader=`
 varying vec2 at;
 uniform sampler2D src;
 uniform vec2 pixel;
 ${unproject}
 void main(){
  float z=distanceAt(at),total=0.;
  vec4 sum=vec4(0.);
  for(int i=0;i<4;i++)for(int j=0;j<4;j++){
   vec2 to=at+(vec2(float(i),float(j))-1.5)*pixel;
   float w=exp(-abs(distanceAt(to)-z)/(.012*z+.01))+.0001;
   sum+=texture2D(src,to)*w;total+=w;
  }
  gl_FragColor=sum/total;
 }`
const airShader=`
 uniform mat4 airWorld;
 uniform highp sampler3D airField;
 uniform vec3 airSource,airDirect,airDiffuse,airStep,towers;
 uniform float extinction;
 vec3 atmosphere(vec2 uv,vec3 c){
  if(extinction<=0.)return c;
  vec3 path=mat3(airWorld)*positionAt(uv);
  float span=length(path);
  vec3 ray=path/max(span,.0001);
  float stride=min(span,144.)/${airSteps}.;
  vec3 start=airWorld[3].xyz*airStep+vec3(.5,0.,.5);
  vec3 stepUV=ray*stride*airStep;
  float jitter=fract(dot(mod(gl_FragCoord.xy,4.),vec2(.25,.5625)));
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
   vec4 phase=.55+.288*pow(1.36-1.2*a,vec4(-1.5));
   vec4 light=energy*phase/${airSteps}.;
   vec3 total=vec3(1.,.93,.84)*(light.x+light.y)+vec3(.88,.95,1.)*(light.z+light.w);
   float opacity=1.-exp(-extinction*stride*${airSteps}.);
   return mix(c,airDiffuse+airDirect*total,opacity);
  }
  vec2 density=vec2(0.);
  for(int i=0;i<${airSteps};i++)density+=textureLod(airField,start+stepUV*(float(i)+jitter),0.).rg;
  float cosTheta=clamp(dot(ray,airSource),-1.,1.);
  float phase=.56+.2176*pow(1.36-1.2*cosTheta,-1.5);
  float opacity=1.-exp(-extinction*stride*density.y);
  vec3 scatter=airDiffuse+airDirect*phase*(density.x/max(density.y,.0001));
  return mix(c,scatter,opacity);
 }`
// Sunlight between trunks, leaves, roofs and clouds, as beams in the air.
// Walk from every point towards the sun and count the open sky on the way.
const beamShader=`
 varying vec2 at;
 uniform sampler2D src;
 uniform vec2 spot;
 uniform float aspect;
 ${unproject}
 void main(){
  vec2 go=spot-at;float far=length(go*vec2(aspect,1.));go*=min(1.,.62/max(far,1e-4));
  float jitter=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),sum=0.,all=0.,w=1.;
  for(int i=0;i<STEPS;i++){
   vec2 q=at+go*(float(i)+jitter)/float(STEPS);
   if(q.x<0.||q.y<0.||q.x>1.||q.y>1.){sum+=.35*w;all+=w;w*=.94;continue;}
   float open=step(.999999,texture2D(depthMap,q).x)*smoothstep(.10,.75,min(1.,dot(texture2D(src,q).rgb,vec3(.3333))));
   sum+=open*w;all+=w;w*=.94;
  }
  gl_FragColor=vec4(vec3(sum/all*smoothstep(1.7,.0,far)),1.);
 }`
const spreadShader=`
 varying vec2 at;uniform sampler2D src;uniform vec2 pixel;
 void main(){vec4 c=vec4(0.);for(int i=0;i<4;i++)c+=texture2D(src,at+pixel*vec2(i%2==0?-1.:1.,i<2?-1.:1.));gl_FragColor=c*.25;}`
// What the pass over the contacts leaves of the light at one point.
const shadeShader=`
 uniform sampler2D contacts;
 uniform float ambient,apart;
 vec3 shadeAt(vec2 at,float cover){
  // Choose the half resolution samples that share this surface.
  float z=distanceAt(at),total=0.;
  vec4 near=vec4(0.);
  for(int i=0;i<4;i++){
   vec2 to=at+pixel*vec2(i%2==0?-1.:1.,i<2?-1.:1.);
   float w=1./(abs(distanceAt(to)-z)/z+.0015);
   near+=texture2D(contacts,to)*w;total+=w;
  }
  near=dot(near,near)<1e9?near/total:vec4(0.,0.,0.,1.);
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
// The shade alone, for the setting without the other passes of the lens.
const plainShader=`
 varying vec2 at;
 uniform sampler2D src;
 uniform vec2 pixel;
 ${unproject}
 ${shadeShader}
 void main(){
  vec4 c=texture2D(src,at);
  if(texture2D(depthMap,at).x<1.)c.rgb*=shadeAt(at,c.a);
  gl_FragColor=c;
 }`
const combineShader=`
 varying vec2 at;
 uniform sampler2D src,beams;
 uniform vec3 beamKey;
 uniform vec2 pixel;
 ${unproject}
 ${shadeShader}
 ${soundShader}
 ${airShader}
 ${mistShader}
 void main(){
  vec4 c=texture2D(src,at);
  if(!sound(c.rgb))c=mended(src,at,pixel);
  c.rgb=clamp(c.rgb,0.,4000.);
  float raw=texture2D(depthMap,at).x;
  if(raw<1.){
   c.rgb*=shadeAt(at,c.a);
   c.rgb=atmosphere(at,c.rgb);
  }
  c.rgb=mistOver(at,c.rgb,raw);
  if(beamKey.r>0.)c.rgb+=beamKey*texture2D(beams,at).r*(raw<1.?1.-exp(-distanceAt(at)*.045):.55);
  gl_FragColor=c;
 }`

const lensRadius=`
 uniform float focus,strength,widest;
 // Radius of the circle of confusion in full resolution pixels.
 float circle(float z){return clamp(strength*(1./focus-1./z),-widest,widest);}
`
const halveShader=`
 varying vec2 at;
 uniform sampler2D src;
 uniform vec2 pixel;
 ${unproject}
 ${lensRadius}
 void main(){
  vec4 sum=vec4(0.);
  float total=0.,r=0.;
  float z=distanceAt(at);
  for(int i=0;i<4;i++){
   vec2 to=at+pixel*.5*vec2(i%2==0?-1.:1.,i<2?-1.:1.);
   vec3 c=texture2D(src,to).rgb;
   // One point without a value would become a black disc as wide as the blur.
   if(!(dot(c,c)<1e9))continue;
   c=max(c,0.);
   // Weight by inverse brightness to stop single glints crawling.
   float w=1./(1.+max(c.r,max(c.g,c.b)));
   sum.rgb+=c*w;total+=w;
   float q=circle(distanceAt(to));
   if(total==w||abs(q)<abs(r))r=q;
  }
  gl_FragColor=vec4(sum.rgb/max(total,1e-6),r);
 }`
// A golden spiral over the disc of the pupil. Samples in front of the
// subject may spread over it. Samples behind it may not.
const bokehShader=`
 varying vec2 at;
 uniform sampler2D src;
 uniform vec2 pixel;
 uniform float widest;
 void main(){
  vec4 centre=texture2D(src,at);
  if(!(dot(centre,centre)<1e9))centre=vec4(0.,0.,0.,1.);
  float own=centre.a,limit=widest*.5;
  vec3 sum=centre.rgb;
  float total=1.,nearest=max(0.,-own);
  // Four turns of the spiral share the work. The tent in the next pass
  // spans exactly one group of them.
  float angle=.6*(mod(floor(gl_FragCoord.x),2.)+2.*mod(floor(gl_FragCoord.y),2.));
  for(int i=1;i<TAPS;i++){
   float k=sqrt(float(i)/float(TAPS)),a=float(i)*2.399963+angle;
   float r=k*limit;
   vec4 s=texture2D(src,at+vec2(cos(a),sin(a))*r*pixel);
   if(!(dot(s,s)<1e9))continue;
   float size=abs(s.a)*.5;
   // A sharp or a nearer background sample does not spill outward.
   if(s.a>0.)size=min(size,max(0.,own)*.5+.35);
   float w=smoothstep(r-.75,r+.75,size);
   sum+=mix(sum/total,s.rgb,w);total+=1.;
   if(s.a<0.)nearest=max(nearest,-s.a*w);
  }
  gl_FragColor=vec4(sum/total,max(max(own,0.),nearest));
 }`
const focusShader=`
 varying vec2 at;
 uniform sampler2D src,soft;
 ${unproject}
 ${lensRadius}
 void main(){
  vec4 c=texture2D(src,at);
  if(!(dot(c,c)<1e9))c=vec4(0.,0.,0.,1.);
  vec2 q=.5/vec2(textureSize(soft,0));
  vec4 s=.25*(texture2D(soft,at+q)+texture2D(soft,at-q)+texture2D(soft,at+vec2(q.x,-q.y))+texture2D(soft,at+vec2(-q.x,q.y)));
  float r=circle(distanceAt(at));
  float k=smoothstep(.45,1.7,r>0.?r:max(s.a,-r));
  // The alpha of a pixel tells how much of it the pair covers. A hair or a
  // rein thinner than the pixel keeps that share sharp over a soft field.
  if(k>0.&&c.a>.05&&c.a<.995){
   vec2 q1=1./vec2(textureSize(src,0));float sharp=9.;
   for(int i=0;i<9;i++)sharp=min(sharp,abs(circle(distanceAt(at+q1*vec2(float(i%3)-1.,float(i/3)-1.)))));
   if(sharp<.5)k*=1.-clamp((1.-c.a)*2.,0.,1.);
  }
  gl_FragColor=vec4(mix(c.rgb,s.rgb,k),c.a);
 }`
// How far every limb of the pair has moved across the picture since the last
// frame. Skin, clothes, tack and reins are drawn once more with the bones of
// this frame and of the one before, straps that are laid anew each time with
// their last points. As large as the picture: at half the size every other
// pixel of an edge followed its neighbour, which put steps into the outline,
// and a rein took the movement of the neck behind it and faded away.
// Loose hair has none of its own and takes that of the skin it grows on.
const carried=/^(Short hair|whiskers|wisps|Tail strands|Rider (strand|locks))$/
export function motion(){
 const field=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,colorSpace:T.LinearSRGBColorSpace}),scene=new T.Scene()
 scene.matrixWorldAutoUpdate=false
 const clipNow={value:new T.Matrix4()},clipThen={value:new T.Matrix4()}
 // What bends with the same bones, or is stiff, is one call (view/bundle.ts). `now` and `was` are where each stiff piece stands.
 type Bundle={owns:T.Mesh[],twin:T.Mesh,shape:ReturnType<typeof together>,anchor:T.Matrix4,bones?:T.DataTexture,now:T.Matrix4[],was:T.Matrix4[]}
 type Part={own:T.Mesh,twin:T.Mesh,anchor:T.Matrix4,bones?:T.DataTexture,last?:T.BufferAttribute}
 let parts:Part[]=[],bundles:Bundle[]=[],of:T.Object3D|undefined,and:T.Object3D|undefined
 const material=(anchorThen:T.Matrix4,boneThen?:T.DataTexture,laid=false,strap=false,suit?:Sleeve,stiff?:{now:T.Matrix4[],was:T.Matrix4[]})=>new T.ShaderMaterial({side:T.DoubleSide,defines:{...(suit?{SUIT:''}:{}),...(laid?{LAID:''}:{}),...(strap?{STRAP:''}:{}),...(stiff?{PIECES:stiff.now.length}:{})},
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
    gl_FragColor=vec4((there.xy/there.w-here.xy/here.w)*.5,0.,there.w>.01?1.:0.);}`})
 const shown=(o:T.Object3D)=>{for(let q=o.parent;q&&q!==of;q=q.parent)if(!q.visible)return false;return true}
 const release=()=>{
  for(const p of parts){
   (p.twin.material as T.Material).dispose();p.bones?.dispose();scene.remove(p.twin)
   // Its points belong to the strap. Only the last ones are ours.
   if(p.last){p.twin.geometry.deleteAttribute('position');p.twin.geometry.deleteAttribute('core');p.twin.geometry.setIndex(null);p.twin.geometry.dispose()}
  }
  for(const b of bundles){(b.twin.material as T.Material).dispose();b.bones?.dispose();b.shape.geometry.dispose();scene.remove(b.twin)}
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
  for(const r of [root,second]){
   const stiff:T.Mesh[]=[],bending:T.SkinnedMesh[][]=[]
   r?.traverse(o=>{
    if(!(o instanceof T.Mesh)||o instanceof T.InstancedMesh||carried.test(o.name)||[o.material].flat()[0].transparent&&!o.userData.through)return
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
    if(o.userData.sleeve||o.userData.whole||o.bindMode!==T.AttachedBindMode){parts.push({own:o,anchor,...bent(o,o.userData.whole??o.geometry,anchor,o.userData.sleeve)});return}
    const mates=bending.find(l=>l[0].skeleton===o.skeleton&&l[0].bindMatrix.equals(o.bindMatrix));if(mates)mates.push(o);else bending.push([o])
   })
   for(const owns of bending){const shape=together(owns,true),anchor=new T.Matrix4();bundles.push({owns,shape,anchor,now:[],was:[],...bent(owns[0],shape.geometry,anchor)})}
   if(stiff.length){
    const now=stiff.map(()=>new T.Matrix4()),was=stiff.map(()=>new T.Matrix4()),shape=together(stiff,false),anchor=new T.Matrix4()
    const twin=new T.Mesh(shape.geometry,material(anchor,undefined,false,false,undefined,{now,was}));quiet(twin);bundles.push({owns:stiff,twin,shape,anchor,now,was})
   }
  }
  thrifty(scene)
  return true
 }
 return {
  field,release,follow,
  // Also for the people at the rail, whose first movement comes in the middle of a round.
  warm(r:T.WebGLRenderer){
   for(const m of movers){if(m.mesh.parent!==scene)scene.add(m.mesh);const b=m.mesh as unknown as Record<string,T.Texture|undefined>;for(const t of [b._matricesTexture,b._indirectTexture,...Object.values((m.mesh.material as T.ShaderMaterial).uniforms).map(u=>u.value as T.Texture)])if(t?.isTexture&&t.image)r.initTexture(t)}
   const eye=new T.PerspectiveCamera();r.setRenderTarget(field);r.compile(scene,eye)
  },
  // The pose as it was just drawn becomes the past of the next frame.
  remember(){
   for(const b of bundles){
    if(!b.bones){b.owns.forEach((o,k)=>b.was[k].copy(o.matrixWorld));continue}
    const o=b.owns[0] as T.SkinnedMesh
    b.anchor.multiplyMatrices(o.matrixWorld,o.bindMatrixInverse)
    ;(b.bones.image.data as Float32Array).set(o.skeleton.boneMatrices!.subarray(0,o.skeleton.bones.length*16));b.bones.needsUpdate=true
   }
   for(const p of parts){
    if(!p.bones){p.anchor.copy(p.own.matrixWorld);if(p.last){p.last.array.set(p.own.geometry.attributes.position.array);p.last.needsUpdate=true};continue}
    const o=p.own as T.SkinnedMesh
    p.anchor.multiplyMatrices(o.matrixWorld,o.bindMatrixInverse)
    ;(p.bones!.image.data as Float32Array).set(o.skeleton.boneMatrices!.subarray(0,o.skeleton.bones.length*16));p.bones!.needsUpdate=true
   }
  },
  draw(renderer:T.WebGLRenderer,eye:T.Camera,now:T.Matrix4,then:T.Matrix4){
   clipNow.value.copy(now);clipThen.value.copy(then)
   for(const m of movers){m.clipNow.value.copy(now);m.clipThen.value.copy(then);if(m.mesh.parent!==scene)scene.add(m.mesh)}
   const seen=(own:T.Mesh)=>own.visible&&shown(own)&&[own.material].flat()[0].colorWrite
   for(const {owns,twin,shape,bones,now} of bundles){
    twin.visible=shape.show(k=>seen(owns[k]))
    if(bones){twin.matrixWorld.copy(owns[0].matrixWorld);(twin as T.SkinnedMesh).bindMatrixInverse.copy((owns[0] as T.SkinnedMesh).bindMatrixInverse)}
    else owns.forEach((o,k)=>now[k].copy(o.matrixWorld))
   }
   for(const {own,twin} of parts){
    twin.visible=seen(own);twin.matrixWorld.copy(own.matrixWorld)
    if(own instanceof T.SkinnedMesh)(twin as T.SkinnedMesh).bindMatrixInverse.copy((own as T.SkinnedMesh).bindMatrixInverse)
   }
   const alpha=renderer.getClearAlpha(),automatic=renderer.shadowMap.autoUpdate
   renderer.setClearAlpha(0);renderer.shadowMap.autoUpdate=false
   const brief=economy(true)
   try{renderer.setRenderTarget(field);renderer.clear();renderer.render(scene,eye)}
   finally{economy(brief);renderer.setClearAlpha(alpha);renderer.shadowMap.autoUpdate=automatic}
  }
 }
}
// Gather the frames. Every surface is looked up where it stood in the last
// picture: the ground by the movement of the camera, the pair by its own.
// What the neighbouring pixels cannot explain, a leg that has moved on or
// a flag that has turned, is pulled back to what is there now.
const settleShader=`
 varying vec2 at;
 uniform sampler2D src,past,moves;
 // fine is a point of the finished picture, pixel one of the scene. On a slow machine the scene
 // has fewer, and the pictures of the last moments fill in what lies between them.
 uniform vec2 pixel,shake,fine;
 uniform mat4 before,after;
 uniform float gain,keep,zoom;
 ${unproject}
 // Whether something near stood before this place in the last picture. No distances are kept from there, but nearly all that is close to the
 // lens stands still: where would a thing on that old line of sight, so and so far off, be now, and is there something at that distance now?
 // The sand behind a fence that he has just jumped kept the colours of its poles as pale and dark lanes, because sand has crumbs of every
 // tone and none of those colours seemed wrong.
 float covered(vec2 was,float here){
  vec4 n=after*vec4(was*2.-1.,-1.,1.),f=after*vec4(was*2.-1.,1.,1.);vec3 from=n.xyz/n.w,way=normalize(f.xyz/f.w-from);way/=max(.1,-way.z);
  float d=.44;
  for(int i=0;i<8;i++,d*=1.3){
   if(d>here*.7)break;
   float g=d;
   for(int j=0;j<3;j++){
    vec3 p=from+way*(g+from.z);if(p.z>-.05)break;
    vec2 q=(vec2(projection[0][0],projection[1][1])*p.xy/-p.z-projection[2].xy)*.5+.5;
    if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))break;
    // From here on nothing has moved by more than a point or two.
    if(j==0&&length((q-at)/pixel)<2.)return 0.;
    float z=distanceAt(q),t=abs(z+p.z);
    // The pair does not stand still and has its own mask.
    if(t<.02+.03*z)return step(.9,texture2D(src,q).a);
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
  #define TAP(u,k) {vec4 t=texture2D(past,u);if(dot(t,t)<1e9){float g=k;sum+=vec4(pack(t.rgb),t.a)*g;total+=g;}}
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
   vec4 c=texture2D(src,uv);
   if(!(dot(c,c)<1e9))c=vec4(0.,0.,0.,1.);
   vec3 y=pack(c.rgb);
   mean+=y;square+=y*y;low=min(low,y);high=max(high,y);
   alow=min(alow,c.a);ahigh=max(ahigh,c.a);
   vec2 d=off_+k-shake/pixel;float w=exp(-2.3*dot(d,d)*(keep<.5?1.:sharp));
   close=max(close,w);
   now+=vec4(y,c.a)*w;total+=w;
   float z=texture2D(depthMap,uv).x;
   if(z<front){front=z;nearest=uv;}
  }
  now/=total;
  if(keep<.5){gl_FragColor=vec4(unpack(now.xyz),now.a);return;}
  mean/=9.;vec3 spread=sqrt(max(square/9.-mean*mean,0.));
  // Only a pixel that the pair covers in part goes with it. The place right
  // beside an outline stays with the ground, or it carries a seam of old colours along.
  bool beside=texture2D(src,nearest).a<.97,pair=now.a<.93&&beside;
  // The edge of a rail or a rib before something far goes with the rail. Left to its own depth
  // it went with one and with the other in turn, because the lens shakes by a part of a pixel.
  if(!pair&&(beside||positionAt(at).z>positionAt(nearest).z*1.06-.05))nearest=at;
  vec4 clip=before*vec4(positionAt(nearest),1.);
  vec2 was=at+(clip.xy/clip.w*.5+.5)-(nearest-shake);
  if(pair){
   // Loose hair takes the movement of what carries it.
   vec4 m=texture2D(moves,nearest);
   for(int i=0;i<16&&m.a<.5;i++){
    float a=float(i)*2.399963;
    m=texture2D(moves,nearest+vec2(cos(a),sin(a))*pixel*(1.+.075*float(i*i)));
   }
   if(m.a>.5)was=at+m.xy;
  }
  if(clip.w<.01||any(lessThan(was,vec2(0.)))||any(greaterThan(was,vec2(1.)))){gl_FragColor=vec4(unpack(now.xyz),now.a);return;}
  vec4 old=earlier(was);
  if(old.x<0.){gl_FragColor=vec4(unpack(now.xyz),now.a);return;}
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
  gl_FragColor=vec4(unpack(o.xyz),o.a);
 }`
// Points fixed to the ground sweep across the sensor while the camera
// travels with the horse. The pair holds still and masks its samples.
const shutterShader=`
 varying vec2 at;
 uniform sampler2D src;
 uniform vec2 pixel;
 uniform vec3 travel;
 uniform mat3 swung;
 uniform float longest;
 ${unproject}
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
  for(int i=0;i<16;i++){
   vec2 k=i<8?vec2(float(i%3)-1.,float(i/3)-1.):vec2(0.);
   if(i<8){if(i>=4)k=vec2(float((i+1)%3)-1.,float((i+1)/3)-1.);}
   else{float a=float(i-8)*.7853982;k=2.*vec2(cos(a),sin(a));}
   vec4 s=texture2D(src,at+k*pixel);
   float w=(1.-smoothstep(0.,.06,cover(s.a)))*(i<8?1.:.25);
   sum+=vec4(s.rgb,1.)*w;
  }
  return sum;
 }
 void main(){
  vec4 c=texture2D(src,at);
  if(!(dot(c,c)<1e9))c=vec4(0.,0.,0.,1.);
  float keep=cover(c.a);
  if(keep>.98){gl_FragColor=c;return;}
  // On the outline the depth is that of the pair, and what sweeps is behind it.
  vec2 from=at;
  if(keep>.01){float deep=0.;for(int i=0;i<9;i++){vec2 q=at+vec2(float(i%3)-1.,float(i/3)-1.)*pixel;float z=texture2D(depthMap,q).x;if(z>deep){deep=z;from=q;}}}
  vec2 d=sweep(from);
  if(dot(d,d)<.6){gl_FragColor=c;return;}
  float phase=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))-.5;
  float total=keep<.01?1.:.0001;
  vec3 sum=c.rgb*total;
  for(int i=0;i<14;i++){
   vec2 to=at+d*pixel*((float(i)+.5+phase*.9)/14.-.5);
   if(any(lessThan(to,vec2(0.)))||any(greaterThan(to,vec2(1.))))continue;
   vec4 s=texture2D(src,to);
   float w=1.-cover(s.a);w*=w;
   sum+=s.rgb*w;total+=w;
  }
  sum/=total;
  if(keep<.01||total<.01){gl_FragColor=vec4(keep<.01?sum:c.rgb,c.a);return;}
  // The outline crosses this pixel. The share of the pair stays as it is and
  // only the place behind it moves: a softer mask would round the outline off,
  // a harder one gives it steps.
  vec4 still=behind();
  vec3 there=still.a>.01?still.rgb/still.a:sum;
  gl_FragColor=vec4(max(c.rgb+(1.-keep)*(sum-there),min(c.rgb,sum)),c.a);
 }`
const downShader=`
 varying vec2 at;
 uniform sampler2D src;
 uniform vec2 pixel;
 vec3 tap(float x,float y){return min(texture2D(src,at+vec2(x,y)*pixel).rgb,vec3(90.));}
 void main(){
  vec3 inner=tap(-1.,-1.)+tap(1.,-1.)+tap(-1.,1.)+tap(1.,1.);
  vec3 cross_=tap(-2.,0.)+tap(2.,0.)+tap(0.,-2.)+tap(0.,2.);
  vec3 corner=tap(-2.,-2.)+tap(2.,-2.)+tap(-2.,2.)+tap(2.,2.);
  gl_FragColor=vec4(tap(0.,0.)*.125+inner*.125+cross_*.0625+corner*.03125,1.);
 }`
const upShader=`
 varying vec2 at;
 uniform sampler2D src,wide;
 uniform vec2 pixel;
 uniform float share;
 vec3 tap(float x,float y){return texture2D(wide,at+vec2(x,y)*pixel).rgb;}
 void main(){
  vec3 s=tap(0.,0.)*4.+(tap(-1.,0.)+tap(1.,0.)+tap(0.,-1.)+tap(0.,1.))*2.+tap(-1.,-1.)+tap(1.,-1.)+tap(-1.,1.)+tap(1.,1.);
  gl_FragColor=vec4(mix(texture2D(src,at).rgb,s/16.,share),1.);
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
const irisShader=`
 uniform sampler2D glow,past,near;uniform float exposure,fixed_,level;uniform vec2 pace,face;uniform vec3 aim;uniform vec3 spots[SPOTS];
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
  gl_FragColor=vec4((go<1.&&was>.1?was*pow(ask/was,go):ask)/WHOLE,ask/WHOLE,0.,1.);
 }`
const openShader=`
 varying vec2 at;varying float iris;
 uniform sampler2D meter;uniform float overlay;
 void main(){at=position.xy*.5+.5;gl_Position=vec4(position,1.);iris=overlay<.5?texelFetch(meter,ivec2(0),0).r*WHOLE:1.;}`
// Stops over the middle where the knee begins, and the share that it holds back. It began at three, with
// six tenths, and towards the sun a cloud was white paper.
export const knee=[2.3,.69]
// No lens and no sensor gives a picture whose darkest places are nothing. In 49 photographs of rings by day (Athens, Aachen) the darkest hundredth lies at 11
// of 255 and the darkest twentieth at 28, and ours lay at 5 to 8 and at 14 to 24. This much light, after the iris, lies over every picture that does not
// say its own (web/light/moods.ts).
const haze=.005
const gradeShader=`
 varying vec2 at;varying float iris;
 uniform float contrast,colour,fill,leaf,toe,stray;uniform vec3 punch;uniform vec4 shade;uniform vec3 balance;
 uniform sampler2D src,glow;
 uniform float exposure,aspect,overlay;uniform vec4 glass;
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
 void main(){
  vec2 q=at-.5;vec3 wet=vec3(0.);
  if(glass.x>0.&&overlay<.5)wet=beads(at);
  // Residual lateral colour of a long zoom, zero on the axis.
  float edge=dot(q,q);
  vec4 c=texture2D(src,at);
  if(!(dot(c,c)<1e9))c=vec4(0.,0.,0.,1.);
  #if RICH
  c.r=texture2D(src,at-q*edge*.0003).r;
  c.b=texture2D(src,at+q*edge*.0003).b;
  #endif
  float alpha=1.;
  if(overlay>.5){alpha=min(1.,c.a*2.);c.rgb/=max(alpha,.001);}
  // A clean television lens scatters under two per cent.
  else c.rgb=mix(c.rgb,texture2D(glow,at).rgb,.018);
  if(wet.z>0.)c.rgb=mix(c.rgb,textureLod(glow,clamp(at+wet.xy,.01,.99),0.).rgb*mix(.72,1.12,wet.z),wet.z*.86);
  vec2 r=q*vec2(aspect,1.)/length(vec2(aspect,1.));
  // A fifth of a stop in the corners: one measures it, one does not see it.
  float fall=1./(1.+.26*dot(r,r));
  if(overlay<.5)c.rgb*=fall*fall;
  if(overlay<.5)c.rgb*=balance;
  c.rgb*=exposure*iris;
  // What the glass scatters over all of the picture.
  if(overlay<.5)c.rgb+=stray;
  // The camera opens the shade, most of it two and a half stops under the
  // middle. What is really black, a coat or the space under a roof, stays so.
  if(overlay<.5&&fill>0.){float e=log2(max(dot(c.rgb,vec3(.2126,.7152,.0722)),1e-6)/.18)+2.6;c.rgb*=exp2(fill*exp(-e*e*(e<0.?.34:.17)));}
  // The knee of a television camera. From a little over two stops over the middle on it hands on
  // only a part of what comes in, so a bright sky keeps its clouds. The film alone
  // presses the last three stops into three hundredths of the picture.
  if(overlay<.5&&shade.w>.5){float over=max(log2(max(dot(c.rgb,vec3(.2126,.7152,.0722)),1e-6)/.18)-KNEE.x,0.);c.rgb*=exp2(-KNEE.y*over*over/(over+.5));}
  vec3 o=film(c.rgb);
  o=mix(o*12.92,1.055*pow(max(o,.0031308),vec3(1./2.4))-.055,step(.0031308,o));
  // Deep shade and clear whites, as far as the place asks for them.
  if(overlay<.5){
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
   vec3 t=c.rgb*toe;t=clamp(mix(vec3(dot(t,vec3(.2126,.7152,.0722))),t,1.28),0.,1.);t=mix(t*12.92,1.055*pow(max(t,.0031308),vec3(1./2.4))-.055,step(.0031308,t));
   vec3 o2=o*o,t2=t*t;o=pow(o2*o2*o+t2*t2*t,vec3(.2));
  }
  gl_FragColor=vec4(o,overlay>.5?alpha:dot(o,vec3(.299,.587,.114)));
 }`
const finishShader=`
 varying vec2 at;
 uniform sampler2D src;
 uniform vec2 pixel;
 uniform float overlay,single;
 vec4 tap(float x,float y){return texture2D(src,at+vec2(x,y)*pixel);}
 float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 void main(){
  vec4 m=texture2D(src,at);
  if(overlay>.5){gl_FragColor=vec4(m.rgb*m.a,m.a);return;}
  vec4 n=tap(0.,1.),s=tap(0.,-1.),e=tap(1.,0.),w=tap(-1.,0.);
  float high=max(m.a,max(max(n.a,s.a),max(e.a,w.a))),low=min(m.a,min(min(n.a,s.a),min(e.a,w.a)));
  vec3 c=m.rgb;
  float range=high-low;
  // Gathered frames are smooth, except where something moved out of its own past.
  if(range>(single>.5?max(.085,high*.2):max(.15,high*.3))){
   // Follow the edge a few pixels each way and blend across it.
   float nw=tap(-1.,1.).a,ne=tap(1.,1.).a,sw=tap(-1.,-1.).a,se=tap(1.,-1.).a;
   vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));
   d/=min(abs(d.x),abs(d.y))+max((nw+ne+sw+se)*.03125,.0078);
   d=clamp(d,-8.,8.);
   vec3 a=.5*(texture2D(src,at+d*pixel*(1./3.-.5)).rgb+texture2D(src,at+d*pixel*(2./3.-.5)).rgb);
   vec3 b=a*.5+.25*(texture2D(src,at-d*pixel*.5).rgb+texture2D(src,at+d*pixel*.5).rgb);
   float l=dot(b,vec3(.299,.587,.114));
   c=l<low||l>high?a:b;
   // A step gives way by half at most. What would change more is no edge but a
   // small thing of its own, like the light in an eye.
   c=mix(c,m.rgb,smoothstep(.38,.62,abs(dot(c,vec3(.299,.587,.114))-m.a)/range));
  }else{
   // Contrast adaptive detail, as added by the camera control unit.
   vec3 mx=max(m.rgb,max(max(n.rgb,s.rgb),max(e.rgb,w.rgb))),mn=min(m.rgb,min(min(n.rgb,s.rgb),min(e.rgb,w.rgb)));
   // Never across a strong edge: there it only gives steps back what the gathering took.
   vec3 k=-sqrt(clamp(min(mn,1.-mx)/max(mx,.001),0.,1.))*SHARP*(1.-smoothstep(.10,.34,range));
   c=clamp((m.rgb+(n.rgb+s.rgb+e.rgb+w.rgb)*k)/(1.+4.*k),mn,mx); // no halo
  }
  // Sensor noise doubles as dither for the gradients of the sky.
  float g=hash(gl_FragCoord.xy)+hash(gl_FragCoord.yx+71.7)-1.;
  c+=g*(.0055+.007*(1.-c)*smoothstep(0.,.25,c));
  gl_FragColor=vec4(c,1.);
 }`

// Halton points in bases two and three, centred on the pixel.
const shakes=[[0,-1/6],[-1/4,1/6],[1/4,-7/18],[-3/8,-1/18],[1/8,5/18],[-1/8,-5/18],[3/8,1/18],[-7/16,7/18]]

const halton=(i:number,b:number)=>{let r=0;for(let f=1/b;i;i=Math.floor(i/b),f/=b)r+=i%b*f;return r}
const wanders=Array.from({length:24},(_,i)=>[halton(i+1,2)-.5,halton(i+1,3)-.5])

export function broadcast(renderer:T.WebGLRenderer,rich:boolean,light=false,steady=true,passes:Passes=presets.cinematic.passes):Pipeline{
 const gl=renderer.getContext() as WebGL2RenderingContext
 const float=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'))
 const wanted=light?0:passes.samples||4
 const samples=wanted&&gl.getInternalformatParameter(gl.RENDERBUFFER,float?gl.RGBA16F:gl.RGBA8,gl.SAMPLES)?.includes(wanted)?wanted:0
 const type=float?T.HalfFloatType:T.UnsignedByteType
 const depth=new T.DepthTexture(1,1,T.UnsignedIntType)
 const surface=(filter:T.MagnificationTextureFilter=T.LinearFilter,format:T.TextureDataType=type)=>new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:format,minFilter:filter as T.MinificationTextureFilter,magFilter:filter,colorSpace:T.NoColorSpace})
 const stage=new T.WebGLRenderTarget(1,1,{depthBuffer:true,depthTexture:depth,samples,type,colorSpace:T.LinearSRGBColorSpace,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 const tri=new T.Mesh(geo),scene=new T.Scene(),cam=new T.Camera()
 tri.frustumCulled=false;scene.add(tri)
 const materials:T.ShaderMaterial[]=[],targets:T.WebGLRenderTarget[]=[stage]
 const projection=new T.Matrix4(),view=new T.Matrix3(),travel=new T.Vector3(),swung=new T.Matrix3(),spun=new T.Matrix4()
 const make=(fragmentShader:string,uniforms:Record<string,T.IUniform>,defines:Record<string,number|string>={})=>{
  const m=new T.ShaderMaterial({vertexShader,fragmentShader,defines,depthTest:false,depthWrite:false,
   uniforms:{src:{value:null},pixel:{value:new T.Vector2()},depthMap:{value:depth},projection:{value:projection},...uniforms}})
  materials.push(m);return m
 }
 const own=(t:T.WebGLRenderTarget)=>{targets.push(t);return t}
 const lens={focus:{value:5},strength:{value:0},widest:{value:16}}
 const shades=rich||steady&&passes.arcs>0
 const contact=shades?make(occlusionShader,{reach:{value:.95},apart:{value:0}},{SLICES:passes.arcs,STEPS:passes.steps}):undefined
 const calm=shades?make(smoothShader,{}):undefined
 const beam=rich?make(beamShader,{spot:{value:new T.Vector2()},aspect:{value:1}},{STEPS:passes.beams}):undefined,spread=rich?make(spreadShader,{}):undefined
 const shafts=[rich?own(surface()):undefined,rich?own(surface()):undefined],ahead=new T.Vector3(),toward=new T.Vector3()
 const air={airWorld:{value:new T.Matrix4()},airStep:{value:airScale},extinction:{value:0},towers:{value:new T.Vector3()},airField:{value:null as T.Data3DTexture|null},
  airSource:{value:new T.Vector3()},airDirect:{value:new T.Vector3()},airDiffuse:{value:new T.Vector3()}}
 const combine=rich?make(combineShader,{contacts:{value:null},beams:{value:null},beamKey:{value:new T.Vector3()},ambient:{value:.35},apart:{value:0},...air,lowMist:{value:new T.Vector4()},mistAir:{value:new T.Color()},mistKey:{value:new T.Color()},mistSun:{value:new T.Vector3()},mistEye:{value:air.airWorld.value}}):undefined
 const plain=shades&&!rich?make(plainShader,{contacts:{value:null},ambient:{value:.35},apart:{value:1}}):undefined
 const halve=rich?make(halveShader,{...lens}):undefined
 const bokeh=rich?make(bokehShader,{widest:lens.widest},{TAPS:passes.blur}):undefined
 const refocus=rich?make(focusShader,{soft:{value:null},...lens}):undefined
 const shutter=make(shutterShader,{travel:{value:travel},swung:{value:swung},longest:{value:26}})
 const settle=steady?make(settleShader,{fine:{value:new T.Vector2()},zoom:{value:1},past:{value:null},shake:{value:new T.Vector2()},moves:{value:null},before:{value:new T.Matrix4()},after:{value:new T.Matrix4()},gain:{value:1},keep:{value:0}}):undefined
 const down=make(downShader,{}),up=make(upShader,{wide:{value:null},share:{value:.5}})
 const grade=make(gradeShader,{glow:{value:null},exposure:{value:1},aspect:{value:1},overlay:{value:0},meter:{value:null},contrast:{value:1},colour:{value:1},punch:{value:new T.Vector3(0,0,1)},fill:{value:0},leaf:{value:0},toe:{value:0},stray:{value:0},shade:{value:new T.Vector4()},balance:{value:new T.Vector3(1.045,1,.945)},glass:{value:new T.Vector4()}},{RICH:Number(rich),WHOLE:float?'1.':'2.55',KNEE:`vec2(${knee.join()})`})
 grade.vertexShader=openShader
 // Bytes are too coarse to creep towards a goal. There the iris answers at once.
 const iris=make(irisShader,{glow:{value:null},past:{value:null},exposure:{value:1},fixed_:{value:0},level:{value:2},pace:{value:new T.Vector2(1,1)},near:{value:null},face:{value:new T.Vector2()},aim:{value:new T.Vector3(...aim,2.4)},spots:{value:nobody().spots}},{ROOF:String(roof),WHOLE:float?'1.':'2.55',SPOTS:String(places)}),seen_=nobody()
 const opening=[0,1].map(()=>own(surface(T.NearestFilter,gl.getExtension('EXT_color_buffer_float')?T.FloatType:type))),cut={lens:undefined as T.Camera|undefined,fov:0,eye:new T.Matrix4()}
 let turned=0
 const finish=make(finishShader,{overlay:{value:0},single:{value:1}},{SHARP:rich?'.15':'.09'})
 const half=[shades?own(surface()):undefined,shades?own(surface()):undefined]
 const full=[own(surface()),own(surface())],early=[own(surface()),own(surface())]
 const gathered=settle?[own(surface()),own(surface())]:[]
 const last={frames:0,clip:new T.Matrix4()},still=new T.Matrix4(),seen=new T.Matrix4()
 const limbs=settle&&float?motion():undefined
 const chain=Array.from({length:light?4:levels},()=>own(surface())),rise=chain.slice(1).map(()=>own(surface()))
 // A piece of the finished picture for the big screens, web/show/wall.ts.
 const clip=make('varying vec2 at;uniform sampler2D src;uniform vec4 part;void main(){gl_FragColor=texture2D(src,part.xy+at*part.zw);}',{part:{value:new T.Vector4()}}),kept=own(surface(T.LinearFilter,T.UnsignedByteType))
 const picture=own(surface(T.LinearFilter,T.UnsignedByteType))
 const run=(m:T.ShaderMaterial,to:T.WebGLRenderTarget|null)=>{tri.material=m;renderer.setRenderTarget(to);renderer.render(scene,cam)}
 let across=0,down_=0
 const scene_={width:0,height:0}
 // The scene and everything before the gathering. When it gets another size on a slow machine,
 // the picture keeps its own and what it has gathered.
 const sceneSize=(width:number,height:number)=>{
  if(width===scene_.width&&height===scene_.height)return
  scene_.width=width;scene_.height=height
  stage.setSize(width,height);limbs?.field.setSize(width,height)
  const own=width!==across||height!==down_
  for(const t of early)t.setSize(own?width:1,own?height:1)
  for(const t of half)t?.setSize(Math.ceil(width/2),Math.ceil(height/2))
  for(const t of shafts)t?.setSize(Math.ceil(width/3),Math.ceil(height/3))
  // It is drawn from the second picture on. Its memory comes with the first.
  if(limbs)renderer.initRenderTarget(limbs.field)
 }
 const size=(width:number,height:number)=>{
  if(width===across&&height===down_)return
  across=width;down_=height;last.frames=0
  picture.setSize(width,height)
  for(const t of [...full,...gathered])t.setSize(width,height)
  let w=width,h=height
  chain.forEach((t,i)=>{
   w=Math.max(2,Math.ceil(w/2));h=Math.max(2,Math.ceil(h/2));t.setSize(w,h)
   rise[i]?.setSize(w,h)
  })
  // The second picture gathers into the other of two. Its ten megabytes come with the first.
  for(const t of [...full,...gathered])renderer.initRenderTarget(t)
 }
 const texel=(m:T.ShaderMaterial,t:{width:number,height:number})=>m.uniforms.pixel.value.set(1/t.width,1/t.height)
 const render=(world:T.Scene,eye:T.PerspectiveCamera,shot:Shot,extent:{width:number,height:number}=renderer.domElement)=>{
  const {width,height}=extent,held=!!settle&&!shot.overlay,part=held?shot.part??1:1,W=Math.round(width*part),H=Math.round(height*part)
  size(width,height);sceneSize(W,H)
  const reset=renderer.info.autoReset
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
    const list=part<1?wanders:shakes,n=last.frames%list.length,u=settle.uniforms
    u.shake.value.set(last.frames?list[n][0]/W:0,last.frames?list[n][1]/H:0)
    eye.projectionMatrix.elements[8]-=2*u.shake.value.x;eye.projectionMatrix.elements[9]-=2*u.shake.value.y
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
   }
   try{
    renderer.setRenderTarget(stage);renderer.render(world,eye)
    renderer.info.autoReset=false
    if(held){
     seen.multiplyMatrices(still,eye.matrixWorldInverse)
     if(limbs&&shot.pair){
      if(limbs.follow(shot.pair,shot.second))last.frames=0
      if(last.frames)limbs.draw(renderer,eye,seen,last.clip)
      limbs.remember()
     }
    }
   }finally{
    projection.copy(eye.projectionMatrix)
    if(held){eye.projectionMatrix.copy(still);eye.projectionMatrixInverse.copy(still).invert()}
   }
   let image=stage,spare=0
   const next=()=>(part<1&&image!==gathered[0]&&image!==gathered[1]&&!full.includes(image)?early:full)[spare++%2]
   if(contact&&calm&&!shot.overlay){
    contact.uniforms.src.value=stage.texture;texel(contact,stage)
    contact.uniforms.reach.value=world.userData.occlusionReach??.95
    contact.uniforms.apart.value=Number(!!world.userData.contact||!!plain)
    run(contact,half[0]!)
    calm.uniforms.src.value=half[0]!.texture;texel(calm,half[0]!)
    run(calm,half[1]!)
    if(plain){
     plain.uniforms.src.value=stage.texture;plain.uniforms.contacts.value=half[1]!.texture;plain.uniforms.ambient.value=world.userData.ambient??.35;texel(plain,stage)
     const to=next();run(plain,to);image=to
    }
   }
   if(contact&&combine&&!shot.overlay){
    const field=world.userData.airlight as Airlight|undefined,u=combine.uniforms
    u.src.value=stage.texture;u.contacts.value=half[1]!.texture;texel(combine,stage)
    u.ambient.value=world.userData.ambient??.35;u.apart.value=contact.uniforms.apart.value
    u.airWorld.value.copy(eye.matrixWorld);u.airField.value=field?.field??null;u.extinction.value=field?.extinction??0
    if(field){
     if(field.towers)u.towers.value.copy(field.towers)
     else u.towers.value.setScalar(0)
     u.airSource.value.copy(field.towers?field.origin:field.sun)
     u.airDirect.value.copy(field.direct);u.airDiffuse.value.copy(field.diffuse)
    }
    const mist=world.userData.lowMist as LowMist|undefined
    if(mist){u.lowMist.value.copy(mist.low);u.mistAir.value.copy(mist.air);u.mistKey.value.copy(mist.key);u.mistSun.value.copy(mist.sun)}else u.lowMist.value.setScalar(0)
    // Beams of sunlight, only while the lens looks towards the sun.
    const sun=world.userData.shafts as {sun:T.Vector3,key:T.Vector3}|undefined
    u.beamKey.value.setScalar(0)
    if(sun&&beam&&spread){
     const facing=eye.getWorldDirection(ahead).dot(sun.sun)
     if(facing>.12){
      toward.copy(sun.sun).transformDirection(eye.matrixWorldInverse);const e=projection.elements,z=-toward.z
      beam.uniforms.spot.value.set((toward.x*e[0]/z-e[8])*.5+.5,(toward.y*e[5]/z-e[9])*.5+.5);beam.uniforms.aspect.value=width/height
      beam.uniforms.src.value=stage.texture;run(beam,shafts[0]!)
      spread.uniforms.src.value=shafts[0]!.texture;texel(spread,shafts[0]!);run(spread,shafts[1]!)
      u.beams.value=shafts[1]!.texture;u.beamKey.value.copy(sun.key).multiplyScalar(Math.min(1,(facing-.12)*2.2))
     }
    }
    const to=next();run(combine,to);image=to
   }
   lens.widest.value=H*.017
   // The longest line a point draws, as a part of the picture and not in pixels.
   shutter.uniforms.longest.value=height*.05
   lens.focus.value=Math.max(.3,shot.focus)
   lens.strength.value=.25*shot.aperture*H*projection.elements[5]
   if(halve&&bokeh&&refocus&&shot.aperture>0&&!shot.overlay&&lens.strength.value/lens.focus.value>.5){
    halve.uniforms.src.value=image.texture;texel(halve,image);run(halve,half[0]!)
    bokeh.uniforms.src.value=half[0]!.texture;texel(bokeh,half[0]!);run(bokeh,half[1]!)
    refocus.uniforms.src.value=image.texture;refocus.uniforms.soft.value=half[1]!.texture
    const to=next();run(refocus,to);image=to
   }
   if(settle&&!shot.overlay){
    const u=settle.uniforms,[from,to]=last.frames%2?gathered:[gathered[1],gathered[0]]
    // From this view to the last picture.
    u.before.value.multiplyMatrices(last.clip,eye.matrixWorld);u.after.value.copy(u.before.value).invert()
    u.moves.value=limbs?.field.texture??null
    u.gain.value=(world.userData.exposure??1)*(shot.exposure??1)
    u.keep.value=Number(last.frames>0)
    u.src.value=image.texture;u.past.value=from.texture;texel(settle,image);u.fine.value.set(1/width,1/height);u.zoom.value=part
    run(settle,to);image=to
    last.clip.copy(seen);last.frames++
   }
   finish.uniforms.single.value=Number(!settle||!!shot.overlay||last.frames<3)
   // A turn of five thousandths of a degree is still a pixel on the longest lens.
   if(shot.travel&&!shot.overlay&&(shot.travel.lengthSq()>.000004||shot.spin&&Math.abs(shot.spin.w)<1-1e-9)){
    if(shot.spin)swung.setFromMatrix4(spun.makeRotationFromQuaternion(shot.spin));else swung.identity()
    travel.copy(shot.travel).applyMatrix3(view.setFromMatrix4(eye.matrixWorldInverse))
    shutter.uniforms.src.value=image.texture;texel(shutter,image)
    const to=next();run(shutter,to);image=to
   }
   // Rain falls into the finished picture, see web/light/rain.ts. Never into the
   // one that the next frame looks back at.
   const fall=shot.overlay?undefined:world.userData.fall as Fall|undefined
   if(fall?.falling()){
    if(!full.includes(image)){travel.setScalar(0);swung.identity();shutter.uniforms.src.value=image.texture;texel(shutter,image);const to=next();run(shutter,to);image=to}
    fall.draw(renderer,eye,image,depth,{focus:lens.focus.value,strength:lens.strength.value/part,widest:lens.widest.value/part,calm:!shot.aperture})
   }
   if(!shot.overlay){
    let source=image
    for(const t of chain){down.uniforms.src.value=source.texture;texel(down,source);run(down,t);source=t}
    // The big screens in the venue carry the same pictures, one frame later.
    world.userData.feed=chain[0].texture
    for(let i=chain.length-2;i>=0;i--){
     up.uniforms.src.value=chain[i].texture;up.uniforms.wide.value=source.texture;texel(up,source)
     up.uniforms.share.value=.62
     run(up,rise[i]);source=rise[i]
    }
    grade.uniforms.glow.value=source.texture
    const u=iris.uniforms,dt=shot.dt??0,from=opening[turned%2],to=opening[++turned%2]
    u.glow.value=source.texture;u.past.value=from.texture
    u.exposure.value=(world.userData.exposure??1)*(shot.exposure??1)
    {const mood=world.userData.mood as Mood|undefined;u.aim.value.set(...((mood?.aim??aim) as [number,number]),mood?.most??(world.userData.most as number|undefined)??2.4)}
    {const m=eye.matrixWorld.elements,up=-m[9];u.level.value=(world.userData.mood as Mood|undefined)?.blue?.5-.5*eye.projectionMatrix.elements[5]*up/Math.sqrt(Math.max(1e-4,1-up*up)):2}
    // In a studio the lens stays put, so that a black coat stays black.
    u.fixed_.value=Number(!!world.userData.studio)
    faceIn(world,eye,seen_);u.near.value=chain[Math.min(2,chain.length-1)].texture;u.face.value.set(seen_.much,seen_.floor);u.spots.value=seen_.spots
    if(jumped||!float||dt<=0)u.pace.value.set(1,1)
    else u.pace.value.set(1-Math.exp(-dt/irisTime.open),1-Math.exp(-dt/irisTime.close))
    run(iris,to);grade.uniforms.meter.value=to.texture
   }
   grade.uniforms.src.value=image.texture
   grade.uniforms.exposure.value=(world.userData.exposure??1)*(shot.exposure??1)
   grade.uniforms.aspect.value=width/height
   grade.uniforms.overlay.value=finish.uniforms.overlay.value=Number(!!shot.overlay)
   const mood=world.userData.mood as Mood|undefined,g=grade.uniforms
   g.contrast.value=look.contrast*(mood?.contrast??1);g.colour.value=look.colour*(mood?.colour??1);g.punch.value.set(...(mood?.punch??(world.userData.punch as [number,number]|undefined)??[0,0]) as [number,number],mood?.white??1)
   g.fill.value=mood?.fill??0;g.leaf.value=mood?.leaf??0;g.toe.value=mood?2**-(mood.toe??1.7):0;g.stray.value=mood?mood.stray??haze:0;g.shade.value.set(mood?.calm??0,mood?.cool??0,0,Number(!!mood));g.balance.value.fromArray(mood?.balance??warm).multiplyScalar(mood?.open??1)
   if(fall)g.glass.value.copy(fall.glass);else g.glass.value.set(0,0,0,0)
   run(grade,picture)
   // The face of a rider stays on the big screens until the next one comes: 560 by 436 lamps of them.
   const whom=world.userData.faced as {who:string,x:number,y:number,tall:number}|undefined
   if(whom&&!shot.overlay){
    const part=560/436*height/width,tall=Math.min(1,1/part,whom.tall),wide=tall*part,at=(p:number,n:number)=>Math.max(0,Math.min(1-n,p-n/2))
    kept.setSize(560,436);clip.uniforms.src.value=picture.texture;clip.uniforms.part.value.set(at(whom.x,wide),at(whom.y,tall),wide,tall);run(clip,kept)
    world.userData.kept={who:whom.who,map:kept.texture};world.userData.faced=undefined
   }
   finish.uniforms.src.value=picture.texture;texel(finish,picture)
   run(finish,null)
  }finally{
   renderer.setRenderTarget(null)
   renderer.info.autoReset=reset
  }
 }
 // Compile what the first picture did not need: the blur of a longer lens, the
 // beams, the pass that follows the limbs. Otherwise they come during the ride.
 render.warm=()=>{
  for(const m of materials){tri.material=m;renderer.setRenderTarget(m===finish?null:m===grade||m===clip?picture:full[0]);renderer.compile(scene,cam)}
  limbs?.warm(renderer);renderer.setRenderTarget(null)
 }
 // What the iris is open and what the meter asks for, for the tools.
 render.iris=()=>{const p=new Float32Array(4);renderer.readRenderTargetPixels(opening[turned%2],0,0,1,1,p);return [p[0],p[1]]}
 render.dispose=()=>{limbs?.release();limbs?.field.dispose();for(const t of targets)t.dispose();for(const m of materials)m.dispose();depth.dispose();geo.dispose()}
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
  for(const m of [o.material].flat() as (T.Material&{defines?:Record<string,unknown>})[]){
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

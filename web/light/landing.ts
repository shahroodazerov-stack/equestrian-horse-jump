// Where the rain lands: crowns that jump up from the ground, from rails, hedges
// and hats within fifteen metres of the lens, more of them on the horse and its
// rider, and in heavy rain a spray that the wind blows over the ground. Water
// hangs on the top rail of every fence and falls off its underside, and when the
// sun comes back the ground steams.
//
// Nothing here knows the shape of the venue. Each drop comes down a column, and
// where that column passes behind the depth of the picture is the surface it hits.
// It keeps its column for the fifth of a second that it lives.
import * as T from 'three'
import type {Gate} from '../../content/courses'
import {rand} from '../mesh'

const span=15,mistSpan=28
const counts={ground:4200,pair:420,mist:120},hanging=26 // drops to a rail
const vertexShader=`
 attribute vec4 luck;attribute float kind;
 uniform sampler2D depthMap;uniform vec4 clipZ,blow,pair;uniform vec3 lens;uniform vec2 frame,reach;uniform float base,steam;
 varying vec3 on;varying vec4 tell;varying float far;
 vec4 c0,c1;
 // How far the picture lies behind the column at height y. Below zero the column is hidden.
 float gap(float y){
  vec4 q=c0+y*c1;vec2 uv=q.xy/q.w*.5+.5;
  if(q.w<.3||any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return 1e6;
  return clipZ.x/(textureLod(depthMap,uv,0.).x*2.-1.+clipZ.y)-q.w;
 }
 float land(vec2 p,float top,float low){
  mat4 m=projectionMatrix*viewMatrix;c0=m*vec4(p.x,0.,p.y,1.);c1=m[1];
  float d=(top-low)/26.,before=-1.,flat_=distance(p,cameraPosition.xz);
  for(int i=0;i<=26;i++){
   float y=top-d*float(i),g=gap(y);
   if(g>9e5){before=-1.;continue;}
   if(g<=0.&&before>0.){
    if(g>-.10-d*1.6*flat_/max(.3,abs(cameraPosition.y-y)))return y+d*g/(g-before);
    return -1e6;
   }
   before=g;
  }
  return -1e6;
 }
 void main(){
  gl_Position=vec4(2.,2.,2.,1.);on=vec3(0.);tell=vec4(0.);far=1.;
  float rain=blow.w;
  if(kind>2.5){
   // Off the rail: a drop gathers, lets go and falls. luck is its place on the rail.
   float rate=.8+.7*fract(luck.w*7.),life=blow.z*rate+luck.w*50.,a=fract(life)/rate,t=max(0.,a-.35),v=9.81*t,y=luck.y-.5*v*t;
   if(y<.01||fract(luck.w*13.+floor(life)*.618)>.15+rain)return;
   vec4 q=viewMatrix*vec4(luck.x,y,luck.z,1.);far=-q.z;
   if(far<.4||far>22.)return;
   float px=projectionMatrix[1][1]*.5*frame.y/far,soft=2.*min(abs(lens.y*(1./lens.x-1./far)),lens.z)/px,w=.0035,W=sqrt(w*w+soft*soft+.7/(px*px)),h=max(W*1.2,v*.020);
   q.xy+=vec2(position.x*W,(position.y-.5)*2.*h);
   gl_Position=projectionMatrix*q;gl_Position.z=0.;
   on=vec3(position.x,position.y,0.);tell=vec4(min(1.,2.6*w/W)*smoothstep(0.,.3,a)*smoothstep(22.,14.,far)*.8,1.,3.,0.);return;
  }
  if(fract(luck.w*31.)>(kind>1.5?1.:sqrt(rain)))return;
  vec2 ahead=-vec2(viewMatrix[0][2],viewMatrix[2][2]);ahead/=max(length(ahead),1e-3);
  if(kind<1.5){
   float life=blow.z*mix(4.2,6.2,luck.z)+luck.w*9.,n=floor(life),a=life-n,size=fract(luck.z*13.+n*.37);size*=size;
   vec2 spot=fract(luck.xy+n*vec2(.6180,.3819)),p;float top=base+reach.x,low=base+reach.y,rim=1.;
   if(kind<.5){
    vec2 mid=cameraPosition.xz+ahead*${span}.*.46,inside=mod(spot*${span}.-mid+${span}.*.5,${span}.);
    p=mid-${span}.*.5+inside;vec2 e=min(inside,${span}.-inside);rim=smoothstep(0.,3.5,min(e.x,e.y));
   }else{
    // On the pair, and it takes them along: along the back, across, and never below the belly.
    vec2 f=vec2(sin(pair.w),-cos(pair.w));p=pair.xz+f*(spot.x*2.9-1.45)+vec2(-f.y,f.x)*(spot.y-.5)*.8;top=pair.y+3.2;low=pair.y+.9;
   }
   float y=land(p,top,low);if(y<-1e5)return;
   vec4 q=viewMatrix*vec4(p.x,y,p.y,1.);far=-q.z;
   float s=mix(.011,.040,size)*(.45+.75*sqrt(a))*(kind>.5?.62:1.),px=projectionMatrix[1][1]*.5*frame.y/far,soft=min(abs(lens.y*(1./lens.x-1./far)),lens.z)/px,w=sqrt(s*s+soft*soft+.5/(px*px));
   q.xy+=vec2(position.x*w+(position.y-.12)*w*(luck.y-.5)*1.3,(position.y-.12)*w*mix(1.5,2.5,luck.x));
   gl_Position=projectionMatrix*q;gl_Position.z=0.;
   on=vec3(position.xy,a);tell=vec4(rim*(1.-a)*(1.-a)*min(1.,1.5*s*s/(w*w)+.16)*mix(.42,.85,fract(luck.w*57.)),smoothstep(2.5,7.,w*px),kind,luck.x+n*.13);
  }else{
   vec2 mid=cameraPosition.xz+ahead*${mistSpan}.*.46,inside=mod(luck.xy*${mistSpan}.+blow.xy*.8-mid+${mistSpan}.*.5,${mistSpan}.),p=mid-${mistSpan}.*.5+inside,e=min(inside,${mistSpan}.-inside);
   float y=land(p,base+.7,base+reach.y);if(y<-1e5)return;
   vec4 q=viewMatrix*vec4(p.x,y,p.y,1.);far=-q.z;
   float wide=mix(1.,2.5,luck.z),high=mix(.35,.85,luck.w)*(1.+1.1*steam);
   q.x+=position.x*wide;q=vec4(q.xyz+mat3(viewMatrix)*vec3(0.,(position.y-.03)*high,0.),1.);
   gl_Position=projectionMatrix*q;gl_Position.z=0.;
   on=vec3(position.xy,0.);tell=vec4(smoothstep(0.,3.,min(e.x,e.y))*smoothstep(1.5,4.,far)*(smoothstep(.25,1.,rain)*.19+.045*steam),position.x*wide*1.7+luck.x*50.-blow.z*.6,2.,luck.y*9.);
  }
 }`
const fragmentShader=`
 uniform float steam;uniform sampler2D depthMap;uniform vec2 frame;uniform vec3 air,lamp;uniform vec4 clipZ;
 varying vec3 on;varying vec4 tell;varying float far;
 float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
 void main(){
  float behind=clipZ.x/(texture2D(depthMap,gl_FragCoord.xy/frame).x*2.-1.+clipZ.y),a;
  if(tell.z>2.5)a=tell.x*(1.-on.x*on.x)*smoothstep(0.,.3,on.y)*smoothstep(1.,.6,on.y)*smoothstep(-.03,.02,behind-far);
  else if(tell.z>1.5){
   float side=1.-on.x*on.x;
   a=tell.x*side*side*2.*smoothstep(0.,.60,on.y)*pow(1.-on.y,1.3)*(.25+1.1*noise(vec2(tell.y,on.y*2.+tell.w)))*smoothstep(0.,.7,behind-far);
  }else{
   // No two alike: a few threads thrown up and out of one foot, torn at the end,
   // with a bead or two above them. From far away it is one short bright tick.
   float up=on.y,rough=noise(vec2(on.x*3.1+tell.w*83.,up*2.4-on.z*2.+tell.w*31.)),x=on.x-(tell.w*7.3-floor(tell.w*7.3)-.5)*.3;
   float lean=x/(.28+.75*up*(.35+.65*on.z)),fan=.5+.5*cos(lean*(5.5+3.*fract(tell.w*19.))+tell.w*50.),h=(.35+.55*on.z)*(.45+.75*rough);
   float thread=fan*fan*exp(-lean*lean*1.1)*smoothstep(h,h*.35,up)*(.35+.9*rough);
   vec2 off=vec2(x-(rough-.5)*.7,up-.35-.5*on.z);float bead=exp(-130.*dot(off,off))*1.1;
   float foot=exp(-on.x*on.x*4.-pow((up-.12)*8.,2.))*.6,tick_=exp(-7.*on.x*on.x-6.*pow(up-.36,2.));
   a=tell.x*mix(tick_,min(1.,thread+bead+foot),tell.y)*smoothstep(-.12,-.02,behind-far);
  }
  if(a<.004)discard;
  gl_FragColor=vec4(air*(tell.z>1.5&&tell.z<2.5?.92+.12*steam:1.06)+lamp,a);
 }`
export function landing(seed:number,shared:Record<string,T.IUniform>,reach:[number,number],gates:Gate[]){
 const r=rand((seed^0x3c6f)>>>0||1),rails=gates.filter(g=>g.k===1&&g.h>.3).flatMap(g=>g.l>.3?[[g,.09],[g,g.l-.09]] as const:[[g,0]] as const),fixed=counts.ground+counts.pair+counts.mist,n=fixed+rails.length*hanging
 const luck=new Float32Array(n*4).map(()=>r()),kind=new Float32Array(n).map((_,i)=>i<counts.ground?0:i<counts.ground+counts.pair?1:i<fixed?2:3)
 rails.forEach(([g,deep],k)=>{for(let j=0;j<hanging;j++){const i=4*(fixed+k*hanging+j),u=(luck[i]-.5)*(g.w-.2);luck.set([g.p[0]+u*g.d[1]+deep*g.d[0],g.h-.09,-(g.p[1]-u*g.d[0]+deep*g.d[1])],i)}})
 const g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2])
 g.setAttribute('luck',new T.InstancedBufferAttribute(luck,4));g.setAttribute('kind',new T.InstancedBufferAttribute(kind,1));g.instanceCount=n
 const pair=new T.Vector4()
 const m=new T.ShaderMaterial({name:'Rain that lands',uniforms:{...shared,pair:{value:pair},reach:{value:new T.Vector2(...reach)}},vertexShader,fragmentShader,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,
  blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.name='Rain that lands'
 return {mesh,pair,dispose(){g.dispose();m.dispose()}}
}

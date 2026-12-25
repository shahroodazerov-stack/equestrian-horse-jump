// The floor of the aisle at night. The one in the photograph has the sun of that day on it, so
// for these few seconds the barn has a floor of its own: old brick, laid flat, worn hollow where
// the horses go, with the dust of the years in the joints and what fell off the last barrow.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {scanned} from '../barn/things'
import type {Box} from '../barn/door'

const {PI,sin,cos,floor,exp,min}=Math
const h_=(x:number,y:number)=>{const v=sin(x*127.1+y*311.7)*43758.5453;return v-floor(v)}
const noise=(x:number,y:number)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(h_(i,j),h_(i+1,j),u),mix(h_(i,j+1),h_(i+1,j+1),u),v)}
function bricks(turn:number){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.9,map:scanned('straw')});m.name='Brick aisle'
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 at_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n at_=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader=`varying vec3 at_;
   float h2_(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float v2_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2_(i),h2_(i+vec2(1,0)),f.x),mix(h2_(i+vec2(0,1)),h2_(i+vec2(1,1)),f.x),f.y);}
   float f2_(vec2 p){return .5*v2_(p)+.28*v2_(p*2.1+3.7)+.22*v2_(p*4.3+9.1);}
   // Rows of brick, each half a brick further on. x is the height, y the number of the brick, z how far its neighbours stand above it.
   vec3 brick_(vec2 p){p+=.010*(vec2(v2_(p*3.1),v2_(p*3.1+9.))-.5);float r=floor(p.y/.112),x=p.x/.232+.5*mod(r,2.)+.10*h2_(vec2(r,5.));vec2 c=vec2(floor(x),r),f=vec2(fract(x),fract(p.y/.112));
    vec2 e=min(f,1.-f)*vec2(.232,.112);float d=min(e.x,e.y)-.010*exp(-max(e.x,e.y)*60.)-.004*v2_(p*38.);return vec3(smoothstep(.0015,.013,d),h2_(c),h2_(c+7.));}
  `+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 q_=mat2(CA,SA,-SA,CA)*at_.xz;float see_=length(cameraPosition-at_),fine_=1.-smoothstep(6.,15.,see_);vec3 s_=brick_(q_);
   float grit_=v2_(q_*210.),pore_=v2_(q_*64.),big_=f2_(q_*1.1),dirt_=f2_(q_*.62+vec2(5.,1.7));
   vec3 clay_=mix(mix(vec3(.108,.058,.040),vec3(.074,.047,.038),smoothstep(.35,.9,s_.y)),vec3(.150,.092,.060),smoothstep(.72,1.,s_.z))*(.62+.48*grit_)*(.72+.52*pore_);
   vec3 joint_=vec3(.050,.040,.029)*(.6+.7*grit_);diffuseColor.rgb=mix(joint_,clay_,mix(.72,s_.x,fine_));
   // Trodden earth and chaff lie over it in patches and fill the joints. The straw of the scan is in it, broken small.
   vec3 chaff_=texture2D(map,q_*1.9).rgb;float lies_=smoothstep(.44,.70,dirt_+.10*(1.-s_.x)*fine_+.08*(grit_-.5));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.088,.066,.045)*(.55+.6*grit_)+chaff_*.055,lies_*.86);
   diffuseColor.rgb*=.70+.62*big_;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.58+.30*pore_,.97,max(lies_,1.-s_.x));')
   .replace('#include <normal_fragment_maps>',`{
    float e_=.004;vec2 g_=vec2(brick_(q_+vec2(e_,0.)).x-s_.x,brick_(q_+vec2(0.,e_)).x-s_.x)/e_*.0052*(1.-.72*lies_)*mix(.2,1.,fine_);
    // Each one has sunk in a little differently, and the clay is full of holes.
    g_+=(vec2(s_.y,s_.z)-.5)*.10*(1.-lies_);g_+=(vec2(v2_(q_*88.+5.),v2_(q_*88.+17.))-.5)*.34*fine_;g_+=(vec2(v2_(q_*7.+2.),v2_(q_*7.+31.))-.5)*.22;
    vec2 back_=vec2(CA*g_.x-SA*g_.y,SA*g_.x+CA*g_.y);normal=normalize((viewMatrix*vec4(normalize(vec3(-back_.x,1.,-back_.y)),0.)).xyz);
   }`)
 }
 (m as T.MeshStandardMaterial&{defines:Record<string,string>}).defines={STANDARD:'',CA:cos(turn).toFixed(5),SA:sin(turn).toFixed(5)};m.customProgramCacheKey=()=>'yard-aisle-1'
 return m
}
export function paved(b:Box,few:boolean){
 const root=new T.Group(),floor_=new T.PlaneGeometry(26,26).rotateX(-PI/2),stuff=bricks(b.root.rotation.y),ground=new T.Mesh(floor_,stuff);root.name='Aisle at night';ground.receiveShadow=true;ground.position.y=.004;root.add(ground);root.position.copy(b.at(4.5,0,2)).setY(0)
 // Where the doors of the others are, in metres of your own box: a sill, and from it into the aisle.
 const far=(u:number,v:number)=>{const c=cos(-.927),n=sin(-.927);return [6.08+u*c+v*n,-.36-u*n+v*c]},near=(u:number,v:number)=>[u,v]
 // What is swept lies against the boards. What was dropped lies in heaps of a few stalks where somebody walked, and between them there is almost nothing.
 const r=rand(191),count=few?420:1500,shape=new T.BoxGeometry(.13,.0035,.0045),dry=new T.MeshStandardMaterial({color:0xffffff,roughness:.85}),lost=new T.InstancedMesh(shape,dry,count),o=new T.Object3D(),c=new T.Color(),p=V();lost.frustumCulled=false;root.add(lost)
 const knots=Array.from({length:16},()=>[.4+8.2*r(),.5+3.6*r(),.10+.34*r(),r()])
 for(let i=0;i<count;){
  const kind=r();let x=0,z=0,flat=0
  if(kind<.50){const u=-4.6+9.4*r(),v=.03-.16*Math.log(1-.98*r());if(r()>.12+1.3*noise(u*1.9,3)**2)continue;[x,z]=(kind<.38?far:near)(kind<.38?u:.2+u*.42,v);flat=exp(-v*9)}
  else if(kind<.88){const k=knots[floor(r()*r()*knots.length)],a=2*PI*r(),d=k[2]*(r()+r()-.5*r());x=k[0]+d*cos(a)*1.5;z=k[1]+d*sin(a)}
  else{x=.2+9*r();z=.3+4.2*r()}
  o.position.copy(b.at(x,.008+.030*flat*r()+.004*r(),z)).sub(root.position);o.rotation.set((r()-.5)*.3,r()*2*PI,(r()-.5)*(.10+.5*flat));const l=.16+1.35*r()**2.6;o.scale.set(l,min(1,.5+l),.45+.6*r());o.updateMatrix();lost.setMatrixAt(i,o.matrix)
  const v=.30+.62*r(),q=r();lost.setColorAt(i++,q<.2?c.setRGB(.20*v,.125*v,.060*v):q<.34?c.setRGB(.40*v,.36*v,.25*v):c.setRGB(.36*v,.255*v,.120*v))
 }
 void clip;void p
 return {root,dispose(){root.removeFromParent();floor_.dispose();stuff.dispose();shape.dispose();dry.dispose();lost.dispose()}}
}

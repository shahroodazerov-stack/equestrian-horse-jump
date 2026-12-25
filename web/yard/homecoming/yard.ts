// The yard at home on a Sunday night, twenty to two. The lorry stands in it with its
// hazard lights on and the ramp down, and one lamp burns over the door of the barn. It
// is the same barn that one rides past by day (web/home/barn.ts). The middle of its door
// is the origin here, the yard lies in front of it at positive z, and the barn behind.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {Craft,M,iron,lamp as glows,loadCraft,painted} from '../../arena/fences-craft'
import {lorries} from '../../arena/lorries'
import {buildBarn} from '../../home/barn'
import {homeMaterial} from '../../home'
import {barn as plan} from '../../home/plan'
import {ease,type Loose} from '../loose'
import {lantern} from '../barn/hour'
import type {Stage} from '../barn/stage'

const {PI,sin,cos,hypot,max,min}=Math
// Metres. `foot` is where the ramp meets the ground and `goes` is which way it points.
export const lorry={foot:[4.6,7.0],goes:[-.92,-.392],floor:1.115,edge:5.6,ramp:3.0} as const
const slope=Math.asin(1.08/lorry.ramp),reach=lorry.ramp*cos(slope),yaw=Math.atan2(lorry.goes[1],-lorry.goes[0])
export const light={
 warm:[1,.70,.40],amber:[1,.44,.09],moon:[.50,.64,1],inside:[1,.86,.66],
 door:210,wall:9,cone:1.25,at:[-.35,3.42,.92],to:[.8,0,4.6],
 lorry:26,blink:10,moonlight:.34
} as const
// How far along the ramp a point is: nought at its foot, 1 at the edge of the floor.
export const along=(x:number,z:number)=>-((x-lorry.foot[0])*lorry.goes[0]+(z-lorry.foot[1])*lorry.goes[1])/reach
export const aside=(x:number,z:number)=>(x-lorry.foot[0])*lorry.goes[1]-(z-lorry.foot[1])*lorry.goes[0]
export const ground=(x:number,z:number)=>Math.abs(aside(x,z))>1.2?0:clip(along(x,z))*lorry.floor
// The ramp is steep, and a hoof lies flat on it.
export const steep=(x:number,z:number)=>{const u=along(x,z);return Math.abs(aside(x,z))>1.2||u<0||u>1?0:slope}
// A place in the lorry: metres from the foot of the ramp, metres to the side, height.
export const inLorry=(back:number,side=0,y=0)=>V(lorry.foot[0]-lorry.goes[0]*back+lorry.goes[1]*side,y,lorry.foot[1]-lorry.goes[1]*back-lorry.goes[0]*side)
export const heading=yaw+PI
export type Yard=Awaited<ReturnType<typeof yard>>
export async function yard(set:Stage,o:{few?:boolean}={}){
 await loadCraft()
 const root=new T.Group(),few=!!o.few,low=set.low,bin:{dispose():void}[]=[];root.name='Yard at night';root.visible=false
 // --- The lorry first: it takes a material of its own, and that is given back at once.
 const from=inLorry(reach+lorry.edge),truck=lorries(root,71,low,[{make:'continental',x:from.x,z:from.z,yaw,paint:0x46544b,band:0x6d1f22,open:true}],false)!
 const k=new Craft(low,17,low?.4:.6),q=rand(717)
 k.in(-plan.door,0,-plan.z1,()=>buildBarn(k,()=>0,true))
 things(k,q)
 const m=homeMaterial(low);truck.material=m;const built=k.build(m,false);built.name='Barn at night';root.add(built);bin.push(truck.geometry,built.geometry)
 root.traverse(x=>{if(x instanceof T.Mesh){x.castShadow=x.receiveShadow=true;x.frustumCulled=false}})
 // --- What lies under it all ---
 const under={value:new T.Vector4(99,99,1,0)},feet={value:[0,1,2,3].map(()=>V(99,99,0))},stones=setts(under,feet,few),floor=new T.Mesh(new T.PlaneGeometry(64,40,1,1).rotateX(-PI/2).translate(4,0,14),stones);floor.receiveShadow=true;floor.name='Setts';root.add(floor);bin.push(stones,floor.geometry)
 const sky=night(),dome=new T.Mesh(new T.SphereGeometry(52,40,24),sky.m);dome.position.set(2,-1,8);dome.frustumCulled=false;dome.castShadow=false;root.add(dome);bin.push(sky.m,dome.geometry)
 // --- The lamps that one sees ---
 const over=lantern();over.root.position.set(light.at[0],light.at[1]+.03,light.at[2]-.10);over.root.children[1].visible=false;over.root.scale.setScalar(1.35);over.root.traverse(x=>{x.castShadow=false});root.add(over.root)
 const amber=new T.MeshBasicMaterial({color:0xffffff}),pane=new T.BoxGeometry(.05,.11,.20);bin.push(amber,pane);amber.userData.emitter=true
 for(const s of [-1,1])for(const [x,y] of [[reach-.045,3.72],[reach+10.6,.95]]){const b=new T.Mesh(pane,amber);b.position.copy(inLorry(x,s*1.10,y));b.rotation.y=yaw;b.castShadow=false;root.add(b)}
 set.world.add(root)
 return {
  root,over,
  // How bright the blinkers are at a moment. Bulbs, so they come and go softly.
  blinks(t:number){const u=(t*1.42)%1,v=u<.5?1-Math.exp(-u*22):Math.exp(-(u-.5)*17);amber.color.setRGB(.10+7*v,.030+2.3*v,.002+.10*v);return v},
  // The sky goes with the eye, or the camera would see its far side cut off.
  step(t:number,eye?:T.Vector3){sky.m.uniforms.time.value=t;if(eye)dome.position.set(eye.x,-1,eye.z)},
  ground(h:Loose,m:T.Matrix4){const e=m.elements;under.value.set(e[12],e[14],e[0],-e[2]);h.feet.forEach((f,i)=>{const p=V().setFromMatrixPosition(f.matrix).applyMatrix4(m);feet.value[i].set(p.x,p.z,Math.exp(-max(0,p.y-ground(p.x,p.z))*22))})},
  show(on:boolean){root.visible=on},
  dispose(){set.world.remove(root);over.dispose();for(const b of bin)b.dispose()}
 }
}
// What stands about: a trough, bales under a sheet, a barrow that nobody put away.
function things(k:Craft,q:()=>number){
 const bale=(x:number,y:number,z:number,ry:number)=>k.in(x,y,z,()=>{k.box(M('reed',0x9c8748,{wear:.2}),0,.20,0,.92,.38,.46,{b:.035});for(const s of [-.24,.24])k.box(M('canvas',0x2f5f8a),s,.20,0,.012,.386,.468,{b:.03})},{ry})
 bale(3.35,0,.95,.04);bale(4.30,0,.92,-.05);bale(3.82,.38,.94,.02);bale(-2.75,0,.80,1.52)
 k.in(-3.7,0,1.2,()=>{k.box(M('stone',0x6b655a,{wear:.8}),0,.30,0,1.5,.60,.62,{b:.05});k.box(M('glaze',0x0c1012,{rough:.05}),0,.55,0,1.28,.012,.42)},{ry:.03})
 for(let i=0;i<60;i++){const a=q()*6.3,r=1.3*Math.sqrt(q());k.box(M('reed',0xb39a55,{wear:.1}),lorry.foot[0]-.4+1.5*r*cos(a),.012+.008*q(),lorry.foot[1]-.2+r*sin(a),.10+.12*q(),.005,.008,{ry:q()*6.3,b:0})}
 // The bracket that carries the lamp.
 k.rod(iron(0x23211f,{rough:.7}),[light.at[0],light.at[1]+.42,.14],[light.at[0],light.at[1]+.46,light.at[2]-.08],.016);k.rod(iron(0x23211f,{rough:.7}),[light.at[0],light.at[1]+.46,light.at[2]-.10],[light.at[0],light.at[1]+.16,light.at[2]-.10],.010);void painted;void glows
}
// Old setts, worn round, still wet from the evening. In the low places the water stands.
function setts(under:{value:T.Vector4},feet:{value:T.Vector3[]},few:boolean){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.5});m.name='Setts'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{under_:under,feet_:feet})
  s.vertexShader='varying vec3 at_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n at_=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader=`varying vec3 at_;uniform vec4 under_;uniform vec3 feet_[4];float wet_,pool_;
   float h2_(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float v2_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2_(i),h2_(i+vec2(1,0)),f.x),mix(h2_(i+vec2(0,1)),h2_(i+vec2(1,1)),f.x),f.y);}
   float f2_(vec2 p){return .5*v2_(p)+.28*v2_(p*2.1+3.7)+.22*v2_(p*4.3+9.1);}
   // Rows of stones, none as long as its neighbour. x is the height, y the number of the stone.
   vec2 sett_(vec2 p){p+=.035*(vec2(v2_(p*1.7),v2_(p*1.7+9.))-.5);float r=floor(p.y/.135),x=p.x/.175+h2_(vec2(r,3.))*7.+.35*v2_(vec2(p.x*3.,r));vec2 c=vec2(floor(x),r),f=vec2(fract(x),fract(p.y/.135));
    vec2 e=min(f,1.-f)*vec2(.175,.135);float d=min(e.x,e.y),round_=d-.018*exp(-max(e.x,e.y)*42.);return vec2(smoothstep(.002,.036,round_)*(.72+.5*h2_(c+.5)),h2_(c));}
  `+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 q_=mat2(.83,.557,-.557,.83)*at_.xz;float see_=length(cameraPosition-at_),fine_=1.-smoothstep(7.,19.,see_);vec2 s_=sett_(q_);
   float low_=f2_(at_.xz*vec2(.33,.42)+vec2(2.3,7.7)),grit_=v2_(q_*170.),big_=f2_(q_*1.3);pool_=smoothstep(.55,.60,low_-.035*s_.x*fine_);wet_=max(pool_,smoothstep(.30,.56,low_));
   vec3 stone_=mix(vec3(.105,.100,.096),vec3(.200,.182,.160),s_.y)*(.62+.6*grit_)*(.75+.5*big_),joint_=vec3(.048,.041,.030)*(.7+.6*grit_);
   diffuseColor.rgb=mix(joint_,stone_,mix(.72,smoothstep(.05,.35,s_.x),fine_));
   // Moss and what the wheels have left, straw from the last week in the joints.
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.034,.046,.016),smoothstep(.56,.75,f2_(q_*.8+4.))*.55*(1.-smoothstep(.1,.5,s_.x)*fine_));
   diffuseColor.rgb*=mix(1.,.40,wet_)*mix(1.,.45,pool_);
   vec2 w_=mat2(under_.z,under_.w,-under_.w,under_.z)*(at_.xz-under_.xy);float foot_=0.,belly_=exp(-dot(w_*vec2(.80,1.75),w_*vec2(.80,1.75)));
   for(int i=0;i<4;i++){vec2 d=(at_.xz-feet_[i].xy)*10.;foot_=max(foot_,exp(-dot(d,d))*feet_[i].z);}
   diffuseColor.rgb*=(1.-.35*belly_)*(1.-.62*foot_);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.70,.34,wet_)+.16*(grit_-.5),.055,pool_);roughnessFactor=max(roughnessFactor,.05+.10*smoothstep(4.,20.,see_));')
   .replace('#include <normal_fragment_maps>',`{
    float e_=.006;vec2 g_=vec2(sett_(q_+vec2(e_,0.)).x-s_.x,sett_(q_+vec2(0.,e_)).x-s_.x)/e_*.0125*(1.-.94*pool_)*mix(.25,1.,fine_);g_+=(vec2(v2_(q_*96.+5.),v2_(q_*96.+17.))-.5)*.28*(1.-pool_)*fine_;
    vec2 back_=vec2(.83*g_.x+.557*g_.y,-.557*g_.x+.83*g_.y);vec3 n_=normalize(vec3(-back_.x,1.,-back_.y));normal=normalize((viewMatrix*vec4(n_,0.)).xyz);
   }`)
   // What the water shows: the pale sky, and low over the ground the black of the wood.
   .replace('#include <opaque_fragment>',`{vec3 E_=normalize(at_-cameraPosition),R_=reflect(E_,vec3(0.,1.,0.));float f_=.03+.97*pow(1.-clamp(-E_.y,0.,1.),5.);vec3 up_=mix(vec3(.004,.006,.010),mix(vec3(.030,.040,.066),vec3(.012,.018,.036),smoothstep(.1,.7,R_.y)),smoothstep(.10,.17,R_.y+.03*v2_(at_.xz*.8)));
    // The gable with its lamp, the dark door in it, and the light that falls out of the lorry.
    R_=normalize(R_+vec3(sin(at_.x*23.+at_.z*9.),0.,cos(at_.z*27.-at_.x*7.))*.012*(1.-.5*pool_)+(1.-pool_)*vec3(v2_(q_*31.)-.5,0.,v2_(q_*31.+7.)-.5)*.10);
    if(R_.z<-.001){float t=-at_.z/R_.z;vec2 h=vec2(at_.x+R_.x*t,R_.y*t);float wall_=smoothstep(-4.35,-4.25,h.x)*smoothstep(5.35,5.25,h.x)*smoothstep(.1,-.1,h.y-3.1-5.3*(1.-abs(h.x-.5)/4.8)),door_=step(abs(h.x),1.72)*step(h.y,3.2);vec2 l_=h-LAMP.xy;
     up_=mix(up_,vec3(.115,.078,.040)*1.5/(1.+.30*dot(l_,l_))*(1.-.96*door_)+vec3(.004),wall_);}
    {vec3 l_=LAMP-at_;float near_=length(cross(l_,R_)),on_=step(0.,dot(l_,R_));up_+=on_*vec3(3.2,2.0,.95)*(exp(-near_*near_*46.)+.05*exp(-near_*near_*3.));}
    {vec2 n=vec2(GOES),e=FOOT-n*OPEN;float k=dot(R_.xz,n);if(k<-.001){float t=dot(e-at_.xz,n)/k;vec2 h=at_.xz+R_.xz*t-e;float side_=dot(h,vec2(n.y,-n.x)),y=R_.y*t;if(t>0.)up_=mix(up_,mix(vec3(.10,.088,.070),vec3(.030,.026,.020),smoothstep(3.6,1.1,y)),step(abs(side_),1.25)*step(1.05,y)*step(y,3.95));}}
    outgoingLight+=up_*f_*mix(.30*wet_*s_.x,1.6,pool_);}
   #include <opaque_fragment>`)
 }
 const f2=(...n:number[])=>n.map(x=>x.toFixed(4)).join();(m as T.MeshStandardMaterial&{defines:Record<string,string>}).defines={STANDARD:'',LAMP:`vec3(${f2(...light.at)})`,GOES:f2(...lorry.goes),FOOT:`vec2(${f2(...lorry.foot)})`,OPEN:reach.toFixed(3)};
 m.customProgramCacheKey=()=>'yard-setts-3'+Number(few);return m
}
// Clouds with a moon somewhere behind them, a few stars, and the wood as a black line.
function night(){
 const m=new T.ShaderMaterial({name:'Night over the yard',side:T.BackSide,depthWrite:false,uniforms:{time:{value:0}},vertexShader:'varying vec3 d_;void main(){d_=(modelMatrix*vec4(position,0.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d_;uniform float time;
   float h_(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1,0)),f.x),mix(h_(i+vec2(0,1)),h_(i+vec2(1,1)),f.x),f.y);}
   float f_(vec2 p){return .5*n_(p)+.25*n_(p*2.03+7.)+.13*n_(p*4.1+3.)+.07*n_(p*8.3+1.)+.05*n_(p*17.1);}
   void main(){vec3 d=normalize(d_);float up=max(0.,d.y),a=atan(d.z,d.x);vec2 p=d.xz/(up+.22);
    float cloud=smoothstep(.38,.78,f_(p*1.25+vec2(time*.004,2.)));vec3 moon=normalize(vec3(.62,.50,-.60));float m=max(0.,dot(d,moon));
    vec3 c=mix(vec3(.0125,.0185,.036),vec3(.0045,.0075,.018),smoothstep(0.,.8,up));float star=step(.9968,h_(floor(d.xz/(up+.4)*170.)))*(1.-cloud)*smoothstep(.12,.4,up);
    c+=star*vec3(.05,.055,.07)*h_(floor(d.xz/(up+.4)*170.)+4.);c=mix(c,vec3(.021,.027,.044)*(.55+.9*f_(p*2.6+5.)),cloud*.85);c+=vec3(.55,.68,.95)*(.030*pow(m,9.)+.10*pow(m,70.))*(.4+.8*cloud);
    // The wood: crowns, and gaps between them.
    float tree=.085+.075*n_(vec2(a*5.,1.))+.055*n_(vec2(a*17.,4.))+.028*n_(vec2(a*61.,8.))+.012*n_(vec2(a*190.,2.));float in_=smoothstep(tree+.006,tree-.004,d.y);
    c=mix(c,vec3(.0030,.0042,.0070)+vec3(.006,.008,.013)*smoothstep(.10,.0,d.y),in_);gl_FragColor=vec4(c,1.);}`})
 return {m}
}
void hypot;void mix;void min;void ease

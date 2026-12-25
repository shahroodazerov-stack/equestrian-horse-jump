// Kentucky in the week of the great races: hot-air balloons over the horse farms. One is stood up in the meadow ahead of
// him, the burner roars into its mouth and lights it from within, it lifts off as he comes, and its shadow runs over the
// grass and over him. The others hang low over the trees in the haze, each in its own cloth, and go with the wind.
import * as T from 'three'
import {noiseShader} from '../../wild-ground'
import type {Relief} from '../../wild-relief'
import {cast,roster} from '../../crowd'
import {breath} from '../wind'
import {wayOf} from '../progress'
import {cue,type Moment,type Plan,type Stage} from './cue'

const {sin,cos,PI,min,max,hypot,sqrt}=Math,tau=2*PI,mix=(a:number,b:number,u:number)=>a+(b-a)*u,ease=(x:number)=>{const u=min(1,max(0,x));return u*u*(3-2*u)}
const begun=1690,pace=10,seen=[1700,2420] as const
// The meadow where the first one stands: metres of the course and to the left of it. When it is upright, when it leaves.
const pad={at:1902,off:-28},upright=1784,leaves=1808
type C=readonly [number,number,number]
// Dyes that have been in the sun for some summers.
const cream:C=[.43,.36,.25],navy:C=[.014,.028,.085],mustard:C=[.37,.185,.022],red:C=[.235,.014,.013],teal:C=[.010,.098,.105],wine:C=[.095,.008,.018],orange:C=[.37,.080,.010],green:C=[.012,.062,.026],sky:C=[.070,.165,.270],plum:C=[.062,.016,.070]
// Where he sees each: at which metre of the course, degrees to the right of his way, how far, how high the basket hangs.
// Then its cloth: 0 a spiral, 1 chevrons, 2 broad stripes, 3 plain with a band, 4 rings, 5 lozenges, 6 a sunburst from the crown.
export const fleet:readonly {m:number,right:number,far:number,high:number,size:number,cloth:number,dye:readonly [C,C,C]}[]=[
 {m:1800,right:15,far:240,high:27,size:1.0,cloth:1,dye:[navy,mustard,cream]},
 {m:1920,right:13,far:250,high:28,size:1.04,cloth:3,dye:[wine,wine,mustard]},{m:1935,right:-13,far:430,high:47,size:1.0,cloth:4,dye:[orange,cream,navy]},
 {m:2025,right:10,far:245,high:30,size:.98,cloth:0,dye:[teal,cream,navy]},{m:2060,right:15,far:440,high:49,size:1.04,cloth:3,dye:[cream,cream,red]},{m:2085,right:-12,far:760,high:86,size:1.05,cloth:2,dye:[plum,mustard,cream]},
 {m:2200,right:12,far:235,high:28,size:1.0,cloth:5,dye:[green,cream,mustard]},{m:2225,right:-12,far:430,high:47,size:1.02,cloth:6,dye:[sky,navy,cream]},{m:2250,right:17,far:900,high:104,size:1.0,cloth:0,dye:[red,mustard,cream]},
 {m:2345,right:-9,far:250,high:29,size:1.0,cloth:2,dye:[red,navy,cream]},{m:2375,right:11,far:480,high:53,size:1.0,cloth:1,dye:[wine,sky,cream]}
]
const hero={cloth:0,dye:[red,mustard,cream] as const,size:1.04}
export const timeOf=(t:number,way:{at:number})=>{const free=begun+pace*t,d=way.at-free;return free+60*Math.tanh(d/60)}
// Up high the wind is the wind of the land, near the ground there is little of it.
const wind=()=>{const b=breath.value;return [b.x,-b.y] as const}
export type Hung={x:number,y:number,v:number,burn:number,tilt:number,full:number,high:number}
export function heroAt(r:Relief,m:number):Hung{
 const p:[number,number,number]=[0,0,0];wayOf(r).point(pad.at,pad.off,p);const [wx,wv]=wind(),t=(m-leaves)/pace,rise=t<=0?0:t<3?.40*t*t:3.6+2.4*(t-3)+.035*(t-3)*(t-3),far=t<=0?0:.34*t*t/(1+.12*t)
 const up=ease((m-1712)/(upright-1712)),x=p[0]+wx*far,v=p[1]+wv*far
 // Long breaths with hardly a pause while it stands up and before it leaves, then short ones far apart. The sound of the burner follows them.
 const early=m<leaves+46,beat=((early?(m-1706)/pace/4.4:t*.21+.1)+100)%1,burn=early?ease((m-1706)/4)*mix(.10,mix(.7,1,ease((m-1716)/14)),ease(beat/.05)*ease((.76-beat)/.05)):ease((beat-.55)/.04)*ease((.93-beat)/.05)
 return {x,v,y:r.height(p[0],p[1])-.05+rise+(t>0?.25*sin(t*.7)*min(1,t/5):0),burn,tilt:1.16*(1-up)+.022*sin(m*.21)*up,full:mix(.62,1,ease((m-1712)/62)),high:rise}
}
const places=new WeakMap<Relief,{x:number,y:number,v:number}[]>()
export function fleetAt(r:Relief,i:number,m:number,out:Hung={x:0,y:0,v:0,burn:0,tilt:0,full:1,high:0}):Hung{
 let all=places.get(r);if(!all)places.set(r,all=fleet.map(o=>{const p:[number,number,number]=[0,0,0];wayOf(r).point(o.m,0,p);const a=p[2]-o.right*PI/180,x=p[0]+o.far*cos(a),v=p[1]+o.far*sin(a);return {x,v,y:r.height(p[0],p[1])+o.high}}))
 const o=fleet[i],at=all[i],[wx,wv]=wind(),s=(m-o.m)/pace,k=1.5+.006*o.high;out.x=at.x+wx*k*s;out.v=at.v+wv*k*s;out.y=at.y+1.6*sin(s*.09+i*2.1);out.high=o.high
 const beat=(s*.083+i*.37+100)%1;out.burn=ease(beat/.02)*ease((.17-beat)/.03);return out
}
// The outline of the cloth from the mouth to the crown: height over the floor of the basket, radius.
const profile:readonly (readonly [number,number])[]=[[4.3,1.75],[5.4,2.75],[7.4,4.45],[9.8,6.25],[12.2,7.75],[14.6,8.72],[16.8,9.0],[19.0,8.62],[21.0,7.55],[22.7,5.85],[23.9,3.75],[24.6,1.8],[24.8,.02]]
const curve=new T.CatmullRomCurve3(profile.map(([y,r])=>new T.Vector3(r,y,0)),false,'centripetal'),gores=24
type G={p:number[],n:number[],f:number[],i:number[]}
function body(sub:number,rings:number,fine:boolean){
 const g:G={p:[],n:[],f:[],i:[]},P=new T.Vector3(),D=new T.Vector3(),cols=gores*sub
 // Over the shoulders the rings lie closer.
 for(let j=0;j<=rings;j++){const t=j/rings;curve.getPointAt(t,P);curve.getTangentAt(t,D);for(let k=0;k<=cols;k++){const u=k/sub%1,w=2*u-1,a=k/cols*tau,b=1+(fine?.036:.02)*(sqrt(max(0,1-w*w))-.7)*min(1,(1-t)*6),R=P.x*b;g.p.push(R*cos(a),P.y,R*sin(a));g.n.push(D.y*cos(a),-D.x,D.y*sin(a));g.f.push(k/sub,t,0,0);if(j&&k){const c=g.p.length/3-1;g.i.push(c-cols-2,c-1,c-cols-1,c-cols-1,c-1,c)}}}
 const quad=(a:number[],b:number[],c:number[],d:number[],part:number)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=hypot(...n)||1,at=g.p.length/3;for(const q of [a,b,c,d]){g.p.push(...q);g.n.push(n[0]/l,n[1]/l,n[2]/l);g.f.push(0,0,part,0)}g.i.push(at,at+1,at+2,at,at+2,at+3)}
 // The scoop below the mouth, open to the wind.
 const n=fine?20:10;for(let k=0;k<n;k++){const a=k/n*tau,b=(k+1)/n*tau,q=(r:number,y:number,a:number)=>[r*cos(a),y,r*sin(a)],low=(a:number)=>3.05+.45*(.5+.5*cos(a));quad(q(1.42,low(a),a),q(1.75,4.32,a),q(1.75,4.32,b),q(1.42,low(b),b),1)}
 // A basket of willow: walls that lean out a little, a rim and foot of leather, the frame with its burners, and the wires.
 const box=(x:number,y0:number,y1:number,z:number,part:number,k=1)=>{const c=[[1,1],[-1,1],[-1,-1],[1,-1]];for(let i=0;i<4;i++){const [a,b]=c[i],[d,e]=c[(i+1)%4];quad([d*x,y0,e*z],[a*x,y0,b*z],[a*x*k,y1,b*z*k],[d*x*k,y1,e*z*k],part)}quad([-x*k,y1,z*k],[x*k,y1,z*k],[x*k,y1,-z*k],[-x*k,y1,-z*k],part)}
 box(.78,.03,1.10,.60,2,1.05);box(.86,1.08,1.20,.67,3);box(.82,0,.13,.64,3)
 if(fine){for(const [a,b] of [[1,1],[-1,1],[-1,-1],[1,-1]]){quad([a*.76,1.2,b*.58-.025],[a*.76,1.2,b*.58+.025],[a*.55,2.35,b*.42+.025],[a*.55,2.35,b*.42-.025],3);quad([a*.76-.025,1.2,b*.58],[a*.76+.025,1.2,b*.58],[a*.55+.025,2.35,b*.42],[a*.55-.025,2.35,b*.42],3)}
  box(.60,2.33,2.40,.05,4);box(.05,2.33,2.40,.46,4);for(const s of [-1,1]){const at=g.p.length/3;box(.12,2.36,2.80,.12,4);for(let k=at;k<g.p.length/3;k++)g.p[3*k]+=s*.24}
  // Two people stand in it: the pilot with a hand at the burner, the guest waves. A line for those on the ground hangs down.
  const blob=(x:number,y:number,z:number,a:number,b:number,c:number,part:number)=>{const at=g.p.length/3;for(let j=0;j<=6;j++)for(let k=0;k<=9;k++){const q=j/6*PI,w=k/9*tau,n=[sin(q)*cos(w),cos(q),sin(q)*sin(w)],l=hypot(n[0]/a,n[1]/b,n[2]/c)||1;g.p.push(x+a*n[0],y+b*n[1],z+c*n[2]);g.n.push(n[0]/a/l,n[1]/b/l,n[2]/c/l);g.f.push(0,0,part,0);if(j&&k){const i=at+j*10+k;g.i.push(i-11,i-10,i,i-11,i,i-1)}}}
  const limb=(a:readonly number[],b:readonly number[],ra:number,rb:number,part:number)=>{const at=g.p.length/3,d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),e=new T.Vector3(1,.01,.2).cross(d).normalize(),f=new T.Vector3().crossVectors(d,e);for(let k=0;k<=5;k++){const w=k/5*tau,n=e.clone().multiplyScalar(cos(w)).addScaledVector(f,sin(w));for(const [p,r] of [[a,ra],[b,rb]] as const){g.p.push(p[0]+n.x*r,p[1]+n.y*r,p[2]+n.z*r);g.n.push(n.x,n.y,n.z);g.f.push(0,0,part,0)}if(k){const i=at+2*k;g.i.push(i-2,i,i+1,i-2,i+1,i-1)}}}
  for(const [x,z,h,c] of [[-.32,.10,.05,5],[.38,-.18,0,6]] as const){blob(x,1.28+h,z,.19,.36,.13,c);blob(x,1.79+h,z,.088,.135,.105,7);limb([x,1.50+h,z],[x,1.72+h,z],.055,.045,7)}
  limb([-.42,1.50,.06],[-.36,1.86,.0],.055,.045,5);limb([-.36,1.86,0],[-.12,2.30,0],.045,.03,7);limb([-.24,1.50,.14],[-.18,1.22,.36],.055,.04,5)
  limb([.52,1.44,-.2],[.74,1.60,-.30],.052,.044,6);limb([.74,1.60,-.30],[.78,1.92,-.34],.042,.034,7);limb([.25,1.44,-.2],[.20,1.18,-.44],.052,.04,6)
  limb([.80,1.02,.45],[.90,-1.6,.55],.011,.011,4);limb([.90,-1.6,.55],[1.05,-5.2,.35],.011,.011,4)
  for(let k=0;k<12;k++){const a=(k+.5)/12*tau,x=1.76*cos(a),z=1.76*sin(a),s=.016,[u,w]=[cos(a)>0?.55:-.55,sin(a)>0?.42:-.42];quad([u-s,2.38,w],[u+s,2.38,w],[x+s,4.34,z],[x-s,4.34,z],4);quad([u,2.38,w-s],[u,2.38,w+s],[x,4.34,z+s],[x,4.34,z-s],4)}}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(g.p,3));o.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));o.setAttribute('face',new T.Float32BufferAttribute(g.f,4));o.setIndex(g.i);return o
}
// fold: how far it leans, how full it is, how hard the burner blows, its luck. Whatever comes to lie on the grass is spread there.
const shape=`attribute vec4 face,fold;uniform float clock;
 vec3 leaning(vec3 p){float c=cos(fold.x),s=sin(fold.x);return vec3(c*p.x+s*p.y,-s*p.x+c*p.y,p.z);}
 vec3 swollen(vec3 p){if(face.z<1.5){float sl=1.-fold.y,k=fold.w*40.;p.xz*=1.-.34*sl*smoothstep(0.,.3,face.y)+.006*sin(p.y*.8-clock*1.3+k)+sl*.16*sin(face.x*1.05+p.y*.55+clock*.9)*sin(p.y*.9-clock*2.1+face.x*.4);p.y-=sl*2.2*face.y;
   float near_=1.-smoothstep(.0,.16,face.y);p.xz*=1.+near_*(1.-step(.5,face.z))*(.030*sin(face.x*6.2832)+.022*sin(clock*5.+face.x*1.9));}
  p=leaning(p);if(fold.x>.05&&p.y<.30){float d=.30-p.y;p.y=.30-.22*(1.-exp(-d));p.z*=1.+.035*min(d,6.);}return p;}\n`
function cloth(clock:T.IUniform<number>){
 const m=new T.MeshStandardMaterial({name:'Balloon cloth',roughness:.62,side:T.DoubleSide})
 m.onBeforeCompile=s=>{s.uniforms.clock=clock
  s.vertexShader=shape+'attribute vec4 one_,two_,three_;varying vec4 face_,fold_,dye1_,dye2_,dye3_;varying vec3 body_,round_,down_;\n'+s.vertexShader
   .replace('#include <beginnormal_vertex>','vec3 objectNormal=leaning(normal);')
   .replace('#include <begin_vertex>',`vec3 transformed=swollen(position);face_=face;fold_=fold;dye1_=one_;dye2_=two_;dye3_=three_;body_=position;{float a=face.x/${gores}.*6.283185;mat3 to_=mat3(modelViewMatrix)*mat3(instanceMatrix);round_=normalize(to_*leaning(vec3(-sin(a),0.,cos(a))));down_=normalize(to_*leaning(vec3(0.,1.,0.)));}`)
  s.fragmentShader=`varying vec4 face_,fold_,dye1_,dye2_,dye3_;varying vec3 body_,round_,down_;float tape_=0.,cloth_=0.;${noiseShader}
   // How much of a line lies in this pixel.
   float line_(float x,float w){float d=min(fract(x),1.-fract(x)),f=fwidth(x)*.75+1e-5;return smoothstep(w+f,max(0.,w-f),d)*min(1.,w*2.4/f);}\n`+s.fragmentShader
   .replace('#include <map_fragment>',`{float part=floor(face_.z+.5),g=face_.x,t=face_.y;vec3 c;
    if(part<.5){cloth_=1.;float gi=floor(g),k=dye1_.w,rows=floor(t*20.);
     if(k<.5){float q=mod(gi+rows,8.);c=q<4.?dye1_.rgb:dye2_.rgb;if(q>3.5&&q<4.5||q>7.5)c=q<5.?dye3_.rgb:dye1_.rgb;}
     else if(k<1.5){float q=mod(rows+abs(mod(gi,6.)-3.)+20.,6.);c=q<3.?dye1_.rgb:q<5.?dye2_.rgb:dye3_.rgb;}
     else if(k<2.5){float q=mod(gi,6.);c=q<3.?dye1_.rgb:dye2_.rgb;if(abs(rows-11.)<1.5)c=dye3_.rgb;}
     else if(k<3.5){c=dye1_.rgb;if(rows>9.5&&rows<11.5)c=dye3_.rgb;if(rows>18.)c=dye3_.rgb;}
     else if(k<4.5){float q=mod(rows,6.);c=q<2.?dye1_.rgb:q<4.?dye2_.rgb:dye3_.rgb;}
     else if(k<5.5){float q=mod(floor(gi*.5)+floor(rows*.5),2.);c=q<.5?dye1_.rgb:dye2_.rgb;if(rows<3.||rows>17.)c=dye3_.rgb;}
     else{float q=mod(gi,4.);c=t>.52+.20*step(1.5,q)?dye1_.rgb:t>.46+.20*step(1.5,q)?dye3_.rgb:dye2_.rgb;}
     // No panel was in the sun as long as its neighbour. Dust and grass at the mouth, and tapes and seams of double cloth.
     c*=.90+.17*fract(sin(gi*12.9+rows*78.2+fold_.w*9.)*4375.5);c=mix(c,vec3(dot(c,vec3(.3,.55,.15))),.08+.10*t);c*=mix(.80,1.,smoothstep(0.,.10,t));
     tape_=max(line_(g,.018),.55*line_(t*20.,.022));c*=1.-.34*tape_;}
    else if(part<1.5){cloth_=1.;float q=atan(body_.z,body_.x)*1.9099,y=(body_.y-3.)/1.32;c=mix(dye1_.rgb*.62,vec3(.035,.032,.03),.42)*(.78+.34*noise(vec2(q*4.,y*2.6)));tape_=max(line_(q,.022),smoothstep(.93,.97,y));c*=1.-.4*tape_;}
    else if(part<2.5){vec2 q=vec2((abs(body_.x)>abs(body_.z)*1.28?body_.z:body_.x)*15.,body_.y*24.);float w=.5+.5*sin(q.x*3.1416+3.1416*floor(q.y)),f=smoothstep(.9,.25,fwidth(q.y));c=vec3(.300,.172,.076)*mix(.75,.42+.75*w*sin(3.1416*fract(q.y)),f)*(.82+.3*noise(q*.35));
     // Corners bound in suede, two broad weaves round it, and it is darker where hands and grass were.
     float edge_=max(smoothstep(.49,.52,abs(body_.z))*step(.755,abs(body_.x)),smoothstep(.665,.695,abs(body_.x))*step(.595,abs(body_.z)));c=mix(c,vec3(.060,.030,.015),edge_);
     float weave=max(smoothstep(.05,.03,abs(body_.y-.42)),smoothstep(.05,.03,abs(body_.y-.80)));c=mix(c,vec3(.13,.066,.026),weave*(1.-edge_));c*=mix(.62,1.,smoothstep(.12,.45,body_.y));}
    else if(part<3.5)c=vec3(.052,.026,.014);else if(part<4.5)c=vec3(.16,.165,.17);else if(part<5.5)c=vec3(.028,.045,.09);else if(part<6.5)c=vec3(.33,.05,.035);else c=body_.y>1.83?vec3(.05,.032,.02):vec3(.36,.21,.145);
    diffuseColor.rgb=c;}`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    if(cloth_>.5&&face_.z<.5){float w=2.*fract(face_.x)-1.,side_=gl_FrontFacing?1.:-1.,t=face_.y,sl=1.-fold_.y,e=length(vViewPosition),fine=smoothstep(260.,60.,e);
     // It bulges between the tapes, is gathered at the mouth, and hangs in folds while it is not full.
     vec3 push_=round_*.34*w/sqrt(max(.18,1.-w*w));float a=face_.x*2.1+t*3.,b=noise(vec2(face_.x*1.7,t*16.))-.5;
     push_+=fine*(round_*(.34*sin(face_.x*18.85+4.*b)*smoothstep(.26,.0,t)+.20*b*(1.-abs(w)))+down_*.22*(noise(vec2(face_.x*2.6+7.,t*34.))-.5)*(.5+smoothstep(.75,1.,abs(w))));
     push_+=sl*2.6*(round_*(noise(vec2(face_.x*.55+3.,t*7.-clock_*.5))-.5)+down_*(noise(vec2(face_.x*.7+13.,t*9.+clock_*.4))-.5));
     normal=normalize(normal+side_*push_);}`)
   .replace('#include <aomap_fragment>',`if(cloth_>.5){
     #if NUM_DIR_LIGHTS>0
     // The sun comes in on the other side and shines out here through a second skin.
     {float through=max(0.,-dot(normal,directionalLights[0].direction));vec3 dye=diffuseColor.rgb;reflectedLight.directDiffuse+=directionalLights[0].color*(.30*through+.035)*pow(dye,vec3(1.12))*(1.-.55*tape_)*(face_.z<.5?1.:.4);}
     #endif
     // And the flame from within: brightest over the mouth.
     float up_=max(0.,body_.y-5.5);// Each panel stands a little fuller in its middle, and the cloth lets the light through unevenly.
     float w_=2.*fract(face_.x)-1.,h_=2.*fract(face_.y*20.)-1.,puff=face_.z<.5?(1.-.26*w_*w_*w_*w_-.12*w_*w_)*(1.-.10*h_*h_)*(.86+.28*noise(vec2(face_.x*2.3,face_.y*47.)))*(gl_FrontFacing?1.:1.7):gl_FrontFacing?.30:1.1;
     reflectedLight.directDiffuse+=puff*fold_.z*vec3(4.6,2.2,.70)*(diffuseColor.rgb*.8+.010)*exp(-up_*up_*.024)*(1.-.5*tape_)*(.93+.07*sin(clock_*31.+fold_.w*9.));}
    // It lights those who stand under it, the frame and the rim.
    else reflectedLight.directDiffuse+=fold_.z*vec3(3.4,1.5,.42)*diffuseColor.rgb*smoothstep(-.2,2.6,body_.y)*(.35+.65*max(0.,normalize(vec3(0.,2.9,0.)-body_).y));`)
   .replace('void main() {','uniform float clock;\n#define clock_ clock\nvoid main() {')}
 m.customProgramCacheKey=()=>'balloon-cloth'
 const shade=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});shade.onBeforeCompile=s=>{s.uniforms.clock=clock;s.vertexShader=shape+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=swollen(position);')};shade.customProgramCacheKey=()=>'balloon-shade'
 return {m,shade}
}
// The flame: blue at the jets, a white core, orange tongues that tear off.
function flame(most:number,clock:T.IUniform<number>){
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));g.setIndex([0,1,2,1,3,2])
 const foot=new T.InstancedBufferAttribute(new Float32Array(4*most),4),axis=new T.InstancedBufferAttribute(new Float32Array(4*most),4);foot.setUsage(T.DynamicDrawUsage);axis.setUsage(T.DynamicDrawUsage);g.setAttribute('foot',foot);g.setAttribute('axis',axis)
 const m=new T.ShaderMaterial({name:'Burner',transparent:true,depthWrite:false,side:T.DoubleSide,fog:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock},
  vertexShader:`attribute vec4 foot,axis;varying vec3 p_;varying float fog_;uniform float fogDensity;
   void main(){vec3 at=foot.xyz+axis.xyz*position.y*foot.w,e=normalize(cameraPosition-at),side=normalize(cross(axis.xyz,e));at+=side*position.x*foot.w*.36;p_=vec3(position.x*2.,position.y,axis.w);vec4 v=viewMatrix*vec4(at,1.);gl_Position=projectionMatrix*v;fog_=exp(-fogDensity*fogDensity*v.z*v.z);}`,
  fragmentShader:`varying vec3 p_;varying float fog_;uniform float clock;${noiseShader}
   void main(){float y=p_.y,s=fract(p_.z)*37.,n=noise(vec2(p_.x*2.2+s,y*3.4-clock*7.5))*.6+noise(vec2(p_.x*4.9-s,y*7.7-clock*13.))*.4,x=p_.x+(n-.5)*.55*y,w=.20+.72*pow(y,.55)*(1.-y*y)+.05,d=1.-abs(x)/w;d*=1.-smoothstep(.55,1.,y+.55*(n-.5));if(d<=0.)discard;
    float core=smoothstep(.25,.95,d)*(1.-y);vec3 c=mix(vec3(2.6,.62,.075),vec3(5.2,2.6,.75),core)*smoothstep(0.,.5,d);c=mix(c,vec3(.12,.30,1.2)*d,smoothstep(.16,.02,y));gl_FragColor=vec4(c*fog_*min(1.,p_.z<0.?0.:1.),1.);
   #include <colorspace_fragment>
   }`});m.userData.emitter=true
 const o=new T.Mesh(g,m);o.name='Burners';o.frustumCulled=false;o.renderOrder=4;let n=0
 return {mesh:o,begin(){n=0},put(x:number,y:number,z:number,long:number,a:readonly number[],luck:number){foot.setXYZW(n,x,y,z,long);axis.setXYZW(n++,a[0],a[1],a[2],luck)},end(){g.instanceCount=n;o.visible=n>0;foot.needsUpdate=axis.needsUpdate=true}}
}
function raise({root,r,way,clock,low}:Stage):Moment{
 const since=cue(begun,pace),group=new T.Group();group.name='Balloons over the farms';root.add(group)
 const {m:mat,shade}=cloth(clock),N=low?6:fleet.length,make=(g:T.BufferGeometry,n:number,name:string)=>{for(const k of ['fold','one_','two_','three_']){const a=new T.InstancedBufferAttribute(new Float32Array(4*n),4);if(k==='fold')a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a)}const o=new T.InstancedMesh(g,mat,n);o.name=name;o.frustumCulled=false;o.receiveShadow=false;o.castShadow=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(o);return o}
 const first=make(body(low?1:4,low?10:22,true),1,'Balloon in the meadow'),rest=make(body(low?1:2,low?9:15,false),N,'Balloons');first.castShadow=!low;first.customDepthMaterial=shade
 const list=low?[0,1,3,4,6,9]:fleet.map((_,i)=>i),dye=(o:T.InstancedMesh,i:number,d:{cloth:number,dye:readonly [C,C,C]})=>{(['one_','two_','three_'] as const).forEach((n,k)=>(o.geometry.attributes[n] as T.InstancedBufferAttribute).setXYZW(i,...d.dye[k],k?0:d.cloth))}
 dye(first,0,hero as unknown as typeof fleet[number]);list.forEach((k,i)=>dye(rest,i,fleet[k]))
 const fire=flame(N+3,clock);group.add(fire.mesh)
 // Those who hold it: at the ropes, one by the basket, and a few who came to look.
 const home=heroAt(r,1700),[wx,wv]=wind(),lean=Math.atan2(-wv,wx),X=home.x,Z=-home.v
 for(const [a,d,k] of [[.75,4.6,0],[-.75,4.9,3],[2.6,3.4,7],[-2.5,3.8,5],[3.0,12,1],[2.75,13.2,8],[2.9,13.6,12]] as const){const b=lean+a,x=X+d*cos(b),z=Z+d*sin(b);roster.push({x,y:r.height(x,-z),z,yaw:Math.atan2(X-x,Z-z),size:.96+.02*(k%4),phase:k*1.3,shade:1,stand:true,who:cast.country[k%12],dyed:true})}
 const M=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0),S=new T.Vector3(),P=new T.Vector3(),hung:Hung={x:0,y:0,v:0,burn:0,tilt:0,full:1,high:0};let m=0,open=false,warm=3
 const moment:Moment={name:'balloons',from:seen[0],to:seen[1],at:new T.Vector3(home.x,home.y+4,-home.v),level:0,
  step(t,s){open=way.at>seen[0]&&way.at<seen[1];m=timeOf(since(t,way),way);if(!open){moment.level=moment.pulse=0;return}const h=heroAt(r,m);moment.pulse=h.burn;moment.at.set(h.x,h.y+4,-h.v);const d=hypot(h.x-s[1],h.v-s[2],h.y-r.height(s[1],s[2]));moment.level=min(1,(.25+.75*h.burn)*min(1,70/max(70,d))*ease((420-d)/200))},
  roam(eye){
   if(warm>0)warm--;group.visible=open||warm>0;if(!group.visible)return
   fire.begin();const put=(o:T.InstancedMesh,i:number,h:Hung,size:number,turn:number,luck:number)=>{
    M.compose(P.set(h.x,h.y,-h.v),Q.setFromAxisAngle(Y,turn),S.setScalar(size));o.setMatrixAt(i,M);(o.geometry.attributes.fold as T.InstancedBufferAttribute).setXYZW(i,h.tilt,h.full,h.burn,luck)
    if(h.burn>.03||warm>0){const a=[sin(h.tilt)*cos(turn),cos(h.tilt),-sin(h.tilt)*sin(turn)],y=2.78*size;fire.put(h.x+a[0]*y,h.y+a[1]*y,-h.v+a[2]*y,size*(1.2+2.6*h.burn)*(.94+.06*sin(clock.value*23+luck*9)),a,luck+.01)}}
   const h=heroAt(r,m);put(first,0,h,hero.size,-lean,.31);list.forEach((k,i)=>{const f=fleetAt(r,k,m,hung);put(rest,i,f,fleet[k].size,k*1.7+.02*m/pace,.13+k*.071)})
   // Left behind, it is out of his sight and no longer drawn.
   first.visible=warm>0||hypot(h.x-eye.x,h.v+eye.z)<420
   fire.end();for(const o of [first,rest]){o.instanceMatrix.needsUpdate=true;o.geometry.attributes.fold.needsUpdate=true}
  }}
 group.visible=false;return moment
}
export const balloons:Plan={
 claim(r,keep){
  // The meadow, the air through which it rises, and the view of it from the ride.
  const way=wayOf(r),p:[number,number,number]=[0,0,0],e:[number,number,number]=[0,0,0];way.point(pad.at,pad.off,p);const [wx,wv]=wind();keep.push({x:p[0],v:p[1],r:17});for(const d of [9,18,27])keep.push({x:p[0]+wx*d,v:p[1]+wv*d,r:14})
  for(let m=1748;m<1890;m+=9){way.point(m,0,e);const dx=p[0]-e[0],dv=p[1]-e[1],l=hypot(dx,dv);for(let d=14;d<l-14;d+=8)keep.push({x:e[0]+dx/l*d,v:e[1]+dv/l*d,r:4.5})}
 },
 raise
}

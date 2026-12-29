// A hoof stands in the ground and not on it. Between the lens and the lowest
// centimetres of a hoof there is grass, and sand closes over the edge of a hoof
// that carries weight. So the shader of the horse leaves out what a blade or the
// sand would cover, and the ground behind it shows through in its own colour.
// The dark line at the foot of it belongs to web/light/contact.ts.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {standOn} from '../wild-relief'
import {wet} from '../impacts'

const {sin,cos,min,max}=Math
const ease=(a:number,b:number,x:number)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// One for each foot: where its sole stands, the height of the ground there, and
// how much of its weight it carries. There is one horse, so all materials share them.
export const soles={
 soleAt:{value:Array.from({length:4},()=>new T.Vector4(0,-99,0,0))},
 // How the sole leans: how much it rises for each metre to x and to z, and how high its middle is. A hoof that rolls over its toe still
 // stands, and its heel is already in the air. web/light/contact.ts reads it off the drawn hoof.
 soleLean:{value:Array.from({length:4},()=>new T.Vector3())},
 // How tall the grass is, how high the sand comes, in metres. Nought where there is none.
 soleIn:{value:new T.Vector2()},
 // Which way his shadow falls on the level ground, as long as one where one sun makes it. Nought under many lamps.
 soleSun:{value:new T.Vector2()}
}
// Metres. The ring is mown to about four centimetres and gives way under the hoof.
export const covers={ring:.050,land:.042,sand:.030} as const
export function footIn(c:Course){
 const sand=!!c.circuit?.sand||c.mode===1
 soles.soleIn.value.set(sand?0:c.mode===2?covers.land:covers.ring,sand?covers.sand:0)
}
// Where the feet stand follows from the state of the ride alone, so the same
// blades stand before the same hoof in a replay.
export function treadAt(c:Course,s:Float32Array){
 const dx=sin(s[3]),dz=cos(s[3]),x=s[1],z=-s[2]
 soles.soleAt.value.forEach((o,i)=>{
  const a=s[48+4*i],b=s[50+4*i],u=x+dx*a+dz*b,w=z-dz*a+dx*b,y=c.mode===2?standOn(c,u,-w):0
  if(wet(c,u,-w)){o.set(u,-99,w,0);return}
  o.set(u,y,w,1-ease(.004,.035,s[33]+s[49+4*i]-y))
 })
}
export const noFeet=()=>{for(const o of soles.soleAt.value)o.set(0,-99,0,0);for(const o of soles.soleLean.value)o.set(0,0,0)}

// Two rows of blades, pointed and leaning, in the plane that faces the lens. The
// nearer row is taller and thinner. `u` runs to the right in metres from the sole.
export const coverShader=`
 uniform vec4 soleAt[4];uniform vec2 soleIn;
 float soleHash(float n){return fract(sin(n*91.345+3.7)*47453.5453);}
 float soleBlades(float u,float y,float tall,float seed){
  // Down at the roots they stand so close that nothing shows between them.
  float hit=step(y,tall*(.17+.16*soleHash(floor(u/.0041)+seed*3.)));
  for(int k=0;k<2;k++){
   float w=k==0?.0068:.0046,top=k==0?tall:tall*.66,at=u/w+seed*7.+31.*float(k),i0=floor(at);
   for(int j=-2;j<=2;j++){
    float i=i0+float(j),h=soleHash(i+seed*17.),q=soleHash(i*1.7+seed*5.+9.),high=top*(.48+.62*h);
    if(y>=high)continue;
    float t=y/high,lean=(q-.5)*1.15,x=(at-i-.5-(soleHash(i*2.3+4.)-.5)*.7)*w-lean*y*(.45+.75*t);
    hit=max(hit,step(abs(x),w*(k==0?.36:.62)*sqrt(1.-t)));
   }
  }
  return hit;
 }
 // The foot that this point belongs to.
 vec4 soleNear(vec3 p,out float seed){
  vec4 o=soleAt[0];float l=9.;seed=0.;
  for(int i=0;i<4;i++){vec2 d=p.xz-soleAt[i].xz;float m=dot(d,d);if(m<l){l=m;o=soleAt[i];seed=float(i)+1.;}}
  return o;
 }
 // 1 where grass or sand stands before this point of the hoof.
 float soleHidden(vec3 p){
  float seed;vec4 o=soleNear(p,seed);float y=p.y-o.y;
  if(y>.070||y<-.05||o.y<-50.)return 0.;
  vec3 e=cameraPosition-p;float flat_=max(length(e.xz),1e-3),rise=e.y/flat_;if(rise<=0.)return 0.;
  vec2 right=vec2(-e.z,e.x)/flat_;float u=dot(p.xz-o.xz,right);
  if(soleIn.x>0.)return soleBlades(u,max(0.,y+.012*rise),soleIn.x,seed);
  // Sand closes round the hoof as the weight comes on, in a crumbling edge.
  float crumb=soleHash(floor(u/.0032)+seed*13.),lump=.5+.27*sin(u*61.+seed*2.1)+.23*sin(u*137.+seed*4.7);
  return step(y+.006*rise,soleIn.y*o.w*(.45+.62*lump)+.0045*(crumb-.35)*o.w);
 }`
const done=new WeakSet<T.Material>()
export function footed(m:T.Material){
 if(done.has(m)||!(m instanceof T.MeshStandardMaterial))return
 done.add(m)
 const compile=m.onBeforeCompile,key=m.customProgramCacheKey,id=key.call(m)
 m.customProgramCacheKey=()=>id+'-footed'
 m.onBeforeCompile=(shader,r)=>{
  compile.call(m,shader,r);Object.assign(shader.uniforms,soles)
  const f=shader.fragmentShader,end=f.includes('vec3 totalDiffuse =')?'vec3 totalDiffuse =':'vec3 outgoingLight ='
  if(!f.includes(end)||!/void main\(\)\s*\{/.test(f))return
  shader.fragmentShader=coverShader+'\n'+f.replace(/void main\(\)\s*\{/,all=>all+`
   vec3 soleHere=cameraPosition-vViewPosition*mat3(viewMatrix);if(soleHidden(soleHere)>.5)discard;
  `).replace(end,`{
   // Down between the blades, or against the sand, it gets little of the sky.
   float n_;vec4 o_=soleNear(soleHere,n_);float y_=soleHere.y-o_.y,k_=mix(1.,smoothstep(soleIn.x>0.?.006:-.004,soleIn.x>0.?.080:.065,y_),step(-50.,o_.y)*(soleIn.x>0.?.90:.85*o_.w));
   reflectedLight.indirectDiffuse*=k_;reflectedLight.indirectSpecular*=k_*k_;reflectedLight.directDiffuse*=mix(1.,k_,.75);reflectedLight.directSpecular*=k_;}
  `+end)
 }
 m.needsUpdate=true
}

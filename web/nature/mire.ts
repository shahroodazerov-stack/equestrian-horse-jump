// The bare soil of a path. The layer `trail` of wild/ground is not a flat picture of earth: tools/assets/mud.py has let
// horses go over it, and its fourth channel is the height that they left, 9 cm from the bottom of the deepest hole to
// the highest rim. Near the lens the eye looks into the holes: down the ray until it meets earth, or the water that
// stands there level, and from that place towards the sun for the shade of the rim. In the rain the deepest holes fill
// first, and where the ground lies low they run together.
import {layer} from '../wild-lands'
const n=(v:number)=>v.toFixed(4)
// size: metres of the tile. mean: the height that is level. wild: the landscape knows how wet it is (track.ts).
export const mireShader=(size:number,wild:boolean,low:boolean)=>`
 const float tall_=.09,flat_h=.502;float mud_=.5,pond_=0.,wade_=0.,brim_=0.,shut_=1.,hold_=1.,soaked_=0.;vec2 drops_=vec2(0.);
 float earth_(vec2 q,vec2 px,vec2 py){return (textureGrad(sheet,vec3(q/${n(size)},${layer.trail}.),px/${n(size)},py/${n(size)}).a-flat_h)*tall_*hold_;}
 void mire(float own,vec2 q,vec2 uv,vec2 px,vec2 py,float depth,float d,vec3 at,vec3 sun,vec3 tint){
  if(own<.01)return;
  float level=-1.;
  ${wild?`{vec4 lie=texture2D(lieMap,uv);soaked_=goingAt(lie,weather.x,weather.y).z;float low_=noise(q*.31+12.)*.6+noise(q*.83+4.)*.4;
   if(weather.x>.02&&depth<0.)level=mix(-.044,-.014,smoothstep(.30,1.,soaked_))+.055*(low_-.45)*soaked_-lie.y;}`:''}
  // On dry days the ground is hard and a hoof goes in half as far.
  hold_=mix(.55,1.,smoothstep(.10,.60,soaked_));vec2 m=q;
  ${low?'':`float near_=1.-smoothstep(10.,17.,d);
  if(near_>.01&&depth<0.){
   vec3 e=at-cameraPosition;vec2 go=e.xz/max(.22*length(e),-e.y)*near_;float z=.040*hold_,dz=z/4.,over=0.,h=0.,was=0.;
   for(int i=0;i<9;i++){h=max(earth_(q-go*z,px,py),level);if(h>=z)break;was=z-h;z-=dz;}
   if(h>z)z+=dz*(h-z)/max(1e-5,h-z+was);m=q-go*z;
   vec2 L=normalize(sun.xz);float up=sun.y/max(.05,length(sun.xz));
   for(int i=0;i<4;i++){float t=.010+.012*float(i)+.011*float(i*i);over=max(over,earth_(m+L*t,px,py)-z-t*up);}
   shut_=1.-.86*near_*smoothstep(0.,.006,over);
  }`}
  vec2 before=sumN;lay(own,${layer.trail},m,px,py,tint,1.);sumN=before+(sumN-before)*hold_;mud_=high_;
  float foot=max(length(px),length(py)),soft=.0010+.020*smoothstep(.006,.05,foot);wade_=level-(mud_-flat_h)*tall_*hold_;pond_=smoothstep(-soft,.0012+soft,wade_);
  // Just above the water the earth is soaked through: a dark, glossy brim.
  brim_=smoothstep(-.013,-.001,wade_)*(1.-pond_)*(1.-smoothstep(.01,.04,foot));wade_=max(0.,wade_);
${wild&&!low?`  // Rings where drops fall into it.
  if(weather.z>.01&&pond_>.02&&d<22.)for(int k=0;k<2;k++){float s=k==0?6.1:9.7;vec2 p=q*s+float(k)*3.7,c=floor(p);float h=windHash(ivec2(c)+ivec2(k*57,11)),b=clock*(1.7+.9*h)+h*17.,n=floor(b),a=b-n;ivec2 e=ivec2(c)+ivec2(int(n)*7,int(n)*13+k*101);
   if(windHash(e)>weather.z*1.3)continue;vec2 o=p-c-.5-.42*(vec2(windHash(e+31),windHash(e+77))-.5);float r=length(o),w=r-.40*a;drops_+=o/(r+.02)*sin(w*40.)*exp(-w*w*210.)*(1.-a)*smoothstep(.5,.36,r)*smoothstep(.03,.012,foot);}
`:''} }
`

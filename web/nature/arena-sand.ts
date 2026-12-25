// The sand of a ring: quartz with textile fibre, laid by a harrow with a roller
// and ridden on since the morning.
//
// Two scales. `layout` is one small sheet for the whole ring: which way the
// harrow drove, where it is damp and where horses go. Around the lens lies a
// second, much finer sheet, one centimetre to a texel, that holds the real
// height of the sand: soft ridges of the comb, clods and every single print.
// The card draws it from the lists below and only draws what has come into view
// or what a hoof has just touched. The shader of the floor then reads slope,
// hollow and shade from it. Performance goes without that sheet.
import * as T from 'three'
import {rand} from '../mesh'
import {noise} from '../weather'
import {harrow,sandTraffic} from '../harrow'
import {canterTracks,priorStrides} from '../divots'
import {courtTraffic,previousTests} from '../court-bed'
import type {Course} from '../../content/courses'
import type {Ground} from '../physics/ground'
import {holeShader,readHole,trail} from './holes'

export type Sheets={albedo:T.Texture,ridden:T.Texture}
// What web/ring-soil.ts knows about the ring.
export type Bed={width:number,length:number,mid:number,base:[number,number,number],colour:[number,number,number],sun?:T.Vector3,lamps?:boolean}

// One print, in metres on the floor (x to the right, z towards the entrance).
// (fx,fz) is the way the horse goes. depth 0 a graze .. 1 a landing on deep sand,
// shear: how many metres the foot slid, landing: the sand goes forward.
export type Press=(x:number,z:number,fx:number,fz:number,depth:number,shear:number,landing:boolean)=>void

const texels=2048,texel=.01,span=texels*texel,block=64,live=texels-128,brim=16
export const window_={span,half:live*texel/2}

// ---- the ring as a whole
// Red: metres that the comb is pushed aside. Green: damp. Blue: how much it is
// ridden on. Alpha: where take-off and landing churn it up.
export function layout(c:Course,bed:Bed){
 const step=.5,w=Math.round(bed.width/step)+1,h=Math.round(bed.length/step)+1
 const site=c.circuit?.site??0,court=c.mode===1,seed=site*113+5077,field=noise(seed),rake=harrow(site)
 const used=court?courtTraffic():sandTraffic(c)
 const out=new Uint16Array(w*h*4),half=T.DataUtils.toHalfFloat,gates=court?[]:c.g.filter(g=>g.k)
 for(let j=0,n=0;j<h;j++){
  const z=j*step-bed.length/2+bed.mid
  for(let i=0;i<w;i++){
   const x=i*step-bed.width/2
   // The tractor steers around each fence and drifts a little on the long lines.
   let aside=.55*field(x*.035+3,z*.035)+.22*field(x*.11,z*.11+9)
   for(const g of gates){
    const dx=x-g.p[0]-g.d[0]*g.l*.5,dz=z+g.p[1]+g.d[1]*g.l*.5,r2=(dx*dx+dz*dz)/27
    if(r2<5)aside-=.62*(dx*rake.x+dz*rake.z)*Math.exp(-r2)
   }
   const damp=.5+(rake.damp-.42)*.5+1.0*field(x*.10+31,z*.10)+.62*field(x*.31,z*.31+17)+.26*field(x*.9+5,z*.9)
   const wear=court?used.wear(x,z-bed.mid):used.wear(x,z)
   const churn=Math.max(0,Math.min(1,(wear-.60)/.34))
   out[n++]=half(aside);out[n++]=half(Math.max(0,Math.min(1,damp)));out[n++]=half(wear);out[n++]=half(churn*churn*(3-2*churn))
  }
 }
 const map=new T.DataTexture(out,w,h,T.RGBAFormat,T.HalfFloatType)
 map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;map.name='Layout of the sand'
 return map
}
// Before a round everyone goes once or twice around: loose loops past the
// fences, a circle here and there, and nobody rides into the corners.
function warmUp(c:Course,seed:number,press:Press){
 const r=rand(seed^70771),fences=c.g.filter(g=>g.k)
 for(let horse=0;horse<30;horse++){
  let x=(r()-.5)*60,z=(r()-.5)*88,a=r()*6.283,bend=0,left=95+90*r(),gait=r()
  const step=gait<.4?.86:.78,out=horse<20?.06+.24*r():.34+.4*r()
  for(let k=0;left>0;k++){
   // Steer gently, and turn away from the rail in time.
   bend+=(r()-.5)*.030-bend*.05
   const dx=Math.sin(a),dz=-Math.cos(a),u=x+dx*9,v=z+dz*9,rx=Math.max(0,Math.abs(u)-35),rz=Math.max(0,Math.abs(v)-50)
   if(rx+rz>0){const to=Math.atan2(-x,z),d=Math.atan2(Math.sin(to-a),Math.cos(to-a));bend+=Math.sign(d)*.018*Math.min(4,rx+rz)}
   bend=Math.max(-.16,Math.min(.16,bend));a+=bend*step;x+=dx*step;z+=dz*step;left-=step
   if(fences.some(g=>Math.hypot(x-g.p[0]-g.d[0]*g.l*.5,z+g.p[1]+g.d[1]*g.l*.5)<g.w*.5+.7))continue
   const side=(k&1?1:-1)*(.10+.05*r()),yaw=a+(r()-.5)*.35
   press(x-dz*side+(r()-.5)*.16,z+dx*side+(r()-.5)*.16,Math.sin(yaw),-Math.cos(yaw),out*(.5+.6*r()),.01+.03*r(),r()<.3)
  }
 }
}
// Everybody who rode here since the drag. The same lines as in the painted ring
// map, so that the darker sand of a print lies in the print.
// As many prints as the bed has room for. The strides at the fences come last: with too little room they are the ones missing.
export const most=32000
export function earlier(c:Course,press:Press){
 const site=c.circuit?.site??0,seed=21337+211*site
 if(c.mode===1){previousTests((x,z,fx,fz,landing,depth,drag)=>press(x,z-30,fx,fz,depth*.9,drag,landing));return}
 const r=rand(seed+5)
 canterTracks(c,seed+977,(x,z,fx,fz,landing,depth,drag)=>press(x,z,fx,fz,depth*(.35+.35*r()),drag*.6,landing))
 canterTracks(c,seed,(x,z,fx,fz,landing,depth,drag)=>press(x,z,fx,fz,depth*(.55+.5*r()),drag*.7,landing))
 warmUp(c,seed,press)
 priorStrides(c,seed,(x,z,fx,fz,landing,depth,drag)=>press(x,z,fx,fz,.22+.78*depth,drag*.8,landing))
}

// ---- noise for all passes. Small whole numbers in, so that no card disagrees.
const grain=`
 float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
 // A clod in some cells of a grid: a lump with a flat foot, never two alike.
 float clod(vec2 p,float share){
  vec2 c=floor(p),f=p-c;float a=hash(c+7.3);if(a>share)return 0.;
  vec2 d=f-(.34+.32*vec2(hash(c+1.7),hash(c+4.1)));float t=6.283*hash(c+9.9);
  d=vec2(d.x*cos(t)+d.y*sin(t),d.y*cos(t)-d.x*sin(t));d.y*=1.+.8*hash(c+2.2);
  float r=.13+.19*hash(c+5.5);d+=.10*(vec2(vn(p*3.1),vn(p*3.1+31.))-.5);
  float k=1.-dot(d,d)/(r*r);return k>0.?r*sqrt(k)*.85:0.;}
`
const quad=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));return g}
const flat='varying vec2 to;void main(){to=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}'
const raw=(m:T.ShaderMaterialParameters)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,...m})

// Grains, crumbs of a few millimetres and shreds of felt, a tile of one metre.
// Red and green: slope. Blue: light and dark of the grains. Alpha: felt.
const fine=`
 varying vec2 to;
 float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float vt(vec2 p,float n){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec2 a=mod(i,n),b=mod(i+1.,n);return mix(mix(hash(a),hash(vec2(b.x,a.y)),f.x),mix(hash(vec2(a.x,b.y)),hash(b),f.x),f.y);}
 float crumb(vec2 p,float n,float share){float m=0.;vec2 c0=floor(p);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=c0+vec2(i,j),k=mod(c,n);if(hash(k+3.7)>share)continue;
   vec2 d=p-c-vec2(hash(k+1.1),hash(k+8.3));d+=.16*(vec2(vt(p*3.,n*3.),vt(p*3.+19.,n*3.))-.5);float r=.16+.30*hash(k+5.9),q=1.-dot(d,d)/(r*r);if(q>0.)m=max(m,r*sqrt(q));}
  return m;}
 float height(vec2 p){
  float damp=vt(p*5.,5.);
  return .022*crumb(p*27.,27.,.07+.10*damp)+.0155*crumb(p*59.,59.,.20+.35*damp)+.0092*crumb(p*117.,117.,.45+.4*damp)+.0045*crumb(p*229.,229.,.8)
   +.0060*(vt(p*13.,13.)-.5)+.0036*(vt(p*43.,43.)-.5)+.0024*(vt(p*131.,131.)-.5)+.0014*(vt(p*307.,307.)-.5);}
 // A shred: a short bent hair of felt, two to four centimetres long.
 float felt(vec2 p,float n,float share){float m=0.;vec2 c0=floor(p);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=c0+vec2(i,j),k=mod(c,n);if(hash(k+13.7)>share)continue;
   vec2 d=p-c-vec2(hash(k+2.1),hash(k+6.3));float t=6.283*hash(k+4.4);d=vec2(d.x*cos(t)+d.y*sin(t),d.y*cos(t)-d.x*sin(t));
   float l=.16+.34*hash(k+7.7);d.y-=(hash(k+9.1)-.5)*1.6*d.x*d.x/l;
   m=max(m,(1.-smoothstep(.010,.034,abs(d.y)))*(1.-smoothstep(l*.8,l,abs(d.x)))*(.45+.55*hash(k+3.3)));}
  return m;}
 void main(){
  float e=1./1024.,h=height(to),dx=height(to+vec2(e,0.))-height(to-vec2(e,0.)),dz=height(to+vec2(0.,e))-height(to-vec2(0.,e));
  vec2 s=vec2(dx,dz)/(2.*e);
  float wide=(height(to+.007)+height(to-.007)+height(to+vec2(.007,-.007))+height(to+vec2(-.007,.007)))*.25;
  float g=hash(floor(to*1024.)),own=.5+.26*(vt(to*331.,331.)-.5)+.34*(g-.5)+95.*(h-wide);
  float f=max(felt(to*14.,14.,.34),felt(to*23.+.37,23.,.22));
  gl_FragColor=vec4(clamp(s*.5+.5,0.,1.),clamp(own,0.,1.),f);
 }`

// The height of the sand before anybody rode there since the drag. Red: metres.
// Green: damp sand that has been turned up.
const trodden=`
 // Older prints, half closed by the wind and by the next horse: cups the size of
 // a hoof with a crumbling edge, wherever anybody went.
 float cups(vec2 p,float size,float share){
  vec2 q=p/size,c0=floor(q);float m=0.;q+=(vec2(vn(p*21.),vn(p*21.+5.))-.5)*.26+(vec2(vn(p*52.),vn(p*52.+5.))-.5)*.12;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=c0+vec2(i,j);float a=hash(c+12.7);if(a>share)continue;
   vec2 d=q-c-vec2(hash(c+3.1),hash(c+8.7));float t=6.283*hash(c+5.3),deep=.35+.65*hash(c+2.9);d=vec2(d.x*cos(t)+d.y*sin(t),(d.y*cos(t)-d.x*sin(t))*1.28);
   float r=length(d)/(.30+.16*hash(c+6.6)),bowl=1.-smoothstep(.35,1.15,r),l=(r-1.25)/.25;
   m=mix(m,0.,(1.-smoothstep(1.,1.4,r))*.7)+deep*(-bowl*(.72+.30*d.x)+.42*exp(-l*l)*step(r,2.)*(.3+1.1*vn(p*26.+c)));}
  return m*size;}
`
const plain=(rake:ReturnType<typeof harrow>,bed:Bed,court:boolean)=>`
 uniform vec2 corner;uniform float even;uniform sampler2D sandLay;varying vec2 to;${grain}${trodden}
 void main(){
  vec2 p=corner+to*${span.toFixed(3)};
  vec4 lay=texture2D(sandLay,vec2(p.x/${bed.width.toFixed(1)},(p.y-(${bed.mid.toFixed(1)}))/${bed.length.toFixed(1)})+.5);
  lay=mix(lay,vec4(0.,.5,.42,0.),even);
  float n1=vn(p*.9),n2=vn(p*2.7+9.),n3=vn(p*7.3+3.),n4=vn(p*17.+5.),n5=vn(p*39.+11.);
  // Nobody drives the harrow for every horse: most of the ring has been crossed since.
  float used=clamp(.34+lay.b*.95+.5*(n2-.5)*lay.b+.62*(vn(p*.31+60.)-.45)+.26*(n1-.5),0.,1.);
  vec2 way=vec2(${rake.x.toFixed(6)},${rake.z.toFixed(6)});float s=dot(p,way)+lay.r,along=way.y*p.x-way.x*p.y;
  ${court?'':`// The last two rounds go along the rail.
  vec2 k=abs(p)-vec2(${(bed.width/2-11).toFixed(1)},${(bed.length/2-11).toFixed(1)});float rail=11.-length(max(k,0.))-min(max(k.x,k.y),0.);
  if(rail<${(rake.width*2).toFixed(2)}+.35*(n2-.5)){s=rail;along=abs(p.x)>${(bed.width/2-11).toFixed(1)}?p.y:p.x;}`}
  s+=.05*(n1-.5)+.022*(n3-.5)+.012*(n4-.5);
  float tooth=s*${(1/rake.spacing).toFixed(4)},ti=floor(tooth+.5),tf=tooth-ti;
  // Some teeth dig, some only scratch, and here and there the roller closed them all.
  float own=.25+.95*vn(vec2(ti*7.3,along*.9))*vn(vec2(ti*3.1+40.,along*4.3)+.5)*1.6;
  float held=smoothstep(.36,.66,vn(p*.45+40.)*.6+vn(p*1.7+21.)*.4)*(1.-smoothstep(.10,.55,used+.4*(n3-.5)));
  float h=.0062*(.5+.5*cos(6.2832*tf))*own*(.05+.95*held)*(1.-smoothstep(.20,.60,used));
  // Between two passes a low, crumbling bank stays behind.
  float f=fract(s/${rake.width.toFixed(3)}),edge=min(f,1.-f)*${rake.width.toFixed(3)},bank=exp(-edge*edge*160.)*(1.-.8*used);
  h+=.012*bank*(.2+n3)*n2;
  float lump=smoothstep(.25,.8,vn(p*5.1+70.)*.6+vn(p*11.3+80.)*.4);
  h+=.018*(n1-.5)+.020*(n2-.5)+(.010+.034*used)*(n3-.5)+(.008+.026*used)*(n4-.5)+(.004+.011*used)*(n5-.5)+(.006+.022*used)*(lump-.5);
  float busy=smoothstep(.22,.72,used+.55*(vn(p*1.15+90.)-.5)+.25*(vn(p*3.3+95.)-.5));
  h+=cups(p,.215,.10+.70*busy)*(.012+.085*busy)+cups(vec2(.6*p.x-.8*p.y,.8*p.x+.6*p.y),.141,.06+.60*busy)*(.012+.075*busy);
  // Clods, loose where horses go and along the banks.
  float loose=.03+.10*n2*n1+.30*used*n3*2.+.30*bank;
  h+=clod(p*13.+3.,loose*.55-.03)*.050+clod(vec2(.8*p.x-.6*p.y,.6*p.x+.8*p.y)*26.,loose)*.030+clod(vec2(.35*p.x+.94*p.y,.94*p.x-.35*p.y)*51.,loose+.1)*.0135;
  h-=.022*lay.a;
  gl_FragColor=vec4(h,used*.35*n3+.3*lay.a*n4,0.,1.);
 }`

// One print over whatever lay there. A hoof closes older marks under it, pushes
// a bowl that is deepest at the toe, a rim that breaks into clods, and throws.
const printVertex=`
 attribute vec4 place,how,real,pull;uniform vec2 corner;varying vec2 at;flat varying vec4 own,real_,pull_;
 void main(){at=vec2(position.x>0.?.30:-.52,position.y*.27);own=how;real_=real;pull_=pull;
  vec2 p=place.xy+place.zw*at.x+vec2(-place.w,place.z)*at.y;
  gl_Position=vec4((p-corner)*${(2/span).toFixed(8)}-1.,0.,1.);}`
// A hole that the physics has pressed: as deep, as long and as far open as it says.
// The noise only breaks its edge and strews what flew out of it.
const told=`
 void told(){
  float seed=own.w;vec2 o=vec2(seed*61.,seed*23.),w=at+(vec2(vn(at*23.+o),vn(at*23.+o+7.))-.5)*.022+(vec2(vn(at*67.+o),vn(at*67.+o+3.))-.5)*.010;
  vec4 k=holeAt(w,own.x,own.y,real_,pull_);float cut=k.y,r=k.z,much=smoothstep(.004,.030,real_.x);
  float h=(k.x+(vn(at*83.+o)-.5)*.0034+(vn(at*31.+o)-.5)*.0040)*cut;
  float rim=k.w*(.35+1.35*vn(at*29.+o+11.));h+=rim*(1.-cut);
  // What flew out lies in a fan behind the toe, the rest crumbles from the edge.
  float t=-at.x,fly=clamp(pull_.w*9.,0.,1.),fan=smoothstep(.05,.10,t)*(1.-smoothstep(.12,.48,t))*(1.-smoothstep(.55,1.,abs(at.y)/(.05+.40*t)))*fly;
  float near_=smoothstep(1.9,1.1,r)*(1.-cut);vec2 g=at+o;
  h+=(clod(g*31.,fan*.7+.35*near_*much)*.026+clod(g*57.+9.,fan*.9+.6*near_*much)*.013)*(.45+.75*much)*(1.-.75*cut);
  h+=clod(g*43.+3.,.30*cut)*.010*cut;
  float wet=clamp(cut*.95+near_*.6*much+fan*.4,0.,1.)*(.25+.75*much);
  if(cut+abs(h)*400.+wet<.01)discard;
  gl_FragColor=vec4(h,wet,0.,cut*.97);
 }`
const printFragment=`
 varying vec2 at;flat varying vec4 own,real_,pull_;${grain}${holeShader}${told}
 void main(){
  if(own.z>1.5){told();return;}
  float depth=own.x,shear=own.y,land=own.z,seed=own.w;vec2 o=vec2(seed*61.,seed*23.);
  vec2 w=at+(vec2(vn(at*19.+o),vn(at*19.+o+7.))-.5)*.034+(vec2(vn(at*61.+o),vn(at*61.+o+3.))-.5)*.013;
  // The foot slides: the bowl is drawn out behind it.
  float a=w.x<0.?-max(0.,-w.x-shear*smoothstep(0.,.05,-w.x)):w.x;
  vec2 u=vec2(a/(.070+.012*fract(seed*7.)),w.y/((.060+.012*fract(seed*13.))*(1.-.10*clamp(-w.x*9.,0.,1.))));
  float r=length(u),front=u.x/max(r,.2),press=.009+.044*depth;
  float bowl=1.-smoothstep(.42,1.20,r);
  float h=-press*bowl*mix(.52,1.,smoothstep(-.9,.8,u.x))*(.80+.42*vn(at*47.+o));
  // The wall of the hoof and the frog show for a while in deep, damp sand.
  h+=press*.16*smoothstep(.62,.2,length(vec2(u.x+.35,u.y*1.7)))*step(.35,fract(seed*17.));
  float side=mix(.5-.5*front,.5+.5*front,land*.75),lift=(r-1.30)/.27;
  float rim=exp(-lift*lift)*(.06+1.05*side)*(.2+1.5*vn(at*27.+o+11.))*smoothstep(.22,.62,vn(at*11.+o+23.)+.25*side);
  h+=press*.62*rim;
  // What it throws: a fan of crumbs behind, or in front of a braking foot.
  float t=mix(-at.x,at.x+.10,step(.5,land)*step(.4,fract(seed*5.))),fan=smoothstep(.05,.10,t)*(1.-smoothstep(.12,.46,t))*(1.-smoothstep(.55,1.,abs(at.y)/(.05+.40*t)));
  vec2 g=at+o;h+=(clod(g*31.,fan*.75*(.4+depth)+.4*rim*depth)*.028+clod(g*57.+9.,fan*(.5+depth)+.5*rim*depth)*.014)*(.5+.7*depth);
  float shut=1.-smoothstep(1.06,1.72,r);
  float wet=clamp(bowl*.95+rim*.55*side+fan*.35,0.,1.)*(.08+.92*depth);
  if(shut+abs(h)*400.+wet<.01)discard;
  gl_FragColor=vec4(h,wet,0.,shut*.94);
 }`
// Height into what the floor needs: slope, hollow, and the shade of the sun.
const settle=`
 uniform sampler2D raw_;uniform vec3 sun;varying vec2 to;
 float at(vec2 d){return texture2D(raw_,to+d*${(1/texels).toFixed(9)}).r;}
 void main(){
  vec4 me=texture2D(raw_,to);float h=me.r;
  float l=at(vec2(-1.,0.)),r=at(vec2(1.,0.)),d=at(vec2(0.,-1.)),u=at(vec2(0.,1.));
  vec2 s=vec2(r-l,u-d)/${(2*texel).toFixed(4)};
  float near=(l+r+d+u+at(vec2(2.,2.))+at(vec2(-2.,2.))+at(vec2(2.,-2.))+at(vec2(-2.,-2.)))*.125;
  float wide=(at(vec2(7.,0.))+at(vec2(-7.,0.))+at(vec2(0.,7.))+at(vec2(0.,-7.))+at(vec2(4.,4.))+at(vec2(-4.,4.))+at(vec2(4.,-4.))+at(vec2(-4.,-4.)))*.125;
  float far_=(at(vec2(17.,0.))+at(vec2(-17.,0.))+at(vec2(0.,17.))+at(vec2(0.,-17.))+at(vec2(11.,11.))+at(vec2(-11.,11.))+at(vec2(11.,-11.))+at(vec2(-11.,-11.)))*.125;
  float hollow=clamp(.80+27.*(h-near)+7.5*(h-wide)+2.6*(h-far_),.08,1.);hollow=min(hollow,.80+(hollow-.80)*.6);
  float dark=0.,rise=sun.y/length(sun.xz);vec2 way=normalize(sun.xz);
  for(int i=0;i<6;i++){float t=1.+float(i)*(1.+.42*float(i)),over=at(way*t)-h-rise*t*${texel.toFixed(3)};dark=max(dark,over/(.0016+t*${texel.toFixed(3)}*.10));}
  gl_FragColor=vec4(clamp(s*.42+.5,0.,1.),hollow*(1.-.20*clamp(me.g,0.,1.)),1.-clamp(dark,0.,1.));
 }`

// The same sand for the rest of the ring: a tile of ten metres cut out of the
// sheet, its edges laid over another piece of it.
const cut=`
 uniform sampler2D from;varying vec2 to;
 void main(){vec2 w=smoothstep(.36,.5,abs(to-.5));
  vec4 a=texture2D(from,to*.5),b=texture2D(from,vec2(fract(to.x+.5),to.y)*.5+vec2(.5,0.)),c=texture2D(from,vec2(to.x,fract(to.y+.5))*.5+vec2(0.,.5)),d=texture2D(from,fract(to+.5)*.5+.5);
  gl_FragColor=mix(mix(a,b,w.x),mix(c,d,w.x),w.y);}`

type Rect=[number,number,number,number] // whole texels of the world, x and z from .. to
// The fine sheet. It wraps around: a place in the ring always has the same
// texel, so a step forward only draws the strip that comes into view.
function closeUp(c:Course,bed:Bed,lay:T.Texture){
 const court=c.mode===1,rake=harrow(c.circuit?.site??0),room=court?14000:most
 const place=new T.InstancedBufferAttribute(new Float32Array(room*4),4),how=new T.InstancedBufferAttribute(new Float32Array(room*4),4)
 const real=new T.InstancedBufferAttribute(new Float32Array(room*4),4),pull=new T.InstancedBufferAttribute(new Float32Array(room*4),4),lists=[place,how,real,pull]
 for(const b of lists)b.setUsage(T.DynamicDrawUsage)
 let count=0
 const press:Press=(x,z,fx,fz,depth,shear,landing)=>{
  if(count>=room)return
  place.setXYZW(count,x,z,fx,fz);how.setXYZW(count,Math.min(1,depth),Math.min(.12,shear),landing?1:0,count*.61803%1);count++
 }
 earlier(c,press)
 const before=count
 const geo=new T.InstancedBufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));geo.setIndex([0,1,2,1,3,2])
 geo.setAttribute('place',place);geo.setAttribute('how',how);geo.setAttribute('real',real);geo.setAttribute('pull',pull)
 const corner={value:new T.Vector2()},even={value:0},sheet=(o:T.RenderTargetOptions,name:string)=>{const t=new T.WebGLRenderTarget(texels,texels,{depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,...o});t.texture.name=name;t.scissorTest=true;return t}
 const tall=sheet({type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter},'Height of the sand')
 const done=sheet({generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:8},'Relief of the sand')
 const tile=new T.WebGLRenderTarget(1024,1024,{depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:8});tile.texture.name='Grain of the sand'
 const wide=new T.WebGLRenderTarget(1024,1024,{depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:8});wide.texture.name='Trodden sand'
 const ground=new T.Mesh(quad(),raw({uniforms:{corner,even,sandLay:{value:lay}},vertexShader:flat,fragmentShader:plain(rake,bed,court)}))
 const prints=new T.Mesh(geo,raw({uniforms:{corner},vertexShader:printVertex,fragmentShader:printFragment,transparent:true,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}))
 const last=new T.Mesh(quad(),raw({uniforms:{raw_:{value:tall.texture},sun:{value:bed.sun?.clone()??new T.Vector3(0,1,0)}},vertexShader:flat,fragmentShader:settle}))
 const grains=new T.Mesh(quad(),raw({vertexShader:flat,fragmentShader:fine}))
 const piece_=new T.Mesh(quad(),raw({uniforms:{from:{value:done.texture}},vertexShader:flat,fragmentShader:cut}))
 const parts=[ground,prints,last,grains,piece_],eye=new T.Camera(),stage=parts.map(m=>{m.frustumCulled=false;const s=new T.Scene();s.add(m);return s})
 prints.renderOrder=1
 const lie=stage[0];lie.add(prints)
 let held:Rect|undefined,fresh:Rect[]=[],stale=true,started=false,drawn=0
 const area=new T.Vector4(0,0,0,0) // centre, half size, 1 when it is there
 function piece(r:T.WebGLRenderer,[a,b,c0,d]:Rect){
  // Cut where the sheet wraps.
  for(let j=Math.floor(b/texels);j*texels<d;j++)for(let i=Math.floor(a/texels);i*texels<c0;i++){
   const ox=i*texels,oz=j*texels,x0=Math.max(a,ox),x1=Math.min(c0,ox+texels),z0=Math.max(b,oz),z1=Math.min(d,oz+texels)
   if(x1<=x0||z1<=z0)continue
   corner.value.set(ox*texel,oz*texel)
   tall.scissor.set(x0-ox,z0-oz,x1-x0,z1-z0);r.setRenderTarget(tall);r.render(lie,eye)
  }
 }
 function finish(r:T.WebGLRenderer,[a,b,c0,d]:Rect,mips:boolean){
  done.texture.generateMipmaps=mips
  for(let j=Math.floor(b/texels);j*texels<d;j++)for(let i=Math.floor(a/texels);i*texels<c0;i++){
   const ox=i*texels,oz=j*texels,x0=Math.max(a,ox),x1=Math.min(c0,ox+texels),z0=Math.max(b,oz),z1=Math.min(d,oz+texels)
   if(x1<=x0||z1<=z0)continue
   done.scissor.set(x0-ox,z0-oz,x1-x0,z1-z0);r.setRenderTarget(done);r.render(stage[2],eye);drawn++
  }
 }
 const grow=([a,b,c0,d]:Rect,n:number):Rect=>[a-n,b-n,c0+n,d+n]
 let known:T.WebGLRenderer|undefined;const again=()=>{started=false;stale=true}
 const size=new T.Vector2(),info={x:0,z:0}
 // Where the lens looks at the sand from close by.
 function aim(lens:T.PerspectiveCamera){
  const e=lens.matrixWorld.elements,fx=-e[8],fy=-e[9],fz=-e[10],flatLen=Math.hypot(fx,fz)||1,zoom=1/Math.tan(lens.fov*Math.PI/360)*lens.zoom
  const hit=fy<-.02?e[13]*flatLen/-fy:60,far=Math.min(Math.max(window_.half-2.2,5.2*zoom),Math.max(hit,window_.half-2.2))
  info.x=e[12]+fx/flatLen*far;info.z=e[14]+fz/flatLen*far
 }
 function update(r:T.WebGLRenderer,lens:T.Camera){
  if(!(lens instanceof T.PerspectiveCamera))return
  // A card that was lost comes back empty.
  if(!known){known=r;r.domElement.addEventListener?.('webglcontextrestored',again)}
  const to=r.getRenderTarget();r.getDrawingBufferSize(size)
  // A small picture inside the picture lives with what is there.
  if(to&&to.width<size.x*.6&&held)return
  if(lens.matrixWorld.elements[13]<.05)return
  aim(lens)
  const cx=Math.round(info.x/texel/block)*block,cz=Math.round(info.z/texel/block)*block,half=live/2
  let next:Rect=[cx-half,cz-half,cx+half,cz+half]
  // Stay while the lens moves less than a metre and a half.
  if(held&&!stale&&Math.abs(held[0]-next[0])<block*2.5&&Math.abs(held[1]-next[1])<block*2.5)next=held
  const work:Rect[]=[]
  if(!held||stale||Math.abs(held[0]-next[0])>=live||Math.abs(held[1]-next[1])>=live)work.push(next)
  else if(next!==held){
   const [a,b,c0,d]=next,[p,q,s,t]=held
   if(a<p)work.push([a,b,p,d]);else if(c0>s)work.push([s,b,c0,d])
   const u=Math.max(a,p),v=Math.min(c0,s)
   if(b<q)work.push([u,b,v,q]);else if(d>t)work.push([u,t,v,d])
  }
  if(work.length===1&&work[0]===next)fresh=[]
  else for(const f of fresh){const g:Rect=[Math.max(f[0],next[0]),Math.max(f[1],next[1]),Math.min(f[2],next[2]),Math.min(f[3],next[3])];if(g[2]>g[0]&&g[3]>g[1])work.push(g)}
  fresh=[];stale=false;held=next
  area.set((next[0]+half)*texel,(next[1]+half)*texel,window_.half,1)
  if(!work.length&&started)return
  const clear=r.autoClear,shadows=r.shadowMap.autoUpdate,counts=r.info.autoReset,cube=r.getActiveCubeFace(),level=r.getActiveMipmapLevel()
  r.autoClear=false;r.shadowMap.autoUpdate=false;r.info.autoReset=false
  try{
   if(!started){started=true;r.setRenderTarget(tile);r.render(stage[3],eye)
    const all:Rect=[0,0,texels,texels];even.value=1;piece(r,all);finish(r,all,true);even.value=0;r.setRenderTarget(wide);r.render(stage[4],eye)}
   for(const w of work)piece(r,grow(w,brim))
   work.forEach((w,i)=>finish(r,w,i===work.length-1))
  }finally{r.autoClear=clear;r.shadowMap.autoUpdate=shadows;r.info.autoReset=counts;r.setRenderTarget(to,cube,level)}
 }
 geo.instanceCount=count
 // ---- the ride that is on. Slot `before` + k belongs to hole k of the physics.
 const hole=new Float32Array(16),touch=(x:number,z:number)=>{const i=Math.round(x/texel),j=Math.round(z/texel);fresh.push([i-56,j-56,i+56,j+56]);if(fresh.length>24)stale=true}
 const own=trail(room-before,{
  write(k,g,tick){
   const n=before+k,last=readHole(g,k,tick,hole)
   place.array.set(hole.subarray(0,4),4*n);how.array.set(hole.subarray(4,8),4*n);how.setW(n,(k*.61803+.13)%1);real.array.set(hole.subarray(8,12),4*n);pull.array.set(hole.subarray(12,16),4*n)
   for(const b of lists){b.addUpdateRange(n*4,4);b.needsUpdate=true}
   touch(hole[0],hole[1]);return last
  },
  drop(k){touch(place.getX(before+k),place.getY(before+k))},
  fresh(){if(count!==before)stale=true}
 })
 const follow=(g:Ground,tick:number)=>{if(own.follow(g,tick)){count=before+own.shown;geo.instanceCount=count}}
 return {relief:done.texture,follow,told:false,grain:tile.texture,wide:wide.texture,area,update,get drawn(){return drawn},get count(){return count},
  press(...a:Parameters<Press>){
   const n=count;press(...a);if(n===count)return
   geo.instanceCount=count;for(const b of [place,how]){b.addUpdateRange(n*4,4);b.needsUpdate=true}
   const x=Math.round(a[0]/texel),z=Math.round(a[1]/texel);fresh.push([x-56,z-56,x+56,z+56])
   if(fresh.length>24)stale=true
  },
  clear(){own.clear();if(count!==before){count=before;geo.instanceCount=count;stale=true}},
  dispose(){known?.domElement.removeEventListener?.('webglcontextrestored',again);for(const m of parts){m.geometry.dispose();(m.material as T.Material).dispose()}tall.dispose();done.dispose();tile.dispose();wide.dispose()}
 }
}
export type Sand={press:Press,follow(ground:Ground,tick:number):void,told:boolean,readonly count:number,clear():void,area:T.Vector4,update(r:T.WebGLRenderer,lens:T.Camera):void,dispose():void}
const beds=new WeakMap<T.Material,Sand>()
export const sandOf=(m:T.Material)=>beds.get(m)
const courses=new WeakMap<T.Material,Course>()
export const layFor=(m:T.Material,c:Course)=>{courses.set(m,c)}

// ---- the floor itself
export function arenaSand(mat:T.MeshStandardMaterial|T.MeshLambertMaterial,g:Bed,{albedo,ridden}:Sheets){
 const course=courses.get(mat);if(!course)return false
 mat.normalMap=null;mat.bumpMap=null
 const standard=mat instanceof T.MeshStandardMaterial
 if(standard){mat.roughness=1;mat.metalness=0}
 const lay=layout(course,g),rake=harrow(course.circuit?.site??0),court=course.mode===1,near=standard?closeUp(course,g,lay):undefined
 if(near)beds.set(mat,near)
 mat.addEventListener('dispose',()=>{lay.dispose();near?.dispose()})
 const mean=[.3403,.265,.1567],n=(v:number,d=3)=>v.toFixed(d)
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{groundColour:{value:albedo},sandLay:{value:lay},sandBase:{value:new T.Vector3(...g.base)},groundTint:{value:new T.Vector3(...g.colour.map((v,i)=>v/g.base[i]))},
   ...(near?{sandNear:{value:near.relief},sandGrain:{value:near.grain},sandWide:{value:near.wide},sandArea:{value:near.area}}:{ridden:{value:ridden}})})
  shader.vertexShader='varying vec2 groundAt;varying float groundLift;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n groundAt=(modelMatrix*vec4(transformed,1.)).xz;groundLift=transformed.y;')
  shader.fragmentShader=`
   varying vec2 groundAt;varying float groundLift;
   uniform sampler2D groundColour,sandLay,${near?'sandNear,sandGrain,sandWide':'ridden'};${near?'uniform vec4 sandArea;':''}
   uniform vec3 groundTint,sandBase;
   vec2 groundSlope;float groundCavity,sheen_=0.,sandShade=1.,sandWin=0.;
   float groundHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float groundNoise(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(groundHash(i),groundHash(i+vec2(1.,0.)),f.x),mix(groundHash(i+vec2(0.,1.)),groundHash(i+1.),f.x),f.y);}
  `+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 q=groundAt;float reach=length(vViewPosition),px=sqrt(length(dFdx(q))*length(dFdy(q)));
   vec4 lay=texture2D(sandLay,vec2(q.x/${n(g.width,1)},(q.y-(${n(g.mid,1)}))/${n(g.length,1)})+.5);
   float patchy=groundNoise(q*.9)*.55+groundNoise(q*2.9+7.)*.45;
   float worn=smoothstep(.06,.80,lay.b+.42*(patchy-.5)*(.25+lay.b));
   ${near?`// Beside the lens the marks are real ones. Then the painted ones step back.
   vec2 off=abs(q-sandArea.xy);sandWin=sandArea.w*(1.-smoothstep(sandArea.z-2.,sandArea.z-.4,max(off.x,off.y)));
   vec3 ring=texture2D(map,vMapUv,1.1+2.4*sandWin).rgb;`:'vec3 ring=texture2D(map,vMapUv,1.1).rgb;'}
   groundSlope=vec2(0.);groundCavity=.86;float felt=0.,grainy=.5;
   ${near?`
   if(sandWin>0.){
    vec4 f=texture2D(sandNear,q*${n(1/span,7)});
    groundSlope=(f.xy-.5)*2.381*sandWin;groundCavity=mix(groundCavity,f.z,sandWin);sandShade=mix(1.,f.w,sandWin);
   }
   if(sandWin<1.){
    // Two turned pieces of trodden sand trade places every few metres.
    float swap=smoothstep(.42,.58,groundNoise(q*.23+11.)*.7+groundNoise(q*.9+2.)*.3),far=(1.-sandWin)*(.45+.55*smoothstep(.0,.35,lay.b));vec4 f=vec4(.5,.5,.8,1.);
    vec2 at1=q*${n(1/10.24,6)},at2=vec2(.2588*q.x-.9659*q.y,.9659*q.x+.2588*q.y)*${n(1/11.9,6)}+.41;
    if(swap<1.)f=texture2D(sandWide,at1);if(swap>0.){vec4 b=texture2D(sandWide,at2);b.xy-=.5;b.xy=vec2(.2588*b.x+.9659*b.y,.2588*b.y-.9659*b.x)+.5;f=mix(f,b,swap);}
    groundSlope+=(f.xy-.5)*2.381*far;groundCavity=mix(groundCavity,f.z,far);sandShade*=mix(1.,f.w,far);
   }
   if(px<.02){
    // Two turned reads of the grain, so that no tile shows.
    vec2 q2=vec2(.8193*q.x-.5734*q.y,.5734*q.x+.8193*q.y)*.731+.37;
    vec4 f1=texture2D(sandGrain,q),f2=texture2D(sandGrain,q2);
    float pick=smoothstep(.30,.70,groundNoise(q*1.9+3.)),close=1.-smoothstep(.006,.02,px);
    vec2 s1=(f1.xy-.5)*2.,s2=(f2.xy-.5)*2.;s2=vec2(.8193*s2.x+.5734*s2.y,.8193*s2.y-.5734*s2.x);
    groundSlope+=mix(s1,s2,pick)*close*(1.0+.5*worn);grainy=mix(.5,mix(f1.z,f2.z,pick),close);felt=max(f1.w*(1.-pick),f2.w*pick)*close;
   }`:`
   if(worn>0.){vec4 f=texture2D(ridden,vec2(q.x,-q.y)*.25);groundSlope=vec2(1.-f.x*2.,f.y*2.-1.)*worn;groundCavity=mix(groundCavity,f.z,worn);}
   {float fresh=smoothstep(.0004,.004,abs(groundLift));groundSlope*=1.-.7*fresh;groundCavity=mix(groundCavity,.97,fresh);}`}
   // The photograph gives the single grains, the ring its colour.
   vec3 photo=texture2D(groundColour,q*.62).rgb,broad=texture2D(groundColour,vec2(.8*q.x+.6*q.y,.8*q.y-.6*q.x)*.137).rgb;
   float speck=dot(photo,vec3(.3,.6,.1))/${n(mean[0]*.3+mean[1]*.6+mean[2]*.1,4)},cloud_=dot(broad,vec3(.3,.6,.1))/${n(mean[0]*.3+mean[1]*.6+mean[2]*.1,4)};
   // The painted map says how light the sand is. Its hue belongs to the ring.
   ring=mix(ring,sandBase*dot(ring,vec3(.3,.6,.1))/dot(sandBase,vec3(.3,.6,.1)),.75);
   diffuseColor.rgb*=groundTint*ring*mix(1.,speck,.62)*mix(1.,cloud_,.30);
   {
    // Each pass of the harrow lies a little differently and was driven the other way.
    vec2 way=vec2(${n(rake.x,6)},${n(rake.z,6)});float s=dot(q,way)+lay.r,turned=0.;
    ${court?'':`vec2 k=abs(q)-vec2(${n(g.width/2-11,1)},${n(g.length/2-11,1)});float rail=11.-length(max(k,0.))-min(max(k.x,k.y),0.);
    if(rail<${n(rake.width*2,2)}+.35*(groundNoise(q*2.7+9.)-.5)){s=rail;turned=60.;way=abs(k.x)<abs(k.y)?vec2(0.,1.):vec2(1.,0.);}`}
    float pass=s/${n(rake.width)}+turned,here=floor(pass),f=pass-here,soft=.05+px*.5;
    float rag=.16*(groundNoise(q*1.3+31.)-.5)+.05*(groundNoise(q*6.1)-.5);f+=rag;if(f<0.){f+=1.;here-=1.;}else if(f>1.){f-=1.;here+=1.;}
    float mix_=smoothstep(1.-soft,1.,f)*.5-smoothstep(soft,0.,f)*.5,a0=groundHash(vec2(here,3.)),a1=groundHash(vec2(here+sign(mix_),3.)),lane=mix(a0,a1,abs(mix_));
    float dir=mix(mod(here,2.),1.-mod(here,2.),abs(mix_))*2.-1.,kept=1.-worn;
    vec3 eye=normalize(vec3(cameraPosition.xz-q,max(.2,cameraPosition.y))).xzy;
    diffuseColor.rgb*=1.+kept*(.10*(lane-.5)+.060*dir*dot(eye.xz,vec2(way.y,-way.x)));
    // The water cart: patches of metres, with a soft and crumbly edge.
    float wet=smoothstep(.40,.86,lay.g+.20*(patchy-.5)+.10*(groundNoise(q*11.)-.5)*(1.-smoothstep(.02,.09,px)));
    diffuseColor.rgb*=mix(vec3(1.035,1.03,1.02),vec3(.80,.785,.765),wet*(.8+.2*lane));
    // Used lines turn up the damp sand below.
    diffuseColor.rgb*=mix(vec3(1.),vec3(.885,.868,.845),worn*(.20+.95*patchy)+.55*lay.a);
    // Prints and clods too small to resolve still speckle the sand, at any distance.
    float level=log2(max(px*2.6,.03)),whole=floor(level),part=level-whole;
    float crumb=mix(groundNoise(q*exp2(-whole)),groundNoise(q*exp2(-whole-1.)),part)*.55+mix(groundNoise(q*exp2(-whole-2.)+9.),groundNoise(q*exp2(-whole-3.)+9.),part)*.45;
    float still=${near?'mix(1.,smoothstep(.008,.05,px),sandWin)':'smoothstep(3.,14.,reach)'}*(1.-.55*smoothstep(.10,.60,px));
    diffuseColor.rgb*=1.+(crumb-.5)*${near?'(.10+.12*worn)':'(.13+.34*worn)'}*still;
    sheen_=wet;
   }
   ${near?`diffuseColor.rgb*=.66+.68*grainy;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.515,.50)*(.7+.6*grainy),felt*.72);`:''}
   diffuseColor.rgb*=mix(vec3(.90,.888,.87),vec3(1.02),smoothstep(.15,.80,groundCavity));
  `).replace('#include <normal_fragment_maps>',`
   ${near?`// The floor is level: beside the lens the sheet alone says which way the sand faces.
   {vec3 up_=mix(inverseTransformDirection(normal,viewMatrix),vec3(0.,1.,0.),sandWin);
    normal=normalize(mat3(viewMatrix)*(up_-vec3(groundSlope.x,0.,groundSlope.y)*1.35));}`
   :'normal=normalize(normal+mat3(viewMatrix)*vec3(groundSlope.x,0.,groundSlope.y)*1.2);'}
  `).replace('#include <roughnessmap_fragment>',`
   float roughnessFactor=mix(.80,.97,groundCavity)-.12*sheen_;
  `).replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   material.specularColor*=.50;material.specularF90=.35;
  `).replace('#include <aomap_fragment>',`
   ${near?`// The shade in a print is lit by its own bright walls, and its depth is counted once, in the
   // light of the sky below and in the paint above. Counted a third time here it was a black hole in white sand.
   reflectedLight.directDiffuse*=mix(${course.night?'.72':'.42'},1.,sandShade)*mix(1.,groundCavity*1.16,.12);reflectedLight.directSpecular*=sandShade;`:''}
   ${g.lamps&&standard?`{// Each mast draws a long, faint streak of light on the damp lanes towards the lens.
    vec3 v_=normalize(vec3(cameraPosition.x-groundAt.x,cameraPosition.y,cameraPosition.z-groundAt.y)),n_=normalize(vec3(-groundSlope.x*.10,1.,-groundSlope.y*.10));float wet=.06+.42*sheen_;vec3 streak=vec3(0.);
    for(int i=0;i<4;i++){vec3 l_=vec3(i%2==0?-50.:50.,21.,i<2?-57.:57.)-vec3(groundAt.x,0.,groundAt.y);float d_=length(l_);l_/=d_;vec3 h_=normalize(l_+v_);float nh=max(0.,dot(n_,h_)),f_=.035+.965*pow(1.-max(0.,dot(v_,h_)),5.);
     streak+=(i%2==0?vec3(1.,.90,.74):vec3(.82,.93,1.))*f_*(pow(nh,18.)*.42+pow(nh,110.)*.55)*smoothstep(.0,.05,l_.y)*3600./(d_*d_+700.);}
    reflectedLight.directSpecular+=streak*wet*groundCavity*2.6;}`:''}
   reflectedLight.indirectDiffuse*=mix(1.,groundCavity,.55)*1.04;
   #ifdef STANDARD
   reflectedLight.indirectSpecular*=groundCavity*groundCavity;
   #endif
  `)
 }
 // The way of the harrow is written into the shader.
 mat.customProgramCacheKey=()=>['arena-sand',rake.x.toFixed(6),rake.width,g.width,g.lamps?1:0,standard?1:0,course.night?1:0].join('-')
 mat.needsUpdate=true
 return true
}

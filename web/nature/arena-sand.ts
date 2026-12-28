// The sand of a ring: quartz with textile fibre, laid by a harrow with a roller
// and ridden on since the morning.
//
// Two scales. `layout` is one small sheet for the whole ring: which way the
// harrow drove, where it is damp and where horses go. Around the lens lies a
// second, much finer sheet, one centimetre to a texel, that holds the real
// height of the sand: soft ridges of the comb, clods and every single print.
// Where the lens is nearest lies a third, four millimetres to a texel.
//
// What it has to look like was learnt from the great halls: sand with fibre in it
// is firm. A hoof leaves no dent but the flat mark of a sole, an iron's rim around
// it, a steep little wall at the toe, and crumbs, thousands of them.
// The card draws it from the lists below and only draws what has come into view
// or what a hoof has just touched. The shader of the floor then reads slope,
// hollow and shade from it. Performance goes without that sheet.
import * as T from 'three'
import {rand} from '../mesh'
import {noise} from '../weather'
import {harrow,sandTraffic} from '../harrow'
import {canterTracks,priorStrides} from '../divots'
import {courtTraffic,previousTests} from '../court-bed'
import type {Course,Gate} from '../../content/courses'
import type {Ground} from '../physics/ground'
import {readHole,trail} from './holes'
import {lanes} from './treads'
import {railBox,type RailBox} from './rail-box'
import {lateUnderGlass} from '../light/places'
import {later,type Later} from '../view/second'

// bed, prints and crumb come from tools/assets/ridden.py: sand that hoofs have gone over, worked
// out print by print, sixteen single prints, and the crumbs of a scanned soil.
export type Sheets={albedo:T.Texture,ridden:T.Texture,bed?:T.Texture,prints?:T.Texture,crumb?:T.Texture}
// What web/ring-soil.ts knows about the ring.
export type Bed={width:number,length:number,mid:number,base:[number,number,number],colour:[number,number,number],sun?:T.Vector3,lamps?:boolean}

// One print, in metres on the floor (x to the right, z towards the entrance).
// (fx,fz) is the way the horse goes. depth 0 a graze .. 1 a landing on deep sand,
// shear: how many metres the foot slid, landing: the sand goes forward.
export type Press=(x:number,z:number,fx:number,fz:number,depth:number,shear:number,landing:boolean)=>void

// `steps` says how many texels a centimetre is, for all that looks as far as a hand is wide.
type Pane={texels:number,texel:number,span:number,live:number,half:number,steps:number,brim:number}
const paneOf=(texels:number,texel:number):Pane=>({texels,texel,span:texels*texel,live:texels-128,half:(texels-128)*texel/2,steps:.01/texel,brim:Math.ceil(.16/texel)})
const block=64,wide_=paneOf(2048,.01),fine_=paneOf(2048,.004)
// What the sheets hold, black to white, in metres up and down.
const tall_='.03/127.'

// ---- the ring as a whole
// What everybody who rode before has left, on a grid of a quarter metre: 0 raked .. 1 trodden
// all over, along their lines and, by itself, where they took off and landed. It is counted
// from the very prints that lie there, so that the dark ground and the holes agree.
const cell=.25
export function trodden(c:Course,bed:Wide){
 const w=Math.round(bed.width/cell)+1,h=Math.round(bed.length/cell)+1
 const gather=(from:(c:Course,press:Press)=>void,half:number,wide:number)=>{
  let a=new Float32Array(w*h),b=new Float32Array(w*h)
  from(c,(x,z,_fx,_fz,depth,shear)=>{
   const u=(x+bed.width/2)/cell,v=(z-bed.mid+bed.length/2)/cell,i=Math.floor(u),j=Math.floor(v),p=u-i,q=v-j,much=depth*(.55+5*shear)
   if(i<0||j<0||i>=w-1||j>=h-1)return
   const k=j*w+i;a[k]+=much*(1-p)*(1-q);a[k+1]+=much*p*(1-q);a[k+w]+=much*(1-p)*q;a[k+w+1]+=much*p*q
  })
  // A hoof moves sand as far as two hands to each side.
  for(let n=0;n<wide;n++)for(const by of [1,w]){
   for(let k=0;k<a.length;k++)b[k]=.4*a[k]+.3*((a[k-by]??0)+(a[k+by]??0))
   ;[a,b]=[b,a]
  }
  for(let k=0;k<a.length;k++)a[k]=1-Math.exp(-a[k]/half)
  return a
 }
 return {w,h,lines:gather(rounds,.12,6),fences:gather(strides,.20,6)}
}
// Red: metres that the comb is pushed aside. Green: damp. Blue: how much it is
// ridden on. Alpha: where take-off and landing churn it up.
type Wide={width:number,length:number,mid:number,lamps?:boolean}
export function layoutOf({c,bed}:{c:Course,bed:Wide}){
 const court=c.mode===1,step=court?.5:cell,w=Math.round(bed.width/step)+1,h=Math.round(bed.length/step)+1
 const site=c.circuit?.site??0,seed=site*113+5077,field=noise(seed),rake=harrow(site),box=railBox(c)
 const used=court?courtTraffic():sandTraffic(c),old=court?undefined:trodden(c,bed),gone=court?undefined:lanes(c,seed)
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
   // The water cart has gone around along the rail last. Before an evening under lamps it
   // waters the whole ring, and only the ridden lines have begun to dry.
   const rail=court?9:Math.min(box.half-Math.abs(x),box.long-Math.abs(z-box.mid))+.7*field(x*.13+70,z*.13),lane=Math.max(0,Math.min(1,(rail-.5)/1.1,(5.6-rail)/1.6))
   const damp=.44*lane+.5+(bed.lamps?.30:0)+(rake.damp-.42)*.5+.66*field(x*.10+31,z*.10)+.42*field(x*.31,z*.31+17)+.20*field(x*.9+5,z*.9)
   let wear=court?used.wear(x,z-bed.mid):used.wear(x,z),churn=Math.max(0,Math.min(1,(wear-.60)/.34));churn*=churn*(3-2*churn)
   if(old){const k=j*w+i;churn=old.fences[k];wear=Math.max(.35*wear,old.lines[k],churn,.92*gone!(i,j))}
   out[n++]=half(aside);out[n++]=half(Math.max(0,Math.min(1,damp)));out[n++]=half(wear);out[n++]=half(churn)
  }
 }
 return {out,w,h}
}
// Another core works it out while this one builds the rest of the ring (web/view/second.ts).
let coming:{c:Course,bed:Wide,sheet:Later<ReturnType<typeof layoutOf>>}|undefined
export const layoutAhead=(c:Course,bed:Wide)=>{coming={c,bed,sheet:later('sand',{c,bed})}}
export function layout(c:Course,bed:Bed){
 const {width,length,mid,lamps}=bed,o:Wide={width,length,mid,lamps:!!lamps},q=coming;coming=undefined
 const {out,w,h}=q?.c===c&&JSON.stringify(q.bed)===JSON.stringify(o)&&q.sheet.now()||layoutOf({c,bed:o})
 const map=new T.DataTexture(out,w,h,T.RGBAFormat,T.HalfFloatType)
 map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;map.name='Layout of the sand'
 return map
}
// Before a round everyone goes once or twice around: loose loops past the
// fences, a circle here and there, and nobody rides into the corners.
function warmUp(c:Course,seed:number,press:Press){
 const r=rand(seed^70771),fences=c.g.filter(g=>g.k),{half,long,mid}=railBox(c)
 for(let horse=0;horse<30;horse++){
  let x=(r()-.5)*(2*half-30),z=mid+(r()-.5)*(2*long-32),a=r()*6.283,bend=0,left=95+90*r(),gait=r()
  const step=gait<.4?.86:.78,out=horse<20?.06+.24*r():.34+.4*r()
  for(let k=0;left>0;k++){
   // Steer gently, and turn away from the rail in time.
   bend+=(r()-.5)*.030-bend*.05
   const dx=Math.sin(a),dz=-Math.cos(a),u=x+dx*9,v=z+dz*9,rx=Math.max(0,Math.abs(u)-half+10),rz=Math.max(0,Math.abs(v-mid)-long+10)
   if(rx+rz>0){const to=Math.atan2(-x,z-mid),d=Math.atan2(Math.sin(to-a),Math.cos(to-a));bend+=Math.sign(d)*.018*Math.min(4,rx+rz)}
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
 if(c.mode===1){previousTests((x,z,fx,fz,landing,depth,drag)=>press(x,z-30,fx,fz,depth*.9,drag,landing));return}
 rounds(c,press);strides(c,press)
}
const seedOf=(c:Course)=>21337+211*(c.circuit?.site??0)
function rounds(c:Course,press:Press){
 const seed=seedOf(c),r=rand(seed+5)
 canterTracks(c,seed+977,(x,z,fx,fz,landing,depth,drag)=>press(x,z,fx,fz,depth*(.35+.35*r()),drag*.6,landing))
 canterTracks(c,seed,(x,z,fx,fz,landing,depth,drag)=>press(x,z,fx,fz,depth*(.55+.5*r()),drag*.7,landing))
 warmUp(c,seed,press)
}
function strides(c:Course,press:Press){priorStrides(c,seedOf(c),(x,z,fx,fz,landing,depth,drag)=>press(x,z,fx,fz,.22+.78*depth,drag*.8,landing))}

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
const slots=16,troughs=36
const quad=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));return g}
const flat='varying vec2 to;void main(){to=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}'
const raw=(m:T.ShaderMaterialParameters)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,...m})

// The height of the sand before anybody rode there since the drag. Red: metres.
// Green: damp sand that has been turned up.
const plain=(rake:ReturnType<typeof harrow>,bed:Bed,box:RailBox,court:boolean)=>`
 uniform vec2 corner;uniform float even,span;uniform sampler2D sandLay,bed;varying vec2 to;${grain}
 void main(){
  vec2 p=corner+to*span;
  vec4 lay=texture2D(sandLay,vec2(p.x/${bed.width.toFixed(1)},(p.y-(${bed.mid.toFixed(1)}))/${bed.length.toFixed(1)})+.5);
  lay=mix(lay,vec4(0.,.5,.42,0.),even);
  float n1=vn(p*.9),n2=vn(p*2.7+9.),n3=vn(p*7.3+3.),n4=vn(p*17.+5.),n5=vn(p*39.+11.);
  // Nobody drives the harrow for every horse: most of the ring has been crossed since.
  float used=clamp(.10+lay.b*1.20+.5*(n2-.5)*lay.b+(.30+.32*smoothstep(.05,.35,lay.b))*(vn(p*.31+60.)-.45)+.26*(n1-.5),0.,1.);
  vec2 way=vec2(${rake.x.toFixed(6)},${rake.z.toFixed(6)});float s=dot(p,way)+lay.r,along=way.y*p.x-way.x*p.y;
  ${court?'':`// The last two rounds go along the rail.
  vec2 k=abs(p-vec2(0.,${box.mid.toFixed(1)}))-vec2(${(box.half-11).toFixed(1)},${(box.long-11).toFixed(1)});float rail=11.-length(max(k,0.))-min(max(k.x,k.y),0.);
  if(rail<${(rake.width*2).toFixed(2)}+.35*(n2-.5)){s=rail;along=abs(p.x)>${(box.half-11).toFixed(1)}?p.y:p.x;}`}
  s+=.05*(n1-.5)+.022*(n3-.5)+.012*(n4-.5);
  float tooth=s*${(1/rake.spacing).toFixed(4)},ti=floor(tooth+.5),tf=tooth-ti;
  // Some teeth dig, some only scratch, and here and there the roller closed them all.
  float own=.25+.95*vn(vec2(ti*7.3,along*.9))*vn(vec2(ti*3.1+40.,along*4.3)+.5)*1.6;
  float held=smoothstep(.36,.66,vn(p*.45+40.)*.6+vn(p*1.7+21.)*.4)*(1.-smoothstep(.10,.55,used+.4*(n3-.5)));
  float h=.0080*(.5+.5*cos(6.2832*tf))*own*(.38+.62*held)*(1.-smoothstep(.24,.62,used));
  // Between two passes a low, crumbling bank stays behind.
  float f=fract(s/${rake.width.toFixed(3)}),edge=min(f,1.-f)*${rake.width.toFixed(3)},bank=exp(-edge*edge*160.)*(1.-.8*used);
  h+=.012*bank*(.2+n3)*n2;
  // Where horses have gone lies the ridden tile, two turned pieces of it that trade places.
  float swap=smoothstep(.44,.56,vn(p*.21+11.)*.7+vn(p*.8+2.)*.3);vec4 old=texture2D(bed,p*.09765625);
  if(swap>0.)old=mix(old,texture2D(bed,vec2(.2588*p.x-.9659*p.y,.9659*p.x+.2588*p.y)*.09765625+.41),swap);
  float trod=(old.r*255.-128.)*(${tall_}),busy=smoothstep(.10,.44,used+.45*(vn(p*1.15+90.)-.5)+.22*(vn(p*3.3+95.)-.5));
  h+=.013*(n1-.5)+.007*(n2-.5)+(.005*(n3-.5)+.005*(n4-.5)+.005*(n5-.5))*(1.-busy);
  h=mix(h,h*.45+trod,busy);
  ${court?'float shore=0.;':`// The harrow cannot reach the foot of the boards. What it pushes there stays as a low, crumbling bank.
  float shore=max(0.,rail-.16*n2-.05*n4);shore=exp(-shore*shore*24.);h+=shore*(.030+.055*n2*n1+.014*n3);`}
  // Clods, loose where horses go and along the banks.
  float loose=(.10+.34*n2*n1+.30*bank)*(1.-.45*busy)+.75*shore*n2;
  h+=clod(p*17.+3.,loose*.40-.05)*.036+clod(vec2(.8*p.x-.6*p.y,.6*p.x+.8*p.y)*31.,loose)*.025+clod(vec2(.35*p.x+.94*p.y,.94*p.x-.35*p.y)*57.,loose+.12)*.0145+clod(vec2(.94*p.x-.35*p.y,.35*p.x+.94*p.y)*103.,loose+.25)*.0070;
  h-=.014*lay.a;
  // What stands above the rest has been thrown up, and is damp from below.
  gl_FragColor=vec4(h,busy*smoothstep(.002,.013,trod)*.40+.14*lay.a*n4,0.,1.);
 }`

// One print over whatever lay there. Its shape is one of sixteen on the sheet, four each
// of a walking foot, a cantering one, a push and a landing, or their mirror picture: the
// hole, the steep front, the heap on the heel and the clods behind it.
const printVertex=`
 attribute vec4 place,how,real,pull;uniform vec2 corner;uniform float span;varying vec2 at;flat varying vec4 own,real_,pull_;
 void main(){at=vec2(position.x>0.?.236:-.39,position.y*.31);own=how;real_=real;pull_=pull;
  if(how.z>3.5)at=vec2(position.x*(real.x*.5+.10),position.y*.17);
  else if(how.z>2.5)at=vec2(position.x>0.?.40:-real.x-.16,position.y*.25);
  vec2 p=place.xy+place.zw*at.x+vec2(-place.w,place.z)*at.y;
  gl_Position=vec4((p-corner)*2./span-1.,0.,1.);}`
const printFragment=`
 ${grain}
 uniform sampler2D sheet;varying vec2 at;flat varying vec4 own,real_,pull_;
 // Height in metres, how much of the older ground is gone, how much is turned up.
 vec3 shape(vec2 d,float row){
  float k=own.w*37.;vec2 c=vec2(floor(fract(k)*4.),row);d.y*=fract(k*4.)>.5?1.:-1.;
  vec4 t=texture2D(sheet,(c+clamp(vec2(.62+d.x/.64,.5+d.y/.64),.012,.988))*.25);
  return vec3((t.r*255.-128.)*(${tall_}),t.g,t.b);}
 // What a hoof ploughs up that slides to a stop: a lane, a crumbling bank to both sides, and
 // at the end the sand that he has pushed along in front of it. at.x is nought where the hoof is by now.
 vec3 furrow(vec2 d){
  float run=real_.x,from=d.x+run,k=own.w*37.;vec2 q=vec2(from,d.y)+k*vec2(3.1,1.7);
  float n1=vn(q*9.),n2=vn(q*23.+7.),n3=vn(q*61.+3.);d.y+=.018*(vn(vec2(from*3.3,k))-.5)+.007*(n1-.5);
  // The iron cuts a flat bed, and loose sand runs back over its edges as steep as it will lie.
  float a=abs(d.y),half_=mix(.030,.058,smoothstep(0.,.20,from))+.012*(n1-.5)+.005*(n2-.5),deep=real_.y*smoothstep(-.06,.26,from)*mix(.70,1.12,smoothstep(run*.3,run,from))*(.80+.40*n1);
  float nose=d.x+2.6*d.y*d.y,inside=(1.-smoothstep(half_*.35,half_*1.35,a))*(1.-smoothstep(.020,.100,nose))*smoothstep(-.08,.05,from);
  float along=smoothstep(-.05,.16,from)*(1.-smoothstep(.03,.13,d.x));
  float bank=exp(-pow((a-half_*1.55)/.030,2.))*along*max(0.,.15+1.5*n1*n1+.7*(n2-.5)),spread=exp(-pow((a-half_*2.1)/.055,2.))*along*n2*n1;
  // The wall in front of him is bent round the toe, steep on his side, and rolls out ahead.
  float x=nose-.128+.016*(n2-.5),wall=(x<0.?exp(-x*x*330.):exp(-x*x*105.))*exp(-pow(d.y/.112,2.)*1.2)*(.62+.62*n1+.34*(n2-.5))*real_.z*smoothstep(.02,.20,run);
  // The scratches of the nails and of coarse grains run with the way.
  float lines=.0034*(vn(vec2(from*2.2,d.y*150.+k))-.5)+.0026*(vn(vec2(from*5.,d.y*62.))-.5);
  float loose=bank+spread+wall*18.,lumps=clod(q*17.,.42*loose)*.052+clod(vec2(.8*q.x-.6*q.y,.6*q.x+.8*q.y)*31.,.65*loose)*.040+clod(vec2(.35*q.x+.94*q.y,.94*q.x-.35*q.y)*57.,.7*loose)*.020;
  float h=-deep*inside+lines*inside+deep*(.60*bank+.20*spread)+wall+lumps+.004*(n3-.5)*loose;
  return vec3(h,clamp(inside+.55*bank+wall*16.,0.,.96),clamp(.85*inside+.55*bank+wall*13.,0.,1.));}
 // Where a pole has come down: a trough as wide as a round pole of ten centimetres sinks in, deeper where that end came first,
 // and here and there it only touched the ridges. What it pressed out stands beside it as two low, broken banks.
 vec3 trough(vec2 d){
  float l=real_.x*.5,k=own.w*37.;vec2 q=d+k*vec2(3.1,1.7);float n1=vn(vec2(q.x*2.1,k)),n2=vn(q*19.),n3=vn(q*57.);
  float ends=1.-smoothstep(l-.025,l+.015,abs(d.x)+.03*(n2-.5)),deep=real_.y*max(.12,1.+real_.z*clamp(d.x/l,-1.,1.))*(.35+1.1*smoothstep(.22,.70,n1));
  float half_=sqrt(max(4e-5,.10*deep)),a=abs(d.y+.006*(n2-.5)),bed=max(0.,1.-a*a/(half_*half_))*ends;
  float bank=exp(-pow((a-half_*1.35)/(.010+.35*half_),2.))*ends*(.25+1.1*n2),loose=bank*smoothstep(.002,.010,deep);
  float lumps=clod(q*31.,.5*loose)*.030+clod(vec2(.8*q.x-.6*q.y,.6*q.x+.8*q.y)*57.,.7*loose)*.016;
  return vec3(-deep*bed+.42*deep*bank+lumps+.0016*(n3-.5)*bed,clamp(1.2*bed+.4*bank,0.,.95)*smoothstep(0.,.0025,deep),clamp(.8*bed+.45*bank,0.,1.));}
 void main(){
  float h,cut,wet;
  if(own.z>3.5){vec3 o=trough(at);h=o.x;cut=o.y;wet=o.z*.75;}
  else if(own.z>2.5){vec3 o=furrow(at);h=o.x;cut=o.y;wet=o.z*.8;}
  else if(own.z>1.5){
   // A hole that the physics has pressed: as deep and as long as it says. While the hoof
   // stands there only its sole shows, the heap and the clods come as it leaves.
   float left=clamp(pull_.w*55.,0.,1.),run=pull_.z;vec2 d=at;d+=pull_.xy*clamp(-dot(d,pull_.xy),0.,run);
   vec3 sole=shape(d,0.),gone=shape(d,real_.x>.024?3.:real_.y+real_.z>.010?2.:1.);
   float deep=real_.x+.6*(real_.y+real_.z);sole.x*=clamp(deep/.0085,.1,3.);gone.x*=clamp(deep/(real_.x>.024?.0165:real_.y+real_.z>.010?.0185:.0118),.3,2.2);
   vec3 o=mix(sole,gone,left);h=own.x+o.x;cut=o.y;wet=o.z*(.35+.65*left);
  }else{
   float depth=own.x,row=own.z>.5?3.:depth>.60?2.:depth>.30?1.:0.;
   vec3 o=shape(at,row);h=o.x*(row<.5?.45+2.*depth:row<1.5?.45+1.1*depth:row<2.5?.34+.64*depth:.42+.62*depth);cut=o.y*.88;wet=o.z*(.2+.8*depth);
  }
  if(cut+abs(h)*400.+wet<.02)discard;
  gl_FragColor=vec4(h,wet,0.,cut);
 }`
// Height into what the floor needs: slope, hollow, and the shade of the sun.
const settle=`
 uniform sampler2D raw_;uniform vec3 sun;uniform float texels,texel,steps;varying vec2 to;
 float at(vec2 d){return texture2D(raw_,to+d/texels).r;}
 void main(){
  vec4 me=texture2D(raw_,to);float h=me.r;
  float l=at(vec2(-1.,0.)),r=at(vec2(1.,0.)),d=at(vec2(0.,-1.)),u=at(vec2(0.,1.));
  vec2 s=vec2(r-l,u-d)/(2.*texel);
  float near=(l+r+d+u+at(vec2(2.,2.))+at(vec2(-2.,2.))+at(vec2(2.,-2.))+at(vec2(-2.,-2.)))*.125;
  float a=3.6*steps,b=2.4*steps,e=8.*steps,f=5.6*steps;
  float wide=(at(vec2(a,0.))+at(vec2(-a,0.))+at(vec2(0.,a))+at(vec2(0.,-a))+at(vec2(b,b))+at(vec2(-b,b))+at(vec2(b,-b))+at(vec2(-b,-b)))*.125;
  float far_=(at(vec2(e,0.))+at(vec2(-e,0.))+at(vec2(0.,e))+at(vec2(0.,-e))+at(vec2(f,f))+at(vec2(-f,f))+at(vec2(f,-f))+at(vec2(-f,-f)))*.125;
  // The sand is flatter than it was dug in a riding school, so each hollow counts for more.
  float hollow=clamp(.80+(20.+22.*steps)*(h-near)+22.*(h-wide)+9.*(h-far_),.08,1.);hollow=min(hollow,.80+(hollow-.80)*.6);
  float dark=0.,rise=sun.y/length(sun.xz);vec2 way=normalize(sun.xz);
  for(int i=0;i<8;i++){float t=steps*(.6+float(i)*(.55+.12*float(i))),over=at(way*t)-h-rise*t*texel;dark=max(dark,over/(.0009+t*texel*.10));}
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
// What a lens sees of a floor: from where it stands, the way it looks, and how far to the sand
// at the lower edge of the picture (`first`) and in the middle of it (`hit`).
type Look={x:number,z:number,dx:number,dz:number,first:number,hit:number,zoom:number}
// The fine sheets. They wrap around: a place in the ring always has the same
// texel, so a step forward only draws the strip that comes into view.
function closeUp(c:Course,bed:Bed,lay:T.Texture,{bed:old,prints:shapes}:Sheets){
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
 // Room for the furrows of a horse that stops in front of a fence. They lie under the prints of the ride.
 const lanes=count;count=Math.min(room,count+slots)
 const laid=count;count=Math.min(room,count+troughs)
 const before=count
 const geo=new T.InstancedBufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));geo.setIndex([0,1,2,1,3,2])
 geo.setAttribute('place',place);geo.setAttribute('how',how);geo.setAttribute('real',real);geo.setAttribute('pull',pull)
 const corner={value:new T.Vector2()},even={value:0},span={value:wide_.span},texels_={value:wide_.texels},texel_={value:wide_.texel},steps={value:1},raw_={value:null as T.Texture|null}
 const wide=new T.WebGLRenderTarget(1024,1024,{depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:8});wide.texture.name='Trodden sand'
 const ground=new T.Mesh(quad(),raw({uniforms:{corner,even,span,sandLay:{value:lay},bed:{value:old??null}},vertexShader:flat,fragmentShader:plain(rake,bed,railBox(c),court)}))
 const prints=new T.Mesh(geo,raw({uniforms:{corner,span,sheet:{value:shapes??null}},vertexShader:printVertex,fragmentShader:printFragment,transparent:true,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}))
 const last=new T.Mesh(quad(),raw({uniforms:{raw_,texels:texels_,texel:texel_,steps,sun:{value:bed.sun?.clone()??new T.Vector3(0,1,0)}},vertexShader:flat,fragmentShader:settle}))
 const from={value:null as T.Texture|null},piece_=new T.Mesh(quad(),raw({uniforms:{from},vertexShader:flat,fragmentShader:cut}))
 const parts=[ground,prints,last,piece_],eye=new T.Camera(),stage=parts.map(m=>{m.frustumCulled=false;const s=new T.Scene();s.add(m);return s})
 prints.renderOrder=1
 const lie=stage[0];lie.add(prints)
 const grow=([a,b,c0,d]:Rect,n:number):Rect=>[a-n,b-n,c0+n,d+n]
 let drawn=0
 // One sheet around the lens. `where` says how far ahead its middle lies.
 function sheetOf({texels,texel,live,half,brim,...pane}:Pane,name:string,where:(l:Look)=>number,first?:(r:T.WebGLRenderer,all:Rect)=>void){
  const target=(o:T.RenderTargetOptions,name:string)=>{const t=new T.WebGLRenderTarget(texels,texels,{depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,...o});t.texture.name=name;t.scissorTest=true;return t}
  const tall=target({type:T.HalfFloatType,format:T.RGFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter},'Height of the '+name)
  const done=target({generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:8},'Relief of the '+name)
  const area=new T.Vector4(0,0,0,0) // centre, half size, 1 when it is there
  const hand=Math.round(.56/texel)
  let held:Rect|undefined,fresh:Rect[]=[],stale=true,started=false
  // Cut where the sheet wraps.
  function each([a,b,c0,d]:Rect,draw:(x:number,z:number,w:number,h:number,ox:number,oz:number)=>void){
   for(let j=Math.floor(b/texels);j*texels<d;j++)for(let i=Math.floor(a/texels);i*texels<c0;i++){
    const ox=i*texels,oz=j*texels,x0=Math.max(a,ox),x1=Math.min(c0,ox+texels),z0=Math.max(b,oz),z1=Math.min(d,oz+texels)
    if(x1>x0&&z1>z0)draw(x0-ox,z0-oz,x1-x0,z1-z0,ox,oz)
   }
  }
  const piece=(r:T.WebGLRenderer,q:Rect)=>each(q,(x,z,w,h,ox,oz)=>{corner.value.set(ox*texel,oz*texel);tall.scissor.set(x,z,w,h);r.setRenderTarget(tall);r.render(lie,eye)})
  const finish=(r:T.WebGLRenderer,q:Rect,mips:boolean)=>{done.texture.generateMipmaps=mips;each(q,(x,z,w,h)=>{done.scissor.set(x,z,w,h);r.setRenderTarget(done);r.render(stage[2],eye);drawn++})}
  return {relief:done.texture,area,get held(){return !!held},
   // Something at this place has changed, or everything has.
   touch(x:number,z:number){const i=Math.round(x/texel),j=Math.round(z/texel);fresh.push([i-hand,j-hand,i+hand,j+hand]);if(fresh.length>24)stale=true},
   spoil(empty=false){stale=true;if(empty)started=false},
   update(r:T.WebGLRenderer,look:Look){
    const ahead=where(look),cx=Math.round((look.x+look.dx*ahead)/texel/block)*block,cz=Math.round((look.z+look.dz*ahead)/texel/block)*block,far=live/2
    let next:Rect=[cx-far,cz-far,cx+far,cz+far]
    // Stay while the lens moves less than two and a half blocks.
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
    area.set((next[0]+far)*texel,(next[1]+far)*texel,half,1)
    if(!work.length&&started)return
    span.value=pane.span;texels_.value=texels;texel_.value=texel;steps.value=pane.steps;raw_.value=tall.texture
    if(!started){started=true;if(first){const all:Rect=[0,0,texels,texels];even.value=1;piece(r,all);finish(r,all,true);even.value=0;from.value=done.texture;first(r,all)}}
    for(const w of work)piece(r,grow(w,brim))
    work.forEach((w,i)=>finish(r,w,i===work.length-1))
   },
   dispose(){tall.dispose();done.dispose()}
  }
 }
 // The wide one lies where the lens looks. The fine one begins at the lower edge of the picture, where a grain is largest.
 const broad=sheetOf(wide_,'sand',l=>Math.min(Math.max(wide_.half-2.2,5.2*l.zoom),Math.max(l.hit,wide_.half-2.2)),r=>{r.setRenderTarget(wide);r.render(stage[3],eye)})
 const close=sheetOf(fine_,'sand close by',l=>l.first+fine_.half*.70),sheets=[broad,close]
 const touch=(x:number,z:number)=>{for(const s of sheets)s.touch(x,z)},spoil=(empty=false)=>{for(const s of sheets)s.spoil(empty)}
 let known:T.WebGLRenderer|undefined;const again=()=>spoil(true)
 const size=new T.Vector2(),look:Look={x:0,z:0,dx:0,dz:1,first:0,hit:0,zoom:1}
 function aim(lens:T.PerspectiveCamera){
  const e=lens.matrixWorld.elements,fx=-e[8],fy=-e[9],fz=-e[10],flatLen=Math.hypot(fx,fz)||1,half=lens.fov*Math.PI/360,low=Math.atan2(-fy,flatLen)+Math.atan(Math.tan(half)/lens.zoom)
  look.x=e[12];look.z=e[14];look.dx=fx/flatLen;look.dz=fz/flatLen;look.zoom=1/Math.tan(half)*lens.zoom
  look.hit=fy<-.02?e[13]*flatLen/-fy:60;look.first=low>.05?low<1.5?Math.min(60,e[13]/Math.tan(low)):0:60
 }
 function update(r:T.WebGLRenderer,lens:T.Camera){
  if(!(lens instanceof T.PerspectiveCamera))return
  // A card that was lost comes back empty.
  if(!known){known=r;r.domElement.addEventListener?.('webglcontextrestored',again)}
  const to=r.getRenderTarget();r.getDrawingBufferSize(size)
  // A small picture inside the picture lives with what is there.
  if(to&&to.width<size.x*.6&&broad.held)return
  if(lens.matrixWorld.elements[13]<.05)return
  aim(lens)
  const clear=r.autoClear,shadows=r.shadowMap.autoUpdate,counts=r.info.autoReset,cube=r.getActiveCubeFace(),level=r.getActiveMipmapLevel()
  r.autoClear=false;r.shadowMap.autoUpdate=false;r.info.autoReset=false
  try{for(const s of sheets)s.update(r,look)}
  finally{r.autoClear=clear;r.shadowMap.autoUpdate=shadows;r.info.autoReset=counts;r.setRenderTarget(to,cube,level)}
 }
 geo.instanceCount=count
 // ---- the ride that is on. Slot `before` + k belongs to hole k of the physics.
 const hole=new Float32Array(16)
 const own=trail(room-before,{
  write(k,g,tick){
   const n=before+k,last=readHole(g,k,tick,hole)
   place.array.set(hole.subarray(0,4),4*n);how.array.set(hole.subarray(4,8),4*n);how.setW(n,(k*.61803+.13)%1);real.array.set(hole.subarray(8,12),4*n);pull.array.set(hole.subarray(12,16),4*n)
   for(const b of lists){b.addUpdateRange(n*4,4);b.needsUpdate=true}
   touch(hole[0],hole[1]);return last
  },
  drop(k){touch(place.getX(before+k),place.getY(before+k))},
  fresh(){if(count!==before)spoil()}
 })
 // A furrow grows as long as the hoof slides. What lies behind it stays as it is, so only its end is drawn anew.
 const ploughed:{q:Furrow,run:number}[]=[]
 let turn=0
 const lane=(n:number,x:number,z:number,dx:number,dz:number,run:number,deep=0,wall=0)=>{
  place.setXYZW(n,x,z,dx,dz);how.setXYZW(n,0,0,3,(n*.61803+.41)%1);real.setXYZW(n,run,deep,wall,0)
  for(const b of [place,how,real]){b.addUpdateRange(n*4,4);b.needsUpdate=true}
 }
 function slide(tick:number){
  ploughed.forEach((o,i)=>{if(!o)return
   const {q}=o,t=Math.min(q.seconds,Math.max(0,(tick-q.tick)/120)),run=q.speed*t-.5*q.rate*t*t;if(Math.abs(run-o.run)<.004)return
   const dx=Math.sin(q.dir),dz=-Math.cos(q.dir),x=q.x+dx*run,z=-q.v+dz*run,force=Math.min(1,q.speed/4)
   o.run=run;if(run<.01)lane(lanes+i,x,z,0,0,0);else lane(lanes+i,x,z,dx,dz,run,.024+.018*force,.018+.030*Math.min(1,run/.8)*force)
   touch(x,z);if(run>.6&&(t===q.seconds||t===0))spoil()
  })
 }
 // Where poles have come down, the last of them. Each is written once.
 const lying:(Trough|undefined)[]=[]
 function trough(all:readonly Trough[]){
  if(before-laid<troughs)return
  const now=all.slice(-troughs),free:number[]=[];for(let i=0;i<troughs;i++)if(!lying[i]||!now.includes(lying[i]!))free.push(i)
  const lay=(i:number,q?:Trough)=>{
   const old=lying[i],n=laid+i;if(!old&&!q)return
   for(const o of [old,q])if(o)for(let s=-o.long/2;s<o.long/2+.4;s+=.8)touch(o.x+o.dx*s,-(o.v+o.dv*s))
   lying[i]=q;place.setXYZW(n,q?.x??0,q?-q.v:0,q?.dx??0,q?-q.dv:0);how.setXYZW(n,0,0,4,(n*.61803+.29)%1);real.setXYZW(n,q?.long??0,q?.deep??0,q?.low??0,0)
   for(const b of [place,how,real]){b.addUpdateRange(n*4,4);b.needsUpdate=true}
  }
  const fresh=now.filter(q=>!lying.includes(q));for(const i of free)if(lying[i])lay(i);for(const q of fresh)lay(free.shift()!,q)
 }
 const plough=(q:Furrow)=>{if(laid-lanes<slots)return;ploughed[turn]={q,run:-1};turn=(turn+1)%slots}
 const follow=(g:Ground,tick:number)=>{slide(tick);if(own.follow(g,tick)){count=before+own.shown;geo.instanceCount=count}}
 return {relief:broad.relief,close:close.relief,follow,plough,slide,told:false,trough,wide:wide.texture,area:broad.area,closeArea:close.area,update,get drawn(){return drawn},get count(){return count},
  press(...a:Parameters<Press>){
   const n=count;press(...a);if(n===count)return
   geo.instanceCount=count;for(const b of [place,how]){b.addUpdateRange(n*4,4);b.needsUpdate=true}
   touch(a[0],a[1])
  },
  clear(){own.clear();trough([]);if(ploughed.length){for(let i=0;i<ploughed.length;i++)lane(lanes+i,0,0,0,0,0);ploughed.length=0;turn=0;spoil()};if(count!==before){count=before;geo.instanceCount=count;spoil()}},
  dispose(){known?.domElement.removeEventListener?.('webglcontextrestored',again);for(const m of parts){m.geometry.dispose();(m.material as T.Material).dispose()}for(const s of sheets)s.dispose();wide.dispose()}
 }
}
// A hoof that slides: from where and when, which way, how fast, how much slower every second, and for how long.
export type Furrow={x:number,v:number,dir:number,tick:number,speed:number,rate:number,seconds:number}
// A pole that came down: its middle on the plan, the way it lies, how long the part is that touched, how deep, and how much deeper at the far end than on average, -1 to 1.
export type Trough={x:number,v:number,dx:number,dv:number,long:number,deep:number,low:number}
export type Sand={press:Press,trough(all:readonly Trough[]):void,plough(q:Furrow):void,slide(tick:number):void,follow(ground:Ground,tick:number):void,told:boolean,readonly count:number,clear():void,area:T.Vector4,update(r:T.WebGLRenderer,lens:T.Camera):void,dispose():void}
const beds=new WeakMap<T.Material,Sand>()
export const sandOf=(m:T.Material)=>beds.get(m)
const courses=new WeakMap<T.Material,Course>()
export const layFor=(m:T.Material,c:Course)=>{courses.set(m,c)}

// The crew carries a fence out for the prize-giving and rakes the place: the dark ground where
// everybody took off and landed goes with it, and what was wet is turned under. No fences bring everything back.
const crews=new WeakMap<T.Material,(gone:readonly Gate[])=>void>()
export const rakedOver=(m:T.Material,gone:readonly Gate[])=>crews.get(m)?.(gone)
// Metres before and behind it that belong to it, and beside its poles. The edge is a metre and a half wide.
const before=5,aside=1.6,edge=1.5
export function smoothed(page:Uint16Array,w:number,bed:Pick<Bed,'width'|'length'|'mid'>,gone:readonly Gate[]){
 const step=bed.width/(w-1),h=page.length/4/w,from=T.DataUtils.fromHalfFloat,to=T.DataUtils.toHalfFloat,past=(d:number)=>{const t=Math.min(1,Math.max(0,d/edge));return t*t*(3-2*t)}
 for(const g of gone){
  const far=g.l/2+before+edge,x0=g.p[0]+g.d[0]*g.l/2,z0=-g.p[1]-g.d[1]*g.l/2,reach=Math.hypot(far,g.w/2+aside+edge),at=(v:number,n:number)=>Math.min(n-1,Math.max(0,Math.round(v/step)))
  for(let j=at(z0-reach-bed.mid+bed.length/2,h);j<=at(z0+reach-bed.mid+bed.length/2,h);j++)for(let i=at(x0-reach+bed.width/2,w);i<=at(x0+reach+bed.width/2,w);i++){
   const dx=i*step-bed.width/2-x0,dv=z0-(j*step-bed.length/2+bed.mid),keep=Math.max(past(Math.abs(dx*g.d[0]+dv*g.d[1])-far+edge),past(Math.abs(dx*g.d[1]-dv*g.d[0])-g.w/2-aside)),k=4*(j*w+i)
   const damp=from(page[k+1]);page[k+1]=to(damp+(Math.min(damp,.3)-damp)*(1-keep));page[k+2]=to(from(page[k+2])*(.4+.6*keep));page[k+3]=to(from(page[k+3])*keep)
  }
 }
}

// ---- the floor itself
export function arenaSand(mat:T.MeshStandardMaterial|T.MeshLambertMaterial,g:Bed,sheets:Sheets){
 const {albedo,ridden,crumb}=sheets
 const course=courses.get(mat);if(!course)return false
 mat.normalMap=null;mat.bumpMap=null
 const standard=mat instanceof T.MeshStandardMaterial
 if(standard){mat.roughness=1;mat.metalness=0}
 const lay=layout(course,g),rake=harrow(course.circuit?.site??0),court=course.mode===1,box=railBox(course),near=standard?closeUp(course,g,lay,sheets):undefined
 if(near)beds.set(mat,near)
 mat.addEventListener('dispose',()=>{lay.dispose();near?.dispose()})
 const page=lay.image.data as Uint16Array;let first:Uint16Array|undefined
 crews.set(mat,gone=>{first??=page.slice();page.set(first);smoothed(page,lay.image.width,g,gone);lay.needsUpdate=true})
 const mean=[.3403,.265,.1567],n=(v:number,d=3)=>v.toFixed(d)
 // Light wanders from grain to grain, so a slope in sand is never as dark as one in chalk. Under a low sun
 // that is the difference between hoofprints and gravel.
 const soft=g.lamps||!g.sun?1:Math.min(1,.23+.812*Math.max(.22,g.sun.y/g.sun.length()))
 // Under the open sky light falls into every print from all sides, and the shadow in it is thin. Drawn as dark as in a hall,
 // the rims of a hundred prints join up and the sand looks like mud that has dried and cracked.
 // A hall at night has a hundred lamps on all sides, and it is the same there. Only under the glass roof of Paris the light
 // comes from one side and every print has its shadow.
 const open=g.lamps||g.sun?1:0
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{groundColour:{value:albedo},sandLay:{value:lay},sandBase:{value:new T.Vector3(...g.base)},groundTint:{value:new T.Vector3(...g.colour.map((v,i)=>v/g.base[i]*(g.lamps?1.16:1)))},
   ...(near?{sandNear:{value:near.relief},sandGrain:{value:crumb??null},sandWide:{value:near.wide},sandArea:{value:near.area},sandFine:{value:near.close},sandFineArea:{value:near.closeArea}}:{ridden:{value:ridden}})})
  shader.vertexShader='varying vec2 groundAt;varying float groundLift;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n groundAt=(modelMatrix*vec4(transformed,1.)).xz;groundLift=transformed.y;')
  shader.fragmentShader=`
   varying vec2 groundAt;varying float groundLift;
   uniform sampler2D groundColour,sandLay,${near?'sandNear,sandFine,sandGrain,sandWide':'ridden'};${near?'uniform vec4 sandArea,sandFineArea;':''}
   uniform vec3 groundTint,sandBase;
   vec2 groundSlope;float groundCavity,sheen_=0.,sandShade=1.,sandWin=0.;
   float groundHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float groundNoise(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(groundHash(i),groundHash(i+vec2(1.,0.)),f.x),mix(groundHash(i+vec2(0.,1.)),groundHash(i+1.),f.x),f.y);}
  `+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 q=groundAt;float reach=length(vViewPosition),px=sqrt(length(dFdx(q))*length(dFdy(q)));
   vec4 lay=texture2D(sandLay,vec2(q.x/${n(g.width,1)},(q.y-(${n(g.mid,1)}))/${n(g.length,1)})+.5);
   float patchy=groundNoise(q*.9)*.55+groundNoise(q*2.9+7.)*.45;
   float worn=smoothstep(.06,.86,lay.b+.42*(patchy-.5)*(.25+lay.b));
   ${near?`// Beside the lens the marks are real ones. Then the painted ones step back.
   vec2 off=abs(q-sandArea.xy);sandWin=sandArea.w*(1.-smoothstep(sandArea.z-2.,sandArea.z-.4,max(off.x,off.y)));
   vec3 ring=texture2D(map,vMapUv,1.1+2.4*sandWin).rgb;`:'vec3 ring=texture2D(map,vMapUv,1.1).rgb;'}
   groundSlope=vec2(0.);groundCavity=.86;float felt=0.,grainy=.5,close=0.;
   ${near?`
   vec2 fray=vec2(0.);
   if(px<.03){
    // Crumbs and grains of a metre and a half, read twice and turned, so that no tile shows. Raked sand is finer.
    vec2 q2=vec2(.8193*q.x-.5734*q.y,.5734*q.x+.8193*q.y)*.554+.37;
    vec4 f1=texture2D(sandGrain,q*.66666667),f2=texture2D(sandGrain,q2);
    float pick=smoothstep(.45,.55,groundNoise(q*1.1+3.)*.7+groundNoise(q*4.3)*.3);close=1.-smoothstep(.010,.03,px);
    vec2 s1=(f1.xy-.5)*2.,s2=(f2.xy-.5)*2.;s2=vec2(.8193*s2.x+.5734*s2.y,.8193*s2.y-.5734*s2.x);
    fray=mix(s1,s2,pick)*close;groundSlope+=fray*(1.02-.08*worn);grainy=mix(.5,mix(f1.z,f2.z,pick),close*(.55+.45*worn));felt=max(f1.w*(1.-pick),f2.w*pick)*close;
   }
   if(sandWin>0.){
    // A centimetre of the sheet is wider than a crumb. The crumbs fray the edge of every print.
    // Close by lies the finer sheet, where crumbs of a finger's width are there themselves.
    off=abs(q-sandFineArea.xy);float fine=sandFineArea.w*(1.-smoothstep(sandFineArea.z-1.5,sandFineArea.z-.7,max(off.x,off.y)));vec4 f=vec4(.5,.5,.8,1.);
    if(fine<1.)f=texture2D(sandNear,(q+fray*.012)*${n(1/wide_.span,7)});
    if(fine>0.)f=mix(f,texture2D(sandFine,(q+fray*.005)*${n(1/fine_.span,7)}),fine);
    groundSlope+=(f.xy-.5)*2.381*sandWin;groundCavity=mix(groundCavity,f.z,sandWin);sandShade=mix(1.,f.w,sandWin);
   }
   if(sandWin<1.){
    // Two turned pieces of trodden sand trade places every few metres.
    float swap=smoothstep(.42,.58,groundNoise(q*.23+11.)*.7+groundNoise(q*.9+2.)*.3),far=(1.-sandWin)*(.45+.55*smoothstep(.0,.35,lay.b));vec4 f=vec4(.5,.5,.8,1.);
    vec2 at1=q*${n(1/10.24,6)},at2=vec2(.2588*q.x-.9659*q.y,.9659*q.x+.2588*q.y)*${n(1/11.9,6)}+.41;
    if(swap<1.)f=texture2D(sandWide,at1);if(swap>0.){vec4 b=texture2D(sandWide,at2);b.xy-=.5;b.xy=vec2(.2588*b.x+.9659*b.y,.2588*b.y-.9659*b.x)+.5;f=mix(f,b,swap);}
    groundSlope+=(f.xy-.5)*2.381*far;groundCavity=mix(groundCavity,f.z,far);sandShade*=mix(1.,f.w,far);
   }`:`
   if(worn>0.){vec4 f=texture2D(ridden,vec2(q.x,-q.y)*.25);groundSlope=vec2(1.-f.x*2.,f.y*2.-1.)*worn;groundCavity=mix(groundCavity,f.z,worn);}
   {float fresh=smoothstep(.0004,.004,abs(groundLift));groundSlope*=1.-.7*fresh;groundCavity=mix(groundCavity,.97,fresh);}`}
   ${near&&open?'groundCavity=mix(1.,groundCavity,.52);sandShade=mix(1.,sandShade,.50);':''}
   // The photograph gives the single grains, the ring its colour.
   vec3 photo=texture2D(groundColour,q*.62).rgb,broad=texture2D(groundColour,vec2(.8*q.x+.6*q.y,.8*q.y-.6*q.x)*.137).rgb;
   float speck=dot(photo,vec3(.3,.6,.1))/${n(mean[0]*.3+mean[1]*.6+mean[2]*.1,4)},cloud_=dot(broad,vec3(.3,.6,.1))/${n(mean[0]*.3+mean[1]*.6+mean[2]*.1,4)};
   // The painted map says how light the sand is. Its hue belongs to the ring. In photographs of the great
   // rings the ground is one calm colour from board to board: what has been ridden on shows by its prints,
   // hardly by its shade. Only what is really dark stays, the shadow under a fence and along the boards.
   {float much=dot(ring,vec3(.3,.6,.1))/dot(sandBase,vec3(.3,.6,.1)),less=1.-much;
    ring=mix(ring/max(much,.02),sandBase,.75)*(1.-less*mix(.24,${open?'.62':'1.'},smoothstep(${open?'.72,.95':'.56,.84'},less)));}
   diffuseColor.rgb*=groundTint*ring*mix(1.,speck,.62-.14*close)*mix(1.,cloud_,.18);
   {
    // Each pass of the harrow lies a little differently and was driven the other way.
    vec2 way=vec2(${n(rake.x,6)},${n(rake.z,6)});float s=dot(q,way)+lay.r,turned=0.;
    ${court?'':`vec2 k=abs(q-vec2(0.,${n(box.mid,1)}))-vec2(${n(box.half-11,1)},${n(box.long-11,1)});float rail=11.-length(max(k,0.))-min(max(k.x,k.y),0.);
    if(rail<${n(rake.width*2,2)}+.35*(groundNoise(q*2.7+9.)-.5)){s=rail;turned=60.;way=abs(k.x)<abs(k.y)?vec2(0.,1.):vec2(1.,0.);}`}
    float pass=s/${n(rake.width)}+turned,here=floor(pass),f=pass-here,soft=.05+px*.5;
    float rag=.16*(groundNoise(q*1.3+31.)-.5)+.05*(groundNoise(q*6.1)-.5);f+=rag;if(f<0.){f+=1.;here-=1.;}else if(f>1.){f-=1.;here+=1.;}
    float mix_=smoothstep(1.-soft,1.,f)*.5-smoothstep(soft,0.,f)*.5,a0=groundHash(vec2(here,3.)),a1=groundHash(vec2(here+sign(mix_),3.)),lane=mix(a0,a1,abs(mix_));
    float dir=mix(mod(here,2.),1.-mod(here,2.),abs(mix_))*2.-1.,kept=1.-worn;
    vec3 eye=normalize(vec3(cameraPosition.xz-q,max(.2,cameraPosition.y))).xzy;
    diffuseColor.rgb*=1.+kept*(.035+.085*(lane-.5)+.10*dir*dot(eye.xz,vec2(way.y,-way.x)));
    // The water cart: patches of metres, with a soft and crumbly edge.
    float wet=smoothstep(.40,.86,lay.g+.20*(patchy-.5)+.10*(groundNoise(q*11.)-.5)*(1.-smoothstep(.02,.09,px)));
    diffuseColor.rgb*=mix(vec3(1.035,1.03,1.02),vec3(.92,.90,.87),wet*(.8+.2*lane));
    // The lines everybody rode turn up the damp sand below, and in front of and behind
    // the fences it lies open: dark, torn and with a ragged edge.
    float torn=smoothstep(.20,.95,lay.a+(.42*(groundNoise(q*2.1+51.)-.5)+.34*(groundNoise(q*5.7+13.)-.5))*smoothstep(.0,.25,lay.a));
    // Beside it lies what they threw out of it, dry and pale.
    float rim=smoothstep(.03,.16,lay.b)*smoothstep(.52,.22,lay.b)*smoothstep(.30,.62,patchy);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.905,.89,.862),worn*(.62+.60*patchy))*mix(vec3(1.),vec3(.95,.94,.922),torn)*(1.+.06*rim);
    // Prints and clods too small to resolve still speckle the sand, at any distance.
    float level=log2(max(px*2.6,.03)),whole=floor(level),part=level-whole;
    float crumb=mix(groundNoise(q*exp2(-whole)),groundNoise(q*exp2(-whole-1.)),part)*.55+mix(groundNoise(q*exp2(-whole-2.)+9.),groundNoise(q*exp2(-whole-3.)+9.),part)*.45;
    float still=${near?'mix(1.,smoothstep(.008,.05,px),sandWin)':'smoothstep(3.,14.,reach)'}*(1.-.55*smoothstep(.10,.60,px));
    diffuseColor.rgb*=1.+(crumb-.5)*${near?'(.10+.12*worn)':'(.13+.34*worn)'}*still;
    ${g.lamps?`// Sand that was watered at sunset is dark all through. White sand under white lamps is noon.
    diffuseColor.rgb*=vec3(.70,.652,.605);`:''}
    sheen_=wet;
   }
   ${near?`diffuseColor.rgb*=mix(1.,.10+1.80*grainy,1.25);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.515,.50)*(.7+.6*grainy),felt*.72);`:''}
   diffuseColor.rgb*=mix(vec3(.70,.668,.62),vec3(1.05,1.04,1.02),smoothstep(.12,.80,groundCavity));
  `).replace('#include <normal_fragment_maps>',`
   ${near?`// The floor is level: beside the lens the sheet alone says which way the sand faces.
   {vec3 up_=mix(inverseTransformDirection(normal,viewMatrix),vec3(0.,1.,0.),sandWin);
    normal=normalize(mat3(viewMatrix)*(up_-vec3(groundSlope.x,0.,groundSlope.y)*${n(soft,2)}));}`
   :'normal=normalize(normal-mat3(viewMatrix)*vec3(groundSlope.x,0.,groundSlope.y)*1.2);'}
  `).replace('#include <roughnessmap_fragment>',`
   float roughnessFactor=mix(.80,.97,groundCavity)-.12*sheen_;
  `).replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   material.specularColor*=.50;material.specularF90=.35;
  `).replace('#include <aomap_fragment>',`
   ${near?`// The shade in a print is lit by its own bright walls, and its depth is counted once, in the
   // light of the sky below and in the paint above. Counted a third time here it was a black hole in white sand.
   reflectedLight.directDiffuse*=mix(${course.night||lateUnderGlass(course)?'.72':n(.42+.7*(1-soft),2)},1.,sandShade)*mix(1.,groundCavity*1.16,.12);reflectedLight.directSpecular*=sandShade;`:''}
   ${g.lamps&&standard?`{// Each mast draws a long, faint streak of light on the damp lanes towards the lens.
    vec3 v_=normalize(vec3(cameraPosition.x-groundAt.x,cameraPosition.y,cameraPosition.z-groundAt.y)),n_=normalize(vec3(-groundSlope.x*.10,1.,-groundSlope.y*.10));float wet=.06+.42*sheen_;vec3 streak=vec3(0.);
    for(int i=0;i<4;i++){vec3 l_=vec3(i%2==0?-50.:50.,21.,i<2?-57.:57.)-vec3(groundAt.x,0.,groundAt.y);float d_=length(l_);l_/=d_;vec3 h_=normalize(l_+v_);float nh=max(0.,dot(n_,h_)),f_=.035+.965*pow(1.-max(0.,dot(v_,h_)),5.);
     streak+=(i%2==0?vec3(1.,.90,.74):vec3(.82,.93,1.))*f_*(pow(nh,18.)*.42+pow(nh,110.)*.55)*smoothstep(.0,.05,l_.y)*3600./(d_*d_+700.);}
    reflectedLight.directSpecular+=streak*wet*groundCavity*2.6;}`:''}
   reflectedLight.indirectDiffuse*=mix(1.,groundCavity,.55)*1.04;
   ${g.sun&&!g.lamps?`// In the shade only the blue sky was left and the sand turned to concrete. Light goes from grain to grain before it
   // comes out, and the sunlit floor beside the shade shines into it: both give the sand its own colour back.
   reflectedLight.indirectDiffuse*=vec3(1.10,1.01,.83);`:''}
   #ifdef STANDARD
   reflectedLight.indirectSpecular*=groundCavity*groundCavity;
   #endif
  `)
 }
 // The way of the harrow is written into the shader.
 mat.customProgramCacheKey=()=>['arena-sand',rake.x.toFixed(6),rake.width,g.width,box.half,box.long,box.mid,g.lamps?1:0,g.sun?1:0,soft.toFixed(2),standard?1:0,course.night||lateUnderGlass(course)?1:0].join('-')
 mat.needsUpdate=true
 return true
}

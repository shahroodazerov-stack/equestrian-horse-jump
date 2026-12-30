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
import {combOf,lines,wheels} from './comb'
import {gap,rowsLight,rowsOf,rowsPlace,rowsRead} from './sand-rows'
import {lateUnderGlass} from '../light/places'
import {later,type Later} from '../view/second'
import {marks,marksShader,rides,ridesShader} from './rides'
import {stops} from '../../content/circuit'
import {islandDiscs} from '../arena/real/islands'

// bed comes from tools/assets/tread.py: firm sand with what the hoofs threw up lying on it. prints and crumb come from
// tools/assets/ridden.py: sixteen single prints, and the crumbs of a scanned soil.
export type Sheets={albedo:T.Texture,ridden:T.Texture,bed?:T.Texture,prints?:T.Texture,crumb?:T.Texture,rows?:T.Texture}
// What web/ring-soil.ts knows about the ring.
export type Bed={width:number,length:number,mid:number,base:[number,number,number],colour:[number,number,number],sun?:T.Vector3,lamps?:boolean}

// One print, in metres on the floor (x to the right, z towards the entrance).
// (fx,fz) is the way the horse goes. depth 0 a graze .. 1 a landing on deep sand,
// shear: how many metres the foot slid, landing: the sand goes forward.
export type Press=(x:number,z:number,fx:number,fz:number,depth:number,shear:number,landing:boolean)=>void

// `steps` says how many texels a centimetre is, for all that looks as far as a hand is wide.
type Pane={texels:number,texel:number,span:number,live:number,half:number,steps:number,brim:number}
const block=32
const paneOf=(texels:number,texel:number):Pane=>{
 const brim=Math.ceil(.16/texel),margin=Math.max(64,Math.ceil((brim*2+4)/block)*block),live=texels-margin
 return {texels,texel,span:texels*texel,live,half:live*texel/2,steps:.01/texel,brim}
}
const wide_=paneOf(1024,.018),fine_=paneOf(1024,.005)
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
 const out=new Uint16Array(w*h*4),half=T.DataUtils.toHalfFloat,gates=court?[]:c.g.filter(g=>g.k),heaps=rake.apron&&!court?islandDiscs(c):[]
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
   const damp=.44*lane+.5+(bed.lamps?.30:0)+(rake.soaked-.42)*.5+.66*field(x*.10+31,z*.10)+.42*field(x*.31,z*.31+17)+.20*field(x*.9+5,z*.9)
   let wear=court?used.wear(x,z-bed.mid):used.wear(x,z),churn=Math.max(0,Math.min(1,(wear-.60)/.34));churn*=churn*(3-2*churn)
   if(old){const k=j*w+i;churn=old.fences[k];wear=Math.max(.35*wear,old.lines[k],churn,.92*gone!(i,j))
    // Below nought: nobody has been here at all, not even the drag.
    if(rake.apron){let d=9;for(const g of gates){const dx=x-g.p[0]-g.d[0]*g.l*.5,dz=z+g.p[1]+g.d[1]*g.l*.5,a=Math.abs(dx*g.d[0]-dz*g.d[1])-g.l*.5-2.1,b=Math.abs(dx*g.d[1]+dz*g.d[0])-g.w*.5-3.1;d=Math.min(d,Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(0,Math.max(a,b)))}
     for(const o of heaps)d=Math.min(d,Math.hypot(x-o.x,z-o.z)-o.r-1.1)
     const f=Math.max(0,Math.min(1,.5-d));churn=churn*(1-f)-f}}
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

// What a tractor and the boards leave, over which the prints come. The trodden sand itself is a tile of its own (`tread` below).
// Red: metres. Green: how much of the crumbled ground is pressed flat.
const plain=(rake:ReturnType<typeof harrow>,bed:Bed,box:RailBox,court:boolean,seed:number,rows:boolean)=>`
 uniform vec2 corner;uniform float span;uniform sampler2D sandLay;varying vec2 to;${grain}${rake.comb&&!court?combOf(rake,box,seed):''}
 void main(){
  vec2 p=corner+to*span;
  vec4 lay=texture2D(sandLay,vec2(p.x/${bed.width.toFixed(1)},(p.y-(${bed.mid.toFixed(1)}))/${bed.length.toFixed(1)})+.5);
  float n1=vn(p*.9),n2=vn(p*2.7+9.),n3=vn(p*7.3+3.),n4=vn(p*17.+5.),h=.012*(n1-.5)+.006*(n2-.5),flat_=0.;
  ${rake.comb&&!court?`// The teeth of the drag. Where horses go nothing of them is left.
  {vec4 c_=combOf(p,lay.r);float used=clamp(.08+1.3*lay.b+.5*(n2-.5)*lay.b+.34*(vn(p*.31+60.)-.45),0.,1.),s=c_.x+.05*(n1-.5)+.022*(n3-.5)+.012*(n4-.5),along=c_.y;
   ${rows?'':`float tooth=s*${(1/rake.spacing).toFixed(4)},ti=floor(tooth+.5),tf=tooth-ti,own=.25+.95*vn(vec2(ti*7.3,along*.9))*vn(vec2(ti*3.1+40.,along*4.3)+.5)*1.6,left=(1.-smoothstep(.22,.62,used))*${rake.comb.toFixed(2)};
   h+=.0056*(.5+.5*cos(6.2832*tf))*own*left;flat_=.45*left;`}
   float f=fract(s/${rake.width.toFixed(3)}),edge=min(f,1.-f)*${rake.width.toFixed(3)};h+=.012*exp(-edge*edge*160.)*(1.-.8*used)*(.2+n3)*n2;}`:''}
  ${court?'':`// The harrow cannot reach the foot of the boards. What it pushes there stays as a low, crumbling bank.
  vec2 k=abs(p-vec2(0.,${box.mid.toFixed(1)}))-vec2(${(box.half-11).toFixed(1)},${(box.long-11).toFixed(1)});float rail=11.-length(max(k,0.))-min(max(k.x,k.y),0.);
  float shore=max(0.,rail-.16*n2-.05*n4);shore=exp(-shore*shore*24.);h+=shore*(.030+.055*n2*n1+.014*n3);`}
  gl_FragColor=vec4(h,flat_,0.,1.);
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
 uniform sampler2D sheet;uniform float keep_;varying vec2 at;flat varying vec4 own,real_,pull_;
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
  // Whoever rode before has gone over the prints of the one before him, and the rest has run back: dents are left, and no
  // hoof can be read in them. Only what is fresh has its edge.
  if(own.z<1.5){h*=keep_;cut*=keep_*.94;}
  if(cut+abs(h)*400.<.02)discard;
  gl_FragColor=vec4(h,own.z<1.5?0.:cut*.85,0.,cut);
 }`
// Height into what the floor needs: slope, hollow, and the shade of the sun.
const settle=`
 uniform sampler2D raw_;uniform vec3 sun;uniform float texels,texel,steps,lamps;varying vec2 to;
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
  if(lamps<.5)for(int i=0;i<8;i++){float t=steps*(.6+float(i)*(.55+.12*float(i))),over=at(way*t)-h-rise*t*texel;dark=max(dark,over/(.0009+t*texel*.10));}
  // The rows of lamps of a hall, as in the tile below.
  else{float all=0.,weigh=0.;for(int k=0;k<6;k++){float a_=float(k)*1.0472+.4,part=1.+.75*cos(a_-1.1),up_=.62+.26*float(k-(k/3)*3),cover=0.;vec2 to_=vec2(cos(a_),sin(a_));
   for(int i=1;i<7;i++){float t=steps*float(i)*(.5+.14*float(i)),over=at(to_*t)-h-up_*t*texel-.0003;cover=max(cover,over/(.0014+t*texel*.10));}
   all+=part*clamp(cover,0.,1.);weigh+=part;}dark=clamp(2.3*all/weigh-.04,0.,1.4);}
  gl_FragColor=vec4(clamp(s*.42+.5,0.,1.),min(1.,hollow*1.25)*(1.-mix(.6,.82,lamps)*clamp(dark,0.,1.)),1.-clamp(me.g,0.,1.));
 }`

// The trodden sand: a tile of ten metres, worked out print by print in tools/assets/tread.py. The card reads slope, hollow and
// the shadow of this hour's sun from its heights once, and from then on every grain of the ring comes out of it.
const tread=`
 uniform sampler2D raw_;uniform vec3 sun;uniform float texels,sunny;varying vec2 to;
 float at(vec2 d){return (texture2D(raw_,to+d/2048.).r*255.-128.)*(${tall_});}
 void main(){
  float h=at(vec2(0.)),texel=${(10.24/2048).toFixed(5)};
  vec2 s=vec2(at(vec2(1.,0.))-at(vec2(-1.,0.)),at(vec2(0.,1.))-at(vec2(0.,-1.)))/(2.*texel);
  float near=0.,wide=0.,broad=0.;
  for(int i=0;i<8;i++){float a=float(i)*.7854+.2;vec2 d=vec2(cos(a),sin(a));near+=at(d*2.6);wide+=at(d*7.);broad+=at(d*16.);}
  // Air gets into a wide dent from everywhere. What is dark is the foot of a crumb and the crack between two.
  float n_=h-near*.125,w_=h-wide*.125,b_=h-broad*.125,hollow=clamp(.86+92.*n_+17.*w_+3.*b_,.16,1.);
  float dark=0.;if(sunny>.5){float rise=max(.12,sun.y/length(sun.xz));vec2 way=normalize(sun.xz);
   for(int i=1;i<22;i++){float t=float(i)*(.8+.05*float(i)),over=at(way*t)-h-rise*t*texel-.0012;dark=max(dark,over/(.0022+t*texel*.06));}}
  // A lump that has been thrown up is damp from below, and darker than what it lies on. Under many lamps that is all there is to say.
  float own=smoothstep(.0,.85,texture2D(raw_,to).g);
  // Lamps hang in rows on every side, more of them on one: each takes a piece of the light away behind a crumb, and what is left
  // in the crack between two is nearly nothing.
  if(sunny<.5){float all=0.,weigh=0.;
   for(int k=0;k<8;k++){float a=float(k)*.7854+.4,part=1.+.75*cos(a-1.1),rise=.62+.30*float(k-(k/3)*3),cover=0.;vec2 way=vec2(cos(a),sin(a));
    for(int i=1;i<9;i++){float t=float(i)*(.75+.10*float(i)),over=at(way*t)-h-rise*t*texel-.0004;cover=max(cover,over/(.0016+t*texel*.10));}
    all+=part*clamp(cover,0.,1.);weigh+=part;}
   dark=clamp(1.9*all/weigh-.04,0.,1.);}
  dark=1.-(1.-dark)*(1.-own*mix(.16,.12,sunny));
  gl_FragColor=vec4(clamp(s*.42+.5,0.,1.),hollow,1.-clamp(dark,0.,1.));
 }`
const tile_=10.24
function treadOf(bed:Bed,height:T.Texture|undefined,texels:number,many:number){
 const to=new T.WebGLRenderTarget(texels,texels,{depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:8});to.texture.name='Trodden sand'
 let done=false
 // In a hall no sun is there to give a crumb its shadow: what lies on the sand is dark by itself.
 const low=many||!bed.sun||bed.sun.y>.97*bed.sun.length()
 return {texture:to.texture,again(){done=false},dispose(){to.dispose()},
  make(r:T.WebGLRenderer){
   if(done||!height)return;done=true
   const m=new T.Mesh(quad(),raw({uniforms:{raw_:{value:height},sun:{value:bed.sun?.clone()??new T.Vector3(0,1,0)},sunny:{value:low?0:1}},vertexShader:flat,fragmentShader:tread})),s=new T.Scene();m.frustumCulled=false;s.add(m)
   const was=r.getRenderTarget(),cube=r.getActiveCubeFace(),level=r.getActiveMipmapLevel(),shadows=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false
   try{r.setRenderTarget(to);r.render(s,new T.Camera())}finally{r.shadowMap.autoUpdate=shadows;r.setRenderTarget(was,cube,level);m.geometry.dispose();m.material.dispose()}
  }}
}

type Rect=[number,number,number,number] // whole texels of the world, x and z from .. to
// What a lens sees of a floor: from where it stands, the way it looks, and how far to the sand
// at the lower edge of the picture (`first`) and in the middle of it (`hit`).
type Look={x:number,z:number,dx:number,dz:number,first:number,hit:number,zoom:number}
// The fine sheets. They wrap around: a place in the ring always has the same
// texel, so a step forward only draws the strip that comes into view.
function closeUp(c:Course,bed:Bed,lay:T.Texture,{prints:shapes,rows}:Sheets,floor:ReturnType<typeof treadOf>,many:number){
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
 const corner={value:new T.Vector2()},span={value:wide_.span},texels_={value:wide_.texels},texel_={value:wide_.texel},steps={value:1},raw_={value:null as T.Texture|null}
 const ground=new T.Mesh(quad(),raw({uniforms:{corner,span,sandLay:{value:lay}},vertexShader:flat,fragmentShader:plain(rake,bed,railBox(c),court,c.circuit?.site??0,!!rows)}))
 const prints=new T.Mesh(geo,raw({uniforms:{corner,span,sheet:{value:shapes??null},keep_:{value:many?.36+.40*(1-rake.loose):.36}},vertexShader:printVertex,fragmentShader:printFragment,transparent:true,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}))
 const last=new T.Mesh(quad(),raw({uniforms:{raw_,texels:texels_,texel:texel_,steps,sun:{value:bed.sun?.clone()??new T.Vector3(0,1,0)},lamps:{value:many?1:0}},vertexShader:flat,fragmentShader:settle}))
 const parts=[ground,prints,last],eye=new T.Camera(),stage=parts.map(m=>{m.frustumCulled=false;const s=new T.Scene();s.add(m);return s})
 prints.renderOrder=1
 const lie=stage[0];lie.add(prints)
 const grow=([a,b,c0,d]:Rect,n:number):Rect=>[a-n,b-n,c0+n,d+n]
 let drawn=0
 // Both panes run sequentially and overwrite every dirty texel+brim before settling into `done`,
 // so they share one scratch height target instead of holding two resident RG16F buffers.
 const scratchTexels=Math.max(wide_.texels,fine_.texels)
 const tall=new T.WebGLRenderTarget(scratchTexels,scratchTexels,{depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,type:T.HalfFloatType,format:T.RGFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
 tall.texture.name='Height of the sand';tall.scissorTest=true
 // One sheet around the lens. `where` says how far ahead its middle lies.
 function sheetOf({texels,texel,live,half,brim,...pane}:Pane,name:string,where:(l:Look)=>number){
  const target=(o:T.RenderTargetOptions,name:string)=>{const t=new T.WebGLRenderTarget(texels,texels,{depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,...o});t.texture.name=name;t.scissorTest=true;return t}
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
    started=true
    for(const w of work)piece(r,grow(w,brim))
    work.forEach((w,i)=>finish(r,w,i===work.length-1))
   },
   dispose(){done.dispose()}
  }
 }
 // The wide one lies where the lens looks. The fine one begins at the lower edge of the picture, where a grain is largest.
 const broad=sheetOf(wide_,'sand',l=>Math.min(Math.max(wide_.half-2.2,5.2*l.zoom),Math.max(l.hit,wide_.half-2.2)))
 const close=sheetOf(fine_,'sand close by',l=>l.first+fine_.half*.70),sheets=[broad,close]
 const touch=(x:number,z:number)=>{for(const s of sheets)s.touch(x,z)},spoil=(empty=false)=>{for(const s of sheets)s.spoil(empty)}
 let known:T.WebGLRenderer|undefined;const again=()=>{floor.again();spoil(true)}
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
  try{floor.make(r);for(const s of sheets)s.update(r,look)}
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
 return {relief:broad.relief,close:close.relief,follow,plough,slide,told:false,trough,area:broad.area,closeArea:close.area,update,get drawn(){return drawn},get count(){return count},
  press(...a:Parameters<Press>){
   const n=count;press(...a);if(n===count)return
   geo.instanceCount=count;for(const b of [place,how]){b.addUpdateRange(n*4,4);b.needsUpdate=true}
   touch(a[0],a[1])
  },
  clear(){own.clear();trough([]);if(ploughed.length){for(let i=0;i<ploughed.length;i++)lane(lanes+i,0,0,0,0,0);ploughed.length=0;turn=0;spoil()};if(count!==before){count=before;geo.instanceCount=count;spoil()}},
  dispose(){known?.domElement.removeEventListener?.('webglcontextrestored',again);tall.dispose();for(const m of parts){m.geometry.dispose();(m.material as T.Material).dispose()}for(const s of sheets)s.dispose()}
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
   const damp=from(page[k+1]);page[k+1]=to(damp+(Math.min(damp,.3)-damp)*(1-keep));page[k+2]=to(from(page[k+2])*(.4+.6*keep));const torn=from(page[k+3]);if(torn>0)page[k+3]=to(torn*keep)
  }
 }
}

// ---- the floor itself
const tiles=new WeakMap<T.Material,ReturnType<typeof treadOf>>(),furrows=new WeakMap<T.Material,ReturnType<typeof rowsOf>>()
// Before the floor is drawn: the tile once, and beside the lens whatever has come into view.
export const draws=(m:T.Material,r:T.WebGLRenderer,lens:T.Camera)=>{furrows.get(m)?.make(r);const near=beds.get(m);if(near)near.update(r,lens);else tiles.get(m)?.make(r)}
export function arenaSand(mat:T.MeshStandardMaterial|T.MeshLambertMaterial,g:Bed,sheets:Sheets){
 const {albedo,bed:height,crumb}=sheets
 const course=courses.get(mat);if(!course)return false
 mat.normalMap=null;mat.bumpMap=null
 const standard=mat instanceof T.MeshStandardMaterial
 if(standard){mat.roughness=1;mat.metalness=0}
 // Many lamps from all sides light a hollow a little, one sun not at all.
 const site=course.circuit?.site??0,court=course.mode===1,lay=layout(course,g),rake=harrow(site),box=railBox(course),many=g.lamps||!g.sun||stops[site].hall||lateUnderGlass(course)?1:0,tile=treadOf(g,height,1024,many),near=standard?closeUp(course,g,lay,sheets,tile,many):undefined
 if(rake.low&&g.sun&&g.sun.y<.4*g.sun.length()&&rake.comb&&!court)rake.grit*=rake.low;else rake.low=0
 const ring_=[-box.half,box.half,box.mid-box.long,box.mid+box.long]
 const drag=sheets.rows&&rake.comb&&!court?rowsOf(sheets.rows,standard):undefined,upright=!!rake.upright&&standard,before=rake.rides&&!court?rides(course,g,rounds):undefined,trod=rake.marks&&standard&&!court?marks(course,g,earlier,ring_):undefined
 if(drag){const all=tile.again;tile.again=()=>{all();drag.again()}}
 tiles.set(mat,tile);if(near)beds.set(mat,near);if(drag)furrows.set(mat,drag)
 mat.addEventListener('dispose',()=>{lay.dispose();near?.dispose();tile.dispose();drag?.dispose();before?.dispose();trod?.dispose()})
 const page=lay.image.data as Uint16Array;let first:Uint16Array|undefined
 crews.set(mat,gone=>{first??=page.slice();page.set(first);smoothed(page,lay.image.width,g,gone);lay.needsUpdate=true})
 const mean=[.3403,.265,.1567],n=(v:number,d=3)=>v.toFixed(d),felt_=g.sun?[g.sun.x,g.sun.z].map(v=>v/Math.max(.35,g.sun!.y)*(many?.004:.009)):[.004,.004],comb=court?0:rake.comb,{loose,crumbs,swept,strewn}=rake,turned=!near||!height?0:rake.turned
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{groundColour:{value:albedo},sandLay:{value:lay},sandTile:{value:tile.texture},...(drag?{sandRows:{value:drag.texture}}:{}),...(before?{sandRides:{value:before}}:{}),...(trod?{sandMarks:{value:trod}}:{}),sandBase:{value:new T.Vector3(...g.base)},groundTint:{value:new T.Vector3(...g.colour.map((v,i)=>v/g.base[i]*(g.lamps?1.16:1)))},
   ...(near?{sandNear:{value:near.relief},sandGrain:{value:crumb??null},sandHeight:{value:height??null},sandArea:{value:near.area},sandFine:{value:near.close},sandFineArea:{value:near.closeArea}}:{})})
  shader.vertexShader='varying vec2 groundAt;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n groundAt=(modelMatrix*vec4(transformed,1.)).xz;')
  shader.fragmentShader=`
   varying vec2 groundAt;
   uniform sampler2D groundColour,sandLay,sandTile${before?',sandRides':''}${trod?',sandMarks':''}${near?',sandNear,sandFine,sandGrain,sandHeight':''};${drag?'uniform highp sampler2DArray sandRows;':''}${near?'uniform vec4 sandArea,sandFineArea;':''}
   uniform vec3 groundTint,sandBase;
   vec2 groundSlope;${rake.low?"vec3 sandLow=vec3(1.);":""}float groundCavity,sandShade=1.,sandWin=0.;
   float groundHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float groundNoise(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(groundHash(i),groundHash(i+vec2(1.,0.)),f.x),mix(groundHash(i+vec2(0.,1.)),groundHash(i+1.),f.x),f.y);}${upright?`
   // A lump of sand stands up. Seen along the ground it stays as high as it is wide, while a speck that is painted flat on the floor
   // shrinks to a dash. Far away the specks are therefore drawn out along the line of sight, as long as a pixel is deep there. The
   // directions are fixed in the ground, sixteen of them, and one goes over into the next, so that nothing swims when the lens moves.
   vec4 way2_;vec3 turn2_;
   float standing(vec2 q,float fine_,float long_,float seed_){float l=log2(max(fine_,.010)),i=floor(l),h=l-i,a=exp2(-i),k=a*exp2(-max(0.,floor(log2(max(long_/max(fine_,.001),1.))+turn2_.z+.5))),b=k*.5;
    vec2 u=vec2(dot(q,vec2(-way2_.y,way2_.x)),dot(q,way2_.xy)),v=vec2(dot(q,vec2(-way2_.w,way2_.z)),dot(q,way2_.zw));
    float m=mix(groundNoise(vec2(u.x*a,u.y*k)+seed_),groundNoise(vec2(u.x*a*.5,u.y*b)+seed_),h),n=mix(groundNoise(vec2(v.x*a,v.y*k)+seed_+19.),groundNoise(vec2(v.x*a*.5,v.y*b)+seed_+19.),h);
    return .5+((m-.5)*turn2_.x+(n-.5)*turn2_.y)/length(turn2_.xy);}`:''}
   ${comb?combOf(rake,box,site):''}
   ${drag?rowsRead(many?undefined:g.sun):''}
  `+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 q=groundAt,qx_=dFdx(q),qy_=dFdy(q);float ax_=length(qx_),ay_=length(qy_),px=sqrt(ax_*ay_),thin=max(min(ax_,ay_),max(ax_,ay_)/8.);
   ${upright?'{vec2 e_=q-cameraPosition.xz;float t_=atan(e_.y,e_.x)*5.0929582,i_=floor(t_);vec2 k_=vec2(i_,i_+1.)*.19634954;way2_=vec4(cos(k_.x),sin(k_.x),cos(k_.y),sin(k_.y));float w_=smoothstep(.2,.8,t_-i_);turn2_=vec3(1.-w_,w_,.8*(groundNoise(q*.7+83.)-.5));}':''}
   vec4 lay=texture2D(sandLay,vec2(q.x/${n(g.width,1)},(q.y-(${n(g.mid,1)}))/${n(g.length,1)})+.5);
   float a1_=groundNoise(q*.31+5.),a2_=groundNoise(q*.9),a3_=groundNoise(q*2.9+7.),patchy=a2_*.55+a3_*.45;
   float worn=smoothstep(.06,.86,lay.b+.42*(patchy-.5)*(.25+lay.b));
   // Loose sand is crumbled all over. Firm sand is, where horses were, and smooth in between.
   float lie=a1_*.35+a2_*.35+a3_*.30,much=mix(.42+.58*smoothstep(.30,.66,lie+.45*(lay.b-.3)),1.,${n(loose*loose)})*${n(.5+.5*loose)},felt=0.,grainy=.5;
   ${many?`// Where the tractor was last it lies flat, and what went over it since shows: single tracks, crossings, places where one turned.
   float went_=mix(1.,smoothstep(.36,.70,.50*worn+.36*groundNoise(q*.62+31.)+.30*groundNoise(q*1.7+9.)),${n(swept)});much*=.16+.84*went_;`:''}
   ${near?`vec2 fray=vec2(0.);vec4 d_=vec4(.5,.5,1.,1.);
   vec2 off=abs(q-sandArea.xy);sandWin=sandArea.w*(1.-smoothstep(sandArea.z-2.,sandArea.z-.4,max(off.x,off.y)));
   if(sandWin>0.){
    // Beside the lens lie the prints themselves, and the lines of the drag. What a sole has pressed is flat.
    off=abs(q-sandFineArea.xy);float fine=sandFineArea.w*(1.-smoothstep(sandFineArea.z-.85,sandFineArea.z-.25,max(off.x,off.y)));
    vec2 rag_=.004*vec2(groundNoise(q*90.)-.5,groundNoise(q*90.+17.)-.5);
    if(fine<1.)d_=texture2D(sandNear,(q+rag_)*${n(1/wide_.span,7)});
    if(fine>0.)d_=mix(d_,texture2D(sandFine,(q+rag_)*${n(1/fine_.span,7)}),fine);
    d_=mix(vec4(.5,.5,1.,1.),d_,sandWin);
   }
   much*=d_.w;`:''}
   ${strewn<1?`float strewn_=mix(1.,.07+.93*smoothstep(.44,.66,.46*worn+.36*groundNoise(q*.41+71.)+.24*groundNoise(q*1.9+13.)),${n(1-strewn)});much*=strewn_;`:''}
   // Two turned pieces of the trodden tile lie side by side in patches of some metres, so that nothing repeats.
   bool other=groundNoise(q*.23+11.)*.62+a2_*.28+groundNoise(q*7.1)*.10>.5;
   mat2 turn_=other?mat2(${n(.2588/11.3,7)},${n(.9659/11.3,7)},${n(-.9659/11.3,7)},${n(.2588/11.3,7)}):mat2(${n(1/tile_,7)},0.,0.,${n(1/tile_,7)});vec2 lies_=other?vec2(.41):vec2(0.);
   vec2 gx_=turn_*qx_,gy_=turn_*qy_,at_=q;
   ${comb?'vec4 comb_=combOf(q,lay.r);':''}${drag?rowsPlace(rake.width,comb)+(near?'rows_*=mix(1.,d_.w,.9);':''):''}
   ${near?`// A crumb stands up. Somebody who looks along the ground sees its side and not what lies behind it, and that is what makes
   // sand sand and not a carpet with a pattern. Beside the lens the look is followed down into the relief.
   float stand_=1.-smoothstep(.007,.014,${upright?'max(ax_,px*.40)':'px'});
   if(stand_>0.&&${drag?'max(much,rows_)':'much'}>.02){
    vec2 out_=(cameraPosition.xz-q)/max(.05,cameraPosition.y);out_*=min(1.,15./max(length(out_),.001));
    float top_=.0125,rise_=top_,was_=0.,h_=0.,step_=top_*2./8.,fine_=min(ax_,ay_)/${n(tile_,3)},deep=min(1.,much*1.25)*stand_*${tall_}*255.;${drag?`bool ridge_=rows_>.5;deep*=ridge_?1./max(.2,min(1.,much*1.25))*(2.*rows_-1.):max(0.,1.-2.*rows_);`:''}vec2 g1_=vec2(fine_,0.),g2_=vec2(0.,fine_);
    for(int i=0;i<9;i++){h_=clamp(((${drag?'ridge_?textureGrad(sandRows,vec3(furrow_+lead_*(out_*rise_),0.),g1_*2.,g2_*4.).a:':''}textureGrad(sandHeight,turn_*(q+out_*rise_)+lies_,g1_,g2_).r)-.502)*deep,-top_,top_);if(h_>=rise_)break;was_=rise_-h_;rise_-=step_;}
    float in_=max(h_-rise_,0.);rise_+=step_*in_/max(in_+was_,1e-5);at_=q+out_*clamp(rise_,-top_,top_);
    gx_=mix(gx_,g1_*1.2,stand_);gy_=mix(gy_,g2_*1.2,stand_);${drag?'furrow_+=lead_*(at_-q);':''}
   }`:''}
   // A lens keeps the contrast of the crumbs far down the ring. The smaller pictures of a texture lose it, so what they still know
   // is brought back to size.
   vec4 calm_=textureLod(sandTile,vec2(.5),12.),f=textureGrad(sandTile,turn_*at_+lies_,gx_,gy_);
   if(other){f.xy-=.5;f.xy=vec2(.2588*f.x+.9659*f.y,.2588*f.y-.9659*f.x)+.5;}
   float far_=clamp(log2(max(thin,max(ax_,ay_)*.35*(${near?'1.-stand_':'1.'}))/${n(tile_/2048,5)}),0.,6.),gain=1.+.26*far_,deep_=1.+${many?'.38':'.4'}*far_;
   groundSlope=(f.xy-.5)*1.95*gain*much;
   vec2 pits=clamp(calm_.zw+(f.zw-calm_.zw)*deep_,0.,1.);groundCavity=mix(1.,pits.x,min(1.,much*${n(many?.9+rake.clod:1.25*rake.pits)}));${many?`// A lump ends where it ends, also where a point of the tile is larger than one of the picture.
   float thrown_=1.-pits.y;thrown_*=min(1.,much*1.9)*(1.-.30*smoothstep(.008,.040,px));
   // Between them lie as many again of half the size, thickest where horses have gone.
   {const vec2 t_=vec2(.9135,.4067)*${n(1.83/tile_,7)};mat2 half_=mat2(t_.x,t_.y,-t_.y,t_.x);vec4 m_=textureGrad(sandTile,half_*at_+vec2(.53,.17),half_*qx_*.8,half_*qy_*.8),c_=calm_;
    float dense_=clamp(.30+.95*worn+.55*(a3_-.45),0.,1.)*(.08+.92*went_)${strewn<1?'*strewn_':''};vec2 s_=(m_.xy-.5)*1.95*gain*dense_*.8;groundSlope+=vec2(dot(s_,vec2(.9135,.4067)),dot(s_,vec2(-.4067,.9135)));
    m_.zw=clamp(c_.zw+(m_.zw-c_.zw)*(deep_+.3),0.,1.);groundCavity*=mix(1.,m_.z,dense_*.8);thrown_=max(thrown_,(1.-m_.w)*dense_*(1.-.30*smoothstep(.006,.030,px)));}`:`sandShade=mix(1.,pits.y,min(1.,much*${n(1.1*rake.pits)}));`}
   ${turned?`// What a hoof has kicked out of the ground is damp and dark. It lies in patches where horses have gone, big lumps and small ones,
   // and dries in an hour: between the patches the sand is pale again.
   float gone_=smoothstep(.40,.66,.42*worn+.40*groundNoise(q*.55+31.)+.34*groundNoise(q*1.6+9.)),kicked_=0.;
   // One plain reading each, not eight along the look: a lump has no fine edge to lose, and where nobody rode there is none.
   if(gone_>.03){float lod_=max(0.,log2(max(thin,max(ax_,ay_)*.30)*float(textureSize(sandHeight,0).x)/${n(tile_)}));
   kicked_=smoothstep(.10,.70,textureLod(sandHeight,turn_*at_+lies_,lod_).g)*(.10+.90*gone_);
   {const vec2 t_=vec2(.9135,.4067)*${n(2.1/tile_,7)};mat2 half_=mat2(t_.x,t_.y,-t_.y,t_.x);float dense_=smoothstep(.36,.62,.5*gone_+.5*groundNoise(q*2.6+3.));
    if(dense_>.02)kicked_=max(kicked_,smoothstep(.10,.65,textureLod(sandHeight,half_*at_+vec2(.53,.17),lod_+.75).g)*dense_*.95);}
   kicked_=min(1.,kicked_*(1.+.12*far_));}`:''}
   ${drag?`float d_w_=${near?'mix(1.,d_.w,.8)':'1.'};`+rowsLight(!many,many?1:rake.pits,Math.max(0,loose*1.6-.6)*strewn):''}
   ${near?`if(px<.03){
    // Crumbs and grains of a metre and a half, read twice and turned.
    vec2 q2=vec2(.8193*at_.x-.5734*at_.y,.5734*at_.x+.8193*at_.y)*.554+.37;
    vec4 f1=texture2D(sandGrain,at_*.66666667),f2=texture2D(sandGrain,q2);
    float pick=smoothstep(.45,.55,groundNoise(q*1.1+3.)*.7+groundNoise(q*4.3)*.3),close=1.-smoothstep(.008,.03,px);
    vec2 s1=(f1.xy-.5)*2.,s2=(f2.xy-.5)*2.;s2=vec2(.8193*s2.x+.5734*s2.y,.8193*s2.y-.5734*s2.x);
    fray=mix(s1,s2,pick)*close;grainy=mix(.5,mix(f1.z,f2.z,pick),close*.8);felt=max(f1.w*(1.-pick),f2.w*pick)*close;
   }
   groundSlope+=(d_.xy-.5)*2.381+fray*.55;groundCavity*=d_.z;
   // Between the lumps lie smaller ones, down to the grain. The same tile at a third of its size has them.
   float small_=1.-smoothstep(${many?'.012,.034':rake.near?'.007,.020':'.0035,.010'},px);
   if(small_>0.){vec4 e_=texture2D(sandTile,vec2(.7986*at_.x+.6018*at_.y,.7986*at_.y-.6018*at_.x)*${n(3.3/tile_,6)}+.19);vec2 s_=(e_.xy-.5)*1.7;
    groundSlope+=vec2(.7986*s_.x-.6018*s_.y,.7986*s_.y+.6018*s_.x)*small_*(.3+.7*much);small_*=.35+.65*much;
    groundCavity*=mix(1.,min(1.,e_.z*1.12),small_*${n(many?.9:.9*rake.pits)});${many?'thrown_=max(thrown_*.62,smoothstep(.12,.55,1.-e_.w)*small_);':`sandShade*=mix(1.,e_.w,small_*${n(.85*rake.pits)});`}}`:''}
   ${rake.rolled?`// Smooth as a floor over ten metres, and beside that churned, where everybody turned: photographs from a stand never show one grain from board to board. Under the horse a
   // smooth place still has its grain.
   float even_=mix(1.,.25+1.15*smoothstep(.38,.72,.46*groundNoise(q*.085+11.)+.22*groundNoise(q*.27+3.)+.12*a1_+.20*worn),${n(rake.rolled)}*(.30+.70*smoothstep(.003,.012,px)));
   groundSlope*=even_;groundCavity=mix(1.,groundCavity,min(1.,even_));sandShade=mix(1.,sandShade,min(1.,even_));${turned?'kicked_*=min(1.,1.15*even_);':''}`:''}
   // The photograph gives the single grains, the ring its colour. In photographs the ground is one calm colour from board to
   // board: what has been ridden on shows by its crumbs, hardly by its shade.
   vec3 photo=texture2D(groundColour,at_*.62).rgb,ring=texture2D(map,vMapUv,1.1).rgb;
   float speck=dot(photo,vec3(.3,.6,.1))/${n(mean[0]*.3+mean[1]*.6+mean[2]*.1,4)};
   // Only what is really dark comes from the painted map: the shadow under a fence and along the boards.
   float less=1.-dot(ring,vec3(.3,.6,.1))/dot(sandBase,vec3(.3,.6,.1));
   diffuseColor.rgb*=groundTint*sandBase*(1.-less*mix(.0,.62,smoothstep(.66,.92,less)))*mix(1.,speck,${many?'.62':'.42'});
   {
    // Dry sand lies on top, damp sand below. It shows where it has been turned up, and where the water cart went last.
    float torn=smoothstep(.20,.95,lay.a+(.42*(groundNoise(q*2.1+51.)-.5)+.34*(groundNoise(q*5.7+13.)-.5))*smoothstep(.0,.25,lay.a));
    float wet=smoothstep(.40,.86,lay.g+.20*(patchy-.5)+.10*(groundNoise(q*11.)-.5));
    diffuseColor.rgb*=mix(vec3(1.),vec3(.88,.86,.83),clamp(wet*${n(rake.soaked)}*.5+torn*.34+.34*(1.-pits.x)*much,0.,1.))*(1.+.05*(a1_-.5)+.05*(a2_-.5));
    ${many?`diffuseColor.rgb*=mix(vec3(1.),vec3(${rake.lump.map(v=>n(1-(1-v)*rake.clod)).join()}),thrown_);`:''}
    ${turned?`diffuseColor.rgb*=mix(vec3(1.),vec3(${rake.lump.map(v=>n(v)).join()}),kicked_*${n(turned)});`:''}
    // The passes of the drag, one a little lighter than the next, as from the stands.
    ${!court&&comb&&rake.bands?`{float s_=comb_.x/${n(rake.width)},p_=floor(s_),z_=.05+min(.3,px);diffuseColor.rgb*=1.+(1.-.6*worn)*${n(rake.bands)}*(mix(groundHash(vec2(p_,3.)),groundHash(vec2(p_+1.,3.)),smoothstep(1.-z_,1.,s_-p_))-.5)*vec3(1.12,1.,.72);}`:''}
    ${court||comb?'':`vec2 way=vec2(${n(rake.x,6)},${n(rake.z,6)});float s_=(dot(q,way)+lay.r)/${n(rake.width)},p_=floor(s_),t_=s_-p_,z_=.08+px;
    diffuseColor.rgb*=1.+(1.-.7*worn)*.045*(mix(groundHash(vec2(p_,3.)),groundHash(vec2(p_+1.,3.)),smoothstep(1.-z_,1.,t_))-.5);`}
    ${comb?lines(drag?{...rake,spacing:gap}:rake,comb,!!drag):''}${comb&&rake.wheels?wheels(box,site,rake.wheels):''}${before&&rake.rides?ridesShader(g,rake.rides,rake.apron):''}${trod?marksShader(ring_,rake.marks):''}
    ${g.lamps?`// Sand that was watered at sunset is dark all through. White sand under white lamps is noon.
    diffuseColor.rgb*=vec3(.80,.77,.73);`:''}
   }
   ${near?`diffuseColor.rgb*=.30+1.40*grainy;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.515,.50)*(.7+.6*grainy),felt*${n(.10+.3*(1-loose))});`:''}
   ${crumbs?`// Dark grains, threads of felt and bits of hoof lie in it everywhere. They only grow with the distance.
   {${upright?'float chip=0.;if(groundNoise(q*.9+3.)>.45)chip=smoothstep(.80,.90,standing(q,max(ax_*2.6,.04),max(ax_*2.6,.04)*.7*ay_/ax_,23.));':`float g_=log2(max(px*1.05,.0052)),i_=floor(g_),h_=g_-i_,a_=exp2(-i_)*.17;
    float chip=smoothstep(.76,.86,mix(groundNoise(q*a_+23.),groundNoise(q*a_*.5+23.),h_)*.62+mix(groundNoise(q*a_*2.4+5.),groundNoise(q*a_*1.2+5.),h_)*.38)*step(.42,groundNoise(q*a_*.31+3.));`}
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.44,.43,.44),chip*${n(crumbs)}*(1.-.5*smoothstep(.05,.25,px)));}`:''}
   ${rake.trails?`// Whoever rode here before him rode in curves, twenty and thirty metres to a turn. A stride's breadth of sand was pressed or thrown up along each, and
   // that is what one sees from a stand: long bows across each other, some pale, some with all the crumbs in them. Close by they are lost.
   float bows_=.5;{vec2 b_=q+2.2*vec2(a1_-.5,a2_-.5);float far_=smoothstep(.003,.012,px),sum_=0.,all_=.001;
    for(int i=0;i<3;i++){float k_=.55+float(i)*1.05,o_=float(i)*17.3;vec2 d_=vec2(cos(k_),sin(k_)),e_=vec2(-d_.y,d_.x);float v_=dot(b_,e_),u_=dot(b_,d_)+(i==1?-.017:.021)*v_*v_,m_=smoothstep(.42,.66,groundNoise(q*.075+o_));
     sum_+=m_*(.62*groundNoise(vec2(u_*1.15+o_,v_*.055))+.38*groundNoise(vec2(u_*3.1+o_,v_*.13+4.)));all_+=m_;}
    bows_=mix(.5,smoothstep(.26,.74,(sum_+.5*.45)/(all_+.45)),far_);diffuseColor.rgb*=1.+${n(rake.trails*.20)}*(bows_-.5)*vec3(1.05,1.,.90);}`:''}
   ${rake.grit?`// From across the ring every crumb is a speck, light on one side and dark on the other, never smaller than what a lens can draw.
   {float g_=log2(max(px*1.7,.010)),i_=floor(g_),h_=g_-i_,a_=exp2(-i_),w_=smoothstep(${rake.near?'.006,.022':'.004,.016'},px)*${n(rake.grit)}${rake.rolled?'*even_':''};
    // Close by there is nothing of it, and nothing is reckoned.
    if(w_>.004){${upright?'float s0_=max(ax_*1.4,.026),s1_=s0_*.8*ay_/ax_,still_=1.-.68*smoothstep(.040,.115,ax_),n_=standing(q,s0_,s1_,41.),m_=standing(q,s0_*2.3,s1_*2.3,9.)':'float n_=mix(groundNoise(q*a_+41.),groundNoise(q*a_*.5+41.),h_),m_=mix(groundNoise(q*a_*.43+9.),groundNoise(q*a_*.215+9.),h_)'},spot_=smoothstep(.66,.84,.60*n_+.40*m_)*${rake.trails?`mix(.35+.65*smoothstep(.36,.62,.5*a3_+.5*worn),.07+1.15*smoothstep(.22,.74,.26*a3_+.10*a1_+.62*worn)*(1.75-1.5*bows_),${n(rake.trails)})`:'(.35+.65*smoothstep(.36,.62,.5*a3_+.5*worn))'};
    diffuseColor.rgb*=1.+w_*${upright?'(1.07-.45*smoothstep(.012,.030,ax_))*still_':'.40'}*(n_-.5);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(${rake.lump.map(v=>n(v*.72)).join()}),spot_*min(1.,w_)*${upright?'.9*still_':'.9'});}}`:''}
   ${rake.low?`// In low sun the lumps and the ridges of the drag, a hand to an arm long, throw shadows. From a stand they lie on the sand as light and dark
   // patches. Only the sun makes them, so there are none in the shade of a roof.
   {float far_=smoothstep(.006,.022,px);
    if(far_>.01){float rough_=.55+.9*smoothstep(.30,.70,.6*groundNoise(q*.23+71.)+.4*a2_),fine_=1.-smoothstep(.05,.14,px),
     lump_=.62*(groundNoise(vec2(comb_.x*3.1,comb_.y*.8)+17.)-.5)+.70*(groundNoise(q*5.3+61.)-.5)+1.15*(groundNoise(q*12.7+3.)-.5)*fine_;
     // The dark is deep and narrow, the light wide and pale: dry sand on top, the shade of a clod behind it.
     lump_=lump_>0.?.55*lump_:1.05*lump_;sandLow=vec3(max(.35,1.+far_*rough_*lump_));}}`:''}
   ${rake.chips&&near?`// Felt, cut small, holds this sand together. The flakes come to the top and lie there like leaves: pale, each at its own slant,
   // with its shadow on one side. From twenty metres they are one colour with the sand.
   {float seen_=1.-smoothstep(.006,.020,px),over_=0.,foot_=0.,pale_=1.;vec2 tip_=vec2(0.);
    if(seen_>0.)for(int i=0;i<3;i++){
     float s_=i==0?17.:i==1?25.:37.,k_=.61+float(i)*1.27;mat2 m_=mat2(cos(k_),sin(k_),-sin(k_),cos(k_))*s_;vec2 c_=m_*at_+float(i)*7.31,id_=floor(c_);float h1=groundHash(id_+3.),h2=groundHash(id_+51.),h3=groundHash(id_+97.);
     if(h3>${n(rake.chips)}*(.30+.65*a3_))continue;
     float t_=h1*43.98,co_=cos(t_),si_=sin(t_),thin_=.10+.15*h2,soft_=clamp(px*s_*3.,.08,.7),in_=0.,by_=0.;vec2 o_=c_-id_-.5-.34*(vec2(h2,fract(h1*17.3))-.5);
     for(int j=0;j<2;j++){vec2 u_=j==0?o_:o_+m_*vec2(${n(felt_[0],5)},${n(felt_[1],5)})*(.5+h1),e_=vec2(co_*u_.x+si_*u_.y,co_*u_.y-si_*u_.x);e_.y+=(h2-.5)*2.2*e_.x*e_.x;e_/=vec2(.33,thin_);
      float r_=max(abs(e_.x)*.94+abs(e_.y)*(.18+.5*h1),abs(e_.y)+.35*e_.x*(fract(h1*31.)-.5)),x_=1.-smoothstep(1.-soft_,1.+.4*soft_,r_);if(j==0)in_=x_;else by_=x_;}
     foot_=max(foot_,by_)*(1.-in_);over_=max(over_,in_*(.45+.55*fract(h2*9.7)));pale_=mix(pale_,step(fract(h1*53.),.72),in_);tip_=mix(tip_,vec2(co_,si_)*(h1-.5)*.34+vec2(-si_,co_)*(h2-.5)*.42,in_);
    }
    diffuseColor.rgb*=(1.-.50*foot_*seen_)*(1.-.09*seen_);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*mix(.78,1.36,pale_)+vec3(.030,.030,.028)*pale_,over_*seen_);groundSlope=mix(groundSlope,groundSlope*.45+tip_,over_*seen_);groundCavity=mix(groundCavity,1.,over_*seen_*.7);
   }`:''}
   ${rake.given&&g.sun&&!g.lamps&&!many?`// The side of a crumb that looks away from the sun still sees the bright sand round it. It is a third as light as that, and never black.
   {const vec2 low_=vec2(${n(g.sun.x/Math.max(.2,g.sun.y))},${n(g.sun.z/Math.max(.2,g.sun.y))});float away_=dot(groundSlope,low_);if(away_>0.)groundSlope-=low_*((away_-${n(rake.given)}*(1.-exp(-away_/${n(rake.given)})))/max(.01,dot(low_,low_)));${rake.glint?`else groundSlope-=low_*((away_+${n(rake.glint)}*(1.-exp(away_/${n(rake.glint)})))/max(.01,dot(low_,low_)));`:''}}`:''}
  `).replace('#include <normal_fragment_maps>',`
   {vec3 up_=${near?'mix(inverseTransformDirection(normal,viewMatrix),vec3(0.,1.,0.),sandWin)':'inverseTransformDirection(normal,viewMatrix)'};
    normal=normalize(mat3(viewMatrix)*(up_-vec3(groundSlope.x,0.,groundSlope.y)));}
  `).replace('#include <roughnessmap_fragment>',`
   float roughnessFactor=mix(.86,.97,groundCavity);
  `).replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   material.specularColor*=.50;material.specularF90=.35;
  `).replace('#include <aomap_fragment>',`
   reflectedLight.directDiffuse*=${rake.low?'sandLow*':''}${many?'mix(1.,groundCavity,.9)':'sandShade*mix(1.,groundCavity,.25)'};
   ${near?`reflectedLight.directSpecular*=sandShade*groundCavity;`:''}
   // Light goes from grain to grain before it comes out, so a hollow is never black, and warmer than its rim.
   reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(groundCavity)*mix(vec3(1.10,1.02,.90),vec3(1.),groundCavity),.92);
   ${g.sun&&!g.lamps&&!many?`reflectedLight.indirectDiffuse*=vec3(${rake.shade.map(v=>n(v,2)).join(',')});`:''}
   ${!standard&&g.sun&&!g.lamps&&!many?`// Performance skips SSGI/nooks bounce: fold a cheap warm sand-bounce tint into sky indirect so shade stays warm grey-beige rather than blue.
   {vec3 bounce_=sandBase*groundTint;float bl_=max(dot(bounce_,vec3(.2126,.7152,.0722)),1e-4),il_=dot(reflectedLight.indirectDiffuse,vec3(.2126,.7152,.0722));
    reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,(bounce_/bl_)*il_*vec3(1.06,1.00,.86),.38);}`:''}
   #ifdef STANDARD
   reflectedLight.indirectSpecular*=groundCavity*groundCavity;
   #endif
  `)
 }
 // The way of the harrow is written into the shader.
 mat.customProgramCacheKey=()=>['arena-sand7',rake.x.toFixed(6),rake.width,comb?site:'',comb,rake.bands,rake.grit,rake.low?1:0,rake.trails,rake.rides,rake.apron,trod?rake.marks:0,upright,loose,crumbs,swept,strewn,turned,rake.chips,rake.chips?felt_.map(v=>n(v,5)).join():'',rake.soaked,rake.shade.join(),rake.pits,rake.given,rake.glint,rake.near?1:0,g.width,g.length,g.mid,g.lamps?1:0,g.sun?1:0,many,standard?1:0,drag?`${g.sun?.x.toFixed(3)},${g.sun?.y.toFixed(3)},${g.sun?.z.toFixed(3)}`:''].join('-')
 mat.needsUpdate=true
 return true
}

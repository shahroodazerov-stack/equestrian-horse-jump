// WHERE THE OTHERS HAVE RIDDEN. Forty horses have been round this course before the player, and
// a lawn keeps every one of them: leaves laid down in the direction of the gallop, sods cut where
// a shoe pushed off, bare earth in front of the fences and behind them. One map of the ring says
// how often a place was ridden, which way, and how hard. The ground, and the blades that stand on
// it, read the same map and set the same hoofprints (show-turf.ts).
import * as T from 'three'
import {suggested,type Course} from '../../content/courses'
import {inWater} from '../../content/country'
import {floorOf,sheetOf} from '../../content/small'
import {rand} from '../mesh'
import type {Relief} from '../wild-relief'
import {ofLand} from './of-land'

const {hypot,min,max,sin,exp,abs,round}=Math
const res=4
const grid=(c:Course)=>{const {wide,long,x,z}=sheetOf(floorOf(c));return {w:wide*res,h:long*res,x,z}}
type Stop={x:number,z:number,a:number,b:number,bend:number,gate:number}
// The line in steps of a quarter of a metre, with its direction, how it turns and how near a fence is.
function walk(c:Course,p=c.route){
 const at:Stop[]=[];let over=0
 for(let i=1;i<p.length;i++){
  const [x,v]=p[i-1],dx=p[i][0]-x,dz=v-p[i][1],d=hypot(dx,dz);if(d<1e-5)continue
  for(;over<d;over+=.25)at.push({x:x+dx/d*over,z:-v+dz/d*over,a:dx/d,b:dz/d,bend:0,gate:99})
  over-=d
 }
 // Nobody turns at a corner of the plan: look two metres ahead and two back.
 const ahead=at.map((_,i)=>{const s=at[max(0,i-8)],e=at[min(at.length-1,i+8)],n=hypot(e.x-s.x,e.z-s.z)||1;return [(e.x-s.x)/n,(e.z-s.z)/n] as const})
 at.forEach((s,i)=>{const e=ahead[max(0,i-8)],f=ahead[min(at.length-1,i+8)];[s.a,s.b]=ahead[i];s.bend=(e[0]*f[1]-e[1]*f[0])/4
  for(const g of c.g)if(g.k){const u=s.x-g.p[0],t=s.z+g.p[1],along=u*g.d[0]-t*g.d[1],side=abs(u*g.d[1]+t*g.d[0]);if(side<3)s.gate=min(s.gate,along<0?-along:max(0,along-g.l))}})
 return at
}
// How often, which way, and how hard the ground was cut up, four places to a metre.
function ridden(c:Course,seed:number,horses:number){
 const {w,h,x:left,z:far}=grid(c),r=rand(seed^70921),often=new Float32Array(w*h),dx=new Float32Array(w*h),dz=new Float32Array(w*h),hard=new Float32Array(w*h),line=walk(c)
 const stamp=(x:number,z:number,a:number,b:number,R:number,power:number,cut:number)=>{
  const u=(x+left)*res-.5,v=(z+far)*res-.5,q=R*res
  for(let j=max(0,Math.ceil(v-q));j<=min(h-1,v+q);j++)for(let i=max(0,Math.ceil(u-q));i<=min(w-1,u+q);i++){
   const f=1-((i-u)**2+(j-v)**2)/(q*q);if(f<=0)continue
   const k=j*w+i,g=f*f;often[k]+=g*power;dx[k]+=g*power*a;dz[k]+=g*power*b;hard[k]+=g*cut
  }
 }
 for(let n=0;n<horses;n++){
  // Some keep to the line, some drift, a few cut the corner or go wide to meet the next fence straight.
  const own=(r()+r()-1)*1.6,p1=r()*6.283,p2=r()*6.283,wide=(r()+r()-1)*2.6,late=r()*.5
  line.forEach((s,i)=>{
   if((i+n)%2)return
   const near=max(0,1-s.gate/9),turn=min(1,abs(s.bend)*7),d=i*.25
   const off=own*(1-.45*near)+(.42*sin(d*.093+p1)+.20*sin(d*.31+p2))*(1-.6*near)+wide*turn*Math.sign(s.bend)*(1-near)
   const x=s.x-s.b*off+s.a*late,z=s.z+s.a*off+s.b*late
   // Over the rails nobody touches the ground.
   if(s.gate<1.05)return
   stamp(x,z,s.a,s.b,.50,.36,.02+.11*turn*turn)
  })
 }
 // Here they push off with both hind feet, and there the whole weight comes down on one.
 for(const g of c.g)if(g.k)for(let n=0;n<horses*1.6;n++){
  const land=r()<.5,s=land?g.l+1.75+.75*(r()+r()-1)+(r()<.4?1.3:0):-(1.75+.65*(r()+r()-1)+(r()<.3?.9:0)),t=(r()+r()+r()-1.5)*min(1.15,g.w*.36)
  stamp(g.p[0]+g.d[0]*s+g.d[1]*t,-g.p[1]-g.d[1]*s+g.d[0]*t,g.d[0],-g.d[1],.50,.26,.44)
 }
 // The course of the day before: raked over, rolled and nearly grown, but not quite.
 for(let n=0;n<horses/3;n++){
  const own=(r()+r()-1)*1.2,p1=r()*6.283
  line.forEach((s,i)=>{if((i+n)%3||s.gate<1)return;const off=own+.4*sin(i*.02+p1);stamp(-(s.x-s.b*off)*.93+2.1,-(s.z+s.a*off)*.95,-s.a,-s.b,.62,.10,0)})
 }
 // Every one of them came in by the same gate and went out by it again. For some lengths they all use one strip, and there the lawn
 // is brown by the second day; farther in each goes his own way to the bell, and comes back from the last fence as he likes.
 if(c.circuit&&line.length){
  const gate=floorOf(c).gate,ends=[line[0],line[line.length-1]]
  for(let n=0;n<horses*2;n++){
   const s=ends[n%2],e=[gate+(r()+r()-1)*1.5,59.5],to=[s.x+(r()+r()-1)*5,s.z+(r()+r()-1)*5],away=.35+.4*r(),bow=(r()+r()-1)*7,mid=[e[0]+(to[0]-e[0])*.30+bow,e[1]+(to[1]-e[1])*away],m=round(hypot(to[0]-e[0],to[1]-e[1])*2.4),back=n%2?-1:1
   let [x0,z0]=e
   for(let i=1;i<=m;i++){
    const t=i/m,q=1-t,x=q*q*e[0]+2*q*t*mid[0]+t*t*to[0],z=q*q*e[1]+2*q*t*mid[1]+t*t*to[1],l=hypot(x-x0,z-z0)||1,close=exp(-(((x-e[0])**2+(z-e[1])**2)/320))
    stamp(x,z,(x-x0)/l*back,(z-z0)/l*back,.46,.30,.012+.085*close);x0=x;z0=z
   }
  }
 }
 return {often,dx,dz,hard}
}
const share=(n:number)=>1-exp(-n/3.4)
// Where the ground of the last ring was cut up, for what still lies there (left-sods.ts): how hard and which way.
export type Worn={w:number,h:number,x:number,z:number,hard:Float32Array,dx:Float32Array,dz:Float32Array}
let worn:Worn|undefined
export const takeWorn=()=>{const was=worn;worn=undefined;return was}
// The same for sand, from 0 raked to 1 trodden all over, at a corner of its own grid of a quarter metre.
export function lanes(c:Course,seed:number,horses=40){
 const {often}=ridden(c,seed,horses),{w,h}=grid(c)
 return (i:number,j:number)=>{const a=max(0,i-1),b=min(w-1,i),e=max(0,j-1)*w,f=min(h-1,j)*w;return share((often[e+a]+often[e+b]+often[f+a]+often[f+b])/4)}
}
// R how often, G and B which way, A how hard.
export function treads(c:Course,seed:number,horses=40){
 const {often,dx,dz,hard}=ridden(c,seed,horses),{w,h,x,z}=grid(c),data=new Uint8Array(w*h*4);worn={w,h,x,z,hard,dx,dz}
 for(let k=0;k<w*h;k++){
  const n=often[k],m=n?1/max(n,1e-4):0
  data[4*k]=round(255*share(n));data[4*k+1]=round(127.5+127*dx[k]*m);data[4*k+2]=round(127.5+127*dz[k]*m);data[4*k+3]=round(255*(1-exp(-hard[k]/2.6)))
 }
 const map=new T.DataTexture(data,w,h);map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}
// at is x and z of the world. px is the width of a pixel on the ground, 0 for the blades.
// hoofAt gives: x the sod is gone, y pressed flat, z the pale torn lip, w in the shade of its own edge.
// hoofLean is the slope of that edge.
export const treadShader=`
 uniform sampler2D turfTread;vec2 hoofLean=vec2(0.);
 vec4 treadAt(vec2 at){return turfHalf.x>0.?textureLod(turfTread,(at-vec2(0.,turfHalf.z))/(2.*turfHalf.xy)+.5,0.):vec4(0.);}
 vec4 hoofHash(vec2 c){return fract(sin(vec4(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3)),dot(c,vec2(419.2,371.9)),dot(c,vec2(97.3,157.7))))*vec4(43758.5453,28001.83,31415.93,17231.17));}
 vec4 hoofAt(vec2 at,vec4 tread,float px){
  vec4 o=vec4(0.);hoofLean=vec2(0.);
  // Between the fences hardly a print is to be seen: the leaves stand up again behind every horse. Where they push off,
  // land and turn sharply the sods stay open.
  float many=tread.x*.13+tread.w*.86-.05;if(many<.03)return o;
  vec2 way=normalize(tread.yz*2.-1.+1e-4),b=floor(at*4.-.5);float soft=.05+px*7.,wide=soft+.20;
  // Roots and leaves hang over every edge: long fibres, and lumps between them.
  float lump=groundNoise(at*31.)-.5,gone_=groundNoise(at*13.+5.),hair=groundNoise(vec2(dot(at,vec2(.8,.6))*36.,dot(at,vec2(-.6,.8))*210.))-.5;
  for(int k=0;k<4;k++){
   vec2 c=b+vec2(k&1,k>>1);vec4 q=hoofHash(c);float there=smoothstep(0.,.05,many-q.x);if(there<=0.)continue;
   float a=(q.w-.5)*.9,kind=fract(q.x*61.7+q.y*13.1),deep=fract(q.z*17.3+q.w*5.),big=.86+.30*fract(q.y*37.);
   vec2 f=vec2(way.x*cos(a)-way.y*sin(a),way.y*cos(a)+way.x*sin(a)),d=at-(c+.5+(q.yz-.5)*.72)*.25;
   // u ahead and v across, in hoofs.
   vec2 u=vec2(dot(d,f),dot(d,vec2(-f.y,f.x)))/(.064*big);float rag=lump*.85+hair*.55,r=length(u*vec2(.90,1.08));
   // No print is whole: half of its rim is cut, the rest has closed again, and the leaves inside it are laid flat and lighter or darker than their neighbours.
   float whole=smoothstep(.30,.62,gone_+.35*(deep-.5)),sole=smoothstep(1.12+soft,.74-soft,r+rag*.62)*(.35+.65*whole),iron=exp(-pow((r-.86+rag*.10)/(.12+soft),2.))*smoothstep(-.75,.15,u.x+rag*.6)*whole;
   float hole=0.;
   // The toe cuts a crescent.
   if(kind<.66-.34*tread.w)hole=0.;
   else if(kind<.86-.25*tread.w)hole=smoothstep(1.12+wide,1.0-wide,r+rag*.35)*smoothstep(.62-.5*deep-wide,.80-.4*deep+wide,r+rag*.6)*smoothstep(-.35,.35,u.x+rag);
   // It slid before it held: a gouge that gets deeper towards the front.
   else if(kind<.96-.20*tread.w)hole=smoothstep(wide,-wide,abs(u.y)+rag*.6-(.62+.22*u.x)*smoothstep(-2.6-deep,-.2,u.x))*smoothstep(1.02+wide,.92-wide,u.x+.3*u.y*u.y+rag*.4)*smoothstep(-2.4-deep,-1.2,u.x+rag*2.);
   // The whole sod went.
   else hole=smoothstep(1.02+wide,.92-wide,length((u+vec2(.35,0.))*vec2(.62-.15*deep,.92))+rag*.85);
   float lip=exp(-pow((r-1.20+rag*.42)/(.15+soft),2.))*smoothstep(.10,.8,u.x+rag)*step(.66-.34*tread.w,kind);
   // Behind it lies what it threw, earth upwards.
   vec2 e=(u+vec2(2.15+.5*q.y,(q.z-.5)*1.6))*vec2(1.35,1.15+.8*q.w);float clod=.8*smoothstep(1.+wide,.80-wide,length(e)+rag*1.3)*step(.86-.2*tread.w,kind);
   vec2 out_=normalize(d+1e-5),toSun=turfSun.xy/max(length(turfSun.xy),1e-3);float edge=smoothstep(.02,.35,hole)*smoothstep(1.,.55,hole);
   hoofLean+=there*(out_*(lip*.55-iron*.45-edge*.9)+normalize(e+1e-4).x*f*clod*.9);
   o=max(o,there*vec4(max(hole,clod*.9),sole*(.30+.70*iron),lip,max(hole,iron*.5)*smoothstep(-.15,.75,dot(d,toSun)/(.064*big))*(1.-clod)));
  }
  return o;
 }`

// ACROSS THE COUNTRY the ride is three kilometres long, and a map as fine as that of a ring would be larger than all
// other pictures of the place. What one needs to know there changes slowly: where the middle of the forty lies, which
// way they went and how hard they used the ground. That fits into the grid of two metres that the footing has
// (lieMap), and the shader draws the horses beside each other into it.
// R across the ribbon, -3 to 3 in halves of its width, G and B which way, A how hard: take-off, landing, tight turns, both shores of a ford.
const maps=new WeakMap<Relief,T.DataTexture>(),keep=(x:number)=>min(1,max(0,x)),soft=(a:number,b:number,x:number)=>{const t=keep((x-a)/(b-a));return t*t*(3-2*t)}
export function laidMap(r:Relief){
 const old=maps.get(r);if(old)return old
 const {cx,cz}=r,data=ofLand('trodden',r,[],()=>trodden(r)) as Uint8Array<ArrayBuffer>
 const t=new T.DataTexture(data,cx,cz,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;maps.set(r,t);return t
}
function trodden(r:Relief){
 const {c,cx,cz,x0,z0}=r,sx=r.box.z/cx,sz=r.box.w/cz,data=new Uint8Array(4*cx*cz),near=new Float32Array(cx*cz).fill(1e9),reach=9
 for(let k=0;k<cx*cz;k++){data[4*k]=255;data[4*k+1]=data[4*k+2]=128}
 // One in four takes the longer way. Its ribbon is thinner by that.
 const wide=suggested(c,true),aside=wide.filter(p=>c.route.every(q=>hypot(p[0]-q[0],p[1]-q[1])>2.5)),runs:[Course['route'],number][]=[[c.route,0],...(aside.length?[[wide,.52] as [Course['route'],number]]:[])]
 for(const [route,thin] of runs){
  const line=walk(c,route),wet=line.map((s,i)=>i%4?false:inWater(c,s.x,-s.z)),shore=line.map(()=>99)
  for(let i=4;i<line.length;i+=4)if(wet[i]!==wet[i-4])for(let j=max(0,i-36);j<min(line.length,i+36);j++)shore[j]=min(shore[j],abs(j-i)*.25)
  line.forEach((s,i)=>{
   if(i%2)return
   const d=i*.25,by=soft(9,1,s.gate),turn=soft(.022,.060,abs(s.bend)),off=(.46*sin(d*.043+1.3)+.24*sin(d*.109+4.1)+.10*sin(d*.31))*(1-by),half=1.20+.20*sin(d*.027+2.2)+.12*sin(d*.083)+.35*turn-.12*by
   const hard=255*keep(max(soft(7.2,2.6,s.gate),.78*turn,.85*soft(7,2,shore[i]))*(.86+.14*sin(d*.9)))
   if(thin&&r.near(s.x,-s.z)>1.6)return
   // The middle of a point of the map, not its corner: a metre of difference would put the ribbon beside the line.
   const i0=max(0,Math.ceil((s.x-reach-x0)/sx-.5)),i1=min(cx-1,Math.floor((s.x+reach-x0)/sx-.5)),j0=max(0,Math.ceil((s.z-reach-z0)/sz-.5)),j1=min(cz-1,Math.floor((s.z+reach-z0)/sz-.5))
   for(let j=j0;j<=j1;j++)for(let e=i0;e<=i1;e++){
    const a=x0+(e+.5)*sx-s.x,b=z0+(j+.5)*sz-s.z,q=hypot(a,b)+thin*8,k=j*cx+e;if(q>=near[k]||q>reach+thin*8)continue
    near[k]=q;let u=(-a*s.b+b*s.a-off)/half;if(thin)u=Math.sign(u||1)*max(abs(u),thin)
    data[4*k]=round(127.5+42.5*min(3,max(-3,u)));data[4*k+1]=round(127.5+127*s.a);data[4*k+2]=round(127.5+127*s.b);data[4*k+3]=round(hard*(thin?.6:1))
   }
  })
 }
 return data
}
// m is what the map says at a place, route the metres to the way. Gives x how flat the grass lies, y how hard the ground was used,
// zw which way they went. laneU_ is the place across the ribbon, in halves of its width.
export const laidShader=`
 float laneU_=3.;
 vec4 laidAt(vec4 m,vec2 q,float route){
  float gate_=smoothstep(5.2,4.1,route);laneU_=(m.r*2.-1.)*3.;if(gate_<=0.)return vec4(0.,0.,1.,0.);
  float rag=.34*(noise(q*.83+8.)-.5)+.26*(noise(q*3.1+2.)-.5),a=abs(laneU_)+rag,k=smoothstep(1.14,.62,a)*gate_;
  // Horse beside horse: every one of them left a line of its own, and between two of them the grass stands a little.
  float own=noise(vec2(laneU_*2.6+1.6*noise(q*.13+4.),noise(q*.045+31.)*9.))*.62+noise(vec2(laneU_*7.1+2.3*noise(q*.21+40.),noise(q*.09+3.)*11.))*.38;
  return vec4(k*mix(.58,1.,smoothstep(.26,.60,own)),m.a*smoothstep(1.75,.70,a)*gate_,normalize(m.gb*2.-1.+vec2(1e-3,0.)));
 }`

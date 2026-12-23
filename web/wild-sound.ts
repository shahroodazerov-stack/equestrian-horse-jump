// The sound of a landscape: its river, falls or surf, the wind in its trees,
// its insects, and the birds that really sing there. Everything is made from
// noise and pure tones when a landscape is first ridden. Nothing is loaded.
import type {Course} from '../content/courses'
import {riverOf,landOf} from '../content/country'
import {biomes} from './wild-lands'

type Rand=()=>number
const TAU=2*Math.PI,clip=(x:number)=>Math.min(1,Math.max(0,x)),smooth=(a:number,b:number,x:number)=>{const t=clip((x-a)/(b-a));return t*t*(3-2*t)}
const random=(seed:number):Rand=>()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
// One pole of smoothing, as a share kept from sample to sample.
const pole=(hz:number,rate:number)=>1-Math.exp(-TAU*hz/rate)
// Overlap the end with the beginning, so that a loop has no seam.
function seam(x:Float32Array,n:number){const out=x.slice(0,n),m=x.length-n;for(let i=0;i<m;i++){const k=i/m;out[i]=x[i]*Math.sqrt(k)+x[n+i]*Math.sqrt(1-k)}return out}
function level(x:Float32Array,to:number){let e=0,top=0;for(const v of x){e+=v*v;top=Math.max(top,Math.abs(v))}const k=Math.min(to/Math.sqrt(e/x.length+1e-12),.97/(top+1e-9));for(let i=0;i<x.length;i++)x[i]*=k;return x}
// A slow wandering between nought and one.
function drift(r:Rand,seconds:number,step:number){const n=Math.ceil(seconds/step)+3,a=Float32Array.from({length:n},r);return (t:number)=>{const u=t/step,i=Math.floor(u),f=u-i,k=f*f*(3-2*f);return a[i%n]*(1-k)+a[(i+1)%n]*k}}

export type Bed='stream'|'falls'|'surf'|'leaves'|'cicadas'|'insects'
export function bed(kind:Bed,rate:number,seed=1):Float32Array{
 const r=random(seed*7919+kind.length*131),seconds=kind==='surf'?22.4:kind==='cicadas'?9.6:13.2,n=Math.round(seconds*rate),over=Math.round(1.1*rate),N=n+over,x=new Float32Array(N)
 const white=()=>r()*2-1
 if(kind==='stream'){
  // Water over stones: a soft rush, and thousands of small bubbles that ring as they close.
  let a=0,b=0,c=0;const p=pole(900,rate),q=pole(260,rate),g=drift(r,seconds+2,.7);for(let i=0;i<N;i++){const w=white();a+=p*(w-a);b+=q*(a-b);c+=.35*(w-c);x[i]=(a-b)*.55*(.7+.6*g(i/rate))+(w-c)*.018}
  for(let k=0,m=Math.round(N/rate*150);k<m;k++){
   const at=Math.floor(r()*N),f=330*Math.pow(9,r()*r()),len=Math.floor(rate*(.012+22/f*(.5+r()))),rise=.10+.5*r(),amp=.05*Math.pow(r(),2.2)*Math.pow(600/f,.35)*(.5+g(at/rate));let ph=r()*TAU
   for(let i=0;i<len&&at+i<N;i++){const u=i/len;ph+=TAU*f*(1+rise*u*u)/rate;x[at+i]+=amp*Math.sin(ph)*Math.exp(-4.2*u)*Math.min(1,i/40)}
  }
  return level(seam(x,n),.11)
 }
 if(kind==='falls'){
  let a=0,b=0,c=0,d=0,e=0;const p=pole(2400,rate),q=pole(420,rate),lo=pole(95,rate),g=drift(r,seconds+2,.45),h=drift(r,seconds+2,1.7),t0=pole(46,rate);
  for(let i=0;i<N;i++){const w=white(),t=i/rate;a+=p*(w-a);b+=q*(w-b);c+=lo*(w-c);d+=lo*(c-d);e+=t0*(d-e);x[i]=a*.34*(.8+.4*g(t))+b*1.0+(d-e)*5.2*(.7+.6*h(t))}
  // Sheets of water strike the pool one after another.
  for(let k=0,m=Math.round(N/rate*7);k<m;k++){const at=Math.floor(r()*N),len=Math.floor(rate*(.12+.3*r())),amp=.18*r()*r();let lp=0;const f=pole(500+1500*r(),rate);for(let i=0;i<len&&at+i<N;i++){const u=i/len;lp+=f*(white()-lp);x[at+i]+=amp*lp*Math.min(1,u*7)*Math.exp(-3.6*u)}}
  return level(seam(x,n),.15)
 }
 if(kind==='surf'){
  // Waves of unequal size: a low swell, the break, then the hiss of water leaving the sand.
  const waves:[number,number][]=[];for(let t=-2;t<seconds+4;t+=5.4+3.4*r())waves.push([t,.55+.6*r()]);
  let a=0,b=0,c=0,d=0;const p=pole(1500,rate),q=pole(190,rate),h=pole(4200,rate)
  for(let i=0;i<N;i++){
   const t=i/rate,w=white();a+=p*(w-a);b+=q*(w-b);c+=h*(w-c);d+=p*(c-d);let low=.10,mid=.055,high=.012
   for(const [at,big] of waves){const u=t-at;if(u<-3||u>8)continue;low+=big*.9*smooth(-2.6,.2,u)*Math.exp(-Math.max(0,u)*1.1);mid+=big*.85*smooth(-.35,.25,u)*Math.exp(-Math.max(0,u-.1)*.85);high+=big*.55*smooth(.2,1.5,u)*Math.exp(-Math.max(0,u-1.2)*.75)}
   x[i]=b*1.9*low+(a-b*.6)*mid+(c-d)*.75*high
  }
  return level(seam(x,n),.10)
 }
 if(kind==='leaves'){
  let a=0,b=0,c=0,d=0;const p=pole(5200,rate),q=pole(900,rate),s=pole(420,rate),g=drift(r,seconds+2,1.9),h=drift(r,seconds+2,.23)
  for(let i=0;i<N;i++){const w=white(),t=i/rate,gust=Math.pow(g(t),1.7);a+=p*(w-a);b+=q*(a-b);c+=s*(w-c);d+=s*(c-d);x[i]=(a-b)*(.10+.9*gust)*(.75+.5*h(t))+d*2.2*(.25+.75*gust)}
  return level(seam(x,n),.07)
 }
 if(kind==='cicadas'){
  // Several singers, each a buzz in its own band that swells and rests.
  for(let k=0;k<6;k++){const f=3900+2300*r(),rough=96+60*r(),g=drift(r,seconds+2,2.3+1.4*r()),amp=.3+.7*r();let s1=0,s2=0;const w=TAU*f/rate,R=.985,a1=2*R*Math.cos(w),a2=-R*R;let ph=r();for(let i=0;i<N;i++){ph+=rough/rate;const beat=ph%1<.32?1:.12,y=white()*beat*.05+a1*s1+a2*s2;s2=s1;s1=y;x[i]+=y*amp*smooth(.32,.75,g(i/rate))}}
  return level(seam(x,n),.05)
 }
 // The insects and frogs of a wet forest.
 for(let k=0;k<9;k++){const f=2600+4300*r(),gap=.16+.9*r(),len=.03+.10*r(),amp=.2+.8*r()*r(),g=drift(r,seconds+2,3.1);let t=r()*gap;while(t<N/rate){const at=Math.floor(t*rate),m=Math.floor(len*rate),e=amp*smooth(.25,.7,g(t));for(let i=0;i<m&&at+i<N;i++){const u=i/m;x[at+i]+=e*.3*Math.sin(TAU*f*i/rate*(1+.012*Math.sin(u*40)))*Math.sin(Math.PI*u)*(.55+.45*Math.sin(TAU*88*i/rate))}t+=gap*(.94+.12*r())}}
 return level(seam(x,n),.04)
}

export type Bird='meadowlark'|'thrush'|'curlew'|'skylark'|'gull'|'oystercatcher'|'blackbird'|'robin'|'warbler'|'cuckoo'|'tinamou'|'piha'|'toucan'|'hoopoe'|'finch'|'cardinal'|'quail'|'dove'
// One phrase, as a field guide would describe it.
export function song(kind:Bird,rate:number,r:Rand):Float32Array{
 const notes:{t:number,d:number,f:(u:number)=>number,a:number,rough?:number,rich?:readonly number[],shape?:number}[]=[];let t=.02
 const say=(d:number,f0:number,f1:number,a=1,gap=.05,o:{bend?:number,rough?:number,rich?:readonly number[],shake?:number,depth?:number,shape?:number}={})=>{const {bend=1,shake=0,depth=.04}=o;notes.push({t,d,a,rough:o.rough,rich:o.rich,shape:o.shape,f:u=>f0*Math.pow(f1/f0,Math.pow(u,bend))*(1+(shake?depth*Math.sin(TAU*shake*u*d):0))});t+=d+gap}
 const k=.94+.12*r(),pick=<A,>(l:readonly A[])=>l[Math.floor(r()*l.length)]
 switch(kind){
  case 'meadowlark':{const base=3000*k;for(const m of pick([[1,.80,.93,.62,.72,.55,.66,.50],[.82,1,.70,.86,.58,.68,.52]]))say(.10+.12*r(),base*m*1.04,base*m*.95,.9,.025+.03*r());break}
  case 'thrush':say(1.5+.4*r(),pick([2350,2900,3500,4200])*k,pick([2350,2900,3500,4200])*k*1,.7,0,{rough:58});notes[0].f=(f=>()=>f)(pick([2300,2850,3450,4150])*k);break
  case 'curlew':for(let i=0,n=2+Math.floor(3*r());i<n;i++)say(.42,980*k,2050*k,.8,.12,{bend:2.4,rich:[1,.22,.06]});for(let i=0;i<9;i++)say(.085,1750*k*(1+.02*i),2150*k*(1+.02*i),.6-.03*i,.035,{rich:[1,.25]});break
  case 'skylark':for(let i=0;i<46;i++){const f=pick([3200,3900,4600,5300])*k*(.9+.2*r());say(.035+.05*r(),f,f*(.82+.4*r()),.45+.4*r(),.012+.02*r(),{shake:r()<.4?48:0,depth:.06})}break
  case 'gull':{const n=3+Math.floor(5*r());for(let i=0;i<n;i++)say(.26-.012*i,820*k,1180*k,.9-.07*i,.10,{bend:.35,rich:[.5,1,.75,.55,.32,.2,.12],shape:.6});for(const q of notes)q.f=u=>k*(760+470*Math.sin(Math.PI*Math.pow(u,.62)*.86));break}
  case 'oystercatcher':for(let i=0,n=5+Math.floor(5*r());i<n;i++)say(.075,2700*k,3350*k,.8,.10-.004*i,{rich:[1,.35,.1]});break
  case 'blackbird':{const n=5+Math.floor(3*r());for(let i=0;i<n;i++){const f=pick([1750,2000,2250,2500,2800])*k;say(.14+.16*r(),f*(.92+.12*r()),f*(.94+.16*r()),.9,.03+.04*r(),{bend:.8,shake:r()<.35?18:0,rich:[1,.12]})}for(let i=0;i<5;i++)say(.045,4200*k*(1+.3*r()),5600*k*(1-.3*r()),.28,.012);break}
  case 'robin':for(let i=0;i<14;i++){const f=pick([3300,4200,5200,6300])*k;say(.05+.12*r(),f*(.85+.3*r()),f*(.85+.3*r()),.5+.3*r(),.02+.05*r()*r(),{shake:r()<.45?34:0,depth:.05})}break
  // The Japanese bush warbler: a long flute note, then three quick ones.
  case 'warbler':say(.95,1030*k,1075*k,.7,.035,{shape:2.2});say(.075,1850*k,2700*k,.95,.02);say(.085,3300*k,2500*k,1,.02);say(.22,2350*k,1500*k,.9,.05,{bend:.6});break
  case 'cuckoo':for(let i=0,n=3+Math.floor(4*r());i<n;i++){say(.17,690*k,672*k,.85,.10,{rich:[1,.10]});say(.26,548*k,540*k,.8,.62,{rich:[1,.10]})}break
  case 'tinamou':say(.8,1180*k,1290*k,.8,.09,{shake:13,depth:.018});for(let i=0;i<4;i++)say(.24,1310*k,1240*k,.75-.1*i,.07,{shake:13,depth:.015});break
  case 'piha':say(.15,1750*k,2150*k,.35,.10);say(.15,1800*k,2300*k,.5,.09);say(.24,1900*k,4100*k,1,.015,{bend:.7,rich:[1,.28,.1]});say(.34,3900*k,2100*k,.95,0,{bend:.7,rich:[1,.28,.1]});break
  case 'toucan':for(let i=0,n=6+Math.floor(5*r());i<n;i++)say(.13,900*k,1230*k,.7,.23,{bend:.5,rich:[1,.7,.55,.3,.18],rough:46});break
  case 'hoopoe':for(let j=0,n=2+Math.floor(2*r());j<n;j++){for(let i=0;i<3;i++)say(.11,525*k,505*k,.8,.085,{rich:[1,.08]});t+=1.1}break
  case 'finch':for(let i=0;i<11;i++)say(.05,(5200-190*i)*k,(3900-130*i)*k,.45+.03*i,.045-.0015*i);say(.16,3300*k,2300*k,.75,.02,{rough:70});say(.10,2700*k,3900*k,.7,0);break
  case 'cardinal':for(let i=0,n=3+Math.floor(3*r());i<n;i++)say(.30,4300*k,1950*k,.85,.07,{bend:.55});for(let i=0,n=5+Math.floor(5*r());i<n;i++)say(.085,1900*k,3300*k,.8,.045);break
  case 'quail':say(.13,1480*k,1560*k,.45,.13);say(.10,1700*k,1800*k,.6,.03);say(.26,1950*k,3250*k,1,0,{bend:1.8});break
  default:say(.42,470*k,640*k,.75,.02,{bend:1.6,rich:[1,.06],shape:1.4});say(.24,610*k,480*k,.75,.30,{rich:[1,.06]});for(let i=0;i<3;i++)say(.55,492*k,476*k,.72,.34,{rich:[1,.06],shape:1.5})
 }
 const out=new Float32Array(Math.ceil((t+.06)*rate))
 for(const q of notes){const at=Math.floor(q.t*rate),m=Math.floor(q.d*rate),rich=q.rich??[1,.05];let ph=0,sum=0;for(const a of rich)sum+=a
  for(let i=0;i<m&&at+i<out.length;i++){const u=i/m,f=q.f(u);ph+=TAU*f/rate;let v=0;for(let h=0;h<rich.length;h++)if(f*(h+1)<rate*.47)v+=rich[h]*Math.sin(ph*(h+1));
   const env=Math.pow(Math.sin(Math.PI*Math.pow(u,.62)),q.shape??1)*Math.min(1,i/260,(m-i)/200);out[at+i]+=.5*q.a*v/sum*env*(q.rough?.5+.5*Math.sin(TAU*q.rough*i/rate):1)}}
 return out
}

type Voice={river?:Bed,leaves:number,air?:[Bed,number],birds:readonly Bird[],every:readonly [number,number]}
export const voices:Record<string,Voice>={
 alps:{river:'stream',leaves:.5,birds:['meadowlark','meadowlark','thrush'],every:[3.5,9]},
 jungle:{river:'stream',leaves:.55,air:['insects',.75],birds:['tinamou','piha','toucan','piha','toucan'],every:[1.8,5.5]},
 shore:{river:'surf',leaves:.35,birds:['gull','gull','oystercatcher','skylark'],every:[2.5,8]},
 autumn:{river:'stream',leaves:1,birds:['robin','blackbird','robin'],every:[3.5,10]},
 blossom:{river:'stream',leaves:.45,birds:['warbler','warbler','cuckoo'],every:[4,9]},
 lavender:{river:'stream',leaves:.45,air:['cicadas',.8],birds:['hoopoe','finch','hoopoe'],every:[4,11]},
 heather:{river:'stream',leaves:.75,birds:['curlew','skylark','curlew'],every:[3.5,10]},
 bluegrass:{river:'stream',leaves:.7,birds:['cardinal','quail','dove','cardinal'],every:[3,8]}
}
// How loud each source is where the horse stands, and on which side.
export type Place={water:number,waterPan:number,falls:number,fallsPan:number}
export function hear(c:Course,s:ArrayLike<number>):Place{
 const {f,r,l}=riverOf(c)!,x=s[1],v=s[2],side=(dx:number,dv:number)=>{const d=Math.hypot(dx,dv);return d<1?0:(dx*Math.cos(s[3])-dv*Math.sin(s[3]))/d*.75}
 let water:number,waterPan:number
 if(l.strand){const d=Math.max(0,l.strand-6-v);water=1/(1+(d/34)**1.6);waterPan=side(0,1)*smooth(4,40,d)}
 else{const [a,b]=f.local(x,v),d=Math.max(0,Math.abs(b-r.centre(a))-r.wide(a)),p=f.at(a,r.centre(a));water=1/(1+(d/17)**1.8);waterPan=side(p[0]-x,p[1]-v)*smooth(2,20,d)}
 let falls=0,fallsPan=0;const drop=biomes[l.id].falls
 if(drop){const a=-f.half-drop.back,p=f.at(a,r.centre(a)),d=Math.hypot(p[0]-x,p[1]-v);falls=1/(1+(d/95)**1.5);fallsPan=side(p[0]-x,p[1]-v)}
 return {water,waterPan,falls,fallsPan}
}

// Two takes of each bed, one for each ear, made while the landscape loads.
const takes=new Map<Bed,[Float32Array,Float32Array]>(),RATE=32000
const take=(kind:Bed)=>{let q=takes.get(kind);if(!q)takes.set(kind,q=[bed(kind,RATE,1),bed(kind,RATE,2)]);return q}
export async function tune(id:string){
 const v=voices[id];if(!v||typeof window==='undefined')return
 for(const kind of [v.river,'leaves',v.air?.[0],biomes[id].falls?'falls':undefined] as (Bed|undefined)[])if(kind){take(kind);await new Promise(f=>setTimeout(f))}
}

type Loop={node:AudioBufferSourceNode,gain:GainNode,pan:StereoPannerNode}
export class LandSound{
 private loops=new Map<Bed,Loop>()
 private beds=new Map<Bed,AudioBuffer>()
 private making=new Set<Bed>()
 private next=0
 private id=''
 private flying=new Set<AudioBufferSourceNode>()
 constructor(private a:AudioContext,private out:AudioNode){}
 private hold(kind:Bed,level:number,pan:number){
  const buffer=this.beds.get(kind),now=this.a.currentTime
  if(!buffer){
   if(level>.003&&!this.making.has(kind)){this.making.add(kind);setTimeout(()=>{const [a,b]=take(kind),k=this.a.createBuffer(2,a.length,RATE);k.getChannelData(0).set(a);k.getChannelData(1).set(b);this.beds.set(kind,k)})}
   return
  }
  let loop=this.loops.get(kind)
  if(!loop){
   if(level<=.003)return
   const node=this.a.createBufferSource(),gain=this.a.createGain(),p=this.a.createStereoPanner();node.buffer=buffer;node.loop=true;gain.gain.value=0
   node.connect(gain).connect(p).connect(this.out);node.start(now,Math.random()*buffer.duration);this.loops.set(kind,loop={node,gain,pan:p})
  }
  loop.gain.gain.setTargetAtTime(level,now,.35);loop.pan.pan.setTargetAtTime(pan,now,.25)
 }
 ride(s:ArrayLike<number>,c:Course){
  const id=landOf(c)?.id;if(!id)return this.clear()
  if(id!==this.id){this.clear();this.id=id;this.next=this.a.currentTime+1.5}
  const v=voices[id],p=hear(c,s),fast=Math.min(1,s[4]/14)
  // At a gallop the wind in the ears covers the small sounds.
  const quiet=1-.45*fast
  this.hold(v.river!,.52*p.water*(v.river==='surf'?1.25:quiet),p.waterPan)
  if(p.falls)this.hold('falls',.62*p.falls,p.fallsPan)
  this.hold('leaves',.34*v.leaves*(1+.35*fast),0);if(v.air)this.hold(v.air[0],.42*v.air[1]*quiet,0)
  const now=this.a.currentTime;if(now<this.next)return
  this.next=now+v.every[0]+(v.every[1]-v.every[0])*Math.random()
  const pcm=song(v.birds[Math.floor(Math.random()*v.birds.length)],RATE,Math.random),b=this.a.createBuffer(1,pcm.length,RATE);b.getChannelData(0).set(pcm)
  const node=this.a.createBufferSource(),air=this.a.createBiquadFilter(),gain=this.a.createGain(),pan=this.a.createStereoPanner(),near=Math.random()
  node.buffer=b;air.type='lowpass';air.frequency.value=2600+9000*near*near;gain.gain.value=(.035+.12*near*near)*quiet;pan.pan.value=(Math.random()*2-1)*.85
  node.connect(air).connect(gain).connect(pan).connect(this.out)
  // The woods answer a little later.
  const echo=this.a.createDelay(1),wet=this.a.createGain();echo.delayTime.value=.14+.22*Math.random();wet.gain.value=.22;pan.connect(echo).connect(wet).connect(this.out)
  node.onended=()=>{this.flying.delete(node);node.disconnect();setTimeout(()=>{for(const n of [air,gain,pan,echo,wet])n.disconnect()},600)};this.flying.add(node);node.start(now)
 }
 clear(){
  const now=this.a.currentTime
  for(const {node,gain,pan} of this.loops.values()){gain.gain.setTargetAtTime(0,now,.12);node.stop(now+.8);node.onended=()=>{node.disconnect();gain.disconnect();pan.disconnect()}}
  this.loops.clear();for(const n of this.flying)try{n.stop(now+.05)}catch{/* already over */}
  this.flying.clear();this.id=''
 }
}

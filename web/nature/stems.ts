// Plants that one place has in thousands and no other: fireweed after a fire, bog cotton round the stones, nettles in a
// ruin, reeds in still water. Every leaf and petal is cut out as a shape, so nothing of it is a card. A clump has three
// forms, for arm's length, for a stone's throw and for the far side of the valley, and each form is one draw (nearRows).
import * as T from 'three'
import {nearRows} from '../cells'
import {rand} from '../mesh'
import {wake,wakeShader} from '../wake'
import {breath,windShader} from './wind'

type V3=readonly [number,number,number]
type C=readonly [number,number,number]
export type Stem='fireweed'|'cotton'|'nettle'|'reed'|'sedge'|'heath'|'lip'|'fern'|'marram'|'foxglove'
// x and z of the world, height of the ground, size, a tone of its own.
export type Spot={x:number,y:number,z:number,s:number,tone?:number,hue?:readonly [number,number,number],turn?:number}
class Cut{
 p:number[]=[];n:number[]=[];c:number[]=[];k:number[]=[]
 // `thin`: how much light comes through from behind.
 tri(a:V3,b:V3,d:V3,c:C,thin:number,up=.55,tip=1){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(n[0],n[1],n[2])||1;n=n.map(e=>e/l*(1-up));if(n[1]<0)n=n.map(e=>-e);n[1]+=up;for(const [i,v] of [a,b,d].entries()){this.p.push(...v);this.n.push(n[0],n[1],n[2]);const f=i===2?tip:1;this.c.push(c[0]*f,c[1]*f,c[2]*f);this.k.push(thin)}}
 quad(a:V3,b:V3,c:V3,d:V3,t:C,thin:number,up=.55,tip=1){this.tri(a,b,c,t,thin,up,tip);this.tri(a,c,d,t,thin,up,1)}
 // A narrow leaf that bends over: base, way it grows, length, half its width, how far it hangs.
 leaf(o:V3,a:number,l:number,w:number,rise:number,hang:number,t:C,parts=2,thin=1){const dx=Math.cos(a),dz=Math.sin(a),sx=-dz*w,sz=dx*w,at=(u:number):V3=>[o[0]+dx*l*u*(1-.15*hang*u),o[1]+l*(rise*u-hang*u*u),o[2]+dz*l*u*(1-.15*hang*u)];// Bent across the middle: one that is only folded along its spine becomes a plate as soon as it hangs.
  if(parts<2){const m=at(.5),e=at(1),a:V3=[m[0]+sx,m[1],m[2]+sz],b:V3=[m[0]-sx,m[1],m[2]-sz];this.tri(o,a,b,t,thin);this.tri(b,a,e,t,thin);return}
  const m=at(.38),k=at(.72),e=at(1);this.tri(o,[m[0]+sx,m[1],m[2]+sz],[m[0]-sx,m[1],m[2]-sz],t,thin);this.quad([m[0]-sx,m[1],m[2]-sz],[m[0]+sx,m[1],m[2]+sz],[k[0]+sx*.7,k[1],k[2]+sz*.7],[k[0]-sx*.7,k[1],k[2]-sz*.7],t,thin);this.tri([k[0]-sx*.7,k[1],k[2]-sz*.7],[k[0]+sx*.7,k[1],k[2]+sz*.7],e,t,thin,.55,1.15)}
 stalk(a:V3,b:V3,r0:number,r1:number,c:C,sides=3){for(let i=0;i<sides;i++){const u=i/sides*6.283,w=(i+1)/sides*6.283,f=(p:V3,r:number,e:number):V3=>[p[0]+r*Math.cos(e),p[1],p[2]+r*Math.sin(e)];this.quad(f(a,r0,u),f(a,r0,w),f(b,r1,w),f(b,r1,u),c,.15,.35)}}
 geometry(){const g=new T.BufferGeometry();for(const [k,a,n] of [['position',this.p,3],['normal',this.n,3],['color',this.c,3],['thin',this.k,1]] as const)g.setAttribute(k,new T.Float32BufferAttribute(a,n));return g}
}
const mix=(a:C,b:C,u:number):C=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u],mul=(a:C,k:number):C=>[a[0]*k,a[1]*k,a[2]*k]
const {sin,cos,PI,abs,min:min_}=Math
// `fine` 2 near, 1 in the middle, 0 far.
const builds:Record<Stem,(o:Cut,q:()=>number,fine:number)=>void>={
 // Chamaenerion: a red stem set with willow leaves, and over them a spire of magenta that opens from below, the ripe
 // pods under it and the buds above it still shut and drooping.
 fireweed:(o,q,fine)=>{
  const many=fine?6:7,red:C=[.17,.045,.035],leaf:C=[.060,.125,.036],old:C=[.20,.085,.030],pink:C=[.335,.042,.205],deep:C=[.165,.016,.100]
  for(let i=0;i<many;i++){
   const a=i/many*6.283+q(),d=.09+.36*Math.sqrt(q()),x=d*cos(a),z=d*sin(a),h=1.02+.55*q(),tx=.16*(q()-.5),tz=.16*(q()-.5),at=(u:number):V3=>[x+tx*u*u,h*u,z+tz*u*u],from=.60+.06*q(),late=q()
   if(fine)o.stalk([x,-.05,z],at(.97),.0062,.0026,mix(red,leaf,.35),fine>1?4:3);else{const w=.034,e=q()*3.14,s:V3=[w*cos(e),0,w*sin(e)],m=at(.60),t=at(.99);o.tri([x-s[0]*2.4,0,z-s[2]*2.4],[x+s[0]*2.4,0,z+s[2]*2.4],[m[0],m[1]+.08,m[2]],mul(leaf,.80),.8,.7);o.tri([m[0]-s[0]*1.5,m[1]-.06,m[2]-s[2]*1.5],[m[0]+s[0]*1.5,m[1]-.06,m[2]+s[2]*1.5],t,mul(pink,.42+.34*q()),.9,.7,1.25);o.tri([m[0]+s[2]*1.4,m[1]-.02,m[2]-s[0]*1.4],[m[0]-s[2]*1.4,m[1]-.02,m[2]+s[0]*1.4],t,mul(mix(deep,leaf,.35),1.0),.9,.7,1.5);continue}
   const n=fine>1?30:9;for(let j=0;j<n;j++){const u=.10+(from-.12)*j/n,l=(.105+.075*sin(u/from*PI))*(fine>1?1:1.35),w=j*2.4+q()*.6;o.leaf(at(u),w,l,l*(fine>1?.085:.15),.55-.5*q(),.55+.5*q(),mix(mix(leaf,old,u<.28?.6*q():.12*q()),[.10,.17,.05],.4*q()),fine>1?2:1)}
   const f=fine>1?26:8;for(let j=0;j<f;j++){const u=from+(.95-from)*j/f,k=(u-from)/(.95-from),w=j*2.4+q(),p=at(u),open=k<.62-.25*late,r=(open?.042:.026)*(1.15-.5*k)*(fine>1?1:1.9),out=.022+.030*(1-k),c:V3=[p[0]+out*cos(w),p[1]+(open?.012:-.012),p[2]+out*sin(w)]
    if(open){const b=.65+.55*q(),t=mul(mix(pink,[.47,.13,.35],.5*q()),b),sx=-sin(w),sz=cos(w);
     // Four petals that stand open to the side, with a darker cross of sepals behind them.
     for(let e=0;e<(fine>1?4:2);e++){const g=e/(fine>1?4:2)*6.283+.78,cx=cos(g)*r,cy=sin(g)*r,g1=g+.62,g2=g-.62,k_=.72;o.quad(c,[c[0]+sx*cos(g1)*r*k_+cos(w)*.008,c[1]+sin(g1)*r*k_,c[2]+sz*cos(g1)*r*k_+sin(w)*.008],[c[0]+sx*cx+cos(w)*.014,c[1]+cy,c[2]+sz*cx+sin(w)*.014],[c[0]+sx*cos(g2)*r*k_+cos(w)*.008,c[1]+sin(g2)*r*k_,c[2]+sz*cos(g2)*r*k_+sin(w)*.008],mul(t,.88+.24*(e%2)),1,.35,1.1)}
     if(fine>1)o.leaf([p[0],p[1],p[2]],w+.4,.035,.004,-.2,.2,deep,1,.4)}
    else o.leaf([p[0],p[1],p[2]],w,.034*(fine>1?1:1.7),.0055*(fine>1?1:1.8),-.15-.5*k,.35,mix(deep,pink,.35*q()),1,.6)}
   // Below the flowers the pods, thin and red, stand off the stem.
   if(fine>1)for(let j=0;j<7;j++)o.leaf(at(from-.09+.012*j),j*2.4+q(),.062,.0022,.75,.1,mix(red,[.30,.07,.10],q()),1,.3)
  }},
 // Bog cotton: a few wiry stems, each with a tuft of white wool that hangs to the side away from the wind.
 cotton:(o,q,fine)=>{const many=fine>1?9:fine?8:7,wool:C=[.62,.61,.56],stem:C=[.11,.125,.050];for(let i=0;i<many;i++){const a=q()*6.283,d=.34*Math.sqrt(q()),x=d*cos(a),z=d*sin(a),h=.30+.20*q(),tx=.05+.05*q(),tz=.05*(q()-.5),t:V3=[x+tx,h,z+tz];if(fine)o.stalk([x,-.03,z],t,.0022,.0015,stem,3);else o.tri([x-.006,0,z],[x+.006,0,z],t,stem,.4,.7)
   const n=fine>1?15:fine?4:2;for(let j=0;j<n;j++){const b=q()*6.283,l=.030+.026*q(),w=fine>1?.0065:fine?.014:.021,hang=.55+.9*q(),e:V3=[t[0]+l*cos(b)*.62+.012,t[1]-l*hang+.012,t[2]+l*sin(b)*.62],s:V3=[-sin(b)*w,0,cos(b)*w];o.quad([t[0]-s[0]*.4,t[1]+.010,t[2]-s[2]*.4],[t[0]+s[0]*.4,t[1]+.010,t[2]+s[2]*.4],[e[0]+s[0],e[1],e[2]+s[2]],[e[0]-s[0],e[1],e[2]-s[2]],mul(wool,.72+.42*q()),.9,.7)}}
  if(fine)for(let i=0;i<(fine>1?26:9);i++){const a=q()*6.283,d=.36*Math.sqrt(q());o.leaf([d*cos(a),-.02,d*sin(a)],q()*6.283,.24+.20*q(),fine>1?.0030:.006,1.1,.55+.5*q(),mix([.070,.085,.028],[.24,.12,.045],q()*q()),fine>1?2:1)}},
 // Nettles stand where people once lived.
 nettle:(o,q,fine)=>{const many=fine>1?9:fine?8:6,g:C=[.040,.082,.026];for(let i=0;i<many;i++){const a=q()*6.283,d=.42*Math.sqrt(q()),x=d*cos(a),z=d*sin(a),h=.62+.50*q(),tx=.14*(q()-.5),tz=.14*(q()-.5),at=(u:number):V3=>[x+tx*u*u,h*u,z+tz*u*u];if(fine)o.stalk([x,-.04,z],at(1),.005,.002,mul(g,1.2),3);const n=fine>1?9:fine?5:3,tw=q()*3;for(let j=0;j<n;j++)for(const e of [0,PI]){const u=.20+.78*j/n,l=(.125-.075*u*u)*(fine?1:1.6),w=tw+j*PI/2+e;o.leaf(at(u),w,l,l*(fine>1?.27:.32),.22,.75,mix(mul(g,.7+.6*u+.3*q()),[.10,.14,.035],.3*q()),fine>1?2:1);if(fine>1&&u>.45)o.leaf(at(u-.01),w+.5,.055,.004,.1,.9,[.11,.13,.055],1,.7)}}},
 // Reeds and bulrushes in shallow water.
 reed:(o,q,fine)=>{const many=fine>1?22:fine?13:8,g:C=[.085,.150,.038],dry:C=[.30,.24,.115];for(let i=0;i<many;i++){const a=q()*6.283,d=.42*Math.sqrt(q()),l=1.0+.85*q(),t=mix(mix(g,[.13,.20,.05],q()),dry,q()<.28?.8*q()+.2:.12*q());o.leaf([d*cos(a),-.35,d*sin(a)],q()*6.283,l+.35,(fine>1?.0068:fine?.011:.018)*(1+.4*q()),1.02,.22+.34*q()*q(),t,fine>1?2:1);if(q()<.26){const b=q()*6.283,k=.10*q(),h=1.05+.55*q(),p:V3=[d*cos(a)+k*cos(b),h,d*sin(a)+k*sin(b)];if(fine)o.stalk([d*cos(a),-.3,d*sin(a)],p,.0036,.0026,mix(g,dry,.5),3);o.stalk([p[0],h-.12,p[2]],[p[0],h+.035,p[2]],fine?.0125:.020,fine?.0115:.016,[.075,.038,.018],fine>1?6:3);if(fine>1)o.stalk([p[0],h+.03,p[2]],[p[0],h+.12,p[2]],.002,.001,dry,3)}}},
 // Ling in August: a low bush of wiry stems, brown and dark green below, every tip a spike of small purple bells.
 heath:(o,q,fine)=>{const many=fine>1?46:fine?17:8,bell:C=[.215,.078,.140],pale:C=[.33,.150,.245],dark:C=[.030,.036,.014],wood:C=[.075,.050,.032];for(let i=0;i<many;i++){const a=q()*6.283,d=.40*Math.sqrt(q()),x=d*cos(a),z=d*sin(a),h=(.44+.20*q())*(1-.55*d*d/.16*.6),tx=.20*d/.4*cos(a)+.08*(q()-.5),tz=.20*d/.4*sin(a)+.08*(q()-.5),at=(u:number):V3=>[x*.62+(x*.38+tx)*u,h*u,z*.62+(z*.38+tz)*u],t=mul(mix(bell,pale,q()*q()),.60+.75*q());
   if(!fine){const w=.105,e=q()*3.14,s:V3=[w*cos(e),0,w*sin(e)],m=at(.55),b=at(0);o.quad([b[0]-s[0],-.03,b[2]-s[2]],[b[0]+s[0],-.03,b[2]+s[2]],[m[0]+s[0]*1.1,m[1],m[2]+s[2]*1.1],[m[0]-s[0]*1.1,m[1],m[2]-s[2]*1.1],dark,.4,.6);o.tri([m[0]-s[0]*1.2,m[1]-.05,m[2]-s[2]*1.2],[m[0]+s[0]*1.2,m[1]-.05,m[2]+s[2]*1.2],at(1.06),mul(t,.8),.7,.75,1.1);continue}
   o.stalk([at(0)[0],-.04,at(0)[2]],at(.96),.0032,.0014,wood,3);const n=fine>1?6:3;for(let j=0;j<n;j++)o.leaf(at(.12+.42*j/n),j*2.4+q(),.055*(fine>1?1:1.7),.011*(fine>1?1:1.7),.8,.3,mix(dark,[.075,.075,.028],q()),1,.8);
   const f=fine>1?13:5;for(let j=0;j<f;j++){const u=.52+.50*j/f,w=j*2.4+q();o.leaf(at(u),w,(.030-.012*j/f)*(fine>1?1:1.8),(.0085-.003*j/f)*(fine>1?1:1.9),.35-.2*q(),.45,mul(t,.75+.5*q()),1,1)}
  }},
 // Tussocks of moor grass, green below and straw above, that hang over the edge of water and peat.
 sedge:(o,q,fine)=>{const many=fine>1?58:fine?22:9,g:C=[.085,.120,.034],dry:C=[.36,.275,.125];for(let i=0;i<many;i++){const a=q()*6.283,d=.15*Math.sqrt(q()),l=.34+.38*q(),b=a+1.1*(q()-.5);o.leaf([d*cos(a),-.03,d*sin(a)],b,l,(fine>1?.0034:fine?.0075:.016)*(1+.4*q()),1.15-.35*q(),.75+.65*q(),mix(g,dry,q()*.95),fine>1?2:1)}},
 // Turf that has lost its ground: it grows out to one side (along x), bends over and hangs. Its root lies at half a metre.
 lip:(o,q,fine)=>{const many=fine>1?54:fine?20:8,g:C=[.075,.115,.032],dry:C=[.30,.225,.105],earthy:C=[.050,.036,.024];
  // The mat of roots under it: a fringe of threads, no longer than a hand, and crumbs that still hang in them.
  if(fine)for(let i=0,n=fine>1?34:11;i<n;i++){const z=-.23+.46*q(),x=-.02+.10*q(),w=(fine>1?.0035:.009)*(1+1.6*q()*q()),l=.05+.20*q()*q();o.tri([x,.51,z-w],[x,.51,z+w],[x+.03*(q()-.3),.50-l,z+.05*(q()-.5)],mul(earthy,.8+1.1*q()),.1,.3,1.5)}
  for(let i=0;i<many;i++){const z=.46*(q()-.5),x=-.10+.16*q(),a=(q()-.5)*2.0+z*1.2,l=(.24+.42*q()*q()+.10*q())*(fine?1:1.2),hang=.55+1.25*q()*q(),up=.85-.65*q(),c=mul(mix(g,dry,q()<.34?.45+.55*q():.30*q()),.75+.5*q());o.leaf([x,.49,z],a,l,(fine>1?.0040:fine?.0085:.019)*(1+.5*q()),up,hang,c,fine>1?2:1)}},
 // A fern that leans out of the bank (along x): fronds of leaflets, longest in the middle, that nod at the tip. Its root lies at half a metre.
 fern:(o,q,fine)=>{const many=fine>1?9:fine?7:6,g:C=[.052,.115,.026],old:C=[.115,.105,.030];for(let i=0;i<many;i++){const a=(i/(many-1)-.5)*3.3+.35*(q()-.5),l=(.46+.30*q())*(1-.28*abs(a)/1.65),up=.95-.35*q()-.25*(abs(a)<.7?1:0),hang=.85+.45*q(),dx=cos(a),dz=sin(a),c=mix(g,old,.6*q()*q()),at=(u:number):V3=>[dx*l*(u-.12*u*u),.50+l*(up*u-hang*u*u),dz*l*(u-.12*u*u)],n=fine>1?15:fine?8:3;
   if(fine>1)for(let j=0;j<4;j++){const p=at(j/4),e=at((j+1)/4),w=.0035;o.tri([p[0]-dz*w,p[1],p[2]+dx*w],[p[0]+dz*w,p[1],p[2]-dx*w],e,mul(c,.8),.6,.6)}
   for(let j=0;j<n;j++){const u=(j+1.2)/(n+1),p=at(u),t=at(min_(1,u+.05)),slope=(t[1]-p[1])/.05/l,w=.155*l/.6*sin(Math.PI*min_(.98,.14+.86*u**.85))**.8*(fine?1:1.15),wide=l/(n+1)*(fine>1?.46:fine?.52:.56),k=.78+.42*q();
    for(const e of [-1,1]){const sx=-dz*e,sz=dx*e,b1:V3=[p[0]-dx*wide,p[1]-slope*wide*.5,p[2]-dz*wide],b2:V3=[p[0]+dx*wide,p[1]+slope*wide*.5,p[2]+dz*wide],tip:V3=[p[0]+sx*w+dx*w*.42,p[1]-w*(.16+.28*q())+slope*w*.2,p[2]+sz*w+dz*w*.42];o.tri(b1,b2,tip,mul(c,k*(.85+.3*u)),1,.6,1.18)}}}},
 // Marram: hard rolled blades in one tuft that the wind has combed, straw at the outside, blue-green within, a few with last
 // year's ears, and at the foot the brown sheaths and roots that hold the sand.
 marram:(o,q,fine)=>{const many=fine>1?74:fine?30:12,g:C=[.098,.112,.050],pale:C=[.190,.200,.105],dry:C=[.36,.285,.150];for(let i=0;i<many;i++){const a=q()*6.283,d=.13*Math.sqrt(q()),b=a+.9*(q()-.5),out=d/.13,l=(.50+.55*q())*(1-.18*out),c=mul(q()<.20+.30*out?dry:mix(g,pale,q()),.70+.55*q());o.leaf([d*cos(a),-.06,d*sin(a)],b,l,(fine>1?.0032:fine?.0065:.015)*(1+.4*q()),1.42-.55*out*q()-.20*q(),.45+.75*q()*(0.5+.5*out),c,fine>1?2:1)}
  if(fine)for(let i=0;i<(fine>1?16:6);i++){const a=q()*6.283,d=.12+.05*q();o.leaf([d*cos(a),-.02,d*sin(a)],a+(q()-.5),.14+.16*q(),fine>1?.004:.008,.5,.9+.8*q(),mul([.23,.165,.085],.6+.6*q()),1,.5)}
  if(fine)for(let i=0;i<(fine>1?5:2);i++){const a=q()*6.283,x=.10*cos(a),z=.10*sin(a),h=.80+.30*q(),t:V3=[x*2.4,h,z*2.4];o.stalk([x*.5,0,z*.5],t,.0022,.0018,mul(dry,.8),3);o.stalk([t[0],h-.01,t[2]],[t[0]*1.06,h+.13,t[2]*1.06],.0062,.0025,mul(dry,1.15),fine>1?5:3)}},
 // Foxglove in the ruins: a rosette of grey-green leaves, a tall stem, its bells all to one side.
 foxglove:(o,q,fine)=>{const many=fine?3:2,g:C=[.070,.105,.040],bell:C=[.36,.075,.215];for(let i=0;i<many;i++){const x=.28*(q()-.5),z=.28*(q()-.5),h=.95+.45*q(),w0=q()*6.283,t:V3=[x+.08*(q()-.5),h,z+.08*(q()-.5)],at=(u:number):V3=>[x+(t[0]-x)*u,h*u,z+(t[2]-z)*u];if(fine)o.stalk([x,-.03,z],t,.0075,.0028,g,fine>1?5:3);else o.tri([x-.03,.3,z],[x+.03,.3,z],t,mul(bell,.8),.9,.6,1.2)
   for(let j=0,n=fine>1?9:fine?6:3;j<n;j++){const u=.02+.30*j/n;o.leaf(at(u),j*2.4+w0,.30-.17*j/n,fine>1?.040:.050,.42,.60,mul(g,.75+.5*q()),fine>1?2:1)}
   if(fine)for(let j=0,n=fine>1?17:8;j<n;j++){const u=.42+.55*j/n,k=1-.72*j/n,a=w0+1.9*(q()-.5),p=at(u),l=.055*k*(fine>1?1:1.35),b:V3=[p[0]+cos(a)*.022,p[1],p[2]+sin(a)*.022],e:V3=[p[0]+cos(a)*(.022+l*.75),p[1]-l*.80,p[2]+sin(a)*(.022+l*.75)];o.stalk(b,e,.006*k+.002,.0145*k+.002,mul(bell,.75+.5*q()),fine>1?6:3)}}}
}
const high:Record<Stem,number>={fireweed:1.3,cotton:.45,nettle:.9,reed:1.6,sedge:.5,heath:.6,lip:.5,fern:.7,marram:1,foxglove:1.3}
const reach:Record<Stem,readonly [number,number,number]>={fireweed:[8.5,27,190],cotton:[9,24,95],nettle:[9,24,110],reed:[12,34,170],sedge:[10,26,110],heath:[8,24,130],lip:[8,24,90],fern:[8,24,95],marram:[9,28,150],foxglove:[9,24,110]}
let skin:T.MeshLambertMaterial|undefined,tick:T.IUniform<number>|undefined
function leafy(clock:T.IUniform<number>){
 tick??={value:0};if(skin)return Object.assign(skin,{userData:{...skin.userData,clock}})
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,name:'Stems'});m.userData.clock=clock;skin=m
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{breath,wake,clock:{get value(){return (m.userData.clock as T.IUniform<number>).value}}})
  s.vertexShader=`attribute float thin;varying float thin_,up_;uniform float clock;${windShader}${wakeShader}\n`+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   thin_=thin;up_=clamp(position.y,0.,1.6);{vec2 at=vec2(instanceMatrix[3].x,instanceMatrix[3].z);float size=length(instanceMatrix[1].xyz),h=position.y*size,own=fract(at.x*.37+at.y*.71)*6.28,gust=gustAt(at,clock);
   vec2 push=breath.xy*gust*(.10+.07*sin(clock*2.1+own+position.x*3.))+vec2(sin(clock*3.3+own*1.7),cos(clock*2.7+own))*.018*(.3+gust);push+=bow(at)*.34;push*=h*h;mat2 back=mat2(instanceMatrix[0].x,instanceMatrix[2].x,instanceMatrix[0].z,instanceMatrix[2].z)/(size*size);transformed.xz+=back*push;transformed.y-=dot(push,push)*.35/size;}`)
  s.fragmentShader='varying float thin_,up_;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS>0
   reflectedLight.directDiffuse+=thin_*pow(max(diffuseColor.rgb,vec3(1e-4)),vec3(.86))*directionalLights[0].color*RECIPROCAL_PI*.42*max(0.,-dot(normal,directionalLights[0].direction));
   #endif
   // Down between the stems it is dark.
   reflectedLight.indirectDiffuse*=mix(.42,1.05,smoothstep(.0,.62,up_));reflectedLight.directDiffuse*=mix(.40,1.,smoothstep(.0,.55,up_));`)}
 m.customProgramCacheKey=()=>'stems';return m
}
const forms=new Map<string,T.BufferGeometry[]>()
export function growStems(root:T.Object3D,kind:Stem,spots:readonly Spot[],clock:T.IUniform<number>,low:boolean,name:string=kind,far=1){
 if(!spots.length)return
 let f=forms.get(kind);if(!f)forms.set(kind,f=[2,1,0].map(fine=>{const o=new Cut();builds[kind](o,rand(kind.length*911+5),fine);return o.geometry()}))
 const q=rand(spots.length*31+7),up=new T.Vector3(0,1,0),at=spots.map(p=>new T.Matrix4().compose(new T.Vector3(p.x,p.y,p.z),new T.Quaternion().setFromAxisAngle(up,p.turn===undefined?q()*6.283:q()*0+p.turn),new T.Vector3(p.s,p.s*(.86+.28*q()),p.s))),tones=spots.map(p=>{const k=(p.tone??1)*(.82+.36*q()),h=p.hue??[1,1,1];return new T.Color().setRGB(k*h[0],k*h[1],k*h[2])}),[a,b,c]=reach[kind]
 const list=low?[{g:f[1],to:a*.8},{g:f[2],from:a*.8,to:c*.5*far}]:[{g:f[0],to:a},{g:f[1],from:a,to:b},{g:f[2],from:b,to:c*far}]
 // Forms are kept for the next ride, and what a ride throws away must not take them with it.
 nearRows(root,leafy(clock),at,name,list.map(e=>({...e,g:e.g.clone()})),low?undefined:{g:f[2].clone(),to:46,near:22},tones);void high
}

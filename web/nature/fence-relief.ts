// Figures carved out of the great log itself. A figure set on top of a fence looks like a toy; one that a carver has
// taken out of the front of the trunk belongs to it, and the top of the trunk stays the line that the horse reads.
// A figure is a few limbs, each a chain of points with a thickness, laid over one another as in a drawing. What is
// joined flows together, what lies on top casts a dark edge on what is below it.
import * as T from 'three'
import type {C,P} from '../wild-houses'
import {H} from './crafted'
import {bump,type Bench} from './fence-bench'
const {sin,PI,abs,hypot,sqrt,max,min}=Math,V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const ease=(a:number,b:number,x:number)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
const mix=(a:C,b:C,t:number):C=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],dim=(c:C,k:number):C=>[c[0]*k,c[1]*k,c[2]*k]
// Points are [along, up, radius] in metres from the middle of the figure. `on`: how far it lies above the ground of the
// carving, `out`: how far it swells, `join`: limbs with the same letter melt into one form.
export type Limb={p:readonly (readonly [number,number,number])[],c:C|((t:number,q:number,x:number,y:number)=>C),on?:number,out?:number,join?:string,flat?:boolean,fin?:boolean}
// keen: left of this lies the face, which gets the finest cut.
export type Figure={limbs:readonly Limb[],wide:number,keen:number}
// off: metres to the nearest limb. way: how the limb runs there, for the fur on it. side: which half of it.
export type Hit={h:number,q:number,t:number,l:Limb|undefined,off:number,way?:readonly [number,number],side?:number}
// A limb bends where its points lie and has no corner there.
const fair=new WeakMap<Limb,Limb['p']>()
function bent(l:Limb){
 let p=fair.get(l);if(p)return p
 const a=l.p,n=a.length-1,m=5;if(n<2)p=a;else{const o:[number,number,number][]=[];for(let i=0;i<n;i++)for(let j=0;j<m;j++){const t=j/m,[A,B,C_,D]=[a[max(0,i-1)],a[i],a[i+1],a[min(n,i+2)]];o.push([0,1,2].map(k=>.5*(2*B[k]+(C_[k]-A[k])*t+(2*A[k]-5*B[k]+4*C_[k]-D[k])*t*t+(3*B[k]-A[k]-3*C_[k]+D[k])*t*t*t)) as [number,number,number])}
  o.push([...a[n]]);for(const q of o)q[2]=max(.0016,q[2]);p=o}
 fair.set(l,p);return p
}
function meet(l:Limb,x:number,y:number):Hit{
 const p=bent(l),n=p.length-1;let best=9,t_=0,R=.1,at=0
 if(!n){const [a,b,r]=p[0];const q=hypot(x-a,y-b)/r;return {h:0,q,t:0,l,off:(q-1)*r}}
 for(let i=0;i<n;i++){const [ax,ay,ar]=p[i],[bx,by,br]=p[i+1],ux=bx-ax,uy=by-ay,s=ux*ux+uy*uy||1e-9,t=max(0,min(1,((x-ax)*ux+(y-ay)*uy)/s)),r=ar+(br-ar)*t,q=hypot(x-ax-ux*t,y-ay-uy*t)/r;if(q<best){best=q;R=r;t_=(i+t)/n;at=i}}
 const u=[p[at+1][0]-p[at][0],p[at+1][1]-p[at][1]] as const
 return {h:0,q:best,t:t_,l,off:(best-1)*R,way:u,side:(x-p[at][0])*-u[1]+(y-p[at][1])*u[0]}
}
function depth(f:Figure,x:number,y:number):Hit{
 const seen=new Map<string,Hit>();let off=9,top:Hit={h:0,q:9,t:0,l:undefined,off:9}
 f.limbs.forEach((l,i)=>{const o=meet(l,x,y);off=min(off,o.off);if(o.q>=1)return
  const k=l.flat?ease(1,.55,o.q):sqrt(1-o.q*o.q);o.h=(l.on??0)*ease(1,.72,o.q)+(l.out??.10)*k
  const name=l.join??'·'+i,was=seen.get(name);if(was){const a=max(was.h,o.h),d=abs(was.h-o.h),soft=max(0,.05-d);seen.set(name,{...(o.h>was.h?o:was),h:a+soft*soft*3.4})}else seen.set(name,o)})
 for(const o of seen.values())if(o.h>top.h)top=o
 return {...top,off}
}
export type Laid=readonly {f:Figure,x:number,flip?:number,size?:number,y?:number}[]
// Written down for whoever cuts the fine picture of it (tools/assets/relief.ts).
export type Cut={name:string,w:number,W:number,R:number,h:number,l:number,figures:Laid,ground:C}
let notes:Cut[]|undefined
// The same front at a millimetre and a half, as a picture for each log: fur, gouge, rings and cracks. Far away, and as
// long as it is not there, the corners carry the stain by themselves.
const sheets=new Map<string,T.MeshStandardMaterialParameters>()
export const drawn=(name:string,map:T.Texture,normalMap:T.Texture)=>{sheets.set(name,{map,normalMap})}
const skinOf=(name:string)=>{
 const m=new T.MeshStandardMaterial({name:'Carved '+name,...sheets.get(name),normalMapType:T.ObjectSpaceNormalMap,roughness:1})
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=texture2D(normalMap,vNormalMapUv).a;').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.7;')}
 m.customProgramCacheKey=()=>'carved-log';return m
}
export const note=(to?:Cut[])=>{notes=to}
export type Spot={X:number,Y:number,Z:number,o:Hit,edge:number,lx:number,ly:number,off:number,flip:number,rise:number}
// The front of the trunk: X along it, v from its foot over the crown. W half its length, R its radius, h its top, l its spread.
export const front=(figures:Laid,W:number,R:number,h:number,l:number)=>{const y0=h-R,z0=-l/2,T_=1.02;return (X:number,v:number):Spot=>{
 const u=X/W,a=-.86+1.83*v,Y=y0+R*sin(a*PI/2)*T_,s_=(Y-y0)/R,cz=max(0,1-abs(s_)**2.9)**.36
 let o:Hit={h:0,q:9,t:0,l:undefined,off:9},lx=0,off=9,ly=0,way=1;for(const {f,x:x0,flip=1,size=1,y:dy=0} of figures){if(abs(X-x0)>f.wide*size*.56)continue;const x=flip*(X-x0)/size,y=(Y-y0-dy-.025)/size,e=depth(f,x,y);off=min(off,e.off*size);if(e.h*size>o.h){o={...e,h:e.h*size};lx=x;ly=y;way=flip}}
 // Bark overlaps its ends in a ragged edge, and the carving dips under it there.
 const rim=(1-abs(u))*W/.24,edge=ease(.10,.62,rim+.42*bump(9.1,X*2.1,Y*9)*(rim<1.5?1:0)),in_=1-.24*(1-edge),base=R*cz*1.04*in_
 // A hand's breadth at the most: no carver goes deeper into a trunk that has to carry a horse's knees.
 const rise=.56*min(.30,o.h)*edge*(cz*.4+.6)
 return {X,Y:min(h-.004,y0+(Y-y0)*in_),Z:min(.35,z0+base+rise),rise,o,edge,lx,ly,off,flip:way}}}
// The trunk with one or two figures in its front, on a second log. `ground`: what the bared wood was stained with.
export function carved(b:Bench,name:string,figures:Laid,ground:C=[.315,.215,.115]){
 const {w,l,h,r,low,parts,low0,at,k}=b,R=Math.min(.315,(h-low0-.10)/2,(l+.62)/2-.04),y0=h-R,z0=-l/2,foot=(y0-R-low0)/2
 // Two logs below, side by side, and wedges: it stands where it was laid with the crane.
 if(foot>.04)for(const e of [.17,-.17])b.log(parts.bark,V(-w-.12-.1*r(),low0+foot,z0+e),V(w+.12+.1*r(),low0+foot,z0+e*1.05),max(.09,foot*1.08),.05,.98,.80+.16*r(),.012)
 b.log(parts.bark,V(-w-.20,y0,z0),V(w+.26,y0,z0),R*.985,.03,.98,1.06,.004)
 // Posts behind, where they hide nothing; in front only a wedge under each end.
 for(const x of [-w+.34,w-.34]){b.log(parts.timber,V(x-.03,at(x,z0-R-.10)-.12,z0-R-.10),V(x+.02,y0+R*.2,z0-R*.96),.050,.05,1.05,1.02,.004);const y=at(x,z0+.40);b.log(parts.timber,V(x-.13,y+.02,z0+.43),V(x+.16,y+.07,z0+.36),.060,.3,1.05,1.05,.004)}
 // The whole front is peeled and hewn a little flatter than it grew, bark is left at both ends.
 const from=k.p.length,fine_=figures.every(o=>o.f.keen>5),step=low?.062:b.slim?.025:fine_?.034:.028,W=w-(b.slim?.02:.16),nv=low?11:32
 notes?.push({name,w:b.g.w,W,R,h,l,figures,ground})
 // The corners go where there is something to see: most to a head, some to a body, few to the plain wood between.
 const fine=!low&&sheets.has(name),xs=[-W];if(fine)for(let i=1,n=Math.ceil(2*W/.036);i<=n;i++)xs.push(-W+2*W*i/n);else{const fine=(X:number)=>{let q=.42;for(const {f,x:x0,flip=1,size=1} of figures){const x=flip*(X-x0)/size;if(abs(x)<f.wide*.54)q=max(q,x<f.keen?1.55*min(1.5,.85/size):1)}return q};while(xs[xs.length-1]<W-step*.4)xs.push(min(W,xs[xs.length-1]+step/(low?1:fine(xs[xs.length-1]))))}
 const nu=xs.length-1
 {
  const at_=front(figures,W,R,h,l),place=(i:number,j:number)=>at_(xs[i],j/nv)
  const g=Array.from({length:nv+1},(_,j)=>Array.from({length:nu+1},(_,i)=>place(i,j)))
  const n=g.map((row,j)=>row.map((_,i)=>{const a=g[j][min(nu,i+1)],c=g[j][max(0,i-1)],d=g[min(nv,j+1)][i],e=g[max(0,j-1)][i],x=[a.X-c.X,a.Y-c.Y,a.Z-c.Z],y=[d.X-e.X,d.Y-e.Y,d.Z-e.Z],m=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],s=hypot(...m);return (s<1e-7?[0,.7071,.7071]:m.map(q=>q/s)) as P}))
  // Light that reaches a groove: how much stands higher around it.
  const lit=g.map((row,j)=>row.map((p,i)=>{let s=0,c=0;for(const [a,d] of [[1,0],[-1,0],[0,1],[0,-1],[2,1],[-2,1],[2,-1],[-2,-1],[0,2]]){const q=g[j+d]?.[i+a];if(q){s+=max(0,q.Z-p.Z-.004);c++}}return 1-min(.80,s/(c||1)/.036*(low?.15:.95))}))
  const colour=(i:number,j:number):C=>{const p=g[j][i],o=p.o,L=lit[j][i],grain=.90+.16*bump(3.3,p.X*2.1,p.Y*19);if(!o.l||p.edge<.25){const c=mix([.135,.090,.055],mix(dim(ground,fine_?.34:.20),ground,ease(-.01,fine_?.045:.085,p.off+.015*bump(4,p.X*7,p.Y*9))),ease(.2,.75,p.edge));return dim(c,L*grain)}
   const c=typeof o.l.c==='function'?o.l.c(o.t,o.q,p.lx,p.ly):o.l.c;return dim(c,L*grain*(1-.58*ease(.74,.98,o.q)))}
  if(fine){
   // The picture has the sharp edges. The form under it only swells, or a steep step would draw the picture into teeth.
   const z=g.map(r=>r.map(p=>p.Z));g.forEach((row,j)=>row.forEach((p,i)=>{if(!j||j===nv||!i||i===nu)return;p.Z=(4*z[j][i]+2*(z[j-1][i]+z[j+1][i]+z[j][i-1]+z[j][i+1])+z[j-1][i-1]+z[j-1][i+1]+z[j+1][i-1]+z[j+1][i+1])/16}))
   const pos:number[]=[],nor:number[]=[],uv:number[]=[],index:number[]=[],c=nu+1
   g.forEach((row,j)=>row.forEach((p,i)=>{pos.push(p.X,p.Y,p.Z);nor.push(...n[j][i]);uv.push((p.X+W)/(2*W),j/nv);if(i<nu&&j<nv){const a=j*c+i;index.push(...abs(g[j][i].Z-g[j+1][i+1].Z)<=abs(g[j][i+1].Z-g[j+1][i].Z)?[a,a+1,a+c+1,a,a+c+1,a+c]:[a,a+1,a+c,a+1,a+c+1,a+c])}}))
   const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(pos,3));o.setAttribute('normal',new T.Float32BufferAttribute(nor,3));o.setAttribute('uv',new T.Float32BufferAttribute(uv,2));o.setIndex(index);b.own.push([o,skinOf(name)]);return
  }
  const C_=g.map((row,j)=>row.map((_,i)=>colour(i,j)))
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=[[j,i],[j,i+1],[j+1,i+1],[j+1,i]] as const,[a,c]=[abs(g[j][i].Z-g[j+1][i+1].Z),abs(g[j][i+1].Z-g[j+1][i].Z)]
   for(const t of a<=c?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]]){for(const e of t){const [m,s]=q[e],p=g[m][s];k.p.push(p.X,p.Y,p.Z);k.n.push(...n[m][s]);k.m.push(p.X,p.Y,H.wood);k.c.push(...C_[m][s])}}}
 }
 // The rings run along the trunk. No crack crosses the figure: a carver takes a sound piece.
 b.carve(from)
}

// —— Who sleeps, swims and lies in wait there. All of them look to the left; `flip` turns them round. ——
const ink:C=[.018,.014,.012],glint:C=[.86,.88,.90]
// Spots as nature throws them: no two alike, none in a row. Below 0 inside of one, `fill` of the places have one, `loose` is how far each strays from round.
const hash=(i:number,j:number,k:number)=>{const v=sin(i*127.1+j*311.7+k*74.7)*43758.5453;return v-Math.floor(v)}
const spots=(x:number,y:number,s:number,fill=.7,seed=1,loose=.22)=>{const X=x/s+loose*bump(seed,x/s*1.9,y/s*2.1),Y=y/s+loose*bump(seed+4,y/s*2.3,x/s*1.7),I=Math.floor(X),J=Math.floor(Y);let d=9
 for(let i=I-1;i<=I+1;i++)for(let j=J-1;j<=J+1;j++)if(hash(i,j,seed)<fill)d=min(d,hypot(X-i-.2-.6*hash(i,j,seed+1),Y-j-.2-.6*hash(i,j,seed+2))-(.16+.26*hash(i,j,seed+3)));return d}
// Thin cuts of the knife, darkened: a lid, a mouth, the gap between two toes.
const cutIn=(p:Limb['p'],on:number,c:C=ink):Limb=>({p,c,out:0,on})
const fur=(c:C,s=1)=>(t:number,q:number,x:number,y:number):C=>dim(c,.86+.30*s*bump(2.7,x*9+y*3,y*31-x*3)+.10*(1-q))
const fox=(c:C,pale:C):Figure=>{const coat=(t:number,q:number,x:number,y:number):C=>mix(mix(fur(c,1.5)(t,q,x,y),dim(c,.42),ease(.07,.20,y)*.75),[.40,.245,.110],ease(-.05,-.16,y)*.55),sock:C=[.050,.033,.022]
 return {wide:3.0,keen:-.62,limbs:[
  {p:[[.70,-.04,.165],[.50,.02,.205],[.20,.035,.200],[-.16,.015,.190],[-.50,.010,.172],[-.78,-.01,.135]],c:coat,out:.19,join:'body'},
  {p:[[.74,-.10,.120],[.60,-.035,.170],[.42,-.09,.140],[.26,-.17,.070]],c:coat,out:.17,on:.030},
  {p:[[-.40,-.04,.120],[-.47,-.13,.085]],c:coat,out:.12,on:.060,join:'body'},
  {p:[[-.46,-.15,.080],[-.78,-.232,.056],[-1.02,-.252,.046],[-1.17,-.250,.054]],c:(t,q,x,y)=>t>.38+.05*sin(y*70)?dim(sock,1+.3*q):coat(t,q,x,y),out:.07,on:.05},
  ...[-.262,-.238].map((y):Limb=>({p:[[-1.225,y,.005],[-1.165,y+.004,.004]],c:ink,out:.0,on:.118})),
  ...big(1.52,[-.72,-.13],[{p:[[-.795,.030,.074],[-.765,.085,.046],[-.735,.142,.010]],c:dim(c,.62),out:.05,on:.10},{p:[[-.945,.022,.074],[-.955,.080,.046],[-.965,.138,.010]],c:(t,q,x,y)=>t>.72?dim(sock,1.4):coat(t,q,x,y),out:.05,on:.14},{p:[[-.950,.035,.038],[-.958,.085,.018]],c:[.13,.075,.050],out:-.012,on:.196},
  {p:[[-.80,-.040,.122],[-.90,-.050,.122],[-1.00,-.083,.092],[-1.09,-.118,.062],[-1.17,-.140,.044],[-1.25,-.158,.032]],c:(t,q,x,y)=>y<-.092-.42*(x+.95)*-.45-.03+.006*sin(x*60)?pale:coat(t,q,x,y),out:.13,on:.09,join:'head'},
  {p:[[-.90,-.030,.052],[-1.00,-.052,.034]],c:coat,out:.055,on:.150,join:'head'},
  {p:[[-1.268,-.146,.024],[-1.280,-.158,.016]],c:ink,out:.05,on:.17},
  {p:[[-.955,-.052,.004],[-.980,-.070,.0085],[-1.015,-.076,.0085],[-1.045,-.066,.004]],c:ink,out:.004,on:.222},{p:[[-.945,-.030,.003],[-.985,-.034,.004],[-1.035,-.042,.003]],c:dim(c,.30),out:.0,on:.222},
  {p:[[-1.262,-.172,.003],[-1.17,-.170,.005],[-1.08,-.158,.005],[-1.02,-.138,.003]],c:ink,out:.0,on:.206},
  ...[[-1.195,-.140],[-1.170,-.146],[-1.178,-.130],[-1.145,-.137],[-1.150,-.121]].map(([x,y]):Limb=>({p:[[x,y,.0032]],c:ink,out:.0,on:.206}))]),
  {p:[[.80,.05,.060],[.98,.0,.090],[1.03,-.10,.110],[.88,-.190,.128],[.48,-.205,.145],[.08,-.195,.140],[-.26,-.205,.095],[-.50,-.220,.014]],c:(t,q,x,y)=>t>.72+.045*sin(y*60)+.02*sin(y*147)?pale:mix(fur(c,1.3)(t,q,x,y),sock,.25+.2*sin(t*9)),out:.13,on:.12}]}}
// A hound at full cry. Lying down it was a brown patch from ten metres; stretched out it is a hound from a hundred. Black saddle, tan head and
// thighs, white legs, white blaze and white tip, each with an edge as clear as a brush would paint it.
const hound=(c:C,pale:C,step:number):Figure=>{const far=dim(pale,.74),rag=(x:number,y:number,k:number)=>.018*bump(k,x*13,y*17)+.008*bump(k+3,x*41,y*37)
 const tan=(t:number,q:number,x:number,y:number):C=>fur(c,.7)(t,q,x,y),white=(t:number,q:number,x:number,y:number):C=>fur(pale,.5)(t,q,x,y)
 const coat=(t:number,q:number,x:number,y:number):C=>y<-.050-.07*(x+.1)+rag(x,y,2)?white(t,q,x,y):x>-.21+rag(x,y,5)&&x<.20+rag(x,y,7)&&y>-.018+rag(x,y,9)?dim([.040,.028,.021],.9+.8*q):x<-.13&&y<.05-.5*(x+.2)+rag(x,y,1)?white(t,q,x,y):tan(t,q,x,y)
 const leg=(from:number)=>(t:number,q:number,x:number,y:number):C=>t>from+2*rag(x,y,3)?white(t,q,x,y):tan(t,q,x,y),g=.03*step
 const toes=(x:number,y:number,on:number):Limb[]=>[.006,-.008].map(e=>cutIn([[x,y+e,.0022],[x+(x<0?.024:-.024),y+e*1.4,.0018]],on))
 return {wide:1.72,keen:9,limbs:[
  {p:[[.23,-.03,.066],[.33,-.10-g,.050],[.42,-.095-g,.031],[.50,-.150,.021],[.575,-.198,.018],[.625,-.205,.025]],c:far,out:.055,on:.0},{p:[[-.21,-.05,.060],[-.32,-.12-g,.040],[-.43,-.165,.025],[-.54,-.170,.019],[-.60,-.165,.026]],c:far,out:.055,on:.0},
  {p:[[.29,.075,.032],[.36,.105,.027],[.45,.155,.022],[.53,.215,.017],[.59,.265,.007]],c:(t,q,x,y)=>t>.62+rag(x,y,6)*2?pale:tan(t,q,x,y),out:.05,on:.03},
  {p:[[.31,.030,.094],[.20,.044,.086],[.07,.034,.090],[-.08,.004,.116],[-.23,.0,.112]],c:coat,out:.15,join:'body'},{p:[[-.24,.03,.094],[-.33,.082,.074],[-.40,.118,.062]],c:(t,q,x,y)=>y<.07-.3*(x+.3)-.03+rag(x,y,8)?white(t,q,x,y):tan(t,q,x,y),out:.13,on:.01,join:'body'},
  {p:[[-.14,.020,.060],[-.20,-.020,.066],[-.24,-.055,.050]],c:coat,out:.12,on:.030,join:'body'},
  {p:[[.29,.012,.094],[.35,-.035+g,.070],[.42,-.045+g,.044],[.50,-.052+g*.6,.027],[.58,-.092,.0195],[.655,-.112,.0185],[.70,-.108,.026]],c:leg(.40),out:.075,on:.065},...toes(.722,-.106,.118),
  {p:[[-.20,-.045,.062],[-.30,-.066+g,.045],[-.41,-.062+g,.031],[-.52,-.066,.0215],[-.60,-.082,.0185],[-.645,-.080,.027]],c:leg(.06),out:.065,on:.075},...toes(-.668,-.080,.128),
  {p:[[-.45,.088,.040],[-.53,.066,.026],[-.60,.050,.017],[-.628,.049,.012]],c:white,out:.06,on:.055,join:'head'},{p:[[-.575,.066,.010],[-.635,.054,.011],[-.665,.038,.009]],c:[.40,.105,.085],out:.02,on:.098},
  {p:[[-.40,.142,.076],[-.47,.142,.064],[-.53,.126,.048],[-.59,.104,.038],[-.655,.093,.033]],c:(t,q,x,y)=>t>.64+rag(x,y,4)||abs(y-.155-.32*(x+.45))<.012+rag(x,y,2)*.3?white(t,q,x,y):tan(t,q,x,y),out:.11,on:.07,join:'head'},
  {p:[[-.415,.182,.024],[-.380,.140,.040],[-.360,.085,.043],[-.362,.045,.022]],c:(t,q,x,y)=>dim(tan(t,q,x,y),.50),out:.05,on:.17},{p:[[-.684,.103,.017],[-.692,.094,.013]],c:ink,out:.04,on:.145},cutIn([[-.676,.074,.0025],[-.60,.068,.004],[-.545,.078,.003]],.135),
  {p:[[-.487,.152,.0125]],c:ink,out:.012,on:.184},{p:[[-.4905,.1555,.0032]],c:glint,out:.0,on:.200},cutIn([[-.465,.156,.002],[-.482,.169,.0032],[-.503,.160,.002]],.190)]}}
const seal=(c:C,spot:C):Figure=>{const coat=(t:number,q:number,x:number,y:number):C=>{const base=mix(dim(c,.92+.2*bump(1.1,x*3,y*5)),[.46,.43,.37],ease(-.10,-.20,y)*.6);return mix(base,mix(spot,c,ease(-.02,-.16,y)*.5),ease(.055,-.015,min(spots(x,y,.115,.62,3,.10),spots(x+.4,y,.055,.38,8,.07)*.6)))}
 return {wide:2.75,keen:-.86,limbs:[
  {p:[[1.06,-.075,.055],[.86,-.115,.085],[.45,-.090,.165],[-.05,-.040,.225],[-.50,-.030,.205],[-.80,.045,.150],[-.99,.105,.125]],c:coat,out:.22,join:'body'},
  {p:[[1.02,-.08,.040],[1.13,-.03,.062],[1.24,.045,.070],[1.33,.105,.036]],c:dim(c,.62),out:.05,on:.03,fin:true},{p:[[1.02,-.10,.036],[1.15,-.115,.060],[1.27,-.115,.064],[1.36,-.095,.030]],c:dim(c,.72),out:.05,on:.06,fin:true},
  {p:[[-.97,.108,.128],[-1.06,.105,.112],[-1.13,.082,.085],[-1.185,.060,.064]],c:coat,out:.17,on:.05,join:'body'},{p:[[-1.165,.036,.040],[-1.195,.034,.032]],c:mix(c,[.46,.43,.37],.5),out:.035,on:.175,join:'body'},
  {p:[[-1.222,.082,.022],[-1.236,.074,.014]],c:ink,out:.03,on:.20},{p:[[-1.075,.140,.030]],c:ink,out:.024,on:.215},{p:[[-1.085,.150,.0065]],c:glint,out:.0,on:.246},cutIn([[-1.030,.146,.003],[-1.058,.178,.005],[-1.100,.172,.003]],.222),
  cutIn([[-1.246,.040,.003],[-1.20,.022,.006],[-1.14,.018,.006],[-1.09,.040,.003]],.228),...[0,1,2,3,4,5].map(i=>cutIn([[-1.175+.011*(i%3),.052-.009*(i>>1)-.003*i,.0036]],.232)),
  {p:[[-.62,-.085,.070],[-.53,-.165,.078],[-.40,-.225,.066],[-.26,-.255,.044],[-.15,-.262,.014]],c:(t,q,x,y)=>dim(c,.66+.10*bump(2,x*20,y*20)),out:.05,on:.17,fin:true}]}}
const gill=(x:number,y:number,k:number,on:number):Limb=>cutIn([[x-.018*k,y+.105*k,.002],[x+.022*k,y+.050*k,.0045],[x+.030*k,y-.010*k,.0050],[x+.012*k,y-.070*k,.0045],[x-.030*k,y-.110*k,.002]],on)
const koi=(red:C,white:C,edge:number):Figure=>{const coat=(t:number,q:number,x:number,y:number):C=>{const p=.55*bump(edge,x*2.9,y*2.4)+.25*y-.42*spots(x,y*1.35,.34,.55,edge)+.05*bump(edge+2,x*23,y*19);return y<-.085+.012*bump(5,x*21,1)?dim(white,.96):p>-.02?dim(red,.85+.3*(1-q)):x<-.80&&edge>5?red:white},fin=dim(mix(white,red,.16),.90)
 return {wide:2.6,keen:-.5,limbs:[
  {p:[[.64,.03,.048],[.80,.095,.070],[.96,.175,.074],[1.13,.262,.026]],c:fin,out:.045,fin:true},{p:[[.64,.02,.048],[.82,-.020,.072],[.98,-.075,.074],[1.17,-.130,.024]],c:fin,out:.05,on:.01,fin:true},
  {p:[[-.36,.150,.020],[-.24,.195,.056],[-.02,.185,.056],[.18,.135,.044],[.34,.105,.014]],c:fin,out:.045,on:.02,fin:true},
  {p:[[.70,.025,.050],[.45,.0,.085],[.10,-.02,.150],[-.28,-.015,.180],[-.62,.010,.145],[-.82,.022,.095]],c:coat,out:.19,join:'body'},{p:[[-.70,.015,.120],[-.82,.016,.094],[-.92,.010,.064]],c:coat,out:.16,on:.035,join:'body'},
  {p:[[-.48,-.085,.040],[-.38,-.150,.072],[-.24,-.225,.074],[-.10,-.285,.026]],c:fin,out:.05,on:.13,fin:true},{p:[[.14,-.105,.032],[.26,-.165,.055],[.38,-.220,.046],[.47,-.250,.016]],c:fin,out:.04,on:.05,fin:true},
  {p:[[-.785,.062,.025]],c:[.50,.33,.06],out:.018,on:.196},{p:[[-.785,.062,.015]],c:ink,out:.012,on:.212},{p:[[-.791,.068,.0045]],c:glint,out:.0,on:.232},gill(-.60,.0,1.05,.226),
  cutIn([[-.982,.000,.003],[-.950,-.018,.008],[-.905,-.036,.004]],.206),cutIn([[-.925,.044,.0055]],.206),{p:[[-.948,-.020,.008],[-.935,-.060,.006],[-.900,-.092,.003]],c:dim(red,.6),out:.012,on:.17}]}}
// The spots of a brown trout each lie in a pale ring, those of a salmon do not.
const salmon=(back:C,belly:C,dots:C,side:C,ring=0):Figure=>{const coat=(t:number,q:number,x:number,y:number):C=>{const e=y+.055*(1-x*x)*1.2-.05+.012*bump(4,x*17,y*9);const d=e>-.015?spots(x,y,.056,.50,5,.06):9;return d<-.03?dots:mix(mix(belly,mix(side,back,ease(-.01,.07,e)),ease(-.13,-.05,e)),[.66,.60,.44],ring*ease(.17,.06,d))},fin=dim(back,.72)
 return {wide:2.05,keen:-.4,limbs:[
  {p:[[.55,-.03,.044],[.66,.040,.064],[.77,.115,.066],[.875,.205,.024]],c:fin,out:.055,fin:true},{p:[[.55,-.045,.044],[.67,-.080,.064],[.79,-.130,.066],[.90,-.200,.024]],c:fin,out:.055,on:.01,fin:true},
  {p:[[-.20,.170,.016],[-.12,.215,.042],[.02,.220,.040],[.14,.200,.010]],c:fin,out:.035,on:.02,fin:true},{p:[[.36,.075,.026],[.44,.095,.014]],c:fin,out:.02,on:.02},
  {p:[[.04,-.085,.022],[.12,-.115,.032],[.20,-.135,.026],[.27,-.145,.007]],c:fin,out:.03,on:.05,fin:true},{p:[[.31,-.060,.020],[.38,-.088,.028],[.46,-.108,.022],[.52,-.115,.006]],c:fin,out:.03,on:.04,fin:true},
  {p:[[.62,-.035,.046],[.42,.0,.080],[.12,.035,.138],[-.18,.035,.165],[-.46,.005,.140],[-.66,-.030,.092],[-.80,-.055,.050]],c:coat,out:.18,join:'body'},
  {p:[[-.44,-.055,.022],[-.36,-.085,.038],[-.27,-.112,.036],[-.18,-.130,.010]],c:fin,out:.035,on:.15,fin:true},
  {p:[[-.605,.004,.021]],c:[.42,.34,.12],out:.014,on:.176},{p:[[-.605,.004,.0125]],c:ink,out:.010,on:.190},{p:[[-.610,.009,.0040]],c:glint,out:.0,on:.206},gill(-.475,-.010,1.0,.205),
  cutIn([[-.846,-.066,.003],[-.78,-.084,.0065],[-.70,-.088,.0065],[-.625,-.074,.003]],.170),cutIn([[-.765,-.030,.0045]],.175)]}}
const caiman=(c:C,pale:C):Figure=>{const hide=(t:number,q:number,x:number,y:number):C=>{const band=.5+.5*sin(x*13+1.4*bump(3,x*2,y*6)),k=.62+.5*ease(.25,.75,band);return y<-.12+.012*bump(2,x*19,1)?mix(c,pale,.75):dim(c,k*(.88+.22*bump(1.3,x*5,y*7))*(spots(x,y,.10,.4,2)<0?.72:1))}
 const claws=(x:number,y:number,on:number):Limb[]=>[0,1,2,3].map(i=>({p:[[x,y+.018-.014*i,.013],[x-.055-.010*(i%2),y+.030-.020*i,.010],[x-.085-.012*(i%2),y+.032-.024*i,.003]],c:(t:number):C=>t>.62?ink:dim(c,.8),out:.018,on}))
 return {wide:4.5,keen:-1.0,limbs:[
  {p:[[2.16,-.170,.022],[1.75,-.145,.055],[1.30,-.090,.095],[.80,-.030,.150],[.30,.0,.190],[-.25,.0,.200],[-.70,.0,.165],[-1.02,.0,.140]],c:hide,out:.19,join:'body'},
  ...Array.from({length:22},(_,i):Limb=>{const x=1.62-i*.112,y=x>.8?-.03-.10*(x-.8)/.5+.13-.05*(x-.8):.175+.012*sin(i*1.7),k=.75+.35*hash(i,2,5);return {p:[[x-.018,y-.012,.034*k],[x+.022,y+.022,.022*k],[x+.045,y+.050*k,.005]],c:dim(c,.50+.18*hash(i,1,1)),out:.04,on:.09}}),
  {p:[[-1.0,.020,.150],[-1.22,.010,.140],[-1.48,-.030,.100],[-1.80,-.055,.078],[-2.00,-.060,.072],[-2.10,-.056,.060]],c:(t,q,x,y)=>y<-.075-.012*sin(x*24)?pale:hide(t,q,x,y),out:.15,on:.06,join:'head'},
  cutIn([[-1.08,-.060,.006],[-1.22,-.090,.010],[-1.40,-.078,.012],[-1.58,-.094,.012],[-1.76,-.078,.012],[-1.94,-.092,.012],[-2.13,-.074,.006]],.205),
  ...Array.from({length:17},(_,i):Limb=>{const x=-1.36-.046*i,up=i%3===1,k=.6+.7*hash(i,3,2),y=-.086+.008*sin(x*17);return {p:up?[[x,y-.008,.010*k],[x-.003,y+.022*k,.0025]]:[[x,y+.008,.013*k],[x-.004,y-.018*k,.009*k],[x-.007,y-.040*k,.0022]],c:[.62,.57,.43],out:.012,on:.206}}),
  {p:[[-1.18,.100,.030],[-1.27,.108,.062],[-1.33,.085,.034]],c:dim(c,.72),out:.06,on:.15},{p:[[-1.288,.112,.030]],c:[.55,.36,.035],out:.022,on:.212},{p:[[-1.289,.134,.0025],[-1.291,.112,.0065],[-1.289,.090,.0025]],c:ink,out:.004,on:.236},{p:[[-1.299,.121,.0050]],c:glint,out:.0,on:.246},cutIn([[-1.245,.120,.004],[-1.285,.148,.007],[-1.330,.122,.004]],.232),
  {p:[[-2.03,.005,.030],[-2.085,-.002,.028]],c:dim(c,.66),out:.03,on:.18},cutIn([[-2.075,.012,.007]],.214),
  {p:[[-.60,-.08,.088],[-.50,-.165,.070],[-.52,-.235,.052],[-.66,-.268,.040],[-.74,-.272,.034]],c:hide,out:.07,on:.14},...claws(-.75,-.270,.165),{p:[[.60,-.07,.105],[.76,-.165,.078],[.72,-.240,.052],[.58,-.268,.040],[.50,-.272,.034]],c:hide,out:.07,on:.13},...claws(.49,-.270,.155)]}}
// A head a little larger than nature: at a gallop that is what one looks for.
function big(k:number,[a,b]:readonly [number,number],l:readonly Limb[]):readonly Limb[]{return l.map(o=>({...o,p:o.p.map(([x,y,r])=>[a+(x-a)*k,b+(y-b)*k,r*k] as const)}))}
// The bodies. A narrow fence carries one figure, a broad one a family.
export type Kind='fox'|'hound'|'seal'
export const beast=(kind:Kind,c:C,c2:C,ground?:C)=>(b:Bench)=>{
 const s=b.g.num%2?1:-1,one=kind==='fox'?fox(c,c2):kind==='hound'?hound(c,c2,1):seal(c,[.075,.070,.064]),two=kind==='seal'?seal(c2,[.13,.12,.10]):one
 carved(b,kind,b.slim?[{f:one,x:0,flip:s,size:kind==='hound'?1.02:.68}]:kind==='hound'?[{f:one,x:-1.42,flip:s,size:.94,y:.004},{f:hound(c,c2,-1),x:-.01,flip:s,size:.90,y:-.018},{f:hound(c,c2,.2),x:1.40,flip:s,size:.94,y:.0}]:kind==='seal'?[{f:one,x:-s*.86,flip:s,size:.96},{f:two,x:s*1.30,flip:-s,size:.60,y:-.09}]:[{f:one,x:-s*.79,flip:s,size:.87},{f:two,x:s*1.33,flip:s,size:.64,y:-.045}],ground??(kind==='hound'?[.54,.37,.165]:undefined))
}
export const crocodile=(c:C,pale:C)=>(b:Bench)=>carved(b,'caiman',[{f:caiman(c,pale),x:0,flip:b.g.num%2?1:-1,size:b.slim?.4:1}],[.36,.23,.12])
export const kois=(red:C,white:C)=>(b:Bench)=>carved(b,'koi',b.slim?[{f:koi(red,white,3),x:0,size:.72}]:[{f:koi(red,white,3),x:-1.18},{f:koi(red,white,7),x:1.20,flip:-1}],[.055,.085,.105])
export const river=(name:'trout'|'salmon',back:C,belly:C,spots:C,side:C)=>(b:Bench)=>carved(b,name,b.slim?[{f:salmon(back,belly,spots,side,name==='trout'?.40:0),x:.0,size:.78,flip:b.g.num%4?1:-1}]:[-1.55,0,1.55].map(x=>({f:salmon(back,belly,spots,side,name==='trout'?.40:0),x,size:.86})),[.34,.25,.15])

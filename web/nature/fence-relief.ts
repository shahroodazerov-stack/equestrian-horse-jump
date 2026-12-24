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
export type Limb={p:readonly (readonly [number,number,number])[],c:C|((t:number,q:number,x:number,y:number)=>C),on?:number,out?:number,join?:string,flat?:boolean}
// keen: left of this lies the face, which gets the finest cut.
export type Figure={limbs:readonly Limb[],wide:number,keen:number}
// off: metres to the nearest limb.
type Hit={h:number,q:number,t:number,l:Limb|undefined,off:number}
function meet(l:Limb,x:number,y:number):Hit{
 let best=9,t_=0,R=.1;const n=l.p.length-1
 if(!n){const [a,b,r]=l.p[0];const q=hypot(x-a,y-b)/r;return {h:0,q,t:0,l,off:(q-1)*r}}
 for(let i=0;i<n;i++){const [ax,ay,ar]=l.p[i],[bx,by,br]=l.p[i+1],ux=bx-ax,uy=by-ay,s=ux*ux+uy*uy||1e-9,t=max(0,min(1,((x-ax)*ux+(y-ay)*uy)/s)),r=ar+(br-ar)*t,q=hypot(x-ax-ux*t,y-ay-uy*t)/r;if(q<best){best=q;R=r;t_=(i+t)/n}}
 return {h:0,q:best,t:t_,l,off:(best-1)*R}
}
function depth(f:Figure,x:number,y:number):Hit{
 const seen=new Map<string,Hit>();let off=9,top:Hit={h:0,q:9,t:0,l:undefined,off:9}
 f.limbs.forEach((l,i)=>{const o=meet(l,x,y);off=min(off,o.off);if(o.q>=1)return
  const k=l.flat?ease(1,.55,o.q):sqrt(1-o.q*o.q);o.h=(l.on??0)*ease(1,.72,o.q)+(l.out??.10)*k
  const name=l.join??'·'+i,was=seen.get(name);if(was){const a=max(was.h,o.h),d=abs(was.h-o.h),soft=max(0,.05-d);seen.set(name,{...(o.h>was.h?o:was),h:a+soft*soft*3.4})}else seen.set(name,o)})
 for(const o of seen.values())if(o.h>top.h)top=o
 return {...top,off}
}
// The trunk with one or two figures in its front, on a second log. `ground`: what the bared wood was stained with.
export function carved(b:Bench,figures:readonly {f:Figure,x:number,flip?:number,size?:number,y?:number}[],ground:C=[.365,.225,.080]){
 const {w,l,h,r,low,parts,low0,at,k}=b,R=Math.min(.315,(h-low0-.10)/2,(l+.62)/2-.04),y0=h-R,z0=-l/2,foot=(y0-R-low0)/2
 // Two logs below, side by side, and wedges: it stands where it was laid with the crane.
 if(foot>.04)for(const e of [.17,-.17])b.log(parts.bark,V(-w-.12-.1*r(),low0+foot,z0+e),V(w+.12+.1*r(),low0+foot,z0+e*1.05),max(.09,foot*1.08),.05,.98,.80+.16*r(),.012)
 b.log(parts.bark,V(-w-.20,y0,z0),V(w+.26,y0,z0),R*.985,.03,.98,1.06,.004)
 // Posts behind, where they hide nothing; in front only a wedge under each end.
 for(const x of [-w+.34,w-.34]){b.log(parts.timber,V(x-.03,at(x,z0-R-.10)-.12,z0-R-.10),V(x+.02,y0+R*.2,z0-R*.96),.050,.05,1.05,1.02,.004);const y=at(x,z0+.40);b.log(parts.timber,V(x-.13,y+.02,z0+.43),V(x+.16,y+.07,z0+.36),.060,.3,1.05,1.05,.004)}
 // The whole front is peeled and hewn a little flatter than it grew, bark is left at both ends.
 const from=k.p.length,fine_=figures.every(o=>o.f.keen>5),step=low?fine_?.062:.11:b.slim?.025:fine_?.038:.036,W=w-(b.slim?.02:.16),T_=1.02,nv=low?fine_?10:7:25
 // The corners go where there is something to see: most to a head, some to a body, few to the plain wood between.
 const xs=[-W];{const fine=(X:number)=>{let q=.42;for(const {f,x:x0,flip=1,size=1} of figures){const x=flip*(X-x0)/size;if(abs(x)<f.wide*.54)q=max(q,x<f.keen?1.55*min(1.5,.85/size):1)}return q};while(xs[xs.length-1]<W-step*.4)xs.push(min(W,xs[xs.length-1]+step/(low?1:fine(xs[xs.length-1]))))}
 const nu=xs.length-1
 {
  const place=(i:number,j:number)=>{const X=xs[i],u=X/W,v=j/nv,a=-.86+1.83*v,Y=y0+R*sin(a*PI/2)*T_,s_=(Y-y0)/R,cz=max(0,1-abs(s_)**2.9)**.36
   let o:Hit={h:0,q:9,t:0,l:undefined,off:9},lx=0,off=9,ly=0;for(const {f,x:x0,flip=1,size=1,y:dy=0} of figures){if(abs(X-x0)>f.wide*size*.56)continue;const x=flip*(X-x0)/size,y=(Y-y0-dy-.025)/size,e=depth(f,x,y);off=min(off,e.off*size);if(e.h*size>o.h){o={...e,h:e.h*size};lx=x;ly=y}}
   // Bark overlaps its ends in a ragged edge, and the carving dips under it there.
   const rim=(1-abs(u))*W/.24,edge=ease(.10,.62,rim+.42*bump(9.1,X*2.1,Y*9)*(rim<1.5?1:0)),in_=1-.24*(1-edge),base=R*cz*1.04*in_
   return {X,Y:min(h-.004,y0+(Y-y0)*in_),Z:min(.35,z0+base+min(.30,o.h)*edge*(cz*.4+.6)),o,edge,lx,ly,off}}
  const g=Array.from({length:nv+1},(_,j)=>Array.from({length:nu+1},(_,i)=>place(i,j)))
  const n=g.map((row,j)=>row.map((_,i)=>{const a=g[j][min(nu,i+1)],c=g[j][max(0,i-1)],d=g[min(nv,j+1)][i],e=g[max(0,j-1)][i],x=[a.X-c.X,a.Y-c.Y,a.Z-c.Z],y=[d.X-e.X,d.Y-e.Y,d.Z-e.Z],m=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],s=hypot(...m);return (s<1e-7?[0,.7071,.7071]:m.map(q=>q/s)) as P}))
  // Light that reaches a groove: how much stands higher around it.
  const lit=g.map((row,j)=>row.map((p,i)=>{let s=0,c=0;for(const [a,d] of [[1,0],[-1,0],[0,1],[0,-1],[2,1],[-2,1],[2,-1],[-2,-1],[0,2]]){const q=g[j+d]?.[i+a];if(q){s+=max(0,q.Z-p.Z-.004);c++}}return 1-min(.80,s/(c||1)/.036*(low?.15:.95))}))
  const colour=(i:number,j:number):C=>{const p=g[j][i],o=p.o,L=lit[j][i],grain=.90+.16*bump(3.3,p.X*2.1,p.Y*19);if(!o.l||p.edge<.25){const c=mix([.135,.090,.055],mix(dim(ground,fine_?.34:.20),ground,ease(-.01,fine_?.045:.085,p.off+.015*bump(4,p.X*7,p.Y*9))),ease(.2,.75,p.edge));return dim(c,L*grain)}
   const c=typeof o.l.c==='function'?o.l.c(o.t,o.q,p.lx,p.ly):o.l.c;return dim(c,L*grain*(1-.58*ease(.74,.98,o.q)))}
  const C_=g.map((row,j)=>row.map((_,i)=>colour(i,j)))
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=[[j,i],[j,i+1],[j+1,i+1],[j+1,i]] as const,[a,c]=[abs(g[j][i].Z-g[j+1][i+1].Z),abs(g[j][i+1].Z-g[j+1][i].Z)]
   for(const t of a<=c?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]]){for(const e of t){const [m,s]=q[e],p=g[m][s];k.p.push(p.X,p.Y,p.Z);k.n.push(...n[m][s]);k.m.push(p.X,p.Y,H.wood);k.c.push(...C_[m][s])}}}
 }
 // The rings run along the trunk. No crack crosses the figure: a carver takes a sound piece.
 b.carve(from)
}

// —— Who sleeps, swims and lies in wait there. All of them look to the left; `flip` turns them round. ——
const ink:C=[.018,.014,.012]
const fur=(c:C,s=1)=>(t:number,q:number,x:number,y:number):C=>dim(c,.86+.30*s*bump(2.7,x*9+y*3,y*31-x*3)+.10*(1-q))
const fox=(c:C,pale:C):Figure=>{const coat=(t:number,q:number,x:number,y:number):C=>mix(mix(fur(c,1.5)(t,q,x,y),dim(c,.42),ease(.07,.20,y)*.75),[.40,.245,.110],ease(-.05,-.16,y)*.55),sock:C=[.060,.036,.026]
 return {wide:2.62,keen:-.62,limbs:[
  {p:[[.66,-.02,.185],[.28,.02,.215],[-.16,.0,.205],[-.52,.0,.170],[-.78,-.02,.130]],c:coat,out:.19,join:'body'},
  {p:[[.60,-.10,.185],[.44,-.16,.13]],c:coat,out:.17,on:.035,join:'body'},
  {p:[[-.46,-.15,.085],[-.78,-.235,.060],[-1.16,-.250,.052]],c:(t,q,x,y)=>t>.45?dim(sock,1+.3*q):coat(t,q,x,y),out:.07,on:.05},
  ...big(1.52,[-.72,-.13],[{p:[[-.795,.030,.074],[-.765,.085,.046],[-.735,.142,.010]],c:dim(c,.62),out:.05,on:.10},{p:[[-.945,.022,.074],[-.955,.080,.046],[-.965,.138,.010]],c:coat,out:.05,on:.14},{p:[[-.950,.035,.040],[-.960,.088,.018]],c:[.10,.055,.04],out:.012,on:.185},
  {p:[[-.84,-.050,.130],[-.98,-.080,.105],[-1.12,-.125,.062],[-1.24,-.160,.034]],c:(t,q,x,y)=>y<-.085-.35*(x+.95)*-.45-.02?pale:coat(t,q,x,y),out:.13,on:.09,join:'head'},
  {p:[[-1.262,-.158,.030]],c:ink,out:.05,on:.17},{p:[[-.965,-.045,.016],[-1.035,-.072,.016]],c:ink,out:.015,on:.205}]),
  {p:[[.80,.05,.070],[1.02,-.07,.100],[.88,-.190,.125],[.48,-.200,.140],[.08,-.190,.135],[-.26,-.200,.090],[-.46,-.215,.022]],c:(t,q,x,y)=>t>.70+.04*sin(y*60)?pale:mix(fur(c,1.3)(t,q,x,y),sock,.25+.2*sin(t*9)),out:.13,on:.12}]}}
// A hound at full cry. Lying down it was a brown patch from ten metres; stretched out it is a hound from a hundred. Black saddle, tan head and
// thighs, white legs, white blaze and white tip, each with an edge as clear as a brush would paint it.
const hound=(c:C,pale:C,step:number):Figure=>{const white=(t:number,q:number,x:number,y:number):C=>fur(pale,.5)(t,q,x,y),tan=(t:number,q:number,x:number,y:number):C=>fur(c,.7)(t,q,x,y),coat=(t:number,q:number,x:number,y:number):C=>y<-.045-.07*(x+.1)+.012*sin(x*31)?pale:x>-.20+.02*sin(y*40)&&x<.21+.03*sin(y*33)&&y>-.015+.02*sin(x*17)?dim([.062,.048,.040],.9+.6*q):x<-.13&&y<.05-.5*(x+.2)?white(t,q,x,y):tan(t,q,x,y),leg=(from:number)=>(t:number,q:number,x:number,y:number):C=>t>from?pale:tan(t,q,x,y),g=.03*step
 return {wide:1.62,keen:9,limbs:[
  {p:[[.24,-.02,.060],[.36,-.10-g,.044],[.47,-.10-g,.031],[.58,-.185,.027],[.65,-.195,.024]],c:dim(pale,.70),out:.05,on:.0},{p:[[-.22,-.04,.060],[-.36,-.13-g,.038],[-.49,-.175,.029],[-.58,-.165,.027]],c:dim(pale,.70),out:.05,on:.0},
  {p:[[.30,.075,.028],[.42,.135,.025],[.53,.205,.020],[.60,.245,.012]],c:(t,q,x,y)=>t>.62?pale:tan(t,q,x,y),out:.05,on:.03},
  {p:[[.29,.025,.098],[.17,.035,.088],[.05,.022,.096],[-.10,.0,.118],[-.23,.0,.110]],c:coat,out:.15,join:'body'},{p:[[-.24,.03,.092],[-.38,.105,.066]],c:(t,q,x,y)=>y<.07-.3*(x+.3)-.03?pale:tan(t,q,x,y),out:.13,on:.01,join:'body'},
  {p:[[.27,.0,.092],[.36,-.045+g,.056],[.48,-.035+g,.034],[.59,-.095,.028],[.68,-.090,.025]],c:leg(.42),out:.07,on:.07},{p:[[-.20,-.03,.070],[-.36,-.065+g,.041],[-.52,-.055+g,.031],[-.63,-.075,.028]],c:leg(.10),out:.06,on:.07},
  {p:[[-.40,.140,.076],[-.49,.135,.058],[-.58,.105,.042],[-.655,.090,.034]],c:(t,q,x,y)=>t>.66||abs(y-.155-.32*(x+.45))<.012?pale:tan(t,q,x,y),out:.11,on:.07,join:'head'},{p:[[-.56,.062,.022],[-.635,.050,.018]],c:pale,out:.05,on:.07,join:'head'},
  {p:[[-.405,.170,.034],[-.365,.115,.046],[-.345,.060,.032]],c:dim(c,.42),out:.05,on:.17},{p:[[-.688,.098,.019]],c:ink,out:.05,on:.13},{p:[[-.485,.150,.013]],c:ink,out:.02,on:.185}]}}
const seal=(c:C,spot:C):Figure=>{const coat=(t:number,q:number,x:number,y:number):C=>{const p=bump(7.1,x*8.3,y*11);return y<-.15&&p<.3?mix(c,[.44,.41,.35],.5):p>.34?spot:dim(c,.92+.2*bump(1.1,x*3,y*5))}
 return {wide:2.75,keen:-.86,limbs:[
  {p:[[1.06,-.075,.055],[.86,-.115,.085],[.45,-.090,.165],[-.05,-.040,.225],[-.50,-.030,.205],[-.80,.045,.150],[-.99,.105,.125]],c:coat,out:.22,join:'body'},
  {p:[[1.04,-.08,.050],[1.20,.015,.058],[1.30,.080,.050]],c:dim(c,.62),out:.05,on:.03},{p:[[1.04,-.10,.045],[1.22,-.105,.052],[1.33,-.080,.042]],c:dim(c,.72),out:.05,on:.06},
  {p:[[-1.0,.110,.132],[-1.10,.085,.095],[-1.185,.062,.066]],c:coat,out:.17,on:.05,join:'body'},{p:[[-1.195,.078,.030]],c:ink,out:.05,on:.19},{p:[[-1.075,.150,.026]],c:ink,out:.03,on:.215},
  {p:[[-.58,-.095,.075],[-.47,-.205,.062],[-.30,-.255,.040],[-.17,-.262,.014]],c:dim(c,.66),out:.05,on:.17},{p:[[-1.14,.035,.012],[-1.20,.030,.010]],c:ink,out:.01,on:.21}]}}
const koi=(red:C,white:C,edge:number):Figure=>{const coat=(t:number,q:number,x:number,y:number):C=>{const p=bump(edge,x*3.4,y*2.4)+.25*y;return y<-.09?white:p>.02?dim(red,.85+.3*(1-q)):x<-.72&&edge>5?red:white},fin=dim(mix(white,red,.25),.86)
 return {wide:2.3,keen:-.5,limbs:[
  {p:[[.66,.03,.050],[.88,.13,.062],[1.05,.215,.030]],c:fin,out:.045},{p:[[.66,.02,.050],[.90,-.06,.066],[1.10,-.10,.028]],c:fin,out:.05,on:.01},
  {p:[[-.30,.165,.060],[.0,.190,.055],[.26,.120,.030]],c:fin,out:.045,on:.02},
  {p:[[.70,.025,.050],[.45,.0,.085],[.10,-.02,.150],[-.28,-.015,.180],[-.62,.010,.145],[-.82,.022,.095]],c:coat,out:.19,join:'body'},{p:[[-.70,.015,.120],[-.90,.012,.070]],c:coat,out:.16,on:.035,join:'body'},
  {p:[[-.46,-.095,.060],[-.30,-.200,.080],[-.16,-.265,.034]],c:fin,out:.05,on:.13},{p:[[.18,-.120,.045],[.32,-.205,.050],[.42,-.235,.020]],c:fin,out:.04,on:.05},
  {p:[[-.775,.060,.024]],c:ink,out:.03,on:.195},{p:[[-.52,.115,.016],[-.485,.0,.016],[-.54,-.105,.014]],c:dim(red,.45),out:.006,on:.165},{p:[[-.95,-.010,.020],[-.90,-.055,.012]],c:ink,out:.01,on:.17}]}}
const salmon=(back:C,belly:C,spots:C,side:C):Figure=>{const coat=(t:number,q:number,x:number,y:number):C=>{const e=y+.055*(1-x*x)*1.2-.05;return e>.0&&bump(3.7,x*13.1,y*17)>.36?spots:mix(belly,mix(side,back,ease(-.01,.07,e)),ease(-.13,-.05,e))},fin=dim(back,.72)
 return {wide:1.80,keen:-.4,limbs:[
  {p:[[.58,-.03,.048],[.74,.085,.070],[.85,.195,.030]],c:fin,out:.055},{p:[[.58,-.045,.048],[.76,-.115,.070],[.89,-.195,.030]],c:fin,out:.055,on:.01},{p:[[-.16,.170,.040],[.0,.215,.040],[.13,.215,.012]],c:fin,out:.035,on:.02},{p:[[.36,.075,.026],[.44,.095,.014]],c:fin,out:.02,on:.02},
  {p:[[.06,-.080,.030],[.17,-.115,.022],[.24,-.118,.008]],c:fin,out:.03,on:.05},{p:[[.34,-.060,.028],[.44,-.092,.018],[.49,-.094,.008]],c:fin,out:.03,on:.04},
  {p:[[.62,-.035,.046],[.42,.0,.080],[.12,.035,.138],[-.18,.035,.165],[-.46,.005,.140],[-.66,-.030,.092],[-.80,-.055,.050]],c:coat,out:.18,join:'body'},
  {p:[[-.43,-.050,.030],[-.31,-.088,.036],[-.21,-.100,.012]],c:fin,out:.035,on:.15},
  {p:[[-.605,.008,.022]],c:ink,out:.02,on:.17},{p:[[-.475,.115,.014],[-.440,.020,.014],[-.485,-.085,.012]],c:dim(back,.6),out:.006,on:.15},{p:[[-.80,-.088,.012],[-.68,-.090,.012],[-.62,-.078,.010]],c:ink,out:.008,on:.155}]}}
const caiman=(c:C,pale:C):Figure=>{const hide=(t:number,q:number,x:number,y:number):C=>y<-.12?mix(c,pale,.75):dim(sin(x*21)*sin(y*30+floor2(x*3.3))>.25?dim(c,.60):c,.9+.3*bump(1.3,x*5,y*7))
 return {wide:4.5,keen:-1.0,limbs:[
  {p:[[2.16,-.170,.022],[1.75,-.145,.055],[1.30,-.090,.095],[.80,-.030,.150],[.30,.0,.190],[-.25,.0,.200],[-.70,.0,.165],[-1.02,.0,.140]],c:hide,out:.19,join:'body'},
  ...Array.from({length:15},(_,i):Limb=>{const x=1.55-i*.158,y=x>.8?-.03-.10*(x-.8)/.5+.13-.05*(x-.8):.175+.015*sin(i);return {p:[[x,y,.044],[x+.045,y+.050,.014]],c:dim(c,.55),out:.04,on:.09}}),
  {p:[[-1.0,.020,.150],[-1.22,.010,.140],[-1.48,-.030,.100],[-1.80,-.055,.078],[-2.06,-.060,.070],[-2.12,-.055,.055]],c:(t,q,x,y)=>y<-.075?pale:hide(t,q,x,y),out:.15,on:.06,join:'head'},
  {p:[[-1.12,-.075,.017],[-1.45,-.090,.017],[-1.80,-.085,.017],[-2.10,-.080,.015]],c:ink,out:.004,on:.205},
  ...Array.from({length:11},(_,i):Limb=>({p:[[-1.42-.060*i,-.082,.022],[-1.425-.060*i,-.112,.007]],c:[.66,.62,.48],out:.02,on:.20})),
  {p:[[-1.27,.105,.060]],c:dim(c,.8),out:.06,on:.15},{p:[[-1.285,.112,.028]],c:[.62,.42,.04],out:.025,on:.21},{p:[[-1.287,.112,.011]],c:ink,out:.012,on:.24},{p:[[-2.06,.0,.030]],c:dim(c,.6),out:.03,on:.18},
  {p:[[-.62,-.10,.085],[-.50,-.215,.062],[-.66,-.265,.045],[-.80,-.272,.022]],c:hide,out:.07,on:.14},{p:[[.62,-.09,.100],[.80,-.205,.066],[.62,-.262,.046],[.46,-.272,.022]],c:hide,out:.07,on:.13}]}}
const floor2=(x:number)=>Math.floor(x)*1.7
// A head a little larger than nature: at a gallop that is what one looks for.
function big(k:number,[a,b]:readonly [number,number],l:readonly Limb[]):readonly Limb[]{return l.map(o=>({...o,p:o.p.map(([x,y,r])=>[a+(x-a)*k,b+(y-b)*k,r*k] as const)}))}
// The bodies. A narrow fence carries one figure, a broad one a family.
export type Kind='fox'|'hound'|'seal'
export const beast=(kind:Kind,c:C,c2:C,ground?:C)=>(b:Bench)=>{
 const s=b.g.num%2?1:-1,one=kind==='fox'?fox(c,c2):kind==='hound'?hound(c,c2,1):seal(c,[.075,.070,.064]),two=kind==='seal'?seal(c2,[.13,.12,.10]):one
 carved(b,b.slim?[{f:one,x:0,flip:s,size:kind==='hound'?1.02:.68}]:kind==='hound'?[{f:one,x:-1.60,flip:s,size:1.04,y:.004},{f:hound(c,c2,-1),x:-.03,flip:s,size:.98,y:-.018},{f:hound(c,c2,.2),x:1.52,flip:s,size:1.01,y:.0}]:kind==='seal'?[{f:one,x:-s*1.08,flip:s,size:.98},{f:two,x:s*1.52,flip:-s,size:.64,y:-.09}]:[{f:one,x:-s*1.02,flip:s,size:.98},{f:two,x:s*.93,flip:s,size:.54,y:-.045},{f:two,x:s*1.97,flip:-s,size:.44,y:-.075}],ground??(kind==='hound'?[.54,.37,.165]:undefined))
}
export const crocodile=(c:C,pale:C)=>(b:Bench)=>carved(b,[{f:caiman(c,pale),x:0,flip:b.g.num%2?1:-1,size:b.slim?.4:1}],[.36,.23,.12])
export const kois=(red:C,white:C)=>(b:Bench)=>carved(b,b.slim?[{f:koi(red,white,3),x:0,size:.72}]:[{f:koi(red,white,3),x:-1.18},{f:koi(red,white,7),x:1.20,flip:-1}],[.055,.085,.105])
export const river=(back:C,belly:C,spots:C,side:C)=>(b:Bench)=>carved(b,b.slim?[{f:salmon(back,belly,spots,side),x:0,size:.98,flip:b.g.num%4?1:-1}]:[-1.55,0,1.55].map(x=>({f:salmon(back,belly,spots,side),x,size:.86})),[.34,.25,.15])

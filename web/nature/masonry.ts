// Walls laid without mortar, stone by stone. A mason does not lay rows: he looks for the lowest place in the wall and
// for the stone that fits it. So does this: `lay` fills a face from the ground up, great stones at the foot, long ones
// across two, wedges in what is left, and no joint above a joint. Every stone is a body with a broken outline of its own;
// its skin is that of one whole stone out of the photographed wall (public/country/stone), edge upon edge. All walls,
// ruins and single stones of a land are one call to the card (batch.ts).
import * as T from 'three'
import {rand} from '../mesh'
import {noise,smooth,type Relief} from '../wild-relief'
import {noiseShader,wildSheets} from '../wild-ground'
import {skins} from '../country-fence'
import {Pieces,boxAt} from './batch'

type C=readonly [number,number,number]
type V=[number,number,number]
const {sin,cos,PI,min,max,abs,hypot,exp,sqrt}=Math
// Single stones in the photograph: left, top, width, height in its 1024 dots, and the mean colour of each in linear light.
const cuts:readonly (readonly [x:number,y:number,w:number,h:number,r:number,g:number,b:number])[]=[
 [119,535,383,53,.444,.374,.291],[540,537,191,45,.296,.233,.167],[366,137,326,37,.396,.309,.215],[571,90,394,35,.424,.343,.258],[176,96,225,41,.375,.302,.226],[342,184,283,56,.336,.271,.201],[646,174,161,62,.452,.354,.256],[825,188,136,54,.304,.237,.17],
 [334,304,319,39,.264,.201,.148],[1,345,126,36,.527,.44,.344],[135,354,125,37,.435,.329,.225],[353,464,331,46,.449,.378,.293],[138,717,165,47,.524,.431,.333],[418,720,321,48,.447,.378,.297],[770,712,150,42,.283,.232,.174],[340,776,180,53,.501,.412,.313],[641,776,100,49,.262,.186,.124],
 [748,786,225,48,.436,.335,.225],[193,836,241,36,.297,.229,.16],[438,863,146,48,.449,.368,.275],[596,860,158,37,.37,.306,.226],[554,936,212,61,.427,.351,.262],[770,934,129,59,.387,.305,.215],[344,940,195,33,.542,.454,.351],[679,651,140,54,.462,.381,.286],[479,662,190,45,.292,.235,.171],
 [408,597,124,36,.446,.372,.283],[524,776,71,53,.491,.417,.331],[725,53,180,31,.336,.285,.217],[827,147,150,35,.385,.31,.228],[407,348,232,25,.365,.303,.232],[137,389,187,37,.468,.378,.282],[328,387,157,37,.278,.217,.152],[897,383,125,35,.446,.366,.274],[573,425,242,30,.467,.386,.294],
 [193,877,143,34,.389,.316,.232],[528,268,220,29,.288,.215,.147],[0,713,131,45,.359,.287,.215],[309,717,90,43,.461,.34,.23],[827,631,70,67,.249,.194,.135],[899,651,62,45,.519,.416,.312],[82,678,108,27,.452,.379,.292],[717,397,155,25,.305,.241,.165],[500,51,168,31,.368,.277,.192],[0,297,115,33,.408,.335,.252],[662,307,92,41,.415,.336,.248],[20,49,154,29,.411,.329,.243]]
// How a land builds. Heights of a stone at the foot and at the top, how much longer than high it is, how round its
// corners are, how wide the joints, how far single stones stand out, the wall's lean, what lies on top of it.
export type Quarry={foot:readonly [number,number],top:readonly [number,number],long:readonly [number,number],round:number,gap:number,proud:number,batter:number,wide:number,high:number,
 cope:'edge'|'lean'|'flat',cap:readonly [thick:number,high:number],
 tint:C,other:C,share:number,hue:number,lichen:number,moss:number,gold:number,pits:number,soil:C}
const quarries:Record<string,Quarry>={
 // Schist and whinstone of the glens: long grey slabs, silver where they split, white and green with lichen.
 heather:{foot:[.13,.27],top:[.055,.13],long:[1.5,4.6],round:.20,gap:.007,proud:.035,batter:.085,wide:.62,high:1.18,cope:'edge',cap:[.10,.27],tint:[.205,.198,.180],other:[.150,.135,.115],share:.32,hue:.42,lichen:1,moss:.9,gold:.35,pits:0,soil:[.050,.040,.028]},
 // Oolite of Barnack: honey that has gone grey, layered, flat.
 autumn:{foot:[.12,.22],top:[.05,.13],long:[1.5,4.2],round:.16,gap:.007,proud:.025,batter:.07,wide:.56,high:1.16,cope:'edge',cap:[.085,.24],tint:[.430,.335,.205],other:[.290,.240,.170],share:.32,hue:.80,lichen:.75,moss:.85,gold:.55,pits:.2,soil:[.080,.058,.036]},
 // Tufa and peperino of the Alban hills: soft blocks, rubbed round, with rubble between them.
 lavender:{foot:[.15,.29],top:[.08,.19],long:[1.05,2.7],round:.25,gap:.008,proud:.045,batter:.075,wide:.62,high:1.08,cope:'flat',cap:[.13,.17],tint:[.455,.345,.200],other:[.300,.225,.145],share:.30,hue:.80,lichen:.30,moss:.08,gold:.75,pits:1,soil:[.200,.150,.090]},
 // Blue-grass limestone, laid flat as it comes out of the creek, its coping on edge and leaning.
 bluegrass:{foot:[.08,.17],top:[.04,.095],long:[2.0,6.0],round:.12,gap:.006,proud:.030,batter:.065,wide:.60,high:1.06,cope:'lean',cap:[.075,.27],tint:[.365,.345,.300],other:[.250,.232,.198],share:.36,hue:.45,lichen:.65,moss:.45,gold:.25,pits:.3,soil:[.060,.045,.030]},
 alps:{foot:[.16,.32],top:[.09,.20],long:[1.1,2.8],round:.32,gap:.012,proud:.05,batter:.08,wide:.62,high:1.0,cope:'flat',cap:[.14,.18],tint:[.235,.225,.205],other:[.165,.160,.150],share:.35,hue:.4,lichen:.9,moss:.6,gold:.4,pits:0,soil:[.050,.040,.030]},
 shore:{foot:[.13,.24],top:[.07,.15],long:[1.0,2.4],round:.36,gap:.012,proud:.05,batter:.05,wide:.56,high:1.0,cope:'flat',cap:[.12,.16],tint:[.300,.285,.245],other:[.110,.108,.104],share:.4,hue:.4,lichen:.8,moss:.3,gold:.9,pits:.2,soil:[.180,.140,.090]},
 blossom:{foot:[.20,.38],top:[.12,.24],long:[1.0,2.0],round:.38,gap:.012,proud:.05,batter:.16,wide:.62,high:1.0,cope:'flat',cap:[.16,.20],tint:[.150,.146,.138],other:[.110,.105,.098],share:.4,hue:.3,lichen:.7,moss:1,gold:.1,pits:.6,soil:[.050,.040,.030]},
 jungle:{foot:[.18,.34],top:[.10,.22],long:[1.0,2.4],round:.36,gap:.012,proud:.05,batter:.08,wide:.62,high:1.0,cope:'flat',cap:[.15,.18],tint:[.210,.190,.165],other:[.150,.130,.110],share:.35,hue:.4,lichen:.8,moss:1,gold:.2,pits:0,soil:[.120,.055,.028]}
}
export const quarryOf=(land:string|undefined)=>quarries[land??'']??quarries.heather

// One stone of a face: where it lies, and its outline from the lower left corner round.
type Laid={x0:number,x1:number,y0:number,y1:number,out:[number,number][],kind?:'lintel'|'wedge'}
type Hole=readonly [x:number,y:number,w:number,h:number]
function lay(L:number,top:(x:number)=>number,k:Quarry,seed:number,hole?:Hole,from=-.24,ends=.14):Laid[]{
 const q=rand(seed),dx=.02,off=ends,n=Math.ceil((L+2*off)/dx),sky=new Float64Array(n),out:Laid[]=[],X=(i:number)=>i*dx-off-L/2,joints:[number,number][]=[]
 for(let i=0;i<n;i++)sky[i]=from-.03*q()
 const [hx,hy,hw,hh]=hole??[1e9,0,0,0],h0=hx-hw/2,h1=hx+hw/2,bear=.17+.08*q();let shut=!hole
 const high=(x:number)=>top(x)
 for(let guard=0;guard<4000;guard++){
  let c=-1,low=1e9;for(let i=0;i<n;i++)if(sky[i]<low-1e-6&&sky[i]<high(X(i))-.035){low=sky[i];c=i}
  if(c<0)break
  const y=low,tol=.026
  // The opening: nothing is laid into it, and when both sides are up a long stone goes across.
  if(!shut&&X(c)>h0-.01&&X(c)<h1+.01&&y>=hy-.02){
   for(let i=0;i<n;i++)if(X(i)>h0-.01&&X(i)<h1+.01)sky[i]=hy+hh
   continue}
  let a=c,b=c;while(a>0&&abs(sky[a-1]-y)<=tol)a--;while(b<n-1&&abs(sky[b+1]-y)<=tol)b++
  let x0=X(a),x1=X(b)+dx
  if(!shut){
   if(y>=hy-.03&&y<hy+hh-.02){if(X(c)<hx){x1=min(x1,h0)}else x0=max(x0,h1)}
   else if(y>=hy+hh-.025&&x0<h0&&x1>h1){
    const e=bear,H=.15+.05*q(),s0=max(X(0),h0-e),s1=min(X(n-1),h1+e);out.push(shape(s0,s1,()=>hy+hh,hy+hh+H,k,q,.5,'lintel'));for(let i=0;i<n;i++)if(X(i)>=s0-dx&&X(i)<=s1)sky[i]=hy+hh+H;shut=true;continue}
  }
  const w=x1-x0,u=smooth(from,1.35,y),lo=k.foot[0]+(k.top[0]-k.foot[0])*u,hi=k.foot[1]+(k.top[1]-k.foot[1])*u,least=max(.07,lo*k.long[0]*.75)
  let h=lo+(hi-lo)*q()**1.35;const l_=a>0&&sky[a-1]>y?sky[a-1]-y:9,r_=b<n-1&&sky[b+1]>y?sky[b+1]-y:9,rise=min(l_,r_)
  if(w<least){
   // A narrow place gets a wedge or two, never higher than its neighbours.
   if(w<.035){for(let i=a;i<=b;i++)sky[i]=y+min(rise,.2)+.001;continue}
   h=rise<hi*1.25?max(.03,rise):min(rise/2,hi)
  // Beside a higher neighbour he levels up, so that the next one can go across both.
  }else if(w<.62&&rise<9){if(rise<hi*1.35)h=max(.03,rise);else if(rise<hi*2.2)h=rise*(.42+.16*q());else if(abs(max(l_,r_)-h)<.05)h=max(l_,r_)}
  else if(abs(rise-h)<.035&&rise>.03)h=rise
  let wide=h*(k.long[0]+(k.long[1]-k.long[0])*q()**1.3);wide=max(least,min(wide,.92))
  if(w<=wide*1.25||w-wide<least)wide=w<=max(.95,least*2)?w:w/2
  // It lies across a joint where it can, and its own ends keep away from the joints below.
  let s0=x0,s1=x0+wide,worst=-1;const free=x1-x0-wide
  if(free>.01)for(let t=0;t<9;t++){const u=t<2?t:q(),c0=x0+free*u;let v=q()*.05+(u===0||u===1||free*u>least&&free*(1-u)>least?.12:0);for(const [jx,jy] of joints)if(abs(jy-y)<.035){const d=min(c0>x0+.01?abs(jx-c0):9,c0+wide<x1-.01?abs(jx-c0-wide):9);if(d<.07)v-=.10-d;if(jx>c0+.06&&jx<c0+wide-.06)v+=.05}if(v>worst){worst=v;s0=c0;s1=c0+wide}}
  if(hole){// Beside the opening and under it the stones are chosen to end where it begins.
   if(s1>h0+.01&&s0<h1-.01&&y<hy&&y+h>hy-.05)h=max(.03,hy-y)
   if(!shut&&y<hy+hh-.01&&y+h>hy+hh-.06&&s1>h0-bear-.03&&s0<h1+bear+.03)h=max(.03,hy+hh-y)}
  const mid=(s0+s1)/2,cap=min(high(mid),high(s0+.03)+.05,high(s1-.03)+.05);if(y+h>cap+.02)h=max(.035,cap-y+.02*q())
  const bottom=(x:number)=>sky[max(0,min(n-1,Math.round((x+off+L/2)/dx)))]
  const o=shape(s0,s1,bottom,y+h,k,q,1,w<least?'wedge':undefined);out.push(o);joints.push([s0,y+h],[s1,y+h])
  const slope=(q()-.5)*.012;for(let i=0;i<n;i++){const x=X(i);if(x>=s0-dx*.5&&x<s1-dx*.25)sky[i]=y+h+slope*(x-mid)/(s1-s0)}
 }
 return out
}
// Twelve corners: along the bottom it follows what it lies on.
function shape(x0:number,x1:number,bottom:(x:number)=>number,y1:number,k:Quarry,q:()=>number,wild:number,kind?:Laid['kind']):Laid{
 const g=k.gap*(.5+q()),a=x0+g,b=x1-g,w=b-a,under=(x:number)=>min(bottom(x),y1-.02)+g*.7,h=y1-under((a+b)/2),r=()=>min(w*.32,h*.42)*k.round*(.35+1.5*q()),j=()=>(q()-.5)*min(.022,h*.16)*wild,sl=(q()-.5)*h*.26*wild,sr=(q()-.5)*h*.26*wild,t=y1-g*.3,tilt=(q()-.5)*.018*wild
 const r0=r(),r1=r(),r2=r(),r3=r(),top=(x:number)=>t+tilt*(x-(a+b)/2)/max(w,.05)-abs(j())*.8
 const l=a+max(0,sl),L_=a+max(0,-sl),R_=b-max(0,sr),R=b-max(0,-sr)
 const out:[number,number][]=[[l+r0,under(l+r0)],[a+w*(.33+.05*q()),under(a+w*.33)+abs(j())*.5],[a+w*(.67-.05*q()),under(a+w*.67)+abs(j())*.5],[R_-r1,under(R_-r1)],[R_,under(R_)+r1*.9],[R,t-r2*.9],[R-r2,top(R-r2)],[a+w*(.66+.06*q()),top(a+w*.66)],[a+w*(.34-.06*q()),top(a+w*.34)],[L_+r3,top(L_+r3)],[L_,t-r3*.9],[l,under(l)+r0*.9]]
 return {x0,x1,y0:under((a+b)/2),y1,out,...(kind&&{kind})}
}
type Frame={o:V,x:V,z:V,lean:number}   // origin at the foot in the middle, along the face, out of it
// What the card gets. `skin`: place in the photograph, a number of its own, how deep in a joint. `lie`: height over the ground, how much sky it sees.
export class Stones{
 p:number[]=[];n:number[]=[];s:number[]=[];l:number[]=[];c:number[]=[];i:number[]=[]
 v(p:V,n:V,u:number,v:number,seed:number,joint:number,h:number,sky:number,c:C){this.p.push(...p);const e=hypot(...n)||1;this.n.push(n[0]/e,n[1]/e,n[2]/e);this.s.push(u,v,seed,joint);this.l.push(h,sky);this.c.push(...c);return this.p.length/3-1}
 geometry(){const g=new T.BufferGeometry();for(const [k,a,n] of [['position',this.p,3],['normal',this.n,3],['skin',this.s,4],['lie',this.l,2],['color',this.c,3]] as const)g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(new T.BufferAttribute(new Uint32Array(this.i),1));return g}
}
// Which stone of the photograph fits, and the way it is laid on: the corners of its picture, and its colour.
type Cut={u0:number,v0:number,du:number,dv:number,k:V}
function cutFor(w:number,h:number,q:()=>number,round=0):Cut{
 const want=Math.log(max(1,w/h));let best=cuts[0],score=1e9;for(const c of cuts){const s=abs(Math.log(c[2]/c[3])-want)+.75*q();if(s<score){score=s;best=c}}
 const [x,y,cw,ch,r,g,b]=best,in_=.02+.05*round,X=x+cw*in_,Y=y+ch*in_*1.3,W=cw*(1-2*in_),H=ch*(1-2.6*in_),fx=q()<.5,fy=q()<.5
 return {u0:(fx?X+W:X)/1024,v0:1-(fy?Y:Y+H)/1024,du:(fx?-W:W)/1024,dv:(fy?-H:H)/1024,k:[(.40/r)**.62,(.325/g)**.62,(.24/b)**.62]}
}
const toneOf=(k:Quarry,q:()=>number,cut:Cut):C=>{const o=q()<k.share?q()**.6:.25*q(),v=(.80+.42*q())*(q()<.07?.62:1),warm=(q()-.5)*.14;return [0,1,2].map(i=>(k.tint[i]+(k.other[i]-k.tint[i])*o)*v*(1+warm*(1-i))*cut.k[i]) as unknown as C}
const put=(f:Frame,x:number,y:number,z:number):V=>{const d=z-f.lean*(y+.24);return [f.o[0]+f.x[0]*x+f.z[0]*d,f.o[1]+y,f.o[2]+f.x[2]*x+f.z[2]*d]}
const turn=(f:Frame,x:number,y:number,z:number):V=>[f.x[0]*x+f.z[0]*z,y+f.lean*z*.9,f.x[2]*x+f.z[2]*z]
// A face of laid stones. `fine` 2: bodies with bevels and a skin that is not flat; 1: their fronts and edges; 0: the fronts alone.
function build(o:Stones,f:Frame,list:readonly Laid[],k:Quarry,seed:number,fine:number,top:(x:number)=>number){
 const q0=rand(seed+17)
 for(const t of list){
  const q=rand(Math.floor(q0()*1e7)),P=t.out,w=t.x1-t.x0,h=t.y1-t.y0,cx=(t.x0+t.x1)/2,cy=(t.y0+t.y1)/2,cut=cutFor(w,h,q,k.round),c=toneOf(k,q,cut),own=q(),tie=q()<.05&&h<.16?.05+.05*q():0,z=(t.kind==='wedge'?-.030-.02*q():t.kind==='lintel'?.012:(q()-.42)*2*k.proud*(.4+.6*q()))+tie,ax=(q()-.5)*.14,ay=(q()-.5)*.26+.05,bulge=(.10+.22*k.round)*min(w,h)*(.3+q()),bev=min(.034,min(w,h)*.20)*(.55+1.1*k.round)*(.7+.6*q())
  const U=(x:number)=>cut.u0+cut.du*max(0,min(1,(x-t.x0)/w)),W=(y:number)=>cut.v0+cut.dv*max(0,min(1,(y-t.y0)/h)),face=(x:number,y:number)=>z+ax*(x-cx)+ay*(y-cy),sky=(y:number)=>smooth(.30,.0,top(cx)-y)
  const add=(x:number,y:number,d:number,n:V,joint:number)=>o.v(put(f,x,y,d),turn(f,...n),U(x),W(y),own,joint,y,sky(y),c)
  const fn:V=[-ax,-ay,1]
  if(!fine){const pts=([[11,0],[3,4],[5,6],[9,10]] as const).map(([a,b])=>[(P[a][0]+P[b][0])/2,(P[a][1]+P[b][1])/2]),e=pts.map(([x,y])=>add(x,y,face(x,y),fn,.12));o.i.push(e[0],e[1],e[2],e[0],e[2],e[3]);continue}
  const R=fine>1&&t.kind!=='wedge'&&w*h>.011?P:[0,3,4,5,6,9,10,11].map(i=>P[i]),n=R.length,mx=R.reduce((a,e)=>a+e[0],0)/n,my=R.reduce((a,e)=>a+e[1],0)/n,ring=(fn_:(i:number,x:number,y:number,ox:number,oy:number)=>number)=>R.map(([x,y],i)=>{const a=R[(i+n-1)%n],b=R[(i+1)%n];let ox=b[1]-a[1],oy=a[0]-b[0];const l=hypot(ox,oy)||1;return fn_(i,x,y,ox/l,oy/l)}),wind=(a:number[],b:number[])=>{for(let i=0;i<n;i++){const j=(i+1)%n;o.i.push(a[i],a[j],b[j],a[i],b[j],b[i])}}
  if(fine>1&&t.kind!=='wedge'&&w*h>.011){
   const back=ring((_,x,y,ox,oy)=>add(x-ox*.012,y-oy*.012,-.15,[ox,oy,.15],1)),edge=ring((_,x,y,ox,oy)=>add(x,y,face(x,y)-bev*1.15,[ox,oy,.42],.60)),rim=ring((i,x,y,ox,oy)=>add(x-ox*bev,y-oy*bev,face(x,y)+(q()-.5)*.006*min(1,h/.1),[ox*.42-ax,oy*.42-ay,1],.03)),mid=ring((i,x,y)=>{const X=mx+(x-mx)*.52,Y=my+(y-my)*.52;return add(X,Y,face(X,Y)+bulge*(.55+.6*q())+(q()-.5)*.012,[(x-mx)/w*.22-ax+(q()-.5)*.16,(y-my)/h*.20-ay+(q()-.5)*.16,1],0)}),heart=add(mx,my,face(mx,my)+bulge,[-ax,-ay,1],0)
   wind(back,edge);wind(edge,rim);wind(rim,mid);for(let i=0;i<n;i++)o.i.push(mid[i],mid[(i+1)%n],heart)
  }else{
   const edge=ring((_,x,y,ox,oy)=>add(x,y,face(x,y)-.055,[ox,oy,.3],.85)),rim=ring((_,x,y,ox,oy)=>add(x-ox*bev*.7,y-oy*bev*.7,face(x,y),[ox*.30-ax,oy*.30-ay,1],.04))
   wind(edge,rim);for(let i=1;i+1<n;i++)o.i.push(rim[0],rim[i],rim[i+1])
  }
 }
}
// The dark heart of the wall, a hand behind its face.
function heart(o:Stones,f:Frame,L:number,top:(x:number)=>number,k:Quarry,deep:number,hole?:Hole,from=-.3){
 const n=max(2,Math.ceil(L/.3)),c=k.soil;for(let i=0;i<n;i++){const a=-L/2-.06+(L+.12)*i/n,b=-L/2-.06+(L+.12)*(i+1)/n,m=(a+b)/2,gap=!!hole&&abs(m-hole[0])<hole[2]/2+.02,t=(x:number)=>max(from,top(x)-.015),bands:[number,number,number,number][]=gap?[[from,from,hole![1]-.02,hole![1]-.02],[hole![1]+hole![3]+.04,hole![1]+hole![3]+.04,t(b),t(a)]]:[[from,from,t(b),t(a)]]
  for(const [l0,l1,t1,t0] of bands){if(t1<=l1&&t0<=l0)continue;const e=([[a,l0],[b,l1],[b,max(l1,t1)],[a,max(l0,t0)]] as const).map(([x,y])=>o.v(put(f,x,y,-deep),turn(f,0,0,1),.02,.02,.5,1,y,0,c));o.i.push(e[0],e[1],e[2],e[0],e[2],e[3])}}
}
// A single stone on all sides: a coping stone, a lintel, one that has fallen. Its matrix turns and moves it; `y` of the
// lower side is given to `lie`. fine 2: broken edges and uneven faces; 1: a box with its corners pulled about.
export function block(o:Stones,at:T.Matrix4,w:number,h:number,d:number,k:Quarry,seed:number,fine:number,y0=0,rough=1,sky=1){
 const q=rand(seed),pull=Array.from({length:8},()=>[(q()-.5)*.22*rough,(q()-.5)*.22*rough,(q()-.5)*.22*rough]),s=[w,h,d],small=min(w,h,d),r=min(small*.34,small*(.14+.55*k.round)),own=q(),v=new T.Vector3(),N=new T.Vector3(),nm=new T.Matrix3().getNormalMatrix(at),hue=cutFor(max(w,h,d),h,q),c=toneOf(k,q,hue)
 const warp=(p:V):V=>{const u=[0,1,2].map(i=>p[i]/s[i]+.5),e=[0,0,0];for(let j=0;j<8;j++){const g=[j&1,j>>1&1,j>>2&1],f=g.reduce((a,b,i)=>a*(b?u[i]:1-u[i]),1);for(let i=0;i<3;i++)e[i]+=pull[j][i]*f}return [p[0]+e[0]*w,p[1]+e[1]*h,p[2]+e[2]*d]}
 const faces:readonly (readonly [a:0|1|2,b:0|1|2,n:0|1|2,s:1|-1])[]=[[0,1,2,1],[1,0,2,-1],[1,2,0,1],[2,1,0,-1],[2,0,1,1],[0,2,1,-1]]
 for(const [a,b,n,sg] of faces){
  const A=s[a],B=s[b],swap=B>A,cut=cutFor(max(A,B),min(A,B),q,k.round),t=(x:number,y:number):[number,number]=>{const X=x/A+.5,Y=y/B+.5;return swap?[cut.u0+cut.du*Y,cut.v0+cut.dv*X]:[cut.u0+cut.du*X,cut.v0+cut.dv*Y]},tone=c.map((e,i)=>e/hue.k[i]*cut.k[i]) as unknown as C
  const line=(S:number)=>fine<2?[-1,1]:S>.26?[-1,-(1-2*r/S),(q()-.5)*.5,1-2*r/S,1]:[-1,-(1-2*r/S),1-2*r/S,1],g=line(A),h_=line(B),id:number[][]=[]
  for(let i=0;i<g.length;i++){const row:number[]=[];for(let j=0;j<h_.length;j++){
   const ea=fine>1&&(i===0||i===g.length-1)?1:0,eb=fine>1&&(j===0||j===h_.length-1)?1:0,p:V=[0,0,0],m:V=[0,0,0],cut_=ea&&eb?.42:ea||eb?.29:0
   p[a]=g[i]*A/2-Math.sign(g[i])*ea*r*(eb?.42:.29);p[b]=h_[j]*B/2-Math.sign(h_[j])*eb*r*(ea?.42:.29);p[n]=sg*(s[n]/2-r*cut_);m[n]=sg*1;m[a]=ea*Math.sign(g[i])*.85;m[b]=eb*Math.sign(h_[j])*.85
   if(fine>1&&!ea&&!eb){const b_=.07*small*rough*(noise(p[a]*9+seed,p[b]*9+n*7)-.35);p[n]+=sg*b_;m[a]+=(q()-.5)*.22;m[b]+=(q()-.5)*.22}
   const z=warp(p);v.set(...z).applyMatrix4(at);N.set(...m).applyMatrix3(nm).normalize();const [U,W]=t(p[a],p[b]);row.push(o.v([v.x,v.y,v.z],[N.x,N.y,N.z],U,W,own,ea||eb?.10:0,v.y-y0,sky,tone))}id.push(row)}
  for(let i=0;i+1<g.length;i++)for(let j=0;j+1<h_.length;j++){const e=[id[i][j],id[i+1][j],id[i+1][j+1],id[i][j+1]];o.i.push(e[0],e[1],e[2],e[0],e[2],e[3])}
 }
}
export const at4=(x:number,y:number,z:number,rx=0,ry=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(1,1,1))
export type Made={forms:T.BufferGeometry[],boxes:T.Matrix4[]}
export type Plan={wide:number,top:(x:number)=>number,seed:number,hole?:Hole,cope?:boolean,ends?:readonly [boolean,boolean],thick?:number,batter?:number,turf?:boolean}
// A piece of wall as long as `wide`, both faces and what is on top, in every form it is drawn in. The heart of it runs along x.
export function wallPiece(k:Quarry,p:Plan):Made{
 const {wide:L,top,seed,hole}=p,half=(p.thick??k.wide)/2,lean=p.batter??k.batter,A:Frame={o:[0,0,half],x:[1,0,0],z:[0,0,1],lean},B:Frame={o:[0,0,-half],x:[-1,0,0],z:[0,0,-1],lean},back=(x:number)=>top(-x),hb:Hole|undefined=hole&&[-hole[0],hole[1],hole[2],hole[3]],fa=lay(L,top,k,seed,hole),fb=lay(L,back,k,seed+500,hb)
 const forms:T.BufferGeometry[]=[]
 for(const fine of [2,1,0]){
  const o=new Stones();build(o,A,fa,k,seed,fine,top);build(o,B,fb,k,seed+500,min(fine,1),back);heart(o,A,L,top,k,fine?.10:.06,hole);heart(o,B,L,back,k,fine?.10:.06,hb)
  const q=rand(seed+77)
  // Where it is cut off or broken one sees how thick it is.
  for(const [i,e] of [-1,1].entries())if(p.ends?.[i]){const H=top(e*(L/2-.02)),F:Frame={o:[e*(L/2-.03),0,0],x:[0,0,-e],z:[e,0,0],lean:0},t=(x:number)=>H-.02+.05*noise(x*9,seed),l=lay(2*half-.10,t,k,seed+900+i,undefined,-.24,.02);if(H>0){build(o,F,l,k,seed+900+i,fine,t);heart(o,F,2*half-.16,t,k,.08)}}
  // The jambs, the sill and the underside of an opening.
  if(hole){const [hx,hy,hw,hh]=hole,d=2*(half-lean*(hy+.24+hh/2));for(const e of [-1,1]){const F:Frame={o:[hx+e*(hw/2+.01),0,0],x:[0,0,e],z:[-e,0,0],lean:0},inside=(x:number)=>{void x;return hy+hh},l=lay(d-.03,inside,k,seed+930+e,undefined,hy,.0);build(o,F,l,k,seed+930+e,min(fine,1),()=>9);const c=k.soil,g=[[-d/2,hy],[d/2,hy],[d/2,hy+hh],[-d/2,hy+hh]].map(([x,y])=>o.v(put(F,x,y,-.05),turn(F,0,0,1),.02,.02,.5,1,y,0,c));o.i.push(g[0],g[1],g[2],g[0],g[2],g[3])}
   block(o,at4(hx,hy-.02,0),hw+.06,.07,d-.02,k,seed+940,fine,-9,.4,0);block(o,at4(hx,hy+hh+.06,0),hw+.16,.10,d-.05,k,seed+941,min(1,fine),-9,.3,0)}
  // On top: the hearting where it lies open, or the coping.
  const cw=2*(half-lean*(k.high+.1));
  if(p.cope){
   if(k.cope==='flat'){for(let x=-L/2+.02;x<L/2-.03;){const w=min(.26+.32*q(),L/2+.05-x),h=k.cap[0]+(k.cap[1]-k.cap[0])*q(),H=top(x+w/2);if(H>.35)block(o,at4(x+w/2,H+h*.36,.03*(q()-.5),.05*(q()-.5),.10*(q()-.5),.05*(q()-.5)),w*1.03,h,cw*(1.02+.16*q()),k,seed+Math.round(x*997)+9000,fine,0,.8);x+=w}}
   else{const lean_=k.cope==='lean'?.42:.05;for(let x=-L/2+.01;x<L/2-.02;){const t=k.cap[0]*(.6+.9*q()*q()+.2*q()),H=top(x+t/2),h=k.cap[1]*(.78+.36*q())*(q()<.08?.6:1);if(H>.35&&q()>.02)block(o,at4(x+t/2+lean_*h*.35,H+h*.40,.05*(q()-.5),.07*(q()-.5),.13*(q()-.5),-(lean_+.13*(q()-.5))),t*1.04,h,cw*(.94+.20*q()),k,seed+Math.round(x*997)+9000,fine,0,1.0);x+=t*(1/cos(lean_))}}
  }
  if(!p.cope||p.top(-L/2)!==p.top(L/2)||true){for(let x=-L/2+.08,i=0;x<L/2;x+=.19,i++)for(const z of [-.11,.11]){const H=top(x);if(H<-.05||p.cope&&H>k.high*.86)continue;const w=.20+.12*q(),h=.09+.09*q(),e=half-lean*(H+.24);if(hole&&abs(x-hole[0])<hole[2]/2&&H<hole[1]+hole[3])continue;block(o,at4(x,H-.03,z*e/.3+.06*(q()-.5),.3*(q()-.5),q()*3,.3*(q()-.5)),w,h,w*(.7+.5*q()),k,seed+i*31+(z>0?7:0)+7000,min(fine,1),0,1)}}
  forms.push(o.geometry())
 }
 // From afar: the photograph on two planes.
 {const o=new Stones(),n=max(1,Math.round(L/.6));for(const [f,t] of [[A,top],[B,back]] as const)for(let i=0;i<n;i++){const a=-L/2+L*i/n,b=-L/2+L*(i+1)/n,m=(a+b)/2,gap=f===A?hole:hb,bands:[number,number][]=gap&&abs(m-gap[0])<gap[2]/2?[[-.3,gap[1]],[gap[1]+gap[3],9]]:[[-.3,9]];const c=k.tint.map((e,j)=>(e*.62+k.other[j]*.30)*.92) as unknown as C
   for(const [l,h] of bands){const e=([[a,l],[b,l],[b,min(h,t(b)+(p.cope?.22:0))],[a,min(h,t(a)+(p.cope?.22:0))]] as const).map(([x,y])=>o.v(put(f,x,y,.0),turn(f,0,0,1),x/1.55+seed*.13,y/1.55,.5,0,y,0,c));o.i.push(e[0],e[1],e[2],e[0],e[2],e[3])}}
  const c=k.tint.map((e,j)=>e*.7+k.other[j]*.2) as unknown as C;for(let i=0;i<n;i++){const a=-L/2+L*i/n,b=-L/2+L*(i+1)/n,y=(x:number)=>top(x)+(p.cope?.22:.02),z=(x:number)=>half-lean*(y(x)+.24),e=[[a,z(a)],[b,z(b)],[b,-z(b)],[a,-z(a)]].map(([x,w])=>o.v([x,y(x),w],[0,1,0],x/1.55,w/1.55,.5,0,y(x),1,c));o.i.push(e[0],e[1],e[2],e[0],e[2],e[3])}
  for(const [i,s] of [-1,1].entries())if(p.ends?.[i]){const H=top(s*L/2),z0=half,z1=half-lean*(H+.24),e=(s>0?[[z0,-.3],[-z0,-.3],[-z1,H],[z1,H]]:[[-z0,-.3],[z0,-.3],[z1,H],[-z1,H]]).map(([z,y])=>o.v([s*L/2,y,z],[s,0,0],z/1.55,y/1.55,.5,0,y,0,c));o.i.push(e[0],e[1],e[2],e[0],e[2],e[3])}
  forms.push(o.geometry())}
 // Its shadow: boxes that stay inside its skin.
 const boxes:T.Matrix4[]=[],m=max(1,Math.ceil(L/1.3)),solid=(a:number,b:number,l:number,h:number)=>{if(h-l>.12)boxes.push(boxAt((a+b)/2,(l+h)/2,0,b-a,h-l,2*half-.30))}
 for(let i=0;i<m;i++){const a=-L/2+L*i/m,b=-L/2+L*(i+1)/m,h=min(top(a),top((a+b)/2),top(b))+(p.cope?.16:-.02);if(hole&&a<hole[0]+hole[2]/2&&b>hole[0]-hole[2]/2){solid(a,max(a,hole[0]-hole[2]/2),-.3,h);solid(min(b,hole[0]+hole[2]/2),b,-.3,h);solid(max(a,hole[0]-hole[2]/2),min(b,hole[0]+hole[2]/2),-.3,hole[1]);solid(max(a,hole[0]-hole[2]/2),min(b,hole[0]+hole[2]/2),hole[1]+hole[3],h)}else solid(a,b,-.3,h)}
 return {forms,boxes}
}
export const reach=[10.5,27,74,340] as const
export const asForms=(m:Made,low:boolean)=>low?[{g:m.forms[1],to:15},{g:m.forms[2],to:46},{g:m.forms[3],to:190}]:m.forms.map((g,i)=>({g,to:reach[i]}))
// Single stones that lie about: a few shapes for all of them. A metre long as they are made; the matrix makes them small.
export function looseStone(k:Quarry,seed:number):Made{
 const q=rand(seed),w=1,h=.42+.25*q(),d=.62+.3*q(),forms=[2,1].map(fine=>{const o=new Stones();block(o,at4(0,0,0),w,h,d,k,seed,fine,-.25,1.35);return o.geometry()});return {forms,boxes:[boxAt(0,0,0,w*.8,h*.8,d*.8)]}
}
// ---- the skin -------------------------------------------------------------------------------------------------------
const made=new Map<string,T.Material>()
export function stoneSkin(land:string){
 const old=made.get(land);if(old)return old
 const k=quarryOf(land),[sheet,slopes]=wildSheets()??[null,null],photo=skins().stone,m=new T.MeshStandardMaterial({roughness:.93,vertexColors:true,name:'Dry stone'}),f=(v:number)=>v.toFixed(3),v3=(c:C)=>`vec3(${c.map(f).join(',')})`;made.set(land,m)
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{stone:{value:photo.map??null},stoneN:{value:photo.normalMap??null},sheet:{value:sheet},slopes:{value:slopes}})
  s.vertexShader='attribute vec4 skin;attribute vec2 lie;varying vec4 skin_;varying vec2 lie_;varying vec3 at3,up3,wide3;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   {skin_=skin;lie_=lie;up3=normal;vec4 w_=vec4(transformed,1.);vec3 o_=vec3(0.);
   #ifdef USE_BATCHING
   w_=batchingMatrix*w_;up3=mat3(batchingMatrix)*normal;o_=vec3(fract(batchingMatrix[3].x*.137)*31.,0.,fract(batchingMatrix[3].z*.171)*37.);
   #endif
   #ifdef USE_INSTANCING
   w_=instanceMatrix*w_;up3=mat3(instanceMatrix)*normal;
   #endif
   at3=position+o_;wide3=w_.xyz;}`)
  s.fragmentShader=`varying vec4 skin_;varying vec2 lie_;varying vec3 at3,up3,wide3;uniform sampler2D stone,stoneN;uniform highp sampler2DArray sheet,slopes;${noiseShader}
   vec3 face_;float open_,wet_;
   // Rounds of lichen: how deep inside one a point lies, 0 to 1, and a number of its own.
   vec2 rounds(vec2 q,float share){q+=.55*(vec2(noise(q*.9+5.),noise(q*.9+27.))-.5);vec2 i=floor(q),b=vec2(0.);for(int k=0;k<4;k++){vec2 c=i+vec2(k&1,k>>1)-step(fract(q),vec2(.5));float a=h2(c),e=h2(c+17.);if(a>share)continue;vec2 o=c+.5+.80*(vec2(e,h2(c+41.))-.5)-q;float z=h2(c+71.),r=.10+.40*z*z,d=1.-length(o*vec2(1.,.8+.5*a))/r;d+=.75*(noise(q*5.+c*3.)-.5)+.40*(noise(q*17.)-.5);if(d>b.x)b=vec2(d,e);}return b;}
`+s.fragmentShader.replace('#include <color_fragment>',`{
    float d=length(vViewPosition),near_=smoothstep(13.,3.5,d),mid_=smoothstep(60.,16.,d),joint=skin_.w,own=skin_.z;vec3 n=normalize(up3);vec2 f=abs(n.y)>.72?at3.xz:at3.xy+at3.z*vec2(.83,.0);f+=own*7.;vec2 u=skin_.xy;
    vec3 c=texture2D(stone,u).rgb,nn=texture2D(stoneN,u).xyz;float l=dot(c,vec3(.32,.55,.13))/.31;
    // The photograph keeps its drawing; how much of its colour stays is up to the land.
    c=mix(vec3(l*.31)/vec3(.31),c/vec3(.40,.325,.24),${f(k.hue)});c=pow(max(c,vec3(.02)),vec3(1.10));
    float big=noise(f*1.7+3.),mott=noise(f*7.3+11.)*.6+noise(f*19.)*.4,grain=noise(f*92.)-.5,crumb=noise(f*41.)-.5;
    vec3 col=vColor*c*(.72+.56*big)*(1.+near_*(.30*grain+.22*crumb));
    ${k.pits?`// Pores where the gas or the rain has been.
    float pore=smoothstep(.66,.80,noise(f*27.+5.)*.65+noise(f*58.)*.35)*mid_*${f(.62*k.pits)};col*=1.-.60*pore;`:'float pore=0.;'}
    // What grows on it: a felt of grey lichen on the side of the weather, pale crusts, black and gold ones, moss where it stays wet.
    float weather=.55*n.y+.30*n.x+.75*(noise(f*.85+own*3.)-.5)+.45*(noise(f*3.3+7.)-.5)+.30*lie_.y,tuft=noise(f*33.)*.6+noise(f*71.)*.4;
    vec4 crust4=texture(sheet,vec3(f/1.35,5.));float felt=smoothstep(.16,.62,weather)*${f(.60*k.lichen)};col=mix(col,crust4.rgb*vec3(1.42,1.36,1.30),felt*(.55+.45*smoothstep(.35,.65,mott)));
    if(d<34.){vec2 r1=rounds(f*4.6+own*11.,.56),r2=rounds(mat2(.84,.54,-.54,.84)*f*9.5+own*5.,.44);float set_=smoothstep(.42,.60,noise(f*1.3+own*2.+.7));
     col=mix(col,mix(vec3(.44,.45,.41),vec3(.60,.61,.56),r1.y)*(.66+.55*tuft),smoothstep(.02,.16,r1.x)*set_*${f(.72*k.lichen)}*mid_);
     col=mix(col,vec3(.045,.045,.043),smoothstep(0.,.14,r2.x)*step(r2.y,.34)*${f(.62*k.lichen)}*mid_);
     col=mix(col,vec3(.46,.245,.040)*(.55+.75*tuft),smoothstep(0.,.18,r2.x)*step(.60,r2.y)*smoothstep(.45,.62,noise(f*1.05+31.))*${f(k.gold)}*mid_);}
    float foot=smoothstep(.34,-.05,lie_.x+.24*(mott-.5)),shelf=smoothstep(.25,.85,n.y+.35*(mott-.5))*(.35+.65*lie_.y),moss=clamp(max(shelf*1.1,max(foot*.75,smoothstep(.20,.75,joint)*(.30+.6*lie_.y)))*smoothstep(.38,.62,noise(f*2.1+own+17.)*.7+mott*.3)*1.5,0.,1.)*${f(k.moss)};
    vec3 green=mix(vec3(.030,.044,.008),vec3(.105,.130,.022),tuft*tuft*1.5)*(.75+.5*big);col=mix(col,green,moss*.92);
    // Soil has splashed up at the foot, and rain runs down it in dark threads.
    col=mix(col,${v3(k.soil)}*(.8+.8*mott),foot*.55*(1.-moss));float run=noise(vec2(f.x*5.3+.8*mott,f.y*.55))*.6+noise(vec2(f.x*13.,f.y*1.1))*.4;col*=1.-.26*smoothstep(.54,.80,run)*(1.-abs(n.y));
    col*=mix(1.,.30,smoothstep(.25,1.,joint));
    float cav=smoothstep(.02,.80,nn.z);open_=mix(1.,cav,.80)*(1.-.90*smoothstep(.05,.95,joint))*mix(.62,1.,smoothstep(-.05,.40,lie_.x))*(1.-.4*pore);
    vec2 g=(nn.xy*2.-1.)*1.5*(1.-.75*moss);g+=near_*vec2(noise(f*37.+3.)-.5,noise(f*37.+29.)-.5)*(.55+.9*pore);g+=moss*(vec2(noise(f*47.),noise(f*47.+9.))-.5)*1.3*mid_;face_=vec3(g,1.);diffuseColor.rgb=col;}`)
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularF90=.45;')
   .replace('#include <normal_fragment_maps>',`{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec2 ux=dFdx(skin_.xy),uy=dFdy(skin_.xy);float det=ux.x*uy.y-ux.y*uy.x;if(abs(det)>1e-14){vec3 t=normalize((px*uy.y-py*ux.y)*sign(det)),b=normalize((py*ux.x-px*uy.x)*sign(det));normal=normalize(normal+(t*face_.x+b*face_.y)*.85);}}`)
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=open_;reflectedLight.indirectSpecular*=open_*open_*.6;reflectedLight.directDiffuse*=smoothstep(-.10,.55,open_);reflectedLight.directSpecular*=open_*.6;')}
 m.customProgramCacheKey=()=>'dry stone '+land;return m
}
// ---- the yard of a land: everything of stone that is built or lies beside the way ---------------------------------
export type Yard={k:Quarry,low:boolean,pieces:Pieces,shapes:Map<string,number>,shape:(name:string,make:()=>Made)=>number,loose:(x:number,y:number,z:number,size:number,q:()=>number,dye?:C,flat?:number)=>void}
const yards=new WeakMap<Relief,Yard>()
export function yardOf(r:Relief,low:boolean):Yard{
 let y=yards.get(r);if(y)return y
 const land=r.c.land??'heather',k=quarryOf(land),pieces=new Pieces('Dry stone',stoneSkin(land)),shapes=new Map<string,number>()
 const shape=(name:string,make:()=>Made)=>{let i=shapes.get(name);if(i===undefined){const m=make();shapes.set(name,i=pieces.shape(m.forms.length>2?asForms(m,low):low?[{g:m.forms[1],to:42}]:[{g:m.forms[0],to:9},{g:m.forms[1],to:68}],m.boxes))}return i}
 y={k,low,pieces,shapes,shape,loose(x,yy,z,size,q,dye=[1,1,1],flat=1){const n=Math.floor(q()*6),v=.75+.5*q();pieces.put(shape('loose'+n,()=>looseStone(k,4100+n*37)),new T.Matrix4().compose(new T.Vector3(x,yy,z),new T.Quaternion().setFromEuler(new T.Euler((q()-.5)*.7,q()*6.283,(q()-.5)*.7)),new T.Vector3(size,size*(.8+.4*q())*flat,size)),new T.Color(dye[0]*v,dye[1]*v,dye[2]*v))}}
 yards.set(r,y);return y
}
// Once, when everything of the land stands.
export function raiseYard(root:T.Object3D,r:Relief){const y=yards.get(r);if(!y)return;y.pieces.raise(root,y.low);yards.delete(r)}
void exp;void sqrt;void PI;void sin

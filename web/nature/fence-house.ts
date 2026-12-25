// The small house that a horse jumps, as it is met from the saddle: boards lapped and nailed, shakes split by hand and laid
// one by one, windows and a door that sit in the wall and not on it. From afar web/nature/fence-bodies.ts builds a plain one.
import {L,type C,type P} from '../wild-houses'
import {bump,soiled,type Bench,type Sheet} from './fence-bench'
import {firewood} from './fence-wood'
const {abs,cos,sin,hypot,round}=Math
const mix=(a:C,b:C,t:number):C=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],dim=(c:C,k:number):C=>[c[0]*k,c[1]*k,c[2]*k]
// What the photographed timber has to be multiplied by to come out in this colour.
const onWood=(c:C):C=>[c[0]/.232,c[1]/.195,c[2]/.154]
const iron:C=[.030,.027,.026],from=(a:P,b:P)=>hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])

// One flat piece, anticlockwise from outside. The grain runs from a to b. A light for each corner.
function piece(s:Sheet,r:()=>number,a:P,b:P,c:P,d:P,light:readonly [number,number,number,number]){
 const U=r(),V=r(),q=[a,b,c,d],long=from(a,b)/1.05,wide=from(a,d)/1.05
 s.grid(1,1,(i,j)=>{const n=j?i?2:3:i;return [...q[n],U+j*wide,V+i*long,light[n]] as [number,number,number,number,number,number]})
}
// The side of a shake that lies on the one below: a thin wedge.
function sliver(s:Sheet,r:()=>number,a:P,b:P,c:P,light:number){const U=r(),V=r();[a,b,c].forEach((p,i)=>s.index.push(s.point(...p,U+(i===2?.012:0),V+(i===1?from(a,b)/1.05:0),light)))}
// A squared stick with its front, its two sides, its top and its foot. `up`: it stands.
function stick(s:Sheet,r:()=>number,x0:number,x1:number,y0:number,y1:number,z0:number,z1:number,light:number,up=false){
 const l=(k:number)=>[k*light,k*light,k*light,k*light] as const
 if(up){piece(s,r,[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[x0,y0,z1],l(1));piece(s,r,[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1],l(.86));piece(s,r,[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[x0,y0,z0],l(.86))}
 else{piece(s,r,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],l(1));piece(s,r,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],l(.8));piece(s,r,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],l(.8))}
 piece(s,r,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],l(1.08));piece(s,r,[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],l(.45))
}
export type Room={y0:number,y1:number,top:number,zw:number}
export type Hole={x0:number,x1:number,y0:number,y1:number}
// Lapped boards, laid from the foot up. Every hole ends where a board ends, as a carpenter plans it.
export function siding(b:Bench,wall:C,o:Room,holes:readonly Hole[],tails=true){
 const {w,l,r}=b,s=b.parts.timber,X=w-.04,n=Math.max(4,round((o.y1-o.y0)/.098)),e=(o.y1-o.y0)/n,out=.020
 const lines=(y:number)=>o.y0+e*Math.min(n,Math.max(0,round((y-o.y0)/e)));for(const h of holes){h.y0=lines(h.y0);h.y1=Math.max(h.y0+e,lines(h.y1))}
 b.stained(s,onWood(wall),()=>{
  const own=s.tint
  for(const front of [true,false])for(let j=0;j<n;j++){
   const ya=o.y0+j*e,yb=ya+e+.004,z=front?o.zw:-l-o.zw,f=front?1:-1,under=j===n-1?.58:1
   let runs:[number,number][]=[[-X,X]];if(front)for(const h of holes)if(h.y0<yb-.02&&h.y1>ya+.02)runs=runs.flatMap(([p,q])=>h.x1<=p||h.x0>=q?[[p,q]] as [number,number][]:([[p,h.x0],[h.x1,q]] as [number,number][]).filter(([p,q])=>q-p>.012))
   const cut=[-X+2*X*(.18+.30*r()),-X+2*X*(.56+.30*r())]
   for(const [p,q] of runs){const ends=[p,...cut.filter(c=>c>p+.25&&c<q-.25),q];for(let i=0;i+1<ends.length;i++){
    const x0=ends[i]+.0015,x1=ends[i+1]-.0015,k=(.70+.52*r())*under,dy=.004*(r()-.5),lift=.004*r(),[L_,R]=front?[x0,x1]:[x1,x0],low=k*soiled(ya),high=k*.52*soiled(yb)
    const g=.15+.55*r(),m=(own[0]+own[1]+own[2])/3;s.tint=[own[0]+(m*.95-own[0])*g,own[1]+(m-own[1])*g,own[2]+(m*1.0-own[2])*g]
    piece(s,r,[L_,ya+dy,z+f*(out+lift)],[R,ya-dy,z+f*(out+lift)],[R,yb,z],[L_,yb,z],[low,low,high,high])
    piece(s,r,[L_,ya+dy,z-f*.004],[R,ya-dy,z-f*.004],[R,ya-dy,z+f*(out+lift)],[L_,ya+dy,z+f*(out+lift)],[.32,.32,.32,.32])}}
  }
  s.tint=own
  // The gables: the same boards, shorter under the roof.
  const mid=-l/2,D=l/2+o.zw,peak=o.top-.05,half=(y:number)=>y<=o.y1?D:Math.max(.004,D*(1-(y-o.y1)/(peak-o.y1)))
  for(const side of [1,-1])for(let j=0,y=o.y0;y<peak-.02;j++,y+=e){const yb=Math.min(peak,y+e+.004),x=side*X,a=half(y)*side,c=half(yb)*side,k=.70+.36*r(),O=side*out
   piece(s,r,[x+O,y,mid+a],[x+O,y,mid-a],[x,yb,mid-c],[x,yb,mid+c],[k*soiled(y),k*soiled(y),k*.7,k*.7]);piece(s,r,[x,y,mid+a],[x,y,mid-a],[x+O,y,mid-a],[x+O,y,mid+a],[.32,.32,.32,.32])}
 })
 b.stained(s,onWood(dim(wall,.72)),()=>{for(const side of [-1,1])for(const z of [o.zw,-l-o.zw]){const f=z===o.zw?1:-1,x=side*(X+.004);stick(s,r,x-.036,x+.036,o.y0-.01,o.y1-.004,Math.min(z-f*.05,z+f*.026),Math.max(z-f*.05,z+f*.026),.95,true)}
  // The tails of the rafters under the eaves.
  if(tails)for(let i=0,m=round(2*w/.42);i<=m;i++){const x=-w+.05+(2*w-.10)*i/m;for(const [z0,z1] of [[o.zw,.045],[-l-.045,-l-o.zw]])stick(s,r,x-.021,x+.021,o.y1-.062,o.y1-.012,z0,z1,.62)}})
}
// Shakes of cedar, or slates: course over course, no two of one width, none quite level, moss where the wet stays longest.
export function roofing(b:Bench,slate:boolean,tile:C,o:Room){
 const {w,l,r}=b,s=slate?b.slabs:b.parts.timber,D=l/2+.06,y=o.y1-.035,e=o.top-o.y1+.013,long=hypot(D,e),n=slate?5:Math.max(4,round(long/.125)),X=w+.075,seed=20*r()
 for(const f of [1,-1]){
  const at=(x:number,t:number,lift:number):P=>[x,y+e*t+lift*D/long,-l/2+f*(D*(1-t)+lift*e/long)]
  b.k.face(...(f>0?[at(-X,0,.002),at(X,0,.002),at(X,1,.002),at(-X,1,.002)]:[at(X,0,.002),at(-X,0,.002),at(-X,1,.002),at(X,1,.002)]) as [P,P,P,P],L.plain,[.022,.018,.014])
  for(let j=0;j<n;j++)for(let x=-X-(slate?.12:.08)*r();x<X-.01;){
   const W=slate?.15+.11*r():.065+.105*r()**1.3,x0=Math.max(-X,x),x1=Math.min(X,x+W);x+=W+(slate?.003:.003+.005*r());if(x1-x0<.02)continue
   const t0=(j+(j?.16:.05)*(r()-.5)*(slate?.4:1))/n,t1=Math.min(1,(j+1.22)/n),up=(slate?.010:.017)+(slate?.004:.010)*r(),lean=(slate?.002:.006)*(r()-.5),turn=(slate?.004:.014)*(r()-.5)/n
   const p0=at(x0,t0+turn,up+lean),p1=at(x1,t0-turn,up-lean),p2=at(x1,t1,.003),p3=at(x0,t1,.003),g0=at(x0,t0+turn,0),g1=at(x1,t0-turn,0)
   // Bleached by the sun or brown where rain runs, and green in whole patches.
   const wet=bump(seed,x0*1.3,j*.9+f)+.5*bump(seed+7,x0*4.1,j*2.3),green=Math.max(0,Math.min(slate?.34:.62,(wet-.22)*1.3+(j===0?.08:0))),grey:C=slate?mix(tile,[.112,.102,.110],r()):mix(tile,[.270,.250,.225],.15+.75*r()),c=dim(mix(grey,[.075,.092,.026],green),slate?.80+.42*r():.62+.62*r()**1.4)
   b.stained(s,slate?[c[0]/.39*1.1,c[1]/.345*1.1,c[2]/.28*1.1]:onWood(c),()=>{
    const [A,B,C_,E,F,G]=f>0?[p0,p1,p2,p3,g0,g1]:[p1,p0,p3,p2,g1,g0]
    piece(s,r,B,C_,E,A,[1,.66,.66,1]);piece(s,r,F,G,B,A,[.42,.42,.62,.62])
    if(!slate){sliver(s,r,G,C_,B,.42);sliver(s,r,F,A,E,.42)}
   })
  }
 }
 // Barge boards close the ends of the courses.
 if(!slate)for(const side of [-1,1])for(const f of [1,-1])b.k.beam([side*(w+.052),y-.040,-l/2+f*(D-.015)],[side*(w+.052),y+e-.050,-l/2],.020,L.boards,dim(tile,.95),.085)
}

const wide:Record<string,number>={w:.50,s:.40,c:.46,d:.58}
// Where the wall is open. Heights are moved to the next board by `siding`.
export function holeOf(c:string,x:number,room:number,W0:number,o:Room):Hole|undefined{
 if(!(c in wide))return
 const W=Math.min(c==='d'?.60:.46,W0*wide[c]),H=c==='d'?room-.05:Math.min(.38,room*.60),y=c==='d'?o.y0:o.y0+room*.30
 return {x0:x-W/2,x1:x+W/2,y0:y,y1:y+H}
}
// What a window or a door is made of: a casing on the wall, a reveal, and the thing itself a hand deep in it.
export function opening(b:Bench,c:string,h:Hole,o:Room,paint:C,trim:C){
 const {r,k}=b,s=b.parts.timber,{x0,x1,y0,y1}=h,z=o.zw,W=x1-x0,H=y1-y0,x=(x0+x1)/2,back=z-(c==='d'?.05:.045),white=(X:number,Y:number,Z:number,a:number,d:number,e:number,q=1)=>k.box(X,Y,Z,a,d,e,L.boards,trim,0,q*(.80+.16*r()))
 // Casing, with a cap that throws the rain off, and a sill that stands out.
 for(const f of [-1,1])white(x+f*(W/2+.021),(y0+y1)/2,z+.016,.046,H+.01,.036)
 white(x,y1+.022,z+.018,W+.10,.046,.040);white(x,y1+.052,z+.028,W+.13,.014,.062);if(c!=='d')white(x,y0-.018,z+.030,W+.13,.032,.078)
 const dark=dim(trim,.52),jamb=(a:P,b_:P,c_:P,d:P,q:number)=>k.face(a,b_,c_,d,L.boards,dark,q)
 const deep=c==='d'?-.46:back;jamb([x0,y0,z+.02],[x0,y0,deep],[x0,y1,deep],[x0,y1,z+.02],.55);jamb([x1,y0,deep],[x1,y0,z+.02],[x1,y1,z+.02],[x1,y1,deep],.75);jamb([x0,y1,z+.02],[x0,y1,deep],[x1,y1,deep],[x1,y1,z+.02],.30);jamb([x0,y0,deep],[x0,y0,z+.02],[x1,y0,z+.02],[x1,y0,deep],c==='d'?.34:.85)
 const planks=(xa:number,xb:number,ya:number,yb:number,Z:number,tilt=0)=>{
  // Boards on two ledges, painted some summers ago. `tilt`: how far the free edge stands out.
  const n=Math.max(2,round((xb-xa)/.085)),e=(xb-xa)/n,at=(X:number)=>Z+tilt*(tilt>0?(X-xa)/(xb-xa):(X-xb)/(xb-xa))
  b.stained(s,onWood(paint),()=>{for(let i=0;i<n;i++){const p=xa+i*e+.002,q=xa+(i+1)*e-.002,k_=.76+.44*r(),d=.004*r(),za=at(p)+d,zb=at(q)+d;piece(s,r,[q,ya,zb],[q,yb-.004*r(),zb],[p,yb-.004*r(),za],[p,ya,za],[k_*.86,k_,k_,k_*.86]);piece(s,r,[p,ya,za-.02],[p,ya,za],[p,yb,za],[p,yb,za-.02],[.4,.4,.4,.4]);piece(s,r,[p,yb,za],[q,yb,zb],[q,yb,zb-.02],[p,yb,za-.02],[1.05,1.05,1.05,1.05])}
   for(const f of [.20,.80]){const Y=ya+(yb-ya)*f,a=at(xa+.01)+.006,c_=at(xb-.01)+.006;piece(s,r,[xa+.01,Y-.026,a+.012],[xb-.01,Y-.026,c_+.012],[xb-.01,Y+.026,c_+.012],[xa+.01,Y+.026,a+.012],[.84,.84,.95,.95]);piece(s,r,[xa+.01,Y+.026,a+.012],[xb-.01,Y+.026,c_+.012],[xb-.01,Y+.026,c_-.006],[xa+.01,Y+.026,a-.006],[1.1,1.1,1.1,1.1]);piece(s,r,[xa+.01,Y-.026,a-.006],[xb-.01,Y-.026,c_-.006],[xb-.01,Y-.026,c_+.012],[xa+.01,Y-.026,a+.012],[.3,.3,.3,.3])}})
  const za=at(xa)-.022,zb=at(xb)-.022;k.face([xa,ya,za],[xb,ya,zb],[xb,yb,zb],[xa,yb,za],L.plain,[.012,.010,.008])
 }
 const strap=(xa:number,xb:number,Y:number,Z:number)=>{k.box((xa+xb)/2,Y,Z,abs(xb-xa),.018,.006,L.plain,iron);for(const f of [.25,.6,.92])k.box(xa+(xb-xa)*f,Y,Z+.005,.009,.009,.006,L.plain,dim(iron,2))}
 if(c==='c'){planks(x0+.004,x-.002,y0,y1,z+.012);planks(x+.002,x1-.004,y0,y1,z+.012);for(const [a,q] of [[x0-.012,x-.05],[x1+.012,x+.05]])for(const f of [.20,.80])strap(a,q,y0+H*f,z+.034);k.box(x,y0+H*.5,z+.032,.10,.016,.012,L.plain,iron)}
 else if(c==='d'){
  // A stable door. Its upper half hooked back, so one looks into the dark of the hut.
  const half=y0+H*.56,open=r()<.65;k.face([x0,y0,deep],[x1,y0,deep],[x1,y1,deep],[x0,y1,deep],L.boards,[.030,.022,.015])
  planks(x0+.005,x1-.005,y0+.008,half,z-.012);if(!open)planks(x0+.005,x1-.005,half+.008,y1-.004,z-.012)
  for(const f of open?[.20,.80]:[.20,.80])strap(x0-.02,x1-W*.34,y0+.008+(half-y0-.008)*f,z+.010);if(!open)for(const f of [.20,.80])strap(x0-.02,x1-W*.34,half+(y1-half)*f,z+.010)
  k.box(x1-W*.14,half-.055,z+.012,W*.26,.016,.012,L.plain,dim(iron,1.4));k.box(x1-W*.10,half-.055,z+.020,.012,.034,.010,L.plain,iron);white(x,y0+.004,z+.03,W+.08,.018,.075,.72)
 }else{
  // Old glass in four panes. The room behind it is the one of the houses in the valley.
  k.face([x0,y0,back],[x1,y0,back],[x1,y1,back],[x0,y1,back],L.glass,[.25,.02+.03*r(),0])
  for(const f of [-1,1]){white(x+f*(W/2-.013),(y0+y1)/2,back+.010,.026,H,.020,.92);white(x,(y0+y1)/2+f*(H/2-.013),back+.010,W-.05,.026,.020,.92)}
  white(x,(y0+y1)/2,back+.008,.016,H-.05,.014,.92);white(x,y0+H*.55,back+.008,W-.05,.016,.014,.92)
  if(c==='s')for(const f of [-1,1]){const a=.30+.35*r(),X0=x+f*(W/2+.050),X1=X0+f*W*.50*cos(a),out=W*.50*sin(a);planks(Math.min(X0,X1),Math.max(X0,X1),y0-.004,y1+.004,z+.034+(f>0?0:out)-(f>0?0:0),f>0?out:-out);k.box(X0+f*.012,y0+H*.8,z+.040,.030,.020,.010,L.plain,iron);k.box(X0+f*.012,y0+H*.2,z+.040,.030,.020,.010,L.plain,iron)}
 }
}
// Winter's wood under the eaves, between two stakes.
export function stacked(b:Bench,x:number,W0:number,o:Room,room:number){
 const {r}=b,X=W0*.45,z=o.zw
 firewood(b,x-X+.03,x+X-.03,o.y0+.005,o.y0+room*.80,z+.150,z+.012,[1,.94,.86],[1.02,.96,.86])
 for(const f of [-1,1])b.log(b.parts.bark,b.v(x+f*X,b.low0-.05,z+.115),b.v(x+f*(X+.008),o.y0+room*.90,z+.110),.026,.08,.5,1.05,.004)
}

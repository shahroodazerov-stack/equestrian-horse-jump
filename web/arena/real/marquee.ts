// White hired tents: the pagoda, the clear-span tent in bays with one or two floors, the tent with
// high peaks, and what stands in them: decks, white rails, tables with cloths and the guests at them.
// Every one is set out on a Face: u runs along its front, v up, o out of it, and it lies behind o 0.
import type {Face} from '../joinery'
import {lot} from '../lived'
import type {P3} from '../body'
import type {Work} from '../parts'
import {paint} from '../surfaces'

const {sin,cos,PI,hypot,max,min,round,floor,abs}=Math
export type Mat=ReturnType<typeof paint>
// Hired cloth is washed once a year: beside a new shirt it is grey.
export const pvc=()=>paint('canvas',0xe6e6e0)
const alu=()=>paint('steel',0xd3d7d8),white=()=>paint('steel',0xf4f4f0)
const grey=(t:number):P3=>[t,t,t]
const tinted=(k:Work,t:P3|undefined,draw:()=>void)=>{const was=k.b.hue;k.b.hue=t;draw();k.b.hue=was}

// ---------------------------------------------------------------- cloth
// A roof of cloth over a rectangle: h says how high it is at each point. Both faces, the lower one in
// the shade colour `inner`. `at` cuts it where it creases, so that a ridge stays sharp.
export type Skin={us:readonly number[],os:readonly number[],h:(u:number,o:number)=>number,cloth?:Mat,inner?:Mat,tone?:(u:number,o:number)=>number}
export function skin(k:Work,f:Face,q:Skin){
 const {b}=k,{us,os,h}=q,A=q.cloth??pvc(),B=q.inner??paint('canvas',0xe6e4dc),e=.03
 const n=(u:number,o:number,mu:number,mo:number):P3=>{
  // Asked a little inside of the piece of cloth, so that two sides of a ridge do not share one light.
  const U=u+(mu-u)*.12,O=o+(mo-o)*.12,a=(h(U+e,O)-h(U-e,O))/(2*e),c=(h(U,O+e)-h(U,O-e))/(2*e),l=hypot(a,c,1)
  return f.way(-a/l,1/l,-c/l)
 }
 const flip=(v:P3):P3=>[-v[0],-v[1],-v[2]],lay=f.way(0,0,1)
 for(let i=1;i<us.length;i++)for(let j=1;j<os.length;j++){
  const u0=us[i-1],u1=us[i],o0=os[j-1],o1=os[j],mu=(u0+u1)/2,mo=(o0+o1)/2
  const P=(u:number,o:number)=>f.at(u,h(u,o),o),a=P(u0,o1),c=P(u1,o1),d=P(u1,o0),g=P(u0,o0),na=n(u0,o1,mu,mo),nc=n(u1,o1,mu,mo),nd=n(u1,o0,mu,mo),ng=n(u0,o0,mu,mo),t=q.tone?.(mu,mo)??1
  tinted(k,grey(t),()=>{b.tri(A,a,c,d,lay,na,nc,nd);b.tri(A,a,d,g,lay,na,nd,ng)})
  if(!k.low)tinted(k,grey(t*.97),()=>{b.tri(B,a,d,c,lay,flip(na),flip(nd),flip(nc));b.tri(B,a,g,d,lay,flip(na),flip(ng),flip(nd))})
 }
}
const steps=(a:number,b:number,n:number)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
// The edge of a roof hangs down as a band, in bays, each pulled a little by its posts.
export function valance(k:Work,f:Face,u0:number,u1:number,v:number,o:number,h:number,m:Mat,bay=2.5){
 const n=max(1,round((u1-u0)/bay))
 for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,c=u0+(u1-u0)*(i+1)/n,t=.88+.12*lot([a+f.x,v,o+f.z]),d=.03*sin(i*2.3+f.x)
  tinted(k,grey(t),()=>k.b.leaf(m,f.at(a,v-h,o+d),f.at(c,v-h,o-d*.6),f.at(c,v,o),f.at(a,v,o),f.way(0,1)))}
}
// An upright wall of cloth. It bellies between the posts, and the seams show. A high one hangs in rails of aluminium every few metres,
// and its foot is splashed as far up as the rain throws the mud.
export function curtain(k:Work,f:Face,u0:number,u1:number,v0:number,v1:number|((u:number)=>number),o:number,m:Mat=pvc(),seam=1.25){
 // The rail in which two lengths meet is bare metal on white cloth and laced over in its own colour on dark cloth.
 const c_=(m as {color?:{r:number,g:number,b:number}}).color,dark=!!c_&&c_.r+c_.g+c_.b<.9
 const n=max(1,round((u1-u0)/(k.low?seam*2:seam))),top=typeof v1==='number'?()=>v1:v1,tall=!k.low&&top((u0+u1)/2)-v0>1.9,foot=tall?v0+.30:v0
 for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,c=u0+(u1-u0)*(i+1)/n,m_=(a+c)/2,d=.05*lot([a,o,f.x+f.z]),t=.88+.12*lot([a+f.z,v0,1])
  if(tall){const g=.70+.16*lot([a,f.z,2]),mud:P3=[g*t,g*t*.965,g*t*.89];tinted(k,mud,()=>{k.b.leaf(m,f.at(a,v0,o),f.at(m_,v0,o+d),f.at(m_,foot,o+d),f.at(a,foot,o),f.way(0,1));k.b.leaf(m,f.at(m_,v0,o+d),f.at(c,v0,o),f.at(c,foot,o),f.at(m_,foot,o+d),f.way(0,1))});if(i%4===0&&i){const strip=(q:Mat)=>f.box(q,a-.035,a+.035,v0,top(a),o-.01,o+.025,'kbt');dark?tinted(k,grey(.6),()=>strip(m)):strip(paint('steel',0xaeb3b3))}}
  tinted(k,grey(t),()=>k.b.leaf(m,f.at(a,foot,o),f.at(m_,foot,o+d),f.at(m_,top(m_),o+d),f.at(a,top(a),o),f.way(0,1)));tinted(k,grey(t*.955),()=>k.b.leaf(m,f.at(m_,foot,o+d),f.at(c,foot,o),f.at(c,top(c),o),f.at(m_,top(m_),o+d),f.way(0,1)))}
}
// A curtain that is tied back to its post: wide at the eave, narrow at the height of a hand, loose below.
export function tied(k:Work,f:Face,u:number,v0:number,v1:number,o:number,side:-1|1,m:Mat=pvc(),wide=.75){
 const n=k.low?2:4,rows=[[v0,.42],[v0+(v1-v0)*.38,.20],[v1-(v1-v0)*.18,.62],[v1,1]]
 for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){const [y0,w0]=rows[j-1],[y1,w1]=rows[j],q=(t:number,y:number,w:number)=>f.at(u+side*t*w*wide,y,o+.05*sin(t*9+u)*(1.4-w)),a=i/n,c=(i+1)/n,t=.84+.16*abs(sin(i*2.4+j))
  tinted(k,grey(t),()=>k.b.leaf(m,q(a,y0,w0),q(c,y0,w0),q(c,y1,w1),q(a,y1,w1),f.way(0,1)))}
}

// ---------------------------------------------------------------- pagoda
export type Pagoda={u:number,o?:number,s:number,d?:number,h:number,rise:number,v?:number,cloth?:number,hem?:number,
 // Which sides have a wall: k back, l r sides, f front. Small letters for a closed one, `t` curtains tied to the posts in front.
 walls?:string,wall?:number,post?:Mat,
 // How much of its slope is straight, 0 to 1. A small tent hangs in a curve from its mast, a large one is stretched.
 taut?:number,
 // How far the mast stands out of the cloth, .42 without it. Many a firm pulls a cap over it, and nothing is to be seen.
 mast?:number}
export function pagoda(k:Work,f:Face,p:Pagoda){
 const {b,low}=k,{u,o=0,s,d=s,h,rise,v=0,hem=.34}=p,A=paint('canvas',p.cloth??0xdcdcd5),B=paint('canvas',0xdbd9d0),P=p.post??white(),n=low?2:s<3?4:8,m=low?3:6,U=s/2,O=d/2,co=o-O,walls=p.walls??''
 // Cloth that is pulled up a mast: steep at the point, nearly flat at the edge, and it hangs in between the four hips.
 // It is laced down at the four posts, and from there and from the point creases run over it: each tent was put up by other hands.
 const own=lot([u,f.x+o,f.z+s])*6.3,crease=low?0:.016+.014*lot([f.z+u,s,o]),rumple=(i:number,t:number,e:number)=>crease*sin(PI*min(1,.16+t*1.15))*(1-e**4)*(sin(e*8.5+own+i*1.9)+.55*sin(e*4.1-t*5+own*2+i))
 const taut=p.taut??.22,up=(t:number)=>rise*(taut*t+(1-taut)*t**2.7),q=(i:number,t:number,e:number):P3=>{const r=1-t,x=e*r,sagged=up(t)-.10*r*t*(1-abs(e))*4*.35+(crease?rumple(i,t,e):0);const [a,c]=[[x*U,r*O],[r*U,-x*O],[-x*U,-r*O],[-r*U,x*O]][i];return f.at(u+a,v+h+sagged,co+c)}
 const N=(i:number,t:number,e:number):P3=>{const z=.02,a=q(i,t,e-z),c=q(i,t,e+z),g=q(i,max(0,t-z),e),w=q(i,min(1,t+z),e),x=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],y=[w[0]-g[0],w[1]-g[1],w[2]-g[2]],r=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=hypot(...r)||1;return [r[0]/l,r[1]/l,r[2]/l]}
 for(let i=0;i<4;i++){
  const t_=.88+.12*lot([u,i,f.x])
  for(let j=0;j<m;j++)for(let e=0;e<n;e++){
   const e0=-1+2*e/n,e1=-1+2*(e+1)/n,T0=(j/m)**.85,T1=((j+1)/m)**.85,a=q(i,T0,e0),c=q(i,T0,e1),g=q(i,T1,e1),w=q(i,T1,e0),top=j===m-1,na=N(i,T0,e0),nc=N(i,T0,e1),ng=top?na:N(i,T1,e1),nw=top?nc:N(i,T1,e0),lay=f.way(0,1),back=(x:P3):P3=>[-x[0],-x[1],-x[2]]
   // Rain leaves its dust where the slope ends, in runs, and round the mast where nobody reaches with a cloth.
   const dust=low?0:(.055+.09*lot([i*17+e,f.x+u,s]))*(1-T0)**2+(j>m-3?.045:0),g_=t_*(1-dust),tone_:P3=[g_,g_*(1-dust*.10),g_*(1-dust*.42)]
   tinted(k,tone_,()=>{b.tri(A,a,c,g,lay,na,nc,ng);if(!top)b.tri(A,a,g,w,lay,na,ng,nw)})
   if(!low)tinted(k,grey(.96),()=>{b.tri(B,a,g,c,lay,back(na),back(ng),back(nc));if(!top)b.tri(B,a,w,g,lay,back(na),back(nw),back(ng))})
  }
  const [a,c]=[q(i,0,-1),q(i,0,1)],lo=(x:P3,y:number):P3=>[x[0],x[1]-y,x[2]]
  // The hem hangs between its rings and is the dirtiest part of a tent.
  if(low)tinted(k,grey(t_*.97),()=>b.leaf(A,lo(a,hem),lo(c,hem),c,a,f.way(0,1)));else{const w=(t:number):P3=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t,a[2]+(c[2]-a[2])*t],bays=max(3,round(s*1.6)),low_=(t:number)=>lo(w(t),hem*(1+.05*sin(t*9+own+i)));for(let j=0;j<bays;j++)for(const [t0,t1,z] of [[j/bays,(j+.5)/bays,.97],[(j+.5)/bays,(j+1)/bays,.90]] as const){const g_=t_*z*(.94+.06*lot([i*31+j,u,f.z]));tinted(k,[g_,g_*.985,g_*.94],()=>b.leaf(A,low_(t0),low_(t1),w(t1),w(t0),f.way(0,1)))}}
  b.bar(P,lo(a,.06),lo(c,.06),.05,.07,false)
 }
 for(const x of [-1,1])for(const z of [0,-d]){f.box(P,u+x*U-.045,u+x*U+.045,v,v+h,o+z-.045,o+z+.045,'bt');if(!low)f.box(P,u+x*U-.11,u+x*U+.11,v,v+.02,o+z-.11,o+z+.11,'b')}
 // The mast hangs from the hips and ends in a small ball.
 b.pipe(P,[f.at(u,v+h+rise-.25,co),f.at(u,v+h+rise+(p.mast??.42),co)],.022,low?3:5);if(!low&&p.mast===undefined)b.turn(P,...flat(f.at(u,0,co)),[[0,f.y+v+h+rise+.40],[.05,f.y+v+h+rise+.45],[0,f.y+v+h+rise+.50]],5)
 const W=paint('canvas',p.wall??0xe2e2dc),y1=v+h-.05
 if(walls.includes('k'))curtain(k,f,u-U,u+U,v+.03,y1,o-d,W)
 if(walls.includes('f'))curtain(k,f,u-U,u+U,v+.03,y1,o,W)
 for(const [c,x] of [['l',-1],['r',1]] as const)if(walls.includes(c))curtain(k,x<0?f.turned(u-U,0,o-O,-PI/2):f.turned(u+U,0,o-O,PI/2),-O,O,v+.03,y1,0,W)
 if(walls.includes('t'))for(const x of [-1,1] as const)tied(k,f,u+x*(U-.05),v+.03,y1,o+.02,-x as -1|1,W,s*.16)
}
const flat=(p:P3):[number,number]=>[p[0],p[2]]

// ---------------------------------------------------------------- clear-span tents
export type Hall={u0:number,u1:number,d:number,v?:number,h:number,rise:number,
 // How the roof lies: its ridge along the front, along the depth, or drawn up into peaks at [u, o].
 roof:'along'|'deep'|{peaks:readonly [number,number][],reach:number},
 // How round the gable is: 1 is straight, more is rounder.
 round?:number,bay:number,cloth?:number,inner?:number,hem?:number,post?:Mat,
 // The four sides: `o` open, `w` cloth, `g` glass, `t` curtains tied back. In the order front, right, back, left.
 sides?:string,wall?:number,gable?:'w'|'g'|'o',sag?:number,/* The rails on the roof: their colour, and how wide a bay's seam is. */seam?:readonly [number,number]}
export function hall(k:Work,f:Face,p:Hall){
 const {b,low}=k,{u0,u1,d,v=0,h,rise,bay,round:ro=1,hem=.4,sag=.10}=p,W=u1-u0,cu=(u0+u1)/2,A=paint('canvas',p.cloth??0xdcdcd5),B=paint('canvas',p.inner??0xe0ded5),P=p.post??alu(),sides=p.sides??'owww'
 const along_=p.roof==='along',peaks=typeof p.roof==='object'?p.roof:undefined,n=max(1,round(((along_?W:d))/bay)),fine=low?1:3
 const drop=(t:number)=>sag*sin(PI*(t-floor(t)))**2
 const g=(x:number)=>rise*(1-min(1,abs(x))**ro)
 const top=along_?(u:number,o:number)=>v+h+g((o+d/2)/(d/2))-drop((u-u0)/W*n)*min(1,1.1-abs((o+d/2)/(d/2)))
  :peaks?(u:number,o:number)=>{let t=0;for(const [a,c] of peaks.peaks)t=max(t,1-hypot(u-a,o-c)/peaks.reach);const e=min(1,min(u-u0,u1-u,-o,o+d)/1.6),ridge=min(1,min(u-u0,u1-u,-o,o+d)/(min(W,d)/2));return v+h+rise*(.30*ridge**.9+.70*max(0,t)**2.2*min(1,max(0,e)))}
  :(u:number,o:number)=>v+h+g((u-cu)/(W/2))-drop(-o/d*n)*min(1,1.1-abs((u-cu)/(W/2)))
 const across=ro>1.01?low?6:12:2,us=along_?steps(u0,u1,n*fine):peaks?steps(u0,u1,low?8:20):steps(u0,u1,across),os=along_?steps(-d,0,across):peaks?steps(-d,0,low?8:18):steps(-d,0,n*fine)
 skin(k,f,{us,os,h:top,cloth:A,inner:B,tone:(u,o)=>(.87+.13*lot([floor(along_?(u-u0)/W*n:-o/d*n),f.x,2]))*(1-(low?0:.07*lot([round(u*3),round(o*3),f.z])*(1-g(along_?(o+d/2)/(d/2):(u-cu)/(W/2))/max(.01,rise))))})
 // Each bay of the roof is drawn into rails, and they lie on top of the cloth as a grey line.
 if(!low&&!peaks&&!(ro>1.01))for(let i=0;i<=n;i++)for(const j of [0,1]){const t=i/n,q=along_?(e:number)=>{const u=min(u1-.03,max(u0+.03,u0+W*t)),o=-d/2*(j?1+e:1-e);return f.at(u,top(u,o)+.012,o)}:(e:number)=>{const o=min(-.03,max(-d+.03,-d*t)),u=cu+(j?1:-1)*W/2*e;return f.at(u,top(u,o)+.012,o)};b.bar(paint('steel',p.seam?.[0]??0x9fa5a5),q(.01),q(.99),p.seam?.[1]??.07,.02,false)}
 // Rafters, posts, and the tube along the eave.
 const rib=(a:P3,c:P3)=>b.bar(P,a,c,.12,.18,false)
 if(!peaks)for(let i=0;i<=n;i++){
  const t=i/n;if(along_){const u=u0+W*t;for(const o of [0,-d])f.box(P,u-.07,u+.07,v,v+h,o-.08,o+.08,'bt');for(let j=0;j<2;j++){const m=ro>1.01&&!low?4:1;for(let e=0;e<m;e++){const o0=-d/2*(j?1+e/m:1-e/m),o1=-d/2*(j?1+(e+1)/m:1-(e+1)/m);rib(f.at(u,top(u,o0)-.13,o0),f.at(u,top(u,o1)-.13,o1))}}}
  else{const o=-d*t;for(const u of [u0,u1])f.box(P,u-.07,u+.07,v,v+h,o-.08,o+.08,'bt');for(let j=0;j<2;j++){const m=ro>1.01&&!low?4:1;for(let e=0;e<m;e++){const a=cu+(j?1:-1)*W/2*e/m,c=cu+(j?1:-1)*W/2*(e+1)/m;rib(f.at(a,top(a,o)-.13,o),f.at(c,top(c,o)-.13,o))}}}
 }else{const nu=max(1,round(W/bay)),no=max(1,round(d/bay));for(let i=0;i<=nu;i++)for(const o of [0,-d])f.box(P,u0+W*i/nu-.06,u0+W*i/nu+.06,v,v+h,o-.06,o+.06,'bt');for(let i=1;i<no;i++)for(const u of [u0,u1])f.box(P,u-.06,u+.06,v,v+h,-d*i/no-.06,-d*i/no+.06,'bt')
  for(const [a,c] of peaks.peaks)b.pipe(P,[f.at(a,v,c),f.at(a,top(a,c)+.25,c)],.09,low?5:8)}
 for(const [a,c] of [[f.at(u0,v+h-.1,0),f.at(u1,v+h-.1,0)],[f.at(u0,v+h-.1,-d),f.at(u1,v+h-.1,-d)],[f.at(u0,v+h-.1,0),f.at(u0,v+h-.1,-d)],[f.at(u1,v+h-.1,0),f.at(u1,v+h-.1,-d)]] as const)b.bar(P,a,c,.12,.16,false)
 if(!low&&!peaks&&along_)for(const t of [0,n-1])for(const s of [0,1]){const a=u0+W*(t)/n,c=u0+W*(t+1)/n,q=(u:number,z:number)=>f.at(u,top(u,z)-.2,z);b.pipe(P,[q(a,-d/2*(s?0:2)),q(c,-d/2)],.012,3);b.pipe(P,[q(c,-d/2*(s?0:2)),q(a,-d/2)],.012,3)}
 // The sides, seen from outside.
 const G=paint('canvas',p.wall??0xe0e1da),list=[[f,u0,u1,0],[f.turned(u1,0,-d/2,PI/2),-d/2,d/2,1],[f.turned(cu,0,-d,PI),-W/2,W/2,2],[f.turned(u0,0,-d/2,-PI/2),-d/2,d/2,3]] as const
 for(const [F,a,c,i] of list){
  const kind=sides[i]??'w',end=along_?i%2===1:i%2===0,half=(c-a)/2,mid=(a+c)/2,crown=(x:number)=>v+h+(end&&!peaks?g((x-mid)/half):0)-.06
  if(kind==='w')curtain(k,F,a,c,v+.02,crown,.02,G,1.25)
  else{
   if(end&&!peaks&&p.gable!=='o'){const m=low?4:10;for(let j=0;j<m;j++){const x=a+(c-a)*j/m,y=a+(c-a)*(j+1)/m;b.leaf(p.gable==='g'?paint('glass',0x40545c):G,F.at(x,v+h-.05,.01),F.at(y,v+h-.05,.01),F.at(y,crown(y),.01),F.at(x,crown(x),.01),F.way(0,1))}
    b.bar(P,F.at(a,v+h-.1,.03),F.at(c,v+h-.1,.03),.10,.14,false)}
   if(kind==='g')front(k,F,a,c,v,v+h-.1,0)
   if(kind==='t'){const m=max(1,round((c-a)/bay));for(let j=0;j<=m;j++)for(const s of [-1,1] as const)if(!(j===0&&s<0||j===m&&s>0))tied(k,F,a+(c-a)*j/m+s*.07,v+.02,v+h-.1,.05,s,G)}
   valance(k,F,a,c,v+h+.02,.05,hem,A,bay/2)
  }
 }
 return top
}
// A front of glass in aluminium: panes of a metre and a quarter, every fifth a door.
export function front(k:Work,f:Face,a:number,c:number,v0:number,v1:number,o:number,frame=alu(),closed=true){
 // Without `closed` the bars alone: clear glass for them is in panes.ts.
 const {b,low}=k,n=max(1,round((c-a)/1.25)),glass=paint('glass',0x3f525b)
 for(let i=0;i<n;i++){const x=a+(c-a)*i/n,y=a+(c-a)*(i+1)/n,t=.75+.5*lot([x+f.x,f.z,v0]);if(closed)tinted(k,grey(t),()=>f.sheet(glass,x,v0+.05,y,v1,o));f.box(frame,x-.035,x+.035,v0,v1,o-.03,o+.045,'kbt');if(!low){f.box(frame,x,y,v0+(v1-v0)*.72,v0+(v1-v0)*.72+.05,o-.01,o+.035,'klr');if(i%5===2)b.pipe(paint('zinc',0xaab0b2),[f.at(y-.12,v0+.8,o+.08),f.at(y-.12,v0+1.3,o+.08)],.014,4)}}
 f.box(frame,c-.035,c+.035,v0,v1,o-.03,o+.045,'kbt');f.box(frame,a,c,v0,v0+.10,o-.03,o+.05,'kb');f.box(frame,a,c,v1-.09,v1,o-.03,o+.05,'k')
}

// ---------------------------------------------------------------- decks and rails
export type Deck={u0:number,u1:number,d:number,v?:number,h:number,top?:Mat,
 // The cloth round its foot, and which sides it hangs on (f r k l). Elsewhere one sees the scaffold.
 skirt?:number,sides?:string,legs?:boolean,o?:number}
export function deck(k:Work,f:Face,p:Deck){
 const {u0,u1,d,v=0,h,o=0}=p,T_=p.top??paint('fibre',0x6b655c),{b,low}=k,tube=paint('zinc',0xa4a9aa),cu=(u0+u1)/2,W=u1-u0
 f.box(T_,u0,u1,v+h-.09,v+h,o-d,o,'')
 f.box(paint('zinc',0xb4b8b9),u0-.03,u1+.03,v+h-.20,v+h-.09,o-d-.02,o+.02,'t')
 const sides=p.sides??'frkl'
 if(p.skirt!==undefined)for(const [c,F,a,e] of [['f',f.turned(cu,0,o,0),-W/2,W/2],['r',f.turned(u1,0,o-d/2,PI/2),-d/2,d/2],['k',f.turned(cu,0,o-d,PI),-W/2,W/2],['l',f.turned(u0,0,o-d/2,-PI/2),-d/2,d/2]] as const)if(sides.includes(c))curtain(k,F,a,e,v+.03,v+h-.1,.045,paint('canvas',p.skirt),1.6)
 if(p.legs!==false&&h>.5){const nu=max(1,round(W/2.5)),no=max(1,round(d/2.5));for(let i=0;i<=nu;i++)for(let j=0;j<=no;j++){const u=u0+.1+(W-.2)*i/nu,z=o-.1-(d-.2)*j/no;if(!low||(i+j)%2===0)b.pipe(tube,[f.at(u,v,z),f.at(u,v+h-.15,z)],.026,low?3:5)
  if(!low&&h>1.6&&i<nu&&(i+j)%2===0)b.pipe(tube,[f.at(u,v+.15,z),f.at(u+(W-.2)/nu,v+h-.3,z)],.022,3)}}
}
// White rail with crossed laths, as hired decks have it round their edge.
export function lattice(k:Work,f:Face,u0:number,u1:number,v:number,o:number,h=1.02,m=white(),pitch=1.55){
 const {b,low}=k,n=max(1,round((u1-u0)/pitch)),w=(u1-u0)/n,L=(a:number,y0:number,c:number,y1:number,t=.028)=>{const x=c-a,y=y1-y0,l=hypot(x,y),p=-y/l*t/2,q=x/l*t/2;b.leaf(m,f.at(a+p,y0+q,o),f.at(a-p,y0-q,o),f.at(c-p,y1-q,o),f.at(c+p,y1+q,o))}
 for(let i=0;i<=n;i++){const u=u0+i*w;f.box(m,u-.035,u+.035,v,v+h+.05,o-.035,o+.035,'b')}
 f.box(m,u0,u1,v+h-.03,v+h+.03,o-.04,o+.04,'lr');f.box(m,u0,u1,v+.10,v+.15,o-.022,o+.022,'lr')
 const lo=v+.15,hi=v+h-.03,c=(lo+hi)/2
 for(let i=0;i<n;i++){const a=u0+i*w+.035,e=u0+(i+1)*w-.035,q=(a+e)/2,s=(e-a)*.24,t=(hi-lo)*.24
  if(low){L(a,lo,e,hi,.05);L(a,hi,e,lo,.05);continue}
  // A frame in the middle of each length, and laths from its corners to those of the length.
  for(const x of [-1,1]){L(q+x*s,c-t,q+x*s,c+t);L(q-s,c+x*t,q+s,c+x*t);for(const y of [-1,1])L(q+x*s,c+y*t,x<0?a:e,y<0?lo:hi)}
  L(q-s,c-t,q+s,c+t,.022);L(q-s,c+t,q+s,c-t,.022);L(q,c+t,q,hi);L(q,lo,q,c-t);L(a,c,q-s,c);L(q+s,c,e,c)}
}
// White pickets whose heads run in a shallow bow from post to post.
export function pickets(k:Work,f:Face,u0:number,u1:number,v:number,o:number,h=1.0,m=white(),pitch=2.0){
 const {b,low}=k,n=max(1,round((u1-u0)/pitch)),w=(u1-u0)/n,rise=.10,top=(t:number)=>v+h-rise*sin(PI*t)
 for(let i=0;i<n;i++){const a=u0+i*w;f.box(m,a-.04,a+.04,v,v+h+.08,o-.04,o+.04,'b');f.box(m,a,a+w,v+.12,v+.17,o-.02,o+.02,'lr')
  const c=low?2:6;for(let j=0;j<c;j++)b.bar(m,f.at(a+w*j/c,top(j/c),o),f.at(a+w*(j+1)/c,top((j+1)/c),o),.05,.045,false)
  const s=low?5:16;for(let j=1;j<s;j++){const u=a+w*j/s;b.leaf(m,f.at(u-.017,v+.17,o),f.at(u+.017,v+.17,o),f.at(u+.017,top(j/s)-.02,o),f.at(u-.017,top(j/s)-.02,o))}}
 f.box(m,u1-.04,u1+.04,v,v+h+.08,o-.04,o+.04,'b')
}
// A mill-finish handrail with a knee rail: along a stair, a camera deck, the back of a stand.
export function handrail(k:Work,pts:readonly P3[],h=1.05,m=paint('zinc',0xb9bec0),every=1.8,rails:readonly number[]=[1,.52]){
 const {b,low}=k
 for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],l=hypot(q[0]-p[0],q[2]-p[2]),n=max(1,round(l/every)),at=(t:number,y:number):P3=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+y,p[2]+(q[2]-p[2])*t]
  for(let j=i>1?1:0;j<=n;j++)b.pipe(m,[at(j/n,0),at(j/n,h)],.022,low?3:5);for(const r of rails)b.pipe(m,[at(0,h*r),at(1,h*r)],.022,low?3:5)}
}
// Steps of a scaffold stair, with a rail on both sides: foot and head of its middle line.
export function stairs(k:Work,a:P3,c:P3,w:number,tread:Mat,riser?:Mat){
 const {b,low}=k,dx=c[0]-a[0],dz=c[2]-a[2],l=hypot(dx,dz),H=c[1]-a[1],n=max(2,round(H/.175)),x=-dz/l*w/2,z=dx/l*w/2
 for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,y=a[1]+H*(i+1)/n,p=(t:number,s:number,Y:number):P3=>[a[0]+dx*t+s*x,Y,a[2]+dz*t+s*z];b.quad(tread,p(t0,-1,y),p(t0,1,y),p(t1,1,y),p(t1,-1,y));b.quad(riser??tread,p(t0,-1,y-H/n),p(t0,1,y-H/n),p(t0,1,y),p(t0,-1,y))}
 for(const s of [-1,1]){const p=(q:P3):P3=>[q[0]+s*x,q[1],q[2]+s*z];b.bar(paint('zinc',0xa9aeb0),p(a),p(c),.05,.22,false);if(!low||s>0)handrail(k,[p(a),p(c)],1.0)}
}

// ---------------------------------------------------------------- at table
export type Table={u:number,o:number,v?:number,w?:number,d?:number,yaw?:number,round?:boolean,cloth?:number,
 // How many sit at it, and on which sides: f k l r. The rest of the chairs stay empty.
 sit?:number,sides?:string,red?:number,seed?:number,chair?:Mat}
// A cloth to the floor, chairs, glasses, and those who have come to lunch.
export function table(k:Work,f:Face,p:Table){
 const {b,low}=k,{u,o,v=0,w=1.8,d=.8,yaw=0,cloth=0xf4f3ef,sides='fk',seed=1}=p,F=f.turned(u,v,o,yaw),C=paint('canvas',cloth),r=(i:number)=>lot([seed*7+u,o,i]),n=low?1:4,h=.75
 tinted(k,grey(.95+.05*r(1)),()=>{
  if(p.round){const R=w/2;b.turn(C,...flat(F.at(0,0,0)),[[R*1.08,F.y+.02],[R*1.01,F.y+h-.02],[R,F.y+h],[0,F.y+h+.002]],low?8:16)}
  else{F.box(C,-w/2,w/2,h-.005,h,-d/2,d/2,'kflrb')
   for(const [G,a] of [[F.turned(0,0,d/2,0),w],[F.turned(0,0,-d/2,PI),w],[F.turned(w/2,0,0,PI/2),d],[F.turned(-w/2,0,0,-PI/2),d]] as const)for(let i=0;i<n;i++){const x=-a/2+a*i/n,y=-a/2+a*(i+1)/n,q=(j:number)=>.03+.035*(j%2);b.quad(C,G.at(x*1.02,.02,q(i)),G.at(y*1.02,.02,q(i+1)),G.at(y,h,0),G.at(x,h,0),G.way(0,1))}}
 })
 // What stands on it.
 if(!low){
  const glass=paint('glass',0x9fb0b4),red=paint('canvas',p.red??0xa3141f),leaf=paint('canvas',0x35502c)
  const [x,y,z]=F.at(.12*(r(2)-.5),h,.1*(r(3)-.5));b.turn(paint('render',0xf6f5f1),x,z,[[.06,y],[.075,y+.12]],6);b.turn(leaf,x,z,[[.05,y+.11],[.13,y+.17],[.12,y+.22],[0,y+.25]],7)
  if(k.low)b.turn(red,x,z,[[.13,y+.17],[.16,y+.24],[.09,y+.31],[0,y+.33]],7)
  // Nine heads, no two at one height, each with its own light.
  else for(let i=0;i<9;i++){const a=i*2.4+6*r(4),q=i?.075+.05*r(20+i):0,e=y+.30-1.9*q*q*3-.02*r(30+i),w=.040+.014*r(40+i);tinted(k,grey(.72+.36*r(50+i)),()=>b.turn(red,x+q*sin(a),z+q*cos(a),[[w*.72,e-.035],[w,e],[w*.62,e+.024],[0,e+.018]],6))}
  for(let i=0;i<5;i++){const a=F.at((r(i+10)-.5)*w*.86,h,(r(i+20)-.5)*d*.7),t=i===0&&r(5)<.55;b.turn(t?paint('glass',0x2d4a2e):glass,a[0],a[2],t?[[.038,a[1]],[.038,a[1]+.2],[.014,a[1]+.25],[.014,a[1]+.31]]:[[.03,a[1]],[.006,a[1]+.02],[.006,a[1]+.09],[.036,a[1]+.13],[.030,a[1]+.20]],t?6:5)}
 }
 let left=p.sit??4;const spots:[number,number,number][]=[]
 const per=max(1,round(w/.62))
 for(const c of sides)if(c==='f'||c==='k')for(let i=0;i<per;i++)spots.push([-w/2+w*(i+.5)/per,(c==='f'?1:-1)*(d/2+.36),c==='f'?PI:0]);else spots.push([(c==='r'?1:-1)*(w/2+.36),0,c==='r'?-PI/2:PI/2])
 // They do not fill it from one end.
 const order=spots.map((s,i)=>[r(i+30),s] as const).sort((a,c)=>a[0]-c[0])
 for(const [e,[x,z,turn]] of order){
  const sits=left-->0,t=turn+(e-.5)*(sits?.25:.7),away=sits?0:.12*r(41+x),q=F.at(x,0,z+(z>0?away:-away)),K=f.yaw+yaw+t
  chair(k,q[0],q[1],q[2],K,p.chair)
  if(sits)k.person(q[0],q[1]+.02,q[2],true,K,'loge')
 }
}
// A white folding chair, looking along its yaw.
export function chair(k:Work,x:number,y:number,z:number,yaw:number,m:Mat=white()){
 const {b,low}=k,c=cos(yaw),s=sin(yaw),P=(u:number,v:number,o:number):P3=>[x+c*u+s*o,y+v,z-s*u+c*o]
 b.quad(m,P(-.2,.45,.2),P(.2,.45,.2),P(.2,.45,-.2),P(-.2,.45,-.2));b.leaf(m,P(-.19,.62,-.24),P(.19,.62,-.24),P(.19,.88,-.28),P(-.19,.88,-.28))
 if(low)return
 b.quad(m,P(-.2,.41,.2),P(.2,.41,.2),P(.2,.45,.2),P(-.2,.45,.2))
 for(const u of [-.2,.2]){b.bar(m,P(u,0,.22),P(u,.9,-.28),.03,.03,false);b.bar(m,P(u,0,-.26),P(u,.46,.18),.03,.03,false)}
}
// Rows of tables along a front, and people who stand between them. `full`: how many of the chairs are taken.
export function dining(k:Work,f:Face,o:{u0:number,u1:number,o0:number,o1:number,v?:number,rows?:number,gap?:number,w?:number,full?:number,seed:number,stand?:number,round?:boolean,cloth?:number,red?:number,sides?:string,waiters?:number}){
 const {u0,u1,o0,o1,v=0,w=1.8,gap=1.15,full=.7,seed}=o,rows=o.rows??max(1,floor((o0-o1)/(o.round?2.7:2.1))),r=(i:number,j=0)=>lot([seed,i,j]),turn=k.low?w+gap*2.2:w+gap
 for(let j=0;j<rows;j++){const z=o0-(o0-o1)*(j+.5)/rows;let i=0;for(let u=u0+w/2+.2+.5*r(j,8);u<u1-w/2;u+=turn){i++;if(r(i,j)<.05)continue
  table(k,f,{u:u+.25*(r(i,j+20)-.5),o:z+.22*(r(i,j+30)-.5),v,w,d:o.round?w:.8,yaw:(r(i,j+40)-.5)*.12,round:o.round,cloth:o.cloth,red:o.red,sides:o.sides??(o.round?'fklr':'fk'),sit:round((o.sides?.length??2)*(w/.62)*full*(.55+.8*r(i,j+50))),seed:seed+j*31+i})}}
 const n=round((o.stand??.12)*(u1-u0)*(o0-o1)*(k.low?.5:1));for(let i=0;i<n;i++)k.person(...f.at(u0+.4+(u1-u0-.8)*r(i,61),v,o1+(o0-o1)*r(i,62)),false,f.yaw+(r(i,63)<.55?(r(i,64)-.5):r(i,64)*6.3),'loge')
 for(let i=0;i<(o.waiters??0);i++)k.person(...f.at(u0+(u1-u0)*(i+.3+.4*r(i,71))/(o.waiters??1),v,o1+(o0-o1)*r(i,72)),false,f.yaw+r(i,73)*6.3,'waiter')
}
// A parasol with its base. The cloth is drawn tight over eight ribs: between two of them its edge runs in and hangs a little, a
// narrow border below it. It stands in a sleeve with some play, so none is quite upright. `sides` 4 makes a square one, turned
// by `yaw`; `cap` is the colour of a second cloth over the top, cut in lobes.
export function parasol(k:Work,x:number,y:number,z:number,R:number,h:number,cloth=0xf3f2ec,seed=1,o:{sides?:number,yaw?:number,cap?:number}={}){
 const {b,low}=k,C=paint('canvas',cloth),D=paint('canvas',cloth===0xf3f2ec?0xd9d6cc:cloth),n=o.sides??8,a0=o.yaw===undefined?lot([seed,x,z])*2:o.yaw+PI/n,rib=paint('timber',cloth===0xf3f2ec?0xcbbd9f:0x3a3b3d),lean=.02+.05*lot([seed,z,x]),to=6.3*lot([z,seed,x]),lx=lean*sin(to),lz=lean*cos(to)
 // t runs down a rib, u from one rib to the next.
 const on=(i:number,t:number,u:number,drop=0):P3=>{const a=a0+(i+u)*2*PI/n,c=1/max(.92,cos((u-.5)*2*PI/n)/cos(PI/n)),f=4*u*(1-u),r=R*t*(1-.035*f*t)*c*(1-.02*f),Y=h-.60*t**1.22-.05*f*sin(2.4*t)*R*.5-drop,X=r*sin(a),Z=r*cos(a);return [x+X+lx*Y,y+Y-lx*X-lz*Z,z+Z+lz*Y]}
 b.pipe(paint('timber',cloth===0xf3f2ec?0xd8cbb0:0x55575a),[[x,y,z],[x+lx*(h+.1),y+h+.1,z+lz*(h+.1)]],.024,low?4:7);b.slab(paint('concrete',0x8c8a84),x,y+.05,z,.6,.1,.6,'b')
 // The weave runs across a panel, from rib to rib, and the light over it without an edge.
 const U=low?1:4,V=low?1:4,to_=(p:P3,q:P3):P3=>{const d:P3=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=hypot(...d)||1;return [d[0]/l,d[1]/l,d[2]/l]},out=(i:number,t:number,u:number):P3=>{const T_=max(t,.12),a=to_(on(i,T_-.05,u),on(i,T_+.05,u)),c=to_(on(i,T_,max(0,u-.05)),on(i,T_,min(1,u+.05)));return [a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]]},neg=(p:P3):P3=>[-p[0],-p[1],-p[2]]
 for(let i=0;i<n;i++){const lay=to_(on(i,1,0),on(i,1,1));tinted(k,grey(.93+.07*lot([seed,i,x])),()=>{for(let p=0;p<U;p++){const u0=p/U,u1=(p+1)/U;for(let q=0;q<V;q++){const t0=q/V,t1=(q+1)/V,c=[[t0,u0],[t1,u0],[t1,u1],[t0,u1]] as const,P=c.map(([t,u])=>on(i,t,u)),N=c.map(([t,u])=>out(i,t,u))
   for(const [e,f,g] of q?[[0,1,2],[0,2,3]]:[[0,1,2]]){b.tri(C,P[e],P[f],P[g],lay,N[e],N[f],N[g]);if(!low)b.tri(D,P[e],P[g],P[f],lay,neg(N[e]),neg(N[g]),neg(N[f]))}}
   const d=.085+.012*sin(i*2.1+seed);b.leaf(C,on(i,1,u0,d-(p?0:.02)),on(i,1,u1,d-(p===U-1?.02:0)),on(i,1,u1),on(i,1,u0))}})
  if(!low){b.bar(rib,on(i,.02,0,.03),on(i,.5,0,.035),.014,.014,false);b.bar(rib,on(i,.5,0,.035),on(i,.99,0,.02),.014,.014,false);b.bar(rib,[x+lx*(h-.75),y+h-.75,z+lz*(h-.75)],on(i,.52,0,.03),.012,.012,false)}}
 if(o.cap!==undefined){const m=paint('canvas',o.cap),e=low?2:4,lobe=(q:number)=>.25+.09*sin(PI*q)**.7;for(let i=0;i<n;i++)for(let j=0;j<e;j++){const p=on(i,lobe(j/e),j/e,-.022),q=on(i,lobe((j+1)/e),(j+1)/e,-.022);b.tri(m,on(i,.01,.5,-.03),p,q);b.leaf(m,on(i,lobe(j/e),j/e,-.002),on(i,lobe((j+1)/e),(j+1)/e,-.002),q,p)}}
}

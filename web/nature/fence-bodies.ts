// The bodies of the cross-country fences. A rider looks at the fence longer than at anything else in the country,
// so it is the thing itself: a stack of cordwood, casks in their cradle, a boat keel up, a table laid for lunch.
// Every body fills the same height, spread and width with a front that can be read and a clear top edge.
// Which one stands where: web/nature/fence-list.ts.
import * as T from 'three'
import {L,type C,type P} from '../wild-houses'
import {H} from './crafted'
import {bump,type Bench} from './fence-bench'
const {sin,cos,PI,abs,hypot,sqrt}=Math,V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
export type Body=(b:Bench)=>void
const mix=(a:C,b:C,t:number):C=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],dim=(c:C,k:number):C=>[c[0]*k,c[1]*k,c[2]*k]
const oak:C=[.235,.140,.072],old:C=[.235,.205,.165],hemp:C=[.42,.32,.18],rust:C=[.10,.048,.026],straw:C=[.52,.395,.175],lime:C=[.62,.59,.52]
// Straight pieces along the front, so many of about that length.
const along=(b:Bench,size:number,f:(x:number,i:number,n:number,s:number)=>void,over=0)=>{const n=Math.max(1,Math.round((2*b.w+2*over)/size)),s=(2*b.w+2*over)/n;for(let i=0;i<n;i++)f(-b.w-over+s*(i+.5),i,n,s)}
const rope=(b:Bench,p:readonly P[],t:number,c:C=hemp)=>{for(let i=1;i<p.length;i++)b.k.beam(p[i-1],p[i],t,L.plain,c)}

// —— Timber ——
// Round logs, one bedded into the other: the honest fence.
export const logs=(birch=false):Body=>b=>{
 const {w,l,h,r,top,low0,parts,at}=b,n=Math.max(2,Math.round((top-low0)/.32)),s=(top-low0)/n,big=s/2,put=()=>{for(let i=0;i<n;i++){
  const y=low0+big+i*s,flip=r()<.5?1:-1,over=()=>.02+.09*r()
  b.log(birch?parts.slab:parts.bark,V(-(w+over())*flip,y,-l/2+.008*(r()-.5)),V((w+over())*flip,y,-l/2+.008*(r()-.5)),Math.min(big*1.045,l*.5),.045,.98,.96+.22*r(),i===n-1?.004:.007,true,birch)
 }}
 if(birch)b.stained(parts.slab,[1.02,.98,.90],put);else put()
 for(const x of [-w+.26,w-.26,...(b.g.w>4?[0]:[])])for(const z of [.052,-l-.052])b.log(parts.bark,V(x,at(x,z)-.12,z),V(x+.02*(r()-.5),top-.14-.06*r(),z),.052,.07,.6,1.05,.006)
 void h
}
// Squared sleepers, two lengths to a course.
export const sleepers=(tint:C=[1,1,1]):Body=>b=>{
 const {w,l,r,top,low0,parts,at}=b,n=Math.max(3,Math.round((top-low0)/.25)),s=(top-low0)/n
 b.stained(parts.timber,tint,()=>{for(let i=0;i<n;i++){
  const y=low0+i*s,j=(i%2?.34:-.41)*w+.2*(r()-.5),last=i===n-1,d=last?0:.012*r()
  for(const [x0,x1] of [[-w-(last?.03:.01*r()),j-.004],[j+.004,w+(last?.03:.01*r())]])b.beam(x0,x1,y+.004,y+s-(last?0:.004),-l+d,-d,.78+.36*r())
 }
 for(const x of [-w+.24,-.36*w,.36*w,w-.24])for(const z of [.055,-l-.055])b.log(parts.timber,V(x,at(x,z)-.12,z),V(x+.015*(r()-.5),top-.10-.05*r(),z),.056,.05,1.05,.95,.004)})
}
// Firewood, sawn ends to the rider, between posts. Some pieces are split, some still round.
export const cordwood=(bark:C=[1,1,1],heart:C=[1,1,1]):Body=>b=>{
 const {w,l,r,low,parts,low0}=b,H=b.top-b.lid(),e=low?.105:.076,y0=low0+.02,ny=Math.max(2,Math.round((H-y0)/(1.78*e))),dy=(H-y0)/ny,nx=Math.round(2*(w-.08)/(2.02*e)),dx=2*(w-.08)/nx
 b.inside(low0,H,-.13)
 b.stained(parts.bark,bark,()=>b.stained(parts.ends,heart,()=>{for(let j=0;j<ny;j++)for(let i=0;i<nx-(j%2);i++){
  const x=-w+.08+dx*(i+.5+(j%2)*.5)+.012*(r()-.5),y=y0+dy*(j+.5)+.008*(r()-.5),z=.015+.065*(r()-.6),split=r()<.55,m=low?5:split?5:8,a0=r()*6.28,R=e*(split?1.12:.96)*(.9+.2*r()),light=.80+.42*r(),pick=Math.floor(r()*4),cu=.25+.5*(pick%2),cv=.25+.5*(pick>>1)
  // A split piece is a wedge of the round, so its rings start at one corner.
  const ring=Array.from({length:m},(_,q)=>{const a=a0+q/m*2*PI,R_=R*(split?(q===0?1.12:q===2||q===3?.92:1.0):1+.06*sin(3*a+i));return [R_*cos(a),R_*sin(a)] as const})
  const o=parts.ends,off=split?[.13*cos(a0),.13*sin(a0)]:[0,0],su=.21/e*(split?.62:1),n0=o.point(x,y,z,cu-off[0]*.8,cv-off[1]*.8,light)
  for(const [p,q] of ring)o.point(x+p,y+q,z-.004,cu-off[0]*.8+p*su,cv-off[1]*.8+q*su,light*.90)
  for(let q=0;q<m;q++)o.index.push(n0,n0+1+q,n0+1+(q+1)%m)
  const s=split&&r()<.6?parts.timber:parts.bark,U=r(),V_=r(),back=i===0||i===nx-1-(j%2)?-l+.05:-.13
  s.grid(1,m,(q,c)=>{const [p,v]=ring[c%m];return [x+p,y+v,q?back:z-.004,U+c/m*.5,V_+q*.2,light*(q?.32:.80)]})
 }}))
 // What holds it: two stakes at each end and one in the middle, and boards behind.
 for(const x of [-w+.03,w-.03])for(const z of [.10,-l-.03])b.log(parts.bark,V(x*1.01,low0-.1,z),V(x*1.02,b.top-.03-.05*r(),z),.050,.06,.6,1.05,.005)
 if(!low)for(let i=0,n=Math.max(2,Math.round((H-low0)/.24)),s=(H-low0)/n;i<n;i++)b.beam(-w+.02,w-.02,low0+i*s,low0+(i+1)*s-.012,-l+.01,-l+.05,.8+.3*r())
}
// Stakes side by side, driven in and sawn off level, with a rail bolted across. Round for a stockade, squared for
// a groyne that the tide has worked on for forty years.
export const piles=(square=false,weed=false,tint:C=[1,1,1]):Body=>b=>{
 const {w,l,r,low,parts,low0,top}=b,s=square?parts.timber:parts.bark,step=square?.23:.19
 b.stained(s,tint,()=>{
  for(const z of l>.5&&!low?[-.085,-l+.085]:[-.085])along(b,low?step*1.6:step,(x,i,n,d)=>{const lift=z<-.2?0:-.012*r(),y=top+lift-(b.brush?0:.055*(i%3===1?1:0));b.log(s,V(x+.012*(r()-.5),low0-.05,z+.02*(r()-.5)),V(x+.012*(r()-.5),y,z),d*.51,square?.01:.03,.8,.80+.40*r(),.005);void n})
  // The top edge: one long timber on them, worn round.
  if(!b.brush){const R=.085;b.log(parts.timber,V(-w-.06,top-R,-l/2),V(w+.07,top-R,-l/2),Math.min(R,l*.4),.02,1.05,1.15,.004)}
 })
 for(const y of [top*.66,...(square?[top*.30]:[])]){b.beam(-w-.05,w+.05,y-.075,y+.075,.0,.085,.95);if(!low)along(b,.62,x=>{b.disc([x,y,.092],'z',1,.024,6,L.plain,rust);b.disc([x,y,.094],'z',1,.013,6,L.plain,dim(rust,1.7))})}
 if(!b.deep)b.inside(low0,top-.1,-l+.02)
 else for(let i=0,n=4;i<n;i++)b.beam(-w,w,top-.07,top,-(i+1)*l/n+.005,-i*l/n,1.05)
 // Weed up to the line of the tide.
 if(weed)along(b,low?.5:.17,x=>{const y=b.at(x,.05)+.10+.28*r()*r(),q=.05+.05*r();b.k.tri([x-q,y+.06,.10],[x+q,y+.05,.10],[x+.03*(r()-.5),y-.16-.10*r(),.115],L.plain,[[.030,.045,.010],[.055,.060,.012],[.020,.030,.010]][Math.floor(r()*3)] as unknown as C)})
}
// Split rails of cedar, laid zigzag one over the other as settlers did without a single nail.
export const splitRails=(tint:C=[1,1,1]):Body=>b=>{
 const {w,l,r,low,parts,low0,top}=b,n=b.slim?1:3,q=.17,rows=Math.max(4,Math.round((top-low0)/q)),dy=(top-low0)/rows,d=Math.max(.09,l*.5-.08)
 b.stained(parts.timber,tint,()=>{for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
  const x0=-w+2*w*i/n-.14,x1=-w+2*w*(i+1)/n+.14,odd=(i+j)%2?1:-1,y=low0+dy*(j+.5),a=V(x0,y,-l/2+odd*d*.8),c=V(x1,y+.01*(r()-.5),-l/2-odd*d*.8);b.log(parts.timber,a,c,dy*.60,.12,1.05,.82+.42*r(),.016)
  if(!low&&r()<.5){const t=.2+.6*r();void t}
 }
 for(let i=0;i<=n;i++){const x=-w+2*w*i/n;for(const e of [-1,1])b.log(parts.bark,V(x+.03*e,low0-.05,-l/2+e*(d+.10)),V(x-.03*e,top-.05,-l/2+e*.09),.045,.1,.6,1.05,.008)}})
}
// One great trunk hung between trestles, daylight under it and a second one along the ground.
export const hung=(moss=.5):Body=>b=>{
 const {w,l,r,low,parts,top,at}=b,R=Math.min(.235,(l+.12)/2),z=-l/2
 b.log(parts.bark,V(-w-.42,top-R,z),V(w+.50,top-R*.97,z),R*.965,.05,.98,1.1,.007);knots(b,top-R,z,R,b.slim?2:5)
 const g=.145;b.log(parts.bark,V(-w-.10,Math.max(at(-w,.02),-.05)+g*.8,.0),V(w+.14,Math.max(at(w,.02),-.05)+g*.8,.0),g,.06,.98,.92,.012)
 if(!b.slim){b.log(parts.bark,V(-w-.05,top*.47,z-.02),V(w+.12,top*.45,z-.02),.115,.09,.9,.98,.012)}
 for(const x of [-w-.16,w+.18,...(b.g.w>4?[0]:[])]){for(const e of [-1,1])b.log(parts.timber,V(x+.05*e,low?-.1:at(x,z)-.12,z+e*(l*.5+.10)),V(x-.05*e,top-R*.65-(abs(x)<.2?.16:0),z-e*(abs(x)<.2?.03:R*.9)),.068,.05,1.05,1,.006)
  rope(b,[[x-.03,top-.02,z+R*.6],[x-.03,top-R,z+R*1.06],[x,top-R*2.0,z+R*.7]],.022)}
 if(moss>0)mossy(b,top-R,z,R*.99,moss)
 b.k.box(0,top*.24,-l-.06,2*w,.02,.02,L.plain,[.02,.016,.012])
}
// Stumps of boughs, sawn or torn, on the sides of a trunk and never on its top.
function knots(b:Bench,y:number,z:number,R:number,n:number){
 const {w,r,parts}=b;for(let i=0;i<n;i++){const x=(-1+2*(i+.2+.6*r())/n)*w,a=(-.35+1.0*r())*(r()<.7?1:-1),s=r()<.7?1:-1,long=R*(1.10+.25*r()),up=sin(a*.5)*.55,p=V(x+.10*(r()-.5),y+R*up*.6,z+s*R*.72),q=V(x+.22*(r()-.5),Math.min(y+R*.80,y+R*up+.05),z+s*long);b.log(parts.bark,p,q,.050+.03*r(),.25,.5,1,.004)}
}
// Moss on a trunk: cushions on its shoulders, away from where he jumps.
function mossy(b:Bench,y:number,z:number,R:number,amount:number){
 const {w,r,low}=b;for(let i=0,n=Math.round((low?5:16)*amount*(b.slim?.4:1));i<n;i++){const e=r()<.5?-1:1,x=e*w*(1-.62*r()*r()),a=(.15+.85*r())*(r()<.6?1:-1),s=.09+.13*r()
  b.patch(low?3:6,low?2:4,(u,v)=>{const U=2*u-1,W=2*v-1,k=Math.max(0,1-(U*U+W*W)*.62),t=a+W*s/R*.9;const q=R*(.985+.060*k*k);return [x+U*s*1.7,y+q*cos(t),z+q*sin(t)]},L.bloom,(u,v)=>dim([.080,.110,.022],.7+.7*r()*(1-abs(u-.5)-abs(v-.5)*.3)),s*3.4,s*2,[0,cos(a),sin(a)])}
}
// A giant that the storm put here, with its root plate standing beside the flag.
export const fallen=(moss=1,roots=true):Body=>b=>{
 const {w,l,r,low,parts,top,low0}=b,R=Math.min(.31,(l+.22)/2),z=-l/2,y=top-R
 b.log(parts.bark,V(-w-.55,y,z),V(w+1.15,y-.03,z),R*.97,.10,.98,1.08,.010,!0);knots(b,y,z,R,b.slim?3:9);mossy(b,y,z,R,moss)
 // It lies on its own broken boughs.
 const g=(y-R-low0)/2;for(const e of [-1,1])b.log(parts.bark,V(-w-.2,low0+g,z+e*l*.42),V(w+.35,low0+g*.92,z+e*l*.40),g*1.02,.08,.98,.86,.02)
 if(!b.slim)for(const x of [-w*.62,w*.10,w*.70])b.log(parts.bark,V(x,low0,z+l*.75),V(x+.3*(r()-.5),y-R*.55,z+R*.55),.07,.2,.6,.9,.01)
 if(roots){const X=-w-.62,n=low?7:15,o=b.k
  // The plate: earth and stones held in a net of roots.
  b.patch(low?8:18,low?2:5,(u,v)=>{const a=u*2*PI,q=v*(.50+.17*sin(a*3+1)+.09*sin(a*7));return [X-.10-.13*(1-v)+.05*sin(a*5+v*9),y+.03+q*cos(a)*.86,z+q*sin(a)*1.12]},L.thatch,(u,v)=>dim([.085,.050,.028],.65+.6*r()+.2*v*u),3,1,[-1,0,0])
  b.patch(low?8:18,2,(u,v)=>{const a=u*2*PI,q=(.50+.17*sin(a*3+1)+.09*sin(a*7))*(1-.35*v);return [X-.10+.30*v+.05*sin(a*5+9)*(1-v),y+.03+q*cos(a)*.86,z+q*sin(a)*1.12]},L.thatch,[.075,.046,.026],3,.4,[.2,.6,.4])
  for(let i=0;i<n;i++){const a=i/n*2*PI+.3*r(),q=.42+.13*r(),e=.30+.28*r(),p=V(X-.02,y+q*cos(a)*.8,z+q*sin(a)),t=V(X-.14-.30*r(),y+(q+e)*cos(a)*.80,z+(q+e)*sin(a));if(t.y<low0)t.y=low0+.05;if(t.y>top+.30)t.y=top+.30;b.log(parts.bark,p,t,.032+.03*r(),.7,.5,.72,.03,false)};void o}
}
// Half-round poles, birch or lodgepole, over an arch from front to back.
const arch=(b:Bench)=>{const {l,top,low0}=b,R=l/2+.10,rise=Math.min(top-low0-.12,Math.max(.42,l*.62));return {R,rise,y0:top-rise,at:(t:number):readonly [number,number]=>[top-rise+rise*Math.max(0,sin(t))**.78,-l/2+R*cos(t)]}}
export const rollTop=(cover:'birch'|'poles'|'thatch'|'turf',tint:C=[1,1,1]):Body=>b=>{
 const {w,l,r,low,parts,top,low0}=b,o=arch(b),n=low?6:b.deep?14:10
 // The foot: upright boards front and back.
 const foot=o.y0-low0;if(foot>.04)for(const z of [o.R-l/2-.05,-l/2-o.R+.05]){const m=Math.max(1,Math.round(foot/.22));for(let i=0;i<m;i++)b.beam(-w-.02,w+.02,low0+foot*i/m,low0+foot*(i+1)/m-.004,z-.05,z+.05,.85+.25*r())}
 if(cover==='birch'||cover==='poles'){
  const s=cover==='birch'?parts.slab:parts.bark;b.stained(s,cover==='birch'?[1.02,.98,.90]:tint,()=>{for(let i=0;i<=n;i++){const t=PI*(i/n),[y,z]=o.at(t),[ya,za]=o.at(t+.02),q=PI*hypot(o.R,o.rise)*.72/n*.60,k=hypot(ya-y,za-z)||1;b.log(s,V(-w-.03-.05*r(),y+(za-z)/k*q*.0-q*sin(t),z-q*cos(t)*.8),V(w+.03+.05*r(),y-q*sin(t),z-q*cos(t)*.8),q,.04,.98,.92+.26*r(),.005,true,cover==='birch')}})
 }else{
  const reed=cover==='thatch',t0:C=reed?mix([.30,.245,.150],tint,.0):[.085,.125,.030],nu=low?10:b.slim?16:40,nv=low?7:14
  b.patch(nu,nv,(u,v)=>{const t=PI*v,[y,z]=o.at(t),x=(2*u-1)*(w+.03),k=(reed?.030:.022)*bump(4.1,x*1.9,v*5)*(1-.75*sin(t)**6),e=(y-low0)/(top-low0);return [x,Math.min(top,y+k*.4),z+k*cos(t)+0*e]},reed?L.thatch:L.hedge,(u,v)=>dim(t0,(.86+.28*r())*(v<.08||v>.92?.72:1)),2*w,l+2*o.rise,[0,1,.2])
  for(const e of [-1,1]){const N=low?6:12;for(let i=0;i<N;i++){const [ya,za]=o.at(PI*i/N),[yb,zb]=o.at(PI*(i+1)/N),x=e*(w+.03);b.k.tri([x,o.y0-.05,-l/2],[x,ya,za],[x,yb,zb],reed?L.thatch:L.boards,reed?dim(t0,.6):old,[0,0],[.3,.3],[.6,0])}}
  // Hazel spars and tarred cord hold the reed.
  if(reed)for(const t of [.16,.30,.46,.70,.86]){const [y,z]=o.at(PI*t),q=.022;b.log(parts.bark,V(-w,y-(t>.4&&t<.6?q*1.2:0),z+q*.5*cos(PI*t)),V(w,y-(t>.4&&t<.6?q*1.2:0),z+q*.5*cos(PI*t)),q,.1,.5,.95,.008);if(!low&&t<.5)along(b,.44,x=>{const p:P=[x,y+.03,z+.035];b.k.box(...p,.03,.05,.03,L.plain,[.05,.038,.026])})}
  else{b.log(parts.bark,V(-w-.05,o.y0+.03,o.R-l/2+.01),V(w+.05,o.y0+.03,o.R-l/2+.01),.055,.05,.8,1.05,.006)}
 }
}
// Hazel woven round stakes, as shepherds make their hurdles.
export const hurdle=(tint:C=[.30,.205,.115]):Body=>b=>{
 const {w,l,r,low,parts,top,low0}=b,y1=top-(b.brush?.02:.13),wave=(x:number)=>.028*sin(x/.46*PI*2)
 for(const [z,s] of [[-.05,1],[-l+.05,-1]] as const){
  b.patch(low?16:Math.round(w*22),low?2:7,(u,v)=>{const x=(2*u-1)*w;return [x,low0+(y1-low0)*v,z+wave(x)*(1-.3*v)+.010*bump(z,x,v*4)]},L.wicker,(u,v)=>dim(tint,(.78+.45*r())*(.68+.36*v)),2*w,y1-low0,[0,0,s])
  along(b,low?.92:.46,x=>b.log(parts.bark,V(x,low0-.1,z+.02*s),V(x+.02*(r()-.5),y1+.05-.03*r(),z+.02*s),.028,.2,.5,1.05,.006),0)
 }
 if(b.brush)return
 for(const z of b.deep?[-.12,-l*.5,-l+.12]:[-l/2])b.log(parts.bark,V(-w-.12,top-.09,z),V(w+.15,top-.09,z),.088,.06,.98,1.08,.006)
}
// Culms side by side between split ones, tied with black cord.
export const bamboo=(tint:C=[.40,.345,.135]):Body=>b=>{
 const {w,l,r,low,top,low0}=b,R=low?.062:.040,y1=top-(b.brush?0:.085)
 for(const [z,s] of [[-.04,1],[-l+.04,-1]] as const)along(b,2.02*R,x=>{const c=mix(tint,[.235,.255,.075],r()*.75),q=dim(c,.82+.38*r()),o=r(),Y=y1-.02*r(),H=Y-low0,rows=low||s<0?[[R,0],[R*.96,H]]:[0,.36,.70,1].flatMap((t,i,a)=>{const y=(t+(i&&i<a.length-1?.12*(o-.5):0))*H;return i&&i<a.length-1?[[R*.96,y-.012],[R*1.10,y],[R*.96,y+.012]]:[[R*.97,y]]})
  b.turned([x,low0,z],'y',rows as [number,number][],low||s<0?3:5,L.plain,(sy:number)=>dim(q,sy<.25?.62+1.5*sy:1),s>0?[-PI*.5,PI*.5]:[PI*.5,PI*1.5])})
 b.inside(low0,y1,-.06);const tie:C=[.022,.018,.016],B=dim(tint,1.12)
 for(const y of [y1*.18,y1*.54,y1*.88])for(const [z,s] of [[.0,1],[-l,-1]] as const){b.turned([-w-.04,y,z],'x',[[.040,0],[.040,2*w+.08]],low?4:8,L.plain,B,s>0?[0,PI]:[PI,2*PI]);if(!low&&s>0)along(b,.42,x=>{b.k.box(x,y,z+.006,.022,.094,.075,L.plain,tie);b.k.beam([x,y-.02,z+.05],[x+.05,y-.10,z+.055],.010,L.plain,tie);b.k.beam([x,y-.02,z+.05],[x-.035,y-.115,z+.055],.010,L.plain,tie)})}
 if(b.brush)return
 // A roll of whole culms along the top: a round edge that shows.
 const z=-l/2,Q=Math.min(.075,l*.2);for(const [dy,dz] of l<.8?[[0,0],[-.035,Q*1.55],[-.035,-Q*1.55]]:[[0,0],[0,Q*2],[0,-Q*2],[0,Q*4],[0,-Q*4]])b.turned([-w-.07,top-Q+dy,z+dz],'x',[[Q*.98,0],[Q,.7],[Q*1.05,.72],[Q,.74],[Q,1.9],[Q*1.05,1.92],[Q,1.94],[Q*.97,2*w+.14]].filter(o=>o[1]<=2*w+.14) as [number,number][],low?6:12,L.plain,dim(B,1.1))
}

// —— Stone ——
type Heights={data:Uint8ClampedArray,size:number}|undefined
let relief:()=>Heights=()=>undefined
export const reliefFrom=(f:()=>Heights)=>{relief=f}
// Dry stone under a coping of slabs set on edge or laid flat, with or without a rail for the horse.
export const stones=(tint:C=[1,1,1],rail=true):Body=>b=>{
 const {w,l,g,r,low,parts,low0,at}=b,R=rail&&!b.brush?Math.min(.075,l*.22):0,top=b.top-(R?2*R*.9:0),cope=.095,H=top-cope,tile=1.5,U=r(),V_=r(),a=low?26:b.slim?46:92,n=low?6:20,heights=relief()
 const lift=(u:number,v:number)=>{if(!heights)return 0;const {data,size}=heights,i=((Math.floor(u*size)%size)+size)%size,j=((Math.floor((1-v)*size)%size)+size)%size;return data[4*(j*size+i)+2]/255-.6}
 const wall=(p:(q:number)=>[number,number,number,number],m:number,length:number,shift:number)=>parts.stone.grid(n,m,(i,j)=>{
  const q=j/m,v=i/n,[x,z,nx,nz]=p(q),y=low0+(H-low0)*v,u=U+shift+q*length/tile,t=V_+y/tile
  const edge=Math.min(1,6*q*length)*Math.min(1,6*(1-q)*length),d=.042*lift(u,t)*edge-.022*v
  return [x+nx*d,y,z+nz*d,u,t,1.02*(.62+.38*Math.min(1,Math.max(0,(y-at(x,z)+.02)/.3))),1]
 })
 b.stained(parts.stone,tint,()=>{wall(q=>[-w+g.w*q,0,0,1],a,g.w,0);wall(q=>[w-g.w*q,-l,0,-1],low?a:a>>2,g.w,.4);wall(q=>[w,-l*q,1,0],low?2:7,l,.2);wall(q=>[-w,-l+l*q,-1,0],low?2:7,l,.7)})
 b.stained(parts.slab,tint,()=>{for(let x=-w;x<w-.02;){let s=.22+.34*r();if(w-x-s<.2)s=w-x
  b.stone(parts.slab,x+s/2,top-cope/2+.006*(r()-.5)-.004,-l/2,s/2-.004,cope/2+.006,l/2+.012-.02*r(),.03*(r()-.5),.66+.32*r(),low?9:8);x+=s}})
 if(R){b.log(parts.bark,V(-w-.10,b.top-R,-l/2),V(w+.13,b.top-R*.98,-l/2),R*.985,.03,.8,1.12,.004);for(const x of b.slim?[-w*.6,w*.6]:[-w*.8,-w*.27,w*.27,w*.8])rope(b,[[x,b.top-R*.5,-l/2+R],[x,top-.02,-l/2+R*1.3],[x,top-cope-.03,.014]],.012,[.10,.085,.07])}
}
// A plastered wall under pantiles, as every vineyard has one.
export const tiled=(wash:C=[.56,.34,.19],tile:C=[.44,.19,.095]):Body=>b=>{
 const {w,l,r,low,top,low0}=b,h=.16,e=.09,H=top-h,z0=.0,z1=-l
 b.patch(low?6:24,low?2:6,(u,v)=>{const x=(2*u-1)*w;return [x,low0+(H-low0)*v,z0+.012*bump(2,x*1.3,v*3)-.02*v]},L.stucco,(u,v)=>dim(wash,(.86+.24*r())*(v<.2?.74:1)),2*w,H-low0);b.patch(4,1,(u,v)=>[(2*u-1)*w,low0+(H-low0)*v,z1],L.stucco,wash,2*w,H-low0,[0,0,-1])
 for(const s of [-1,1])b.k.box(s*(w-.13),(low0+H)/2+.02,-l/2,.30,H-low0+.04,l+.07,L.rubble,[.44,.34,.23])
 // Where the plaster has come off, the tufa shows.
 for(let i=0,n=b.slim?1:4;i<n;i++){const x=(-.8+1.6*(i+r())/n)*w,y=low0+.18+(H-low0-.3)*r(),s=.12+.16*r(),m=low?6:11;for(let q=0;q<m;q++){const p=(k:number):P=>{const a=k%m/m*2*PI,R=s*(.8+.35*sin(a*3+i)+.15*sin(a*5+2*i));return [x+R*1.5*cos(a),Math.max(low0,y+R*.8*sin(a)),.022]};b.k.tri([x,y,.022],p(q),p(q+1),L.rubble,[.40,.30,.20],[0,0],[p(q)[0]-x,p(q)[1]-y],[p(q+1)[0]-x,p(q+1)[1]-y])}}
 // Under tiles and over tiles, a ridge of half-round ones in mortar.
 const n=Math.round(2*w/(low?.34:.20)),d=(2*w+.10)/n
 for(const s of [1,-1])for(let i=0;i<n;i++){const x=-w-.05+d*(i+.5),c=dim(tile,.72+.55*r()),R=d*.46,m=low?3:6
  const ra=l/2+e;b.patch(m,1,(u,v)=>{const a=PI*u;return [x-R*cos(a),H+.012+R*.62*sin(a)+(h-.075)*v,-l/2+s*(ra*(1-v)+.03*v)]},L.stucco,c,.2,ra,[0,1,s*.4])}
 b.patch(1,1,(u,v)=>[(2*u-1)*(w+.05),H+.004,-l/2+(1-2*v)*(l/2+.06)],L.stucco,dim(tile,.5),1,1,[0,1,0])
 along(b,low?.9:.42,(x,i,_,s)=>{void i;b.turned([x-s/2-.02,top-.092,-l/2],'x',[[.086,0],[.092,s+.02]],low?4:9,L.stucco,dim(tile,.85+.4*r()),[-PI*.56,PI*.56])},.04)
}
// —— Casks, sacks, bales ——
export const casks=(wood:C=oak,head:C=[.33,.21,.115],hoop?:C):Body=>b=>{
 const {w,l,r,low,top,low0,parts}=b
 if(b.deep){
  // Heads to the rider, in a cradle, boards on top.
  const H=top-b.lid(),sill=.15,R0=(H-sill)/2,n=Math.max(1,Math.round(2*w/(2*R0+.03))),R=Math.min(R0,w/n-.012);b.sill(sill)
  for(let i=0;i<n;i++){const x=-w+2*w*(i+.5)/n,s=Math.min(1.0,l-.04);b.cask([x,sill+R-.01,-l/2+.01],'z',R,s,dim(wood,.8+.45*r()),dim(head,.8+.4*r()),hoop);b.disc([x+.0,sill+R-.01+R*.28,.018-(l-s)/2-.03],'z',1,.035,low?5:9,L.boards,[.30,.21,.13])
   for(const e of [-1,1])if(i+(e>0?1:0)<n||e<0)for(const z of [-.09,-l+.09])b.k.beam([x+e*R*.86,sill-.02,z],[x+e*R*.52,sill+R*.24,z],.10,L.boards,old)}
  for(const x of [-w+.02,w-.02])for(const z of [.03,-l-.03])b.log(parts.timber,V(x,low0-.05,z),V(x,top-.08,z),.05,.03,1.05,1,.004)
  return
 }
 // Too narrow for that: bilge to the rider, end to end under a rail.
 const H=b.brush?top:top-b.lid(),R=Math.min(.37,(l+.16)/2,(H-low0-.06)/2),y=H-R+.005,n=Math.max(1,Math.round(2*w/1.02)),s=2*w/n,sill=y-R*.72;b.sill(sill)
 for(let i=0;i<n;i++)b.cask([-w+s*(i+.5),y,-l/2],'x',R,s-.025,dim(wood,.8+.45*r()),head,hoop)
 for(let i=0;i<=n;i++)for(const e of [-1,1]){const x=-w+s*i+(i===0?.10:i===n?-.10:0);b.k.box(x,sill+.06,-l/2+e*R*.80,.14,.16,.10,L.boards,old,0,.9)}
}
// Straw-wrapped sake casks on a red stand, two rows, rope across the belly.
export const sake=(lacquer:C=[.52,.045,.025]):Body=>b=>{
 const {w,l,r,low,top,low0}=b,t=.075,H=top-(b.brush?.02:t),rows=(H-low0)>.86?2:1,y0=low0+.16,s=(H-y0)/rows,n=Math.max(2,Math.round(2*w/.52)),R=Math.min(.245,w/n-.01),z=-Math.max(.02+R,Math.min(R+.03,l/2)),reed:C=[.60,.515,.345]
 b.k.box(0,low0+.08,-l/2,2*w+.06,.16,l+.02,L.boards,lacquer);b.inside(y0,H,z-R*.6)
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const x=-w+2*w*(i+.5)/n,c=dim(reed,.86+.28*r()),kind=(i*3+j)%4,N=low?8:16
  b.turned([x,y0+s*j,z],'y',[[R*.86,.0],[R*.98,s*.10],[R,s*.5],[R*.98,s*.86],[R*.80,s*.985]],N,L.thatch,c);if(rows===1||j===rows-1)b.disc([x,y0+s*(j+.985),z],'y',1,R*.8,N,L.thatch,dim(c,.8))
  for(const q of low?[.5]:[.14,.80])b.turned([x,y0+s*j,z],'y',[[R*1.0,s*q-.012],[R*1.035,s*q],[R*1.0,s*q+.012]],N,L.plain,[.36,.27,.14])
  // A painted sign on the belly: a sun, a hill, three strokes, a flower. No brand in the world has them.
  const dye:C=([[.46,.03,.025],[.03,.055,.13],[.02,.02,.02],[.50,.10,.12]] as C[])[kind],spot=(a:number,y:number):P=>[x+(R+.012)*sin(a),y0+s*(j+y),z+(R+.012)*cos(a)],put=(a:number,y:number,p:number,q:number,m:number,c:C)=>{for(let e=0;e<m;e++){const f=(k:number)=>spot(a+p*cos(k/m*2*PI),y+q*sin(k/m*2*PI));b.k.tri(spot(a,y),f(e),f(e+1),L.plain,c)}}
  put(0,.48,.86,.27,low?6:12,[.66,.62,.52]);if(kind===0)put(0,.48,.40,.17,low?5:10,dye);else if(kind===1){put(-.18,.40,.34,.11,3,dye);put(.22,.42,.42,.15,3,dye)}else if(kind===2)for(const a of [-.32,0,.32])put(a,.48,.075,.21,4,dye);else for(let e=0;e<5;e++)put(.24*cos(e*1.257),.48+.105*sin(e*1.257),.17,.075,5,dye)
 }
 for(const x of b.slim?[-w,w]:[-w,-w/3,w/3,w])b.k.box(x,(low0+H)/2,z+R+.03,.085,H-low0,.085,L.boards,lacquer)
 if(!b.brush){b.k.box(0,top-t/2,-l/2+.02,2*w+.16,t,l+.10,L.boards,dim(lacquer,1.05));b.k.box(0,top-t-.03,z+R+.03,2*w+.06,.06,.07,L.boards,dim(lacquer,.8))}
}
// Coffee sacks in bond, the seams outwards.
export const sacks=(jute:C=[.44,.325,.185]):Body=>b=>{
 const {w,l,r,low,top}=b,H=top-b.lid(),y0=.10,n=Math.max(2,Math.round((H-y0)/.215)),s=(H-y0)/n;b.sill(y0)
 for(let j=0;j<n;j++)for(const back of b.deep?[0,1]:[0])along(b,.72,(x0,i,m,q)=>{const x=x0+(j%2?q*.24:-q*.10),c=dim(jute,.76+.45*r()),z=back?-l+.24:-.23,a=q*.545,seed=r()*20,e=back||b.deep?.27:l*.62,X=Math.max(-w+a*.88,Math.min(w-a*.88,x));if(back&&low)return;void i;void m
  b.patch(low?5:9,low?3:6,(u,v)=>{const U=2*u-1,t=PI*(-.5+v*1.5),k=(1-abs(U)**4.2)**.5,g=1+.05*sin(U*7+seed)+.03*sin(v*9+seed);return [X+U*a,y0+s*(j+.5)+s*.60*sin(t)*k*g,z+(back?-1:1)*e*cos(t)*(.62+.38*k)*g]},L.thatch,(u)=>dim(c,abs(u-.5)>.44?.72:.92+.16*r()),2*a,.7,[0,.3,back?-1:1])
  // A stamp and the twine at the ears.
  if(!back&&!low&&r()<.6)b.disc([X+.05*(r()-.5),y0+s*(j+.52),z+e*1.045],'z',1,.045,8,L.plain,([[.05,.10,.05],[.26,.03,.02],[.04,.06,.14]] as C[])[Math.floor(r()*3)])
  if(!back&&!low)for(const o of [-1,1])b.k.box(X+o*a*.98,y0+s*(j+.55),z+.06,.05,.075,.05,L.thatch,dim(c,.8),.4*o)})
}
// Round bales in their net, chocked, three or four side by side.
export const bales=(c:C=straw):Body=>b=>{
 const {w,l,r,low,top,low0,parts}=b,R=Math.min(l*.5+.06,(top-low0)*.52),y=top-R,n=Math.max(1,Math.round(2*w/1.22)),s=2*w/n,N=low?12:26
 for(let i=0;i<n;i++){const x=-w+s*i,k=dim(c,.86+.26*r()),o=r()*9;b.turned([x+.012,y,-l/2],'x',(low?[0,.5,1]:[0,.06,.3,.5,.7,.94,1]).map(q=>[R*(q===0||q===1?.955:1),q*(s-.024)]),N,L.thatch,(q,a)=>dim(k,(.92+.12*sin(a*9+o)*cos(q*8))*(a>2.2&&a<4.1?.62:1)))
  for(const e of [0,1])for(const [q0,q1,t] of low?[[0,1,.9]]:[[0,.34,1],[.34,.68,.80],[.68,.955,1.04]]){const X=x+(e?s-.012:.012),m=N,f=(q:number,i:number):P=>{const a=i/m*2*PI;return [X,y+R*q*cos(a),-l/2+R*q*sin(a)]};for(let i=0;i<m;i++)b.tri([f(q0,i),f(q1,i),f(q1,i+1)],[[e?1:-1,0,0],[e?1:-1,0,0],[e?1:-1,0,0]],[[q0,i*.2],[q1,i*.2],[q1,i*.2+.2]],L.thatch,[dim(k,t),dim(k,t*.9),dim(k,t*.9)])}
  if(!low)for(const q of [.12,.31,.5,.69,.88])b.turned([x+q*s,y,-l/2],'x',[[R+.004,-.008],[R+.006,.008]],N,L.plain,[.40,.42,.38])}
 for(const z of [.10,-l-.10])b.log(parts.bark,V(-w-.05,Math.max(.02,low0+.16),z),V(w+.08,Math.max(.02,low0+.16),z),.13,.05,.98,1,.01)
}
// —— Things with a load ——
const fruits:Record<string,readonly C[]>={apples:[[.46,.032,.022],[.42,.05,.02],[.34,.34,.045],[.52,.16,.03]],citrus:[[.74,.50,.03],[.72,.24,.012],[.70,.54,.05],[.32,.38,.05]],lemons:[[.74,.56,.05],[.72,.52,.03],[.68,.58,.10]],tropic:[[.70,.32,.02],[.62,.10,.02],[.30,.36,.04],[.72,.50,.03],[.38,.04,.06]],olives:[[.075,.085,.022],[.045,.030,.034],[.13,.14,.035]],pumpkins:[[.62,.185,.018],[.66,.27,.03],[.54,.13,.014],[.36,.36,.22]],fish:[[.36,.40,.42],[.28,.34,.36],[.44,.44,.42]]}
// Crates tipped towards the rider on a stand, so that he sees what is in them.
export const market=(what:keyof typeof fruits|string,paint:C=old,stand:C=[1,1,1]):Body=>b=>{
 const {w,l,r,low,top,low0,parts}=b,fill=fruits[what],H=top-b.lid(),tiers=H-low0>.62&&l>.5?2:H-low0>.75?2:1,y0=low0+.16,s=(H-y0)/tiers,big=what==='pumpkins'
 b.stained(parts.timber,stand,()=>b.sill(low0+.17));b.inside(low0,H,-Math.min(l-.03,.44))
 for(let j=0;j<tiers;j++)along(b,.66,(x,i,_,q)=>{
  const W=q-.05,d=Math.min(.42,l-.06),y=y0+s*j,z1=.0-.0*j,tip=Math.min(.24,s*.48),c=dim(paint,.8+.4*r()),lip=s*.30,bx=(u:number,v:number,t:number):P=>[x+u*W/2,y+t+(v)*tip,z1-v*d]
  const board=(a:P,c_:P,e:P,f:P,k=1)=>b.k.face(a,c_,e,f,L.boards,c,k*(.86+.24*r()))
  // Front board, two sides, the slats of the bottom in shadow.
  for(const t of [0,.5])board(bx(-1,0,.012+lip*t),bx(1,0,.012+lip*t),bx(1,0,lip*(t+.46)),bx(-1,0,lip*(t+.46)));for(const e of [-1,1])board(bx(e,0,.01),bx(e,1,.01),bx(e,1,lip),bx(e,0,lip),.7);for(const e of [-1,1])b.k.box(x+e*(W/2-.02),y+lip*.5,z1+.012,.045,lip*1.04,.02,L.boards,c,0,.8)
  b.k.face(bx(-1,0,.04),bx(1,0,.04),bx(1,1,.04),bx(-1,1,.04),L.plain,[.03,.022,.014])
  if(what==='fish'){for(let a=0,n=low?3:6;a<n;a++){const v=(a+.5)/n,k=fill[Math.floor(r()*fill.length)],L_=W*(.44+.05*r()),e=r()<.5?-1:1,from=b.k.p.length;b.patch(low?4:8,low?2:3,(u,t)=>{const U=2*u-1,R=(U*e>.80?.026+.05*(U*e-.80)/.2:.042*sqrt(Math.max(0,1-((U*e+.12)/.98)**2)));const a_=PI*t,p=bx(U*L_/W*2,v+R*cos(a_)/d*(1.1),lip*.62+R*1.0*sin(a_)+.01);return p},L.plain,(u,t)=>dim(mix(k,[.62,.63,.60],t<.4?.6:0),.7+.45*abs(sin(u*9))),1,.2,[0,1,.6]);void from}return}
  const nx=big?low?2:3:low?4:6,nz=big?1:low?2:3
  for(let a=0;a<nx;a++)for(let e=0;e<nz;e++){const R=big?Math.min(.13,W/nx*.52):W/nx*.53,v=(e+.5)/nz,k=fill[Math.floor(r()*fill.length)],p=bx(((a+.5+(e%2?.18:-.12))/nx*2-1)*.90,v,lip*.62+(big?.04:.012)*r()),lob=big?6:0
   b.patch(low?4:big?12:6,low?1:big?4:2,(u,t)=>{const A=u*2*PI,B=t*PI*.62,m=1-(lob?.09*abs(cos(A*lob/2)):0);return [p[0]+R*sin(B)*cos(A)*m,p[1]+R*(big?.80:.94)*cos(B),p[2]+R*sin(B)*sin(A)*m]},L.plain,k,.3,.3,[0,1,.5])
   if(big&&!low)b.k.beam([p[0],p[1]+R*.74,p[2]],[p[0]+.03,p[1]+R*1.06,p[2]+.02],.03,L.boards,[.15,.14,.05])}
 })
 for(const x of b.slim?[-w,w]:[-w,0,w])for(const z of [.045,-l-.02])b.log(parts.timber,V(x,low0-.05,z),V(x,top-.07,z),.042,.04,1.05,1.05,.004)
}
// A table laid for lunch: cloth to the ground on the side of the guests, hampers waiting under it.
export const picnic=(a:C=[.50,.035,.03],c:C=[.72,.69,.62],kind:'check'|'stripe'|'tartan'|'plain'='check',third:C=[.04,.10,.06]):Body=>b=>{
 const {w,l,r,low,top,low0,parts}=b,t=b.lid(1.15),H=top-t,drop=Math.min(.40,H*.45),from=b.k.p.length,q=low?.42:.115,nu=Math.round(2*(w+.02)/q),nv=low?1:Math.max(2,Math.round(drop/q)),cell=(i:number,j:number):C=>{
  if(kind==='plain')return a;if(kind==='stripe')return i%2?a:c;const s=low?i%2:kind==='tartan'?(i%6===2?2:i%3===0?1:0)+(j%4===1?1:0):(i%2)+(j%2);return kind==='tartan'?s>=2?c:s===1?third:a:s===0?c:s===1?mix(a,c,.42):a}
 // It lies over the boards a finger thick at the front and hangs in folds.
 const fold=(x:number,v:number)=>v*(.030+.030*sin(x*5.3)+.018*sin(x*13.1+2)),hem=(x:number)=>1+.07*sin(x*2.1+1)
 b.patch(nu,nv,(u,v)=>{const x=(2*u-1)*(w+.02);return [x,top+.002-v*drop*hem(x),.036+fold(x,v)]},H_cloth,(u,v)=>cell(Math.floor(u*nu),Math.floor(v*nv)),2*w,drop);b.patch(nu,low?1:3,(u,v)=>[(2*u-1)*(w+.02),top+.004-.004*v,.036-.34*v],H_cloth,(u,v)=>cell(Math.floor(u*nu),1+Math.floor(v*3)),2*w,.34,[0,1,0]);b.carve(from)
 // Trestles, and what waits underneath.
 b.inside(low0,H,-l*.62);for(const x of b.slim?[0]:[-w+.35,0,w-.35])for(const e of [-1,1])b.log(parts.timber,V(x,low0-.05,-l/2+e*(l*.5-.04)),V(x,H,-l/2-e*.10),.050,.03,1.05,1,.004)
 b.beam(-w+.1,w-.1,.0,.11,-.12,-.02,.95);along(b,b.slim?.8:1.18,(x,i)=>hamper(b,x+.10*(r()-.5),.11,-.27,.62+.12*r(),Math.min(.42,H-drop*.45-.11),.40,i))
}
const H_cloth=H.cloth,craft=H
// A lidded basket with straps of leather.
function hamper(b:Bench,x:number,y:number,z:number,W:number,h:number,d:number,i:number){
 const {k,r}=b,c=dim([.46,.30,.145],.8+.35*r()),e=[.050,.026,.016] as C,box=(y0:number,y1:number,q:number,s:number)=>{const P_=(u:number,v:number,t:number):P=>[x+u*W/2*(t?1:.94)*q,t?y1:y0,z+v*d/2*(t?1:.94)*q];for(const [p,o] of [[[-1,1],[1,1]],[[1,1],[1,-1]],[[-1,-1],[-1,1]]] as const)k.face(P_(p[0],p[1],0),P_(o[0],o[1],0),P_(o[0],o[1],1),P_(p[0],p[1],1),L.wicker,c,s);k.face(P_(-1,1,1),P_(1,1,1),P_(1,-1,1),P_(-1,-1,1),L.wicker,c,s*1.1)}
 box(y,y+h*.72,1,.95);box(y+h*.735,y+h,1.035,1.1);if(b.low)return
 for(const u of [-.28,.28]){k.box(x+u*W,y+h*.62,z+d/2+.022,.035,h*.62,.012,L.plain,e);k.box(x+u*W,y+h*.70,z+d/2+.031,.050,.045,.010,L.plain,[.42,.31,.12])}
 for(const y1 of [y+h*.735,y+h*.99])k.beam([x-W*.53,y1,z+d*.52],[x+W*.53,y1,z+d*.52],.022,L.wicker,dim(c,1.2));rope(b,[[x-.08,y+h*.86,z+d*.55],[x-.06,y+h*.80,z+d*.62],[x+.06,y+h*.80,z+d*.62],[x+.08,y+h*.86,z+d*.55]],.018,e);void i
}
// Hampers stacked as high as the fence is, for the biggest picnic in the park.
export const hampers=():Body=>b=>{
 const {w,l,low0,top,r}=b,H=top-b.lid(),y0=.09,s=(H-y0)/2;b.sill(y0);b.inside(low0,H,-l+.05)
 for(let j=0;j<2;j++)along(b,j?.80:1.0,(x,i,_,q)=>hamper(b,x,y0+s*j,-Math.min(l/2,.25)+.02*(r()-.5),q-.05,s-.012,Math.min(l-.04,.46),i))
}
// A long box on crossed legs, hoops round its belly: oats for the horses of a whole yard.
export const trough=(tint:C=[1,1,1]):Body=>b=>{
 const {w,l,r,low,low0,parts,top}=b,H=top-(b.brush?0:.10),d=l/2+.03,y0=Math.max(.24,H*.40),z=-l/2,s=parts.timber,rows=low?2:3
 b.stained(s,tint,()=>{for(const e of [1,-1])for(let i=0;i<rows;i++){const a=i/rows,c=(i+1)/rows,U=r(),V_=r(),k=.80+.36*r(),z0=(t:number)=>z+e*(d*.52+(d*.48)*t),y=(t:number)=>y0+(H-y0)*t;s.grid(1,low?4:14,(j,q)=>{const x=(2*q/(low?4:14)-1)*(w+.02),t=j?c-.008:a;return [x,y(t),z0(t),U+j*.2,V_+x/1.05,k*(.9+.12*bump(U*9,x,i))]})}
 for(const e of [-1,1]){const x=e*(w+.0);s.grid(1,1,(i,j)=>[x,i?H-.01:y0,z+(j?1:-1)*(i?d:d*.52),i*.6,j*.3,.72])}
 b.beam(-w,w,y0-.05,y0+.02,z-d*.52,z+d*.52,.6)
 // The rim that a rider reads.
 for(const e of [1,-1])b.beam(-w-.05,w+.05,H-.05,H+.035-(b.brush?.035:0),z+e*d-.045,z+e*d+.045,1.18)})
 if(!b.brush){const t=.10;b.beam(-w-.04,w+.04,top-t,top,z-Math.min(.10,l*.3),z+Math.min(.10,l*.3),1.12);b.patch(low?6:24,1,(u,v)=>[(2*u-1)*w,H-.05+.012*sin(u*40),z+(1-2*v)*d*.9],L.thatch,[.46,.33,.15],2*w,l,[0,1,0])}
 for(const x of b.slim?[-w+.2,w-.2]:[-w+.35,-w/3,w/3,w-.35]){for(const e of [-1,1])b.log(parts.bark,V(x,low0-.08,z+e*(d+.05)),V(x+.02,y0+.10,z-e*d*.45),.060,.05,.6,1.02,.006);for(const e of [1,-1])b.k.beam([x+.14,y0,z+e*(d*.52+.012)],[x+.14,H-.05,z+e*(d+.014)],.045,L.plain,rust,.014)}
 b.log(parts.bark,V(-w-.08,Math.max(low0+.12,.03),.02),V(w+.1,Math.max(low0+.12,.03),.02),.12,.06,.98,.95,.012)
}
// The bed of a farm wagon with its wheels, sides painted once, long ago.
export const wagon=(paint:C=[.36,.075,.035],spokes:C=[.60,.46,.14],load?:C):Body=>b=>{
 const {w,l,r,low,top,low0,k}=b,bed=top*.46,H=top-b.lid(1.1)
 for(const [z,s] of [[-.09,1],[-l+.09,-1]] as const){for(let i=0;i<3;i++){const y=bed+(H-bed)*(i+.5)/3;k.box(0,y,z,2*w-.02,(H-bed)/3-.022,.035,L.boards,paint,0,.82+.3*r())}
  along(b,.84,x=>k.box(x,(bed+H)/2,z+.035*s,.075,H-bed+.05,.045,L.boards,dim(paint,.72)))}
 for(const e of [-1,1])k.box(e*(w-.03),(bed+H)/2,-l/2,.05,H-bed,l-.1,L.boards,dim(paint,.8));if(load)b.inside(bed,H,-.12)
 k.box(0,bed-.06,-l/2,2*w,.12,l-.16,L.boards,[.10,.075,.055]);for(const x of [-w*.62,w*.62])k.box(x,bed-.20,-l/2,.16,.18,l-.02,L.boards,[.12,.085,.06])
 const R=Math.min(.47,top*.45);for(const z of low?[.045]:[.045,-l-.03])for(const x of [-w*.62,w*.62]){const c:P=[x,low0+.10+R,z],n=low?10:20,sp=low?6:12;for(let i=0;i<n;i++){const p=(t:number,q:number,dz=0):P=>{const a=t/n*2*PI;return [c[0]+q*cos(a),c[1]+q*sin(a),c[2]+dz]};for(const dz of [.032]){k.face(p(i,R*.84,dz),p(i,R,dz),p(i+1,R,dz),p(i+1,R*.84,dz),L.boards,spokes,.9);k.face(p(i,R,dz),p(i,R,-dz),p(i+1,R,-dz),p(i+1,R,dz),L.plain,rust);k.face(p(i,R*.84,-dz),p(i,R*.84,dz),p(i+1,R*.84,dz),p(i+1,R*.84,-dz),L.boards,spokes,.6)}}for(let i=0;i<sp;i++){const a=(i+.5)/sp*2*PI;k.beam([c[0]+.05*cos(a),c[1]+.05*sin(a),c[2]],[c[0]+R*.86*cos(a),c[1]+R*.86*sin(a),c[2]],.038,L.boards,spokes)}b.turned([c[0],c[1],c[2]-.05],'z',[[.085,0],[.085,.07],[.055,.115],[.001,.12]],low?6:10,L.boards,dim(spokes,.75))}
 // Sills in front of and behind the wheels: a ground line where the wagon stands in the air.
 b.sill(.13);for(const x of [-w+.1,0,w-.1])k.box(x,(bed+.1)/2,-l/2,.13,bed-.05,.13,L.boards,old)
}
// A roof that comes down to the rider: a hen house with someone at every window, or a bothy sunk into the hill.
export const roofed=(cover:'shingle'|'slate'|'thatch',wall:C,tile:C,hens=false):Body=>b=>{
 const {w,l,r,low,top,low0,k}=b,e=Math.min(.40,(top-low0)*.36),y1=top-e,z=-l/2,D=l/2,n=cover==='thatch'?1:low?2:4
 b.sill(.12);k.face([-w+.04,.1,-.07],[w-.04,.1,-.07],[w-.04,y1+.03,-.07],[-w+.04,y1+.03,-.07],L.siding,wall);k.face([w-.04,.1,-l+.07],[-w+.04,.1,-l+.07],[-w+.04,y1,-l+.07],[w-.04,y1,-l+.07],L.siding,wall)
 for(const s of [-1,1]){const x=s*(w-.04);k.face([x,.1,s>0?-.07:-l+.07],[x,.1,s>0?-l+.07:-.07],[x,y1,s>0?-l+.07:-.07],[x,y1,s>0?-.07:-l+.07],L.siding,wall,.8);k.tri([x,y1,s>0?-.07:-l+.07],[x,y1,s>0?-l+.07:-.07],[x,top-.05,z],L.siding,wall,[0,0],[l,0],[l/2,e])}
 // Courses that overlap, each a little out of line.
 const cols=low?1:Math.round(w*(cover==='thatch'?4:6));for(const s of [1,-1])for(let j=0;j<n;j++)for(let i=0;i<cols;i++){const x0=-w-.07+(2*w+.14)*i/cols,x1=-w-.07+(2*w+.14)*(i+1)/cols-(cover==='thatch'||low?0:.006),a=j/n,c=(j+1)/n,jag=low?0:.014*(r()-.5),up=.022,Y=(t:number)=>y1-.035+(e+.013)*t,Z=(t:number)=>z+s*(D+.06)*(1-t);const A:P=[x0,Y(a)+up,Z(a)+jag*s],B:P=[x1,Y(a)+up,Z(a)+jag*s],E:P=[x1,Y(c)+(j===n-1?.012:0),Z(c)],F:P=[x0,Y(c)+(j===n-1?.012:0),Z(c)],q=.72+.5*r();if(s>0)k.face(A,B,E,F,cover==='thatch'?L.thatch:L.shingle,tile,q);else k.face(B,A,F,E,cover==='thatch'?L.thatch:L.shingle,tile,q);if(s>0)k.face([x0,Y(a)-(cover==='thatch'?.09:.006),Z(a)],[x1,Y(a)-(cover==='thatch'?.09:.006),Z(a)],B,A,cover==='thatch'?L.thatch:L.plain,tile,.5)}
 b.log(b.parts.timber,V(-w-.10,top-.062,z),V(w+.10,top-.062,z),.060,.02,1.05,1.12,.003)
 along(b,b.slim?.8:1.0,(x,i)=>{const W=.17,h=Math.min(.36,y1*.52),y=.12+(y1-.12)*.46,zf=-.058,N=low?4:8,arc=(q:number,s:number,o:number):P=>{const a=PI*q/N;return [x+(W+o)*cos(a),y+h*.28+(W+o)*sin(a)*.9,zf+s]};const inside_:C=[.022,.017,.012]
  k.face([x-W,y-h*.5,zf],[x+W,y-h*.5,zf],[x+W,y+h*.28,zf],[x-W,y+h*.28,zf],L.plain,inside_);for(let q=0;q<N;q++){k.tri([x,y+h*.28,zf],arc(q,0,0),arc(q+1,0,0),L.plain,inside_);k.face(arc(q,.02,0),arc(q,.02,.035),arc(q+1,.02,.035),arc(q+1,.02,0),L.boards,lime)}for(const s of [-1,1])k.box(x+s*(W+.018),y-h*.11,zf+.012,.036,h*.80,.028,L.boards,lime);k.box(x,y-h*.5-.02,zf+.04,2*W+.12,.035,.10,L.boards,lime)
  if(hens&&i%3!==2)hen(b,x+.05*(r()-.5),y-h*.5,zf-.02,i%2?-1:1,([[.52,.20,.06],[.62,.58,.50],[.10,.075,.06],[.42,.14,.04]] as C[])[i%4])})
}
// She looks out to see who comes.
function hen(b:Bench,x:number,y:number,z:number,s:number,c:C){
 const from=b.k.p.length,n=b.low?6:10,m=b.low?3:7
 // Body and neck in one: rows of height, half width, how far the breast stands out, and to the side.
 const rows=[[0,.085,.05,0],[.07,.105,.085,0],[.14,.085,.09,.004],[.20,.052,.075,.012],[.255,.036,.075,.022],[.295,.036,.090,.030],[.325,.014,.088,.032]] as const,at=(v:number)=>{const q=v*(rows.length-1),i=Math.min(rows.length-2,Math.floor(q)),t=q-i;return [0,1,2,3].map(j=>rows[i][j]+(rows[i+1][j]-rows[i][j])*t)}
 b.patch(n,m,(u,v)=>{const a=PI*(-.15+1.3*u),[h,W,d,o]=at(v);return [x+s*o-W*cos(a),y+h,z+d*.62*sin(a)+(d-.05)*.9]},L.plain,(_,v)=>dim(c,.72+.5*Math.abs(sin(v*23))*(v<.7?1:.3)+.1),.3,.3)
 b.carve(from);const h=y+.29,X=x+s*.03,Z=z+.098;b.k.tri([X-.014,h,Z],[X+.014,h,Z],[X+s*.012,h-.008,Z+.045],L.plain,[.66,.40,.06]);for(const q of [-1,0,1])b.k.box(X,h+.040+(q?0:.010),Z-.02+q*.018,.010,.034,.018,L.plain,[.56,.025,.02]);for(const q of [-1,1])b.k.box(X+q*.030,h+.008,Z-.004,.006,.012,.012,L.plain,[.01,.01,.01]);b.k.box(X,h-.030,Z+.012,.020,.032,.012,L.plain,[.52,.03,.025])
}
// —— Boats ——
type Hull={long:number,beam:number,deep:number,y:number,z:number,up:boolean,paint:C,lower:C,rim:C,x?:number}
// Clinker planks, each lapping the one below, on both sides of a stem. `up`: as she floats; otherwise keel to the sky.
function hull(b:Bench,o:Hull){
 const {k,low}=b,n=low?8:20,m=low?3:6,X=o.x??0,s=o.up?1:-1
 const at=(u:number,v:number,side:number,lap=0):P=>{const U=2*u-1,fine=(1-abs(U)**3.4),stern=U<0?.32*(1-abs(U)**6):0,W=Math.max(.012,o.beam/2*(fine*(1-stern*.0)+(U<0?.34*abs(U)**3.4:0))),sheer=.13*o.deep*abs(U)**2.6,rock=.10*o.deep*abs(U)**4,t=v,z=W*sin(Math.min(1,t*1.12)*PI/2)**.80,y=rock+(o.deep+sheer-rock)*t**1.32;return [X+U*o.long/2*(1+.05*t*(U>0?1:.3)),o.up?o.y+y:o.y-y,o.z+side*(z+lap)]}
 for(const side of [1,-1])for(let j=0;j<m;j++){const c=j===m-1?o.rim:j<m*.42?o.lower:o.paint,from=k.p.length,shade=.90+.16*b.r()
  b.patch(n,1,(u,v)=>at(u,(j+v)/m+(v?.012:0),side,v?.0:.014),H.paint,dim(c,shade),o.long,o.deep/m,[0,-.35*s,side]);b.carve(from,p=>[p[2]*.8,p[0]+7,p[1]*.8])
  if(!low&&j)b.patch(n,1,(u,v)=>at(u,j/m,side,v?.014:0),L.plain,dim(c,.30),o.long,.02,[0,-s,side*.2])}
 // Transom, keel, stem and rubbing strake.
 for(let j=0;j<m;j++){const a=at(0,j/m,-1),c=at(0,j/m,1),d=at(0,(j+1)/m,1),e=at(0,(j+1)/m,-1);if(s>0)k.face(a,c,d,e,L.boards,o.paint,.9);else k.face(e,d,c,a,L.boards,o.paint,.9)}
 for(let i=0;i<n;i++){const a=at(i/n,0,1),c=at((i+1)/n,0,1),q=.030*s;k.beam([a[0],a[1]-q,o.z],[c[0],c[1]-q,o.z],.050,L.boards,o.rim,.06);for(const e of [1,-1]){const f=at(i/n,1,e),g=at((i+1)/n,1,e);k.beam([f[0],f[1],f[2]+.012*e],[g[0],g[1],g[2]+.012*e],.045,L.boards,o.rim,.055)}}
 for(let j=0;j<4;j++){const a=at(1,j/4,1),c=at(1,(j+1)/4,1);k.beam([a[0]+.015,a[1],o.z],[c[0]+.015,c[1],o.z],.060,L.boards,o.rim)}
 return at
}
// Hauled up for the winter, keel to the sky, on two trestles, with a net hung under her rail.
export const boat=(paint:C=[.045,.15,.26],lower:C=[.40,.055,.03],rim:C=lime,net:C=[.05,.13,.12]):Body=>b=>{
 const {w,l,r,low,top,low0,parts,k}=b,deep=Math.min(.62,top*.58),long=2*w+.75,at=hull(b,{long,beam:l+.12,deep,y:top-.062,z:-l/2,up:false,paint,lower,rim})
 const y=top-.062-deep;b.sill(.15);for(const x of [-w*.66,w*.66]){for(const z of [-.02,-l+.02])b.log(parts.timber,V(x,low0-.05,z),V(x,y+.02,z),.055,.03,1.05,1,.004);b.beam(x-.06,x+.06,y-.07,y+.02,-l-.06,.06,.95)}
 b.inside(low0,y+.05,-l*.45,w+.1)
 // The net: threads that sag between the hooks, corks along the upper line.
 const bow=b.slim?2:5;for(let i=0;i<bow;i++){const x0=-w+.08+(2*w-.16)*i/bow,x1=-w+.08+(2*w-.16)*(i+1)/bow,n=low?3:6,sag=(t:number)=>.11*4*t*(1-t),up=y+.03,H=up-.20,p=(t:number,v:number):P=>[x0+(x1-x0)*t,up-sag(t)*(1-.4*v)-H*v*.82,.075+.02*v];for(let a=0;a<n;a++){for(const v of low?[0]:[0,.34,.67,1])k.beam(p(a/n,v),p((a+1)/n,v),v?.007:.014,L.plain,net);if(!low)for(let v=0;v<3;v++){k.beam(p(a/n,v/3),p((a+.5)/n,(v+1)/3),.006,L.plain,net);k.beam(p((a+1)/n,v/3),p((a+.5)/n,(v+1)/3),.006,L.plain,net)}if(a%2)b.turned([p(a/n,0)[0],p(a/n,0)[1],p(a/n,0)[2]-.03],'z',[[.001,0],[.036,.006],[.036,.05],[.001,.056]],low?5:9,L.plain,i%2?[.60,.22,.03]:[.58,.42,.22])}}
 void at;void r
}
// A dinghy as she floats, planted: she carries the green of the brush, or a deck of her own.
export const dory=(paint:C=[.50,.085,.035],lower:C=lime,rim:C=[.62,.59,.52]):Body=>b=>{
 const {w,l,low,top,low0,parts}=b,deep=Math.min(.56,(top-low0)*.72),y=top-deep-(b.brush?0:.05);hull(b,{long:2*w+(b.slim?.34:.70),beam:l+.10,deep,y,z:-l/2,up:true,paint,lower,rim})
 b.k.box(0,top-.10,-l/2,2*w-.1,.02,l-.10,L.plain,[.035,.026,.016])
 if(!b.brush)for(let i=0;i<2;i++)b.beam(-w-.10,w+.10,top-.055,top,-l/2-(i?l*.42:0)+.004,-l/2+(i?0:l*.42)-.004,1.12)
 // The cradle she stands in, with wedges.
 for(const x of b.slim?[-w*.5,w*.5]:[-w*.68,0,w*.68]){b.beam(x-.07,x+.07,low0,Math.max(low0+.1,y+.03),-l-.04,.04,.95);for(const e of [-1,1])b.log(parts.timber,V(x,y-.02,-l/2+e*(l*.5+.05)),V(x,y+deep*.42,-l/2+e*(l*.46+.045)),.045,.05,1.05,1,.004)}
 b.log(parts.bark,V(-w-.08,Math.max(low0+.10,.0),.03),V(w+.1,Math.max(low0+.10,.0),.03),.105,.05,.98,1,.01);void low
}
// One trunk hollowed with fire and adze, bands of paint at bow and stern, on forked posts.
export const canoe=(wood:C=[.36,.185,.075],band:readonly C[]=[[.62,.56,.42],[.48,.055,.025],[.030,.028,.026]]):Body=>b=>{
 const {w,l,low,top,low0,parts}=b,R=(l+.10)/2,long=w+.55,deep=Math.min(.46,top*.50),from=b.k.p.length,y=top-deep,side=(u:number)=>Math.max(.05,(1-abs(2*u-1)**3.6))**.62
 b.patch(low?16:44,low?7:12,(u,v)=>{const a=PI*(v*1.16-.08),q=side(u),x=(2*u-1)*long;return [x,y+deep*(1-Math.max(-.0,sin(a))**.80*(.96*q+.04))*1-.0+ (1-q)*deep*.10*0+.006*sin(x*9+v*7),-l/2+R*q*cos(a)]},H.wood,(u,v)=>{const x=abs(2*u-1)*long,e=x>w+.18?band[0]:x>w+.08?band[1]:x>w-.02&&x<w+.04?band[2]:wood;return dim(e,(v<.1||v>.9?1.2:1)*(.92+.14*b.r()))},2*long,1.2,[0,-1,0]);b.carve(from)
 const at=b.k.p.length;b.patch(low?12:30,low?3:5,(u,v)=>{const a=PI*v,q=side(u)*.84,x=(2*u-1)*long*.94;return [x,top-.012-deep*.42*sin(a)*q,-l/2+R*q*cos(a)]},H.wood,dim(wood,.42),2*long,.8,[0,1,0]);b.carve(at)
 // Two thwarts bridge her, so that the top edge is one line.
 for(const x of b.slim?[0]:[-w*.6,0,w*.6])b.k.box(x,top-.020,-l/2,.16,.032,l*.92,L.boards,dim(wood,1.3))
 for(const x of [-w*.72,w*.72])for(const e of [-1,1])b.log(parts.bark,V(x+.10*e,low0-.05,-l/2-e*(l*.5+.10)),V(x-.12*e,y+deep*.28,-l/2+e*(l*.5+.06)),.058,.1,.6,1.05,.012)
 for(const [z,q] of [[.02,.125],[-l*.5,.16]])b.log(parts.bark,V(-w-.12,Math.max(low0+.13,.02),z),V(w+.16,Math.max(low0+.13,.02),z),q,.06,.98,.95,.014)
 b.log(parts.bark,V(-w,y*.60,-l*.55),V(w+.05,y*.58,-l*.55),.10,.06,.98,.8,.012)
}
// Lobster pots on a shelf of driftwood, floats knotted into a line.
export const pots=():Body=>b=>{
 const {w,l,r,low,top,low0,k}=b,H=top-b.lid(),tiers=H-low0>.74?2:1,y0=.12,s=(H-y0)/tiers,net:C=[.045,.085,.080],cane:C=[.27,.19,.115];b.sill(y0);b.inside(low0,H,-Math.min(l,.62)+.04)
 for(let j=0;j<tiers;j++){if(j)b.beam(-w,w,y0+s*j-.05,y0+s*j-.005,-Math.min(l,.6),-.0,1);along(b,.80,x=>{const W=.36,R=Math.min(l*.5-.02,.25),h=Math.min(s-.07,.40),z=-R-.01,y=y0+s*j,p=(u:number,a:number,q=1):P=>[x+u*W,y+.02+h*q*sin(a)**.8,z+R*q*cos(a)],c=dim(net,.7+.8*r()),N=low?4:9
  for(const u of [-1,0,1])for(let i=0;i<N;i++)k.beam(p(u,i/N*PI),p(u,(i+1)/N*PI),.026,L.boards,cane)
  for(let i=0;i<=(low?3:7);i++){const a=i/(low?3:7)*PI*.62;k.beam(p(-1,a),p(1,a),i%3?.009:.020,i%3?L.plain:L.boards,i%3?c:cane)}
  // The net between the bows: a mesh of tarred cord, dark where it is double.
  b.patch(low?2:6,low?2:4,(u,v)=>p(2*u-1,.05+v*PI*.55,.97),L.wicker,(u,v)=>dim(c,.8+.9*(Math.floor(u*6)+Math.floor(v*4))%2*.5),1.1,.8,[0,.4,1]);if(!low)for(let i=0;i<4;i++){const u=-1+2*(i+.5)/4;b.k.beam(p(u-.22,.2),p(u+.22,1.5),.008,L.plain,dim(c,1.5));b.k.beam(p(u+.22,.2),p(u-.22,1.5),.008,L.plain,dim(c,1.5))}
  k.box(x,y+.015,z,2*W+.06,.03,2*R,L.boards,cane);k.face(p(-1,.05,.96),p(1,.05,.96),p(1,1.2,.92),p(-1,1.2,.92),L.plain,[.02,.024,.022])})}
 const floats:readonly C[]=[[.62,.16,.02],[.64,.60,.50],[.05,.18,.32],[.60,.44,.05]];along(b,low?.5:.27,(x,i,n)=>{const y=H-.03-.055*abs(sin(i/n*PI*(b.slim?2:5)));b.turned([x-.05,y,.05],'x',[[.001,0],[.045,.02],[.050,.05],[.045,.08],[.001,.10]],low?5:9,L.plain,floats[i%4])})
}
// —— Things that make you smile ——
// Straw hives on their shelf, a small dark door in each. Nobody is at home on the day.
export const hives=(c:C=[.52,.38,.17]):Body=>b=>{
 const {w,l,r,low,top,low0,parts}=b,H=top-b.lid(),y0=Math.min(.34,H*.38),s=H-y0-.02;b.sill(y0);b.inside(y0,H,-Math.min(l,.58)+.03);for(const x of [-w+.03,w-.03])b.k.box(x,(y0+H)/2,-l/2,.05,H-y0,l-.05,L.boards,old)
 along(b,.60,(x,i,_,q)=>{const R=Math.min(.225,q*.46,l*.44),h=Math.min(s,.46),z=-R-.02,n=low?3:9,k=dim(c,.8+.4*r());b.turned([x,y0,z],'y',Array.from({length:n*2+1},(_,j)=>{const t=j/(2*n),e=R*Math.max(.05,(1-t**2.6))**.5;return [e*(j%2?1.045:.97),t*h] as const}),low?8:16,L.thatch,(y,a)=>dim(k,.82+.3*sin(a*7+y*50+i)));b.disc([x,y0+.055,z+R*1.01],'z',1,.030,low?5:9,L.plain,[.012,.009,.006]);b.k.box(x,y0+.012,z+R+.05,.14,.02,.09,L.boards,lime)
  if(!low&&i)b.k.box(x-q/2,(y0+H)/2,-.05,.05,H-y0,.05,L.boards,old)});void parts
}
// Wool blankets thrown over a rail to air, as many patterns as there are riders.
const wool:readonly (readonly C[])[]=[[[.50,.045,.028],[.62,.56,.44],[.035,.045,.10],[.60,.36,.06]],[[.060,.15,.19],[.62,.56,.44],[.48,.10,.035],[.05,.055,.05]],[[.58,.37,.10],[.40,.045,.03],[.62,.56,.44],[.10,.055,.035]],[[.56,.52,.42],[.05,.10,.20],[.46,.05,.035],[.16,.18,.17]]]
export const blankets=():Body=>b=>{
 const {w,l,r,low,top,low0,parts,at}=b,R=Math.min(.135,l*.36),y=top-R-.004,z=-l/2
 b.log(parts.bark,V(-w-.28,y,z),V(w+.32,y,z),R*.975,.04,.98,1.1,.005);b.log(parts.bark,V(-w-.1,Math.max(low0+.15,.05),-.02),V(w+.14,Math.max(low0+.15,.05),-.02),.15,.05,.98,.95,.01);b.log(parts.bark,V(-w-.05,top*.50,z-.03),V(w+.1,top*.49,z-.03),.105,.08,.9,.95,.01);b.inside(low0,top*.6,-l+.0)
 for(const x of [-w-.12,w+.14,...(b.slim?[]:[0])])for(const e of [-1,1])b.log(parts.bark,V(x+.05*e,at(x,z)-.12,z+e*(l*.5+.08)),V(x-.05*e,y-R*.3,z-e*(abs(x)<.1?.0:R*.75)),.06,.06,.6,1.02,.006)
 let i=0;for(let x=-w+.10;x<w-.5;i++){const W=Math.min(.74+.34*r(),w-.06-x),f=r()*9,drop=top*(.46+.20*r()),set=wool[i%wool.length],n=low?4:10,m=low?6:18,from=b.k.p.length,total=PI*R+drop*1.55,X=x
  b.patch(n,m,(u,v)=>{const s=v*total,front=drop,q=X+W*u+.012*sin(v*7+f),o=.009+.012*(1+sin(u*9+f))*(s<front?1-s/front:s>front+PI*R?(s-front-PI*R)/(total-front-PI*R):0);if(s<front)return [q,y-(front-s)*(1+.03*sin(u*5+f)),z+R+o];if(s>front+PI*R)return [q,y-(s-front-PI*R),z-R-o];const a=(s-front)/R;return [q,y+(R+.0035)*sin(a),z+(R+.008)*cos(a)]},H.cloth,(u,v)=>{const s=v*total/drop,k=Math.floor(s*(low?3:9)+.2),t=s<1?k%9:0;return dim(set[t===1||t===7?1:t===2||t===6?3:t===4?(Math.floor(u*n)%2?1:2):0],.95+.1*r())},W,total,[0,.5,1]);b.carve(from)
  if(!low)for(let q=0;q<9;q++){const u=X+W*(q+.5)/9;b.k.beam([u,y-drop*1.0,z+R+.02],[u+.012*(r()-.5),y-drop-.055,z+R+.024],.007,L.plain,set[1])}
  x+=W+.10+.42*r()}
}
// A carved animal along the top log. Its back is the height of the fence and nothing of it stands higher.
type Row=readonly [x:number,y:number,half:number,wide:number]
const spline=(rows:readonly Row[],t:number)=>{const q=t*(rows.length-1),i=Math.min(rows.length-2,Math.floor(q)),f=q-i,P=(k:number)=>rows[Math.max(0,Math.min(rows.length-1,k))];return [0,1,2,3].map(j=>{const a=P(i-1)[j],b=P(i)[j],c=P(i+1)[j],d=P(i+2)[j];return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*b-a-3*c+d)))})}
const lying=(b:Bench,rows:readonly Row[],s:number,flip:number,y0:number,z:number,colour:(t:number,a:number)=>C,layer:number,nu=30,nv=12)=>{
 const from=b.k.p.length,{low}=b;b.patch(low?Math.round(nu*.45):nu,low?6:nv,(u,v)=>{const [x,y,h,d]=spline(rows,u),a=v*2*PI;return [flip*x*s,Math.min(b.h,y0+(y+h*cos(a))*s),z+d*s*sin(a)]},layer,(u,v)=>colour(u,v*2*PI),1,1,[0,0,1]);
 // patch() lets all light come from the front; a round body has light of its own.
 const k=b.k;for(let i=from;i<k.p.length;i+=9){const [ax,ay,az]=[k.p[i],k.p[i+1],k.p[i+2]],u=[k.p[i+3]-ax,k.p[i+4]-ay,k.p[i+5]-az],q=[k.p[i+6]-ax,k.p[i+7]-ay,k.p[i+8]-az];void u;void q}
 b.carve(from)
}
const bench_=(b:Bench,H:number,birch=false)=>{const {w,l,r,low0,parts,at}=b,n=Math.max(1,Math.round((H-low0)/.30)),s=(H-low0)/n;for(let i=0;i<n;i++)b.log(birch?parts.slab:parts.bark,V(-w-.03-.08*r(),low0+s*(i+.5),-l/2),V(w+.03+.08*r(),low0+s*(i+.5),-l/2),Math.min(s*.52,l*.5),.04,.98,.96+.2*r(),.005,true,birch);for(const x of b.slim?[-w+.22,w-.22]:[-w+.26,0,w-.26])for(const z of [.052,-l-.052])b.log(parts.bark,V(x,at(x,z)-.12,z),V(x,H-.12-.05*r(),z),.052,.07,.6,1.05,.006)}
// Posts between the bench and the rail over it.
const props=(b:Bench,H:number)=>{if(!b.slim)for(const x of [-b.w+.07,b.w-.07])b.log(b.parts.bark,V(x,H-.1,-b.l/2),V(x,b.h-.12,-b.l/2),.085,.04,.6,1,.004)}
export const fish=(back:C,belly:C,spots?:C,size=1):Body=>b=>{
 const {w,l,r}=b,d=Math.min(l*.44,.17)*size,up_=b.slim?b.h:b.h-b.lid()-.02,H=up_-2*d*1.10,long=b.slim?w*1.02:1.35;bench_(b,H);props(b,H)
 const rows:Row[]=[[-1,.0,.02,.02],[-.93,.0,.16,.10],[-.72,.0,.40,.30],[-.35,.0,.55,.44],[.05,.0,.50,.42],[.45,.0,.30,.24],[.74,.0,.15,.10],[.86,.0,.14,.06]],k=2*d,y=up_-k*.5*1.02-.003,one=(x0:number,flip:number,L_:number)=>{
  const at=rows.map(([x,q,h,e])=>[x*L_/k,q,h*.94,e] as Row),from=b.k.p.length,colour=(u:number,a:number)=>{const up=cos(a),c=up>.15?back:up>-.35?mix(back,belly,.65):belly;return u<.16?dim(mix(back,belly,.25),.9):spots&&up>-.2&&bump(3,u*21,a*4)>.40?spots:dim(c,.88+.22*abs(sin(u*70)*cos(a*9)))}
  lying({...b,h:b.h} as Bench,at,k,flip,y-.0,-l/2,colour,craft.paint,34,14);for(let i=from;i<b.k.p.length;i+=3)b.k.p[i]+=x0
  const f=flip,X=(x:number)=>x0+f*x*L_,fin=(p:P[],c:C)=>{for(let i=1;i+1<p.length;i++){b.k.tri(p[0],p[i],p[i+1],L.plain,c)}},C_=dim(back,.8)
  fin([[X(.84),y,-l/2],[X(1.10),y+k*.46,-l/2+.01],[X(1.02),y,-l/2],[X(1.10),y-k*.46,-l/2+.01]],C_);for(const s of [1,-1]){fin([[X(-.55),y-k*.16,-l/2+s*k*.38],[X(-.28),y-k*.30,-l/2+s*k*.62],[X(-.34),y-k*.08,-l/2+s*k*.44]],C_);b.k.box(X(-.84),y+k*.09,-l/2+s*k*.20,.030,.030,.014,L.plain,[.55,.45,.12]);b.k.box(X(-.84),y+k*.09,-l/2+s*k*.205,.016,.016,.018,L.plain,[.01,.01,.01])}
  // Straps of iron hold the carving to its log.
  for(const x of [-.45,.35])b.k.box(X(x),H+.01,-l/2+d*1.2,.05,.05,.04,L.plain,rust)}
 if(b.slim)one(0,r()<.5?1:-1,long);else for(const [x,f] of [[-w*.52,1],[w*.50,1]])one(x,f,1.15)
}
// A long flat reptile the length of the fence, or a seal asleep on a groyne, by their rows.
export const beast=(kind:'caiman'|'seal'|'fox'|'hound',c:C,c2:C):Body=>b=>{
 const {w,l,low}=b,z=-l/2,flip=b.g.num%2?1:-1,put=(rows:readonly Row[],s:number,y:number,x0:number,f:number,colour:(u:number,a:number)=>C,dz=0,nu=34)=>{const from=b.k.p.length;lying(b,rows,s,f,y,z+dz,colour,craft.wood,nu,12);for(let i=from;i<b.k.p.length;i+=3)b.k.p[i]+=x0},k=b.k
 if(kind==='caiman'){
  const R=.155,H=b.h-2*R;bench_(b,H);const y=b.h-R-.004,rows:Row[]=[[-1,-.30,.10,.14],[-.95,-.24,.22,.34],[-.86,-.16,.34,.46],[-.76,-.02,.62,.66],[-.66,.0,.62,.60],[-.50,.0,.86,.98],[-.24,.0,1,1.22],[.02,.0,.98,1.16],[.22,.0,.80,.84],[.46,-.15,.56,.48],[.72,-.30,.40,.28],[1,-.52,.18,.10]].map(([x,a,h,d])=>[x*(w+.10)/R,a,h*.96,d]);put(rows,R,y,0,flip,(u,a)=>dim(cos(a)<-.3?c2:c,(.72+.5*abs(sin(u*95)))*(cos(a)>.75?.8:1)),0,52)
  const X=(x:number)=>flip*x*(w+.10);if(!low)for(let i=0;i<26;i++){const x=-.55+1.45*i/26,q=x>.3?(x-.3)/.7:0,yy=y+R*(.92-.95*q*q-.35*q);for(const s of x>.35?[0]:[-1,1])k.tri([X(x)-.045,yy-.03,z+s*.06-.02],[X(x)+.045,yy-.03,z+s*.06+.02],[X(x)+flip*.02,Math.min(b.h,yy+.012),z+s*.06],L.plain,dim(c,.7))}
  for(const s of [1,-1]){k.box(X(-.78),y+R*.58,z+s*R*.50,.045,.045,.03,L.plain,[.60,.44,.06]);k.box(X(-.78),y+R*.58,z+s*R*.52,.014,.046,.032,L.plain,[.01,.01,.01]);for(let i=0;i<9;i++){const x=X(-.985+.018*i);k.tri([x-.012,y-R*.20,z+s*R*(.30+.02*i)],[x+.012,y-R*.20,z+s*R*(.30+.02*i)],[x,y-R*.42,z+s*R*(.31+.02*i)],L.plain,[.62,.58,.46])}
   for(const x of [-.42,.12]){k.beam([X(x),y-R*.3,z+s*R*.95],[X(x-.03),y-R*.9,z+s*R*1.35],.075,L.boards,dim(c,.8));k.beam([X(x-.03),y-R*.9,z+s*R*1.30],[X(x-.075),y-R*1.05,z+s*R*1.42],.05,L.boards,dim(c,.7))}}
  return
 }
 if(kind==='seal'){
  const R=.215,H=(b.slim?b.h:b.h-b.lid()-.03)-2*R*1.02;piles(true,true)({...b,h:H,top:H} as Bench);props(b,H);const y=H+R*.92,rows:Row[]=[[-1.0,.18,.12,.16],[-.95,.28,.34,.36],[-.84,.42,.42,.44],[-.70,.34,.40,.42],[-.50,.10,.70,.72],[-.18,.0,.92,1.0],[.20,-.10,.84,.92],[.55,-.32,.52,.56],[.84,-.60,.26,.30],[1,-.70,.12,.34]].map(([x,a,h,d])=>[x*4.2,a,h*.96,d])
  for(const [x,f,s,m] of b.slim?[[0,flip,.8,c]] as const:[[-w*.42,1,1,c],[w*.46,1,.78,c2]] as const){put(rows,R*s,H+R*s*.92,x,f,(u,a)=>dim(bump(5,u*17,a*3)>.30&&cos(a)>-.4?mix(m,[.10,.095,.09],.55):m,cos(a)<-.4?1.15:.95),0,30)
   const X=x-f*.90*4.2*R*s,Y=H+R*s*1.46;for(const e of [1,-1]){k.box(X,Y,z+e*R*s*.34,.030*s,.032*s,.02,L.plain,[.012,.012,.012]);k.beam([x-f*.40*4.2*R*s,H+R*s*.50,z+e*R*s*.80],[x-f*.22*4.2*R*s,H+.03,z+e*Math.min(l*.5+.04,R*s*1.1)],.07*s,L.boards,dim(m,.8),.03)}k.box(x-f*1.0*4.2*R*s,Y-.015,z,.03,.024,.045,L.plain,[.02,.018,.018])}
  void y;return
 }
 // Fox or hound: asleep along the log, nose on the paws, tail along the body.
 const long=1.42,R=.205,H=(b.slim?b.h:b.h-b.lid()-.02)-2*R*1.02;bench_(b,H);props(b,H);for(const [x0,f,s] of b.slim?[[0,flip,1]]:[[1.28*flip,-flip,1],[-1.05*flip,-flip,.72],[-1.98*flip,flip,.60]]){const q=R*s*.98,y=H+q*.98,rows:Row[]=([[-3.05,-.42,.16,.18],[-2.80,-.40,.28,.28],[-2.52,-.26,.44,.42],[-2.20,-.12,.52,.52],[-1.85,-.10,.58,.60],[-1.30,.0,.88,.94],[-.40,-.02,.86,.96],[.55,.0,.94,1.08],[1.15,-.18,.70,.90],[1.45,-.45,.36,.60]] as Row[]).map(o=>[o[0]*long,o[1],o[2],o[3]] as Row);
  put(rows,q,y,x0,f,(u,a)=>u<.10||cos(a)<-.62&&u<.7?c2:dim(c,.85+.25*abs(sin(u*60+3*sin(a*5)))))
  // Tail: thick for a fox, a thong for a hound; ears; paws.
  const fat=kind==='fox'?.52:.14,tail:Row[]=[[1.35,-.45,.22,.22],[1.0,-.62,fat*.8,fat*.8],[.4,-.66,fat,fat],[-.3,-.72,fat*.9,fat*.9],[-.8,-.80,fat*.5,fat*.5],[-1.0,-.84,.04,.04]].map(o=>[o[0]*long,o[1],o[2],o[3]] as const);put(tail,q,y,x0,f,u=>u>.74&&kind==='fox'?c2:dim(c,.95),q*1.12,18)
  const X=(x:number)=>x0+f*x*long*q;for(const e of [1,-1]){if(kind==='fox'){k.tri([X(-2.10),y+q*.26,z+e*q*.20],[X(-1.86),y+q*.30,z+e*q*.52],[X(-1.96),Math.min(b.h-.004,y+q*1.05),z+e*q*.42],L.plain,dim(c,.8));k.tri([X(-1.86),y+q*.30,z+e*q*.52],[X(-1.80),y+q*.26,z+e*q*.20],[X(-1.96),Math.min(b.h-.004,y+q*.92),z+e*q*.42],L.plain,[.10,.05,.035])}else k.beam([X(-2.05),y+q*.30,z+e*q*.46],[X(-1.95),y-q*.52,z+e*q*.66],.085*s,L.plain,dim(c,.62),.024)
   k.beam([X(-1.3),y-q*.80,z+e*q*.52],[X(-2.75),y-q*.86,z+e*q*.44],q*.30,L.plain,dim(c,kind==='fox'?.35:1.0));k.beam([X(-2.36),y+q*.10,z+e*q*.44],[X(-2.20),y+q*.06,z+e*q*.505],.012,L.plain,[.02,.015,.012])}
  k.box(X(-3.08),y-q*.36,z,.032,.030,.034,L.plain,[.012,.012,.012])}
}
// —— Narrow ones and green ones ——
// Peat cut last summer, dried on edge, turfs on top.
export const peat=():Body=>b=>{
 const {w,l,r,low,top,low0}=b,H=top-(b.brush?0:.085),n=Math.max(3,Math.round((H-low0)/(low?.26:.125))),s=(H-low0)/n;if(!b.brush)rollEdge(b,H)
 for(let j=0;j<n;j++)along(b,low?.60:.29,(x,i,m,q)=>{const X=x+(j%2?q*.24:-q*.24)+.012*(r()-.5),W=Math.min(q-.012,2*(w-abs(X)));if(W<.06)return;void i;void m;b.k.box(X,low0+s*(j+.5),-l/2+.02*(r()-.5),W,s-.010,l-.03+.03*(r()-.5),L.thatch,[.058,.037,.024],.05*(r()-.5),.72+.75*r())})
}
// The rounded edge of turf on a bank.
function rollEdge(b:Bench,H:number){const {w,l,r,low,top}=b;b.patch(low?8:36,low?4:8,(u,v)=>{const a=PI*v,x=(2*u-1)*(w+.03);return [x,H-.05+(top-H+.05)*sin(a)**.5-.010*(1+sin(x*9+v*3)),-l/2+(l/2+.03+.012*sin(x*7))*cos(a)]},L.hedge,(u,v)=>dim([.105,.125,.034],(.75+.5*r())*(v<.15||v>.85?.65:1)),2*w,l+.2,[0,1,.2])}
export const turfed:Body=b=>{const H=b.top-(b.brush?0:.085);if(!b.brush)rollEdge(b,H);sleepers()({...b,top:H,h:H} as Bench)}
// A clipped hedge between two rails: living wood, cut every week.
export const hedge=(leaf:C=[.050,.095,.024],rail:C=[1,1,1]):Body=>b=>{
 const {w,l,r,low,parts,low0,at}=b,top=b.brush?b.h-.16:b.top-.10,d=l/2+.01
 b.patch(low?10:b.slim?14:44,low?6:16,(u,v)=>{const x=(2*u-1)*w,a=v*3,q=a<1?[low0+(top-.05-low0)*a,d]:a<2?[top-.05+.05*sin((a-1)*PI)**.6,d*(1-2*(a-1))]:[low0+(top-.05-low0)*(3-a),-d],k=.028*bump(6,x*2.1,a*3);return [x,Math.min(top,q[0]+k*.5),-l/2+q[1]*(1+k*1.6)]},L.hedge,(u,v)=>dim(leaf,(.72+.6*r())*(v<.1||v>.9?.6:1)),2*w,3,[0,.3,1]);for(const e of [-1,1])b.k.face([e*w,low0,-l/2-d*e*-1],[e*w,low0,-l/2+d*e*-1],[e*w,top-.05,-l/2+d*e*-1],[e*w,top-.05,-l/2-d*e*-1],L.hedge,dim(leaf,.8))
 b.stained(parts.timber,rail,()=>{for(const y of [Math.max(.12,low0+.2),top*.60])for(const z of [.045,-l-.045])b.beam(-w-.06,w+.06,y-.07,y+.07,z-.03,z+.03,1.05);for(const x of b.slim?[-w+.1,w-.1]:[-w+.1,-w/3,w/3,w-.1])for(const z of [.09,-l-.09])b.log(parts.timber,V(x,at(x,z)-.12,z),V(x,top-.04,z),.052,.03,1.05,1.05,.004);if(!b.brush)b.beam(-w-.06,w+.06,b.top-.11,b.top,-l/2-Math.min(.14,l*.4),-l/2+Math.min(.14,l*.4),1.12)})
}
// A gate of five bars that nobody opens, with its brace and latch.
export const gate=(paint?:C):Body=>b=>{
 const {w,l,r,top,low0,parts,at,low}=b,s=paint?L.boards:-1,z=-l/2,n=b.brush?4:5,bar=(y:number,d:number,z0:number)=>paint?b.k.box(0,y,z0,2*w-.05,d,.045,s,paint,0,.86+.24*r()):b.beam(-w+.02,w-.02,y-d/2,y+d/2,z0-.024,z0+.024,.9+.25*r())
 for(const z0 of b.l>.5?[z+.17,z-.17]:[z+.10,z-.10]){for(let i=0;i<n-1;i++)bar(.16+(top-.30)*i/(n-1),.080,z0);const put=(a:P,c:P)=>b.k.beam(a,c,.075,L.boards,paint??[.30,.26,.21],.03);put([-w+.05,.14,z0+.036],[-w*.05,top-.10,z0+.036]);put([w-.05,.14,z0+.036],[w*.05,top-.10,z0+.036]);for(const x of [-w+.07,0,w-.07])b.k.box(x,(top+.02)/2+.02,z0+.03,.085,top-.12,.035,L.boards,paint??[.30,.26,.21])}
 // The top bar is thick enough for a hoof to respect.
 b.beam(-w-.03,w+.03,top-.10,top,z-Math.min(.17,l*.45),z+Math.min(.17,l*.45),1.15);b.log(parts.bark,V(-w-.05,Math.max(low0+.12,.0),-.02),V(w+.06,Math.max(low0+.12,.0),-.02),.115,.05,.98,1,.008)
 for(const x of [-w-.05,w+.05])b.log(parts.timber,V(x,at(x,z)-.12,z),V(x,top-.01,z),.090,.02,1.05,1.05,.004);if(!low){b.k.box(w-.10,top-.20,z+.24,.16,.03,.02,L.plain,rust);b.k.box(-w+.16,top-.20,z+.24,.26,.045,.012,L.plain,rust);b.k.box(-w+.16,.20,z+.24,.26,.045,.012,L.plain,rust)}
 b.inside(low0,top-.12,-l+.02,w-.05)
}
// Boards of a paddock, black or white, twice one behind the other under a broad cap.
export const boards=(paint:C=[.030,.029,.027],cap:C=[.62,.60,.54]):Body=>b=>{
 const {w,l,r,low0,top,parts,low}=b,t=b.brush?.0:.075,H=top-t
 for(const [z,s] of [[-.05,1],[-l+.05,-1]] as const){for(let i=0;i<4;i++){const y=low0+.16+(H-low0-.22)*(i+.5)/4,j=(i%2?.33:-.33)*w;for(const [x0,x1] of b.slim?[[-w,w]]:[[-w,j-.004],[j+.004,w]])b.k.box((x0+x1)/2,y+.006*(r()-.5),z+.02*s,x1-x0,.165,.035,L.boards,paint,0,.8+.5*r())}
  for(const x of b.slim?[-w+.06,w-.06]:[-w+.06,-w*.33,w*.33,w-.06])b.k.box(x,(low0+H)/2,z-.03*s,.12,H-low0,.10,L.boards,paint)}
 b.inside(low0,H,-l*.5);if(t)b.k.box(0,top-t/2,-l/2,2*w+.16,t,l+.10,L.boards,cap);b.log(parts.bark,V(-w-.08,Math.max(low0+.11,.0),.05),V(w+.1,Math.max(low0+.11,.0),.05),.10,.05,.98,1,.01)
 if(!low&&!b.brush)along(b,.5,x=>b.disc([x,top-t*.5,.052],'z',1,.011,5,L.plain,rust))
}
// Half casks full of green, in a row.
export const tubs=(wood:C=oak):Body=>b=>{
 const {w,l,r,low,top}=b,n=Math.max(1,Math.round(2*w/Math.max(.62,l+.06))),R=Math.min(w/n,l/2+.10)-.006,y0=.10,H=top-(b.brush?-.02:.085)-y0;b.sill(y0)
 for(let i=0;i<n;i++){const x=-w+2*w*(i+.5)/n,c=dim(wood,.8+.45*r()),N=low?10:20;b.turned([x,y0,-l/2],'y',[[R*.84,0],[R*.93,H*.35],[R,H]],N,L.planks,c);for(const q of [.10,.44,.86]){const o=R*(.84+.16*q)+.005;b.turned([x,y0,-l/2],'y',[[o,H*q-.022],[o+.006,H*q-.014],[o+.006,H*q+.014],[o,H*q+.022]],N,L.plain,[.060,.054,.050])}b.turned([x,y0,-l/2],'y',[[R,H],[R-.04,H]],N,L.planks,dim(c,1.2));b.disc([x,y0+H-.05,-l/2],'y',1,R-.03,N,L.plain,[.035,.024,.016]);if(!b.slim&&i)b.k.box(x-R,y0+.05,-l*.15,.05,.10,.3,L.boards,old)}
 if(!b.brush)b.lid()
}
// One wicker basket as large as a cart, with its two handles.
export const basket=(c:C=[.44,.285,.140]):Body=>b=>{
 const {w,l,r,low,top,low0,parts}=b,H=top-(b.brush?0:.09),y0=.09,ring=(t:number,a:number):P=>{const q=.88+.14*t+.03*sin(t*PI),e=.30,x=Math.sign(cos(a))*abs(cos(a))**e,z=Math.sign(sin(a))*abs(sin(a))**e;return [x*w*q,y0+(H-y0)*t,-l/2+z*(l/2+.04)*q]}
 const n=low?14:b.slim?34:64;for(const [a0,out] of [[0,1],[PI,-1]] as const)b.patch(n,low?2:6,(u,v)=>ring(v,a0+PI*u),L.wicker,(u,v)=>dim(c,(.76+.45*r())*(.70+.36*v)),2*w+l,H-y0,[0,0,out]);b.sill(y0)
 // Plaited rim and foot, drawn as a rope of willow.
 for(const [t,q] of [[1,.052],[.60,.030],[.02,.045]] as const){const m=low?14:40;for(let i=0;i<m;i++)b.k.beam(ring(t,i/m*2*PI),ring(t,(i+1)/m*2*PI),q*(1+.16*(i%2)),L.wicker,dim(c,i%2?1.25:.95))}
 for(const e of [-1,1]){const p=(t:number):P=>[e*(w*1.02+.13*sin(t*PI)),H-.06+.02*sin(t*PI)-.16*sin(t*PI)*0-.02,-l/2+(t-.5)*.34];const m=low?4:8;for(let i=0;i<m;i++)b.k.beam(p(i/m),p((i+1)/m),.040,L.wicker,c)}
 if(!b.brush)b.beam(-w,w,top-.09,top,-l/2-Math.min(l*.4,.16),-l/2+Math.min(l*.4,.16),1.1);void parts
}
// A narrow brush laid to a point towards the rider: nothing at its sides but air.
export const wedge=(birch=false):Body=>b=>{
 const {w,l,h,r,top,low0,parts,at}=b,n=Math.max(2,Math.round((top-low0)/.22)),s=(top-low0)/n,big=s/2,nose=-big*1.1,tail=-Math.max(l*.62,.30),k=birch?parts.slab:parts.bark
 b.stained(parts.slab,[1.02,.98,.90],()=>{for(let i=0;i<n;i++){const y=low0+big+i*s,d=.012*i;for(const e of [-1,1])b.log(k,V(e*(w+.015*r()),y,tail-d),V(e*-.03,y+(e>0?.012:0),nose-d),big*1.05,.03,.98,.98+.2*r(),.004,true,birch)}
 const m=Math.max(2,Math.round((top-low0)/.32)),t=(top-low0)/m;for(let i=0;i<m;i++)b.log(k,V(-w-.03,low0+t*(i+.5),-l+t*.46),V(w+.03,low0+t*(i+.5),-l+t*.46),t*.52,.04,.98,.95+.2*r(),.005,true,birch)})
 for(const e of [-1,1])b.log(parts.timber,V(e*(w-.01),at(e*w,-l*.8)-.1,-l*.8),V(e*(w-.01),h-.06,-l*.8),.055,.03,1.05,1.25,.003)
}

// Draws the wings, the boards and the names of lots.ts.
import {M,painted,type Craft,type P2} from '../fences-craft'
import {arc,baluster,cos,feet,max,min,PI,round,sin,type Job} from '../fences-parts'
import {badge,letter,type Sponsor} from '../sponsors'
import {west} from './lorry-west'
import {floor,french,pictures,type French} from '../versailles-fences'
import {chantilly,floor as ground,pictures as drawn,type Domaine} from '../chantilly-fences'
import {floor as shore,labaule,pictures as painted_,type Baulois} from '../labaule-fences'
import {maas,pictures as harbour,quay,type Maas} from '../rotterdam-fences'
import {lorries,nameOf,unwritten,type Form,type Lot} from './lots'
import {grassForms} from './wings-grass'

const hex=(c:number)=>'#'+c.toString(16).padStart(6,'0')
type Pen=CanvasRenderingContext2D
// ---- the sheet of names: a square one with the figure over the name and a long one for each lot, as the painter
// of signs has them. Cells in eighths, for artwork() in fences-paint.ts.
export function lettering(site:number):Record<string,[number,number,number,number,(c:Pen,r:()=>number,w:number,h:number)=>void]>|undefined{
 const list=lorries[site];if(!list)return;if(site===11)return pictures;if(site===12)return drawn;if(site===13)return painted_;if(site===17)return harbour
 const done=new Map<string,number>(),out:ReturnType<typeof lettering>={}
 for(const l of list){
  if(done.has(nameOf(l)))continue
  const i=done.size;if(i>7)break;done.set(nameOf(l),i)
  const s:Sponsor={name:l.name,paper:hex(l.paper??l.body),ink:hex(l.ink??l.edge),face:l.face??0}
  out!['mark '+nameOf(l)]=[(i%4)*2,6-2*(i>>2),2,2,c=>{c.save();c.translate(0,1);c.scale(1/256,-1/256);c.fillStyle=s.paper;c.fillRect(0,0,256,256);c.fillStyle=s.ink;if(l.mark!==undefined)badge(c,l.mark,128,88,46);c.save();c.translate(0,l.mark===undefined?70:134);letter(c,s,372,116,.5*256/372,1);c.restore();c.restore()}]
  out!['line '+nameOf(l)]=[(i%2)*4,3-(i>>1),4,1,c=>{c.save();c.translate(0,1);c.scale(1/1024,-1/256);c.fillStyle=s.paper;c.fillRect(0,0,1024,256);letter(c,s,1024,330*.76,.5,1.5);c.restore()}]
 }
 return out
}
type Pic=(name:string,part?:readonly [number,number,number,number])=>readonly [number,number,number,number]
type Wing=(j:Job,l:Lot,seed:number,pic:Pic)=>void
const wood=()=>M('wood',0x7b6852,{rough:.85,wear:.6}),coat=(c:number,wear=.10)=>painted(c,{wear})
const inset=(p:readonly P2[],cx:number,cy:number,d:number):P2[]=>p.map(([x,y])=>{const a=x-cx,b=y-cy,l=Math.hypot(a,b)||1;return [x-Math.sign(a)*Math.min(Math.abs(a),d*Math.min(1,Math.abs(a)/l*1.5)),y-Math.sign(b)*Math.min(Math.abs(b),d*Math.min(1,Math.abs(b)/l*1.5))]})
// The left wing is the right one in a mirror. What is written on it is turned back.
const turned=(k:Craft)=>k.m.determinant()<0
// The name on the face and on the back, for both sides read it.
const sign=(k:Craft,pic:Pic,l:Lot,x:number,y:number,z:number,s:number,part?:readonly [number,number,number,number],w=s,h=s)=>{const m=M('paint',0xffffff,{art:pic('mark '+nameOf(l),part) as [number,number,number,number],rough:.4,wear:.05});for(const q of [z,-z])k.in(x,y,q,()=>k.face(m,0,0,0,w,h),{ry:q<0?PI:0,flip:turned(k)})}
const round_=(x0:number,x1:number,y0:number,top:number,n:number):P2[]=>{const r=(x1-x0)/2;return [[x0,y0],[x1,y0],...arc((x0+x1)/2,top-r,r,r,0,PI,n)]}
export const forms:Record<Form,Wing>={...grassForms,...west,
 ...Object.fromEntries(Object.entries({...french,...chantilly,...labaule,...maas}).map(([n,f])=>[n,((j,_,seed,pic)=>f(j,seed,pic)) as Wing])) as Record<French|Domaine|Baulois|Maas,Wing>,
 tomb({k,H},l,seed,pic){
  const n=k.low?8:18,W=.43,e=coat(l.edge),b=coat(l.body)
  for(const [x,z,h] of [[.27,.03,H-.03],[.725,-.05,H-.05-.02*(seed%2)]] as const){
   const o=round_(x,x+W,.035,h,n),i=round_(x+.028,x+W-.028,.06,h-.028,n)
   k.cut(e,o,z,.25,{b:.006});k.cut(b,i,z,.262,{b:.004});k.box(coat(0x20262a,.4),x+W/2,.018,z,W-.04,.036,.29,{b:.004})
   k.in(0,0,z,()=>sign(k,pic,l,x+W/2,h-.40,.1325,.366))
   // The grip for the man who carries it.
   k.box(M('rust',0x14120f,{rough:.95,wear:0}),x+W/2,h*.42,z,.10,.026,.2655,{b:0})
  }
 },
 panel({k,H},l,seed,pic){
  const x0=.265,x1=1.135-.04*(seed%2),y0=.07,h=H-.03,e=coat(l.edge),b=coat(l.body),c=(x0+x1)/2
  k.box(b,c,(y0+h)/2,0,x1-x0-.03,h-y0-.03,.052,{b:0});for(const x of [x0+.019,x1-.019])k.box(e,x,(y0+h)/2,0,.038,h-y0,.076,{b:.004});for(const y of [y0+.019,h-.019])k.box(e,c,y,0,x1-x0-.07,.038,.076,{b:.004})
  sign(k,pic,l,c,h-.46,.0268,.76);feet(k,wood(),[x0+.10,x1-.10],.62,.07,.07);for(const x of [x0+.10,x1-.10])k.in(x,0,0,()=>k.beam(wood(),[-.0,.07],[.0,.62],-.045,.045,.030))
 },
 gable({k,H},l,seed,pic){
  const x0=.265,x1=1.0,h=H-.02,s=h-.26,c=(x0+x1)/2,b=coat(l.body),e=coat(l.edge),o:P2[]=[[x0,.05],[x1,.05],[x1,s],[c,h],[x0,s]]
  k.cut(b,o,0,.10,{b:.006});k.bar(e,o,0,.022,.112,true);for(const y of [.62,s-.02])k.box(e,c,y,0,x1-x0-.03,.016,.106,{b:0})
  sign(k,pic,l,c,s-.34,.0515,.62);k.box(coat(0x20262a,.4),c,.025,0,x1-x0-.05,.05,.34,{b:.006})
  // The name again, written up the narrow side towards the poles.
  const m=M('paint',0xffffff,{art:pic('line '+nameOf(l)) as [number,number,number,number],rough:.4,wear:.05});for(const z of [.0522,-.0522])k.in(x0+.075,(.10+s)/2-.32,z,()=>k.face(m,0,0,0,.52,.10,{rz:PI/2}),{ry:z<0?PI:0,flip:turned(k)});void seed
 },
 temple({k,H},l,seed){
  const x0=.27,x1=1.15,c=(x0+x1)/2,m=coat(l.body,.5),d=coat(l.edge,.5),h=H-.03,g=h-.27,f=g-.17
  k.box(d,c,.03,0,x1-x0,.06,.42,{b:.008});k.box(m,c,.085,0,x1-x0-.04,.05,.36,{b:.008})
  // Four columns in front, two of them close together, and the wall of the cella behind.
  for(const x of [x0+.085,x0+.29,x1-.29,x1-.085]){k.turn(m,[[.062,.11],[.062,.135],[.050,.15],[.050,.165],[.046,.18],[.040,f-.10],[.040,f-.085],[.052,f-.075]],x,0,.10,{n:k.low?8:16});for(const e of [-1,1])k.in(x+e*.043,f-.058,.10,()=>k.turn(m,[[0,-.052],[.023,-.052],[.023,.052],[0,.052]],0,0,0,{n:k.low?6:10,rx:PI/2}));k.box(m,x,f-.022,.10,.125,.026,.125,{b:.003})}
  k.box(d,c,(f+.11)/2,-.10,x1-x0-.10,f-.11,.05,{b:0});k.box(M('paint',0x3b342a,{rough:.8,wear:.2}),c,(.95+.11)/2,-.072,.20,.84,.012,{b:0})
  k.box(m,c,f+.075,0,x1-x0,.15,.30,{b:.006});k.box(m,c,g+.005,0,x1-x0+.05,.035,.36,{b:.006})
  k.cut(m,[[x0-.02,g+.02],[x1+.02,g+.02],[c,h]],0,.27,{b:.004});k.bar(d,[[x0-.03,g+.03],[c,h+.004],[x1+.03,g+.03]],0,.034,.35)
  // Letters of the frieze, cut with a V and painted brown.
  const t=l.frieze??'',w=(x1-x0-.10)/max(1,t.length);if(!k.low)[...t].forEach((q,i)=>{const x=x0+.05+w*(i+.5),y=f+.045,H_=.062,ink=M('paint',0x5d4a30,{rough:.8,wear:.3}),go=(p:P2[])=>k.bar(ink,p.map(([u,v]):P2=>[x+(u-.5)*w*.74,y+v*H_]),.151,.007,.004);for(const p of strokes[q]??[])go(p)});void seed
 },
 tower({k,H},l,seed){
  const x0=.30,x1=1.08,c=(x0+x1)/2,m=M('plaster',l.body,{wear:.5,rough:.85}),e=coat(l.edge,.5),h=H-.02,s=h-.20,arch=(x:number,y:number,r:number,t:number):P2[]=>[[x-r,y],[x+r,y],...arc(x,y+t,r,r,0,PI,k.low?5:10)]
  k.cut(m,[[x0-.05,.0],[x1+.05,.0],[x1,.42],[x1,s],[x0,s],[x0,.42]],0,.26,{b:.006,holes:[arch(c-.17,.62,.085,.38),arch(c+.17,.62,.085,.38)]});k.box(m,c,.30,0,.30,.02,.27,{b:0})
  k.box(e,c,s+.02,0,x1-x0+.10,.05,.34,{b:.005});for(let i=0,n=5;i<n;i++){const x=x0+.02+(x1-x0-.04)*i/(n-1);for(const z of [-.125,.125])k.box(e,x,s+.115,z,.10,.15,.07,{b:.004})}
  k.cut(M('paint',0x2a241f,{rough:.9,wear:0}),arch(c,.02,.12,.30),0,.268,{b:0})
  // Where the plaster has come off one sees the brick.
  const q=M('brick',0xb5603a,{wear:.4});for(const [x,y,r] of [[x0+.12,.50,.09],[x1-.10,1.12,.07],[x0+.09,1.24,.06],[x1-.16,.24,.08]] as const)for(const z of [.1312,-.1312])k.in(x,y,z,()=>k.cut(q,Array.from({length:9},(_,i):P2=>[r*(1+.35*sin(i*2.7+seed))*cos(i*.698),r*(.8+.3*cos(i*3.9))*sin(i*.698)]),0,.003,{b:0}),{ry:z<0?PI:0})
 },
 curve({k,H},l,seed,pic){
  const n=k.low?5:12,h=H-.02,x0=.27,b=coat(l.body),e=coat(l.edge),line=(d:number):P2[]=>[[x0+d,.05+d],[1.14-d,.05+d],[1.14-d,.30-d*.4],...Array.from({length:n+1},(_,i):P2=>{const t=i/n;return [x0+.44+.43*(1-t)**2.4-d,.30+(h-.36)*t]}),[x0+.44-d,h-d],[x0+d,h-d]]
  k.cut(b,line(0),0,.16,{b:.006});for(const z of [.0815,-.0815])k.in(0,0,z,()=>k.bar(e,line(.035),0,.014,.004,true));k.box(coat(0x20262a,.4),.68,.03,0,.80,.06,.40,{b:.006});sign(k,pic,l,x0+.22,h-.32,.0808,.38);void seed
 },
 arch({k,H},l,seed){
  const m=M('brick',l.body,{wear:.45,size:.55}),d=M('brick',l.edge,{wear:.45,size:.55}),x0=.27,x1=.86,c=(x0+x1)/2,h=H-.03,r=.17,y=h-.17-.10-r,N=k.low?6:12
  k.cut(m,[[x0,.0],[x1,.0],[x1,h-.29],...arc(c,h-.29,.295,.29,0,PI,N).slice(1,-1),[x0,h-.29]],0,.24,{b:.006,holes:[[[c-r,.98],[c+r,.98],...arc(c,y,r,r,0,PI,N)],[[c-r,.10],[c+r,.10],...arc(c,.62,r,r,0,PI,N)]]})
  for(const [Y,R] of [[y,r],[.62,r]] as const)for(const z of [.122,-.122])for(let i=0,n=k.low?5:11;i<n;i++){const a=PI*(i+.06)/n,q=PI*(i+.94)/n;k.cut(d,[[c+R*cos(a),Y+R*sin(a)],[c+(R+.075)*cos(a),Y+(R+.075)*sin(a)],[c+(R+.075)*cos(q),Y+(R+.075)*sin(q)],[c+R*cos(q),Y+R*sin(q)]],z,.012,{b:0})}
  for(const Y of [.90,h-.31])k.box(d,c,Y,0,x1-x0+.05,.045,.29,{b:.005});for(const [x,q] of [[x1+.12,.80],[x1+.29,.52]] as const){k.box(m,x,q/2,0,.17,q,.22,{b:.006});k.box(d,x,q+.015,0,.19,.03,.26,{b:.005})}void seed
 },
 slats({k,H},l,seed){
  const n=k.low?5:7,x0=.27,w=.11,b=coat(l.body),e=coat(l.edge);for(let i=0;i<n;i++){const x=x0+w*(i+.5),h=(H-.04)*(1-.085*i-.012*i*i);k.box(i%2?e:b,x,(h+.10)/2,0,w-.022,h-.10,.026,{b:.004})}for(const y of [.28,H*.50])k.box(b,x0+n*w/2,y,-.03,n*w,.07,.032,{b:.004});feet(k,b,[x0+.06,x0+n*w-.08],.66,.08,.08);void seed
 }
}
const strokes:Record<string,P2[][]>={V:[[[0,1],[.5,0],[1,1]]],I:[[[.5,0],[.5,1]]],L:[[[.1,1],[.1,0],[.9,0]]],A:[[[0,0],[.5,1],[1,0]],[[.22,.36],[.78,.36]]],B:[[[.1,0],[.1,1],[.7,.95],[.75,.6],[.1,.52],[.85,.45],[.85,.08],[.1,0]]],R:[[[.1,0],[.1,1],[.75,.95],[.78,.58],[.1,.5],[.9,0]]],G:[[[.9,.85],[.5,1],[.08,.7],[.08,.3],[.5,0],[.9,.15],[.9,.5],[.55,.5]]],H:[[[.1,0],[.1,1]],[[.9,0],[.9,1]],[[.1,.5],[.9,.5]]],E:[[[.9,1],[.1,1],[.1,0],[.9,0]],[[.1,.5],[.75,.5]]],S:[[[.9,.85],[.5,1],[.12,.78],[.88,.28],[.5,0],[.1,.15]]],O:[[[.5,0],[.05,.3],[.05,.7],[.5,1],[.95,.7],[.95,.3],[.5,0]]],M:[[[0,0],[.12,1],[.5,.2],[.88,1],[1,0]]],N:[[[.1,0],[.1,1],[.9,0],[.9,1]]],T:[[[.5,0],[.5,1]],[[.05,1],[.95,1]]],'·':[[[.45,.5],[.55,.5]]]}
// ---- under the poles: a board of the same paint with the name in the middle, or the aqueduct itself.
export function board(j:Job,l:Lot,pic:Pic){
 const {k,w,F}=j,h=min(F,.62),b=coat(l.paper??l.body),e=coat(l.edge),z=.03
 if(l.wing==='arch'){aqueduct(j,l,F);return}
 if(l.wing in french&&floor(l.wing as French,j,pic)||l.wing in chantilly&&ground(l.wing as Domaine,j,pic)||l.wing in labaule&&shore(l.wing as Baulois,j,pic)||l.wing in maas&&quay(l.wing as Maas,j,pic))return
 k.box(b,0,.03+(h-.03)/2,z,2*w-.02,h-.03,.05,{b:.004});for(const y of [.045,h-.014])k.box(e,0,y,z,2*w-.02,.028,.062,{b:.003});for(const x of [-w+.45,w-.45])k.box(wood(),x,.02,z,.07,.04,.46,{b:.006})
 // White on white is no name but a clean patch on a board with mud on it.
 if(h>.2&&!unwritten(l)){const H=min(h-.09,.30),m=M('paint',0xffffff,{art:pic('line '+nameOf(l)) as [number,number,number,number],rough:.4,wear:.05});for(const s of [1,-1])k.face(m,0,(h+.03)/2,z+s*.0262,H*4,H,s<0?{ry:PI}:{})}
}
// Two storeys of arches in brick. The upper ones are half as wide.
export function aqueduct({k,w}:Job,l:Lot,F:number){
 const m=M('brick',l.body,{wear:.45,size:.55}),d=M('brick',l.edge,{wear:.45,size:.55}),two=F>.62,z=-.02,h=F-.03,A=two?h*.58:h,n=max(3,round(2*w/.78)),s=2*w/n,N=k.low?5:9
 const row=(y0:number,y1:number,c:number,q:number,foot:number)=>{const t=2*w/c,r=min(t*q,(y1-y0)*.55),Y=y1-.075-r;k.cut(m,[[-w,y0],[w,y0],[w,y1],[-w,y1]],z,.20,{b:.004,holes:Array.from({length:c},(_,i)=>{const x=-w+t*(i+.5);return [[x-r,y0+foot],[x+r,y0+foot],...arc(x,max(y0+foot+.02,Y),r,r,0,PI,N)] as P2[]})})}
 row(.0,A,n,.36,.012);if(two){k.box(d,0,A+.012,z,2*w-.004,.026,.235,{b:.004});row(A+.025,h,n*2,.30,.05)}k.box(d,0,h+.012,z,2*w-.004,.028,.235,{b:.004});void s
}
void baluster

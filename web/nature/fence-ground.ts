// What a course builder does to the ground itself: the face of a step, the log at the lip of a drop, a ditch
// between its boards, and the corner, whose shape is a rule and no idea.
import * as T from 'three'
import type {Course,Gate} from '../../content/courses'
import {clip} from '../mesh'
import {sow} from '../flora'
import {fall,type edgeOf} from './ground-steps'
import {bump,type Bench} from './fence-bench'
const {sin,PI,abs,hypot,cos}=Math,V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
type Edge=NonNullable<ReturnType<typeof edgeOf>>

export function revet(bench:Bench,c:Course,edge:Edge,k:number,plant:boolean){
 const {node,at,l,w,r,low,parts,log,beam}=bench
 // Sleepers or round logs laid one on the other, held by posts on the low side, each course as long as the earth
 // behind it needs, so that the ends step down with the bank.
 const q=edge,rise=q.h,dir=rise>0?1:-1,ze=-(k===7?0:l),half=q.w/2+fall(q),H=abs(rise),round=['heather','alps'].includes(c.land!),tall=round?.27:.235,n=Math.max(2,Math.round((H+.10)/tall)),s=(H+.10)/n
 // z of the outer face on the low side, and how high the earth stands behind it at x.
 const out=rise>0?ze+.05:ze-.15-.05,low_=(x:number)=>at(x,rise>0?ze+.12:ze-.15-.12),top=(x:number)=>at(x,rise>0?ze-.2:ze+.03)
 // The courses lie level on the floor. Where the ground is dug out and rises at both ends, the lower ones are the shorter ones, on a bank the upper ones.
 const flat=q.w/2-.15,f0=low_(-flat),f1=low_(flat),floor=(x:number)=>f0+(f1-f0)*(x+flat)/(2*flat)
 for(let i=0;i<n;i++){
  const y0=-.10+i*s,need=y0+s*.72;let a=-half,b=half
  const bare=(x:number)=>low_(x)>floor(x)+y0+s*.62||top(x)-floor(x)<need-.02
  while(a<0&&bare(a))a+=.06;while(b>0&&bare(b))b-=.06
  a-=.10+.18*r();b+=.10+.18*r();if(b-a<.8)continue
  const last=i===n-1,joint=(i%2?.31:-.36)*half+.3*(r()-.5),lift=last?.025:0
  for(const [x0,x1] of (b-a>5.2&&!last||b-a>6.4)?[[a,joint-.006],[joint+.006,b]]:[[a,b]]){
   if(x1-x0<.4)continue
   const g0=floor(x0)+y0,g1=floor(x1)+y0,light=(.80+.30*r())*(i?1:.8)
   if(round)log(parts.bark,V(x0,g0+s/2+lift,out-dir*(s*.36)+.01*(r()-.5)),V(x1,g1+s/2+lift,out-dir*(s*.36)+.01*(r()-.5)),s*.525,.05,.98,light+.1,.009)
   else beam(x0,x1,g0+.004+lift,g0+s-(last?0:.006)+lift,Math.min(out,out-dir*.20),Math.max(out,out-dir*.20)+0,light*.92,g1-g0,.8)
  }
 }
 // Posts, driven in before the wall and cut off below its lip.
 const m=Math.max(3,Math.round(2*half/1.75))
 for(let i=0;i<=m;i++){
  const x=-half+.35+(2*half-.7)*i/m+.12*(r()-.5),h0=top(x)-low_(x);if(h0<.24)continue
  const z=out+dir*(round?.085:.060);log(round?parts.bark:parts.timber,V(x,low_(x)-.15,z),V(x+.02*(r()-.5),low_(x)+h0*(.86+.08*r()),z-dir*.02),round?.075:.066,.04,round?.6:1.05,.98,.004)
 }
 // Earth has crumbled along the foot, and grass hangs over the lip where no hoof has worn it off.
 const nx=low?14:46,run=2*half
 parts.earth.grid(nx,3,(i,j)=>{
  const x=-half+run*i/nx,e=clip(Math.min(i,nx-i)/3),wide=(.20+.16*bump(H*7,x*1.4,3)+.10*sin(x*5.3+H))*e+.02,z=out+dir*(.02+wide*j/3),y=low_(x)+(.085*e+.05*bump(3,x*2.1,j))*(1-j/3)*(1-j/3)-.012*(j===3?2:0)
  return [x,y,z,x/1.5,z/1.5,.50+.14*bump(8,x*3,j),1.05]
 })
 if(plant&&(!low||H>.5))for(let i=0,n2=low?10:34;i<n2;i++){
  const x=-half+.2+(run-.4)*r(),hoof=clip((abs(x)-w*.42)/(w*.5));if(r()>.16+.84*hoof)continue
  const z=(rise>0?ze-.20:ze+.02+(k===7?0:l+.08))+dir*(k===7||rise>0?-.05-.14*r():.02+.10*r()),k_=.55+.55*r();if(k!==7&&abs(x)<w+.25)continue
  sow(node,r()<.7?'green':'tall',V(x,at(x,z)-.03,z),r()*6.28,V(k_,k_*(.62+.4*r()),k_),['white','white'],.72+.25*r())
 }
}
export function corner(bench:Bench,g:Gate,plant:boolean){
 const {node,at,l,w,h,r,low,parts,log,beam,skew}=bench
 // A corner: courses of sleepers along the front, others along the slanting back, closed at the deep end and
 // decked with boards. The point is a hand wide, as the rules want it. The timber runs on past the flag at the
 // deep end and opens farther, as every builder leaves it: the eye sees a wedge and not a box.
 const p=g.corner!,more=1.15,e=w+more,x0=p>0?-w:-e,x1=p>0?e:w,tip=.14
 const back=(x:number)=>-(tip+(l-tip)*Math.max(0,.5+p*x/(2*w))),deep=-back(p*e)
 const low0=Math.min(at(x0,0),at(x1,0),at(p*e,-deep),at(p*w,-l),0)-.10,n=Math.max(3,Math.round((h-.07-low0)/.235)),s=(h-.07-low0)/n
 for(let i=0;i<n;i++){
  const y=low0+i*s,light=.80+.32*r()
  beam(x0-.01*r(),x1+.01*r(),y+.004,y+s-.004,-.13,0,light)
  skew(x0,back(x0)+.06,x1,back(x1)+.06,y+.004,y+s-.004,.12,light*.9)
  skew(p*(e-.07),-.10,p*(e-.07),-deep+.09,y+.004,y+s-.004,.13,.75+.3*r())
 }
 // The deck: boards along the front, each ending where the back cuts it off.
 const m=Math.max(6,Math.round(deep/.17)),d=deep/m
 for(let i=0;i<m;i++){
  const z1=-i*d,z0=z1-d+.008,t=clip((-z0-tip)/(deep-tip))*(x1-x0),a=p>0?Math.min(x1-.12,x0+t):x0-.03,b=p>0?x1+.03:Math.max(x0+.12,x1-t)
  beam(i?a:x0-.03,i?b:x1+.03,h-.07,h,z0,z1+(i?0:.03),.92+.26*r(),0,.9)
 }
 skew(x0-.02,back(x0)-.01,x1+.02,back(x1)-.01,h-.16,h+.004,.10,1.12)
 for(const x of [-w+.12,0,w-.12,p*(e-.12)])log(parts.timber,V(x,at(x,.055)-.12,.055),V(x+.015*(r()-.5),h-.12-.05*r(),.055),.056,.05,1.05,.95,.004)
 // Fir on the part beyond the flag: nobody is to jump there. The model hangs down from its tips.
 if(plant)for(const [u,z,k_] of [[.30,.30,.9],[.74,.26,1.05],[.72,.68,1.]] as const)sow(node,'brush',V(p*(w+more*u),h-.03+.44*.75*k_,-deep*z),r()*.5,V(.62,.75*k_,1.5),['white','white'],.8+.3*r())
 void low
}
// One great trunk, bedded on sleepers set into the platform.
export function lipLog(bench:Bench){
 const {at,l,w,h,r,parts,log,beam}=bench
 // The log at the lip of a drop: one great trunk, bedded on sleepers set into the platform.
 const R=Math.min(l*.5,h*.30),foot=h-2*R*.97,n=Math.max(1,Math.round((foot+.08)/.23)),s=(foot+.08)/n
 for(let i=0;i<n;i++)beam(-w+.05+.03*r(),w-.05-.03*r(),-.08+i*s+.004,-.08+(i+1)*s-.004,-l+.03,-.03,.78+.3*r())
 log(parts.bark,V(-w-.10,h-R,-l/2),V(w+.12,h-R,-l/2),R*.965,.035,.98,1.08,.006)
 for(const x of [-w+.34,w-.34])for(const z of [.045])log(parts.bark,V(x,at(x,z)-.12,z),V(x+.02,h-R*1.05,z),.060,.07,.6,1.02,.005)
}
export function ditch(bench:Bench,g:Gate){
 const {at,l,w,r,low,parts,log,beam,stone}=bench
 // Open earth between boards. The boards mark both judged edges.
 const nx=low?16:44,nz=low?6:14,seed=r()*30
 parts.earth.grid(nx,nz,(i,j)=>{
  const x=-w+g.w*i/nx,z=-l*j/nz,q=2*j/nz-1,damp=.40+.34*q*q
  return [x,at(x,z)-.315+.05*bump(seed,x*2.3,z*2.9)+.03*q*q,z,x/1.5,z/1.5,damp,1.05]
 })
 for(let i=0;i<(low?14:34);i++){
  const q=r()*r()*.42*(r()<.5?-1:1),x=(r()-.5)*(g.w-.3),z=-l*(.5+q),a=.03+.075*r()*r()
  stone(bench.slabs,x,at(x,z)-.30,z,a,a*.62,a*.8,r()*6,.5+.25*r(),3)
 }
 // Follow the slope in short lengths.
 const n=low?2:4
 for(let i=0;i<n;i++){
  const x0=-w+g.w*i/n,x1=-w+g.w*(i+1)/n
  for(const z of [.068,-l-.068]){
   const y=at(x0,z),rise=at(x1,z)-y,light=.86+.2*r()
   beam(x0-.01,x1+.01,y-.15,y+.075,z-.066,z+.066,light,rise,.3)
   beam(x0-.01,x1+.01,y-.42,y-.145,z-.058,z+.058,light*.62,rise,.2)
  }
 }
 for(const s of [-1,1])for(const [y0,y1,t] of [[-.43,-.13,.6],[-.16,.07,.9]])log(parts.timber,V(s*(w+.055),at(s*w,0)+(y0+y1)/2,.07),V(s*(w+.055),at(s*w,-l)+(y0+y1)/2,-l-.07),(y1-y0)*.5,0,1.05,t,.004,false)
}

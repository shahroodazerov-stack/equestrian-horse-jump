// Tents for hire as they stand at every summer show, all in white cloth over tubes: the pagoda of the traders with
// its drawn-up peak, the open tent with sloping ends and a ridge, and the long frame tent of the guests with its
// straight gables. Roofs are pulled tight, so they fall in a hollow curve; each bay has its own seam and its own dirt.
import type * as T from 'three'
import {Body,type P3} from '../body'
import {Face,membrane} from '../joinery'
import {lot} from '../lived'
import {paint} from '../surfaces'

const {PI,cos,floor,hypot,max,min,round,sin}=Math
const cloth=(c=0xf2f2ee)=>paint('canvas',c),tube=()=>paint('zinc',0xdfe2e2)
type Look={low:boolean,r:()=>number,c?:number}
const dirt=(b:Body,k:number,draw:()=>void)=>{const was=b.hue;b.hue=[k,k*.998,k*.985];draw();b.hue=was}
// A curtain tied back to its post: gathered in the middle, wide at the hem.
export function curtain(b:Body,x:number,y0:number,y1:number,z:number,o:Look,s=1){
 const h=y1-y0,k=.9+.1*o.r(),m=cloth(o.c),p=[[.17,y0+.03],[.12,y1-h*.72],[.075,y1-h*.52],[.13,y1-h*.25],[.16,y1]].map(([r,y])=>[r*s,y])
 dirt(b,k,()=>b.turn(m,x,z,p,o.low?4:7))
}
// The roof over a plan of l by w: the ridge lies `ridge` long over its middle, none makes the peak of a pagoda.
// `curve` above 1 lets the cloth hang in between eave and ridge. The band below the eave hangs `band` deep.
// welds: a big roof one rides past. It is made of lengths a man can carry, lapped where they are welded, and creases run up it from every post.
export function canopy(f:Face,o:Look&{l:number,w:number,h:number,rise:number,ridge?:number,curve?:number,band?:number,sag?:number,both?:boolean,welds?:boolean}){
 const {b}=f,{l,w,h,rise,low}=o,R=(o.ridge??0)/2,c=o.curve??1.7,m=cloth(o.c),nv=low?2:c>1.5?6:3,sag=o.sag??0,both=o.both!==false,welds=!!o.welds&&!low,seed=round(f.x*7+f.z*3),peak=!R&&c>1.5
 const E:[number,number][]=[[-l/2,w/2],[l/2,w/2],[l/2,-w/2],[-l/2,-w/2]],T_:[number,number][]=[[-R,0],[R,0],[R,0],[-R,0]]
 for(let i=0;i<4;i++){
  const a=E[i],d=E[(i+1)%4],p=T_[i],q=T_[(i+1)%4],long=hypot(d[0]-a[0],d[1]-a[1]),bays=low?1:max(1,round(long/5))
  const lie=(t:number,v:number,lift=0):P3=>{
   const e=[a[0]+(d[0]-a[0])*t,a[1]+(d[1]-a[1])*t],s=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],k=min(1,max(0,v))
   let y=h+rise*k**c-sag*sin(PI*((t*bays)%1))*(1-k)+lift
   if(welds){const n=min(bays-1,floor(t*bays)),x=t*bays-n,g=lot([n,i,seed],9),o_=4*x*(1-x),w_=k*(1-k)*4;y+=o_*(.030*sin(x*(19+8*g)+k*(5-9*g)+g*6)*w_**.4*(1.1-k)+.022*sin((x-.5)*(9+5*g)*(1.7-k)+g*9)*(1-k)-.05*w_)}
   // Cloth that a mast draws up is square only along the eave. It tapers into a round neck, and its four edges are gone halfway up.
   let g_=1;if(peak){const n=min(1,k/.6);g_=1+(1.05/hypot(2*e[0]/l,2*e[1]/w)-1)*n*n*(3-2*n)}
   return f.at((e[0]+(s[0]-e[0])*k)*g_,y,(e[1]+(s[1]-e[1])*k)*g_)}
  for(let j=0;j<bays;j++)dirt(b,.90+.10*o.r(),()=>membrane(b,m,(u,v)=>lie((j+u)/bays,v),low?1:welds?14:bays>1?2:peak?5:3,welds?9:nv,both))
  if(welds)for(let j=1;j<bays*2;j++){
   // The lap of two lengths, double and therefore greyer: from the post a broad one with the rope under it, between two posts a narrow one.
   const t=j/(bays*2),post=j%2===0,wide=(post?.17:.08)/long;dirt(b,post?.74:.84,()=>membrane(b,m,(u,v)=>lie(t+(u-.5)*wide*(1+2.2*v),.005+.97*v,.011),1,9))}
  if(welds)for(const [v,k] of [[.012,.80],[.30,.93],[.62,.93]] as const)dirt(b,k,()=>membrane(b,m,(u,w_)=>lie(u,v+(w_-.5)*.10/max(1,rise),.008),bays*8,1))
  const g=o.band??.24;if(g)b.leaf(m,f.at(a[0],h-g,a[1]),f.at(d[0],h-g,d[1]),f.at(d[0],h+.01,d[1]),f.at(a[0],h+.01,a[1]))
 }
}
export type Open={walls?:string,curtains?:boolean,posts?:number}
// A pagoda of w by d; bare is one without a knob on its mast. walls: f r k l say which sides are closed, f is the front. One of them may be rolled up a little.
export function pagoda(b:Body,x:number,y:number,z:number,yaw:number,w:number,o:Look&Open&{d?:number,h?:number,peak?:number,curve?:number,bare?:boolean}){
 const f=new Face(b,x,y,z,yaw),d=o.d??w,h=o.h??2.45,rise=(o.peak??.62)*min(w,d),t=tube(),m=cloth(o.c)
 canopy(f,{...o,l:w,w:d,h,rise,curve:o.curve??2.1,both:!o.low});if(!o.bare)b.turn(t,x,z,[[.05,y+h+rise-.1],[.03,y+h+rise+.12],[0,y+h+rise+.2]],o.low?4:6)
 for(const u of [-1,1])for(const v of [-1,1]){const a=u*(w/2-.05),c=v*(d/2-.05);f.box(t,a-.04,a+.04,0,h,c-.04,c+.04,'tb');if(o.curtains&&!o.low){const p=f.at(a-u*.14,0,c-v*.05);curtain(b,p[0],p[1],p[1]+h-.1,p[2],o)}}
 for(const s of o.walls??''){const g=s==='f'?f.turned(0,0,d/2,0):s==='k'?f.turned(0,0,-d/2,PI):s==='r'?f.turned(w/2,0,0,PI/2):f.turned(-w/2,0,0,-PI/2),W=(s==='f'||s==='k'?w:d)/2-.05,k=.86+.12*o.r(),up=o.r()<.2?.35*o.r():.02;dirt(b,k,()=>b.leaf(m,g.at(-W,up),g.at(W,up+(up>.1?.12:0)),g.at(W,h-.06),g.at(-W,h-.06)))}
}
// An open tent with sloping ends, posts all round and curtains tied to every one of them.
export function open(b:Body,x:number,y:number,z:number,yaw:number,l:number,w:number,o:Look&Open&{h?:number,rise?:number,bays?:number,welds?:boolean}){
 const f=new Face(b,x,y,z,yaw),h=o.h??2.7,rise=o.rise??w*.34,n=o.bays??max(1,round(l/5)),k=max(1,round(w/5)),t=tube()
 canopy(f,{...o,l,w,h,rise,ridge:max(0,l-w),curve:1.22,band:.34,sag:.06})
 const post=(u:number,v:number)=>{f.box(t,u-.06,u+.06,0,h,v-.06,v+.06,'tb');if(o.curtains!==false){const p=f.at(u,0,v);curtain(b,p[0],p[1],p[1]+h-.12,p[2],o,1.25)}}
 for(let i=0;i<=n;i++)for(const s of [-1,1])post(-l/2+.1+(l-.2)*i/n,s*(w/2-.1));for(let i=1;i<k;i++)for(const s of [-1,1])post(s*(l/2-.1),-w/2+w*i/k)
}
// The frame tent: a hall of aluminium in bays of five metres with a plain roof of cloth. u runs along its ridge,
// the front is its long side on +o. open says which long sides have no wall; gables stay with the caller.
export function frame(b:Body,x:number,y:number,z:number,yaw:number,l:number,w:number,o:Look&{h?:number,rise?:number,bay?:number,open?:string,floor?:number,wall?:number}){
 const f=new Face(b,x,y,z,yaw),h=o.h??3.4,rise=o.rise??w*.17,n=max(1,round(l/(o.bay??5))),t=tube(),m=cloth(o.c),low=o.low,F=o.floor??0,side=o.open??'f'
 const lie=(u:number,s:number,v:number,lift=0):P3=>{const x=(u+l/2)/l*n,i=min(n-1,max(0,floor(x))),q=x-i,g=lot([i,s,round(f.x)],7),o_=max(0,4*q*(1-q)),e=(1-v)**2.2;return f.at(u,h+rise*v-.05*sin(PI*q)*sin(PI*v)+lift+(low?0:o_**.6*(.018*sin(q*(24+9*g)-v*(4-7*g)+g*6)*(.3+.7*e)+.012*sin((q-.5)*(12+6*g)*(.6+v)+9*g))),s*(w/2+.35)*(1-v))}
 for(let i=0;i<n;i++){const u0=-l/2+l*i/n,u1=u0+l/n;dirt(b,.91+.09*o.r(),()=>{for(const s of [-1,1])membrane(b,m,(u,v)=>{const q=s>0?u:1-u;return lie(u0+(u1-u0)*q,s,v)},low?1:12,low?1:7,true)})
  // Between two portals the cloth is two lengths with a lap, and where a purlin lies close under it a paler light comes through: a grey stripe along the bay.
  if(!low)for(const s of [-1,1]){const g=lot([i,s,3],8),c=u0+(u1-u0)*(.5+.06*(g-.5));dirt(b,.80,()=>membrane(b,m,(u,v)=>lie(c+(s>0?u-.5:.5-u)*.07,s,.004+.99*v,.012),1,7));for(const [v,k,w_] of [[.03,.82,.11],[.34,.94,.34],[.34,.86,.13],[.68,.94,.34],[.68,.86,.13]] as const)dirt(b,k,()=>membrane(b,m,(u,q)=>lie(u0+.06+(u1-u0-.12)*(s>0?u:1-u),s,v+(q-.5)*w_/(w/2),.007+.002*(k<.9?1:0)),8,1))}
  // The seam where two sheets meet in the groove of the frame.
  if(!low)for(const s of [-1,1])b.quad(paint('canvas',0xc2c3bf),...(s>0?[f.at(u1-.05,h+.012,s*(w/2+.35)),f.at(u1+.05,h+.012,s*(w/2+.35)),f.at(u1+.05,h+rise+.012,0),f.at(u1-.05,h+rise+.012,0)]:[f.at(u1+.05,h+.012,s*(w/2+.35)),f.at(u1-.05,h+.012,s*(w/2+.35)),f.at(u1-.05,h+rise+.012,0),f.at(u1+.05,h+rise+.012,0)]) as [P3,P3,P3,P3])
  for(const s of [-1,1])b.leaf(m,f.at(u0,h-.3,s*(w/2+.36)),f.at(u1,h-.3,s*(w/2+.36)),f.at(u1,h+.01,s*(w/2+.36)),f.at(u0,h+.01,s*(w/2+.36)))}
 for(let i=0;i<=n;i++){const u=-l/2+.09+(l-.18)*i/n;for(const s of [-1,1])f.box(t,u-.09,u+.09,0,h,s*w/2-.09,s*w/2+.09,'tb');if(!low)for(const s of [-1,1])b.bar(t,f.at(u,h-.05,s*w/2),f.at(u,h+rise-.12,0),.10,.22)}
 if(!side.includes('k'))f.box(o.wall===undefined?m:paint('canvas',o.wall),-l/2,l/2,F,h,-w/2,-w/2+.06,'lrb')
 return f
}
// A garden umbrella of two metres and a half. shut is how it stands in the evening or in the wind.
export function parasol(b:Body,x:number,y:number,z:number,o:Look&{size?:number,h?:number,shut?:boolean}){
 const s=o.size??1.5,h=o.h??2.55,m=cloth(o.c??0xf3efe2),n=o.low?5:8,a0=o.r()*2,W=paint('timber',0xa98458),lean=.04*(o.r()-.5)
 b.pipe(W,[[x,y,z],[x+lean,y+h+.08,z]],.022,o.low?3:5);b.turn(paint('concrete',0x8f8d86),x,z,[[.27,y],[.27,y+.07],[0,y+.08]],o.low?5:9)
 if(o.shut){dirt(b,.9+.1*o.r(),()=>b.turn(m,x+lean*.7,z,[[.07,y+.95],[.15,y+1.15],[.10,y+1.6],[.13,y+2.0],[.05,y+h],[0,y+h+.05]],o.low?4:7));return}
 const P=(i:number,k:number):P3=>{const a=a0+2*PI*i/n;return [x+lean+s*k*cos(a),y+h-.52*k**1.25,z+s*k*sin(a)]}
 for(let i=0;i<n;i++)dirt(b,.92+.08*(floor(i*1.7)%2),()=>{b.leaf(m,P(i,1),P(i+1,1),P(i+1,.5),P(i,.5));b.tri(m,P(i,.5),P(i+1,.5),P(0,0));b.tri(m,P(i+1,.5),P(i,.5),P(0,0));const p=P(i,1),q=P(i+1,1);b.leaf(m,[p[0],p[1]-.14,p[2]],[q[0],q[1]-.14,q[2]],q,p)})
}
// White pales with round heads, two rails behind them: the garden fence that caterers bring in panels.
export function pickets(b:Body,p:readonly [number,number],q:readonly [number,number],o:{low:boolean,y?:number,h?:number,m?:T.Material,r:()=>number}){
 const l=hypot(q[0]-p[0],q[1]-p[1]),f=new Face(b,p[0],o.y??0,p[1],Math.atan2(-(q[1]-p[1]),q[0]-p[0])),m=o.m??paint('timber',0xefeeea),h=o.h??1.0,n=max(1,round(l/(o.low?.42:.155))),w=o.low?.13:.036
 for(const v of [.28,.74])f.box(m,0,l,v*h-.035,v*h+.035,-.045,-.015,'lr')
 for(let i=0;i<=n;i++){const u=l*i/n,t=h+.012*o.r();b.leaf(m,f.at(u-w,.05),f.at(u+w,.05),f.at(u+w,t-.05),f.at(u-w,t-.05));if(!o.low)b.leaf(m,f.at(u-w,t-.05),f.at(u+w,t-.05),f.at(u+w*.4,t),f.at(u-w*.4,t))}
 for(let i=0,k=max(1,round(l/2.4));i<=k;i++){const u=l*i/k;f.box(m,u-.045,u+.045,0,h+.1,-.05,.03,'b')}
}

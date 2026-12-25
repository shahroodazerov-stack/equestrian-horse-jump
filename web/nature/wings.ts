// What stands to the left and right of a cross-country fence: every builder
// makes one side of one idea, three metres wide and as tall as a rider or
// taller, so that a fence has an outline of its own long before its rails can
// be made out. x runs outwards from the flag, z towards the rider who is coming.
import type {Kind} from '../flora'
import * as T from 'three'
import {Kit,L,lathe,roof,type C,type P} from '../wild-houses'
import {noise} from '../wild-relief'
import {owl} from './carvings'
import {gourd} from './gourd'
import {deer} from './stag'
import {squirrel} from './squirrel'
import {skep} from './skep'
import {swan} from './swan'
import {climber,leaflets,rose} from './climber'
import {sheafload} from './sheaves'
import {squares} from './hay'
import {H,form} from './crafted'
import {limb,tone} from './place-kit'
import type {More} from './props'

export type Site={side:1|-1,low:boolean,q:()=>number,
 // Build something at a place beside the flag. The ground is found for it.
 put:(x:number,z:number,turn:number,build:(k:Kit)=>void,more?:{up?:number,tip?:number,size?:number})=>void
 // A real thing in its own size (web/nature/props.ts). x and z as in put, everything else in metres.
 prop:(name:string,x:number,z:number,turn?:number,more?:More)=>void
 // A group round one middle: places in metres, x along it and z towards the rider, y through `up`.
 lay:(x:number,z:number,turn:number,build:(p:(name:string,dx:number,dz:number,turn?:number,more?:More)=>void)=>void)=>void
 // A bed of flowers from the shared plants: light enough to stand in numbers.
 bed:(x:number,z:number,size:number,up?:number,tall?:number)=>void
 // One plant of the open country in its own colours.
 grow:(kind:Kind,x:number,z:number,size:number)=>void}
export type Wing=(s:Site)=>void
const {sin,cos,PI,abs,hypot,min,max,round}=Math,tau=2*PI

// Corners that lie together share their light when they turn less than about 50 degrees.
export function soft(k:Kit,from=0,edge=.62){
 const m=new Map<string,number[]>(),n=k.n.slice(from*3),key=(i:number)=>round(k.p[3*i]*400)+','+round(k.p[3*i+1]*400)+','+round(k.p[3*i+2]*400)
 for(let i=from;i<k.p.length/3;i++){const a=key(i),l=m.get(a);if(l)l.push(i);else m.set(a,[i])}
 for(const l of m.values())for(const i of l){
  let x=0,y=0,z=0;const o=3*(i-from);for(const j of l){const p=3*(j-from);if(n[o]*n[p]+n[o+1]*n[p+1]+n[o+2]*n[p+2]>edge){x+=n[p];y+=n[p+1];z+=n[p+2]}}
  const w=hypot(x,y,z)||1;k.n[3*i]=x/w;k.n[3*i+1]=y/w;k.n[3*i+2]=z/w
 }
}
// A body drawn along a curve in the plane of x and y: high and deep at every point.
export function sweep(k:Kit,pts:readonly (readonly [number,number])[],size:readonly (readonly [number,number])[],n:number,l:number,t:C|((a:number,i:number)=>C),sub=3,z=0){
 const at=(a:readonly (readonly number[])[],u:number,j:number)=>{const i=min(a.length-2,Math.floor(u)),f=u-i,[p,q,r,s]=[-1,0,1,2].map(o=>a[max(0,min(a.length-1,i+o))][j]);return q+.5*f*(r-p+f*(2*p-5*q+4*r-s+f*(3*q-p-3*r+s)))}
 const rows=(pts.length-1)*sub,from=k.p.length/3,ring:P[][]=[]
 for(let i=0;i<=rows;i++){
  const u=i/sub,x=at(pts,u,0),y=at(pts,u,1),dx=at(pts,min(pts.length-1,u+.05),0)-at(pts,max(0,u-.05),0),dy=at(pts,min(pts.length-1,u+.05),1)-at(pts,max(0,u-.05),1),w=hypot(dx,dy)||1,h=max(.004,at(size,u,0)),d=max(.004,at(size,u,1))
  ring.push(Array.from({length:n+1},(_,j)=>{const a=j/n*tau;return [x-dy/w*h*cos(a),y+dx/w*h*cos(a),z+d*sin(a)] as P}))
 }
 for(let i=0;i<rows;i++)for(let j=0;j<n;j++)k.face(ring[i][j+1],ring[i][j],ring[i+1][j],ring[i+1][j+1],l,typeof t==='function'?t((j+.5)/n*tau,i/rows):t,1,[j*.13,i*.13])
 soft(k,from,.2)
}
// A shape sawn from a thick board.
export function board(k:Kit,p:readonly (readonly [number,number])[],thick:number,l:number,t:C,z=0){
 const v=p.map(([x,y])=>new T.Vector2(x,y));if(T.ShapeUtils.area(v)<0)v.reverse()
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(v,[])){const q=(i:number,s:number):P=>[v[i].x,v[i].y,z+s*thick/2],u=(i:number)=>[v[i].x,v[i].y];k.tri(q(a,1),q(b,1),q(c,1),l,t,u(a),u(b),u(c));k.tri(q(a,-1),q(c,-1),q(b,-1),l,t,u(a),u(c),u(b),.8)}
 for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length];k.face([a.x,a.y,z+thick/2],[a.x,a.y,z-thick/2],[b.x,b.y,z-thick/2],[b.x,b.y,z+thick/2],l,t,.72)}
}
// Single shoots along the cut, most of them where the outline stands against the light. `at` gives a place and the way
// out of the hedge, `many` how many shoots, `size` how long they are.
const chance=(i:number,j:number)=>{const v=sin(i*12.9898+j*78.233)*43758.5453;return v-Math.floor(v)}
export function shoots(k:Kit,many:number,at:(i:number,q:(j:number)=>number)=>[P,P],t:C,seed=0){
 const beech=t[1]<=t[0]*1.3,e=beech?.125:.100
 for(let i=0;i<many;i++){
  const q=(j:number)=>chance(i+seed*17.3,j+1),[p,n]=at(i,q),L=e*(.55+.75*q(11)),d=[n[0]+(q(12)-.5)*1.3,n[1]*.8+.45+.5*q(13),n[2]+(q(14)-.5)*1.3],w=hypot(d[0],d[1],d[2])||1,D=d.map(v=>v/w*L)
  // Across the shoot, turned about it by chance.
  const a=[D[1]*n[2]-D[2]*n[1],D[2]*n[0]-D[0]*n[2],D[0]*n[1]-D[1]*n[0]],b=[a[1]*D[2]-a[2]*D[1],a[2]*D[0]-a[0]*D[2],a[0]*D[1]-a[1]*D[0]],f=q(15)*PI,la=hypot(a[0],a[1],a[2])||1,lb=hypot(b[0],b[1],b[2])||1,h=L*(beech?.42:.30),S=[0,1,2].map(j=>(a[j]/la*cos(f)+b[j]/lb*sin(f))*h)
  const c=(s:number,u:number):P=>[p[0]-n[0]*.012+S[0]*s+D[0]*u,p[1]-n[1]*.012+S[1]*s+D[1]*u,p[2]-n[2]*.012+S[2]*s+D[2]*u],from=k.p.length/3
  k.tri(c(-1,0),c(1,0),c(1,1),L_,t,[-1,0],[1,0],[1,1]);k.tri(c(-1,0),c(1,1),c(-1,1),L_,t,[-1,0],[1,1],[-1,1])
  for(let j=from;j<k.p.length/3;j++){k.n[3*j]=n[0];k.n[3*j+1]=n[1];k.n[3*j+2]=n[2]}
 }
}
const L_=L.shoot
// Hedge with a gently uneven face. Every side is cut straight, no edge is sharp. `bare` is the end that is kept shaved
// (-1 or 1 along x), because a horse passes there: no shoot stands into a gate.
export function hedge(k:Kit,x:number,y0:number,z:number,w:number,h:number,d:number,t:C,low:boolean,turn=0,bare=0){
 const from=k.p.length/3,e=low?.75:.36,cs=cos(turn),sn=sin(turn),nx=max(2,round(w/e)),ny=max(2,round(h/e)),nz=max(2,round(d/e))
 const p=(a:number,b:number,c:number):P=>{const r=.10,X=a*w/2,Y=b*h,Z=c*d/2,in_=1-r*(Math.max(0,abs(a)-.7)/.3)**2*(max(0,abs(c)-.7)/.3)**2*2.2-.10*(max(0,b-.86)/.14)**2*(max(abs(a),abs(c))>.8?1:0),k_=1+.05*(noise(X*2.1+x*3+7,Y*2.3+Z*1.7)-.5)/max(.3,min(w,d)/2);const u=X*in_*k_,v=Z*in_*(1+.09*(noise(X*1.9+3,Y*2.1+Z*3)-.5)/max(.4,d/2));return [x+u*cs+v*sn,y0+Y*(1+.018*(noise(X*1.7+x,Z*2)-.5)),z-u*sn+v*cs]}
 const side=(n:number,m:number,f:(a:number,b:number)=>P,flip:boolean,shade=1)=>{for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=[f(i/n,j/m),f((i+1)/n,j/m),f((i+1)/n,(j+1)/m),f(i/n,(j+1)/m)];k.face(...(flip?[q[1],q[0],q[3],q[2]]:q) as [P,P,P,P],L.hedge,t,shade*(.70+.36*(j+1)/m))}}
 side(nx,ny,(a,b)=>p(2*a-1,b,1),false);side(nx,ny,(a,b)=>p(2*a-1,b,-1),true);side(nz,ny,(a,b)=>p(1,b,1-2*a),false);side(nz,ny,(a,b)=>p(-1,b,1-2*a),true)
 side(nx,nz,(a,b)=>p(2*a-1,1,1-2*b),false,1.12);soft(k,from)
 if(low||k.far)return
 // Most of them along the upper edges and the four corners, where the outline stands against the light, the rest over the faces.
 const post=round(h*30),rim=post+round((w+d)*44),wide=round((w+d)*h*(t[1]<=t[0]*1.3?44:13)),lid=t[1]<=t[0]*1.3?round(w*d*26):0,out=(a:number,b:number,c:number,n:P):[P,P]=>[p(a,b,c),[n[0]*cs+n[2]*sn,n[1],n[2]*cs-n[0]*sn]]
 shoots(k,rim+wide+lid,(i,q)=>{if(i>=rim+wide)return out((2*q(2)-1)*(bare?.84:1),1,1.9*q(3)-.95,[.3*(q(4)-.5),1,.3*(q(5)-.5)]);const long_=q(0)*(w+d)<w,s=!long_&&bare?-bare:q(1)<.5?-1:1,u=(2*q(2)-1)*(bare?.84:1),edge=i<rim,b=edge?.90+.10*q(3):.06+.9*q(3),up=edge?.9:.1,flat=edge&&q(4)<.4
  if(i<post){const sx=bare?-bare:q(1)<.5?-1:1,sz=q(2)<.5?-1:1;return out(sx,.05+.93*q(3),sz,[sx*.7,.12,sz*.7])}
  if(flat)return long_?out(u,1,s*(.55+.4*q(5)),[0,1,0]):out(s*(.55+.4*q(5)),1,u,[0,1,0])
  return long_?out(u,b,s,[0,up*.7,s*.8]):out(s,b,u,[s*.8,up*.7,0])},t,x*3+z*7+w)
}
export function round_(k:Kit,x:number,y:number,z:number,rx:number,ry:number,rz:number,l:number,t:C,n=14,m=9){
 const from=k.p.length/3,q=(i:number,j:number):P=>{const a=i/n*tau,b=j/m*PI;return [x+rx*sin(b)*sin(a),y-ry*cos(b),z+rz*sin(b)*cos(a)]}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)k.face(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),l,t,1,[i*rx*tau/n,j*ry*PI/m]);soft(k,from,.1)
 if(l===L.hedge&&n>=14&&min(rx,ry,rz)>.16&&!k.far)shoots(k,round(120*rx*(ry+rz)),(_,e)=>{const a=e(0)*tau,c=1-1.7*e(1),r=Math.sqrt(1-c*c),v:P=[r*sin(a),c,r*cos(a)];return [[x+rx*v[0],y+ry*c,z+rz*v[2]],v]},t,x*5+y*3+z)
}
const turned=(k:Kit,x:number,z:number,rows:readonly (readonly [number,number])[],n:number,l:number,t:C,edge=.62)=>{
 const from=k.p.length/3;lathe(k,x,z,rows,n,l,t);soft(k,from,edge);if(l!==L.hedge||n<16||k.far)return
 // A turned yew: shoots all over it, by the area of each ring.
 rows.slice(1).forEach(([r1,y1],i)=>{const [r0,y0]=rows[i],s=hypot(r1-r0,y1-y0)||1;shoots(k,round(min(420,tau*(r0+r1)/2*(s*16+5))),(_,e)=>{const a=e(0)*tau,u=e(1),r=r0+(r1-r0)*u,o=(y1-y0)/s;return [[x+r*cos(a),y0+(y1-y0)*u,z+r*sin(a)],[o*cos(a),-(r1-r0)/s,o*sin(a)]]},t,x*5+z+i*7)})
}
export const disc=(k:Kit,x:number,y:number,z:number,r:number,n:number,l:number,t:C,back=false)=>{for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau,q=(w:number):P=>[x+r*cos(w),y+r*sin(w),z],u=(w:number)=>[r*cos(w),r*sin(w)];if(back)k.tri([x,y,z],q(b),q(a),l,t,[0,0],u(b),u(a));else k.tri([x,y,z],q(a),q(b),l,t,[0,0],u(a),u(b))}}

// Colours are what a surface gives back of white light, linear.
const iron:C=[.040,.038,.038],white:C=[.70,.69,.64],oak:C=[.325,.215,.115],fresh:C=[.43,.300,.155],grey:C=[.27,.235,.19],dark:C=[.12,.080,.048],bark:C=[.155,.115,.080],straw:C=[.47,.335,.120],lime:C=[.56,.485,.345],yew:C=[.030,.062,.018],box_:C=[.060,.115,.022],beech:C=[.33,.155,.058],red:C=[.50,.030,.022],cream:C=[.68,.62,.47]
const trunk=(k:Kit,a:P,b:P,r:number,n:number,skin:C=bark,sawn:C=fresh,l:number=L.boards)=>{
 // Along z only. The ends show the year rings with a rim of bark.
 const from=k.p.length/3;for(let i=0;i<n;i++){const u=i/n*tau,v=(i+1)/n*tau,q=(p:P,w:number):P=>[p[0]+r*(1+.03*sin(3*w+a[0]*5))*cos(w),p[1]+r*(1+.03*sin(3*w+a[0]*5))*sin(w),p[2]];k.face(q(a,u),q(b,u),q(b,v),q(a,v),l,skin,.8+.3*(sin(u)*.5+.5),[i*tau*r/n,a[0]])}soft(k,from)
 for(const [p,back] of [[a,a[2]<b[2]],[b,a[2]>b[2]]] as const){disc(k,p[0],p[1],p[2],r*.99,n,L.plain,skin,back);disc(k,p[0],p[1],p[2]+(back?-.006:.006),r*.925,n,L.cut,sawn,back)}
}
// WOOD AS IT COMES OUT OF THE FOREST. A trunk from a to b whose bark is no picture: plates and furrows are cut into its
// outline, here and there a plate has come off, and it stops raggedly short of the saw cut. The end is drawn in rings of
// corners: pale sapwood, dark heart, checks that opened as it dried, a step where the second cut met the first.
const logs_=(k:Kit,a:P,b:P,r:number,seed:number,skin:C,sawn:C,fine=1)=>{
 if(a[2]>b[2])[a,b]=[b,a]
 const L_=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=k.far?11:round(50*fine),m=k.far?1:max(4,round(L_/.12*fine)),o=seed*17.3,smooth=(p:number,q:number,x:number)=>{const t=max(0,min(1,(x-p)/(q-p)));return t*t*(3-2*t)}
 // Noise that closes round the trunk.
 const round_n=(u:number,f:number,y:number)=>{const w=smooth(.80,1,u);return noise(u*f+o,y)*(1-w)+noise((u-1)*f+o,y)*w},scale=r/.5
 const bark_=(u:number,z:number):[number,number]=>{const e=round_n(u,21,z*1.25+o),f=round_n(u,47,z*3.1+9+o),off=smooth(.80,.83,round_n(u,6,z*1.1+31+o)),plate=smooth(.34,.60,e*.72+f*.28);return [off>.5?-.030:-.030+.036*plate+.012*f,off>.5?2:plate]}
 const oval=(u:number)=>1+.045*sin(u*tau+o)+.028*sin(u*tau*2+o*1.7)+.018*sin(u*tau*3+o*.6),axis=(v:number):P=>[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v,a[2]+(b[2]-a[2])*v]
 const start=k.m.length,bare=(u:number,v:number)=>{const d=min(v,1-v)*L_;return d<.02+.05*round_n(u,9,(v<.5?3:17)+o)}
 form(k,n,m,(u,v)=>{const c=axis(v),w=u*tau,R=r*oval(u)+(bare(u,v)?-.034:bark_(u,v*L_)[0])*scale;return [c[0]+R*cos(w),c[1]+R*sin(w),c[2]]},L.boards,(u,v)=>{
  if(bare(u,v))return [sawn[0]*.62,sawn[1]*.55,sawn[2]*.50];const [,q]=bark_(u,v*L_),g=.70+.6*round_n(u,13,v*L_*2.3+o);if(q>1)return [sawn[0]*.50*g,sawn[1]*.42*g,sawn[2]*.36*g]
  // Furrows lie dark, plates are grey where the sun has been, and moss sits on the upper side.
  const up=max(0,sin(u*tau)),moss=k.far?0:up*smooth(.56,.74,round_n(u,5,v*L_*1.7+5+o))*.75,t=.30+.95*q;return [(skin[0]*t*(1-moss)+.050*moss)*g,(skin[1]*t*(1-moss)+.070*moss)*g,(skin[2]*t*(1-moss)+.022*moss)*g]})
 for(let i=start;i<k.m.length;i+=3){const x=k.m[i];k.m[i]=k.m[i+1]/3*L_;k.m[i+1]=x/3*tau*r}
 // The two ends.
 for(const e of [0,1]){
  const c=axis(e),s_=e?1:-1,from=k.m.length,first=k.p.length,cut=seed*2.3+e*1.9,nr=k.far?2:6
  form(k,k.far?11:36,nr,(u,v)=>{const w=u*tau*s_,q=(1-v),uu=s_>0?u:(1-u)%1,R=(r*oval(uu)-.036*scale)*q,x=R*cos(w),y=R*sin(w),kerf=.010*noise(x*7+o,y*3)+(x*cos(cut)+y*sin(cut)>.18*r?.012:0);return [c[0]+x,c[1]+y,c[2]+s_*(kerf-.004)]},L.cut,(u,v)=>{
   const q=1-v,uu=s_>0?u:(1-u)%1,heart=smooth(.62,.48,q+.10*(round_n(uu,4,o)-.5)),wet=.86+.24*round_n(uu,7,q*3+o),rim=smooth(.93,1,q);return [sawn[0]*wet*(1-.34*heart)*(1-.45*rim),sawn[1]*wet*(1-.47*heart)*(1-.52*rim),sawn[2]*wet*(1-.52*heart)*(1-.58*rim)]})
  for(let i=from,j=first;i<k.m.length;i+=3,j+=3){k.m[i]=k.p[j]-c[0];k.m[i+1]=k.p[j+1]-c[1]}
  if(k.far)continue
  // Checks run from the heart outwards, widest in the middle.
  for(let i=0,g=2+floor_(3*chance(seed,e+3));i<g;i++){const w=(chance(seed,e+51)+(i+.75*chance(seed,i+9+e*20))/g)*tau,from=i?r*(.06+.34*chance(seed,i+15+e*5)):.01,to=from+(r*.93-from)*(i?.22+.45*chance(seed,i+31+e*7):.70+.28*chance(seed,e+31)),h=(i?.0022:.0048)*(1+chance(seed,i+41))*scale,z=c[2]+s_*.016,crook=(t:number)=>w+.16*sin(t*11+i*2+o),d=(t:number,x:number):P=>{const y=crook(t);return [c[0]+t*cos(y)-x*sin(y),c[1]+t*sin(y)+x*cos(y),z]},m=4
   for(let j=0;j<m;j++){const u=(j:number)=>from+(to-from)*j/m,v=(j:number)=>h*sin(PI*min(1,(j/m)*.75+.12))*(j===m?0:1),q:[P,P,P,P]=[d(u(j),-v(j)),d(u(j+1),-v(j+1)),d(u(j+1),v(j+1)),d(u(j),v(j))];if(s_>0){k.tri(q[0],q[1],q[2],L.plain,crackle);k.tri(q[0],q[2],q[3],L.plain,crackle)}else{k.tri(q[0],q[2],q[1],L.plain,crackle);k.tri(q[0],q[3],q[2],L.plain,crackle)}}}
 }
}
// Lighter or darker, and with age a little greyer.
const tint=(c:C,g:number,age:number):C=>{const m=(c[0]+c[1]+c[2])/3;return [(c[0]+(m-c[0])*age)*g,(c[1]+(m-c[1])*age)*g,(c[2]+(m-c[2])*age)*g]}
const floor_=Math.floor,crackle:C=[.028,.019,.012]
// A pole with its bark taken off: it tapers, bends a little, carries knots where the boughs were, and has split along its length.
const peeled=(k:Kit,a:P,b:P,r:number,seed:number,t:C)=>{
 const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(d[0],d[1],d[2]),y=d.map(v=>v/l) as P,x0:P=abs(y[1])>.8?[1,0,0]:[0,1,0],z=(p:P,q:P):P=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],unit=(p:P):P=>{const w=hypot(...p)||1;return [p[0]/w,p[1]/w,p[2]/w]},X=unit(z(x0,y)),Z=unit(z(y,X)),o=seed*13.7,n=k.far?8:16,m=k.far?2:max(4,round(l/.24))
 const knots=k.far?[]:Array.from({length:round(l*1.5)},(_,i)=>[chance(seed,i+3),chance(seed,i+23),.6+.6*chance(seed,i+43)] as const),bend=(v:number)=>r*.42*sin(v*PI*1.3+o)
 const at=(u:number,v:number,out=0):P=>{const w=u*tau;let R=r*(1.10-.24*v)*(1+.05*sin(w*2+o)+.05*(noise(v*l*2.1+o,cos(w)*.8+3)-.5))+out;for(const [kv,ku,s] of knots){const dv=(v-kv)*l/.075,du=(((u-ku)%1+1.5)%1-.5)*tau*r/.060;R+=.022*s*Math.exp(-dv*dv-du*du)}const c=R*cos(w),e=R*sin(w),f=bend(v);return [a[0]+d[0]*v+X[0]*(c+f)+Z[0]*e,a[1]+d[1]*v+X[1]*(c+f)+Z[1]*e,a[2]+d[2]*v+X[2]*(c+f)+Z[2]*e]}
 const from=k.m.length;form(k,n,m,(u,v)=>at(u,v),L.timber,(u,v)=>{let g=.66+.62*noise(u*7+o,v*l*.7+o),kn=0;for(const [kv,ku] of knots){const dv=(v-kv)*l/.09,du=(((u-ku)%1+1.5)%1-.5)*tau*r/.07;kn=max(kn,Math.exp(-dv*dv-du*du))}g*=1-.55*kn;const grey_=.30*noise(v*l*.9+o,u*3+7);return [t[0]*g*(1-grey_*.5),t[1]*g*(1-grey_*.2),t[2]*g*(1+grey_*.5)]})
 for(let i=from;i<k.m.length;i+=3){k.m[i]*=tau*r/3;k.m[i+1]*=l/3}
 // Both ends sawn, and dark checks along it.
 for(const e of [0,1]){const c:P=[a[0]+d[0]*e+X[0]*bend(e),a[1]+d[1]*e+X[1]*bend(e),a[2]+d[2]*e+X[2]*bend(e)];for(let i=0;i<n;i++){const p=at(i/n,e),q=at((i+1)/n%1,e),g:(p:P)=>number[]=p=>[(p[0]-c[0])*X[0]+(p[1]-c[1])*X[1]+(p[2]-c[2])*X[2],(p[0]-c[0])*Z[0]+(p[1]-c[1])*Z[1]+(p[2]-c[2])*Z[2]],h:C=[t[0]*1.55,t[1]*1.55,t[2]*1.4];if(e)k.tri(c,p,q,L.cut,h,[0,0],g(p),g(q));else k.tri(c,q,p,L.cut,h,[0,0],g(q),g(p))}}
 if(!k.far)for(let i=0;i<3;i++){const u=chance(seed,i+61),v0=.05+.5*chance(seed,i+71),dv=(.25+.35*chance(seed,i+81)),g=6;for(let j=0;j<g;j++){const h=(q:number)=>.0055*sin(PI*min(1,max(0,q/g)))/r/tau*2,w=(q:number)=>u+.020*sin(q*1.3+i*3),v=(q:number)=>min(1,v0+dv*q/g);k.face(at(w(j)-h(j),v(j),.0025),at(w(j)+h(j),v(j),.0025),at(w(j+1)+h(j+1),v(j+1),.0025),at(w(j+1)-h(j+1),v(j+1),.0025),L.plain,crackle)}}
}
// One side of an elk's antlers: a beam that sweeps back and up, six tines, brown below and white at the tips.
const antler=(k:Kit,x:number,y:number,z:number,s_:number,e:number)=>{
 const beam_:P[]=[[0,0,0],[.16,.10,-.05],[.36,.30,-.10],[.50,.58,-.10],[.56,.90,-.04],[.50,1.20,.06],[.40,1.42,.14]],put=(p:P):P=>[x+s_*p[0]*e,y+p[1]*e,z+p[2]*e],bone:C=[.33,.235,.140],tip:C=[.62,.55,.43]
 limb(k,beam_.map(put),.040*e,.016*e,k.far?5:9,bone,.10,L.plain);for(const [i,p] of ([[0,[.02,.06,.34]],[1,[.20,.16,.40]],[2,[.60,.30,.26]],[3,[.86,.72,.10]],[4,[.86,1.16,.10]],[5,[.72,1.50,.16]]] as [number,P][])){const q=beam_[i],m:P=[q[0]+(p[0]-q[0])*.5,q[1]+(p[1]-q[1])*.5-.05,q[2]+(p[2]-q[2])*.5];limb(k,[q,m].map(put),.030*e,.021*e,k.far?4:7,bone,.08,L.plain);limb(k,[m,p].map(put),.021*e,.004*e,k.far?4:7,tip,.06,L.plain)}
}
const hy_=(thick:number)=>thick/2+.004
const wheel=(k:Kit,x:number,y:number,z:number,r:number,t:C,spokes=12,thick=.10)=>{
 // Round enough that no corner shows, a tyre that has rusted in patches and shines where it rolls, felloes with their
 // joints, spokes that swell towards the nave, and paint that has gone where hands and mud have been.
 const near=!k.far,n=near?max(36,round(r*34)):max(16,round(r*20)),q=(a:number,s:number,d:number):P=>[x+s*cos(a),y+s*sin(a),z+d],o=r*37+x*3,rust:C=[.215,.082,.030],w=.055+r*.055,parts_=max(4,round(spokes/2))
 const mix_=(a:C,b:C,m:number):C=>[a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m,a[2]+(b[2]-a[2])*m],worn=(a:number,s:number):C=>{const e=max(0,min(1,(noise(cos(a)*3.1+o,sin(a)*3.1+s*5)-.50)*5)),low=max(0,-sin(a))*.45;return mix_(mix_(t,[.30,.245,.185],near?.10+e*.34:.2),[.17,.135,.095],near?low*.8:.15)}
 const metal=(a:number,m:number):C=>{const e=max(0,min(1,(noise(cos(a)*2.3+o+9,sin(a)*2.3+m)-.36)*3.2));return mix_(iron,rust,near?.12+e*.42:.4)}
 for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau,m=(a+b)/2,joint=near&&i%round(n/parts_)===0?.80:1,hy=thick/2,hi=hy+.012,e=near?.012:0
  k.face(q(a,r-w,hy-e),q(a,r-w+e*2,hy),q(b,r-w+e*2,hy),q(b,r-w,hy-e),L.boards,worn(m,1),joint);k.face(q(a,r-w+e*2,hy),q(a,r,hy),q(b,r,hy),q(b,r-w+e*2,hy),L.boards,worn(m,2),joint)
  k.face(q(a,r,-hy),q(a,r-w,-hy),q(b,r-w,-hy),q(b,r,-hy),L.boards,worn(m,3),.8*joint);k.face(q(a,r-w,-hy),q(a,r-w,hy-e),q(b,r-w,hy-e),q(b,r-w,-hy),L.boards,worn(m,4),.6*joint)
  const c=metal(m,1),c2=metal(m,5);k.face(q(a,r,hi),q(a,r+.022,hi),q(b,r+.022,hi),q(b,r,hi),L.plain,c);k.face(q(a,r+.022,-hi),q(a,r,-hi),q(b,r,-hi),q(b,r+.022,-hi),L.plain,c,.8);k.face(q(a,r+.022,hi),q(a,r+.022,-hi),q(b,r+.022,-hi),q(b,r+.022,hi),L.plain,mix_(c2,[.30,.285,.27],near?.35:.1))}
 for(let i=0;i<spokes;i++){const a=(i+.5)/spokes*tau;if(near)limb(k,[q(a,r*.10,.02),q(a,r*.34,.012),q(a,r*.72,.004),q(a,r-w+.01,0)],.034+r*.016,.022+r*.012,7,worn(a,6),.04,L.boards);else k.beam(q(a,r*.12,.02),q(a,r-.05,0),.05+r*.018,L.boards,t,.045)}
 if(near)for(let i=0;i<parts_*2;i++){const a=(i+.25)/parts_/2*tau;disc(k,...q(a,r-w*.45,hy_(thick)),.013,6,L.plain,rust)}
 // The nave, with its two bands and the cap over the axle.
 const h=r*.14+.03;form(k,near?18:10,near?9:3,(u,v)=>{const a=u*tau,d=-.13+.30*v,R=h*(v>.86?.62:v<.10?.86:1-.18*abs(v-.42)*2)*(v>.985?0:1)+(near&&(abs(v-.25)<.05||abs(v-.72)<.05)?.010:0);return [x+R*cos(a),y+R*sin(a),z+d]},L.boards,(u,v)=>near&&(abs(v-.25)<.06||abs(v-.72)<.06)||v>.86?metal(u*tau,3):worn(u*tau,7))
 disc(k,x,y,z+.172,r*.07+.02,12,L.plain,iron)
}
const heap=(k:Kit,x:number,y:number,z:number,r:number,h:number,s:number,n:number,colours:readonly C[],q:()=>number)=>{
 // Fruit on a dome, one laid beside the other.
 for(let i=0;i<n;i++){const u=Math.sqrt((i+.5)/n),a=i*2.39996,px=x+r*u*cos(a),pz=z+r*u*sin(a),py=y+h*(1-u*u)+.02*q(),c=colours[Math.floor(q()*colours.length)],e=s*(.88+.24*q());round_(k,px,py,pz,e,e*.92,e,L.plain,[c[0]*(.8+.4*q()),c[1]*(.8+.4*q()),c[2]] as C,7,5)}
}
const hoops=(k:Kit,x:number,z:number,r:(v:number)=>number,h:number,at:readonly number[],n:number,t:C=iron,w=.045)=>{for(const v of at){const a=r(v)+.008,y=v*h;lathe(k,x,z,[[a,y-w/2],[a+.012,y-w/2],[a+.012,y+w/2],[a,y+w/2]],n,L.plain,t)}}
const cask=(k:Kit,x:number,z:number,r:number,h:number,n:number,t:C=oak)=>{const b=(v:number)=>r*(.84+.16*sin(PI*max(.0,min(1,v)))**.8);turned(k,x,z,[0,.16,.34,.5,.66,.84,1].map(v=>[b(v),v*h] as [number,number]),n,L.planks,t);hoops(k,x,z,b,h,[.04,.20,.36,.64,.80,.96],n);for(let i=0;i<n;i++){const a=i/n*tau,c=(i+1)/n*tau,s=r*.82;k.tri([x,h-.05,z],[x+s*sin(a),h-.05,z+s*cos(a)],[x+s*sin(c),h-.05,z+s*cos(c)],L.planks,t,[0,0],[s*sin(a),s*cos(a)],[s*sin(c),s*cos(c)],.9)}}
const crate=(k:Kit,x:number,y:number,z:number,w:number,h:number,d:number,t:C,fill:readonly C[]|undefined,q:()=>number,turn=0)=>{
 const cs=cos(turn),sn=sin(turn),at=(a:number,b:number):[number,number]=>[x+a*cs+b*sn,z-a*sn+b*cs]
 for(const s of [-1,1])for(let i=0;i<3;i++){const v=y+h*(i+.5)/3,[a,b]=at(0,s*d/2),[c,e]=at(s*w/2,0);k.box(a,v,b,w,h/3-.025,.02,L.boards,t,turn,.85+.3*q());k.box(c,v,e,.02,h/3-.025,d,L.boards,t,turn,.8+.3*q())}
 k.box(x,y+h*.45,z,w*.94,h*.7,d*.94,L.plain,dark,turn,.5)
 if(fill)for(let i=0;i<5;i++)for(let j=0;j<3;j++){const [a,b]=at(-w*.38+w*.76*i/4,-d*.3+d*.3*j),c=fill[Math.floor(q()*fill.length)],e=w*.085*(.9+.3*q());round_(k,a,y+h*.93,b,e,e*.92,e,L.plain,c,6,4)}
}
const n_=(s:Site,rich:number,plain:number)=>s.low?plain:rich

// —— Ideas ——

// Gate piers with stone balls, and a park wall that swings away from them.
export const piers=(stone:C=lime,top:'ball'|'urn'='ball'):Wing=>s=>{
 const n=n_(s,18,10);s.put(.62,0,0,k=>{
  k.box(0,-.1,0,1.02,.8,1.02,L.stucco,stone);k.box(0,.36,0,1.10,.12,1.10,L.stucco,stone);k.box(0,1.6,0,.80,2.5,.80,L.rubble,stone);
  // Dressed corner stones, long and short in turn round the shaft, a thumb proud of the rubble and with a joint of mortar between them.
  // No two are of one height or one colour.
  for(const a of [-1,1])for(const b of [-1,1]){const n=6;let y=.42;for(let j=0;j<n;j++){const h=(j<n-1?.4+.055*sin(j*4.7+a+2*b):2.835-y),long=(j+(a*b>0?1:0))%2>0,w=long?.36:.215,d=long?.215:.36,e=.428+.004*sin(j*7+a*3+b),g=.93+.17*noise(j*3.1+a*2,b*5+7);k.box(a*(e-w/2),y+h/2,b*(e-d/2),w,h-.014,d,L.stucco,stone,0,g);y+=h}}
  k.box(0,2.90,0,.98,.13,.98,L.stucco,stone,0,1.1);k.box(0,3.02,0,1.14,.12,1.14,L.stucco,stone,0,1.15);k.box(0,3.12,0,.70,.10,.70,L.stucco,stone)
  if(top==='ball'){turned(k,0,0,[[.30,3.17],[.17,3.22],[.14,3.34]],n,L.stucco,stone);round_(k,0,3.68,0,.37,.37,.37,L.stucco,stone,n,10)}
 });if(top==='urn')urnOn(s,.62,0,3.17,.8,stone)
 for(let i=0;i<5;i++)s.put(1.35+i*.52,-.12*i*i*.5,.13*i,k=>{k.box(0,.45,0,.56,1.3,.42,L.rubble,stone,0,.95);k.box(0,1.15,0,.58,.12,.54,L.stucco,stone,0,1.1)})
 for(let i=0;i<4;i++)s.bed(1.1+i*.7,.72-i*i*.08,.85,0)
}
function urnOn(s:Site,x:number,z:number,up:number,size:number,stone:C){
 const n=n_(s,20,12);s.put(x,z,0,k=>turned(k,0,0,[[.30,0],[.30,.07],[.13,.14],[.11,.24],[.17,.30],[.44,.46],[.56,.70],[.52,.90],[.46,.98],[.64,1.06],[.66,1.12],[.50,1.10],[.42,.98]],n,L.stucco,stone),{up,size});s.bed(x,z,size*.86,up+1.0*size,1.25)
}
// Stone urns on plinths, as tall as a rider, overflowing with flowers.
export const urns=(stone:C=lime):Wing=>s=>{
 for(const [x,z,h,e] of [[.95,0,1.35,1.55],[2.75,-.5,.75,1.05]] as const){s.put(x,z,0,k=>{const w=e*.62;k.box(0,.02,0,w*1.5,.34,w*1.5,L.stucco,stone);k.box(0,.20+h/2,0,w*1.18,h,w*1.18,L.stucco,stone,0,.96);for(const a of [-1,1])k.box(0,.2+h/2,a*w*.60,w*.8,h*.72,.03,L.stucco,stone,0,1.12);k.box(0,.26+h,0,w*1.42,.13,w*1.42,L.stucco,stone,0,1.12)});urnOn(s,x,z,h+.32,e,stone)}
 for(let i=0;i<5;i++)s.bed(.5+i*.72,.95-.05*i*i,.95)
 s.put(1.95,-.65,0,k=>hedge(k,0,-.1,0,3.2,1.15,.7,box_,s.low))
}
// A slab of pulp in its cloth: it bulges between the racks and is wet where it is pressed.
const pulp=(k:Kit,w:number,y:number,h:number,d:number,seed:number,far:boolean)=>{
 if(far){k.box(0,y+h/2,0,w,h,d,L.hay,[.20,.115,.045]);return}
 const from=k.p.length/3,around=44,up=4,r=(j:number)=>.035*sin(PI*j/up)-.012,at=(i:number,j:number):P=>{const a=i/around*tau,c=cos(a),e=sin(a),q=1/max(abs(c),abs(e)),o=r(j)+.012*sin(i*2.7+seed)*sin(PI*j/up);return [(w/2+o)*max(-1,min(1,c*q*1.02)),y+h*j/up+.006*sin(i*1.9+j+seed),(d/2+o)*max(-1,min(1,e*q*1.02))]}
 for(let j=0;j<up;j++)for(let i=0;i<around;i++)k.face(at(i+1,j),at(i,j),at(i,j+1),at(i+1,j+1),L.wicker,tone([.165,.098,.046],(.72+.34*j/up)*(.86+.28*(.5+.5*sin(i*1.3+seed*2)))),1,[-i*.05,j*h/up*.5]);soft(k,from,.7)
}
// A wooden screw as thick as a thigh, its thread cut by hand and black with tallow.
const screw=(k:Kit,y0:number,y1:number,t:C)=>{
 if(k.far){turned(k,0,0,[[.145,y0],[.145,y1]],8,L.boards,tone(t,.7));return}
 const from=k.p.length/3,n=16,m=Math.round((y1-y0)/.0235),at=(i:number,j:number):P=>{const a=i/n*tau,y=y0+(y1-y0)*j/m,f=((y/.142-i/n)%1+1)%1,r=.118+.050*max(0,min(1,1.5-abs(f-.5)*4.4));return [r*sin(a),y,r*cos(a)]}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=at(i,j),deep=(hypot(q[0],q[2])-.118)/.05;k.face(q,at(i+1,j),at(i+1,j+1),at(i,j+1),L.timber,tone(t,.42+.62*deep),1,[i*.05,j*.0235])}soft(k,from,.55)
}
// Two great cider vats of new oak on the right, the press with its screw on the left.
export const vats=(t:C=oak,both=false):Wing=>s=>{
 if(s.side>0||both){s.put(1.12,0,.4,k=>{for(const a of [-.55,.55])k.box(a,.12,0,.24,.5,1.7,L.boards,dark)});
  // Two vats, each twice as tall as a man, and what the pickers have left beside them.
  s.prop('cask',1.12,0,.4,{size:4.15,up:.52});s.prop('cask',2.92,-.15,1.1,{size:2.55});s.lay(2.45,1.0,.2,p=>{p('crate-apples',0,0);p('crate-apples',.10,.02,.12,{up:.272});p('basket-apples',-.62,.22,.7);p('pail',.62,.28,.4)})}
 else{s.put(1.55,0,.08,k=>{for(const a of [-1,1]){k.box(a*1.12,1.65,0,.34,3.4,.34,L.boards,t);k.beam([a*1.12,.1,.95],[a*1.12,1.3,.1],.18,L.boards,t);k.beam([a*1.12,2.35,0],[a*.45,3.02,0],.20,L.boards,t)}k.box(0,3.20,0,3.0,.46,.46,L.boards,t,0,1.05);if(k.far)k.box(0,.42,0,2.9,.40,1.5,L.boards,t,0,.9);else for(const z of [-.50,0,.50])k.box(0,.42+.012*z,z,2.9-.05*abs(z),.40,.485,L.boards,t,0,.9)
   // The cheese: apple pulp folded in sacking, a rack of laths under each layer, and what the last turn has pressed out runs down.
   for(let j=0;j<4;j++){const y=.655+j*.215,w=1.36-.03*(j%2);if(k.far)k.box(0,y,0,1.42,.045,1.12,L.boards,grey);else{for(const z of [-.42,.42])k.box(0,y-.012,z,1.44,.024,.06,L.boards,grey,0,.8);for(let i=0;i<11;i++)k.box((i-5)*.134+.010*sin(i*7+j*3),y+.012,.01*sin(i*5+j),.092,.024,1.14,L.boards,tone(grey,.82+.30*(.5+.5*sin(i*4.1+j*2.3))))}
    pulp(k,w,y+.026,.158-.012*j,1.06,j,k.far)}
   for(const z of k.far?[0]:[-.44,-.15,.15,.44])k.box(0,1.60,z,1.62,.20,k.far?1.2:.285,L.boards,t);k.box(0,1.76,0,.52,.14,1.05,L.boards,t,0,1.05);screw(k,1.80,3.02,t);k.beam([-.95,2.13,.35],[.95,2.13,-.35],.10,L.boards,fresh)});s.lay(2.85,.95,.1,p=>{p('crate-apples',0,0);p('crate',.02,-.42,.05);p('crate-apples',.03,-.41,-.04,{up:.272});p('tub',-.75,.10,.4);p('basket-apples',.62,.15,1.2)})}
 for(let i=0;i<3;i++)s.bed(.55+i*1.15,1.35-.1*i,.72)
}
// A picnic under a parasol, as if everybody had just got up to see the horse: `a` is the canvas, `b` its other gores.
export const parasols=(a:C=cream,b:C=[.42,.035,.030]):Wing=>s=>{
 const dye:C=[b[0]*1.5,b[1]*1.5,b[2]*1.5];void a
 s.lay(1.95,-.35,.16,p=>{
  p('table',0,0,PI/2);const t=.747,on=(name:string,x:number,z:number,turn=0,more:More={})=>p(name,x,z,turn,{up:t+.006,...more});on('cloth',-.12,0,0,{up:t+.002})
  on('rolls',-.42,.12,.4);on('plate',.18,.22,1);on('plate',-.92,.20,2);on('plate',.30,-.24,.3);on('cup',.52,.14,2.2);on('cup',-.62,-.22,.7);on('teapot',.02,-.10,2.4);on('jug',-.18,-.24,.8);on('bottle',.66,-.16,1.1);on('goblet',.44,.30,0);on('goblet',-.70,.26,1);on('goblet',.74,.05,2)
  on('basket-apples',1.12,.02,.3,{size:.82});for(const [x,z,r] of [[-1.16,.10,.4],[-1.24,-.06,2],[.88,.28,1.2],[.18,.22,2.8]] as const)on('apple',x,z,r,{up:t+(x===.18?.022:.004)})
  p('parasol',.25,-1.30,.2,{dye,size:1.16});p('stool',-1.95,.55,.5);p('basket',1.35,.85,.35,{up:.46,size:.8})
 })
 // A rug in front with the hamper on it, and what has been carried here from the carriage.
 s.lay(1.35,1.15,-.25,p=>{p('rug',0,0,.12);p('hamper',.42,-.28,-.30,{up:.045});p('plate',-.25,.05,0,{up:.05});p('apple',-.27,.06,1,{up:.066});p('bottle-white',-.52,-.30,0,{up:.05});p('goblet',-.05,-.32,2,{up:.05})})
 s.lay(3.45,.45,.3,p=>{p('chest',0,0,-.2);p('pannier',.10,-.62,.5);p('churn',-.72,-.35,1)})
 for(let i=0;i<3;i++)s.bed(1.75+i*.8,1.75-.12*i,.7)
}
const wicker:C=[.33,.205,.088]
const hamper=(k:Kit,w:number,h:number,d:number)=>{k.box(0,h/2,0,w,h,d,L.wicker,wicker);k.beam([-w/2,h+.02,-d/2],[w/2,h+.02,-d/2],.045,L.boards,dark);for(const e of [-.25,.25])k.box(e*w,h*.5,d/2+.012,.05,h*.9,.015,L.plain,[.20,.075,.03]);const o=h*.9;k.face([-w/2,h,-d/2],[w/2,h,-d/2],[w/2,h+o,-d/2-.18],[-w/2,h+o,-d/2-.18],L.wicker,wicker);k.box(0,h+.02,0,w*.9,.05,d*.85,L.plain,cream)}
// A harvest wagon in its old paint, loaded with hay.
export const haywagon=(body:C=[.075,.155,.20],wheels:C=[.56,.135,.040],load:C=straw):Wing=>s=>{
 s.put(1.92,-.15,s.side>0?.05:-.05,k=>{
  k.box(0,.86,0,3.0,.13,1.30,L.boards,dark);for(const e of [-1,1]){k.box(0,1.14,e*.68,3.05,.42,.06,L.boards,body);k.box(0,1.38,e*.71,3.15,.07,.09,L.boards,wheels);for(let i=0;i<5;i++)k.box(-1.3+i*.65,1.12,e*.725,.06,.5,.05,L.boards,wheels)}for(const e of [-1,1]){k.box(e*1.52,1.14,0,.06,.42,1.36,L.boards,body);for(const f of [-.5,-.17,.17,.5])k.beam([e*1.55,1.0,f],[e*1.95,2.55,f*1.15],.06,L.boards,fresh);for(const y of [1.6,2.1,2.5])k.beam([e*(1.55+.26*(y-1)),y,-.62],[e*(1.55+.26*(y-1)),y,.62],.05,L.boards,fresh)}
  for(const [x,r] of [[-1.05,.50],[1.0,.66]] as const)for(const e of [-1,1])wheel(k,x,r+.02,e*.84,r,wheels,10,.09);k.beam([-1.5,.6,0],[-2.05,.18,.1],.09,L.boards,dark)
  // What is blue is lavender in sheaves, everything else hay in bales.
  if(load[2]>load[1])sheafload(k,1.90,1.16,1.24,s.side>0?3:8);else{const over=squares(k,1.46,.90,.93,s.low?3:4,load,s.side>0?3:8)
   // Two ropes hold it down, each drawn tight over the bales that are there.
   for(const x of [-.55,.62]){const [f,b]=over(x);limb(k,[[x,1.12,.78],[x+.02,1.66,.92],[x,f-.36,.90],[x,f+.02,.60],[x-.02,Math.max(f,b)+.02,0],[x-.03,b+.02,-.60],[x,b-.36,-.90],[x,1.12,-.78]],.011,.011,k.far?3:5,[.36,.27,.15],.05,L.plain)}}
 })
}
// The apple store: a long roof carried right over the fence, sheds at both sides.
export const barnOver=(tile:C=[.34,.135,.060],timber:C=fresh,fill:readonly C[]=[[.46,.035,.02],[.50,.10,.03],[.22,.28,.04]],cover:number=L.tile):Wing=>s=>{
 // The big roof is built once, from the right.
 if(s.side>0)s.put(-2.80,0,0,k=>{
  const w=3.55,z=1.55,y=4.75;for(const a of [-1,1])for(const b of [-1,1]){k.box(a*w,y/2-.3,b*z,.26,y+.6,.26,L.boards,timber);k.beam([a*w,y-1.0,b*z],[a*(w-.95),y-.02,b*z],.17,L.boards,timber);k.beam([a*w,y-1.0,b*z],[a*w,y-.02,b*(z-.8)],.17,L.boards,timber)}
  for(const b of [-1,1])k.box(0,y+.02,b*z,2*w+.7,.30,.24,L.boards,timber);for(const a of [-1,-.33,.33,1]){k.box(a*w,y+.02,0,.22,.26,2*z,L.boards,timber);k.box(a*w,y+.75,0,.16,1.3,.16,L.boards,timber)}
  roof(k,{w:2*w,d:2*z,y:y+.17,pitch:40,eave:.55,gable:.55,thick:.12,l:cover,t:tile,edge:timber,turned:true,ends:{l:L.siding,t:timber}})
 })
 s.put(2.05,0,0,k=>{const y=2.35;for(const b of [-1.5,1.5])k.box(1.15,y/2-.2,b,.20,y+.5,.20,L.boards,timber);k.box(1.15,y+.04,0,.18,.2,3.3,L.boards,timber);const A:P=[1.55,y+.02,1.9],B:P=[1.55,y+.02,-1.9],c:P=[-1.15,3.95,-1.9],d:P=[-1.15,3.95,1.9];k.face(A,B,c,d,cover,tile);k.face([B[0],B[1]-.1,B[2]],[A[0],A[1]-.1,A[2]],[d[0],d[1]-.1,d[2]],[c[0],c[1]-.1,c[2]],L.boards,timber,.6);k.beam([1.55,y-.03,1.92],[-1.15,3.90,1.92],.16,L.boards,timber)
  k.box(-.05,1.2,-1.35,2.3,2.4,.06,L.boards,timber,0,.72)})
 // Under the sheds: crates on crates, the full ones on top, a barrow's worth beside them.
 const [r0,g0,b0]=fill[0],what=fill.length>1&&b0>.5?undefined:r0>.6&&g0>.4?'crate-lemons':'crate-apples'
 s.lay(1.72,.12,.06,p=>{for(const [i,h] of [[0,5],[1,4],[2,3],[3,1]] as const)for(let j=0;j<h;j++)p(i===3&&what?what:'crate',(i-1.4)*.66+.03*(s.q()-.5),.05*(s.q()-.5),.10*(s.q()-.5),{up:j*.272})
  for(const [i,h] of [[0,3],[1,2]] as const)for(let j=0;j<h;j++)p(j===h-1&&what?what:'crate',(i-1.2)*.68,.52+.04*(s.q()-.5),.12*(s.q()-.5),{up:j*.272});if(what)p('basket-apples',1.05,.62,.5);p('steps',-.62,1.30,1.9,{size:1.25});p('pail',.62,1.05,.3)})
}
// A great gable of green oak over the fence, slates on it, like the gate of an old churchyard.
export const gableOver=(slate:C=[.215,.190,.150],timber:C=oak,cover:number=L.shingle):Wing=>s=>{
 if(s.side>0)s.put(-2.80,0,0,k=>{
  const w=3.35,z=1.15,y=4.65,p=43,t=Math.tan(p*PI/180);for(const a of [-1,1])for(const b of [-1,1]){k.box(a*w,y/2-.3,b*z,.32,y+.6,.32,L.boards,timber);for(let i=0;i<5;i++){const u=i/5*PI/2,v=(i+1)/5*PI/2,e=(m:number):P=>[a*(w-1.35*(1-cos(m))),y-1.55+1.55*sin(m),b*z];k.beam(e(u),e(v),.20,L.boards,timber)}}
  for(const b of [-1,1]){k.box(0,y+.06,b*z,2*w+.5,.34,.30,L.boards,timber,0,1.05);k.box(0,y+.2+w*t*.5,b*z,.26,w*t,.24,L.boards,timber);for(const a of [-1,1]){k.beam([a*.10,y+.9,b*z],[a*w*.52,y+.2+w*t*.44,b*z],.20,L.boards,timber);k.beam([a*(w+.72),y+.23-.72*t,b*(z+.42)],[0,y+.23+w*t+.06,b*(z+.42)],.11,L.boards,fresh,.40)}for(let i=-3;i<=3;i++)if(i){const h=(w-abs(i)*.8)*t;k.box(i*.8,y+.2+h/2,b*z,.13,h,.12,L.boards,timber)}}
  roof(k,{w:2*w,d:2*z,y:y+.2,pitch:p,eave:.70,gable:.42,thick:.13,l:cover,t:slate,edge:fresh});for(const a of [-1,1])k.box(a*w,y+.06,0,.28,.3,2*z,L.boards,timber)
  // Thatch lies as thick as an arm is long. Seen from the front it is the whole roof.
  if(cover===L.thatch){for(const b of [-1,1])for(const a of [-1,1])for(let i=0;i<6;i++){const p=(u:number,o:number):P=>[a*(w+.95)*(1-u),y+.42-.95*t+(w+.95)*t*u+o,b*(z+.50)];k.beam(p(i/6,.03*(i%2)),p((i+1.06)/6,.03*(i%2)),.40,L.thatch,slate,.56)}
   k.beam([0,y+.56+w*t,-z-.74],[0,y+.56+w*t,z+.74],.62,L.thatch,[slate[0]*.72,slate[1]*.70,slate[2]*.66],.40);for(let i=0;i<7;i++){const e=-z-.5+i*(2*z+1)/6;for(const a of [-1,1])k.beam([a*.62,y+.30+w*t-.16,e],[-a*.12,y+.92+w*t,e],.09,L.boards,timber)}}
 })
 s.put(1.95,0,0,k=>{k.box(-1.35,.45,0,.8,1.3,2.9,L.rubble,lime);k.box(-1.35,1.14,0,.9,.12,3.0,L.stucco,lime,0,1.1);k.box(.25,.35,0,2.5,1.1,.55,L.rubble,lime);k.box(.25,.94,0,2.6,.11,.68,L.stucco,lime,0,1.1)})
 for(let i=0;i<4;i++)s.bed(1.3+i*.66,.85,.85)
}
// One basket taller than a pony, heaped with fruit, and beside it the ones that people carry.
export const baskets=(fruit:readonly C[]=[[.50,.030,.018],[.54,.075,.025],[.40,.26,.04]],t:C=wicker):Wing=>s=>{
 const [r,g]=fruit[0],kind=g>r*.65?'basket-lemons':g>r*.25?'basket-pomegranates':'basket-apples';void t
 s.prop(kind,1.45,0,.18,{size:5.6});s.lay(2.6,1.0,.3,p=>{p(kind,0,0,.2);p(kind,.62,.12,1.2);p(kind,.28,-.42,.5);p('crate',-.70,.18,.3);p(kind.replace('basket','crate'),-.68,.20,.24,{up:.272});p('steps',1.35,-.75,.5,{size:1.7})})
 for(let i=0;i<2;i++)s.bed(.6+i*1.2,1.45,.7)
}
// Beech hedges cut like walls, a step at the gate and a ball on each end.
export const hedges=(t:C=beech,balls:C=yew):Wing=>s=>{
 s.put(1.95,0,0,k=>{hedge(k,.05,-.15,0,3.1,2.05,.95,t,s.low);hedge(k,-1.05,1.80,0,.98,.75,1.02,t,s.low);hedge(k,1.25,1.80,0,.80,.35,.98,t,s.low);round_(k,-1.05,3.02,0,.56,.56,.56,L.hedge,balls,n_(s,16,10),10);round_(k,1.25,2.48,0,.42,.42,.42,L.hedge,balls,n_(s,14,9),9)});for(let i=0;i<5;i++)s.bed(.5+i*.68,.86,.86)
}
// Yew trimmed into tiers, set in squares of box.
export const topiary=(t:C=yew,frame:C=box_):Wing=>s=>{
 const n=n_(s,20,12),tree=(k:Kit,e:number)=>{for(const [y,r,h] of [[.35,1.0,.72],[1.42,.76,.55],[2.26,.54,.44],[2.96,.35,.34]] as const)turned(k,0,0,[[.05,y*e],[r*.92*e,y*e],[r*e,(y+.12)*e],[r*e,(y+h-.12)*e],[r*.90*e,(y+h)*e],[.05,(y+h+.04)*e]],n,L.hedge,t);turned(k,0,0,[[.09,0],[.07,3.4*e]],7,L.boards,dark);round_(k,0,3.72*e,0,.24*e,.27*e,.24*e,L.hedge,t,12,8)}
 s.put(1.15,0,0,k=>tree(k,1.06));s.put(2.95,-.25,0,k=>tree(k,.74));s.put(1.95,.02,0,k=>{for(const z of [-1.05,1.05])hedge(k,0,-.1,z,3.4,.55,.34,frame,s.low);for(const x of [-1.6,.35,1.6])hedge(k,x,-.1,0,.34,.55,1.9,frame,s.low)});for(const x of [.75,1.55,2.55,3.2])s.bed(x,.55,.72);for(let i=0;i<4;i++)s.bed(.6+i*.85,1.45,.7)
}
// A trout carved from one oak, leaping towards the water.
export const trout=(back:C=[.20,.17,.10],belly:C=[.62,.52,.36]):Wing=>s=>{
 s.put(1.75,-.1,.12,k=>{
  const n=n_(s,16,10),skin=(a:number,i:number):C=>{const u=.5-.5*cos(a),e=max(0,min(1,(u-.28)*2.2)),dot=u<.52&&u>.08&&noise(a*5.1,i*31)>.66?.42:1;return [(back[0]+(belly[0]-back[0])*e)*dot,(back[1]+(belly[1]-back[1])*e)*dot,(back[2]+(belly[2]-back[2])*e)*dot]}
  // From the tail to the nose. The body bends like a drawn bow.
  sweep(k,[[1.12,.80],[1.16,1.15],[.98,1.75],[.55,2.35],[-.02,2.80],[-.58,3.02],[-1.02,3.02]],[[.15,.05],[.13,.075],[.27,.16],[.40,.235],[.41,.245],[.31,.20],[.05,.06]],n,H.paint,skin,n_(s,4,2))
  const fin=(p:readonly (readonly [number,number])[],z=0,d=.05)=>board(k,p,d,H.paint,back,z);fin([[1.06,.95],[1.26,.93],[1.72,.62],[1.55,.52],[1.20,.66],[.95,.28],[.72,.36],[.98,.80]]);fin([[.52,2.70],[.10,3.06],[.34,3.42],[.62,3.30],[.80,2.62]]);fin([[1.18,1.95],[1.36,2.02],[1.42,1.72],[1.24,1.55]]);fin([[.60,1.98],[.20,2.32],[.18,1.82],[.42,1.60]],.10);fin([[-.20,2.62],[-.02,2.42],[-.02,2.02],[-.28,2.12]],.20)
  for(const z of [-1,1]){round_(k,-.74,3.12,z*.135,.055,.055,.03,H.paint,[.45,.34,.10],9,6);round_(k,-.75,3.12,z*.155,.03,.03,.02,H.glass,[.01,.01,.01],7,5)}board(k,[[-1.06,2.98],[-.72,2.86],[-.72,2.90]],.20,L.plain,dark)
  k.beam([.62,-.3,0],[.58,2.15,0],.26,H.wood,grey);k.beam([.62,.4,0],[1.15,1.05,0],.14,H.wood,grey)
 });s.put(2.95,-.2,0,k=>{for(let i=0;i<4;i++){const x=(i-1.5)*.36,h=[1.9,2.3,1.6,2.05][i];turned(k,x,.12*(i%2),[[.15,-.4],[.14,h],[.02,h+.02]],10,H.wood,grey)}})
}
// Firewood under a shingle roof, the split faces turned to the rider.
export const woodshed=(tile:C=[.24,.17,.11],wood:C=fresh):Wing=>s=>{
 s.put(1.9,-.1,0,k=>{
  const w=3.05,d=1.25;for(const a of [-1,0,1])for(const b of [-1,1])k.box(a*w/2,(b>0?2.95:2.45)/2-.2,b*d/2,.17,(b>0?2.95:2.45)+.4,.17,L.boards,oak);k.box(0,.12,0,w,.12,d,L.boards,dark);k.box(0,1.15,-.05,w-.05,2.05,d-.32,L.plain,dark,0,.35)
  const A:P=[-w/2-.35,2.98,d/2+.55],B:P=[w/2+.35,2.98,d/2+.55],c:P=[w/2+.35,2.30,-d/2-.40],e:P=[-w/2-.35,2.30,-d/2-.40],up=(p:P):P=>[p[0],p[1]+.13,p[2]];k.face(up(A),up(B),up(c),up(e),L.shingle,tile);k.face(A,e,c,B,L.boards,oak,.5);k.face(A,B,up(B),up(A),L.boards,fresh);k.face(B,c,up(c),up(B),L.boards,fresh);k.face(e,A,up(A),up(e),L.boards,fresh);k.box(0,2.78,d/2,w+.3,.18,.16,L.boards,oak)
  // Split logs, no two alike: three- or four-cornered billets and round ones, some pushed in and some pulled out, their
  // ends pale where the axe was here last week and grey where it was last year, with a check or two from the heart.
  const g=n_(s,.19,.27);for(let y=.20,j=0;y<2.25;y+=g*.86,j++)for(let x=-w/2+.16+(j%2)*g/2;x<w/2-.12;x+=g){const r=g*(.45+.09*s.q()),a=s.q()*tau,m=s.q()<.4?3:s.q()<.6?4:s.low?6:9,z=d/2-.12+.19*s.q()**1.5,v=.70+.5*s.q(),old=s.q()<.35?.55+.4*s.q():.12*s.q(),own:C=[wood[0]*(1-old)+.30*old,wood[1]*(1-old)+.275*old,wood[2]*(1-old)+.24*old],lop=Array.from({length:m},()=>m<5?.84+.34*s.q():.95+.1*s.q()),tilt=(s.q()-.5)*.16,cy=y+g*.42,p=(i:number,e=1):P=>{const b=a+i/m*tau,l=r*lop[i%m]*(m<5?1.14:1)*e;return [x+l*cos(b),cy+l*sin(b),z+tilt*l*cos(b)]};if(abs(x)<.13)continue
   for(let i=0;i<m;i++){const q0=p(i),q1=p(i+1),u=(q_:P)=>[q_[0]-x+.03*m,q_[1]-cy];k.tri([x,cy,z],q0,q1,L.cut,own,[.03*m,0],u(q0),u(q1),v)
    // The bark is on one side of a billet, the other sides show the split wood.
    if(!s.low)k.face([q0[0],q0[1],z-.36],[q1[0],q1[1],z-.36],q1,q0,L.boards,m>4||i===0?bark:own,m>4||i===0?.9:.72*v)}
   if(!s.low)for(let i=0,c=s.q()*tau;i<2;i++,c+=2.3+s.q()){const l=r*(.45+.4*s.q()),e=.0035+.004*s.q();k.tri([x-e*sin(c),cy+e*cos(c),z+.004],[x+e*sin(c),cy-e*cos(c),z+.004],[x+l*cos(c),cy+l*sin(c),z+.006+max(0,tilt)*l],L.plain,crackle)}}
 });s.put(.75,1.35,.3,k=>{trunk(k,[0,.32,-.32],[0,.32,.32],.32,12);k.beam([.12,.6,.1],[.55,1.25,-.1],.05,L.boards,fresh);k.box(.12,.66,.1,.10,.18,.03,L.plain,iron)});for(let i=0;i<3;i++)s.bed(1.5+i*.8,1.15,.75)
}
// An owl taller than a man, carved into the stump it sits on.
export const owls=(barn=true,back?:C,breast?:C):Wing=>s=>{
 const d=s.low?1:2,o={barn,...back?{back}:{},...breast?{breast}:{}}
 // The old one watches the fence, the young one looks up at whoever is coming.
 s.put(1.25,0,.10,k=>owl(k,k.far&&d>1?1:d,1,o));s.put(3.20,.42,-.20,k=>owl(k,k.far&&d>1?0:1,.56,{...o,turn:.30,seed:3}));s.put(2.55,1.55,1.1,k=>logs_(k,[0,.21,-.82],[.02,.22,.78],.25,6,[.19,.145,.105],fresh,s.low?.45:.72));for(let i=0;i<3;i++)s.bed(.5+i*1.2,1.55,.75)
}
const disc_=(k:Kit,y:number,r:number,n:number,t:C)=>{for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau;k.tri([0,y,0],[r*sin(a),y,r*cos(a)],[r*sin(b),y,r*cos(b)],L.cut,t,[0,0],[r*sin(a),r*cos(a)],[r*sin(b),r*cos(b)])}}
// A red squirrel with its acorn, carved for a giant: the tail is what is seen from far away.
export const squirrels=(t:C=[.34,.105,.034],belly:C=[.68,.46,.205],tail:C=[.44,.165,.058]):Wing=>s=>{
 const one=(k:Kit,d:number,seed:number)=>squirrel(k,k.far||s.low?min(d,k.far&&s.low?0:1):d,{fur:t,belly,tail,bark,seed})
 s.put(1.62,0,.06,k=>one(k,2,0));s.put(4.05,-.35,-.10,k=>one(k,1,5),{size:.62});s.put(3.0,1.05,1.2,k=>logs_(k,[0,.27,-.88],[.02,.28,.84],.31,11,[.19,.145,.105],fresh,s.low?.45:.78));for(let i=0;i<4;i++)s.bed(.6+i*.95,1.45,.80)
}
// Straw bee skeps the height of a rider.
export const skeps=(t:C=[.62,.445,.190]):Wing=>s=>{
 const one=(k:Kit,r:number,seed:number)=>{
  skep(k,r,.50,t,seed,k.far?0:s.low?1:2)
  // Five planks that have shrunk apart, on legs that stand in the wet.
  for(let i=0;i<5;i++)k.box(.02*r*(i%3-1),.42+.006*(i%2),r*2.3*((i+.5)/5-.5),r*2.5+.10*((i*7)%3-1),.15,r*2.3/5-.018,L.boards,tone(i%2?grey:fresh,.72+.09*((i*3)%4)))
  for(const a of [-1,1]){for(const b of [-1,1])k.box(a*r*.95,.12,b*r*.8,.18,.6,.18,L.boards,grey);k.box(a*r*.95,.30,0,.10,.12,r*1.7,L.boards,tone(grey,.8))}
 }
 s.put(1.30,0,.15,k=>one(k,1.18,3));s.put(3.05,-.35,-.1,k=>one(k,.74,8));for(let i=0;i<5;i++)s.bed(.5+i*.72,1.45-.05*i,.95,0,1.35)
}
// Oak trunks piled three high. The fresh cuts look at the rider like a row of moons.
export const trunks=(skin:C=bark,sawn:C=[.64,.475,.265],r=.50):Wing=>s=>{
 s.put(.34,0,0,k=>{for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){const e=r*(.90+.12*s.q()),z=.98+.22*(s.q()-.5),push=.10*(s.q()-.5);logs_(k,[r+i*2*r+j*r,r*.94+j*r*1.70,-z+push],[r+i*2*r+j*r+.03*(s.q()-.5),r*.94+j*r*1.70,z+push],e,i*3+j*7+(s.side>0?1:5),tint(skin,.80+.40*s.q(),.06*s.q()),tint(sawn,.80+.24*s.q(),.10*s.q()))}
  for(const x of [-.12,6*r+.12])for(const z of [-.55,.55])peeled(k,[x,-.4,z],[x*1.0+(x<0?-.05:.05),1.42,z],.085,x*3+z*7+9,fresh)
  // What the saw and the loading left lying: slabs of bark and chips in the grass.
  if(!s.low)for(let i=0;i<16;i++){const x=-.2+3.6*s.q(),z=1.15+.75*s.q()*s.q(),a=s.q()*PI,l=.10+.22*s.q(),w=.03+.06*s.q(),y=.035+.03*s.q(),c=cos(a),d=sin(a),q=(u:number,v:number,h:number):P=>[x+u*l*c-v*w*d,y+h,z+u*l*d+v*w*c],t:C=i%3?[skin[0]*.9,skin[1]*.85,skin[2]*.8]:[sawn[0]*.8,sawn[1]*.75,sawn[2]*.7];k.face(q(-1,1,0),q(1,1,.02*s.q()),q(1,-1,.03*s.q()),q(-1,-1,0),L.boards,t)}
 });for(let i=0;i<4;i++)s.bed(.6+i*.85,1.45,.72)
}
// A stag on one side and a hind on the other, looking at the fence: driftwood, see stag.ts.
export const stags=(t:C=[.54,.415,.255],antlered=true):Wing=>s=>{
 s.put(1.95,0,.06,k=>{
  deer(k,s.q,k.far,t,{antlered:antlered&&s.side>0})
 },{size:1.12});for(let i=0;i<4;i++)s.bed(.7+i*.8,.80,.8)
}
// The gate of a deer park: a stag on one pier and a hind on the other, high enough to stand against the sky.
export const stagPiers=(stone:C=lime,t:C=[.085,.066,.042]):Wing=>s=>{
 s.put(1.62,0,0,k=>{
  k.box(0,-.1,0,2.42,1.0,1.42,L.stucco,stone);k.box(0,.46,0,2.54,.14,1.54,L.stucco,stone,0,1.12);k.box(0,1.36,0,2.02,1.80,1.04,L.rubble,stone);for(const a of [-1,1])for(const b of [-1,1])for(let j=0;j<5;j++)k.box(a*.90,.70+.37*j,b*.41,j%2?.28:.42,.33,j%2?.40:.28,L.stucco,stone,0,1.10)
  k.box(0,1.42,.53,.98,.92,.05,L.stucco,stone,0,1.14);k.box(0,2.30,0,2.26,.14,1.26,L.stucco,stone,0,1.12);k.box(0,2.44,0,2.46,.13,1.46,L.stucco,stone,0,1.18);k.box(0,2.55,0,2.10,.12,.92,L.stucco,stone)
 });s.put(1.62,0,0,k=>deer(k,s.q,k.far,t,{cast:true}),{up:2.62,size:.92})
 for(let i=0;i<6;i++)s.put(3.10+i*.62,-.06*i*i,.10*i,k=>{const h=1.75-.17*i;k.box(0,h/2-.3,0,.66,h+.6,.50,L.rubble,stone,0,.95);k.box(0,h+.07,0,.68,.14,.64,L.stucco,stone,0,1.12)})
 for(let i=0;i<4;i++)s.bed(.75+i*.85,1.05-i*i*.05,.95)
}
// A loophole for a bowman: a slit a hand wide between dressed stones that lie long and short by turns, their inner edges
// cut away so that he can look to both sides, and nothing but dark behind.
const loop_=(k:Kit,turn:number,r:number,y:number,t:C)=>{
 const c=cos(turn),s=sin(turn),p=(x:number,v:number,z:number):P=>[x*c+(r+z)*s,y+v,-x*s+(r+z)*c],night:C=[.010,.009,.008],h=.46
 if(k.far){k.box(r*s,y,r*c,.13,.85,.10,L.plain,night,turn);return}
 k.face(p(-.05,-h,.012),p(.05,-h,.012),p(.05,h,.012),p(-.05,h,.012),L.plain,night);k.face(p(-.13,-.10,.013),p(.13,-.10,.013),p(.13,.0,.013),p(-.13,.0,.013),L.plain,night)
 for(const e of [-1,1]){
  for(let i=0;i<4;i++){if(i===1)continue;const w=(i+(e>0?1:0))%2?.17:.25,y0=-h+i*2*h/4,mid=e*(.115+w/2),g=.92+.16*noise(i*3.1+e,turn);k.box(mid*c+(r-.041)*s,y+y0+h/4,-mid*s+(r-.041)*c,w,2*h/4-.012,.15,L.stucco,t,turn,g)
   const q=[p(e*.045,y0,.013),p(e*.118,y0,.034),p(e*.118,y0+h/2-.012,.034),p(e*.045,y0+h/2-.012,.013)] as const;if(e>0)k.face(q[0],q[1],q[2],q[3],L.stucco,t,.62);else k.face(q[1],q[0],q[3],q[2],L.stucco,t,.62)}
  // The bar of the cross, for the arm of the bow.
  for(const [a,b] of [[-h/2,-.105],[.005,0]] as const)if(a<b)k.box(e*.24*c+(r-.041)*s,y+(a+b)/2,-e*.24*s+(r-.041)*c,.25,b-a-.008,.15,L.stucco,t,turn,.98);k.box(e*.25*c+(r-.041)*s,y-.05,-e*.25*s+(r-.041)*c,.22,.10,.15,L.stucco,t,turn,1.04)
 }
 k.box((r-.04)*s,y+h+.085,(r-.04)*c,.62,.17,.17,L.stucco,t,turn,1.06);k.box((r-.035)*s,y-h-.065,(r-.035)*c,.52,.12,.20,L.stucco,t,turn,1.04)
}
// Round towers with battlements, and the wall that is left between them.
export const turrets=(stone:C=[.48,.405,.285],flag:C=[.05,.10,.28]):Wing=>s=>{
 const n=n_(s,20,12);s.put(1.15,0,0,k=>{
  turned(k,0,0,[[1.12,-.4],[1.05,.35],[.94,2.75],[.94,2.85],[1.10,3.02],[1.10,3.22]],n,L.rubble,stone);lathe(k,0,0,[[1.12,2.98],[1.16,3.02],[1.16,3.12],[1.10,3.14]],n,L.stucco,lime);for(let i=0;i<8;i++){const a=(i+.5)/8*tau;k.box(.98*sin(a),3.48,.98*cos(a),.52,.56,.26,L.stucco,stone,a)}disc_(k,3.16,1.0,n,stone);for(const a of [0,2.1,-2.1])loop_(k,a,1.0,1.75,[stone[0]*1.16,stone[1]*1.13,stone[2]*1.08])
  k.box(0,4.35,0,.06,2.5,.06,L.boards,fresh);board(k,[[.04,5.55],[1.05,5.28],[.04,4.98]],.02,L.plain,flag)
 });s.put(2.95,-.2,.10,k=>{for(const [x,h] of [[-.55,1.75],[.05,1.45],[.62,.95]] as const)k.box(x,h/2-.2,0,.64,h+.4,.62,L.rubble,stone);for(const x of [-.68,-.25])k.box(x,1.96,0,.24,.42,.60,L.stucco,stone);for(let i=0;i<5;i++)k.box(.9+.25*(s.q()-.5),.10,.5*(s.q()-.5)+.3,.35,.25,.3,L.rubble,stone,i)});for(let i=0;i<3;i++)s.bed(.6+i*1.15,1.30,.85)
}
// Wheels fresh from the wheelwright, one of them taller than horse and rider.
export const wheels=(t:C=[.58,.135,.035],u:C=[.62,.42,.06]):Wing=>s=>{
 s.put(1.80,0,.04,k=>{wheel(k,0,1.74,0,1.68,t,14,.17);k.box(0,.0,0,2.2,.30,.62,L.boards,dark);for(const e of [-1,1])k.beam([e*.95,.05,-.1],[e*.35,1.5,-.28],.15,L.boards,grey)});s.put(3.35,.62,-.18,k=>wheel(k,0,.86,0,.80,u,10,.11),{tip:-.16});s.put(.62,.9,.3,k=>wheel(k,0,.62,0,.56,u,10,.10),{tip:-.2});for(let i=0;i<3;i++)s.bed(1.3+i*.75,1.15,.78)
}
// A shepherd's hut on the right, a thatched rick on the left.
export const hut=(paint:C=[.36,.44,.33],tin:C=[.19,.20,.19]):Wing=>s=>{
 const n=n_(s,12,7);if(s.side>0)s.put(1.75,-.55,-.42,k=>{
  const w=2.15,d=3.3,y=.82,h=2.55,arc=(i:number):[number,number]=>{const a=i/n*PI;return [-(w/2+.18)*cos(a),h-.02+.72*sin(a)]};k.box(0,(y+h)/2,0,w,h-y,d,L.siding,paint);for(const a of [-1,1])for(const b of [-1,1])k.box(a*w/2,(y+h)/2,b*d/2,.10,h-y,.10,L.plain,cream)
  for(let i=0;i<n;i++){const [a,b]=arc(i),[c,e]=arc(i+1),z=d/2+.22;k.face([a,b,z],[c,e,z],[c,e,-z],[a,b,-z],L.slats,tin);k.face([a,b-.05,-z],[c,e-.05,-z],[c,e-.05,z],[a,b-.05,z],L.boards,tin,.5);for(const f of [-1,1])k.tri([0,h,f*d/2],[a*.88,b-.02,f*d/2],[c*.88,e-.02,f*d/2],L.siding,paint,[0,h],[a*.88,b-.02],[c*.88,e-.02]);k.beam([a,b-.01,z],[c,e-.01,z],.07,L.plain,cream)}
  k.box(0,1.62,d/2+.02,.80,1.55,.05,L.boards,cream);k.box(0,1.62,d/2+.05,.68,1.42,.04,L.boards,[.16,.23,.17]);k.box(.0,1.95,d/2+.075,.36,.42,.02,L.glass,[.35,.5,0]);
  // Three treads let into two strings that hook under the sill: the wear of boots in the middle, the rest grey with rain.
  {const z=d/2;for(const f of [-1,1]){k.beam([f*.44,.80,z+.05],[f*.44,.0,z+.92],.055,L.boards,[.215,.175,.130],.19);k.box(f*.44,.03,z+.93,.10,.10,.12,L.plain,iron)}for(let i=0;i<3;i++){k.box(0,.60-.235*i,z+.235+.255*i,.90,.045,.25,L.boards,[.255,.205,.150],0,.86+.16*i);if(!k.far)k.box(0,.625-.235*i,z+.30+.255*i,.34,.004,.11,L.boards,[.36,.29,.21])}}
  for(const f of [-1,1]){k.box(f*(w/2+.02),1.85,.35,.05,.62,.8,L.plain,cream);k.box(f*(w/2+.035),1.85,.35,.05,.50,.68,L.glass,[.6,.3,0]);for(const z of [-1.05,1.05]){const o=new Kit();wheel(o,0,0,0,.42,[.10,.10,.10],8,.09);for(let i=0;i<o.p.length;i+=3){k.p.push(f*(w/2+.10)+o.p[i+2]*f,o.p[i+1]+.42,z+o.p[i]);k.n.push(o.n[i+2]*f,o.n[i+1],o.n[i])}k.m.push(...o.m);k.c.push(...o.c)}}k.box(0,.68,0,1.5,.18,3.1,L.boards,dark);k.box(.62,3.35,-1.0,.13,1.0,.13,L.plain,iron);k.box(.62,3.88,-1.0,.26,.05,.26,L.plain,iron)
 });else s.put(1.75,-.2,0,k=>{const m=n_(s,20,12),f=k.p.length/3;turned(k,0,0,[[1.18,.50],[1.42,1.5],[1.50,2.15]],m,L.thatch,straw,.3);lathe(k,0,0,[[1.72,2.02],[1.66,2.22],[1.18,2.95],[.55,3.72],[.10,4.10],[.05,4.35]],m,L.thatch,[.40,.31,.17]);soft(k,f,.5);k.box(0,.45,0,2.5,.12,2.5,L.boards,grey);for(const a of [-1,1])for(const b of [-1,1])turned(k,a*.85,b*.85,[[.17,-.25],[.10,.22],[.27,.27],[.24,.38],[.03,.40]],10,L.stucco,lime)});
 s.put(3.25,.55,.25,k=>{for(let j=0;j<4;j++){k.box(0,.12+j*.28,0,1.0,.02,.05,L.wicker,grey)}for(const x of [-.5,-.25,0,.25,.5])k.box(x,.55,0,.05,1.25,.05,L.boards,grey);k.face([-.5,.05,.01],[.5,.05,.01],[.5,1.08,.01],[-.5,1.08,.01],L.wicker,grey)},{tip:-.12});for(let i=0;i<3;i++)s.bed(.7+i*.9,1.55,.75)
}
// Swans of painted wood, their necks as high as the horse's ears.
export const swans=(t:C=[.80,.775,.70]):Wing=>s=>{
 const one=(k:Kit,d:number,seed:number)=>swan(k,k.far||s.low?min(d,k.far&&s.low?0:1):d,{white:t,seed})
 s.put(1.86,0,.10,k=>one(k,2,0));s.put(4.55,-1.5,.62,k=>one(k,1,3),{size:.72})
 s.put(3.35,.1,0,k=>{for(let i=0;i<14;i++){const a=i*2.4,x=.42*cos(a)*Math.sqrt(i/14),z=.42*sin(a)*Math.sqrt(i/14),h=1.3+.7*s.q();k.beam([x,-.2,z],[x*1.5,h,z*1.4],.022,L.plain,[.12,.15,.04]);if(i%2)turned(k,x*1.5,z*1.4,[[.035,h-.28],[.045,h-.2],[.045,h-.05],[.02,h]],6,L.plain,[.16,.075,.03])}})
}
// Anchors of the old herring fleet, set upright: black iron, an oak stock, a ring as wide as a wheel.
export const anchors=(t:C=[.022,.024,.028],stock:C=[.40,.27,.14],buoys:readonly C[]=[[.62,.10,.02],[.66,.63,.55]]):Wing=>s=>{
 const n=n_(s,9,6),m=n_(s,12,7),one=(k:Kit)=>{
  sweep(k,[[0,.35],[0,1.6],[0,3.0],[0,3.75]],[[.20,.17],[.16,.14],[.125,.115],[.10,.10]],n,L.plain,t,2);for(let i=0;i<m*2;i++){const a=i/m*PI,b=(i+1)/m*PI;k.beam([.40*sin(a),4.10-.40*cos(a),0],[.40*sin(b),4.10-.40*cos(b),0],.10,L.plain,t)}
  // The arms rise to both sides and end in flukes like spades.
  for(const f of [-1,1]){const p=(u:number):[number,number]=>[f*1.42*sin(u*1.18),.42+1.42*(1-cos(u*1.18))*1.18];for(let i=0;i<m;i++){const [x0,y0]=p(i/m),[x1,y1]=p((i+1)/m);k.beam([x0,y0,0],[x1,y1,0],.30-.012*i*12/m,L.plain,t,.26)}const [x,y]=p(1);board(k,f>0?[[x-.62,y-.52],[x-.10,y-.42],[x+.20,y+.42],[x-.44,y-.06]]:[[x+.62,y-.52],[x+.44,y-.06],[x-.20,y+.42],[x+.10,y-.42]],.50,L.plain,t)}
  const o=new Kit();turned(o,0,0,[[.05,-1.35],[.13,-1.30],[.19,-.2],[.19,.2],[.13,1.30],[.05,1.35]],n,L.boards,stock);for(let i=0;i<o.p.length;i+=3){k.p.push(o.p[i+2]*.35+o.p[i+1]*.94,3.28+o.p[i],o.p[i+2]*.94-o.p[i+1]*.35);k.n.push(o.n[i+2]*.35+o.n[i+1]*.94,o.n[i],o.n[i+2]*.94-o.n[i+1]*.35)}k.m.push(...o.m);k.c.push(...o.c);for(const u of [-.55,.55])k.box(u*.94,3.28,-u*.35,.12,.46,.46,L.plain,t,.36)
  k.box(0,.05,0,1.7,.62,1.0,L.stucco,[.40,.37,.31]);k.box(0,.40,0,1.35,.14,.80,L.stucco,[.44,.41,.34])
 };s.put(1.72,0,.10,k=>one(k));s.put(3.95,-.45,-.16,k=>one(k),{size:.66})
 // Its chain lies in the sand, with buoys that were washed up.
 s.put(2.4,1.15,0,k=>{for(let i=0;i<(s.low?7:15);i++){const x=-1.7+3.4*i/(s.low?7:15),z=.34*sin(x*2.1);k.box(x,.10,z,.30,i%2?.07:.17,i%2?.17:.07,L.plain,t,-.5*cos(x*2.1))}});for(const [x,z,r,i] of [[.75,1.0,.30,0],[2.95,.75,.36,1],[4.9,.6,.32,0]] as const)s.put(x,z,0,k=>{round_(k,0,r*.86,0,r,r,r,L.plain,buoys[i],n_(s,14,8),n_(s,9,6));turned(k,0,0,[[.05,r*1.8],[.05,r*2.1],[.01,r*2.12]],6,L.plain,t)})
 for(let i=0;i<3;i++)s.bed(1.0+i*1.2,1.55,.75)
}
// The weighing of the pumpkins: one that took the prize, as wide as a cart wheel, the others round it as they came off
// the wagon, orange, slate and cream, on straw. (They were two and a half metres wide once: beach balls.)
export const pumpkins=(c:readonly C[]=[[.70,.205,.018],[.74,.30,.030],[.66,.15,.012]]):Wing=>s=>{
 const ids=new Map<number,number>(),one=(k:Kit,r:number,t:C)=>gourd(k,r,t,(ids.get(r)??(ids.set(r,ids.size+1),ids.size))*2.7,k.far?0:s.low?1:2)
 const slate:C=[.235,.285,.235],cream:C=[.58,.47,.285],straw_:C=[.50,.385,.175]
 // Straw shaken out under them, and two bales for a stand.
 s.put(1.9,.1,0,k=>{for(let i=0;i<(s.low?40:260);i++){const x=(s.q()+s.q()-1)*2.1,z=(s.q()+s.q()-1)*1.25,a=s.q()*tau,l=.16+.22*s.q(),y=.02+.07*s.q();k.beam([x-l*cos(a),y,z-l*sin(a)],[x+l*cos(a),y+.05*s.q(),z+l*sin(a)],.012,L.plain,tone(straw_,.7+.6*s.q()))}})
 s.put(2.55,-.45,.12,k=>{k.box(-.1,.19,.0,.94,.38,.50,L.hay,straw_,.05);k.box(.86,.19,.06,.94,.38,.50,L.hay,tone(straw_,.88),-.12)})
 for(const [x,z,r,t,turn,up,tip] of [[1.45,.10,.86,c[0],.3,0,0],[2.62,-.42,.42,c[1],1.2,.36,0],[3.44,-.36,.38,slate,.8,.36,0],[2.42,.62,.44,c[2%c.length],2.0,0,.35],[3.08,.62,.33,cream,.4,0,0],[.62,.86,.29,slate,1.7,0,0],[1.72,1.18,.31,c[1],2.6,0,1.2],[2.95,1.14,.22,c[0],.9,0,0],[1.10,1.30,.20,cream,.2,0,0],[2.22,1.36,.19,c[2%c.length],1.1,0,.6],[.52,.36,.21,c[1],2.2,0,0],[3.66,.42,.25,c[1],1.4,0,0],[3.52,1.06,.17,slate,.5,0,0]] as const)s.put(x,z,turn,k=>one(k,r,t),{...(up?{up}:{}),...(tip?{tip}:{})})
 for(let i=0;i<3;i++)s.bed(1.15+i*.8,1.75,.6)
}
// A white dovecote on its post, taller than anything near it.
export const dovecotes=(t:C=[.72,.70,.64],cap:C=[.115,.105,.10]):Wing=>s=>{
 s.put(1.25,0,.2,k=>{
  k.box(0,1.25,0,.26,2.9,.26,L.boards,t);for(let i=0;i<4;i++){const a=i*PI/2;k.beam([.12*sin(a),1.65,.12*cos(a)],[.62*sin(a),2.48,.62*cos(a)],.12,L.boards,t);k.beam([.10*sin(a),.62,.10*cos(a)],[.72*sin(a),-.05,.72*cos(a)],.14,L.boards,t)}
  lathe(k,0,0,[[.05,2.44],[1.02,2.44],[1.02,2.54],[.80,2.55],[.80,3.18],[.98,3.18],[.98,3.26],[.76,3.27],[.76,3.86]],8,L.siding,t);lathe(k,0,0,[[1.14,3.78],[.62,4.42],[.04,5.12]],8,L.shingle,cap);round_(k,0,5.22,0,.10,.12,.10,L.plain,[.52,.38,.12],8,6)
  for(let j=0;j<2;j++)for(let i=0;i<8;i++){const a=(i+.5)/8*tau,r=(j?.76:.80)*cos(PI/8)+.012,y=j?3.42:2.72,e=.10,p=(u:number,v:number):P=>[r*sin(a)+u*cos(a),y+v,r*cos(a)-u*sin(a)];k.face(p(-e,0),p(e,0),p(e,.20),p(-e,.20),L.plain,[.010,.010,.012]);k.tri(p(-e,.20),p(e,.20),p(0,.32),L.plain,[.010,.010,.012])}
  // Doves on the ledges.
  for(const [a,y,r] of [[.4,2.60,.95],[-.9,2.60,.93],[2.2,3.31,.90],[-.2,3.31,.90]] as const){const o=new Kit();sweep(o,[[.17,.02],[.06,.07],[-.06,.10],[-.10,.18],[-.15,.18]],[[.02,.03],[.05,.05],[.065,.06],[.035,.035],[.01,.01]],7,L.plain,[.72,.72,.70],2);for(let i=0;i<o.p.length;i+=3){k.p.push(r*sin(a)+o.p[i],y+o.p[i+1],r*cos(a)+o.p[i+2]);k.n.push(o.n[i],o.n[i+1],o.n[i+2])}k.m.push(...o.m);k.c.push(...o.c)}
 });s.put(2.05,0,0,k=>{for(const z of [-.95,.95])hedge(k,0,-.1,z,3.2,.72,.38,box_,s.low);for(const x of [-1.5,1.5])hedge(k,x,-.1,0,.38,.72,1.6,box_,s.low);round_(k,1.45,.92,.95,.32,.32,.32,L.hedge,box_,12,8);round_(k,1.45,.92,-.95,.32,.32,.32,L.hedge,box_,12,8)});for(let i=0;i<5;i++)s.bed(.7+i*.62,1.42,.8);for(const x of [2.1,2.8])s.bed(x,0,1.0,0,1.5)
}
// What the turner puts on top: a plate, a neck, a ball and its point.
const finial=(y:number,e:number)=>([[.0,-.02],[.15,.0],[.155,.035],[.07,.06],[.055,.12],[.075,.14],[.15,.21],[.178,.30],[.15,.39],[.075,.455],[.030,.50],[.018,.57],[0,.60]] as const).map(([r,h])=>[r*e,y+h*e] as [number,number])
// An arch of leaves and flowers over the last fence, between two garden obelisks.
export const archOver=(leaf:C=[.070,.125,.026],blooms:readonly C[]=[[.70,.68,.62],[.60,.045,.05]],timber:C=white):Wing=>s=>{
 if(s.side>0)s.put(-2.80,0,0,k=>{
  const n=n_(s,54,20),m=n_(s,12,8),a=3.46,y0=2.7,b=2.75,e=(u:number):P=>{const w=u*PI;return [-a*cos(w),y0+b*sin(w)**.9,0]},from=k.p.length/3
  // Below the height of a rider in flight nothing hangs into the way between the flags.
  const clear=(p:P):P=>p[1]<4.5&&abs(p[0])<3.04?[Math.sign(p[0])*3.04,p[1],p[2]]:p
  // One rope of twigs from end to end, thick and thin as it grew, and leaves all over it.
  const skin=(u:number,j:number):[P,P]=>{const p=e(u),w=u*PI,v=j/m*tau,h=u*14,f=(.335+.10*(noise(h*1.3,v>PI?5:9)-.5)+.075*(noise(h*2.9+3*cos(v),7+3*sin(v))-.5)),o:P=[-cos(w)*cos(v),sin(w)*cos(v),sin(v)*1.12];return [[p[0]+o[0]*f,p[1]+o[1]*f,o[2]*f],o]}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)k.face(skin(i/n,j+1)[0],skin(i/n,j)[0],skin((i+1)/n,j)[0],skin((i+1)/n,j+1)[0],L.hedge,leaf,.62);soft(k,from,.1)
  if(!k.far){shoots(k,s.low?300:900,(_,q)=>skin(q(0),q(1)*m),tone(leaf,.7),3)
   // The leaves of the rose over them, in cushions and with gaps, and a long shoot here and there that nobody has cut yet.
   leaflets(k,s.low?420:2300,(_,q)=>{const u=q(0),v=q(1)*m,[p,o]=skin(u,v),h=.10*noise(u*46,v*.9)+.09*q(2)**5-.01;return [clear([p[0]+o[0]*h,p[1]+o[1]*h,p[2]+o[2]*h]),o]},leaf,.115,8)}
  // The flowers sit on the leaves in threes, one open and two smaller beside it, all the way round.
  const heads=n_(s,300,66),bunches=Math.ceil(heads/3);for(let i=0;i<heads;i++){const g=Math.floor(i/3),o=i%3,u=max(.005,min(.995,(g+.5+.7*(s.q()-.5))/bunches+(o===1?.009:o===2?-.007:0))),[p,d]=skin(u,((g*2.4+(o-1)*.36)/tau*m+m*4)%m),t=blooms[Math.floor(u*9)%blooms.length];if(k.far)k.tuft(p[0],p[1],p[2],.11,t,i*1.7,.85,true);else rose(k,clear([p[0]+d[0]*.085,p[1]+d[1]*.085,p[2]+d[2]*.085]),d,[.105,.085,.060][o]*(.85+.3*s.q()),t,i,o===2?.45:1)}
  lathe(k,0,0,finial(y0+b+.24,1.15),n_(s,20,9),L.stucco,timber)
 })
 s.put(.52,0,0,k=>{k.box(0,1.3,.42,.12,3.0,.12,L.boards,timber);k.box(0,1.3,-.42,.12,3.0,.12,L.boards,timber);for(let i=0;i<6;i++)k.box(0,.3+i*.46,0,.07,.07,.84,L.boards,timber);for(const e of [-1,1])climber(k,u=>[.03+.05*sin(u*7+e),-.05+2.95*u,e*(.24+.12*sin(u*8+e))],u=>[.4*sin(u*5+e*2),0,e*(.7+.3*cos(u*4))],3.0,.205,leaf,[blooms[e<0?0:1%blooms.length]],{low:s.low,seed:e+2,roses:12,full:120})})
 for(const [x,z,e] of [[1.75,.0,1],[3.1,-.3,.72]] as const)s.put(x,z,.0,k=>{k.box(0,.35*e,0,1.05*e,.80*e,1.05*e,L.boards,timber);for(const a of [-1,1])for(const b of [-1,1])k.beam([a*.42*e,.7*e,b*.42*e],[a*.05*e,3.55*e,b*.05*e],.075*e,L.boards,timber);for(let j=1;j<6;j++){const w=.42*e*(1-j/6.6),y=(.7+2.85*j/6.6)*e;for(const f of [-1,1]){k.box(0,y,f*w,2*w,.05*e,.045*e,L.boards,timber);k.box(f*w,y,0,.045*e,.05*e,2*w,L.boards,timber)}}lathe(k,0,0,finial(3.46*e,.82*e),n_(s,18,8),L.stucco,timber);for(const g of [0,1]){const w=(u:number)=>(.52-.37*u)*e,b=(u:number)=>g*PI+u*1.5*tau+x;climber(k,u=>[w(u)*sin(b(u)),(.72+2.62*u)*e,w(u)*cos(b(u))],u=>[sin(b(u)),.1,cos(b(u))],3.9*e,.135*e,leaf,[blooms[g%blooms.length]],{low:s.low,seed:g+x,roses:11,full:105})}})
 for(let i=0;i<5;i++)s.bed(.6+i*.72,.95,1.0,0,1.25)
}
// —— For the other landscapes ——
export const casks=(t:C=oak,wrap?:C):Wing=>s=>{
 // Oak lies in three rows, wedged below. A cask in straw matting is another thing and stays built.
 if(!wrap){void t;s.lay(1.72,0,.04,p=>{const r=.565,k=1.5;for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)p('cask-lying',(i-1+j*.5)*2*r,.05*(s.q()-.5),PI/2+(s.q()<.5?PI:0),{up:r+j*r*1.74,size:k});p('cask',-1.55,1.35,s.q()*6);p('cask',2.15,.55,s.q()*6,{size:1.1});p('tub',-.72,1.62,.4);p('lantern',2.15,.55,.6,{up:.95})});for(let i=0;i<3;i++)s.bed(1.2+i*.9,1.45,.75);return}
const n=n_(s,18,12),lie=(x:number,y:number,z:number)=>s.put(x,z,0,k=>{const o=new Kit();cask(o,0,0,.47,1.15,n,wrap);for(let i=0;i<o.p.length;i+=3){k.p.push(o.p[i],o.p[i+2]+.47,o.p[i+1]-.575);k.n.push(o.n[i],o.n[i+2],-o.n[i+1])}k.m.push(...o.m);k.c.push(...o.c);disc(k,0,.47,.545,.40,n,L.plain,cream)},{up:y});for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)lie(.85+i*.95+j*.475,.83*j,.04*(s.q()-.5));s.put(.55,1.1,0,k=>cask(k,0,0,.33,.85,14,t));for(let i=0;i<3;i++)s.bed(1.2+i*.9,1.2,.75)}
export const lighthouse=():Wing=>s=>{const n=n_(s,18,12);s.put(1.15,0,0,k=>{for(let j=0;j<5;j++)turned(k,0,0,[[.86-.09*j,.1+j*.62],[.86-.09*(j+1),.1+(j+1)*.62]],n,L.stucco,j%2?red:white);k.box(0,.0,0,2.0,.5,2.0,L.rubble,grey);lathe(k,0,0,[[.40,3.2],[.62,3.24],[.62,3.32],[.34,3.33],[.34,3.85]],n,L.plain,white);lathe(k,0,0,[[.36,3.42],[.36,3.78]],n,L.plain,[.72,.50,.12]);turned(k,0,0,[[.50,3.84],[.30,4.16],[.03,4.34]],n,L.plain,red);k.box(0,.85,.80,.42,.85,.12,L.boards,[.05,.15,.28])});s.put(2.85,-.1,.3,k=>{for(let i=0;i<3;i++)turned(k,(i-1)*.44,0,[[.17,-.4],[.15,1.9-.35*i],[.02,1.93-.35*i]],10,L.boards,grey);k.beam([-.5,1.2,.15],[.5,1.0,.15],.07,L.thatch,straw)})}
export const sails=(a:C=[.50,.085,.03],hull:C=[.05,.17,.28]):Wing=>s=>{s.put(1.9,0,.12,k=>{const n=10;for(const f of [-1,1])for(let i=0;i<n;i++){const u=(i:number)=>{const v=2*i/n-1;return {x:1.55*v,w:.56*(1-max(0,-v)**2.4)*(1-.3*max(0,v)**2),y:.82+.16*v*v}},p=u(i),q=u(i+1),e=(o:typeof p,h:number,r:number):P=>[o.x*(h?1:.92),h?o.y:.12,f*o.w*r];const g:[P,P,P,P]=[e(p,0,.45),e(q,0,.45),e(q,1,1),e(p,1,1)];k.face(...(f>0?g:[g[1],g[0],g[3],g[2]]) as [P,P,P,P],L.siding,hull);k.beam(e(p,1,1),e(q,1,1),.06,L.boards,white)}k.box(0,.5,0,2.6,.05,.8,L.boards,fresh);k.box(-.35,2.6,0,.10,4.6,.10,L.boards,fresh);const sail=(p:P[],c:C)=>{for(let i=1;i<p.length-1;i++){k.tri(p[0],p[i],p[i+1],L.plain,c,[0,0],[1,0],[1,1])}};sail([[-.26,1.15,.02],[1.45,1.05,.24],[1.10,2.5,.24],[.45,4.2,.10],[-.26,4.75,.02]],a);sail([[-1.50,1.15,.0],[-.46,1.2,.14],[-.44,4.1,.02]],cream);k.beam([-.3,1.05,.02],[1.5,.98,.25],.07,L.boards,fresh);k.box(0,.05,0,.3,.4,1.2,L.boards,grey)});s.put(3.1,.8,0,k=>{round_(k,0,.34,0,.33,.34,.33,L.plain,[.68,.20,.02],14,9);round_(k,-.62,.25,.15,.24,.25,.24,L.plain,white,12,8)})}
export const lanterns=(stone:C=[.34,.335,.31]):Wing=>s=>{const one=(k:Kit,e:number)=>{const h=(r:readonly (readonly [number,number])[],n:number,c=stone)=>lathe(k,0,0,r.map(([a,b])=>[a*e,b*e] as [number,number]),n,L.stucco,c,PI/n);h([[.72,-.3],[.72,.22],[.55,.34],[.34,.42]],6);h([[.27,.4],[.235,1.1],[.27,1.75]],12);h([[.28,1.72],[.55,1.96],[.55,2.12],[.10,2.12]],6);for(let i=0;i<6;i++){const a=(i+.5)/6*tau;k.box(.38*e*sin(a),2.40*e,.38*e*cos(a),.11*e,.6*e,.11*e,L.stucco,stone,a)}k.box(0,2.4*e,0,.44*e,.50*e,.44*e,L.paper,[.70,.55,.33]);h([[.10,2.66],[.82,2.72],[.90,2.84],[.55,3.02],[.20,3.18],[.14,3.26],[.22,3.40],[.14,3.58],[.02,3.72]],6)};s.put(1.05,0,0,k=>one(k,1));s.put(2.85,-.3,0,k=>one(k,.66));for(let i=0;i<4;i++)s.bed(.6+i*.85,.98,.85)}
// A big jar comes off the wheel in one line, foot to lip: rows between the rows, so that no corner stands in the outline. The potter's rope runs
// round the shoulder, the fire has flashed one side dark, and the foot is splashed with the soil of the yard.
const flow=(r:readonly (readonly [number,number])[],m:number)=>{const o:[number,number][]=[],at=(i:number)=>r[max(0,min(r.length-1,i))],f=(a:number,b:number,c:number,d:number,u:number)=>b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));for(let i=0;i<r.length-1;i++)for(let k=0;k<m;k++)o.push([0,1].map(e=>f(at(i-1)[e],at(i)[e],at(i+1)[e],at(i+2)[e],k/m)) as [number,number]);o.push([...r[r.length-1]] as [number,number]);return o}
export const jars=(t:C=[.50,.215,.105]):Wing=>s=>{const n=n_(s,36,14),m=n_(s,4,1),j=(k:Kit,e:number,w:number)=>{const from=k.p.length/3,H=2.34*e;turned(k,0,0,flow(([[.32,0],[.62,.42],[.80,1.0],[.74,1.52],[.44,1.90],[.36,2.02],[.36,2.18],[.50,2.28],[.46,2.34],[.30,2.20]] as const).map(([a,b])=>[a*e,b*e] as [number,number]),m),n,L.stucco,t);if(!s.low)for(const [y,r] of [[1.50,.745],[1.56,.722]])lathe(k,0,0,[[r*e,(y-.022)*e],[(r+.024)*e,y*e],[(r-.012)*e,(y+.024)*e]],n,L.stucco,tone(t,.86))
 for(let i=from;i<k.p.length/3;i++){const x=k.p[3*i],y=k.p[3*i+1]/H,z=k.p[3*i+2],a=Math.atan2(z,x)+w,flash=max(0,cos(a-.6+1.4*y))**2*(1-abs(y-.45)*1.1),soil=max(0,1-y/(.12+.05*sin(a*3)+.03*sin(a*7+w))),bloom=max(0,sin(a*2+y*5+w))*max(0,1-abs(y-.30)*3.2),ring=1+.035*sin(y*92+w)+.05*sin(a*2-y*6);const g=ring*(1-.34*flash)*(1-.42*soil);for(let c=0;c<3;c++)k.c[3*i+c]=k.c[3*i+c]*g*(1-.30*bloom)+[.50,.44,.36][c]*.30*bloom}};
 s.put(1.15,0,0,k=>j(k,1.18,0));s.put(2.65,-.2,0,k=>j(k,.86,2.1));s.put(2.15,1.0,0,k=>j(k,.52,4.4));s.lay(2.95,.9,0,p=>{p('pot',0,0,.3,{size:1.5});p('pot',.52,.12,2,{size:1.1});p('pail',-.62,.25,.5)});s.bed(1.15,0,1.0,2.68,1.5);s.bed(2.65,-.2,.8,1.95,1.4);for(let i=0;i<4;i++)s.bed(.6+i*.85,1.30,.8)}
export const cones=(t:C=[.050,.085,.030],stone:C=lime):Wing=>s=>{for(const [x,z,e] of [[.95,0,1.12],[2.15,-.25,.86],[3.2,-.45,.66]] as const)s.put(x,z,0,k=>{turned(k,0,0,[[.30*e,.35],[.62*e,.62*e],[.60*e,1.2*e],[.40*e,2.8*e],[.05,4.1*e]],n_(s,18,11),L.hedge,t);k.box(0,.12,0,1.0*e,.62,1.0*e,L.stucco,stone)});for(let i=0;i<4;i++)s.bed(.6+i*.85,.98,.85)}
export const still=(copper:C=[.300,.142,.092]):Wing=>s=>{
 // A pot still after eighty years of work: copper goes brown and dull, darkest where the plates were hammered over each
 // other, and wherever a drop has run down from a rivet it has left verdigris.
 const n=n_(s,28,14),ink:C=[.060,.034,.026],green:C=[.105,.205,.155],worn:C=[.40,.200,.128],at=(rows:readonly (readonly [number,number])[],y:number)=>{for(let i=1;i<rows.length;i++)if(y<=rows[i][1]){const [a,b]=[rows[i-1],rows[i]];return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]||1)}return rows[rows.length-1][0]}
 s.put(1.35,0,.2,k=>{const body:readonly (readonly [number,number])[]=[[1.02,.25],[1.11,.42],[1.15,.62],[1.165,.82],[1.15,1.0],[1.07,1.18],[.92,1.36],[.72,1.52],[.52,1.65],[.39,1.76],[.315,1.88],[.30,1.98],[.335,2.10],[.355,2.24],[.33,2.40],[.27,2.58],[.21,2.80],[.17,3.1]]
  // Plate by plate, each beaten on its own and so each of another brown.
  for(let j=1;j<body.length;j++)for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,q=(r:number,y:number,w:number):P=>[r*sin(w),y,r*cos(w)],[r0,y0]=body[j-1],[r1,y1]=body[j],plate=Math.floor(i/n*(j<9?6:3)+(j%4<2?0:.5)),v=.80+.34*s.q()*.4+.24*Math.abs(sin(plate*2.3+Math.floor(j/4)*1.7)),run=j<8&&Math.abs(sin(i*7.7+plate))>.95?.20:0,low_=j<3?.72:1,t:C=[0,1,2].map(e=>((copper[e]*(1-.35*(v>1?1:0))+worn[e]*.35*(v>1?1:0))*v*low_)*(1-run)+green[e]*run) as unknown as C;k.face(q(r0,y0,a),q(r0,y0,b),q(r1,y1,b),q(r1,y1,a),L.stucco,t,1,[i*.6,y0*2])}
  const last=k.p.length/3;void last
  // Seams: a dark lap and beside it the row of rivets.
  for(const y of [.62,1.18,1.76,2.40]){const r=at(body,y);lathe(k,0,0,[[r+.004,y-.030],[r+.022,y-.018],[r+.022,y+.014],[r+.004,y+.026]],n,L.plain,ink);if(!s.low)for(let i=0,m=Math.round(r*26);i<m;i++){const a=i/m*2*PI,x=(r+.022)*sin(a),z=(r+.022)*cos(a),g=s.q();round_(k,x,y-.052,z,.017,.017,.017,L.plain,g<.45?green:[.17,.085,.055],5,3);if(g<.22)k.box(x*1.002,y-.12-.05*s.q(),z*1.002,.020,.10+.10*s.q(),.012,L.plain,[.085,.150,.110],a)}}
  if(!s.low)for(let e=0;e<6;e++){const a=e/6*2*PI+.2;for(let i=0;i<9;i++){const y=.30+i*.10,r=at(body,y)+.012,r1=at(body,y+.10)+.012;k.beam([r*sin(a),y,r*cos(a)],[r1*sin(a),y+.10,r1*cos(a)],.022,L.plain,ink);round_(k,(r+.004)*sin(a+.045),y+.05,(r+.004)*cos(a+.045),.015,.015,.015,L.plain,i%3?[.17,.085,.055]:green,5,3)}}
  // The swan's neck, in lengths that were soldered together, and the lyne arm down to the worm.
  const m=s.low?8:16,p=(j:number):P=>{const a=j/m*PI*.62;return [1.5*(1-cos(a))*.75,3.1+.55*sin(a*1.35),0]};for(let i=0;i<m;i++){const v=.85+.30*Math.abs(sin(Math.floor(i/4)*2.9)),w=.27-.115*i/m,A=p(i),B=p(i+1),d=Math.hypot(B[0]-A[0],B[1]-A[1]),nx=-(B[1]-A[1])/d,ny=(B[0]-A[0])/d,c=s.low?6:11,ring=(o:P,r:number,g:number):P=>[o[0]+nx*r*cos(g),o[1]+ny*r*cos(g),r*sin(g)];for(let e=0;e<c;e++){const g=e/c*2*PI,h=(e+1)/c*2*PI,r0=w/2+.03,r1=r0-.115/m/2;k.face(ring(A,r0,h),ring(A,r0,g),ring(B,r1,g),ring(B,r1,h),L.stucco,[copper[0]*v,copper[1]*v,copper[2]*v],.75+.35*cos(g))}if(i%4===0)for(let e=0;e<c;e++){const g=e/c*2*PI,h=(e+1)/c*2*PI;k.beam(ring(A,w/2+.04,g),ring(A,w/2+.04,h),.030,L.plain,ink)}}
  // The man door with its brass wheel, gone brown as well.
  round_(k,0,1.02,1.13,.19,.19,.05,L.plain,[.155,.105,.045],14,6);round_(k,0,1.02,1.17,.055,.055,.05,L.plain,[.27,.19,.075],8,5);for(let i=0;i<6;i++){const a=i/6*2*PI;round_(k,.145*sin(a),1.02+.145*cos(a),1.175,.018,.018,.018,L.plain,green,5,3)}
  k.box(0,.05,0,2.1,.6,2.1,L.rubble,grey)});s.lay(3.0,-.05,.2,p=>{p('cask',0,0,.4,{size:1.35});p('cask',.95,-.15,2,{size:1.35});p('cask-lying',.10,1.15,1.35,{up:.375});p('tub',-.85,.95,.2);p('jug',0,0,1,{up:1.18});p('goblet',.25,.12,0,{up:1.18})});for(let i=0;i<3;i++)s.bed(.6+i*.95,1.45,.75)}
export const ranchOver=(t:C=[.30,.195,.115]):Wing=>s=>{
 // Poles of lodgepole pine as they grew, set in pairs and pinned with iron, and the antlers of an old elk over the way.
 if(s.side>0)s.put(-2.80,0,0,k=>{const w=3.35;for(const a of [-1,1]){for(const o of [-.20,.20])peeled(k,[a*w+o,-.4,0],[a*w+o*.9,5.86+o*.3,0],.185,a*3+o*9+7,t);peeled(k,[a*(w-.10),3.85,.02],[a*(w-1.25),5.02,.02],.095,a*5+11,t);for(const y of [1.1,2.5,3.9])k.box(a*w,y,.17,.10,.10,.03,L.plain,iron)
   // Stones round the foot, where the frost would lift it.
   for(let i=0;i<(s.low?5:11);i++){const g=i/11*tau;round_(k,a*(w+.14)+.42*sin(g)+.05*s.q(),.06+.05*s.q(),.36*cos(g),.13+.08*s.q(),.10+.06*s.q(),.12+.06*s.q(),L.stone,[.30+.1*s.q(),.285+.09*s.q(),.255+.08*s.q()],9,6)}}
  peeled(k,[-w-1.05,5.16,.02],[w+1.0,5.10,-.02],.175,21,t);peeled(k,[w+.80,5.74,-.03],[-w-.85,5.70,.03],.130,27,t)
  k.beam([-1.3,4.60,0],[1.3,4.60,0],.09,L.boards,fresh,.60);for(const e of [-1.32,1.32])k.box(e,4.60,0,.05,.66,.12,L.plain,iron)
  for(const a of [-1,1]){limb(k,[[a*1.05,4.90,0],[a*1.06,4.92,.01],[a*1.05,5.02,0]],.014,.014,s.low?3:6,iron,.02,L.plain);antler(k,a*.10,4.62,.09,a,.62)}
  // The skull between them, bleached.
  round_(k,0,4.66,.12,.085,.11,.07,L.plain,[.62,.57,.47],s.low?8:14,s.low?5:9);round_(k,0,4.50,.13,.052,.13,.055,L.plain,[.60,.55,.45],s.low?7:12,s.low?5:8);for(const e of [-1,1])round_(k,e*.050,4.64,.170,.022,.026,.018,L.plain,crackle,8,5)})
 s.put(2.2,0,0,k=>{for(const [i,y] of [.45,.95,1.42].entries())peeled(k,[i%2?-1.62:1.52,y,.0],[i%2?1.50:-1.60,y+.03*(i-1),.02],.080,i*5+(s.side>0?31:47),t);for(const x of [-.1,1.35])for(const z of [-.13,.13])peeled(k,[x,-.4,z],[x+.02,1.78,z],.078,x*7+z*31+5,t)})
 for(let i=0;i<4;i++)s.bed(1.2+i*.7,.55,.95)
}
export const archesOver=(stone:C=lime):Wing=>s=>{if(s.side>0)s.put(-2.80,0,0,k=>{const n=n_(s,20,12),a=3.5,y=1.95,top=6.2,w=4.35,z=.62,e=(i:number):[number,number]=>{const u=i/n*PI;return [-a*cos(u),y+3.0*sin(u)]};for(const f of [-1,1]){for(let i=0;i<n;i++){const [x0,y0]=e(i),[x1,y1]=e(i+1),g:[P,P,P,P]=[[x0,y0,f*z],[x1,y1,f*z],[x1,top,f*z],[x0,top,f*z]];k.face(...(f>0?g:[g[1],g[0],g[3],g[2]]) as [P,P,P,P],L.rubble,stone);const h:[P,P,P,P]=[[x0,y0,f*(z+.05)],[x1,y1,f*(z+.05)],[x1*1.13,y+(y1-y)*1.13,f*(z+.05)],[x0*1.13,y+(y0-y)*1.13,f*(z+.05)]];k.face(...(f>0?h:[h[1],h[0],h[3],h[2]]) as [P,P,P,P],L.stucco,stone,1.1)}}for(let i=0;i<n;i++){const [x0,y0]=e(i),[x1,y1]=e(i+1);k.face([x0,y0,-z],[x1,y1,-z],[x1,y1,z],[x0,y0,z],L.stucco,stone,.7)}for(const f of [-1,1]){k.box(f*(w+a)/2,y/2-.2,0,w-a,y+.4,2*z,L.rubble,stone);k.box(f*(w+a)/2,(top+y)/2,0,w-a,top-y,2*z,L.rubble,stone);k.box(f*(w+a)/2,y,0,w-a+.2,.2,2*z+.2,L.stucco,stone,0,1.1)}k.box(0,top+.1,0,2*w+.3,.24,2*z+.3,L.stucco,stone,0,1.1)});s.put(2.55,0,0,k=>{k.box(-.35,1.35,0,.6,3.5,.9,L.rubble,stone);k.box(.35,.75,0,.9,2.2,.8,L.rubble,stone);k.box(1.0,.35,.1,.7,1.1,.7,L.rubble,stone);for(let i=0;i<5;i++)k.box(.6+.6*s.q(),.1,.7+.3*s.q(),.36,.26,.3,L.rubble,stone,i)});for(let i=0;i<4;i++)s.bed(1.5+i*.6,.95,.8)}
// A trunk that the forest has moved into: bark in plates, moss on one side, a broken head, orchids and bromeliads in every fork.
const host=(s:Site,x:number,z:number,r:number,h:number,lean:number)=>{
 s.put(x,z,0,k=>{const n=n_(s,14,8),m=n_(s,9,5),from=k.p.length/3,v=(i:number,j:number):P=>{const a=i/n*tau,y=h*j/m,foot=.55*Math.exp(-y*2.2)*(.6+.4*cos(a*5+x)),e=r*(1-.22*j/m)*(1+.09*sin(a*3+y*1.7+x*9)+.05*sin(a*7-y*2.3))+r*foot,top=j===m?.35*sin(a*2+x)+.18*sin(a*5):0;return [lean*(y/h)**2+e*sin(a),y-.15+top,e*cos(a)]}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=(i+.5)/n*tau,moss=max(0,sin(a+1.1))*(.35+.65*noise(i*.9+x*7,j*1.3)),g=.75+.5*noise(i*2.1+3,j*1.7+x);k.face(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1),L.boards,[(.120-.065*moss)*g,(.090+.020*moss)*g,(.060-.034*moss)*g])}
  k.tri([lean,h-.35,0],v(0,m),v(n/3|0,m),L.boards,dark);k.tri([lean,h-.35,0],v(n/3|0,m),v(2*n/3|0,m),L.boards,dark);k.tri([lean,h-.35,0],v(2*n/3|0,m),v(n,m),L.boards,dark);soft(k,from,.5)
  // Bromeliads: a rosette of straps with a red heart.
  for(let o=0;o<n_(s,4,2);o++){const y=h*(.30+.21*o),a=o*2.4+x,cx=lean*(y/h)**2+r*.85*sin(a),cz=r*.85*cos(a);for(let i=0;i<n_(s,13,7);i++){const b=i*2.4,l=.62-.02*i,u:P=[cx,y,cz],w:P=[cx+l*.62*cos(b)+.12*sin(a),y+l*.55,cz+l*.62*sin(b)+.12*cos(a)],t:P=[cx+l*1.12*cos(b)+.2*sin(a),y+l*.30,cz+l*1.12*sin(b)+.2*cos(a)],e=.06,p:P=[-sin(b)*e,0,cos(b)*e],c:C=i>8?[.50,.045,.03]:[.055,.15+.04*(i%3),.045],f=(q:P,g:number):P=>[q[0]+p[0]*g,q[1],q[2]+p[2]*g];k.face(f(u,-1),f(u,1),f(w,1),f(w,-1),L.plain,c,.7);k.face(f(u,1),f(u,-1),f(w,-1),f(w,1),L.plain,c,.7);k.tri(f(w,-1),f(w,1),t,L.plain,c);k.tri(f(w,1),f(w,-1),t,L.plain,c)}}
 })
 // Orchids sit in clumps, not on shelves: small, high, each at another side of the trunk.
 for(const [y,a,e] of [[.30,.9,.30],[.47,-.6,.36],[.63,.35,.32],[.80,-1.1,.34],[.95,.6,.38]] as const)s.bed(x+lean*y*y+r*1.0*sin(a),z+r*.95*cos(a),e,h*y-.22,2.1)
}
export const orchids=():Wing=>s=>{host(s,.95,0,.40,4.3,.18);host(s,2.45,-.35,.46,3.1,-.12);host(s,3.75,.05,.33,2.0,.10);for(let i=0;i<5;i++)s.bed(.55+i*.85,.95+.12*(i%2),.95,0,1.2)}
// The boat that brings the fruit down the river, hauled out on trestles and heaped to the brim, crates beside it.
export const fruitBoat=(hull:C=[.035,.235,.330],band:C=[.66,.62,.50],fruit:readonly C[][]=[[[.72,.30,.020],[.66,.20,.015]],[[.74,.52,.040],[.68,.44,.03]],[[.20,.34,.030],[.30,.40,.04]]]):Wing=>s=>{
 s.put(2.25,.25,.06,k=>{
  const n=n_(s,16,9),m=n_(s,8,5),l=2.35,at=(a:number,b:number,r:number):P=>{const v=2*a/n-1,w=.56*Math.pow(max(0,1-v*v),.55)*r,u=b/m*PI,up=.34*v**4;return [l*v*(r<1?.97:1),1.16+up-(.50-.20*v**4)*Math.pow(sin(u),.8)*r,-w*cos(u)]},from=k.p.length/3
  for(let a=0;a<n;a++)for(let b=0;b<m;b++){const c=b===0||b===m-1?band:hull;k.face(at(a,b,1),at(a+1,b,1),at(a+1,b+1,1),at(a,b+1,1),L.boards,c,.82+.3*noise(a*.7,b*2.1));k.face(at(a+1,b,.9),at(a,b,.9),at(a,b+1,.9),at(a+1,b+1,.9),L.boards,oak,.6)}soft(k,from,.4)
  for(const b of [0,m])for(let a=0;a<n;a++)k.beam(at(a,b,1.02),at(a+1,b,1.02),.075,L.boards,[.36,.19,.075])
  for(const e of [-1.25,1.25]){for(const f of [-1,1])k.beam([e-.05,-.1,f*.62],[e+.05,.92,-f*.42],.11,L.boards,fresh);k.beam([e,.62,-.55],[e,.62,.55],.10,L.boards,fresh)}
  for(let i=0;i<3;i++)heap(k,-1.32+i*1.32,1.06,0,.46,.40,.105,n_(s,26,11),fruit[i%fruit.length],s.q)
  // A paddle across the bow and leaves of banana under the load.
  k.beam([1.45,1.34,.62],[2.75,1.86,-.30],.055,L.boards,fresh);board(k,[[2.62,1.70],[3.02,1.86],[3.20,2.08],[3.02,2.16],[2.62,1.98]],.05,L.boards,fresh,-.32)
  for(let i=0;i<n_(s,10,5);i++){const x=-1.9+i*3.8/(n_(s,10,5)-1),f=i%2?1:-1,A:P=[x-.14,1.22,f*.42],B:P=[x+.14,1.22,f*.42],D:P=[x+.22,1.10,f*.86],E:P=[x-.08,1.12,f*.88],T:P=[x+.10,.74,f*1.02],g:C=[.075,.20+.05*(i%3),.030];for(const [a,b,c] of [[A,B,D],[A,D,E],[E,D,T]]){k.tri(a,b,c,L.plain,g);k.tri(a,c,b,L.plain,g,[0,0],[0,0],[0,0],.7)}}
 })
 s.lay(3.45,1.05,.25,p=>{p('crate-lemons',0,0);p('crate-pomegranates',-.68,.08,.2);p('crate-lemons',-.32,.03,-.12,{up:.272});p('crate',.70,-.05,.3);p('bananas',.62,-.05,1,{up:.02,size:1.3});p('basket-pears',.35,.62,.6)})
 host(s,4.45,-.95,.34,3.9,-.16);for(let i=0;i<4;i++)s.bed(.45+i*.62,1.35+.1*(i%2),.78,0,1.05)
}
export const canoes=(c:readonly C[]=[[.52,.06,.03],[.05,.24,.30],[.66,.42,.05]]):Wing=>s=>{for(const [i,x,z,e] of [[0,.85,0,1.05],[1,1.75,-.15,.94],[2,2.60,-.3,.84]] as const)s.put(x,z,(i-1)*.10,k=>{const n=10,m=6,q=(a:number,b:number,r:number):P=>{const v=a/n,w=.44*sin(PI*min(1,max(0,v)))**.62*r,u=b/m*PI;return [-w*cos(u),.1+4.1*v,.30-.34*sin(u)*(w/.44)*r]};const f=k.p.length/3;for(let a=0;a<n;a++)for(let b=0;b<m;b++){k.face(q(a,b,1),q(a,b+1,1),q(a+1,b+1,1),q(a+1,b,1),L.boards,c[i%c.length]);k.face(q(a,b+1,.9),q(a,b,.9),q(a+1,b,.9),q(a+1,b+1,.9),L.boards,fresh)}soft(k,f,.4);for(const v of [1.3,2.6])k.box(0,v,.30,.74,.05,.12,L.boards,fresh);for(const y of [1.0,1.9,2.9])board(k,[[-.30,y],[0,y+.32],[.30,y],[0,y-.32]],.02,L.plain,white,-.05)},{size:e,tip:-.10});s.put(3.35,-.2,.2,k=>{k.beam([-.1,0,.3],[.05,2.3,-.1],.07,L.boards,fresh);board(k,[[-.14,2.2],[.24,2.15],[.22,3.0],[.06,3.2],[-.12,3.0]],.05,L.boards,fresh)});s.put(1.9,-.75,0,k=>{k.beam([-1.6,2.1,0],[1.5,2.1,0],.12,L.boards,grey);for(const x of [-1.5,1.4])k.box(x,1.0,0,.13,2.4,.13,L.boards,grey)});for(let i=0;i<4;i++)s.bed(.6+i*.85,1.0,.95,0,1.3)}
export const beachhuts=(c:readonly C[]=[[.06,.20,.34],[.62,.12,.05],[.66,.42,.05]]):Wing=>s=>{for(let i=0;i<2;i++)s.put(1.05+i*1.7,-.2,0,k=>{const w=1.45,h=2.15,t=c[(i+(s.side>0?0:1))%c.length];for(let j=0;j<8;j++)k.box(-w/2+w*(j+.5)/8,h/2+.1,.62,w/8,h,.06,L.boards,j%2?white:t);k.box(0,h/2+.1,-.1,w-.02,h,1.35,L.boards,white);const y=h+.15,p=.86;for(const f of [-1,1]){const g:P[]=[[f*(w/2+.16),y-.12,.86],[f*(w/2+.16),y-.12,-.95],[0,y+p,-.95],[0,y+p,.86]];k.face(...(f>0?[g[0],g[1],g[2],g[3]]:[g[1],g[0],g[3],g[2]]) as [P,P,P,P],L.shingle,[.16,.16,.16]);k.beam([f*(w/2+.18),y-.16,.88],[0,y+p+.02,.88],.05,L.plain,white,.17)}k.tri([-w/2,y,.65],[w/2,y,.65],[0,y+p-.08,.65],L.boards,t);k.box(0,.95,.68,.62,1.6,.05,L.boards,t);k.box(0,.05,.95,1.4,.2,.8,L.boards,grey)});s.put(1.9,1.2,.2,k=>{round_(k,0,.30,0,.29,.30,.29,L.plain,[.68,.20,.02],12,8)})}
// The wagon a Montana herder lives in all summer: a box that hangs out over the wheels, canvas
// over bent ash bows, a stovepipe, a split door in front. In profile on the left, end on at the right.
export const sheepwagon=(paint:C=[.085,.19,.125],gear:C=[.50,.085,.030],cloth:C=[.62,.565,.435]):Wing=>s=>{
 s.put(1.92,-.35,s.side>0?1.05:.06,k=>{
  const len=3.5,w=2.06,rim=1.72,n=n_(s,20,8),m=n_(s,40,10),X=(u:number)=>(u-.5)*len
  k.box(0,.92,0,len-.3,.14,1.0,L.boards,dark);k.box(0,1.12,0,len,.36,1.16,L.boards,paint);for(const e of [-1,1]){k.box(0,1.50,e*(w/2-.03),len,.44,.06,L.boards,paint);k.face(...(e>0?[[-len/2,1.28,.58],[len/2,1.28,.58],[len/2,1.32,w/2],[-len/2,1.32,w/2]]:[[len/2,1.28,-.58],[-len/2,1.28,-.58],[-len/2,1.32,-w/2],[len/2,1.32,-w/2]]) as [P,P,P,P],L.boards,paint,.5);k.box(0,rim,e*w/2,len+.06,.07,.09,L.boards,gear);for(let i=0;i<6;i++)k.box(X(.03+i*.188),1.50,e*(w/2+.012),.055,.44,.04,L.boards,gear)}
  for(const [x,r] of [[-1.12,.62],[1.05,.50]] as const){for(const e of [-1,1])wheel(k,x,r+.02,e*.86,r,gear,12,.08);k.beam([x,r+.02,-.86],[x,r+.02,.86],.10,L.boards,dark);k.box(x,.80,0,.14,.16,1.0,L.boards,dark)}
  // Canvas hangs a little between the bows and is tied down over the rim.
  const bows=5,from=k.p.length/3,at=(i:number,j:number):P=>{const u=i/m,a=j/n*PI,fall=min(a,PI-a),sag=.062*Math.pow(abs(sin(u*bows*PI)),1.4)*(.35+.65*sin(a))+.016*(noise(u*17+s.side*3,a*5)-.5)+.020*Math.exp(-fall*2.6)*sin(u*bows*4*PI);return [X(u)*1.035,rim-.05+(1.18-sag)*sin(a)**.72,-(w/2+.075-sag*.6)*Math.sign(cos(a))*abs(cos(a))**.80]}
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){const p=at(i,j),q=at(i+1,j),r=at(i+1,j+1),t=at(i,j+1),low=min(j,n-1-j)/n,v=(.80+.24*min(1,low*5))*(.95+.10*noise(i*.6,j*.8+s.side));k.face(q,p,t,r,H.cloth,cloth,v)}soft(k,from,.35)
  // Tied down to the rim between the bows.
  if(!s.low)for(const e of [-1,1])for(let i=0;i<bows*4;i++){const x=X((i+.5)/(bows*4))*1.03;k.beam([x,rim+.02,e*(w/2+.075)],[x,rim-.20,e*(w/2+.035)],.012,L.plain,[.40,.33,.22])}
  // The ends: bows, boards, a split door on one side and a small window with four panes on the other.
  for(const e of [-1,1]){const x=e*(len/2-.02),f0=k.p.length/3;for(let j=0;j<n;j++){const p=at(e>0?m:0,j),q=at(e>0?m:0,j+1),A:P=[x,p[1]-.05,p[2]*.95],B:P=[x,q[1]-.05,q[2]*.95],C0:P=[x,rim,0];if(e>0)k.tri(C0,B,A,L.boards,paint,[0,0],[B[2],B[1]],[A[2],A[1]]);else k.tri(C0,A,B,L.boards,paint,[0,0],[A[2],A[1]],[B[2],B[1]]);k.beam([e*len/2*1.035,p[1]-.01,p[2]],[e*len/2*1.035,q[1]-.01,q[2]],.055,L.boards,fresh)}soft(k,f0,.9);k.box(x,1.50,0,.05,.44,w-.06,L.boards,paint)
   if(e>0){k.box(x+.03,1.82,0,.04,1.42,.72,L.boards,gear);k.box(x+.05,1.42,0,.04,.62,.62,L.boards,paint,0,1.25);k.box(x+.05,2.12,0,.04,.66,.62,L.boards,paint,0,1.25);k.box(x+.075,2.16,0,.02,.34,.38,L.glass,[.55,.3,0]);for(let i=0;i<3;i++)k.box(x+.30+.16*i,.86-.26*i,0,.24,.05,.62,L.boards,grey)}
   else{k.box(x-.03,2.12,0,.04,.56,.62,L.boards,gear);k.box(x-.05,2.12,0,.03,.44,.50,L.glass,[.5,.35,0]);k.box(x-.07,2.12,0,.02,.44,.035,L.boards,gear);k.box(x-.07,2.12,0,.02,.035,.50,L.boards,gear)}}
  k.beam([.85,rim+.75,.42],[.85,rim+1.62,.42],.12,L.plain,iron);k.box(.85,rim+1.66,.42,.22,.05,.22,L.plain,iron)
  // What hangs outside: a water keg, a wash tub, a rope.
  k.beam([-.30,1.18,w/2+.02],[-.30,1.18,w/2+.34],.05,L.boards,dark);turned(k,-.30,w/2+.24,[[.14,1.20],[.17,1.38],[.14,1.56]],n_(s,12,8),L.planks,oak);const tub=k.p.length/3;for(let i=0;i<n_(s,16,9);i++){const g=n_(s,16,9),a=i/g*tau,b=(i+1)/g*tau,c=(v:number,r:number,z:number):P=>[.36+r*cos(v),1.44+r*sin(v),w/2+z];k.face(c(a,.29,.05),c(b,.29,.05),c(b,.25,.20),c(a,.25,.20),L.plain,[.30,.31,.31]);k.tri([.36,1.44,w/2+.20],c(a,.25,.20),c(b,.25,.20),L.plain,[.34,.35,.35])}soft(k,tub,.6)
  k.beam([1.7,.62,0],[2.35,.16,.05],.10,L.boards,dark)
 })
 s.put(3.55,.55,.35,k=>{for(let j=0;j<3;j++)for(let i=0;i<4-j;i++)trunk(k,[-.42+.28*i+.14*j,.15+.24*j,-.42],[-.42+.28*i+.14*j,.15+.24*j,.40],.135,n_(s,9,6),[.19,.125,.080],[.60,.43,.24],L.boards)});for(let i=0;i<3;i++)s.bed(.7+i*1.0,1.45,.8)
}
export const huts=(thatch:C=[.40,.30,.15],post:C=oak):Wing=>s=>{s.put(1.85,-.1,.1,k=>{const w=1.25;for(const a of [-1,1])for(const b of [-1,1])turned(k,a*w,b*.85,[[.12,-.3],[.10,2.5]],9,L.boards,post);const ring=(r:number,y:number):P[]=>[[-(w+r),y,.85+r],[w+r,y,.85+r],[w+r,y,-.85-r],[-(w+r),y,-.85-r]],A=ring(.62,2.25),B=ring(.05,3.05),t:P[]=[[-.55,3.9,.05],[.55,3.9,.05],[.55,3.9,-.05],[-.55,3.9,-.05]];for(let i=0;i<4;i++){const j=(i+1)%4;k.face(A[i],A[j],B[j],B[i],L.thatch,thatch);k.face(B[i],B[j],t[j],t[i],L.thatch,thatch,1.05);k.beam(A[i],A[j],.16,L.thatch,thatch)}k.box(0,1.0,.55,2.5,.09,.6,L.boards,fresh);k.box(0,.55,.55,2.4,.8,.5,L.wicker,wicker)});s.lay(1.85,-.1+.55,.1,p=>{const y=1.045*1.5;for(const [i,n] of ['basket-lemons','basket-pomegranates','crate-lemons','basket-pears','crate-pomegranates'].entries())p(n,-1.45+i*.70,.02*(i%2),.1*(s.q()-.5),{up:y+.02});p('bananas',.98,.25,.8,{up:y,size:1.25})});for(let i=0;i<4;i++)s.bed(.6+i*.9,1.25,.95,0,1.3)}
export const cairns=(t:C=[.27,.265,.245]):Wing=>s=>{for(const [x,z,e] of [[1.2,0,1],[2.95,-.3,.62]] as const)s.put(x,z,s.q()*3,k=>{const m=n_(s,13,9);for(let j=0;j<m;j++){const r=1.05*(1-(j/m)**1.35*.86),n=max(1,round(r*7));for(let i=0;i<n;i++){const a=i/n*tau+j*1.3;k.box(r*.80*sin(a),.10+j*3.0/m,r*.80*cos(a),n<2?.55:.62*(.85+.3*s.q()),3.0/m*.98,.46*(.85+.3*s.q()),L.stone,t,a+.3*(s.q()-.5),.8+.4*s.q())}k.box(0,.1+j*3.0/m,0,r*1.1,3.0/m,r*1.1,L.stone,t,j,.5)}},{size:e});for(let i=0;i<4;i++)s.bed(.6+i*.85,1.30,.95,0,1.2)}

// —— What stands behind the wings: a mass that tells them from the trees ——
// Yew, clipped into steps that rise away from the flag and then swing forward like the arms of a theatre.
export const yewScreen=(t:C=yew,ball:C=yew,top=1):Wing=>s=>{
 s.put(1.35,-2.5,0,k=>hedge(k,0,-.4,0,2.1,2.7*top+.4,1.05,t,s.low));s.put(3.55,-2.55,0,k=>{hedge(k,0,-.4,0,2.5,3.6*top+.4,1.15,t,s.low)})
 s.put(5.35,-2.35,.16,k=>{hedge(k,0,-.4,0,1.45,4.6*top+.4,1.45,t,s.low);round_(k,0,4.6*top+.72,0,.80,.80,.80,L.hedge,ball,n_(s,18,10),n_(s,12,7))})
 s.put(7.15,-1.85,.36,k=>hedge(k,0,-.4,0,2.5,2.9*top+.4,1.05,t,s.low));s.put(9.15,-.85,.62,k=>{hedge(k,0,-.4,0,2.3,2.0*top+.4,.95,t,s.low);round_(k,1.0,2.0*top+.38,0,.52,.52,.52,L.hedge,ball,n_(s,14,9),n_(s,10,6))})
}
// Young spruces, cut in the woods and stood up close together: the brush at every big event.
// Whorl over whorl from the ground to the leader, every branch carried by sprays that hang a little and lift at the end.
const fir=(k:Kit,h:number,t:C,q:()=>number,low:boolean)=>{
 const R=(y:number)=>.10+.27*h*max(0,1-y/h)**.82,step=low?.42:.17,size=low?.64:.40,broad=low?.30:.175
 turned(k,0,0,[[.018*h,-.3],[.012*h,h*.55],[.008,h*.97]],low?4:7,L.boards,bark)
 // What fills the middle: old wood and shade, so that nobody looks through the tree.
 turned(k,0,0,[[R(0)*.40,.12],[R(h*.45)*.44,h*.45],[R(h*.8)*.36,h*.80],[.01,h*.93]],low?5:9,L.hedge,[t[0]*.45,t[1]*.45,t[2]*.45])
 // One spray: a kite that is bent along its stem. It takes its light as part of the whole tree.
 const spray=(P:P,a:number,rise:number,l:number,w:number,g:number,out:number)=>{
  const s_=sin(a),c_=cos(a),fold=.16*l,at=(x:number,y:number):P=>{const d=y*l;return [P[0]+s_*d+c_*x*w,P[1]+rise*d-.16*d*d/l-abs(x)*fold*.5,P[2]+c_*d-s_*x*w]},c:C=[t[0]*g,t[1]*g,t[2]*g],from=k.p.length/3
  k.tri(at(0,0),at(1,.40),at(0,1),L.spray,c,[0,0],[1,.40],[0,1]);k.tri(at(0,0),at(0,1),at(-1,.40),L.spray,c,[0,0],[0,1],[-1,.40])
  for(let j=from;j<k.p.length/3;j++){const n=hypot(sin(out)*.8,.62,cos(out)*.8);k.n[3*j]=sin(out)*.8/n;k.n[3*j+1]=.62/n;k.n[3*j+2]=cos(out)*.8/n}}
 let y=.10+.12*q();while(y<h-.22){
  const r=R(y),u=y/h,n=round((low?4:5)+r*(low?2.6:4.6)),a0=q()*tau
  for(let i=0;i<n;i++){
   const a=a0+(i+.6*q())/n*tau,l=r*(.78+.40*q()),rise=-.20+.95*u*u+.22*q(),g=.80+.42*q()
   const at=(s:number):P=>[sin(a)*s,y+rise*s+.10*s*s/l,cos(a)*s];let e=q()<.5?-1:1
   for(let s=l*.36;s<l-size*.55;s+=step*(.8+.4*q())){e=-e;spray(at(s),a+e*(.62+.25*q()),rise*.7-.12,size*(.80+.35*q()),broad,g*(.62+.38*s/l),a)}
   spray(at(max(0,l-size*.8)),a,rise+.10,size*(.95+.3*q()),broad*.95,g*1.08,a)}
  y+=(low?.52:.30)*(.75+.35*(1-u))*(.85+.3*q())}
 for(let i=0;i<(low?2:5);i++){const a=i/(low?2:5)*tau+q();spray([0,h-.34+.05*i,0],a,2.4+q(),size*.42,broad*.42,1.1,a)}
}
export const firScreen=(t:C=[.040,.070,.030],h=1):Wing=>s=>{
 const n=s.low?6:13;for(let i=0;i<n;i++){const u=i/(n-1),x=.75+8.6*u,z=-2.3-1.1*((i*7%5)/4)+1.9*u*u;s.put(x,z-.5,0,k=>fir(k,h*(3.4+3.3*sin(min(1,u*1.5)*PI/2)*(1-.45*max(0,u-.62)/.38)+1.6*(s.q()-.5)),t,s.q,s.low))}
}
// A park wall with piers, in stone that takes the light: what dark wings are seen against.
export const wallScreen=(stone:C=lime,h=2.7):Wing=>s=>{
 for(const [x,z,a,w] of [[1.9,-2.6,0,2.9],[5.0,-2.45,.08,2.9],[8.0,-1.75,.36,2.7]] as const)s.put(x,z,a,k=>{k.box(0,h/2-.3,0,w,h+.6,.50,L.rubble,stone);k.box(0,h+.09,0,w+.05,.18,.72,L.stucco,stone,0,1.12)})
 for(const [x,z] of [[.45,-2.6],[3.45,-2.6],[6.5,-2.25],[9.35,-1.15]] as const)s.put(x,z,0,k=>{k.box(0,h/2,0,.82,h+1,.82,L.rubble,stone,0,1.05);k.box(0,h+.62,0,1.06,.20,1.06,L.stucco,stone,0,1.15);round_(k,0,h+1.12,0,.40,.40,.40,L.stucco,stone,n_(s,16,10),n_(s,10,7))})
}
// Hurdles of split chestnut between posts: a warm wall for white things.
export const paleScreen=(t:C=[.13,.088,.055],h=3.0):Wing=>s=>{
 for(const [x,z,a] of [[1.75,-2.5,0],[4.75,-2.45,.05],[7.65,-1.85,.34]] as const)s.put(x,z,a,k=>{const n=s.low?8:17;for(let i=0;i<n;i++){const u=-1.42+2.84*i/(n-1),e=h*(.94+.10*noise(i*1.7+x,3));k.box(u,e/2-.2,.02*sin(i*2.1),2.84/n*.90,e+.4,.07,L.boards,t,0,.72+.5*noise(i*2.3,x))}for(const y of [.55,h-.6])k.box(0,y,-.10,3.0,.14,.10,L.boards,t);k.box(-1.5,h/2,0,.22,h+.9,.22,L.boards,t,0,1.2);k.box(1.5,h/2,0,.22,h+.9,.22,L.boards,t,0,1.2)})
}
// A gateway cut from living yew, as tall as a house, with a gilded crown: seen before anything else in the wood.
export const yewArch=(t:C=[.046,.084,.023],side:C=beech):Wing=>s=>{
 if(s.side>0)s.put(-2.80,-.35,0,k=>{
  // The shears follow a string: a round arch, with the soft waves that a hand makes, and rounded where the faces meet.
  const from=k.p.length/3,n=n_(s,72,18),a=3.05,b=2.85,y0=3.0,D=.95,m=n_(s,7,2),w0=1.75,q=(i:number,o:number,z:number):P=>{const u=i/n*PI,c=-cos(u),d=sin(u),r=1+min(1,d*2.2)*(.045*(noise(u*3.1+o*3,z*1.6+4)-.5)+.016*(noise(u*11+o*9,z*4)-.5)),e=o?1:0,R=[a+e*w0,b+e*(w0*1.02)],cut=(o?-1:1)*.075*Math.max(0,(abs(z)-.62)/.38)**2;return [c*(R[0]+cut)*(o?1+.045*d*d:1)*r,y0+d*(R[1]+cut)*r,z*D*(1+.07*(noise(u*3.7,o*5+7)-.5))]}
  const quad=(A:P,B:P,c:P,d:P,v:number)=>k.face(A,B,c,d,L.hedge,t,v)
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const mix=(p:P,r:P,u:number):P=>[p[0]+(r[0]-p[0])*u,p[1]+(r[1]-p[1])*u,p[2]+(r[2]-p[2])*u],f=(ii:number,u:number,z:number)=>mix(q(ii,0,z),q(ii,1,z),u);const u0=j/m,u1=(j+1)/m;quad(f(i,u0,1),f(i,u1,1),f(i+1,u1,1),f(i+1,u0,1),.86+.2*u0);quad(f(i+1,u0,-1),f(i+1,u1,-1),f(i,u1,-1),f(i,u0,-1),.86+.2*u0);const z0=-1+2*j/m,z1=-1+2*(j+1)/m;quad(q(i,1,z0),q(i+1,1,z0),q(i+1,1,z1),q(i,1,z1),1.12);quad(q(i,0,z1),q(i+1,0,z1),q(i+1,0,z0),q(i,0,z0),.55)}
  soft(k,from,.4)
  // Against the sky the edge is one of shoots: thick along the four rims, thinner over the faces and the crown.
  if(!s.low&&!k.far)shoots(k,4300,(i,c)=>{const f=c(0)*n,z=c(1)<.5?-1:1,kind=c(2);
   if(kind<.60){const o=c(3)<.62?1:0,p=q(f,o,z*(.93+.07*c(4))),u=f/n*PI,w=o?1:-1;return [p,[-cos(u)*w*.75,sin(u)*w*.75+(o?.15:0),z*.55]]}
   if(kind<.86){const v=c(3),A=q(f,0,z),B=q(f,1,z);return [[A[0]+(B[0]-A[0])*v,A[1]+(B[1]-A[1])*v,A[2]+(B[2]-A[2])*v],[0,.10,z]]}
   const u=f/n*PI,o=c(3)<.75?1:0,w=o?1:-1;return [q(f,o,2*c(4)-1),[-cos(u)*w,sin(u)*w,0]]},t,5)
  for(const e of [-1,1]){hedge(k,e*(a+w0/2),-.4,0,w0+.02,y0+.5,2*D,t,s.low,0,-e);hedge(k,e*(a+w0/2+.05),-.4,0,w0+.5,.95,2*D+.5,box_,s.low,0,-e)}
  const y=y0+b+w0*1.02;for(const e of [-1,0,1]){const x=e*2.55,h=y-.10-.86*abs(e)*1.0;round_(k,x,h+.42-.10*abs(e),0,.62-.12*abs(e),.60-.12*abs(e),.62-.12*abs(e),L.hedge,t,n_(s,16,10),n_(s,11,7))}
  turned(k,0,0,[[.16,y+.86],[.30,y+.96],[.14,y+1.10],[.10,y+1.30]],10,L.plain,[.56,.40,.11]);round_(k,0,y+1.52,0,.26,.26,.26,L.plain,[.56,.40,.11],14,9)
 })
 // Russet beech at both sides, in battlements, with stone balls.
 s.put(4.15,-.9,.10,k=>{hedge(k,0,-.4,0,3.1,2.9,1.05,side,s.low);for(const x of [-1.05,.0,1.05])hedge(k,x,2.4,0,.62,.75,1.05,side,s.low)});s.put(7.25,-.25,.34,k=>{hedge(k,0,-.4,0,3.0,2.2,1.0,side,s.low);round_(k,1.05,2.25,0,.50,.50,.50,L.stucco,lime,n_(s,16,10),n_(s,10,7))})
 for(let i=0;i<4;i++)s.bed(2.6+i*.95,.55+.10*i,1.05)
}

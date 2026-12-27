// The planting of Rio: what the gardeners of the show took out of the forest behind the city.
// Every leaf has its own stalk and its own age. The oldest lie on the soil and go brown.
import * as T from 'three'
import {arc,M,type P2,type P3} from './fences-craft'
import {pic} from './fences-paint'
import {bromeliad,C,clump,dice} from './isles-d-kit'
import type {G} from './planters'
import type {Prop} from './ring-props'
const {PI,sin,cos,max,round,sqrt}=Math
const hearts=[0xb23326,0xc4502a,0xa8486a,0xd08a2c],loam=M('soil',0x4a3a2a,{rough:.95,wear:0}),dry=new T.Color(1.10,.74,.44),greens=[0xb9cf8c,0xa6c47c,0xcdd894].map(C)
// Lobster claw: a fan of paddles, and the red bracts hang out between them.
const claw=(g:G,x:number,y:number,z:number,s:number,i:number,bloom=2)=>{clump(g,x,y,z,s,g.l.low?6:8,i,{w:.24,rise:1.45,tint:greens[i%3]});for(let j=0;j<bloom;j++){const a=i*1.9+j*2.2;g.l.tuft('heliconia',x+.16*s*cos(a),y+.12*s+.10*s*dice(i,j),z+.12*s*sin(a)+.05,.34*s,(.52+.22*dice(i,j+3))*s,2,{sway:.5})}}
const litter=(g:G,x:number,y:number,z:number,w:number,d:number,n:number)=>{const {l}=g,was=l.casts;l.casts=false;for(let i=0;i<n;i++)l.face(i%3?'oldleaf':'bigleaf',x+(dice(i,41)-.5)*w,y+.012,z+(dice(i,42)-.5)*d,[.4*(dice(i,43)-.5),1,.4*(dice(i,44)-.5)],.13+.10*dice(i,45),6.3*dice(i,46),{tint:i%3?undefined:dry,n:[0,1,0],sway:0});l.casts=was}
// A piece of forest floor, high at the back. No two of them are planted in the same order.
export const thicket=(w:number,d:number,h:number,n:number,seed=1):Prop=>g=>{
 const {k,l}=g,low=l.low,q=low?.6:1,m=round(9+w*3);k.turn(loam,[[1,0],[.86,.035],[.50,.075],[0,.09]],0,0,0,{n:low?9:18,s:[w*.56,1,d*.72]})
 for(let i=0;i<n;i++){const u=((i+.5)*.618034+seed*.37)%1-.5,v=(i+.5)/n-.5,s=h*(.62+.42*dice(i,seed));claw(g,u*w*.86,.03,-v*d*.5-d*.16,s,i+seed,i%3===1?0:2)}
 for(let i=0;i<m*q;i++){const u=((i+.5)*.618034+.2)%1-.5,z=d*(.22+.24*dice(i,seed+7)),s=.34+.22*dice(i,seed+9);for(let j=0;j<3;j++)l.frond('fern',u*w,.05,z,s*(.9+.4*dice(i,j)),s*.55,j*2.1+i,1.12-.16*j,1.5,{ao:.68+.3*dice(i,j),tint:greens[(i+j)%3]})}
 for(let i=0,c=max(2,round(w*1.5));i<c;i++)bromeliad(k,((i+.5)/c-.5)*w*.88+.10*sin(i*5+seed),.05,d*(.40+.12*dice(i,seed+4)),.24+.15*dice(i,seed+5),hearts[(i+seed)%4],i+seed*3,12,i%3?0x55803a:0x6f8f4a)
 litter(g,0,.07,d*.10,w*.9,d*1.0,low?3:round(w*6))
}
// Bromeliads that have made children: a big one, two half grown, one that has flowered and is going.
export const broms=(n:number,s:number,seed=1):Prop=>g=>{for(let i=0;i<n;i++){const x=(i-(n-1)/2)*s*1.25+.12*sin(i*4+seed),z=.18*sin(i*2.3+seed),q=s*(.62+.42*dice(i,seed));bromeliad(g.k,x,.01,z,q,hearts[(i*3+seed)%4],i+seed,i%2?14:17,i%3===2?0x7f8f4a:0x55803a);if(i%2===0&&!g.k.low)bromeliad(g.k,x+q*.62,.01,z+q*.35,q*.5,hearts[(i*3+seed)%4],i+seed+9,9)}litter(g,0,0,.1,n*s*1.2,s*1.2,g.l.low?2:n*2)}
// Coconut palms of the size that comes on a lorry. The stem leans, the lowest leaves have dried on it.
export const cocos=(...at:[x:number,z:number,h:number][]):Prop=>g=>{
 const {k,l}=g;for(const [i,[x,z,h]] of at.entries()){
  const a=i*2.2+h,b=.16*h,c=l.low?5:13,p=(t:number):P3=>[x+b*cos(a)*t**1.7,h*t,z+b*.6*sin(a)*t**1.7],m=M('bark',0x8f8370,{wear:.05});for(let j=0;j<c;j++){const t=j/c,u=(j+1)/c,r=.062+.055*(1-t)**3+.010*(j%2);k.rod(m,p(t),p(u),r,r*.88,l.low?5:8)}
  const e=p(1),n=l.low?11:19,s=.95+.20*h;k.ball(M('bark',0x6d5a40,{wear:.05}),e[0],e[1]-.05,e[2],[.10,.17,.10],l.low?5:7)
  for(let j=0;j<n+4;j++){const old=j>=n,t=old?1:j/n,d=dice(j,i+h),f=.72+.5*d;l.frond('frond',e[0],e[1]-.02-(old?.10:0),e[2],s*(old?.62:.80+.30*d),s*(old?.17:.25),j*2.39996+.5*d,old?-.75-.4*d:1.30-1.36*t+.24*(d-.5),old?.6:1.15+.95*t,{ao:old?.5:.58+.42*(1-t),dull:.35,sway:.4,tint:old?dry:new T.Color(f*(.86+.26*t),f*.80,f*(.62-.12*t))})}
  if(!l.low&&h>2.6)for(let j=0;j<5;j++)k.ball(M('plaster',[0x7d9343,0x93a04c,0x9a7a42][j%3],{rough:.55,wear:.1}),e[0]+.13*cos(j*1.3),e[1]-.18-.05*(j%2),e[2]+.13*sin(j*1.3),[.062,.078,.062],7)
 }
}
// No pot: a kerb of wave pavement, chipped, and the forest behind it.
export const forest=(g:G)=>{
 const {k,l,size,site}=g,w=M('stone',0xffffff,{art:pic(site,'wave'),rough:.7,wear:.4}),n=l.low?14:26,kerb=(a:number,b:number,h:number)=>{const o=arc(0,0,a,b,0,2*PI,n).slice(0,-1) as P2[];for(let i=0;i<13;i++){const s=i/13;k.skin(w,l.low?1:3,1,(u,v)=>{const t=(s+u/13)*2*PI;return [a*sin(t),h*v,b*cos(t)]},{t:.001,back:false})}k.in(0,h,0,()=>k.bar(M('granite',0xb7b2a6,{wear:.6}),o,0,.12,.045,true),{rx:PI/2});k.turn(loam,[[1,0],[.6,.045],[0,.07]],0,h-.045,0,{n:l.low?10:18,s:[a*.95,1,b*.95]})}
 if(size==='wing'){kerb(.40,.26,.16);bromeliad(k,-.17,.15,.05,.27,hearts[0],3,13);claw(g,.02,.14,-.04,.50,2,1);for(let i=0;i<4;i++)l.frond('fern',.05,.15,.10,.24,.15,i*1.5,.6,1.5,{tint:greens[0]});return}
 if(size==='bed'){kerb(1.15,.52,.20);claw(g,-.52,.19,-.12,1.10,5);claw(g,.12,.19,-.20,.85,8,1);cocosAt(g,.66,.18,-.12,.62);for(const [i,[x,z,s]] of ([[-.10,.24,.30],[.74,.22,.24],[-.86,.14,.26],[.36,.31,.33]] as const).entries())bromeliad(k,x,.19,z,s,hearts[(i*3)%4],i+4,13);for(let i=0;i<(l.low?5:11);i++){const a=i*2.4;l.frond('fern',.95*cos(a)*sqrt(dice(i,1)),.19,.30*sin(a)+.08,.26+.12*dice(i,2),.17,a,.55,1.6,{ao:.75,tint:greens[i%3]})}litter(g,0,.21,0,1.7,.6,l.low?2:8);return}
 kerb(2.0,1.0,.26);cocosAt(g,-.6,.2,-.35,2.2);cocosAt(g,.75,.2,-.45,1.45);for(const [x,z,s,i] of [[-1.35,-.10,1.35,1],[-.05,-.12,1.15,2],[1.38,.02,1.25,3],[.55,.10,.80,5]] as const)claw(g,x,.24,z,s,i)
 for(let i=0;i<8;i++){const a=PI*(.08+.12*i)+.05*sin(i*7),q=.80+.08*dice(i,3);bromeliad(k,-1.95*q*cos(a),.23,.95*q*sin(a)-.02,.27+.16*dice(i,5),hearts[(i*i+1)%4],i+20,14,i%3?0x55803a:0x748f48)}
 for(let i=0,n=l.low?7:17;i<n;i++){const a=i*2.39996+.4,q=sqrt((i+.5)/n),s=.42+.26*dice(i,2);for(let j=0;j<(l.low?2:4);j++)l.frond('fern',1.72*q*cos(a),.24,.80*q*sin(a),s*(.8+.4*dice(i,j)),s*.55,a+j*1.6,1.15-.14*j,1.45,{ao:.62+.3*dice(i,j),sway:.35,tint:greens[(i+j)%3]})}litter(g,0,.27,.1,3.4,1.4,l.low?4:22)
}
const cocosAt=(g:G,x:number,y:number,z:number,h:number)=>{const a=g.l.pos.length;g.k.in(x,y,z,()=>cocos([0,0,h])(g));for(let i=a;i<g.l.pos.length;i+=3){g.l.pos[i]+=x;g.l.pos[i+1]+=y;g.l.pos[i+2]+=z}}

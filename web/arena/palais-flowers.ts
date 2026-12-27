// The flowers on the great stair. A florist came on Wednesday with a van full of
// winter roses and eucalyptus and worked until midnight: on the left they run down
// the steps, wide where people look first and thin where the stock ran out, on the
// right stands one tall urn and nothing else.
import * as T from 'three'
import {M,type P3} from './fences-craft'
import {ringLot} from './planters-lot'
import {step} from './palais-stair'
import {bouquet} from '../nature/bouquets'
import {bouquets} from './palais-boxes'
import {ring} from './palais-form'

const {sin,cos,PI,round,min}=Math
const C=(r:number,g:number,b:number)=>new T.Color(r,g,b)
const white=C(1.16,1.12,1.0),ivory=C(1.02,.98,.84),pale=C(.80,.78,.66),cream=C(1.18,1.0,.66),blush=C(1.12,.66,.56),wine=C(.24,.012,.034),green=C(.70,.84,.42),euca=C(.86,1.06,.98),dark=C(.66,.80,.50)
export function florist(root:T.Object3D){
 const lot=ringLot(root);if(!lot)return
 const {craft:k,leaves:l,low}=lot,r=l.r,moss=M('hedge',0x26351c,{rough:1,wear:0})
 // The heads here are as large as a plate: fewer, broader florets do.
 const fine=l.fine;if(!low)l.fine=min(fine,.6)
 // A handful: something dark to hold it, leaf that hangs over the edge, then the heads, the large ones low.
 const hand=(x:number,y:number,z:number,s:number,kind:number,out:number)=>{
  k.ball(moss,x,y+.10*s,z,[.30*s,.17*s,.27*s],low?7:10)
  const twig=(a:number,h:number,q:number,name:'oliveT'|'bayT'|'birchT',t:T.Color)=>l.twig(name,x+.14*s*sin(a),y+.12*s,z+.14*s*cos(a),[sin(a)*(1-h*.7),h,cos(a)*(1-h*.7)],q*s**.7,r()*3,{ao:.55+.35*h,sway:.12,sag:.25*(1-h),tint:t,n:[sin(a)*.6,.6,cos(a)*.6]})
  for(let i=0,n=low?4:12;i<n;i++)twig(i*2.4+r(),.10+.75*r()*r(),.62+.42*r(),i%6===3?'bayT':'oliveT',i%6===3?dark:euca)
  l.dome('fern',[x,y+.03,z],[.40*s,.14*s,.38*s],low?3:6,.26*s,{from:-.1,shade:.5,tint:dark})
  const set=[[white,cream,white,white],[blush,cream,white,wine],[white,white,wine,blush]][kind]
  for(let i=0,n=low?4:round(4+4.2*r()*s);i<n;i++){const a=i*1.7+r()*1.2+out,q=(.24+.17*r())*s;const X=x+q*sin(a),Y=y+(.40-.45*q/s+.12*r())*s,Z_=z+q*cos(a),R=(.115+.055*r())*s**.5,N:P3=[sin(a)*.8,.75,cos(a)*.8],dye=kind===1&&i%3===0?[blush,cream]:i%4===2?[green,pale]:[ivory,cream]
   // Single florets only where somebody can see them: towards the ring.
   if(cos(a)>-.25&&y<3.3)l.mophead(X,Y,Z_,R,N,dye,i%4===2?.10:.20+.62*r());else l.knob('hydrangeas',X,Y,Z_,R,N,{tint:dye[0],ao:.9})}
  l.dome('roses',[x,y+.06*s,z],[.47*s,.38*s,.44*s],low?4:round(26*s),.17,{from:.04,bloom:true,tints:set,shade:.80});if(r()<.6)l.dome('dahlias',[x+.05,y+.08*s,z+.04],[.48*s,.40*s,.46*s],low?2:round(5*s),.18,{from:.1,bloom:true,tints:[wine,kind===2?blush:wine],shade:.7})
 }
 // Left: three heaps that run into one another, and a few stems somebody forgot on the way up.
 for(let i=0;i<25;i+=low?2:1){
  const full=.95*Math.exp(-(((i-11.5)/3.4)**2))+.80*Math.exp(-(((i-2.6)/2.1)**2))+.52*Math.exp(-(((i-20.3)/1.6)**2));if(full<.17)continue
  const {y,z,w}=step(i),s=.62+.80*full,n=full>.62?2:1
  for(let q=0;q<n;q++)hand(-(w-.40-.60*q-.16*sin(i*1.9)),y,z-.12+.1*r(),s*(q?.78:1)*(.9+.2*r()),(i*2+q)%7%3,PI*.25)
 }
 // Right: cast stone, as high as a table, and in it branches cut in somebody's garden.
 const {y,z,w}=step(3),x=w-.85,Z=z-.05,stone=M('stone',0xc9c0aa,{rough:.9,wear:.4}),top=y+1.12
 k.box(stone,x,y+.05,Z,.52,.10,.30);k.turn(stone,[[.24,.10],[.24,.16],[.15,.22],[.11,.36],[.13,.42],[.17,.45],[.34,.66],[.41,.86],[.43,.98],[.48,1.02],[.48,1.07],[.40,1.09],[.38,1.02]],x,y,Z,{n:low?12:26});for(let i=0;i<(low?0:18);i++){const a=2*PI*i/18;k.ball(stone,x+.375*sin(a),y+.72,Z+.375*cos(a),[.035,.075,.035],7)}
 for(const [u,v,s,q,h] of [[0,0,1.35,0,.06],[-.30,.12,.95,1,-.04],[.27,.10,.9,2,-.02],[.02,.24,.8,0,-.08],[-.12,-.14,1.0,2,.22],[.16,-.05,.85,0,.36]] as const)hand(x+u,top+h,Z+v,s,q,0)
 for(let i=0,n=low?5:17;i<n;i++){const a=i*2.4+.4*r(),h=.80+.5*r(),b:P3=[x+.10*sin(a),top+.12,Z+.10*cos(a)],lean=.30+.5*r(),e:P3=[b[0]+lean*sin(a),b[1]+h*1.05,b[2]+lean*.6*cos(a)];k.rod(M('bark',0x5d4a38,{wear:.1}),b,e,.008,.004,4);for(let q=0;q<(low?1:4);q++){const t=.45+.18*q,g=a+q*2.2;l.twig('birchT',b[0]+(e[0]-b[0])*t,b[1]+(e[1]-b[1])*t,b[2]+(e[2]-b[2])*t,[sin(g)*.5+lean*sin(a)*.6,.8,cos(g)*.5],.42+.2*r(),r()*3,{ao:.95,sway:.3,tint:C(1.25,.98,.62)})}}
 for(let i=0;i<(low?2:6);i++){const a=i*1.05+.3;l.tuft('foxgloves',x+.16*sin(a),top+.22,Z+.14*cos(a),.24,.85+.4*r(),2,{bloom:true,tint:[pale,cream,pale,blush][i%4],pitch:0,sway:.45,ao:.85})}
 l.trail('ivy',x,top-.02,Z,.40,.38,.62,low?3:6,{arc:[-1.5,.9],tint:dark})
 // Petals that fell since, on the steps and on the wool.
 if(!low)for(let i=0;i<46;i++){const q=step(Math.floor(1+16*r()*r())),u=-(q.w-.9-2.2*r()*r());l.card('roses',u,q.y+.018,q.z-.30*r(),.045,.045,{pitch:-PI/2+.2*(r()-.5),yaw:r()*6,bloom:true,tint:i%3?white:blush,ao:.95})}
 l.fine=fine
 setOut(root,low)
}
// What came with the big van: tall ones at the corners of the boxes, low ones on their tables, a
// border at the foot of the boards beside the way in and before the stair, two clipped trees at the gate.
function setOut(root:T.Object3D,low:boolean){
 // Not in every box: whoever took the small one brought his own small vase.
 let tables=0,posts=0
 for(const [i,{at:[x,y,z],tall}] of bouquets.entries()){
  if(tall?posts++%(low?3:9)===1||posts===5:low?tables++%7>0:tables++%5===3)continue
  bouquet(root,5,tall?'tower':'bowl',{x:ring.x-z,y,z:x,yaw:-PI/2+.5*sin(i*2.1),seed:11+i*3,low,fine:tall?.3:.2,size:tall?1.0+.16*(i*.37%1):1.15})
 }
 const X=ring.gate,front=ring.near-.42
 // Not the same to the left and to the right: there the rail is long, here it soon meets the corner.
 bouquet(root,5,'border',{x:X+8.1,z:front,yaw:PI,seed:4,low,long:low?3.4:4.8,fine:.3});bouquet(root,5,'border',{x:X-6.9,z:front,yaw:PI,seed:7,low,long:2.4,fine:.3})
 if(!low)bouquet(root,5,'border',{x:-6.2,z:ring.far+.46,seed:21,low,long:low?2.4:4.2,fine:.2})
 bouquet(root,5,'sentry',{x:X-4.55,z:ring.near-.95,yaw:PI,seed:3,low,form:'cone',fine:.3});bouquet(root,5,'sentry',{x:X+4.7,z:ring.near-.90,yaw:PI,seed:9,low,form:'cone',fine:.3,size:.95})
 // In the corners white heaps straight on the sand, no two of one size.
 for(const [x,z,s,seed] of [[-1,1,1.5,5],[1,1,1.25,8],[1,-1,1.6,17]] as const)if(!low)bouquet(root,5,'group',{x:x*(ring.x-1.5),z:z>0?ring.near-1.5:ring.far+1.5,yaw:Math.atan2(-x,-z)+.2*(s-1.4),seed,low,fine:.2,size:s})
}

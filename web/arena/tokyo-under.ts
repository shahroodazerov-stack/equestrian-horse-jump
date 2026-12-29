// Under the deck of the guests, between the last row of the gate stand and the riding hall: every rider passes here twice. Sheet and
// joists overhead, tubes, a tray of cables; the brick front of the hall with its piers and two steel doors; cloth over the scaffold of
// the stand; what the crew of the course keeps in the dry. The sky does not reach in here, so the tubes give the light (real/rooms.ts).
import {group} from '../mesh'
import {lamp} from '../bulbs'
import {hurdles} from './athens-bank'
import {Body,type P3} from './body'
import {paving} from './real/paving'
import {lit} from './real/rooms'
import type {Stage} from './real/stage'
import {paint,settle} from './surfaces'

const {sin,cos,floor,round,PI}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
const x0=-37.4,x1=38.4,z0=75.35,z1=83
// The lane of the riders and the door of the hall behind it (tokyo-door.ts).
const LANE=-30,half=2.75,H=4.15
export function under(s:Stage,deck:number){
 const {low}=s,b=new Body(),floor_=new Body(),hold=group(s.root),lights=group(s.root),Y=deck-.16
 const galv=()=>paint('zinc',0x9fa4a6),steel=()=>paint('steel',0x3a3d42),grey=()=>paint('steel',0x8b9195),brick=()=>paint('brick',0x6c6a6b),concrete=()=>paint('concrete',0xa39f96)
 floor_.quad(paving({kind:'asphalt',tone:0x5e5751,strewn:0xb5aa98,cover:.10,lane:3.1,sound:true,low}),[-41.6,.032,z1+.02],[41.6,.032,z1+.02],[41.6,.032,66],[-41.6,.032,66],[1,0,0])
 // Rubber mats from the door to the open, laid by hand: none quite straight, sand trodden into the joints.
 for(let i=0;i<5;i++){const a=z1-1.62*i,k=.88+.28*hash(i,3),t=.03*(hash(i,9)-.5);b.hue=[k,k,k];b.quad(paint('fibre',0x3b3937),[LANE-1.9+t,.05,a],[LANE+1.9+t,.05,a],[LANE+1.9-t,.05,a-1.6],[LANE-1.9-t,.05,a-1.6],[1,0,0])}b.hue=undefined
 // ---- overhead
 {const n=low?1:19;for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,c=x0+(x1-x0)*(i+1)/n,k=.88+.2*hash(i,2);b.hue=[k,k,k];b.quad(paint('sheet',0x9a9e9f),[a,Y,z0],[c,Y,z0],[c,Y,z1],[a,Y,z1],[0,0,1])}b.hue=undefined}
 for(let i=0,n=low?14:48;i<=n;i++){const x=x0+.1+(x1-x0-.2)*i/n;b.bar(galv(),[x,Y-.12,z0],[x,Y-.12,z1],.07,.22,false)}
 for(const z of [76.2,79.4,82.6]){b.bar(grey(),[x0,Y-.42,z],[x1,Y-.42,z],.03,.36,false);if(!low)for(const h of [-.6,-.24])b.bar(grey(),[x0,Y+h,z],[x1,Y+h,z],.18,.025,false)}
 for(const x of [38,24,8,-8,-24,-37])for(const z of [76.2,82.6]){
  b.bar(grey(),[x,0,z],[x,Y-.6,z],.22,.22,false);if(low)continue
  b.slab(concrete(),x,.07,z,.56,.1,.56,'b');b.slab(grey(),x,.135,z,.40,.03,.40,'b');for(const e of [-1,1])for(const o of [-1,1])b.slab(galv(),x+e*.15,.17,z+o*.15,.045,.04,.045,'b')
  // Those beside the lane wear pads as high as a knee in the saddle, held by three straps.
  if(x<-20){b.slab(paint('canvas',0x47356b),x,1.12,z,.44,1.9,.44,'');b.quad(paint('canvas',0x47356b),[x-.22,2.07,z+.22],[x+.22,2.07,z+.22],[x+.22,2.07,z-.22],[x-.22,2.07,z-.22]);for(const y of [.5,1.12,1.74])b.slab(paint('canvas',0x2a2140),x,y,z,.46,.05,.46,'tb')}}
 for(let i=0;i<12;i++){const x=x0+1.4+6.4*i-(i===1?.6:0);b.slab(grey(),x,Y-.66,79.4,1.5,.07,.2,'');lamp(lights,x,Y-.72,79.4,1.34,.035,.11);if(!low)for(const e of [-.6,.6])b.pipe(galv(),[[x+e,Y-.62,79.4],[x+e,Y-.3,79.4]],.008,3)}
 {const z=81.5,y=Y-.72;for(const o of [-.16,.16])b.bar(galv(),[x0+.2,y,z+o],[x1-.2,y,z+o],.02,.07,false);if(!low){for(let i=0;i<120;i++)b.bar(galv(),[x0+.5+.63*i,y-.03,z-.16],[x0+.5+.63*i,y-.03,z+.16],.03,.012,false);for(const [o,r] of [[-.10,.022],[-.04,.016],[.02,.026],[.09,.018]] as const)b.pipe(paint('fibre',0x1c1d20),Array.from({length:26},(_,i)=>[x0+.3+(x1-x0-.6)*i/25,y+.005+.012*hash(i,o*50),z+o+.02*(hash(i,o*90)-.5)] as P3),r,4)}
  b.pipe(paint('steel',0xa03c30),[[x0+.2,Y-.55,82.2],[x1-.2,Y-.55,82.2]],.055,low?4:7);if(!low)for(let i=0;i<15;i++)b.pipe(paint('steel',0xa03c30),[[x0+3+5*i,Y-.55,82.2],[x0+3+5*i,Y-.55,79.9],[x0+3+5*i,Y-.70,79.9]],.022,5)}
 // ---- the front of the hall: brick in bays between piers, a foot of concrete, two doors for people
 {const top=5.22,open=[LANE-half,LANE+half],bays=[-38.2,open[0],open[1],-21.1,-15,-8.9,-2.8,3.3,9.4,15.5,21.6,27.7,33.8,37.2],doors=[-11.9,18.5]
  for(let i=1;i<bays.length;i++){const a=bays[i-1],c=bays[i];if(i===2){b.quad(brick(),[c,H,z1-.02],[a,H,z1-.02],[a,top,z1-.02],[c,top,z1-.02]);continue}
   const n=low?1:3;for(let j=0;j<n;j++){const k=.90+.18*hash(i*3+j,6);b.hue=[k*(1+.05*hash(i,j)),k,k];b.quad(brick(),[c,top*j/n,z1-.02],[a,top*j/n,z1-.02],[a,top*(j+1)/n,z1-.02],[c,top*(j+1)/n,z1-.02])}b.hue=undefined
   b.slab(concrete(),(a+c)/2,.2,z1-.05,c-a,.4,.08,'f');if(i>3)b.slab(brick(),a,top/2,z1-.12,.5,top,.24,'tbf')}
  for(const x of doors){b.slab(steel(),x,1.12,z1-.04,1.16,2.24,.12,'b');b.slab(paint('steel',0x71807c),x,1.08,z1-.09,.98,2.12,.05,'b');b.slab(galv(),x+.38,1.05,z1-.13,.05,.16,.06,'');b.slab(paint('steel',0x56615e),x,.22,z1-.12,.94,.28,.01,'');b.slab(grey(),x,2.52,z1-.16,.34,.14,.2,'');lamp(lights,x,2.44,z1-.16,.26,.02,.13)
   b.slab(concrete(),x,.09,z1-.55,1.5,.14,.95,'b')}
  // A white cabinet with the hose for a fire, its red lamp over it, a board with the start list, two pipes that bring the rain down.
  b.slab(paint('steel',0xd9d8d2),-19.2,1.05,z1-.13,.76,1.3,.2,'');b.slab(paint('steel',0xb8b7b1),-19.2,1.05,z1-.245,.68,1.22,.02,'');b.turn(paint('fibre',0xb02a24),-19.2,z1-.2,[[.07,1.72],[.07,1.78],[.045,1.83],[0,1.85]],low?6:12);b.slab(paint('timber',0x9a7f5b),-23.4,1.6,z1-.05,1.5,1.05,.05,'');if(!low)for(let i=0;i<7;i++)b.slab(paint('render',0xeceae3),-23.98+.38*(i%4),1.83-.42*floor(i/4),z1-.082,.30,.37,.004,'')
  for(const x of [-14.6,21.2])b.pipe(paint('fibre',0x5e6265),[[x,top,z1-.12],[x,.35,z1-.12],[x,.16,z1-.3]],.055,low?5:9)}
 // ---- cloth over the scaffold of the stand, laced to its tubes sheet by sheet: slack in the middle, darker where it has been wet
 {const cloth=paint('canvas',0x4b3c74),X0=-26.6,X1=36.2,n=22,w=(X1-X0)/n,y0=.12,y1=4.35,z=z0+.12,m=low?1:7
  for(let i=0;i<n;i++){const a=X0+w*i+.05,W=w-.1,slack=.05+.07*hash(i,4),k=.84+.24*hash(i,5),at=(u:number,v:number):P3=>[a+W*u,y0+(y1-y0)*v-.03*sin(PI*(u*3%1))*(v>.5?1:-1),z+slack*sin(PI*u)*sin(PI*v)+.012*sin(u*19+i*2+v*4)]
   for(let p=0;p<m;p++)for(let q=0;q<(low?1:3);q++){const l=low?1:3,g=k*(q?1:.86);b.hue=[g,g,g];b.quad(cloth,at(p/m,q/l),at((p+1)/m,q/l),at((p+1)/m,(q+1)/l),at(p/m,(q+1)/l))}b.hue=undefined
   b.pipe(galv(),[[X0+w*i,0,z+.03],[X0+w*i,y1+.5,z+.03]],.026,low?4:6);if(!low){b.slab(galv(),X0+w*i,.012,z+.03,.16,.02,.16,'b');for(const y of [y0+.02,y1-.02])for(let e=0;e<5;e++)b.bar(paint('fibre',0xdedcd4),[a+W*(e+.5)/5,y,z+.0],[a+W*(e+.5)/5,y+(y>1?.10:-.06),z+.05],.012,.012,false)}}
  for(const y of [.06,2.2,y1+.06])b.pipe(galv(),[[X0,y,z+(y===2.2?-.05:.05)],[X1,y,z+(y===2.2?-.05:.05)]],.026,low?4:6)}
 // The same cloth closes the side of the stand towards the lane, under the slope of its rows, a metre behind the tubes.
 {const cloth=paint('canvas',0x4b3c74),x=-25.4,A=67.85,C=75.41,top=(z:number)=>2.36+(z-A)/(C-A)*2.9,n=low?1:12;for(let i=0;i<n;i++){const p=A+(C-A)*i/n,q=A+(C-A)*(i+1)/n,o=(z:number,v:number):P3=>[x-.09*Math.abs(sin((z-A)/(C-A)*3*PI))*sin(PI*v),.06+(top(z)-.06)*v,z],k=.84+.2*hash(floor(i/4),11);for(let j=0;j<3;j++){const g=k*(j?1:.85);b.hue=[g,g,g];b.quad(cloth,o(p,j/3),o(q,j/3),o(q,(j+1)/3),o(p,(j+1)/3))}}b.hue=undefined;for(const u of [1/3,2/3])b.pipe(galv(),[[x-.04,0,A+(C-A)*u],[x-.04,top(A+(C-A)*u),A+(C-A)*u]],.024,low?4:6)}
 // The big cloth beside the stand hangs from a tube on four posts and is open where the riders come through. From behind one sees its weave.
 {const z=68.16,back=paint('canvas',0xb9b2c4);for(const [i,[p,q,y]] of ([[-26.2,-27.15,0],[-32.85,-34.8,0],[-27.15,-32.85,3.42]] as const).entries()){b.hue=i===2?[.92,.92,.92]:undefined;b.quad(back,[q,y,z],[p,y,z],[p,4.2,z],[q,4.2,z])}b.hue=undefined;b.pipe(galv(),[[-26.2,4.24,z+.04],[-34.8,4.24,z+.04]],.03,low?4:6);b.pipe(galv(),[[-27.1,3.44,z+.04],[-32.9,3.44,z+.04]],.024,low?4:6);for(const x of [-26.25,-27.12,-32.88,-34.75]){b.pipe(galv(),[[x,.03,z+.05],[x,4.3,z+.05]],.03,low?4:6);b.slab(galv(),x,.045,z+.05,.2,.03,.2,'b');if(!low)b.pipe(galv(),[[x,2.6,z+.06],[x,.05,z+1.35]],.022,4)}}
 // From the lane one looks up under the nine rows: planks of aluminium on raking beams, a post every three metres and braces between.
 {const A=67.9,C=75.3,y=(z:number)=>1.88+.4405*(z-67.85),X0=-26.7,X1=36.1,n=low?1:9;for(let i=0;i<n;i++){const p=A+(C-A)*i/n,q=A+(C-A)*(i+1)/n,k=.82+.26*hash(i,31);b.hue=[k,k,k];b.quad(paint('sheet',0x8f9597),[X0,y(p),p],[X1,y(p),p],[X1,y(q),q],[X0,y(q),q],[1,0,0])}b.hue=undefined
  for(let i=0;i<=21;i++){const x=X0+.1+(X1-X0-.2)*i/21;b.bar(galv(),[x,y(A)-.14,A],[x,y(C)-.14,C],.09,.24,false);for(const z of [69.2,72.2,75.1])b.pipe(galv(),[[x,.04,z],[x,y(z)-.2,z]],.03,low?4:6);if(low)continue;b.pipe(galv(),[[x,.3,69.2],[x,y(72.2)-.3,72.2]],.022,4);if(i%3===1)b.pipe(galv(),[[x,.25,72.2],[x-(X1-X0)/21,y(72.2)-.4,72.2]],.022,4)}
  for(const z of [69.2,72.2])b.pipe(galv(),[[X0,1.1,z],[X1,1.1,z]],.022,low?3:5)}
 // ---- kept in the dry: spare poles on two trestles, hurdles in a stack, black crates, two drum fans that blow on horses in July
 {const colours=[[0x5a3c8e,0xf1efe8],[0x2c62a8,0xf1efe8],[0xf1efe8,0xc23b4e],[0xe5b83a,0xf1efe8],[0x3c8a63,0xf1efe8]],T=(x:number)=>{for(const z of [76.9,78.1]){b.bar(paint('timber',0x94785a),[x,0,z-.2],[x,.62,z],.07,.05);b.bar(paint('timber',0x94785a),[x,0,z+.2],[x,.62,z],.07,.05)}b.bar(paint('timber',0x94785a),[x,.65,76.7],[x,.65,78.3],.08,.08)};T(-15.9);T(-13.3)
  let c=0;for(const [row,n] of [[0,10],[1,8],[2,3]] as const)for(let i=0;i<n;i++,c++){const z=76.86+.118*i+.06*row,y=.745+.1*row,o=.24*(hash(c,2)-.5),[p,q]=colours[floor(hash(c,7)*5)],m=low?2:6;for(let j=0;j<m;j++)b.pipe(paint('timber',j%2?q:p),[[-16.5+o+3.7*j/m,y,z],[-16.5+o+3.7*(j+1)/m,y,z]],.05,low?4:7,.05,j===0||j===m-1)}
  for(let i=0;i<(low?2:7);i++)hurdles(b,[[-6.4+.03*i,76.5+.13*i],[-4.0+.05*i,76.55+.13*i]],low)
  for(const [x,z,h,t] of [[-10.6,76.6,3,.06],[-9.9,76.7,2,-.1],[-10.5,77.3,1,.3],[4.6,76.5,3,.02],[5.4,76.6,3,-.05]] as const)for(let j=0;j<h;j++){const X=x+.02*(hash(j,x)-.5);b.slab(paint('fibre',hash(x,j)>.6?0x2b4a77:0x232528),X,.17+.33*j,z+t*.1,.6,.31,.42,'b');b.slab(paint('fibre',0x17181a),X,.325+.33*j,z+t*.1,.63,.03,.45,'')}
  for(const e of [-1,1]){const x=LANE+e*4.6,z=77.9,y=1.02,a=e*-.55,N:P3=[sin(a),0,-cos(a)],at=(d:number,u=0,v=0):P3=>[x+N[0]*d+cos(a)*u,y+v,z+N[2]*d+sin(a)*u];b.pipe(paint('fibre',0x2f5f8f),[at(-.17),at(.17)],.56,low?9:20,.56,false);b.pipe(paint('steel',0x1d2023),[at(-.16),at(.16)],.535,low?9:20,.535,true)
   b.pipe(galv(),[at(-.19),at(.20)],.09,low?6:10,.09,true);if(!low)for(let i=0;i<12;i++){const t=i/12*2*PI;b.pipe(galv(),[at(.18,.09*cos(t),.09*sin(t)),at(.19,.55*cos(t),.55*sin(t))],.006,3)}for(const r of low?[]:[.2,.32,.44])b.pipe(galv(),Array.from({length:17},(_,i)=>at(.19,r*cos(i/16*2*PI),r*sin(i/16*2*PI))),.005,3)
   for(const u of [-.45,.45]){b.pipe(steel(),[at(0,u,-.3),at(.28,u,-.98)],.025,low?4:6);b.pipe(steel(),[at(0,u,-.3),at(-.28,u,-.98)],.025,low?4:6)}b.pipe(paint('fibre',0x1c1d20),[at(-.25,0,-.95),[x+e*.7,.05,z+1.6],[x+e*.4,.05,z1-.3]],.012,4)}}
 const ground=floor_.into(hold);for(const o of ground.children)o.castShadow=false
 const g=group(hold);b.into(g);settle(g,{cell:90});hold.name='Under the deck of the guests'
 const k=s.night?.46:.58;lit(hold,[...Array.from({length:11},(_,i)=>({at:[x0+1.4+6.9*i-(i===1?1:0),2.3,79.3] as P3,k:i===1?k*1.15:k})),{at:[-26,3.2,70.5] as P3,k:s.night?.22:.35}],[1,.96,.87])
}

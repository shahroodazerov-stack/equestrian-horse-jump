// The round house of glass beside the way in at Shanghai, after photograph 505: two storeys over an open ground floor, a pane every
// four feet with dark bands between them. Upstairs roller blinds hang at different heights, then comes a room with white walls;
// downstairs a long bar in the half dark. The panes towards the road are frosted on both floors.
import type {Body,P3} from './body'
import type {Stage} from './real/stage'
import type {Boards} from './shanghai-boards'
import {clear} from './parts'
import {middle,rail} from './shanghai-bowl'
import {paint} from './surfaces'

const {sin,cos,hypot,max,round,floor}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
// Angles run from the gate end over the side of the ring to the far end. `y0`: the height of the first floor.
export function tower(s:Stage,q:Boards,b:Body,panes:Parameters<typeof clear>[0],x:number,z:number,r:number,y0:number,floors:readonly number[],from:number,to:number){
 const {low}=s,n=max(6,round(r*(to-from)/(low?3:1.24))),at=(a:number,k:number,y:number):P3=>[x+k*sin(a),y,z+k*cos(a)],out=(p:P3):P3=>[p[0],p[1],p[2]+middle]
 const upright=(m:Parameters<Body['quad']>[0],a:number,c:number,k:number,y:number,h:number)=>b.quad(m,at(a,k,y),at(c,k,y),at(c,k,h),at(a,k,h))
 // The light is laid on from the ring's side, a finger's breadth before what it falls on.
 const light=(a:number,c:number,k:number,y:number,h:number,power:number,tone:P3,foot=.85)=>{if(q.evening)q.glow.wall(out(at(a,k,y)),out(at(c,k,y)),h-y,power,{room:20,dark:0,foot,tone})}
 const someone=(a:number,k:number,y:number,seed:number,sit:boolean,turn=0)=>s.guests.push({x:x+k*sin(a),y,z:z+k*cos(a)+middle,yaw:a+turn+.8*(hash(seed,1)-.5),size:.94+.12*hash(seed,2),width:.9+.12*hash(seed,3),kind:floor(8*hash(seed,4)),shirt:floor(3*hash(seed,5)),phase:6.28*hash(seed,6),lean:0,shade:q.evening?.42+.2*hash(seed,7):.5,row:0,seated:sit})
 // The house is cut off behind, where the road runs: a wall from side to side, or one would see the night through it.
 {const h=floors.reduce((q,f)=>q+f,y0);b.quad(paint('render',0x3a3d40),at(to,r-.05,y0),at(from,r-.05,y0),at(from,r-.05,h),at(to,r-.05,h));b.quad(paint('render',0x3a3d40),at(from,r-.05,y0),at(to,r-.05,y0),at(to,r-.05,h),at(from,r-.05,h))}
 for(let i=0;i<n;i++){
  const a=from+(to-from)*i/n,c=from+(to-from)*(i+1)/n,m=(a+c)/2,t=(i+.5)/n,[ax,,az]=at(a,r,0),[cx,,cz]=at(c,r,0),w=hypot(cx-ax,cz-az);let y=y0
  for(let j=0;j<floors.length;j++){
   const h=floors[j],up=j>0,seed=i*3.7+j*61,g=at(m,r*cos((c-a)/2)-.09,0);clear(panes,g[0],y+h/2+.18,g[2]+middle,w,h-.36,m)
   {const k=.93+.12*((i*7)%5)/5,l=up?.65:.8,o=up?.85:.8;b.hue=[k,k,k];upright(paint('glass',0x22333b),a,c,r,y-l,y+o);b.hue=undefined}
   b.bar(rail(),[ax,y+.1,az],[ax,y+h,az],.06,.11,false)
   b.quad(paint('timber',0x6a5b4c),at(a,r,y+.12),at(c,r,y+.12),at(c,1,y+.12),at(a,1,y+.12));b.quad(paint('render',0x8d8c88),at(c,r,y+h-.2),at(a,r,y+h-.2),at(a,1,y+h-.2),at(c,1,y+h-.2))
   if(t>.74){
    // Frosted, with a fold of light in every pane.
    const k=.86+.22*hash(seed,8);b.hue=[k,k,k];upright(paint('render',0x7c8785),a,c,r-.32,y+.1,y+h-.2);b.hue=undefined;const e=a+(c-a)*(.3+.4*hash(seed,9))
    light(a,e,r-.30,y+.85,y+h-.24,.44+.22*hash(seed,10),[.17,.215,.205]);light(e,c,r-.30,y+.85,y+h-.24,.60+.24*hash(seed,11),[.17,.215,.205]);y+=h;continue}
   if(up&&t<.44&&hash(seed,12)<.9){const e=y+h*[.50,.50,.52,.50,.64,.40][floor(6*hash(seed,13))];upright(paint('canvas',0xc3cac9),a,c,r-.30,e,y+h-.2);light(a,c,r-.28,e+.02,y+h-.22,1.5+.5*hash(seed,14),[.225,.265,.268],.94)}
   // The back of the room: walls in pieces, some of them near, doors and passages between them.
   {const part=floor(t*(up?11:9)),f=hash(part,j+3),k=r*(.30+.26*hash(part,j+5)),white=up?f<.66:f<.34;upright(paint('render',white?0xaeb2b0:0x34373a),a,c,k,y+.1,y+h-.2);light(a,c,k+.03,y+.14,y+h-.3,white?(up?1.35:.85)*(.75+.5*hash(part,j+7)):.24,[.235,.245,.24],.7);if(hash(part,j+9)<.4&&white&&!low&&i%3===1)upright(paint('steel',0x23262a),a+.01,c-.01,k+.05,y+1.4,y+2.5)}
   if(q.evening&&i%2)q.glow.lamps(out(at(a,r*.78,y+h-.26)),out(at(c,r*.78,y+h-.26)),1.1,up?1.2:.9)
   if(low){y+=h;continue}
   if(!up&&t>.16&&t<.5){const k=r*.70;b.quad(paint('timber',0xb99a66),at(a,k,y+.12),at(c,k,y+.12),at(c,k,y+1.14),at(a,k,y+1.14));b.quad(paint('stone',0xd3cdbf),at(a,k+.12,y+1.15),at(c,k+.12,y+1.15),at(c,k-.5,y+1.15),at(a,k-.5,y+1.15));light(a,c,k+.02,y+.16,y+1.1,.8,[.30,.24,.15],.5);if(hash(seed,15)<.45)someone(m,k-1,y+.12,seed+5,false)}
   // Those who eat sit at the glass, the others stand about behind them.
   if(hash(seed,16)<(up?.30:.58)){const d=r-1.15-.5*hash(seed,17);if(hash(seed,18)<.62){someone(m,d,y+.12,seed,true,hash(seed,19)<.5?.9:-.9);const f=at(m+(c-a)*.5,d+.1,0);b.slab(paint('render',0xb7b3aa),f[0],y+.5,f[2],.62,.74,.62,'b')}else someone(m,d-.4,y+.12,seed,false,hash(seed,20)<.3?2.4:0)}
   if(hash(seed,21)<(up?.12:.34))someone(m+.03,r*(.58+.14*hash(seed,22)),y+.12,seed+9,false,1.6*(hash(seed,23)-.5))
   y+=h}
  upright(paint('render',0x55595d),a,c,r,y-.2,y+.7)}
}

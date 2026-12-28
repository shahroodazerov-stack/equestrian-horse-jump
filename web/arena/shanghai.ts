// Shanghai: the equestrian centre in the Expo Culture Park, opened in 2024, where the Grand Prix is ridden every May. A bowl for five
// thousand sunk under a ribbon of silver roof that is open over the sand, terraces with tables for the guests on the right, and over
// the low far end the towers of Houtan. Every measure comes from photographs and an aerial picture (arenas/real/shanghai/venue.md).
import {glazing} from '../glazing'
import {atWork} from './real/at-work'
import {group} from '../mesh'
import type {Setting} from './places'
import type {Built,Stage} from './real/stage'
import {foldedSeats,type Place} from './real/tiers'
import {Boards} from './shanghai-boards'
import {bank,face,middle,seats,tables,terrace,top,walk} from './shanghai-bowl'
import {corners} from './shanghai-corners'
import {roof} from './shanghai-roof'
import {onSand} from './shanghai-sand'
import {built,plan} from '../skyline/shanghai'

const {PI,sin,floor}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
// Fuller in the middle and low down; one block is always late back from the bar.
const full=(seed:number,late:number)=>(x:number,j:number)=>.95-.008*j+(hash(floor(x/7.7),seed)-.5)*.22-(Math.abs(x-late)<4.5?.34:0)
function* whole(s:Stage):Generator<undefined,Built,undefined>{
 const q=new Boards(),list:Place[]=[],{root,sc,low,night}=s,panes=group(root),rooms=group(root)
 // The long side on the left: five ways out, and glass, piers and cloths on the walk behind it.
 {const t=bank(s,-30,middle,PI/2,11,'Long side');face(t,q,-33,40.2,{side:0})
  seats(t,q,{x0:-32.6,x1:40,side:0,steps:[-31.9,-22,-12.2,-4,4.2,12,20.2,28,36.2],ways:[{x:-26.4,w:3.3,from:7,to:13,n:5},{x:-12.2,w:3.3,from:7,to:13,n:6},{x:4.2,w:3.3,from:7,to:13,n:7},{x:20.2,w:3.3,from:7,to:13,n:8},{x:36.2,w:2.6,from:7,to:13,n:9}],full:full(1,8)})
  walk(t,q,-32.6,40,[{x0:-32,x1:-20,kind:'glass'},{x0:-20,x1:-18.6,kind:'pier'},{x0:-18.6,x1:-9,kind:'cloth'},{x0:-9,x1:6,kind:'room'},{x0:6,x1:12,kind:'cloth'},{x0:12,x1:20,kind:'glass'},{x0:20,x1:22,kind:'pier'},{x0:22,x1:40,kind:'open'}]);t.end();list.push(...t.seats);yield}
 // The far end: three blocks, two narrow ways out one sees the day through.
 {const t=bank(s,0,middle-45,0,12,'Far end');face(t,q,-21,26,{side:1})
  seats(t,q,{x0:-20.6,x1:25.4,side:1,steps:[-19.9,-12.6,-5.6,2.4,10.4,17.6,24.7],ways:[{x:-5.6,w:2,from:8,to:13,open:true},{x:10.4,w:2,from:8,to:13,open:true}],full:full(2,14)})
  walk(t,q,-20.6,25.4,[{x0:-20.6,x1:-13.6,kind:'open'},{x0:-13.6,x1:9.5,kind:'room'},{x0:9.5,x1:20,kind:'cloth'},{x0:20,x1:25.4,kind:'pier'}]);t.end();list.push(...t.seats);yield}
 // The gate end. Over the way in the upper rows go on.
 {const t=bank(s,0,middle+45,PI,13,'Gate end');face(t,q,-22.8,11.7,{side:2})
  seats(t,q,{x0:-22.4,x1:27,side:2,steps:[-21.7,-14.2,-6.6,1.4,8.6,14.8,20.6,26.3],ways:[{x:-6.6,w:3.3,from:7,to:13,n:2}],short:[11.4,7],full:full(3,-18)})
  walk(t,q,-20,27,[{x0:-20,x1:-1,kind:'pier'},{x0:-1,x1:9,kind:'glass'},{x0:9,x1:15,kind:'cloth'},{x0:15,x1:27,kind:'glass'}]);t.end();list.push(...t.seats);yield}
 // The guests on the right, under the lens.
 {const t=bank(s,30,middle,-PI/2,14,'Guest terraces'),h=terrace.foot+terrace.rows*terrace.rise,z=-.34-terrace.rows*terrace.tread;face(t,q,-38,39,{side:3,rail:false,wave:true})
  tables(t,q);walk(t,q,-40,41,[{x0:-40,x1:-31,kind:'glass',h:1.9},{x0:-31,x1:-20,kind:'glass'},{x0:-20,x1:-18,kind:'pier'},{x0:-18,x1:-12,kind:'cloth'},{x0:-12,x1:12,kind:'glass'},{x0:12,x1:24,kind:'cloth'},{x0:24,x1:41,kind:'glass',h:1.6}],{y:h,z,h:.75,head:12.9,deep:.4});t.end();yield}
 roof(s);yield
 const screens=corners(s,q,panes,rooms);yield
 glazing(sc,root,night,false,'Glass of the walks',true,.10,{line:.12,lift:.30,through:.78,far:[.26,.29,.31]});for(const g of [panes,rooms])g.removeFromParent()
 foldedSeats(root,list,low);const sand=onSand(s,q);q.print.into(root,'Boards and cloths')
 return {screens,things:[...sand,...atWork(s)]}
}
export const shanghai:Setting={fair:null,whole,land:{city:plan,town:b=>{const n=b.p.length/2;let x=0,z=0;for(let i=0;i<n;i++){x+=b.p[2*i]/n;z+=b.p[2*i+1]/n}return built.some(([a,c,r])=>Math.hypot(x-a,z-c)<r)?undefined:b}}}

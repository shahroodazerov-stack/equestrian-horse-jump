// Shanghai: the equestrian centre in the Expo Culture Park, opened in 2024, where the Grand Prix is ridden every May. A bowl for five
// thousand sunk under a ribbon of silver roof that is open over the sand, terraces with tables for the guests on the right, and over
// the low far end the towers of Houtan. Every measure comes from photographs and an aerial picture (arenas/real/shanghai/venue.md).
import type * as T from 'three'
import {glazing} from '../glazing'
import {atWork} from './real/crew'
import {group} from '../mesh'
import type {Setting} from './places'
import {lamps,posts,strolls,traffic,type Fleet,type Road} from './real/passing'
import type {Built,Stage} from './real/stage'
import {foldedSeats,type Place} from './real/tiers'
import {Boards,pictures} from './shanghai-boards'
import {bank,face,lounge,middle,rows,seats,tables,terrace,top,tread,walk,wing} from './shanghai-bowl'
import {way} from './shanghai-way'
import {corners} from './shanghai-corners'
import {roof} from './shanghai-roof'
import {onSand} from './shanghai-sand'
import {built,plan,warned} from '../skyline/shanghai'

const {PI,sin,floor}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
// Fuller in the middle and low down; one block is always late back from the bar.
const full=(seed:number,late:number)=>(x:number,j:number)=>.95-.008*j+(hash(floor(x/7.7),seed)-.5)*.22-(Math.abs(x-late)<4.5?.34:0)
// Tongyao Road, one way on each side of the green, and Jiming Road, from the map.
const fleet:Fleet=[['Sedan',30,[0x15181c,0xe9eaea,0x1d6e6a,0xc9a23a,0x8f9698]],['SUV',28,[0xe9eaea,0x1b1e22,0x5a6268,0x1f3a63]],['minivan',12,[0x17191c,0xe6e6e2]],['Hatchback',14,[0xe9eaea,0x9fc4c0,0xb8a9c8]],['Lorry',6,[0xe6e6e0]],['Bus',10,[0xd9dcd8,0xd9dcd8]]]
const streets:readonly Road[]=[
 {way:[[-208,102],[-190,69],[-182,53],[-157,15],[-29,-154],[-17,-173],[40,-255],[122,-363]],lanes:[{off:-1.6,n:4,speed:11},{off:1.6,n:4,speed:10}],stops:[{at:300,red:30,every:75}]},
 {way:[[117,-381],[108,-368],[-41,-163],[-194,36],[-209,54],[-244,122]],lanes:[{off:-1.6,n:4,speed:11},{off:1.6,n:4,speed:10}],stops:[{at:262,red:30,every:75}]},
 {way:[[355,123],[-29,-154],[-63,-180],[-107,-212],[-183,-267]],lanes:[{off:1.7,n:4,speed:10},{off:-1.7,back:true,n:4,speed:10}],stops:[{at:462,red:40,every:75,from:38}]}]
function* whole(s:Stage):Generator<undefined,Built,undefined>{
 const q=new Boards(s.night||s.evening),list:Place[]=[],{root,sc,low,night}=s,panes=group(root),rooms=group(root)
 // The long side on the left: four ways out with a stair before each, and a last block that turns into the ring (photo 531).
 {const t=bank(s,-31.1,middle,PI/2,11,'Long side');face(t,q,-33,26.1,{side:0})
  seats(t,q,{x0:-32.6,x1:26.1,side:0,steps:[-31.9,-20.4,-5.1,10.2,25.4],ways:[{x:-20.4,w:3.3,from:7,to:13,n:5},{x:-5.1,w:3.3,from:7,to:13,n:6},{x:10.2,w:3.3,from:7,to:13,n:7}],full:full(1,8),bare:1})
  walk(t,q,-32.6,27.6,[{x0:-32.6,x1:-22.5,kind:'terrace'},{x0:-22.5,x1:-20,kind:'pier'},{x0:-20,x1:-9.8,kind:'cloth'},{x0:-9.8,x1:11.5,kind:'glass'},{x0:11.5,x1:20.3,kind:'pier'},{x0:20.3,x1:27.6,kind:'glass'}]);t.end();list.push(...t.seats)
  const a=.19,l=10.7,u=bank(s,-31.1+sin(a)*l/2,middle-26.1-Math.cos(a)*l/2,PI/2-a,16,'End of the long side'),fan=tread*Math.tan(a);face(u,q,-l/2,l/2,{side:1})
  seats(u,q,{x0:-l/2-.06,x1:l/2-.4,side:4,steps:[-l/2+1.6,l/2-1.1],ways:[{x:-l/2+1.6,w:2.6,from:7,to:13,n:8}],full:full(4,0),lean:[-fan,-.1],bare:-1})
  walk(u,q,-l/2-rows*fan,l/2-1.5,[{x0:-l/2-rows*fan,x1:-l/2+3,kind:'glass'},{x0:-l/2+3,x1:l/2-1.5,kind:'open'}]);u.end();list.push(...u.seats);yield}
 // The far end: three blocks, two narrow ways out one sees the day through. The left end leans away from the screen.
 {const t=bank(s,0,middle-45,0,12,'Far end');face(t,q,-23.4,21.2,{side:1})
  seats(t,q,{x0:-23,x1:20.8,side:1,steps:[-22.3,-9,6.4,20.1],ways:[{x:-9,w:2,from:8,to:13,open:true},{x:6.4,w:2,from:8,to:13,open:true}],full:full(2,14),lean:[.19,0]})
  walk(t,q,-20.2,20.8,[{x0:-20.2,x1:-17.6,kind:'open'},{x0:-17.6,x1:7,kind:'room'},{x0:7,x1:20.4,kind:'cloth'}]);t.end();list.push(...t.seats);yield}
 // The gate end. Over the way in the upper rows go on.
 {const t=bank(s,0,middle+45,PI,13,'Gate end');face(t,q,-21.4,11.3,{side:2})
  seats(t,q,{x0:-21,x1:27,side:2,steps:[-20.3,-5.8,10.4,18.6,26.3],ways:[{x:-5.8,w:3.3,from:7,to:13,n:2}],short:[11,7],cut:{x:7,w:21.8,from:12,to:99},full:full(3,-18)})
  // A picture as wide as a block, a pier, then the lounge: it juts out over the seats, a long cloth hangs under its glass (505).
  walk(t,q,-20,-3.9,[{x0:-20,x1:-18.1,kind:'pier'},{x0:-18.1,x1:-6.2,kind:'cloth'},{x0:-6.2,x1:-3.9,kind:'pier'}],{wide:true});walk(t,q,17.9,27,[{x0:17.9,x1:27,kind:'glass'}]);lounge(t,q,-3.9,17.9);t.end();list.push(...t.seats);yield}
 // The guests on the right, under the lens.
 {const t=bank(s,30,middle,-PI/2,14,'Guest terraces'),y=terrace.foot+terrace.rows*terrace.rise,z=-.34-terrace.rows*terrace.tread;face(t,q,-34.3,34.3,{side:3,rail:false,wave:true});tables(t,q)
  // Glass in the middle and towards the ends, the pictures of the show on the bare walls between, a dark pier behind every high way in.
  walk(t,q,-34.3,-15.6,[{x0:-34.3,x1:-27,kind:'glass'},{x0:-27,x1:-15.6,kind:'cloth'}],{y,z,h:.85,head:11.9,deep:.4});walk(t,q,-15.6,15.6,[{x0:-15.6,x1:-14,kind:'pier'},{x0:-14,x1:14,kind:'glass'},{x0:14,x1:15.6,kind:'pier'}],{y,z,h:.85,head:12.7,deep:.4});walk(t,q,15.6,34.3,[{x0:15.6,x1:27,kind:'cloth'},{x0:27,x1:34.3,kind:'glass'}],{y,z,h:.85,head:11.9,deep:.4})
  t.end();yield;wing(s,q,-1);yield;wing(s,q,1);yield}
 roof(s);yield
 const screens=corners(s,q,panes,rooms);way(s);yield
 glazing(sc,root,night,false,'Glass of the walks',true,.10,{line:.12,lift:.30,through:.78,far:[.26,.29,.31]});{const gone:T.Object3D[]=[panes,rooms];root.traverse(o=>{if(o.userData.glazed)gone.push(o)});for(const o of gone)o.removeFromParent()}
 foldedSeats(root,list,low);const sand=onSand(s,q);q.print.into(root,'Boards and cloths');pictures(q,root);if(night||s.evening)q.glow.into(root)
 // The boards glow: by day one hardly sees it, at night they are as bright as the sand.
 {const m=q.lit.into(root,'Lit boards')?.material;if(m){m.emissive.setHex(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=night?.62:s.evening?.34:.05}}
 // Along the walk behind the last row they come and go with their drinks all evening, and behind the tables of the guests.
 const deck=(yaw:number,x:number,z:number,x0:number,x1:number,y:number,out:number)=>{const c=Math.cos(yaw),n=sin(yaw);return {way:[x0,x1].map(u=>[x+c*u+n*out,z-n*u+c*out] as const),y}},g=terrace.foot+terrace.rows*terrace.rise
 strolls(sc,[{...deck(PI/2,-31.1,middle,-31,26,top.y,top.z-.5),n:8,wide:.3},{...deck(0,0,middle-45,-19,20,top.y,top.z-.5),n:5,wide:.3},{...deck(PI,0,middle+45,-19,-5,top.y,top.z-.5),n:3,wide:.3},{...deck(-PI/2,30,middle,-32,32,g,-.34-terrace.rows*terrace.tread-.55),n:7,wide:.5}],{low,seed:32})
 const go=traffic(sc,streets,{low,ground:()=>.06,lit:night?'night':s.evening?'dusk':undefined,sun:s.sun,fleet,seed:33})
 // White lamps along the three roads, and the red ones on every tower of more than sixty metres.
 const street=posts(sc,[{way:streets[0].way,every:33,off:4.6},{way:streets[1].way,every:33,off:4.6,from:9},{way:streets[2].way,every:35,off:5,high:9}],{low,ground:()=>.06}).map(l=>({...l,tint:[1,.90,.74] as const})),glow=night||s.evening?lamps(sc,[...street,...warned],night?1:.4):undefined
 return {screens,things:[...sand,...atWork(s)],step:q=>{go(q[0]/120);glow?.(q[0]/120)}}
}
export const shanghai:Setting={fair:null,whole,land:{city:plan,town:b=>{const n=b.p.length/2;let x=0,z=0;for(let i=0;i<n;i++){x+=b.p[2*i]/n;z+=b.p[2*i+1]/n}// Right of the grey block the sky is empty but for one far office (605): whatever is tall there stands lower or not at all.
 if(b.h>40&&z<-250&&x>0&&x<-.8*z)return undefined;return built.some(([a,c,r])=>Math.hypot(x-a,z-c)<r)?undefined:b}}}

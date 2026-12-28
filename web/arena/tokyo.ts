// Tokyo: the equestrian park Baji Koen in Setagaya as it stood in the summer of 2021, when the championships were ridden there at
// night under eight masts. Every measure comes from photos and an aerial picture of that June (arenas/real/tokyo/venue.md).
import {glazing} from '../glazing'
import type {Built,Stage} from './real/stage'
import {masts} from './real/masts'
import {foldedSeats,Tiers,type Place} from './real/tiers'
import type {Setting} from './places'
import {Cloth} from './tokyo-boards'
import {centre,hall,judges,office,sheets,windows} from './tokyo-houses'
import {poles,screenFrame,side,sides} from './tokyo-stands'
import {end,lanes} from './tokyo-yard'

const {PI}=Math
// Foot of each mast. All carry forty-five lamps at 33.5 m, of which a good half burns.
export const lampPosts:readonly (readonly [x:number,z:number])[]=[[54.4,-65],[74,-42.6],[71.5,57.4],[37,70],[-35.5,71.4],[-76,49],[-80,-48.5],[-51,-71]]
const row=(from:number,n:number,step=2.62)=>Array.from({length:n},(_,i)=>from+i*step)
function* whole(s:Stage):Generator<undefined,Built,undefined>{
 const cloth=new Cloth(),seats:Place[]=[],{root,sc,low,night}=s
 for(const [plan,x,yaw,seed,at] of [[sides.east,41.5,-PI/2,1,{x0:-3.2,x1:19.1,z:-34.5,y0:21,y1:28.2,left:-41,right:23,poles:14}],[sides.west,-41.5,PI/2,2,{x0:-12,x1:11,z:-39.5,y0:22,y1:29.6,left:-46,right:14,poles:12}]] as const){
  const t=new Tiers(s,{x,z:0,yaw},seed),{r1,top}=side(t,cloth,plan,seed);screenFrame(t,at.x0,at.x1,at.z,at.y0,at.y1);poles(t,cloth,[...row(at.left,at.poles),...row(at.right,at.poles)],r1-.4,top-1,top+8.6,seed*5);t.end();seats.push(...t.seats);yield
 }
 seats.push(...end(s,cloth,true),...end(s,cloth,false));lanes(s,cloth);yield
 office(s);hall(s);centre(s);judges(s);yield
 for(const [g,name,clear] of [[windows(s),'Windows',false],[sheets(s),'Balustrades',true]] as const){glazing(sc,g,night,false,name,clear);g.removeFromParent()}
 masts(root,lampPosts.map(([x,z],i)=>({x,z,h:33.5,plain:true,foot:1.15,neck:.8,colour:0x9b9ea1,lamps:{cols:9,rows:5},aim:[0,8],dead:Array.from({length:45},(_,k)=>k).filter(k=>(k*7+i*5)%9<4),rod:3.4})),{lit:night||s.evening,low})
 foldedSeats(root,seats,low);cloth.print.into(root,'Cloth of the stands')
 const mid=(plan:'east'|'west')=>plan==='east'?{x:41.5+34.5-.42,y:24.6,z:7.95,yaw:-PI/2,w:22.1,h:7}:{x:-41.5-39.5+.42,y:25.8,z:.5,yaw:PI/2,w:22.8,h:7.4}
 return {screens:[mid('east'),mid('west')]}
}
export const tokyo:Setting={fair:null,whole,land:{}}

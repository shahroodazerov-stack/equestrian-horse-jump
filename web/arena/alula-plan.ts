// Where everything stands at AlFursan village, read off a picture taken straight down (arenas/real/alula/venue.md). Its dots are
// .1371 metres; the edge of the sand towards the terrace is its line 341, the end towards the gate its column 5.
import type {P3} from './body'

const {sin,floor}=Math
export const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
export const M=.1371,west=(px:number)=>60-(px-5)*M,north=(py:number)=>22.3+(py-341)*M
// The boards stand on the edge of the sand. The deck of the terrace is level with their head.
export const edge=22.3,end=60,head=1.72,deck=1.74
// Behind the front row of posts the deck is three steps higher.
export const kerb=28.95,higher=.45
export const planks=(x:number)=>deck+(x<kerb?0:x<kerb+.35?.15:x<kerb+.7?.3:higher)
// The sails over the terrace, in dots of the picture at twice its size, row 0 at line 325: left, upper, right, lower edge and the cloth.
// p pale sand, b brown, m maroon. Their corners hang from black posts at different heights.
export const sails:readonly (readonly [number,number,number,number,'p'|'b'|'m'])[]=[
 [100,122,345,185,'b'],[65,193,185,292,'p'],[283,193,342,293,'b'],[62,300,338,430,'p'],[352,122,408,296,'p'],[413,196,550,296,'p'],[415,303,553,432,'b'],[553,126,612,296,'p'],
 [615,126,813,190,'m'],[823,126,1013,192,'m'],[620,196,706,297,'m'],[718,198,810,297,'m'],[824,198,915,297,'m'],[924,198,1013,298,'m'],[621,303,810,372,'m'],[824,303,1012,375,'m'],
 [1022,200,1080,375,'b'],[1088,205,1288,374,'p'],[1178,135,1390,196,'p'],[1403,135,1617,197,'p'],[1298,205,1388,410,'b'],[1468,207,1703,302,'b'],[1399,312,1527,437,'p'],[1535,310,1605,418,'b'],[1617,313,1698,437,'p']]
export const spot=(x:number,y:number):readonly [number,number]=>[north(325+y/2),west(x/2)]
// The front of the hall behind the terrace bends in and out.
export const front:readonly (readonly [number,number])[]=[[0,452],[525,457],[632,457],[725,407],[1310,412],[1385,455],[1415,482],[1490,482],[1560,450],[1625,450],[1715,478],[1805,482]].map(([x,y])=>spot(x,y))
// The posts stand in four rows away from the ring. Where, three photographs from the far rail say (venue.md): two of the front row
// and two behind them stand one behind the other in all three. From one to the next it is fifteen metres and more, so a cloth hangs deep.
export type Post={x:number,z:number,h:number}
const rows:readonly (readonly [number,readonly number[]])[]=[
 [28.7,[52.2,36.6,21.8,-9,-34.7,-55.8]],[33.3,[52.2,36.6,21.8,4.7,-9.1,-28,-35,-56]],[40.7,[52.2,36.6,21.8,4.7,-9.1,-28,-42.2,-56.2]],[46.2,[4.7,-9,-28]],[49.6,[52.6,36.8,22.4,-34.9,-44.3,-56]]]
export function posts(){
 const all:Post[]=rows.flatMap(([x,l],r)=>l.map((z,i)=>({x:x+.16*(hash(z,r)-.5),z,h:(z>45?5.2:z>30?5.36:5.52)+.10*(hash(i,r)-.5)})))
 const near=(x:number,z:number)=>all.reduce((a,p)=>Math.hypot(p.x-x,p.z-z)<Math.hypot(a.x-x,a.z-z)?p:a)
 // Each corner of a cloth: where it hangs, and the post its wire goes to.
 const hung=sails.map(([x0,y0,x1,y1,k])=>({k,at:[spot(x0,y0),spot(x1,y0),spot(x1,y1),spot(x0,y1)].map(([x,z_])=>{const z=z_>36.6?36.6+(z_-36.6)*.84:z_;return {x,z,to:near(x,z)}})}));return {all,hung}
}
export const mid=(p:P3,q:P3,t:number):P3=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t]

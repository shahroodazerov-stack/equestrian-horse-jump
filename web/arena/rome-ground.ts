// Piazza di Siena, measured on level aerial pictures of 2024 and on photographs of the show of 2023
// to 2026. (s, t) are metres from the middle of the lawn: s along its long axis to the south-east, to the
// Fontana dei Cavalli Marini, t across it to the north-east, to the clock house.
import type {Plant} from '../groves'
import {height,placeOf} from '../estate'
import {rand} from '../mesh'
import {lie,type Spot} from './real/ground'
import {walk,type Walk} from './real/terrace'

const {abs,max,min,hypot,sin,cos,round}=Math
export const at=(s:number,t:number):Spot=>[.5-t,-20-s]
export const line=(...p:number[]):Spot[]=>Array.from({length:p.length/2},(_,i)=>at(p[2*i],p[2*i+1]))
// The clipped hedge outside the gravel walk, as it runs round the whole square. It starts at the
// road on the side of the clock house and is no copy of the lawn: the walk is 14 m wide there and 8 m opposite.
export const outer=walk(line(-97.5,51.7,-67.5,50.2,-30,48.5,-5,47.5,17.5,46.5,25,44.7,45,43.7,60,42.5,72.5,38.5,82.5,31.2,90,20,93.7,7.5,94.2,-2.5,92.5,-15,87.5,-26.2,80,-35,70,-41,55,-44,20,-44.5,-30,-44.5,-80,-44.5,-90,-47.5),true)
const o=(s:number,t:number)=>outer.near(...at(s,t)).s
// Where things begin and end along it. It runs from the side of the clock house round the far end to the public.
export const marks={house:0,clock:o(17.5,46.5),turn:o(72.5,38.5),far:o(94.2,-2.5),bend:o(55,-44),raffaello:o(-80,-44.5),road:o(-90,-47.5)}
// Four seats of stone go up behind the hedge, all round but for the end by the road.
export const seat={out:1.5,rows:4,rise:.45,go:1.05},top=seat.rows*seat.rise,behind=seat.out+seat.rows*seat.go
const ease=(v:number)=>{const t=min(1,max(0,v));return t*t*(3-2*t)}
// How far a point of the hedge lies from the open end by the road, 0 there and 1 where the seats stand.
export const seated=(s:number)=>{const L=outer.length,a=(s%L+L)%L,b=marks.road;return a>b?0:ease(a/5)*ease((b-a)/9)}
// At the far end a second row of seats stands on a wall behind the first.
export const upper=(s:number)=>{const a=marks.turn+2,b=marks.bend-8;return ease((s-a)/7)*ease((b-s)/7)}
export const tier=1.75
// The side of the clock house has no rows of seats. Measured in a photograph from the far corner whose lens stands 8.92 m above the lawn (from the
// board, the lines of the house and the edge of the stone, which comes out level over sixty metres): the lawn lies sunk between its walks. Behind the
// board and its hedge the walk starts half a metre higher and climbs to the tall hedge, a path runs along behind that one at 1.97 m, then one step
// of stone, a strip of grass, a wall of plaster, and on it, at 3.95 m, the terrace of the hospitality.
export const path=1.97,stoneTop=2.42,terrace=3.95,deck=terrace-top,decked=(s:number)=>ease((s-9)/3)*ease((marks.clock+17-s)/5)
export const stoneAt=2.68       // where the step of stone stands behind the tall hedge
const oval=(x:number,z:number)=>hypot(x,z-min(27,max(-71,z)))-33
const bank=(x:number,z:number,out:number)=>{const q=oval(x,z);return out<=.35?.46*ease((q-1.5)/.7)+.30*min(1,max(0,(q-2.2)/11)):out<stoneAt+.02?.76+(path-.76)*ease((out-.35)/.45):out<behind?stoneTop-.07*ease((stoneAt+.74-out)/.12)+.06*(out-stoneAt)/(behind-stoneAt):stoneTop+.06+(terrace-.33-stoneTop-.06)*ease((out-behind)/.28)+.33*ease((out-behind-.3)/1.5)}
// Spot heights of the park round the lawn, every 26.25 by 25.52 m from the corner at x -131.25, z -175.
const lieOf=[
 [.3,1.5,2.4,2.8,3.0,3.5,4.6,6.3,8.0,9.1,9.6],[-.1,.9,1.5,1.6,2.4,2.6,2.9,4.2,6.4,8.2,9.1],[-.4,.5,1.4,2.6,3.6,3.6,3.6,3.6,5.0,7.3,8.7],[-.4,.5,1.8,2.0,1.8,1.8,1.8,1.9,4.1,6.5,8.2],[-.3,.6,1.9,2.0,1.8,1.8,1.8,1.9,3.9,5.8,7.5],[-.2,.7,1.9,2.0,1.8,1.8,1.8,1.9,3.8,5.2,6.8],
 [-.2,.8,1.9,2.0,1.8,1.8,1.8,1.9,3.7,4.9,5.9],[-.4,.7,1.8,1.9,1.8,1.8,1.8,1.9,3.5,4.6,5.2],[-.7,.4,1.5,1.8,1.8,1.8,1.8,1.9,3.1,4.0,4.4],[-1.4,.0,1.0,1.6,1.8,1.8,1.8,1.8,2.6,3.2,3.4],[-2.2,-1.4,-.6,-.2,-.1,-.1,-.1,-.1,1.0,2.3,2.5],[-3.1,-3.0,-2.9,-2.6,-2.1,-1.5,-.8,-.1,.8,1.6,1.7],[-4.0,-4.0,-4.1,-3.8,-3.3,-2.5,-1.6,-.5,.4,1.0,1.0]]
const park=(x:number,z:number)=>{const u=min(9.999,max(0,(x+131.25)/26.25)),v=min(11.999,max(0,(z+175)/25.52)),i=u|0,j=v|0,a=u-i,b=v-j,q=lieOf;return (q[j][i]*(1-a)+q[j][i+1]*a)*(1-b)+(q[j+1][i]*(1-a)+q[j+1][i+1]*a)*b}
export const box:[number,number,number,number]=[-131.25,-175,131.25,131.25]
// Both houses stand on level ground: middle (s, t), half its length and width, its height.
export const houses={clock:{s:-27.1,t:81.5,a:15.5,b:11,y:4.98,turn:-.2},raffaello:{s:11.7,t:-96.6,a:23,b:12.5,y:7.3,turn:-.18}}
// The bank of the public. The survey's model of the ground is too coarse for it and lies nearly three metres low there: in photographs from
// the near end (the boards and the hedge give the height of the lens) people stand 5.3 m above the lawn twelve metres behind the seats,
// the tents 6.6 m and the house 7.3 m. A wall of stucco, a metre high, holds it behind the last seat, and they sit on its edge.
export const parapet=.92,foot=top+parapet
const climb=[0,foot,3,foot+.42,12.5,5.35,24.5,6.6,34.5,7.3,90,7.5]
const bankHeight=(d:number)=>{let i=0;while(i<climb.length-4&&d>climb[i+2])i+=2;return climb[i+1]+(climb[i+3]-climb[i+1])*min(1,max(0,(d-climb[i])/(climb[i+2]-climb[i])))}
// How much of it there is: none by the road, all of it before the house and beyond.
export const banked=(s:number)=>{const a=marks.bend-7,b=marks.road-15;return ease((s-a)/9)*ease((b-s)/16)}
// How high a point of the square lies. The lawn and the walk are level.
export function rise(x:number,z:number){
 const {s,out}=outer.near(x,z),on=seated(s),d_=decked(s)
 if(out<=0)return d_>0?d_*bank(x,z,out)-.03:-.03
 const step=on*(top+tier*upper(s)*ease((out-behind-1.2)/.5)),first=on*top*ease((out-seat.out-.3)/(behind-seat.out-.6))-(out>seat.out&&out<behind?.36*on:0)
 const rows=out<behind?first:step,from=rows+(bank(x,z,out)-rows)*d_;let y=out<behind?from:from+(park(x,z)-from)*ease((out-behind-(upper(s)>.5?6:on>.5?5.5+5*d_:0))/26)
 if(x>44&&out>behind+.2){const k=banked(s)*(1-ease((x-112)/15));if(k>0)y+=max(0,bankHeight(out-behind)-y)*k}
 for(const h of Object.values(houses)){const [X,Z]=at(h.s,h.t),c=cos(h.turn),n=sin(h.turn),u=-(z-Z),v=-(x-X),a=u*c+v*n,b=-u*n+v*c,d=max(abs(a)-h.a,abs(b)-h.b);if(d<9)y+=(h.y-y)*ease(1-(d-1)/8)}
 // At the rim the survey takes over.
 const d=placeOf('rome'),e=min(x-box[0],box[2]-x,z-box[1],box[3]-z);if(d&&e<14)y+=(height(d,x,z)-y)*ease(1-(e-1)/13)
 return y
}
// ---------------------------------------------------------------- trees
// [s, t, height, width] of each cypress on the edge of the lawn. Their height comes from the shadows.
// From above the slim ones look twice as wide as they are, with their shade beside them. The horses that go by them on photographs 279 and 120 say how wide.
export const cypresses:[number,number,number,number,string][]=[
 [-68.7,28.7,12.5,1.9,'cypress12'],[-48,34.8,14,2.0,'cypress12'],[-25.6,36,20,5.8,'cypress6'],[-.6,35.2,22.5,6.5,'cypress4'],[24.4,35.6,19.5,6,'cypress4'],[50.6,35.4,12,1.75,'cypress12'],[73,26.6,18,5,'cypress6'],[83.6,9.6,19,4.9,'cypress6'],[84.6,-10.2,21.5,12.6,'cypress11'],
 [71.6,-28.1,27,6.2,'cypress6'],[51,-37,30,7.4,'cypress6'],[30,-35.8,19.5,5.8,'cypress4'],[3.7,-35.6,12.5,1.7,'cypress12'],[-19.4,-35.6,18,5.2,'cypress6'],[-46.9,-35.6,14.5,4.3,'cypress6'],[-70.6,-29.2,28,10.8,'cypress11'],[-83,-9.4,20.5,5.3,'cypress6'],[-84.6,10.6,14,2.05,'cypress12']]
// Umbrella pines and holm oaks, [s, t, radius of the crown, height]. The crowns were read from above.
const pines=[-97,66,6,19,-90,63,6,17,-83,64,6,20,-78,72,6,22,-70,81.5,5.5,28,-60,62,3.6,13,-67,63.5,3,12,-52,61,4.4,17,-44.5,62,5,19,-38,59.5,5.6,18,-30,60.5,6,20,-22,61.5,6.2,18,-34,66.6,5,25.5,-3,57.6,4.6,17,5,57,5.2,18,13,55.5,5,17,19.5,56,4,15,26,54.6,3.6,13,24,91,6.4,24,83.6,-45.0,3.4,22,14,78.5,5,19,46.5,88,3.6,16,47,77,4.2,18,62,76,3.6,17,71,75.5,3.2,15,53,65.5,2.8,12,66,64,3.2,14,72,87,3.4,17,91,88,4.4,18,107,81,6,22,104,73,6,21,101,64,6,20,111,54,6,22,93,50,4.2,17,101,48,4.4,18,108,46,3.4,16,115,64,4.4,18,
 -88,-51.5,3.6,14,-80,-54,3.6,15,-73.5,-55,4,16,-65,-54,3.2,14,-59,-56,3.4,15,-43,-55.5,4,16,-38,-57,3.6,16,-32.5,-55,3.2,15,-30,-54.5,3.2,14.5,-13.5,-54.5,2.4,10,-3.2,-55,3.4,14.5,7,-56,4,17,-35,-63.5,5.2,20,-30,-66.5,5,27.5,-29,-74.5,4.2,18,-1,-63,4.2,18,10,-63,7,22,17.5,-55,4.4,18,27,-54.5,6,20,43,-55.5,5.4,19,53,-55,5.6,19,31,-63,4.4,21,40,-63.5,6,22,40,-73.5,6.4,23,60,-67.5,3.2,15,69,-60,3.4,16,85.5,-64.5,4.4,18,85,-47.6,4.6,18.5,-73,-77,6,21,-58,-91,7,22,-46,104,5.6,30,-37,102,6,31,-4,98.5,5.4,21,35,104,5.4,20,43,105,5.2,20,81,103,5.4,19]
const oaks=[-107,66,4.4,13,-88,74.5,5,14,-19,66.5,1.9,5.2,-9,68.5,1.6,4.4,56,105,3.4,10,60,103,3.2,9,92,97,6.2,15,-85,-65,4.4,13,-83.5,-76,4.6,14,-70,-90,8.6,17,-78,-99,6.4,16,-62,-104,6.4,16,-85.5,-88,6,16,
 98,-46,6.2,16,91,-43,5.6,15,82,-67,6.4,16,93,-66,7,18,101,-71,6.2,16,111,-68,7,17,116,-60,6.2,16,113,-80,7.2,18,85,-79,6.2,16,103,-85,6.4,17,109,-91,6.2,16,75,-92,6.4,15,83,-96,6.4,16,72,-107,5.4,15,85,-106,7,17,105,-104,7,17,122,-103,7,17,125,-88,6.2,16,60,-104,4.2,12,
 104,-34,5,15,108,-26,6.2,17,113,-14,5.6,16,106,-15,4.6,14,112,-2,6,17,107,8,5,15,113,20,6.4,17,106,29,5.6,16,115,36,6,17,121,8,6.4,17,122,-22,6.4,18,122,28,6,17,120,46,6.4,17,125,-40,7,18,113,-44,5.6,15,120,-54,6.4,16,100,37,4.6,13]
// Behind the terrace of the clock house the park is light: planes and limes in the green of May, the sun in their crowns.
const fresh=[-67,96,5.5,14,-70,110,9,17,-95,94,6.4,15,-103,108,6.4,16,-88,112,6.4,15,-58,103,5.6,14,-79,101,6,15,-111,86,6,14,-99,80,5.2,13,-60,119,7,17,-82,124,7.4,18,-104,124,7,17,-48,116,6.4,16,-97,69,4.4,11,
 -50,74,4.6,11.5,-57,88,5.4,13.5,-48,96,5,12.5,-39,99,5.2,14,-63,79,4.4,11,-71,92,5.2,13,-33,104,6,15,2,84,5,12,-2,72,3.2,8.5,17,72,4.2,11,28,76,4.8,12.5,36,70,3.8,10,57,84,4.8,12,-76,108,5.4,14,-66,105,5,12.5]
// Planes and limes on both sides of the road, holm oaks behind it.
const avenue=[-103,-108,9,-101,-96,10,-102,-84,9.6,-100.5,-78,8.6,-102,-72,10,-104,-65,10,-103,-46,10.4,-104,-32,11,-103.5,-20,11.5,-104,-8,11,-103,3,12,-104,14,11,-103,26,11.6,-104,38,11,-103,54,11.6,-106,79,12,-105,90,12,-106,101,12,-91,-59,9,-92,-71,10,-92,-101,11]
const wall=(r:()=>number)=>{const p:number[]=[];for(let t=-112;t<118;t+=7.4)for(let k=0;k<2;k++){const s=-113-k*8-4*r(),T=t+5*(r()-.5);if(T>22&&T<48&&s<-114)continue;p.push(s,T,4.4+2*r(),13.5+4.5*r()+k*1.5)}return p}
// Holm oaks are greyer and browner than an oak in the north. On the flat crowns of the pines the sun lies nearly white.
const hue:Partial<Record<Plant['kind'],readonly [number,number,number]>>={olive:[1.48,1.50,1.24],pine:[1.56,1.58,1.62]}
// Seen from the road: old pines and cypresses that stand by themselves on the rise behind the wood and look over all of it.
// [s, t, height, width], the taller half of them bare up to the crown.
const above=[126,46,29,13,131,41,30,11,133,26,33,10.5,128,6.5,30,10,131,-13,30,10,133,-55,30,12,128,-66,29,14,126,-75,28,13],dark=[129,-32,30,5.4,131,-37.5,27,4.6,133,-42,32,5.2]
// The wood of the villa closes behind the house of Raffaello and beside it: holm oaks nearly as high as the pines before them, [s, t, radius, height].
const deep=[-66,-118,7,19,-52,-112,7.5,18.5,-45,-124,6.5,23.5,-38,-108,7,18,-27,-117,7.6,19.5,-20,-103,6.6,17,-15,-124,6.6,24.5,-8,-112,7.4,19,3,-124,7.6,20,12,-118,6.4,23,22,-126,7.6,20.5,33,-118,7,19,41,-128,6.6,24,52,-116,7.4,19.5,-70,-104,6.8,17.5]
// Three of the eighteen carry clusters of old cones, brown between the green (photographs 868, 1740 and 2766).
const BROWN=[2,8,15]
export function trees(){
 const list:(Omit<Plant,'y'>&{up?:number})[]=[],r=rand(1932),d=()=>0,put=(kind:Plant['kind'],name:string,s:number,t:number,h:number,w:number,tint:number,lean=0)=>{const [x,z]=at(s,t);list.push({kind,name,x,z,h,w:w/2,yaw:r()*6.283,tint,lean,up:0,dye:hue[kind]??[1,1,1]});return d}
 // The two broad ones on the side of the public stand before the wood and are browner and a third darker than the others (photograph 868).
 // Their boughs begin at the height of a man's hip, so they stand a little deeper than they were grown.
 const sunk:Record<string,number>={cypress4:.045,cypress6:.09}
 cypresses.forEach(([s,t,h,w,n],i)=>{const q=sunk[n]??0;put('cypress',n,s,t,h*(1+q),w,1.02+.32*r());list.at(-1)!.up=-h*q;if(h>26&&s>0)list.at(-1)!.dye=h>29?[.84,.88,.70]:[.95,1.02,.82];if(n==='cypress12')list.at(-1)!.dye=[.31,.46,.54];if(BROWN.includes(i))list.at(-1)!.dye=[.74,.78,.60]})/* The slender ones are the darkest trees of the ring, close and even (0279, 0120, 1740). */
 // On the side of Raffaello the crowns run into each other, half as wide again as they are where the lawns behind the clock house begin.
 const P=['roman5','roman1','roman4','roman0'],O=['oak1+','oak0+','oak2+']
 // Between the public on the grass and the terrace of the clock house a few are no umbrellas: drawn up by their neighbours, grey-green
 // and thin, on the stems of photographs 279 and 1740, so that the house, its tiles and the wood behind it are seen through their crowns. All others round it are.
 for(let i=0;i<pines.length;i+=4){const [s,t,q,h]=pines.slice(i,i+4);if(t<-50&&t>-57.5&&s>-40&&s<30&&h<17.5){put('pine',(i/4)%2?'pine5':'pine6',s,t,h*(1.08+.10*r()),2.75*q*(.92+.2*r()),.86+.26*r());list.at(-1)!.dye=[.66,.70,.44];continue}
  const n=h>21.5?(i/4)%2?'roman0':'roman2':h<15.5?(i/4)%2?'roman3':'roman4':P[(i/4)%4];put('pine',n,s,t,h*(.94+.08*r()),(t<-44?3.05:2.62)*q,.86+.26*r())}
 for(let i=0;i<oaks.length;i+=4){const [s,t,q,h]=oaks.slice(i,i+4);put('olive',O[(i/4)%3],s,t,h*(.94+.12*r()),2*q,.40+.22*r())}
 for(let i=0;i<fresh.length;i+=4){const [s,t,q,h]=fresh.slice(i,i+4);put('olive',['maple2+','maple1+','oak2+','maple2+'][(i/4)%4],s,t,h*(.94+.14*r()),2*q,.78+.40*r());list.at(-1)!.dye=[1.62,1.66,.94]}
 // Across the road stand planes and limes in fresh green, holm oaks between them, and flat crowns of pines look over them here and there.
 const w=wall(r);for(let i=0;i<w.length;i+=4){const back=(i/4)%2>0;if(back&&r()<.3)put('pine',P[(i>>3)%3],w[i]-6*r(),w[i+1],17+5*r(),9.5+4*r(),.62+.5*r());else{const fresh=r()<.7;put('olive',fresh?['maple1+','oak2+','maple2+'][(i>>2)%3]:O[(i/4+(i>>4))%3],w[i],w[i+1],w[i+3]*(back?1.08:.80+.2*r()),2*w[i+2],fresh?.55+.5*r():.30+.42*r());if(fresh)list.at(-1)!.dye=[1.95,2.10,1.16]}}
 for(let i=0;i<above.length;i+=4)put('pine',i%8?'roman2':'roman0',above[i],above[i+1],above[i+2],above[i+3],.50+.3*r())
 for(let i=0;i<dark.length;i+=4)put('cypress',i%8?'cypress4':'cypress6',dark[i],dark[i+1],dark[i+2],dark[i+3],.72)
 for(let i=0;i<avenue.length;i+=3){put('olive',['maple1+','oak2+','maple2+'][(i/3)%3],avenue[i],avenue[i+1],avenue[i+2]*(.92+.34*r()),5+3.4*r(),.62+.46*r());list.at(-1)!.dye=[1.75,1.86,1.08]}
 for(let i=0;i<deep.length;i+=4){const pine=deep[i+3]>21;put(pine?'pine':'olive',pine?P[(i>>2)%4]:O[(i>>2)%3],deep[i],deep[i+1],deep[i+3],2*deep[i+2],pine?.50+.22*r():.36+.22*r())}
 // The riders come to the gate on a straight way, and no crown hangs into it: two trees of the road stand beside it instead.
 for(const p of list){const [x,z]=[p.x+3,p.z];if(z>62&&z<98&&Math.abs(x)<5&&p.h>3)p.x=x<-.2?-12.6:p.z<90?3.6:4.8}
 return list
}
// ---------------------------------------------------------------- ground
export function ground(sc:Parameters<typeof lie>[0],rail:Walk,low:boolean){
 const n=low?120:220,L=outer.length,base=Array.from({length:n},(_,k)=>L*k/n),[x0,z0,x1,z1]=box
 // Every ray starts at the rail, crosses the walk and the seats and ends on the rim of the survey.
 const inner=base.map((s):Spot=>{const [x,z]=outer.at(s),q=rail.near(x,z);return rail.at(q.s,-.35)}),hedge=base.map(s=>outer.at(s)),lines:Spot[][]=[inner,...[.17,.36,.7].map(u=>inner.map((p,k):Spot=>[p[0]+(hedge[k][0]-p[0])*u,p[1]+(hedge[k][1]-p[1])*u])),hedge]
 for(const d of [.3,.82,seat.out+.1,seat.out+.5,stoneAt,stoneAt+.05,stoneAt+.6,stoneAt+.76,behind-.4,behind+.02,behind+.36,behind+1.3,behind+1.7,behind+4.5,behind+7])lines.push(base.map(s=>outer.at(s,d)))
 const last=lines[lines.length-1],rim=base.map((s,k):Spot=>{const [a,b]=outer.way(s).out,[x,z]=last[k],t=min(a>0?(x1-x)/a:a<0?(x0-x)/a:1e9,b>0?(z1-z)/b:b<0?(z0-z)/b:1e9);return [x+a*t,z+b*t]})
 // The four corners of the survey's box belong to it as well.
 for(const [x,z] of [[x0,z0],[x1,z0],[x1,z1],[x0,z1]]){let best=0,e=1e9;rim.forEach((p,k)=>{const q=hypot(p[0]-x,p[1]-z);if(q<e){e=q;best=k}});rim[best]=[x,z]}
 for(const u of low?[.12,.28,.5,.75]:[.06,.13,.21,.30,.40,.51,.63,.76,.88])lines.push(last.map((p,k):Spot=>[p[0]+(rim[k][0]-p[0])*u,p[1]+(rim[k][1]-p[1])*u]))
 lines.push(rim)
 const all=trees(),r=rand(77),poly=(c:CanvasRenderingContext2D,p:readonly (readonly [number,number])[],close=true)=>{c.beginPath();p.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));if(close)c.closePath()}
 const stroke=(c:CanvasRenderingContext2D,p:readonly (readonly [number,number])[],w:number)=>{c.lineWidth=w;c.lineCap=c.lineJoin='round';poly(c,p,false);c.stroke()}
 return lie(sc,{lines,box,rise,low,name:'Villa Borghese',tones:{grass:0x7f9a4a,dry:0xa9ab68,gravel:0x64483a,paving:0x77746f,litter:0x8d6b48},
  paint:c=>{
   // Bare earth where the crowns are thick, and where people sit and walk.
   for(const p of all){const q=p.w*(p.kind==='cypress'?.8:1.15),g=c.createRadialGradient(p.x,p.z,q*.2,p.x,p.z,q*1.3),k=p.kind==='pine'?.62:p.kind==='cypress'?.75:.9;g.addColorStop(0,`rgba(0,${round(255*k)},0,${k})`);g.addColorStop(1,'rgba(0,120,0,0)');c.fillStyle=g;c.fillRect(p.x-q*1.3,p.z-q*1.3,q*2.6,q*2.6)}
   // The strips of grass before the terrace are thin and trodden, and dry on the edge of the stone.
   c.lineCap='butt';for(const [d,w,k] of [[(.9+stoneAt)/2,stoneAt-.7,.42],[behind+1.0,2.6,.50],[behind+3.6,3.4,.34]] as const){c.strokeStyle=`rgba(0,190,0,${k})`;const p=Array.from({length:60},(_,i)=>outer.at(10+(marks.clock+4)*i/59,d));c.lineWidth=w;poly(c,p,false);c.stroke()}
   for(let i=0;i<(low?90:220);i++){const s=12+(marks.clock)*r(),d=r()<.5?1.0+1.6*r():3.3+7*r(),e=s+(r()-.3)*5;c.strokeStyle=`rgba(0,${round(120+100*r())},0,${.30+.4*r()})`;stroke(c,[outer.at(s,d),outer.at(e,d+.5*(r()-.5))],.35+.9*r())}
   c.strokeStyle='rgba(0,170,0,.34)';for(let i=0;i<60;i++){const s=marks.bend+(marks.raffaello-marks.bend)*r(),a=outer.at(s,behind+r()*3),b=outer.at(s+(r()-.5)*26,behind+8+30*r());stroke(c,[a,b],.7+1.3*r())}
   // The walk between both hedges, the way along the seats under the pines, the ways to both houses.
   c.fillStyle='#f00';poly(c,base.map(s=>outer.at(s,.7)));c.fill();c.strokeStyle='#f00'
   stroke(c,line(-6,54,5,58.5,30,58,55,57,80,55,100,53,125,45),7.5);stroke(c,line(-5,57,-6,66,-7,76,-7,90,-3,98,8,101,30,99,60,96,85,92),6.5);stroke(c,line(-9,60,-3,64),9);stroke(c,line(-10,92,-40,97,-46,90),4);stroke(c,line(100,53,97,40,103,28,106,10,106,-10,104,-30,107,-45,103,-60),5)
   stroke(c,line(-30,-94,-20,-88,-9,-80.5,5,-81,20,-83,36,-86,48,-94,62,-103),4.6);stroke(c,line(34,-85,46,-81.5,60,-77,73,-71.5,84,-70),3.2);stroke(c,line(-30,-94,-45,-103,-62,-112),2.6);stroke(c,line(34,-86,33,-110),4.5)
   // The road at the near end and the one behind the houses.
   stroke(c,line(-107,-118,-104,-60,-103,0,-104.5,60,-108,118),12);c.strokeStyle='#00f';stroke(c,line(-93,-118,-94,-80,-96.5,-40,-99,0,-101.5,40,-104,80,-107,118),6.2);stroke(c,line(-70,121,-20,117,20,113,60,109,90,105,112,97,122,86),7)
   // Beds of grass between the road and the lawn.
   c.fillStyle='#000';for(const b of [line(-95.5,6,-94,20,-92.6,34,-91.6,35.5,-93.2,20,-94.4,6),line(-94.2,-7,-92,-22,-86,-35.5,-83.4,-35,-88.6,-22,-92.6,-7)]){poly(c,b);c.fill()}
  },
  shade:c=>{for(const p of all){const q=p.w*(p.kind==='cypress'?1.3:1.25),k=p.kind==='pine'?.06:.40,g=c.createRadialGradient(p.x,p.z,0,p.x,p.z,q*1.5);g.addColorStop(0,`rgba(0,0,0,${k})`);g.addColorStop(.6,`rgba(0,0,0,${k*.6})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(p.x-q*1.5,p.z-q*1.5,q*3,q*3)}}
 })
}

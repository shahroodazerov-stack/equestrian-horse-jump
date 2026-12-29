// AlUla: the ring of AlFursan Equestrian Village in the desert north of the old town, 120 by 45 metres of pale sand between boards, a timber
// terrace down its right side, cliffs on the left. No Grand Prix has been ridden there; the place itself stands as in the winters of 2024
// to 2026. Every measure comes from aerial pictures and photographs (arenas/real/alula/venue.md).
import {height,placeOf} from '../estate'
import {group} from '../mesh'
import {ring} from './alula-ring'
import {Signs} from './alula-signs'
import {terrace} from './alula-terrace'
import {yard} from './alula-yard'
import type {Setting} from './places'
import {crags} from './real/crags'
import {atWork} from './real/crew'
import {strolls,traffic,type Fleet,type Road} from './real/passing'
import type {Built,Stage} from './real/stage'

// Tracks in the sand, from the aerial picture and the map: one along the foot of the cliffs, one out through the valley, one round the
// yard behind the gate. White pickups most of them, brown with dust up to the doors.
const fleet:Fleet=[['Pickup',52,[0xe9e7e0,0xe6e3da,0xd8d2c4,0x8d8577]],['SUV',22,[0xe9e7e0,0x2a2c30,0xb8a98c]],['Offroad',26,[0xcbbd9c,0xe4e1d8,0x6b5a44]]]
const tracks:readonly Road[]=[
 {way:[[-34,-190],[-33,-150],[-31,-121],[-36,-86],[-40,-56],[-46,-17],[-60,34],[-76,84],[-92,140],[-110,200]],lanes:[{off:1,n:2,speed:7.5},{off:-1.4,back:true,n:2,speed:8.5}],dust:1},
 {way:[[-7,-88],[30,-216],[107,-469],[222,-851]],lanes:[{off:1.2,n:2,speed:13},{off:-1.2,back:true,n:3,speed:14}],dust:1},
 {way:[[55,95],[55,103],[49,125],[26,143],[2,142],[-22,131],[-46,114],[-78,98]],lanes:[{off:0,n:2,speed:5}],dust:.7},
 {way:[[12,-93],[115,-118],[201,-141],[227,-164],[333,-244],[367,-342]],lanes:[{off:1,n:2,speed:9}],dust:1}]
// Without its landscape (in a test of the stands alone) the ground is flat.
const level_=(x:number,z:number)=>{const p=placeOf('alula');return p?height(p,x,z):0}
function* whole(s:Stage):Generator<undefined,Built,undefined>{
 const q=new Signs();crags(s.sc,'alula',{low:s.low,murk:1.3,suns:[[-61,33],[-38,14]],late:.44,stone:[.338,.238,.160],bare:[.258,.171,.086],bareAt:(x,z)=>-x<.40*z,calm:[[-47,453,10],[-154.5,571,10],[-173.5,572,7]],top:[.40,.265,.15],scree:[.62,.48,.33]});yield
 ring(s,q);yield
 const sails=terrace(s,q);yield
 const screens=yard(s,q);q.print.into(group(s.sc),'Boards and cloths');yield
 // Somebody is always under way to the stables, and between the terrace and the yard they walk.
 strolls(s.sc,[{way:[[56,90],[40,72],[22,66],[-6,67],[-20,71],[-34,60],[-35.5,30],[-35,2],[-36,-30],[-33,-62]],y:.02,n:9,wide:1.8},{way:[[-34.2,-6],[-34.4,-28]],y:.02,n:3,wide:.6}],{low:s.low,seed:28})
 const go=traffic(s.sc,tracks,{low:s.low,ground:(x,z)=>level_(x,z)+.05,lit:s.night?'night':s.evening?'dusk':undefined,sun:s.sun,fleet,seed:29,earth:0xc9a273})
 return {screens,things:atWork(s),step:q=>{go(q[0]/120);sails(q[0]/120)}}
}
const render=2,gravel=9
// Dry bushes on the floor of the valley, knee to chest high, grey and straw coloured: a few by themselves, more where the ground dips
// (photographs 1170 and 0284). None on the tracks.
const lot=(i:number,k:number)=>{const q=Math.sin(i*12.9898+k*78.233)*43758.5453;return q-Math.floor(q)}
const apart=(x:number,z:number)=>tracks.every(t=>t.way.every((p,i)=>{if(!i)return true;const a=t.way[i-1],dx=p[0]-a[0],dz=p[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-u*dx,z-a[1]-u*dz)>5}))
const bushes=Array.from({length:46},(_,g)=>{const way=-1.15+2.5*lot(g,1),far=92+250*lot(g,2)**1.35,X=far*Math.sin(way),Z=-far*Math.cos(way);return Array.from({length:lot(g,3)<.45?1:2+Math.floor(4*lot(g,4))},(_,i)=>{const k=g*9+i,a=6.283*lot(k,5),d=i?1.5+7*lot(k,6):0,h=.45+1.0*lot(k,7)**1.6;return {kind:'scrub' as const,name:'hazel0',x:X+d*Math.cos(a),z:Z+d*Math.sin(a),h,w:h*(1.1+.7*lot(k,8)),yaw:6.283*lot(k,9),tint:.5+.4*lot(k,10),dye:(lot(k,11)<.4?[1.35,.98,.62]:[.95,.88,.66]) as [number,number,number]}})}).flat().filter(b=>apart(b.x,b.z)&&(b.z<-74||Math.abs(b.x)>70))
export const alula:Setting={fair:null,whole,land:{barren:true,plants:bushes,earth:0xc6a77e,field:0xbf9a67,house:{kind:0,walls:[[render,0xc9a57c]],roofs:[[gravel,0xc4a077]],trim:[0xd9bb92],storey:3.2,pitch:.02}}}

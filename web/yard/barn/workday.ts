// The light where he is groomed. He stands in the open end of the barn: what meets him there is
// the sky over the yard, and that is cool. Boards, lime wash and hay were photographed in a
// warm light and are given back their own colours, so that each thing has one: the wood is
// straw, the wall is white, the horse is the only red thing in the picture. Behind him an old
// lamp burns over the aisle and lies warm along his back.
import * as T from 'three'
import {clip,mix} from '../../mesh'
import {moods,type Mood} from '../../light/moods'
import type {Daylight} from '../../stable-set'
import type {Stage} from './stage'

type Three=[number,number,number]
const up=new T.Vector3(0,1,0)
const feel={
 wall:[.76,.90,1.05] as Three,          // what the photograph is multiplied by. The lime wall comes out white by it
 // What lies on him from all sides, and the sky in the open door. Bluer than this a bay was a plum: brown hair gives back little but red,
 // and he has to be the same warm brown here as in his box.
 air:[.95,1.03,1.07] as Three,
 key:[.97,1.01,1.05] as Three,strong:1.25, // the sky in the open door, and how much of it
 from:26,high:1.02,                     // it comes from so far beside your shoulder that every rib has a shade
 lamp:.42,at:[-1.05,2.72,.95] as Three  // the lamp: as far behind him, as high and as far on his other side
}
// How much of the day is left in the light of an hour: at noon all of it, when the lamps burn nothing.
export const dayIn=(d:Daylight)=>clip((d.around[1]-.30)/.32)
const times=(a:Three,b:Three,u:number)=>a.map((v,i)=>v*mix(1,b[i],u)) as Three
// The hour of the yard, as it is at the place where he is groomed. At the manger he stands another
// way round: there only the colours are set right, and the light comes from where it came before.
export function workday(d:Daylight,brushed=true):Daylight{
 const u=dayIn(d),level=(v:Three):Three=>{const g=.2126*v[0]+.7152*v[1]+.0722*v[2];return v.map(q=>mix(q,g,.55*u)) as Three}
 return {...d,tone:times(level(d.tone),feel.wall,u),around:times(level(d.around),feel.air,u),sun:times(level(d.sun),feel.key.map(v=>v*(brushed?feel.strong:1)) as Three,u),...(brushed?{from:[mix(d.from[0],feel.from,u),mix(d.from[1],feel.high,u)] as [number,number],lamp:Math.max(d.lamp,feel.lamp*u)}:{})}
}
const mood:Mood={...moods.barn,fill:.34,punch:[.36,.014],contrast:1.10,colour:1.0}
// Where he stands to be brushed: how far he is turned in the barn.
export const stands=-256*Math.PI/180
// The lamp hangs behind him. `side` is the one on which you stand, and between -1 and 1 you are on the way round.
export const worklamp=(set:Stage,side=-1)=>set.hangLamp(new T.Vector3(feel.at[0],feel.at[1],-side*feel.at[2]).applyAxisAngle(up,stands))
// After the barn has been given its light.
export function worklight(set:Stage,d:Daylight,brushed=true){
 if(brushed){worklamp(set);set.hush(dayIn(d))}
 if(dayIn(d)>0)set.world.userData.mood=mood
}

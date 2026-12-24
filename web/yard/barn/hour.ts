// What time it is in the yard, and what the sky does. No clock runs: the week
// says when you come, and everything you do with a horse moves the sun a little.
// Whoever does a lot sees the lamp being lit.
import * as T from 'three'
import type {Daylight} from '../../stable-set'
import {made} from './things'
import {clip,mix} from '../../mesh'

export type Hour={at:number,wet:number}        // of the day, and from 0 dry to 1 a wet week
const chance=(n:number,s:number)=>{const x=Math.sin(n*127.1+s*311.7+17.3)*43758.5453;return x-Math.floor(x)}
// The hours at which a week can begin. Mornings come more often than evenings.
const comes=[7.6,8.4,11.8,16.6,9.2,17.6]
export const sets=(week:number)=>19.1+1.9*Math.cos(2*Math.PI*(week-25)/52)     // sunset, late in June and early in December
export function hourOf(week:number,deeds:number,seed=0):Hour{
 const n=((week%52)+52)%52,first=comes[Math.floor(chance(week,seed%97)*comes.length)],night=sets(n)+1.4
 return {at:first+(night-first)*(1-Math.exp(-.24*deeds)),wet:chance(week,seed%89+5)<.27?.55+.45*chance(week,3):0}
}
// Leading out ends on a field in the sun. Nobody takes a horse out at night, and
// one waits for the rain to stop.
export const outside=(h:Hour):Hour=>({at:clip(h.at,8,15.5),wet:0})

// The light at some moments of a day whose sun sets at 19 o'clock.
const day:[number,Daylight][]=[
 [6.2,{tone:[.50,.56,.70],pane:[.42,.50,.70],around:[.44,.50,.66],sun:[.45,.42,.45],from:[-16,.62],lamp:.55}],
 [7.6,{tone:[.70,.76,.90],pane:[1.10,1.0,.90],around:[.74,.84,1.06],sun:[1.22,.98,.70],from:[-17,.62],lamp:0}],
 [10,{tone:[.94,.97,1.03],pane:[1,1,1],around:[.96,.98,1.04],sun:[1.04,.99,.92],from:[-6,.92],lamp:0}],
 [13,{tone:[1,1,1],pane:[1,1,1],around:[1,1,1],sun:[1,1,1],from:[0,1],lamp:0}],
 [16.4,{tone:[1.05,.94,.80],pane:[1.10,.90,.66],around:[.98,.93,.84],sun:[1.14,.88,.60],from:[12,.78],lamp:0}],
 [18.2,{tone:[.76,.58,.43],pane:[1.10,.68,.38],around:[.66,.60,.58],sun:[1.42,.66,.24],from:[22,.46],lamp:.10}],
 [19.4,{tone:[.24,.23,.32],pane:[.16,.19,.36],around:[.32,.31,.42],sun:[.20,.20,.28],from:[22,.6],lamp:.85}],
 [20.4,{tone:[.056,.060,.092],pane:[.005,.007,.016],around:[.175,.165,.205],sun:[.050,.065,.12],from:[10,1],lamp:1}]
]
const blend=(a:Daylight,b:Daylight,u:number)=>Object.fromEntries(Object.entries(a).map(([k,v])=>{const w=b[k as keyof Daylight];return [k,Array.isArray(v)?v.map((x,i)=>mix(x,(w as number[])[i],u)):mix(v as number,w as number,u)]})) as unknown as Daylight
export function daylight({at,wet}:Hour,week=12):Daylight{
 // In summer the evening is longer, in winter it comes at tea-time.
 const late=sets(((week%52)+52)%52)-19,t=at>13?13+(at-13)*6/(6+late):at,k=Math.max(1,day.findIndex(q=>q[0]>=t)),n=t>=day[day.length-1][0]?day.length-1:k
 const d=blend(day[n-1][1],day[n][1],clip((t-day[n-1][0])/(day[n][0]-day[n-1][0])))
 if(!wet)return d
 // Clouds: the sun is gone, the windows are white and a little blue, and all of it is flatter.
 const grey=blend(d,{tone:[.70*d.tone[1],.76*d.tone[1],.82*d.tone[1]],pane:[.50*d.pane[1],.57*d.pane[1],.66*d.pane[1]],around:[.86*d.around[1],.93*d.around[1],1.02*d.around[1]],sun:[.36*d.sun[1],.41*d.sun[1],.47*d.sun[1]],from:d.from,lamp:Math.max(d.lamp,.10)},wet)
 return grey
}
// An enamel shade on a cord. It hangs there by day too.
export function lantern(){
 const g=new T.Group(),turned=(p:number[][])=>new T.LatheGeometry(p.map(([x,y])=>new T.Vector2(x,y)),28)
 const shade=made(turned([[.0,.150],[.022,.150],[.026,.110],[.040,.098],[.105,.060],[.165,.012],[.170,.0],[.164,.004],[.102,.052],[.036,.088],[.0,.092]]),'iron',.15),cord=made(new T.CylinderGeometry(.004,.004,1.3,6).translate(0,.80,0),'iron',0)
 const glass=new T.MeshBasicMaterial({color:0xffffff}),bulb=new T.Mesh(new T.SphereGeometry(.034,18,12).scale(1,1.25,1).translate(0,.035,0),glass);g.add(shade,cord,bulb);g.name='lantern'
 shade.material=(shade.material as T.Material);shade.castShadow=cord.castShadow=false
 return {root:g,burn(on:number){glass.color.setRGB(.30+15*on,.29+10.5*on,.27+5.6*on)},dispose(){for(const m of [shade,cord,bulb])m.geometry.dispose();glass.dispose()}}
}

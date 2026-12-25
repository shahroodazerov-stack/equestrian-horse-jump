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

// The light at some moments of a day whose sun sets at 19 o'clock. At the door of
// the box it comes down the aisle, from the left in the morning and from the right
// in the evening, so that it always lies on the head and not on the wall behind it.
// After sunset the window is black, and the next lamp along the aisle takes its place.
const day:[number,Daylight][]=[
 [6.2,{tone:[.50,.56,.70],pane:[.42,.50,.70],around:[.44,.50,.66],sun:[.18,.17,.18],from:[-16,.62],lamp:.55,aisle:[284,24,0]}],
 [7.6,{tone:[1.22,1.27,1.36],pane:[1.4,1.35,1.28],around:[.66,.72,.84],sun:[1.72,1.50,1.20],from:[-17,.62],lamp:0,aisle:[284,24,.85]}],
 [10,{tone:[1.42,1.44,1.48],pane:[1.4,1.4,1.4],around:[.74,.76,.80],sun:[1.68,1.60,1.48],from:[-6,.92],lamp:0,aisle:[276,31,.85]}],
 [13,{tone:[1.5,1.5,1.5],pane:[1.4,1.4,1.4],around:[.78,.78,.78],sun:[1.60,1.56,1.46],from:[0,1],lamp:0,aisle:[264,38,.85]}],
 [16.4,{tone:[1.46,1.38,1.26],pane:[1.4,1.24,1.02],around:[.74,.72,.68],sun:[1.72,1.44,1.12],from:[12,.78],lamp:0,aisle:[194,27,.85]}],
 [18.2,{tone:[.96,.82,.66],pane:[1.2,.80,.46],around:[.62,.58,.56],sun:[1.60,1.10,.68],from:[22,.46],lamp:.10,aisle:[184,17,.80]}],
 [19.4,{tone:[.30,.30,.34],pane:[.20,.23,.36],around:[.36,.35,.44],sun:[.46,.39,.34],from:[22,.6],lamp:.85,aisle:[268,40,0]}],
 [20.4,{tone:[.060,.062,.074],pane:[.005,.007,.016],around:[.175,.165,.205],sun:[.46,.36,.26],from:[10,1],lamp:1,aisle:[272,42,0]}]
]
const blend=(a:Daylight,b:Daylight,u:number)=>Object.fromEntries(Object.entries(a).map(([k,v])=>{const w=b[k as keyof Daylight];return [k,typeof v==='boolean'?v:Array.isArray(v)?v.map((x,i)=>mix(x,(w as number[])[i],u)):mix(v as number,w as number,u)]})) as unknown as Daylight
export function daylight({at,wet}:Hour,week=12):Daylight{
 // In summer the evening is longer, in winter it comes at tea-time.
 const late=sets(((week%52)+52)%52)-19,t=at>13?13+(at-13)*6/(6+late):at,k=Math.max(1,day.findIndex(q=>q[0]>=t)),n=t>=day[day.length-1][0]?day.length-1:k
 const d={...blend(day[n-1][1],day[n][1],clip((t-day[n-1][0])/(day[n][0]-day[n-1][0]))),film:true}
 if(!wet)return d
 // Clouds: the sun is gone and with it the patches, the openings are white and a little
 // blue. What comes in is soft, and still comes from one side.
 const grey=blend(d,{tone:[.62*d.tone[1],.65*d.tone[1],.68*d.tone[1]],pane:[1.1*d.pane[1],1.16*d.pane[1],1.24*d.pane[1]],around:[.80*d.around[1],.84*d.around[1],.90*d.around[1]],sun:[.70*d.sun[1],.74*d.sun[1],.79*d.sun[1]],from:d.from,lamp:Math.max(d.lamp,.10),aisle:[d.aisle![0],Math.max(34,d.aisle![1]),0],film:true},Math.min(1,wet*1.4))
 return grey
}
// An enamel shade on a cord. It hangs there by day too.
export function lantern(){
 const g=new T.Group(),turned=(p:number[][])=>new T.LatheGeometry(p.map(([x,y])=>new T.Vector2(x,y)),28)
 const shade=made(turned([[.0,.150],[.022,.150],[.026,.110],[.040,.098],[.105,.060],[.165,.012],[.170,.0],[.164,.004],[.102,.052],[.036,.088],[.0,.092]]),'iron',.15),cord=made(new T.CylinderGeometry(.004,.004,1.3,6).translate(0,.80,0),'iron',0)
 const glass=new T.MeshBasicMaterial({color:0xffffff}),bulb=new T.Mesh(new T.SphereGeometry(.034,18,12).scale(1,1.25,1).translate(0,.035,0),glass);g.add(shade,cord,bulb);g.name='lantern'
 shade.material=(shade.material as T.Material);shade.castShadow=cord.castShadow=false
 return {root:g,// `seen` is what falls on the cold glass from elsewhere: by day all of it, in the dark nothing.
  burn(on:number,seen=1){glass.color.setRGB(.30*seen+15*on,.29*seen+10.5*on,.27*seen+5.6*on)},dispose(){for(const m of [shade,cord,bulb])m.geometry.dispose();glass.dispose()}}
}

// The roads round the six rings of grass, with what drives on them, and who walks past behind the public. The lines are those of the map
// (OpenStreetMap contributors), in metres of the world, each cut off where a wood or a stand hides it.
//
//   const go=ways(s,'hickstead');return {...,step:q=>go(q)}
import {height,placeOf} from '../../estate'
import {strolls,traffic,type Fleet,type Path,type Road} from './passing'
import type {Stage} from './stage'

type Lanes=Road['lanes']
// On the right as most of Europe drives, or on the left. `n` cars each way.
const right=(n:number,speed:number,off=1.7):Lanes=>[{off,n,speed},{off:-off,back:true,n,speed}],left=(n:number,speed:number,off=1.7):Lanes=>[{off:-off,n,speed},{off,back:true,n,speed}]
const white=0xeceded,grey=0x8d9396,silver=0xb9bdbf,black=0x17191c,navy=0x1f2f4d,red=0x8c1f1c
const germans:Fleet=[['Wagon',30,[black,silver,grey,navy]],['Hatchback',26,[white,grey,black,red]],['SUV',20,[black,white,grey]],['Sedan',12,[black,silver]],['minivan',9,[white,grey]],['Bus',3,[0xd8342c]]]
const alberta:Fleet=[['Pickup',36,[white,black,0x5b1a18,silver,navy]],['SUV',34,[black,white,grey,0x3d4a3a]],['minivan',10,[silver,white]],['Sedan',12,[white,silver,black]],['Lorry',8,[white,0xd9dcdc]]]
const sussex:Fleet=[['Hatchback',30,[silver,white,navy,red,grey]],['SUV',26,[black,grey,white]],['Wagon',14,[navy,silver,black]],['minivan',16,[white,white,0x31475f]],['Lorry',14,[white,0x2c4a36,0xb7352b]]]
// Along the trade stands: a farm pickup, an old estate with a dog in it, the van of the caterer.
const showground:Fleet=[['Offroad',40,[0x3e4a3a,black,0xd9d6cc]],['Pickup',25,[white,0x3a4043]],['minivan',35,[white]]]
const swiss:Fleet=[['Hatchback',26,[white,grey,black,red]],['SUV',24,[black,grey,white]],['Wagon',22,[black,silver,navy]],['Sedan',8,[silver,black]],['Lorry',20,[white,0xd9dcdc,0xc9302c,0xe0b322]]]
const irish:Fleet=[['Hatchback',34,[silver,white,black,red,navy]],['SUV',24,[black,grey,white]],['Sedan',20,[black,silver,grey]],['minivan',12,[white]],['Bus',10,[0xe2b213,0x1f4b9c]]]

const places:Record<string,{roads:readonly Road[],walk:readonly Path[]}>={
 // Soerser Weg behind the far stand, the drive of the sports park beside the long one, and the brick path behind the seats.
 aachen:{roads:[
  {way:[[-339,-174],[-232,-160],[-112,-145],[-81,-140],[16,-128],[76,-120],[158,-111],[250,-102],[309,-93],[378,-79]],lanes:right(6,12),fleet:germans},
  {way:[[-94,202],[-94,98],[-95,-18],[-97,-130]],lanes:right(1,4,1.5),fleet:germans}],
  walk:[{way:[[-64,66],[-64,-40]],y:.02,n:9,wide:1.1},{way:[[67.5,92],[67.5,-38]],y:.02,n:10,wide:1.3}]},
 // Spruce Meadows Way under the hill, four lanes; the plaza of red paving before the clock.
 calgary:{roads:[{way:[[-210,269],[-212,225],[-212,153],[-215,-2],[-221,-258],[-222,-307]],lanes:[...right(6,17,1.8),...right(5,18,5.2)],fleet:alberta}],
  walk:[{way:[[62,-127.6],[20,-129.6],[-18,-127.6],[-38,-107.6],[-64,-73.6]],y:.03,n:16,wide:1.6}]},
 // Anglesea Road past the houses, Simmonscourt Road behind the far end.
 dublin:{roads:[
  {way:[[-90,150],[-65,141],[-44,135],[36,112],[58,99],[70,90],[93,73],[106,63],[123,42],[136,20],[146,4],[160,-12],[173,-19],[205,-28],[242,-44],[279,-67],[311,-86]],lanes:left(7,11),stops:[{at:285,red:24,every:66}],fleet:irish},
  {way:[[-226,-269],[-184,-239],[-127,-204],[-46,-153],[-4,-129],[22,-112],[67,-83],[102,-60],[130,-39],[157,-19]],lanes:left(5,10),stops:[{at:440,red:30,every:66,from:33}],fleet:irish}],walk:[]},
 // The gravel road between the parked cars and the trade stands, one way, at the pace of a walk; the A23 behind the arch.
 hickstead:{roads:[
  {way:[[-22,66],[-38,44.5],[-51.5,27],[-58.7,8.5],[-61.7,-11.5],[-65.7,-33.5],[-69.7,-55.5],[-71.8,-78],[-70.7,-100.5],[-64.5,-117],[-53.5,-127.5],[-35,-136.5],[-12.5,-140.7],[20,-141.7],[49,-140.2],[63.5,-134.5],[90,-109.5]],lanes:[{off:0,n:5,speed:3.4}],fleet:showground,dust:.4},
  {way:[[-571,173],[-244,170],[-74,169],[78,169],[143,177],[206,185],[344,197],[517,198]],lanes:[{off:-1.8,n:7,speed:28},{off:1.8,n:6,speed:25}],fleet:sussex},
  {way:[[517,210],[345,210],[226,207],[47,204],[-200,197],[-605,185]],lanes:[{off:-1.8,n:7,speed:28},{off:1.8,n:6,speed:25}],fleet:sussex}],
  walk:[{way:[[-54.2,28],[-61.6,8.5],[-64.4,-11.5],[-68.4,-33.5],[-72.2,-55.5]],y:.02,n:14,wide:.7}]},
 // Baron-Voght-Strasse on the right behind the wood, Jürgensallee behind the tent; the lane before the stand.
 hamburg:{roads:[
  {way:[[188,74],[186,65],[181,45],[177,32],[167,-4],[158,-38],[149,-68],[141,-98],[135,-120]],lanes:right(4,12),fleet:germans},
  {way:[[-164,-122],[-112,-120],[-24,-121],[23,-122],[62,-121],[103,-120],[135,-120]],lanes:right(3,8,1.5),fleet:germans}],
  walk:[{way:[[-63.4,-74],[-61.6,-50],[-60.2,-26],[-58.6,-2],[-57.6,14]],y:.03,n:14,wide:.7}]},
 // The motorway between the bank and the stadium, two carriageways, never empty; the street under the wood; who strolls along the top of the bank.
 stgallen:{roads:[
  {way:[[-406,-233],[-343,-224],[-266,-210],[-196,-194],[-125,-175],[-75,-160],[-7,-138],[59,-114],[124,-87],[185,-59],[239,-32],[300,2],[343,28]],lanes:[{off:1.8,n:7,speed:23},{off:-1.8,n:5,speed:28}],fleet:swiss},
  {way:[[390,45],[353,20],[316,-3],[275,-27],[234,-49],[188,-72],[155,-87],[106,-108],[62,-126],[23,-141],[-19,-155],[-63,-170],[-125,-188],[-180,-203],[-233,-215],[-301,-229],[-378,-242]],lanes:[{off:1.8,n:7,speed:23},{off:-1.8,n:5,speed:28}],fleet:swiss},
  {way:[[-290,178],[-238,158],[-182,132],[-119,105],[-41,99],[14,95],[68,92]],lanes:right(2,8,1.5),fleet:swiss}],
  walk:[{way:[[48.8,-65.9],[60.8,-49.9],[72.8,-33.9],[81,-20],[86.6,-8]],y:5.06,n:20,wide:1.0}]}
}
export function ways(s:Stage,name:keyof typeof places){
 const {roads,walk}=places[name]!,ground=(x:number,z:number)=>{const d=placeOf(name as string);return (d?height(d,x,z):0)+.08}
 strolls(s.sc,walk,{low:s.low,seed:s.site*7+3})
 const go=traffic(s.sc,roads,{low:s.low,ground,lit:s.night?'night':s.evening?'dusk':undefined,sun:s.sun,seed:s.site*11+5})
 return (q:Float32Array)=>go(q[0]/120)
}

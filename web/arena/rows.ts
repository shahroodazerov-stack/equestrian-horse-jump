// The lower rows of every stand but those of Athens, Aachen and Rome, built
// from the same parts as Aachen: real steps, shell seats, stairs with rails
// and ways out. venue.ts leaves its own rows out where owns() says so.
import {stops} from '../../content/circuit'
import type {Making} from '../tribunes'
import {bank,begin,flank,type Exit} from './parts'
import {roofed} from './places'
import {paint,type Finish,type Open} from './surfaces'

type Way={step:[Finish,number],wall?:[Finish,number],exits?:boolean,glass?:boolean}
// How the terrace is made: poured for good, bolted together for a week, or laid in stone.
const ways:Record<string,Way>={
 cast:{step:['precast',0xc6c2b8],wall:['concrete',0xc6c2b7],exits:true},
 brick:{step:['precast',0xbdb7ab],wall:['brick',0x9d5a45],exits:true},
 stone:{step:['stone',0xcfbd9b],wall:['stone',0xd9c7a4],exits:true},
 planks:{step:['timber',0xa8926f]},
 deck:{step:['zinc',0xaeb3b3]},
 // White boards on a frame of oak, as on a village green.
 white:{step:['timber',0xb9ab92],wall:['timber',0xf0ede4]}
}
const of:Record<string,string>={spruce:'planks',anglesea:'cast',iron:'brick',shaqab:'stone',canopy:'deck',canvas:'planks',timber:'planks'}
type Stop=(typeof stops)[number]
// Set by whole.ts once venue code leaves the lower rows to these stands.
export const takes={rows:false}
export function owns(stop:Pick<Stop,'scene'|'place'|'sides'>,side:number){
 const s=stop.sides?.[side];if(side===2||!stop.place||['hall','glass','athens'].includes(stop.scene)||s?.open)return false
 return !(s?.stand==='gradoni'||s?.stand==='markopoulo')
}
export function lowerRows(m:Making,open:Open=()=>1){
 const stop=stops[m.site],s=stop.sides?.[m.side],own=roofed[stop.place??'']?.[m.side],way=ways[own?.way??of[s?.stand??s?.roof??'']??'cast'],long=m.side%2===1,half=long?57.75:42
 const {k,end}=begin(m,own?.open?.(half)??open,m.site*31+m.side*7),step=paint(...way.step),wall=paint(...(way.wall??['timber',stop.trim]))
 // Where the board with the time stands in the middle of the far end, the rows leave it room.
 const runs:[number,number][]=long||stop.screen!==undefined?[[-half,half]]:[[-half,-10.5],[10.5,half]]
 runs.forEach(([x0,x1],i)=>{
  const blocks=Math.round((x1-x0)/10.5),at=blocks>8?[1,4,6,9]:blocks>4?[1,6]:[1],exits:Exit[]|undefined=way.exits?at.map((b,j)=>({x:x0+(b+.5)*10.5,w:2.5,from:5,to:9,name:'ABCDEFGH'[(m.side*3+j+i)%8]})):undefined
  bank(k,{x0,x1,y:1.59,z:-4,rows:14,up:.386,back:.84,blocks,full:own?.full??(m.night?.82:.74),seat:own?.paint??(()=>m.seat),step,wall,exits})
  if(runs.length>1)flank(k.b,i?x0:x1,i?-1:1,[[-3.25,2],[-3.7,2],[-15.4,7.5]],-15.6,wall)
 })
 return end()
}

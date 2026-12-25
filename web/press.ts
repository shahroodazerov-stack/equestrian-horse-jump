// Photographers in the lane between the rail and the stands. Each keeps a
// long lens on the horse from a fixed station.
import {cast,roster} from './crowd'
import {floorAt} from '../content/small'
import {pressPlaces} from './people/crowd-lane'

// Every place of the circuit has its own (people/crowd-lane.ts); without one there are eighteen.
const half=floorAt().half
export function photographers(cover?:(x:number,y:number,z:number)=>number,site?:number){
 if(site!==undefined){for(const [i,{x,z}] of pressPlaces(site).entries())roster.push({x,y:0,z,yaw:-Math.sign(x)*Math.PI/2,size:.95+.07*(i*.618%1),phase:1.7*i+site,shade:1-.62*(cover?.(x,1.3,z)??0),stand:true,who:cast.lens[(i+site)%3],follow:1.45});return}
 for(const side of [-1,1]){
  const places=side===1?[-33,-31.8,-12,-1,.43,1.64,17,30,31.45]:[-28,-26.5,-16,-.61,.61,14,24,25.5,34]
  for(const [index,z] of places.entries()){
   const i=index+(side===1?0:3),x=side*(half+2.61+.37*Math.sin(13*i))
   const loss=cover?.(x,1.3,z)??0
   roster.push({x,y:0,z,yaw:-side*Math.PI/2,size:.96+.05*Math.sin(i*5),phase:1.7*i,shade:1-.62*loss,stand:true,who:cast.lens[i%3],follow:1.45})
  }
 }
}

// Photographers in the lane between the rail and the stands. Each keeps a
// long lens on the horse from a fixed station.
import {cast,roster} from './crowd'
import {floorAt} from '../content/small'

export function photographers(cover?:(x:number,y:number,z:number)=>number,half=floorAt().half){
 for(const side of [-1,1]){
  const places=side===1?[-33,-31.8,-12,-1,.43,1.64,17,30,31.45]:[-28,-26.5,-16,-.61,.61,14,24,25.5,34]
  for(const [index,z] of places.entries()){
   const i=index+(side===1?0:3),x=side*(half+2.61+.37*Math.sin(13*i))
   const loss=cover?.(x,1.3,z)??0
   roster.push({x,y:0,z,yaw:-side*Math.PI/2,size:.96+.05*Math.sin(i*5),phase:1.7*i,shade:1-.62*loss,stand:true,who:cast.lens[i%3],follow:1.45})
  }
 }
}

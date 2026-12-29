// Which seats are sold, and how full a class is.
import {groundsAt} from '../content/circuit'
import type {Course} from '../content/courses'
import {placeOf} from './people/crowd-wardrobe'
import {rand} from './mesh'
import {reservation} from './seating'
type Event={key:number,fill:number,light:number}
const circuit:Record<string,Event>={
 cable:{key:1,fill:.93,light:.4},alpine:{key:2,fill:.90,light:.28},iron:{key:3,fill:.91,light:.24},villa:{key:4,fill:.86,light:.49},glass:{key:5,fill:.90,light:.32},
 harbour:{key:6,fill:.87,light:.54},crescent:{key:7,fill:.88,light:.43},hall:{key:8,fill:.95,light:.23},royal:{key:9,fill:.91,light:.36}
}

// Seats on offer. Who of these people comes to a class is decided by
// attendance() and people/crowd-parties.ts, so this is the stand on its best day.
// Draw a separate crowd per block so adding a gate or a box in one stand
// leaves the others untouched.
export function bookings(scene:string,side:number,bay:number,bays:number,rows:number){
 const event=circuit[scene]
 if(!event)return
 const key=event.key*131+side*31+bay
 const rng=rand(214903*key),wardrobe=rand(711409*key)
 const edge=Math.abs(2*bay+1-bays)/bays
 const fill=event.fill+.05-.20*edge**2+(rng()-.5)*.10-(side===0?.04:0)
 const places=reservation(rows,15,Math.round(rows*15*Math.min(.985,fill)),key)
 const shirt=()=>wardrobe()<event.light?1:wardrobe()<.56?0:2
 return {places,rng,shirt}
}

// The share of the public that comes: a full house for the Grand Prix of a
// great show, a few hundred friends and parents for a small class in the
// morning. It follows from the height of the fences, the hour and the place.
export function attendance(c?:Course){
 if(!c)return .8
 if(c.mode===2)return 1
 const site=c.circuit?.site??0,tall=Math.max(1,...c.g.filter(g=>g.k===1).map(g=>g.h)),place=placeOf(c)
 // The jump-off of a Grand Prix (content/jumpoff.ts calls it j) is ridden before the same people.
 const decides=/j$/.test(c.id),final=c.id.startsWith('bars')||groundsAt(site).some(l=>l[0].id===c.id.replace(/j$/,'').replace(/h\d+x?$/,''))&&(decides||tall>1.35)
 // The Grand Prix of dressage is a final as well, though nothing in it is high.
 const kind=final||c.mode===1?1:Math.min(1,.74+Math.max(0,tall-1)*.55),hour=c.circuit?.hour==='evening'||c.night?.07:0
 // In Shanghai they come after work: at noon two seats in three are empty (photograph 605 of May 2025). For the Grand Prix nobody stays away (930 and 897).
 return Math.max(.22,Math.min(1,(kind+hour)*place.draw*(hour||kind===1?1:place.noon??1)))
}

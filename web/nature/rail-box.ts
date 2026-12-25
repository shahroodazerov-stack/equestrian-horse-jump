import {floorOf} from '../../content/small'
import type {Course} from '../../content/courses'

// The rail of a ring as a box on the floor, in world metres: half its width, half its
// length, and how far its middle lies towards the gate. The large ring is 45, 60 and 0.
export type RailBox={half:number,long:number,mid:number}
export const large:RailBox={half:45,long:60,mid:0}
export function railBox(c?:Pick<Course,'id'|'circuit'|'home'>):RailBox{
 const f=floorOf(c)
 return {half:f.half+1,long:(f.north+f.south)/2+1,mid:(f.south-f.north)/2}
}

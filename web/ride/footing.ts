// A horse who has stumbled and looks for his feet, as the riding has him after a tick: `Shown` in sim/world/saves.h.
// The numbers of `State` in engine/horse/tree.h: where his trunk is, how it is turned, and the angle and speed of every joint.
export const stateWords=231
// seen: how much of him the picture shows, 0 to 1. fell: he could not save himself. yaw: how far his way has turned since the blow.
// floor: the ground under him, where the state begins at nought.
export type Footing={seen:number,fell:boolean,yaw:number,floor:number,state:Float32Array}
// After the tick with this number, and the one before if he was looking then too.
export type Footed={tick:number,now:Footing,was?:Footing,x:number,y:number,v:number,yaw:number}

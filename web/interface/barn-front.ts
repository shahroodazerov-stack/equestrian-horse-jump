// The first page stands in the barn: a horse looks over the door of his box to
// see who comes. The page is there at once with a still picture of the same
// view, and the living barn fades in over it when it is ready.
export type BarnFront={
 // Puts up the still picture and starts to build the living one behind it.
 // Safe to call again while it is open.
 open():void
 // One picture further. Call it from the frame of the page that is in front.
 frame(now:number,dt:number):void
 // Everything goes, at once. Safe to call when nothing is open.
 close():void
 // The living horse is on the page.
 readonly alive:boolean
 readonly on:boolean
}
// `still` keeps the photograph: nothing is built, nothing moves.
export function barnFront(still=false):BarnFront{
 void still
 return {open(){},frame(){},close(){},alive:false,on:false}
}

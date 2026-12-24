// Where the pair stands while plates lie on the picture: in the middle of the
// part that they leave free, beside them or above them, and small enough to fit.
// In metres: from muzzle to tail and from hoof to helmet, with some air.
export const pair={long:3.7,high:3.2}
export type Window={w:number,h:number}
// The right edge and the upper edge of a plate that stands lower left.
export type Plate={r:number,t:number}
// x and y as a share of the window, span the metres from its upper to its lower edge.
export type Free={x:number,y:number,span:number}
export function free(win:Window,plate?:Plate):Free{
 if(!plate)return {x:.5,y:.5,span:3.9}
 const fit=(w:number,h:number)=>Math.min(w/pair.long,h/pair.high),side=fit(win.w-plate.r,win.h),over=fit(win.w,plate.t)
 const span=win.h/Math.min(win.h/3.9,Math.max(side,over))
 return side>=over?{x:(plate.r+win.w)/2/win.w,y:.5,span}:{x:.5,y:plate.t/2/win.h,span}
}

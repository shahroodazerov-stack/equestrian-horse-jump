// One row for each picture of the menus. The words are explained at Row in menu-page.ts.
// Every arena has its landmark at the far end. The lens points a little to the right of
// it, so that it stands left of horse and rider and clear of them.
// On this course he comes towards such a lens at fences 4 and 5 only. The places take turns
// with fence, moment and distance, or all pictures are one picture with another backdrop.
const at=site=>site>9?site+90:site
const turns=[{fence:4,off:-.08,back:6.4},{fence:5,off:.02,back:6.8},{fence:4,off:-.17,back:6},{fence:5,off:-.1,back:6.2}]
// What a place needs of its own.
const looks={
 1:{evening:true},          // at noon the sky is white where the letters stand
 4:turns[0],5:turns[0],25:turns[0]
}
export const rows=Array.from({length:32},(_,i)=>({name:String(i),site:at(i),mount:i%3,look:25,...turns[i%4],...looks[i]}))

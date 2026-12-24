// One row for each picture of the menus. The words are explained at Row in menu-page.ts.
// Every arena has its landmark at the far end. The lens points a little to the right of
// it, so that it stands left of horse and rider and clear of them.
const at=site=>site>9?site+90:site
const looks={}
export const rows=Array.from({length:32},(_,i)=>({name:String(i),site:at(i),mount:i%3,look:25,back:6.4,...looks[i]}))

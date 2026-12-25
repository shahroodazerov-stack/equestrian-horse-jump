// One horse as the picture of a page: it looks over the door of its box, from edge to
// edge. A photograph stands there at once, and the living horse comes over it as on the
// first page. Where nothing is alive the photograph stays.
import type {Stall} from '../yard/pages/stalls'
import {wornBy} from '../yard/record'
import {front} from '../yard/pages/stalls'
import type {Kept} from '../yard/record'
import {ui} from '../ui'
// The barn of the first page comes here by itself, so that no page of the career has to
// load it: web/interface/barn-front.ts.
export const door:{met?:Stall,barn?:{open():void,frame(now:number,dt:number):void}}={}
// The six as they come have a photograph each. Another coat gets the nearest of them until
// the living horse is there.
const near:Record<string,number>={darkbay:0,bright:0,dappledbay:0,bayroan:0,skewbald:0,black:1,blueroan:1,piebald:1,chestnut:2,liver:2,flaxen:2,redroan:2,painted:2,dapple:3,steel:3,fleabitten:3,white:3,blue:3,buckskin:4,palomino:4,dun:4,cremello:4,seal:5}
const still=(h:Kept)=>near[wornBy(h,front.at).coat]??h.look
export const doorOf=(h:Kept)=>`<img class="ground" alt="" src="./stable/door-${still(h)}.webp">`
let rest=0
// The horse itself comes when the cursor has stood on it for a moment: nobody builds a box
// for one that is passed over.
export function knock(h:Kept,seed:number,wait=0){
 const box=ui.querySelector<HTMLElement>('.atdoor');if(!box)return
 const img=box.querySelector<HTMLImageElement>('.ground'),src=`./stable/door-${still(h)}.webp`
 if(img&&img.getAttribute('src')!==src){const next=new Image();next.onload=()=>{if(img.isConnected&&box.dataset.horse===src)img.src=src};next.src=src}
 box.dataset.horse=src;box.classList.toggle('waits',!!wait)
 clearTimeout(rest);const come=()=>{if(!box.isConnected)return;box.classList.remove('waits');door.met={horse:h,seed};door.barn?.open()}
 if(wait)rest=window.setTimeout(come,wait);else come()
}
export const doorFrame=(now:number,dt:number)=>{if(ui.querySelector('.atdoor'))door.barn?.frame(now,dt)}

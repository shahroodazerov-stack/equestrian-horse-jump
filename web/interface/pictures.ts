import {hours} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {conditionsOf,everFalls} from '../light/conditions'
// Where the horse stands in the pictures of the places, as a share of their
// width. A page takes the left of the window, so each picture is cut to what is
// left with the horse in the middle: --hx in web/style.css.
const at=.7
// These are still to be taken again. In them the pair stands wherever it stood, and they are half as wide.
const old:Record<string,number>={0:.72,2:.33,3:.33,4:.32,6:.33,7:.3,8:.28,9:.64,10:.38,11:.36,12:.38,13:.64,14:.34,15:.36,16:.36,17:.68,18:.64,19:.62,20:.66,22:.64,23:.65,24:.36,25:.6,26:.62,27:.38,28:.66,29:.62,30:.62,31:.35,
 night:.7,champions:.5,dressage:.5,'land-alps':.5,'land-autumn':.46,'land-blossom':.45,'land-bluegrass':.5,'land-heather':.5,'land-jungle':.42,'land-lavender':.46,'land-shore':.5}
const others:Record<string,number>={...old,'../home-wide':.64}
// Taken 2560 by 1080 with the pair in the right half. They need no closer look on the page that turns
// from place to place.
export const isWide=(name:string)=>/^(?:\d+|night|champions|dressage|land-\w+)$/.test(name)&&!(name in old)
export const horseAt=(name:string)=>others[name]??(isWide(name)?at:.5)
// Where the pair stands in a picture that was taken after the finish.
const paired=.74
// A picture that came with the game has somebody else in the saddle. Behind the evening of a
// win, an arrival or a farewell only the side of it is shown on which he is not: the stand,
// the trees and the sky, drawn larger. Pictures of the player's own are shown as they are.
export function ownGround(src:string,x=.5){
 const name=/^\.\/venues\/(?!gate-)(.+)\.webp$/.exec(src)?.[1];if(!name)return `class="ground" style="--hx:${x}"`
 const him=horseAt(name),left=him>.5,wide=(left?him:1-him)-aside,side=left?0:1
 return `class="ground" style="--hx:${side};transform-origin:${side*100}% 38%;scale:${(1/wide).toFixed(2)}"`
}
// Half the width of a horse seen from the side, with his tail.
const aside=.17
// A page with a column at the left moves the picture on until the horse stands right
// of it. What comes in behind it at the left lies under the shade: the same picture
// once more, mirrored, so that no edge shows. It goes into black before a second horse
// could be seen in it.
// Every place has one photograph, and it was taken in one weather. The page of a ride in the rain, in
// the evening or under floodlights shows the same one as it would have come out then. Doha was
// taken at night, and Athens has a second one for it.
// Half of the places were photographed in the last light already (tools/shoot/menu-rows.mjs).
export const lateAlready:readonly number[]=[3,6,9,11,13,15,18,19,20,22,23,24,26,27,28,30,31]
export function airOf(c:Course){
 const q=c.circuit;if(everFalls(conditionsOf(c)))return 'rainy'
 if(!q||!hours(q.site).includes('day'))return ''
 return q.floodlights?q.site?'floodlit':'':q.hour==='evening'&&!(lateAlready.includes(q.site)&&isWide(String(q.site)))?'late':''
}
export function groundOf(name:string,to=0,own?:string){
 if(own)return `<img ${ownGround(own,paired)} alt="" src="${own}">`
 const src=`./venues/${name}.webp`,x=horseAt(name),by=Math.max(0,Math.min(.34,to-x))
 return by<.03?`<img class="ground" alt="" style="--hx:${x}" src="${src}">`:`<img class="ground" alt="" style="--hx:${x};translate:${(by*100).toFixed(1)}% 0" src="${src}"><img class="ground" alt="" aria-hidden="true" style="--hx:${1-x};--by:${(by*100).toFixed(1)}%;translate:${(by*100-100+.05).toFixed(2)}% 0;transform:scaleX(-1)" src="${src}">`
}

// What horse and rider wear for work at home. Nobody schools in a show coat and white breeches: at
// home there is a light jacket closed up to the chin, dark breeches, a plain cloth under the saddle, no
// plaits, no flag and no number. All of it keeps the colours of the pair, only quieter. Red coats
// and gold cords are for the shows.
import {Color} from 'three'
import type {Horse,Rider} from '../../content/wardrobe'
import type {Cut} from './home-jacket'

// near: his face will fill the picture, however plain the rest of him is drawn.
export type Dressed=Rider&{work?:boolean,near?:boolean}
const mixed=(a:string,b:string,by:number)=>'#'+new Color(a).lerp(new Color(b),by).getHexString()
const bright=(h:string)=>{const c=new Color(h);return .2126*c.r+.7152*c.g+.0722*c.b}
export function workHorse(h:Horse):Horse{
 const cloth=mixed(h.pad,'#80827e',bright(h.pad)>.45?.15:.42)
 return {...h,pad:cloth,binding:mixed(cloth,'#1c1d20',.5),cord:cloth,quilt:'diamond',mane:h.mane==='plaited'?'pulled':h.mane,bonnet:'none',browband:h.browband==='crystal'?'plain':h.browband,boots:h.boots==='open'?'closed':h.boots}
}
// Three jackets, one for each body: a softshell in slate grey with sides in the colour of the pair, a
// quilted vest in that colour over a grey jersey, and a knitted jumper with a short zip.
const cuts:readonly Cut[]=[0,1,2,2,1,0]
export function workRider(r:Rider,who=0):Rider&{side:string,cut:Cut}{
 const own=bright(r.jacket)>.3?mixed(r.jacket,'#3a3d42',.75):r.jacket,cut=cuts[who]??0
 const [jacket,side]=cut===0?[mixed('#4a5058',own,.07),mixed(own,'#17181b',.25)]:cut===1?[mixed('#474a4f',own,.05),mixed(own,'#1b1c20',.40)]:[mixed(own,'#70726f',.30),mixed(own,'#17181b',.45)]
 return {...r,cut,side,jacket,gloves:bright(r.gloves)>.25?'#232427':r.gloves,breeches:bright(r.breeches)>.18?mixed('#2b2f35',own,.05):r.breeches,piping:'none',legwear:r.legwear==='tops'?'plain':r.legwear}
}

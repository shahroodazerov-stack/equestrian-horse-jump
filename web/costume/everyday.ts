// What horse and rider wear for work at home. Nobody schools in a show coat and white breeches: at
// home there is a light jacket over a polo shirt, dark breeches, a plain cloth under the saddle, no
// plaits, no flag and no number. All of it keeps the colours of the pair, only quieter. Red coats
// and gold cords are for the shows.
import {Color} from 'three'
import type {Horse,Rider} from '../../content/wardrobe'

export type Dressed=Rider&{work?:boolean}
const mixed=(a:string,b:string,by:number)=>'#'+new Color(a).lerp(new Color(b),by).getHexString()
const bright=(h:string)=>{const c=new Color(h);return .2126*c.r+.7152*c.g+.0722*c.b}
export function workHorse(h:Horse):Horse{
 const cloth=mixed(h.pad,'#80827e',bright(h.pad)>.45?.15:.42)
 return {...h,pad:cloth,binding:mixed(cloth,'#1c1d20',.5),cord:cloth,quilt:'diamond',mane:h.mane==='plaited'?'pulled':h.mane,bonnet:'none',browband:h.browband==='crystal'?'plain':h.browband,boots:h.boots==='open'?'closed':h.boots}
}
// Slate grey with a breath of the colour of the pair; the colour itself is on the sides, hem and cuffs.
export function workRider(r:Rider):Rider&{shirt:string,side:string}{
 const own=bright(r.jacket)>.3?mixed(r.jacket,'#3a3d42',.75):r.jacket
 return {...r,gloves:bright(r.gloves)>.25?'#232427':r.gloves,jacket:mixed('#4a5058',own,.07),side:mixed(own,'#17181b',.25),shirt:mixed('#d3d2cd',own,.07),breeches:bright(r.breeches)>.18?mixed('#2b2f35',own,.05):r.breeches,piping:'none',legwear:r.legwear==='tops'?'plain':r.legwear}
}

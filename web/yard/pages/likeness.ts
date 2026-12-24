// A photograph of a horse that has none of its own: another one of the same coat
// and with the same white on the face, taken in the same barn. Where that would
// not be true there is no picture. Only for horses that are grown.
import {coatOf} from '../genes'
import type {Life} from '../life'
const three=new Set(['bright','darkbay','dappledbay','seal','chestnut','liver','flaxen','black','steel','dapple']),pale=new Set(['fleabitten','white','cremello'])
export function pictureOf(genes:string,face:string,years:number):string{
 const coat=coatOf(genes,years),of=face==='none'||face==='snip'||pale.has(coat)?'none':face==='star'||face==='both'?'star':'blaze'
 return years<3||of!=='none'&&!three.has(coat)?'':`<img alt="" src="./stable/coat-${coat}-${of}.webp">`
}
export const likeness=(l:Pick<Life,'genes'|'face'|'born'>,at:number)=>{const p=pictureOf(l.genes,l.face,(at-l.born)/52);return p?`<figure class="print">${p}</figure>`:''}

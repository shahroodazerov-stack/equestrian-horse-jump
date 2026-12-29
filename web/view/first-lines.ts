import type * as T from 'three'
// A table of numbers that goes to the card in every picture, one line for each figure. It has room for the fullest ring there
// is, and mostly a tenth of it stands in the picture. So only the first lines go, as far as anybody uses them.
// The first time all of it goes, because then the card makes room. Without a number all of it goes as well.
export function byRows(t:T.DataTexture){
 const of=t.image,all=of.height;let there=false
 t.onUpdate=()=>{there=true;of.height=all}
 return (rows=all)=>{of.height=there?Math.min(all,Math.max(1,rows)):all;t.needsUpdate=true}
}

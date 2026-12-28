// THE FIRST ROWS OF A LIST, IN ONE CALL. three sends ranges of a picture one row at a time, and the roots of the grass are some
// fifty rows in every picture of the ride: fifty calls. Once the card has set aside the whole of it, three sends as many rows
// as the picture says it is high, all at once. Before that, and after the card was lost, it is as high as it really is.
import type * as T from 'three'
export function firstRows(r:{properties:{get(t:object):unknown}},t:T.DataTexture,rows:number,all:number){
 const image=t.image as {height:number},there=(r.properties.get(t) as {__webglInit?:boolean}).__webglInit&&!!(r.properties.get(t.source) as {__version?:number}).__version
 image.height=there?Math.max(1,Math.min(rows,all)):all;t.clearUpdateRanges();t.needsUpdate=true
}

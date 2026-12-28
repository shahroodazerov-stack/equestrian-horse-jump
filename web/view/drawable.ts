// A picture from a file, ready to be drawn. img.decode() has said no a few times while a large ring was loaded, for a
// file that is whole and that it takes the next time. (Probably the browser had no room set aside for one more unpacked picture. It
// could not be brought about on purpose.) A picture that has come can be drawn all the same: it is unpacked then. Only one
// that did not come is a failure, and it is named.
export async function drawable<I extends HTMLImageElement>(img:I):Promise<I>{
 try{await img.decode()}catch(e){if(!img.complete||!img.naturalWidth)throw Error('No picture '+img.src,{cause:e})}
 return img
}

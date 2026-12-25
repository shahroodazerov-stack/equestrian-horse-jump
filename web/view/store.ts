// NO QUESTIONS TO THE CARD. Before three hands on a part of a picture it asks how the last one
// was laid out, and puts that back afterwards. The answer comes from the process that talks to
// the driver, and only when it has worked off everything it was given before: the script stands
// still for that long, several times in each picture. But only this page ever sets these values,
// so they are remembered here and nobody has to be asked.
const names=['UNPACK_ROW_LENGTH','UNPACK_IMAGE_HEIGHT','UNPACK_SKIP_PIXELS','UNPACK_SKIP_ROWS','UNPACK_SKIP_IMAGES'] as const
type Store=Pick<WebGL2RenderingContext,'getParameter'|'pixelStorei'|typeof names[number]>
export function remembered(gl:Store,canvas?:EventTarget){
 const ask=gl.getParameter.bind(gl),set=gl.pixelStorei.bind(gl),kept=new Map<number,number>()
 // As a new context has them, also the one after a loss.
 const start=()=>{for(const n of names)kept.set(gl[n],0)}
 for(const n of names)kept.set(gl[n],Number(ask(gl[n]))||0)
 gl.pixelStorei=(name,value)=>{set(name,value);if(kept.has(name))kept.set(name,Number(value))}
 gl.getParameter=name=>kept.get(name)??ask(name)
 canvas?.addEventListener('webglcontextrestored',start,true)
}

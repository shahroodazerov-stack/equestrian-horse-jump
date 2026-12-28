// Models from outside. tools/assets/bring.mjs writes models.json when it brings one in.
import {existsSync,readFileSync} from 'node:fs'
const book=new URL('models.json',import.meta.url),all=existsSync(book)?JSON.parse(readFileSync(book,'utf8')):{}
export default id=>{
 const who=/^models\/(.+)\.glb$/.exec(id)?.[1];if(!who||!all[who])return
 const {by,from,licence}=all[who];return {author:by,source:from,rights:licence,modification:'Fewer triangles in three shapes, smaller pictures compressed for the card, scaled, by tools/assets/bring.mjs'}
}

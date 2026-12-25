// The sound packs name their recordings, and tools/sound/sources.json says who made them.
import {readFileSync} from 'node:fs'
const packs=['rail','hooves','crowd','stand','horse','moments','menu','nature','world','sights','flight'],takes=JSON.parse(readFileSync(new URL('../sound/sources.json',import.meta.url),'utf8')),cc0='CC0 1.0'
export default id=>{
 const name=id.replace(/^sound\//,'').replace(/\.\w+$/,'')
 if(!id.startsWith('sound/')||!packs.includes(name))return
 const from=JSON.parse(readFileSync(new URL(`../../public/sound/${name}.json`,import.meta.url),'utf8')).from.map(i=>takes[i])
 return {author:[...new Set(from.map(t=>t.author))].join(', '),source:from.map(t=>t.page).join(' '),rights:from.every(t=>t.licence===cc0)?cc0:from.filter(t=>t.licence!==cc0).map(t=>`${t.licence}, "${t.title}" by ${t.author}, modified`).join('. ')+'. The rest '+cc0,
  modification:'Cut, filtered and layered by tools/sound/build.py'}
}

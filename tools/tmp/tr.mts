import {rotterdam} from '../../web/arena/rotterdam'
const p=(rotterdam as any).land.plants as {x:number,z:number,h:number,name:string}[]
console.log(p.length,p.filter(t=>t.x>25&&t.x<80&&t.z>25&&t.z<70).map(t=>[t.name,t.x.toFixed(1),t.z.toFixed(1),t.h.toFixed(1)].join(' ')).join('\n'))

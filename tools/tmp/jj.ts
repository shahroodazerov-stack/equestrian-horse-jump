import {coursesAt} from '../../content/circuit'
import {cut} from '../../content/jumpoff'
import {raised} from '../../content/classes'
import {skills} from '../riding/players'
import {round} from '../riding/round'
const c=coursesAt(+process.argv[3]||4)[+process.argv[2]||0],j=cut(c)
console.log(c.id,j.len|0,j.limit,j.g.map(g=>g.num+(g.part?'abc'[g.part-1]:'')).join(' '))
for(const seed of [1,2,3,4]){const q:any=round(raised(j,110),skills.near,{seed});console.log(seed,JSON.stringify({...q,path:undefined,log:undefined}).slice(0,500))}

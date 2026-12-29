import {coursesAt} from '../../content/circuit'
import {lorries} from '../../web/arena/real/lots'
const c=coursesAt(+process.argv[2])[+(process.argv[3]??0)],l=lorries[+process.argv[2]]
for(const g of c.g)console.log(g.n,g.part??'',g.k,g.p.map(v=>+v.toFixed(1)).join(','),'yaw',g.a?.toFixed(2)??JSON.stringify(g).slice(0,140),l[(g.n-1)%l.length]?.wing)

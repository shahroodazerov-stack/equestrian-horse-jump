import {coursesAt,stops,visit} from '../../content/circuit'
import plans from '../../content/jumpoffs.json'
import {build} from '../../content/jumpoff'
for(const s of [11,12])for(const c0 of coursesAt(s)){const k=(plans as Record<string,number[]>)[c0.id];if(!k)continue;const c=visit(c0,s,0,stops[s].sand);console.log(c0.id,!!build(c0,k),!!build(c,k))}

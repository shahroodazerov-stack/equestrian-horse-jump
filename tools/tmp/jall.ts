import {coursesAt,stops,visit} from '../../content/circuit'
import plans from '../../content/jumpoffs.json'
import {build} from '../../content/jumpoff'
let n=0;for(const [s,stop] of stops.entries())for(const c0 of coursesAt(s)){const k=(plans as Record<string,number[]>)[c0.id];if(!k)continue;n++;const c=visit(c0,s,0,stop.sand);if(!build(c0,k)&&!build(c,k))console.log('none',c0.id,s,k)}
console.log(n)

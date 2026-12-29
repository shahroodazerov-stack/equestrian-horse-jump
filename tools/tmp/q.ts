import {courseAt,visit} from '../../content/circuit'
import {floorOf} from '../../content/small'
const c=visit(courseAt(4,'masters304')!,4,1,true),f=floorOf(c);console.log(f.half,f.north,f.south,c.g.map(g=>g.p.map(v=>v.toFixed(1)).join(',')).join(' '))

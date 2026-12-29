import {coursesAt,visit,stops} from '../../content/circuit'
import {islandsOf} from '../../web/arena/real/islands'
const site=+process.argv[2]
for(const own of coursesAt(site)){const c=visit(own,site,0,!!stops[site].sand,false,false),t=Date.now(),i=islandsOf(c);console.log(c.id,c.g.filter(g=>g.k).length,'islands',i.length,'plants',i.reduce((a,o)=>a+o.foot.plants.length,0),Date.now()-t,'ms',i.map(o=>[Math.round(o.x),Math.round(o.z)].join(',')).join(' '))}

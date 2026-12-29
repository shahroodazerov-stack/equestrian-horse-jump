import {coursesAt,stops,visit} from '../../content/circuit'
import {bedsOf} from '../../web/sound/air'
import {placeOf} from '../../web/sound/place'
for(const s of [4,11,12,13]){const c=visit(coursesAt(s)[0],s,0,stops[s].sand);console.log(s,c.id,c.night,placeOf(c))}

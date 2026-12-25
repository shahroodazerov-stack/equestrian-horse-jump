// The way of a dressage test on the sand. Somebody new knows neither the letters nor the figures,
// and the plan in the corner is too small to steer by. So in his first three tests the way of this
// movement lies in front of him, with that of the next one behind it. Whoever rides without marks
// does not see it.
import type {P} from '../../content/courses'
import {app} from '../app/state'
import type {Run} from '../run'
import {aidsOf} from './aids'
import {ahead} from './way-ahead'
const enough=3
let asked:Run|undefined,lies=false
export function testLine(run:Run):{path:P[],j:number}|undefined{
 const j=run.judge;if(!j||run.replaying||j.done)return
 // Asked once for each ride, because the picture asks sixty times a second.
 if(asked!==run){asked=run;lies=app.disk.rides.filter(r=>r.c.mode===1&&r.result.status===1).length<enough}
 if(!lies||!app.cfg.cues||app.cfg.help>1||!aidsOf(app.cfg).marks)return
 const path=ahead(j);return path.length>1?{path,j:Math.min(j.j,path.length-1)}:undefined
}

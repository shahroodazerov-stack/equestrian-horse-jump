// The riding school: no round, but every change of pace and both hands. From the halt
// through walk and trot into the canter, a circle to the right, a change of lead, a circle
// to the left, down to the halt from the canter, a rein-back, and off again. No fence is
// asked for. rider=paces of quick.mjs and "rider":"paces" of clay.ts ride it.
import {schooling} from '../../content/courses'
import {packAssists,presets} from '../../content/ride-events'
import {empty} from '../../web/sim'
import type {Run} from '../../web/run'
const lesson:[number,number,number,number][]=[ // from second, bend, buttons once, buttons all the time
 [0,0,0,0],[.5,0,1,0],[3,0,1,0],[6,0,1,0],[8,.55,0,0],[11,0,0,0],[12,0,16,0],[13,-.55,0,0],[16,0,0,0],[17,0,4,0],[22,0,0,64],[25,0,0,0],[26,0,1,0],[27,0,1,0],[28,0,1,0],[31,0,2,0],[34,0,2,0],[37,0,2,0],[39,0,0,0]
]
export const help=packAssists(presets.expert)
export const place=()=>({...schooling,spawn:[-30,-52] as [number,number],yaw:0,limit:999,g:[schooling.g[0],schooling.g[schooling.g.length-1]]})
export function teach(r:Run){
 for(let i=0;i<120*39&&!r.finished;i++){const t=i/120,k=lesson.findLastIndex(q=>q[0]<=t),q=lesson[k],m=empty();m[0]=q[1];m[1]=.25;m[5]=(Math.abs(t-q[0])<.004?q[2]:0)+q[3];m[6]=help;r.step(m)}
 return structuredClone(r.finish(r.finished?0:6))
}

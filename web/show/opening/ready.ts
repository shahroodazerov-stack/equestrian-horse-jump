// The bell has rung and the reins are yours. Until he moves off, the rider takes them up, sits
// up and looks for the first fence. Whoever rides at once gets the end of it at once: the hands
// are never seen to jump. The ride knows nothing of it.
import {Vector3} from 'three'
import {app} from '../../app/state'
import {lasts,moment} from '../../people/ride-moments'
import {onVenue} from '../../venue/parts'
let t=Infinity,was=0
const at=new Vector3()
export function gathers(){
 const g=app.course.g.find(g=>g.k&&!g.alt);if(!g||app.cfg.reduced)return
 at.set(g.p[0],g.h,-g.p[1]);t=0;was=performance.now()
}
onVenue('the reins before the start',()=>({update(s){
 if(t===Infinity)return
 const now=performance.now(),dt=Math.min(.1,(now-was)/1000);was=now
 if(app.screen==='riding')t+=dt*(s[4]>.4||s[25]>=0?4:1)
 if(app.opening||app.screen!=='riding'&&app.screen!=='pause'||t>=lasts.ready){t=Infinity;moment(app.view.actor);return}
 moment(app.view.actor,'ready',t,{at})
}}))

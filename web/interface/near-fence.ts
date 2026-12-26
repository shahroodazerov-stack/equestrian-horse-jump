// The last three strides before a fence and the jump belong to the horse. Score, plan, standings and
// the plate of the fence step back until he has landed, and then they are there with what the jump was
// worth. Only the beat of the legs stays, with no plate behind it and right over the helmet, so that
// whoever looks at it sees the ears and the top rail as well.
import {Vector3,type PerspectiveCamera} from 'three'
import {St} from '../../content/ride-events'
import {app} from '../app/state'
import {clip} from '../mesh'
import {el} from '../ui'
import './near-fence.css'
const from=3.2,helmet=2.66 // strides, and metres over the ground in a canter
const head=new Vector3()
// In the air, or close enough to it. A test and a lesson before the first fence keep their words.
export const near=(s:ArrayLike<number>)=>s[19]>=0||s[St.Left]>=0&&s[St.Left]<=from&&s[6]>=2
export function nearFence(eye:PerspectiveCamera){
 const box=el('hud');if(!box)return
 const run=app.run,s=run.s,on=app.screen==='riding'&&!run.replaying&&!run.judge&&!s[29]&&near(s);box.classList.toggle('near',on)
 const beat=el('beat');if(!on||!beat||beat.hidden)return
 // A camera that does not see the rider has the beat in the middle, a third down.
 head.set(s[1],s[33]+helmet,-s[2]).applyMatrix4(eye.matrixWorldInverse);const seen=head.z<-1.5;head.applyMatrix4(eye.projectionMatrix)
 const h=innerHeight,x=seen?clip(head.x*.5+.5,.2,.8)*innerWidth:innerWidth/2,y=seen?clip((.5-head.y*.5)*h,h*.09,h*.42):h*.33
 const at=beat.parentElement!.getBoundingClientRect()
 beat.style.setProperty('--x',(x-at.left-at.width/2).toFixed(1)+'px');beat.style.setProperty('--y',(y-at.top-beat.offsetTop-beat.offsetHeight).toFixed(1)+'px')
}

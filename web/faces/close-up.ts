// Faces for the moments in which a lens is on nothing else. Each is a function of the seconds
// since the first picture and gives the values of ride-face.ts. Nothing is remembered, so
// a film, a replay and a step back agree.
import {dice} from '../../content/people'
import {bell} from '../horse/reactions'
import {clip} from '../mesh'
import {blank,followed,type Face} from '../people/ride-face'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)},{sin,max,PI}=Math
// What is his alone: which side goes first, how much he shows, and when he blinks.
export const natureOf=(name:string)=>{const r=dice('close-up',name);return {left:r()<.5,much:.8+.4*r(),beat:r()*6.28,early:.12*(r()-.5)}}
const blink=(t:number,at:number)=>t>at&&t<at+.24?sin(PI*(t-at)/.24)**.7:0
// A face at rest is not a photograph.
function alive(f:Face,t:number,beat:number){
 const stir=(a:number,b:number)=>.5*sin(a*t+beat)+.5*sin(b*t+2.1*beat)
 f.browDownL+=.05+.03*stir(.83,1.31);f.browDownR+=.05+.03*stir(.71,1.13);f.press+=.05+.03*stir(.59,.97);f.cheekL+=.04+.03*stir(.47,.9);f.cheekR+=.04+.03*stir(.53,.8)
 f.gaze+=.010*sin(3.1*t+beat)*sin(1.27*t+1);f.heat=.40
}
// Before the jump-off. The eyes are on the reins, a breath goes out, then the look comes up past the
// lens and stays there until the cut at three seconds. It is up at 1.9.
export function closeUp(t:number,name:string):Face{
 const f=blank(),n=natureOf(name),lead=n.left?1:.72,other=n.left?.72:1;alive(f,t,n.beat)
 const up=smooth((t-1.50-n.early)/.40),down=1-up,breath=bell(t-.62,.30,.22,.55),set=smooth((t-1.95)/.7)
 // The lids go with the eyes, and the head follows them a little later.
 f.raise-=.40*down;f.close+=.20*down;f.nod-=.16*(1-smooth((t-1.56-n.early)/.62));f.turn+=.05*lead*(1-up)
 f.gaze+=.10*(n.left?1:-1)*down+.05*(n.left?-1:1)*up
 f.jaw+=.09*breath;f.blow+=.30*breath;f.browIn+=.14*n.much*breath;f.press*=1-.8*breath
 // Then nothing friendly: the brows a little down, the lids narrow, the jaw closed.
 f.browDownL+=.24*n.much*lead*set;f.browDownR+=.24*n.much*other*set;f.cheekL+=.15*n.much*lead*set;f.cheekR+=.15*n.much*other*set;f.press+=.26*n.much*set
 // One blink on the way up, as everybody has it when the eyes go far.
 f.close=max(f.close,blink(t,1.50+n.early));f.blinks=false
 return f
}
// The winner during the hymn: eyes on the flags, a swallow, and near the end a small smile that he
// can't help. long: how many seconds the picture stands.
export function hymnFace(t:number,name:string,long=5.6):Face{
 const f=blank(),n=natureOf(name),lead=n.left?1:.84,other=n.left?.84:1;alive(f,t,n.beat)
 // Proud and soft from the first note: brows that are up and not down, lips that rest, the corners a little lifted.
 // With the brows of a round and closed lips the winner looked as if somebody else had won.
 f.browDownL*=.2;f.browDownR*=.2;f.press*=.25;f.browOut+=.16;f.browIn+=.14;f.cheekL+=.10;f.cheekR+=.10;f.smileL+=.15*lead;f.smileR+=.15*other
 const gulp=bell(t-.34*long,.16,.10,.34),late=smooth((t-.60*long)/(.24*long)),wet=smooth((t-.42*long)/(.3*long)),spill=n.much>1.08?smooth((t-.72*long)/(.42*long)):0
 // The head goes up to the flags and the eyes go only the rest of the way. With the eyes alone it was all white below them.
 f.raise+=.165+.010*sin(.9*t+n.beat);f.nod+=.10+.008*sin(.7*t+n.beat);f.gaze+=.03*sin(.45*t+n.beat)
 // Swallowing: the lips close, the chin comes up a little and sinks again.
 f.press+=.20*gulp;f.jaw+=.02*gulp;f.down+=.10*gulp;f.nod+=.022*gulp
 f.browIn+=.16*n.much*wet;f.browOut+=.05*wet
 // The eyes fill while the anthem plays. Who shows more than others lets one drop run, on the right
 // cheek, where the lens is (stage.ts). The lip gives a little.
 f.tears=(wet*(.75+.25*n.much)+spill);f.press+=.05*wet*sin(9.3*t)*sin(2.1*t+n.beat);f.cheekL+=.10*wet;f.cheekR+=.10*wet
 f.cheekL+=.46*n.much*lead*late;f.cheekR+=.46*n.much*other*late;f.smileL+=.40*n.much*lead*late;f.smileR+=.40*n.much*other*late;f.grin+=.14*n.much*late
 f.close=max(f.close,blink(t,.14*long),blink(t,.34*long+.30),blink(t,.63*long));f.blinks=false
 return followed(f)
}

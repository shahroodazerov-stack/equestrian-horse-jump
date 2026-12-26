// What a rider's face does in the prize-giving. Nothing is ridden there any more, so ride-face.ts
// has nothing to go by, and until now everybody stood in the line as if waiting for a bus.
// t counts from the first picture of the ceremony, own from the moment this rider's name falls or the
// lens is on nobody else, and is below zero before that. A pure function, like close-up.ts.
//
//  first    it has come out long ago and will not go away: eyes, cheeks, teeth.
//  second   glad and a little rueful. One corner of the mouth first, the lips part late.
//  third    warm and honest, nearly as wide as the winner's: a third place feels like a win.
//  others   polite and proud, lips closed. The eyes are often at the horse's ears.
import {clip} from '../mesh'
import {bell} from '../horse/reactions'
import {blank,followed,wells,type Face} from '../people/ride-face'
import {natureOf} from './close-up'
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)},{sin,max}=Math
// Smile, teeth, eyes and brows while the eyes of the ring are on somebody, and how much of it stays before and after.
const kinds=[[.80,1,1,.28,.70],[.50,.54,.66,.30,.55],[.68,.92,.94,.26,.62],[.34,.05,.38,.12,.70]] as const
// The one who has won, while the cup is on its way: nothing to do, a whole stand looking, and it is not true yet. The eyes
// go with it, the rest is still. What comes when her fingers close on the metal is `given` in web/people/ride-moments.ts.
export function waitFace(t:number,name:string):Face{
 const f=blank(),n=natureOf(name),slow=sin(.9*t+n.beat);f.cheekL=.07;f.cheekR=.06;f.browIn=.10+.03*slow;f.browOut=.06;f.jaw=.03;f.nod=.006*slow;f.heat=.55;return f
}
export function prizeFace(t:number,own:number,place:number,name:string):Face{
 const f=blank(),n=natureOf(name),[smile,teeth,eyes,brow,rest]=kinds[Math.min(4,Math.max(1,place))-1]
 // It rises when the name falls: eyes first, the mouth two tenths later, and it sinks back slowly.
 const up=own<0?0:smooth((own+.1)/.7)*(1-.45*smooth((own-4.2)/2.5)),mouth=own<0?0:smooth((own-.12)/.95)*(1-.45*smooth((own-4.6)/2.5))
 // Nobody holds a smile for a minute. It sinks and wells up again within a second, each at his own time.
 const live=(.95+.05*sin(1.7*t+n.beat))*(.74+.26*max(wells(t,n.beat),up)),a=(rest+(1-rest)*up)*live,b=(rest*.92+(1-rest*.92)*mouth)*live*n.much
 const lead=n.left?1:.86,other=n.left?.86:1
 f.cheekL=eyes*a*(.92+.08*lead);f.cheekR=eyes*a*(.92+.08*other)
 f.smileL=smile*b*lead;f.smileR=smile*b*other;f.grin=teeth*max(0,b-.30)/.70
 // The brows go up once at the name and come down again.
 const lift=own<0?0:bell(own,.16,.35,.9);f.browOut=brow*lift+.04*a;f.browIn=.7*brow*lift+(place===2?.12*b:.03)
 // A breath before the smile opens.
 const sigh=own<0?0:bell(own-.05,.18,.12,.35);f.jaw=.05*sigh+.03*f.grin+(place===1?.20*bell(own-.7,.4,.7,1.1)*n.much:0);f.blow=.10*sigh;f.press=place>3?.10*b:0
 // Now the public, now the horse's neck, for a second or so. Not in step with the others in the line.
 const k=Math.floor(t/2.3+n.beat),where=sin(k*12.9898+n.beat*78.233)*43758.5453,x=where-Math.floor(where),in_=smooth(((t/2.3+n.beat)%1)*9)
 const was=sin((k-1)*12.9898+n.beat*78.233)*43758.5453,y=was-Math.floor(was),to=(q:number)=>q<.3?[0,-.30]:[(q-.65)*.42,.02]
 const [g0,r0]=to(y),[g1,r1]=to(x),look=1-.85*up
 f.gaze=(g0+(g1-g0)*in_)*look;f.raise=(r0+(r1-r0)*in_)*look;f.nod=.35*f.raise-.02*lift;f.turn=.35*f.gaze;f.heat=.55
 return followed(f)
}

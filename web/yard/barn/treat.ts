// A treat from the flat hand, as a horse takes it. He does not snap at it. First he
// smells it, then the upper lip goes over it like the finger of somebody who looks for a
// coin in his pocket, turns it round until an end lies before the mouth, and draws it in.
// Then he goes over the empty palm once more, in case there was another, and leaves it
// wet. Everything here is a function of the seconds since his feelers touched the hand,
// so any picture of it can be taken again.
import {clip,mix} from '../../mesh'

export type Sweet='carrot'|'apple'|'peppermint'
const {PI,sin,abs}=Math
const soft=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
// Up at `a`, down again before `b`, each over `r` seconds.
const during=(t:number,a:number,b:number,r=.22)=>soft((t-a)/r)*(1-soft((t-b+r)/r))
// Half of its length and how high it lies on the palm, in metres.
export const sizes:Record<Sweet,{half:number,high:number}>={carrot:{half:.058,high:.0150},apple:{half:.027,high:.0265},peppermint:{half:.0100,high:.0045}}
// When each part begins. A small thing is harder to get hold of, and who is greedy takes less time.
export function beats(kind:Sweet,greed:number){
 const k=mix(1.18,.86,clip(greed)),feel=1.05*k,take=feel+(kind==='peppermint'?2.5:2.0)*k,had=take+(kind==='peppermint'?.62:.95),lick=had+.12,chew=lick+1.75*k
 return {feel,take,had,lick,chew,away:chew+1.1,over:chew+4.6}
}
export type Act={
 lip:[side:number,long:number,round:number,low:number],open:number,flare:number,blow:number,chew:number
 near:number                          // how far above the palm his lips are, in metres
 over:[along:number,across:number]    // where on the palm they are: to the finger ends, to the thumb
 press:number                         // how hard he leans on the hand
 turn:number,roll:number,shove:number // the thing on the palm: round to his mouth, about itself, to the side
 inside:number,wet:number,up:number   // how far it is in his mouth, how wet the palm is, his head up again to chew
 hand:number                          // 1 the hand is there, 0 it has gone down
}
export function act(t:number,kind:Sweet,greed=.5,seed=1):Act{
 const b=beats(kind,greed),{high}=sizes[kind],feels=during(t,b.feel-.25,b.take+.20,.45),takes=soft((t-b.take)/.30)*(1-soft((t-b.had+.12)/.30)),licks=during(t,b.lick-.1,b.chew,.30),chews=soft((t-b.had-.1)/.5)*(1-soft((t-b.over+.6)/.6))
 // The lip has no beat of its own that one could count.
 const f=t-b.feel+seed*1.7,side=.62*sin(2*PI*.71*f)+.34*sin(2*PI*1.23*f+1.1)+.12*sin(2*PI*2.9*f+.4),long=.60+.24*sin(2*PI*.97*f+.7)+.10*sin(2*PI*2.3*f)
 const sweep=(t-b.lick)/(b.chew-b.lick),back=sin(2*PI*1.05*sweep),smells=during(t,-.2,b.feel+.2,.3),sniff=.5+.5*sin(2*PI*2.1*t)
 const sorted=soft((t-b.feel-.15)/(b.take-b.feel-.25)),grind=sin(2*PI*1.35*t)
 return {
  lip:[feels*side*(1-.8*takes)+licks*.75*sin(2*PI*1.45*sweep*(b.chew-b.lick)*.62+.5)+.20*chews*(1-licks)*grind,feels*long*(1-takes)+.55*takes+licks*(.62+.2*back)+.10*smells*sniff+.14*chews*(1-licks)*(.5+.5*grind),feels*(.16+.14*sin(2*PI*.83*f+2))*(1-takes)+.95*takes+.12*licks,.30*feels+.85*takes+.35*licks-.85*chews*(1-licks)*(.55+.45*grind)],
  open:.62*during(t,b.take+.06,b.had-.05,.24)*(kind==='peppermint'?.35:kind==='apple'?1.25:.8)+.10*licks*(.5+.5*back),
  flare:clip(.85*smells*(.45+.55*sniff)+.25*feels+.3*licks),blow:.75*smells+.35*licks,chew:chews*(1-.85*licks),
  // Down to the thing, down beside it, and flat on the palm when nothing is left.
  near:mix(mix(high*2+.026,high*1.45+.017,feels),.0205,soft((t-b.take-.35)/.45))+.010*during(t,b.take+.25,b.had+.1,.2),
  over:[.010*side*feels*.6+licks*.026*back,.013*side*feels+licks*.012*sin(2*PI*1.6*sweep)],
  press:clip(.15*smells+feels*(.34+.22*abs(side))+.80*takes+licks*(.58+.25*back)),
  turn:sorted+.10*feels*sin(2*PI*1.1*f),roll:.9*sorted+.55*feels*side,shove:.010*feels*side,
  inside:soft((t-b.take-.24)/(b.had-b.take-.24)),
  wet:clip(.25*soft((t-b.feel)/1.4)+.35*soft((t-b.take)/.6)+.40*soft((t-b.lick)/1.2)),
  up:soft((t-b.chew+.15)/1.2),hand:1-soft((t-b.away)/1.0)
 }
}

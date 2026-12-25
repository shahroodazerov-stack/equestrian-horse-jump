// Where a forelock grows and how it falls. In life it is one heavy fall: hundreds of hairs from a tuft two fingers wide
// that begins behind the ears, comes forward between them in an arch and lies down on the forehead. There it parts round
// one side. Most of it goes the one way in a few overlapping wisps, a thinner part the other way, and no two hairs end
// at the same place. Some of the lowest run flat along the skin, so that a brow band goes over them; a few
// long ones have their own way across an eye.
import {clip} from '../mesh'
const ease=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
// The wisps, from the one nearest to the parting outwards: to which side, how far out it ends, how long, how much of the hair is in it.
export const wisps=[
 {side:1,out:.016,long:1.00,much:.20},{side:1,out:.030,long:.93,much:.19},{side:1,out:.045,long:.83,much:.15},{side:1,out:.060,long:.68,much:.09},
 {side:-1,out:.012,long:.80,much:.13},{side:-1,out:.030,long:.70,much:.10},{side:-1,out:.047,long:.55,much:.06},
 {side:1,out:.082,long:1.02,much:.05},{side:-1,out:.074,long:.80,much:.03}
] as const
export type Fall={wisp:number,long:number,back:number,side:number[],high:number[],half:number[]}
// i of count locks with n links. lock is what makes this horse's own (marks.ts): to which side it falls, and how long.
export function forelock(i:number,count:number,n:number,lock:readonly [number,number],[short,long]:readonly [number,number],wild:boolean,r:()=>number):Fall{
 let wisp=0,sum=wisps[0].much;const at=(i+.5)/count;while(at>sum&&wisp<wisps.length-1)sum+=wisps[++wisp].much
 // A long one is thick as well and covers the brow from ear to ear, a short one is a thin tuft.
 const w=wisps[wisp],lone=wisp>6,way=lock[0]<0?-1:1,much=.7+.6*Math.abs(lock[0]),parted=Math.abs(lock[0])<.2&&!lone,turn=w.side*way*(parted&&wisp===1?-1:1),thick=Math.min(1.4,Math.max(.7,lock[1]))
 // Depth of the lock in the fall: 0 flat on the skin, 1 on top. What grows farthest back lies uppermost.
 const deep=lone?.7+.3*r():(i*.618+.13)%1,own=r()+r()-1,root=.019*clip(.55*turn*(.3+w.out*12)+.75*own,-1,1)
 const reach=(short+(long-short)*(.35+.65*r()**.7))*w.long*lock[1]**(lock[1]>1?1.25:.6)*(r()<.22?.66+.2*r():1)*(lone?1.06:1)
 // The parting: hair to the heavy side starts a little on the other one and is combed over.
 // Where it parts in the middle, half of it goes to either side and the skin shows between.
 const end=turn*((.68+.32*thick)*(w.side>0?w.out*much:w.out*(1.25-.35*much))+(parted?.019:0))+.010*own*(wild?1.6:1),bow=(r()-.5)*(wild?.030:.014),wave=6.3*r()
 const side:number[]=[],high:number[]=[],half:number[]=[],tucked=deep<.30&&!lone
 for(let j=0;j<=n;j++){
  const f=j/n,down=f*reach/.27
  side.push(root+(end-root)*ease(down*.95+.02)**.85+bow*Math.sin(3.1*f)+.0035*Math.sin(7*f+wave)*f)
  // It comes over the poll in an arch, lies thickest on the upper forehead and thin at the end.
  // To the sides the fall gets thinner. With the same thickness everywhere it began like a brush, with a corner beside each ear.
  const round=1-.72*clip(Math.abs(side[j])/.036)**2*(1-.6*ease((f-.3)/.4));
  high.push(tucked?.0014+.0016*Math.sin(3.1*f):(.0035+.0125*(.5+.5*thick)*deep*(1-.45*ease((f-.35)/.6)))*ease(f*3.2+.15)+.0085*Math.sin(Math.PI*clip(down*1.5))*(.4+.6*deep)+(lone?.004*f:0));if(!tucked)high[j]=Math.max(.0014,high[j]*round)
  half.push((lone?.0022:.0060+.0065*ease(f*2.2)-.0070*ease((f-.45)/.55))*(tucked?1.1:1))
 }
 return {wisp,long:reach,back:(.004+.052*deep+.012*r())*(1-.5*(root/.019)**2)+.020*r(),side,high,half}
}

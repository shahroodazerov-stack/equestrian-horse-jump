// Where a forelock grows and how it falls. In life it is one heavy fall: hundreds of hairs from a tuft two fingers wide
// that begins behind the ears, comes forward between them in an arch and lies down on the forehead. There it parts round
// one side. Most of it goes the one way in a few overlapping wisps, a thinner part the other way, and no two hairs end
// at the same place. Some of the lowest run flat along the skin, so that a brow band goes over them; a few
// long ones have their own way across an eye.
import {clip} from '../mesh'
const ease=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
// The wisps, from the one nearest to the parting outwards: to which side, how far out it ends, how long, how much of the hair is in it.
// Three to six locks of different length with gaps between them through which one sees the forehead: evenly spread they were a film of
// wool stuck to the skull.
export const wisps=[
 {side:1,out:.012,long:1.00,much:.20},{side:1,out:.042,long:1.02,much:.21},{side:1,out:.076,long:.92,much:.12},{side:-1,out:.022,long:.84,much:.16},
 {side:-1,out:.058,long:.78,much:.11},{side:1,out:.022,long:.50,much:.09},{side:-1,out:.004,long:.38,much:.05},
 {side:1,out:.084,long:1.02,much:.04},{side:-1,out:.076,long:.80,much:.03}
] as const
export type Fall={wisp:number,long:number,back:number,side:number[],high:number[],half:number[]}
// i of count locks with n links. lock is what makes this horse's own (marks.ts): to which side it falls, and how long.
export function forelock(i:number,count:number,n:number,lock:readonly [number,number],[short,long]:readonly [number,number],wild:boolean,r:()=>number):Fall{
 let wisp=0,sum=wisps[0].much;const at=(i+.5)/count;while(at>sum&&wisp<wisps.length-1)sum+=wisps[++wisp].much
 // A long one is thick as well and covers the brow from ear to ear, a short one is a thin tuft.
 const w=wisps[wisp],lone=wisp>6,way=lock[0]<0?-1:1,much=.7+.6*Math.abs(lock[0]),parted=Math.abs(lock[0])<.2&&!lone,turn=w.side*way*(parted&&wisp===1?-1:1),thick=Math.min(1.4,Math.max(.7,lock[1]))
 // One lock in four grows on the other side of the poll and comes across the rest: all of them side by side were a curtain on a rail.
 // Depth of the lock in the fall: 0 flat on the skin, 1 on top. What grows farthest back lies uppermost.
 const deep=lone?.7+.3*r():(i*.618+.13)%1,own=r()+r()-1,over=!lone&&wisp<6&&(i*.5698403)%1<.24,root=.019*clip((over?-1:.55)*turn*(.3+w.out*12)+(over?.35:.75)*own,-1,1)
 const reach=(short+(long-short)*(.35+.65*r()**.7))*w.long*lock[1]**(lock[1]>1?1.25:.6)*(r()<.22?.66+.2*r():1)*(lone?1.06:1)
 // The parting: hair to the heavy side starts a little on the other one and is combed over.
 // Where it parts in the middle, half of it goes to either side and the skin shows between.
 const end=turn*((.68+.32*thick)*(w.side>0?w.out*much:w.out*(1.25-.35*much))+(parted?.019:0))+.0046*own*(wild?1.9:1),bow=(.35*Math.sin(w.out*400)+.4*(r()-.5))*(wild?.030:.016),wave=6.3*r()
 // One lock is a finger wide and the next a few hairs. All of one width they were a fringe cut from paper.
 const side:number[]=[],high:number[]=[],half:number[]=[],tucked=deep<.30&&!lone,broad=.55+1.15*((i*.7548777)%1)**1.6
 for(let j=0;j<=n;j++){
  const f=j/n,down=f*reach/.27,far=f*reach
  side.push(root+(end-root)*ease(down*.95+.02)**.85+bow*Math.sin(3.1*f)+.0035*Math.sin(7*f+wave)*f)
  // It comes over the poll in an arch, lies thickest on the upper forehead and thin at the end.
  // To the sides the fall gets thinner. With the same thickness everywhere it began like a brush, with a corner beside each ear.
  const round=1-.72*clip(Math.abs(side[j])/.036)**2*(1-.6*ease((f-.3)/.4));
  // It springs up from the skin before it falls: two to four centimetres of air stand under it between the ears. Only so does it have roots, and a shadow.
  const arch=(.013+.021*deep)*(.62+.38*thick)*Math.exp(-(((far-.050)/.042)**2));
  high.push(tucked?.0014+.0016*Math.sin(3.1*f)+.25*arch:(.0035+.0125*(.5+.5*thick)*deep*(1-.45*ease((f-.35)/.6)))*ease(f*3.2+.15)+arch+.0040*Math.sin(3.1*f)*(1+Math.sin(w.out*900))+(lone?.004*f:0));if(!tucked)high[j]=Math.max(.0014,high[j]*round)
  half.push(lone?.0020:(.0056+.0034*ease(f*2.2)-.0056*ease((f-.45)/.55))*(1+(broad-1)*ease(f*4)))
 }
 return {wisp,long:reach,back:(.004+.052*deep+.012*r())*(1-.5*(root/.019)**2)+.020*r(),side,high,half}
}

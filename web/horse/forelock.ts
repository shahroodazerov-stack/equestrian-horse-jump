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
 {side:1,out:.004,long:1.00,much:.15},{side:1,out:.050,long:1.05,much:.16},{side:1,out:.028,long:.84,much:.11},{side:1,out:.084,long:.93,much:.10},{side:-1,out:.024,long:.92,much:.14},
 {side:-1,out:.062,long:.80,much:.10},{side:1,out:.018,long:.52,much:.09},{side:-1,out:.004,long:.38,much:.06},
 {side:1,out:.092,long:1.05,much:.05},{side:-1,out:.080,long:.84,much:.04}
] as const
// Each wisp is a tuft of its own: where on the poll it stands, how far back, how high it springs and to which side it sets out. They start apart,
// at different angles, and only lower down lie over each other. From one line, all at one height, it was a wig on a rail.
const tufts=[[-.010,.022,.55,.45],[.012,.040,1.0,.25],[.020,.012,.40,-.60],[.021,.034,.75,.95],[.006,.046,1.15,-.80],[-.018,.020,.60,-.95],[.000,.004,.30,.30],[-.006,.030,1.25,-.10],[.019,.030,.80,.80],[-.021,.036,.90,-.80]] as const
// One in four is short: what the brow band has rubbed off and what grows anew stands up from the root and falls nowhere yet.
export const BROKEN=.26
// aim: which way it leaves the skin, ahead, up and aside. tone: how light the wisp is, against the others.
export type Fall={wisp:number,long:number,back:number,side:number[],high:number[],half:number[],aim:readonly [number,number,number],tone:number}
// i of count locks with n links. lock is what makes this horse's own (marks.ts): to which side it falls, and how long.
export function forelock(i:number,count:number,n:number,lock:readonly [number,number],[short,long]:readonly [number,number],wild:boolean,r:()=>number):Fall{
 const falls=Math.round(count*(1-BROKEN)),way=lock[0]<0?-1:1,side:number[]=[],high:number[]=[],half:number[]=[]
 if(i>=falls){
  const root=.052*(r()-.5),reach=(.034+.085*r()**1.3)*(wild?1.35:1),leans=(r()-.5)*1.7+root*22,up=.35+.65*r(),turn=6.3*r()
  for(let j=0;j<=n;j++){const f=j/n;side.push(root+reach*(.42*leans*f+.10*Math.sin(3*f+turn)*f));high.push(.002+reach*up*Math.sin(Math.min(1.9,2.3*f))*.62);half.push(.0030*(1-.55*f))}
  return {wisp:5,long:reach,back:.004+.050*r(),side,high,half,aim:[.35+.75*r(),.55+.6*up,.55*leans],tone:.70+.35*r()}
 }
 let wisp=0,sum=wisps[0].much;const at=(i+.5)/falls;while(at>sum&&wisp<wisps.length-1)sum+=wisps[++wisp].much
 // A long one is thick as well and covers the brow from ear to ear, a short one is a thin tuft.
 const w=wisps[wisp],lone=wisp>7,much=.7+.6*Math.abs(lock[0]),parted=Math.abs(lock[0])<.2&&!lone,turn=w.side*way*(parted&&wisp===1?-1:1),thick=Math.min(1.4,Math.max(.7,lock[1]))
 // One lock in four grows on the other side of the poll and comes across the rest: all of them side by side were a curtain on a rail.
 // Depth of the lock in the fall: 0 flat on the skin, 1 on top. What grows farthest back lies uppermost.
 const [stands,far_,springs,sets]=tufts[wisp],deep=lone?.7+.3*r():clip(.62*far_/.046+.45*((i*.618+.13)%1)-.05),own=r()+r()-1,over=!lone&&wisp<7&&(i*.5698403)%1<.20,root=clip((over?-.8:1)*stands*(parted?.8:1)*way+.0052*own,-.024,.024)
 const reach=(short+(long-short)*(.35+.65*r()**.7))*w.long*lock[1]**(lock[1]>1?1.25:.6)*(r()<.30?.55+.30*r():1)*(lone?1.06:1)
 // The parting: hair to the heavy side starts a little on the other one and is combed over.
 // Where it parts in the middle, half of it goes to either side and the skin shows between.
 const end=turn*((.68+.32*thick)*(w.side>0?w.out*much:w.out*(1.25-.35*much))+(parted?.019:0))+(over?.011:.0062)*own*(wild?1.5:1),bow=(Math.sin(w.out*400+2.4*wisp)+.30*(r()-.5))*(wild?.030:.017),wave=6.3*r(),winds=2.4*wisp+6.3*((i*.7548777)%1)
 // One lock is a finger wide and the next a few hairs. All of one width they were a fringe cut from paper.
 const tucked=deep<.16&&!lone,broad=.45+1.05*((i*.7548777)%1)**1.7
 for(let j=0;j<=n;j++){
  const f=j/n,down=f*reach/.27,far=f*reach,holds=ease((f-.10)/.35)
  // The locks of a wisp wind round each other, so none runs beside its neighbour for long.
  side.push(root+(end-root)*ease(down*.95+.02)**.85+bow*Math.sin(3.1*f)+(.0085*Math.sin(5.4*f+1.9*wisp)+.0030*Math.sin(8*f+wave))*holds+.0062*holds*(1-.45*f)*Math.cos(winds+6.2*f))
  // It comes over the poll in an arch, lies thickest on the upper forehead and thin at the end.
  // To the sides the fall gets thinner. With the same thickness everywhere it began like a brush, with a corner beside each ear.
  const round=1-.72*clip(Math.abs(side[j])/.036)**2*(1-.6*ease((f-.3)/.4));
  // It springs up from the skin before it falls: two to four centimetres of air stand under it between the ears. Only so does it have roots, and a shadow.
  const arch=(.007+.026*springs*(.6+.4*deep))*(.62+.38*thick)*Math.exp(-(((far-.030-.026*springs)/(.034+.012*springs))**2));
  high.push(tucked?.0014+.0016*Math.sin(3.1*f)+.25*arch:(.0035+.0125*(.5+.5*thick)*deep*(1-.45*ease((f-.35)/.6)))*ease(f*3.2+.15)+arch+.0040*Math.sin(3.1*f)*(1+Math.sin(w.out*900))+.0032*holds*Math.sin(winds+5.2*f)+(lone?.004*f:0));if(!tucked)high[j]=Math.max(.0014,high[j]*round)
  // Drawn together into a string below the brow, with skin between it and the next one.
  half.push(lone?.0020:(.0050+.0018*ease(f*2.2)-.0044*ease((f-.25)/.50))*(1+(broad-1)*ease(f*4)))
 }
 return {wisp,long:reach,back:.6*far_+(.002+.018*deep+.010*r())*(1-.5*(root/.024)**2)+.010*r(),side,high,half,aim:[.80-.18*springs,.30+.52*springs,.50*sets*way*(over?-.6:1)],tone:.70+.55*((wisp*.618+.35)%1)+.16*own}
}

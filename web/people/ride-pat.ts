// A hand on the neck. After the last fence, once the horse canters on, the rider gives the
// outside rein into the other hand, leans down and pats the neck with a flat hand: two or
// three times after a clear round, one quiet stroke after a round with faults.
//
// The same way as ride-face.ts: a pure function of the seconds since the last landing.
import {clip,mix} from '../mesh'
import {bell} from '../horse/reactions'

export type Pat={
 off:number        // the hand has left its rein, 0 to 1
 there:number      // and lies on the neck
 along:number      // metres forward along the crest, from the middle of the way
 up:number         // and up from it
 out:number        // off the skin
 flat:number       // the fingers are straight
 lean:number       // the trunk goes with it
 look:number       // the eyes and the head too
 pressed:number    // how hard, for the crest
}
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
export const CLEAR={from:.80,first:.42,beat:.40,times:3},QUIET={from:1.25,first:.55,long:.95}
export function patAt(since:number,clean:boolean):Pat|undefined{
 const {from}=clean?CLEAR:QUIET,t=since-from,last=clean?CLEAR.first+CLEAR.beat*(CLEAR.times-1):QUIET.first+QUIET.long
 if(!(t>0)||t>last+.95)return
 const back=(from:number,long:number)=>1-smooth((t-last-from)/long)
 const off=smooth(t/.18)*back(.50,.30),there=smooth((t-.08)/(clean?.32:.42))*back(.10,.50),flat=smooth((t-.10)/.22)*back(.22,.30)
 const lean=smooth(t/.50)*back(.02,.75),look=smooth((t-.05)/.35)*(1-smooth((t-last+.15)/.5))
 if(clean){
  // The hand springs off the neck and drops back on it. The second pat is the hearty one.
  const u=(t-CLEAR.first)/CLEAR.beat,n=Math.floor(u),x=u-n,high=[.062,.050][n]??0
  const out=u<0?.10*(1-smooth((t-.08)/.34)):u<CLEAR.times-1?high*Math.sin(Math.PI*x)**1.4:.05*smooth((t-last-.08)/.4)
  let pressed=0;for(let i=0;i<CLEAR.times;i++)pressed+=[.8,1,.7][i]*bell(t-CLEAR.first-CLEAR.beat*i+.02,.03,.02,.16)
  return {off,there,along:.030*Math.sin(2.1*Math.max(0,u)),up:.10*out,out,flat,lean,look,pressed}
 }
 // One stroke along the neck, down towards the withers.
 const go=smooth((t-QUIET.first)/QUIET.long)
 return {off,there,along:mix(.07,-.12,go),up:mix(.015,-.02,go),out:.06*(1-smooth((t-.1)/.42))+.05*smooth((t-last)/.4),flat,lean:.8*lean,look,pressed:.4*smooth((t-QUIET.first)/.15)*(1-smooth((t-last)/.15))}
}

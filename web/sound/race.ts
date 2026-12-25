// Somebody rides beside you, and the stand sees who is in front. At each fence one knows the gap:
// they shout when you go past, take a breath when you are passed, and get louder as you close
// in. Over the last fence, with half a second between the two, nobody sits any more.
import type {Answer} from './answers'
export type Call=Pick<Answer,'kind'|'force'>
// Seconds behind the other one (+) or ahead (−), at this fence and at the one before.
export function call(by:number,was:number|undefined,last:boolean):Call|undefined{
 if(last&&Math.abs(by)<=.5)return {kind:'cheer',force:1}
 if(was===undefined)return
 if(was>0&&by<=0)return {kind:'cheer',force:.5}
 if(was<=0&&by>0)return {kind:'gasp',force:.6}
 if(by>0&&by<=.6&&was-by>=.1)return {kind:'stir',force:.55+.45*(1-by/.6)}
}
// The gap from fence to fence of one ride.
export class Race{
 private was?:number
 clear(){this.was=undefined}
 at(by:number,last:boolean){const c=call(by,this.was,last);this.was=by;return c}
}

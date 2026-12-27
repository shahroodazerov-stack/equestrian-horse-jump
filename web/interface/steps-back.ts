// When the display steps back before a fence and when it returns.
import {St} from '../../content/ride-events'
const from=3.2,away=4.6,wait=108,stays=60 // strides, and ticks of 1/120 s
// In the air, or close enough to it. A test and a lesson before the first fence keep their words.
// The strides to the fence are an estimate. It goes back and forth while he finds his distance, and there is
// none in a moment when he does not look straight at the fence. So what has stepped back stays there until he
// has landed, stops, or has clearly turned away. And what has come back because he turned away stays for half a second.
export function strides(){
 let back=false,flew=false,seen=0,came=-1
 return (s:ArrayLike<number>,riding=true)=>{
  const air=s[19]>=0,held=back&&!(flew&&!air),left=s[St.Left],to=left>=0&&left<=(held?away:from);flew=air
  if(air||to)seen=s[0]
  const goes=riding&&(air||s[6]>=2&&(to||held&&left<0&&s[0]>=seen&&s[0]-seen<wait))
  if(back&&!goes)came=held&&s[6]>=2?s[0]:-1
  return back=goes&&(air||back||came<0||s[0]<came||s[0]-came>=stays)
 }
}

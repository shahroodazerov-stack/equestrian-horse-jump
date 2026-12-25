// How somebody sits who has settled: forwards with the elbows on the knees, back with
// folded arms and the feet stretched out, one leg over the other, an arm over the next
// seat, turned to a neighbour or down to the telephone. Everybody has a picture of
// three more ways besides the first (tools/assets/people/crowd.py, `rests`), and
// changes once or twice a minute. The cards work it out on the graphics card and the
// figures here, both from the clock of the ride and from the same few numbers.
import type {Guest} from './crowd-parties'

const {floor,min,max}=Math,part=(x:number)=>x-floor(x),clip=(x:number)=>x<=0?0:x>=1?1:x,ease=(x:number)=>{const k=clip(x);return k*k*(3-2*k)}
// Who sits where on the sheet: 28 people, three with a flag, and those with other bodies.
export const flagged=28,others=31
// 1 forwards, 2 back, 3 away from the ring. In the order of `rests` in crowd.py.
const men=new Set([0,2,4,6,9,11,13,14,17,18,20,22,27]),robes=new Set([22,24]),children=new Set([8,9,26])
function restsOf(i:number):[string,string,string]{
 if(i>=others)return ['watch','other','watch']
 if(robes.has(i))return ['prop','slump','turn'];if(children.has(i))return ['elbows','slump','turn']
 const male=men.has(i)
 return [(male?['elbows','wide','prop']:['prop','elbows','elbows'])[i%3],(male?['slump','four','backrest','cross']:['cross','backrest','slump','cross'])[floor(i/2)%4],i%3===1?'text':'turn']
}
export const rests=Array.from({length:41},(_,i)=>restsOf(i))
// Those of the second list who turn or reach to one side when they sit in their second way.
const second:Record<number,string>={31:'slump',32:'turn',33:'turn',34:'cross',35:'elbows',36:'turn',37:'backrest',39:'backrest',40:'point'}
export const restOf=(who:number,k:number)=>who>=others?k===2?second[who]??'':who===36&&k!==2?'turn':'':k?rests[who]?.[k-1]??'':''
// The pose of a figure that shows the same.
export const poseOf=(who:number,k:number)=>rests[who]?.[k-1]??'watch'
// A turn goes to the left in the picture. An arm lies over the seat to the left of every odd one.
// Whether the picture must be turned round so that it goes to the side of the company, 1 right, -1 left.
export function mirrored(who:number,k:number,side:number):boolean|undefined{
 const what=restOf(who,k);if(!side)return
 if(what==='turn')return side>0;if(what==='backrest')return who%2===1===side>0
 return
}
// The two ways of one person and how far from the one to the other. `hush` calls those who chat back to the
// ring, each at a moment of their own, but one in eight does not care for horses.
export function restAt(phase:number,now:number,hush:number,first:number,second:number){
 const q=turnsOf(phase,now,first,second),is=(r:number)=>called(phase,r,hush)>.5?r===2?1:0:r
 return {was:is(q.was),is:is(q.is),age:q.age}
}
const turnsOf=(phase:number,now:number,first:number,second:number)=>{
 const long=34+46*part(phase*1.73),u=now/long+part(phase*9.17),k=floor(u),one=(q:number)=>part(q*.618034+phase*3.71)<.34?second:first
 return {was:one(k-1),is:one(k),age:(u-k)*long}
}
// How far somebody follows the call. A card changes in the middle of it.
const called=(phase:number,r:number,hush:number)=>r===3&&part(phase*8.3)>.12?ease((hush-.22-.55*part(phase*5.9))/.16):r===2&&part(phase*6.7)<.42?ease((hush-.64-.2*part(phase*2.3))/.16):0
// The same for a body that moves from one way to the other: how much of each, all together 1.
// `held` is how far somebody still sits as they did when it was quiet: they leave that at their own pace.
export function restMix(phase:number,now:number,hush:number,first:number,second:number,out:number[],held=0){
 const q=turnsOf(phase,now,first,second),k=q.is===q.was?1:ease(q.age/1.3);out[0]=out[1]=out[2]=out[3]=0
 for(const [r,w] of [[q.was,1-k],[q.is,k]]){const c_=called(phase,r,hush),c=held>0?c_+(called(phase,r,1)-c_)*held:c_;out[r]+=w*(1-c);if(c>0)out[r===2?1:0]+=w*c}
 return out
}
// One more pose over those a body holds already. The same pose again gets more of it, and a full list
// gives up what weighs least.
export function lay(o:{count:number,pose:Int16Array,weight:Float32Array},pose:number|undefined,w:number){
 if(w<=.001||pose===undefined)return
 w=min(1,w);let at=-1,least=0;for(let i=0;i<o.count;i++){o.weight[i]*=1-w;if(o.pose[i]===pose)at=i;if(o.weight[i]<o.weight[least])least=i}
 if(at>=0){o.weight[at]+=w;return}
 if(o.count>=o.pose.length){o.weight[least]+=w;o.pose[least]=pose;return}
 o.pose[o.count]=pose;o.weight[o.count++]=w
}
export const restGL=`
 float restAt(float code,float f){
  float b=floor(code/16.),a=floor((code-16.*b)/4.),k=floor(ride.y/(34.+46.*fract(f*1.73))+fract(f*9.17)),r=fract(k*.618034+f*3.71)<.34?b:a;
  if(r>2.5&&mood.x>.30+.55*fract(f*5.9)&&fract(f*8.3)>.12)r=0.;
  if(r>1.5&&r<2.5&&mood.x>.72+.2*fract(f*2.3)&&fract(f*6.7)<.42)r=1.;
  return r;}`
// Two numbers in one, beside those that say whether a figure stands by and whether somebody sits in front.
export const restCode=(p:Guest)=>p.rest&&p.sheet==='seated'&&!p.gear&&!p.under?4*p.rest[0]+16*p.rest[1]:0
// The first picture of somebody who watches, claps, takes it badly or cheers, and of the three other ways.
// `mine` is who that is, and has to be worked out before (`myLike`).
export const myLike='float mine=hands_>.5&&pose_>3.5?likeOf(trait.x):trait.x;'
export const seatFirst=(rest:string)=>`(mine<27.5?(${rest}>.5&&pose_<.5?736.+(mine*3.+${rest}-1.)*5.:mine*25.+pose_*5.):mine<30.5?700.+(mine-28.)*5.:1156.+(mine-31.)*30.+(${rest}>1.5&&${rest}<2.5&&pose_<.5?25.:pose_*5.))`
// On their feet the pictures of every other one have the hands together, and those of the rest the arms in the
// air. Nobody keeps them there for long: then the picture is that of the one who looks most like them, by build,
// hair, skin and cloth, in the colours they wear themselves. Children, robes and the suit have nobody.
export const alike:Record<number,number>={0:31,2:31,4:17,6:37,10:33,12:5,16:37,18:25,20:25,32:1,34:25,36:1,38:31,40:9}
// Whether somebody has a picture on their feet with the hands together.
export const applauds=(who:number)=>who%2===1||alike[who]!==undefined
// Where a card becomes a figure each person goes at once, at a distance of their own. A pattern of dots
// that lies over two metres of the stand is seen, one that lies over one head for a moment is not.
export const own=(phase:number)=>.96*part(phase*6.17)
export const handed=(k:number,phase:number)=>k<=0?0:k>=1?1:clip((k-own(phase))/.04)

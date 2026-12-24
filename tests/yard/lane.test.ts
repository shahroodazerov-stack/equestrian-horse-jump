// Free jumping: whoever reads the horse gets higher with fewer rails, whatever
// kind of horse it is, and the same evening can be played again to the letter.
import assert from 'node:assert/strict'
import {lifeFor} from '../../web/yard/origin'
import {horseOf} from '../../content/wardrobe'
import {sound,moment,type Life} from '../../web/yard/life'
import {runway,takeOff} from '../../web/yard/barn/leap'
import {alone,begin,best,canter,cleared,cross,doneLane,enough,finish,first,fits,guess,jump,jumperOf,laneOf,marks,mayLane,pole,spreadFor,total,turnIn,wants,type Session,type Set} from '../../web/yard/lane'

const at=moment(6,20),print=process.env.PRINT==='1'
const life=(nature:number[],more:Partial<Life>={}):Life=>{const w=horseOf(undefined,1),l=lifeFor({id:7,name:'Test',look:1,sex:0,age:7,grade:130,scope:145,coat:w.coat,face:w.face,legs:w.legs} as never,4242,at);return {...l,nature:nature as Life['nature'],drift:[0,0,0,0,0],...more}}
const horses:Record<string,Life>={hot:life([18,60,70,50,60]),lazy:life([88,55,45,60,45]),even:life([52,55,60,60,50])}
type Player=(s:Session,set:Set,left:number)=>number
const players:Record<string,Player>={
 holds:()=>1,never:()=>0,
 // Knows what the horse does when it is let go, and lets it go in time.
 reads:(s,set,left)=>{const {h,going:g}=s;return alone(h,set)+(g.v-alone(h,set))*Math.exp(-left/g.v/(h.answer*1.55))<wants(h,set)-.02&&g.v<wants(h,set)+.5&&left>5*h.frets?1:0}
}
export function evening(l:Life,play:Player,reads:boolean){
 const h=jumperOf(l,at),s=begin(h);let set=first(h),fails=0
 while(!enough(s)&&s.tries.length<11){
  turnIn(s,set);let left=(set.far+cross+pole)/100+15,t=0;while(left>1.6){canter(s,set,1/60,play(s,set,left));left-=s.going.v/60;t+=1/60}
  assert.ok(t<9,'a round is short, this one took '+t)
  const done=jump(s,set);if(print&&process.env.ALL)console.log('  ',set.high,set.wide,set.far,done.went,done.front,done.hind,done.pace,done.off,done.fret.toFixed(2),done.reach.toFixed(0))
  // One who looks sees whether it stood too close, and moves the oxer.
  const far=reads&&abs(done.off)>.09?set.far+(done.off>0?-10:10):set.far
  if(cleared(done)){fails=0;set=fits({high:set.high+(Math.min(done.front,done.hind)>7?10:5),wide:0,far})}
  else{fails++;if(fails>1&&reads)break;set=fits({...set,far,high:set.high-(fails>1?5:0)})}
  set.wide=spreadFor(set.high)
 }
 return {s,set,high:best(s),rails:s.tries.filter(t=>!cleared(t)).length,m:marks(s)}
}
const abs=Math.abs
for(const [name,l] of Object.entries(horses)){
 assert.ok(sound(l));const h=jumperOf(l,at),by=Object.fromEntries(Object.entries(players).map(([k,p])=>[k,evening(l,p,k==='reads')]))
 if(print)console.log(name,JSON.stringify({top:Math.round(h.top),cap:h.cap,own:+h.own.toFixed(2),stride:+h.stride.toFixed(2)}),Object.entries(by).map(([k,v])=>`${k} ${v.high} rails ${v.rails}/${v.s.tries.length} ${v.m} = ${total(v.m)}`).join(' | '))
 for(const k of ['holds','never']){assert.ok(by.reads.high>=by[k].high+5,`${name}: whoever reads it gets higher than who ${k}`);assert.ok(by.reads.rails<=by[k].rails,`${name}: and has no more rails than who ${k}`);assert.ok(total(by.reads.m)>total(by[k].m))}
 // The same evening twice.
 assert.deepEqual(evening(l,players.reads,true).s.tries,by.reads.s.tries)
 // What stays with the horse. The guess gets narrower and never leaves out the truth.
 const kept=finish(l,at,by.reads.s,by.reads.set),was=guess(l,at),saw=guess(kept.life,at)
 assert.ok(sound(kept.life));assert.ok(sound(JSON.parse(JSON.stringify(kept.life))));assert.equal(laneOf(kept.life)!.best,by.reads.high);assert.ok(doneLane(kept.life,at)&&!doneLane(kept.life,at+1)&&!doneLane(l,at))
 assert.ok(saw[1]-saw[0]<=was[1]-was[0]&&saw[0]<=h.cap&&saw[1]>=h.cap,`${was} became ${saw} around ${h.cap}`)
 if(print)console.log('  guess',was,'->',saw,'legs',l.body.legs,'->',kept.life.body.legs)
}
// Too young, too old and lame ones stay outside, and a damaged entry is none.
assert.ok(!mayLane({...horses.even,born:at-100},at)&&mayLane({...horses.even,born:at-131},at)&&!mayLane({...horses.even,born:at-52*21},at)&&!mayLane({...horses.even,body:{...horses.even.body,legs:40}},at))
assert.equal(laneOf({...horses.even,lane:{best:'x'}} as never),undefined)
// Each horse has a distance of its own, inside of what the approvals use, more or less.
const strides=[0,50,100].map(stride=>jumperOf({...horses.even,stride},at).stride);assert.ok(strides[0]<strides[1]&&strides[1]<strides[2]&&strides[0]>6.95&&strides[2]<7.7)

// --- The jump itself: feet that stand do not move, no foot is torn along, and
// every foot passes the rail as high as the numbers say, for good and bad jumps,
// for grown horses and for those with shorter legs.
const straight=(p:number)=>({x:p,z:0,heading:0}),flat=()=>0
for(const k of [1,.93])for(const [high,wide,neat,rough,front,hind] of [[1.3,1.2,.9,0,.08,.05],[1.1,1,.35,.7,-.05,.03],[1.6,1.5,.8,0,.01,.02],[.9,.8,.6,.2,.12,-.04]] as const){
 const way=runway(-30,5.4,k),fences=[[-17,.42,0],[-10.2,.8,0],[-3,high,wide]] as const,m={neat,flat:rough,deep:rough,long:0},off=(h:number)=>takeOff(h),J=(j:number)=>fences[j][0]-off(fences[j][1])+.16*k,was=[0,1,2,3].map(()=>({x:NaN,y:0,down:false})),over=[0,1,2,3].map(()=>[NaN,NaN])
 let next=0,slid=0,fast=0,under=0
 for(let p=-30;p<8;){
  if(next<3){if(way.state.next<J(next)-.01){if(way.state.next-p<2.2)way.until(J(next),5.4)}else if(p>J(next)-1.1*k){const [at,h,w]=fences[next];way.leap({at,high:h,wide:w,rise:next===2?.05:0},off(h),m,next===2?front:.12,next===2?hind:.1,next<2?J(next+1):undefined);next++}}
  else if(way.state.next-p<2.2)way.stride(way.state.next,way.length(5.4))
  const q=way.wish(p,straight,flat),v=way.speed(p,5.4);assert.ok(v>3.4&&v<=5.5,'pace '+v)
  q.feet.forEach((f,i)=>{const w=was[i],down=f.at.y<1e-9,d=Math.hypot(f.at.x-w.x,f.at.y-w.y)
   if(down&&w.down){if(d>.012&&print)console.log('slides',i,p.toFixed(2),d.toFixed(3),f.flex.toFixed(2));slid=Math.max(slid,d)}else if(!Number.isNaN(d))fast=Math.max(fast,d*60)
   under=Math.min(under,f.at.y);for(const [n,x] of [[0,-3],[1,-3+wide]] as const)if(w.x<x&&f.at.x>=x&&p>J(2))over[i][n]=w.y+(f.at.y-w.y)*(x-w.x)/(f.at.x-w.x);was[i]={x:f.at.x,y:f.at.y,down}})
  p+=v/60
 }
 const what=`${high} m, legs ${k}`
 assert.ok(slid<.012,`${what}: a standing foot slid ${slid.toFixed(3)} m`);assert.ok(fast<34,`${what}: a foot flew at ${fast.toFixed(0)} m/s`);assert.ok(under>-1e-9)
 // Front feet over the front rail, hind feet over the back rail, to three centimetres.
 for(const i of [1,3])assert.ok(abs(over[i][0]-(high-.05+.055+(i>1?.018:0)+front))<.03,`${what}: front foot ${i} at ${over[i][0].toFixed(2)}`)
 for(const i of [0,2])assert.ok(abs(over[i][1]-(high+.055+(i>1?.018:0)+hind))<.03,`${what}: hind foot ${i} at ${over[i][1].toFixed(2)}`)
 if(print)console.log(what,'slid',slid.toFixed(4),'fastest',fast.toFixed(0),'over',over.map(o=>o.map(v=>v.toFixed(2)).join('/')).join(' '))
}

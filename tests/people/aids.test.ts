// The rider does what the player does: a leg, a half-halt, a light seat, one rein and a horse
// that pulls move him in the same moment, and one sees over the fence what went wrong there.
// Every aid is read against the same ride without it, so only the aid counts.
//   npx tsx tests/people/aids.test.ts
import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'
import {mare} from '../rig-canvas'
import {aided,begins,isFence,zeroAt,type Aid} from './aids-kit'
import {poseOf} from './behind-kit'
import {ridden} from '../../tools/shoot/scripted'
const {pair}=await import('../../web/pair')
const model=await mare(true),wrong:string[]=[],deg=180/Math.PI,names=['Elena','Marcus','Marta']
const hold=(what:string,v:number,lo:number,hi:number)=>{if(!(v>=lo&&v<=hi))wrong.push(`${what} is ${v.toFixed(2)}, wanted ${lo} to ${hi}`)}
type Actor=ReturnType<typeof pair>
// Degrees in front of the upright, and millimetres in the frame of the saddle.
function read(a:Actor){
 const m=new Matrix4().copy(a.bones[0].matrix).invert(),l=a.limbs,at=(v:Vector3)=>v.clone().applyMatrix4(m),mid=l[0].arm.position.clone().add(l[1].arm.position).multiplyScalar(.5),reach=a.person.fit.upper+a.person.fit.fore+.080
 return {trunk:Math.atan2(mid.x-a.torso.position.x,mid.y-a.torso.position.y)*deg,arm:l.map(q=>q.arm.position.distanceTo(q.wrist)/reach),hand:l.map(q=>at(q.wrist).x*1000),rein:at(l[0].hand.position).x*1000,
  boots:(l[1].shoe.position.z-l[0].shoe.position.z)*1000,foot:at(l[1].shoe.position).x*1000,lift:at(a.torso.position).y*1000,across:mid.z*1000}
}
const none=aided('nothing'),big=ridden({site:8,rider:'good',tall:150})
for(const who of [0,1,2]){
 const actor=pair(model,who,0,true,none.course)
 const than=(aid:Aid,t:number)=>{poseOf(actor,none,zeroAt+t);const n=read(actor);poseOf(actor,aided(aid),zeroAt+t);const r=read(actor);return {trunk:r.trunk-n.trunk,left:r.hand[0]-n.hand[0],right:r.hand[1]-n.hand[1],boots:r.boots-n.boots,foot:r.foot-n.foot,lift:r.lift-n.lift,arm:r.arm[0]-n.arm[0]}}
 const of=(what:string)=>names[who]+', '+what
 // ---- In the same picture as the key --------------------------------------------------
 // Two ticks are a sixtieth of a second. A hand gets there one picture later, as the riding closes it slowly.
 hold(of('boots two ticks after the leg'),than('leg',2).boots,-60,-10);hold(of('shoulders two ticks after sitting up'),than('sit',2).trunk,-6,-1);hold(of('shoulders two ticks after leaning forward'),than('forward',2).trunk,1,6)
 hold(of('left hand four ticks after the left rein'),than('left',4).left,-40,-5);hold(of('right hand four ticks after the right rein'),than('right',4).right,-40,-5)
 // ---- As big as it has to be, and no bigger ---------------------------------------------
 const leg=than('leg',14),later=than('leg',45);hold(of('boots at the leg aid'),leg.boots,-130,-60);hold(of('feet back at the leg aid'),leg.foot,-95,-25);hold(of('boots half a stride later'),later.boots,-12,12)
 const half=than('halfhalt',30);hold(of('shoulders in the half-halt'),half.trunk,-38,-15);hold(of('left hand in the half-halt'),half.left,-150,-35);hold(of('right hand in the half-halt'),half.right,-150,-35);hold(of('shoulders after the half-halt'),than('halfhalt',330).trunk,-5,5)
 const on=than('forward',40);hold(of('shoulders in the light seat'),on.trunk,14,36);hold(of('hip out of the saddle'),on.lift,22,70);hold(of('hands up the neck'),on.left,50,190)
 for(const [aid,mine,other] of [['left','left','right'],['right','right','left']] as const){const r=than(aid,30);hold(of('the hand that takes: '+aid),r[mine],-150,-40);hold(of('the hand that gives beside it: '+aid),r[other],0,60)}
 // A horse that pulls has his arms straight, his feet in front and his shoulders at work.
 const pull=aided('pull'),stride:number[]=[],arms:number[]=[],over:number[]=[]
 for(let t=250;t<330;t+=4){poseOf(actor,pull,zeroAt+t);const r=read(actor);stride.push(r.trunk);arms.push(r.hand[0]);over.push(r.across)}
 hold(of('the feet against a horse that pulls'),than('pull',300).foot,50,150);hold(of('the back against a horse that pulls'),Math.max(...stride)-Math.min(...stride),9,40);hold(of('the hands pulled out'),than('pull',300).left,30,170)
 // ---- Over a fence ------------------------------------------------------------------------
 const over_=(aid:Aid,t:number)=>{const run=aided(aid);poseOf(actor,run,begins(run,aid)+t);return read(actor)}
 const good=over_('good',45),behind=over_('behind',45),push=over_('early',0),first=over_('good',0),down=over_('neck',90),well=over_('good',90)
 hold(of('trunk over the fence, ridden right'),good.trunk,42,66);hold(of('trunk over the fence, left behind'),behind.trunk,-25,8);hold(of('arms of one left behind'),behind.arm[0],.78,1);hold(of('his feet in front of those of a good one'),behind.foot-good.foot,110,300)
 // His hands go up the mane with the forehand. Bent sharply the fists stood under his chin until the top of the jump.
 for(const at of [20,30,45])hold(of(`his arms ${at} ticks after the push, ridden right`),Math.min(...over_('good',at).arm),.70,.93)
 // And the hands of a good rider stay under his shoulders on the way up, also over the big ones: they stood beside his helmet.
 {let n=0,high=-1
  for(let t=1,was=false,up=0;t<big.rec.ticks&&n<4;t++){big.seek(t);const air=big.s[19]>=0;if(air&&!was)up=t;was=air
   if(!up||![18,24].includes(t-up))continue
   poseOf(actor,big,t);for(const l of actor.limbs)high=Math.max(high,(l.wrist.y-l.arm.position.y)*1000);if(t-up===24)n++}
  hold(of('hands against the shoulders over 1.50 m'),high,-170,5)}
 hold(of('trunk at the push, too early, against right'),push.trunk-first.trunk,32,75);hold(of('the feet of one who goes too early'),push.foot-first.foot,-260,-90)
 hold(of('trunk at the landing, on the neck, against right'),down.trunk-well.trunk,22,65)
 // Whoever answers the push a sixth of a second later rides well, and must not look left behind.
 const answers=[0,8,16,24,32,40].map(t=>over_('answers',t).trunk);hold(of('trunk of one who answers the push'),Math.min(...answers),answers[0]-7,90);hold(of('trunk of one who answers the push, on the top'),over_('answers',50).trunk,38,68)
 // Two strides later all of them sit again.
 for(const aid of ['good','answers','behind','early','neck'] as const)hold(of('trunk two strides after '+aid),over_(aid,235).trunk,2,38)
 // ---- Nothing leaps -------------------------------------------------------------------------
 // No joint moves faster than a body does, and none gets there with a jerk that the saddle has not
 // made: a horse that falls out of a canter held too long still changes its waves in one tick.
 for(const aid of ['leg','halfhalt','forward','right','pull','good','answers','behind','early','neck'] as const){
  const run=aided(aid),z=begins(run,aid);let last:Vector3[]|undefined,step:Vector3[]|undefined
  for(let t=z-(isFence(aid)?140:10);t<Math.min(run.rec.ticks,z+(aid==='pull'?430:240));t++){
   poseOf(actor,run,t);const p=[new Vector3(-.034,1.733,0).applyMatrix4(actor.bones[0].matrix),actor.torso.position,actor.face.position,...actor.limbs.flatMap(l=>[l.arm.position,l.sleeve.position,l.wrist,l.shin.position,l.shoe.position])].map(v=>v.clone())
   if(last){const now=p.map((v,i)=>v.clone().sub(last![i]));now.forEach((d,i)=>{if(!i)return;if(d.length()>.075)wrong.push(`${names[who]}, ${aid}: joint ${i} goes ${(d.length()*1000).toFixed(0)} mm in the tick ${t-z}`);if(!step)return;const jerk=d.clone().sub(step[i]).length()-1.4*now[0].clone().sub(step[0]).length();if(jerk>.022)wrong.push(`${names[who]}, ${aid}: joint ${i} jerks ${(jerk*1000).toFixed(0)} mm in the tick ${t-z}`)});step=now}
   last=p
  }
 }
}
// ---- Live, replay and a step back are one ride ------------------------------------------------
{const run=aided('behind'),a=pair(model,0,0,true,run.course),b=pair(model,0,0,true,run.course),z=begins(run,'behind'),seen=new Map<number,ReturnType<typeof read>>()
 for(let t=z-60;t<z+200;t++){poseOf(a,run,t);if(t%23===0)seen.set(t,read(a))}
 for(const t of [...seen.keys()].reverse()){poseOf(b,run,t);assert.deepEqual(read(b),seen.get(t),'A step back to '+t+' shows another rider')}}
// ---- Rides from before the aids look as they did -----------------------------------------------
// Where the rein lies in the fist, not the wrist: a new glove may hold it with other fingers.
// Trunk and feet are those of the rider without aids on the same horse. The hands lie 8 mm further
// forward than his, because the upper arm hangs more openly for everybody since the back swings,
// and over a fence a finger's breadth higher on the neck, so that one sees them from the saddle.
// Sienna has a short head of her own since horse-16. Her bit lies a millimetre elsewhere, and three
// of the five hands with it: 373.25, 396.25 and 395.58 were 372.15, 395.67 and 394.94. Since the
// heads are measured from photographs the corner of the mouth sits higher, and the bit with it:
// the same three are 371.17, 394.94 and 394.31.
{const old=ridden({rider:'good',version:24}),a=pair(model,2,0,true,old.course)
 for(let t=0;t<old.rec.ticks;t+=61){old.seek(t);assert.equal(old.lookAt().rider.aids,undefined,'An old ride has aids at '+t)}
 const was:Record<number,[number,number,number]>={532:[19.70,371.17,47.31],577:[50.81,707.46,55.4],900:[18.30,394.94,53.82],1202:[30.47,378.02,151.59],1520:[21.17,394.31,48.38]}
 for(const [t,[trunk,hand,foot]] of Object.entries(was)){poseOf(a,old,+t);const r=read(a);hold('trunk of the old ride at '+t,r.trunk,trunk-.02,trunk+.02);hold('hand of the old ride at '+t,r.rein,hand-.2,hand+.2);hold('foot of the old ride at '+t,r.foot,foot-.2,foot+.2)}}
assert(!wrong.length,'\n'+wrong.slice(0,40).join('\n')+(wrong.length>40?`\n... ${wrong.length} in all`:''))
console.log('Seven aids and four fences of three riders are where they belong')

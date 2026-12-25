// What a horse does first when it is back in its own straw. It smells at it, scrapes it
// once with a forefoot, goes down on its knees and then behind, falls over on its side,
// throws its legs up and rubs its back from one side to the other. Then it lies there
// for a moment, gets up in front and behind, and shakes itself from the ears to the tail.
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import {ease,neckline,type Pose} from '../loose'
import {asleep,clear,down,flat,laid,lie,wakes,type Rise} from '../barn/lying'
import {hauls,rising} from '../barn/rest'

const {PI,sin,cos,min,max,exp,log,abs}=Math,soft=(x:number)=>{const u=clip(x);return u*u*u*(u*(6*u-15)+10)}
// Up, and down again.
const hill=(t:number,from:number,top:number,to:number)=>soft((t-from)/(top-from))*(1-soft((t-top)/(to-top)))
// Seconds since the knees began to bend: when it lies on the breastbone, when it falls to
// the side, when the legs go up, how often it rubs, and when it gets up again.
export const roll={chest:1.95,side:2.35,over:3.25,rubs:3,rub:1.05,back:.95,rest:1.1} as const
const ends=roll.over+.8+roll.rubs*roll.rub,sits=ends+roll.back+roll.rest,stands=sits+.95
export const long=stands+3.3
// From then on his legs carry him again.
export const stood=stands
// Going down is not getting up backwards: the forehand kneels first, one knee just before
// the other, and the hindquarters follow. They come down slowly as long as the hocks can hold
// them, and fall the last foot and a half.
export function kneels(t:number):Rise{
 const e=(from:number,l:number)=>1-ease((t-from)/l),drop=(from:number,l:number)=>1-clip((t-from)/l)**1.7
 const sags=.38*ease((t-.80)/.62),falls=clip((t-1.30)/.40)**1.8
 return {fore:[e(.10,.62),e(.24,.62)],hind:[e(1.20,.46),e(1.10,.46)],front:t<.95?mix(1,.42,ease((t-.12)/.80)):.42*drop(.95,.60),rear:mix(1,.90,ease(t/.9))*(1-sags)*(1-falls),roll:ease((t-1.0)/.8),ahead:.13*ease(t/.9)*(1-ease((t-1.2)/.7))}
}
// --- Lying on the ground and not in it ---
// How high the middle of him is, in metres, while withers, ribs or croup touch the ground, for every
// .15 of a turn from the near side over the back. Measured on the skin of the body.
const prop={withers:[.315,.310,.300,.296,.288,.291,.301,.346,.391,.436,.475,.504,.522,.528,.522,.504],ribs:[.347,.339,.333,.326,.329,.353,.369,.377,.377,.382,.389,.393,.407,.411,.406,.391],croup:[.302,.304,.301,.324,.346,.367,.382,.395,.402,.406,.410,.410,.407,.405,.408,.410]}
// A curve through them without corners.
const read=(l:readonly number[],turn:number)=>{const x=clip((-1.2-turn)/.15,0,15),k=min(14,Math.floor(x)),u=x-k,g=(i:number)=>l[clip(i,0,15)];return ((1-u)**3*g(k-1)+(3*u**3-6*u*u+4)*g(k)+(-3*u**3+3*u*u+3*u+1)*g(k+1)+u**3*g(k+2))/6}
// So deep the sand gives under him.
const sunk=.022
const rests=(turn:number,twist:number)=>{const f=read(prop.withers,turn),r=read(prop.croup,turn+twist),pitch=(f-r)/1.05,line=r+.42*pitch,ribs=read(prop.ribs,turn+.5*twist),d=ribs-line;return {pitch,high:line+.012*log(1+exp(d/.012))-sunk}}
// The outline of head and neck, as the skin has it when he stands: one side of it, and on which joint of the
// neck (0 to 7, the head is 8) it hangs. With these he feels where the ground is. Ears are not among them: they fold.
const skin:[number,number,number,number][]=[[8,1,1.70,0],[8,1.06,1.68,.10],[8,.89,2.01,0],[8,.94,1.96,.11],[8,1.37,1.45,.05],[8,1.09,1.83,.14],[8,1.08,2.06,.05],[8,1.44,1.49,.05],[8,1.46,1.52,0],[8,1.45,1.53,.05],[8,1.23,2.0,.07],[8,1.28,1.87,.13],[8,1.16,2.04,.12],[8,1.20,1.83,.14],[8,1.36,1.62,.07],
 [2,.86,1.40,0],[2,.75,1.48,.13],[3,.56,1.80,0],[3,.50,1.74,0],[3,.87,1.41,0],[3,.79,1.57,.11],[3,.64,1.72,.10],[4,.67,1.88,0],[4,.92,1.54,0],[4,.82,1.62,.11],[4,.77,1.79,.11],[5,.78,1.95,0],[5,.98,1.65,0],[5,.87,1.73,.11],[5,.85,1.88,.11],[6,.79,1.96,0],[6,.93,1.88,.13]]
const both=skin.flatMap(([k,x,y,z])=>z?[{k,p:V(x,y,z)},{k,p:V(x,y,-z)}]:[{k,p:V(x,y,0)}]),q=V()
type Neck=[pitch:number,yaw:number,tilt:number,nod:number,twist:number]
const bones=(trunk:T.Matrix4,[pitch,yaw,tilt,nod,twist]:Neck)=>neckline(trunk,{pitch,yaw:.6*yaw,twist:clip(.4*yaw+twist,-.62,.62),roll:clip(.5*tilt,-.3,.3),nod,tilt:clip(tilt,-.42,.42),long:0})
// Metres between the lowest place of it and the ground, evened out where another place takes over.
function over_(trunk:T.Matrix4,n:Neck){const {links,face}=bones(trunk,n);let sum=0;for(const {k,p} of both)sum+=exp(-q.copy(p).applyMatrix4(k===8?face:links[k]).y/.012);return -.012*log(sum)}
// The neck as it would like to be, brought to `gap` metres over the ground by the shortest way.
function feels(trunk:T.Matrix4,want:Neck,gap:number):Neck{
 const n:Neck=[...want];for(let round=0;round<5;round++){const c=over_(trunk,n),d=gap-c;if(abs(d)<.001)break
  const h=.01,p=(over_(trunk,[n[0]+h,n[1],n[2],n[3],n[4]])-c)/h,y=(over_(trunk,[n[0],n[1]+h,n[2],n[3],n[4]])-c)/h,g=p*p+y*y+.02;n[0]=clip(n[0]+clip(d*p/g,-.35,.35),-2.2,.30);n[1]=clip(n[1]+clip(d*y/g,-.35,.35),-1.4,1.4)}
 return n
}
// `wakes` lifts him a hand's breadth on the way from one to the other, as somebody does who gets up. Who falls over stays on the ground.
function settled(p:Pose,u:number):Pose{
 const by=-.078*sin(PI*clip(u))**2,all=[p.trunk,p.hips,...p.limbs.flat(),...p.soles];for(const m of all)m.elements[13]+=by;for(const v of p.points.flat())v.y+=by
 return p
}
// Legs in the air. The forearm points up and a little ahead, the knee is the highest place of it and the
// cannon hangs back from there. Hind the hock is half open and the thigh falls outwards. No two are alike.
const air:[number,number,number,number][]=[[-.78,.36,-.29,.80],[.37,.41,-.20,1.62],[-.66,.24,.31,.70],[.29,.30,.21,1.80]]
// What the neck does then, stretched out on the ground. Pitch, tilt and nod.
export const onBack=[-.90,0,.50]
// neck is all that the neck does by itself where own is 1, and lies on top of the rest where it is 0.
export type Rolls={body:Pose,phase:'kneels'|'side'|'over'|'lies'|'rises',press:number,neck:Neck,own:number,heave:number,over:number}
// How far the neck stands free of him before he falls and as he gets up again.
const onSide:Neck=[-.50,.10,0,.34,-.55]
// `straw` is how high the bed under his head stays, in metres, when he lies on it.
export function rolls(t:number,straw=0):Rolls{
 const own=soft((t-1.95)/.65)*(1-soft((t-sits+.1)/1.05)),bows=.20*ease(t/.8)*(1-soft((t-1.95)/.65))
 const e=ends+roll.back,falls=soft((t-roll.side)/.75),up=soft((t-roll.over)/.85),off=soft((t-ends)/roll.back),u=up*(1-off)
 // From one shoulder blade to the other. The shoulders go first and the hips come after them.
 const n=(t-roll.over-.62)/roll.rub,on=ease((t-roll.over-.62)/.35)*(1-ease((t-ends+.15)/.4)),wave=(late:number)=>sin(2*PI*n-late)*on,rub=wave(0),n4=(late:number)=>sin(4*PI*n-late)*on
 // He takes a swing before he throws himself over: back a little, legs in, head up.
 const swing=hill(t,roll.over-.35,roll.over-.02,roll.over+.32),turn=mix(flat.roll,-2.93,u)+.14*swing+.44*rub,twist=.26*(hill(t,roll.over+.05,roll.over+.45,roll.over+.95)+wave(1.15)-.55*hill(t,ends+.05,ends+.45,e))
 let body:Pose,phase:Rolls['phase'],press=1
 if(t<roll.side){const r=kneels(t);body=lie(r);phase='kneels';press=1-max(r.front,r.rear)}
 else if(t<stands){
  const feet=(i:number):[number,number,number,number]=>{
   // Behind he kicks out to the full length of the leg. In front he paddles, half folded. Between the
   // kicks they hang loose, so they come after him when he turns to the other side.
   const [x,y,z]=flat.feet[i],a=air[i],fore=i%2===1,late=[.4,2.3,3.5,5.4][i],kick=sin(2*PI*n+late)*u*on,beat=max(0,kick)**2,flop=.10*wave(1.9+.25*i)*u,tuck=4*up*(1-up)*(1-off)+.6*swing
   return [mix(x,a[0]+(fore?.17*beat+.05*n4(late)*u:-.10*beat),u)+(fore?.10:-.10)*tuck,mix(y,a[1]-(fore?.13:.26)*beat+.05*max(0,-kick),u)+.10*swing,mix(z,a[2],u)+flop,mix(flat.loose[i],a[3]-(fore?.42:.30)*beat+.24*n4(late+1)*u,u)]}
  const {pitch,high}=rests(turn,twist),side=laid(turn,high,flat.behind+.27*(turn-flat.roll),feet,.13*rub+.04*wave(1.6),pitch,twist),w=soft((t-sits-.05)/.90)
  body=clear(falls<1?settled(wakes(lie(down),side,falls),falls):w>0?settled(wakes(side,lie(down),w),w):side)
  phase=t>=sits?'lies':u>.5?'over':'side'
 }else{const r=rising(t-stands);body=lie(r);phase='rises';press=1-max(r.front,r.rear)}
 // The neck. It comes down last when he falls, swings up to take the body over, sweeps from side to side
 // while he rubs, poll and jaw on the ground, and is up again first.
 const [pull,nods]=hauls(t-stands);let neck:Neck=[-.10*ease(t/.8)*(1-soft((t-1.95)/.65))+pull,0,0,bows+nods,0]
 if(own>0){
  const want:Neck=[mix(onSide[0],onBack[0],u)-.42*hill(t,roll.over-.30,roll.over+.22,roll.over+.80)+.10*n4(.6),onSide[1]*(1-u)+.62*wave(-.8),.30*wave(-.3),mix(onSide[3],onBack[2],u)-.62*hill(t,roll.over-.30,roll.over+.18,roll.over+.75)+.20*n4(0)+.30*hill(t,sits-.35,sits+.10,sits+.70),onSide[4]*(1-u)*soft((t-roll.side-.30)/.55)*(1-soft((t-sits+.40)/.45))]
  const gap=-.012+straw+.46*(1-soft((t-roll.side-.12)/.80))+.17*hill(t,roll.over-.32,roll.over+.20,roll.over+.82)+.045*max(0,n4(1.2))+.14*hill(t,ends+.05,ends+.50,e+.02)+.55*soft((t-sits+.35)/.95)
  const lies=feels(body.trunk,want,gap);neck=neck.map((x,i)=>x+own*lies[i]) as Neck
 }
 return {body,phase,press,neck,own,heave:rub*u,over:u}
}
// He shakes the dust out, on all four feet: it begins at the ears, runs back over shoulders and belly and leaves by
// the tail. Large animals do that about four times a second (Dickerson and others 2012). u is seconds since it began.
export const shaking={long:2.0,beat:4.1}
export function shakes(u:number){
 const part=(from:number,to:number)=>ease((u-from)/.28)*(1-ease((u-to+.45)/.45)),wave=(late:number)=>sin(2*PI*shaking.beat*u-late),head=part(0,1.35),trunk=part(.22,1.70),rear=part(.45,shaking.long)
 return {bend:[-.10*head,.16*head*wave(.7),.52*head*wave(0),.10*head,0] as Neck,sway:[0,-.018*trunk,.010*trunk*wave(1.0),.080*trunk*wave(1.2),0,.016*rear*wave(2.2)] as [number,number,number,number,number,number],wag:[.75*rear*wave(2.8),.12*rear] as [number,number],pin:.45*head,shut:.75*head,level:-.12-.30*head,over:rear}
}
// --- Lying down to rest -------------------------------------------------------------------
// He goes down as he does for a roll and stays on his breastbone. If he feels at home he lets himself go on
// his side for a while: `flat` is from when to when, in seconds since he lay down. `long` is how long he lies in all.
export type Nap={long:number,flat?:readonly [from:number,to:number]}
export const napping=(n:Nap)=>roll.chest+n.long+3.3
// `out` is how far he lies flat, `press` how much of him is on the ground, and `up` counts from the moment he gets up.
export function naps(t:number,n:Nap):{body:Pose,neck:Neck,press:number,out:number,up:number}{
 const lies=t-roll.chest,up=lies-n.long
 if(lies<0){const r=kneels(t),nod=.20*ease(t/.8)*(1-ease((t-1.2)/.75));return {body:lie(r),neck:[-.5*nod,0,0,nod,0],press:1-max(r.front,r.rear),out:0,up:-1}}
 if(up>=0){const r=rising(up),[pull,nods]=hauls(up);return {body:lie(r),neck:[pull,0,0,nods,0],press:1-max(r.front,r.rear),out:0,up}}
 const [from,to]=n.flat??[1e9,1e9],falls=soft((lies-from)/2.1),wakes_=ease((lies-to)/2.6),out=falls*(1-wakes_),dream=clip((sin(t*.9-1)-.55)*3)*Number(out===1)
 const body=out===0?lie(down):out===1?asleep(t,dream):clear(wakes_>0?wakes(asleep(t),lie(down),wakes_):settled(wakes(lie(down),asleep(t),falls),falls))
 // The head goes down last and comes up first.
 const late=wakes_>0?1-ease((lies-to)/1.5):ease((lies-from-.45)/1.75),[a,b,c,d]=flat.neck
 return {body,neck:[a*late,b*late,c*late,d*late,0],press:1,out:late,up:-1}
}

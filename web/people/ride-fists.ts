// His own hands, as he sees them himself. Through the lens in the saddle they are the only thing of oneself, so
// there they are not laid out from the seat but made here: where each fist is, how it is turned, how the wrist
// bends, where the elbow hangs and what each finger does. ride-pose.ts calls it when `root.userData.eyes` says that
// the picture is his own, and blends it with what a moment of his own wants of a hand (ride-moments.ts).
//
// Everything hangs on the neck of the horse, a place on the crest that slides forward over a fence. Whoever stands
// beside it sees less of that than he feels: the real fists lie lower and nearer to his belt, where no lens shows them.
//
//  the canter       the neck nods and the hands go with it, out of the elbow, the wrist takes up the last centimetre.
//                   The fingers are softer when the neck goes away and firmer when it comes back
//  a half-halt      the ring finger closes, the others follow, the wrist turns in, the elbow comes back, and it gives again
//  before a fence   three strides out they get quiet and wait
//  over it          along the crest, the little finger opens first and lets the rein slide, the knuckles lie on the neck
//  the landing      a shock through both wrists, one hand catches him. Then he takes the rein up again, hand over hand
//  a mistake        they hold on to the mane and let go one after the other
//  at rest          one of them settles the spare rein, strokes the mane with the thumb, opens and closes once
// All of it is a function of the state at one tick. Which hand begins and how often comes from the tick of the landing.
import {beside,ride as rides,seat} from '../view/saddle'
import {stumble} from '../feel'
import {Matrix4,Quaternion,Vector3} from 'three'
import type {SkinnedMesh} from 'three'
import {V,clip,mix} from '../mesh'
import {bell,type Told} from '../horse/reactions'
import {Happens as H} from '../../content/ride-events'
import type {Aids} from './ride-aids'
import type {Act} from './ride-moments'
import type {Jolt} from './ride-jolt'
const {sin,cos,exp,max,min,abs,hypot,sqrt,PI}=Math,TURN=2*PI
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)},ramp=(x:number,a:number,b:number)=>smooth((x-a)/(b-a))
// Which hand, how many, how long: the same number for the same tick.
const lot=(tick:number,salt:number)=>{let h=(Math.round(tick)*2654435761+salt*40503)>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;return ((h^h>>>13)>>>0)/4294967296}

// ---- Six pairs of hands ----------------------------------------------------------------------
// No two hands are alike, and not those of one person either. Left first. roll: how far the fist tips in from the
// upright, degrees. up, ahead, out: metres. in: how far the knuckles look to the middle, degrees. late: seconds after the
// neck. much: how far it goes with the neck.
// bow: how far the forearm runs out from the hand to the elbow, radians: the elbow is close to the ribs, and never both alike. fingers: thumb first, on top of the soft fist, above nought is tighter.
type Own={roll:number,up:number,ahead:number,out:number,in:number,drop:number,late:number,much:number,bow:number,fingers:readonly number[]}
const pairs:readonly (readonly [Own,Own])[]=[
 [{roll:22,up:.014,ahead:-.014,out:.006,in:3,drop:2,late:.010,much:.92,bow:.12,fingers:[.10,.06,-.04,.02,-.22]},{roll:28,up:-.010,ahead:.018,out:-.006,in:9,drop:8,late:.038,much:1.08,bow:.24,fingers:[-.10,-.24,-.05,.10,.04]}],   // Elena: the left one is higher, the right one rounder and a little ahead
 [{roll:28.5,up:-.012,ahead:.020,out:.010,in:10,drop:7,late:.036,much:1.12,bow:.26,fingers:[.05,-.20,.05,.18,.10]},{roll:23,up:.010,ahead:-.010,out:.002,in:3,drop:2,late:.008,much:.96,bow:.15,fingers:[.18,.10,.12,.10,-.15]}],      // Marcus: the other way round, and more of it
 [{roll:21.5,up:.010,ahead:.010,out:-.006,in:2,drop:1,late:.022,much:.84,bow:.12,fingers:[.20,.20,.18,.22,.12]},{roll:25.5,up:-.004,ahead:-.008,out:.004,in:6,drop:6,late:.006,much:.90,bow:.17,fingers:[.05,.12,.02,.20,.20]}],         // Marta holds both firmly
 [{roll:24.5,up:-.006,ahead:.016,out:.012,in:6,drop:4,late:.040,much:1,bow:.25,fingers:[-.12,-.30,-.18,0,-.25]},{roll:21,up:.014,ahead:-.006,out:.006,in:3,drop:8,late:.012,much:.92,bow:.14,fingers:[0,-.10,-.10,.05,-.35]}],          // Halvard: two fingers do it
 [{roll:29,up:-.008,ahead:-.010,out:.014,in:10,drop:9,late:.014,much:1.14,bow:.28,fingers:[.15,.05,.05,.12,-.30]},{roll:23.5,up:.012,ahead:.018,out:.004,in:4,drop:3,late:.042,much:1.04,bow:.19,fingers:[-.05,-.18,.08,.15,.05]}],
 [{roll:23,up:.006,ahead:.010,out:0,in:4,drop:3,late:.026,much:.96,bow:.17,fingers:[.05,0,0,.08,-.10]},{roll:26,up:-.004,ahead:-.006,out:.004,in:7,drop:6,late:.010,much:1,bow:.10,fingers:[0,-.08,.04,.06,-.02]}]
]
// ---- Places --------------------------------------------------------------------------------
// The crest at rest, metres ahead of the middle of the horse and its height there.
export const CREST=(x:number)=>1.845+.63*(x-.60)-.75*max(0,x-.90)**1.5
// Where the rein enters the fist: along the neck, over the crest, beside it. Both fists stand just before the withers with a
// hand's width between them, as every trainer tells him.
const REST={ahead:.40,up:.062,out:.092,wide:.030} // wide: so much more on the flat. The rein goes straight past the neck then and need not go round it
const FENCE={ahead:.230,up:-.050}               // how far it goes along the crest over a fence, and how much lower beside it
// In the frame of a hand, thumb side up: which way the rein lies in the fist, and how far it leans in by itself.
const LEAN=25.9
// Points on the inside of the fist and at the wrist, for the right hand, metres from where the rein enters it.
const TOUCH:readonly [number,number,number][]=[[.010,-.017,-.015],[0,-.018,-.025],[-.010,-.009,-.036],[-.013,-.004,-.038],[.009,-.004,-.026],[.018,.017,-.026],[-.010,.024,-.036],[.010,.030,-.030],[.014,.050,-.040],[-.012,.058,-.046],[-.040,.060,-.040],[-.040,.022,-.020],[-.070,.020,-.012]]

// The coat of the neck at rest, seen from behind: how wide it is at a height, half of it, on a net of two centimetres.
const NX=40,NY=36,X0=.36,Y0=1.42,CELL=.02
// Which bones carry the crest, and by how much, every two centimetres: in a turn the neck bends, and the hands with it.
export type Coat={wide:Float32Array,bones:number[][],weights:number[][]}
const known=new WeakMap<object,Coat>()
export function coatOf(horse:SkinnedMesh):Coat{
 const g=horse.geometry,had=known.get(g);if(had)return had
 const wide=new Float32Array(NX*NY).fill(-1),{position:p,skinIndex:sk,skinWeight:sw}=g.attributes,ix=g.index?.array
 const put=(x:number,y:number,z:number)=>{const i=Math.round((x-X0)/CELL),j=Math.round((y-Y0)/CELL);if(i>=0&&j>=0&&i<NX&&j<NY){const k=j*NX+i;if(z>wide[k])wide[k]=z}}
 // Between the points of a large triangle the skin goes on.
 if(ix)for(let i=0;i<ix.length;i+=3){
  const a=ix[i],b=ix[i+1],c=ix[i+2];if(p.getX(a)<X0-.05||p.getX(a)>X0+NX*CELL+.05||p.getY(a)<Y0-.05||p.getZ(a)<-.03)continue
  for(let u=0;u<=3;u++)for(let v=0;u+v<=3;v++){const s=u/3,t=v/3,r=1-s-t;put(r*p.getX(a)+s*p.getX(b)+t*p.getX(c),r*p.getY(a)+s*p.getY(b)+t*p.getY(c),r*p.getZ(a)+s*p.getZ(b)+t*p.getZ(c))}
 }
 const sums=Array.from({length:NX},()=>new Map<number,number>())
 for(let v=0;v<p.count;v++){
  const x=p.getX(v),y=p.getY(v);if(x<X0-.1||x>X0+NX*CELL+.1||y<CREST(Math.max(.4,Math.min(x,.98)))-.16)continue
  for(let i=0;i<NX;i++){const d=(X0+i*CELL-x)/.035;if(d*d>9)continue;const w=exp(-d*d);for(let k=0;k<4;k++){const m=sw.getComponent(v,k);if(m>.01){const b=sk.getComponent(v,k);sums[i].set(b,(sums[i].get(b)??0)+w*m)}}}
 }
 const bones:number[][]=[],weights:number[][]=[];sums.forEach(m=>{const all=[...m].sort((a,b)=>b[1]-a[1]).slice(0,5),sum=all.reduce((s,q)=>s+q[1],0)||1;bones.push(all.map(q=>q[0]));weights.push(all.map(q=>q[1]/sum))})
 const out={wide,bones,weights};known.set(g,out);return out
}
// The neck at that length as it stands now: a turn and a place, made of the bones that carry it there.
export function neckAt({bones,weights}:Coat,horse:SkinnedMesh,x:number,out:Matrix4){
 const u=clip((x-X0)/CELL,0,NX-1.001),i=Math.floor(u),t=u-i,e=out.elements;e.fill(0)
 for(const [k,f] of [[i,1-t],[i+1,t]])bones[k].forEach((b,n)=>{const m=horse.skeleton.bones[b].matrix.elements,w=f*weights[k][n];for(let c=0;c<16;c++)e[c]+=w*m[c]})
 return out
}
// Half the width of the neck there, below nought above the crest: so far is it to the middle of nothing.
export function widthAt(wide:Float32Array,x:number,y:number){
 const u=clip((x-X0)/CELL,0,NX-1.001),v=clip((y-Y0)/CELL,0,NY-1.001),i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j,at=(a:number,b:number)=>{const w=wide[b*NX+a];return w<0?-.04:w}
 return (at(i,j)*(1-s)+at(i+1,j)*s)*(1-t)+(at(i,j+1)*(1-s)+at(i+1,j+1)*s)*t
}

export type Said={
 who:number,tick:number,t:number,phase:number,canter:number,walk:number,active:number,speed:number,bend:number
 air:boolean,arc:number,since:number,far:number,ready:number // over a fence from 0 to 1, seconds since the landing, metres to the next one, how near the take-off is
 horse:SkinnedMesh,h:number,starts:readonly Vector3[],face:Vector3
 aid?:Aids,act?:Act,jolt?:Jolt,later?:Jolt,events?:readonly Told[],calm:boolean,coat:Coat
 slips?:readonly number[]                   // left behind over a fence: how much rein runs through each hand, metres (ride-left.ts)
 skin?:{off(q:Vector3,side:number,out:Vector3):number} // the coat as it stands at this tick (ride-spare.ts)
 gone:readonly number[]                     // how far each hand has left its rein: then the other one has both
 wrist:readonly Vector3[],fore:number // the wrist in the frame of each hand, and how long the forearm is
}
export type Fist={at:Vector3,turn:Quaternion,wrist:Vector3,elbow:Vector3,fingers:number[],on:number}

const way_=V()
export function fistsOf(q:Said):[Fist,Fist]{
 const {tick,t,phase,canter,active,bend,air,arc,since,far,aid,act,jolt,calm}=q,own=pairs[q.who]??pairs[0],aloft=air?ramp(arc,0,.22):1-ramp(since,0,.30),ground=1-aloft,live=calm?.25:1
 const p=V(),n=V(),neckM=new Matrix4(),back=new Matrix4()
 // ---- What the ride does ------------------------------------------------------------------
 const landed=tick-since*120,first=lot(landed,1)<.5?0:1,twice=lot(landed,2)<.55,catches=lot(landed,3)<.5?0:1
 const near=far<90?far:99,waits=(air?1-ramp(arc,0,.25):ramp(near,12.5,8.5))*ramp(since,.6,1.2) // three strides out
 const prop=aid?clip(aid.prop)*.8:0,hug=aid?clip(aid.early):0,left=aid?clip(aid.arms):0
 // Along the crest: a little in the last moment on the ground, then with the push of the hind legs, and back in the first stride.
 const goes=(i:number)=>air?.16*ramp(since,.5,.9)*(1-ramp(arc,0,.3))+ramp(arc,.0,.34+.05*(i===first?1:0))*(1-.16*(1-ramp(arc,0,.3))):max(.16*smooth(q.ready)*ramp(since,.5,.9),1-ramp(since,.05+.07*(i===catches?1:0),.44+.10*(i===catches?1:0)))
 // Taking up the rein again: when, which hand, and once or twice.
 const free=since<9&&!air?1-ramp(9-near,0,4):0,grips=[0,1].map(i=>{
  const at=(k:number)=>.36+.29*k+.06*lot(landed,4+k),mine=(k:number)=>(first+k)%2===i,b=(k:number)=>{const x=since-at(k);return x>0&&x<.38?x/.38:-1}
  let slide=0,open=0,helps=0;for(let k=0;k<(twice?3:2);k++){const x=b(k);if(x<0)continue;const go=smooth(x/.38)*(1-smooth((x-.52)/.48)),hold=smooth(x/.18)*(1-smooth((x-.72)/.28));if(mine(k)){slide+=go;open+=smooth(x/.26)*(1-smooth((x-.30)/.34))}else helps+=hold}
  return {slide:slide*free*live,open:open*free,helps:helps*free*live}
 })
 // At rest one of them always finds something to do. Eleven seconds, and another one.
 const idle=(1-active*canter)*(1-clip(q.speed/3.4))*(q.act?.35:1)*(air?0:1)*(calm?0:1),slot=Math.floor(t/7.3),into=t-7.3*slot,what=lot(slot,7),who_=lot(slot,8)<.5?0:1,busy=idle*ramp(into,1.1,1.8)*(1-ramp(into,3.9,4.7))
 // A rail he has heard: both close, and one holds on to the mane for a moment longer.
 let shock=0,rail=0,railAt=0,wrong=0,past=0
 for(let k=(q.events?.length??0)-1;k>=0;k--){const e=q.events![k],a=(tick-e.tick)/120;if(a<0)continue;if(a>4)break;if(!wrong&&(e.type===H.Refusal||e.type===H.RunOut||e.type===H.Unseated||e.type===H.Spook||e.type===H.Buck||e.type===H.Stumble))wrong=e.tick;if(!past&&(e.type===H.RunOut||e.type===H.Refusal))past=1-ramp(a,0,.4);if(e.type===H.Rail&&!rail){rail=bell(a-.05,.12,.45,.6);railAt=e.tick}}
 if(!air&&since<1)shock=exp(-since/.10)*sin(min(1,since/.11)*PI*.95)*(since<.5?1:0)
 // The neck. The way of the mouth in a stride, in time with it: it goes away, and it comes back.
 const nod=(late:number)=>cos(phase-late*13-NOD),gait=canter*active*(air?1-ramp(arc,0,.2):ramp(since,.25,.75))
 const mid=p.set(REST.ahead+.05,CREST(REST.ahead+.05),0).applyMatrix4(neckAt(q.coat,q.horse,REST.ahead+.05,neckM)).clone()
 // ---- The picture ---------------------------------------------------------------------------
 // Where the lens is and how far it looks down, near enough (web/view/saddle.ts): the hands have to be in it, whatever
 // the neck does, and the elbows below it.
 // When the horse has said no or run out the next fence is far away in one tick, and his eyes take their time to come down from the last one.
 const meet=air?ramp(arc,.55,.95):1-ramp(since,.12,.52),comes=air?1-ramp(arc,.4,.9):Math.max(past,ramp(near,9.5,3)*ramp(since,0,.3)),tall=air?comes:Math.max(past,ramp(near,seat.tall[0],seat.tall[1])*ramp(since,0,.4))
 // It makes most of the way of his face, but where he folds down onto the neck it goes down by a third of it only.
 const share=air?.84:.70,on=share*(q.face.x-seat.rest[0])*(calm?1:.25+.75*aloft),to=.16*Math.tanh(share*1.05*(q.face.y-q.h-seat.rest[1])/.16)
 const folds=air?ramp(arc,seat.over[0]+.08,seat.over[1]+.10):1-ramp(since,seat.after[0],seat.after[1]),rears=air?ramp(arc,0,.22)*(1-ramp(arc,.30,.44)):0
 const z_=beside(q.face.z,mid.z),on_=air?.035*(1-ramp(arc,0,.12)):.035*smooth(q.ready)*ramp(since,.6,.9)+.06*ramp(since,.02,.16)*(1-ramp(since,.26,.5))
 // The lens is a thirtieth of a second behind the body, up and down, and goes through the knees when he lands.
 // From so near he rides more of the way of his face (seat.rides): as the horse goes up it is a hand's breadth late.
 const late=.04*ramp(arc,.10,.165)*(1-ramp(arc,.19,.27))+.045*ramp(arc,.20,.27)*(1-ramp(arc,.38,.47))
 // While the neck comes up to him his hands go on along it, and over the top it is his body that takes them down.
 const up_=air?ramp(arc,.10,.20)*(1-ramp(arc,.30,.44)):0
 const behind=air?.12*ramp(arc,.17,.30)*(1-ramp(arc,.55,.70))-.05*ramp(arc,.04,.12)*(1-ramp(arc,.17,.26))-.08*ramp(arc,.72,.86)+late:-.08*(1-ramp(since,.02,.10))+.10*ramp(since,.06,.14)*(1-ramp(since,.28,.5))
 // Where the horse stumbles his eyes drop by a foot, and hands and elbows go down with them: from below one would look into the open end of a sleeve.
 const fell=calm||air?0:stumble(q.events,tick-rides.late,since-rides.late/120)
 const lens=calm?{x:seat.forward+seat.calm.goes*comes,y:seat.calm.up+.85*q.h+seat.calm.stands*comes,z:z_,down:seat.down,half:(seat.lens+seat.calm.wide)*PI/360}:{x:seat.forward+.5*rides.trip*fell+(.045+.055*(aid?.room??0))*ground+on_-seat.sits*tall-seat.rears[1]*rears+seat.folds[1]*folds+(on<0?seat.back*Math.tanh(on/seat.back):seat.ahead*Math.tanh(on/seat.ahead)),y:seat.up-rides.trip*fell+.97*q.h+seat.stands*tall-seat.folds[0]*folds+seat.rears[0]*rears-behind+to*mix(seat.rides,to<0?seat.sinks:1,aloft),z:z_,down:seat.down+rides.falls*fell-seat.lift*comes+seat.land*meet,half:seat.lens*PI/360}
 // So far below his horizon a thing lies that is at this height of the picture, from the top. In a turn the picture tips
 // with him by a part of the lean, and the outer hand goes down in it.
 const tips=calm?0:.28
 const row=(y:number)=>lens.down+Math.atan((2*y-1)*Math.tan(lens.half)),below=(v:Vector3)=>Math.atan2(lens.y-v.y-tips*lens.z*(v.z-lens.z),max(.02,v.x-lens.x))
 return [0,1].map(i=>{
  const side=i?1:-1,h=own[i],go=goes(i),grip=grips[i]
  const lets=q.slips?.[i]??0,// What he is asked for he does now. The riding tightens the rein over half a second, and until then nothing in the picture had told
  // whether the key was down: a hand that steers came one centimetre in the first tenth, and a half-halt did not come at all. In the last two strides before a fence nobody pulls.
  asks=aid?clip(max(clip(aid.takes),.9*max(0,side*aid.turns)))*ground*(1-ramp(near,11.5,7.5))*(calm?.6:1):0,lends=aid?clip(-side*aid.turns)*ground:0,
  // Both reins: the hands come home. A hand's breadth towards him, close together over the withers and a little up, until the reins are two straight lines to the mouth.
  home=aid?clip(aid.takes)*ground*(1-ramp(near,11.5,7.5))*(1-go)*(calm?.6:1):0,
  takes=aid?1-(1-clip(((i?aid.right:aid.left)-.36)/.60))*(1-.7*asks):0,take=clip(takes)*(1-.75*aloft),gives=aid?clip((.30-(i?aid.right:aid.left))/.30)*ground:0
  const inside=bend*side>0?smooth(abs(bend)/.55)*(calm?-1.2:1):0,outside=bend*side<0?smooth(abs(bend)/.55):0
  // One hand is at the mane first, the other a tenth of a second after it. The first does not wait for the second.
  const holds=clip(max((i===(lot(wrong,9)<.5?0:1)?jolt:q.later)?.hold[i]??0,rail*(i===(lot(railAt,10)<.5?0:1)?.9:.35)))
  const much=.010*h.much*gait*(1-.55*waits)*live,wave=nod(h.late),soft=clip(.5+.5*nod(h.late-.03))
  const settle=busy*(i===who_?1:0),spare=what<.40?settle:0,strokes=what>=.40&&what<.75?settle:0,opens=what>=.75?settle:0,rub=strokes*sin(TURN*1.15*(into-1.8))
  // No hand is ever quite still. One does not know of the other.
  const stray=(w:number,k:number)=>live*(.6*sin(w*t+2.4*k+3.1*i+q.who)+.4*sin(1.618*w*t+1.1*k+5.3*i))
  const long=act?.long??0,crawl=act?.crawl[i]??0
  // ---- Where the fist is ------------------------------------------------------------------
  const crest=max(go,.62*prop,.8*hug),mane=holds*(1-.6*crest)
  let x=REST.ahead+(calm?.03+.7*FENCE.ahead*crest:FENCE.ahead*crest)+h.ahead+.006*stray(1.7,0),up=mix(REST.up+h.up,FENCE.up+.6*h.up,crest)+.005*stray(1.13,2),out=REST.out+REST.wide*(1-crest)+h.out+.004*stray(.83,4)
  x+=wave*much-.020*waits-.045*take*(1-.8*crest)-(.034*asks-.014*lends)*(1-crest)-.046*home+.016*gives+.05*left-.62*lets-.010*inside+.016*outside*ground+.10*mane+.040*(jolt?.reach??0)*4
  up+=.10*lets-.036*outside*ground-.015*inside*ground-.55*wave*much+.006*waits+.010*take+.062*home-.024*shock*(i===catches?1.5:.7)+.030*(jolt?.raise??0)*10*.5-.016*long-.035*mane-.030*rail*.2
  out+=.25*lets+.022*clip(side*(aid?.turns??0))*ground+.055*max(0,inside)*(1-crest)-.010*outside*ground-.008*take-.014*home-.030*grip.helps-.075*mane+.012*gives
  x+=.085*grip.slide-.020*grip.helps-.030*long+.55*crawl-.020*spare+.020*strokes+.010*rub;up+=.008*grip.helps-.010*grip.slide-.4*crawl-.026*spare-.052*strokes;out-=.052*spare+.040*strokes
  // With both reins in it a hand stands over the middle of the crest.
  const both=q.gone[1-i]*(1-q.gone[i]);out=mix(out,.040,both);up=mix(up,.115,both)
  // As far along the crest as it takes to see him: where the neck goes down in front he has gone after it with his hands.
  const place=(x:number)=>p.set(x,CREST(x)+up,side*out).applyMatrix4(neckAt(q.coat,q.horse,x,neckM))
  // And not further than an arm goes when the neck comes up to meet him.
  // Where the horse throws his neck up it folds before the withers, and one line of sight meets it in three places. So all of
  // the way is looked at, every two centimetres, and what lies below that line counts: no hand jumps from one place to the next.
  // The neck comes up under his hands and sinks away, 20 centimetres of it in a stride. They belong to his body as well: half
  // of that way they make, forward and down and back again. From this near it counts, so it is in what he sees.
  const carry=(at:Vector3,x:number)=>{const body=n.set(x+q.face.x-.21,CREST(x)+up+q.face.y-2.445,at.z).sub(at).multiply(way_.set(1,1,0)),far_=body.length();return body.multiplyScalar(far_>1e-6?.17*Math.tanh(far_/.17)/far_*(1-crest)*(1-.8*mane):0)}
  const lies_=Array.from({length:45},(_,k)=>{const v=place(.21+.02*k);return below(v.addScaledVector(carry(v,.21+.02*k),.52))})
  const meets=(y:number)=>{const want=row(y);let q=.20;for(let k=0;k<45;k++)q+=.02/(1+exp((want-lies_[k])/.022));return q},soft_=(v:number)=>.5*(v+sqrt(v*v+.0006))
  // They lie low in the picture, fists and cuffs and a piece of sleeve from the lower corners. Only where he has something to do with them, as when
  // he claps the neck, they come up into it.
  {const does=act?ramp(max(...act.hands.map(q=>max(q.off,q.air,q.neck)),act.long),0,.5):0,lower=.02*tall*ground*(1-does),near=meets(.55*lets+mix(mix(.846,.80,does)+lower+.01*take+.008*home-.06*Math.tanh(max(0,-side*lens.z)/.3),mix(mix(.85,.71,up_),mix(.83,.71,up_),does),crest)),most=max(near+.02,meets(.75*lets+mix(mix(.83,.74,does)+lower,mix(mix(.77,.63,up_),mix(.734,.63,up_),does),crest)));x=near+soft_(x-near);x=most-soft_(most-x)}
  // Where the neck still stands beside the middle of the picture, with reduced motion most of all, because that lens does
  // not go over with him in a turn:
  // the hand on that side goes a little further along it and nearer to the mane, no further out than the edge.
  {const edge=Math.atan(.90*Math.tan(lens.half)*16/9),beside=()=>{const v=place(x);return soft_(Math.atan2(side*(v.z-lens.z),max(.1,v.x-lens.x))-edge-.02)};if(!calm)x+=.055*Math.tanh(beside()/.07);const v=place(x),d=max(.1,v.x-lens.x),lack=beside()*(d+(v.z-lens.z)**2/d),in_=.075*Math.tanh(lack/.075);out-=in_;up+=.10*in_}
  // While the other one is at the neck he leans down to it, and the hand with both reins goes on a little, or he loses sight of it.
  x+=.05*both
  const at=place(x).clone();back.copy(neckM).invert()
  // The hands stand above the mane. From a lens that is not above it they would seem to be beside it.
  at.z+=.012*Math.tanh(.18*(lens.z-at.z+side*out)/.012)*(1-crest)+.008*(1-crest)
  const own_=carry(at,x).clone()
  at.addScaledVector(own_,.52);const settled=own_.multiplyScalar(.48*.6)
  // The elbow hangs below the picture, so the forearm rises out of its lower edge: how steep, in radians.
  const inward=side*(h.bow+.24*(1-crest)+.05*inside-.02*outside*ground-.05*crest)+clip(.35*(lens.z-mid.z),-.10,.10),away=(d:number,out=n)=>out.set(-cos(d),-sin(d),inward*cos(d)).normalize().multiplyScalar(q.fore)
  // Lens, wrist and elbow are a triangle, and never more than nearly a right angle at the elbow: there it would tip over.
  const edge=row(1.10),rises=(w:Vector3)=>{const d=hypot(w.x-lens.x,w.y-lens.y),k=d*sin(max(0,edge-below(w)))/q.fore,m=Math.asin(.94*Math.tanh((k/.94)**3)**(1/3))-edge-.12;return .12+.5*(m+sqrt(m*m+.004))}
  // ---- How it is turned -------------------------------------------------------------------
  // From the elbow over the wrist to the bit, most of the bend in the wrist. Knuckles forward, thumb on top.
  const arm=rises(p.set(-.080,.030,0).add(at));n.copy(q.starts[i]).sub(at);const slope=Math.atan2(n.y,hypot(n.x,n.z)),along=Math.atan2(-side*n.z,max(.05,n.x)),deg=PI/180
  const flex=much*wave/.010 // the last centimetre
  let pitch=mix(clip(.30*slope,-.24,.10),clip(.55*slope,-.34,.16),crest)-h.drop*deg+.10*flex-.16*shock*(i===catches?1.2:.8)+.09*take-.08*spare-.05*gives
  // A wrist bends by thirty degrees and no more.
  {const lack=arm-.60-pitch;pitch+=.5*(lack+sqrt(lack*lack+.006))}
  let yaw=((h.in+1.5*stray(.97,3))*deg+.22*clip(along,-.3,.3))*(1-.35*crest)+.27*take-.10*inside*ground+.08*outside*ground+.10*grip.helps+.05*flex+.16*spare+.10*strokes-.03*waits
  let roll=(h.roll+1.3*stray(1.31,1)+1.6*flex+5*crest+8*take+4*mane-2.5*waits-4*max(0,inside)*ground+3*shock+9*spare+10*strokes+5*grip.helps)*deg;roll=(27.8+6.6*Math.tanh((roll/deg-27.8)/6.6))*deg
  // In the turn the whole of him leans with the horse, a part of it is seen in the fists.
  const bank=clip(Math.atan2(V(0,0,1).transformDirection(neckM).y,1),-.4,.4)
  const fw=V(cos(pitch)*cos(yaw),sin(pitch),-side*cos(pitch)*sin(yaw)),high=V(0,1,0).addScaledVector(fw,-fw.y).normalize(),turn=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(fw,high,V().crossVectors(fw,high)))
  turn.premultiply(new Quaternion().setFromAxisAngle(fw,-side*(roll-LEAN*deg)-.10*bank))
  // ---- Not into the coat: on it ------------------------------------------------------------
  // Over a fence and at the mane the knuckles lie on the neck, three millimetres in the hair.
  const lies=max(ramp(crest,.45,1),.9*mane,.9*strokes),onto=new Quaternion().setFromRotationMatrix(back).multiply(turn)
  at.applyMatrix4(back);let least=-1;for(const [a,b,c] of TOUCH){n.set(a,b,side*c).applyQuaternion(onto);const w=widthAt(q.coat.wide,at.x+n.x,at.y+n.y)-side*n.z;least=max(least,w)}
  out=side*at.z;least+=mix(.016*ramp(abs(bend),.15,.5)-.003,-.0058,lies);const gap=out-least,press=.5*(gap+sqrt(gap*gap+.00006));out=least+mix(press,min(press,.0022),lies);at.z=side*out
  at.applyMatrix4(neckM)
  // That was the neck at rest, carried along. Where it folds before the withers the coat itself has the last word.
  // Every place of the hand that is in it has its say, the deeper one the more: with the deepest alone the fist leapt to the side
  // where another one became the deepest and its piece of the skin looked another way.
  if(q.skin){
   const allowed=mix(.002,.0015,lies);let sum=0,much=0;way_.set(0,0,0)
   for(const [a,b,c] of TOUCH){const lack=-allowed-q.skin.off(p.set(a,b,side*c).applyQuaternion(turn).add(at),side,n),out_=.5*(lack+sqrt(lack*lack+4e-6)),w=out_**4;sum+=w;much+=w*out_;way_.addScaledVector(n,w)}
   if(sum>0)at.addScaledVector(way_.normalize(),much/sum)
  }
  // ---- Wrist and elbow ---------------------------------------------------------------------
  const wrist=q.wrist[i].clone().applyQuaternion(turn).add(at)
  // The elbow hangs at the ribs and stays there while the hand goes: it swings about it, and only slides after it.
  const from=away(rises(wrist),V());
  const elbow=wrist.clone().add(settled).add(from);elbow.x-=.030*take*(1-crest);elbow.y-=.012*shock
  elbow.sub(wrist).setLength(q.fore).add(wrist)
  // ---- Fingers -----------------------------------------------------------------------------
  // Thumb, first, middle, ring and little finger: 2 open, 3 the soft fist, 4 closed hard.
  const breath=(.20*(1-2*soft))*gait*(1-.6*waits)*live,s=[3,3,3,3,3].map((v,k)=>v+h.fingers[k]+.12+breath*[.3,.6,.9,1.1,1][k])
  // The ring finger first, the others within a tenth of a second after it.
  const shut=[ramp(take,.34,1.1),ramp(take,.26,1.08),ramp(take,.12,1.02),ramp(take,-.08,.90),ramp(take,.04,.98)]
  shut.forEach((v,k)=>{s[k]+=v*(3.95-s[k])})
  // The little finger opens first, the thumb keeps the rein on the first finger and presses while it slides.
  const slides=max(crest*(1-.9*mane),grip.open,6.5*lets,.45*gives,.6*long),let_=[0,ramp(slides,.40,1)*.45,ramp(slides,.28,.95)*.62,ramp(slides,.12,.75)*.80,ramp(slides,0,.5)]
  let_.forEach((v,k)=>{s[k]+=v*(2.05-s[k])});s[0]+=.45*ramp(slides,.05,.5)*(1-.7*grip.open)
  const grab=max(mane,.6*rail,ramp(shock,.1,.8)*.8);for(let k=0;k<5;k++)s[k]+=grab*(3.9-s[k])
  if(opens){const w=opens*bell(into-2.0,.45,.25,.55);for(let k=1;k<5;k++)s[k]+=w*(1.75+.12*(4-k)-s[k])}
  if(spare){for(let k=0;k<3;k++)s[k]+=spare*(.5+.5*sin(TURN*.9*(into-1.6)))*(2.35-s[k])}
  if(strokes)s[0]+=strokes*(2.5+.5*sin(TURN*1.15*(into-1.8)+1)-s[0])
  return {at,turn,wrist,elbow,fingers:s.map(v=>clip(v,1.5,4)),on:lies}
 }) as [Fist,Fist]
}
// When in the stride the mouth is furthest away, as an angle of the phase.
const NOD=TURN*.56

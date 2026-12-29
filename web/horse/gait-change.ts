// Out of one gait into another. The riding core changes the gait from one tick to the next, on the hind foot
// that is just coming down, and it does so at any speed: a horse whom nobody carries falls out of the canter at
// 5 m/s as well as at 3. A back of half a ton does neither. The waves of the old gait run out in the first
// steps of the new one, each on its own clock, while the new ones come in, and both are nought where they begin.
//
// For that the picture has to know when the change was and out of which gait. From version 30 on the core says so
// (St.Changed and St.Before). Before that it is counted: whoever draws a ride tick by tick sees the change itself, and what
// has been seen once is kept with the ride, so that a replay, slow motion and a step back show the same horse. After a
// leap into the middle of a stride nobody knows, and until the next one begins the slow beat of the first stride has to say it (gait-trunk.ts).
import {clip} from '../mesh'
import {Happens,St,tells} from '../../content/ride-events'
import {Dev} from '../ride/core'
import type {Gaits} from './gait-trunk'
import type {Feet} from './feet-square'
import {was} from '../jump/takeoff'
export const told=30 // the first that does, see tells
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Seconds until the old gait has run out of his back: about half a stride.
const lasts=.32
// How much of each gait is in him, halt, walk, trot and canter, and for each of them how far its clock is ahead of
// the one of now, in strides, and the lead it had. since in seconds, from is the gait he came out of. sure is false after a leap in time.
export type Change={holds?:number,tilts?:number,square?:Feet,since:number,from:number,share:readonly number[],off:readonly number[],lead:readonly number[],sure:boolean,fell:number,struck:number,sprang?:number,lost?:{had:Had,since:number,no?:boolean,grew?:number,gap?:number},faces?:number,flies?:number,led?:number,again?:{rears:number,tips:number,ready:number,grew:number,since:number,gap:number},sees?:{had:Had,since:number},sights?:readonly {had:Had,since:number}[],calm?:readonly number[],let?:{ready:number,ticks:number},halt?:{since:number,was:number,went:number},no?:{since:number,was:number},falls?:number}
// What the core said of the fence while he was still on his way to it.
type Had={fence:number,next:number,left:number,strides:number,ready:number,spot:number,v:number}
type Fact={tick:number,from:number,to:number,off:number,lead:number,v:number}
// gap: ticks from the last picture before it, which knew how fast he was moving, to the first one after it.
type Lost={tick:number,had:Had,no?:boolean,grew?:number,gap?:number}
type Seen={tick:number,gait:number,phase:number,rate:number,lead:number,first:number,ride:object,had:Had,v:number,air:boolean,wish:number,grew:number,rears:number,tips:number,readied:number,grows:number}
const facts=new WeakMap<object,{changes:Fact[],leads:{tick:number,lead:number}[],lost:Lost[],sees:Lost[],again:{tick:number,rears:number,tips:number,ready:number,grew:number,gap:number}[],still:{tick:number,more:number,tilt:number}[]}>(),eyes=new WeakMap<object,Seen>(),now=new WeakMap<Float32Array,Change&{tick:number}>()
const wrap=(x:number)=>x-Math.round(x)
// The gallop is a fast canter: nothing changes there.
const kind=(gait:number)=>Math.min(3,Math.max(0,Math.round(gait)))
const only=(gait:number)=>[0,1,2,3].map(g=>Number(g===gait))
const fenceOf=(s:Float32Array,faces=s[24]):Had=>({fence:s[20],next:faces,left:s[21],strides:s[St.Left],ready:s[36],spot:s[Dev.Spot],v:s[4]})
// The core's frame and collection run up and down in straight lines and turn round from one tick to the next, and the
// wish for a gait jumps. A neck of eighty kilos does not: it takes the mean of the last sixth of a second and more, and so comes
// round the corner in a bow. A leg that closes is there in one tick too. What has been drawn stays, so that a step back reads the same, and the ticks between two
// pictures are filled in. A tool that lays another number over the same ride begins afresh.
// The hands close and open in every stride, from 26 on with every beat, and the core's frame goes up and down with them.
// The neck stands where the hands are over two whole strides, or it would pump: a rider who brings him back on every
// second stride, and most do that in a turn, had it go up by 13 degrees and down by 10.
// So does the rein on which he leans: it is taken and given with every beat, and a trunk that tips over does not come back in between: one stride.
// The weight that runs forward before a fence turns round in one tick as well: his nose came down by 2 cm a tick and stood still in the next.
// And the rider who fell behind him over a fence and gets his balance back within a twentieth of a second: see jabbed in jump/together.ts.
// Whether he is to go at all has a line of its own (GOES), over half a second: three quick asks out of the halt would
// otherwise take him out of his sit in a tenth.
// A fright makes him hot in one tick, and he does not grow by a hand's breadth in it.
// One more stride before a fence costs him a fifth of his balance (11) in one tick, and his hips swung out by two degrees with it.
// While he stands the core keeps the bend of his neck, and it lets go of it in the tick in which he walks on: nine degrees.
// How long or how short he makes himself for his pace (ring-form.ts) has two lines as well, over half a second: the next fence takes
// it from him, and that one comes into sight, goes a stride farther away and is gone again, each in one tick.
// The core steers with every beat, and what bends him for a turn is the turn of a whole stride (32).
// His doubt of a fence (184) fades by a twentieth in every tick and ends at once, and the neck stood still in the next: a sixth of a second.
// Whether he is on his way (AWAY) or belongs to the next fence already goes the same way.
export const GOES=-1,LONG=-2,SHORT=-3,AWAY=-4,DOUBT=-5,PAST=-6
// The core works a doubt out for whatever fence he has in sight. On the way round a turn that is often one that he has jumped already, crooked and 20
// metres away: of thirty doubts in 32 rounds one was about the fence he went to, and at the others the whole horse shied from nothing. What is
// left of such a one when he sees the right fence fades by 2 a second (ride33.cpp). Who has lost his way and goes to another fence may doubt it.
// PAST is on which side of the fence he comes, in metres. Who comes at the middle of it has a side all the same.
const his=(s:Float32Array)=>s[20]===s[24]||s[21]<8
const slow=[5,13,St.Leg,161,162,163,GOES,156,St.Against,4,St.Bend,36,49,57,14,St.Heat,48,56,11,St.Weight,LONG,SHORT,32,AWAY,DOUBT,PAST,St.LookHow,St.Seat,St.Lean],bows=[38,40,20,132,24,70,60,60,30,24,12,16,10,10,12,70,10,10,30,18,56,56,60,56,20,60,14,22,22],read=(s:Float32Array,place:number)=>place===GOES?clip(s[5]):place===LONG?paced(s,1):place===SHORT?paced(s,-1):place===AWAY?paced(s,0):place===DOUBT?his(s)?s[St.Wavers]:0:place===PAST?s[20]<0?0:s[22]+(s[20]%2?.35:-.35):s[place]
// The canter of a ring goes from 4.7 to 7.5 metres a second. Long from 5.95 on and all of it at 6.9, short from 5.7 down and all of it at
// 4.7. From two and a half strides away he belongs to the fence, but who comes short stays so until the last one.
function paced(s:Float32Array,way:1|-1|0){
 if(!(s[6]>=3)||s[19]>=0)return 0
 const far=(from:number,to:number)=>s[St.Left]>=0?smooth((s[St.Left]-from)/(to-from)):1
 if(!way)return far(.9,2.4)
 return way>0?smooth((s[4]-5.95)/.95)*far(.9,2.4):(1-smooth((s[4]-4.7)/1))*far(.3,1.1)
}
type Line={seen:Float32Array,sure:Uint8Array,others?:Float32Array}
const lines=new WeakMap<object,Line[]>(),line=(size:number):Line=>({seen:new Float32Array(size).fill(NaN),sure:new Uint8Array(size)})
function calmed(ride:object,s:Float32Array,before:number,goes:boolean){
 let known=lines.get(ride);if(!known)lines.set(ride,known=slow.map(()=>line(9000)))
 const tick=Math.round(s[0]),under=Math.floor(s[0]),part=s[0]-under;return slow.map((place,i)=>{
  if(tick>=known[i].seen.length){const more=line(tick+9000);more.seen.set(known[i].seen);more.sure.set(known[i].sure);known[i]=more}
  const {seen,sure}=known[i];let own=read(s,place)
  if(place===DOUBT){
   const o=known[i].others??=new Float32Array(9000);if(tick>=o.length){(known[i].others=new Float32Array(tick+9000)).set(o)}
   const all=known[i].others!,was=Math.round(before);if(!part)all[tick]=his(s)?goes&&tick>was?all[was]*Math.exp(-2*(tick-was)/120):all[tick]:s[St.Wavers]
   own=his(s)?Math.max(0,own-all[under]-.02*smooth(all[under]/.02)):0
  }
  // A fast screen and a slow replay draw between two ticks, up to twenty pictures from one to the next. None of them is another ride: each
  // once wiped out all that was known, and withers, croup and neck went by the bare numbers of the core again.
  if(part?!sure[tick]:true){
   if(!part&&sure[tick]&&Math.abs(seen[tick]-own)>1e-5){seen.fill(NaN);sure.fill(0)}
   seen[tick]=own;sure[tick]=part?0:1
  }
  const from=Math.round(before);if(goes&&!Number.isNaN(seen[from]))for(let k=from+1;k<tick;k++)if(!sure[k])seen[k]=seen[from]+(seen[tick]-seen[from])*(k-from)/(tick-from)
  let sum=0,n=0;for(let k=under;k>Math.max(-1,under-bows[i])&&!Number.isNaN(seen[k]);k--){sum+=seen[k];n++}
  if(!part)return sum/n
  // Between them it is on its way from the mean of the one to that of the other.
  if(!n)return own
  const mean=sum/n,last=seen[under];return n<bows[i]?mean+(own-last+part*(last-mean))/(n+1):mean+(own-last-part*(seen[under-n+1]-last))/n
 })
}
// How much higher the right hind hoof is than the left, for the hips that go up with them. A hoof is off the ground and on its way in a
// single tick, and the hips of the core's canter jerked by up to two degrees with it in every stride. Bone and muscle take a twelfth of a second.
export const hindsOf=(s:Float32Array,version:number)=>version<26?s[57]-s[49]:steady(s,57)-steady(s,49)
// How far ahead they are, for the hips that tuck under with both and turn with the one in front. When the core gives him one more short
// stride before a fence, both feet lose two thirds of their speed in one tick, and the croup stopped dead as it tipped.
// Where he has stepped them together after a halt (feet-square.ts) they stand there, and not where the core has them: he sat over them for as long as he stood.
export const hindsAhead=(s:Float32Array,version:number)=>{const own=now.get(s)?.square?.ahead;return version<26?[s[48],s[56]]:[steady(s,48)+(own?.[0]??0),steady(s,56)+(own?.[2]??0)]}
// The same number of the state as his body takes it: place is one of slow, any other comes back as it is.
export const steady=(s:Float32Array,place:number)=>{const c=now.get(s),i=slow.indexOf(place);return c&&c.tick===s[0]&&c.calm&&i>=0?c.calm[i]:read(s,place)}
// How far he had got ready for a fence when he let go of it again on the ground, because one more short stride still fits in, and how many ticks ago.
function dropped({seen}:Line,tick:number){
 for(let k=Math.ceil(tick)-1;k>Math.max(1,tick-30);k--)if(seen[k]>.05&&seen[k]-seen[k+1]>.02&&seen[k]>=seen[k-1])return {ready:seen[k],ticks:tick-k}
}
export const letGo=(s:Float32Array)=>{const c=now.get(s);return c?.tick===s[0]&&s[19]<0?c.let:undefined}
// The fence that he goes to or over, if it is not the one whose turn it is: who has lost his way may jump another and go on, for eight
// faults. The core keeps the number of the next one all the while (24). To his back it was no fence at all until he was off the
// ground, and then the whole horse was thrown up by 14 cm in one tick.
// Nobody jumps out of a walk: who has said no and is sent on right in front of the wall sees the one that he has just jumped for eight ticks each
// time, and his neck went up for it by three degrees in one tick and came down again in another.
function facing(s:Float32Array,flies?:number){const i=s[19]>=0?flies===s[46]?undefined:flies:s[20];return i!==undefined&&i>0&&i!==s[24]&&(s[19]>=0||s[6]>1)?i:undefined}
// The one that he is in the air over: the core counts on in the middle of the flight. Between two ticks he is off already before the
// tick of the take-off is over.
function overOf(s:Float32Array,ride:object){
 if(!(s[19]>=0)||!Array.isArray(ride))return
 const all=ride as readonly {type:number,tick:number,index?:number}[];let k=all.length-1;while(k>=0&&(all[k].type!==Happens.TakeOff||all[k].tick>Math.ceil(s[0])))k--
 return all[k]?.index
}
// Called for every picture before the pose. eye is the horse that is drawn, ride anything that stays the same for one ride.
export function watch(eye:object,ride:object,s:Float32Array,version:number):Change|undefined{
 if(version<23)return
 const tick=s[0],gait=kind(s[6]),lead=s[8]<0?-1:1,had=eyes.get(eye),gone=had&&had.ride===ride?tick-had.tick:-1
 let known=facts.get(ride);if(!known)facts.set(ride,known={changes:[],leads:[],lost:[],sees:[],again:[],still:[]});const {changes:list,leads,lost,sees,again,still}=known
 // Thirty ticks are half a stride: no picture of the game and no strip of pictures leaves out more.
 const goes=gone>=0&&gone<=30
 if(goes&&gone>0&&had!.gait!==gait){
  // Seen tick by tick it was now. Between two pictures the stride of the new gait tells how long it goes already.
  const at=tick-Math.min(Math.max(0,gone-1),s[10]>.1&&gait?s[7]/s[10]*120:0),from=had!.gait
  // Seen once more in a replay it is the same one, unless he went back in between: who will not go on may set off and stop five times in a second.
  if(!list.some(f=>f.from===from&&f.to===gait&&Math.abs(f.tick-at)<24&&!list.some(b=>b.to===from&&(b.tick-f.tick)*(at-b.tick)>0))){
   list.push({tick:at,from,to:gait,off:wrap(had!.phase+gone/120*had!.rate-s[7]),lead:had!.lead,v:had!.v});list.sort((a,b)=>a.tick-b.tick)
  }
 }
 // A canter that ends, a fence that he ducks out of: the core forgets the fence in one tick, his neck does not.
 // One that he refuses too, and in the tick of the no the core still sees it, half a stride farther away than the tick before.
 const flies=version<26?undefined:overOf(s,ride),faces=version<26?undefined:facing(s,flies)
 const no=goes&&gone>0&&version>=26&&s[5]<had!.wish&&Array.isArray(ride)&&(ride as readonly {type:number,tick:number}[]).some(e=>e.type===Happens.Refusal&&e.tick<=tick&&e.tick>had!.tick)
 if(goes&&gone>0&&s[19]<0&&had!.had.strides>=0&&had!.had.fence>=0&&(no||s[St.Left]<0||s[20]<0)&&!lost.some(f=>Math.abs(f.tick-tick)<24)){lost.push({tick,had:had!.had,no,grew:had!.grew,gap:gone});lost.sort((a,b)=>a.tick-b.tick)}
 // Who goes off in the middle of a stride, because the fence came before he was ready, changes his lead in that very tick. The wave
 // of the last stride runs out on the lead that it had: the whole back went over to the other side by 5 cm.
 if(goes&&gone>0&&version>=26&&s[19]>=0&&!had!.air&&had!.lead!==lead&&!leads.some(f=>Math.abs(f.tick-tick)<24)){leads.push({tick,lead:had!.lead});leads.sort((a,b)=>a.tick-b.tick)}
 // And out of a tight turn it sees the next one from two strides away, all at once.
 if(goes&&gone>0&&s[19]<0&&!had!.air&&s[20]>=0&&s[St.Left]>=0&&had!.had.fence!==s[20]&&!sees.some(f=>Math.abs(f.tick-tick)<4)){sees.push({tick,had:had!.had});sees.sort((a,b)=>a.tick-b.tick)}
 // He was coming off the ground, and the core gives him one more stride. It does not always count that one: then only his readiness turns round.
 if(goes&&gone>0&&version>=26&&s[19]<0&&!had!.air&&had!.had.strides>=0&&(no||s[St.Left]>had!.had.strides+.2||had!.grew>.01&&s[36]<had!.had.ready-.02)&&!again.some(f=>Math.abs(f.tick-tick)<4)){again.push({tick,rears:had!.rears,tips:had!.tips,ready:had!.readied,grew:had!.grows,gap:gone});again.sort((a,b)=>a.tick-b.tick)}
 // He lets go of the fence because one more stride fits in, and then goes off all the same. By then the core has .24 of his readiness left and his body still .76: withers and neck
 // fell by 15 cm in the picture of the take-off. What he had more than the core he takes with him, and it runs out in the first fifth of a second.
 if(goes&&gone>0&&version>=26&&s[19]>=0&&!had!.air&&!still.some(f=>Math.abs(f.tick-tick)<24)){const more=had!.readied-was(s[36],s[19]*s[43]),tilt=had!.rears+had!.tips*gone-s[18];if(more>.02){still.push({tick,more,tilt});still.sort((a,b)=>a.tick-b.tick)}}
 const calm=calmed(ride,s,had?.tick??tick,goes&&gone>0)
 const first=goes?had!.first:tick;eyes.set(eye,{tick,gait,phase:s[7],rate:s[10],lead,first,ride,had:fenceOf(s,faces),v:version<26?s[4]:calm[slow.indexOf(4)],air:s[19]>=0,wish:s[5],grew:goes&&gone>0?clip((s[36]-had!.had.ready)/gone,-.05,.05):0,rears:s[18],tips:0,readied:s[36],grows:0})
 // A no at a slow canter takes a third of a metre a second away in one tick. Half a ton needs five or six for that.
 let falls=s[4];const {seen:speeds}=lines.get(ride)![slow.indexOf(4)];const till=Math.floor(tick);for(let k=till<tick?0:1;k<30&&!Number.isNaN(speeds[till-k]??NaN);k++)falls=Math.max(falls,Math.min(1.5,speeds[till-k])-.06*(tick-till+k))
 let i=list.length-1;while(i>=0&&list[i].tick>tick)i--
 const led=s[19]>=0?leads.find(f=>f.tick<=tick&&(tick-f.tick)/120<=s[19]*s[43]+.05)?.lead:undefined,own=led??lead
 const c:Change&{tick:number}={tick,since:9,from:gait,share:only(gait),off:[0,0,0,0],lead:[own,own,own,own],led,sure:tick-first>110,fell:9,struck:9,calm,falls,faces,flies,let:dropped(lines.get(ride)![slow.indexOf(36)],tick)}
 // Seconds since he last left the canter and since he last struck off into it, and since he last went out of the walk into a trot or a canter.
 // And since he last stood still, with how fast he came to it: he may have been sent on again before he had finished stopping.
 // One who sets off and stops again after half a step has not stopped twice: it is still the halt of before. went is how long he had been on his way.
 for(const [k,f] of list.entries())if(f.tick<=tick){const on=list[k-1],went=on?.from===0&&on.to===f.from?(f.tick-on.tick)/120:9;if(f.to===0&&(went>.6||!c.halt))c.halt={since:(tick-f.tick)/120,was:f.v,went};if(f.from===3)c.fell=(tick-f.tick)/120;if(f.to===3)c.struck=(tick-f.tick)/120;if(f.from<2&&f.to>=2)c.sprang=(tick-f.tick)/120}
 for(const f of lost)if(f.tick<=tick&&tick-f.tick<120*lasts)c.lost={had:f.had,since:(tick-f.tick)/120,no:f.no,grew:f.grew,gap:f.gap}
 c.sights=sees.filter(f=>f.tick<=tick&&tick-f.tick<120*lasts).map(f=>({had:f.had,since:(tick-f.tick)/120}));c.sees=c.sights.at(-1)
 for(const f of again)if(f.tick<=tick&&tick-f.tick<24)c.again={rears:f.rears,tips:f.tips,since:tick-f.tick,ready:f.ready,grew:f.grew,gap:f.gap}
 if(list[i]?.to===gait){
  // Out of a halt from the canter he goes through three gaits in a second, and one is not over when the next begins.
  let k=i;while(k>0&&list[k-1].to===list[k].from&&list[k].tick-list[k-1].tick<120*lasts)k--
  let share=only(list[k].from);const off=[0,0,0,0],leads=[...c.lead]
  for(let j=k;j<=i;j++){const f=list[j],n=smooth((tick-f.tick)/120/lasts);share=share.map((x,g)=>x*(1-n)+(g===f.to?n:0));leads[f.from]=f.lead;off[f.to]=0;for(let g=0;g<4;g++)if(g!==f.to)off[g]+=f.off}
  Object.assign(c,{since:(tick-list[i].tick)/120,from:list[i].from,share,off,lead:leads,sure:true})
 }
 if(s[19]>=0)for(const f of still)if(f.tick<=tick&&tick-f.tick<KEEPS){const left=1-smooth((tick-f.tick)/KEEPS);c.holds=f.more*left;c.tilts=f.tilt*left}
 if(tells(version))said(c,s)
 now.set(s,c)
 // As he was drawn, for he may still be coming down from the last time.
 const seen=eyes.get(eye)!;seen.rears=rearing(s,version);if(goes)seen.tips=gone>0?clip((seen.rears-had!.rears)/gone,-.02,.02):had!.tips
 // With the speed that he was drawn with he goes into a halt. The core may keep the canter down to a third of a metre a second, and with the mean of his last strides
 // he got twice that back in the tick in which it ended: his head flew up by fifteen centimetres.
 if(version>=26)seen.v=slowed(s,version)[4]
 seen.readied=readiness(s,version);if(goes)seen.grows=gone>0?clip((seen.readied-had!.readied)/gone,-.05,.05):had!.grows
 return c
}
// From 30 on the core counts the seconds. Nought at the start of a ride is no change.
function said(c:Change,s:Float32Array){
 const gait=kind(s[6]),from=kind(s[St.Before]),since=s[St.Changed],n=since>0||s[0]>1?smooth(since/lasts):1
 if(!c.sure||Math.abs(c.since-since)>.05){c.off=[0,0,0,0];c.share=only(from).map((x,g)=>x*(1-n)+(g===gait?n:0))}
 c.since=since;c.from=from;c.sure=true;if(from===3)c.fell=since;if(gait===3)c.struck=since
}
// The core lets him walk until the hoof is down and then takes the last half metre a second away in one tick. Half a ton
// goes on a little over the feet that already stand, and so do the neck, the tail and everything that is worked out from
// his speed: here it runs out in less than half a second. Everything else of the state stays as it is.
// The next fence is the one that he goes to (facing).
// no is the last refusal, seconds ago and with the speed that he came with. follow in life.ts tells it, the pose finds it here.
// And before a fence that he has already refused twice the core sets him off and stops him again in two or three ticks, between .2 and
// .5 m/s: at a walk his body has the speed of the last fifth of a second.
export function slowed(s:Float32Array,version:number,no?:{since:number,was:number}):Float32Array{
 if(version<25||version<26&&s[6]>1)return s
 const c=now.get(s);if(c?.tick!==s[0])return s
 if(no)c.no=no
 const walks=version<26?0:c.share[0]+c.share[1],own=version<26?s[4]:c.falls??s[4],body=own+(steady(s,4)-own)*walks
 // Who comes to the fence at a walk and says no loses most of it in the tick before that.
 const runs=(v:number,since:number)=>since<.45?Math.min(.7,v)*(1-smooth(since/.45)):0,left=Math.max(body,s[6]>1?0:Math.max(c.halt?runs(c.halt.was,c.halt.since):0,c.no?runs(c.no.was,c.no.since):0));if(version<26?left<=s[4]:left===s[4]&&c.faces===undefined)return s
 const q=s.slice();q[4]=left;if(c.faces!==undefined)q[24]=c.faces;now.set(q,c!);return q
}
// What he is held back to, how much he is, and whether that is a halt. Up to 25 the hand asks for a gait, and asked says how
// far that has arrived. From 26 on nobody asks: s[5] is what comes out of leg and hand, and it jumps before the gait does or
// together with it. There both run into the new one over a third of a second, so that no back and no neck makes a step.
export type Held={goal:number,wish:number,halts:number}
export function heldTo(s:Float32Array,version:number,asked:number):Held{
 if(version<26){const goal=Math.min(4,Math.max(0,Math.round(s[5])));return {goal,wish:asked,halts:goal?0:asked}}
 const goal=Math.min(4,Math.max(0,steady(s,5))),{share}=changeOf(s,version),goes=share[1]+2*share[2]+3*share[3]
 return {goal,wish:smooth((goes-goal-.15)/.7),halts:smooth(1-steady(s,GOES))}
}
// What is known about the state that is being drawn. A tool that makes up a state has no ride behind it: there
// nothing has changed.
export function changeOf(s:Float32Array,version:number):Change{
 const c=now.get(s);if(c&&c.tick===s[0])return c
 const gait=kind(s[6]),lead=s[8]<0?-1:1,q:Change={since:9,from:gait,share:only(gait),off:[0,0,0,0],lead:[lead,lead,lead,lead],sure:false,fell:9,struck:9}
 if(tells(version))said(q,s);return q
}
// The same state with the fence still in it, for what he had begun to do for it, and how much of that is left.
const with_=(s:Float32Array,had:Had)=>{const q=s.slice();q[20]=had.fence;q[24]=had.next;q[21]=had.left;q[St.Left]=had.strides;q[36]=had.ready;q[Dev.Spot]=had.spot;return q}
// v is how fast he went when he lost it: who refuses is at once much slower.
export function stillThere(s:Float32Array,version:number):{s:Float32Array,left:number,v?:number}{
 const lost=version<23||s[19]>=0?undefined:changeOf(s,version).lost;if(!lost||!lost.no&&s[St.Left]>=0&&s[20]>=0)return {s,left:1}
 return {s:with_(s,lost.had),left:1-smooth(lost.since/lasts),v:lost.had.v}
}
// How ready he is to take off (36). The core lets go of that at a no as fast as it was growing the tick before, and croup, back and
// neck hang on it. A body gathers itself a little farther, comes to rest and only then lets go.
// When he puts in one more short stride after all, the core lets go of it and takes it up again from one tick to the next, and the croup
// stopped dead there: going down it is the mean of the last eighth of a second. When he gathers himself again before that has run out,
// the one goes over into the other in a bow, or his neck turned round on the spot.
const KEEPS=22
export function readiness(s:Float32Array,version:number){
 if(version<26||s[19]>=0)return Math.min(1,s[36]+(changeOf(s,version).holds??0))
 const {lost,again}=changeOf(s,version),late=steady(s,36),wide=.2*smooth(Math.min(s[36],late)/.3),near=wide?clip(1-Math.abs(s[36]-late)/wide):0,own=clip(Math.max(s[36],late)+wide*near*near/4),on=lost?.grew&&lost.grew>0?1-smooth(lost.since*120/18):0
 if(on)return own+on*(Math.max(own,coasts(lost!.had.ready,lost!.grew!,3,lost!.since*120+(lost!.gap??1)))-own)
 // And where it lets go of it half way up, it goes on up a little first: his nose turned round by 3.5 cm there.
 // Also when he gives the fence up altogether in the tick after that.
 return again&&!((lost?.grew??0)>0)?own+(1-smooth(again.since/24))*(coasts(again.ready,again.grew,5,again.since+again.gap)-own):own
}
// How ready he was when he said no, and what is left of that for whatever comes back slowly then: none after a third of a second.
export function resigned(s:Float32Array,version:number){
 const lost=version<26||s[19]>=0?undefined:changeOf(s,version).lost
 return lost?.no&&{ready:coasts(lost.had.ready,Math.max(0,lost.grew??0),3,lost.since*120+(lost.gap??1)),left:1-smooth(lost.since/lasts)}
}
const coasts=(from:number,by:number,tau:number,ticks:number)=>clip(from+by*tau*(1-Math.exp(-ticks/tau)),-1,1)
// And how far his forehand is up, in radians. When he gets another stride before the fence after all, he does not turn round in one tick.
export function rearing(s:Float32Array,version:number){
 const again=version<26||s[19]>=0?undefined:changeOf(s,version).again;if(!again)return s[18]+(version<26||s[19]<0?0:changeOf(s,version).tilts??0)
 return s[18]+(1-smooth(again.since/24))*(coasts(again.rears,again.tips,5,again.since+again.gap)-s[18])
}
// And the states in which he had not seen this one yet, the oldest first: a neck does not go down for a fence in the tick in which he
// finds it. On the way round a turn he may see a third one before the second has come in, and what is left of the first stays with it.
export function notYet(s:Float32Array,version:number):{s:Float32Array,left:number}[]{
 return version<26||s[19]>=0?[]:(changeOf(s,version).sights??[]).map(({had,since})=>({s:with_(s,had),left:1-smooth(since/lasts)}))
}
// For a rider whose body goes by the metres to the fence. Out of a turn it may be there from one stride away, and at a no it is gone: whatever hangs
// on it goes over from the one to the other in the same third of a second as in the horse.
export function goesBy(s:Float32Array,version:number,of:(metres:number)=>number){
 const own=of(s[21]);if(version<26||s[19]>=0)return own
 const {sees,lost}=changeOf(s,version),near=(to:number,since:number)=>sees&&since>=0&&since<lasts?of(sees.had.left)+(to-of(sees.had.left))*smooth(since/lasts):to
 if(!lost||s[20]>=0||lost.since>=lasts)return near(own,sees?.since??9)
 // He may be gone from it before it had come in altogether.
 return own+(near(of(lost.had.left),(sees?.since??9)-lost.since)-own)*(1-smooth(lost.since/lasts))
}
// He had lost it a moment ago and has it in sight again, as on the way round a tree: what was left of it goes on letting go
// while the same fence comes in anew. The neck came up by 7 cm in the tick in which he saw it again.
export function regained(s:Float32Array,version:number){
 if(version<26||s[19]>=0)return
 const {lost,sees}=changeOf(s,version);return lost&&!lost.no&&sees&&sees.since<=lost.since?{s:with_(s,lost.had),left:1-smooth(lost.since/lasts)}:undefined
}
// The fence that his body is busy with, and how much. One that he sees all at once comes in little by little, in the air as well:
// whoever sees it from one stride away goes off before he has taken it in. And one that he goes by, with the next already in sight, lets go of him so.
export function busyWith(s:Float32Array,version:number):ReturnType<typeof stillThere>{
 const sees=version<26?undefined:changeOf(s,version).sees,share=sees?smooth(sees.since/lasts):1,still=stillThere(s,version)
 if(sees&&s[19]<0&&sees.had.fence>=0&&sees.had.strides>=0&&s[St.Left]>2.6)return {s:with_(s,sees.had),left:1-share}
 const gone=regained(s,version);if(gone&&gone.left>share)return gone
 return share<1?{...still,left:still.left*share}:still
}
// One wave for each gait that is still in him, on its own clock in radians. Nought is the left hind at the walk and at
// the trot. From 23 on the core begins the trot with the outside hind foot of the last canter, and that can be the right one.
export type Part={phase:number,lead:number,gaits:Gaits}
const none:Gaits={walk:0,trot:0,canter:0,gallop:0}
export function parts(s:Float32Array,version:number,phase:number,gaits:Gaits):Part[]{
 if(version<23)return [{phase,lead:s[8],gaits}]
 const {off,lead}=changeOf(s,version),list:Part[]=[]
 ;(['walk','trot','canter'] as const).forEach((name,i)=>{
  const w=gaits[name],g=i+1;if(!w)return
  const p=phase/(2*Math.PI)+off[g]+(g===2&&lead[g]<0?.5:0);list.push({phase:2*Math.PI*(p-Math.floor(p)),lead:lead[g],gaits:{...none,[name]:w,gallop:g===3?gaits.gallop:0}})
 })
 return list.length?list:[{phase,lead:s[8],gaits:none}]
}
export const summed=<R extends Record<string,number>>(list:readonly Part[],wave:(p:Part)=>R):R=>{
 const r={...wave(list[0])};for(const p of list.slice(1)){const q=wave(p);for(const k in q)(r as Record<string,number>)[k]+=q[k]}return r
}

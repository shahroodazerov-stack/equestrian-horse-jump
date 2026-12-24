// Free jumping, without a picture. A loose horse canters down a lane: a pole, a
// small cross, an upright, an oxer. The player sends it or lets it be, sets the
// oxer, and decides when it is enough. The distances and the four marks are
// those of the approvals of young stallions: 2.50 to 3 m from the pole to the
// cross, 6.80 to 7.20 m to the upright, 7 to 7.50 m to the oxer, and marks for
// canter, scope, technique and attitude.
import {ageOf,clamp,remember,temper,tenth,type Life,type Moment} from './life'
import {jumpOf,heightOf} from './growth'
import {day,inHand} from './training'

const {abs,exp,max,min,round}=Math
const clip=(v:number,a=0,b=1)=>min(b,max(a,v)),mix=(a:number,b:number,k:number)=>a+(b-a)*k
const dice=(seed:number,n:number)=>{const x=Math.sin(seed*12.9898+n*78.233)*43758.5453;return x-Math.floor(x)}

// --- What stands in the lane, in centimetres ---------------------------------------
export type Set={high:number,wide:number,far:number}
export const pole=275,cross=690                                  // from the pole to the cross, from the cross to the upright
export const steps={high:5,wide:10,far:10},least:Set={high:80,wide:60,far:660},most:Set={high:200,wide:180,far:800}
export const spreadFor=(high:number)=>clamp(round((high-10)/10)*10,least.wide,most.wide)
export const fits=(s:Set):Set=>({high:clamp(s.high,least.high,most.high),wide:clamp(s.wide,least.wide,most.wide),far:clamp(s.far,least.far,most.far)})

// --- Which horse ---------------------------------------------------------------------
// `own` is the pace it takes when nobody asks for anything, `gain` what sending
// adds to it, both in metres a second. `answer` is how long it takes to hear you.
// `frets` is how fast it gets strong and flat when it is sent more than it needs.
export type Jumper={seed:number,own:number,gain:number,answer:number,frets:number,pace:number,stride:number,top:number,cap:number,neat:number,careful:number,bold:number,trust:number,age:number,knows:number,shy:number}
const centimetres=(s:readonly number[])=>125+(jumpOf(s)-50)/1.1
export function jumperOf(l:Life,at:Moment):Jumper{
 const t=(k:Parameters<typeof temper>[1])=>temper(l,k)/100,age=ageOf(l,at),half=(at-l.born)/52,hot=1-t('calm'),kept=laneOf(l),cap=heightOf(l.cap)
 // Without a rider it shows more of what it was born with than of what it has
 // learned. A youngster lacks the muscle, not the jump.
 const young=half<5?[0,0,20,13,6][Math.floor(half)]??0:0,old=max(0,age-15)*4,tired=clip(-inHand(l),0,.8)*14+max(0,70-l.body.legs)*.3
 const top=mix(centimetres(l.skill),centimetres(l.cap),half<5?.72:.40)+15-young-old-tired
 return {seed:abs(l.seed)%99991,own:mix(4.05,5.60,hot),gain:mix(2.15,1.30,hot),answer:mix(.95,.42,hot),frets:mix(.22,1.15,hot*hot*1.4),pace:mix(5.35,5.60,l.stride/100),
  stride:mix(7.02,7.62,clip(.55*l.stride/100+.45*(l.size-155)/22)),top,cap,neat:clip((l.skill[4]*.4+l.cap[4]*.6)/100+.12),careful:t('careful'),bold:clip(t('bold')*.6+l.skill[5]/250),trust:l.trust/100,age,
  knows:kept?clip(1-(at-kept.last)/26):0,shy:clip((kept?.shy??0)*(1-(at-(kept?.last??at))/9))}
}

// --- One time through the lane --------------------------------------------------------
export type Went='clear'|'touched'|'rail'|'through'|'stopped'
// `front` and `hind` are centimetres between the feet and the rail. `pace` is
// metres a second at the last touch of the ground, `off` how many metres too far
// (above nought) or too close it stood.
export type Try=Set&{went:Went,front:number,hind:number,pace:number,off:number,fret:number,reach:number,spring:number}
// What it feels like: 0 is a good canter, below it falls asleep, above it runs.
export type Going={v:number,fret:number,off:number,held:number}
export type Session={h:Jumper,tries:Try[],mood:number,extra:number,going:Going}
export const begin=(h:Jumper):Session=>({h,tries:[],mood:mix(.965,1,h.knows)-.07*h.shy,extra:0,going:{v:h.own+.35,fret:0,off:0,held:0}})
// Near the end of what it can, every horse backs off a little. The bold one and
// the one that trusts you less than the others. So the last tries of an evening
// need somebody at the corner, whatever horse it is.
export const alone=(h:Jumper,s:Set)=>h.own-clip((s.high/h.top-.76)/.20)*mix(1.05,.55,h.bold)*(1.15-.35*h.trust)
export const wants=(h:Jumper,s:Set)=>h.pace+clip((s.high-115)/45,-.4,1)*.45
// The first picture of each round finds it a little below its best pace.
export function turnIn(s:Session,set:Set){const g=s.going;g.v=clip(mix(g.v,alone(s.h,set)+.25,.6),4,6);g.fret*=.35;g.held=0;g.off=(g.v-wants(s.h,set))/.9}
// A sixtieth of a second of canter. `hold` is 0 or 1, or anything between them.
export function canter(s:Session,set:Set,dt:number,hold:number){
 const {h,going:g}=s,need=wants(h,set);g.held=hold>0?g.held+dt:max(0,g.held-dt*2)
 g.v+=(alone(h,set)+h.gain*hold-g.v)*min(1,dt/(hold?h.answer:h.answer*1.55))
 // It minds being sent once it is going well already.
 const enough=clip((g.v-need+.05)/.45);g.fret=clip(g.fret+(hold*h.frets*(.10+1.3*enough)-(1-hold)*.85)*dt)
 g.off=(g.v-need)/.9
}
// The strength of one jump in the row: the first ones wake it up, then it is at
// its best for a while, and then the legs get heavy.
export const freshness=(n:number,h:Jumper)=>[.955+.03*h.knows,.980+.012*h.knows,.995,1,1,1,.994,.984,.968,.948,.925][n]??max(.8,.925-.028*(n-10))
export const bestFar=(h:Jumper,v:number,need:number)=>h.stride+.24*(v-need)
// How it stands off is known a stride before, the rest at the last touch.
export const standsOff=(s:Session,set:Set)=>set.far/100-bestFar(s.h,s.going.v,wants(s.h,set))
export function jump(s:Session,set:Set):Try{
 const {h,going:g,tries}=s,n=tries.filter(t=>t.went!=='stopped').length,need=wants(h,set),e=(g.v-need)/.9,m=standsOff(s,set)/.30,luck=(dice(h.seed+set.high,n+tries.length*3)-.5)*2
 const spring=exp(-e*e*.9)*exp(-m*m*.7)*(1-.45*g.fret),reach=h.top*(.80+.20*spring)*freshness(n,h)*s.mood+s.extra+luck*1.1
 const wide=(set.wide-spreadFor(set.high))*.13,over=reach-set.high-max(0,wide)*.5,spare=over<7?over:7+(over-7)*mix(.30,.52,h.careful)
 // Too fast, too close, too strong: down in front. Too slow, too far, too wide: behind.
 const front=spare-min(14,6*max(0,e)**2+7*max(0,-m)**2+5*g.fret),hind=spare-min(14,6*max(0,-e)**2+7*max(0,m)**2+wide+1.5+4.5*(1-h.neat))
 const low=min(front,hind),brave=mix(1.05,1.75,h.bold)-.35*h.shy-(1-s.mood)*2,t:Try={...set,went:'clear',front:round(front),hind:round(hind),pace:round(g.v*10)/10,off:round(m*30)/100,fret:g.fret,reach,spring}
 if(-e>brave||front<-26&&h.bold<.8){t.went='stopped';t.front=t.hind=0}
 else t.went=front<-13?'through':low<-2.4?'rail':low<-.4?'touched':'clear'
 if(t.went==='clear'){t.front=max(0,t.front);t.hind=max(0,t.hind)}
 tries.push(t)
 // What it makes of it. A careful horse jumps higher after a rail and believes a
 // little less, a careless one learns that rails give way.
 if(t.went==='rail'){s.extra=clip(s.extra+mix(-2.5,3,h.careful),-6,6);s.mood-=.004+.012*h.careful}
 else if(t.went==='touched')s.extra=clip(s.extra+mix(-.5,2.5,h.careful),-6,6)
 else if(t.went==='through'){s.mood-=mix(.055,.03,h.bold);s.extra-=1}
 else if(t.went==='stopped')s.mood-=.018
 else s.mood=min(1.012,s.mood+.006+.008*spring)
 return t
}
export const cleared=(t:Try)=>t.went==='clear'||t.went==='touched'
export const best=(s:Session)=>s.tries.filter(cleared).reduce((n,t)=>max(n,t.high),0)
// It has had enough and says so: it turns in at the corner and stays with you.
export const enough=(s:Session)=>s.tries.length>=16||s.tries.filter(t=>t.went==='through').length>=3||s.tries.length>3&&s.tries.slice(-4).every(t=>t.went==='stopped')
// Where the oxer stands at the beginning: well below what anybody expects of it.
export function first(h:Jumper,kept?:Lane):Set{const high=clamp(round((kept?kept.best-25:mix(h.top,115,.45)-29)/5)*5,90,140);return fits({high,wide:spreadFor(high),far:kept?.far??720})}

// --- The four marks ------------------------------------------------------------------------
export type Marks=[canter:number,scope:number,technique:number,attitude:number]
export function marks(s:Session):Marks{
 const {h,tries}=s,went=tries.filter(t=>t.went!=='stopped');if(!went.length)return [4,4,4,3]
 const good=[...went].sort((a,b)=>b.spring-a.spring).slice(0,max(3,Math.ceil(went.length*.6))),mean=(f:(t:Try)=>number)=>good.reduce((n,t)=>n+f(t),0)/good.length,count=(k:Went)=>tries.filter(t=>t.went===k).length
 const high=best(s),spare=max(0,...went.filter(t=>t.high===high&&cleared(t)).map(t=>min(t.front,t.hind))),usual=108+5*min(6,h.age),last=tries.at(-1)!
 return ([4.6+4.8*mean(t=>t.spring)+.5*h.neat-1.4*mean(t=>t.fret),high?5.4+(high+spare*.6-usual)/9.5:4,4.2+4.6*h.neat+1.3*mean(t=>t.spring)-.35*count('rail')-.6*count('through'),6.4+1.5*h.bold+1.2*h.trust-.9*count('stopped')-.7*count('through')-.12*count('rail')+(cleared(last)?.5:-.3)] as number[]).map(v=>tenth(clip(v,1,10))) as Marks
}
export const total=(m:Marks)=>tenth(m.reduce((a,b)=>a+b,0)/4)

// --- What stays ---------------------------------------------------------------------------------
// Kept with the life of the horse. An older save has none, and nothing else asks.
export type Lane={best:number,at:Moment,last:Moment,far:number,shy:number,marks:Marks,saw:[low:number,high:number]}
type Kept=Life&{lane?:Lane}
const number=(v:unknown,a:number,b:number)=>typeof v==='number'&&Number.isFinite(v)&&v>=a&&v<=b
export function laneOf(l:Life):Lane|undefined{const q=(l as Kept).lane;return q&&[q.best].every(v=>number(v,0,250))&&number(q.at,-1e4,1e5)&&number(q.last,-1e4,1e5)&&number(q.far,600,900)&&number(q.shy,0,1)&&Array.isArray(q.marks)&&q.marks.length===4&&Array.isArray(q.saw)&&q.saw.length===2?q:undefined}
// What people think is in it. For a youngster that is a wide guess.
export function guess(l:Life,at:Moment):[low:number,high:number]{
 const kept=laneOf(l);if(kept)return kept.saw
 const cap=heightOf(l.cap),age=ageOf(l,at),width=age<4?30:age<6?25:age<8?20:15,share=dice(abs(l.seed)%99991,41),low=round((cap-width*mix(.15,.85,share))/5)*5;return [min(low,cap),max(low+width,cap)]
}
// A horse that has shown nearly all it has leaves little to guess.
export function seen(s:Session,was:[number,number]):[number,number]{
 const shown=max(0,...s.tries.filter(cleared).map(t=>t.high/s.h.top)),k=clip((shown-.78)/.19),cap=s.h.cap,near=(from:number)=>round(mix(from,cap+Math.sign(from-cap)*2.5,k*.85)/5)*5
 return [min(cap,near(was[0])),max(cap,near(was[1]))]
}
// From two and a half years on, once a week, and not when it is retired or lame.
export const mayLane=(l:Life,at:Moment)=>at-l.born>=130&&ageOf(l,at)<=19&&l.body.legs>=50&&!(l.body.hurt&&l.body.hurt[1]>at)
export const doneLane=(l:Life,at:Moment)=>laneOf(l)?.last===at
const grid=4
export type Kept4={life:Life,marks:Marks,best:number,record:boolean,saw:[number,number],was:[number,number]}
export function finish(raw:Life,at:Moment,s:Session,set:Set):Kept4{
 const l=structuredClone(raw) as Kept,old=laneOf(raw),was=guess(raw,at),high=best(s),m=marks(s),saw=seen(s,was),jumps=s.tries.length,count=(k:Went)=>s.tries.filter(t=>t.went===k).length,record=high>(old?.best??0)
 // It is a day with poles for the week, and beyond the eighth jump more than that.
 day(l,grid,at,{});l.body.legs=tenth(clamp(l.body.legs-.35*max(0,jumps-8)-1.5*count('through')))
 l.drift[2]=tenth(clamp(l.drift[2]+count('rail')*(temper(raw,'careful')>50?.3:-.4),-20,20))
 if(count('through'))remember(l,'spread',-14*count('through'),at)
 else if(s.tries.filter(cleared).length>3)remember(l,'spread',7,at)
 // It was let go at the right time, or it was asked once too often.
 const happy=s.tries.length>0&&cleared(s.tries.at(-1)!)&&jumps<=11;l.trust=tenth(clamp(l.trust+(happy?1.2:-.4)-1.2*count('through')))
 l.lane={best:record?high:old?.best??high,at:record?at:old?.at??at,last:at,far:set.far,shy:clip((old?.shy??0)*.4+.45*count('through')+.1*count('stopped')-(happy?.15:0)),marks:m,saw}
 return {life:l,marks:m,best:high,record,saw,was}
}


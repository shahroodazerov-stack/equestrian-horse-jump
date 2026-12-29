// Half a ton. What it costs a horse to lift it over a fence, to catch it behind the fence and to
// take it round a corner. The riding core moves the weight; that it is heavy one sees only in
// the body that carries it, and nearly all of that happens before and after the jump.
//
//  the last two strides   he shortens himself like a spring: the croup goes down over hind legs
//        that stay bent, withers and neck come up in front of the rider, and each hind foot that
//        lands presses him a little deeper. Nobody can see a fence of 1.50 m as easily jumped as
//        one of 90 cm: how deep he goes depends on its height, on what he has left in him and
//        on how well he is put together.
//  the landing  the first forefoot takes about twice his weight. Withers and fetlocks go down
//        under it, the neck flies up against it and falls again as the shoulders catch him, the
//        breath is knocked out through the nose. A moment later the hind feet get the same, and
//        the croup goes down in its turn. A tired horse gives way farther and gets up later.
//  a tight turn  the outside hind leg holds everything. That hip goes down over its foot, once in
//        every stride, and the horse pushes himself round it.
// Pure functions of the state and of the seconds since the landing. By eye, from slow films.
import {clip} from '../mesh'
import {loads,low,sways,holds,since as strides} from '../jump/landing'
import {coasts,crouches,ebbs,keeps,leans,rears,settles,squats,stretches,was} from '../jump/takeoff'
import {freed,goesInto} from '../jump/together'
import {St} from '../../content/ride-events'
import type {Course} from '../../content/courses'
import {approach} from '../stride'
import {begun} from './gait-trunk'
import {busyWith,changeOf,letGo,readiness,stillThere} from './gait-change'
import {bell,type Mood} from './reactions'
import {Aid,since} from './aids'
import {study} from './pace-change'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const tau=2*Math.PI
// How hard this fence is for this horse at this moment, 0 to about 1.2. h in metres.
export function effort(s:Float32Array,h:number,version:number){
 const empty=version<22?0:clip((.50-s[St.Tank])/.40),flat=version<since?.35:1-clip(s[Aid.Frame]*1.4)
 return {need:(.40+.60*clip((h-.70)/.80))*(1+.18*empty),sits:(1-.40*flat)*(1-.45*empty)*(1-.35*clip((s[4]-6.6)/2)),empty}
}
export function gathers(m:Mood,s:Float32Array,free:number,c:Course,version:number,stopped=9,left?:number,early=0){
 // The core goes over to the next fence while he is still in the air over this one, and behind the last there is none: what the push
 // had lifted him by was gone in that tick, and the whole horse fell by four centimetres.
 const flies=changeOf(s,version).flies,last=version>=strides&&s[19]>=0?c.g[s[46]]:undefined,g=flies!==undefined?c.g[flies]:last&&Math.hypot(last.p[0]-s[1],last.p[1]-s[2])<s[19]*s[43]*s[4]?last:c.g[s[24]]
 if(study.off||version<22||c.mode===1||!g)return
 // One more short stride after all: from 26 on rearing in gait-change.ts takes the forehand down from where it was drawn.
 // left is how many strides there were still to go when he said no: from there it lets go. From 26 on whoever has seen him
 // come knows it better, with the speed that he had, and nothing of it changes in the tick of the no.
 const air=s[19]>=0,let_=version>=strides&&version<26&&c.mode!==2&&stopped>=9?letGo(s):undefined;if(let_)m.pitch+=settles(let_.ready,let_.ticks)
 const said=stopped<1,there:ReturnType<typeof stillThere>=said&&version<26?{s,left:1}:busyWith(s,version),near=air?undefined:approach(c,there.s),came=!said?undefined:there.v??(version>=26&&near?.last?s[4]:undefined)
 const no=said&&left!==undefined&&came===undefined
 if(!air&&!no&&!near?.last)return
 // early: how many metres before the spot he left the ground. From there he had not yet made up his mind, and what he had gathered was gone in that tick.
 const v=came??s[4],u=air?early/Math.max(2.4,.58*v):no?left:near!.left/Math.max(2.4,.58*v),here=there.left*begun(s,version)*(said&&came===undefined?1-smooth(stopped/(version<26?.45:.32)):smooth((v-2.4)/1.6)*(said?1:smooth((stopped-1)/.6))),w=free*here
 const {need,sits}=effort(s,g.h,version)
 // A horse that has made up his mind to stop forgets the fence, and the core shows it to him once more two ticks before he does: nobody gathers himself in those.
 const knows=version<strides?1:1-smooth((.40-u)/.12)*(1-(air?Math.max(smooth(was(readiness(s,version),s[19]*s[43])/.45)*ebbs(readiness(s,version),s[19]*s[43],.14),smooth(s[19]*s[43]/.14)):smooth(readiness(s,version)/.45)))
 // The push counts seconds and not shares of the flight: over a low fence, taken fast, it lasts longer than free.
 if(version>=strides){const t=air?s[19]*s[43]:-1,ready=readiness(s,version);m.up+=here*need*(rears(ready,s[7],t,s[10])+keeps(s[18],t)+(air?0:crouches(s[16],s[7],s[10])));m.neck-=here*need*stretches(ready,s[7],t,s[10]);m.pitch-=here*need*leans(s[18],t);const load=here*need*squats(ready,t,s[4]);m.sink+=.105*load;m.tuck+=.05*load}
 if(free<=0)return
 const down=w*need*sits*knows*smooth((2.25-u)/1.25),up=w*need*knows*smooth((1.15-u)/.95)
 if(!down)return
 // Phase nought is the first hind foot, the other follows a quarter of a stride later.
 const beat=version<strides?s[7]+.04:(s[7]+.04+(air?coasts(s[10],s[19]*s[43]):0))%1,press=.5-.5*Math.cos(tau*clip(beat/.52)),bent=down*(.72+.45*press)
 m.tuck+=.105*bent;m.sink+=.046*bent;m.pitch+=.030*down;m.chest+=.020*down;m.arch+=.006*bent;m.under+=.045*down;m.step+=.14*down
 // The neck shows it best: higher in front of the rider, the nose in, both ears on the rail.
 // Since the riding with the new landing only a little: over a neck that he carries higher all the way it stood up like a swan's.
 const lifts=version>=strides?.3:1
 m.neck+=.185*lifts*up;m.head-=.115*lifts*up;m.up+=.008*up;m.crest+=.012*up;m.ears[0]+=.6*up;m.ears[1]+=.6*up;m.nostril+=.25*down;m.flag+=.15*down;m.bounce-=.10*down
}
// No two landings of a round are alike. Who comes down steep and slow has it all in the forelegs, who comes flat and fast runs on out of it.
// Beside the usual one of 1.40 m: how deep he goes, from how long he was in the air and how fast he goes on.
export const steeply=(s:Float32Array)=>{const x=4.905*s[43]/Math.max(3.5,s[4]);return Math.tanh(6*(Math.max(0,x-.72)-Math.max(0,.64-x)))}
// t is counted from the first forefoot, below nought in the air. h is the fence he jumps or has just jumped,
// propped whether the picture sets his forelegs straight (jump/landing.ts); it does not in the country. lead: the one he landed on, he may have changed it since. steady: 1, and less for who pecks (jump/peck.ts), he is down in front already.
export function lands(m:Mood,s:Float32Array,t:number,h:number,version:number,propped=true,lead=s[8],steady=1){
 if(study.off||version<22||!(t>-.17&&t<1.3))return
 if(propped&&version>=strides)m.up+=holds(t,clip((h-.80)/.70))
 if(t<0)return
 if(propped&&version>=strides){
  const steep=steeply(s),size=clip((h-.50)/.80)*(1+.32*steep),deep=loads(t,size),{ribs,hips,over}=sways(t,size),side=lead||1
  m.up-=(.02+.06*Math.max(0,steep))*deep+low(t,size);m.pitch-=.07*deep;m.chest-=.05*deep
  // The heaviest moment has to be seen: the croup stays up while the forehand sinks, and only then the hind legs swing through under him. Against
  // the fall of his forehand he throws up his neck. That began when he was at the bottom already, two tenths of a second late.
  m.sink-=.085*steady*size*bell(t-.02,.11,.02,.14);m.neck+=.20*steady*size*bell(t,.10,.02,.16)
  // The player sits behind him and sees none of that. After a landing the croup sank exactly as low as in every plain stride, to 1.45 m. The hind feet
  // take over what is left of the fall: the quarters sit down on them, some five centimetres lower, come up again, and only then the hips give way to one side and the other.
  const sits=steady*size*bell(t-.24,.14,.03,.18);m.sink+=.10*sits;m.tuck+=.07*sits
  m.bank+=side*ribs;m.roll+=(1+.7*smooth((t-.3)/.15))*side*hips;m.aside+=side*over;m.step-=.13*size*bell(t-.10,.12,.35,.30)
 }
 // A jump that came together goes on without a jolt.
 const {empty}=effort(s,h,version),on=version<strides||!propped?1:goesInto(readiness(s,version),t),big=on*(.45+.75*clip((h-.60)/.90))*(1+.25*clip((s[4]-6)/3))*(1-.35*Math.max(0,freed(s,version))),soft=1+.55*empty
 const give=big*soft*bell(t,.085,.015,.20*soft),hind=big*soft*bell(t-.27,.10,.03,.24*soft),toss=big*bell(t-.01,.11,.02,.17),fall=big*soft*bell(t-.20,.15,.03,.30*soft)
 m.up-=.032*give;m.pitch-=.018*give;m.chest-=.020*give
 m.neck+=.125*toss-.205*fall;m.head+=-.030*toss+.110*fall
 m.sink+=.048*hind;m.tuck+=.105*hind
 // The blow goes through belly and lungs: a grunt.
 const grunt=big*bell(t-.035,.045,.05,.24);m.puff+=.95*grunt;m.nostril+=.7*grunt;m.jaw+=.10*grunt;m.lid+=.35*big*bell(t,.05,.03,.12)
 m.ears[0]-=.45*big*bell(t-.02,.08,.10,.30);m.ears[1]-=.45*big*bell(t-.04,.08,.10,.30)
 m.fetlock=Math.max(m.fetlock,big*soft*(1-smooth((t-.18)/.2)))
}
// turn in radians a second, above nought to the right.
export function digs(m:Mood,s:Float32Array,free:number,turn:number,version:number){
 if(study.off||version<22)return
 const pull=s[4]*turn/9.81,hard=free*smooth((Math.abs(pull)-.16)/.34);if(!hard)return
 const right=pull>0,p=s[7],lead=s[8]||1
 // When the outside hind foot is down: at the canter it is the first foot of the stride, if he
 // goes on the inside lead; at walk and trot the left one is phase nought.
 const from=s[6]>=3?(lead>0)===right?0:.235:right?0:.5,q=((p-from)%1+1)%1,load=q<.46?Math.sin(Math.PI*q/.46)**2:0,out=right?-1:1
 m.roll+=out*(version<25?.070:.030)*hard*load;m.sink+=.030*hard*(.35+load);m.tuck+=.055*hard*(.35+load);m.bank-=out*.028*hard*(.4+load);m.neck+=.035*hard*(1-load);m.under+=.035*hard
 m.dig=hard*load*(right?-1:1)
}
